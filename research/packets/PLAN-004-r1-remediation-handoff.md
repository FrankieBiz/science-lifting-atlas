# Handoff: PLAN-004 R1 remediation — relocation and bounded correction of the retraction decision

## Objective

Answer independent review R1 of the PLAN-004 retraction decision
(`reviews/evidence/PLAN-004-r1.md`, commit `189b1475f8e5144e2181a83f81545adda71bcba2`:
scientific FAIL, 0 Critical, 1 Important, 13 Minor; overall BLOCKED). This is a bounded
evidence-incident remediation under master plan §9.7 and §9.8 (Tier E). It is not a section 18
queue gate and not a restart of the research. Dispatch brief: website-rescue task 13
(`docs/runbooks/website-rescue/13-research-fix.md` in the coordinator's ORCH-001 worktree
`devilray`, claimed on `FrankieBiz/website-ugly-audit-handoffs` at `cb6cc91`).

Required outputs, in order:

1. Close packaging blocker B1 with a byte-identical move of the decision packet, plus
   packaging/check bookkeeping in the original handoff (including R1 m-10).
2. In the relocated proposal, repair I-1 (the Coratella locator), apply the related Minor
   findings where verified sources support them, and add an exact, unapplied metadata
   correction proposal for `source-pmid-26464884` (M1).
3. Hand an immutable candidate to an independent account-B R2 review. No self-acceptance.

## Inputs and exact paths

| Input                     | Value                                                                                                                                                                                                                                                                                   |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role                      | Claude Research, account A, confirmed selected by the owner on 2026-10-15 (as relayed by the coordinator; not machine-verifiable from inside the session). Model Claude Opus 5.5                                                                                                        |
| Branch / worktree         | `claude-research/PLAN-004-retraction-decision` / `/home/frankbiz/orca/workspaces/science-lifting-atlas/retraction-research`                                                                                                                                                             |
| Base (failed candidate)   | `f65ca37eed2c050c5beb585689b57992924cbd78`, the commit R1 reviewed                                                                                                                                                                                                                      |
| Exact-path claim          | `FrankieBiz/website-ugly-audit-handoffs` at `cb6cc91`, `docs/runbooks/current-work.md` row "PLAN-004 packaging and R1 remediation". Verified with `git show` before writing. Paths: the old packet deletion, the relocated synthesis, the original handoff's bookkeeping, and this file |
| Review read in full       | `git show 189b1475f8e5144e2181a83f81545adda71bcba2:reviews/evidence/PLAN-004-r1.md`                                                                                                                                                                                                     |
| Governing documents       | `AGENTS.md`, `docs/runbooks/branch-and-worktree.md`, `docs/runbooks/handoff-template.md`, the dispatch brief; master plan §2.2, §9.7, §9.8 and §10.6 as cited by R1                                                                                                                     |
| Records read, not written | `content-drafts/syntheses/SBLA-009-atomic-claims.json`, `research/extractions/SBLA-009-source-extractions.json` (`X-G1955`), `research/screening/SBLA-009-screening-flow.json`, `content/sources/source-pmid-26464884.json`, `public/data/evidence-graph.v1.json`, promotion script     |
| Runtime                   | Node.js v24.20.0 and pnpm 11.24.0 via `fnm exec --using 24.20.0`, after `pnpm install --frozen-lockfile` ("Already up to date")                                                                                                                                                         |

External sources fetched in this session on 2026-10-15, about 22:20Z–22:35Z, exact request
URLs recorded (answering the spirit of R1 m-7). Bodies stayed in a scratch directory outside
the repository.

