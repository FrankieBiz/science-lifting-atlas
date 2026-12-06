# Evidence review: PLAN-004 retraction decision, round 1

**Task:** PLAN-004 evidence review R1, the Tier E independent review of the PLAN-004 retraction
decision for `source-pmid-39764299` (DOI `10.1589/jpts.37.48`) and the proposed revision of
`claim-bench-press-inclination-shifts-regional-activation`.
**Reviewer role:** Claude Review, account B as assigned by the dispatch brief
(`docs/runbooks/website-rescue/12-retraction-evidence-review.md`). Account identity cannot be
machine-verified from inside the session. This session did not author, remediate or contribute to
any PLAN-004 research artifact. It received no authoring-role reasoning beyond the committed
candidate, the committed base artifacts and the coordination ledger.
**Model:** Claude Opus 5.5.
**Review date:** 2026-10-14.
**Reviewer worktree:** `/home/frankbiz/orca/workspaces/science-lifting-atlas/retraction-evidence-review`
**Reviewer branch:** `claude-review/PLAN-004-r1`
**Reviewer write path:** `reviews/evidence/PLAN-004-r1.md`, the sole permitted path. No other
repository file was created, edited, staged or committed. All fetched sources, searches and
simulations were held outside the repository under `/tmp/plan004-review/`.

**Reviewed candidate commit:** `f65ca37eed2c050c5beb585689b57992924cbd78` _(immutable)_
**Candidate base:** `fe83f53101448395b44c8b1cec624169e0b0377a`. The candidate adds exactly two
files.
**Coordination claim:** row "PLAN-004 evidence review R1 (prepared)" in
`docs/runbooks/current-work.md` on `FrankieBiz/website-ugly-audit-handoffs` at `86ac190`, verified
with `git show`. It claims exactly `reviews/evidence/PLAN-004-r1.md` at base `f65ca37`.

**Decision packet actually reviewed:** `research/packets/PLAN-004-retraction-decision.md` at
`f65ca37`, SHA-256 `a91924eee1e44250324f3c6ca9668da21f6fbb50004c5497e0fc2b503609a294`, git blob
`3fee9d362e7b27a8be3cff7140d97153ac2c2c8f`, 536 lines.
**Handoff reviewed:** `research/packets/PLAN-004-handoff.md` at `f65ca37`, SHA-256
`b49d889b85b1cd33a78d6ddafda98a9da0bdff7989ab088ce2274e8a47084f46`.

Before reusing this scientific verdict after the B1 relocation, the coordinator must prove that
the relocated file has byte-identical content (same SHA-256 and git blob). Any edited proposal,
including the repair required by I-1 below, needs its own review round.

---

## 0. Verdict

**Scientific verdict: FAIL. 0 Critical, 1 Important, 13 Minor.**

**Overall integration status: BLOCKED.** This is separate from the science verdict. The other
blockers are:

- **B1:** packaging.
- **Inherited source freshness:** 67 overdue sources pending the PLAN-003 refresh.
- **Lifecycle stamping:** the Tier P builder must handle it.
- The builder's own full verification.

This report does not declare the baseline green, and no part of it is acceptance of code.

The disposition is right, and most of the proposal is right:

- **REVISE is the correct disposition.** Retain-with-links would leave text resting on a
  retracted study. Block would discard a statement that the remaining sources still carry.
- The retraction is authoritative and quoted exactly.
- The reverse dependencies are complete.
- Every proposed scientific change except the Coratella locator is entailed by its source.
- The packet does not use EMG as hypertrophy evidence and does not turn non-significance into
  equivalence.
- Certainty `low`, direction `mixed`, applicability `partially-direct` and magnitude
  `not-estimable` all hold after the exclusion.

The one blocking defect is in a hunk the packet rewrote and declared verified. The proposed
Coratella locator (part of R6) states an unqualified clavicular increase on the 45° incline. The
cited abstract limits that increase to the concentric phase. In the eccentric phase the same
abstract reports the opposite: greater clavicular excitation on the flat bench than in every
other exercise. The author's own manuscript confirms the reversal in its numbers.

This is the same phase-specific defect the packet makes a required fix for Luczak (R5). Left as
written, it would put a one-directional clavicular result into the claim's evidence view while
the same cited passage reports a contrary result. The master plan prohibits hiding contradictory
results (§2.2, §10.6).

The repair is one locator string and one row of packet §7.2. It changes no statement, plain
language, grade or disposition. Once repaired, the reversal _strengthens_ the claim's own words,
"clavicular activation does not rise consistently".

### 0.1 Findings table

