# ADR 0008 proposal delivery — 2026-12-08

This is a coordination note, not an acceptance handoff. ADR 0008 remains
**Proposed (pending owner approval)**. The inherited failed required check
blocks a formal acceptance handoff; the local proposal commit is explicitly
requested by the dispatch. The ledger claim remains pending that handoff.

## Objective and ownership

Draft the owner-selected Option A two-tier general training pivot, preserving
scientific review and all existing publication gates. Worktree:
`/home/frankbiz/orca/workspaces/science-lifting-atlas/atlas-adr-pivot`.
Branch: `codex/sbla-adr-0008-two-tier-pivot`, created from fetched `origin/main`.
The exact starting commit is recorded in `docs/runbooks/current-work.md`.
No merge, push, PR, installation beyond existing tooling, or asset changes.

## Changed files and amended passages

- `docs/adr/0008-two-tier-general-atlas.md`: proposed ADR, under 1,200 words.
- `docs/adr/README.md:28`: proposed index entry.
- `docs/product/master-plan.md`: only the following passages, each marked
  “Amended by ADR 0008 (proposed)”:
  - §1: product identity (25), proposal status (27), core promise (31–33),
    structured two-tier records (35), movement scope (40), guidance layer (44).
  - §2.1: practical takeaways and separation of tiers (58–59).
  - §2.2: reviewed factual claims and anti-evidence-washing rule (68–69).
  - §4.1: record types (140), catalog scope (141), guidance presentation (145).
  - §4.2: continued exclusions (168).
  - §9: layer boundary (515); §9.1 expanded questions (519); §9.3 taxonomy
    boundary (542); §9.4 no certainty for guides (559); §9.8 unchanged claim
    review and separate guidance checks (679).
- `docs/runbooks/current-work.md`: exact-path claim and pending state.
- `.agents/handoffs/adr-0008-two-tier-pivot.md`: this delivery note.

`AGENTS.md` has no resistance-training-only product description and needed no
change. No code, tests, claims, sources, content records, explorer files, or
geometry changed.

## Verification

Runtime: Node v24.20.0 through `fnm exec --using 24.20.0`; pnpm 11.24.0.
`pnpm install --frozen-lockfile` exited 0, already up to date.

Untouched base and edited candidate both ran `pnpm verify`: **exit 1** at
`pnpm test`, specifically `tests/unit/source-status-refresh.test.ts:901`,
“refreshes twice with stable identifiers, versions and truthful provenance:
no-openalex”. Both runs: **400 passed, 1 failed**; the unexpected
`openalex-work` receipt is the same failure in both. Formatting, ESLint, and
Astro type-check passed (134 files; 0 errors/warnings/hints).

Because `verify` short-circuits, all twelve later steps were run individually
and **each exited 0**: `content:slice:check`, `validate:content`,
`lint:content-prose`, `validate:graph`, `validate:research`, `evidence:status`,
`evidence:explorer`, `build`, `test:portability` (20 tests),
`verify:foundation`, `assets:spike`, `assets:decision`.
All 18 local links in the ADR and ADR index resolve (9 in each file).
No additional verification step failed because of these docs changes.

Detailed session logs are in `/tmp/atlas-adr-0008-base-verify.log`,
`/tmp/atlas-adr-0008-final-verify.log`, and
`/tmp/atlas-adr-0008-check-results.json`; this note records the durable results.
No browser, physical-device, or Apple-platform validation was needed or run
for this documentation-only proposal.

## Three owner approvals and next step

1. Ratify the broader finite movement scope while retaining the existing
   Release 1 exclusions and separate catalog approval.
2. Approve the `PracticalGuide` boundary, exact visible label, and distinct
   editorial/publication checks without weakening any graded claim review.
3. Ratify retaining free Z-Anatomy and require reconciliation of Gate A's
   historical rejection with licensing evidence; no license waiver, purchase,
   geometry work, or commercial-rights approval is implied.

The coordinator should present the proposed ADR for owner approval. After
approval, assign bounded schema/rendering/publication work and reconcile the
plan sections identified in the ADR before enabling any practical guides.
Keep the existing no-openalex investigation with the UI lane; this task did
not attempt a fix. Do not treat this proposal or its commit as self-accepted.
