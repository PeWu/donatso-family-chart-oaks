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
  createMediaCache,
  createRenderController,
  injectStyle,
  mergeSimpleData,
  type MediaCache,
} from '@oaksjs/plugin/helpers';
import * as f3 from 'family-chart';
import type { Chart, TreeDatum } from 'family-chart';
import familyChartCss from 'family-chart/styles/family-chart.css';
import { simpleDataToFamilyChart } from './adapter.js';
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

// Inject bundled upstream CSS + plugin theme overrides once
injectStyle(familyChartCss, 'oaks-family-chart-upstream-css');
injectStyle(pluginCss, 'oaks-family-chart-plugin-css');

const app = document.getElementById('app')!;
const rootEl = document.createElement('div');
rootEl.className = 'fc-root';

const chartContainer = document.createElement('div');
chartContainer.className = 'fc-chart f3';

// Bottom-right standard OAKS pan/zoom toolbar (−, ⤢, +, ⌖)
const toolbar = document.createElement('div');
toolbar.className = 'oaks-toolbar';

const zoomOutBtn = document.createElement('button');
zoomOutBtn.type = 'button';
zoomOutBtn.className = 'oaks-toolbar-btn';
zoomOutBtn.textContent = '−';

const fitBtn = document.createElement('button');
fitBtn.type = 'button';
fitBtn.className = 'oaks-toolbar-btn';
fitBtn.textContent = '⤢';

const zoomInBtn = document.createElement('button');
zoomInBtn.type = 'button';
zoomInBtn.className = 'oaks-toolbar-btn';
zoomInBtn.textContent = '+';

const centerBtn = document.createElement('button');
centerBtn.type = 'button';
centerBtn.className = 'oaks-toolbar-btn';
centerBtn.textContent = '⌖';

toolbar.append(zoomOutBtn, fitBtn, zoomInBtn, centerBtn);

// Bottom-left standard OAKS selection & re-root pill
const selectionPill = document.createElement('div');
selectionPill.className = 'oaks-selection-pill';
selectionPill.hidden = true;

// Top-left standard dismissible OAKS partial-source notice
const partialBanner = document.createElement('div');
partialBanner.className = 'oaks-notice';
partialBanner.setAttribute('role', 'status');
partialBanner.hidden = true;

const emptyOverlay = document.createElement('div');
emptyOverlay.className = 'oaks-empty';
emptyOverlay.hidden = true;

rootEl.append(chartContainer, toolbar, selectionPill, partialBanner, emptyOverlay);
app.replaceChildren(rootEl);

const renderCtrl = createRenderController();

let currentLocale = 'en';
let currentTheme: ThemeMode = 'light';
let currentSettings: SettingsValues = { ...DEFAULT_SETTINGS };
let currentRootId: string | null = null;
let currentSelectedId: string | null = null;

let cachedFullData: SimpleData | null = null;
let loadedData: SimpleData = { individuals: [], families: [] };
let lastTruncated = false;
let noticeDismissed = false;
let hasUserInteracted = false;

let chartInstance: Chart | null = null;
let mountedCardStyle: CardStyleOption | null = null;
let lastRenderedMainId: string | null = null;
let mediaCache: MediaCache | null = null;
const avatarsByPersonId = new Map<string, string>();
let activeCtx: OaksPluginContext<'simple'> | null = null;
let resizeObserver: ResizeObserver | null = null;

/**
 * Applies the active light/dark theme to `<html>` (`data-theme` + `color-scheme`).
 */
function applyTheme(theme: ThemeMode): void {
  const mode: ThemeMode = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
}

/**
 * Updates localized toolbar tooltips/aria-labels and the dismissible partial-source notice.
 */
function updateChromeText(): void {
  const s = getMessages(currentLocale);
  zoomOutBtn.title = s.zoomOut;
  zoomOutBtn.setAttribute('aria-label', s.zoomOut);
  fitBtn.title = s.fitBtn;
  fitBtn.setAttribute('aria-label', s.fitBtn);
  zoomInBtn.title = s.zoomIn;
  zoomInBtn.setAttribute('aria-label', s.zoomIn);
  centerBtn.title = s.centerBtn;
  centerBtn.setAttribute('aria-label', s.centerBtn);

  applyTheme(currentTheme);
  syncPartialNotice();
  syncSelectionPill();
}

/**
 * Shows or hides the dismissible top-left partial-source notice banner.
 */
function syncPartialNotice(): void {
  const s = getMessages(currentLocale);
  if (!lastTruncated || noticeDismissed || !currentRootId || loadedData.individuals.length === 0) {
    partialBanner.hidden = true;
    return;
  }
  partialBanner.replaceChildren();
  const textEl = document.createElement('span');
  textEl.textContent = s.partialNotice;
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'oaks-notice-close';
  closeBtn.textContent = '×';
  closeBtn.title = s.dismissNotice;
  closeBtn.setAttribute('aria-label', s.dismissNotice);
  closeBtn.addEventListener('click', () => {
    noticeDismissed = true;
    partialBanner.hidden = true;
  });
  partialBanner.append(textEl, closeBtn);
  partialBanner.hidden = false;
}

