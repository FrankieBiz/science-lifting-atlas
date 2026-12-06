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

Done and verified locally; see "Final state" at the end.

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
- The accepted SBLA-005 asset scorecard (`pnpm assets:spike`, `docs/licenses/`)
  still lists Z-Anatomy as "INELIGIBLE — mixed licensing". This work follows
  the owner's 2026-12-05 dispatch (Z-Anatomy musculoskeletal + skin only, NC
  parts excluded) instead; the scorecard and its gate were not edited. A
  follow-up should record the new decision as an ADR and update the inventory
  once the licence evidence is re-verified (that gate is date-expired anyway).
- The 2D-authoritative Gate A decision and the old SVG `AnatomyViewer` are
  untouched; the explorer is a separate page. Retiring or merging them is an
  owner call, as is the existing `FrankieBiz/puffin` vs this-branch product-line
  question from `resume-2026-12.md`.

## What still looks off (art direction, honest)

- Pec/sternum junction and some aponeurosis edges are jagged: that is the
  Z-Anatomy source geometry; fixing it means hand retopology of hero muscles.
- Hands and feet read busy (many thin tendons at this scale).
- Muscle surfaces are smooth satin with no fibre direction (no UVs, no normal
  maps). Close-ups look sculpted rather than fibrous; a baked fibre normal map
  is the next quality step if UVs are added.
- When the skin head is ghosted during isolation the skull with teeth shows
  through faintly; acceptable but slightly morbid.
- Mid-peel frames have mild transparency sorting artefacts (transitional only).
- Transparent ghosts sort per object, so overlapping ghosts can flicker
  slightly while orbiting.

## Final state (2026-12-05)

Commits on `FrankieBiz/body-explorer`: `dc640fa` (explorer + pipeline),
`da431c2` (look/framing/measurement), `3cc9943` (accessibility), plus this
handoff update.

Run: `pnpm install --frozen-lockfile && pnpm dev`, open
`http://localhost:4321/explore/` (public build: names + TA2 only). Owner review
with draft function text: `pnpm dev:prototype` → same URL.

Gates (Node 24.21, pnpm 11.24.0): pass — `format:check`, `lint`, `typecheck`,
`content:slice:check`, `validate:content`, `lint:content-prose`,
`validate:graph`, `validate:research`, `build`, `test:portability`,
`verify:foundation`, `assets:decision`, `test:a11y`, `test:visual`,
`test:performance`, `test:e2e` (12/12, 5 new explorer tests),
`test:prototype` (7/7). `pnpm test`: 352/353 — the one failure is the known
date-expired `asset-spike.test.ts`. `evidence:status` and `assets:spike` fail
on the same calendar expiries as `main`; not touched. axe-core 4.14.1 (one-off,
not committed) on desktop, selected, phone-selected, search and credits states:
0 violations after fixes.

Sizes: `body-core.glb` 2.01 MB (1.53 MB gzip on the wire; 366k triangles, 69
meshes), `body-deep.glb` 0.77 MB (136k triangles, 44 meshes, idle-loaded),
`poster.webp` 70 KB, explorer JS 749 KB raw / 186 KB gzip (three.js,
camera-controls, GLTFLoader, meshopt decoder, catalog). Draw calls 113.

Headless frame time (`node scripts/body-explorer/measure.mjs <url>`; GPU-synced
with readPixels): Intel Panther Lake iGPU via ANGLE/GL — 16.6 ms median frame
interval (vsync-capped 60 fps) at 390×844@2 and 1440×900@1, 2.1 ms CPU in
`render()`, same while isolated; first frame 0.6–1.1 s on localhost.
SwiftShader (software): 250–570 ms per frame — not representative of phones.
**Real phone fps is unmeasured.**

Screenshots: `~/.config/orca/chat-scratch/69d6b32b0dd484b43c1a45a00fa847da/body-explorer-shots/`
(heroes at 390/768/1440, isolate, skin/deep/skeleton/mid-peel, reduced motion,
search, credits, owner-review draft text).

