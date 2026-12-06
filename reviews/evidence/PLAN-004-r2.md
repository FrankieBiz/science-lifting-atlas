# Evidence review: PLAN-004 retraction decision, round 2

**Task:** PLAN-004 evidence review R2, the Tier E recheck of the bounded R1 remediation of the
PLAN-004 retraction decision for `source-pmid-39764299` and the proposed revision of
`claim-bench-press-inclination-shifts-regional-activation`.
**Reviewer role:** Claude Review, account B. The coordinator reports that the owner confirmed
the switch to the separate account immediately before dispatch (managed profile
`6abff03c-0411-4045-8c4f-f4e457ddc2c5`), recorded at `92f99e1`. Account identity cannot be
machine-verified from inside the session. This session authored no PLAN-004 research artifact
and received no authoring-role reasoning beyond the committed candidate.
**Model:** Claude Opus 5.5.
**Review date:** 2026-10-16.
**Dispatch brief:** `docs/runbooks/website-rescue/15-evidence-r2.md` (coordinator worktree
`devilray`).
**Reviewer worktree / branch:**
`/home/frankbiz/orca/workspaces/science-lifting-atlas/retraction-evidence-review`,
`claude-review/PLAN-004-r2`.
**Sole write path:** `reviews/evidence/PLAN-004-r2.md`. No other repository file was created,
edited, staged or committed. Fetched sources, scratch clones and logs stayed under
`/tmp/plan004-r2/`, outside the repository.

**Reviewed candidate commit:** `b32236e7739b5c2e492f8d2df1220a3d718a7341` _(immutable)_, parent
`99d59867d06104ffb1bbef8046f671f2ee155d2b`, chain `f65ca37` → `3784040` → `99d5986` →
`b32236e`.
**Coordination claim:** row "PLAN-004 evidence R2 (active; account B confirmed)" in
`docs/runbooks/current-work.md` on `FrankieBiz/website-ugly-audit-handoffs` at `92f99e1`
(successor of `85df2aa` and `f369d03`), verified with `git show`. It claims exactly
`reviews/evidence/PLAN-004-r2.md` at base `b32236e`.
**R1 read in full:** `reviews/evidence/PLAN-004-r1.md` at
`189b1475f8e5144e2181a83f81545adda71bcba2`.

**Files reviewed (identities computed by this review):**

| File at `b32236e`                                      | Git blob                                   | SHA-256                                                            | Lines |
| ------------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------------ | ----- |
| `research/syntheses/PLAN-004-retraction-decision.md`   | `acd87d565f523f09637c571fc61f5167ef52348b` | `4722dbbfbfd637ed5a882c3ff0277c33fe215b1c66903adaf10d6b6cc5eed13c` | 715   |
| `research/packets/PLAN-004-r1-remediation-handoff.md`  | `b2db95a181efa967e1b02c8f486202d90350ae77` | `1a803a8821126029a1c7521cc8b3a668f810648f069821d298ec208f41844619` | 387   |
| `research/packets/PLAN-004-handoff.md`                 | `0d4abd5b970e0481f645fa7da575a61a0f569901` | `ab23617e0ebcaf1643103f887ab26f5e521b9a5836d819cd7ab9ba7b890552c3` | 294   |
| Revised Appendix A.1 diff (extracted from synthesis)   | —                                          | `e0c3eff54c2a3fafcc1d0545860e9a56164d21e6a96581cdd671c6bd13f20a1a` | —     |
| R1-reviewed Appendix A.1 diff (extracted at `f65ca37`) | —                                          | `46b227edb9f18a18dc8a04dcf95d0bdb485082de1834daea73930c532094110c` | —     |

The synthesis blob and SHA-256 match the brief and the remediation handoff.

---

## 0. Verdict

**Scientific verdict: PASS. 0 Critical, 0 Important, 1 new Minor (nonblocking).** I-1 is
resolved. Every changed hunk is entailed by its source. Every unchanged hunk is unchanged.

**Overall integration status: BLOCKED.** This is separate from the science verdict and is not a
science finding. The blockers are:

