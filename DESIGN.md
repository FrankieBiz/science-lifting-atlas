# Design System — Science-Based Lifting Atlas

## Aesthetic Direction: Clinical Cinematic

A high-density, museum-grade scientific atlas for serious resistance training. It blends dark gallery lighting, anatomical precision, calm information hierarchy, and restrained typography.

### 1. Palette & Surface Tokens

| Token                           | Hex / Value                 | Semantic Role                                       |
| ------------------------------- | --------------------------- | --------------------------------------------------- |
| `--color-bg-base`               | `#080e13`                   | Deep slate canvas background                        |
| `--color-bg-surface`            | `#0f1822`                   | Blue-charcoal primary card/surface                  |
| `--color-bg-elevated`           | `#162230`                   | Elevated hover, modal, and drawer panels            |
| `--color-bg-overlay`            | `rgba(8, 14, 19, 0.85)`     | Modal backdrop blur surface                         |
| `--color-border-subtle`         | `rgba(142, 160, 173, 0.15)` | Hairline dividers and quiet component frames        |
| `--color-border-strong`         | `rgba(142, 160, 173, 0.35)` | Active borders and focus rings                      |
| `--color-text-primary`          | `#e8e3d7`                   | Cool off-white body and headline text               |
| `--color-text-secondary`        | `#8ea0ad`                   | Desaturated blue-gray captions and labels           |
| `--color-text-tertiary`         | `#5c7080`                   | Muted slate auxiliary locators                      |
| `--color-accent-muscle`         | `#d46a5f`                   | Carmine/coral anatomical muscle fibers              |
| `--color-accent-muscle-glow`    | `rgba(212, 106, 95, 0.25)`  | Muscle selection glow                               |
| `--color-certainty-established` | `#2dd4bf`                   | Teal for established descriptive facts              |
| `--color-certainty-high`        | `#38bdf8`                   | Sky blue for high-certainty evidence                |
| `--color-certainty-moderate`    | `#f59e0b`                   | Ochre/amber for moderate-certainty claims           |
| `--color-certainty-low`         | `#a78bfa`                   | Muted violet for low/preliminary evidence           |
| `--color-danger`                | `#ef4444`                   | Red for explicit retractions or severe injury risks |

### 2. Typography

- **Interface & Body:** `Inter, ui-sans-serif, system-ui, -apple-system, sans-serif`
- **Plate Accents & Numbers:** `'Iowan Old Style', Georgia, serif`
- **Monospace & Locators:** `ui-monospace, 'SFMono-Regular', Consolas, monospace`
- **Data / Stats:** `font-variant-numeric: tabular-nums;`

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

- `--radius-sm`: `4px` (tags, small badges)
- `--radius-md`: `8px` (buttons, input fields, cards)
- `--radius-lg`: `14px` (major interactive stage plates, modals)
- `--radius-full`: `9999px` (pills, circular indicators)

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

| Token                       | Value                                  | Role                                        |
| --------------------------- | -------------------------------------- | ------------------------------------------- |
| `--bx-bg-top/mid/bottom`    | `#1f2023` / `#141517` / `#0b0c0d`      | Neutral charcoal cyclorama (radial)         |
| `--bx-surface`              | `#1a1b1e`                              | Solid control and sheet surface             |
| `--bx-surface-raised`       | `#25272b`                              | Selected/hovered control                    |
| `--bx-hairline` / `-strong` | `rgb(255 255 255 / 9%)` / `16%`        | 1 px borders                                |
| `--bx-text` / `-2` / `-3`   | `#f2f0ec` / `#a8a7a3` / `#93918d` (AA) | Primary, secondary, tertiary text           |
| `--bx-accent`               | `#d9673f`                              | The one accent: selection, pressed chip     |
| `--bx-accent-text`          | `#f0a184`                              | Accent on text (AA on surfaces), focus ring |
| Tour highlight dot          | `#c9573f`                              | Same hue as the selected-muscle tint in 3D  |

- **Type:** the platform UI face (`-apple-system`, SF Pro on Apple devices, then
  Inter/system-ui). Sizes 12 / 13 / 15 / 17 / 26 px; display tracking −0.03em.
  **Presentation scale (guided tour):** fluid with the viewport so it reads on
  a projector: title `clamp(36px, 4.4vw, 144px)`, muscle names
  `clamp(16px, 1.4vw, 44px)`, meta `clamp(13px, 1.05vw, 32px)` (84 / 27 / 20 px
  at 1920 wide).
- **Spacing:** 4 / 8 / 12 / 16 / 24 / 32 px. **Radius:** 12 px controls, 20 px
  sheets and dialogs, full pills.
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
