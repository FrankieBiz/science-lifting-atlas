# PLAN-004 — Retraction decision for `source-pmid-39764299`

| Field          | Value                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| Task           | PLAN-004 retraction evidence decision (bounded evidence incident; not a section 18 queue gate)            |
| Role           | Claude Research, account A (declared by the dispatch brief; not machine-verifiable from inside a session) |
| Model          | Claude Opus 5.5                                                                                           |
| Branch         | `claude-research/PLAN-004-retraction-decision`                                                            |
| Base           | `fe83f53101448395b44c8b1cec624169e0b0377a` (accepted PLAN-002 / SBLA-011 integration)                     |
| Incident input | `adef1256268ecb795cdbbf9f2fdcbd4db8d95957` (PLAN-003 candidate; read with `git show`, not a base)         |
| Claim record   | Coordinator branch `FrankieBiz/website-ugly-audit-handoffs` at `cc1fdcb`, verified with `git show`        |
| Date           | 2026-10-14; revised 2026-10-15 after review R1 (§0)                                                       |
| Status         | **Revised proposal for independent review R2.** Nothing here is approved, promoted or published.          |
| Evidence tier  | E. Full master plan §9.8 pipeline (see §2)                                                                |

## 0. Revision after review R1

Review R1 (`reviews/evidence/PLAN-004-r1.md`, commit
`189b1475f8e5144e2181a83f81545adda71bcba2`) reviewed this packet at
`research/packets/PLAN-004-retraction-decision.md`, commit `f65ca37`, SHA-256
`a91924eee1e44250324f3c6ca9668da21f6fbb50004c5497e0fc2b503609a294`. It returned scientific
FAIL on one Important finding (I-1) and 13 Minor findings. The packet was then moved unchanged
to this path in commit `3784040142356433d0ad5622e2c3ada836319861` (same SHA-256 and git blob
`3fee9d362e7b27a8be3cff7140d97153ac2c2c8f`). Every edit below was made after that move.

This revision is bounded. It does not change the disposition (REVISE), the `statement`,
certainty `low`, direction `mixed`, applicability `partially-direct`, magnitude
`not-estimable`, or any hunk R1 accepted except where a listed finding requires it. No new
search wave was run. Sources were re-read on 2026-10-15 between about 22:20Z and 22:35Z from
the lawful routes in §5 and Appendix C.

| Finding | Change in this revision                                                                                                                                                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| I-1     | Coratella locator rewritten with its phase split (concentric clavicular rise on the 45° incline; eccentric clavicular excitation greatest on the flat bench; sternocostal flat over incline in both phases). §5 row, §7.1, §7.2, Appendix A.1, A.2, B updated |
| m-1     | Lauver locator gains the abstract's lower-pectoralis result (−15°, 0° and 30° above 45°, whole concentric contraction)                                                                                                                                        |
| m-2     | Albarello locator states the within-condition, between-head contrast; `supportStrength` `direct` → `partially-direct`. U4 resolved                                                                                                                            |
| m-3     | Trebs: "no increase from 44 to 56 degrees" → "no significant 44-versus-56-degree clavicular difference reported"                                                                                                                                              |
| m-5     | C1: "the best single study" → "the largest single study"                                                                                                                                                                                                      |
| m-9     | Coratella read from the lawful author manuscript (AIR Unimi post-print), not only the abstract                                                                                                                                                                |
| m-11    | Luczak PMC response hash typo corrected in §5                                                                                                                                                                                                                 |
| M1      | Exact metadata correction proposal for `source-pmid-26464884` in Appendix C. Nothing is applied                                                                                                                                                               |

The other Minor findings (m-4, m-6, m-7, m-8, m-10, m-12, m-13) are not changed here; their
dispositions and destinations are in `research/packets/PLAN-004-r1-remediation-handoff.md`.
Sections 1–4, 6, 9 and the rest of §7, §8 and §10 keep their original text, so some summary
counts there ("four locators", the A.1 hashes in §10) describe the original proposal. This
section and the revised Appendix A govern where they differ.

## 1. Decision

**Disposition: REVISE.** Keep `claim-bench-press-inclination-shifts-regional-activation` at
certainty `low`, direction `mixed`, applicability `partially-direct`, magnitude
`not-estimable`. Keep its `statement` word for word. Remove the retracted source link and
everything that rests only on it. Correct four locators, one qualifier, the scope, and the
plain-language sentence. The exact text is in Appendix A.

Why not **retain with corrected links**: one qualifier and part of the population scope come
only from the retracted study, so removing the link alone leaves unsupported text on the
claim. The required recheck of the remaining sources also found a locator that misstates its
source (Luczak 2013) and a qualifier that leaves out its own source's non-significant result
(Rodríguez-Ridao 2020). Neither can stay.

Why not **block or remove**: after the exclusion, each part of the statement is still
supported by remaining sources at exact locators verified in this pass (§5). The retracted
study agreed with the majority on both halves of the statement. It carried no unique angle,
load, population needed by the statement, effect size or contradiction. A new contradiction
search found no record that changes the picture (§6). Removing the claim would also remove
the bench-angle evidence that the `barbell-flat-bench-press` practical takeaway already
qualifies as "not settled".

The retraction does not change the claim's scientific direction. It does reduce the
supporting base by one high-risk-of-bias study. Re-reading the remaining base also shows the
sternocostal "usually" rests on four independent primary studies against three nulls, not
the five-against-two count used in the SBLA-009 R4 review (§7.1).

## 2. Evidence tier and stages

