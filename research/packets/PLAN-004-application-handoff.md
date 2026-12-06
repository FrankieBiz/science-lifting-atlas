# Handoff: PLAN-004 — Application of the R2-approved research edits

## Objective

Apply exactly the scientific and metadata edits that the independent evidence review accepted
in `reviews/evidence/PLAN-004-r2.md` §6, to the Research-owned draft, extraction and
screening artifacts. Record the R2 Minor n-1 in a separate revision note. Hand the frozen
result to the builder for integration.

This is the application step of the bounded PLAN-004 evidence incident (master plan §9.7 and
§9.8). It is not a section 18 queue gate. It adds no science, runs no review round, promotes
nothing and publishes nothing. Dispatch brief: website-rescue task 16
(`docs/runbooks/website-rescue/16-apply-approved-research.md` in the coordinator worktree
`devilray`).

**Outcome.** Every accepted edit is applied, and the identity is proven against R2's hashes.
The application commit is
**`dde7d902689ed8ec99ca0f470bd2e0d2b84e8370`** (tree
`7b6c7fc47d7e9aac868730d09bf51679a988d02d`). This handoff is the next commit and changes
nothing else. The baseline is not green: the remaining failures are the expected integration
blockers listed below.

## Inputs and exact paths

| Input             | Value                                                                                                                                                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Branch / worktree | `claude-research/PLAN-004-approved-application` / `/home/frankbiz/orca/workspaces/science-lifting-atlas/retraction-research`                                                                                                                           |
| Base              | `f3430274f3fdaaf3193a232362e7159e47056849` (evidence R2 PASS commit)                                                                                                                                                                                   |
| Exact-path claim  | Coordinator branch `FrankieBiz/website-ugly-audit-handoffs` at `2c86f2a432f35c4138730e6f4e742e8fae25af30`, `docs/runbooks/current-work.md` row "PLAN-004 approved Research application (prepared)". Verified with `git show` before writing. Six paths |
| Authority         | `reviews/evidence/PLAN-004-r2.md` at `f343027`: blob `d99f80ee0dae77e3e3159e5f0fe6595e598f7bdd`, SHA-256 `1952a5c34cb6b10175b71ecd63e2ac00595d13331de9cdc2b2e1d8689a2ccaae`. Read in full; §6 governs                                                  |
| Accepted text     | `research/syntheses/PLAN-004-retraction-decision.md` (blob `acd87d565f523f09637c571fc61f5167ef52348b`, the version R2 reviewed): Appendix A.1, A.2 and A.3, and Appendix C.3                                                                           |
| Not used          | Source-status mechanism R2 (`9404d6db…`). It is not needed for these edits and was not read in this task                                                                                                                                               |
| Runtime           | Node.js v24.20.0, pnpm 11.24.0 (`fnm exec --using 24.20.0`); `pnpm install --frozen-lockfile` was already up to date                                                                                                                                   |

## Constraints

- Written: only the six claimed paths. Not written: code, schemas, validators, production
  `content/`, the graph, source-status receipts, reviews, policy or the ledger.
- No promotion, no source deletion and no lifecycle change. Those belong to the builder.
- No statement, certainty, direction, applicability, magnitude, type or other unapproved
  scientific field changed.
- No dated receipt was rewritten: no `verbatim` and no receipt `url`, per R2 §6 "Not accepted".
- The deferred m-8 and M2–M6 content is untouched. The research wave was not reopened.
- `SBLA_AS_OF` was not backdated.

## Work completed

### Identities

| Step                                                                   | Object                                                                                                   | SHA-256                                                                          | Matches                      |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------- |
| Base draft at `f343027`                                                | `content-drafts/syntheses/SBLA-009-atomic-claims.json`                                                   | `8c881523881ba2abb7409777313c448796d7865459c8651149bb870f385686e4`               | Synthesis A.4 base           |
| A.1 diff extracted from the synthesis (fenced body plus final newline) | —                                                                                                        | `e0c3eff54c2a3fafcc1d0545860e9a56164d21e6a96581cdd671c6bd13f20a1a`               | R2 §6, brief                 |
| Draft after `git apply` of A.1, before the log entry                   | same file                                                                                                | `5c7a0fd27c83229e5ff54cfc737af32b835dd4fc2ef7e49fdf4dcc7fd5ae23a8`               | R2 §6, brief; prettier-clean |
| Final draft (A.1 plus A.2)                                             | same file, blob `2e45707619d556073d29c994b2627d7159f71d4f`                                               | `f9ac2e7182794f409ac81502ac8497e23b0d92c3f22f0b73455d137a2e71f837`               | —                            |
| Extraction, base → final                                               | `research/extractions/SBLA-009-source-extractions.json`, blob `f50f91375eac2fa94e1b1301e8c34d2974873fcb` | `08c9d2a1…` → `c97cf69277b9bce54576cf9ad5a3268a9d6d2291cde980a6363209be0c56fb9d` | —                            |
| Screening flow, base → final                                           | `research/screening/SBLA-009-screening-flow.json`, blob `82cc64e6a059ba28716daef5f34aaf3adb797e62`       | `65643721…` → `1d75b4cb9a94c0917fa32c5e1ea1da2b5db16fdd57e50e9c93e652f6b82903d5` | —                            |
| Bench draft, base → final                                              | `content-drafts/exercises/barbell-flat-bench-press.md`, blob `ce23033743fba79ea160919230ef8eab734941fe`  | `b8d87fd8…` → `682ef668e83e9f38be3ccf4c6996be63e5d6abc6f4594306a631df5b46d83d76` | —                            |
| Revision note (new)                                                    | `research/syntheses/PLAN-004-metadata-revision.md`, blob `96bd8d64b6b37dd8669d460a34e10a5ee38538c2`      | `913649ec18681dc0184925de16b0d143dd78b62942f978e42ab6aa708618fb06`               | —                            |