| ID   | Severity  | Where                                               | Finding                                                                                                                                                                                                                                                                   | Required action                                                                                                                          |
| ---- | --------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| I-1  | Important | Appendix A.1, R6 Coratella hunk; §5 row G0288; §7.2 | The locator asserts a clavicular increase on the incline without its phase. The cited abstract restricts it to the concentric phase and reports greater clavicular excitation on the **flat** bench in the eccentric phase. §7.2 counts Coratella only as "rise reported" | Research rewrites the Coratella locator and the §7.2 row (exact required content in §3.4). Then one review round on the changed proposal |
| m-1  | Minor     | Lauver link (unchanged); §7.1                       | §7.1 counts Lauver among the four sternocostal supporters, but its locator carries only the upper-pectoralis null. The lower-pectoralis result sits only in Appendix B                                                                                                    | Recommended: add the Appendix B G1872 fact to the Lauver locator, as R6 does for Trebs and Coratella                                     |
| m-2  | Minor     | Albarello link (U4)                                 | The locator is readable as a between-condition result, but the abstract reports within-condition, between-head contrasts. `direct` overstates support for "sternocostal activation falls"                                                                                 | Recommended: locator "within each condition, between heads"; `supportStrength: partially-direct`                                         |
| m-3  | Minor     | Trebs locator (R6 keeps it)                         | "no increase from 44 to 56 degrees" infers absence from the abstract's silence and reads as equivalence                                                                                                                                                                   | Recommended: "no significant 44-versus-56-degree clavicular difference reported"                                                         |
| m-4  | Minor     | Roles of Rodríguez-Ridao and Lauver                 | `contradicts` is inherited from the pre-I-13 monotonic statement. After R7, Rodríguez-Ridao's locator supports both halves of the current statement                                                                                                                       | Next claim revision: reconsider roles against the current statement                                                                      |
| m-5  | Minor     | C1 wording                                          | "the best single study" makes a quality claim the record does not establish (some-concerns risk of bias); the statement says "largest"                                                                                                                                    | Recommended: "the largest single study"                                                                                                  |
| m-6  | Minor     | §6 contradiction search                             | No backward citation chaining. Barnett 1995, Glass & Armstrong 1997 (JSCR, not PubMed-indexed) and Costa Crispiniano 2016 (pooled in the meta-analysis) were never screened                                                                                               | Nonblocking here (see §3.6); SBLA-018 Wave 1 chest search adds chaining                                                                  |
| m-7  | Minor     | §6 Q5 receipt                                       | Europe PMC request parameters are not recorded, so the response hash cannot be reproduced. The count (102) reproduces                                                                                                                                                     | Record full request URLs in future receipts                                                                                              |
| m-8  | Minor     | X-G0135 (Saeterbakken) extraction                   | Quality note "Whole-muscle pectoralis major sampling, not portion-resolved" is contradicted by Methods, Results "Bench positions" and Discussion. The packet's C3 is right but records no M-finding                                                                       | Next extraction revision                                                                                                                 |
| m-9  | Minor     | §5 G0288 access; U1                                 | The packet reads Coratella as abstract-only. A lawful green author manuscript is in the AIR Unimi repository (handle 2434/670735). X-G0288 calls the abstract "truncated", but PubMed holds it whole                                                                      | Use the repository copy in the I-1 repair                                                                                                |
| m-10 | Minor     | Handoff, checks table                               | `pnpm evidence:status` on this candidate also fails on B1 (`RECORD_EXTENSION_UNSUPPORTED`), not only on the 67 inherited overdue sources                                                                                                                                  | Correct in the B1 packaging handoff update                                                                                               |
| m-11 | Minor     | §5 Luczak hash                                      | Recorded `ce67550eae2c7738`; the actual response is `ce67550eae2c773b…`                                                                                                                                                                                                   | Typo; correct when the packet is next edited                                                                                             |
| m-12 | Minor     | §8 M3                                               | Truncation to six authors is systemic (15 of 64 PMID records), not specific to `source-pmid-32922646`                                                                                                                                                                     | Reframe M3 as a source-policy question for SBLA-017                                                                                      |
| m-13 | Minor     | §4 reverse-dependency table                         | Omits non-dependent mentions: search receipts, the Arseneault record's `projectSummary`, appraisals L-A5, SBLA-009 r2/r3, SBLA-011 r1/r3/r4. None needs a change                                                                                                          | Completeness only                                                                                                                        |

### 0.2 Per-criterion verdicts (handoff "Required reviewer action")

| #   | Criterion                    | Verdict  | Basis                                                                                                                                                                       |
| --- | ---------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Notice                       | **PASS** | Seven records across Crossref, PubMed, PMC and J-STAGE agree; quotation exact; no inference beyond "ethical concerns" (§2)                                                  |
| 2   | Reverse dependencies         | **PASS** | Independent tree search at `fe83f53` and `adef125`. Every live dependency is listed. The unlisted mentions are historical or narrative (m-13)                               |
| 3   | Entailment after exclusion   | **FAIL** | I-1 (Coratella). All other proposed locators are entailed, including Luczak, Rodríguez-Ridao Table 2, Trebs, meta-analysis Table 3, Saeterbakken and Arseneault (§3)        |
| 4   | Statement and plain language | **PASS** | Both halves are carried by remaining sources at `low`/`mixed`. C1 introduces no equivalence. Nothing rests on the retracted source or on EMG-as-hypertrophy (§4)            |
| 5   | Qualifiers and scope         | **PASS** | Deleting qualifier 5 and the population phrase is necessary and sufficient. R7 and R8 are accurate. C2 is accurate (§4.3)                                                   |
| 6   | Contradiction search         | **PASS** | Q1–Q4 reproduce byte for byte and Q5 by count. My six further queries find nothing that changes the claim. Christian 2023 non-linkage holds. Adequacy gap m-6 recorded (§5) |
| 7   | Disposition                  | **PASS** | REVISE is correct. C1, C2 and C3 accepted (C1 with m-5 recommended) (§6)                                                                                                    |
| 8   | Metadata findings            | **PASS** | M1 confirmed exactly. Important as a publication blocker for the source record and for any page rendering this claim's evidence. No live exposure today (§7)                |

---

## 1. Scope, method and limits

**Read:**

- **Contract:** `AGENTS.md`; `docs/runbooks/operating-policy.json`; ADR 0007 D1–D4.
- **Master plan:** §2.2, §9.3–§9.11, §10.6–§10.8 and §13.4–§13.5. These are the sections that
  govern evidence, retraction, rendering and review. I did not reread the whole 1,880-line plan.