| Request                                                                                                                                              | Bytes   | SHA-256 (first 16) |
| ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------ |
| `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=31397215,25799093,36334406,20512064,26464884,33049982&retmode=xml`           | 57,429  | `6205afa5cf301094` |
| `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=PMC4590897`                                                                     | 61,890  | `ce67550eae2c773b` |
| `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=PMC4234661`                                                                     | 82,560  | `5f2f7a008c073ae1` |
| `https://api.crossref.org/works/10.1155/2013/612650`                                                                                                 | 3,961   | `5469e26583fc1325` |
| `https://pmc.ncbi.nlm.nih.gov/tools/idconv/api/v1/articles/?ids=26464884,25401965&format=json` (the older `www.ncbi…/idconv/v1.0/` URL returned 301) | 491     | `65fec8430fd9da55` |
| `https://air.unimi.it/handle/2434/670735` (repository record page; dynamic HTML, hash for this fetch only)                                           | 67,935  | `fe83e2011382c324` |
| `https://air.unimi.it/retrieve/dfa8b99f-2b6e-748b-e053-3a05fe0a3a96/EJSS_Bench%20Press%20EMG_Coratella%202019_.pdf`                                  | 512,188 | `9da6cc5a10ef01ec` |

The AIR record lists that PDF as "Post-print, accepted manuscript", "Open Access dal
02/11/2020". The publisher's version on the same record is restricted ("accesso riservato") and
was not requested. The manuscript bytes equal those R1 obtained.

## Constraints

- Written: only the four claimed paths. Not written: extractions, screening records, drafts,
  published `content/`, the graph, code, schemas, validators, reviews, policy or the ledger.
- No change to the `statement`, certainty `low`, direction `mixed`, applicability
  `partially-direct`, magnitude `not-estimable`, the REVISE disposition, or any hunk R1
  accepted, except where a listed finding required it.
- No new search wave. The only new reading is of already-linked sources and the identifiers
  of `source-pmid-26464884`.
- M1 is a proposal. The extraction is not silently rewritten. Applying it needs R2, then a
  Research-authored extraction revision under its own claim, then builder promotion.
- No source deletion, promotion, merge, publication, backdated check or self-acceptance.
  `SBLA_AS_OF` was not set.

## Work completed

### Commit 1 — relocation (B1): `3784040142356433d0ad5622e2c3ada836319861`