The claim is typed `exercise-mechanics`, but the `barbell-flat-bench-press` practical
takeaway rests on it (`content-drafts/exercises/barbell-flat-bench-press.md`, "Practical
takeaway", and `content/exercises/barbell-flat-bench-press.json` `summaryClaimIds`). It is
also comparative across bench angles. Master plan §9.8 and ADR 0007 D4 therefore require the
**full pipeline**, whatever the type label.

| §9.8 stage         | Done here                                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| 1 Scope            | Incident question below                                                                                                           |
| 2 Search           | Five saved queries, dated, with counts and response hashes (§6). The SBLA-009 wave records are reused as permitted by ADR 0007 D4 |
| 3 Acquire          | Lawful open routes only; access level per source in §5                                                                            |
| 4 Screen           | Every retrieved record screened against the SBLA-009 flow; decisions in §6                                                        |
| 5 Extract          | New locator-backed facts embedded in §5 and Appendix B; the SBLA-009 extraction is not edited                                     |
| 6 Appraise         | SBLA-009 appraisals reused; new appraisal notes in §5 and §7                                                                      |
| 7 Synthesize       | Before/after assessment, §7                                                                                                       |
| 8 Draft            | Proposed claim record, Appendix A                                                                                                 |
| 9–10 Audit, review | **Pending**: Claude Review account B                                                                                              |
| 11 Owner approval  | **Pending**                                                                                                                       |
| 12 Publish         | **Pending**: separate builder (Codex role)                                                                                        |

Scope question: _After excluding `source-pmid-39764299`, do the remaining valid sources
support the claim's statement, plain language, qualifiers, certainty, applicability and
scope, read from exact locators, with no contradicting evidence missed?_ Population: adults
doing barbell, Smith-machine or dumbbell bench and chest presses. Exposure: bench
inclination above horizontal. Comparator: horizontal bench. Outcome: acute surface EMG of the
clavicular and sternocostal pectoralis major. Muscle size appears only as the single
existing direction-only qualifier.
EMG is never treated as hypertrophy evidence (master plan §2.2).

## 3. Notice verification

Each record was fetched in this session on 2026-10-14 between 20:25Z and 20:35Z,
independently of the PLAN-003 receipts. Response bodies are kept only in the session's
scratch directory and are not committed. The hashes allow comparison.

| Check                                                                                                                 | What it shows                                                                                                                                                                           | Bytes   | SHA-256 (first 16) |
| --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------------ |
| Crossref `works/10.1589/jpts.37.48`                                                                                   | `updated-by`: type `retraction`, DOI `10.1589/jpts.37.48r1`, updated 2025-04-01, source `retraction-watch`, record-id 69756. Title, journal, vol 37(1):48–51 match                      | 5,591   | `2456c254448481d9` |
| Crossref `works/10.1589/jpts.37.48r1`                                                                                 | Title "Retraction: Comparison of muscle activities during bench press at different angles in beginners"; vol 37(4) page r3; `update-to` the original DOI, 2025-04-01                    | 1,912   | `7195d80d2d3ca80a` |
| Crossref `works?filter=updates:10.1589/jpts.37.48`                                                                    | Exactly one updating work: `10.1589/jpts.37.48r1`, type retraction                                                                                                                      | 1,949   | `94e029498b9f9ac2` |
| PubMed efetch, PMIDs 39764299 and 40171178                                                                            | 39764299: publication types `Journal Article`, `Retracted Publication`; `RetractionIn` PMID 40171178. 40171178: `Retraction Notice`; `RetractionOf` 39764299; entered PubMed 2025-04-02 | 11,481  | `75e6b2cb2a5f6c3c` |
| PMC efetch, PMC11957746 (the notice)                                                                                  | Notice body text (quoted below); CC BY-NC-ND 4.0; pub date 2025-04-01                                                                                                                   | 7,536   | `6b024f16c95a6b57` |
| J-STAGE notice PDF `jpts/37/4/37_r3/_pdf`                                                                             | One-page "Retraction Notice" naming vol 37 no 1 pp 48–51, the title, and authors Yusuke Chigira, Keita Kurihara, Kosuke Saida, Nobuyuki Takeuchi                                        | 146,751 | `b66f4eb58d8f9246` |
| J-STAGE article page `jpts/37/1/37_2024-110/_article`                                                                 | "Correction information — Date of correction: April 01, 2025 — Reason for correction: Retraction"                                                                                       | 76,367  | `ae12bd823860955f` |
| Retraction Watch CSV row 69756 (copy cached by the PLAN-003 builder; same file hash as its receipt, `174291e6…ad123`) | RetractionNature `Retraction`; RetractionDate 4/1/2025; notice DOI and PMID as above; Reason `Notice - Limited or No Information;`. **Not independently downloaded**; corroborates only | —       | —                  |

**What the notice says.** The full operative text, in both the PMC and J-STAGE copies, is:
"This article has been retracted due to ethical concerns. In accordance with policies and
procedures governing academic publication we concluded that the above-mentioned article
published in J. Phys. Ther. Sci. be retracted."

The notice gives no further detail. This packet does not infer what the ethical concerns
were, whether they affect the data, or who raised them. The PLAN-003 handoff reports only
the Retraction Watch reason code ("Notice - Limited or No Information"). The notice itself
does give a general reason, "ethical concerns". Both statements are accurate descriptions of
different records. The disposition does not depend on the reason: master plan §9.7 blocks a
retracted source from supporting a live claim, whatever the reason.

**Identifier verification.** DOI `10.1589/jpts.37.48`, PMID 39764299, PMCID PMC11700571
and the title agree across Crossref, PubMed, PMC and J-STAGE. The identifiers point at the
retracted article.

**Metadata defect found.** The SBLA-009 extraction (`X-G1928`) and the production record
`content/sources/source-pmid-39764299.json` give the authors as `Ohya, Nakamura, Kimura`.
Every authoritative record gives **Chigira Y, Kurihara K, Saida K, Takeuchi N**. The record
goes away under this disposition, but the error is part of its history (§8, M2).

**Timing.** The notice was indexed in PubMed on 2025-04-02. The SBLA-009 extraction records
"NCBI PubMed and PMC records fetched 2026-09-13; no retraction or correction notice" and
the J-STAGE PDF download of 2026-09-15. Both checks came after the notice. These artifacts
cannot show why the 2026-09-13 check missed it. This packet records the fact without
suggesting a cause (§8, M5).

## 4. Affected IDs and reverse dependencies

Found by searching the whole base tree for `39764299`, `jpts.37.48`, `G1928` and the claim
ID, not by trusting the PLAN-003 list.

| Path at base `fe83f53`                                                             | Dependency                                                                                                  | Affected?                                                      |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `content-drafts/syntheses/SBLA-009-atomic-claims.json`                             | Claim entry (source link, qualifier 5, population, `recordIds` G1928). The promotion script reads this file | **Yes**: Appendix A                                            |
| `content/claims/claim-bench-press-inclination-shifts-regional-activation.json`     | Generated from the draft                                                                                    | **Yes**: regenerate                                            |
| `content/sources/source-pmid-39764299.json`                                        | Generated because a claim links it                                                                          | **Yes**: must be deleted (§9 item 3)                           |
| `public/data/evidence-graph.v1.json`                                               | Source node and claim→source edge                                                                           | **Yes**: recompile                                             |
| `content/exercises/barbell-flat-bench-press.json`                                  | Cites the claim in `summaryClaimIds` and section `reviewed-evidence`; does not cite the source              | No change needed (claim ID unchanged; confirmed by simulation) |
| `content-drafts/exercises/barbell-flat-bench-press.md`                             | Five `[claim-…]` citations. Its prose never mentions the beginners study                                    | Required: none. Recommended: one phrase (Appendix A.3)         |
| `content-drafts/muscles/pectoralis-major.md`, cable-fly draft and record           | No reference to the claim or the source                                                                     | No                                                             |
| Other 22 claims                                                                    | None links `source-pmid-39764299`                                                                           | No                                                             |
| `research/extractions/SBLA-009-source-extractions.json` (`X-G1928`)                | Original extraction                                                                                         | Immutable; not edited. Keep as history                         |
| `research/packets/sbla-009-evidence-packet.json`                                   | `includedSourceIds[78]`                                                                                     | Historical; research-integrity still passes (§10)              |
| `research/screening/SBLA-009-screening-flow.json`                                  | Record G1928 included                                                                                       | Historical; not edited                                         |
| `research/packets/SBLA-009-handoff.md`, `research/syntheses/SBLA-009-synthesis.md` | Remediation narrative (I-13 row cites PMID 39764299); synthesis prose does not use G1928                    | Historical; not edited                                         |
| `reviews/evidence/SBLA-009-r1.md:526`, `SBLA-009-r4.md:248`                        | Reviewer narrative; R4 counts the source among five sternocostal supporters                                 | Append-only history; superseded by account B's PLAN-004 review |
| `research/source-status/2026-10-14-status-refresh.json` (at `adef125`)             | Receipt marking the source retracted                                                                        | Keep. Promotion ignores it once the link is gone               |

No public page exists, so the §9.7 emergency deployment does not apply. The failing
`evidence:status` is the blocking incident.

## 5. Remaining sources, rechecked

Eleven sources stay linked. Each was re-read in this pass from the access level shown. Its
identifiers were compared with Crossref and PubMed, and its locator was compared with the
text. A **Changed** entry is a proposed edit in Appendix A.

| Source (record)                                            | Role / strength              | Access used this pass (SHA-256 first 16)                                                                                                                                             | Locator check                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `source-doi-10-3390-app13085203` (G1903)                   | qualifies / direct           | Full text, publisher PDF via `mdpi-res.com` (2,295,470 B, `d9f12184236f2145`); `mdpi.com` pages return 403, UCAM repository unreachable                                              | **Verified exactly.** Table 3, Horizontal vs. inclined: sternal SMD 1.80 (0.40; 3.19), I² 87.6, t 2.87, p 0.017; clavicular 0.36 (−3.03; 3.74), I² 92.6, t 0.26, p 0.81. Results: "four studies … [35,50,53,65]". **New appraisal note:** three of the four pooled studies, refs 50 Coratella, 53 Lauver and 65 Albarello, are also linked to this claim individually. The pooled result is not independent of them. Its data table labels the Lauver rows "Cayot et al. 2016"                                                                                                                                                                                                                                                                                                                                |
| `source-pmid-33049982` (G1881) Rodríguez-Ridao 2020        | contradicts / direct         | Full text, PMC7579505 efetch (79,182 B, `b0a85c3c3df3d863`)                                                                                                                          | Abstract claims verified. **Changed (R7):** Table 2 pairwise p for the upper portion, 0° vs 15°, 30°, 45°, 60°: 0.977, 0.688, 1.000, 0.002. The 30° "peak" is the highest mean and **not** significantly above flat. Middle and lower portions: every pairwise p ≤ 0.016; the Results text says activity fell as inclination rose. Load 60 % of the 1RM measured at each angle (Table 1)                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `source-pmid-25799093` (G1872) Lauver 2016                 | contradicts / direct         | Abstract only (PubMed; publisher full text not obtained)                                                                                                                             | Verified: no upper-pectoralis difference over the complete concentric contraction; differences only at 26–50 %. Abstract also reports lower-pectoralis activity greater at −15°, 0° and 30° than at 45° for the whole concentric contraction. **Changed (R1 m-1):** that result is added to the locator                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `source-pmid-36334406` (G0103) Albarello 2022              | supports / direct            | Abstract only (PubMed)                                                                                                                                                               | Verified. **Appraisal note:** the p < 0.001 comparisons are between the two heads **within** each condition (clavicular above sternocostal on the 45° incline, the reverse on the flat bench). They show a shift in regional distribution, not a between-condition fall in sternocostal amplitude. **Changed (R1 m-2):** locator states the within-condition contrast and `supportStrength` becomes `partially-direct` (U4 resolved)                                                                                                                                                                                                                                                                                                                                                                          |
| `source-pmid-20512064` (G0348) Trebs 2010                  | supports / direct            | Abstract only (PubMed)                                                                                                                                                               | Verified. **Changed (R6):** the abstract reports sternocostal activation greater at 0° than at 28°, 44° and 56° (p = 0.013, 0.018, 0.001). The SBLA-009 locator and extraction carried only the 44°-vs-56° pair. 70 % of each angle's own 1RM. Two later papers (Rodríguez-Ridao Discussion; Saeterbakken Discussion) say it used a Smith machine. Not verifiable from the abstract. **Changed (R1 m-3):** the abstract lists no 44°-vs-56° clavicular p-value, so the locator says none was reported instead of "no increase"                                                                                                                                                                                                                                                                                |
| `source-pmid-31397215` (G0288) Coratella 2019/2020         | supports / partially-direct  | Abstract (PubMed, complete, not truncated). **Revised 2026-10-15:** accepted author manuscript, AIR Unimi handle 2434/670735, open-access post-print (512,188 B, `9da6cc5a10ef01ec`) | **Corrected after R1 I-1.** Abstract and manuscript Results, Tables 1 and 2: in the **concentric** phase the clavicular head was more excited on the 45° incline than on the flat bench (normalised RMS 94.3 % vs 83.7 %, significant); in the **eccentric** phase it was more excited on the flat bench than in every other exercise, including the incline (62.2 % vs 31.1 %, significant). The sternocostal head was more excited on the flat bench than on the incline in the concentric phase (80.5 % vs 61.1 %) and in the eccentric phase (35.7 % vs 27.3 %), both significant; the abstract calls the eccentric pattern "similar". The proposal's R6 Coratella locator omitted the eccentric reversal and is replaced. Effect sizes d up to 19.77 remain implausible; direction only (appraisal §3.3) |
| `source-pmid-26464884` (G1955) Luczak 2013                 | qualifies / partially-direct | Full text, PMC4590897 efetch (61,890 B, `ce67550eae2c773b`; corrected from a typo after R1 m-11)                                                                                     | **Locator wrong; changed (R5).** The SBLA-009 locator, "clavicular greater in the incline eccentric phase only", follows an abstract sentence that Results 3.4 and Table 3 contradict. Clavicular was greater on the 45° incline than flat in **both** phases (concentric P = 0.001, eccentric P < 0.001). Sternal showed **no** flat-vs-incline difference (P = 0.229 concentric, 0.779 eccentric). The load was minimal, 4.5 kg dumbbells. **Metadata wrong (§8, M1)**                                                                                                                                                                                                                                                                                                                                      |
| `source-pmid-32922646` (G0118) Chaves 2020                 | supports / partially-direct  | Abstract (PubMed). PMC efetch returned 9,891 B of front matter only this pass. SBLA-009 full-text facts reused, not re-read                                                          | Verified from abstract: second intercostal space, incline vs horizontal 0.62 cm (95 % CI 0.23 to 1.0), p = 0.003. Remains the only outcome evidence. Its role stays direction-only and site-specific                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `source-pmid-34644424` (G0265) Cabral 2022                 | qualifies / direct           | Abstract only (PubMed)                                                                                                                                                               | Verified: the authors attribute contradictory inclination findings to non-physiological EMG sources. n = 8, 50 % and 70 % 1RM, flat vs 45°. The barycentre shifted towards the clavicular region at 45° (p < 0.001)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `source-pmid-28713459` (G0135) Saeterbakken 2017           | contradicts / direct         | Full text, PMC5504579 efetch (76,661 B, `97d75692c5865842`)                                                                                                                          | Verified and sharpened (**C3**). Results "Bench positions": similar clavicular **and** sternocostal activation across flat, +25° and −25° at 6RM. The reported p = 0.105–1.000 range covers both portions together with the posterior deltoid and latissimus dorsi. Twelve national- and international-level bench press athletes                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `source-doi-10-47206-ijsc-v1i1-39` (G1944) Arseneault 2021 | contradicts / direct         | Full text, publisher PDF (689,102 B, `1a01086a81ffff22`, identical to the SBLA-009 hash)                                                                                             | Verified: Discussion sentence quoted in the locator; Practical Application points 1 and 2; "(p=1.000)" for the decline-vs-horizontal abdominal head; 13 enrolled, one withdrew for medical reasons. Byline order Arseneault, Roy, Sercia matches the record. Crossref deposits Roy first; no action                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

No remaining source has a Crossref `updated-by` notice, and none has a PubMed
comments-and-corrections notice. This agrees with the PLAN-003 receipts.

**Identifier audit, beyond this claim (read only).** All 64 PMID-bearing production source
records were compared with PubMed's own article-ID lists in one efetch batch (729,998 B,
`a84a28c40db1afc8`). Only two records disagree: `source-pmid-26464884` (wrong PMCID and
authors) and `source-pmid-39764299` (wrong authors). The two DOI-only sources linked here
were checked against Crossref and match.