- **Ledger and brief:** the ledger at `86ac190`; the dispatch brief.
- **Candidate:** both candidate files in full.
- **Base, at `fe83f53`:** the claim record and draft entry; the twelve linked extraction records
  plus X-G1912; appraisals §6 L-A5; the bench draft "Practical takeaway" and "Setup variables";
  `source-pmid-26464884.json`; the evidence graph node for that source; the `remediationLog`
  shape.

**Fetched independently on 2026-10-14, between about 22:33Z and 22:45Z:**

| Record                                                       | Bytes     | SHA-256 (first 16) | Same as packet |
| ------------------------------------------------------------ | --------- | ------------------ | -------------- |
| Crossref `works/10.1589/jpts.37.48`                          | 5,591     | `2456c254448481d9` | yes            |
| Crossref `works/10.1589/jpts.37.48r1`                        | 1,912     | `7195d80d2d3ca80a` | yes            |
| Crossref `works?filter=updates:10.1589/jpts.37.48`           | 1,949     | `94e029498b9f9ac2` | yes            |
| PubMed efetch 39764299, 40171178                             | 11,481    | `75e6b2cb2a5f6c3c` | yes            |
| PMC efetch PMC11957746 (notice)                              | 7,536     | `6b024f16c95a6b57` | yes            |
| J-STAGE notice PDF `jpts/37/4/37_r3/_pdf`                    | 146,751   | `b66f4eb58d8f9246` | yes            |
| J-STAGE article page `jpts/37/1/37_2024-110/_article`        | 76,367    | `ae12bd823860955f` | yes            |
| PubMed efetch, ten linked or screened PMIDs                  | 115,574   | `208c10a087242d64` | not recorded   |
| PMC efetch PMC7579505 (Rodríguez-Ridao)                      | 79,182    | `b0a85c3c3df3d863` | yes            |
| PMC efetch PMC4590897 (Luczak)                               | 61,890    | `ce67550eae2c773b` | typo (m-11)    |
| PMC efetch PMC5504579 (Saeterbakken)                         | 76,661    | `97d75692c5865842` | yes            |
| PMC efetch PMC4234661 (the wrong PMCID)                      | 82,560    | `5f2f7a008c073ae1` | not recorded   |
| PMC efetch PMC7449336 (Chaves; front matter only)            | 9,891     | `f0c535978f18e990` | same bytes     |
| MDPI meta-analysis PDF                                       | 2,295,470 | `d9f12184236f2145` | yes            |
| IUSCA Arseneault PDF                                         | 689,102   | `1a01086a81ffff22` | yes            |
| AIR Unimi Coratella author manuscript (open retrieve link)   | 512,188   | `9da6cc5a10ef01ec` | not obtained   |
| PubMed efetch, all 64 PMID-bearing production sources (POST) | 729,998   | `a84a28c40db1afc8` | yes            |

**Not obtained:**

- **Closed:** Lauver, Trebs and Christian (OpenAlex closed).
- **Behind HTTP 403 bot challenges:** Albarello (green SSRN copy 10.2139/ssrn.4146675) and
  Cabral (green Wiley `pdfdirect` copy). I did not attempt to bypass the challenges.
- **No full text:** Chaves, only PMC front matter.
- **Never fetched:** Barnett 1995, Glass & Armstrong 1997 and Costa Crispiniano 2016 (m-6).
- **Retraction Watch CSV:** not downloaded. Crossref's `updated-by` entry (source
  `retraction-watch`, record-id 69756) is the same feed.

**Runtime:** Node.js v24.20.0, pnpm 11.24.0 via `fnm exec --using 24.20.0`, after
`pnpm install --frozen-lockfile`. Results are in §8.

---

## 2. Criterion 1: notice (PASS)

Every route agrees:

- **Crossref original:** `updated-by` type `retraction`, DOI `10.1589/jpts.37.48r1`, 2025-04-01,
  source `retraction-watch`, record-id 69756. Authors Chigira, Kurihara, Saida, Takeuchi.
- **Crossref notice:** "Retraction: Comparison of muscle activities during bench press at
  different angles in beginners", vol 37(4) p r3, `update-to` the original.
- **Crossref updates filter:** exactly one updating work.
- **PubMed 39764299:** publication types `Journal Article`, `Retracted Publication`;
  `RetractionIn` 40171178.
- **PubMed 40171178:** `Retraction Notice`; `RetractionOf` 39764299; entrez 2025-04-02.
- **PMC11957746:** `related-article` `retracted-article` → PMC11700571; CC BY-NC-ND 4.0.
- **J-STAGE article page:** "Date of correction: April 01, 2025 / Reason for correction:
  Retraction".

The operative text is identical in PMC and in the J-STAGE PDF: "This article has been retracted
due to ethical concerns. In accordance with policies and procedures governing academic
publication we concluded that the above-mentioned article published in J. Phys. Ther. Sci. be
retracted."

The packet quotes this exactly. It infers nothing about the nature of the concerns or about the
data, and it correctly notes that master plan §9.7 blocks the source whatever the reason.

The identifiers DOI, PMID 39764299, PMCID PMC11700571 and the title agree across all routes.
M2 is confirmed: the production record and X-G1928 name Ohya, Nakamura and Kimura, which is
wrong.

---

## 3. Criterion 3: entailment after exclusion (FAIL on I-1)

### 3.1 Luczak 2013, R5: ACCEPT

The PMC4590897 full text supports R5:

