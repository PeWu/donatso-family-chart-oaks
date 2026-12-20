/**
 * Adapter translating OAKS `SimpleData` into `family-chart`'s `Datum[]` graph format,
 * including symmetric relationship normalization, cycle/parent-count guards, and
 * localized marriage labels.
 */
import { escapeXml, formatLifespan, formatYear, indexSimpleData } from '@oaksjs/plugin/helpers';
import type { SimpleData, SimpleIndividual } from '@oaksjs/plugin/types';
import type { Data, Datum } from 'family-chart';
import { getMessages } from './i18n.js';

export interface FamilyChartPersonFields {
  gender: 'M' | 'F';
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
  /** Keyed by canonical sorted pair `"idA|idB"` -> formatted, XML-safe marriage year/label. */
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
 * Resolves a human-readable display name for an individual:
 * prefers `name.full`, falls back to joining `given` + `surname`, and finally
 * to the localized `N.N.` placeholder rather than exposing raw internal IDs.
 */
export function formatPersonDisplayName(ind: SimpleIndividual, locale = 'en'): string {
  const full = ind.name.full?.trim();
  if (full) return full;
  const given = ind.name.given?.trim() ?? '';
  const surname = ind.name.surname?.trim() ?? '';
  const joined = [given, surname].filter(Boolean).join(' ').trim();
  if (joined) return joined;
  return getMessages(locale).unknownName;
}

/**
 * Returns `true` when `candidateAncestor` is already reachable by walking upward
 * through `parentsMap` starting at `nodeId`. Used to prevent ancestor-descendant cycles.
 */
function isAncestor(
  candidateAncestor: string,
  nodeId: string,
  parentsMap: ReadonlyMap<string, ReadonlySet<string>>,
): boolean {
  const visited = new Set<string>();
  const stack = [nodeId];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (current === candidateAncestor) return true;
    if (visited.has(current)) continue;
    visited.add(current);
    const parents = parentsMap.get(current);
    if (parents) {
      for (const parentId of parents) {
        if (!visited.has(parentId)) stack.push(parentId);
      }
    }
  }
  return false;
}

/**
 * Converts OAKS `SimpleData` into `family-chart`'s `Datum[]` graph format.
 * Guarantees:
 * - Every referenced ID in `rels.parents`, `rels.spouses`, and `rels.children`
 *   exists in the output array (unfetched frontier IDs are omitted safely).
 * - Relationships are symmetric (parent <-> child, spouse <-> spouse).
 * - Each individual has at most 2 parents and no ancestor-descendant cycles exist.
 * - Only verified `blob:` avatar URLs are attached.
 */
export function simpleDataToFamilyChart(
  simple: SimpleData,
  options: AdapterOptions = {},
): AdaptedFamilyChartData {
  const locale = options.locale ?? 'en';
  const messages = getMessages(locale);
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
          marriageLabels.set(
            spousePairKey(husb, wife),
            escapeXml(`${messages.marriagePrefix}${yr}`),
          );
        }
      }
    }

    const parentIds = [husb, wife].filter((p): p is string => Boolean(p));
    for (const childId of fam.children) {
      if (!idx.peopleById.has(childId)) continue;
      const childParents = ensureSet(parentsMap, childId);
      for (const pid of parentIds) {
        if (pid === childId) continue;
        if (childParents.has(pid)) continue;
        // family-chart supports at most 2 parents per person; skip extra parents symmetrically
        if (childParents.size >= 2) continue;
        // Break ancestor-descendant cycles before linking pid -> childId
        if (isAncestor(childId, pid, parentsMap)) continue;
        childParents.add(pid);
        ensureSet(childrenMap, pid).add(childId);
      }
    }
  }

  const data: FamilyChartDatum[] = simple.individuals.map((ind) => {
    const fullName = formatPersonDisplayName(ind, locale);
    const lifespan = showDates ? formatLifespan(ind.birth, ind.death, { locale }) : '';
    const rawAvatar = showAvatars ? avatars?.get(ind.id) : undefined;
    const avatar = rawAvatar && rawAvatar.startsWith('blob:') ? rawAvatar : undefined;

    // family-chart checks `gender === 'M'` / `gender === 'F'` and treats anything else as genderless
    const gender = (ind.sex === 'M' || ind.sex === 'F' ? ind.sex : 'U') as 'M' | 'F';

    return {
      id: ind.id,
      data: {
        gender,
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