## 6. Contradiction and update search

All queries ran on 2026-10-14 at about 20:30Z. The PubMed queries used E-utilities
`esearch` with `retmax=500`.

| ID  | Database                                       | Exact query                                                                                                                                                                                                                                                                                                                                       | Count | Response SHA-256 (first 16) |
| --- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------- |
| Q1  | PubMed                                         | `("bench press"[tiab] OR "chest press"[tiab] OR "incline press"[tiab]) AND (inclin*[tiab] OR incline[tiab] OR decline[tiab] OR "bench angle"[tiab] OR "bench angles"[tiab] OR "trunk inclination"[tiab]) AND (electromyograph*[tiab] OR EMG[tiab] OR sEMG[tiab] OR excitation[tiab] OR activation[tiab] OR activity[tiab]) AND (pectoral*[tiab])` | 14    | `3dcde380c2c75527`          |
| Q2  | PubMed                                         | `("bench press"[tiab] OR "chest press"[tiab] OR "incline press"[tiab]) AND (inclin*[tiab] OR incline[tiab] OR "bench angle"[tiab]) AND (hypertroph*[tiab] OR "muscle thickness"[tiab] OR "cross-sectional area"[tiab] OR ultrasound[tiab] OR ultrasonograph*[tiab]) AND (pectoral*[tiab])`                                                        | 3     | `9952c8fc61f5d0fa`          |
| Q3  | PubMed                                         | Q1 `AND ("retracted publication"[pt] OR "retraction of publication"[pt] OR "expression of concern"[pt] OR "published erratum"[pt])`                                                                                                                                                                                                               | 1     | `84b66aed7a0c8837`          |
| Q4  | PubMed                                         | `(bench[tiab] OR press[tiab] OR presses[tiab]) AND (inclin*[tiab] OR incline[tiab] OR "bench angle"[tiab] OR "bench angles"[tiab]) AND (pectoralis[tiab] OR pectoral[tiab] OR chest[tiab]) AND (electromyograph*[tiab] OR EMG[tiab] OR sEMG[tiab] OR excitation[tiab] OR activation[tiab] OR hypertroph*[tiab] OR "muscle thickness"[tiab])`      | 13    | `614db5088c56b792`          |
| Q5  | Europe PMC REST (all sources, full-text index) | `("bench press" OR "chest press") AND (incline OR inclination OR "bench angle") AND (pectoralis OR pectoral) AND (electromyography OR EMG OR activation OR excitation OR hypertrophy OR "muscle thickness")`                                                                                                                                      | 102   | `5bf4ef3249ee8927`          |

**Sensitivity.** Q1 and Q4 each retrieve all ten PubMed-indexed sources on this claim,
including the retracted one. The meta-analysis and the twelve-variation study are not in
PubMed.