Next concrete step: owner looks at `/explore/` on a real iPhone/Android
(`pnpm build && pnpm preview --host`), then decides on (a) publishing the
public build of the page, (b) sending drafts.json through the evidence
pipeline, (c) the CC BY-SA boundary question with a lawyer.

## Polish pass (2026-12-05, Orca task `task_47afc8394959`)

Owner asked for Apple product-page polish before anything is pushed. Commits:
`9a139ee` (look, framing, transitions, chrome, assets) and this handoff update.

### Look iterations (one line each on what still looked wrong)

1. **polish-1:** composition fixed (headline left, figure right, porcelain
   hands and feet). Still wrong: fibre relief read as sand on the abs; muscle
   still too orange; chest isolate exposed a grinning skull through the
   ghosted head.
2. **polish-2:** rose-terracotta colour reads as clay; phone and 768 heroes
   fill the screen. Still wrong: abs still slightly grainy, and the ghosted
   head was a large pale shape during isolation.
3. **polish-3:** fibres are a quiet striation that only appears up close
   (rectus abdominis isolate shows tendinous intersections cleanly); head,
   hands and feet stay solid and dim instead of ghosting. Still wrong: see
   "Remaining flaws".

### What changed

- **Framing:** 27° lens, three-quarter turn (0.42 rad) from slightly below
  chest height; the figure fits the area the chrome leaves free (top bar and
  scrubber) and, on screens ≥ 1100 px, the right two thirds beside a new
  editorial headline ("Every muscle you train.") with Chest/Back/Shoulders/
  Core/Legs quick starts. The first live frame is the hero framing (it matches
  the poster), then a slow ±10° idle drift starts; any pointer, wheel, touch
  or key stops it for good. No drift under reduced motion. `?static` disables
  it for screenshots and tests.
- **Materials:** procedural fibre relief (anisotropic value noise along each
  muscle's principal axis, computed per mesh at load, applied as a
  screen-space bump, skipped where sub-pixel); per-muscle tonal variation;
  deep muscles a touch darker; lighter, glossier tendons; ivory bone with
  mottling and an exposure-based edge lift; stronger cavity term. Floor: a
  baked light pool with soft contact shadows. CSS vignette (no post pass).
  Depth of field was not added: it needs a full-screen pass, which the phone
  budget does not allow.
- **Mesh flaws:** muscle shells are Laplacian-relaxed (3 iterations,
  volume-preserving) before the AO bake. Hands and feet are now porcelain
  (Z-Anatomy skin regions, new `skin-extremities` node in the `head` layer):
  that hides the busy distal tendons. They become ghosts only when the hand
  or foot intrinsic muscles are isolated.
- **Transitions:** isolation ghosting ripples outward from the selection
  (0–160 ms delay by distance); re-selecting re-targets every spring from its
  current value, so rapid reversal never queues. Deep muscles hidden behind a
  superficial ghost are not drawn (a measured win, see below). Layer peel
  travels down the body as a wave. Camera eases to isolates with a slower
  smoothTime (0.42 s), restored when the user takes control.
- **Scrubber:** a tap animates to the stop; a drag scrubs directly and
  rubber-bands past either end; release projects momentum to the nearest stop.
- **Chrome:** the vertical undo/redo/zoom rail is gone. One quiet "View"
  button opens a tool row (turn, zoom, reset); a "Reset view" pill appears only
  after the camera has been moved. The card shows TA2 ids as small tabular
  meta lines. Phone sheet: draggable with peek and full detents, flick
  projection, pull down to dismiss; the scrubber hides while it is open.
- **Loading:** two posters captured from the live renderer
  (`poster.webp` 540×1200@1.5 contained, `poster-wide.webp` 1440×900 covered on
  ≥ 1100 px); deep-layer meshes fade in instead of popping.