`git diff --name-status f343027 dde7d90` shows exactly four `M` (draft, extraction, screening
flow, bench draft) and one `A` (the revision note).

### Scientific field delta map (`claims[13]`, `claim-bench-press-inclination-shifts-regional-activation`)

Computed by JSON comparison of the base and final draft. Only `claims[13]` changed. Its
`statement`, `evidence` (certainty `low`, direction `mixed`, applicability
`partially-direct`, magnitude `not-estimable`) and `type` are byte-identical. All other 22
claims and all other top-level keys are identical except `remediationLog`.

| Field                                                             | Change                                                   | Accepted as (R2 §6) |
| ----------------------------------------------------------------- | -------------------------------------------------------- | ------------------- |
| `plainLanguage`                                                   | Rewritten per C1, with "largest"                         | C1 with m-5         |
| `scope.population`                                                | "…and one sample of training beginners" removed          | R3                  |
| `scope.conditions[0]`                                             | Angles 25° added; loads corrected                        | R8                  |
| `qualifiers[0]`                                                   | Saeterbakken and Luczak nulls added                      | C2                  |
| `qualifiers[1]`                                                   | Rodríguez-Ridao Table 2 non-significance added           | R7                  |
| former `qualifiers[4]` (beginners)                                | Deleted                                                  | R2                  |
| `sourceLinks` `source-pmid-39764299`                              | Link removed (12 → 11; order of the rest preserved)      | R1                  |
| `sourceLinks` `source-pmid-33049982` `locator`                    | Table 2 pairwise results added                           | R7                  |
| `sourceLinks` `source-pmid-25799093` `locator`                    | Lower-pectoralis result added                            | m-1                 |
| `sourceLinks` `source-pmid-36334406` `locator`, `supportStrength` | Within-condition contrast; `direct` → `partially-direct` | m-2                 |
| `sourceLinks` `source-pmid-20512064` `locator`                    | Sternocostal results; 44-vs-56 wording                   | R6 with m-3         |
| `sourceLinks` `source-pmid-31397215` `locator`                    | Phase split                                              | R6 as revised (I-1) |
| `sourceLinks` `source-pmid-26464884` `locator`                    | Full-text Results 3.3, 3.4 and Table 3                   | R5                  |
| `sourceLinks` `source-pmid-28713459` `locator`                    | Bench-positions result and p-range scope                 | C3                  |
| `recordIds`                                                       | `G1928` removed                                          | R4                  |
| No `role` changed on any link                                     | —                                                        | —                   |

### A.2 remediation log

One entry is appended to `remediationLog`. The array grew from 2 to 3, the earlier entries
are unchanged, and every other key in the file is identical (JSON comparison). The entry is
the accepted A.2 text with two required substitutions:

- `date` is `2026-10-16`, the actual application date. A.2 drafted `2026-10-14`.
- `reviewedReport` is `reviews/evidence/PLAN-004-r2.md at f3430274f3fdaaf3193a232362e7159e47056849, SHA-256 1952a5c3…`,
  matching the existing entries' format.

`sourcesRemoved` is kept as a key. The existing log has no fixed shape: entry 2 already
carries the analogous `sourcesAdded` and a `note`, and no script or test reads
`remediationLog`. Folding the text into `certaintyChanges` was therefore unnecessary. No
approval is claimed beyond R2's.

### Appendix C metadata (M1) and receipts

JSON comparison of base and final:

- **Extraction:** exactly 3 leaves changed, all in `extractions[83]` (`X-G1955`):
  - `sourceSchemaFields.authors` → `["Luczak", "Bosak", "Riemann"]`
  - `sourceSchemaFields.identifiers.pmcid` → `"PMC4590897"`
  - `sourceSchemaFields.quality.notes[1]` → the exact C.3 replacement text