Parent `f65ca37`. `git mv research/packets/PLAN-004-retraction-decision.md
research/syntheses/PLAN-004-retraction-decision.md` (git reports `R100`), plus path references
and packaging/check facts in `research/packets/PLAN-004-handoff.md` (new section "Packaging
correction (B1)"; the `pnpm evidence:status` row corrected per m-10). The prior scientific
handoff history in that file is otherwise unchanged.

| Identity | `research/packets/…` at `f65ca37`                                  | `research/syntheses/…` at `3784040`                                |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| SHA-256  | `a91924eee1e44250324f3c6ca9668da21f6fbb50004c5497e0fc2b503609a294` | `a91924eee1e44250324f3c6ca9668da21f6fbb50004c5497e0fc2b503609a294` |
| Git blob | `3fee9d362e7b27a8be3cff7140d97153ac2c2c8f`                         | `3fee9d362e7b27a8be3cff7140d97153ac2c2c8f`                         |
| Lines    | 536                                                                | 536                                                                |

The validator was not changed. After the move, `node scripts/content/validate.mjs` passes and
`RECORD_EXTENSION_UNSUPPORTED` is gone (see checks).

### Commit 2 — bounded scientific correction: `99d59867d06104ffb1bbef8046f671f2ee155d2b`

Parent `3784040`. Changes only `research/syntheses/PLAN-004-retraction-decision.md`, which
becomes git blob `acd87d565f523f09637c571fc61f5167ef52348b`, SHA-256
`4722dbbfbfd637ed5a882c3ff0277c33fe215b1c66903adaf10d6b6cc5eed13c`, 715 lines.

Exact changed scientific content, by place in the synthesis (view with
`git diff --word-diff=plain 3784040 99d5986 -- research/syntheses/PLAN-004-retraction-decision.md`;
prettier realigned the padding of every row in the §5, §7.1, §8 and Appendix B tables, so a
line diff shows more rows than the word diff):

| Place                | Change                                                                                                                                                                                                                                                                                                                                | Finding           |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| Header table         | Date gains "revised 2026-10-15 after review R1 (§0)"; status becomes "Revised proposal for independent review R2"                                                                                                                                                                                                                     | —                 |
| New §0               | Revision record: R1 identity, relocation identity, bounds, finding-to-change table                                                                                                                                                                                                                                                    | all               |
| §5, Lauver row       | Appends "**Changed (R1 m-1):** that result is added to the locator"                                                                                                                                                                                                                                                                   | m-1               |
| §5, Albarello row    | "Kept as is; flagged for the reviewer (§11, U4)" → locator states the within-condition contrast and `supportStrength` becomes `partially-direct` (U4 resolved)                                                                                                                                                                        | m-2               |
| §5, Trebs row        | Appends that the abstract lists no 44°-vs-56° clavicular p-value                                                                                                                                                                                                                                                                      | m-3               |
| §5, Coratella row    | Access now includes the AIR Unimi accepted manuscript; locator check rewritten: concentric clavicular incline > flat (94.3 % vs 83.7 %), eccentric flat > every other exercise including incline (62.2 % vs 31.1 %), sternocostal flat > incline in both phases (80.5 % vs 61.1 %; 35.7 % vs 27.3 %), all significant; direction only | I-1, m-9          |
| §5, Luczak row       | Hash `ce67550eae2c7738` → `ce67550eae2c773b`                                                                                                                                                                                                                                                                                          | m-11              |
| §7.1 table           | "Coratella (flat > 45°)" → "Coratella (flat > 45°, both phases)"                                                                                                                                                                                                                                                                      | I-1               |
| §7.2 table and text  | Coratella removed from "Rise reported"; new row "Phase-dependent (revised after R1)": concentric rise, eccentric reversal. New sentence: the reversal is evidence for "does not rise consistently"                                                                                                                                    | I-1               |
| §8, M1 row           | Destination gains "Exact proposal: Appendix C"                                                                                                                                                                                                                                                                                        | M1                |
| §10                  | Note that the §10 hashes belong to the original A.1 diff; the revised diff's scratch check is in this handoff                                                                                                                                                                                                                         | —                 |
| §11                  | U1, U2 and U4 annotated (Coratella read from manuscript; I-1 hunk required, minors separable; U4 resolved)                                                                                                                                                                                                                            | I-1, m-2, m-9     |
| A.1 tag list         | New bullet naming the revised and recommended hunks                                                                                                                                                                                                                                                                                   | —                 |
| A.1 diff             | Revised diff, below                                                                                                                                                                                                                                                                                                                   | I-1, m-1–m-3, m-5 |
| A.2 `remediationLog` | `reviewedReport` placeholder now asks for the passing R2-or-later report; `certaintyChanges` text adds the Coratella phase correction, the Lauver lower-pectoralis result and the Albarello regrade                                                                                                                                   | I-1               |
| A.4                  | How the revised diff was produced and verified, with hashes                                                                                                                                                                                                                                                                           | —                 |
| Appendix B           | Two new G0288 rows (clavicular and sternocostal phase results from the manuscript) and one new G0103 row (Albarello within-condition contrast)                                                                                                                                                                                        | I-1, m-2          |
| New Appendix C       | M1 metadata correction proposal (below)                                                                                                                                                                                                                                                                                               | M1                |

**Revised A.1, line by line against the R1-reviewed diff** (every other diff line is
byte-identical; the reviewed diff had SHA-256 `46b227edb9f18a18…`, the revised one has
`e0c3eff54c2a3fafcc1d0545860e9a56164d21e6a96581cdd671c6bd13f20a1a`):

- C1 `plainLanguage` (m-5): "the best single study found" → "the largest single study found".
- Lauver `source-pmid-25799093` locator (m-1, new hunk lines): appends "; lower-pectoralis
  activation greater at -15, 0 and 30 degrees than at 45 degrees over the complete concentric
  contraction".
- Albarello `source-pmid-36334406` (m-2, new hunk lines): locator becomes "Abstract, Results
  (within each condition, between heads: clavicular head greater than sternocostal head on the
  45-degree incline and sternocostal head greater than clavicular head on the flat bench,
  p < 0.001; a shift in regional distribution, not a between-condition comparison of either
  head)"; `supportStrength` `direct` → `partially-direct`. Role stays `supports`.
- Trebs `source-pmid-20512064` (m-3, inside R6): "no increase from 44 to 56 degrees" → "no
  significant 44-versus-56-degree clavicular difference reported".
- Coratella `source-pmid-31397215` (I-1, replaces R6 Coratella): "Abstract, Results; accepted
  author manuscript (AIR Unimi, handle 2434/670735), Results and Tables 1 and 2 (ten
  competitive bodybuilders at 80 per cent of the 1RM measured for each exercise; clavicular head
  more excited on the 45-degree inclined than on the horizontal bench press in the concentric
  phase, but in the eccentric phase more excited on the horizontal bench press than in every
  other exercise, including the 45-degree incline; sternocostal head more excited on the
  horizontal than on the inclined bench press in the concentric phase, with the eccentric phase
  following a similar pattern and the horizontal-over-incline sternocostal difference also
  significant there in Table 2; direction only)". Role `supports` and strength
  `partially-direct` unchanged, as R1 §3.4 allows.
- Because the Lauver and Albarello lines are now changed, git merges the old `@@ -751,7`,
  `@@ -761,12` and `@@ -775,19` hunks into one `@@ -751,43 +750,37 @@` hunk. The R1 deletion of
  the retracted link inside it is unchanged.

Statement, qualifiers, scope, `evidence`, `type`, `recordIds`, R1–R5, R7, R8, C2 and C3 lines
are unchanged. The bench-draft phrase (A.3) is unchanged and needs no Coratella edit: the draft
never mentions Coratella or "best single study".

### M1 proposal (synthesis Appendix C; not applied)

Verified independently against PubMed, PMC, Crossref and the PMC ID converter (table above).
`PMC4234661` is PMID 25401965, _PLoS ONE_ 2014, "3D Simulation of an Audible Ultrasonic
Electrolarynx Using Difference Waves". `source-pmid-26464884` is PMC4590897, DOI
`10.1155/2013/612650`, by Joshua Luczak, Andy Bosak and Bryan L. Riemann (ORCIDs
0000-0002-5252-6253, 0000-0003-0733-7506, 0000-0003-1850-0372).

Proposed Research-authored edits, in `X-G1955` of
`research/extractions/SBLA-009-source-extractions.json`:

- `sourceSchemaFields.authors`: `["Luczak", "Bailey", "Smith", "Chen"]` →
  `["Luczak", "Bosak", "Riemann"]` (surnames only, the convention of the production records).
- `sourceSchemaFields.identifiers.pmcid`: `"PMC4234661"` → `"PMC4590897"`.
- Screening record for PMID 26464884 in `research/screening/SBLA-009-screening-flow.json`:
  `acquisition.fullTextSource` → `https://www.ncbi.nlm.nih.gov/pmc/articles/4590897`.
- Dated ladder receipts (`accessLadderSteps` / `ladderStepsTried`, outcome step logged with the
  4234661 URL) are not rewritten; the extraction revision records the correction in its own
  note. Changing their `url` field is left to that revision and its reviewer, visibly.
- Separable, recommended: `quality.notes[1]` ("holds in the eccentric phase") contradicts the
  full text accepted in R5; replacement text is in Appendix C.3.

Downstream records an integrator regenerates after the extraction revision is accepted:
`content/sources/source-pmid-26464884.json` (`pnpm content:slice:promote`; `authors`,
`identifiers.pmcid`, and `quality.notes[1]` only if accepted) and
`public/data/evidence-graph.v1.json` (`pnpm graph:compile`; that node's `recordChecksum` only).
Unchanged: the claim draft and record beyond Appendix A, `sbla-009-evidence-packet.json`,
historical reviews.

### Scratch simulation of the revised proposal (investigation only, not acceptance)

A throwaway clone (`git clone --shared` of this worktree) at `f65ca37` under
`/tmp/plan004-r1fix/sim`, outside the repository. The old packet path was removed (to step past
B1), `content-drafts/syntheses/SBLA-009-atomic-claims.json` was replaced by the revised A.1
result (SHA-256 `5c7a0fd27c83229e…`, the base file being `8c881523881ba2ab…`), and
`content/sources/source-pmid-39764299.json` was removed. `pnpm install --frozen-lockfile
--offline` failed (`ERR_PNPM_NO_OFFLINE_TARBALL` for `@astrojs/check`); pnpm then installed the
packages the scripts needed on first run. Results (log SHA-256 `371a73777dbb413a…`):

| Command                      | Result                                                                   |
| ---------------------------- | ------------------------------------------------------------------------ |
| `pnpm content:slice:promote` | exit 0, "SBLA-009 promotion wrote 93 production records."                |
| `pnpm graph:compile`         | exit 0, "93 nodes and 119 edges"                                         |
| `pnpm validate:content`      | exit 0, "Content validation passed: 94 records."                         |
| `pnpm validate:graph`        | exit 0, "93 nodes and 119 edges match deterministic output"              |
| `pnpm validate:research`     | exit 0, "1 complete bundle checked (SBLA-009)"                           |
| `pnpm content:slice:check`   | exit 0, "SBLA-009 promotion verified 93 production records."             |
| `pnpm test`                  | exit 0, 21 files, 328 tests passed                                       |
| `pnpm lint:content-prose`    | exit 0, "0 public MDX files checked", so no automated lint read the text |

The promoted claim carried `supportStrength: partially-direct` for both Albarello and
Coratella, so the schema accepts the m-2 regrade. Not run in the clone: format, lint,
`astro check`, `evidence:status`, build and the later gates. The lifecycle stamping defect R1
recorded (packet §9 item 5) is untouched and remains a builder matter.

## Decisions made

- **Three commits, not one.** The relocation commit carries no scientific edit, so R1's
  verdict on everything outside the repaired hunks can be reused after a byte-identity check.
  The science commit changes only the synthesis. This handoff is a third commit because it
  must cite the other two by hash.
- **Revision recorded in place, history preserved.** §1–§4, §6, §9 and most of §7, §8 and §10
  keep R1-reviewed wording, including counts such as "four locators". A new §0 and inline
  "_Revised after R1_" marks say what governs. Rewriting accepted narrative would have widened
  the R2 diff for no scientific gain.
- **Coratella numbers in the synthesis, direction only in the locator.** The manuscript's
  normalised RMS means are recorded in §5 and Appendix B so R2 can check them, but the locator
  keeps "direction only" because the reported effect sizes remain implausible (appraisal §3.3).
- **m-2 applied as a separable hunk.** R1 recommended it, the abstract supports it, and the
  simulation shows the schema accepts it. It is listed as recommended so R2 can reject it alone.
- **Not applied:** m-4 (roles against the current statement), U3 (claim type), the optional
  Smith-machine wording for R8 (not verifiable from the Trebs abstract), and m-8 (an
  extraction note). Each belongs to a later revision of a record this task may not write.
- **Ladder receipts not rewritten in the M1 proposal.** They are dated logs of what happened on
  2026-09-13. The proposal corrects the current-pointer fields and leaves any receipt
  annotation to the extraction revision.
- **No new scope requested.** Every change fits the four claimed paths, so no expansion was
  requested from the coordinator.

## Tests/checks run and results

All run in this worktree with Node v24.20.0 and pnpm 11.24.0 on 2026-10-15 between about
22:28Z and 22:45Z. The first row ran at `f65ca37` before any change. The last row ran with
this handoff present but not yet committed. Every other row ran on commit `99d5986` with a
clean tree.

| Command                                                                                                                                                                                                                                 | Result                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm evidence:status` at `f65ca37`, before any change                                                                                                                                                                                  | **FAIL** (exit 1): `RECORD_EXTENSION_UNSUPPORTED` for the packet first (B1), then 68 `SOURCE_STATUS_OVERDUE`                                                                                                                                                                                            |
| `node scripts/foundation/check-role-paths.mjs claude-research --base f65ca37eed2c050c5beb585689b57992924cbd78`                                                                                                                          | **PASS** (exit 0): "allows claude-research to write all 3 changed path(s)"                                                                                                                                                                                                                              |
| `pnpm exec prettier --check research/syntheses/PLAN-004-retraction-decision.md research/packets/PLAN-004-handoff.md`                                                                                                                    | **PASS** (exit 0)                                                                                                                                                                                                                                                                                       |
| `node scripts/evidence/research-integrity.mjs`                                                                                                                                                                                          | **PASS** (exit 0): "1 complete bundle checked (SBLA-009)"                                                                                                                                                                                                                                               |
| `node scripts/content/validate.mjs`                                                                                                                                                                                                     | **PASS** (exit 0): "Content validation passed: 95 records." B1 closed                                                                                                                                                                                                                                   |
| `pnpm content:slice:check`                                                                                                                                                                                                              | **PASS** (exit 0): "SBLA-009 promotion verified 94 production records."                                                                                                                                                                                                                                 |
| `pnpm evidence:status`                                                                                                                                                                                                                  | **FAIL** (exit 1), inherited: 68 `SOURCE_STATUS_OVERDUE`, 67 due 2026-10-13 and `source-doi-10-47206-ijsc-v1i1-39` (Arseneault, linked to this claim) due 2026-10-15. No other error                                                                                                                    |
| `pnpm verify`                                                                                                                                                                                                                           | **FAIL** (exit 1) at `evidence:status` on the same 68 overdue sources. Passed before it: format, lint, `astro check` (72 files, 0 errors), unit tests (21 files, 328 tests), slice check, content validation (95), prose lint (0 MDX files), graph validation (94 nodes, 120 edges), research integrity |
| `pnpm build` (run separately because `verify` stopped)                                                                                                                                                                                  | **PASS** (exit 0): "1 page(s) built"                                                                                                                                                                                                                                                                    |
| `pnpm test:portability`                                                                                                                                                                                                                 | **PASS** (exit 0): 3 files, 17 tests                                                                                                                                                                                                                                                                    |
| `pnpm verify:foundation`                                                                                                                                                                                                                | **PASS** (exit 0): "Foundation contract passed"                                                                                                                                                                                                                                                         |
| `pnpm assets:spike`                                                                                                                                                                                                                     | **PASS** (exit 0)                                                                                                                                                                                                                                                                                       |
| `pnpm assets:decision`                                                                                                                                                                                                                  | **PASS** (exit 0)                                                                                                                                                                                                                                                                                       |
| With this file present but uncommitted: `pnpm exec prettier --check research/packets/PLAN-004-r1-remediation-handoff.md`; `node scripts/content/validate.mjs`; `pnpm verify:foundation`; `node scripts/evidence/research-integrity.mjs` | **PASS** each (exit 0): formatting clean; "Content validation passed: 95 records."; "Foundation contract passed"; "1 complete bundle checked". The role-path gate cannot see an uncommitted file; the trusted gate must run on the candidate                                                            |

The baseline is **not green**. The only failing stage is the inherited source-freshness gate,
which PLAN-003 owns; the count grew from 67 to 68 because one more due date passed on
2026-10-15. No check was backdated. The trusted role-path gate must be rerun from a trusted
checkout against the final commit (`branch-and-worktree.md`); the self-run above is not
acceptance evidence.

Recorded output (abridged to the decisive lines):

```text
$ node scripts/foundation/check-role-paths.mjs claude-research --base f65ca37eed2c050c5beb585689b57992924cbd78
Role path boundary passed: trusted base policy allows claude-research to write all 3 changed path(s) from f65ca37eed2c050c5beb585689b57992924cbd78...HEAD in /home/frankbiz/orca/workspaces/science-lifting-atlas/retraction-research.
[exit 0]
$ node scripts/content/validate.mjs
Content validation passed: 95 records.
[exit 0]
$ pnpm evidence:status
Evidence status failed:
- [SOURCE_STATUS_OVERDUE] source-bookshelf-nbk525991.publication.nextStatusCheckAt: The source status check was due on 2026-10-13. Remediation: Recheck the authoritative source status and set a new policy-compliant due date.
… 66 further lines due 2026-10-13, and:
- [SOURCE_STATUS_OVERDUE] source-doi-10-47206-ijsc-v1i1-39.publication.nextStatusCheckAt: The source status check was due on 2026-10-15. Remediation: Recheck the authoritative source status and set a new policy-compliant due date.
[ELIFECYCLE] Command failed with exit code 1.
[exit 1]
$ pnpm verify
… Result (72 files): - 0 errors - 0 warnings - 0 hints
 Test Files  21 passed (21)
      Tests  328 passed (328)
SBLA-009 promotion verified 94 production records.
Content validation passed: 95 records.
MDX claim lint passed: 0 public MDX files checked.
Graph validation passed: 94 nodes and 120 edges match deterministic output.
Research integrity passed: 1 complete bundle checked (SBLA-009).
Evidence status failed:
[ELIFECYCLE] Command failed with exit code 1.
[exit 1]
```

## Known uncertainties

- Lauver, Albarello, Trebs and Cabral are still read from abstracts only. Lauver's full text
  may have eccentric rows (R1 §6, U1) that could add qualifiers but, per R1, not overturn the
  claim.
- The Coratella manuscript is the accepted version, not the publisher's version of record. Its
  numbers match the abstract's directions and the 2023 meta-analysis's transcription (per R1);
  this session did not see the publisher PDF.
- `pdftotext` dropped the ± signs in the manuscript text (for example "83.71.5%" for
  83.7 ± 1.5 %). The means used were read from that layout; the sign convention printed under
  Tables 1 and 2 ("column – row") does not match the signs in the tables, so only directions and
  significance marks were used for comparisons, not signed differences.
- The 2026-09-13 `ncbi-idconv` "no-pmcid" receipt for this source is now contradicted by the
  current converter. Whether it was wrong then cannot be determined from the artifacts.
- Account identity is as relayed by the coordinator; the session cannot verify it.
- The scratch simulation installed dependencies in a degraded way and did not run build or the
  late gates; it is not acceptance evidence.

## Files created or modified

- `research/packets/PLAN-004-retraction-decision.md`: removed by the move (commit `3784040`)
- `research/syntheses/PLAN-004-retraction-decision.md`: added by the move with identical bytes
  (commit `3784040`), then revised (commit `99d5986`)
- `research/packets/PLAN-004-handoff.md`: packaging/check bookkeeping only (commit `3784040`)
- `research/packets/PLAN-004-r1-remediation-handoff.md`: added (this file)

No other path changed. `git diff --name-status -M f65ca37 HEAD` must show exactly
`R…` for the move, `M` for the original handoff and `A` for this file.

## Required reviewer action

**Tier E. One independent Claude Review on account B (R2),** writing only the exact append-only
report path the coordinator claims (suggested `reviews/evidence/PLAN-004-r2.md`).

**Immutable candidate:** the commit on `claude-research/PLAN-004-retraction-decision` that adds
this file, whose parent is `99d59867d06104ffb1bbef8046f671f2ee155d2b`. In that commit the
synthesis is git blob `acd87d565f523f09637c571fc61f5167ef52348b` (SHA-256
`4722dbbfbfd637ed5a882c3ff0277c33fe215b1c66903adaf10d6b6cc5eed13c`). The coordinator records
the candidate hash when it claims the review.

R2 may be bounded to the changed hunks plus byte-identity checks (R1 §10). Decide PASS or FAIL
on:

1. **Relocation identity.** `git show f65ca37:research/packets/PLAN-004-retraction-decision.md`
   and `git show 3784040:research/syntheses/PLAN-004-retraction-decision.md` have the same
   SHA-256 and blob, and `3784040` changes nothing else but the original handoff's bookkeeping.
2. **I-1.** The new Coratella locator, the §5 row, §7.1, §7.2 and the A.2 text are entailed by
   the PubMed abstract (31397215) and the AIR Unimi manuscript (Results; Tables 1 and 2), and
   meet R1 §3.4 items 1–3.
3. **Minors.** m-1, m-2, m-3 and m-5 are each entailed; accept or reject each separately. m-11
   is the correct hash.
4. **Bounds.** The revised A.1 diff differs from the R1-reviewed diff only in the lines listed
   above; statement, certainty, direction, disposition and other accepted hunks are unchanged.
5. **M1 proposal.** Appendix C's identifiers, authors, field paths and downstream list are
   exact and complete, and the proposal does not rewrite dated receipts. Accept or reject the
   separable `quality.notes[1]` item on its own.
6. **Deferrals.** The dispositions of the remaining findings (below) are acceptable.

Do not repair the candidate. Findings return to Research.

### Disposition of every R1 finding

| ID   | Severity                | Disposition                                                                                                                     | Impact if left open                                                                                               | Destination (R1 §10)                                          |
| ---- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| I-1  | Important               | **Repaired** in `99d5986` (locator, §5, §7.1, §7.2, A.2, B)                                                                     | Blocking: evidence view would hide a contrary eccentric result                                                    | R2 review of this candidate                                   |
| B1   | Packaging               | **Closed** in `3784040`; content validation passes                                                                              | —                                                                                                                 | Done                                                          |
| m-1  | Minor                   | **Applied** (Lauver locator)                                                                                                    | §7.1 counted a result absent from the locator                                                                     | R2                                                            |
| m-2  | Minor                   | **Applied** (Albarello locator; `partially-direct`)                                                                             | `direct` overstated support for half A                                                                            | R2                                                            |
| m-3  | Minor                   | **Applied** (Trebs wording)                                                                                                     | Absence read as equivalence                                                                                       | R2                                                            |
| m-4  | Minor                   | **Deferred.** Not changed                                                                                                       | Rodríguez-Ridao and Lauver keep `contradicts` inherited from the pre-I-13 statement                               | Next claim revision                                           |
| m-5  | Minor                   | **Applied** ("largest")                                                                                                         | Unsupported quality claim in plain language                                                                       | R2                                                            |
| m-6  | Minor                   | **Deferred.** No new search wave                                                                                                | Barnett 1995, Glass & Armstrong 1997, Costa Crispiniano 2016 unscreened; secondary reports point toward the claim | SBLA-018 Wave 1 chest search (chaining)                       |
| m-7  | Minor                   | **Recorded.** This revision's requests carry full URLs; the original Q5 receipt cannot be repaired without rerunning the search | Q5 hash not reproducible; count reproduces                                                                        | Future receipts; SBLA-017 source policy                       |
| m-8  | Minor                   | **Deferred.** Extraction not writable here                                                                                      | X-G0135 note wrongly says "not portion-resolved"                                                                  | Next extraction revision                                      |
| m-9  | Minor                   | **Applied** (manuscript used for I-1)                                                                                           | —                                                                                                                 | R2                                                            |
| m-10 | Minor                   | **Applied** in `3784040` (original handoff's `evidence:status` row and note)                                                    | —                                                                                                                 | Done                                                          |
| m-11 | Minor                   | **Applied** (hash typo)                                                                                                         | —                                                                                                                 | R2                                                            |
| m-12 | Minor                   | **Deferred.** Not changed                                                                                                       | Author lists truncated to six in 15 of 64 PMID records                                                            | SBLA-017 source-policy question                               |
| m-13 | Minor                   | **Recorded.** No change needed                                                                                                  | §4 omits non-dependent mentions only                                                                              | Completeness only                                             |
| M1   | Important (publication) | **Proposal written** (Appendix C); not applied                                                                                  | Wrong PMCID and invented authors on a source record                                                               | R2, then Research extraction revision, then builder promotion |
| U3   | —                       | **Deferred**                                                                                                                    | Claim typed `exercise-mechanics` for acute-response content                                                       | Later claim revision                                          |

## Acceptance criteria

- [ ] Account-B R2 report passes the six decisions above with zero unresolved Critical or
      Important science findings (Tier E; rounds continue while science findings remain).
- [ ] The trusted role-path gate passes against `f65ca37` for exactly the four claimed paths,
      run from a trusted checkout against the candidate commit.
- [ ] `git diff --name-status -M f65ca37 <candidate>` shows only the move, the original
      handoff and this file.
- [ ] After R2 passes, the coordinator records who applies Appendix A to
      `content-drafts/syntheses/SBLA-009-atomic-claims.json` and who authors the M1 extraction
      revision (a separate claim).
- [ ] Remaining publication blockers are cleared by their owners before integration or
      publication: an accepted PLAN-003 refresh (68 overdue sources at 2026-10-15); builder
      lifecycle stamping (packet §9 item 5); M1 applied and promoted before any page renders
      `source-pmid-26464884` identifiers or this claim's evidence; source-record deletion and
      full `pnpm verify` plus `pnpm evidence:status` green on the integrated candidate.