### Measurements (headless Chromium, Intel Panther Lake iGPU, ANGLE/GL, vsync off)

`node scripts/body-explorer/measure.mjs <url> uncapped`. GPU-synced frame
intervals, median over 150 orbit frames. Runs vary ±2–4 ms on this machine;
these are two runs each.

| View                   | Before (`09add40`) | After (`9a139ee`) |
| ---------------------- | ------------------ | ----------------- |
| Phone 390×844@2, hero  | 6.2 / 6.3 ms       | 7.0 / 11.6 ms     |
| Phone, isolated lats   | 7.7 / 7.0 ms       | 5.6 / 6.1 ms      |
| Desktop 1440×900, hero | 7.3 / 3.7 ms       | 7.8 / 8.8 ms      |
| Desktop, isolated lats | 6.0 / 6.9 ms       | 5.3 / 5.6 ms      |

The hero costs more (bigger figure on screen, fibre and mottle shading); isolate
costs less (buried ghosts culled, no fibre on ghosts). Stated budget: ≤ 12 ms
median on this iGPU uncapped in every state, and 60 fps vsync-capped.
**Real phone fps is still unmeasured.** Payload: `body-core.glb` 2.01 MB,
`body-deep.glb` 0.77 MB (unchanged budget), posters 93 KB + 51 KB, explorer JS
758 KB raw / 189 KB gzip (+3 KB).

### Gates after the polish

`format:check`, `lint`, `typecheck`, `build`, `test:portability`,
`verify:foundation`, `assets:decision`, content/graph/research checks,
`test:a11y`, `test:visual`, `test:performance` pass; `test:e2e` 13/13 (new
phone-sheet/view-tools test), `test:prototype` 7/7; `pnpm test` 352/353 with
the known date-expired `asset-spike` failure; `evidence:status` and
`assets:spike` fail on the same calendar expiries as `main`. axe-core 4.14.1:
0 violations in hero, selected, phone-selected, search and credits states.

Screenshots: `~/.config/orca/chat-scratch/69d6b32b0dd484b43c1a45a00fa847da/body-explorer-polish/`
(review set from `scripts/body-explorer/shot-set.sh`, plus `compare-*.png`
before/after for the 1440 and 390 heroes and the isolated lats).

### Remaining flaws (harsh)

- Porcelain hands end at the wrist with a visible cut edge; up close it reads
  as a mannequin glove over the radius/ulna.
- Bones dim only slightly during isolation; at close range the skeleton still
  competes with the selected muscle.
- Source-geometry ragged edges remain at the pec/sternum border and some
  aponeuroses (relaxing softened them, it did not remove them).
- Fibre direction is a single principal axis per muscle: fan-shaped muscles
  (pec, traps, lats) get parallel rather than radiating striation.
- Mid-peel frames still show mild transparency sorting between overlapping
  translucent muscles.
- The hero headline copy is mine ("Every muscle you train."); the owner may
  want different wording.

## Second polish pass from two critiques (2026-12-05, Orca task `task_a02c35fcaec0`)

Inputs: `~/.orca/bots/miscbot/research/critic-codex.md` (C1–C12) and
`critic-antigravity.md` (A1–A12), both reviewing `c75f315`. Commit `8e4af40`
(all code, assets, posters, tests) plus this handoff update.

### Headline decision

**"The anatomy of lifting."** with **"Rotate the body. Select a muscle.
Explore four layers."** (C10's wording). It names the subject without a
marketing promise, works on every layer, avoids the "muscle… muscles"
repetition A11 flagged, and is pointer-agnostic. The orange brand eyebrow is
removed (C10); A11's "Every layer. Every lift." was close but reads as a
slogan.

### Triage — raised by both critics (fixed first)