- **Screening flow:** exactly 1 leaf changed:
  `records[1953].acquisition.fullTextSource` → `https://www.ncbi.nlm.nih.gov/pmc/articles/4590897`.
- These paths are the ones R2 §4.2 named. Each text substitution matched exactly one
  occurrence.

**Receipt identity proof.** `extractions[83].extraction.accessLadderSteps` (7 steps) has
canonical-JSON SHA-256 `8604587f1d2b90e4…` before and after.
`records[1953].acquisition.ladderStepsTried` (7 steps) has `0f62e5be08df3214…` before and
after. Both are identical: all `step`, `attemptedAt`, `url`, `result` and `verbatim` values,
including the two historical `…/pmc/articles/4234661` URLs in each array. n-1 is recorded in
`research/syntheses/PLAN-004-metadata-revision.md` §3, not in the receipts.

### A.3

Exactly one phrase changed in `content-drafts/exercises/barbell-flat-bench-press.md`.
Normalising whitespace, the new file equals the old with the single substitution "…not at the
top of the range, and its authors state" → "…not at the top of the range and not
significantly above the flat bench, and its authors state". The line diff is one line out,
two lines in, with prettier making no change. The front matter is unchanged.

## Decisions made

- **Date.** The A.2 `date` records the application (2026-10-16), as the brief requires. It
  is not presented as a new scientific approval; `reviewedReport` names R2.
- **`sourcesRemoved` kept.** It sits within the log's existing free shape (see above).
- **`artifactVersion` (2.0.0) and `governingReview` not changed.** Neither is among the
  accepted edits. The bench draft's `claimSource …@2.0.0` front matter is also left as is.
  Whether to version-bump the bundle is for the coordinator or builder; it needs a claim if
  Research is to do it.
- **Provenance spot-check.** One PMC ID-converter request on 2026-10-16 at 11:46Z confirmed
  26464884 → PMC4590897. It is recorded in the revision note as provenance, not as new
  evidence.
- **Scratch integration.** A scratch integration simulation was run for the builder's
  benefit (below). It is not acceptance evidence.

## Tests/checks run and results

These checks ran in this worktree on application commit `dde7d90` (clean tree) on
2026-10-16, with Node v24.20.0 and pnpm 11.24.0. Logs are kept outside the repository with
the SHA-256 shown.

| Command                                                                                                        | Result                                                                                                                                                                                                                                               | Log SHA-256 (first 16) |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `node scripts/foundation/check-role-paths.mjs claude-research --base f3430274f3fdaaf3193a232362e7159e47056849` | **PASS** (exit 0): "trusted base policy allows claude-research to write all 5 changed path(s)". Run from this worktree, not a trusted checkout                                                                                                       | `8bc98a737cd6d6d8`     |
| `pnpm exec prettier --check` on the five changed files                                                         | **PASS** (exit 0)                                                                                                                                                                                                                                    | `8824848b5031ede7`     |
| `node scripts/content/validate.mjs`                                                                            | **PASS**: 95 records                                                                                                                                                                                                                                 | `590bd18e12e72a78`     |
| `node scripts/evidence/research-integrity.mjs`                                                                 | **PASS**: 1 complete bundle (SBLA-009)                                                                                                                                                                                                               | `00ae3e5695300f6d`     |
| `pnpm content:slice:check`                                                                                     | **FAIL** (exit 1), **expected**: "SBLA-009 promotion snapshot is stale" for exactly `content/claims/claim-bench-press-inclination-shifts-regional-activation.json` and `content/sources/source-pmid-26464884.json`. Promotion belongs to the builder | `8e6c443cd356c8dc`     |
| `pnpm evidence:status`                                                                                         | **FAIL** (exit 1), **expected/inherited**: 68 `SOURCE_STATUS_OVERDUE` (67 due 2026-10-13; `source-doi-10-47206-ijsc-v1i1-39` due 2026-10-15). No other code                                                                                          | `4871750d7f01c5fe`     |
| `pnpm verify`                                                                                                  | **FAIL** (exit 1) at `content:slice:check` (same two stale records). Passed before it: `format:check`, `lint`, `typecheck`, `test` (21 files, 328 tests)                                                                                             | `e79881c929c2445a`     |
| `node scripts/content/lint-mdx.mjs` (verify stage after slice check)                                           | **PASS**: 0 public MDX files                                                                                                                                                                                                                         | `666e7b253b567c9c`     |
| `node scripts/graph/validate.mjs`                                                                              | **PASS**: 94 nodes, 120 edges (production graph unchanged)                                                                                                                                                                                           | `7f693f1cc00c6e00`     |
| `pnpm build`                                                                                                   | **PASS** (exit 0)                                                                                                                                                                                                                                    | —                      |
| `pnpm test:portability`                                                                                        | **PASS** (exit 0)                                                                                                                                                                                                                                    | —                      |
| `pnpm verify:foundation`                                                                                       | **PASS** (exit 0)                                                                                                                                                                                                                                    | `225b57e309bda62d`     |
| `pnpm assets:spike`, `pnpm assets:decision`                                                                    | **PASS** (exit 0)                                                                                                                                                                                                                                    | —                      |