**Screening.** The Q1, Q2 and Q4 union has 14 PMIDs: 39764299, 36334406, 36026487,
34644424, 33049982, 32922646, 31397215, 28713459, 27984499, 27609035, 25799093, 26464884,
20512064 and 17641594. **All 14 were already in the SBLA-009 screening flow.**

- Ten are this claim's sources.
- 17641594, 27984499 and 27609035 were excluded in SBLA-009 (shot-put athletes, a
  pre-exhaustion flat press, and whole-body vibration in the decline press). These topics
  do not bear on the question, so the exclusions stand.
- **36026487 (Christian 2023, G1912)** was included in SBLA-009 at abstract-only access but
  is not linked to this claim. Its PubMed abstract reports a single, non-regional
  pectoralis site, with the authors acknowledging "lack of differentiation of muscle fibers
  within the PM during sensor placement". The only pectoralis difference reported is
  incline dumbbell below decline dumbbell (p = 0.011), with no reported flat-vs-incline
  difference. A whole-muscle single-site recording cannot test a claim about the two
  portions, so it is **not linked**. Full text is closed (OpenAlex `is_oa=false`). The
  SBLA-009 extraction states that its abstract reports no direction for any difference.
  That is not quite right: it reports the incline-vs-decline dumbbell direction (Minor,
  §8, M6).

Q3 returns only the retracted source. No other source in this topic carries a notice.

Of the 102 Q5 records, 60 do not appear in the SBLA-009 flow. Title screening finds 58 of
those 60 off topic, because the full-text index matched words elsewhere in the papers
(nutrition, swimming, sarcopenia, power clean, conference supplements and others). Two
abstracts were read:

- PMID 39219325: ten-week targeted pectoral training, no bench-angle comparison. Excluded.
- PMID 41777276: an unstructured narrative review of muscle length. Not primary evidence
  and no inclination EMG data. Excluded.

Five Q5 hits are conference-abstract compilations without PMIDs: PMC8760576, PMC9893952,
PMC8220548, PMC7745344 and PMC7103906. PMC efetch and Europe PMC `fullTextXML` returned
front matter only, or HTTP 500, so their bodies were **not screened**. Under the SBLA-008
eligibility plan, conference abstracts are leads only and cannot support a claim. This is an
access limitation, not a finding.

**Result.** No new record contradicts or changes the claim. The only new information comes
from re-reading the full texts of already-linked sources (Luczak, Rodríguez-Ridao,
Saeterbakken) and two linked abstracts (Trebs, Coratella).

## 7. Before and after

### 7.1 Statement, half A: "sternocostal pectoralis major activation falls as the bench is raised"

**Before.** The SBLA-009 R4 review counted five linked sources carrying the decrease
(Albarello, the retracted study, Rodríguez-Ridao, Trebs and the meta-analysis) against two
nulls.

**After, independent primary studies only:**

| Finding                                                             | Studies                                                                                                                                                         |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Significant flat-over-incline sternocostal difference               | Rodríguez-Ridao (every pairwise p ≤ 0.016); Trebs (0° > 28°, 44°, 56°); Coratella (flat > 45°, both phases); Lauver (lower portion: flat, 30°, −15° > 45° only) |
| Regional distribution shift, not a between-condition amplitude test | Albarello; Cabral                                                                                                                                               |
| No significant sternocostal difference                              | Arseneault (−15°, 0°, +30° within matched pronated grips); Saeterbakken (flat, +25°, −25°); Luczak (flat vs 45° dumbbell, both phases)                          |
| Pooled                                                              | Meta-analysis sternal SMD 1.80, p = 0.017. Not independent of Coratella, Lauver and Albarello                                                                   |

"Usually … though not in every study that measured it" (plain language) and "the more
consistent finding, but … not universal" (qualifier 1) are still accurate. The statement
itself is unqualified, but the qualifiers sit beside it and the evidence is rendered as
mixed (§10.6). This matches the accepted SBLA-009 treatment. The removed study was one
high-risk-of-bias agreeing voice, with load fixed at 50 % of the 0° 1RM. The Luczak
full-text null is new, and qualifier 1 should name it (C2).

### 7.2 Statement, half B: "clavicular activation does not rise consistently"

| Finding                              | Studies                                                                                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Rise reported                        | Trebs (44° and 56° > 0°); Albarello and Cabral (distribution); Luczak (45° dumbbell, both phases, full text)                                                       |
| Phase-dependent (revised after R1)   | Coratella: concentric rise on the 45° incline; eccentric reversal, with clavicular excitation greater on the flat bench than on the incline                        |
| No rise or no significant difference | Meta-analysis (p = 0.81); Rodríguez-Ridao (0° vs 15°, 30°, 45°: p = 0.977, 0.688, 1.000); Lauver (whole concentric); Saeterbakken; Arseneault (wide pronated grip) |

Inconsistency stands without the retracted study. Its contribution was that the abstract
does not report an upper-portion effect. That absence was never load-bearing.

_Added after R1 I-1:_ Coratella's eccentric reversal is a contrary result within one study,
so it is evidence for "does not rise consistently", not only for a rise.

### 7.3 Named sub-assertions

- "The largest single study places the clavicular peak near 30 degrees and reports reduced
  pectoralis performance above 45 degrees": verified in the Rodríguez-Ridao abstract. The
  peak is descriptive only (Table 2). The statement does not call it significant, but the
  plain language "suggests a peak around 30 degrees rather than a steady increase" can be
  read as a recommendation. C1 corrects it.
- "A 2023 meta-analysis finds no significant clavicular difference between a horizontal and
  an inclined bench": verified exactly.

### 7.4 Qualifiers, scope and grading

| Element                                                                        | After exclusion                                                                                                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Qualifier 1 (portions differ)                                                  | Supported. Recommended: add the Saeterbakken and Luczak nulls (C2)                                                                                                                                                                                                                                                                   |
| Qualifier 2 (not monotonic)                                                    | Supported but incomplete. Required: add Table 2 non-significance (R7)                                                                                                                                                                                                                                                                |
| Qualifier 3 (meta-analysis)                                                    | Verified exactly                                                                                                                                                                                                                                                                                                                     |
| Qualifier 4 (Lauver sub-phase)                                                 | Verified                                                                                                                                                                                                                                                                                                                             |
| Qualifier 5 (beginners, 50 % of 0° 1RM)                                        | **Rests only on the retracted study. Delete (R2)**                                                                                                                                                                                                                                                                                   |
| Qualifier 6 (activation is not growth; one thickness trial)                    | Verified; Q2 found no further outcome study                                                                                                                                                                                                                                                                                          |
| Qualifier 7 (n eight to thirty; two implausible effect sizes)                  | Still true: Cabral n = 8 and Rodríguez-Ridao n = 30; Luczak (24) and Chaves (30 analysed) fall inside the range. The two sources are Coratella and the meta-analysis (appraisals §3.3; extraction notes), not the retracted study                                                                                                    |
| Qualifiers 8 and 9                                                             | Unchanged and verified                                                                                                                                                                                                                                                                                                               |
| `scope.population`                                                             | "…and one sample of training beginners" exists only because of the retracted study. **Delete (R3).** "Untrained" is still covered by Chaves (untrained men) and Luczak (novice women)                                                                                                                                                |
| `scope.conditions[0]`                                                          | The angle list omits Saeterbakken's +25°. The load range "50 to 80 per cent of 1RM" is wrong for Saeterbakken (6RM), Arseneault (12RM) and Luczak (4.5 kg). The 50 % lower bound survives through Cabral. **Correct (R8)**                                                                                                           |
| Certainty `low`                                                                | Retained. Inconsistency (§7.1–7.2), imprecision (n 8–30; extreme I²), indirectness (surface EMG; mixed populations and equipment). Removing one agreeing high-risk-of-bias study neither raises certainty nor moves it to `very-low`: the direction of half A still rests on four independent primary studies plus a pooled estimate |
| Applicability `partially-direct`, direction `mixed`, magnitude `not-estimable` | Retained                                                                                                                                                                                                                                                                                                                             |
| Claim type                                                                     | Typed `exercise-mechanics`; the content is an acute EMG comparison (§9.3 `acute-response`). Left unchanged: the tier is full pipeline either way. Raised as U3                                                                                                                                                                       |

## 8. Metadata and process findings outside the claim text

