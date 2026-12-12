# Product

<!-- impeccable:product-schema 1 -->

> **How this file was made (2026-12-12).** `/impeccable init` needs an owner
> interview, which a dispatched agent cannot run. Every fact below is taken
> from the repository and cites its source. No owner interview took place, so
> treat this file as inferred until the owner reviews it. Items marked
> **unconfirmed** are open decisions or facts the repository does not settle.
> Where this file and [`docs/product/master-plan.md`](docs/product/master-plan.md)
> disagree, the master plan wins.

## Platform

web

Release 1 is a desktop, tablet and mobile web app. Native mobile apps are
excluded (master plan §4.1, §4.2).

## Users

- **Primary: the serious lifter** (master plan §3.1). They train consistently
  and know the common exercises. They keep running into conflicting claims
  online, and they want decisions grounded in anatomy and research without
  reading every paper. Their jobs: understand what a muscle does and why it
  matters for training. Find exercises that plausibly load it, and why.
  Compare similar exercises by mechanics, constraints and evidence, not
  popularity. Trace a claim to its sources and see how confident the project
  is.
- **Secondary: the coach or personal trainer** (master plan §3.2). They need
  defensible explanations and citations quickly, for programming and client
  education. They compare movements by target, joint demands, setup
  constraints and substitutions, and they share stable links to specific
  muscles, exercises, claims or evidence views.
- **Observed use, unconfirmed as a durable audience:** the 2026-12 explorer
  handoffs aim `/explore/` at showing anatomy and kinesiology professors on a
  laptop or projector, through a clicker-friendly guided tour
  (`.agents/handoffs/atlas-pro-visual-2026-12.md`,
  `.agents/handoffs/atlas-a-content-2026-12.md`).

## Product Purpose

A free, premium, evidence-first web atlas. Users explore human anatomy,
understand muscle function, connect muscles to exercises, and inspect the
evidence behind every meaningful training claim (master plan, Goal).

Core promise (master plan §1): _select any trainable structure on a human
body, understand what it does, see how exercises load it, and inspect the
evidence and uncertainty behind every meaningful claim._

Success is measured by privacy-preserving product signals, not page views
(master plan §3.3): findability ≥80 %, related-entity exploration ≥35 %,
evidence engagement ≥12 %, unmoderated comprehension ≥85 %, trust rating
≥4/5, 100 % content and citation integrity, 0 unresolved WCAG 2.2 AA failures,
and LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at p75.

## Positioning

It is a visual evidence graph for resistance training. It is not a fitness
blog, an exercise list, a workout tracker or an AI chatbot (master plan §1).
Every route (body, muscle, exercise, movement or question) converges on the
same typed records and atomic claims. Each claim is authored and reviewed
once, carries a certainty grade, applicability and exact source locators, and
is reused on every page that shows it. Publication fails closed: a claim is
public only when an owner-approved manifest names its exact checksum (master
plan §2.1; `docs/superpowers/specs/2026-08-29-science-based-lifting-atlas-design.md`).

## Operating Context

- Built entirely by AI agents. The human owner is product owner and final
  approver: vision, naming, scope, gate approvals and public releases (master
  plan §13.1). The owner wants short decision packets, not raw model debate.
- Roles and write boundaries (Codex builder, Claude Research, Claude Review)
  are set in [`AGENTS.md`](AGENTS.md) and
  [`docs/runbooks/operating-policy.json`](docs/runbooks/operating-policy.json).
  The task queue is master plan §18 (`SBLA-001` to `SBLA-020`). Delivery runs in
  three lanes (Product, Evidence, 3D) under
  [ADR 0007](docs/adr/0007-throughput-and-parallel-delivery.md).
- Users reach content through the 3D body explorer at `/explore/`, search, the
  source bibliography, source records and the methodology page.

## Capabilities and Constraints

**Built on `main` (2026-12-12):**

- Static Astro site with TypeScript. No runtime database, accounts or model
  calls ([ADR 0001](docs/adr/0001-static-first-architecture.md)).
- A typed, Zod-validated knowledge graph compiled at build time
  (`public/data/evidence-graph.v1.json`).
- The normal build ships the home shell, the source bibliography, source
  records, the methodology page and the `/explore/` 3D body explorer
  (three.js, Z-Anatomy-derived models, guided tour, layer peel). Anatomy,
  muscle, exercise and comparison pages exist only in the local owner-review
  build (`pnpm dev:prototype`), under a "not for distribution" banner
  (DESIGN.md §6).
- A GitHub Pages deploy workflow exists (commit `e27dbfb`). Whether it is
  the production host is **unconfirmed**. ADR 0003 records the accepted
  hosting decision.

**Constraints:**

- Operating cost target is $0/month, excluding the anatomy asset and the
  domain. No service may auto-upgrade (master plan §11.8, ADR 0005).
- Progressive enhancement. Core learning and navigation must work without
  WebGL, with reduced motion, with data saving, and with assistive technology
  (master plan §2.1 principle 7).