- **Results 3.4 (clavicular head):** concentric BP < IP (P = 0.001) and eccentric BP < IP
  (P < 0.001). The clavicular head is greater on the 45° incline in **both** phases.
- **Results 3.3 (sternocostal head):** no significant BP-vs-IP difference, P = 0.779 and
  P = 0.229.
- **Table 3:** marks clavicular incline with "∗ significantly greater than bench press" in both
  phases. Sternal incline carries no ∗.
- **Methods 2.3:** 4.5 kg dumbbells.
- **The abstract** says that in the concentric phase the bench press "promoted significantly
  greater activation than the incline press". Results 3.4 and Table 3 contradict this, so the
  packet's finding that the old locator misstates the source is right.

One nuance, not a defect: §3.3 of the paper names the eccentric phase for P = 0.779, but its
"Similarly" sentence with P = 0.229 names no phase. Assigning 0.229 to the concentric phase is
the only coherent reading, and Table 3 agrees.

### 3.2 Rodríguez-Ridao 2020, R7 locator and qualifier 2: ACCEPT

Verified against PMC7579505:

- **Table 2, upper portion (PMUP):** 0° vs 15°, 30°, 45° and 60° gives p = 0.977, 0.688, 1.000
  and 0.002.
- **Table 2, middle (PMMP) and lower (PMLP) portions:** every pair p ≤ 0.016. The largest value
  is PMLP 45° vs 60°, p = 0.016.
- **Results text:** the authors' own wording supports R7 directly. The upper portion increased at
  15° and 30° "(p > 0.05)", and the middle and lower portions "presented lower EMG activity, with
  significant statistical differences when the bench inclination was increased".
- **Discussion:** "when we compared the EMG activity of the upper portion … at … 0° and 45°, we
  did not find any significant differences".
- **Table 1:** 1RM was measured at each inclination, from 81.4 kg at 0° to 52.2 kg at 60°.
- **Methods:** 60 % 1RM.

The new qualifier 2 sentence says "That peak is the highest mean, not a significant gain". It
correctly avoids claiming the angles are equivalent.

### 3.3 Trebs 2010, R6 Trebs part: ACCEPT (m-3 recommended)

The PubMed abstract reports the following for the sternocostal head:

- 0° > 28° (p = 0.013)
- 0° > 44° (p = 0.018)
- 0° > 56° (p = 0.001)
- 28° > 56° (p = 0.003)
- 44° > 56° (p = 0.001)

The load was 70 % of each angle's own 1RM. The R6 Trebs text is entailed.

The retained phrase "no increase from 44 to 56 degrees" comes from the abstract's silence: no
44-vs-56 clavicular p-value is listed. The phrase should say "no significant … difference
reported" (m-3).

### 3.4 Coratella 2019/2020, R6 Coratella part: REJECT as written (I-1)

**Proposed locator:** "Abstract, Results (clavicular head more excited on the 45-degree inclined
bench press; sternocostal head more excited on the horizontal than on the inclined bench press in
the concentric phase; direction only)".

**What the cited abstract (PubMed 31397215) says:**

- "During the concentric phase, [d effect size: 2.78/7.80] clavicular head was more excited in
  IBP …"
- "The sternocostal head was similarly excited in DBP vs. BP and BP vs. CP and more excited (d:
  2.42/9.92) compared to IBP."
- "Muscle excitation during the eccentric phase followed a similar pattern, with the exception of
  the greater (d: 3.89/11.32) excitation in the clavicular head in BP compared to all other
  exercises."

**What the author manuscript adds (AIR Unimi; the Results paragraph before Table 1):** normalized
clavicular RMS of 83.7 % (BP) vs 94.3 % (IBP) concentric, but 62.2 % vs 31.1 % eccentric. The
2023 meta-analysis's per-study data table transcribes the same eccentric values (62.2 vs 31.1,
marked significant).

**Defect:** the proposed clavicular clause has no phase. The phrase "in the concentric phase"
attaches only to the sternocostal clause, so the reader infers a whole-repetition clavicular
increase. The same cited passage reports the opposite direction for the eccentric phase. §5 calls
this row "Verified", and §7.2 lists Coratella only under "Rise reported".

**Why Important:**

- The packet makes the same error class required for Luczak (R5).
- The handoff's criterion 3 requires every proposed locator to be entailed.
- Master plan §2.2 and §10.6 forbid leaving a contrary result out of the evidence record.

**Required repair, for Research to author:**

1. The Coratella locator must state three things. First, the clavicular head was more excited on
   the 45° incline than the flat bench in the **concentric** phase. Second, in the **eccentric**
   phase it was more excited on the flat bench than in every other exercise, including the
   incline. Third, the sternocostal head was more excited on the flat bench than the incline in
   the concentric phase, with the eccentric phase following "a similar pattern". Keep "direction
   only". The access basis may cite the abstract or the author manuscript (m-9).
2. Packet §7.2 must show Coratella as phase-dependent: a concentric rise and an eccentric
   reversal. It must not appear only under "Rise reported".
3. The `remediationLog` text (A.2) should mention the Coratella correction.

**Unchanged by the repair:**

- Role `supports` / `partially-direct` can stay. Coratella still supports half A in both phases,
  and its clavicular phase split is evidence _for_ half B.
- The statement, plain language, certainty and direction need no change.

### 3.5 Meta-analysis (López-Vivancos 2023): ACCEPT (locator unchanged)

**Table 3, Horizontal vs. inclined:**

