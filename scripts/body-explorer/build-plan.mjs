#!/usr/bin/env node
// Turn the committed catalog into a Blender export plan, and resolve TA2
// identifiers for every structure from Z-Anatomy's TA2.csv.
//
//   node scripts/body-explorer/build-plan.mjs <TA2.csv> <plan-out.json>
//
// Writes src/features/body-explorer/data/ta2.generated.json (committed).
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CATALOG = `${ROOT}src/features/body-explorer/data/catalog.json`;
const TA2_OUT = `${ROOT}src/features/body-explorer/data/ta2.generated.json`;

// Z-Anatomy components under NonCommercial licences, or unclear terms. The
// catalog is an allowlist, so these can only appear by mistake; fail if so.
const FORBIDDEN =
  /(cochlea|kidney|renal|white matter|semicircular|vestibul|labyrinth|utricle|saccule|spiral|brain|cerebr)/i;

/**
 * @typedef {{ collection: string, include?: string, exclude?: string }} Select
 * @typedef {{ id: string, kind: string, layer: string, file: string, bakeLayer: number,
 *   subdivide: number, sources?: string[], select?: Select, extraSelect?: Select,
 *   useModifiers?: boolean, weld?: number, relax?: number, relaxBorder?: number,
 *   capHoles?: boolean, rimSmooth?: { iterations: number, angle: number,
 *   strength: number, rings: number } }} PlanNode
 * @typedef {{ id: number, term: string, latin: string }} Ta2
 * @typedef {{ id: string, name: string, common: string, sources: string[], layer?: string,
 *   ta2Term?: string }} Part
 * @typedef {{ id: string, name: string, common: string, layer: string, sources?: string[],
 *   parts?: Part[], ta2Term?: string }} MuscleRecord
 */

/** @type {Record<string, number>} */
const LAYER_BAKE = { skin: 0, head: 0, superficial: 1, deep: 2, skeleton: 3 };
/** @type {Record<string, string>} */
const LAYER_FILE = {
  skin: 'core',
  head: 'core',
  superficial: 'core',
  deep: 'deep',
  skeleton: 'core',
};

const [ta2Path, planOut] = process.argv.slice(2);
if (!ta2Path || !planOut) {
  console.error('usage: build-plan.mjs <TA2.csv> <plan-out.json>');
  process.exit(2);
}

const catalog = JSON.parse(await readFile(CATALOG, 'utf8'));
const ta2 = parseTa2(await readFile(ta2Path, 'utf8'));

/** @type {PlanNode[]} */
const nodes = [];
/** @type {Record<string, Ta2>} */
const ta2Out = {};
const ids = new Set();

/** @param {PlanNode} node */
function addNode(node) {
  if (ids.has(node.id)) throw new Error(`duplicate structure id ${node.id}`);
  ids.add(node.id);
  for (const source of node.sources ?? []) {
    if (FORBIDDEN.test(source)) throw new Error(`forbidden source ${source}`);
  }
  nodes.push(node);
}

/** @param {string[]} names */
function lookup(names) {
  for (const name of names) {
    const hit = ta2.get(name.toLowerCase());
    if (hit) return hit;
  }
  return null;
}

