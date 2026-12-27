// @vitest-environment jsdom
/**
 * Unit tests for export CSS contrast inference, color sanitization, and localized print-html output.
 */
import { describe, expect, it } from 'vitest';
import {
  buildStandaloneExportCss,
  exportFamilyChart,
  isColorDark,
  sanitizeCssColor,
  type ExportChartState,
} from './export.js';
import { DEFAULT_SETTINGS } from './settings.js';

describe('export color sanitization & contrast', () => {
  it('accepts safe CSS color literals and rejects injection payloads', () => {
    expect(sanitizeCssColor('#ffffff', '#000000')).toBe('#ffffff');
    expect(sanitizeCssColor('#0f172a', '#ffffff')).toBe('#0f172a');
    expect(sanitizeCssColor('rgb(255, 255, 255)', '#000000')).toBe('rgb(255, 255, 255)');
    expect(sanitizeCssColor('hsl(210, 40%, 96%)', '#000000')).toBe('hsl(210, 40%, 96%)');
    expect(sanitizeCssColor('white', '#000000')).toBe('white');

    expect(
      sanitizeCssColor('#fff; } body { background: url(https://evil.example) }', '#f8fafc'),
    ).toBe('#f8fafc');
    expect(sanitizeCssColor('red</style><script>alert(1)</script>', '#f8fafc')).toBe('#f8fafc');
    expect(sanitizeCssColor('url(javascript:alert(1))', '#0f172a')).toBe('#0f172a');
  });

  it('infers dark vs light surface accurately from effective backgroundColor', () => {
    expect(isColorDark('#0f172a', false)).toBe(true);
    expect(isColorDark('#000', false)).toBe(true);
    expect(isColorDark('rgb(15, 23, 42)', false)).toBe(true);
    expect(isColorDark('navy', false)).toBe(true);

    expect(isColorDark('#ffffff', true)).toBe(false);
    expect(isColorDark('#f8fafc', true)).toBe(false);
    expect(isColorDark('rgb(248, 250, 252)', true)).toBe(false);
    expect(isColorDark('white', true)).toBe(false);
    expect(isColorDark('hsl(0, 0%, 95%)', true)).toBe(false);

    // transparent falls back to theme
    expect(isColorDark('transparent', true)).toBe(true);
    expect(isColorDark('transparent', false)).toBe(false);
  });

  it('switches label and outline contrast when options.backgroundColor overrides dark theme', () => {
    const darkDefault = buildStandaloneExportCss('dark');
    expect(darkDefault).toContain('background: #0f172a;');
    expect(darkDefault).toContain('g.link-text text { fill: #f1f5f9 !important;');
    expect(darkDefault).toContain('.card-main-outline { stroke: #cbd5e1;');

    // Dark theme overridden with white background must use dark labels & outline
    const darkWithLightBg = buildStandaloneExportCss('dark', '#ffffff');
    expect(darkWithLightBg).toContain('background: #ffffff;');
    expect(darkWithLightBg).toContain('g.link-text text { fill: #0f172a !important;');
    expect(darkWithLightBg).toContain('.card-main-outline { stroke: #0f172a;');

    // Light theme overridden with dark background must use light labels & outline
    const lightWithDarkBg = buildStandaloneExportCss('light', '#111827');
    expect(lightWithDarkBg).toContain('background: #111827;');
    expect(lightWithDarkBg).toContain('g.link-text text { fill: #f1f5f9 !important;');
    expect(lightWithDarkBg).toContain('.card-main-outline { stroke: #cbd5e1;');

    // Malicious backgroundColor is sanitized before entering <style>
    const injected = buildStandaloneExportCss('light', '#fff; } svg { display:none }');
    expect(injected).toContain('background: #f8fafc;');
    expect(injected).not.toContain('display:none');
  });

  it('localizes print-html fallback title for EN and PL', async () => {
    const container = document.createElement('div');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'main_svg');
    const view = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    view.setAttribute('class', 'view');
    // jsdom does not implement SVGGraphicsElement.getBBox
    (view as unknown as { getBBox: () => DOMRect }).getBBox = () =>
      ({ x: 0, y: 0, width: 400, height: 300 }) as DOMRect;
    svg.appendChild(view);
    container.appendChild(svg);

    const baseState: ExportChartState = {
      chartContainer: container,
      mountedCardStyle: 'svg',
      currentRootId: 'I1',
      loadedData: {
        individuals: [
          { id: 'I1', name: { full: 'Jan Kowalski' }, sex: 'M', famc: [], fams: [], mediaIds: [] },
        ],
        families: [],
      },
      currentLocale: 'en',
      currentTheme: 'dark',
      currentSettings: DEFAULT_SETTINGS,
      avatarsByPersonId: new Map(),
    };

    const enRes = await exportFamilyChart(baseState, 'print-html');
    expect(enRes.data).toContain('<html lang="en">');
    expect(enRes.data).toContain('<title>Donatso Family Chart</title>');
    expect(enRes.filename).toBe('I1-donatso-family-chart.html');

    const plRes = await exportFamilyChart({ ...baseState, currentLocale: 'pl-PL' }, 'print-html');
    expect(plRes.data).toContain('<html lang="pl">');
    expect(plRes.data).toContain('<title>Drzewo rodzinne Donatso</title>');
    expect(plRes.filename).toBe('I1-donatso-family-chart.html');

    const deRes = await exportFamilyChart({ ...baseState, currentLocale: 'de-DE' }, 'print-html');
    expect(deRes.data).toContain('<html lang="de">');
    expect(deRes.data).toContain('<title>Donatso-Stammbaum</title>');

    const fallbackRes = await exportFamilyChart(
      { ...baseState, currentLocale: 'ja-JP' },
      'print-html',
    );
    expect(fallbackRes.data).toContain('<html lang="en">');
    expect(fallbackRes.data).toContain('<title>Donatso Family Chart</title>');
  });

  it('strips interactive attributes, selection classes, and mini-tree/toggle controls from live SVG exports and validates scale', async () => {
    const container = document.createElement('div');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'main_svg');
    const view = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    view.setAttribute('class', 'view');
    (view as unknown as { getBBox: () => DOMRect }).getBBox = () =>
      ({ x: 0, y: 0, width: 400, height: 300 }) as DOMRect;

    const card = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    card.setAttribute('class', 'card oaks-selected');
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Jan Kowalski');
    card.setAttribute('aria-pressed', 'true');
    const miniTree = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    miniTree.setAttribute('class', 'card_family_tree');
    const toggle = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    toggle.setAttribute('class', 'f3-toggle-div');
    card.append(miniTree, toggle);
    view.appendChild(card);
    svg.appendChild(view);
    container.appendChild(svg);

    const state: ExportChartState = {
      chartContainer: container,
      mountedCardStyle: 'svg',
      currentRootId: 'I1',
      loadedData: {
        individuals: [
          { id: 'I1', name: { full: 'Jan Kowalski' }, sex: 'M', famc: [], fams: [], mediaIds: [] },
        ],
        families: [],
      },
      currentLocale: 'en',
      currentTheme: 'light',
      currentSettings: DEFAULT_SETTINGS,
      avatarsByPersonId: new Map(),
    };

    const svgRes = await exportFamilyChart(state, 'svg');
    const xml = String(svgRes.data);
    expect(svgRes.filename).toBe('I1-donatso-family-chart.svg');
    expect(xml).not.toContain('tabindex');
    expect(xml).not.toContain('role="button"');
    expect(xml).not.toContain('aria-label');
    expect(xml).not.toContain('aria-pressed');
    expect(xml).not.toContain('oaks-selected');
    expect(xml).not.toContain('card_family_tree');
    expect(xml).not.toContain('f3-toggle-div');

    // Invalid scale values are rejected
    await expect(exportFamilyChart(state, 'png', { scale: 0 })).rejects.toThrow(
      'Invalid export scale',
    );
    await expect(exportFamilyChart(state, 'png', { scale: -2 })).rejects.toThrow(
      'Invalid export scale',
    );
    await expect(exportFamilyChart(state, 'png', { scale: Number.NaN })).rejects.toThrow(
      'Invalid export scale',
    );
  });

  it('rejects unsupported export formats before building an SVG snapshot', async () => {
    const emptyState: ExportChartState = {
      chartContainer: document.createElement('div'),
      mountedCardStyle: 'imageCircleRect',
      currentRootId: null,
      loadedData: { individuals: [], families: [] },
      currentLocale: 'en',
      currentTheme: 'light',
      currentSettings: DEFAULT_SETTINGS,
      avatarsByPersonId: new Map(),
    };

    await expect(exportFamilyChart(emptyState, 'pdf' as unknown as 'svg')).rejects.toThrow(
      'Unsupported export format: pdf',
    );
  });
});
