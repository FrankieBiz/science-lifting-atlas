# Handoff — Lane A: anatomy accuracy and content (ATLAS-A), 2026-12-06

Branch `FrankieBiz/atlas-pro-content` (from `main` @ `1fe0869`), worktree
`/home/frankbiz/orca/workspaces/science-lifting-atlas/atlas-pro-content`.
Orca task `task_76798228fc35`. PR to `main`, not merged (owner approves).

## Objective

Make the body explorer at `/explore/` safe to show an anatomy professor and a
kinesiology professor: correct names and meshes, real origin, insertion,
innervation and action text with sources, a way to report errors, and a small
movement lens for eight classic lifts. Publish only what independent review
passes.

## What changed

| Area     | Files                                                                                                                                                                   | What                                                                                                                                                                                                                                                                   |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Audit    | `research/body-explorer/anatomy-audit.md`                                                                                                                               | 106-structure table: TA2 term/id and group, region, layer, mesh side balance, Z-Anatomy attachment bones, findings.                                                                                                                                                    |
| Mesh fix | `src/features/body-explorer/data/catalog.json`, `public/body-explorer/models/body-core.glb`, `manifest.json`, `LICENSE.md`, `scripts/body-explorer/swap-node-names.mjs` | Trapezius descending/ascending were swapped at the Z-Anatomy source. Catalog remapped; two node names renamed in the GLB (geometry unchanged).                                                                                                                         |
| Metadata | `catalog.json`, `build-plan.mjs`, `ta2.generated.json`                                                                                                                  | anconeus → forearm, intercostals → chest; TA2 2304 (inconstant abdominal part of pectoralis major) resolved.                                                                                                                                                           |
| Claims   | `content-drafts/body-explorer/facts-*.json`, `movement-lens.json`                                                                                                       | 336 anatomy facts (each Gray 1918 + a StatPearls chapter, page or section locators, qualifiers where sources differ) and 36 lens items (13 PubMed EMG sources, certainty moderate/low/inference).                                                                      |
| Receipts | `research/body-explorer/sources.json`, `lens-searches.md`, `citation-check.json`, `claims-manifest.json`, `review-brief.md`                                             | Source records pinned by SHA-256; PubMed search log; mechanical locator self-check (0 issues); reviewer worklist and brief.                                                                                                                                            |
| Gate     | `scripts/body-explorer/evidence/{lib,compile,check-citations}.mjs`, `fetch-sources.sh`; `pnpm evidence:explorer` in `verify`                                            | Fail-closed: a claim ships only if an independent verdict file passes it for its exact checksum.                                                                                                                                                                       |
| UI       | `BodyExplorer.astro`, `explorer.ts`, `evidence.ts`, `explorer.css` (appended block)                                                                                     | Card "Anatomy" rows with citations and part→muscle fallback; "In the movement lens" links; per-card prefilled GitHub correction link; About → "Sources and corrections"; "Lifts" dialog. Review builds show all drafts tagged "Draft · not yet independently checked". |
| Tests    | `tests/unit/body-explorer-evidence.test.ts`, `tests/e2e/body-explorer.spec.ts` (+2), `tests/prototype/body-explorer-evidence.spec.ts`                                   | Gate logic; public dist contains no withheld claim text; correction links; prototype journey.                                                                                                                                                                          |
| Lane B   | `.agents/handoffs/atlas-a-lane-b-flags.md`                                                                                                                              | Mesh/layer items with exact ids.                                                                                                                                                                                                                                       |

## Decisions

1. **OpenStax not used.** The brief calls it CC BY 4.0; the repo record
   (master plan §9.9) shows CC BY-NC-SA 4.0 plus a no-LLM-ingestion statement.
   Gray 1918 (public domain) + StatPearls (CC BY-NC-ND, read and cited only,
   no text reproduced) replace it.
2. **StatPearls via the NCBI Literature Archive export**, because Bookshelf
   pages serve a CAPTCHA to this machine. No CAPTCHA was bypassed.
3. **Facts not supported by both sources were dropped** (e.g. quadratus
   femoris, rectus abdominis origin and insertion, quadratus lumborum nerve,
   FCR and extensor digitorum actions, palmaris action, intercostal actions).
