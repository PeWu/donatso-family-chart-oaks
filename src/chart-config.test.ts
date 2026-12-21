// @vitest-environment jsdom
/**
 * Unit tests for `configureCardAndLayout` XSS escaping and keyboard accessibility hooks.
 */
import { describe, expect, it, vi } from 'vitest';
import type { Chart, TreeDatum } from 'family-chart';
import type { FamilyChartDatum } from './adapter.js';
import { configureCardAndLayout } from './chart-config.js';
import { DEFAULT_SETTINGS } from './settings.js';

interface CapturedCardConfig {
  displays: Array<(d: FamilyChartDatum) => string>;
  onCardUpdate?: (this: Element, d: TreeDatum) => void;
  onCardClick?: (e: MouseEvent, d: TreeDatum) => void;
  linkSpouseText?: ((sp1: TreeDatum, sp2: TreeDatum) => string) | null;
  beforeUpdate?: () => void;
}

function createMockChart(
  treeData: Array<Partial<TreeDatum & { psx?: number; psy?: number }>> = [],
): {
  chart: Chart;
  captured: CapturedCardConfig;
} {
  const captured: CapturedCardConfig = { displays: [] };

  const cardApi = {
    setCardDim: vi.fn(),
    setStyle: vi.fn(),
    setMiniTree: vi.fn(),
    setCardImageField: vi.fn(),
    setOnHoverPathToMain: vi.fn(),
    setCardDisplay: vi.fn((displays: Array<(d: FamilyChartDatum) => string>) => {
      captured.displays = displays;
    }),
    setOnCardClick: vi.fn((fn: (e: MouseEvent, d: TreeDatum) => void) => {
      captured.onCardClick = fn;
    }),
    setOnCardUpdate: vi.fn((fn: (this: Element, d: TreeDatum) => void) => {
      captured.onCardUpdate = fn;
    }),
  };

  const chart = {
    setOrientationHorizontal: vi.fn(),
    setOrientationVertical: vi.fn(),
    setCardXSpacing: vi.fn(),
    setCardYSpacing: vi.fn(),
    setAncestryDepth: vi.fn(),
    setProgenyDepth: vi.fn(),
    setShowSiblingsOfMain: vi.fn(),
    setDuplicateBranchToggle: vi.fn(),
    setSingleParentEmptyCard: vi.fn(),
    setTransitionTime: vi.fn(),
    setBeforeUpdate: vi.fn((fn: () => void) => {
      captured.beforeUpdate = fn;
      return chart;
    }),
    setLinkSpouseText: vi.fn((fn: ((sp1: TreeDatum, sp2: TreeDatum) => string) | null) => {
      captured.linkSpouseText = fn;
    }),
    setCardSvg: vi.fn(() => cardApi),
    setCardHtml: vi.fn(() => cardApi),
    store: {
      getTree: () => ({ data: treeData }),
    },
  } as unknown as Chart;

  return { chart, captured };
}

describe('configureCardAndLayout', () => {
  const maliciousDatum: FamilyChartDatum = {
    id: 'I1',
    data: {
      gender: 'M',
      fullName: '<img src=x onerror="alert(1)"> & "Bob"',
      lifespan: '<script>1900</script>',
      birthPlace: 'Kraków <svg/onload=alert(2)>',
      occupation: '',
    },
    rels: { parents: [], spouses: [], children: [] },
  };

  it('escapes untrusted GEDCOM text for SVG cards via escapeXml', () => {
    const { chart, captured } = createMockChart();
    configureCardAndLayout(chart, {
      style: 'svg',
      settings: { ...DEFAULT_SETTINGS, showDates: true },
      marriageLabels: new Map(),
      interactive: true,
    });

    const outputs = captured.displays.map((fn) => fn(maliciousDatum));
    expect(outputs).toHaveLength(3);
    for (const out of outputs) {
      expect(out).not.toContain('<img');
      expect(out).not.toContain('<script>');
      expect(out).not.toContain('<svg');
    }
    expect(outputs[0]).toContain('&lt;img');
    expect(outputs[0]).toContain('&amp;');
    expect(outputs[1]).toContain('&lt;script&gt;');
    expect(outputs[2]).toContain('&lt;svg/onload=alert(2)&gt;');
  });

  it('escapes untrusted GEDCOM text for HTML cards via escapeHtml', () => {
    const { chart, captured } = createMockChart();
    configureCardAndLayout(chart, {
      style: 'imageCircleRect',
      settings: { ...DEFAULT_SETTINGS, showDates: true },
      marriageLabels: new Map(),
      interactive: true,
    });

    const outputs = captured.displays.map((fn) => fn(maliciousDatum));
    expect(outputs).toHaveLength(2);
    expect(outputs[0]).toContain('&lt;img');
    expect(outputs[0]).not.toContain('<img');
    expect(outputs[1]).toContain('&lt;script&gt;');
    expect(outputs[1]).not.toContain('<script>');
  });

  it('adds keyboard accessibility attributes and selection state to SVG and HTML cards', () => {
    for (const style of ['svg', 'imageCircleRect'] as const) {
      const { chart, captured } = createMockChart();
      configureCardAndLayout(chart, {
        style,
        settings: DEFAULT_SETTINGS,
        marriageLabels: new Map(),
        interactive: true,
        isSelectedNonRoot: (id) => id === 'I2',
      });

      expect(captured.onCardUpdate).toBeTypeOf('function');

      const wrapper = document.createElement('div');
      const card = document.createElement('div');
      card.className = 'card';
      wrapper.appendChild(card);

      const treeDatum = {
        data: {
          id: 'I2',
          data: { fullName: 'Anna Nowak', lifespan: '1920–1995' },
        },
      } as unknown as TreeDatum;

      captured.onCardUpdate!.call(wrapper, treeDatum);

      expect(card.getAttribute('data-id')).toBe('I2');
      expect(card.getAttribute('tabindex')).toBe('0');
      expect(card.getAttribute('role')).toBe('button');
      expect(card.getAttribute('aria-label')).toBe('Anna Nowak (1920–1995)');
      expect(card.getAttribute('aria-pressed')).toBe('true');
      expect(card.classList.contains('oaks-selected')).toBe(true);
    }
  });

  it('populates missing psx/psy via setBeforeUpdate to prevent translate(undefined, undefined)', () => {
    const siblingNode = { x: -295, y: 0, psx: undefined, psy: undefined };
    const progenyNode = { x: 100, y: 145, psx: 0, psy: 0 };
    const { chart, captured } = createMockChart([siblingNode, progenyNode]);

    configureCardAndLayout(chart, {
      style: 'svg',
      settings: DEFAULT_SETTINGS,
      marriageLabels: new Map(),
      interactive: true,
    });

    expect(captured.beforeUpdate).toBeTypeOf('function');
    captured.beforeUpdate!();

    expect(siblingNode.psx).toBe(-295);
    expect(siblingNode.psy).toBe(0);
    expect(progenyNode.psx).toBe(0);
    expect(progenyNode.psy).toBe(0);
  });
});