| Item                                                                                 | Critics      | Status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Mesh flaws: wrist cuff, hollow/broken head, auricle holes, pec/sternum and lat edges | C1, A4       | **Fixed in part.** Head and hands/feet: every open boundary is filled and domed outward before subdivision (closed eyelids like a carved bust, closed neck/occiput, rounded wrist/ankle ends); weld raised to 1.2 mm. Wrist regions moved into the porcelain hand so carpals are covered. Muscles: 4 relax iterations with border lambda 0.75, simplification with unlocked borders, tendon mask feathered over two neighbour passes, AO floored at 0.32 so creases never go black. Pec lower borders are still visibly irregular up close (source outline). |
| Brown-on-brown palette                                                               | C9, A3       | **Fixed.** Neutral charcoal stage and surfaces (`#1f2023 → #0b0c0d`, surface `#1a1b1e`, white hairlines); muscle `#8a3d36`; bone `#cec5b6`; skin alabaster `#cfc9c0`; peach reserved for selection and focus.                                                                                                                                                                                                                                                                                                                                                |
| Plastic/clay material, camera-locked lighting                                        | C2, A3       | **Fixed.** Key light now in world space (≈40° up, front-left), weak camera fill, restrained cool rim, environment no longer rotates with the camera. Muscle roughness 0.58, sheen 0.2, scatter wrap 0.3, fibre relief 0.00012 m.                                                                                                                                                                                                                                                                                                                             |
| Isolation hierarchy; un-dimmed cartilage                                             | C3, A2       | **Fixed.** New `uDim`/`uDimColor` applied after the cartilage/tendon blend (cartilage and discs now dim with bone); bone dim 0.68 toward `#2b2b2d`, porcelain head/hands 0.7.                                                                                                                                                                                                                                                                                                                                                                                |
| Tablet (768) composition                                                             | C4, A7       | **Fixed.** Below 1024 px the inspector is a bottom sheet (max 640 px wide, centred); the camera frames into the space above it. Side panel from 1024 px, 24 px inset.                                                                                                                                                                                                                                                                                                                                                                                        |
| Phone sheet: empty 675 px detent, model occluded, camera not updated on tap          | C5, A7       | **Fixed.** Content-sized sheet (max 76svh), peek = grabber + title + parts + the layer bar's reserve; full only offered when there is more; every detent change goes through one `layoutSheet()` that re-frames the camera from the detent's resting height (not the mid-transition rect). Prev/Next restored on phones; the layer control stays usable over the sheet. Real-touch drag feel still unvalidated.                                                                                                                                              |
| Mid-peel transparency veils                                                          | C6, A6       | **Fixed differently.** Layer peeling now dissolves with hashed alpha (opaque, depth-correct) and each mesh transitions over a third of the step, staggered by height, so only a narrow band is partial. Ghosts stay alpha-blended without depth writes, ordered skeleton → deep → superficial → head → skin. Held mid-scrub frames show a stipple band (see remaining flaws).                                                                                                                                                                                |
| Poster seams / loading label                                                         | C8, A8       | **Fixed.** Posters are captured without the floor (no image edges), the narrow one at exactly 390×844@2; "Loading the body…" is a pill above the scrubber on desktop and under the onboarding row below 1100 px. Verified with GLBs delayed 6 s at 390/768/1440.                                                                                                                                                                                                                                                                                             |
| Headline and <1100 onboarding                                                        | C10, A8, A11 | **Fixed.** See above; region chips sit under the top bar below 1100 px until something is selected.                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Search rows, credits spacing                                                         | C11, A10     | **Fixed.** Credits use explicit spaces around links (e2e asserts "from Z-Anatomy", "licensed CC BY-SA 4.0", "from BodyParts3D"); phone search rows stack; Material-style underline and left accent bar removed; scroll fade mask; regions ordered chest, back, shoulder, arm, forearm, core, hip, thigh, leg, neck.                                                                                                                                                                                                                                          |
| View control glyph                                                                   | C12, A8      | **Fixed.** Labelled "View" pill; rotation icons are circular arrows.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