4. **Movement lens labels EMG honestly**: amplitude is excitation, not force;
   "inference" items are anatomy-based hypotheses and say so. Per-phase data
   only where a source reports it (pull-up timing; curl and squat phases noted).
5. **Owner approval**: the publication manifest is the PR itself
   (`evidence.generated.json` + verdict file). Merging is the owner's approval.
   `ownerApprovedAt` on the older `content/claims` records was not touched.

## Verification (2026-12-06, Node 24.21.0, pnpm 11.24.0)

`pnpm verify` exit 0 (395 unit tests); `pnpm test:e2e` 17/17 after one test
selector made exact (the new "open an issue on GitHub" link also matched
`name: 'GitHub'`); `pnpm test:prototype` 8/8; `test:a11y`, `test:visual`,
`test:performance` pass; axe-core 4.13 one-off on card (1440, 390), lens and
About: 0 violations. `check-citations.mjs`: 372 claims, 721 links, 0 locator
issues, 0 integrity problems.

## Not verified

Real phones, projectors, Safari; expert (human) anatomy or kinesiology review;
the independent AI review result (see the PR for counts once verdicts land).

## Next step

When `reviews/citations/ATLAS-A-r1.verdicts.json` lands: `pnpm
evidence:explorer:write`, commit the regenerated payload, re-run gates, update
the PR with published/withheld counts. Failed claims go back to Claude Research
for one bounded remediation and a recheck (ADR 0007).

## Update: independent review r1 and remediation (2026-12-06)

`reviews/citations/ATLAS-A-r1.md` (Codex Review, separate account): 43 pass,
329 fail (143 fail, 186 needs change). Root causes and fixes are recorded in
`research/body-explorer/remediation-r1.md`:

- Gray page lookup joined two archive files by array position, so printed
  pages were one too high; the builder check had the same bug. Fixed in the
  checker (join on `leafNum`, cited pages only) and in every non-passing
  locator.
- StatPearls author lists included reference authors. Fixed in `sources.json`.
- One-source details cut back or attributed in qualifiers; wrong second
  sources replaced; lens items now state phase, population and ranking.
- 10 claims withdrawn (listed with reasons in the remediation record).

Now: 362 drafted, **43 published** (r1 passes, byte-for-byte unchanged),
**319 awaiting the bounded r2 recheck**, 10 withdrawn. Public cards show only
passed rows; the public lens shows a lift only when all its drafted prime
movers passed (deadlift, barbell row, pull-up today).

Gates after remediation: `pnpm verify` 0 (396 unit tests), `test:e2e` 17/17,
`test:prototype` 8/8, a11y/visual/performance pass, axe 0 violations on card
(390, 1440), lens (390, 1440) and About (390).

Next: reviewer runs ATLAS-A-r2 on exactly the ids in the remediation record;
then `pnpm evidence:explorer:write`, commit, re-run gates, update PR #2. Per
ADR 0007 there is no third round: anything still failing after r2 goes to the
owner (accept with risk, narrow, or drop).

## Final state after review r2 (2026-12-06)

`reviews/citations/ATLAS-A-r2.md` (commit `5fe1cca`): 341 pass, 21 fail. On the
coordinator's instruction no further round: all 21 non-passing claims were
withdrawn (not rewritten), and the back squat and overhead press were removed
from the lens because each lost a prime mover (7 passed items went with them).
Reasons and backlog wording: `research/body-explorer/remediation-r2.md`.

Published: **334** claims (307 anatomy facts, 27 lens items), every one passed
for its exact checksum in r2; 18 of them are r1 passes that r2 carried forward
without re-reading. Lens lifts: deadlift, bench press, barbell row, pull-up,
hip thrust, biceps curl. Withdrawn in total: 38 (10 after r1, 28 after r2).

Source status receipt: `research/body-explorer/source-status-2026-12-06.json`
(`pnpm evidence:explorer:status`): 83 PMID/DOI sources, 0 retraction,
correction or concern notices, 0 unchecked; the detector was validated on the
known retracted PMID 39764299.

Gates: `pnpm verify` 0 (396 unit tests), `test:e2e` 17/17 (one draft-text test
now ignores drafts that are word-for-word reviewed claims), `test:prototype`
8/8, a11y/visual/performance pass, axe 0 violations on card, lens and About at
390 and 1440.