| ID  | Severity            | Finding                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Proposed destination                                                                                                                                                                                                                          |
| --- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M1  | Important           | `source-pmid-26464884` carries PMCID **PMC4234661**, which is "3D simulation of an audible ultrasonic electrolarynx using difference waves" (PLoS One 2014, PMID 25401965). The correct PMCID is **PMC4590897**. Authors are recorded as Luczak, Bailey, Smith, Chen. Crossref and PubMed give **Luczak, Bosak, Riemann**. The SBLA-009 ladder fetched PMC4590897 but recorded 4234661 as the read URL. A public source page would link the wrong article | Blocks publication of that source page. Needs a Research-authored correction to the extraction (new claim) and a promotion path that does not silently rewrite the extraction. This claim's science is unaffected. Exact proposal: Appendix C |
| M2  | Minor               | `X-G1928` authors are wrong (Ohya, Nakamura, Kimura; actually Chigira, Kurihara, Saida, Takeuchi)                                                                                                                                                                                                                                                                                                                                                         | Record only; the source leaves production                                                                                                                                                                                                     |
| M3  | Minor               | `source-pmid-32922646` lists 6 of 10 authors                                                                                                                                                                                                                                                                                                                                                                                                              | Next extraction revision or SBLA-017 source policy                                                                                                                                                                                            |
| M4  | Minor               | The SBLA-009 extraction for G0348 (Trebs) and G0288 (Coratella) omits the abstract's sternocostal results now used in R6. For G1955 (Luczak) it used the abstract while the full text was obtained                                                                                                                                                                                                                                                        | Facts embedded in Appendix B; next extraction revision                                                                                                                                                                                        |
| M5  | Important (process) | The SBLA-009 status check of 2026-09-13 recorded no notice, though PubMed had indexed the retraction since 2025-04-02. The cause cannot be determined from the artifacts                                                                                                                                                                                                                                                                                  | Already addressed by the PLAN-003 fail-closed mechanism under Tier P review; SBLA-017 source policy should require recorded receipts                                                                                                          |
| M6  | Minor               | The G1912 (Christian 2023) extraction says its abstract reports no direction. It reports incline dumbbell below decline dumbbell (p = 0.011)                                                                                                                                                                                                                                                                                                              | Next extraction revision                                                                                                                                                                                                                      |

## 9. Complete integration impact (for the builder, after account B PASS)

1. **`content-drafts/syntheses/SBLA-009-atomic-claims.json`.** Apply Appendix A.1 exactly.
   Add a `remediationLog` entry (A.2). Bump `artifactVersion` if the builder's convention
   requires it, and update the bench draft's `claimSource` front matter to match. Research
   normally owns this file (§13.7). I recommend the coordinator either grant Research an
   exact-path claim to apply the reviewed text, or record that the builder applies it
   verbatim. This task did not edit it.
2. **`pnpm content:slice:promote`** regenerates the claim record. Confirmed in simulation:
   only that claim file and the deletion in item 3 change in `content/`.
3. **Delete `content/sources/source-pmid-39764299.json`.** The promotion `--write` mode
   never deletes, and `scripts/evidence/status.mjs` fails on any retracted record in
   `content/sources/`, linked or not. History survives in git, in the 2026-10-14 status
   receipt, in `X-G1928` and in this packet.
4. **`pnpm graph:compile`**: 94 → 93 nodes and 120 → 119 edges in simulation.
5. **Lifecycle (Tier P).** `scripts/content/promote-sbla-009.mjs` hard-codes
   `reviewState: approved`, `lastReviewedAt: 2026-09-15` and
   `updatedAt: 2026-09-15T22:53:00Z` for every record. A revised claim promoted unchanged
   would show stale review and update dates. Master plan §10.6 resets review state on any
   content change. The builder must not promote the revised claim as `approved` before
   account B passes, and should give it its own review and update dates.
6. **Order.** On `fe83f53` alone, `pnpm verify` stays red on 67 overdue sources. The PLAN-003
   refresh (`adef125`, under Tier P review) must be accepted first or integrated with this
   change. Do not backdate `SBLA_AS_OF`.
7. **Change record.** `content/changes/` requires `approvalId` and `deploymentId`. Nothing
   was deployed, so no §9.7 public change record is triggered now. Owner or coordinator
   decision: record the retraction in the first public changes and corrections set.
8. **M1** blocks publication of `source-pmid-26464884` until corrected.
9. **No change**: `content/exercises/barbell-flat-bench-press.json`, other claims, the muscle
   and cable-fly pages, `research/source-status/*`, `research/packets/sbla-009-evidence-packet.json`,
   historical reviews.
10. **Optional**: the bench draft phrase in A.3, if C1 is accepted.

## 10. Simulated integration (investigation only, not acceptance)

To check that the proposal integrates cleanly, a throwaway clone outside the repository
(`/tmp/plan004/sim`) was checked out at `adef125`. The clone got Appendix A.1 applied with
all required and recommended edits, then prettier. `content/sources/source-pmid-39764299.json`
was removed, and `pnpm content:slice:promote` and `pnpm graph:compile` were run, with Node
v24.20.0 and pnpm 11.24.0. Then `pnpm verify` **passed, exit 0**:

- 344 unit tests
- "Content validation passed: 94 records"
- "Graph validation passed: 93 nodes and 119 edges"
- "Research integrity passed: 1 complete bundle checked (SBLA-009)"
- "Evidence status passed: 67 sources checked as of 2026-10-14"
- build, portability, foundation and asset gates

The log SHA-256 is `5d5b3c828ab73773…`. Appendix A.1 diff SHA-256: `ffcb04a969923534…`.

This does not replace the builder's own checks on a committed candidate. Nothing from the
clone is committed.

The hashes above belong to the original A.1 diff. The revised A.1 was checked again in a
separate throwaway clone at `f65ca37` on 2026-10-15; that run and its limits are recorded in
`research/packets/PLAN-004-r1-remediation-handoff.md`.

## 11. Unresolved issues for the reviewer

- **U1.** Access: Lauver, Albarello, Trebs, Coratella and Cabral were read as abstracts. A
  full text could change a locator. _Revised after R1:_ Coratella is now read from its lawful
  author manuscript (§5); the other four remain abstract-only.
- **U2.** C1, C2 and C3 are recommended rather than required. If any is rejected, Appendix
  A.1 minus that hunk is the minimum acceptable record. Run
  `apply_proposal.py --required-only` as described in A.4. _Revised after R1:_ the I-1
  Coratella hunk is required. The m-1, m-2, m-3 and m-5 hunks are recommended and each can be
  rejected on its own; see A.1.
- **U3.** The claim type label is `exercise-mechanics` for acute EMG content. It is left
  unchanged, and the tier is unaffected.
- **U4.** Albarello is kept as `supports`/`direct` for a within-condition comparison
  between heads. The reviewer may prefer `partially-direct`. This packet does not change it,
  because the accepted SBLA-009 grading made that call and nothing about it is new.
  _Resolved after R1 m-2:_ changed to `partially-direct`, with the locator naming the
  within-condition, between-head contrast.
- **U5.** Five conference-abstract compilations (§6) were not screened past their front
  matter.

---

## Appendix A — Proposed record changes

### A.1 `content-drafts/syntheses/SBLA-009-atomic-claims.json`, exact diff

Against the base `fe83f53` file (identical at `adef125`). The hunks are tagged here, not in
the diff:

- **Required:** R1 link removal; R2 qualifier 5; R3 population; R4 `recordIds` G1928; R5
  Luczak; R6 Trebs and Coratella; R7 Rodríguez-Ridao locator plus qualifier 2; R8 conditions.
- **Recommended:** C1 `plainLanguage`; C2 qualifier 1; C3 Saeterbakken.
- **Revised after R1 (2026-10-15):** R6 Coratella rewritten (I-1, required). Recommended, each
  separable: m-1 Lauver locator; m-2 Albarello locator and `supportStrength`; m-3 Trebs
  wording inside R6; m-5 "largest" inside C1. Every other line of the diff is unchanged from
  the version R1 reviewed.

The `statement`, `evidence`, `type` and every other claim are untouched.

