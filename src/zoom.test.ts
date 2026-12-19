import { describe, expect, it, vi } from 'vitest';
import type { Chart, TreeDatum } from 'family-chart';

const mockGetCurrentZoom = vi.fn();
const mockCardToMiddle = vi.fn();

vi.mock('family-chart', () => ({
  handlers: {
    getCurrentZoom: (...args: unknown[]) => mockGetCurrentZoom(...args),
    cardToMiddle: (...args: unknown[]) => mockCardToMiddle(...args),
  },
}));

import {
  configureChartZoom,
  linearZoomInterpolator,
  scaleCompensatedDatum,
  updateTreeWithPosition,
  type ZoomBehaviorLike,
  type ZoomView,
} from './zoom.js';

describe('linearZoomInterpolator', () => {
  it('keeps zoom scale constant during pure pan transitions', () => {
    const interp = linearZoomInterpolator([0, 0, 1000], [800, -400, 1000]);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const [x, y, size] = interp(t);
      expect(x).toBeCloseTo(800 * t);
      expect(y).toBeCloseTo(-400 * t);
      expect(size).toBe(1000);
    }
  });

  it('interpolates scale monotonically without zooming out and back in', () => {
    const interp = linearZoomInterpolator([0, 0, 2000], [600, 200, 1000]);
    let prevSize = 2000;
    for (const t of [0.1, 0.25, 0.5, 0.75, 0.9, 1]) {
      const [, , size] = interp(t);
      expect(size).toBeLessThanOrEqual(prevSize);
      expect(size).toBeGreaterThanOrEqual(1000);
      prevSize = size;
    }
  });
});

describe('configureChartZoom', () => {
  it('installs linear interpolation and blocks dblclick zoom on cards', () => {
    let installedInterp: ((a: ZoomView, b: ZoomView) => (t: number) => ZoomView) | null = null;
    const baseFilter = vi.fn(() => true);
    let currentFilter: (this: Element, event: Event) => boolean = baseFilter;

    const zoomObj = {
      interpolate(fn: (a: ZoomView, b: ZoomView) => (t: number) => ZoomView) {
        installedInterp = fn;
        return zoomObj;
      },
      filter(fn?: (this: Element, event: Event) => boolean) {
        if (fn) {
          currentFilter = fn;
          return zoomObj;
        }
        return currentFilter;
      },
    } as ZoomBehaviorLike;

    const listener = { __zoomObj: zoomObj } as unknown as Element;
    const svg = { parentNode: listener } as unknown as SVGElement;
    const chart = { svg } as unknown as Chart;

    configureChartZoom(chart);

    expect(installedInterp).toBe(linearZoomInterpolator);

    const cardTarget = { closest: (sel: string) => (sel === '.card' ? {} : null) };
    const bgTarget = { closest: () => null };

    expect(
      currentFilter.call(listener, { type: 'dblclick', target: cardTarget } as unknown as Event),
    ).toBe(false);
    expect(
      currentFilter.call(listener, { type: 'dblclick', target: bgTarget } as unknown as Event),
    ).toBe(true);
    expect(
      currentFilter.call(listener, { type: 'wheel', target: cardTarget } as unknown as Event),
    ).toBe(true);
  });
});

describe('scaleCompensatedDatum', () => {
  it('compensates datum.y for upstream cardToMiddle missing * k', () => {
    const datum = { x: 120, y: 100 } as TreeDatum;
    const scale = 0.5;
    const compensated = scaleCompensatedDatum(datum, scale);

    expect(compensated.x).toBe(120);
    expect(compensated.y).toBe(50);

    // Verify upstream cardToMiddle math centers both X and Y at svg_dim / 2
    const svgDim = { width: 1000, height: 800 };
    const tx = svgDim.width / 2 - compensated.x * scale;
    const ty = svgDim.height / 2 - compensated.y;
    expect(datum.x * scale + tx).toBeCloseTo(svgDim.width / 2);
    expect(datum.y * scale + ty).toBeCloseTo(svgDim.height / 2);
  });
});

describe('updateTreeWithPosition', () => {
  it('preserves current zoom scale on main_to_middle and delegates fit directly', () => {
    mockGetCurrentZoom.mockReturnValue({ k: 0.65, x: 10, y: 20 });
    mockCardToMiddle.mockReset();

    const updateTree = vi.fn();
    const mainDatum = { x: 80, y: 40 } as TreeDatum;
    const svg = {
      getBoundingClientRect: () => ({ width: 1200, height: 800 }),
    } as unknown as SVGElement;
    const chart = {
      svg,
      updateTree,
      store: { getTreeMainDatum: () => mainDatum },
    } as unknown as Chart;

    updateTreeWithPosition(chart, 'main_to_middle', 450);

    expect(updateTree).toHaveBeenCalledWith({ tree_position: 'inherit' });
    expect(mockCardToMiddle).toHaveBeenCalledWith({
      datum: expect.objectContaining({ x: 80, y: 26 }),
      svg,
      svg_dim: { width: 1200, height: 800 },
      scale: 0.65,
      transition_time: 450,
    });

    updateTree.mockClear();
    updateTreeWithPosition(chart, 'fit', 450);
    expect(updateTree).toHaveBeenCalledWith({ tree_position: 'fit' });
  });
});
