# Handoff — Lane B: visual quality, meshes, presentation mode (2026-12-06)

Branch `FrankieBiz/atlas-pro-visual` from `main` @ `1fe0869`, worktree
`/home/frankbiz/orca/workspaces/science-lifting-atlas/atlas-pro-visual`.
Orca task `task_7c445f34e56f`. PR to `main` opened by this lane; not merged,
not deployed (owner approves merges).

## Objective

Make `/explore/` good enough to show anatomy and kinesiology professors on a
laptop or projector: cleaner meshes, a premium look, a short cinematic intro,
and a clicker-friendly guided tour. It should also hold up on phones. Lane A
(`FrankieBiz/atlas-pro-content`) owns anatomy text and evidence. This lane did
not touch `src/content`, `research/` or the claims data.

## What changed

### Meshes (Blender pipeline, `scripts/body-explorer`)

- **Real hands and feet.** The porcelain "mitten" hands and feet are gone.
  They had a cut wrist and stylised fingers. The hand and foot skin regions are
  now part of the continuous skin layer (`catalog.json` → `skin`). Muscle
  layers therefore show Z-Anatomy's own hand and foot anatomy: tendons,
  intrinsic muscles and phalanges. No geometry was invented.
- **Smoother muscle rims.** A new exporter step (`smooth_rims` in
  `export_subset.py`, `rimSmooth` in `build-plan.mjs`) finds each sheet's fold
  line (dihedral > 0.65 rad) and smooths only along it with Taubin
  (shrink-free) smoothing: 200 iterations. The displacement then fades into 3
  surrounding rings. The pec/sternum and aponeurosis saw-tooth is visibly
  reduced, though not gone (see Remaining flaws). Vertices are moved, never
  added.
- **Lane A flags applied.** This branch carries Lane A's catalog hunks
  byte for byte: the trapezius ascending/descending source swap (Z-Anatomy's
  names are reversed), the anconeus → forearm and intercostals → chest
  regions, and the TA2 parenthesis index in `build-plan.mjs`. The models were
  fully rebuilt from that catalog, and `trapezius-descending` now highlights
  the upper fibres (checked visually). `Pyramidalis muscle` was also dropped
  from `rectus-abdominis`.
- **Payload:** `body-core.glb` 2,049,924 B (main: 2,032,168), `body-deep.glb`
  769,784 B (main: 768,432). Both are inside the ~2 MB / 0.8 MB budget and the
  unit-test ceiling. Posters: 24 KB + 15 KB (skin layer, the intro's first
  frame).
- Rebuild: `scripts/body-explorer/build-assets.sh` (6 min 40 s on 16 cores),
  then `node scripts/body-explorer/capture-poster.mjs <explore-url>`.

### Rendering (`src/features/body-explorer/engine`)

- **Section-plane peel** replaces the hashed-alpha dissolve and its stipple
  band. A horizontal plane sweeps head → feet. Above the plane the layer is
  discarded, the inside of a cut shell is shaded a matte section colour
  (double-sided only while cut), and a pale hairline marks the cut. Held
  mid-scrub frames are opaque and depth-correct. Deep muscles and the skeleton
  are drawn as soon as the skin starts to peel, so no holes open up. Picking
  ignores surfaces above the plane.
- **Look:** ACES filmic tone mapping at exposure 0.86. AgX and Khronos Neutral
  were compared side by side: AgX washed muscle to pink clay, Neutral went
  orange. A second world-space key now lights back views. An edge falloff in
  the shader adds subsurface weight. Isolation dimming now also scales
  highlights and sheen, so dimmed bone recedes instead of reading as glossy
  grey. Bone dim is 0.78 toward `#242528`, the porcelain head 0.62.
- **Contact shadow from geometry:** an orthographic capture from below the
  floor, height-weighted and blurred twice, replaces the painted foot blobs.
  It is recomputed only when the layer settles or the deep meshes arrive.
- **Pixel budget:** the drawing buffer is capped at about 6 MP. Measured: this
  keeps 4K isolate frames under 16.7 ms on this iGPU.
- **Depth of field and SSAO were not added.** Baked AO already covers contact
  darkening. A full-screen pass at 4K would eat most of the remaining frame
  budget, and DoF fights a teaching view where everything must stay legible.

### Experience (`explorer.ts`, `BodyExplorer.astro`, `explorer.css`, `tour.ts`)