Every gate in the `pnpm verify` chain was therefore run. All pass except the two expected
integration blockers: the stale slice snapshot and the inherited source freshness.

**Scratch integration simulation (investigation only).** In a `git clone --shared` of
`dde7d90` outside the repository, `node scripts/content/promote-sbla-009.mjs --write` wrote
93 records and changed exactly two files:

- the claim, whose changes match the delta map;
- `content/sources/source-pmid-26464884.json`, where exactly `authors`, `identifiers.pmcid`
  and `quality.notes[1]` changed.

Promotion did **not** delete `content/sources/source-pmid-39764299.json`. After deleting it
by hand and running `node scripts/graph/compile.mjs` (93 nodes, 119 edges), the following
passed:

- `--check` (93 records)
- `validate.mjs` (94 records)
- graph validation (93 nodes, 119 edges)
- research integrity

The promoted claim still carries `reviewState: approved`, `review.lastReviewedAt: 2026-09-15`
and `history.updatedAt: 2026-09-15T22:53:00Z`.

## Known uncertainties

- The role-path check ran from this worktree. The coordinator should repeat it from a trusted
  checkout.
- Account identity (Research account A) is as recorded by the coordinator. This session
  cannot verify it.
- The four sources Research read only as abstracts are unchanged from R2's assessment. This
  task re-read no source science.
- `evidence:status` will remain red until an accepted source-status refresh is integrated,
  whatever this application does.

## Files created or modified

- `content-drafts/syntheses/SBLA-009-atomic-claims.json`: modified (A.1, A.2)
- `research/extractions/SBLA-009-source-extractions.json`: modified (C items 1, 2, 5)
- `research/screening/SBLA-009-screening-flow.json`: modified (C item 3)
- `content-drafts/exercises/barbell-flat-bench-press.md`: modified (A.3)
- `research/syntheses/PLAN-004-metadata-revision.md`: added (C item 4 and n-1)
- `research/packets/PLAN-004-application-handoff.md`: added (this handoff)

No other path changed.

## Required reviewer action

**No further evidence round.** R2 §8 closes Tier E review unless the applied text differs
from §6, and it does not. The coordinator should:

1. Repeat the trusted role-path gate
   (`check-role-paths.mjs claude-research --base f3430274f3fdaaf3193a232362e7159e47056849`) on
   this branch's head.
2. Confirm the identities above, for example by recomputing the A.1 extraction hash and
   checking that `git apply` on the base draft yields `5c7a0fd2…`.
3. Hand the candidate to a separate builder for integration.

**Builder's remaining integration and lifecycle tasks:**

1. Integrate on a base that also contains an accepted source-status refresh, so that
   `pnpm evidence:status` can pass. Do not backdate `SBLA_AS_OF`.
2. Run `pnpm content:slice:promote`, then review that exactly the claim and
   `source-pmid-26464884` change, matching the simulation.
3. Delete `content/sources/source-pmid-39764299.json`. Promotion does not delete it, and
   `evidence:status` rejects any retracted record.
4. Run `pnpm graph:compile` (expected: 93 nodes, 119 edges).
5. Lifecycle (Tier P): the promotion script stamps every record `approved` with 2026-09-15
   review and update dates. The revised claim and the corrected source record need truthful
   review and update metadata before any publication path relies on them.
6. Optionally, version-bump `artifactVersion` / `governingReview` and the draft
   `claimSource` pins. Not applied here; a coordinator decision.
7. Run `pnpm verify` and `pnpm evidence:status` on the integrated candidate. Both must pass.
   Publication still needs owner approval and manifests.

## Acceptance criteria

- [x] The extracted A.1 diff hashes to `e0c3eff5…`, and applying it yields `5c7a0fd2…`
      before the log entry.
- [x] One A.2 entry is appended, citing R2 at `f343027`. Earlier entries and other keys are
      unchanged.
- [x] Exactly the five Appendix C items are applied. Receipts are byte-identical. n-1 is
      recorded in the separate note.
- [x] Exactly the A.3 phrase is applied.
- [x] Only the six claimed paths changed (role-path check passes for five, plus this
      handoff).
- [ ] Coordinator repeats the trusted role-path gate and records identities.
- [ ] Builder integration and lifecycle tasks 1–7 completed with a green `pnpm verify` and
      `pnpm evidence:status`.
