# Handoff: PLAN-004 — Retraction evidence decision for `source-pmid-39764299`

## Objective

Decide, from sources, what happens to
`claim-bench-press-inclination-shifts-regional-activation` now that its qualifying source
`source-pmid-39764299` (DOI `10.1589/jpts.37.48`, PMID 39764299) is retracted. This is a
bounded evidence incident under master plan §9.7 (retraction control) and §9.8 (full
pipeline, because the `barbell-flat-bench-press` practical takeaway rests on the claim). It
is not a section 18 queue gate, not catalog expansion and not UI work. Dispatch brief:
website-rescue task 08 (`docs/runbooks/website-rescue/08-retraction-research.md` in the
orchestrator's uncommitted ORCH-001 packet, worktree `devilray`).

**Outcome: REVISE.** The statement, certainty (`low`), direction (`mixed`), applicability
and magnitude are retained. The retracted link is removed, along with the one qualifier and
the population phrase that rested only on it. Four locators, one qualifier, the conditions
and the plain-language sentence are corrected from a full re-read of the remaining sources.
Every proposed field change is an exact diff in
`research/syntheses/PLAN-004-retraction-decision.md`, Appendix A. The decision packet was
first committed at `research/packets/PLAN-004-retraction-decision.md` and later moved
unchanged (see "Packaging correction (B1)" below).

## Inputs and exact paths

| Input                                   | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Branch / worktree                       | `claude-research/PLAN-004-retraction-decision` / `/home/frankbiz/orca/workspaces/science-lifting-atlas/retraction-research`                                                                                                                                                                                                                                                                                                                                                                         |
| Base (accepted)                         | `fe83f53101448395b44c8b1cec624169e0b0377a`                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Exact-path claim                        | Coordinator branch `FrankieBiz/website-ugly-audit-handoffs`, commit `cc1fdcb`, `docs/runbooks/current-work.md` row "PLAN-004 retraction evidence decision". Verified with `git show` before writing                                                                                                                                                                                                                                                                                                 |
| Incident inputs (read only, `git show`) | `adef1256268ecb795cdbbf9f2fdcbd4db8d95957`: `reviews/releases/PLAN-003-handoff.md` (Material notice), `research/source-status/2026-10-14-status-refresh.json`                                                                                                                                                                                                                                                                                                                                       |
| Accepted evidence read at base          | `content/claims/claim-bench-press-inclination-shifts-regional-activation.json`; `content-drafts/syntheses/SBLA-009-atomic-claims.json`; `content-drafts/exercises/barbell-flat-bench-press.md`; `research/extractions/SBLA-009-source-extractions.json`; `research/syntheses/SBLA-009-synthesis.md`; `research/appraisals/SBLA-009-appraisals.md`; `research/screening/SBLA-009-screening-flow.json`; `research/packets/sbla-009-evidence-packet.json`; `reviews/evidence/SBLA-009-r1.md`, `-r4.md` |
| Governing documents                     | `docs/product/master-plan.md` (whole), `AGENTS.md`, `docs/runbooks/operating-policy.json`, `docs/runbooks/branch-and-worktree.md`, ADR 0007                                                                                                                                                                                                                                                                                                                                                         |
| External sources                        | Crossref REST, PubMed and PMC E-utilities, Europe PMC REST, J-STAGE, publisher PDFs. All lawful, unauthenticated open routes; exact URLs, byte counts and hashes are in the decision packet §3 and §5                                                                                                                                                                                                                                                                                               |
| Runtime                                 | Node.js v24.20.0, pnpm 11.24.0 via `fnm exec --using 24.20.0`                                                                                                                                                                                                                                                                                                                                                                                                                                       |

## Constraints

- Written: only the two claimed files. Not written: drafts, extractions, production
  `content/`, source-status receipts, code, schemas, reviews, policy or the ledger.
- No replacement citation was invented. No conclusion was drawn from model memory. No reason
  for the retraction was inferred beyond the notice's own words ("ethical concerns").
- No publication, and no forced green build. `SBLA_AS_OF` was not backdated.
- Acute EMG is not treated as hypertrophy evidence. The only outcome evidence (Chaves 2020)
  stays a direction-only, site-specific qualifier.
- Integration belongs to a separate builder after account B review. I may not integrate or
  review my own research.

## Work completed

- **Notice verified independently.** Crossref (original, notice and updates filter), PubMed
  (both PMIDs), PMC (notice text), the J-STAGE notice PDF and the article page all agree on
  the retraction notice `10.1589/jpts.37.48r1`, PMID 40171178, dated 2025-04-01. The notice
  text gives "ethical concerns" and nothing more. The SBLA-009 author metadata for the
  source is wrong (decision packet §3).
- **Reverse dependencies mapped** from a tree-wide search, not the PLAN-003 list. Affected:
  one claim, one source record, the graph, and the promotion input. No other claim, page or
  muscle draft depends on the source (decision packet §4).
- **All 11 remaining sources re-read** at exact locators. Four are full text (meta-analysis,
  Rodríguez-Ridao, Luczak, Saeterbakken), the twelve-variation study is publisher full text,
  and six are abstracts. Findings:
  - The Luczak locator misstates the source.
  - Rodríguez-Ridao's 30° clavicular "peak" is not significant against flat.
  - Trebs and Coratella abstracts carry sternocostal results that the extraction omitted.
  - The meta-analysis pools three studies that are also linked individually.
  - Read-only identifier audit of all 64 PMID-bearing production sources: only two records
    are wrong. `source-pmid-26464884` has a wrong PMCID pointing to an unrelated article,
    plus wrong authors. The retracted record has wrong authors (decision packet §5, §8).
- **Contradiction and update search.** Five saved queries (four PubMed, one Europe PMC) with
  counts and response hashes. Every relevant record was already screened in SBLA-009. No new
  evidence changes the claim (decision packet §6).
- **Before/after synthesis and a REVISE disposition** with an exact diff, a remediation-log
  entry and an optional one-phrase draft-page edit (decision packet §7, Appendix A).
- **Integration simulated** in a throwaway clone at `adef125`, outside the repository. With
  the proposal applied and the retracted source record deleted, `pnpm verify` passed with
  exit 0: 93 nodes, 119 edges, 67 sources current, research integrity passing. Nothing from
  the clone is committed (decision packet §10).

## Decisions made

- **REVISE rather than retain-with-links.** One qualifier and the "training beginners"
  population phrase exist only because of the retracted study. A wrong locator on a
  remaining source must also be fixed before the claim can stand on exact locators.
- **REVISE rather than block.** Both halves of the statement are supported by remaining
  sources:
  - Sternocostal falls: four independent primary studies plus a pooled estimate, against
    three nulls.
  - Clavicular does not rise consistently: five null or non-significant results against
    five reporting a rise.
    The retracted study carried nothing unique.
- **Certainty stays `low`.** Removing one agreeing, high-risk-of-bias study neither raises
  nor lowers it. The limiting factors (inconsistency, imprecision, surface-EMG
  indirectness) are unchanged.
- **Required versus recommended.** R1–R8 are needed for the claim to be accurate after
  exclusion. C1–C3 (plain language, qualifier 1, Saeterbakken locator) are recommended. The
  reviewer may reject any of them independently.
- **Not changed:** the claim type label (`exercise-mechanics` for acute EMG content) and
  Albarello's `direct` strength. Both are raised for the reviewer as U3 and U4 rather than
  silently altered.
- **Christian 2023 (G1912) not linked.** It records one non-regional pectoralis site, so it
  cannot test a two-portion claim.
- **Who applies the text.** Research normally owns `content-drafts/`. I recommend that the
  coordinator grant Research an exact-path claim to apply the reviewed Appendix A text, or
  record that the builder applies it verbatim.
- **Retracted record deleted, not kept as history in `content/`.** `evidence:status` fails
  on any retracted record in `content/sources/`, linked or not, and promotion never deletes
  files. History stays in git, the status receipt, `X-G1928` and this packet.

## Tests/checks run and results

These checks ran in this worktree on candidate `ffa255b`, which contains both files, with
Node v24.20.0 and pnpm 11.24.0. The handoff then received only this recorded output in a
follow-up commit.

| Command                                                                                                        | Result                                                                                                                                                                                                 |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node scripts/foundation/check-role-paths.mjs claude-research --base fe83f53101448395b44c8b1cec624169e0b0377a` | **PASS**: 2 changed paths, both allowed                                                                                                                                                                |
| `pnpm exec prettier --check research/packets/PLAN-004-*.md`                                                    | **PASS**                                                                                                                                                                                               |
| `node scripts/evidence/research-integrity.mjs`                                                                 | **PASS**                                                                                                                                                                                               |
| `pnpm content:slice:check`                                                                                     | **PASS**: 94 records                                                                                                                                                                                   |
| `pnpm verify:foundation`                                                                                       | **PASS**                                                                                                                                                                                               |
| `pnpm evidence:status`                                                                                         | **FAIL**: first `RECORD_EXTENSION_UNSUPPORTED` for the decision packet (**caused by this candidate; B1**), then 67 `SOURCE_STATUS_OVERDUE`, the known `fe83f53` baseline. Corrected per review R1 m-10 |
| `pnpm verify`                                                                                                  | **FAIL** at content validation: `RECORD_EXTENSION_UNSUPPORTED` for `research/packets/PLAN-004-retraction-decision.md`. **Caused by this candidate; see blocker B1.** 328 unit tests passed before it   |

**Blocker B1.** `scripts/content/validate.mjs` treats `research/packets/` as a record root.
It accepts only `.json`, `.yaml` and `.yml` records there, plus `*-handoff.md` and
`README.md`. The claimed decision-packet path is a Markdown file that is not a handoff, so
`pnpm verify` rejects it. The validator is correct by design (AGENTS.md: "A validator that
rejects your new file is usually correct"). I did not change it, and I did not write outside
the claim.

Proposed fix, for the coordinator to decide: re-claim the packet at
`research/syntheses/PLAN-004-retraction-decision.md`. That directory is outside the
validator's record roots and inside the Research write boundary. Research then makes a
content-identical `git mv` plus the matching path references in this handoff. The other
option is the builder converting the packet into a schema-valid `evidencePacket` record,
which is more work. Until B1 is resolved, this candidate must not be merged as is, even
after a green PLAN-003 refresh.

Recorded output:

```text
$ fnm exec --using 24.20.0 node scripts/foundation/check-role-paths.mjs claude-research --base fe83f53101448395b44c8b1cec624169e0b0377a
Role path boundary passed: trusted base policy allows claude-research to write all 2 changed path(s) from fe83f53101448395b44c8b1cec624169e0b0377a...HEAD in /home/frankbiz/orca/workspaces/science-lifting-atlas/retraction-research.
[exit 0]
$ fnm exec --using 24.20.0 pnpm exec prettier --check research/packets/PLAN-004-retraction-decision.md research/packets/PLAN-004-handoff.md
Checking formatting...
All matched files use Prettier code style!
[exit 0]
$ fnm exec --using 24.20.0 node scripts/evidence/research-integrity.mjs
Research integrity passed: 1 complete bundle checked (SBLA-009).
[exit 0]
$ fnm exec --using 24.20.0 pnpm content:slice:check
$ node scripts/content/promote-sbla-009.mjs --check
SBLA-009 promotion verified 94 production records.
[exit 0]
$ fnm exec --using 24.20.0 pnpm evidence:status
- [SOURCE_STATUS_OVERDUE] source-pmid-42376296.publication.nextStatusCheckAt: The source status check was due on 2026-10-13. Remediation: Recheck the authoritative source status and set a new policy-compliant due date.
- [SOURCE_STATUS_OVERDUE] source-pmid-42434169.publication.nextStatusCheckAt: The source status check was due on 2026-10-13. Remediation: Recheck the authoritative source status and set a new policy-compliant due date.
- [SOURCE_STATUS_OVERDUE] source-pmid-9356931.publication.nextStatusCheckAt: The source status check was due on 2026-10-13. Remediation: Recheck the authoritative source status and set a new policy-compliant due date.
[ELIFECYCLE] Command failed with exit code 1.
[exit 1]
$ fnm exec --using 24.20.0 pnpm verify:foundation
$ node scripts/foundation/verify.mjs
Foundation contract passed at /home/frankbiz/orca/workspaces/science-lifting-atlas/retraction-research/
[exit 0]
```

`pnpm evidence:status` printed 67 `SOURCE_STATUS_OVERDUE` errors, all due 2026-10-13: the known baseline condition at `fe83f53`. Only the last three are shown above.
The output began with the same `RECORD_EXTENSION_UNSUPPORTED` line shown for `pnpm verify`
below; this handoff originally omitted it (review R1 m-10).

```text
$ pnpm verify   (format, lint and type-check stages passed earlier in the && chain)
 Test Files  21 passed (21)
      Tests  328 passed (328)
...
$ node scripts/content/promote-sbla-009.mjs --check
SBLA-009 promotion verified 94 production records.
$ node scripts/content/validate.mjs
Content validation failed:
- [RECORD_EXTENSION_UNSUPPORTED] research/packets/PLAN-004-retraction-decision.md: Unsupported record extension .md. Remediation: Use .json, .yaml, or .yml for structured records.
[ELIFECYCLE] Command failed with exit code 1.
[ELIFECYCLE] Command failed with exit code 1.
[exit 1]
```

The scratch-clone simulation (decision packet §10) is investigation only. It is not a check
on this candidate.

## Packaging correction (B1)

Added 2026-10-15 under the coordinator claim "PLAN-004 packaging and R1 remediation" on
`FrankieBiz/website-ugly-audit-handoffs` at `cb6cc91`, verified with `git show`. The
decision packet was moved with `git mv` from `research/packets/PLAN-004-retraction-decision.md`
to `research/syntheses/PLAN-004-retraction-decision.md`, with no content change, in a
commit on this branch whose parent is `f65ca37eed2c050c5beb585689b57992924cbd78`. That
commit changes only the move and this handoff's path references and packaging/check facts.
The validator was not changed. No scientific text changed.

| Identity check | Before move (`research/packets/…` at `f65ca37`)                    | After move (`research/syntheses/…`)                                |
| -------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| SHA-256        | `a91924eee1e44250324f3c6ca9668da21f6fbb50004c5497e0fc2b503609a294` | `a91924eee1e44250324f3c6ca9668da21f6fbb50004c5497e0fc2b503609a294` |
| Git blob       | `3fee9d362e7b27a8be3cff7140d97153ac2c2c8f`                         | `3fee9d362e7b27a8be3cff7140d97153ac2c2c8f`                         |
| Lines          | 536                                                                | 536                                                                |

Checks on the moved tree, 2026-10-15 about 22:30Z, Node v24.20.0 and pnpm 11.24.0, run
before this section was written (the section does not change their outcome):

| Command                             | Result                                                                                                                                                                                                                                                                              |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/content/validate.mjs` | **PASS**: "Content validation passed: 95 records." `RECORD_EXTENSION_UNSUPPORTED` no longer reported                                                                                                                                                                                |
| `pnpm evidence:status`              | **FAIL**, inherited, not caused by this task: 68 `SOURCE_STATUS_OVERDUE`. 67 were due 2026-10-13 (the `fe83f53` baseline); `source-doi-10-47206-ijsc-v1i1-39` (Arseneault, linked to this claim) became due 2026-10-15. No `RECORD_EXTENSION_UNSUPPORTED`. Remains pending PLAN-003 |

The same `pnpm evidence:status` run at `f65ca37`, before the move, printed the B1 line first
and then the same 68 overdue sources. The scientific review of the packet continues in
`reviews/evidence/PLAN-004-r1.md` (commit `189b1475f8e5144e2181a83f81545adda71bcba2`). Its
remediation, including the identity of the commit that makes this move, is recorded
separately in `research/packets/PLAN-004-r1-remediation-handoff.md`, added in a later commit.

## Known uncertainties

- Five sources were read as abstracts only (Lauver, Albarello, Trebs, Coratella, Cabral). A
  full text could refine a locator (U1).
- Five conference-abstract compilations matched by Europe PMC were not screened past their
  front matter (U5). They are leads only under the SBLA-008 eligibility plan.
- The Retraction Watch row was read from the PLAN-003 builder's cached CSV (hash identical
  to its receipt), not downloaded independently. It corroborates the notice and is not the
  basis of any finding.