| Portion    | SMD  | 95 % CI     | I²   | t    | p     |
| ---------- | ---- | ----------- | ---- | ---- | ----- |
| Sternal    | 1.80 | 0.40; 3.19  | 87.6 | 2.87 | 0.017 |
| Clavicular | 0.36 | −3.03; 3.74 | 92.6 | 0.26 | 0.81  |

The Results text names "four studies … [35,50,53,65]". References 50, 53 and 65 are Coratella,
Lauver and Albarello. The per-study table labels the Lauver rows "Cayot et al. 2016", so the
packet's independence note is correct.

**Additional appraisal note:** the per-study table gives Albarello as n = 30, age 28.7, 60 % RM.
The PubMed abstract reports 13 men. This is a further transcription concern about the pooled
input. It supports the existing "neither pooled value is a precise estimate" and changes nothing.

### 3.6 Saeterbakken 2017, C3: ACCEPT

PMC5504579 supports C3:

- **Methods:** places electrodes over the clavicular and sternocostal parts.
- **Results, "Bench positions":** "Similar EMG activation in the PM (clavicular and sternocostal
  part), PD and LD in all three bench conditions … (p = 0.105–1.000)".
- **Discussion:** "Similar levels of activity in the PM (sternocostal and clavicular parts)".
- **Procedures:** +25° incline and −25° decline; 6RM in twelve national- and international-level
  athletes.

C3 states the shared p-range accurately. X-G0135's "not portion-resolved" note is wrong (m-8).

### 3.7 Arseneault 2021: ACCEPT (locator unchanged)

The publisher PDF bytes are identical to the SBLA-009 hash. It contains:

- **Discussion:** "the present study showed no significant difference in activation of the
  sternocostal head between the three inclinations in both close and wide pronated grips".
- **Discussion:** "No significant difference (p=1.000) was observed between the decline and the
  horizontal positions when using a wide grip".
- **Practical Application points 1 and 2:** as quoted in the locator.
- **Methods, Subjects:** 13 men, one "forced to leave the study for medical reasons".

An observation that needs no change: the same Discussion reports that "the wide horizontal grip
improves the recruitment of the abdominal head compared to all inclined positions". That is a
matched wide-pronated-grip decrease in the lowest head on the incline. So Arseneault is a
sternocostal-head null but not a whole-lower-chest null, and the nuance runs toward half A.

### 3.8 Unchanged abstract-only links: verified

- **Lauver 2016:** no upper-pectoralis difference over the whole concentric contraction. 26–50 %
  window differences at 30° and 45°. Lower pectoralis greater at −15°, 0° and 30° than at 45°.
- **Albarello 2022:** within-condition, between-head P < 0.001 on both benches (m-2).
- **Cabral 2022:** the authors attribute contradictory findings to non-physiological EMG sources.
  Barycentre shifted toward the clavicular region at 45° (p < 0.001). n = 8.
- **Chaves 2020:** second intercostal space, incline vs horizontal 0.62 cm (0.23, 1.0),
  p = 0.003.

---

## 4. Criteria 4 and 5: statement, plain language, qualifiers, scope (PASS)

### 4.1 After the exclusion, with I-1 applied

| Statement half                           | Evidence for it                                                                                                                                                                                                                                | Evidence against or null                                                                                |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| A: sternocostal falls                    | Rodríguez-Ridao (all middle and lower pairs significant); Trebs (0° > 28°, 44°, 56°); Coratella (concentric, eccentric similar); Lauver (45° only); meta-analysis pooled p = 0.017 (not independent); Albarello and Cabral distribution shifts | Saeterbakken (+25°); Luczak (45°, light dumbbells); Arseneault sternocostal head (+30°)                 |
| B: clavicular does not rise consistently | Rodríguez-Ridao (0° vs 15°, 30°, 45° non-significant); Lauver (whole concentric null); Saeterbakken; Arseneault (wide pronated); meta-analysis p = 0.81; **Coratella eccentric reversal**                                                      | Trebs (44° and 56° > 0°); Coratella concentric; Luczak (both phases); Albarello and Cabral distribution |

**Half A** remains the more consistent finding. It rests on three independent primary studies
with significant flat-over-incline differences at every tested angle, a fourth at 45° only, and a
non-independent pooled estimate, against three nulls. The retracted study (n = 15, high risk of
bias, load fixed at 50 % of the 0° 1RM) was an agreeing voice and carried nothing unique.

The unhedged "falls" in the statement is pre-existing and was accepted in SBLA-009 R4. Read with
qualifier 1 ("not universal") and the mandatory mixed-evidence disclosure, it remains defensible
at `low`. Research may hedge it in a future revision, but this incident does not require it.

**Half B** is better supported after the review than the packet states, because Coratella's
eccentric reversal adds a second-phase contrary result.

### 4.2 Plain language and certainty

**C1 is entailed:** "found upper-chest activity highest around 30 degrees, but not significantly
higher than on a flat bench and not rising steadily with angle". It states a lack of
significance, not equivalence. "Usually … though not in every study" matches the half A tally.
The only wording issue is "best" (m-5).

**Certainty stays `low`.** It does not drop to `very-low`, because direct within-participant
comparisons in trained adults (Rodríguez-Ridao n = 30, Trebs, Coratella) still carry half A. It
does not rise, because inconsistency, imprecision and surface-EMG indirectness are unchanged.

Direction `mixed`, applicability `partially-direct` and magnitude `not-estimable` stand.

**No EMG-as-hypertrophy:** qualifiers 6 and 8 are retained, and Chaves remains the only outcome
evidence, direction-only and site-specific.

