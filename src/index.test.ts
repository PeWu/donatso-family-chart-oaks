// @vitest-environment jsdom
/**
 * Protocol and lifecycle tests for Donatso Family Chart using `createMockPluginHost`.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createPlugin, type SimpleData } from '@oaksjs/plugin';
import { createMockPluginHost } from '@oaksjs/devtools/test-harness';

interface MockChartRecord {
  data: Array<{ id: string; data: Record<string, unknown> }>;
  mainId: string | null;
  updateTreeCalls: Array<Record<string, unknown>>;
  updateDataCalls: number;
  updateMainIdCalls: string[];
  setLinkSpouseTextCalls: number;
  visibleIds: string[];
}

const chartRecords: MockChartRecord[] = [];
const cardToMiddleCalls: Array<Record<string, unknown>> = [];

vi.mock('family-chart/styles/family-chart.css', () => ({ default: '' }));
vi.mock('./styles.css', () => ({ default: '' }));

vi.mock('family-chart', () => {
  const createChart = vi.fn((container: HTMLElement, initialData: MockChartRecord['data']) => {
    const record: MockChartRecord = {
      data: initialData,
      mainId: initialData[0]?.id ?? null,
      updateTreeCalls: [],
      updateDataCalls: 0,
      updateMainIdCalls: [],
      setLinkSpouseTextCalls: 0,
      visibleIds: initialData.slice(0, 2).map((d) => d.id),
    };
    chartRecords.push(record);

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('main_svg');
    svg.getBoundingClientRect = () =>
      ({
        width: 1000,
        height: 700,
        top: 0,
        left: 0,
        right: 1000,
        bottom: 700,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    container.appendChild(svg);

    const syncCards = () => {
      container.querySelectorAll('.card').forEach((el) => el.remove());
      for (const d of record.data) {
        const card = document.createElement('div');
        card.className = 'card';
        card.setAttribute('data-id', d.id);
        container.appendChild(card);
      }
    };

    const cardApi = {
      setCardDim: vi.fn().mockReturnThis(),
      setStyle: vi.fn().mockReturnThis(),
      setMiniTree: vi.fn().mockReturnThis(),
      setCardImageField: vi.fn().mockReturnThis(),
      setOnHoverPathToMain: vi.fn().mockReturnThis(),
      setCardDisplay: vi.fn().mockReturnThis(),
      setOnCardClick: vi.fn().mockReturnThis(),
      setOnCardUpdate: vi.fn().mockReturnThis(),
    };

    const chart = {
      svg,
      setOrientationHorizontal: vi.fn().mockReturnThis(),
      setOrientationVertical: vi.fn().mockReturnThis(),
      setCardXSpacing: vi.fn().mockReturnThis(),
      setCardYSpacing: vi.fn().mockReturnThis(),
      setAncestryDepth: vi.fn().mockReturnThis(),
      setProgenyDepth: vi.fn().mockReturnThis(),
      setShowSiblingsOfMain: vi.fn().mockReturnThis(),
      setDuplicateBranchToggle: vi.fn().mockReturnThis(),
      setSingleParentEmptyCard: vi.fn().mockReturnThis(),
      setTransitionTime: vi.fn().mockReturnThis(),
      setBeforeUpdate: vi.fn().mockReturnThis(),
      setLinkSpouseText: vi.fn(() => {
        record.setLinkSpouseTextCalls += 1;
        return chart;
      }),
      setCardSvg: vi.fn(() => cardApi),
      setCardHtml: vi.fn(() => cardApi),
      updateMainId: vi.fn((id: string) => {
        record.mainId = id;
        record.updateMainIdCalls.push(id);
        return chart;
      }),
      updateData: vi.fn((nextData: MockChartRecord['data']) => {
        record.data = nextData;
        record.updateDataCalls += 1;
        return chart;
      }),
      updateTree: vi.fn((props: Record<string, unknown> = {}) => {
        record.updateTreeCalls.push(props);
        syncCards();
        return chart;
      }),
      store: {
        getTree: () => ({
          data: record.visibleIds.map((id, idx) => ({
            data: { id },
            x: idx * 100,
            y: idx * 50,
          })),
        }),
        getTreeMainDatum: () => ({
          data: { id: record.mainId ?? '' },
          x: 120,
          y: 80,
        }),
      },
    };
    return chart;
  });

  return {
    createChart,
    handlers: {
      getCurrentZoom: vi.fn(() => ({ k: 0.75, x: 10, y: 20 })),
      cardToMiddle: vi.fn((args: Record<string, unknown>) => {
        cardToMiddleCalls.push(args);
      }),
      manualZoom: vi.fn(),
    },
  };
});

import { createDonatsoPluginCallbacks } from './index.js';

const sampleData: SimpleData = {
  individuals: [
    {
      id: 'I1',
      name: { full: 'Jan Kowalski', given: 'Jan', surname: 'Kowalski' },
      sex: 'M',
      famc: [],
      fams: ['F1'],
      mediaIds: ['M1'],
      primaryMediaId: 'M1',
    },
    {
      id: 'I2',
      name: { full: 'Anna Nowak', given: 'Anna', surname: 'Nowak' },
      sex: 'F',
      famc: [],
      fams: ['F1'],
      mediaIds: ['M2'],
      primaryMediaId: 'M2',
    },
    {
      id: 'I3',
      name: { full: 'Piotr Kowalski', given: 'Piotr', surname: 'Kowalski' },
      sex: 'M',
      famc: ['F1'],
      fams: [],
      mediaIds: ['M3'],
      primaryMediaId: 'M3',
    },
  ],
  families: [{ id: 'F1', husb: 'I1', wife: 'I2', children: ['I3'] }],
};

describe('createDonatsoPluginCallbacks protocol & lifecycle', () => {
  let container: HTMLDivElement;

  beforeEach(() => {
    chartRecords.length = 0;
    cardToMiddleCalls.length = 0;
    container = document.createElement('div');
    container.id = 'app';
    document.body.replaceChildren(container);
    if (!URL.createObjectURL) {
      URL.createObjectURL = vi.fn(() => 'blob:mock-avatar');
    } else {
      vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-avatar');
    }
    if (!URL.revokeObjectURL) {
      URL.revokeObjectURL = vi.fn();
    } else {
      vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('resolves onInit immediately without blocking on portrait hydration and passes initial: true, transition_time: 0', async () => {
    let resolveMedia!: (val: { mediaId: string; mimeType: string; data: ArrayBuffer }) => void;
    const requestedMediaIds: string[] = [];

    const host = createMockPluginHost({
      defaultData: sampleData,
      onGetMedia: (params) => {
        requestedMediaIds.push(params.mediaId);
        return new Promise((resolve) => {
          resolveMedia = resolve;
        });
      },
    });

    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();

    // onInit must resolve even though getMedia has not resolved yet
    const ready = await host.init({ rootPersonId: 'I1', selectedPersonId: null });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );
    expect(ready.supportedExports).toEqual(['svg', 'png', 'print-html']);
    expect(ready.settingsSchema.sections.length).toBeGreaterThan(0);
    expect(chartRecords).toHaveLength(1);
    expect(chartRecords[0]!.updateTreeCalls[0]).toEqual({
      initial: true,
      transition_time: 0,
      tree_position: 'fit',
    });

    // Background media fetch should have started with root prioritized first
    await vi.waitFor(() => expect(requestedMediaIds[0]).toBe('M1'));

    // Clean up unresolved media promise via destroy
    resolveMedia({ mediaId: 'M1', mimeType: 'image/png', data: new ArrayBuffer(4) });
    handle.destroy();
    host.close();
  });

  it('handles onRootPersonChange using zoom-preserving helper instead of upstream main_to_middle', async () => {
    const host = createMockPluginHost({
      defaultData: sampleData,
      onGetMedia: () => ({ mediaId: 'M1', mimeType: 'image/png', data: new ArrayBuffer(4) }),
    });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    await host.setRootPerson('I2');
    const rec = chartRecords[0]!;
    expect(rec.mainId).toBe('p1');
    // updateTreeWithPosition calls updateTree({ tree_position: 'inherit' }) + centerMainPreservingZoom
    expect(rec.updateTreeCalls.at(-1)).toEqual({ tree_position: 'inherit' });
    expect(cardToMiddleCalls.length).toBeGreaterThanOrEqual(1);
    expect(cardToMiddleCalls.at(-1)).toMatchObject({ scale: 0.75 });
    // Never pass upstream tree_position: 'main_to_middle' directly
    for (const call of rec.updateTreeCalls) {
      expect(call.tree_position).not.toBe('main_to_middle');
    }

    handle.destroy();
    host.close();
  });

  it('resolves off-graph selected person display name via getPeople in selection pill', async () => {
    const host = createMockPluginHost({
      defaultData: sampleData,
      onGetPeople: (params) => ({
        format: 'simple',
        data: {
          individuals: params.ids.map((id) => ({
            id,
            name: { full: 'Maria Curie', given: 'Maria', surname: 'Curie' },
            sex: 'F',
            famc: [],
            fams: [],
            mediaIds: [],
          })),
          families: [],
        },
        complete: false,
      }),
    });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    await host.setSelectedPerson('I99');
    await vi.waitFor(() =>
      expect(container.querySelector('.oaks-pill-label')?.textContent).toBe('Maria Curie'),
    );
    expect(host.queries.some((q) => q.method === 'getPeople')).toBe(true);

    // Selecting an in-graph person highlights .card[data-id] using synthetic internal ID
    await host.setSelectedPerson('I2');
    expect(
      container.querySelector('.card[data-id="p1"]')?.classList.contains('oaks-selected'),
    ).toBe(true);

    handle.destroy();
    host.close();
  });

  it('does not optimistically mutate root on non-eager source when promoting via pill', async () => {
    const host = createMockPluginHost({
      defaultData: sampleData,
      sourceInfo: { isEager: false },
    });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    await host.setSelectedPerson('I2');
    const pillBtn = container.querySelector<HTMLButtonElement>('.oaks-pill-btn');
    expect(pillBtn).not.toBeNull();
    pillBtn!.click();
    await vi.waitFor(() => expect(host.rootRequests).toEqual(['I2']));
    // updateMainId should NOT have been called optimistically for I2 on non-eager source
    expect(chartRecords[0]!.updateMainIdCalls).toEqual(['p0']);

    handle.destroy();
    host.close();
  });

  it('handles onSettingsChange, onLocaleChange (preserving camera after interaction), and onThemeChange', async () => {
    const host = createMockPluginHost({ defaultData: sampleData });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    await host.setSettings({ orientation: 'horizontal', showAvatars: false });
    expect(chartRecords).toHaveLength(2);

    // Simulate user wheel zoom interaction
    const chartEl = container.querySelector('.fc-chart')!;
    chartEl.dispatchEvent(new Event('wheel'));

    await host.setLocale('pl');
    await vi.waitFor(() =>
      expect(host.settingsSchemas.at(-1)?.sections[0]?.title).toBe('Układ drzewa'),
    );
    // Camera preserved via tree_position: 'inherit' without recreating chart instance
    expect(chartRecords).toHaveLength(2);
    expect(chartRecords[1]!.updateTreeCalls.at(-1)).toEqual({
      tree_position: 'inherit',
      transition_time: 0,
    });

    await host.setTheme('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    handle.destroy();
    host.close();
  });

  it('swallows OaksProtocolError(CANCELLED) without fatalError', async () => {
    let callCount = 0;
    const host = createMockPluginHost({
      defaultData: sampleData,
      sourceInfo: { isEager: false },
      onGetAncestors: () => {
        callCount += 1;
        if (callCount === 1) {
          throw {
            code: 'CANCELLED',
            message: 'Cancelled',
            retryable: false,
          };
        }
        return { format: 'simple', data: sampleData, complete: false };
      },
    });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    expect(host.fatalErrors).toEqual([]);

    handle.destroy();
    host.close();
  });

  it('shows empty state when rootPersonId is null or dataset is empty and cleans up onDestroy', async () => {
    const host = createMockPluginHost({
      defaultData: { individuals: [], families: [] },
    });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: null, settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    const emptyEl = container.querySelector<HTMLElement>('.oaks-empty');
    const toolbarEl = container.querySelector<HTMLElement>('.oaks-toolbar');
    expect(emptyEl?.hidden).toBe(false);
    expect(toolbarEl?.hidden).toBe(true);

    await host.setRootPerson('I1');
    expect(emptyEl?.hidden).toBe(false);
    expect(toolbarEl?.hidden).toBe(true);

    handle.destroy();
    expect(container.querySelector('.fc-root')).toBeNull();
    expect(document.getElementById('oaks-family-chart-upstream-css')).toBeNull();
    expect(document.getElementById('oaks-family-chart-plugin-css')).toBeNull();
    host.close();
  });

  it('catches non-CANCELLED query errors and shows localized in-pane error state without fatalError', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const host = createMockPluginHost({
      defaultData: sampleData,
      sourceInfo: { isEager: true },
      onGetAll: () => {
        throw {
          code: 'NETWORK_ERROR',
          message: 'Upstream timeout',
          retryable: true,
        };
      },
    });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', locale: 'en', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    expect(host.fatalErrors).toEqual([]);
    const emptyEl = container.querySelector<HTMLElement>('.oaks-empty');
    expect(emptyEl?.hidden).toBe(false);
    expect(emptyEl?.textContent).toBe('Failed to load family data. Please try again.');
    expect(warnSpy).toHaveBeenCalled();

    handle.destroy();
    host.close();
  });

  it('intercepts mini-tree clicks via capture listener and ignores dblclick on .f3-toggle-div', async () => {
    const host = createMockPluginHost({ defaultData: sampleData });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    const cardI2 = container.querySelector<HTMLElement>('.card[data-id="p1"]')!;
    const miniTree = document.createElement('span');
    miniTree.className = 'mini-tree';
    cardI2.appendChild(miniTree);

    const toggleDiv = document.createElement('div');
    toggleDiv.className = 'f3-toggle-div';
    cardI2.appendChild(toggleDiv);

    // Double-clicking .f3-toggle-div must NOT promote to root
    expect(
      toggleDiv.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, cancelable: true })),
    ).toBe(true);
    expect(host.rootRequests).toEqual([]);

    // Clicking .mini-tree must route through promoteToRoot with original person ID
    miniTree.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(host.rootRequests).toEqual(['I2']));

    handle.destroy();
    host.close();
  });

  it('guards ResizeObserver against 0x0 hidden containers and preserves camera on locale change', async () => {
    const resizeHolder: { cb: ResizeObserverCallback | null } = { cb: null };
    class MockResizeObserver {
      constructor(cb: ResizeObserverCallback) {
        resizeHolder.cb = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    vi.stubGlobal('ResizeObserver', MockResizeObserver);

    const host = createMockPluginHost({ defaultData: sampleData });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', locale: 'en', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    const chartEl = container.querySelector<HTMLElement>('.fc-chart')!;
    expect(chartEl.getAttribute('role')).toBe('region');
    expect(chartEl.getAttribute('aria-label')).toBe('Family tree chart');

    const callsBeforeResize = chartRecords[0]!.updateTreeCalls.length;
    chartEl.getBoundingClientRect = () =>
      ({
        width: 0,
        height: 0,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect;
    const frameSpy = vi.spyOn(window, 'requestAnimationFrame');
    resizeHolder.cb?.([], {} as ResizeObserver);
    expect(frameSpy).not.toHaveBeenCalled();
    expect(chartRecords[0]!.updateTreeCalls.length).toBe(callsBeforeResize);

    // Locale change must preserve camera ('inherit') even before any user interaction
    await host.setLocale('pl');
    expect(chartEl.getAttribute('aria-label')).toBe('Wykres drzewa rodzinnego');
    expect(chartRecords[0]!.updateTreeCalls.at(-1)).toEqual({
      tree_position: 'inherit',
      transition_time: 0,
    });

    vi.unstubAllGlobals();
    handle.destroy();
    host.close();
  });

  it('suppresses mini-tree click after pan-drag, avoids remote re-fetch on cosmetic toggles, preserves loadError on locale change, and shows not-found/loading/fallback labels', async () => {
    let resolvePeople!: (val: { format: 'simple'; data: SimpleData; complete: boolean }) => void;
    const host = createMockPluginHost<'simple'>({
      defaultData: sampleData,
      sourceInfo: { isEager: false },
      onGetPeople: (params) => {
        if (params.ids.includes('I_EXT')) {
          return new Promise((resolve) => {
            resolvePeople = resolve;
          });
        }
        return { format: 'simple', data: sampleData, complete: false };
      },
    });

    // Factory creation must not mutate DOM or inject styles before onInit
    const callbacks = createDonatsoPluginCallbacks(container);
    expect(container.querySelector('.fc-root')).toBeNull();
    expect(document.getElementById('oaks-family-chart-plugin-css')).toBeNull();

    const handle = createPlugin<'simple'>(callbacks, { port: host.port });
    await host.waitForBooted();
    const ready = await host.init({
      rootPersonId: 'I1',
      locale: 'pl',
      settings: { showAvatars: false },
    });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    // showMarriageYears includes vertical-only description
    const cardsSection = ready.settingsSchema.sections.find((s) => s.id === 'cards');
    const marriageField = cardsSection?.fields.find((f) => f.key === 'showMarriageYears');
    expect(marriageField?.description).toBe('Tylko układ pionowy');

    // Off-graph selection shows localized fallback while getPeople is pending (never raw ID)
    await host.setSelectedPerson('I_EXT');
    expect(container.querySelector('.oaks-pill-label')?.textContent).toBe('Wybrana osoba');
    expect(container.querySelector('.oaks-pill-label')?.textContent).not.toContain('I_EXT');
    resolvePeople({
      format: 'simple',
      data: {
        individuals: [
          {
            id: 'I_EXT',
            name: { full: 'Zofia Nowak', given: 'Zofia', surname: 'Nowak' },
            sex: 'F',
            famc: [],
            fams: [],
            mediaIds: [],
          },
        ],
        families: [],
      },
      complete: false,
    });
    await vi.waitFor(() =>
      expect(container.querySelector('.oaks-pill-label')?.textContent).toBe('Zofia Nowak'),
    );

    // Cosmetic setting change (showMarriageYears) must NOT re-fetch remote RPCs or recreate chart
    const queriesBefore = host.queries.length;
    const chartsBefore = chartRecords.length;
    await host.setSettings({ showAvatars: false, showMarriageYears: false });
    expect(host.queries.length).toBe(queriesBefore);
    expect(chartRecords.length).toBe(chartsBefore);

    // Pan-drag (> 4px) released over .mini-tree must NOT trigger promoteToRoot
    const chartEl = container.querySelector<HTMLElement>('.fc-chart')!;
    const cardI2 = container.querySelector<HTMLElement>('.card[data-id="p1"]')!;
    const miniTree = document.createElement('span');
    miniTree.className = 'mini-tree';
    cardI2.appendChild(miniTree);

    chartEl.dispatchEvent(
      new MouseEvent('pointerdown', { bubbles: true, clientX: 100, clientY: 100 }),
    );
    chartEl.dispatchEvent(
      new MouseEvent('pointermove', { bubbles: true, clientX: 120, clientY: 100 }),
    );
    chartEl.dispatchEvent(
      new MouseEvent('pointerup', { bubbles: true, clientX: 120, clientY: 100 }),
    );
    const released = new MouseEvent('click', { bubbles: true, cancelable: true });
    miniTree.dispatchEvent(released);
    expect(released.defaultPrevented).toBe(true);
    expect(chartRecords[0]!.mainId).toBe('p0');
    expect(host.rootRequests).toEqual([]);

    // Missing root person shows localized not-found message instead of silently falling back
    await host.setRootPerson('MISSING_ID');
    const emptyEl = container.querySelector<HTMLElement>('.oaks-empty')!;
    expect(emptyEl.hidden).toBe(false);
    expect(emptyEl.textContent).toContain('Nie znaleziono');

    handle.destroy();
    host.close();
  });

  it.each(['svg', 'rect'])(
    'keeps the selected root and camera on %s display changes and rejects missing roots',
    async (cardStyle) => {
      const host = createMockPluginHost({ defaultData: sampleData });
      const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
        port: host.port,
      });
      await host.waitForBooted();
      const settings = { cardStyle, showAvatars: false };
      await host.init({ rootPersonId: 'I1', selectedPersonId: null, settings });
      await vi.waitFor(() =>
        expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
      );
      const root = () => container.querySelector('.card[data-id="p0"]')!;
      expect(root().getAttribute('aria-pressed')).toBe('false');
      root().dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      expect(root().classList.contains('oaks-selected')).toBe(true);
      await host.setSelectedPerson('I2');
      expect(root().getAttribute('aria-pressed')).toBe('false');
      await host.setSelectedPerson('I1');
      container.querySelector('.fc-chart')!.dispatchEvent(new Event('wheel'));
      await host.setSettings({ ...settings, showDates: false });
      await host.setSettings({ ...settings, showDates: false, showMiniTree: false });
      expect(chartRecords).toHaveLength(1);
      expect(chartRecords[0]!.updateTreeCalls.slice(-2).map((c) => c.tree_position)).toEqual([
        'inherit',
        'inherit',
      ]);
      expect(root().getAttribute('aria-pressed')).toBe('true');
      expect(container.querySelector<HTMLElement>('.oaks-selection-pill')!.hidden).toBe(true);
      await host.setRootPerson('missing');
      for (const format of ['svg', 'print-html', 'png'] as const)
        await expect(host.exportChart(format)).rejects.toMatchObject({
          message: expect.stringContaining('Nothing to export'),
        });
      handle.destroy();
      host.close();
    },
  );

  it('does not revive a previous graph after a failed remote navigation', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const host = createMockPluginHost({
      defaultData: sampleData,
      sourceInfo: { isEager: false },
      onGetAncestors: ({ personId }) => {
        if (personId === 'I2') throw { code: 'NETWORK_ERROR', message: 'failed', retryable: true };
        return { format: 'simple', data: sampleData, complete: false };
      },
    });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );
    await host.setRootPerson('I2');
    const empty = container.querySelector<HTMLElement>('.oaks-empty')!;
    await vi.waitFor(() => expect(empty.textContent).toContain('Failed to load'));
    await host.setSettings({ showDates: false, showMarriageYears: false, showAvatars: false });
    await host.setTheme('dark');
    expect(empty.hidden).toBe(false);
    expect(empty.textContent).toContain('Failed to load');
    await expect(host.exportChart('svg')).rejects.toMatchObject({
      message: expect.stringContaining('Nothing to export'),
    });
    await host.setRootPerson('I1');
    await vi.waitFor(() => expect(empty.hidden).toBe(true));
    handle.destroy();
    host.close();
  });

  it('preserves loadError state across onLocaleChange instead of overwriting with empty state', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const host = createMockPluginHost({
      defaultData: sampleData,
      sourceInfo: { isEager: true },
      onGetAll: () => {
        throw { code: 'NETWORK_ERROR', message: 'boom', retryable: true };
      },
    });
    const handle = createPlugin<'simple'>(createDonatsoPluginCallbacks(container), {
      port: host.port,
    });
    await host.waitForBooted();
    await host.init({ rootPersonId: 'I1', locale: 'en', settings: { showAvatars: false } });
    await vi.waitFor(() =>
      expect(container.querySelector('.fc-root')?.getAttribute('aria-busy')).toBe('false'),
    );

    const emptyEl = container.querySelector<HTMLElement>('.oaks-empty')!;
    expect(emptyEl.textContent).toBe('Failed to load family data. Please try again.');

    await host.setLocale('pl');
    expect(emptyEl.hidden).toBe(false);
    expect(emptyEl.textContent).toBe('Nie udało się wczytać danych rodzinnych. Spróbuj ponownie.');

    handle.destroy();
    host.close();
  });
});