- **Inherited source freshness:** `pnpm evidence:status` and `pnpm verify` fail on 68
  `SOURCE_STATUS_OVERDUE` (67 due 2026-10-13, plus Arseneault due 2026-10-15). PLAN-003 owns
  this.
- **Lifecycle stamping (Tier P builder):** a scratch promotion of the revised claim still stamps
  `reviewState: approved` and `review.lastReviewedAt: 2026-09-15` (packet §9 item 5).
- **M1 application:** the accepted Appendix C edits must land as a Research extraction revision
  and be promoted before any page renders `source-pmid-26464884` identifiers or this claim's
  evidence.
- **Integration:** source-record deletion and a green `pnpm verify` and `pnpm evidence:status`
  on the integrated candidate.

This report does not declare the baseline green and is not acceptance of code, lifecycle
stamping, promotion, integration or release.

### 0.1 Findings table

| ID  | Severity | Where                                         | Finding                                                                                                                                                                                                                                                                                                                                                                              | Required action                                                                                                                                                       |
| --- | -------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I-1 | —        | Coratella locator, §5, §7.1, §7.2, A.2, App B | **Resolved.** The phase split is now stated and entailed by the abstract and the AIR Unimi manuscript (§2)                                                                                                                                                                                                                                                                           | None                                                                                                                                                                  |
| n-1 | Minor    | Appendix C.3, item 2                          | The proposed revision note covers only the outcome step's wrong URL. The same X-G1955 and screening-record receipts also log `id-resolution` (ncbi-idconv) `no-pmcid` and `ladder-2-pubmed-central` "no PMCID; PMC holds no copy". The PMC4590897 fetch in `ladder-3-repository` and today's converter contradict both. The handoff mentions only idconv, and only as an uncertainty | Recommended, nonblocking: the M1 extraction revision's note also records that these two receipts are contradicted, without rewriting them. Destination: that revision |

No R1 finding is reopened. Six decisions follow in §1.

### 0.2 The six requested decisions

| #   | Decision                         | Verdict                                                                          | Basis                                                                                                                             |
| --- | -------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Relocation identity at `3784040` | **PASS**                                                                         | Same blob and SHA-256 at both paths, `R100`; the only other change is handoff packaging/check bookkeeping (§1.1)                  |
| 2   | I-1 Coratella repair             | **PASS**                                                                         | Abstract and manuscript Tables 1 and 2 entail every phase statement; R1 §3.4 items 1–3 met (§2)                                   |
| 3   | m-1, m-2, m-3, m-5, m-9, m-11    | **ACCEPT each**                                                                  | Each checked against its own source (§3)                                                                                          |
| 4   | Bounds of revised A.1            | **PASS**                                                                         | Exactly six JSON fields differ from the R1-reviewed result, all declared; statement and all other accepted hunks unchanged (§1.2) |
| 5   | M1 proposal (Appendix C)         | **ACCEPT**, with n-1 recommended. `quality.notes[1]` item: **ACCEPT** on its own | Identifiers, authors, field paths and downstream list exact; receipts preserved (§4)                                              |
| 6   | Remaining Minor deferrals        | **PASS**                                                                         | Each has a recorded impact and a named destination; none hides a contrary result (§5)                                             |

---

## 1. Identity and bounds

### 1.1 Relocation (decision 1)

- `git show f65ca37:research/packets/PLAN-004-retraction-decision.md` and
  `git show 3784040:research/syntheses/PLAN-004-retraction-decision.md` both hash to SHA-256
  `a91924eee1e44250324f3c6ca9668da21f6fbb50004c5497e0fc2b503609a294`, blob
  `3fee9d362e7b27a8be3cff7140d97153ac2c2c8f`, 536 lines.
- `git diff-tree -M 3784040` shows only `R100` for the move and `M` for
  `research/packets/PLAN-004-handoff.md`.
- I read that handoff diff in full. It contains only path references to the new location, the
  `pnpm evidence:status` row and note corrected per R1 m-10, a new "Packaging correction (B1)"
  section with the identity table and moved-tree check results, and the "Files created or
  modified" entry. No scientific text changed.
