/*!
 * donatso-family-chart-oaks — OAKS v1 visualization plugin (Apache-2.0)
 * Copyright 2026 Przemek Więch
 *
 * Bundles family-chart (https://github.com/donatso/family-chart)
 * MIT License — Copyright (c) 2021-2026 Donat Soric (donatso)
 * Bundles D3.js (https://d3js.org) — ISC License, Copyright Mike Bostock
 */
/// <reference types="@oaksjs/plugin/assets" />
import {
  createPlugin,
  type ExportFormat,
  type InitPayload,
  type OaksPluginContext,
  type SettingsValues,
  type SimpleData,
  type ThemeMode,
} from '@oaksjs/plugin';
import {
  applyOaksTheme,
  createCanvasToolbar,
  createEmptyState,
  createMediaCache,
  createNoticeBanner,
  createRenderController,
  createSelectionPill,
  injectStyle,
  mergeSimpleData,
  type MediaCache,
} from '@oaksjs/plugin/helpers';
import * as f3 from 'family-chart';
import type { Chart, TreeDatum } from 'family-chart';
import familyChartCss from 'family-chart/styles/family-chart.css';
import { formatPersonDisplayName, simpleDataToFamilyChart } from './adapter.js';
import { configureCardAndLayout } from './chart-config.js';
import { exportFamilyChart } from './export.js';
import { getMessages } from './i18n.js';
import {
  buildSettingsSchema,
  DEFAULT_SETTINGS,
  getCardStyle,
  getDepth,
  type CardStyleOption,
} from './settings.js';
import pluginCss from './styles.css';
import { configureChartZoom } from './zoom.js';

// Inject OAKS base theme first, then bundled upstream CSS, then plugin overrides
applyOaksTheme('light');
injectStyle(familyChartCss, 'oaks-family-chart-upstream-css');
injectStyle(pluginCss, 'oaks-family-chart-plugin-css');

const app = document.getElementById('app')!;
const rootEl = document.createElement('div');
rootEl.className = 'fc-root';

const chartContainer = document.createElement('div');
chartContainer.className = 'fc-chart f3';

const renderCtrl = createRenderController();

let currentLocale = 'en';
let currentTheme: ThemeMode = 'light';
let currentSettings: SettingsValues = { ...DEFAULT_SETTINGS };
let currentRootId: string | null = null;
let currentSelectedId: string | null = null;

let cachedFullData: SimpleData | null = null;
let loadedData: SimpleData = { individuals: [], families: [] };
let lastTruncated = false;
let hasUserInteracted = false;

let chartInstance: Chart | null = null;
let mountedCardStyle: CardStyleOption | null = null;
let lastRenderedMainId: string | null = null;
let mediaCache: MediaCache | null = null;
const avatarsByPersonId = new Map<string, string>();
let activeCtx: OaksPluginContext<'simple'> | null = null;
let resizeObserver: ResizeObserver | null = null;
let resizeRafId: number | null = null;
let dragStart: { x: number; y: number } | null = null;
let listenersAttached = false;

function stepZoom(amount: number): void {
  const svg = chartContainer.querySelector<SVGSVGElement>('svg.main_svg');
  if (!svg) return;
  hasUserInteracted = true;
  f3.handlers.manualZoom({ amount, svg, transition_time: 180 });
}

// Bottom-right standard OAKS pan/zoom toolbar (−, ⤢, +) + 4th ⌖ center-on-root button
const initialMessages = getMessages(currentLocale);
const toolbar = createCanvasToolbar({
  labels: {
    zoomOut: initialMessages.zoomOut,
    zoomFit: initialMessages.fitBtn,
    zoomIn: initialMessages.zoomIn,
  },
  onZoomOut: () => stepZoom(0.8),
  onFit: () => {
    hasUserInteracted = false;
    chartInstance?.updateTree({ tree_position: 'fit' });
  },
  onZoomIn: () => stepZoom(1.25),
});

const centerBtn = document.createElement('button');
centerBtn.type = 'button';
centerBtn.className = 'oaks-toolbar-btn';
centerBtn.textContent = '⌖';
centerBtn.addEventListener('click', () => {
  hasUserInteracted = false;
  chartInstance?.updateTree({ tree_position: 'main_to_middle' });
});
toolbar.element.appendChild(centerBtn);