for (const muscle of /** @type {MuscleRecord[]} */ (catalog.muscles)) {
  const muscleTa2 = lookup([
    ...(muscle.ta2Term ? [muscle.ta2Term] : []),
    `${muscle.name} muscle`,
    muscle.name,
    ...(muscle.sources?.length === 1 ? muscle.sources : []),
  ]);
  if (muscleTa2) ta2Out[muscle.id] = muscleTa2;
  /** @type {Part[]} */
  const units = muscle.parts ?? [{ ...muscle, sources: muscle.sources ?? [] }];
  for (const unit of units) {
    const layer = unit.layer ?? muscle.layer;
    addNode({
      id: unit.id,
      kind: 'muscle',
      layer,
      file: LAYER_FILE[layer] ?? 'core',
      bakeLayer: LAYER_BAKE[layer] ?? 1,
      subdivide: 1,
      relax: 4,
      relaxBorder: 0.75,
      // Straighten serrated sheet outlines (pec/sternum, aponeuroses).
      rimSmooth: { iterations: 200, angle: 0.65, strength: 0.5, rings: 3 },
      sources: unit.sources,
    });
    if (muscle.parts) {
      const partTa2 = lookup([
        ...(unit.ta2Term ? [unit.ta2Term] : []),
        `${unit.name} of ${muscle.name.toLowerCase()} muscle`,
        `${unit.name} of ${muscle.name.toLowerCase()}`,
        ...(unit.sources.length === 1
          ? unit.sources.map((source) => source.replace(/[()]/g, ''))
          : []),
        `${unit.name} muscle`,
        unit.name,
      ]);
      if (partTa2) ta2Out[unit.id] = partTa2;
    }
  }
}

for (const bone of catalog.skeleton) {
  addNode({
    id: bone.id,
    kind: 'bone',
    layer: 'skeleton',
    file: 'core',
    bakeLayer: 3,
    subdivide: 0,
    select: bone.select,
    extraSelect: bone.extraSelect,
  });
}

for (const skin of catalog.skin) {
  addNode({
    id: skin.id,
    kind: 'skin',
    layer: skin.layer,
    file: LAYER_FILE[skin.layer] ?? 'core',
    bakeLayer: LAYER_BAKE[skin.layer] ?? 0,
    subdivide: 1,
    useModifiers: false,
    weld: skin.weld ?? 0.0006,
    capHoles: Boolean(skin.capHoles),
    sources: skin.sources,
    select: skin.select,
  });
}

const plan = {
  source:
    'Z-Anatomy Startup.blend (Z-Anatomy.zip @ bb293be456f6d2245191f37752d14ec76894740d)',
  failOnMissing: true,
  forbidden: FORBIDDEN.source,
  bake: { samples: 32, distance: 0.05 },
  // Triangle budgets per layer; each mesh gets a share proportional to its area.
  budgets: {
    skin: 56000,
    head: 12000,
    superficial: 190000,
    deep: 150000,
    skeleton: 110000,
  },
  nodes,
};

await writeFile(planOut, `${JSON.stringify(plan, null, 1)}\n`);
await writeFile(TA2_OUT, `${JSON.stringify(sortKeys(ta2Out), null, 2)}\n`);
const missingTa2 = /** @type {MuscleRecord[]} */ (catalog.muscles)
  .flatMap((m) => [m.id, ...(m.parts ?? []).map((part) => part.id)])
  .filter((id) => !ta2Out[id]);
console.log(
  `plan: ${nodes.length} nodes -> ${planOut}\nTA2 resolved for ${Object.keys(ta2Out).length}; none for: ${missingTa2.join(', ')}`,
);

/** @param {string} text */
function parseTa2(text) {
  /** @type {Map<string, Ta2>} */
  const map = new Map();
  for (const raw of text.split(/\r?\n/).slice(1)) {
    const line = raw.replace(/^﻿/, '').replace(/^"|"$/g, '');
    const [id, english, latin] = line.split(';');
    if (!id || !english) continue;
    const key = english.trim().toLowerCase();
    const record = {
      id: Number(id),
      term: english.trim(),
      latin: latin?.trim() ?? '',
    };
    if (!map.has(key)) map.set(key, record);
    // TA2 puts inconstant structures in parentheses, e.g.
    // "(Abdominal part of pectoralis major muscle)". Index them without the
    // parentheses too; the stored term keeps them so the card can say so.
    const bare = key.replace(/^\((.*)\)$/, '$1');
    if (bare !== key && !map.has(bare)) map.set(bare, record);
  }
  return map;
}

/** @param {Record<string, Ta2>} object */
function sortKeys(object) {
  return Object.fromEntries(
    Object.entries(object).sort(([a], [b]) => a.localeCompare(b)),
  );
}
