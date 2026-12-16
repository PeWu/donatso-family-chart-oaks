/**
 * Unit tests for the `SimpleData` -> `family-chart` adapter and settings normalization helpers.
 */
import { describe, expect, it } from 'vitest';
import type { SimpleData } from '@oaksjs/plugin/types';
import { simpleDataToFamilyChart, spousePairKey } from './adapter.js';
import {
  buildSettingsSchema,
  DEFAULT_SETTINGS,
  getCardStyle,
  getDepth,
  getOrientation,
} from './settings.js';

describe('simpleDataToFamilyChart adapter', () => {
  it('converts SimpleData into symmetric family-chart Datum[] and strips unfetched frontier IDs', () => {
    const simple: SimpleData = {
      individuals: [
        {
          id: 'I1',
          name: { given: 'Łukasz', surname: 'Kowalski', full: 'Łukasz Kowalski' },
          sex: 'M',
          birth: { date: { year: 1986 }, place: 'Kraków' },
          occupations: ['Architect'],
          famc: ['F1'],
          fams: ['F2'],
          mediaIds: ['m1'],
          primaryMediaId: 'm1',
        },
        {
          id: 'I2',
          name: { given: 'Maja', surname: 'Nowak', full: 'Maja Nowak' },
          sex: 'F',
          birth: { date: { year: 1988 } },
          famc: [],
          fams: ['F2'],
          mediaIds: [],
        },
        {
          id: 'I3',
          name: { given: 'Zofia', surname: 'Kowalska', full: 'Zofia Kowalska' },
          sex: 'F',
          famc: ['F2'],
          fams: [],
          mediaIds: [],
        },
        {
          id: 'I5',
          name: { given: 'Piotr', surname: 'Kowalski', full: 'Piotr Kowalski' },
          sex: 'M',
          famc: ['F_UNFETCHED'],
          fams: ['F1'],
          mediaIds: [],
        },
      ],
      families: [
        { id: 'F1', husb: 'I5', wife: 'I_MISSING_MOTHER', children: ['I1'] },
        {
          id: 'F2',
          husb: 'I1',
          wife: 'I2',
          children: ['I3', 'I_MISSING_CHILD'],
          marriage: { date: { year: 2012 } },
        },
      ],
    };

    const avatars = new Map([
      ['I1', 'blob:https://local/123'],
      ['I2', 'https://evil.example/avatar.png'], // must be rejected (non-blob)
    ]);

    const { data, marriageLabels } = simpleDataToFamilyChart(simple, {
      locale: 'en',
      showDates: true,
      showAvatars: true,
      avatarsByPersonId: avatars,
    });

    expect(data).toHaveLength(4);
    const i1 = data.find((d) => d.id === 'I1')!;
    const i2 = data.find((d) => d.id === 'I2')!;
    const i3 = data.find((d) => d.id === 'I3')!;

    expect(i1.data.firstName).toBe('Łukasz');
    expect(i1.data.lastName).toBe('Kowalski');
    expect(i1.data.lifespan).toBe('b. 1986');
    expect(i1.data.avatar).toBe('blob:https://local/123');
    expect(i2.data.avatar).toBeUndefined();

    // Unfetched I_MISSING_MOTHER and I_MISSING_CHILD must not appear in rels
    expect(i1.rels.parents).toEqual(['I5']);
    expect(i1.rels.spouses).toEqual(['I2']);
    expect(i1.rels.children).toEqual(['I3']);
    expect(i2.rels.spouses).toEqual(['I1']);
    expect(i3.rels.parents).toEqual(['I1', 'I2']);

    expect(marriageLabels.get(spousePairKey('I1', 'I2'))).toBe('m. 2012');
  });

  it('localizes Polish marriage labels and omits dates when showDates is false', () => {
    const simple: SimpleData = {
      individuals: [
        {
          id: 'A',
          name: { full: 'Jan Kowalski' },
          sex: 'M',
          birth: { date: { year: 1950 } },
          famc: [],
          fams: ['F1'],
          mediaIds: [],
        },
        { id: 'B', name: { full: 'Anna Nowak' }, sex: 'F', famc: [], fams: ['F1'], mediaIds: [] },
      ],
      families: [
        { id: 'F1', husb: 'A', wife: 'B', children: [], marriage: { date: { year: 1975 } } },
      ],
    };

    const { data, marriageLabels } = simpleDataToFamilyChart(simple, {
      locale: 'pl',
      showDates: false,
    });

    expect(data[0]?.data.lifespan).toBe('');
    expect(marriageLabels.get(spousePairKey('A', 'B'))).toBe('śl. 1975');
  });
});

describe('settings helpers', () => {
  it('normalizes orientation, card style, and clamped generation depths', () => {
    expect(getOrientation(DEFAULT_SETTINGS)).toBe('vertical');
    expect(getOrientation({ orientation: 'horizontal' })).toBe('horizontal');
    expect(getOrientation({ orientation: 'invalid' })).toBe('vertical');

    expect(getCardStyle(DEFAULT_SETTINGS)).toBe('svg');
    expect(getCardStyle({ cardStyle: 'imageCircle' })).toBe('imageCircle');
    expect(getCardStyle({ cardStyle: 'unknown' })).toBe('svg');

    expect(getDepth({ ancestryDepth: 0 }, 'ancestryDepth', 4)).toBe(1);
    expect(getDepth({ ancestryDepth: 99 }, 'ancestryDepth', 4)).toBe(8);
    expect(getDepth({ progenyDepth: Number.NaN }, 'progenyDepth', 3)).toBe(3);
  });

  it('builds localized English and Polish settings schemas', () => {
    const en = buildSettingsSchema('en-US');
    const pl = buildSettingsSchema('pl-PL');
    expect(en.sections).toHaveLength(2);
    expect(en.sections[0]?.title).toBe('Tree Layout');
    expect(pl.sections[0]?.title).toBe('Układ drzewa');
  });
});