- `99d5986` changes only the synthesis. `b32236e` only adds the remediation handoff.
  `git diff --name-status -M f65ca37 b32236e` shows exactly the move, the original handoff and
  the new handoff, as the handoff's acceptance criterion requires.

### 1.2 Synthesis changes and A.1 bounds (decision 4)

**Synthesis.** I normalised table padding and separator runs in both versions and diffed them.
Every removed line falls in a place the handoff's change table declares: the header, the
§5 Lauver, Albarello, Trebs, Coratella and Luczak rows, §7.1, §7.2, the §8 M1 row, §10, §11 U1/U2,
the A.1 diff lines, A.2, and the table-separator rows. Sections 1–4, 6 and 9 are untouched.
§0 states that it and Appendix A govern where retained summary text (for example "four
locators", the §5 role column that shows base grading) describes the original proposal. That
is acceptable.

**A.1.** I extracted both diffs, applied each to `content-drafts/syntheses/SBLA-009-atomic-claims.json`
at `fe83f53` (SHA-256 `8c881523…`, identical at `b32236e`) and compared the JSON results:

- Both apply cleanly with `git apply`. The revised result is SHA-256 `5c7a0fd27c83229e…`, as
  declared.
- **Revised result versus R1-reviewed result: exactly six fields differ,** all in
  `claims[13]`:
  - `plainLanguage` (m-5)
  - `sourceLinks[2].locator` (Lauver, m-1)
  - `sourceLinks[3].locator` and `sourceLinks[3].supportStrength` (Albarello, m-2)
  - `sourceLinks[4].locator` (Trebs, m-3)
  - `sourceLinks[5].locator` (Coratella, I-1)
- **Base versus revised result:** only `claims[13]` changes. `statement`, `type`, `evidence`
  (certainty `low`, direction `mixed`, applicability, magnitude) and every other claim are
  unchanged. R1–R5, R7, R8, C2 and C3 are byte-identical to the version R1 accepted, and the
  REVISE disposition stands.
- The A.4 reproduction claim holds: `git diff --no-index --diff-algorithm=patience` with the
  stated relabelling regenerates `46b227ed…` and `e0c3eff5…` byte for byte.
- A.3 (optional bench-draft phrase) is unchanged.

---

## 2. I-1, Coratella (decision 2): PASS

**Sources fetched by this review on 2026-10-16, 11:32Z:**

- PubMed efetch for PMID 31397215 (in the six-PMID batch below).
- AIR Unimi record `https://air.unimi.it/handle/2434/670735`. It lists the file as "Post-print,
  accepted manuscript ecc. (versione accettata dall'editore)", "Open Access dal 02/11/2020". The
  publisher version on the same record is "accesso riservato" and was not requested.
- The manuscript PDF from the record's open `retrieve` link: 512,188 bytes, SHA-256
  `9da6cc5a10ef01ec…`, identical to the copies R1 and Research obtained.

**What the sources say:**

| Statement in the revised locator / §5 / App B                         | Abstract (PubMed 31397215)                                                                                    | Manuscript                                                                                                                    |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Ten competitive bodybuilders, 80 % of each exercise's 1RM             | "Ten competitive bodybuilders"; "80% of 1-repetition maximum of each exercise"                                | Same; 1RM measured per exercise                                                                                               |
| Clavicular: concentric 45° incline > flat                             | "During the concentric phase … clavicular head was more excited in IBP … compared to all other exercises"     | 94.3 % (IBP) vs 83.7 % (BP); Table 1 concentric BP–IBP −10.4 % (−18.4/−2.4) \*                                                |
| Clavicular: eccentric flat > every other exercise, including incline  | "with the exception of the greater … excitation in the clavicular head in BP compared to all other exercises" | 62.2 % vs 31.1 %; Table 1 eccentric BP–IBP 31.0 % (26.4/35.7) \*, BP–DBP and BP–CP also \*; Discussion says the same in words |
| Exercise × phase interaction p = 0.001 (clavicular)                   | —                                                                                                             | Results paragraph before Table 1                                                                                              |
| Sternocostal: concentric flat > incline                               | "more excited (d: 2.42/9.92) compared to IBP"                                                                 | 80.5 % vs 61.1 %; Table 2 concentric BP–IBP 19.4 % (16.7/22.0) \*                                                             |
| Sternocostal: eccentric "similar pattern", flat > incline significant | "Muscle excitation during the eccentric phase followed a similar pattern"                                     | 35.7 % vs 27.3 %; Table 2 eccentric BP–IBP 8.4 % (2.0/14.8) \*                                                                |

Every phase statement in the revised locator, the §5 row, §7.1 ("flat > 45°, both phases"),
§7.2 (new "Phase-dependent" row; Coratella removed from "Rise reported"), the §7.2 added
sentence, the two new Appendix B G0288 rows and the A.2 `certaintyChanges` text is entailed.
I agree with the handoff's caution about Table signs: the printed "column – row" legend does not
match the signs (BP row, IBP column is printed −10.4 % where IBP is higher), so only directions
and significance marks should be used. The revised text does exactly that.

**Against R1 §3.4:**

1. The locator states the concentric clavicular rise, the eccentric clavicular reversal "than in
   every other exercise, including the 45-degree incline", and the sternocostal flat-over-incline
   concentric result with the eccentric phase "following a similar pattern". It keeps
   "direction only" and cites both the abstract and the manuscript. **Met.**
2. §7.2 shows Coratella as phase-dependent, not under "Rise reported". **Met.**
3. A.2 mentions the Coratella correction. **Met.**

Role `supports` / `partially-direct` is unchanged, as R1 allowed. The statement, plain language
and grading need no change. The reversal supports "clavicular activation does not rise
consistently".

---

## 3. Related Minors (decision 3)

All abstracts below are from the PubMed efetch batch fetched by this review.

| ID   | Change                                                                                                                                         | Source check                                                                                                                                                                                                                                                                    | Result     |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| m-1  | Lauver locator adds "lower-pectoralis activation greater at -15, 0 and 30 degrees than at 45 degrees over the complete concentric contraction" | Abstract 25799093: lower pectoralis greater at −15° (100.4 %), 30° (86.6 %) and horizontal (100.1 %) than 45° (71.9 % MVIC) "for the whole concentric contraction". Exact                                                                                                       | **ACCEPT** |
| m-2  | Albarello locator states the within-condition, between-head contrast; `supportStrength` `direct` → `partially-direct`; role stays `supports`   | Abstract 36334406: on the incline "greater for the clavicular head than the sternocostal head (P < 0.001), and the opposite was observed during the flat bench press (P < 0.001)". No between-condition comparison of either head is reported. Grading and wording are accurate | **ACCEPT** |
| m-3  | Trebs: "no increase from 44 to 56 degrees" → "no significant 44-versus-56-degree clavicular difference reported"                               | Abstract 20512064 lists clavicular 44° > 0° (p = 0.010), 56° > 0° (p = 0.013) and 44° > 28° (p = 0.003), and no 44-vs-56 clavicular p-value. The new wording claims only what is reported                                                                                       | **ACCEPT** |
| m-5  | C1: "best" → "largest"                                                                                                                         | Matches the statement's own "largest single study" (Rodríguez-Ridao, n = 30) and makes no quality claim                                                                                                                                                                         | **ACCEPT** |
| m-9  | Coratella read from the lawful AIR Unimi accepted manuscript                                                                                   | Repository record and bytes verified (§2). The production source record already lists `urls.primary` `http://hdl.handle.net/2434/670735` and `full-text-open`, so the synthesis is now consistent with it                                                                       | **ACCEPT** |
| m-11 | Luczak hash `ce67550eae2c7738` → `ce67550eae2c773b`                                                                                            | My PMC4590897 efetch: 61,890 bytes, SHA-256 `ce67550eae2c773b…`                                                                                                                                                                                                                 | **ACCEPT** |

---

## 4. M1 metadata proposal, Appendix C (decision 5)

### 4.1 Identifiers and authors

Fetched by this review on 2026-10-16, 11:32Z:

| Request                                                                                                                                    | Bytes  | SHA-256 (first 16) | Matches Research |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ------------------ | ---------------- |
| `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=31397215,25799093,36334406,20512064,26464884,33049982&retmode=xml` | 57,429 | `6205afa5cf301094` | yes              |
| `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=PMC4590897`                                                           | 61,890 | `ce67550eae2c773b` | yes              |
| `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=PMC4234661`                                                           | 82,560 | `5f2f7a008c073ae1` | yes              |
| `https://api.crossref.org/works/10.1155/2013/612650`                                                                                       | 3,961  | `5469e26583fc1325` | yes              |
| `https://pmc.ncbi.nlm.nih.gov/tools/idconv/api/v1/articles/?ids=26464884,25401965&format=json`                                             | 491    | `928638cbf6c7ce51` | content yes\*    |
| `https://air.unimi.it/handle/2434/670735`                                                                                                  | 67,935 | `fe83e2011382c324` | yes              |

\*The converter body embeds a `response-date`, so the hash differs per request; the records are
identical: 26464884 → PMC4590897, DOI `10.1155/2013/612650`; 25401965 → PMC4234661, DOI
`10.1371/journal.pone.0113339`.

Confirmed: PubMed 26464884 lists PMC4590897 and DOI `10.1155/2013/612650` and authors Luczak
Joshua, Bosak Andy, Riemann Bryan L. Crossref gives the same three names with ORCIDs
0000-0002-5252-6253, 0000-0003-0733-7506 and 0000-0003-1850-0372. PMC4234661 is the unrelated
PLoS ONE electrolarynx article. The proposed `["Luczak", "Bosak", "Riemann"]` and
`"PMC4590897"` are exact. Surnames only matches the production convention.

### 4.2 Field paths and current values

Read at `b32236e` (unchanged since `fe83f53`):

- `research/extractions/SBLA-009-source-extractions.json`, `extractions[83]` (`X-G1955`):
  `sourceSchemaFields.authors` and `sourceSchemaFields.identifiers.pmcid` hold the wrong values
  exactly as C.2 states. The C.3 diff lines match the file's indentation byte for byte. The
  `ladder-outcome-full-text-obtained` step carries the 4234661 URL in `url` and `verbatim`.
  `ladder-3-repository` logs PMC4590897 at 151,516 bytes.
- `research/screening/SBLA-009-screening-flow.json`, `records[1953]` (PMID 26464884):
  `acquisition.fullTextSource` and the outcome step in `acquisition.ladderStepsTried` carry the
  4234661 URL, as C.2 states.
- A whole-tree search finds `4234661` in only those five places plus
  `content/sources/source-pmid-26464884.json` `identifiers.pmcid`. `"Bailey"` appears only in
  the extraction and that source record. C.2 is complete.
- The proposed pointer `https://www.ncbi.nlm.nih.gov/pmc/articles/4590897` is the form that
  record's own `ladder-3-repository` step and 4 of the 12 PMC `fullTextSource` values in the
  flow use. It resolves today (HTTP 200 via redirect to
  `https://pmc.ncbi.nlm.nih.gov/articles/PMC4590897/`). Acceptable as written.

### 4.3 Downstream records

`scripts/content/promote-sbla-009.mjs` spreads `sourceSchemaFields` into the source record, so
`authors`, `identifiers` and `quality` flow straight through. In a scratch clone at `b32236e` I
applied the C.3 edits and the C.3 item 1 pointer, then ran `content:slice:promote` and
`graph:compile`:

- **M1 only:** exactly `authors` and `identifiers.pmcid` change in
  `content/sources/source-pmid-26464884.json`, and only that node's `recordChecksum` changes in
  `public/data/evidence-graph.v1.json` (`5aa81257…` → `decc1de6…`).
- **With the `quality.notes[1]` item:** the source record additionally changes only that note.
- In both variants `content:slice:check` (94), `validate:content` (95), `validate:graph`
  (94 nodes, 120 edges) and `validate:research` passed, exit 0.

C.4's downstream list and its "Not changed" list are exact.

### 4.4 Receipts

The proposal changes current-pointer fields and leaves the dated 2026-09-13 receipts' `verbatim`
text intact. That is the truthful treatment. It also leaves any change to the outcome step's
`url` to the extraction revision and its reviewer, visibly. **This review does not authorise
that `url` change**; it remains that revision's decision. See n-1 for the two other
contradicted receipts.

### 4.5 Separable `quality.notes[1]`: ACCEPT

The current note says the clavicular result "holds in the eccentric phase". PMC4590897 contradicts
it:

- Results 3.4: eccentric BP < IP, P < 0.001; concentric BP < IP, P = 0.001.
- Table 3: clavicular incline marked "\* Significantly greater than bench press" in both phases.
- The abstract's sentence that "activation during the bench press concentric phase promoted
  significantly greater activation than the incline press" does not match Results 3.4 or
  Table 3.

The proposed replacement text is entailed word for word. Without it, the published source record
would contradict the claim's accepted R5 locator. Accepted on its own merits, independent of M1.

---

## 5. Remaining deferrals (decision 6): PASS

| ID   | Disposition                        | Assessment                                                                                                                                                                                                                       |
| ---- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| m-4  | Deferred, next claim revision      | Acceptable. Roles are inherited, the statement is unchanged and the evidence view still discloses `mixed`. No contrary result is hidden                                                                                          |
| m-6  | Deferred, SBLA-018 Wave 1 chest    | Acceptable. Every secondary description points toward the claim (R1 §5.3). No new search was in scope                                                                                                                            |
| m-7  | Recorded                           | Acceptable. This revision's receipts carry full request URLs; the 2026-10-14 Q5 receipt cannot be repaired without rerunning it. Its count reproduces                                                                            |
| m-8  | Deferred, next extraction revision | Acceptable. C3 already corrects the claim-facing Saeterbakken text. Recommended, not required: the coordinator may route m-8 (X-G0135) into the same Research extraction revision that applies M1, since both edit the same file |
| m-10 | Applied in `3784040`               | Verified (§1.1)                                                                                                                                                                                                                  |
| m-12 | Deferred, SBLA-017                 | Acceptable. Systemic source-policy question                                                                                                                                                                                      |
| m-13 | Recorded                           | Acceptable. Completeness only                                                                                                                                                                                                    |
| U3   | Deferred, later claim revision     | Acceptable. Tier is full pipeline either way                                                                                                                                                                                     |
| R8   | Smith-machine wording not applied  | Acceptable. It was optional and is not verifiable from the Trebs abstract                                                                                                                                                        |

---

## 6. Accepted edits, exactly

**Accepted for subsequent Research application (Appendix A):** the revised A.1 diff, SHA-256
`e0c3eff54c2a3fafcc1d0545860e9a56164d21e6a96581cdd671c6bd13f20a1a`, as a whole: R1, R2, R3, R4,
R5, R6 (Trebs with m-3; Coratella as revised for I-1), R7, R8, C1 (with m-5), C2, C3, m-1
(Lauver) and m-2 (Albarello locator and `supportStrength`). Applying it to the base file must
yield SHA-256 `5c7a0fd27c83229e5ff54cfc737af32b835dd4fc2ef7e49fdf4dcc7fd5ae23a8`. Also accepted:
the A.2 `remediationLog` entry in substance, with `reviewedReport` naming this report and its
commit; the optional A.3 phrase; and deletion of `content/sources/source-pmid-39764299.json`
in the same integration as A.1, under the conditions in R1 §6.

**Accepted for a Research-authored extraction revision (Appendix C):**

1. `X-G1955` `sourceSchemaFields.authors` → `["Luczak", "Bosak", "Riemann"]`.
2. `X-G1955` `sourceSchemaFields.identifiers.pmcid` → `"PMC4590897"`.
3. Screening record PMID 26464884 `acquisition.fullTextSource` →
   `https://www.ncbi.nlm.nih.gov/pmc/articles/4590897`.
4. A revision note per C.3 item 2 (n-1 recommends extending it to the idconv and ladder-2
   receipts).
5. `X-G1955` `sourceSchemaFields.quality.notes[1]` → the exact replacement text in C.3.

**Not accepted or authorised by this review:** rewriting any receipt's `verbatim` text; any
change to a receipt `url`; any other extraction, screening or source-record field (including
M2–M6 and m-8 content); and any change to the A.1 text beyond the hash above. Any such change
needs its own review.

Routing after this PASS is for the coordinator: who applies A.1 to
`content-drafts/syntheses/SBLA-009-atomic-claims.json`, who authors the M1 extraction revision,
and the builder's promotion and lifecycle work.

---

## 7. Checks run and their real results

These checks ran on 2026-10-16 between 11:33:47Z and 11:34:08Z in this worktree, at a clean
`b32236e`, using Node.js v24.20.0 and pnpm 11.24.0 (`fnm exec --using 24.20.0`) after
`pnpm install --frozen-lockfile` ("Already up to date"). The tree was clean afterwards.

| Command                                                                                                        | Result                                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm verify`                                                                                                  | **FAIL** (exit 1) at `evidence:status`, 68 `SOURCE_STATUS_OVERDUE`. These passed before it: format, lint, `astro check` (72 files, 0 errors), unit tests (21 files, 328 tests), slice check (94), content validation (95), prose lint (0 MDX files), graph validation (94 nodes, 120 edges), research integrity |
| `pnpm evidence:status`                                                                                         | **FAIL** (exit 1), inherited: 68 `SOURCE_STATUS_OVERDUE` (67 due 2026-10-13; `source-doi-10-47206-ijsc-v1i1-39` due 2026-10-15). No other error code                                                                                                                                                            |
| `node scripts/content/validate.mjs`                                                                            | PASS: 95 records (exit 0). B1 is closed                                                                                                                                                                                                                                                                         |
| `node scripts/evidence/research-integrity.mjs`                                                                 | PASS: 1 bundle (exit 0)                                                                                                                                                                                                                                                                                         |
| `pnpm content:slice:check`                                                                                     | PASS: 94 records (exit 0)                                                                                                                                                                                                                                                                                       |
| `pnpm verify:foundation`                                                                                       | PASS (exit 0)                                                                                                                                                                                                                                                                                                   |
| `pnpm build`                                                                                                   | PASS: 1 page built (exit 0)                                                                                                                                                                                                                                                                                     |
| `pnpm exec prettier --check` on the three candidate files                                                      | PASS (exit 0)                                                                                                                                                                                                                                                                                                   |
| `node scripts/foundation/check-role-paths.mjs claude-research --base f65ca37eed2c050c5beb585689b57992924cbd78` | PASS: 4 changed paths allowed (exit 0). Run from this worktree, not a trusted checkout                                                                                                                                                                                                                          |

**Scratch simulations (investigation only, not acceptance evidence).** These ran in a
`git clone --shared` at `b32236e` under `/tmp/plan004-r2/sim`:

- **Revised A.1 applied, retracted source record removed:** prettier check passed;
  `content:slice:promote` wrote 93 records; `graph:compile` gave 93 nodes and 119 edges;
  `content:slice:check`, `validate:content` (94), `validate:graph`, `validate:research` and
  `pnpm test` (328/328) all exited 0. The promoted claim carries `partially-direct` for
  Albarello and Coratella, so the schema accepts m-2. It still carries
  `reviewState: approved` and `review.lastReviewedAt: 2026-09-15` (builder matter).
- **M1 variants:** see §4.3.

**Not run:** E2E, accessibility, visual and performance suites (outside this review); any check
on an accepted PLAN-003 refresh (none exists). `lint:content-prose` checks 0 MDX files, so this
review's reading is the only check on the new wording.

**Report gate:** after committing this report, I ran
`node scripts/foundation/check-role-paths.mjs claude-review --base b32236e7739b5c2e492f8d2df1220a3d718a7341 --allowed-path reviews/evidence/PLAN-004-r2.md`.
Its result is recorded in the coordinator message for this task, because an append-only report
cannot contain the result of a check on its own commit. The coordinator repeats the check from a
trusted checkout.

---

## 8. Round status

Tier E rounds stop here. There are zero unresolved Critical or Important science findings. n-1
is a nonblocking Minor with a named destination and impact: without it, two contradicted dated
receipts stay unannotated in research history. They are not rendered publicly. No further review
round is required unless a new named material risk arises, or unless the applied text differs
from §6.

No candidate repair, source or code edit, extraction change, promotion, source deletion, merge
or publication was performed by this review.