```diff
--- a/content-drafts/syntheses/SBLA-009-atomic-claims.json
+++ b/content-drafts/syntheses/SBLA-009-atomic-claims.json
@@ -717,20 +717,19 @@
       "id": "claim-bench-press-inclination-shifts-regional-activation",
       "type": "exercise-mechanics",
       "statement": "Across the bench-press inclinations that have been measured, sternocostal pectoralis major activation falls as the bench is raised, while clavicular activation does not rise consistently: the largest single study places the clavicular peak near 30 degrees and reports reduced pectoralis performance above 45 degrees, and a 2023 meta-analysis finds no significant clavicular difference between a horizontal and an inclined bench.",
-      "plainLanguage": "Raising the bench usually takes work away from the lower chest, though not in every study that measured it. Whether it adds work to the upper chest is not settled: the best single study suggests a peak around 30 degrees rather than a steady increase, and pooled evidence finds no clear upper-chest difference at all.",
+      "plainLanguage": "Raising the bench usually takes work away from the lower chest, though not in every study that measured it. Whether it adds work to the upper chest is not settled: the largest single study found upper-chest activity highest around 30 degrees, but not significantly higher than on a flat bench and not rising steadily with angle, and pooled evidence finds no clear upper-chest difference at all.",
       "scope": {
-        "population": "resistance-trained and untrained adult men and women, and one sample of training beginners",
+        "population": "resistance-trained and untrained adult men and women",
         "conditions": [
-          "barbell or dumbbell bench and chest press, horizontal versus inclinations measured at 15, 28, 30, 44, 45, 56 and 60 degrees, at 50 to 80 per cent of one-repetition maximum",
+          "barbell or dumbbell bench and chest press, horizontal versus inclinations measured at 15, 25, 28, 30, 44, 45, 56 and 60 degrees, at reported loads of 50 to 80 per cent of one-repetition maximum, a 6- or 12-repetition maximum, or a fixed light dumbbell load",
           "acute surface electromyography only; no inclination claim here rests on a size outcome"
         ]
       },
       "qualifiers": [
-        "The two portions behave differently and must not be described with one sentence. The sternocostal decrease is the more consistent finding, but it is not universal: a twelve-variation study of the bench press reports no significant sternocostal difference across -15, 0 and +30 degrees within matched pronated grips, and no clavicular advantage for the incline at a matched wide pronated grip. The clavicular response is not consistent across studies.",
-        "The relationship is not monotonic. In the largest single study (n = 30 trained adults across 0, 15, 30, 45 and 60 degrees) the clavicular peak is at 30 degrees, and the authors state that inclinations above 45 degrees decrease pectoralis major performance while raising anterior deltoid activation.",
+        "The two portions behave differently and must not be described with one sentence. The sternocostal decrease is the more consistent finding, but it is not universal: a twelve-variation study of the bench press reports no significant sternocostal difference across -15, 0 and +30 degrees within matched pronated grips, and no clavicular advantage for the incline at a matched wide pronated grip; a study of elite bench press athletes reports no significant difference in either portion between flat, +25 and -25 degrees; and a light-load dumbbell study in women reports no significant sternal difference between the flat and 45-degree incline press. The clavicular response is not consistent across studies.",
+        "The relationship is not monotonic. In the largest single study (n = 30 trained adults across 0, 15, 30, 45 and 60 degrees) the clavicular peak is at 30 degrees, and the authors state that inclinations above 45 degrees decrease pectoralis major performance while raising anterior deltoid activation. That peak is the highest mean, not a significant gain: the same study's pairwise comparisons show no significant clavicular difference between 0 degrees and 15, 30 or 45 degrees.",
         "The 2023 systematic review and meta-analysis pools four studies for the inclination contrast and reports no significant clavicular difference (standardised mean difference 0.36, 95 per cent CI -3.03 to 3.74, p = 0.81) alongside a significant sternal difference (1.80, 95 per cent CI 0.40 to 3.19, p = 0.017). Heterogeneity is extreme in both (I-squared 92.6 and 87.6 per cent), so neither pooled value is a precise estimate.",
         "One study reports no upper-pectoralis difference across any bench condition over the complete concentric contraction, with a difference appearing only in the 26 to 50 per cent contraction-duration window. A sub-phase difference is not a whole-repetition difference.",
-        "One study of training beginners fixed the load at 50 per cent of the 1RM measured at 0 degrees and did not re-determine it per angle, so relative intensity varied with angle in that study.",
         "Activation is not growth. One small trial found a site-specific thickness difference in the same direction, and it is the only outcome evidence in this direction.",
         "Sample sizes range from eight to thirty. Two sources report effect sizes too large to be credible as population estimates, and only their direction is used.",
         "Electromyography is never evidence of hypertrophy.",
@@ -751,43 +750,37 @@
         },
         {
           "sourceId": "source-pmid-33049982",
-          "locator": "Abstract and Results (clavicular peak at 30 degrees; middle and lower portions highest at 0 degrees; above 45 degrees pectoralis performance decreases)",
+          "locator": "Abstract and Results (clavicular peak at 30 degrees; middle and lower portions highest at 0 degrees; above 45 degrees pectoralis performance decreases); Table 2 pairwise comparisons (upper portion, 0 versus 15, 30 and 45 degrees: p = 0.977, 0.688 and 1.000; middle and lower portions, every pairwise difference p = 0.016 or less, with Results text reporting lower activity as the bench inclination increased)",
           "role": "contradicts",
           "supportStrength": "direct"
         },
         {
           "sourceId": "source-pmid-25799093",
-          "locator": "Abstract, Results (no upper-pectoralis difference across any bench condition over the complete concentric contraction; difference only in the 26 to 50 per cent window)",
+          "locator": "Abstract, Results (no upper-pectoralis difference across any bench condition over the complete concentric contraction; difference only in the 26 to 50 per cent window; lower-pectoralis activation greater at -15, 0 and 30 degrees than at 45 degrees over the complete concentric contraction)",
           "role": "contradicts",
           "supportStrength": "direct"
         },
-        {
-          "sourceId": "source-pmid-39764299",
-          "locator": "Abstract, Results (middle and lower pectoralis output decreased with increasing angle; no significant upper-pectoralis effect reported)",
-          "role": "qualifies",
-          "supportStrength": "partially-direct"
-        },
         {
           "sourceId": "source-pmid-36334406",
-          "locator": "Abstract, Results (clavicular head greater on the incline, sternocostal greater on the flat bench, p < 0.001)",
+          "locator": "Abstract, Results (within each condition, between heads: clavicular head greater than sternocostal head on the 45-degree incline and sternocostal head greater than clavicular head on the flat bench, p < 0.001; a shift in regional distribution, not a between-condition comparison of either head)",
           "role": "supports",
-          "supportStrength": "direct"
+          "supportStrength": "partially-direct"
         },
         {
           "sourceId": "source-pmid-20512064",
-          "locator": "Abstract, Results (clavicular head greater at 44 and 56 degrees than at 0 degrees; no increase from 44 to 56 degrees; sternocostal greater at 44 than at 56 degrees)",
+          "locator": "Abstract, Results (clavicular head greater at 44 and 56 degrees than at 0 degrees; no significant 44-versus-56-degree clavicular difference reported; sternocostal head greater at 0 degrees than at 28, 44 and 56 degrees, p = 0.013, 0.018 and 0.001, and greater at 44 than at 56 degrees)",
           "role": "supports",
           "supportStrength": "direct"
         },
         {
           "sourceId": "source-pmid-31397215",
-          "locator": "Abstract, Results (clavicular head more excited on the inclined bench press; direction only)",
+          "locator": "Abstract, Results; accepted author manuscript (AIR Unimi, handle 2434/670735), Results and Tables 1 and 2 (ten competitive bodybuilders at 80 per cent of the 1RM measured for each exercise; clavicular head more excited on the 45-degree inclined than on the horizontal bench press in the concentric phase, but in the eccentric phase more excited on the horizontal bench press than in every other exercise, including the 45-degree incline; sternocostal head more excited on the horizontal than on the inclined bench press in the concentric phase, with the eccentric phase following a similar pattern and the horizontal-over-incline sternocostal difference also significant there in Table 2; direction only)",
           "role": "supports",
           "supportStrength": "partially-direct"
         },
         {
           "sourceId": "source-pmid-26464884",
-          "locator": "Abstract, Results (clavicular activation greater in the incline press eccentric phase only; sternal activation greater in bench and incline than shoulder press)",
+          "locator": "Results 3.3 and 3.4 and Table 3 (full text, PMC4590897): clavicular activation greater in the 45-degree incline than in the flat dumbbell press in both the concentric (P = 0.001) and eccentric (P < 0.001) phases; no significant sternal difference between flat and incline (P = 0.229 concentric, P = 0.779 eccentric); minimal 4.5 kg dumbbells. The abstract sentence on the concentric phase does not match Results 3.4 or Table 3, which are used",
           "role": "qualifies",
           "supportStrength": "partially-direct"
         },
@@ -805,7 +798,7 @@
         },
         {
           "sourceId": "source-pmid-28713459",
-          "locator": "Abstract, Results (no significant pectoralis activation difference between flat, inclined and declined positions in elite athletes)",
+          "locator": "Abstract; Results, Bench positions; Discussion (no significant difference in clavicular or sternocostal pectoralis activation between flat, +25-degree inclined and -25-degree declined positions at 6RM in national- and international-level bench press athletes; the reported range p = 0.105 to 1.000 covers both portions together with the posterior deltoid and latissimus dorsi)",
           "role": "contradicts",
           "supportStrength": "direct"
         },
@@ -820,7 +813,6 @@
         "G1903",
         "G1881",
         "G1872",
-        "G1928",
         "G0103",
         "G0348",
         "G0288",
```