### 4.3 Qualifiers and scope

- **R2, delete qualifier 5: ACCEPT.** Its only source is the retracted study. No other qualifier
  depends on that study. Qualifier 7's range (8–30) and its "two sources" (Coratella and the
  meta-analysis) do not include it.
- **R3, delete "and one sample of training beginners": ACCEPT.** "Untrained" remains carried by
  Luczak's novices (EMG) and Chaves (training trial).
- **R8, conditions: ACCEPT.** The angles now include Saeterbakken's +25°. The loads cover
  Rodríguez-Ridao (60 %), Lauver (65 %), Trebs (70 %), Coratella (80 %), Cabral (50 and 70 %),
  Saeterbakken (6RM), Arseneault (12RM) and Luczak (4.5 kg). Optional refinement: Rodríguez-Ridao,
  Lauver (as cited by Rodríguez-Ridao) and Saeterbakken all report that Trebs used a Smith
  machine. The conditions could say "barbell, Smith-machine or dumbbell", matching packet §2.
  This cannot be verified from the Trebs abstract.
- **C2, qualifier 1: ACCEPT.** "No significant difference in either portion between flat, +25 and
  −25 degrees" (Saeterbakken) and "no significant sternal difference between the flat and
  45-degree incline press" (Luczak) are both entailed. Neither asserts equivalence.
- **Necessary and sufficient:** after R1–R4, no statement, plain-language sentence, qualifier,
  scope field or `recordIds` entry depends on `source-pmid-39764299`. I checked every field of the
  post-diff claim text for "beginner", "50 per cent of the 1RM measured at 0", G1928 and the
  source ID.

---

## 5. Criterion 6: contradiction search (PASS, with m-6 and m-7)

### 5.1 Reproduction

Q1–Q4 rerun via E-utilities `esearch` with `retmode=json` and `retmax=500` give the following.
All four are identical to the packet:

| Query | Count | SHA-256 (first 16) |
| ----- | ----- | ------------------ |
| Q1    | 14    | `3dcde380c2c75527` |
| Q2    | 3     | `9952c8fc61f5d0fa` |
| Q3    | 1     | `84b66aed7a0c8837` |
| Q4    | 13    | `614db5088c56b792` |

All 14 Q1–Q4 PMIDs are in the SBLA-009 screening flow. Q3 returns only 39764299.

Q5 (Europe PMC) returns 102 hits, matching the packet. Its hash, `3f023bf08ad6ea39` with
`pageSize=1000` and `resultType=lite`, cannot be compared because the packet records no request
parameters (m-7).

### 5.2 My own searches

All run 2026-10-14:

| ID  | Database                             | Query (abridged)                                                                                                                      | Count | Hash (first 16)    |
| --- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------------------ |
| R1  | PubMed                               | inclination terms (incline, bench angle, bench position) AND (pectoral\*, "upper chest", clavicular, sternocostal, sternal) [tiab]    | 72    | `d802506baedd4952` |
| R2  | PubMed                               | "Pectoralis Muscles"[mh] AND (Resistance Training, Weight Lifting [mh] or "bench press") AND inclination or shoulder-flexion terms    | 9     | `91d41e6c14c059a9` |
| R3  | PubMed                               | ("bench press" OR "chest press") AND (incline\* OR inclination) AND 2025 or 2026                                                      | 6     | `d951ca75f2f14636` |
| R4  | PubMed                               | (clavicular, "upper pectoralis", "upper chest") AND (hypertroph\*, "muscle thickness", regional) AND (press\*, "resistance training") | 12    | `131b2864744a1f6d` |
| R5  | Europe PMC, preprints `SRC:PPR`      | bench or chest or incline press AND inclination AND pectoral or clavicular                                                            | 1     | `9774049f2ad16fd7` |
| R6  | Europe PMC, title/abstract 2024–2026 | bench or chest press AND inclination terms                                                                                            | 9     | `0565a0724edf2454` |

**Screening:** I screened all 68 PMIDs from R1–R4 that are absent from the SBLA-009 flow by title
(efetch `039e7bdc08734357`). All are off topic: avian and fish locomotion, clavicle surgery,
supplementation trials, cardiology and similar. The one exception is **17191737** (inclined
dumbbell fly, no flat comparator, no regional split), which I excluded on its abstract. The R3 and
R6 hits already in the SBLA-009 flow include 40681852 (load-velocity in the horizontal vs incline
bench press). It has no EMG or size outcome, so it cannot bear on the claim.

The one preprint (R5) is off topic. **No record from 2024–2026 bears on regional inclination EMG
or regional growth.**

The packet's Christian 2023 decision holds: the abstract reports a single, non-regional
pectoralis site ("Lack of differentiation of muscle fibers within the PM"), so it cannot test a
two-portion claim. M6 is also confirmed: the abstract does state incline DB < decline DB,
p = 0.011.

U5 (five unscreened conference compilations) is accepted as an access limitation. Under the
SBLA-008 eligibility plan they cannot support a claim, and nothing I found suggests they hold a
contradicting full study.

### 5.3 Adequacy gap (m-6)

Neither SBLA-009 nor PLAN-004 screened three studies that the included papers repeatedly cite:

- **Barnett, Kippers & Turner 1995** (JSCR 9:222–227)
- **Glass & Armstrong 1997** (JSCR 11:163–167)
- **Costa Crispiniano 2016** (Int Arch Med, `10.3823/1897`; pooled as reference 35 in the
  meta-analysis)