### Triage — correctness bugs

| Bug                                                                                                            | Source | Status                                                                                                                                                                     |
| -------------------------------------------------------------------------------------------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Selecting a muscle hidden by the current layer (deep from Skin, anything from Skeleton, superficial from Deep) | A1     | **Fixed** (auto-moves to the nearest layer that draws it; e2e test).                                                                                                       |
| Costal cartilage not dimming                                                                                   | A2     | **Fixed** (shader order).                                                                                                                                                  |
| Scrubber pill off-centre / width jump at .5                                                                    | A5     | **Fixed** (piecewise-linear between real stop centres and widths, drag mapping uses the same geometry).                                                                    |
| Invisible keyboard stops (View, Layer at opacity 0)                                                            | C7     | **Fixed** (`inert` on hidden hero and phone view tools; layer control stays visible). `scripts/body-explorer/keyboard-path.mjs` reports no invisible stops at 390 or 1440. |
| Full-viewport canvas focus ring; DOM order                                                                     | A12    | **Fixed** (labelled "Viewer · arrows turn · + − zoom" pill instead; top bar and headline precede the canvas in the DOM; sheet heading shows a focus ring).                 |
| Grabber touch target                                                                                           | C7     | **Fixed** (44 px hit area).                                                                                                                                                |
| Stale hover label, unclamped                                                                                   | A12    | **Fixed.**                                                                                                                                                                 |
| Ripple delay restarting on rapid re-selection                                                                  | A12    | **Fixed**; selected muscle is solid from the first frame (C12).                                                                                                            |
| Deltoid framing depends on the previous muscle                                                                 | A9     | **Fixed** (`azimuth: 0.95` in the catalog for the whole deltoid; parts fall back to it). Isolation padding 1.32×, so the head is no longer cut at the eyes.                |
| Plantaris floating at Deep                                                                                     | A4     | **Fixed** by anatomy: plantaris belongs to the superficial posterior compartment, so it now peels with the calf.                                                           |

### Deferred or declined (with reasons)

- **Idle drift:** removed (C12). Static specimen reads as more confident and
  costs nothing on battery.
- **Radiating fibre direction for pec/lats (C2):** deferred. It needs authored
  per-vertex fibre fields; inventing them would be fabricating anatomy. The
  relief is now subtle enough that the single-axis compromise rarely shows.
- **External genitalia on the skin layer (A4):** declined. Removing the
  region leaves a hole and "bridging" it means sculpting geometry that is not
  in the source. Anatomy apps show the region; the alabaster skin keeps it
  neutral.
- **Serif accent (A11 "Iowan Old Style"):** declined; the eyebrow it would
  style is gone (C10) and a second display face adds noise.
- **Exit transitions with `@starting-style` (A12):** deferred; entries
  animate, exits are instant (dismissal is a frequent action). Reduced motion
  now keeps 120 ms opacity feedback instead of 1 ms.
- **Fade the desktop headline when the figure is zoomed under it (A8):** not
  done; orbit/zoom keeps the figure in the right two-thirds in practice.
- **Search "pending evidence" wording:** shortened to "What it does and how
  to train it: in evidence review." — still a status line, as both asked.

### Preserved (both lists)

1440 left text / right specimen composition and 27° lens; one object, solid
surfaces, no glass; four distinct layer endpoints; skeleton material and
baked AO (bone colour only neutralised slightly); floor pool and contact
shadows; poster-matched first frame and two-file load; lifter search
vocabulary, part chips, deep links, native dialogs, search-to-heading focus;
spring architecture and reduced-motion snapping; fail-closed drafts.

### Verification