- Account identity (Research account A) is as declared by the dispatch brief. This session
  cannot verify it.
- Why the SBLA-009 status check of 2026-09-13 missed a notice indexed in 2025 cannot be
  determined from the artifacts (M5).
- Promotion lifecycle constants would stamp the revised claim with 2026-09-15 review dates.
  That is a builder (Tier P) decision (decision packet §9 item 5).

## Files created or modified

- `research/packets/PLAN-004-retraction-decision.md`: added; later moved unchanged to
  `research/syntheses/PLAN-004-retraction-decision.md` (B1)
- `research/packets/PLAN-004-handoff.md`: added

No other path changed.

## Required reviewer action

**Tier E. One independent Claude Review, account B,** writing only the exact append-only
report path the coordinator claims for it (suggested
`reviews/evidence/PLAN-004-r1.md`), against this immutable candidate commit. The reviewer
fetches the sources independently and decides PASS or FAIL on each of the following:

1. **Notice.** The retraction of `10.1589/jpts.37.48` is authoritative. The packet quotes
   the notice accurately and infers nothing beyond it.
2. **Reverse dependencies.** The list in packet §4 is complete. No other claim, page,
   draft or record depends on the source.
3. **Entailment after exclusion.** For every remaining link, the proposed locator is
   entailed by the cited passage. Specifically check:
   - Luczak Results 3.3, 3.4 and Table 3
   - Rodríguez-Ridao Table 2
   - the Trebs and Coratella abstracts
   - meta-analysis Table 3
   - Saeterbakken Results, "Bench positions"
   - Arseneault Discussion and Practical Application
