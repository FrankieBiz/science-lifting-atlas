import catalogJson from './data/catalog.json';
import ta2Json from './data/ta2.generated.json';

export type MuscleLayer = 'superficial' | 'deep';
export type Layer = 'skin' | 'head' | MuscleLayer | 'skeleton';

interface PartRecord {
  id: string;
  name: string;
  common: string;
  sources: string[];
  layer?: MuscleLayer;
}

interface MuscleRecord {
  id: string;
  name: string;
  common: string;
  region: string;
  layer: MuscleLayer;
  group?: string;
  sources?: string[];
  parts?: PartRecord[];
  exerciseIds?: string[];
  context?: boolean;
  /** Preferred camera azimuth (radians) for muscles that wrap the body. */
  azimuth?: number;
}

interface Ta2Record {
  id: number;
  term: string;
  latin: string;
}

/** One selectable mesh: a whole muscle, or one part (head) of a muscle. */
export interface Structure {
  id: string;
  muscleId: string;
  /** Display name, e.g. "Pectoralis major" or "Pectoralis major — Clavicular head". */
  name: string;
  muscleName: string;
  partName: string | null;
  common: string;
  region: string;
  regionName: string;
  group: string | null;
  layer: MuscleLayer;
  ta2: Ta2Record | null;
  muscleTa2: Ta2Record | null;
  /** Draft editorial text; present only in local owner-review builds. */
  action: string | null;
  muscleAction: string | null;
  lifts: string[];
  exerciseIds: string[];
  siblings: string[];
  context: boolean;
  /** Lower-case text used by search. */
  haystack: string;
}

export interface Muscle {
  id: string;
  name: string;
  common: string;
  region: string;
  structureIds: string[];
  azimuth: number | null;
}

export interface Region {
  id: string;
  name: string;
}

const ta2 = ta2Json as Record<string, Ta2Record>;
const regions: Region[] = catalogJson.regions;
const regionName = new Map(regions.map((region) => [region.id, region.name]));

const structures: Structure[] = [];
const muscles: Muscle[] = [];

for (const record of catalogJson.muscles as MuscleRecord[]) {
  const units: PartRecord[] = record.parts ?? [
    {
      id: record.id,
      name: record.name,
      common: record.common,
      sources: record.sources ?? [],
    },
  ];
  const siblings = units.map((unit) => unit.id);
  muscles.push({
    id: record.id,
    name: record.name,
    common: record.common,
    region: record.region,
    structureIds: siblings,
    azimuth: record.azimuth ?? null,
  });
  for (const unit of units) {
    const isPart = Boolean(record.parts);
    const structure: Structure = {
      id: unit.id,
      muscleId: record.id,
      name: isPart ? `${record.name} · ${unit.name}` : record.name,
      muscleName: record.name,
      partName: isPart ? unit.name : null,
      common: isPart ? unit.common : record.common,
      region: record.region,
      regionName: regionName.get(record.region) ?? record.region,
      group: record.group ?? null,
      layer: unit.layer ?? record.layer,
      ta2: ta2[unit.id] ?? null,
      muscleTa2: ta2[record.id] ?? null,
      action: null,
      muscleAction: null,
      lifts: [],
      exerciseIds: record.exerciseIds ?? [],
      siblings,
      context: Boolean(record.context),
      haystack: '',
    };
    structure.haystack = [
      structure.name,
      structure.common,
      record.common,
      structure.group ?? '',
      structure.regionName,
      structure.ta2?.term ?? '',
      structure.muscleTa2?.term ?? '',
    ]
      .join(' ')
      .toLowerCase();
    structures.push(structure);
  }
}

const byId = new Map(structures.map((structure) => [structure.id, structure]));

export const catalog = {
  regions,
  muscles,
  structures,
  get(id: string): Structure | undefined {
    return byId.get(id);
  },
  skeletonIds: catalogJson.skeleton.map((bone) => bone.id),
  skinIds: catalogJson.skin.map((skin) => ({
    id: skin.id,
    layer: skin.layer as Layer,
  })),
};

export interface DraftEntry {
  action?: string;
  lifts?: string[];
}

/**
 * Attach draft function text. Called only when the page embeds drafts, which
 * it does only in a local owner-review build.
 */
export function applyDrafts(entries: Record<string, DraftEntry>): void {
  for (const structure of structures) {
    const own = entries[structure.id];
    const parent = entries[structure.muscleId];
    structure.action = own?.action ?? null;
    structure.muscleAction = parent?.action ?? null;
    structure.lifts = parent?.lifts ?? own?.lifts ?? [];
    if (structure.lifts.length) {
      structure.haystack += ` ${structure.lifts.join(' ').toLowerCase()}`;
    }
  }
}

/** Ranked search over names, lifting names, TA2 terms and lifts. */
export function searchStructures(query: string, limit = 12): Structure[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  const scored: Array<{ structure: Structure; score: number }> = [];
  for (const structure of structures) {
    let score = 0;
    let all = true;
    for (const term of terms) {
      const index = structure.haystack.indexOf(term);
      if (index === -1) {
        all = false;
        break;
      }
      const name = structure.name.toLowerCase();
      const common = structure.common.toLowerCase();
      if (name.startsWith(term) || common.startsWith(term)) score += 6;
      else if (name.includes(` ${term}`) || common.includes(` ${term}`))
        score += 4;
      else if (index === 0 || structure.haystack[index - 1] === ' ') score += 2;
      else score += 1;
    }
    if (!all) continue;
    if (!structure.partName) score += 0.5;
    if (structure.context) score -= 1;
    scored.push({ structure, score });
  }
  scored.sort(
    (a, b) =>
      b.score - a.score || a.structure.name.localeCompare(b.structure.name),
  );
  return scored.slice(0, limit).map((row) => row.structure);
}
