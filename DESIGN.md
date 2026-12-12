# Design System — Science-Based Lifting Atlas

## Aesthetic Direction: Clinical Cinematic

A high-density, museum-grade scientific atlas for serious resistance training. It blends dark gallery lighting, anatomical precision, calm information hierarchy, and restrained typography.

### 1. Palette & Surface Tokens

One palette, shared by every page and the body explorer. Stepped neutral
charcoal surfaces; one coral accent; semantic colours only on compact evidence
tags. Depth comes from 1 px borders, not shadows.

| Token                           | Hex / Value                  | Semantic Role                                                        |
| ------------------------------- | ---------------------------- | -------------------------------------------------------------------- |
| `--color-bg-base`               | `#0b0d10`                    | Page canvas                                                          |
| `--color-bg-surface`            | `#12151a`                    | Cards, controls, panels                                              |
| `--color-bg-elevated`           | `#181c23`                    | Hover, modal, drawer surfaces                                        |
| `--color-bg-overlay`            | `rgba(11, 13, 16, 0.85)`     | Modal backdrop                                                       |
| `--color-border-subtle`         | `rgba(255, 255, 255, 0.08)`  | 1 px borders and dividers                                            |
| `--color-border-strong`         | `rgba(255, 255, 255, 0.16)`  | Hover and active borders                                             |
| `--color-text-primary`          | `#ecebe6`                    | Body and headings (15.2:1 on surface)                                |
| `--color-text-secondary`        | `#a1a6ae`                    | Captions and labels (7.5:1 on surface)                               |
| `--color-text-tertiary`         | `#8a9099`                    | Locators and auxiliary text (5.7:1 on surface)                       |
| `--color-accent`                | `#d46a5f`                    | The one accent: primary actions, focus rings, key indicators (5.3:1) |
| `--color-accent-text`           | `#e8857b`                    | Accent as small text or link (7.0:1 on surface)                      |
| `--color-on-accent`             | `#0b0d10`                    | Text on an accent fill (5.6:1)                                       |
| `--color-certainty-established` | `#2dd4bf`                    | Evidence tags only: established descriptive fact                     |
| `--color-certainty-high`        | `#38bdf8`                    | Evidence tags only: high certainty                                   |
| `--color-certainty-moderate`    | `#f59e0b`                    | Evidence tags only: moderate certainty, owner-review banner          |
| `--color-certainty-low`         | `#a78bfa`                    | Evidence tags only: low or preliminary                               |
| `--color-danger`                | `#ef4444`                    | Evidence tags only: retractions, severe risk                         |
| `--shadow-float`                | `0 4px 12px rgba(0,0,0,.08)` | Floating layers only (modal, popover, sheet)                         |

The accent is `#d46a5f` (muted coral): it is the muscle-fibre colour the atlas
already used, so the anatomy and the interface share one hue. It clears AA as
text on every surface step, and dark text on an accent fill clears AA too.

### 2. Typography

- **Interface & body:** Inter is the atlas font. Stack (`--font-sans`): `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`. Inter is not shipped as a web font, so a device without it installed falls back down this stack. No serif.
- **Monospace:** `ui-monospace, 'SFMono-Regular', 'JetBrains Mono', Consolas, monospace` (`--font-mono`) for IDs, DOIs, locators and metrics.
- **Numbers:** `font-variant-numeric: tabular-nums` on metrics, tables and definition lists.
- **Tracking:** negative letter-spacing only on headings of 24 px and above.
- **Emphasis:** weight or colour, never italics.

### 3. Spacing Scale

- `--space-1`: `0.25rem` (4px)
- `--space-2`: `0.5rem` (8px)
- `--space-3`: `0.75rem` (12px)
- `--space-4`: `1rem` (16px)
- `--space-6`: `1.5rem` (24px)
- `--space-8`: `2rem` (32px)
- `--space-12`: `3rem` (48px)
- `--space-16`: `4rem` (64px)

### 4. Radius Tokens

- `--radius-sm`: `4px` (badges, kbd, tags)
- `--radius-md`: `8px` (inputs, buttons, cards)
- `--radius-lg`: `12px` (modals and sheets)
- `--radius-full`: `9999px` (toggle pills only)

### 4a. Interactive States

Every interactive element has: hover (border or surface step), `:focus-visible`
(2 px `--color-accent` ring, 2 px offset), active (`scale: 0.98`, off under
reduced motion), and disabled (50 % opacity, `not-allowed`). Data views carry
loading (`aria-busy`), empty and error states.

### 5. Motion Tokens

- `--motion-fast`: `120ms ease-out` (button press, focus rings, tag hovers)
- `--motion-medium`: `220ms cubic-bezier(0.16, 1, 0.3, 1)` (drawers, tabs, card reveals)
- `--motion-slow`: `350ms cubic-bezier(0.16, 1, 0.3, 1)` (modal transitions, scene camera)
- `@media (prefers-reduced-motion: reduce)`: All animations switch to instant or subtle opacity fades (`transition-duration: 0.01ms`).

### 6. Publication States

- **Normal build:** only the home shell, the source bibliography, source records, and the methodology are built. Reviewed claims stay unpublished until the owner approves an exact batch manifest; source pages say how many reviewed claims cite them without showing the claims.
- **Local owner review** (`pnpm dev:prototype`, `pnpm build:prototype`; refuses `CI=true` and `DEPLOYMENT_ENV=production`): adds the anatomy plate, muscle, exercise, and comparison pages. A dashed amber banner (`--color-certainty-moderate`) marks every page as not for distribution, and every claim card carries an "Unpublished · owner review" tag.
- Pages render the claim set and order from each reviewed entity record's `sections[].claimIds`, never a hand-kept list.