Screenshots (attach this folder):
`~/.config/orca/chat-scratch/69d6b32b0dd484b43c1a45a00fa847da/body-explorer-polish-2/`
— heroes 390/768/1024/1440; isolate chest (390, 1440), back (1024, 1440),
legs (390), shoulders (768); skin/deep/skeleton at 390 and 1440; mid-peel 0.5
and 1.5; reduced motion; search; credits; view tools; full phone sheet;
loading at 390/768/1440; keyboard path (`kbd-*`, `keyboard-path.json`);
`compare-*.png` before/after for hero 1440 and 390, chest and lats isolates,
mid-peel.

Gates: `format:check`, `lint`, `typecheck`, `build`, content/graph/research
checks, `test:portability`, `verify:foundation`, `assets:decision`,
`test:a11y`, `test:visual`, `test:performance` pass; `test:e2e` 14/14 (new
hidden-layer and credits test), `test:prototype` 7/7; `pnpm test` 352/353 —
the known date-expired `asset-spike`; `evidence:status` and `assets:spike`
fail on the known calendar expiries. axe-core 4.14.1: 0 violations in hero,
selected, phone-selected, search and credits states.

Frame time (headless Chromium, Intel Panther Lake iGPU, vsync off, two runs):
phone 390×844@2 hero 5.6 / 7.5 ms, isolated 7.0 / 6.7 ms; desktop 1440×900
hero 4.7 / 4.5 ms, isolated 5.9 / 5.5 ms. Vsync on: 16.7 ms (60 fps) in all
states. Payload: core 2.03 MB, deep 0.77 MB, posters 39 KB + 21 KB, explorer
JS 760 KB raw / 189 KB gzip. **Real phone fps is unmeasured.**

### Remaining flaws (harsh)

- Pec lower/medial borders and some aponeurosis outlines are still irregular
  at close range: the source outline survives relaxing.
- Porcelain wrist ends are closed and rounded but still read as a mannequin
  joint, and the head's closed eyes are a stylisation (no eyes in the
  porcelain treatment).
- Held mid-scrub frames show a stipple band where meshes dissolve; it is
  depth-correct and narrow, but it is visibly dithered with no TAA.
- Bones remain a strong second subject in chest views from the front because
  the ribcage sits directly behind the pecs.
- Phone sheet drag feel is tuned with mouse emulation only.

## CI repair (2026-12-06, Orca task `task_d3571119b05e`)

The owner asked for honest green CI on PR #1. No clock was faked or frozen, no
gate was loosened, and no failing test was deleted.

| Commit    | What                                                                                                                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `d1119a9` | `ci.yml`: `fetch-depth: 0`. The SBLA-005 receipt test proves its baseline commit is a strict ancestor of HEAD; the shallow checkout lacked that commit (it also failed on `main` since 2026-09-27).                                   |
| `d3e231c` | `spike.mjs --as-of`; the CLI fixture test scores on a fixed 2026-11-01 inside the fixture window, plus a new test that the CLI still fails closed after the window. `pnpm assets:spike` still uses today's date.                      |
| `7286a41` | Port, unchanged, of the source-status refresh overlay from `FrankieBiz/puffin` `a97695f` (PLAN-003, R2 independent recheck: technical PASS, minors M1-R2/M2-R2/N3 carried there). Includes that work's historical 2026-10-14 receipt. |
| `44788e9` | Test fix: the refresh-twice regression copies `research/` into a scratch repo; on a day a genuine receipt exists it hit EEXIST. The copy now drops today's receipt; assertions unchanged.                                             |
| `378b180` | Data only: `research/source-status/2026-12-06-status-refresh.json` from `node scripts/evidence/refresh-status.mjs --write`, then promotion and graph compile.                                                                         |

### Sources (68)

