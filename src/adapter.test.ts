/**
 * Unit tests for the `SimpleData` -> `family-chart` adapter and settings normalization helpers.
 */
import { describe, expect, it } from 'vitest';
import type { SimpleData } from '@oaksjs/plugin/types';
import { formatPersonDisplayName, simpleDataToFamilyChart, spousePairKey } from './adapter.js';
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

    expect(i1.data.fullName).toBe('Łukasz Kowalski');
    expect('firstName' in i1.data).toBe(false);
    expect('lastName' in i1.data).toBe(false);
    expect('rawSex' in i1.data).toBe(false);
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

  it('joins given/surname when name.full is absent and falls back to localized N.N. for unnamed people', () => {
    const simple: SimpleData = {
      individuals: [
        {
          id: 'I_GIVEN_SURNAME',
          name: { given: 'Maria', surname: 'Curie', full: '' },
          sex: 'F',
          famc: [],
          fams: [],
          mediaIds: [],
        },
        {
          id: 'I_GIVEN_ONLY',
          name: { given: 'Jan', full: '   ' },
          sex: 'M',
          famc: [],
          fams: [],
          mediaIds: [],
        },
        {
          id: 'I_UNNAMED',
          name: { full: '' },
          sex: 'U',
          famc: [],
          fams: [],
          mediaIds: [],
        },
      ],
      families: [],
    };

    const { data: enData } = simpleDataToFamilyChart(simple, { locale: 'en' });
    const { data: plData } = simpleDataToFamilyChart(simple, { locale: 'pl' });

    expect(enData.find((d) => d.id === 'I_GIVEN_SURNAME')?.data.fullName).toBe('Maria Curie');
    expect(enData.find((d) => d.id === 'I_GIVEN_ONLY')?.data.fullName).toBe('Jan');
    expect(enData.find((d) => d.id === 'I_UNNAMED')?.data.fullName).toBe('N.N.');
    expect(plData.find((d) => d.id === 'I_UNNAMED')?.data.fullName).toBe('N.N.');
    expect(formatPersonDisplayName(simple.individuals[2]!, 'pl')).toBe('N.N.');
  });

  it('caps rels.parents to 2 symmetrically when a child appears in multiple parent families', () => {
    const simple: SimpleData = {
      individuals: [
        { id: 'P1', name: { full: 'Bio Father' }, sex: 'M', famc: [], fams: ['F1'], mediaIds: [] },
        { id: 'P2', name: { full: 'Bio Mother' }, sex: 'F', famc: [], fams: ['F1'], mediaIds: [] },
        {
          id: 'P3',
          name: { full: 'Adoptive Father' },
          sex: 'M',
          famc: [],
          fams: ['F2'],
          mediaIds: [],
        },
        {
          id: 'P4',
          name: { full: 'Adoptive Mother' },
          sex: 'F',
          famc: [],
          fams: ['F2'],
          mediaIds: [],
        },
        {
          id: 'C1',
          name: { full: 'Child' },
          sex: 'M',
          famc: ['F1', 'F2'],
          fams: [],
          mediaIds: [],
        },
      ],
      families: [
        { id: 'F1', husb: 'P1', wife: 'P2', children: ['C1'] },
        { id: 'F2', husb: 'P3', wife: 'P4', children: ['C1'] },
      ],
    };

    const { data } = simpleDataToFamilyChart(simple);
    const child = data.find((d) => d.id === 'C1')!;
    const p1 = data.find((d) => d.id === 'P1')!;
    const p2 = data.find((d) => d.id === 'P2')!;
    const p3 = data.find((d) => d.id === 'P3')!;
    const p4 = data.find((d) => d.id === 'P4')!;

    expect(child.rels.parents).toEqual(['P1', 'P2']);
    expect(p1.rels.children).toEqual(['C1']);
    expect(p2.rels.children).toEqual(['C1']);
    expect(p3.rels.children).toEqual([]);
    expect(p4.rels.children).toEqual([]);
  });

  it('breaks ancestor-descendant cycles safely while keeping parent/child links symmetric', () => {
    const simple: SimpleData = {
      individuals: [
        { id: 'A', name: { full: 'A' }, sex: 'M', famc: ['F3'], fams: ['F1'], mediaIds: [] },
        { id: 'B', name: { full: 'B' }, sex: 'F', famc: ['F1'], fams: ['F2'], mediaIds: [] },
        { id: 'C', name: { full: 'C' }, sex: 'M', famc: ['F2'], fams: ['F3'], mediaIds: [] },
      ],
      families: [
        { id: 'F1', husb: 'A', children: ['B'] },
        { id: 'F2', wife: 'B', children: ['C'] },
        { id: 'F3', husb: 'C', children: ['A'] }, // closes A -> B -> C -> A cycle
      ],
    };

    const { data } = simpleDataToFamilyChart(simple);
    const byId = new Map(data.map((d) => [d.id, d]));

    // A -> B and B -> C are kept, C -> A is dropped to prevent a cycle
    expect(byId.get('B')?.rels.parents).toEqual(['A']);
    expect(byId.get('C')?.rels.parents).toEqual(['B']);
    expect(byId.get('A')?.rels.parents).toEqual([]);
    expect(byId.get('C')?.rels.children).toEqual([]);

    // Verify symmetry across every node
    for (const node of data) {
      for (const pid of node.rels.parents) {
        expect(byId.get(pid)?.rels.children).toContain(node.id);
      }
      for (const cid of node.rels.children) {
        expect(byId.get(cid)?.rels.parents).toContain(node.id);
      }
    }
  });

  it('defensively XML-escapes untrusted raw marriage date labels', () => {
    const simple: SimpleData = {
      individuals: [
        { id: 'A', name: { full: 'A' }, sex: 'M', famc: [], fams: ['F1'], mediaIds: [] },
        { id: 'B', name: { full: 'B' }, sex: 'F', famc: [], fams: ['F1'], mediaIds: [] },
      ],
      families: [
        {
          id: 'F1',
          husb: 'A',
          wife: 'B',
          children: [],
          marriage: { date: { raw: '<script>alert(1)</script>' } },
        },
      ],
    };

    const { marriageLabels } = simpleDataToFamilyChart(simple, { locale: 'en' });
    const label = marriageLabels.get(spousePairKey('A', 'B')) ?? '';
    expect(label).not.toContain('<script>');
    expect(label).toContain('&lt;script&gt;');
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
    expect(en.sections[0]?.title).toBe('Tree layout');
    expect(pl.sections[0]?.title).toBe('Układ drzewa');
  });
});
