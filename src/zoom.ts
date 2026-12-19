/**
 * Zoom and viewport positioning helpers for `family-chart`.
 *
 * Fixes three jarring zoom behaviors in upstream `family-chart`:
 * 1. `d3.zoom()` defaults to `d3.interpolateZoom`, which arcs out and back in
 *    (hyperbolic zoom-out-then-zoom-in) during pan transitions.
 * 2. `updateTree({ tree_position: 'main_to_middle' })` resets scale to `1`
 *    instead of preserving the user's current zoom level, and omits `* k` on
 *    `datum.y` (breaking horizontal-layout centering when `k !== 1`).
 * 3. Rapid clicks on `.card` elements bubble `dblclick` to `#f3Canvas`,
 *    triggering `d3.zoom`'s 2x double-click zoom while re-centering.
 */
import * as f3 from 'family-chart';
import type { Chart, TreeDatum } from 'family-chart';

export type ZoomView = [number, number, number];

export interface ZoomBehaviorLike {
  interpolate(fn: (a: ZoomView, b: ZoomView) => (t: number) => ZoomView): ZoomBehaviorLike;
  filter(): (this: Element, event: Event) => boolean;
  filter(fn: (this: Element, event: Event) => boolean): ZoomBehaviorLike;
}

interface ZoomListenerElement extends Element {
  __zoomObj?: ZoomBehaviorLike;
}

/**
 * Linear `[cx, cy, size]` view interpolator for `d3.zoom().interpolate(...)`.
 * Keeps zoom scale strictly constant during pure pans (`a[2] === b[2]`) and
 * zooms monotonically during fit transitions without the van Wijk & Nuij
 * zoom-out-then-zoom-in arc.
 */
export function linearZoomInterpolator(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): (t: number) => ZoomView {
  return (t: number): ZoomView => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

/**
 * Finds the element that owns `family-chart`'s `d3.zoom` behavior (`#f3Canvas`
 * or the SVG itself).
 */
export function getZoomListenerElement(svg: SVGElement): ZoomListenerElement | null {
  const svgEl = svg as unknown as ZoomListenerElement;
  if (svgEl.__zoomObj) return svgEl;
  const parent = svg.parentNode as ZoomListenerElement | null;
  if (parent?.__zoomObj) return parent;
  return null;
}

/**
 * Configures `family-chart`'s `d3.zoom` behavior for smooth, predictable
 * navigation: linear pan/zoom interpolation and no accidental double-click
 * zoom when clicking person cards rapidly.
 */
export function configureChartZoom(chart: Chart): void {
  const listener = getZoomListenerElement(chart.svg);
  const zoom = listener?.__zoomObj;
  if (!listener || !zoom) return;

  zoom.interpolate(linearZoomInterpolator);

  const prevFilter = zoom.filter();
  zoom.filter(function (this: Element, event: Event): boolean {
    if (event.type === 'dblclick') {
      const target = event.target as Element | null;
      if (target?.closest('.card')) return false;
    }
    return prevFilter.call(this, event);
  });
}

/**
 * Reads the chart's current zoom scale, falling back to `1` if unavailable.
 */
export function getCurrentZoomScale(svg: SVGElement): number {
  try {
    const transform = f3.handlers.getCurrentZoom(svg);
    if (transform && Number.isFinite(transform.k) && transform.k > 0) {
      return transform.k;
    }
  } catch {
    // Ignore if zoom listener has not been attached yet
  }
  return 1;
}

/**
 * Builds the `datum` argument for `f3.handlers.cardToMiddle` so that both X and Y
 * are centered accurately at any scale `k`. Upstream `cardToMiddle` computes
 * `y = svg_dim.height / 2 - datum.y` (missing `* k`), which mis-centers Y in
 * horizontal orientation when `k !== 1`.
 */
export function scaleCompensatedDatum(datum: TreeDatum, scale: number): TreeDatum {
  return {
    ...datum,
    y: datum.y * scale,
  };
}

/**
 * Smoothly centers the chart on its current main person while preserving the
 * user's current zoom level.
 */
export function centerMainPreservingZoom(chart: Chart, transitionTime: number): void {
  const mainDatum = chart.store.getTreeMainDatum();
  if (!mainDatum) return;
  const scale = getCurrentZoomScale(chart.svg);
  f3.handlers.cardToMiddle({
    datum: scaleCompensatedDatum(mainDatum, scale),
    svg: chart.svg,
    svg_dim: chart.svg.getBoundingClientRect(),
    scale,
    transition_time: transitionTime,
  });
}

/**
 * Updates the tree and positions the viewport according to `position`:
 * - `'fit'`: fits the entire tree in the viewport.
 * - `'main_to_middle'`: pans smoothly to the main person while preserving the
 *   current zoom scale.
 */
export function updateTreeWithPosition(
  chart: Chart,
  position: 'fit' | 'main_to_middle',
  transitionTime: number,
): void {
  if (position === 'main_to_middle') {
    chart.updateTree({ tree_position: 'inherit' });
    centerMainPreservingZoom(chart, transitionTime);
  } else {
    chart.updateTree({ tree_position: 'fit' });
  }
}