// Bottom-left standard OAKS selection & re-root pill
const selectionPill = createSelectionPill();

// Top-left standard dismissible OAKS partial-source notice
const noticeBanner = createNoticeBanner();

// Centered empty-state overlay
const emptyState = createEmptyState();

rootEl.append(
  chartContainer,
  toolbar.element,
  selectionPill.element,
  noticeBanner.element,
  emptyState.element,
);
app.replaceChildren(rootEl);

/**
 * Updates localized toolbar tooltips/aria-labels, theme, notice banner, and selection pill.
 */
function updateChromeText(): void {
  const s = getMessages(currentLocale);
  toolbar.setLabels({
    zoomOut: s.zoomOut,
    zoomFit: s.fitBtn,
    zoomIn: s.zoomIn,
  });
  centerBtn.title = s.centerBtn;
  centerBtn.setAttribute('aria-label', s.centerBtn);

  applyOaksTheme(currentTheme);
  syncPartialNotice();
  syncSelectionPill();
}

/**
 * Shows or hides the dismissible top-left partial-source notice banner.
 */
function syncPartialNotice(): void {
  const s = getMessages(currentLocale);
  if (!lastTruncated || !currentRootId || loadedData.individuals.length === 0) {
    noticeBanner.hide();
    return;
  }
  noticeBanner.show(s.partialNotice, s.dismissNotice);
}

/**
 * Syncs the bottom-left selection pill with the currently selected non-root person,
 * including when a sibling pane selects a person not yet loaded in the local subgraph.
 */
function syncSelectionPill(): void {
  const s = getMessages(currentLocale);
  if (!currentSelectedId || currentSelectedId === currentRootId) {
    selectionPill.update(null);
    return;
  }
  const selectedId = currentSelectedId;
  const person = loadedData.individuals.find((ind) => ind.id === selectedId);
  const label = person ? formatPersonDisplayName(person, currentLocale) : selectedId;

  selectionPill.update({
    label,
    actionLabel: s.setRoot,
    onAction: () => promoteToRoot(selectedId),
  });
}

/**
 * Shows or hides the centered empty-state message overlay.
 */
function showEmpty(message: string | null): void {
  if (!message) {
    emptyState.hide();
    chartContainer.style.visibility = 'visible';
    toolbar.element.hidden = false;
  } else {
    emptyState.show(message);
    chartContainer.style.visibility = 'hidden';
    toolbar.element.hidden = true;
    selectionPill.update(null);
  }
}

/**
 * Syncs the `.oaks-selected` highlight class onto whichever non-root card is selected.
 */
function applySelectionHighlight(): void {
  chartContainer.querySelectorAll('.card.oaks-selected').forEach((el) => {
    el.classList.remove('oaks-selected');
  });
  if (!currentSelectedId || currentSelectedId === currentRootId) return;
  chartContainer.querySelectorAll<HTMLElement | SVGElement>('[data-id]').forEach((el) => {
    if (el.getAttribute('data-id') === currentSelectedId) {
      el.classList.add('oaks-selected');
    }
  });
}

/**
 * Selects `personId` without re-rooting so sibling panes can inspect them.
 */
function selectPersonById(personId: string): void {
  if (!personId || !activeCtx) return;
  currentSelectedId = personId;
  activeCtx.selectPerson(personId);
  applySelectionHighlight();
  syncSelectionPill();
}

/**
 * Promotes `personId` to the active root person, notifies the host shell, and animates
 * re-centering immediately on eager datasets.
 */
function promoteToRoot(personId: string): void {
  if (!activeCtx || personId === currentRootId) return;
  currentSelectedId = personId;
  currentRootId = personId;
  hasUserInteracted = false;
  activeCtx.selectPerson(personId);
  activeCtx.setRootPerson(personId);
  if (activeCtx.init.sourceInfo.isEager && chartInstance) {
    lastRenderedMainId = personId;
    chartInstance.updateMainId(personId);
    chartInstance.updateTree({ tree_position: 'main_to_middle' });
  }
  applySelectionHighlight();
  syncSelectionPill();
}

/**
 * Handles single clicks on any person card: selects the person without re-rooting so
 * sibling panes (such as Person Info) can inspect them without rearranging the tree.
 */
