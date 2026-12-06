import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import catalogJson from '../../src/features/body-explorer/data/catalog.json';
import drafts from '../../src/features/body-explorer/data/drafts.json';
import {
  applyDrafts,
  catalog,
  searchStructures,
} from '../../src/features/body-explorer/catalog';
import { BodyModel } from '../../src/features/body-explorer/engine/body';
import { NO_CLIP } from '../../src/features/body-explorer/engine/materials';
import {
  TOUR_STEPS,
  tourCaption,
  tourStructureIds,
} from '../../src/features/body-explorer/tour';
import {
  Spring,
  project,
} from '../../src/features/body-explorer/engine/spring';

const MODELS = 'public/body-explorer/models';
const manifest = JSON.parse(
  readFileSync(`${MODELS}/manifest.json`, 'utf8'),
) as {
  licence: string;
  files: Record<string, { bytes: number; sha256: string }>;
  structures: Array<{
    id: string;
    file: string;
    triangles: number;
    sourceObjects: string[];
  }>;
};

describe('body explorer catalog', () => {
  it('has unique structure ids and covers the lifting set', () => {
    const ids = catalog.structures.map((structure) => structure.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThanOrEqual(80);
    for (const id of [
      'latissimus-dorsi',
      'rectus-abdominis',
      'external-oblique',
      'internal-oblique',
      'transversus-abdominis',
      'multifidus',
      'gluteus-maximus',
      'rectus-femoris',
      'biceps-femoris-long-head',
      'gastrocnemius-medial-head',
      'soleus',
      'supraspinatus',
      'infraspinatus',
      'teres-minor',
      'subscapularis',
      'deltoid-acromial',
      'pectoralis-major-clavicular',
      'brachioradialis',
    ]) {
      expect(ids, id).toContain(id);
    }
  });

  it('resolves a TA2 term for nearly every structure', () => {
    const resolved = catalog.structures.filter((s) => s.ta2 ?? s.muscleTa2);
    expect(resolved.length / catalog.structures.length).toBeGreaterThan(0.93);
    expect(catalog.get('latissimus-dorsi')?.ta2?.term).toBe(
      'Latissimus dorsi muscle',
    );
  });

  it('ranks lifting vocabulary first', () => {
    expect(searchStructures('lats')[0]?.id).toBe('latissimus-dorsi');
    expect(searchStructures('rear delt')[0]?.id).toBe('deltoid-spinal');
    expect(searchStructures('upper chest')[0]?.id).toBe(
      'pectoralis-major-clavicular',
    );
    expect(searchStructures('hamstring').map((s) => s.id)).toContain(
      'semitendinosus',
    );
    expect(searchStructures('zzzz')).toEqual([]);
  });

  it('keeps draft text out of the catalog and keyed to real structures', () => {
    const serialised = JSON.stringify(catalogJson);
    expect(serialised).not.toMatch(/"action"|"lifts"/);
    const known = new Set([
      ...catalog.structures.map((s) => s.id),
      ...catalog.muscles.map((m) => m.id),
    ]);
    for (const id of Object.keys(drafts.entries))
      expect(known, id).toContain(id);
    expect(catalog.get('latissimus-dorsi')?.action).toBeNull();
    applyDrafts(drafts.entries);
    expect(catalog.get('deltoid-spinal')?.action).toMatch(/shoulder/);
    expect(catalog.get('latissimus-dorsi')?.lifts).toContain('Pull-up');
  });

  it('never selects NonCommercial Z-Anatomy components', () => {
    const forbidden =
      /(cochlea|kidney|renal|white matter|semicircular|vestibul|labyrinth)/i;
    const sources = manifest.structures.flatMap(
      (structure) => structure.sourceObjects,
    );
    expect(sources.length).toBeGreaterThan(300);
    for (const source of sources) expect(source).not.toMatch(forbidden);
    expect(JSON.stringify(catalogJson)).not.toMatch(forbidden);
  });
});

describe('body explorer model files', () => {
  it('ship every catalog structure with a licence and matching checksums', () => {
    expect(manifest.licence).toBe('CC-BY-SA-4.0');
    const shipped = new Set(
      manifest.structures.map((structure) => structure.id),
    );
    for (const structure of catalog.structures)
      expect(shipped, structure.id).toContain(structure.id);
    for (const id of [
      ...catalog.skeletonIds,
      ...catalog.skinIds.map((skin) => skin.id),
    ]) {
      expect(shipped, id).toContain(id);
    }
    for (const [name, record] of Object.entries(manifest.files)) {
      const bytes = readFileSync(`${MODELS}/${name}`);
      expect(bytes.byteLength).toBe(record.bytes);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(
        record.sha256,
      );
    }
    expect(readFileSync(`${MODELS}/LICENSE.md`, 'utf8')).toMatch(
      /CC BY-SA 4\.0/,
    );
    expect(readFileSync(`${MODELS}/NOTICE.txt`, 'utf8')).toMatch(/Z-Anatomy/);
  });

  it('stays inside the payload budget', () => {
    const core = manifest.files['body-core.glb']!.bytes;
    const deep = manifest.files['body-deep.glb']!.bytes;
    expect(core).toBeLessThan(2.3 * 1024 * 1024);
    expect(core + deep).toBeLessThan(3.4 * 1024 * 1024);
  });
});

describe('layer peeling', () => {
  const model = new BodyModel({ reducedMotion: true, layerOf: () => null });

  it('shows exactly the expected layers at each stop', () => {
    const at = (value: number) => ({
      skin: model.layerOpacity('skin', value),
      superficial: model.layerOpacity('superficial', value),
      deep: model.layerOpacity('deep', value),
      head: model.layerOpacity('head', value),
      skeleton: model.layerOpacity('skeleton', value),
    });
    expect(at(0)).toEqual({
      skin: 1,
      superficial: 1,
      deep: 0,
      head: 1,
      skeleton: 0,
    });
    expect(at(1)).toEqual({
      skin: 0,
      superficial: 1,
      deep: 1,
      head: 1,
      skeleton: 1,
    });
    expect(at(2)).toEqual({
      skin: 0,
      superficial: 0,
      deep: 1,
      head: 1,
      skeleton: 1,
    });
    expect(at(3)).toEqual({
      skin: 0,
      superficial: 0,
      deep: 0,
      head: 0,
      skeleton: 1,
    });
    expect(at(1.5).superficial).toBeCloseTo(0.5);
  });

  it('peels with a section plane sweeping from the head to the feet', () => {
    // Uncut at the stops, so nothing is clipped while viewing a layer.
    expect(model.clipHeight('superficial', 1)).toBe(NO_CLIP);
    expect(model.clipHeight('skin', 0)).toBe(NO_CLIP);
    const early = model.clipHeight('superficial', 1.2);
    const late = model.clipHeight('superficial', 1.8);
    expect(early).toBeLessThan(NO_CLIP);
    expect(early).toBeGreaterThan(late);
    expect(early).toBeGreaterThan(1.4);
    expect(late).toBeLessThan(0.6);
    // Layers underneath are drawn during the peel, so no holes open up.
    expect(model.layerOpacity('deep', 0.5)).toBe(1);
    expect(model.layerOpacity('skeleton', 0.5)).toBe(1);
  });
});

describe('guided tour', () => {
  it('only references structures the model ships', () => {
    expect(TOUR_STEPS.length).toBeGreaterThanOrEqual(8);
    const ids = new Set(TOUR_STEPS.map((step) => step.id));
    expect(ids.size).toBe(TOUR_STEPS.length);
    for (const step of TOUR_STEPS) {
      if (step.select.length > 0) {
        expect(tourStructureIds(step).length, step.id).toBeGreaterThan(0);
      }
      for (const id of step.select) {
        const known =
          catalog.muscles.some((muscle) => muscle.id === id) ||
          Boolean(catalog.get(id));
        expect(known, `${step.id}: ${id}`).toBe(true);
      }
      for (const id of tourStructureIds(step)) {
        expect(catalog.get(id), id).toBeTruthy();
      }
    }
  });

  it('builds captions from catalog facts only, never placeholder text', () => {
    for (let index = 0; index < TOUR_STEPS.length; index += 1) {
      const caption = tourCaption(index);
      const text = [caption.kicker, caption.title, ...caption.names].join(' ');
      expect(text).not.toMatch(/evidence review|pending|draft|todo|lorem/i);
      expect(caption.note).toBeNull();
      expect(caption.names.length).toBe(TOUR_STEPS[index]!.select.length);
    }
  });
});

describe('spring', () => {
  it('settles on target without overshoot when critically damped', () => {
    const spring = new Spring(0, 0.35, 1);
    spring.target = 1;
    let max = 0;
    for (let i = 0; i < 120 && spring.step(1 / 60); i += 1)
      max = Math.max(max, spring.value);
    expect(spring.value).toBeCloseTo(1, 3);
    expect(max).toBeLessThanOrEqual(1.0005);
  });

  it('projects a flick forward in its direction', () => {
    expect(project(4)).toBeGreaterThan(0);
    expect(project(-4)).toBeLessThan(0);
  });
});