- Node 24.20.0 and pnpm 11.24.0, pinned exactly (AGENTS.md, Runtime).
- Code is GPL-3.0-only. 3D models and catalog data are CC BY-SA 4.0 from
  Z-Anatomy (README, Licensing).
- Analytics is optional. If used, it is cookieless and aggregate, with an
  enumerated event list and no raw queries or free text (master plan §11.8).

**Terminology:** claim, source, certainty (established descriptive fact,
high, moderate, low), applicability, approval manifest, owner review,
evidence graph. Enforced by the claim and source schemas (master plan §§9–10).

**Open decisions (unconfirmed):**

- **ADR 0008 two-tier pivot.** The branch
  `codex/sbla-adr-0008-two-tier-pivot` records owner approval on 2026-12-08.
  It keeps evidence-graded claims and adds an ungraded "Practical guidance,
  not evidence-graded" layer. Scope widens to general strength, bodyweight,
  mobility and conditioning. It is **not merged into `main`**. This file
  describes `main` and does not yet reflect that scope.
- Male and female body presentations depend on the asset licence and the
  performance budget (master plan §4.1). The shipped explorer has one
  Z-Anatomy model.
- The content licence for editorial and evidence content is undecided. It is
  all rights reserved until the owner chooses (README, Licensing).
- Product name and branding: ADR 0008 defers naming.
- Which earlier product line is canonical (`FrankieBiz/puffin` versus the
  merged line) was open on 2026-12-05 (`.agents/handoffs/resume-2026-12.md`).
  Current status is **unconfirmed**.

## Brand Commitments

- Name: Science-Based Lifting Atlas (README). ADR 0008 defers any rename.
- Voice: calm, precise, calibrated to the evidence. Use contextual
  conclusions ("prefer A when…; prefer B when…; evidence is insufficient
  for…") instead of winners or rankings (master plan §5.4, §9.5).
- Never imply medical review, peer review, clinician review or institutional
  endorsement that did not happen. A dual-model AI review is never called
  "expert review" (master plan §2.1 principle 10, §2.2).
- The visual direction, Clinical Cinematic, is recorded in
  [`DESIGN.md`](DESIGN.md). It is not repeated here.

## Evidence on Hand

- One reviewed evidence slice: pectoralis major, barbell flat bench press and
  standing cable fly. It has 23 approved claims and 67 sources. The claims are
  **not published**, because publication needs owner approval of an exact
  batch manifest (README).
- Explorer anatomy content: 336 anatomy facts (Gray 1918 and StatPearls, with
  locators) and 36 movement-lens items from 13 PubMed EMG sources, under
  `content-drafts/body-explorer/` and `research/body-explorer/`. They ship only
  when an independent verdict passes their exact checksum
  (`.agents/handoffs/atlas-a-content-2026-12.md`).
- Do not fabricate: there are no testimonials, user research results, usage
  numbers, press, or expert or clinician reviews. None exist in the
  repository.

## Product Principles

Condensed from master plan §2.1:

1. **Evidence is a visible product feature.** Certainty, study type,
   applicability and update status are readable without the methodology
   paper.
2. **The anatomy model is navigation, not decoration.** Every selectable
   structure maps to a stable content ID.
3. **No fake precision.** No rankings, activation percentages or universal
   prescriptions drawn from ambiguous literature. Separate fact, synthesis and
   inference.
4. **One canonical fact, many presentations.** A claim is reviewed once and
   rendered from its record everywhere. It is never re-written from model
   memory.
5. **Progressive enhancement and static-first.** Nothing important depends on
   WebGL, JavaScript or motion.

## Anti-goals

Release 1 excludes the following (master plan §4.2, §2.2):

- Workout logging, personal records, progress analytics, program builders or
  prescriptive routines.
- Accounts, profiles, favorites, comments, social features and user-generated
  content.
- Nutrition, supplementation, injury diagnosis, rehabilitation, pain triage
  or individualized medical advice.
- A public free-form chatbot, or automated paper summaries published without
  review.
- Exercise leaderboards, context-free "best exercise" rankings, and "muscle
  activation percentage" heat maps.
- Presenting EMG amplitude as hypertrophy, or acute pump, soreness or
  hormones as long-term growth evidence.
- Treating "no significant difference" as proof of equivalence.
- Hiding contradictory evidence, null results, limitations or corrections.
- Copying paywalled text, figures or tables.
- A long marketing page. The product itself is the hero (master plan §6.1).
- Monetization at launch (master plan header).

## Accessibility & Inclusion

The target is WCAG 2.2 Level AA. The release gate is zero unresolved
applicable A or AA failures across a representative page and state matrix.
That matrix covers keyboard, screen reader, reflow and zoom, reduced motion,
contrast, touch, no-WebGL, loading, error and open-drawer states. Ambiguity
defaults to fail. The 3D explorer must offer every action by keyboard, have
no drag-only control, keep a semantic anatomy list in sync with the
selection, and announce selection and layer changes (master plan §7.5).
Conformance is **not** claimed today (`.agents/handoffs/resume-2026-12.md`
removed a false conformance claim).
