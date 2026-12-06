import { readFile } from 'node:fs/promises';

import { describe, expect, it } from 'vitest';

import {
  buildClaims,
  passedClaims,
  publicPayload,
} from '../../scripts/body-explorer/evidence/lib.mjs';

const twoSources = [
  { id: 'gray-1918', loc: 'p. 433, Latissimus dorsi' },
  { id: 'statpearls-24113', loc: 'Structure and Function' },
];

function facts(entry: Record<string, unknown>) {
  return [
    {
      file: 'facts-test.json',
      data: { structures: { 'latissimus-dorsi': { insertion: entry } } },
    },
  ];
}

const sources = {
  'gray-1918': { shortLabel: 'Gray 1918', citation: 'Gray', url: 'u' },
  'statpearls-24113': { shortLabel: 'SP', citation: 'SP', url: 'u' },
};

describe('body explorer evidence gate', () => {
  it('requires two distinct sources for an anatomy fact', () => {
    const { errors } = buildClaims(
      facts({ text: 'Floor of the groove.', sources: [twoSources[0]] }),
      { lifts: [] },
    );
    expect(errors.join('\n')).toMatch(/two distinct sources/);
  });

  it('withholds claims that have no independent verdict', () => {
    const { claims } = buildClaims(
      facts({ text: 'Floor of the groove.', sources: twoSources }),
      { lifts: [] },
    );
    const result = passedClaims(claims, null);
    expect(result.passed).toHaveLength(0);
    expect(result.withheld[0]?.reason).toBe('not reviewed');
  });

  it('publishes a claim only for a pass on its exact checksum', () => {
    const { claims } = buildClaims(
      facts({ text: 'Floor of the groove.', sources: twoSources }),
      { lifts: [] },
    );
    const claim = claims[0]!;
    const verdicts = (
      verdict: string,
      checksum: string,
      independent = true,
    ) => ({
      reviewer: 'claude-review',
      independent,
      claims: { [claim.id]: { verdict, checksum } },
    });
    expect(
      passedClaims(claims, verdicts('pass', claim.checksum)).passed,
    ).toHaveLength(1);
    expect(
      passedClaims(claims, verdicts('fail', claim.checksum)).passed,
    ).toHaveLength(0);
    expect(
      passedClaims(claims, verdicts('pass', 'stale')).withheld[0]?.reason,
    ).toBe('changed since review');
    expect(
      passedClaims(claims, verdicts('pass', claim.checksum, false)).passed,
    ).toHaveLength(0);
  });

  it('changing the text invalidates an earlier pass', () => {
    const before = buildClaims(
      facts({ text: 'Floor of the groove.', sources: twoSources }),
      { lifts: [] },
    ).claims[0]!;
    const after = buildClaims(
      facts({ text: 'Lateral lip of the groove.', sources: twoSources }),
      { lifts: [] },
    ).claims;
    const verdicts = {
      reviewer: 'claude-review',
      independent: true,
      claims: { [before.id]: { verdict: 'pass', checksum: before.checksum } },
    };
    expect(passedClaims(after, verdicts).passed).toHaveLength(0);
  });

  it('the public payload contains only passed claims; drafts are marked', () => {
    const { claims } = buildClaims(
      facts({ text: 'Floor of the groove.', sources: twoSources }),
      { lifts: [] },
    );
    const publicView = publicPayload({
      claims,
      verdicts: null,
      sources,
      lens: { lifts: [] },
    });
    expect(publicView.draft).toBe(false);
    expect(publicView.structures).toEqual({});
    expect(publicView.counts).toEqual({
      drafted: 1,
      published: 0,
      withheld: 1,
    });
    const draftView = publicPayload({
      claims,
      verdicts: null,
      sources,
      lens: { lifts: [] },
      draft: true,
    });
    expect(draftView.draft).toBe(true);
    expect(draftView.structures['latissimus-dorsi']?.['insertion']?.text).toBe(
      'Floor of the groove.',
    );
  });

  it('the committed public payload carries no unreviewed claim text', async () => {
    const payload = JSON.parse(
      await readFile(
        'src/features/body-explorer/data/evidence.generated.json',
        'utf8',
      ),
    ) as { draft: boolean; counts: { published: number }; review: unknown };
    expect(payload.draft).toBe(false);
    if (payload.counts.published > 0) expect(payload.review).not.toBeNull();
  });
  it('hides a lift until every drafted prime mover has passed', () => {
    const lens = {
      lifts: [
        {
          id: 'squat',
          name: 'Squat',
          items: [
            {
              structure: 'quadriceps',
              role: 'prime',
              certainty: 'low',
              note: 'a',
              sources: [{ id: 'pmid-1', loc: 'Abstract' }],
            },
            {
              structure: 'gluteus-maximus',
              role: 'prime',
              certainty: 'low',
              note: 'b',
              sources: [{ id: 'pmid-1', loc: 'Abstract' }],
            },
          ],
        },
      ],
    };
    const { claims } = buildClaims([], lens);
    const passOne = {
      reviewer: 'claude-review',
      independent: true,
      claims: {
        [claims[0]!.id]: { verdict: 'pass', checksum: claims[0]!.checksum },
      },
    };
    expect(
      publicPayload({ claims, verdicts: passOne, sources, lens }).lifts,
    ).toHaveLength(0);
    const passBoth = {
      ...passOne,
      claims: Object.fromEntries(
        claims.map((claim) => [
          claim.id,
          { verdict: 'pass', checksum: claim.checksum },
        ]),
      ),
    };
    expect(
      publicPayload({ claims, verdicts: passBoth, sources, lens }).lifts,
    ).toHaveLength(1);
  });
});
