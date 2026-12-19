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
import { configureCardAndLayout, INTERACTIVE_TRANSITION_MS } from './chart-config.js';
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
import { centerMainPreservingZoom, configureChartZoom, updateTreeWithPosition } from './zoom.js';

// Inject bundled upstream CSS + plugin theme overrides once
injectStyle(familyChartCss, 'oaks-family-chart-upstream-css');
injectStyle(pluginCss, 'oaks-family-chart-plugin-css');

const app = document.getElementById('app')!;
const rootEl = document.createElement('div');
rootEl.className = 'fc-root';

const chartContainer = document.createElement('div');
chartContainer.className = 'fc-chart f3';

const toolbar = document.createElement('div');
toolbar.className = 'fc-toolbar';
const fitBtn = document.createElement('button');
fitBtn.className = 'fc-btn';
const centerBtn = document.createElement('button');
centerBtn.className = 'fc-btn';
toolbar.append(fitBtn, centerBtn);

const partialBanner = document.createElement('div');
partialBanner.className = 'fc-banner';
partialBanner.hidden = true;

const emptyOverlay = document.createElement('div');
emptyOverlay.className = 'fc-empty';
emptyOverlay.hidden = true;

rootEl.append(chartContainer, toolbar, partialBanner, emptyOverlay);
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

let chartInstance: Chart | null = null;
let mountedCardStyle: CardStyleOption | null = null;
let lastRenderedMainId: string | null = null;
let mediaCache: MediaCache | null = null;
const avatarsByPersonId = new Map<string, string>();
let activeCtx: OaksPluginContext<'simple'> | null = null;

/**
 * Updates localized button/banner copy and dark-mode class on the root container.
 */
function updateChromeText(): void {
  const s = getMessages(currentLocale);
  fitBtn.textContent = s.fitBtn;
  centerBtn.textContent = s.centerBtn;
  partialBanner.textContent = s.partialNotice;
  rootEl.classList.toggle('theme-dark', currentTheme === 'dark');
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
 * Handles clicks on any person card: notifies the host of selection and root changes,
 * and immediately animates re-centering on eager datasets.
 */
function handleCardClick(_e: MouseEvent, d: TreeDatum): void {
  const clickedId = d.data.id;
  if (!clickedId || !activeCtx) return;
  currentSelectedId = clickedId;
  activeCtx.selectPerson(clickedId);
  if (clickedId !== currentRootId) {
    currentRootId = clickedId;
    activeCtx.setRootPerson(clickedId);
    // Immediately animate focus on eager sources for responsive UX
    if (activeCtx.init.sourceInfo.isEager && chartInstance) {
      lastRenderedMainId = clickedId;
      chartInstance.updateMainId(clickedId);
      updateTreeWithPosition(chartInstance, 'main_to_middle', INTERACTIVE_TRANSITION_MS);
      applySelectionHighlight();
    }
  } else {
    applySelectionHighlight();
  }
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
    return;
  }
  if (loadedData.individuals.length === 0) {
    showEmpty(s.empty);
    return;
  }

  const rootExists = loadedData.individuals.some((ind) => ind.id === currentRootId);
  const effectiveMainId = rootExists ? currentRootId : loadedData.individuals[0]!.id;

  showEmpty(null);
  partialBanner.hidden = !lastTruncated;

  const style = getCardStyle(currentSettings);
  if (mode === 'focus' && chartInstance && mountedCardStyle === style) {
    if (lastRenderedMainId !== effectiveMainId) {
      lastRenderedMainId = effectiveMainId;
      chartInstance.updateMainId(effectiveMainId);
      updateTreeWithPosition(chartInstance, position, INTERACTIVE_TRANSITION_MS);
    }
    applySelectionHighlight();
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
    chartInstance.updateTree({ initial: true, tree_position: position });
  } else {
    chartInstance.updateData(adapted.data);
    lastRenderedMainId = effectiveMainId;
    chartInstance.updateMainId(effectiveMainId);
    updateTreeWithPosition(chartInstance, position, INTERACTIVE_TRANSITION_MS);
  }

  applySelectionHighlight();
}

/**
 * Updates portrait images in place without recreating the chart or disturbing
 * the user's current zoom and pan transform.
 */
function refreshAvatarsInPlace(): void {
  const style = getCardStyle(currentSettings);
  if (!chartInstance || mountedCardStyle !== style || loadedData.individuals.length === 0) {
    renderChart('recreate', 'fit');
    return;
  }
  const adapted = simpleDataToFamilyChart(loadedData, {
    locale: currentLocale,
    showDates: Boolean(currentSettings.showDates),
    showAvatars: Boolean(currentSettings.showAvatars),
    avatarsByPersonId,
  });
  chartInstance.updateData(adapted.data);
  chartInstance.updateTree({ tree_position: 'inherit', transition_time: 0 });
  applySelectionHighlight();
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

    // Hydrate portraits asynchronously and update cards in place without resetting zoom
    const gotNewAvatars = await hydrateAvatars(loadedData, ctx, token.signal);
    if (gotNewAvatars && token.isCurrent()) {
      refreshAvatarsInPlace();
    }
  });
}

fitBtn.onclick = () => {
  chartInstance?.updateTree({ tree_position: 'fit' });
};

centerBtn.onclick = () => {
  if (chartInstance) {
    centerMainPreservingZoom(chartInstance, INTERACTIVE_TRANSITION_MS);
  }
};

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
    avatarsByPersonId.clear();

    updateChromeText();
    await loadAndRender(ctx, { mode: 'recreate', position: 'fit' });

    return {
      settingsSchema: buildSettingsSchema(currentLocale),
      supportedExports: ['svg', 'png', 'print-html'] as ExportFormat[],
    };
  },

  async onRootPersonChange(personId, ctx) {
    currentRootId = personId;
    await loadAndRender(ctx, { mode: 'focus', position: 'main_to_middle' });
  },

  onSelectedPersonChange(personId) {
    currentSelectedId = personId;
    applySelectionHighlight();
  },

  async onSettingsChange(nextSettings, ctx) {
    currentSettings = { ...DEFAULT_SETTINGS, ...nextSettings };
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
    updateChromeText();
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
    mediaCache?.clear();
    mediaCache = null;
    avatarsByPersonId.clear();
    chartInstance = null;
    mountedCardStyle = null;
    lastRenderedMainId = null;
    activeCtx = null;
  },
});
