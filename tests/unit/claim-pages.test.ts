import { readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  buildClaimPages,
  claimHref,
  claimsForPage,
  entityClaimIds,
  type EntityRecord,
} from '../../src/lib/presentation/claim-pages';

function readJson<T>(directory: string): T[] {
  return readdirSync(directory)
    .filter((name) => name.endsWith('.json'))
    .sort()
    .map((name) => JSON.parse(readFileSync(`${directory}/${name}`, 'utf8')));
}

const claimIds = readJson<{ id: string }>('content/claims').map(
  (claim) => claim.id,
);
const pages = buildClaimPages(
  readJson<EntityRecord>('content/muscles'),
  readJson<EntityRecord>('content/exercises'),
);

describe('claim placement from reviewed entity records', () => {
  it('builds one page per reviewed muscle and exercise', () => {
    expect([...pages.keys()]).toEqual([
      'muscles/pectoralis-major/',
      'exercises/barbell-flat-bench-press/',
      'exercises/cable-fly-standing-bilateral-shoulder-height/',
    ]);
  });

  it('places every reviewed claim on at least one page', () => {
    for (const id of claimIds) {
      expect(claimHref(pages, id)).toMatch(new RegExp(`/#${id}$`));
    }
  });

  it('places only claims that exist', () => {
    for (const id of [...pages.values()].flat()) {
      expect(claimIds).toContain(id);
    }
  });

  it('links a shared claim to the muscle page first', () => {
    expect(
      claimHref(pages, 'claim-pectoralis-major-surface-emg-limitation'),
    ).toBe(
      'muscles/pectoralis-major/#claim-pectoralis-major-surface-emg-limitation',
    );
    expect(claimHref(pages, 'claim-dumbbell-fly-clavicular-activation')).toBe(
      'exercises/cable-fly-standing-bilateral-shoulder-height/#claim-dumbbell-fly-clavicular-activation',
    );
  });

  it('deduplicates claims repeated across sections', () => {
    expect(
      entityClaimIds({
        slug: 'x',
        sections: [{ claimIds: ['a', 'b'] }, { claimIds: ['b', 'c'] }],
      }),
    ).toEqual(['a', 'b', 'c']);
  });

  it('refuses unknown claims and pages', () => {
    expect(() => claimHref(pages, 'claim-does-not-exist')).toThrow(
      /No atlas page/,
    );
    expect(() => claimsForPage(pages, 'muscles/unknown/')).toThrow(
      /No reviewed entity record/,
    );
  });
});
