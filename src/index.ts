/*!
 * donatso-family-chart-oaks — OAKS v1 visualization plugin (Apache-2.0)
 * Copyright 2026 Przemek Więch
 *
 * Bundles family-chart (https://github.com/donatso/family-chart)
 * ISC License — Copyright (c) 2021-2026 Donat Soric (donatso)
 * Bundles D3.js (https://d3js.org) — ISC License, Copyright Mike Bostock
 */
/// <reference types="@oaksjs/plugin/assets" />
import {
  type ExportFormat,
  type InitPayload,
  type OaksPluginCallbacks,
  type OaksPluginContext,
  type SettingsValues,
  type SimpleData,
  type SimpleIndividual,
  type ThemeMode,
} from '@oaksjs/plugin';
import {
  applyOaksTheme,
  autoMountPlugin,
  createCanvasToolbar,
  createEmptyState,
  createMediaCache,
  createNoticeBanner,
  createRenderController,
  createSelectionPill,
  injectStyle,
  isCancelledError,
  isPartialSubgraph,
  mergeSettings,
  mergeSimpleData,
  type MediaCache,
} from '@oaksjs/plugin/helpers';
import * as f3 from 'family-chart';
import type { Chart, TreeDatum } from 'family-chart';
import familyChartCss from 'family-chart/styles/family-chart.css';
import { formatPersonDisplayName, simpleDataToFamilyChart, spousePairKey } from './adapter.js';
import { configureCardAndLayout, INTERACTIVE_TRANSITION_MS } from './chart-config.js';
import { exportFamilyChart } from './export.js';
import { getMessages } from './i18n.js';
import {
  buildSettingsSchema,
  DEFAULT_SETTINGS,
  getCardStyle,
  getDepth,
  getOrientation,
  type CardStyleOption,
} from './settings.js';
import pluginCss from './styles.css';
import { centerMainPreservingZoom, configureChartZoom, updateTreeWithPosition } from './zoom.js';

/**
 * Creates a self-contained set of OAKS v1 plugin lifecycle callbacks for Donatso Family Chart.
 * Exported for unit and protocol testing with `createMockPluginHost`.
 */
