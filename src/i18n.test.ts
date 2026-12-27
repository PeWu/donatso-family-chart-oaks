/**
 * Localization parity tests between `src/i18n.ts` (all 15 locales) and `manifest.json`.
 */
import { describe, expect, it } from 'vitest';
import manifest from '../manifest.json';
import { getMessages, I18N, resolveLocale, SUPPORTED_LOCALES } from './i18n.js';

const EXPECTED_LOCALES = [
  'bg',
  'cs',
  'de',
  'en',
  'es',
  'fi',
  'fr',
  'hu',
  'it',
  'nl',
  'pl',
  'pt',
  'ru',
  'sv',
  'uk',
] as const;

function extractPlaceholders(value: string): string[] {
  return [...value.matchAll(/\{[^}]+\}/g)].map((m) => m[0]).sort();
}

describe('i18n 15-locale and manifest.json parity', () => {
  it('supports the exact expected set of 15 locales', () => {
    expect([...SUPPORTED_LOCALES].sort()).toEqual([...EXPECTED_LOCALES]);
  });

  it('defines the exact same non-empty message keys and placeholders as EN', () => {
    const enKeys = Object.keys(I18N.en).sort() as Array<keyof typeof I18N.en>;

    for (const locale of EXPECTED_LOCALES) {
      const catalog = I18N[locale];
      expect(Object.keys(catalog).sort()).toEqual(enKeys);

      for (const key of enKeys) {
        expect(catalog[key].trim().length, `${locale}.${key} should be non-empty`).toBeGreaterThan(
          0,
        );
        expect(extractPlaceholders(catalog[key]), `${locale}.${key} placeholders`).toEqual(
          extractPlaceholders(I18N.en[key]),
        );
      }

      expect(catalog.marriagePrefix.endsWith(' '), `${locale}.marriagePrefix trailing space`).toBe(
        true,
      );
    }
  });

  it('resolves all supported locales (including region/POSIX tags) and falls back to EN', () => {
    for (const locale of EXPECTED_LOCALES) {
      expect(resolveLocale(locale)).toBe(locale);
      expect(resolveLocale(locale.toUpperCase())).toBe(locale);
      expect(resolveLocale(` ${locale}-XX `)).toBe(locale);
      expect(resolveLocale(`${locale}_XX.UTF-8`)).toBe(locale);
      expect(resolveLocale(`${locale}@euro`)).toBe(locale);
      expect(getMessages(`${locale}-XX`)).toBe(I18N[locale]);
    }

    expect(resolveLocale('de-DE')).toBe('de');
    expect(resolveLocale('pt-BR')).toBe('pt');
    expect(resolveLocale('ja-JP')).toBe('en');
    expect(resolveLocale('zh-Hans')).toBe('en');
    expect(resolveLocale('')).toBe('en');
    expect(resolveLocale(undefined)).toBe('en');
    expect(resolveLocale('toString')).toBe('en');
    expect(resolveLocale('constructor')).toBe('en');
    expect(getMessages('ja-JP')).toBe(I18N.en);
  });

  it('keeps manifest.json titles and descriptions aligned with i18n exportTitle and length limits', () => {
    expect(manifest.title.trim().length).toBeGreaterThan(0);
    expect(manifest.title.length).toBeLessThanOrEqual(120);
    expect(manifest.description.trim().length).toBeGreaterThan(0);
    expect(manifest.description.length).toBeLessThanOrEqual(500);
    expect(I18N.en.exportTitle).toBe(manifest.title);

    const locales = manifest.locales as Record<
      string,
      { title?: string; description?: string; readme?: string } | undefined
    >;
    expect(Object.keys(locales).sort()).toEqual(EXPECTED_LOCALES.filter((l) => l !== 'en'));

    for (const locale of EXPECTED_LOCALES) {
      if (locale === 'en') continue;
      const entry = locales[locale];
      expect(entry, `manifest.locales.${locale}`).toBeDefined();
      expect(entry?.title?.trim().length, `manifest.locales.${locale}.title`).toBeGreaterThan(0);
      expect(entry!.title!.length, `manifest.locales.${locale}.title <= 120`).toBeLessThanOrEqual(
        120,
      );
      expect(
        entry?.description?.trim().length,
        `manifest.locales.${locale}.description`,
      ).toBeGreaterThan(0);
      expect(
        entry!.description!.length,
        `manifest.locales.${locale}.description <= 500`,
      ).toBeLessThanOrEqual(500);
      expect(entry?.readme, `manifest.locales.${locale}.readme omitted`).toBeUndefined();
      expect(I18N[locale].exportTitle).toBe(entry?.title);
    }
  });
});