4. **Statement and plain language.** The unchanged statement and the proposed
   `plainLanguage` are supported at certainty `low`, with direction `mixed`. Nothing rests
   on the retracted source or on EMG-as-hypertrophy.
5. **Qualifiers and scope.** The deletion of qualifier 5 and the population phrase is
   necessary and sufficient. R7 and R8 are accurate. C2 is accurate if accepted.
6. **Contradiction search.** The saved queries are reproducible and adequate. The
   screening decisions in §6 hold, including Christian 2023 not being linked. Run your own
   contradiction search too.
7. **Disposition.** REVISE is the right choice over retain or block. Say which of C1–C3
   you accept.
8. **Metadata findings.** M1 (wrong PMCID and authors on `source-pmid-26464884`) is real,
   and its severity for publication is right.

Do not repair the packet. Findings return to Research.

## Acceptance criteria

- [ ] Blocker B1 resolved: the coordinator re-claims the decision packet at a
      validator-compatible path, Research moves it with no content change, and content
      validation no longer reports `RECORD_EXTENSION_UNSUPPORTED`. The account B review may
      run in parallel, because the move does not change the science.
- [ ] Account B report passes criteria 1–8 with zero unresolved Critical or Important
      science findings (Tier E; rounds continue while science findings remain open).
- [ ] The coordinator records who applies Appendix A to
      `content-drafts/syntheses/SBLA-009-atomic-claims.json`.
- [ ] A separate builder applies the accepted text and deletes
      `content/sources/source-pmid-39764299.json`, then reruns promotion and graph
      compile. It handles lifecycle dates (packet §9) and runs `pnpm evidence:status` and
      `pnpm verify` on a base that includes an accepted PLAN-003 refresh. Both must pass.
- [ ] M1 is routed to a Research correction before `source-pmid-26464884` can be published.
- [ ] `node scripts/foundation/check-role-paths.mjs claude-research --base fe83f53…`
      passes on this candidate, run from a trusted checkout.
