/**
 * Standalone SVG, PNG, and printable HTML export pipeline for Donatso Family Chart.
 * Reuses the active SVG canvas in SVG card mode or renders a clean off-screen SVG
 * snapshot when an HTML card style is active.
 */
import type {
  ExportFormat,
  ExportOptions,
  ExportResult,
  SettingsValues,
  SimpleData,
  ThemeMode,
} from '@oaksjs/plugin';
import { escapeHtml, serializeSvg, svgToPngArrayBuffer } from '@oaksjs/plugin/helpers';
import * as f3 from 'family-chart';
import { simpleDataToFamilyChart } from './adapter.js';
import { configureCardAndLayout } from './chart-config.js';
import { getMessages } from './i18n.js';
import type { CardStyleOption } from './settings.js';

export interface ExportChartState {
  chartContainer: HTMLElement;
  mountedCardStyle: CardStyleOption | null;
  currentRootId: string | null;
  loadedData: SimpleData;
  currentLocale: string;
  currentTheme: ThemeMode;
  currentSettings: SettingsValues;
  avatarsByPersonId: ReadonlyMap<string, string>;
}

const SAFE_HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const SAFE_FUNC_COLOR_RE = /^(?:rgb|rgba|hsl|hsla)\(\s*[0-9.%\s,/+-]+\)$/i;
const SAFE_NAMED_COLOR_RE = /^[a-zA-Z]{1,32}$/;

const NAMED_RGB: Record<string, [number, number, number]> = {
  white: [255, 255, 255],
  snow: [255, 250, 250],
  ivory: [255, 255, 240],
  ghostwhite: [248, 248, 255],
  whitesmoke: [245, 245, 245],
  beige: [245, 245, 220],
  lightgray: [211, 211, 211],
  lightgrey: [211, 211, 211],
  silver: [192, 192, 192],
  gray: [128, 128, 128],
  grey: [128, 128, 128],
  dimgray: [105, 105, 105],
  dimgrey: [105, 105, 105],
  darkslategray: [47, 79, 79],
  darkslategrey: [47, 79, 79],
  navy: [0, 0, 128],
  midnightblue: [25, 25, 112],
  black: [0, 0, 0],
};

/**
 * Validates that a CSS color value is a safe color literal (hex, rgb/rgba, hsl/hsla,
 * or simple CSS color keyword) before interpolating it into SVG `<style>` or attributes.
 * Falls back to `fallback` if invalid or potentially unsafe.
 */
export function sanitizeCssColor(color: string | undefined, fallback: string): string {
  const trimmed = color?.trim();
  if (!trimmed) return fallback;
  if (
    SAFE_HEX_COLOR_RE.test(trimmed) ||
    SAFE_FUNC_COLOR_RE.test(trimmed) ||
    SAFE_NAMED_COLOR_RE.test(trimmed)
  ) {
    return trimmed;
  }
  return fallback;
}