## Body explorer (`/explore/`) — deliberate extension

The 3D body explorer is an immersive, full-bleed tool rather than a reading
page, so it extends this system instead of reusing the Clinical Cinematic
surfaces. Direction: a neutral charcoal studio around a satin-matte écorché,
Apple-like restraint, one accent. It deliberately drops the navy surfaces,
the cyan/teal certainty colours (no certainty data appears here), glows and
glass. Tokens live in `src/features/body-explorer/explorer.css` (`--bx-*`).

The explorer now uses the shared palette (see section 1): `--bx-*` tokens
alias the same values.

| Token                       | Value                                  | Role                                    |
| --------------------------- | -------------------------------------- | --------------------------------------- |
| `--bx-bg-top/mid/bottom`    | `#181c23` / `#0b0d10` / `#0b0d10`      | Charcoal cyclorama (radial)             |
| `--bx-surface`              | `#12151a`                              | Solid control and sheet surface         |
| `--bx-surface-raised`       | `#1f242c`                              | Selected/hovered control                |
| `--bx-hairline` / `-strong` | `rgb(255 255 255 / 8%)` / `16%`        | 1 px borders                            |
| `--bx-text` / `-2` / `-3`   | `#ecebe6` / `#a1a6ae` / `#8a9099` (AA) | Primary, secondary, tertiary text       |
| `--bx-accent`               | `#d46a5f`                              | The one accent: selection, pressed chip |
| `--bx-accent-text`          | `#e8857b`                              | Accent on text (AA on surfaces)         |
| `--bx-focus`                | `#d46a5f`                              | 2 px focus ring                         |

- **Type:** the platform UI face first, then Inter. `--bx-font` is
  `-apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, ui-sans-serif, system-ui, 'Segoe UI', sans-serif`;
  `--bx-font-display` is the same stack with `'SF Pro Display'` in place of
  `'SF Pro Text'`. Sizes 12 / 13 / 15 / 17 / 26 px; display tracking −0.03em.
  **Presentation scale (guided tour):** fluid with the viewport so it reads on
  a projector: title `clamp(36px, 4.4vw, 144px)`, muscle names
  `clamp(16px, 1.4vw, 44px)`, meta `clamp(13px, 1.05vw, 32px)` (84 / 27 / 20 px
  at 1920 wide).
- **Spacing:** 4 / 8 / 12 / 16 / 24 / 32 px. **Radius:** 8 px controls, 12 px
  sheets and dialogs, full pills for toggle chips.
- **Motion:** fast 120 ms (press, hover), medium 220 ms (sheet, dialog,
  chrome hiding in the tour), slow 320 ms (poster-to-canvas cross-fade, tour
  progress). Entrances ease-out `cubic-bezier(0.2, 0.8, 0.2, 1)`; in-place
  changes ease-in-out. 3D state (ghosting, highlight, layer peel) uses
  critically damped springs (response 0.3–0.42 s). Camera moves use
  camera-controls' SmoothDamp: 0.28 s orbit, 0.42 s isolate, 0.7 s tour step.
  Deliberate long motions: the one-per-session **intro** (skin peels to
  muscle, 0.28 s hold + 1.75 s sweep, camera still, skipped by any input) and
  the tour caption entrance (420 ms).
- **Reduced motion:** springs and camera moves become instant, no intro; the
  poster-to-canvas handoff stays a 150 ms cross-fade; short opacity feedback
  remains; press scaling is off.
- **Materials (3D):** muscle `#8a3d36` satin (roughness 0.58, sheen 0.2) with
  an edge falloff toward `#7a4a48` at the silhouette (subsurface weight without
  a blur pass); tendon/aponeurosis `#e9e4dc`; bone `#cec5b6`; skin and the
  porcelain head alabaster `#cfc9c0`. Wrap-lit scatter instead of real SSS;
  baked per-vertex AO; **ACES filmic tone mapping at exposure 0.86** (AgX was
  compared side by side and washed muscle toward pink clay). Lights: a
  world-space key front-left, a second world-space key behind-right, a weak
  camera fill and a cool rim. Floor: a light pool plus a **contact shadow
  rendered from the real geometry** (recomputed when the layer changes, never
  per frame). No full-screen post-processing; drawing buffer capped at ~6 MP.
- **Layer peel:** a horizontal **section plane** sweeps from head to feet;
  above it the layer is cut away, the inside of cut shells is a matte section
  colour, and a pale hairline marks the cut. Surfaces stay opaque and
  depth-correct at any held scrub position (no dither, no veils).
- **States:** isolate = selected muscle keeps its colour with a warm lift,
  other muscles become 8 % neutral ghosts, bones and the porcelain head stay
  solid but dim toward `#242528` (diffuse, highlights and sheen together).
  Hover (fine pointers only) lifts the muscle slightly and shows a name tag.
- **Guided tour:** chrome (top bar, scrubber, view tools, sheet) fades out and
  becomes inert; caption left on wide screens, bottom band on portrait;
  controls fade after 2.6 s idle on fine pointers and return on movement.
  Captions show only catalog facts (step title, layer, muscle names) plus a
  reviewed note when `data/tour-notes.json` has one — never status filler.