- **Intro:** once per session (sessionStorage), the skin peels to muscle with
  the section plane. It holds 0.28 s, sweeps for 1.75 s on wall-clock time,
  and the camera stays still. Any pointer, wheel, touch or key finishes it.
  It does not play under reduced motion, deep links, `?tour`, `?static` or
  `?perf`.
- **Guided tour** (`tour.ts`, 10 steps): superficial front, superficial back,
  rotator cuff, upper-body push, upper-body pull, abdominal wall, lower-body
  push, hip hinge, deep muscles, skeleton. Each step sets a layer, a camera and
  a highlight.
  - **Starting it:** the "Guided tour" chip, `T`, or `?tour=N`. The URL tracks
    the step, so a refresh resumes where you were.
  - **Keys:** → / Space / Page Down / Enter for next; ← / Page Up / Backspace
    for previous; Home and End; R reframes the step; F toggles full screen; B
    or . blanks the screen; Esc ends the tour.
  - **Chrome:** the top bar, scrubber, view tools and sheet fade out and become
    `inert`. On fine pointers the controls fade after 2.6 s idle, and the
    cursor hides with them.
  - **Captions:** sized for a projector. They show only catalog facts (title,
    layer, muscle names).
  - **Offline:** the deep file loads as soon as the tour starts. After that,
    nothing is fetched.
- **Content hook for Lane A:** `src/features/body-explorer/data/tour-notes.json`
  (`steps.<step id>`). A reviewed note appears under the names. A missing note
  renders nothing, never filler. A unit test enforces no "evidence review"
  text in captions. Lane A's per-muscle facts (`content-drafts/body-explorer`)
  are for the sheet and are theirs to wire.
- **Bug fixes:**
  - The desktop quick-start chips (Chest, Back, …) were under the canvas and
    could not be clicked; this is broken on `main` too. They now sit above it,
    and an e2e test covers it.
  - The phone onboarding row clipped its first chip. It now uses
    `justify-content: safe center`.
  - At the phone peek detent, sheet content hid half behind the layer bar. It
    now waits for the full detent and stays out of the tab order meanwhile.
  - The headline gets a scrim once the camera moves (deferred critic item A8).

## Verification (2026-12-06, Node 24.21, pnpm 11.24.0)

- `pnpm verify` (format, lint, astro check, unit tests 392/392, content and
  graph and research checks, `evidence:status`, build, portability,
  foundation, `assets:spike`, `assets:decision`): **pass**.
- `test:a11y`, `test:visual`, `test:performance`: **pass**. `test:e2e`:
  **20/20**, including 5 new explorer tests (tour by keyboard/remote, tour
  link on a phone, intro once and skippable, reduced motion has no intro,
  quick-start chips). `test:prototype`: **7/7**.
- axe-core 4.14.1 (one-off, not committed), run on hero 1440, tour 1920,
  tour 390, selected 390 and 1440, search and credits: **0 violations**.
  `keyboard-path.mjs`: no hidden tab stops.
- Frame time: `node scripts/body-explorer/measure.mjs <url> uncapped
[projector]`. Headless Chromium, Intel Panther Lake iGPU via ANGLE/GL,
  median / p95 ms:

  | Viewport          | Superficial | Isolated (lats) |
  | ----------------- | ----------- | --------------- |
  | Phone 390×844 @2  | 5.6 / 6.8   | 6.0 / 7.0       |
  | Desktop 1440×900  | 4.3 / 5.1   | 4.6 / 5.3       |
  | 1920×1080         | 4.8 / 5.7   | 5.5 / 6.3       |
  | 4K as 1920×1080@2 | 7.6 / 8.8   | 10.0 / 14.6     |
  | 4K as 3840×2160   | 8.2 / 9.3   | 11.6 / 13.3     |

  With vsync on (the three projector viewports), every state holds 16.7 ms
  (60 fps). The 114 draw calls are
  unchanged. Explorer JS is 772 KB raw / 194 KB gzip.