The 1995–1997 JSCR volumes are not in PubMed, so title and abstract queries cannot reach them.
Master plan §9.6 names citation chaining as a primary channel.

Every secondary description I read points in the claim's direction:

- **Rodríguez-Ridao Discussion:** Barnett's clavicular increase at 40° "was not statistically
  significant", and Barnett found reduced lower-pectoral activity.
- **Saeterbakken Introduction:** Barnett and Trebs found reduced sternocostal activation on the
  incline.
- **Glass & Armstrong:** found no significant upper-pectoral difference between +30° and −15°.
- **Meta-analysis per-study table:** Costa Crispiniano's isometric 45° rows show clavicular
  44.7 vs 43.2. The two sternal rows show 39.3 vs 40 (upper sternal) and 41.4 vs 37, marked
  significant (lower sternal).

None is a candidate contradiction of either half. I therefore rate the gap nonblocking for this
incident. It is reportable, with SBLA-018 (Wave 1, chest) as the destination.

---

## 6. Criterion 7: disposition and change-by-change results (PASS)

**REVISE is right.** Retain-with-links fails because qualifier 5 and the population phrase rest
only on the retracted study, and because Luczak's old locator misstates its source. Block fails
because both halves of the statement survive on remaining sources (§4.1).

Accept and reject results, so the integrator need not interpret:

| Change                                                         | Result                                | Condition                                                                                  |
| -------------------------------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------ |
| R1 remove `source-pmid-39764299` link                          | **ACCEPT**                            | Only together with R2, R3 and R4                                                           |
| R2 delete qualifier 5                                          | **ACCEPT**                            | —                                                                                          |
| R3 delete population phrase                                    | **ACCEPT**                            | —                                                                                          |
| R4 delete `G1928` from `recordIds`                             | **ACCEPT**                            | —                                                                                          |
| R5 Luczak locator                                              | **ACCEPT** as written                 | Publication of the claim's evidence view still blocked by M1                               |
| R6 Trebs locator                                               | **ACCEPT**                            | m-3 recommended                                                                            |
| R6 Coratella locator                                           | **REJECT as written**                 | Replace per §3.4 (I-1)                                                                     |
| R7 Rodríguez-Ridao locator and qualifier 2 sentence            | **ACCEPT** as written                 | —                                                                                          |
| R8 `scope.conditions[0]`                                       | **ACCEPT** as written                 | Smith-machine wording optional                                                             |
| C1 `plainLanguage`                                             | **ACCEPT**                            | m-5 ("largest") recommended                                                                |
| C2 qualifier 1                                                 | **ACCEPT** as written                 | —                                                                                          |
| C3 Saeterbakken locator                                        | **ACCEPT** as written                 | —                                                                                          |
| A.2 `remediationLog` entry                                     | **ACCEPT** in substance               | Fill `reviewedReport` with the passing report; mention the Coratella correction            |
| A.3 bench-draft phrase                                         | **ACCEPT**, optional                  | Only with C1. The phrase exists verbatim in the draft across a line wrap                   |
| Delete `content/sources/source-pmid-39764299.json` (§9 item 3) | **ACCEPT**                            | Only in the same integration as R1–R4. No wording depends on the source after them         |
| U3 claim type `exercise-mechanics`                             | Leave for this incident               | The content fits §9.3 `acute-response` better. Retype in a later revision; tier unaffected |
| U4 Albarello grading                                           | Recommended change (m-2), nonblocking | —                                                                                          |

**Unresolved packet items:**

- **U1:** resolved for Coratella, whose author manuscript supports I-1. For the closed or blocked
  sources, the meta-analysis per-study table suggests Lauver's full text has eccentric rows (for
  example clavicular 76.4 vs 56.5 at 45°). They point toward the statement, not against it, so
  full text could add qualifiers but not overturn the claim.
- **U2:** the "required-only" minimum is acceptable only after I-1 is repaired.
- **U3:** resolved in the table above.
- **U4:** resolved in the table above.
- **U5:** resolved in §5.2.

---

## 7. Criterion 8: metadata (PASS)

### 7.1 M1 confirmed

- **Wrong PMCID:** `content/sources/source-pmid-26464884.json` and X-G1955 record PMCID
  `PMC4234661`. PMC returns "3D Simulation of an Audible Ultrasonic Electrolarynx Using Difference
  Waves" (PMID 25401965, DOI `10.1371/journal.pone.0113339`, authors Mills, Zara, Aegerter).
- **Correct identifiers:** PubMed 26464884 lists PMC4590897 and DOI `10.1155/2013/612650`.
- **Wrong authors:** the record says Luczak, Bailey, Smith, Chen. PubMed, Crossref and PMC all
  give Luczak, Bosak, Riemann.

### 7.2 Catalog-wide check

My own batch efetch of all 64 PMID-bearing production records returned the same 729,998 bytes as
the packet's. It confirms that only `source-pmid-26464884` (PMCID and authors) and
`source-pmid-39764299` (authors) carry wrong identifiers or invented authors. The two
records with no article entry are StatPearls Bookshelf records with empty author lists, which is
correct.

### 7.3 Publication consequence

No current code renders `identifiers.pmcid` or `authors`. The graph node carries only the label,
status and checksum, so nothing is exposed today.

M1 is still correctly **Important** as a publication blocker. Once source pages or claim
evidence views render identifiers, a reader following that PMCID would land on an unrelated
article, and the author list is invented. This blocks:

- the source record; and
- any page that renders this claim's evidence, because the claim links the source and R5's
  locator names PMC4590897 while the record says PMC4234661.

