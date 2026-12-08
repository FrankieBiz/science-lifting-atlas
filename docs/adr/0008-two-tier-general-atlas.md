# ADR 0008 — Two-tier general training atlas

- Status: Accepted (approved by the owner as proposed on 2026-12-08)
- Date: 2026-12-08
- Task: Owner-requested Option A pivot
- Supersedes: on acceptance, the resistance-training-only scope in master plan
  §§1 and 4 and the claim-only authoring boundary for practical guidance in
  ADR 0002 D4. Partially amends ADR 0007 D4 as described below. The proposed
  Z-Anatomy direction requires reconciliation of Gate A's source decision;
  it does not supersede licensing gates.

## Context

The owner selected Option A: retain evidence-graded claims and introduce a
separate, explicitly ungraded coaching layer, covering general strength,
bodyweight training, mobility, and conditioning. Routine setup instructions
need a structured home without implying that each cue is a scientific finding.
The owner also directed retaining free Z-Anatomy for now; naming is deferred.

The [master plan](../product/master-plan.md) currently describes a
resistance-training evidence graph. [ADR 0002](0002-content-data-and-graph.md)
requires typed claim references, while [ADR 0007](0007-throughput-and-parallel-delivery.md)
retains independent review for every claim. [Gate A](../product/gates/SBLA-006-asset-decision.md)
selected a 2D-authoritative BodyParts3D enhancement and rejected combining it
with Z-Anatomy. That historical decision must remain visible.

This document and plan passages marked “Amended by ADR 0008 (proposed)” are a
proposal, not approval or permission to publish. Accepted rules and current
validators remain operative until owner approval and separately reviewed
implementation reconcile the affected contracts.

## Decision

### Tier 1 — Evidence-graded claims

Keep the existing `Claim` and `Source` models, stable IDs, exact citation
locators, applicability, certainty, source-status checks, independent
citation-entailment and adversarial review, and owner-approved publication
manifests. Factual anatomy, mechanics, physiological effects, comparative
outcomes, and safety assertions remain claims even when embedded near a cue.
Their wording must render from approved records, never from model memory.

ADR 0007's risk-scaled acquisition pipelines stay: authoritative references for
established descriptive anatomy/function, targeted searches for mechanics,
acute response and safety/context, and all thirteen §9.8 stages for
longitudinal, comparative, and evidence-backed practical synthesis. Every
graded claim retains its full applicable review; no claim is exempted by
calling it guidance. The existing `practical-synthesis` claim type remains
graded and linked to its underlying reviewed claims.

### Tier 2 — Practical coaching guidance

Introduce a separate, schema-validated `PracticalGuide` record in a subsequent
implementation task. Its minimum contract is a stable ID, related entity IDs,
guidance kind (setup, execution cue, variation, or general practice note),
ordered instructions, context/limitations, and editorial reviewer/date. Any
supporting claim references must resolve to separately approved claims.
Exact serialization, storage paths, and publication fields require a reviewed
schema change; this proposal creates no content records.

Every rendered guide must carry the exact visible label **“Practical guidance,
not evidence-graded”**, including in summaries and shared presentations.
Guides must remain visually distinct from evidence blocks and carry no
certainty badges, scientific audit stamps, or citation styling that implies
their instructions are graded. Linked evidence appears in separately labelled
claim blocks and does not confer a grade on the guide.

Guidance permits observable instructions and explicitly contextual coaching
preferences, not unreviewed claims of effectiveness, superiority, injury
prevention, or treatment. For example, an instruction to adjust a seat belongs
here; an assertion that the adjustment improves growth requires a reviewed
claim. A guide containing an unsupported factual rationale must have that
rationale removed or routed through Tier 1; a disclaimer is insufficient.

Guides receive schema, editorial boundary, UX, accessibility, and owner
publication-scope checks under the Build-tier process, rather than scientific
grading or a thirteen-stage review per cue. Code that classifies, validates,
renders, or publishes either tier remains Publish-tier work under ADR 0007.
Owner publication approval is retained; a later implementation must define
the guide approval record explicitly before any guide can become public.

### What changes and what stays

- Expand the finite movement catalog to strength, bodyweight, mobility, and
  conditioning. Keep the 75–120 planning envelope pending the owner-approved
  catalog and observed production throughput; no new catalog is approved here.
- Retain free Z-Anatomy as the current 3D direction, with no purchase or
  geometry changes. Before a reconciled asset decision can be accepted,
  archive rights/attribution evidence and resolve Gate A's license-clarity
  rejection under existing gates. This is not legal clearance, a license
  exception, or authorization for closed-source commercialization. Keep the
  authoritative accessible 2D/text path and optional 3D enhancement.
- Keep [static-first delivery](0001-static-first-architecture.md),
  [hosting boundaries](0003-hosting-and-asset-delivery.md),
  [analytics rules](0004-analytics.md), the
  [$0 infrastructure constraint](0005-zero-cost-infrastructure-model.md), and
  [quality gates](0006-execution-quality-and-validation-gates.md).
- Keep accounts, tracking/logging, program generation, nutrition,
  rehabilitation, individualized medical advice, and unrestricted AI chat
  outside Release 1. No brand or repository rename.

## Consequences

Readers gain practical instructions across more training modalities while
retaining inspectable evidence for scientific assertions. Authoring needs two
explicit record/rendering paths and methodology disclosures explaining their
different review meanings.

After approval, a bounded follow-up must reconcile master plan §§4.4, 6, 10,
12.3 and 19, schemas, publication records, prose linting, search/share rendering,
and operating guidance before enabling `PracticalGuide`. It must demonstrate
that unsupported scientific assertions cannot pass through guidance and that
labels survive every presentation. Existing claim/source data, evidence
reviews, publication eligibility, explorer behavior, and geometry are unchanged
by this documentation proposal.

## Risks

**Evidence-washing** is the main risk: ungraded advice could inherit authority
from nearby citations or anatomy visuals. Mandatory labels, distinct styling,
typed records, boundary checks, and editorial review mitigate it. Ambiguous
rationales route to Tier 1. Broader coverage also risks catalog inflation;
the owner still approves the finite catalog. Z-Anatomy's unresolved historical
license decision remains a separate acceptance dependency, not a reason to
weaken licensing checks.

## Alternatives considered

- Evidence-optional pages or bibliography-only fitness encyclopedia: rejected
  because they lose claim-level accountability.
- Keep every cue in the graded layer: rejected because an instruction need
  not assert a scientific effect.
- Purchase a replacement 3D model or rename now: deferred by owner direction.

## Reversal cost

Low for this unimplemented proposal. Later reversal must remove or migrate
guide records without changing claim provenance or stable entity IDs. Asset
source replacement would require its own measured and licensed migration.
