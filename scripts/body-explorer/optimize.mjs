#!/usr/bin/env node
// Optimise the raw Blender export for the web and split it into files.
//
//   node scripts/body-explorer/optimize.mjs <raw.glb> <plan.json> <outDir>
//
// For every layer the plan gives a triangle budget; each mesh receives a
// share proportional to its surface area, so triangle density is even across
// the body. Simplification uses meshoptimizer with unlocked borders so the
// source's serrated sheet outlines relax. Output files are grouped
// by plan node `file` (core, deep) and meshopt-compressed.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import { NodeIO } from '@gltf-transform/core';
import {
  EXTMeshoptCompression,
  KHRMeshQuantization,
} from '@gltf-transform/extensions';
import {
  dedup,
  meshopt,
  prune,
  simplifyPrimitive,
  weld,
} from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const [rawPath, planPath, outDir] = process.argv.slice(2);
if (!rawPath || !planPath || !outDir) {
  console.error('usage: optimize.mjs <raw.glb> <plan.json> <outDir>');
  process.exit(2);
}

await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;

/**
 * @typedef {{ id: string, kind: string, layer: string, file: string }} PlanNode
 * @typedef {{ nodes: PlanNode[], budgets: Record<string, number> }} Plan
 * @typedef {{ id: string, layer: string, file: string, before: number, after: number }} Row
 */

/** @type {Plan} */
const plan = JSON.parse(await readFile(planPath, 'utf8'));
const specs = new Map(plan.nodes.map((node) => [node.id, node]));
const MIN_TRIS = 500;
const MAX_TRIS = 16000;

const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder });

const document = await io.read(rawPath);
await document.transform(weld());

// Surface area per mesh, then per-layer density.
const meshNodes = document
  .getRoot()
  .listNodes()
  .filter((node) => node.getMesh());
/** @type {Map<string, number>} */
const areaById = new Map();
/** @type {Record<string, number>} */
const layerArea = {};
/** @param {import('@gltf-transform/core').Node} node */
const specOf = (node) => {
  const spec = specs.get(node.getName());
  if (!spec) throw new Error(`mesh ${node.getName()} is not in the plan`);
  return spec;
};
/** @param {import('@gltf-transform/core').Node} node */
const primitivesOf = (node) => node.getMesh()?.listPrimitives() ?? [];
for (const node of meshNodes) {
  const spec = specOf(node);
  let area = 0;
  for (const prim of primitivesOf(node)) area += primitiveArea(prim);
  areaById.set(spec.id, area);
  layerArea[spec.layer] = (layerArea[spec.layer] ?? 0) + area;
}

/** @type {Row[]} */
const report = [];
for (const node of meshNodes) {
  const spec = specOf(node);
  const budget = plan.budgets[spec.layer] ?? 0;
  const share =
    (budget * (areaById.get(spec.id) ?? 0)) / (layerArea[spec.layer] ?? 1);
  const target = Math.round(
    Math.min(
      spec.kind === 'muscle' ? MAX_TRIS : Infinity,
      Math.max(MIN_TRIS, share),
    ),
  );
  for (const prim of primitivesOf(node)) {
    const before = indexCount(prim) / 3;
    if (target < before) {
      simplifyPrimitive(prim, {
        simplifier: MeshoptSimplifier,
        ratio: target / before,
        error: 0.01,
        // Open borders (aponeurosis sheets) may move, so ragged source
        // outlines simplify into cleaner edges instead of being preserved.
        lockBorder: false,
      });
    }
    report.push({
      id: spec.id,
      layer: spec.layer,
      file: spec.file,
      before,
      after: indexCount(prim) / 3,
    });
  }
}

const files = [...new Set(plan.nodes.map((node) => node.file))];
/** @type {Record<string, { bytes: number, meshes: number, triangles: number }>} */
const summary = {};
const rawBytes = await io.writeBinary(document);
for (const file of files) {
  const part = await io.readBinary(rawBytes);
  for (const node of part.getRoot().listNodes()) {
    if (!node.getMesh()) continue;
    if (specs.get(node.getName())?.file !== file) node.dispose();
  }
  await part.transform(
    prune(),
    dedup(),
    meshopt({ encoder: MeshoptEncoder, level: 'high', quantizeNormal: 10 }),
  );
  const bytes = await io.writeBinary(part);
  const path = join(outDir, `body-${file}.glb`);
  await writeFile(path, bytes);
  const rows = report.filter((row) => row.file === file);
  const triangles = rows.reduce((sum, row) => sum + row.after, 0);
  summary[file] = { bytes: bytes.byteLength, meshes: rows.length, triangles };
  console.log(
    `${path}: ${(bytes.byteLength / 1024).toFixed(0)} KiB, ${triangles} triangles, ${rows.length} meshes`,
  );
}
await writeFile(
  join(outDir, 'optimize-report.json'),
  `${JSON.stringify({ summary, meshes: report }, null, 1)}\n`,
);

/** @param {import('@gltf-transform/core').Primitive} prim */
function indexCount(prim) {
  return prim.getIndices()?.getCount() ?? 0;
}

/** @param {import('@gltf-transform/core').Primitive} prim */
function primitiveArea(prim) {
  const position = prim.getAttribute('POSITION');
  const indices = prim.getIndices();
  if (!position || !indices) return 0;
  /** @type {[number, number, number]} */
  const a = [0, 0, 0];
  /** @type {[number, number, number]} */
  const b = [0, 0, 0];
  /** @type {[number, number, number]} */
  const c = [0, 0, 0];
  let area = 0;
  for (let i = 0; i < indices.getCount(); i += 3) {
    position.getElement(indices.getScalar(i), a);
    position.getElement(indices.getScalar(i + 1), b);
    position.getElement(indices.getScalar(i + 2), c);
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    area += Math.sqrt(cx * cx + cy * cy + cz * cz) / 2;
  }
  return area;
}