The correction must be Research-authored in the extraction and then re-promoted. Codex may not
silently rewrite the extraction. The claim's science is unaffected.

### 7.4 Other M-findings

- **M2, M4, M5 and M6:** agree.
- **M3:** see m-12.

---

## 8. Checks run (pinned runtime) and their real results

All checks were run on the candidate worktree at `f65ca37`, which was clean before and after.

| Command                                                                                                        | Result                                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `node scripts/foundation/check-role-paths.mjs claude-research --base fe83f53101448395b44c8b1cec624169e0b0377a` | PASS: 2 changed paths, both allowed (exit 0)                                                                                                                                                                                                                             |
| `pnpm exec prettier --check research/packets/PLAN-004-*.md`                                                    | PASS (exit 0)                                                                                                                                                                                                                                                            |
| `node scripts/evidence/research-integrity.mjs`                                                                 | PASS: 1 bundle (exit 0)                                                                                                                                                                                                                                                  |
| `pnpm content:slice:check`                                                                                     | PASS: 94 records (exit 0)                                                                                                                                                                                                                                                |
| `pnpm verify:foundation`                                                                                       | PASS (exit 0)                                                                                                                                                                                                                                                            |
| `node scripts/content/validate.mjs`                                                                            | **FAIL**: `RECORD_EXTENSION_UNSUPPORTED` for `research/packets/PLAN-004-retraction-decision.md` (B1) (exit 1)                                                                                                                                                            |
| `pnpm evidence:status`                                                                                         | **FAIL** (exit 1): the **B1** error first, then 67 `SOURCE_STATUS_OVERDUE`, all due 2026-10-13 (inherited baseline) (m-10)                                                                                                                                               |
| `pnpm verify`                                                                                                  | **FAIL** (exit 1) at `validate:content` on B1. format, lint and `astro check` (0 errors) passed; unit tests 328/328 passed; `content:slice:check` passed. Later stages were **not reached**: prose lint, graph, research, status, build, portability, foundation, assets |

**Scratch simulation (investigation only, not acceptance evidence).** I used a throwaway clone at
`f65ca37` under `/tmp/plan004-review/sim`. There I removed the packet (to step past B1),
applied the extracted A.1 diff (SHA-256 `46b227ed…`; it applies cleanly and yields valid JSON)
and deleted the source record. The results were:

| Check                   | Result              |
| ----------------------- | ------------------- |
| `content:slice:promote` | 93 records          |
| `graph:compile`         | 93 nodes, 119 edges |
| `validate:content`      | 94 records passed   |
| `validate:graph`        | passed              |
| `validate:research`     | passed              |
| `content:slice:check`   | 93 records          |
| unit tests              | 328/328             |

`lint:content-prose` passed with **0 public MDX files checked**, so no automated lint examined the
new claim wording. This review's reading is the only check on it.

The regenerated claim still carries `reviewState: approved`, `lastReviewedAt: 2026-09-15` and
`updatedAt: 2026-09-15T22:53:00Z`. That confirms packet §9 item 5: a lifecycle stamping defect
the builder must resolve under Tier P before integration. It is not a science finding.

**Not run:** E2E, accessibility, visual and performance suites (outside this review);
`evidence:status` or `pnpm verify` on a base with an accepted PLAN-003 refresh (none exists); the
packet's `/tmp/plan004/` scratch artifacts (not used).

---

## 9. Packaging blocker B1 (recorded separately; not a science finding)

`scripts/content/validate.mjs` treats `research/packets/` as a structured-record root. The
Markdown decision packet fails `pnpm verify` and `pnpm evidence:status` on this candidate.

I did not repair or relocate it. The claimed Research packaging task must:

1. move the file unchanged to `research/syntheses/PLAN-004-retraction-decision.md`; and
2. prove the moved file's SHA-256 equals
   `a91924eee1e44250324f3c6ca9668da21f6fbb50004c5497e0fc2b503609a294` (blob `3fee9d36…`).

Relocation does not authorize any scientific edit. Because I-1 requires a scientific edit, the
revised proposal will in any case need its own review round. B1 must be closed regardless, and
`pnpm verify` must pass on the integrated candidate.

---

## 10. Required repairs and routing

1. **Research, bounded remediation (Tier E): I-1.** Revise the Coratella locator and packet §7.2
   exactly as in §3.4, and update A.2. Recommended in the same pass, nonblocking: m-1, m-2, m-3
   and m-5; m-11 if the packet is edited.
2. **Research packaging (already claimed): B1.** Make a byte-identical move, then correct the
   handoff's `evidence:status` description (m-10).
3. **Research correction before any publication of `source-pmid-26464884`: M1.**
4. **Builder (Codex role, Tier P):** lifecycle stamping (packet §9 item 5); integration after an
   accepted PLAN-003 refresh; full `pnpm verify` and `pnpm evidence:status` green on the
   integrated candidate.
5. **Follow-ups, nonblocking:** m-4 and U3 at the next claim revision; m-6 and m-12 in
   SBLA-017/SBLA-018; m-8 at the next extraction revision.

Tier E rounds continue: a round-2 review of the repaired proposal is required. That round can
be bounded to the changed hunks plus a byte-identity check of everything else.

**Accepted proposed edits, verbatim, once I-1 is repaired:** R1, R2, R3, R4, R5, R6 (Trebs),
R7, R8, C1, C2 and C3, plus A.3 (optional) and the source-record deletion, under the conditions
in §6. **Rejected as written:** R6 (Coratella) only.

No promotion, source deletion, extraction repair, merge or publication was performed by this
review.
