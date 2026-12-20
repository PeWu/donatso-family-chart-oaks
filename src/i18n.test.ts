/**
 * Localization parity tests between `src/i18n.ts` (EN/PL) and `manifest.json`.
 */
import { describe, expect, it } from 'vitest';
import manifest from '../manifest.json';
import { getMessages, I18N } from './i18n.js';

describe('i18n EN/PL and manifest.json parity', () => {
  it('defines the exact same non-empty message keys for EN and PL', () => {
    const enKeys = Object.keys(I18N.en).sort();
    const plKeys = Object.keys(I18N.pl).sort();
    expect(plKeys).toEqual(enKeys);

    for (const key of enKeys as Array<keyof typeof I18N.en>) {
      expect(I18N.en[key].trim().length).toBeGreaterThan(0);
      expect(I18N.pl[key].trim().length).toBeGreaterThan(0);
    }
  });

  it('resolves Polish locales to PL and falls back to EN otherwise', () => {
    expect(getMessages('pl')).toBe(I18N.pl);
    expect(getMessages('pl-PL')).toBe(I18N.pl);
    expect(getMessages('en')).toBe(I18N.en);
    expect(getMessages('en-US')).toBe(I18N.en);
    expect(getMessages('de-DE')).toBe(I18N.en);
  });

  it('keeps manifest.json EN/PL titles and descriptions aligned with i18n exportTitle', () => {
    expect(manifest.title.trim().length).toBeGreaterThan(0);
    expect(manifest.description.trim().length).toBeGreaterThan(0);
    expect(manifest.locales?.pl?.title?.trim().length).toBeGreaterThan(0);
    expect(manifest.locales?.pl?.description?.trim().length).toBeGreaterThan(0);

    expect(I18N.en.exportTitle).toBe(manifest.title);
    expect(I18N.pl.exportTitle).toBe(manifest.locales?.pl?.title);
  });
});