function handleCardClick(_e: MouseEvent, d: TreeDatum): void {
  selectPersonById(d.data.id);
}

/**
 * Fetches up to 60 portrait thumbnails via the OAKS media cache and populates `avatarsByPersonId`.
 */
async function hydrateAvatars(
  simple: SimpleData,
  ctx: OaksPluginContext<'simple'>,
  signal: AbortSignal,
): Promise<boolean> {
  if (!currentSettings.showAvatars) return false;
  if (!mediaCache) {
    mediaCache = createMediaCache(ctx, { maxWidth: 160, maxHeight: 160 });
  }
  const candidates = simple.individuals
    .filter((ind) => ind.primaryMediaId && !avatarsByPersonId.has(ind.id))
    .slice(0, 60);

  if (candidates.length === 0) return false;

  let loadedAny = false;
  await Promise.all(
    candidates.map(async (ind) => {
      if (signal.aborted || !ind.primaryMediaId || !mediaCache) return;
      const url = await mediaCache.get(ind.primaryMediaId, { signal });
      if (url && !signal.aborted) {
        avatarsByPersonId.set(ind.id, url);
        loadedAny = true;
      }
    }),
  );
  return loadedAny;
}

/**
 * Mounts or updates the `family-chart` visualization for the currently loaded dataset.
 */
function renderChart(
  mode: 'recreate' | 'data' | 'focus',
  position: 'fit' | 'main_to_middle' | 'inherit' = 'fit',
  renderOptions: { transitionTime?: number } = {},
): void {
  const s = getMessages(currentLocale);
  if (!currentRootId) {
    showEmpty(s.noRoot);
    syncPartialNotice();
    return;
  }
  if (loadedData.individuals.length === 0) {
    showEmpty(s.empty);
    syncPartialNotice();
    return;
  }

  const rootExists = loadedData.individuals.some((ind) => ind.id === currentRootId);
  const effectiveMainId = rootExists ? currentRootId : loadedData.individuals[0]!.id;

  showEmpty(null);
  syncPartialNotice();

  const style = getCardStyle(currentSettings);
  if (mode === 'focus' && chartInstance && mountedCardStyle === style) {
    if (lastRenderedMainId !== effectiveMainId) {
      lastRenderedMainId = effectiveMainId;
      chartInstance.updateMainId(effectiveMainId);
      chartInstance.updateTree({
        tree_position: position,
        ...(renderOptions.transitionTime !== undefined
          ? { transition_time: renderOptions.transitionTime }
          : {}),
      });
    }
    applySelectionHighlight();
    syncSelectionPill();
    return;
  }

  const adapted = simpleDataToFamilyChart(loadedData, {
    locale: currentLocale,
    showDates: Boolean(currentSettings.showDates),
    showAvatars: Boolean(currentSettings.showAvatars),
    avatarsByPersonId,
  });

  if (mode === 'recreate' || !chartInstance || mountedCardStyle !== style) {
    chartContainer.replaceChildren();
    chartInstance = f3.createChart(chartContainer, adapted.data);
    configureChartZoom(chartInstance);
    mountedCardStyle = style;
    configureCardAndLayout(chartInstance, {
      style,
      settings: currentSettings,
      marriageLabels: adapted.marriageLabels,
      interactive: true,
      onCardClick: handleCardClick,
      isSelectedNonRoot: (id) =>
        Boolean(currentSelectedId && id === currentSelectedId && id !== currentRootId),
    });
    lastRenderedMainId = effectiveMainId;
    chartInstance.updateMainId(effectiveMainId);
    chartInstance.updateTree({
      initial: true,
      tree_position: position === 'inherit' ? 'fit' : position,
    });
  } else {
    chartInstance.updateData(adapted.data);
    lastRenderedMainId = effectiveMainId;
    chartInstance.updateMainId(effectiveMainId);
    chartInstance.updateTree({
      tree_position: position,
      ...(renderOptions.transitionTime !== undefined
        ? { transition_time: renderOptions.transitionTime }
        : {}),
    });
  }

  applySelectionHighlight();
  syncSelectionPill();
}

/**
 * Loads required genealogy data from the host (full dataset on eager sources or bounded
 * neighborhood on remote sources), renders the chart, and asynchronously hydrates portraits.
 */