export function createDonatsoPluginCallbacks(
  container?: HTMLElement,
): OaksPluginCallbacks<'simple'> {
  const rootEl = document.createElement('div');
  rootEl.className = 'fc-root';

  const chartContainer = document.createElement('div');
  chartContainer.className = 'fc-chart f3';
  chartContainer.setAttribute('role', 'region');

  const renderCtrl = createRenderController();
  const selectionCtrl = createRenderController();

  let currentLocale = 'en';
  let currentTheme: ThemeMode = 'light';
  let currentSettings: SettingsValues = mergeSettings(DEFAULT_SETTINGS);
  let currentRootId: string | null = null;
  let currentSelectedId: string | null = null;

  let cachedFullData: SimpleData | null = null;
  let loadedData: SimpleData = { individuals: [], families: [] };
  let lastTruncated = false;
  let omittedParentLinks = false;
  let pendingSettings = false;

  let hasUserInteracted = false;
  let isLoading = false;
  let hasLoadError = false;

  let chartInstance: Chart | null = null;
  let mountedCardStyle: CardStyleOption | null = null;
  let lastRenderedMainId: string | null = null;
  let personToInternalId = new Map<string, string>();
  let internalToPersonId = new Map<string, string>();
  let mediaCache: MediaCache | null = null;
  const avatarsByPersonId = new Map<string, string>();
  const resolvedSelectedPeople = new Map<string, SimpleIndividual>();
  let activeCtx: OaksPluginContext<'simple'> | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let resizeRafId: number | null = null;
  let dragStart: { x: number; y: number } | null = null;
  let pointerMoved = false;
  let suppressNextClick = false;
  let suppressClickTimer: ReturnType<typeof setTimeout> | null = null;
  let listenersAttached = false;
  let upstreamStyleEl: HTMLStyleElement | null = null;
  let pluginStyleEl: HTMLStyleElement | null = null;

  function hasCurrentChart(): boolean {
    return (
      !!chartInstance &&
      !!currentRootId &&
      lastRenderedMainId === currentRootId &&
      !isLoading &&
      !hasLoadError
    );
  }

  function toInternalId(personId: string | null): string | null {
    return personId ? (personToInternalId.get(personId) ?? null) : null;
  }

  function toPersonId(internalId: string | null | undefined): string | null {
    return internalId ? (internalToPersonId.get(internalId) ?? null) : null;
  }

  function stepZoom(amount: number): void {
    const svg = chartContainer.querySelector<SVGSVGElement>('svg.main_svg');
    if (!svg) return;
    hasUserInteracted = true;
    f3.handlers.manualZoom({ amount, svg, transition_time: 180 });
  }

  // Bottom-right standard OAKS pan/zoom toolbar (−, ⤢, +, ⌖)
  const initialMessages = getMessages(currentLocale);
  chartContainer.setAttribute('aria-label', initialMessages.chartLabel);
  const toolbar = createCanvasToolbar({
    labels: {
      zoomOut: initialMessages.zoomOut,
      zoomFit: initialMessages.fitBtn,
      zoomIn: initialMessages.zoomIn,
      center: initialMessages.centerBtn,
    },
    onZoomOut: () => stepZoom(0.8),
    onFit: () => {
      hasUserInteracted = false;
      chartInstance?.updateTree({ tree_position: 'fit' });
    },
    onZoomIn: () => stepZoom(1.25),
    onCenter: () => {
      if (chartInstance) {
        centerMainPreservingZoom(chartInstance, INTERACTIVE_TRANSITION_MS);
      }
    },
  });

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

  /**
   * Updates localized toolbar tooltips/aria-labels, theme, notice banner, and selection pill.
   */
  function updateChromeText(): void {
    const s = getMessages(currentLocale);
    chartContainer.setAttribute('aria-label', s.chartLabel);
    toolbar.setLabels({
      zoomOut: s.zoomOut,
      zoomFit: s.fitBtn,
      zoomIn: s.zoomIn,
      center: s.centerBtn,
    });

    applyOaksTheme(currentTheme);
    syncPartialNotice();
    syncSelectionPill();
  }

  /**
   * Shows or hides the dismissible top-left partial-source notice banner.
   */
  function syncPartialNotice(): void {
    const s = getMessages(currentLocale);
    if (!hasCurrentChart() || (!lastTruncated && !omittedParentLinks)) {
      noticeBanner.hide();
      return;
    }
    noticeBanner.show(
      [lastTruncated && s.partialNotice, omittedParentLinks && s.parentNotice]
        .filter(Boolean)
        .join(' '),
      s.dismissNotice,
    );
  }

  /**
   * Syncs the bottom-left selection pill with the currently selected non-root person,
   * fetching their display name via `ctx.getPeople` when not yet in the local subgraph.
   */
  function syncSelectionPill(): void {
    const s = getMessages(currentLocale);
    if (!hasCurrentChart() || !currentSelectedId || currentSelectedId === currentRootId) {
      selectionCtrl.cancel();
      selectionPill.update(null);
      return;
    }
    const selectedId = currentSelectedId;
    const person =
      loadedData.individuals.find((ind) => ind.id === selectedId) ??
      resolvedSelectedPeople.get(selectedId);
    const label = person
      ? formatPersonDisplayName(person, currentLocale)
      : s.selectedPersonFallback;

    selectionPill.update({
      label,
      actionLabel: s.setRoot,
      onAction: () => promoteToRoot(selectedId),
    });

    if (!person && activeCtx) {
      const ctx = activeCtx;
      void selectionCtrl
        .run(async (token) => {
          const res = await ctx.getPeople(
            { ids: [selectedId], depth: 0 },
            { signal: token.signal },
          );
          if (!token.isCurrent() || currentSelectedId !== selectedId) return;
          const fetched = res.data.individuals.find((ind) => ind.id === selectedId);
          if (!fetched) return;
          resolvedSelectedPeople.set(selectedId, fetched);
          selectionPill.update({
            label: formatPersonDisplayName(fetched, currentLocale),
            actionLabel: getMessages(currentLocale).setRoot,
            onAction: () => promoteToRoot(selectedId),
          });
        })
        .catch((err) => {
          if (!isCancelledError(err)) {
            // Keep raw ID fallback if off-graph lookup fails
          }
        });
    }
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
      lastRenderedMainId = null;
      selectionCtrl.cancel();
      emptyState.show(message);
      chartContainer.style.visibility = 'hidden';
      toolbar.element.hidden = true;
      selectionPill.update(null);
    }
  }

  function isCardSelected(internalId: string | null): boolean {
    return currentSelectedId !== null && toPersonId(internalId) === currentSelectedId;
  }

  function applySelectionHighlight(): void {
    chartContainer.querySelectorAll<HTMLElement | SVGElement>('.card[data-id]').forEach((el) => {
      const isSelected = isCardSelected(el.getAttribute('data-id'));
      el.classList.toggle('oaks-selected', isSelected);
      el.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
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
   * re-centering immediately on eager datasets when `personId` is already loaded.
   */
  function promoteToRoot(personId: string): void {
    if (!activeCtx || personId === currentRootId) return;
    currentSelectedId = personId;
    hasUserInteracted = false;
    activeCtx.selectPerson(personId);
    activeCtx.setRootPerson(personId);
    const internalId = toInternalId(personId);
    if (
      hasCurrentChart() &&
      activeCtx.init.sourceInfo.isEager &&
      chartInstance &&
      internalId &&
      loadedData.individuals.some((ind) => ind.id === personId)
    ) {
      currentRootId = personId;
      lastRenderedMainId = personId;
      chartInstance.updateMainId(internalId);
      updateTreeWithPosition(chartInstance, 'main_to_middle', INTERACTIVE_TRANSITION_MS);
    }
    applySelectionHighlight();
    syncSelectionPill();
  }

  /**
   * Handles single clicks on any person card: selects the person without re-rooting so
   * sibling panes (such as Person Info) can inspect them without rearranging the tree.
   */
  function handleCardClick(e: MouseEvent, d: TreeDatum): void {
    if (e.defaultPrevented || suppressNextClick) return;
    const pid = toPersonId(d.data.id);
    if (pid) selectPersonById(pid);
  }

  /**
   * Fetches up to 60 portrait thumbnails via the OAKS media cache and populates `avatarsByPersonId`,
   * prioritizing the current root and visible tree nodes before other individuals.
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

    const visibleIds = new Set<string>();
    const treeData = chartInstance?.store?.getTree?.()?.data;
    if (treeData) {
      for (const d of treeData) {
        const pid = toPersonId(d.data?.id);
        if (pid) visibleIds.add(pid);
      }
    }

    const priority = (id: string): number => {
      if (id === currentRootId) return 0;
      if (visibleIds.has(id)) return 1;
      return 2;
    };

    const candidates = simple.individuals
      .filter((ind) => ind.primaryMediaId && !avatarsByPersonId.has(ind.id))
      .sort((a, b) => priority(a.id) - priority(b.id))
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
   * Applies tree update with camera positioning using zoom-preserving helpers instead of
   * upstream `tree_position: 'main_to_middle'`.
   */
  function applyTreePosition(
    chart: Chart,
    position: 'fit' | 'main_to_middle' | 'inherit',
    transitionTime?: number,
  ): void {
    if (position === 'inherit') {
      chart.updateTree({
        tree_position: 'inherit',
        ...(transitionTime !== undefined ? { transition_time: transitionTime } : {}),
      });
      return;
    }
    if (transitionTime !== undefined) {
      if (position === 'main_to_middle') {
        chart.updateTree({ tree_position: 'inherit', transition_time: transitionTime });
        centerMainPreservingZoom(chart, transitionTime);
      } else {
        chart.updateTree({ tree_position: 'fit', transition_time: transitionTime });
      }
      return;
    }
    updateTreeWithPosition(chart, position, INTERACTIVE_TRANSITION_MS);
  }

  /**
   * Mounts or updates the `family-chart` visualization for the currently loaded dataset.
   */
  function renderChart(
    mode: 'recreate' | 'data' | 'focus' | 'configure',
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
    if (!rootExists) {
      showEmpty(s.notFound);
      syncPartialNotice();
      return;
    }
    const effectiveMainId = currentRootId;

    showEmpty(null);

    const style = getCardStyle(currentSettings);
    const existingInternalMainId = toInternalId(effectiveMainId);
    if (mode === 'focus' && chartInstance && mountedCardStyle === style && existingInternalMainId) {
      if (lastRenderedMainId !== effectiveMainId) {
        lastRenderedMainId = effectiveMainId;
        chartInstance.updateMainId(existingInternalMainId);
        applyTreePosition(chartInstance, position, renderOptions.transitionTime);
      }
      syncPartialNotice();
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
    personToInternalId = adapted.personToInternalId;
    internalToPersonId = adapted.internalToPersonId;
    omittedParentLinks = adapted.omittedParentLinks;
    const effectiveInternalMainId = personToInternalId.get(effectiveMainId)!;
    const configure = (chart: Chart) =>
      configureCardAndLayout(chart, {
        style,
        settings: currentSettings,
        marriageLabels: adapted.marriageLabels,
        interactive: true,
        onCardClick: handleCardClick,
        isCardSelected,
      });

    if (mode === 'recreate' || !chartInstance || mountedCardStyle !== style) {
      chartContainer.replaceChildren();
      chartInstance = f3.createChart(chartContainer, adapted.data);
      configureChartZoom(chartInstance);
      mountedCardStyle = style;
      configure(chartInstance);
      chartInstance.updateMainId(effectiveInternalMainId);
      chartInstance.updateTree({
        initial: true,
        transition_time: 0,
        tree_position: 'fit',
      });
      if (position === 'main_to_middle') {
        centerMainPreservingZoom(chartInstance, 0);
      }
    } else {
      if (mode === 'configure') {
        configure(chartInstance);
      } else if (
        currentSettings.showMarriageYears &&
        getOrientation(currentSettings) === 'vertical'
      ) {
        chartInstance.setLinkSpouseText((sp1: TreeDatum, sp2: TreeDatum) => {
          return adapted.marriageLabels.get(spousePairKey(sp1.data.id, sp2.data.id)) ?? '';
        });
      } else {
        chartInstance.setLinkSpouseText(null);
      }
      chartInstance.updateData(adapted.data);
      chartInstance.updateMainId(effectiveInternalMainId);
      applyTreePosition(chartInstance, position, renderOptions.transitionTime);
    }

    lastRenderedMainId = effectiveMainId;
    syncPartialNotice();
    applySelectionHighlight();
    syncSelectionPill();
  }

  /**
   * Loads required genealogy data from the host (full dataset on eager sources or bounded
   * neighborhood on remote sources), renders the chart, and kicks off non-blocking portrait
   * hydration in the background.
   */
  async function loadAndRender(
    ctx: OaksPluginContext<'simple'>,
    options: { mode?: 'recreate' | 'data' | 'focus'; position?: 'fit' | 'main_to_middle' } = {},
  ): Promise<void> {
    await renderCtrl.run(async (token) => {
      const s = getMessages(currentLocale);
      isLoading = Boolean(currentRootId);
      hasLoadError = false;
      noticeBanner.hide();
      if (!currentRootId) {
        showEmpty(s.noRoot);
        return;
      }

      const isEager = ctx.init.sourceInfo.isEager;
      let effectiveMode = options.mode ?? 'data';

      if (!cachedFullData) showEmpty(s.loading);

      try {
        if (isEager) {
          if (!cachedFullData) {
            const res = await ctx.getAll({ signal: token.signal });
            if (!token.isCurrent()) return;
            cachedFullData = res.data;
            lastTruncated = isPartialSubgraph(res, ctx.init.sourceInfo);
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
          let merged = mergeSimpleData(anc.data, desc.data);
          merged = mergeSimpleData(merged, local.data);
          loadedData = merged;
          lastTruncated = [anc, desc, local].some((r) => isPartialSubgraph(r, ctx.init.sourceInfo));
          if (effectiveMode === 'focus') effectiveMode = 'data';
        }
        isLoading = false;
        hasLoadError = false;
      } catch (err) {
        if (!token.isCurrent()) return;
        isLoading = false;
        hasLoadError = true;
        if (!isCancelledError(err))
          console.warn('donatso-family-chart-oaks: failed to load genealogy data', err);
        showEmpty(getMessages(currentLocale).loadError);
        noticeBanner.hide();
        return;
      }

      const renderPosition = options.position ?? 'fit';
      renderChart(pendingSettings ? 'recreate' : effectiveMode, renderPosition);
      pendingSettings = false;
      if (!hasCurrentChart()) return;

      // Hydrate portraits in the background so onInit / navigation resolves immediately
      void hydrateAvatars(loadedData, ctx, token.signal)
        .then((gotNewAvatars) => {
          if (gotNewAvatars && token.isCurrent()) {
            renderChart('data', hasUserInteracted ? 'inherit' : renderPosition, {
              transitionTime: 0,
            });
          }
        })
        .catch((err) => {
          if (!isCancelledError(err)) {
            console.warn('donatso-family-chart-oaks: avatar hydration failed', err);
          }
        });
    });
  }

  let chartRevision = 0;
  function startChart(
    ctx: OaksPluginContext<'simple'>,
    options: Parameters<typeof loadAndRender>[1],
  ) {
    const revision = ++chartRevision;
    rootEl.setAttribute('aria-busy', 'true');
    void loadAndRender(ctx, options)
      .catch(() => {
        if (revision !== chartRevision) return;
        hasLoadError = true;
        showEmpty(getMessages(currentLocale).loadError);
      })
      .finally(() => {
        if (revision !== chartRevision) return;
        isLoading = false;
        rootEl.setAttribute('aria-busy', 'false');
      });
  }

  // DOM event handlers on chartContainer (attached in onInit, removed in onDestroy)
  function onChartWheel(): void {
    hasUserInteracted = true;
  }

  function onChartPointerDown(e: PointerEvent): void {
    if (suppressClickTimer !== null) {
      clearTimeout(suppressClickTimer);
      suppressClickTimer = null;
    }
    suppressNextClick = false;
    pointerMoved = false;
    dragStart = { x: e.clientX, y: e.clientY };
    if (!(e.target as Element | null)?.closest('.card')) {
      hasUserInteracted = true;
    }
  }

  function onChartPointerMove(e: PointerEvent): void {
    if (!dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (dx * dx + dy * dy > 16) {
      hasUserInteracted = true;
      pointerMoved = true;
      dragStart = null;
    }
  }

  function onChartPointerEnd(): void {
    dragStart = null;
    if (pointerMoved) {
      pointerMoved = false;
      suppressNextClick = true;
      if (suppressClickTimer !== null) clearTimeout(suppressClickTimer);
      suppressClickTimer = setTimeout(() => {
        suppressClickTimer = null;
        suppressNextClick = false;
      }, 0);
    }
  }

  // Capture-phase click suppresses post-drag click releases and intercepts mini-tree icons
  // (.card_family_tree / .mini-tree) so they route consistently through promoteToRoot.
  function onChartClick(e: MouseEvent): void {
    if (suppressNextClick) {
      suppressNextClick = false;
      if (suppressClickTimer !== null) {
        clearTimeout(suppressClickTimer);
        suppressClickTimer = null;
      }
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const target = e.target as Element | null;
    const miniTree = target?.closest('.card_family_tree, .mini-tree');
    if (!miniTree) return;
    const cardEl = miniTree.closest<HTMLElement | SVGElement>('.card[data-id]');
    const pid = toPersonId(cardEl?.getAttribute('data-id'));
    if (!pid) return;
    e.preventDefault();
    e.stopPropagation();
    promoteToRoot(pid);
  }

  // Capture-phase dblclick prevents racing with D3's dblclick.zoom handler on #f3Canvas
  function onChartDblClick(e: MouseEvent): void {
    const target = e.target as Element | null;
    if (target?.closest('.f3-toggle-div')) return;
    const cardEl = target?.closest<HTMLElement | SVGElement>('.card[data-id]');
    const pid = toPersonId(cardEl?.getAttribute('data-id'));
    if (!pid) return;
    e.preventDefault();
    e.stopPropagation();
    window.getSelection()?.removeAllRanges();
    promoteToRoot(pid);
  }

  // Keyboard navigation on focused person cards: Enter -> re-root, Space -> select
  function onChartKeyDown(e: KeyboardEvent): void {
    const cardEl = (e.target as Element | null)?.closest<HTMLElement | SVGElement>(
      '.card[data-id]',
    );
    const pid = toPersonId(cardEl?.getAttribute('data-id'));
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
    chartContainer.addEventListener('click', onChartClick, true);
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
    chartContainer.removeEventListener('click', onChartClick, true);
    chartContainer.removeEventListener('dblclick', onChartDblClick, true);
    chartContainer.removeEventListener('keydown', onChartKeyDown);
    listenersAttached = false;
    dragStart = null;
    pointerMoved = false;
    suppressNextClick = false;
    if (suppressClickTimer !== null) {
      clearTimeout(suppressClickTimer);
      suppressClickTimer = null;
    }
  }

  return {
    async onInit(init: InitPayload, ctx: OaksPluginContext<'simple'>) {
      // Inject OAKS base theme first, then bundled upstream CSS, then plugin overrides
      applyOaksTheme(init.theme);
      upstreamStyleEl = injectStyle(familyChartCss, 'oaks-family-chart-upstream-css');
      pluginStyleEl = injectStyle(pluginCss, 'oaks-family-chart-plugin-css');

      const app = container ?? document.getElementById('app');
      if (app && rootEl.parentElement !== app) {
        app.replaceChildren(rootEl);
      }

      activeCtx = ctx;
      currentLocale = init.locale;
      currentTheme = init.theme;
      currentRootId = init.rootPersonId;
      currentSelectedId = init.selectedPersonId;
      currentSettings = mergeSettings(DEFAULT_SETTINGS, init.settings);
      cachedFullData = null;
      loadedData = { individuals: [], families: [] };
      lastTruncated = false;
      pendingSettings = false;
      omittedParentLinks = false;
      isLoading = false;
      hasLoadError = false;
      lastRenderedMainId = null;
      personToInternalId.clear();
      internalToPersonId.clear();
      noticeBanner.resetDismissed();
      hasUserInteracted = false;
      selectionCtrl.cancel();
      resolvedSelectedPeople.clear();
      mediaCache?.clear();
      mediaCache = null;
      avatarsByPersonId.clear();

      attachChartListeners();

      if (resizeRafId !== null) {
        cancelAnimationFrame(resizeRafId);
        resizeRafId = null;
      }
      resizeObserver?.disconnect();
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          const rect = chartContainer.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          if (hasUserInteracted || !hasCurrentChart()) return;
          if (resizeRafId !== null) cancelAnimationFrame(resizeRafId);
          resizeRafId = requestAnimationFrame(() => {
            resizeRafId = null;
            const r = chartContainer.getBoundingClientRect();
            if (r.width <= 0 || r.height <= 0) return;
            if (!hasUserInteracted && chartInstance && hasCurrentChart()) {
              chartInstance.updateTree({ tree_position: 'fit', transition_time: 0 });
            }
          });
        });
        resizeObserver.observe(chartContainer);
      }

      updateChromeText();
      startChart(ctx, { mode: 'recreate', position: 'fit' });

      return {
        settingsSchema: buildSettingsSchema(currentLocale),
        supportedExports: ['svg', 'png', 'print-html'] as ExportFormat[],
      };
    },

    async onRootPersonChange(personId, ctx) {
      currentRootId = personId;
      hasUserInteracted = false;
      startChart(ctx, { mode: 'focus', position: 'main_to_middle' });
    },

    onSelectedPersonChange(personId) {
      currentSelectedId = personId;
      applySelectionHighlight();
      syncSelectionPill();
    },

    async onSettingsChange(nextSettings, ctx) {
      const prev = currentSettings;
      currentSettings = mergeSettings(DEFAULT_SETTINGS, nextSettings);

      const depthsChanged =
        getDepth(currentSettings, 'ancestryDepth', 4) !== getDepth(prev, 'ancestryDepth', 4) ||
        getDepth(currentSettings, 'progenyDepth', 3) !== getDepth(prev, 'progenyDepth', 3);
      if (currentRootId && !ctx.init.sourceInfo.isEager && depthsChanged) {
        hasUserInteracted = false;
        startChart(ctx, { mode: 'recreate', position: 'fit' });
        return;
      }
      // Store preferences without reviving a stale graph or cancelling an in-flight query.
      if (!hasCurrentChart()) {
        pendingSettings = true;
        return;
      }

      const geometryChanged =
        depthsChanged ||
        getCardStyle(currentSettings) !== getCardStyle(prev) ||
        getOrientation(currentSettings) !== getOrientation(prev) ||
        Boolean(currentSettings.showSiblings) !== Boolean(prev.showSiblings);
      const cardsChanged =
        Boolean(currentSettings.duplicateToggle) !== Boolean(prev.duplicateToggle) ||
        Boolean(currentSettings.showMiniTree) !== Boolean(prev.showMiniTree) ||
        Boolean(currentSettings.showDates) !== Boolean(prev.showDates);

      if (geometryChanged) {
        hasUserInteracted = false;
        renderChart('recreate', 'fit');
      } else {
        renderChart(cardsChanged ? 'configure' : 'data', hasUserInteracted ? 'inherit' : 'fit', {
          transitionTime: 0,
        });
      }

      if (Boolean(currentSettings.showAvatars) && !Boolean(prev.showAvatars) && activeCtx) {
        const token = renderCtrl.begin();
        void hydrateAvatars(loadedData, activeCtx, token.signal)
          .then((gotNewAvatars) => {
            if (gotNewAvatars && token.isCurrent()) {
              renderChart('data', hasUserInteracted ? 'inherit' : 'fit', { transitionTime: 0 });
            }
          })
          .catch((err) => {
            if (!isCancelledError(err)) {
              console.warn('donatso-family-chart-oaks: avatar hydration failed', err);
            }
          });
      }
    },

    async onLocaleChange(locale, ctx) {
      currentLocale = locale;
      updateChromeText();
      ctx.setSettingsSchema(buildSettingsSchema(locale));
      if (hasLoadError) {
        showEmpty(getMessages(currentLocale).loadError);
        noticeBanner.hide();
        return;
      }
      if (isLoading) {
        showEmpty(getMessages(currentLocale).loading);
        return;
      }
      renderChart('data', 'inherit', { transitionTime: 0 });
    },

    onThemeChange(theme) {
      currentTheme = theme;
      applyOaksTheme(theme);
    },

    async onExport(format, options) {
      if (!hasCurrentChart()) throw new Error('Nothing to export');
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
      ++chartRevision;
      renderCtrl.cancel();
      selectionCtrl.cancel();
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
      resolvedSelectedPeople.clear();
      chartContainer.replaceChildren();
      rootEl.remove();
      upstreamStyleEl?.remove();
      upstreamStyleEl = null;
      pluginStyleEl?.remove();
      pluginStyleEl = null;
      cachedFullData = null;
      loadedData = { individuals: [], families: [] };
      isLoading = false;
      hasLoadError = false;
      chartInstance = null;
      mountedCardStyle = null;
      lastRenderedMainId = null;
      personToInternalId.clear();
      internalToPersonId.clear();
      activeCtx = null;
    },
  };
}

if (typeof document !== 'undefined' && document.getElementById('app')) {
  autoMountPlugin<'simple'>(() => createDonatsoPluginCallbacks());
}