function linearizeChannel(channel255: number): number {
  const s = Math.max(0, Math.min(255, channel255)) / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function parseRgb(color: string): [number, number, number] | null {
  const c = color.trim().toLowerCase();
  if (c === 'transparent') return null;
  if (c in NAMED_RGB) return NAMED_RGB[c]!;

  if (c.startsWith('#')) {
    const hex = c.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      const r = Number.parseInt(hex[0]! + hex[0]!, 16);
      const g = Number.parseInt(hex[1]! + hex[1]!, 16);
      const b = Number.parseInt(hex[2]! + hex[2]!, 16);
      if (hex.length === 4 && Number.parseInt(hex[3]! + hex[3]!, 16) === 0) return null;
      return [r, g, b];
    }
    if (hex.length === 6 || hex.length === 8) {
      const r = Number.parseInt(hex.slice(0, 2), 16);
      const g = Number.parseInt(hex.slice(2, 4), 16);
      const b = Number.parseInt(hex.slice(4, 6), 16);
      if (hex.length === 8 && Number.parseInt(hex.slice(6, 8), 16) === 0) return null;
      return [r, g, b];
    }
    return null;
  }

  const rgbMatch = c.match(
    /^rgba?\(\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)\s*[,\s]\s*([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/,
  );
  if (rgbMatch) {
    const parseCh = (raw: string): number =>
      raw.endsWith('%') ? (Number.parseFloat(raw) / 100) * 255 : Number.parseFloat(raw);
    const alphaRaw = rgbMatch[4];
    if (alphaRaw !== undefined) {
      const alpha = alphaRaw.endsWith('%')
        ? Number.parseFloat(alphaRaw) / 100
        : Number.parseFloat(alphaRaw);
      if (Number.isFinite(alpha) && alpha === 0) return null;
    }
    const r = parseCh(rgbMatch[1]!);
    const g = parseCh(rgbMatch[2]!);
    const b = parseCh(rgbMatch[3]!);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return [r, g, b];
    }
  }

  const hslMatch = c.match(
    /^hsla?\(\s*([0-9.+-]+)\s*[,\s]\s*([0-9.]+)%\s*[,\s]\s*([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/,
  );
  if (hslMatch) {
    const l = Number.parseFloat(hslMatch[3]!) / 100;
    if (Number.isFinite(l)) {
      const v = Math.round(Math.max(0, Math.min(1, l)) * 255);
      return [v, v, v];
    }
  }

  return null;
}

/**
 * Determines whether a CSS background color should be treated as dark for
 * contrasting foreground labels, link strokes, and outlines.
 */
export function isColorDark(color: string, fallbackDark: boolean): boolean {
  const rgb = parseRgb(color);
  if (!rgb) return fallbackDark;
  const luminance =
    0.2126 * linearizeChannel(rgb[0]) +
    0.7152 * linearizeChannel(rgb[1]) +
    0.0722 * linearizeChannel(rgb[2]);
  return luminance < 0.179;
}

/**
 * Generates self-contained CSS rules matching the effective light/dark surface for
 * exported SVG, PNG, and printable HTML snapshots.
 */
export function buildStandaloneExportCss(theme: ThemeMode, backgroundColor?: string): string {
  const themeDark = theme === 'dark';
  const defaultBg = themeDark ? '#0f172a' : '#f8fafc';
  const bg = sanitizeCssColor(backgroundColor, defaultBg);
  const dark = backgroundColor !== undefined ? isColorDark(bg, themeDark) : themeDark;
  const fg = dark ? '#f1f5f9' : '#0f172a';
  const link = dark ? '#64748b' : '#94a3b8';
  const male = dark ? '#4a7c9b' : '#3b6e8c';
  const female = dark ? '#b46474' : '#a85b6d';
  const unknown = dark ? '#475569' : '#64748b';
  const outline = dark ? '#f8fafc' : '#0f172a';

  return `
    svg { font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; background: ${bg}; color: #ffffff; }
    text { fill: #ffffff; font-size: 13px; }
    g.link-text text { fill: ${fg} !important; font-size: 11px !important; font-weight: 500; }
    path.link { fill: none; stroke: ${link}; stroke-width: 2px; }
    rect.card-male, .card-male .card-body-rect, .card-male .text-overflow-mask { fill: ${male}; }
    rect.card-female, .card-female .card-body-rect, .card-female .text-overflow-mask { fill: ${female}; }
    rect.card-genderless, .card-genderless .card-body-rect, .card-genderless .text-overflow-mask { fill: ${unknown}; }
    .card-outline { fill: none; }
    .card-main-outline { stroke: ${outline}; stroke-width: 3px; }
  `;
}

/**
 * Waits for D3's `duration(0)` enter/update transitions on an off-screen SVG snapshot
 * to flush on an animation frame so cards and links reach final positions and `opacity: 1`.
 */
async function waitForOffscreenTransitions(svg: SVGSVGElement): Promise<void> {
  const nextFrame = () =>
    new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });

  for (let frame = 0; frame < 20; frame++) {
    await nextFrame();
    const cards = svg.querySelectorAll<SVGGElement>('g.card_cont');
    if (cards.length === 0) continue;
    let allSettled = true;
    for (const card of cards) {
      const transform = card.getAttribute('transform') ?? '';
      if (card.style.opacity !== '1' || transform.includes('undefined')) {
        allSettled = false;
        break;
      }
    }
    if (allSettled) {
      await nextFrame();
      return;
    }
  }
}

/**
 * Clones the chart `<svg>` with an un-zoomed `viewBox` tightly framing the rendered
 * tree and a solid background rectangle matching the active theme or override color.
 */
export async function buildExportSvgElement(
  state: ExportChartState,
  backgroundColor?: string,
  themeOverride?: ThemeMode,
): Promise<{ svg: SVGSVGElement; cleanup: () => void }> {
  if (!state.currentRootId || state.loadedData.individuals.length === 0) {
    throw new Error('Nothing to export');
  }

  const effectiveTheme = themeOverride ?? state.currentTheme;
  let sourceSvg: SVGSVGElement | null = null;
  let tempHost: HTMLDivElement | null = null;

  if (state.mountedCardStyle === 'svg') {
    sourceSvg = state.chartContainer.querySelector<SVGSVGElement>('svg.main_svg');
  }

  try {
    // If currently rendering HTML cards, render a clean offscreen SVG snapshot with CardSvg
    if (!sourceSvg) {
      tempHost = document.createElement('div');
      tempHost.className = 'fc-root fc-chart f3';
      tempHost.dataset.theme = effectiveTheme;
      tempHost.style.position = 'fixed';
      tempHost.style.left = '-99999px';
      tempHost.style.top = '0';
      tempHost.style.width = '1200px';
      tempHost.style.height = '800px';
      document.body.appendChild(tempHost);

      const adapted = simpleDataToFamilyChart(state.loadedData, {
        locale: state.currentLocale,
        showDates: Boolean(state.currentSettings.showDates),
        showAvatars: Boolean(state.currentSettings.showAvatars),
        avatarsByPersonId: state.avatarsByPersonId,
      });
      const offscreenChart = f3.createChart(tempHost, adapted.data);
      configureCardAndLayout(offscreenChart, {
        style: 'svg',
        settings: state.currentSettings,
        marriageLabels: adapted.marriageLabels,
        interactive: false,
      });
      const rootExists = state.loadedData.individuals.some((ind) => ind.id === state.currentRootId);
      offscreenChart.updateMainId(
        rootExists ? state.currentRootId : state.loadedData.individuals[0]!.id,
      );
      offscreenChart.updateTree({ initial: true, tree_position: 'fit', transition_time: 0 });
      sourceSvg = tempHost.querySelector<SVGSVGElement>('svg.main_svg');
      if (sourceSvg) {
        await waitForOffscreenTransitions(sourceSvg);
      }
    }

    if (!sourceSvg) {
      throw new Error('SVG canvas is not available');
    }

    const liveView = sourceSvg.querySelector<SVGGElement>('g.view');
    const rawBbox = liveView ? liveView.getBBox() : { x: 0, y: 0, width: 900, height: 600 };
    const bbox =
      rawBbox.width > 0 && rawBbox.height > 0 ? rawBbox : { x: 0, y: 0, width: 900, height: 600 };

    const pad = 40;
    const vbX = Math.floor(bbox.x - pad);
    const vbY = Math.floor(bbox.y - pad);
    const vbW = Math.max(200, Math.ceil(bbox.width + pad * 2));
    const vbH = Math.max(150, Math.ceil(bbox.height + pad * 2));

    const clone = sourceSvg.cloneNode(true) as SVGSVGElement;
    clone.removeAttribute('style');
    const cloneView = clone.querySelector<SVGGElement>('g.view');
    if (cloneView) {
      // family-chart applies pan/zoom via inline CSS `style="transform: ..."` on g.view
      cloneView.removeAttribute('style');
      cloneView.removeAttribute('transform');
      // Ensure cards, links, and marriage labels are fully opaque even if exported mid-transition
      cloneView
        .querySelectorAll<SVGElement>('g.card_cont, path.link, g.link-text')
        .forEach((el) => {
          el.style.opacity = '1';
        });
    }
    clone.setAttribute('viewBox', `${vbX} ${vbY} ${vbW} ${vbH}`);
    clone.setAttribute('width', String(vbW));
    clone.setAttribute('height', String(vbH));

    // Insert solid background rect so exported SVG/PNG matches active theme or override
    const defaultBg = effectiveTheme === 'dark' ? '#0f172a' : '#f8fafc';
    const bgFill = sanitizeCssColor(backgroundColor, defaultBg);
    const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bgRect.setAttribute('x', String(vbX));
    bgRect.setAttribute('y', String(vbY));
    bgRect.setAttribute('width', String(vbW));
    bgRect.setAttribute('height', String(vbH));
    bgRect.setAttribute('fill', bgFill);
    clone.insertBefore(bgRect, clone.firstChild);

    return {
      svg: clone,
      cleanup: () => {
        tempHost?.remove();
      },
    };
  } catch (err) {
    tempHost?.remove();
    throw err;
  }
}

/**
 * Exports the current family chart as `'svg'`, `'png'`, or `'print-html'`.
 */
export async function exportFamilyChart(
  state: ExportChartState,
  format: ExportFormat,
  options?: ExportOptions,
): Promise<ExportResult> {
  const exportTheme: ThemeMode = format === 'print-html' ? 'light' : state.currentTheme;
  const defaultBg =
    format === 'print-html' ? '#ffffff' : exportTheme === 'dark' ? '#0f172a' : '#f8fafc';
  const bgColor = sanitizeCssColor(options?.backgroundColor, defaultBg);
  const { svg, cleanup } = await buildExportSvgElement(state, bgColor, exportTheme);
  const css = buildStandaloneExportCss(exportTheme, bgColor);

  try {
    if (format === 'svg') {
      const data = await serializeSvg(svg, { inlineBlobImages: true, css });
      return { mimeType: 'image/svg+xml', data, filename: 'donatso-family-chart.svg' };
    }
    if (format === 'png') {
      const data = await svgToPngArrayBuffer(svg, {
        scale: options?.scale ?? 2,
        backgroundColor: bgColor,
        inlineBlobImages: true,
        css,
      });
      return { mimeType: 'image/png', data, filename: 'donatso-family-chart.png' };
    }
    if (format === 'print-html') {
      const svgText = await serializeSvg(svg, { inlineBlobImages: true, css });
      const title = escapeHtml(options?.title ?? getMessages(state.currentLocale).exportTitle);
      const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${title}</title>
<style>
  @page { margin: 12mm; size: landscape; }
  html, body { margin: 0; padding: 0; background: ${bgColor}; }
  svg { width: 100%; height: auto; max-height: 100vh; display: block; }
</style>
</head>
<body>${svgText}</body>
</html>`;
      return { mimeType: 'text/html', data: html, filename: 'donatso-family-chart.html' };
    }
    throw new Error(`Unsupported export format: ${format}`);
  } finally {
    cleanup();
  }
}