- Screenshots (not committed):
  `~/.config/orca/chat-scratch/2ab5ce2bd9862c5df290d39b17220987/final/`.
  - Hero, chest and lats isolates, mid-peel 1.45 and 0.5 at 390, 768, 1440,
    1920×1080 and 3840×2160.
  - All 10 tour steps at 1920×1080, 3840×2160, 768 and 390.
  - Iterations and A/B comparisons are in `shots/` next to it. The tone-mapping
    comparison is `shots/it3/tm-compare.png`, the intro strip is
    `shots/intro/strip.png`, and the pec border before/after is
    `shots/base/pec-close.png` vs `shots/it5/pec-v2.png`.

## Art-direction iterations (harsh notes)

1. **Base:** mitten hands with cut wrists, a ragged pec/sternum edge, bright
   bone competing in isolation (highlights were never dimmed), and stipple
   mid-peel.
2. **Real hands/feet, section peel, rim smoothing v1:** better. AgX still
   read as pink clay, back views were flat, and the head was a pale blob in
   isolation.
3. **ACES + back key + full dimming:** a crimson specimen with modelled back
   views. Tour titles broke at the hyphen, the rotator cuff was framed too
   loose, and the dark porcelain head became a bowling ball.
4. **Rim smoothing v2, framing tuned, head dim 0.62, headline scrim:**
   acceptable for a demo. What remains is listed below.

## Remaining flaws a professor could criticise

- The pec's inferior border and some aponeurosis outlines are still slightly
  irregular at close range (source outline). Fixing them fully means hand
  retopology.
- Fibre direction is one principal axis per muscle. There is no radiating
  pattern on the pec, lats or traps, and close-ups look sculpted, not fibrous.
- The porcelain head is a stylisation: closed eyes, no facial muscles. When
  dimmed it is a dark mass above isolated neck and shoulder muscles.
- **Layer assignments Lane A flagged** are unchanged:
  - FDS stays in the deep layer (TA2: intermediate).
  - APL and EPB stay superficial (TA2: deep posterior forearm).
  - Brachialis stays superficial.

  These follow what is visible, not TA2 depth.

- `calcaneal-tendon` is only a gastrocnemius part, and the iliotibial tract is
  grouped under TFL.
- Semispinalis capitis is missing: Z-Anatomy has no mesh for it, only colli
  and thoracis. Innermost intercostals are absent.
- **Tour step names are presentation labels:** "Upper-body push", "Hip hinge"
  and so on group prime movers. The tour makes no functional claims beyond
  the grouping. A kinesiologist may want different groupings (for example
  soleus/gastrocnemius in lower-body push, or serratus anterior in pressing).
- **Not verified:**
  - Real phone frame rate, touch sheet feel, iOS Safari.
  - A real projector or 4K TV (only headless 3840×2160 captures).
  - Real presentation clickers (only their key codes).
  - Expert review.

## Deployment readiness (read-only; Vercel settings not touched)

- The Vercel GitHub integration builds every push. `main` @ `1fe0869` was
  deployed on 2026-12-06 15:44 UTC as environment **Preview**, not
  Production. The repo has no Production deployments at all; the only
  environment is "Preview". Deployment URL:
  `https://science-lifting-atlas-jdzr5u6xo-frankiebizs-projects.vercel.app`.
- **Every URL is behind Vercel Deployment Protection:**
  - URLs tried: the hashed deployment URL, `science-lifting-atlas.vercel.app`,
    `-frankiebizs-projects` and `-git-main-…`.
  - Each returns `302` to `vercel.com/sso-api`.
  - So there is **no public live URL**, and `/explore/` could not be checked
    without logging in.
- The repo has no `vercel.json`. Vercel's Astro preset runs `astro build`
  (static `dist/`).
- **Caching:** `public/` files (GLBs, posters) are not content-hashed, so
  Vercel's default `cache-control: public, max-age=0, must-revalidate`
  revalidates them on every visit (304s, one round trip each). The JS/CSS
  under `assets/` is hashed. If the owner wants faster repeat loads, add a
  `headers` rule for `/body-explorer/models/*` with a shorter stale window, or
  hash the model filenames. Not done here (no Vercel config changes).
- **Owner actions to go live:** set the Production branch to `main` (or
  promote a deployment), and decide whether to disable Deployment Protection
  for production.

## Next concrete step

1. Owner opens the PR preview (logged in to Vercel) or runs
   `pnpm build && pnpm preview --host`.
2. Presses `T`, then tries the tour with a clicker on the real projector,
   and the phone sheet on a real phone.
3. Merge Lane A's PR first or after this one; the catalog hunks are identical.