/**
 * Syncs the bottom-left selection pill with the currently selected non-root person.
 */
function syncSelectionPill(): void {
  const s = getMessages(currentLocale);
  if (!currentSelectedId || currentSelectedId === currentRootId) {
    selectionPill.hidden = true;
    selectionPill.replaceChildren();
    return;
  }
  const person = loadedData.individuals.find((ind) => ind.id === currentSelectedId);
  if (!person) {
    selectionPill.hidden = true;
    selectionPill.replaceChildren();
    return;
  }

  selectionPill.replaceChildren();
  const labelEl = document.createElement('span');
  labelEl.className = 'oaks-pill-label';
  labelEl.textContent = person.name.full?.trim() || person.id;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'oaks-pill-btn';
  btn.textContent = s.setRoot;
  btn.addEventListener('click', () => promoteToRoot(person.id));

  selectionPill.append(labelEl, btn);
  selectionPill.hidden = false;
}

/**
 * Shows or hides the centered empty-state message overlay.
 */
function showEmpty(message: string | null): void {
  if (!message) {
    emptyOverlay.hidden = true;
    emptyOverlay.textContent = '';
    chartContainer.style.visibility = 'visible';
    toolbar.hidden = false;
  } else {
    emptyOverlay.hidden = false;
    emptyOverlay.textContent = message;
    chartContainer.style.visibility = 'hidden';
    toolbar.hidden = true;
    selectionPill.hidden = true;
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
  const clickedId = d.data.id;
  if (!clickedId || !activeCtx) return;
  currentSelectedId = clickedId;
  activeCtx.selectPerson(clickedId);
  applySelectionHighlight();
  syncSelectionPill();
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
  position: 'fit' | 'main_to_middle' = 'fit',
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
      chartInstance.updateTree({ tree_position: position });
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
    chartInstance.updateTree({ initial: true, tree_position: position });
  } else {
    chartInstance.updateData(adapted.data);
    lastRenderedMainId = effectiveMainId;
    chartInstance.updateMainId(effectiveMainId);
    chartInstance.updateTree({ tree_position: position });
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
      partialBanner.hidden = true;
      return;
    }

    const isEager = ctx.init.sourceInfo.isEager;
    let effectiveMode = options.mode ?? 'data';

    if (isEager) {
      if (!cachedFullData) {
        const res = await ctx.getAll({ signal: token.signal });
        if (!token.isCurrent()) return;
        cachedFullData = res.data;
        lastTruncated = Boolean(res.scope?.truncated);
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
      lastTruncated = true;
      if (effectiveMode === 'focus') effectiveMode = 'data';
    }

    renderChart(effectiveMode, options.position ?? 'fit');

    // Hydrate portraits asynchronously and re-render cards once new avatars arrive
    const gotNewAvatars = await hydrateAvatars(loadedData, ctx, token.signal);
    if (gotNewAvatars && token.isCurrent()) {
      renderChart('recreate', options.position ?? 'fit');
    }
  });
}

function stepZoom(amount: number): void {
  const svg = chartContainer.querySelector<SVGSVGElement>('svg.main_svg');
  if (!svg) return;
  hasUserInteracted = true;
  f3.handlers.manualZoom({ amount, svg, transition_time: 180 });
}

zoomOutBtn.onclick = () => stepZoom(0.8);
zoomInBtn.onclick = () => stepZoom(1.25);
fitBtn.onclick = () => {
  hasUserInteracted = false;
  chartInstance?.updateTree({ tree_position: 'fit' });
};
centerBtn.onclick = () => {
  hasUserInteracted = false;
  chartInstance?.updateTree({ tree_position: 'main_to_middle' });
};

// Track manual pan/wheel so ResizeObserver only auto-refits before manual camera moves
chartContainer.addEventListener(
  'wheel',
  () => {
    hasUserInteracted = true;
  },
  { passive: true },
);
chartContainer.addEventListener('pointerdown', (e) => {
  if (!(e.target as Element | null)?.closest('.card')) {
    hasUserInteracted = true;
  }
});

// Double-clicking a person card promotes them to the chart root (matching OAKS canvas UX)
chartContainer.addEventListener('dblclick', (e) => {
  const cardEl = (e.target as Element | null)?.closest<HTMLElement | SVGElement>('[data-id]');
  const pid = cardEl?.getAttribute('data-id');
  if (!pid) return;
  e.stopPropagation();
  window.getSelection()?.removeAllRanges();
  promoteToRoot(pid);
});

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
    lastRenderedMainId = null;
    noticeDismissed = false;
    hasUserInteracted = false;
    avatarsByPersonId.clear();

    resizeObserver?.disconnect();
    resizeObserver = new ResizeObserver(() => {
      if (!hasUserInteracted && chartInstance && currentRootId) {
        chartInstance.updateTree({ tree_position: 'fit' });
      }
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
    applyTheme(theme);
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
    resizeObserver?.disconnect();
    resizeObserver = null;
    mediaCache?.clear();
    mediaCache = null;
    avatarsByPersonId.clear();
    chartInstance = null;
    mountedCardStyle = null;
    lastRenderedMainId = null;
    activeCtx = null;
  },
});
