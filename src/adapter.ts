/**
 * Adapter translating OAKS `SimpleData` into `family-chart`'s `Datum[]` graph format,
 * including symmetric relationship normalization and localized marriage labels.
 */
import { formatLifespan, formatYear, indexSimpleData } from '@oaksjs/plugin/helpers';
import type { SimpleData, SimpleIndividual } from '@oaksjs/plugin/types';
import type { Data, Datum } from 'family-chart';

export interface FamilyChartPersonFields {
  gender: 'M' | 'F';
  rawSex: 'M' | 'F' | 'X' | 'U';
  firstName: string;
  lastName: string;
  fullName: string;
  lifespan: string;
  birthPlace: string;
  occupation: string;
  avatar?: string;
}

export interface FamilyChartDatum extends Datum {
  id: string;
  data: FamilyChartPersonFields & { [key: string]: unknown };
  rels: {
    parents: string[];
    spouses: string[];
    children: string[];
  };
}

export interface AdaptedFamilyChartData {
  data: Data;
  /** Keyed by canonical sorted pair `"idA|idB"` -> formatted marriage year/label. */
  marriageLabels: Map<string, string>;
}

export interface AdapterOptions {
  locale?: string;
  showDates?: boolean;
  showAvatars?: boolean;
  avatarsByPersonId?: ReadonlyMap<string, string>;
}

/**
 * Builds a canonical order-independent lookup key for a pair of spouse IDs.
 */
export function spousePairKey(idA: string, idB: string): string {
  return idA < idB ? `${idA}|${idB}` : `${idB}|${idA}`;
}

/**
 * Splits a `SimpleIndividual`'s name fields into first name, last name, and full display name.
 */
function splitNameParts(ind: SimpleIndividual): {
  firstName: string;
  lastName: string;
  fullName: string;
} {
  const fullName = ind.name.full?.trim() || ind.id;
  const given = ind.name.given?.trim() ?? '';
  const surname = ind.name.surname?.trim() ?? '';
  if (given || surname) {
    return { firstName: given, lastName: surname, fullName };
  }
  const tokens = fullName.split(/\s+/).filter(Boolean);
  if (tokens.length <= 1) {
    return { firstName: fullName, lastName: '', fullName };
  }
  return {
    firstName: tokens.slice(0, -1).join(' '),
    lastName: tokens[tokens.length - 1] ?? '',
    fullName,
  };
}

/**
 * Converts OAKS `SimpleData` into `family-chart`'s `Datum[]` graph format.
 * Guarantees:
 * - Every referenced ID in `rels.parents`, `rels.spouses`, and `rels.children`
 *   exists in the output array (unfetched frontier IDs are omitted safely).
 * - Relationships are symmetric (parent <-> child, spouse <-> spouse).
 * - Only verified `blob:` avatar URLs are attached.
 */
export function simpleDataToFamilyChart(
  simple: SimpleData,
  options: AdapterOptions = {},
): AdaptedFamilyChartData {
  const locale = options.locale ?? 'en';
  const showDates = options.showDates ?? true;
  const showAvatars = options.showAvatars ?? true;
  const avatars = options.avatarsByPersonId;

  const idx = indexSimpleData(simple);
  const parentsMap = new Map<string, Set<string>>();
  const spousesMap = new Map<string, Set<string>>();
  const childrenMap = new Map<string, Set<string>>();
  const marriageLabels = new Map<string, string>();

  const ensureSet = (map: Map<string, Set<string>>, id: string): Set<string> => {
    let s = map.get(id);
    if (!s) {
      s = new Set<string>();
      map.set(id, s);
    }
    return s;
  };

  for (const ind of simple.individuals) {
    ensureSet(parentsMap, ind.id);
    ensureSet(spousesMap, ind.id);
    ensureSet(childrenMap, ind.id);
  }

  for (const fam of simple.families) {
    const husb = fam.husb && idx.peopleById.has(fam.husb) ? fam.husb : undefined;
    const wife = fam.wife && idx.peopleById.has(fam.wife) ? fam.wife : undefined;

    if (husb && wife && husb !== wife) {
      ensureSet(spousesMap, husb).add(wife);
      ensureSet(spousesMap, wife).add(husb);
      if (fam.marriage?.date) {
        const yr = formatYear(fam.marriage.date, { locale });
        if (yr) {
          const prefix = locale.toLowerCase().startsWith('pl') ? 'śl. ' : 'm. ';
          marriageLabels.set(spousePairKey(husb, wife), `${prefix}${yr}`);
        }
      }
    }

    const parentIds = [husb, wife].filter((p): p is string => Boolean(p));
    for (const childId of fam.children) {
      if (!idx.peopleById.has(childId)) continue;
      for (const pid of parentIds) {
        if (pid === childId) continue;
        ensureSet(parentsMap, childId).add(pid);
        ensureSet(childrenMap, pid).add(childId);
      }
    }
  }

  const data: FamilyChartDatum[] = simple.individuals.map((ind) => {
    const { firstName, lastName, fullName } = splitNameParts(ind);
    const lifespan = showDates ? formatLifespan(ind.birth, ind.death, { locale }) : '';
    const rawAvatar = showAvatars ? avatars?.get(ind.id) : undefined;
    const avatar = rawAvatar && rawAvatar.startsWith('blob:') ? rawAvatar : undefined;

    // family-chart checks `gender === 'M'` / `gender === 'F'` and treats anything else as genderless
    const gender = (ind.sex === 'M' || ind.sex === 'F' ? ind.sex : 'U') as 'M' | 'F';

    return {
      id: ind.id,
      data: {
        gender,
        rawSex: ind.sex,
        firstName,
        lastName,
        fullName,
        lifespan,
        birthPlace: ind.birth?.place?.trim() ?? '',
        occupation: ind.occupations?.[0]?.trim() ?? '',
        ...(avatar ? { avatar } : {}),
      },
      rels: {
        parents: [...(parentsMap.get(ind.id) ?? [])],
        spouses: [...(spousesMap.get(ind.id) ?? [])],
        children: [...(childrenMap.get(ind.id) ?? [])],
      },
    };
  });

  return { data, marriageLabels };
}