async function loadAndRender(
  ctx: OaksPluginContext<'simple'>,
  options: { mode?: 'recreate' | 'data' | 'focus'; position?: 'fit' | 'main_to_middle' } = {},
): Promise<void> {
  await renderCtrl.run(async (token) => {
    const s = getMessages(currentLocale);
    if (!currentRootId) {
      showEmpty(s.noRoot);
      noticeBanner.hide();
      return;
    }

    const isEager = ctx.init.sourceInfo.isEager;
    let effectiveMode = options.mode ?? 'data';

    if (isEager) {
      if (!cachedFullData) {
        const res = await ctx.getAll({ signal: token.signal });
        if (!token.isCurrent()) return;
        cachedFullData = res.data;
        lastTruncated = Boolean(res.scope?.truncated || !res.complete);
      }
      loadedData = cachedFullData;
    } else {
      const ancGens = getDepth(currentSettings, 'ancestryDepth', 4);
      const descGens = getDepth(currentSettings, 'progenyDepth', 3);
      const [anc, desc, local] = await Promise.all([
        ctx.getAncestors(
          { personId: currentRootId, generations: ancGens },
          { signal: token.signal },
        ),
        ctx.getDescendants(
          { personId: currentRootId, generations: descGens },
          { signal: token.signal },
        ),
        ctx.getPeople(
          {
            ids: [currentRootId],
            depth: 1,
            includeParents: true,
            includeSpouses: true,
            includeChildren: true,
            includeSiblings: true,
          },
          { signal: token.signal },
        ),
      ]);
      if (!token.isCurrent()) return;
      let merged = mergeSimpleData(loadedData, anc.data);
      merged = mergeSimpleData(merged, desc.data);
      merged = mergeSimpleData(merged, local.data);
      loadedData = merged;
      lastTruncated = [anc, desc, local].some((r) => Boolean(r.scope?.truncated || !r.complete));
      if (effectiveMode === 'focus') effectiveMode = 'data';
    }

    renderChart(effectiveMode, options.position ?? 'fit');

    // Hydrate portraits asynchronously and update cards in place without resetting user camera
    const gotNewAvatars = await hydrateAvatars(loadedData, ctx, token.signal);
    if (gotNewAvatars && token.isCurrent()) {
      renderChart('data', hasUserInteracted ? 'inherit' : (options.position ?? 'fit'), {
        transitionTime: 0,
      });
    }
  });
}

// DOM event handlers on chartContainer (attached in onInit, removed in onDestroy)
function onChartWheel(): void {
  hasUserInteracted = true;
}

function onChartPointerDown(e: PointerEvent): void {
  if (!(e.target as Element | null)?.closest('.card')) {
    hasUserInteracted = true;
    dragStart = null;
  } else {
    dragStart = { x: e.clientX, y: e.clientY };
  }
}

function onChartPointerMove(e: PointerEvent): void {
  if (!dragStart) return;
  const dx = e.clientX - dragStart.x;
  const dy = e.clientY - dragStart.y;
  if (dx * dx + dy * dy >= 16) {
    hasUserInteracted = true;
    dragStart = null;
  }
}

function onChartPointerEnd(): void {
  dragStart = null;
}

// Capture-phase dblclick prevents racing with D3's dblclick.zoom handler on #f3Canvas
function onChartDblClick(e: MouseEvent): void {
  const cardEl = (e.target as Element | null)?.closest<HTMLElement | SVGElement>('[data-id]');
  const pid = cardEl?.getAttribute('data-id');
  if (!pid) return;
  e.preventDefault();
  e.stopPropagation();
  window.getSelection()?.removeAllRanges();
  promoteToRoot(pid);
}

// Keyboard navigation on focused person cards: Enter -> re-root, Space -> select
function onChartKeyDown(e: KeyboardEvent): void {
  const cardEl = (e.target as Element | null)?.closest<HTMLElement | SVGElement>('.card[data-id]');
  const pid = cardEl?.getAttribute('data-id');
  if (!pid) return;
  if (e.key === 'Enter') {
    e.preventDefault();
    promoteToRoot(pid);
  } else if (e.key === ' ' || e.key === 'Spacebar') {
    e.preventDefault();
    selectPersonById(pid);
  }
}

