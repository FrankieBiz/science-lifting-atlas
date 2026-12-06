#!/usr/bin/env node
// Swap the names of two nodes (and their meshes) in a shipped GLB without
// touching geometry, then update manifest.json to match.
//
//   node scripts/body-explorer/swap-node-names.mjs <file.glb> <idA> <idB>
//
// Used once (ATLAS-A, 2026-12-06) because Z-Anatomy names its upper
// trapezius fibres "Ascending part" and its lower fibres "Descending part",
// the reverse of TA2 (pars descendens = upper fibres from the occiput and
// ligamentum nuchae to the clavicle). The catalog now maps each TA2 part to
// the Z-Anatomy object that has that anatomy, so a full rebuild with
// build-assets.sh produces the same result as this patch.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

const [file, idA, idB] = process.argv.slice(2);
if (!file || !idA || !idB) {
  console.error('usage: swap-node-names.mjs <file.glb> <idA> <idB>');
  process.exit(1);
}

const glb = await readFile(file);
if (glb.readUInt32LE(0) !== 0x46546c67) throw new Error('not a GLB');
const jsonLength = glb.readUInt32LE(12);
if (glb.readUInt32LE(16) !== 0x4e4f534a)
  throw new Error('first chunk is not JSON');
const json = JSON.parse(glb.subarray(20, 20 + jsonLength).toString('utf8'));
const rest = glb.subarray(20 + jsonLength);

let swapped = 0;
for (const list of [json.nodes ?? [], json.meshes ?? []]) {
  for (const item of list) {
    if (item.name === idA) {
      item.name = idB;
      swapped += 1;
    } else if (item.name === idB) {
      item.name = idA;
      swapped += 1;
    }
  }
}
if (swapped === 0) throw new Error(`neither ${idA} nor ${idB} found`);

let text = Buffer.from(JSON.stringify(json), 'utf8');
const pad = (4 - (text.length % 4)) % 4;
text = Buffer.concat([text, Buffer.alloc(pad, 0x20)]);
const header = Buffer.alloc(20);
header.writeUInt32LE(0x46546c67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(20 + text.length + rest.length, 8);
header.writeUInt32LE(text.length, 12);
header.writeUInt32LE(0x4e4f534a, 16);
const out = Buffer.concat([header, text, rest]);
await writeFile(file, out);

const manifestPath = join(dirname(file), 'manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const a = manifest.structures.find(
  (/** @type {{id: string}} */ s) => s.id === idA,
);
const b = manifest.structures.find(
  (/** @type {{id: string}} */ s) => s.id === idB,
);
if (a && b) {
  [a.sourceObjects, b.sourceObjects] = [b.sourceObjects, a.sourceObjects];
  [a.triangles, b.triangles] = [b.triangles, a.triangles];
}
manifest.files[basename(file)] = {
  bytes: out.length,
  sha256: createHash('sha256').update(out).digest('hex'),
};
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`swapped ${swapped} names in ${file}; manifest updated`);