All 68 rechecked on 2026-12-06 against their authoritative routes (Crossref
works and update-filter, the Crossref/Retraction Watch export, PubMed
E-utilities, NCBI Bookshelf, the institutional repository and OpenAlex for
the one handle-only source), with URLs, HTTP outcomes, byte counts and SHA-256
in the receipt. **67 current** (next check 2027-01-05), **1 retracted**:
`source-pmid-39764299` (10.1589/jpts.37.48), retracted 2025-04-01 (PubMed
40171178, Retraction Watch 69756). A separate title audit (PubMed esummary or
Crossref title per source; the repository page for the handle) matched all 68
cited titles. `evidence:status` now fails only on `SOURCE_RETRACTED`: the claim
that cites it needs a Claude Research decision (puffin resolved it under
PLAN-004; that work is not on this branch). No claim was edited.

### Asset licence inventory — left expired on purpose

Re-fetched 2026-12-06:

- BodyParts3D licence page: unchanged (CC BY 4.0, last updated 2025/02/27),
  sha256 `93bfa016…`.
- OpenStax A&P 2e preface: unchanged (CC BY-NC-SA 4.0; no LLM ingestion
  without written permission), sha256 `badece21…`.
- Z-Anatomy `License.txt` (Models repo): byte-identical to the 2026-12-05 copy.
  The GitHub app LICENSE (`LluisV/Z-Anatomy`, `PC-Version`) still defers model
  licensing to the Google Doc.
- **Z-Anatomy model licence document (Google Doc), sha256 `7cbb1130…`: still
  CC BY-SA 4.0 with the NonCommercial inner-ear and kidney reference models,
  but it now contains a statement absent from the 2026-08-30 record:** "(FAQ:
  Yes, the integration of (a part of) the model inside an app made to read it
  requires sharing the modified model and the code of this app. Exported
  pictures and videos are also derivative works)." No archive snapshot exists
  to date when it was added. This is the licensor's stated position on exactly
  the open share-alike boundary question, and it bears on PR #1's app code.
  Because the record cannot be confirmed unchanged, `reverifyBy` was **not**
  extended and `assets:spike` keeps failing. The owner (with a lawyer) decides
  how to proceed; the inventory record and the ADR should then be updated.

### Remaining red in CI and who owns it

`pnpm verify` stops at `evidence:status` (`SOURCE_RETRACTED`, Evidence lane /
Claude Research). After that, `assets:spike` (Z-Anatomy licence document,
owner/lawyer). Everything before and between them passes locally, including
`pnpm test` at 389/389.

## Retracted source resolved (2026-12-06, Orca task `task_f814361b0ec8`)

Owner delegated content decisions for this tool to the coordinator, who
asked for the retraction to be resolved here.

- **Cited by:** one claim only, `claim-bench-press-inclination-shifts-regional-activation`
  (a `qualifies` link). The source still appears in the SBLA-009 research
  history (packet, screening, extraction G1928), which stays as history.
- **Decision:** withdraw, no replacement. Puffin already ran the full
  evidence process for this: PLAN-004 Research decision, independent review
  R1 (science FAIL, 1 Important) and R2 (PASS, 0 Critical, 0 Important).
  R2 accepts an exact claim edit: drop the retracted link and the
  beginners-only qualifier and population phrase that rested on it, and correct
  six remaining locators from full texts. Statement, certainty (low) and
  direction (mixed) are unchanged. The edit applied here reproduces that
  reviewed draft byte for byte (canonical checksum `9a8908bb…`, the value puffin
  binds), and the review records are imported unchanged (`f4c198b`).
- **Applied:** `e6e6ef4`. Claim draft, regenerated claim, source record removed,
  graph recompiled (93 nodes, 119 edges); review dates bound to the reviewed
  checksum in `promote-sbla-009.mjs`; overlay tests use puffin's
  `source-pmid-33049982` fixture.
- **Not applied:** the separately accepted M1 metadata fix for
  `source-pmid-26464884` (authors; PMCID PMC4590897 instead of PMC4234661). It
  needs puffin's reviewed identifier bridge or a fresh receipt on a later day,
  and the 2026-12-06 receipt echoed the old PMCID. Follow-up for the Evidence
  lane.