function attachChartListeners(): void {
  if (listenersAttached) return;
  chartContainer.addEventListener('wheel', onChartWheel, { passive: true });
  chartContainer.addEventListener('pointerdown', onChartPointerDown);
  chartContainer.addEventListener('pointermove', onChartPointerMove);
  chartContainer.addEventListener('pointerup', onChartPointerEnd);
  chartContainer.addEventListener('pointercancel', onChartPointerEnd);
  chartContainer.addEventListener('dblclick', onChartDblClick, true);
  chartContainer.addEventListener('keydown', onChartKeyDown);
  listenersAttached = true;
}

function detachChartListeners(): void {
  if (!listenersAttached) return;
  chartContainer.removeEventListener('wheel', onChartWheel);
  chartContainer.removeEventListener('pointerdown', onChartPointerDown);
  chartContainer.removeEventListener('pointermove', onChartPointerMove);
  chartContainer.removeEventListener('pointerup', onChartPointerEnd);
  chartContainer.removeEventListener('pointercancel', onChartPointerEnd);
  chartContainer.removeEventListener('dblclick', onChartDblClick, true);
  chartContainer.removeEventListener('keydown', onChartKeyDown);
  listenersAttached = false;
  dragStart = null;
}

createPlugin<'simple'>({
  async onInit(init: InitPayload, ctx: OaksPluginContext<'simple'>) {
    activeCtx = ctx;
    currentLocale = init.locale;
    currentTheme = init.theme;
    currentRootId = init.rootPersonId;
    currentSelectedId = init.selectedPersonId;
    currentSettings = { ...DEFAULT_SETTINGS, ...init.settings };
    cachedFullData = null;
    loadedData = { individuals: [], families: [] };
    lastTruncated = false;
    lastRenderedMainId = null;
    noticeBanner.resetDismissed();
    hasUserInteracted = false;
    avatarsByPersonId.clear();

    attachChartListeners();

    if (resizeRafId !== null) {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = null;
    }
    resizeObserver?.disconnect();
    resizeObserver = new ResizeObserver(() => {
      if (hasUserInteracted || !chartInstance || !currentRootId) return;
      if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = null;
        if (!hasUserInteracted && chartInstance && currentRootId) {
          chartInstance.updateTree({ tree_position: 'fit', transition_time: 0 });
        }
      });
    });
    resizeObserver.observe(chartContainer);

    updateChromeText();
    await loadAndRender(ctx, { mode: 'recreate', position: 'fit' });

    return {
      settingsSchema: buildSettingsSchema(currentLocale),
      supportedExports: ['svg', 'png', 'print-html'] as ExportFormat[],
    };
  },

  async onRootPersonChange(personId, ctx) {
    currentRootId = personId;
    hasUserInteracted = false;
    await loadAndRender(ctx, { mode: 'focus', position: 'main_to_middle' });
  },

  onSelectedPersonChange(personId) {
    currentSelectedId = personId;
    applySelectionHighlight();
    syncSelectionPill();
  },

  async onSettingsChange(nextSettings, ctx) {
    currentSettings = { ...DEFAULT_SETTINGS, ...nextSettings };
    hasUserInteracted = false;
    await loadAndRender(ctx, { mode: 'recreate', position: 'fit' });
  },

  async onLocaleChange(locale, ctx) {
    currentLocale = locale;
    updateChromeText();
    ctx.setSettingsSchema(buildSettingsSchema(locale));
    renderChart('recreate', 'main_to_middle');
  },

  onThemeChange(theme) {
    currentTheme = theme;
    applyOaksTheme(theme);
  },

  async onExport(format, options) {
    return exportFamilyChart(
      {
        chartContainer,
        mountedCardStyle,
        currentRootId,
        loadedData,
        currentLocale,
        currentTheme,
        currentSettings,
        avatarsByPersonId,
      },
      format,
      options,
    );
  },

  onDestroy() {
    renderCtrl.cancel();
    if (resizeRafId !== null) {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = null;
    }
    resizeObserver?.disconnect();
    resizeObserver = null;
    detachChartListeners();
    mediaCache?.clear();
    mediaCache = null;
    avatarsByPersonId.clear();
    chartContainer.replaceChildren();
    cachedFullData = null;
    loadedData = { individuals: [], families: [] };
    chartInstance = null;
    mountedCardStyle = null;
    lastRenderedMainId = null;
    activeCtx = null;
  },
});