### A.2 `remediationLog` entry to append

```json
{
  "round": "PLAN-004 retraction remediation",
  "date": "2026-10-14",
  "reviewedReport": "<passing account B PLAN-004 evidence review report path and commit (R2 or later)>",
  "claimsRederived": [],
  "claimsCorrected": [
    "claim-bench-press-inclination-shifts-regional-activation"
  ],
  "claimsAdded": [],
  "sourcesRemoved": [
    "source-pmid-39764299 (G1928): retracted 2025-04-01, notice DOI 10.1589/jpts.37.48r1, PMID 40171178; notice text gives ethical concerns; removed from support and qualification"
  ],
  "certaintyChanges": [
    "claim-bench-press-inclination-shifts-regional-activation: low retained, direction mixed retained; statement unchanged; beginners qualifier and population phrase removed; Luczak locator corrected from full text; Rodriguez-Ridao Table 2 non-significance added; Coratella locator corrected to its phase split (concentric clavicular rise on the incline, eccentric clavicular excitation greater on the flat bench) after review R1 I-1; Lauver lower-pectoralis result added; Albarello graded partially-direct as a within-condition contrast"
  ]
}
```

The builder may need to adapt the keys to the artifact's existing `remediationLog` shape.
`sourcesRemoved` has no precedent in the artifact. If the schema rejects it, fold the text
into `certaintyChanges`.

### A.3 Optional bench draft phrase (only if C1 is accepted)

In `content-drafts/exercises/barbell-flat-bench-press.md`, "Setup variables that change what
is loaded", replace

> puts the upper peak at **30 degrees**, not at the top of the range, and its authors state

with

> puts the upper peak at **30 degrees**, not at the top of the range and not significantly
> above the flat bench, and its authors state

The page needs no other change. Its prose never relies on the retracted study.

### A.4 Reproducing A.1

A.1 was generated by a helper script kept outside the repository at
`/tmp/plan004/tools/apply_proposal.py`, run as
`python3 -I apply_proposal.py <in> <out> [--required-only]`, followed by
`pnpm exec prettier --write`. The script is not committed: this task may write only the two
claimed files. The diff above is the authoritative proposal.

_Revised after R1:_ the revised A.1 was produced by applying the R1-reviewed diff to the base
file, applying the five string edits named in §0 (m-1, m-2, m-3, m-5, I-1), running prettier
(no change) and regenerating with
`git diff --no-index --diff-algorithm=patience` (header paths relabelled to
`a/` and `b/content-drafts/syntheses/SBLA-009-atomic-claims.json`, hunk headers without
context text). The same command regenerates the R1-reviewed diff byte for byte from its own
result (SHA-256 `46b227edb9f18a18…`). The revised diff applies cleanly to the base file with
`git apply`. Hashes: base file `8c881523881ba2ab…`, revised result
`5c7a0fd27c83229e…`, revised diff `e0c3eff54c2a3faf…`.

## Appendix B — New extraction facts (embedded; the SBLA-009 extraction is not edited)

| Record | Fact                                                                                                                                                                                                                                                         | Locator                                                        | Basis                                     |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ----------------------------------------- |
| G1881  | Upper-portion pairwise p, 0° vs 15°/30°/45°/60°: 0.977, 0.688, 1.000, 0.002; 15° vs 60°, 30° vs 60° and 45° vs 60° all < 0.001. Middle portion: every pair ≤ 0.004. Lower portion: every pair ≤ 0.005 except 45° vs 60° (0.016)                              | Table 2                                                        | Full text (PMC7579505)                    |
| G1881  | 1RM was measured at each inclination (81.4 kg at 0° to 52.2 kg at 60°). Load was 60 % of each angle's 1RM                                                                                                                                                    | Table 1; Methods                                               | Full text                                 |
| G0348  | Sternocostal activation greater at 0° than 28° (p = 0.013), 44° (p = 0.018) and 56° (p = 0.001), and at 28° and 44° than 56° (p = 0.003, 0.001)                                                                                                              | Abstract, Results                                              | Abstract (PubMed 20512064)                |
| G0288  | Concentric phase: sternocostal head similarly excited in decline vs flat and flat vs chest press, and more excited in those than in the 45° incline (d 2.42 to 9.92; direction only)                                                                         | Abstract, Results                                              | Abstract (PubMed 31397215)                |
| G0288  | _Added after R1 I-1._ Clavicular head: concentric 45° incline > flat (94.3 % vs 83.7 % normalised RMS, significant); eccentric flat > every other exercise, including incline (62.2 % vs 31.1 %, significant). Exercise × phase interaction p = 0.001        | Abstract; Results, paragraph before Table 1; Table 1           | Author manuscript (AIR Unimi 2434/670735) |
| G0288  | _Added after R1 I-1._ Sternocostal head: flat > 45° incline in the concentric (80.5 % vs 61.1 %) and eccentric (35.7 % vs 27.3 %) phases, both significant. Ten competitive bodybuilders; 80 % of each exercise's own 1RM                                    | Abstract; Results, paragraph before Table 2; Table 2; Methods  | Author manuscript (AIR Unimi 2434/670735) |
| G0103  | _Added after R1 m-2._ Clavicular above sternocostal on the 45° incline and sternocostal above clavicular on the flat bench, each P < 0.001: a within-condition, between-head contrast. n = 13 men                                                            | Abstract                                                       | Abstract (PubMed 36334406)                |
| G1955  | Incline 45°, flat 0°, shoulder 85°, with 4.5 kg dumbbells. Clavicular: incline > flat, concentric P = 0.001 and eccentric P < 0.001. Sternal: flat vs incline not significant, P = 0.229 concentric and 0.779 eccentric. No experienced-vs-novice difference | Methods 2.1–2.3; Results 3.3, 3.4; Table 3                     | Full text (PMC4590897)                    |
| G0135  | Clavicular and sternocostal activation similar across flat, +25° and −25° with a wide grip at 6RM (reported p = 0.105–1.000, a range that also covers the posterior deltoid and latissimus dorsi)                                                            | Methods; Results, Bench positions                              | Full text (PMC5504579)                    |
| G1903  | The four pooled inclination studies are refs 35 (Costa Crispiniano 2016), 50 (Coratella), 53 (Lauver; data rows labelled "Cayot et al.") and 65 (Albarello)                                                                                                  | Results text before Figure 4; per-study data table; References | Full text (publisher PDF)                 |
| G1872  | Lower pectoralis greater at −15°, 0° and 30° than at 45° for the whole concentric contraction                                                                                                                                                                | Abstract                                                       | Abstract (PubMed 25799093)                |

## Appendix C — M1 metadata correction proposal for `source-pmid-26464884` (added after R1)

**Status: proposal only.** Research authored it on 2026-10-15. It edits no extraction,
screening record, published source or graph. The independent R2 review must check this
exact text before anyone applies it. Codex may not silently rewrite the extraction (AGENTS.md):
the edit in C.3 must land as a Research-authored extraction revision, and promotion then
regenerates the downstream records in C.4.

### C.1 Independent verification, 2026-10-15

All requests were made in this session between about 22:20Z and 22:35Z over lawful,
unauthenticated routes. Response bodies were kept in a scratch directory outside the
repository and are not committed.

