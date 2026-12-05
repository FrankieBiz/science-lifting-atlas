# Handoff — premium interactive body explorer, 2026-12-05

Branch `FrankieBiz/body-explorer` (from `FrankieBiz/fix-app-interaction-polish`
@ `7264a3c`), worktree
`/home/frankbiz/orca/workspaces/science-lifting-atlas/body-explorer`.
Orca task `task_da757dbb82d5`. Not pushed; no PR (owner publishes after review).

## Objective

An aesthetics-first, Apple-like interactive human body for a lifting audience:
orbit, isolate any lifting muscle, peel layers, search, read about each muscle,
on phone and desktop. Evidence base: `~/.orca/bots/miscbot/research/{a-model-sources,b-ai-and-blender,c-design-and-tech}.md`.

## Status

_Living section — see "Final state" at the end for the last verified results._

## Decisions (and why)

1. **Source: Z-Anatomy, musculoskeletal + skin only** (per the dispatch). Pinned
   to `Z-Anatomy.zip` @ `bb293be4…` (sha256 `e0296885…`). The catalog is an
   allowlist; `build-plan.mjs` and the Blender exporter both refuse NC
   components (inner ear, kidney, white matter, brain). No BodyParts3D gap-fill
   was needed: every target muscle exists in Z-Anatomy.
2. **Skin is Z-Anatomy's own "Regions of human body" surface**, not a generated
   envelope. I first planned a voxel hull; then found the region patches form a
   complete skin. Mirrored (negative-scale) objects are re-wound in the exporter.
   Genital/anal regions are kept: removing them left a hole at the crotch.
3. **Porcelain head.** The head's skin (plus sclera and cornea, to close the
   eyes) is its own `head` layer that stays on through the superficial and deep
   layers and fades only at the skeleton stop. A flayed face read as gore, not
   Apple; a sculpted bust keeps the focus on lifting muscles. Facial and
   chewing muscles are therefore not in the catalog.
4. **One mesh per selectable structure, both sides joined.** 106 structures
   (83 muscles/groups, heads split where lifters care: delts, pec heads, traps,
   quads, hamstrings, gastrocnemius, biceps, triceps…). Left/right are not
   separately selectable; lifters train both.
5. **Look: warm graphite studio, satin terracotta muscle.** Light vs dark
   cyclorama was compared on the spike (see shots); dark won for ghost
   legibility and consistency with the rest of the site. Cheap subsurface:
   warm wrap-lighting on the diffuse term only. Per-vertex AO baked in Cycles
   per layer (each layer baked with only itself and the layers beneath, i.e. as
   it is seen when peeled to). Tendon/aponeurosis tint comes from Z-Anatomy's
   own tendon/cartilage material slots.
6. **No realtime shadows, camera-relative lights.** The spike used a fixed key
   with a shadow map; the back view went flat. Lights now ride with the
   camera (every angle is a hero shot) and baked AO provides self-shadowing,
   which also removes a shadow pass on phones. Floor contact is a static blob.
7. **No textures, so no KTX2.** The look needs no UVs or maps; geometry is
   meshopt-compressed with quantised attributes (normals 10-bit). KTX2 is moot.
8. **Two files:** `body-core.glb` (skin, head, superficial, skeleton) loads
   first; `body-deep.glb` loads on idle. Poster WebP shows until the first frame.
9. **Draft function text stays out of public builds.** "Action" and "trained
   in" text is editorial, not evidence-reviewed. It lives in
   `src/features/body-explorer/data/drafts.json` and is embedded only when
   `SBLA_012_PROTOTYPE=local-owner-review`; the public build shows names, TA2
   terms/ids, region and layer only. An e2e test asserts no draft sentence is
   in `dist`. AGENTS.md forbids publishing unsupported claims; this is the
   repo's existing fail-closed pattern.
10. **TA2 display = English TA2 term + TA2 id**, from Z-Anatomy's TA2.csv. Its
    Latin column has word-order errors (e.g. "Flexor superficialis digitorum
    superficialis"), so Latin is resolved but not shown.
11. **DESIGN.md extended**, not replaced: new "Body explorer" section with its
    own `--bx-*` tokens; no glass (owner: no glass-card dashboards), solid
    warm surfaces, one ember accent.
12. **Public route** `/explore/`, linked from the header ("Body") and the home
    hero. Deep links: `/explore/#latissimus-dorsi`.

## Failed approaches / dead ends

- `pkill -f blender` from a shell whose own command line contained the word
  killed the shell itself; use the PID.
- Region regex without anchors matched "Pectoral region" as "Oral region" and
  "Sternocleidomastoid region" as "Mastoid region" (chest discs in the head
  mesh). Anchored with `^(…)`.
- Mean surface normal to decide front/back framing: muscles are closed shells,
  so it cancels to ~0. Replaced by position relative to the trunk mid-plane.
- `PCFSoftShadowMap` is removed in three r187 (falls back with a warning); moot
  after decision 6.

## Open items

- **Legal (not a conclusion):** whether shipping CC BY-SA 4.0 model files inside
  a web app keeps the app code outside share-alike is a question for a lawyer
  (research A flags it). The app keeps the assets in their own directory with
  `LICENSE.md`/`NOTICE.txt` and an in-app credits sheet, and states the
  boundary; that is compliance hygiene, not a legal opinion.
- Z-Anatomy credits BodyParts3D as CC BY-SA 2.1 JP while DBCLS now states CC BY
  4.0; we carry Z-Anatomy's attribution verbatim.
- Real phone frame rate is unmeasured (no device here). Headless numbers are a
  proxy only.
- Draft action text needs the evidence pipeline before it can be public.