- **Result:** `evidence:status` passes (67 sources). Locally all gates pass
  except `assets:spike` (Z-Anatomy licence inventory, left red on purpose).

## Open-source licensing (2026-12-06, Orca task `task_2b980d5b4f55`)

Owner decision: open-source the app under a licence compatible with
Z-Anatomy's terms.

**Sources read on 2026-12-06, with SHA-256 of each fetch:**

| Source                                                                                                                    | SHA-256     | What it says                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Z-Anatomy model licence document (Google Doc, `export?format=txt`)                                                        | `7cbb1130…` | "All the code and content shared by 'Z-Anatomy' is under CC-BY-SA 4.0 license." "ShareAlike: Derivative works must be shared under CC-BY-SA 4.0." "(FAQ: Yes, the integration of (a part of) the model inside an app made to read it requires sharing the modified model and the code of this app. Exported pictures and videos are also derivative works)." |
| CC compatible licences page (<https://creativecommons.org/share-your-work/licensing-considerations/compatible-licenses/>) | `58caaf86…` | "GPLv3: The GNU General Public License version 3 was declared a 'BY-SA–Compatible License' for version 4.0 on 8 October 2015 … compatibility with the GPLv3 is one-way only."                                                                                                                                                                                |
| CC wiki, "ShareAlike compatibility: GPLv3" (last edited 2015-09-29)                                                       | `5bab527e…` | "You must specify version 3 of the GPL when redistributing a GPL project into which BY-SA 4.0 content is adapted." It suggests the section 14 proxy (Creative Commons) for later GPL versions.                                                                                                                                                               |

**Choice: GPL-3.0-only, not -or-later.** CC's analysis limits compatibility
to version 3 and asks adapters to specify it. "Or later" would let recipients
choose a GPL version that CC has not declared compatible. `NOTICE.md` names
Creative Commons as the section 14 proxy. This preserves the owner's intent
(GPL with an upgrade path) without breaking BY-SA.

**Dependencies:**

- Shipped browser code is only MIT: three.js, camera-controls and Astro
  helpers. All are compatible.
- Build-only tools (Blender GPL-2.0-or-later, sharp/libvips LGPL, axe MPL and
  others) are not distributed.
- No fonts are shipped.
- No conflicts found.

**Separation:**

- Code (`src/`, `scripts/`, `tests/`, configuration) is GPL-3.0-only.
- Z-Anatomy-derived models, posters and catalog/TA2 data are CC BY-SA 4.0
  (`LICENSE-ASSETS.md`).
- The BodyParts3D sample and benchmark mesh are CC BY 4.0, with the historical
  notice preserved.
- Editorial and evidence content (`content/`, `content-drafts/`, `research/`,
  `reviews/`, `docs/`, `public/data/`, `drafts.json`) is not relicensed: it is
  all rights reserved pending an **owner decision**.

**Residual points for a lawyer, not resolved here:**

- Z-Anatomy's own summary names only CC BY-SA 4.0 for derivatives. GPL
  reaches the code only through BY-SA 4.0's compatible-licence clause.
  Dual-licensing the code as `GPL-3.0-only OR CC-BY-SA-4.0` would match
  Z-Anatomy's wording literally if the owner wants extra margin.
- CC says the GPL route is meant for content "melded" with code. Here the
  models stay separate CC BY-SA files and the code is published because
  Z-Anatomy asks for it.
- Selling or relicensing the app commercially needs a lawyer first.

**Inventory:**

- The accepted licence records are hash-pinned by the scorecard, so they were
  left byte-identical.
- Dated `reverification` entries (method, SHA-256s, unchanged facts, new facts)
  were added, and `reverifyBy` moved to 2027-03-06.
- `assets:spike` and `assets:decision` pass.
- Z-Anatomy's score (3) and ineligibility are unchanged asset-selection facts.
  The ADR for the explorer's use of Z-Anatomy is still open.
