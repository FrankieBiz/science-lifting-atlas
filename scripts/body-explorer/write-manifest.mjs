#!/usr/bin/env node
// Record what was built, from what, under which licence.
//
//   node scripts/body-explorer/write-manifest.mjs <buildDir>
//
// Writes public/body-explorer/models/manifest.json (committed with the GLBs).
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const MODELS = join(ROOT, 'public/body-explorer/models');
const [buildDir] = process.argv.slice(2);
if (!buildDir) {
  console.error('usage: write-manifest.mjs <buildDir>');
  process.exit(2);
}

const optimize = JSON.parse(
  await readFile(join(buildDir, 'out/optimize-report.json'), 'utf8'),
);
const exportReport = JSON.parse(
  await readFile(join(buildDir, 'raw.glb.report.json'), 'utf8'),
);

/** @type {Record<string, { bytes: number, sha256: string }>} */
const files = {};
for (const name of ['body-core.glb', 'body-deep.glb']) {
  const bytes = await readFile(join(MODELS, name));
  files[name] = {
    bytes: bytes.byteLength,
    sha256: createHash('sha256').update(bytes).digest('hex'),
  };
}

/** @type {Record<string, string[]>} */
const sourcesById = Object.fromEntries(
  exportReport.nodes.map(
    (/** @type {{ id: string, sources: string[] }} */ node) => [
      node.id,
      node.sources,
    ],
  ),
);
const manifest = {
  schemaVersion: 1,
  licence: 'CC-BY-SA-4.0',
  licenceNotice: ['LICENSE.md', 'NOTICE.txt', '../../../LICENSE-ASSETS.md'],
  appCodeLicence:
    'GPL-3.0-only (see NOTICE.md at the repository root); the model files are not relicensed',
  source: {
    name: 'Z-Anatomy — The libre 3D atlas of anatomy',
    url: 'https://github.com/Z-Anatomy/Models-of-human-anatomy',
    archive: 'Z-Anatomy.zip',
    commit: 'bb293be456f6d2245191f37752d14ec76894740d',
    sha256: 'e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736',
    licence: 'CC-BY-SA-4.0',
    upstreamAttribution:
      'Includes geometry derived from BodyParts3D, The Database Center for Life Science (attributed by Z-Anatomy as CC BY-SA 2.1 Japan).',
  },
  tool: {
    blender: '4.5.13 LTS (linux-x64)',
    meshoptimizer: '1.3.0',
    gltfTransform: '4.5.1',
  },
  changes:
    'Selected musculoskeletal and skin objects only; joined left and right sides per structure; smoothed by one Catmull-Clark subdivision (muscles, skin); capped the open boundaries of the porcelain head, hands and feet; baked per-vertex ambient occlusion; simplified with meshoptimizer; quantised and meshopt-compressed. No anatomy was added, sculpted or generated; the caps only close openings.',
  excluded:
    'Only musculoskeletal structures and skin regions are included; the catalog is an allowlist. All NonCommercial or unclear components of Z-Anatomy (inner ear, kidney, white matter) and every other system are excluded.',
  files,
  summary: optimize.summary,
  structures: optimize.meshes.map(
    (
      /** @type {{ id: string, layer: string, file: string, after: number }} */ row,
    ) => ({
      id: row.id,
      layer: row.layer,
      file: row.file,
      triangles: row.after,
      sourceObjects: sourcesById[row.id] ?? [],
    }),
  ),
};
await writeFile(
  join(MODELS, 'manifest.json'),
  `${JSON.stringify(manifest, null, 2)}\n`,
);
console.log(`manifest: ${manifest.structures.length} structures`);