| Route                                                                                                   | Bytes  | SHA-256 (first 16) | What it shows                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------- | ------ | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PubMed efetch, PMIDs 31397215, 25799093, 36334406, 20512064, 26464884, 33049982 (XML)                   | 57,429 | `6205afa5cf301094` | PMID 26464884: `ArticleIdList` gives PMC **PMC4590897** and DOI `10.1155/2013/612650`. Authors **Luczak Joshua; Bosak Andy; Riemann Bryan L**. _Journal of Sports Medicine (Hindawi)_ 2013, article 612650                         |
| PMC efetch PMC4590897                                                                                   | 61,890 | `ce67550eae2c773b` | Title matches the record. `article-id` pmid 26464884, doi `10.1155/2013/612650`. Contributors Joshua Luczak, Andy Bosak, Bryan L. Riemann. Licence CC BY 3.0. Epub 2013-05-15. Same bytes as R1                                    |
| PMC efetch PMC4234661                                                                                   | 82,560 | `5f2f7a008c073ae1` | "3D Simulation of an Audible Ultrasonic Electrolarynx Using Difference Waves", _PLoS ONE_ 2014, PMID 25401965, DOI `10.1371/journal.pone.0113339`, first authors Mills, Zara, Aegerter. Unrelated to this source. Same bytes as R1 |
| Crossref `works/10.1155/2013/612650`                                                                    | 3,961  | `5469e26583fc1325` | Authors Joshua Luczak (ORCID 0000-0002-5252-6253), Andy Bosak (ORCID 0000-0003-0733-7506), Bryan L. Riemann (ORCID 0000-0003-1850-0372). _Journal of Sports Medicine_, volume 2013. Licence CC BY 3.0                              |
| PMC ID converter `pmc.ncbi.nlm.nih.gov/tools/idconv/api/v1/articles/?ids=26464884,25401965&format=json` | 491    | `65fec8430fd9da55` | 26464884 → PMC4590897, DOI `10.1155/2013/612650`. 25401965 → PMC4234661, DOI `10.1371/journal.pone.0113339`                                                                                                                        |

R1's M1 finding is confirmed exactly. The recorded PMCID belongs to another article, and the
recorded authors (Luczak, Bailey, Smith, Chen) match no authoritative record. Title, year,
DOI, PMID, URLs and access level (`full-text-open`, CC BY 3.0) are correct.

### C.2 Where the wrong values live today (at `f65ca37`, unchanged since `fe83f53`)

| Path                                                    | Location                                                                                                    | Wrong value                                              |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `research/extractions/SBLA-009-source-extractions.json` | `X-G1955` `sourceSchemaFields.authors`                                                                      | `["Luczak", "Bailey", "Smith", "Chen"]`                  |
| same                                                    | `X-G1955` `sourceSchemaFields.identifiers.pmcid`                                                            | `"PMC4234661"`                                           |
| same                                                    | `X-G1955` `extraction.accessLadderSteps`, step `ladder-outcome-full-text-obtained`, `url` and `verbatim`    | `https://www.ncbi.nlm.nih.gov/pmc/articles/4234661`      |
| `research/screening/SBLA-009-screening-flow.json`       | record with `identifiers.pmid` `26464884`: `acquisition.fullTextSource`                                     | `https://www.ncbi.nlm.nih.gov/pmc/articles/4234661`      |
| same                                                    | same record, `acquisition.ladderStepsTried`, step `ladder-outcome-full-text-obtained`, `url` and `verbatim` | `https://www.ncbi.nlm.nih.gov/pmc/articles/4234661`      |
| `content/sources/source-pmid-26464884.json`             | `authors`; `identifiers.pmcid`                                                                              | Generated from `X-G1955` by `promote-sbla-009.mjs`       |
| `public/data/evidence-graph.v1.json`                    | node `source-pmid-26464884`, `recordChecksum` `5aa81257a28f6a41…`                                           | Checksum of the wrong record; no PMCID or authors stored |

The same ladder logs record the read fetch as
`ladder-3-repository … https://www.ncbi.nlm.nih.gov/pmc/articles/4590897: 200 (151516 bytes)`,
and the outcome step records the same 151,516 bytes under the 4234661 URL. The text actually
read was PMC4590897; only the recorded URL is wrong.

### C.3 Exact proposed edits (Research-authored extraction revision)

In `research/extractions/SBLA-009-source-extractions.json`, extraction `X-G1955`:

```diff
-        "authors": ["Luczak", "Bailey", "Smith", "Chen"],
+        "authors": ["Luczak", "Bosak", "Riemann"],
```

```diff
-          "pmcid": "PMC4234661",
+          "pmcid": "PMC4590897",
```

Both lines are shown with the extraction file's own indentation at `f65ca37`. The author
array keeps the convention of the production source records, surnames only. The complete
names, in byline order, are Joshua Luczak, Andy Bosak and Bryan L. Riemann.

**Access-ladder receipts.** The `accessLadderSteps` entry in `X-G1955` and the
`ladderStepsTried` entry in the screening record are dated receipts of the 2026-09-13 run.
This proposal does **not** rewrite their `verbatim` text after the fact. It proposes instead:

1. `research/screening/SBLA-009-screening-flow.json`, record for PMID 26464884:
   `acquisition.fullTextSource` `https://www.ncbi.nlm.nih.gov/pmc/articles/4234661` →
   `https://www.ncbi.nlm.nih.gov/pmc/articles/4590897`, the URL form this record's own
   `ladder-3-repository` step uses. This is a current pointer, not a receipt.
2. The extraction revision records, in its own revision note or remediation entry, that the
   2026-09-13 outcome step logged the wrong PMC URL and that the bytes read (151,516) were those
   of the PMC4590897 fetch logged in `ladder-3-repository`. If the revision's owner and its
   reviewer prefer to correct the `url` field of the outcome step as well, that is a choice for
   that revision; it must be visible in its diff and must keep the original `verbatim` text.

**Related consistency item (recommended, separable from M1).** `X-G1955`
`sourceSchemaFields.quality.notes[1]` reads "The clavicular result is phase-specific: it holds
in the eccentric phase. A phase-specific difference is not a whole-repetition difference and
is recorded as phase-specific." The full text contradicts it (Results 3.4 and Table 3:
incline greater than flat in both phases, concentric P = 0.001, eccentric P < 0.001), and R1
accepted R5 on that basis. The note is copied into the published source record, so it would
contradict the claim's corrected locator on any page that showed both. Proposed text: "The
clavicular result is not phase-specific in the full text: Results 3.4 and Table 3 report
greater clavicular activation on the 45-degree incline than on the flat dumbbell press in both
the concentric and eccentric phases. The abstract's concentric-phase sentence does not match
them." The R2 reviewer may accept M1 without this item.

### C.4 Downstream records an integrator would update after C.3 is accepted and applied

1. `content/sources/source-pmid-26464884.json`: regenerate with
   `pnpm content:slice:promote`. Expected changes: `authors` and `identifiers.pmcid` (and
   `quality.notes[1]` if the related item is accepted). Nothing else in the record.
2. `public/data/evidence-graph.v1.json`: regenerate with `pnpm graph:compile`. Expected
   change: the `recordChecksum` of node `source-pmid-26464884` only.
3. `research/screening/SBLA-009-screening-flow.json`: `fullTextSource` per C.3 item 1, in the
   same Research revision. `node scripts/evidence/research-integrity.mjs` must still pass.
4. Checks after integration: `pnpm content:slice:check`, `pnpm validate:content`,
   `pnpm validate:graph`, `pnpm validate:research`, `pnpm evidence:status` and `pnpm verify`.

**Not changed:** `content-drafts/syntheses/SBLA-009-atomic-claims.json` (the link keeps
`sourceId` `source-pmid-26464884`, and the R5 locator already names PMC4590897);
`content/claims/claim-bench-press-inclination-shifts-regional-activation.json` beyond the
Appendix A integration; `research/packets/sbla-009-evidence-packet.json` (lists the source ID
only); historical reviews and handoffs.

**Still blocking publication after M1 is applied:** the source's status check was due
2026-10-13 and is overdue (inherited, PLAN-003). No code renders `identifiers.pmcid` or
`authors` today (R1 §7.3), so nothing is exposed now; M1 must be closed before any source page
or claim evidence view renders them.
