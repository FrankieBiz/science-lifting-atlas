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
surfaces. Direction: a warm photographic studio around a satin-matte écorché,
Apple-like restraint, one accent. It deliberately drops the navy surfaces,
the cyan/teal certainty colours (no certainty data appears here), glows and
glass. Tokens live in `src/features/body-explorer/explorer.css` (`--bx-*`).

| Token                     | Value                                                       | Role                                        |
| ------------------------- | ----------------------------------------------------------- | ------------------------------------------- |
| `--bx-bg-top/mid/bottom`  | `#24201c` / `#171512` / `#0e0d0b`                           | Warm graphite cyclorama (radial)            |
| `--bx-surface`            | `#1d1a17`                                                   | Solid control and sheet surface             |
| `--bx-surface-raised`     | `#2a2622`                                                   | Selected/hovered control                    |
| `--bx-hairline`           | `rgb(255 238 220 / 9%)`                                     | 1 px borders                                |
| `--bx-text` / `-2` / `-3` | `#f2ede6` / `#aaa197` / `#968d83` (all ≥ 4.5:1 on surfaces) | Primary, secondary, tertiary text           |
| `--bx-accent`             | `#d9673f`                                                   | The one accent: selection, pressed chip     |
| `--bx-accent-text`        | `#f0a184`                                                   | Accent on text (AA on surfaces), focus ring |

- **Type:** the platform UI face (`-apple-system`, SF Pro on Apple devices, then
  Inter/system-ui). Sizes 12 / 13 / 15 / 17 / 26 px; display tracking −0.022em.
- **Spacing:** 4 / 8 / 12 / 16 / 24 / 32 px. **Radius:** 12 px controls, 20 px
  sheets and dialogs, full pills.
- **Motion:** fast 120 ms (press, hover), medium 220 ms (sheet, dialog),
  slow 320 ms (poster-to-canvas cross-fade). Entrances ease-out
  `cubic-bezier(0.2, 0.8, 0.2, 1)`; in-place changes ease-in-out. 3D state
  (ghosting, highlight, layer peel) uses critically damped springs
  (response 0.3–0.42 s); the layer scrubber projects flick momentum to the
  nearest stop. Camera moves use camera-controls' SmoothDamp (0.28 s).
- **Reduced motion:** springs and camera moves become instant; the
  poster-to-canvas handoff stays a 150 ms cross-fade; press scaling is off;
  no intro turn.
- **Materials (3D):** muscle `#9e4a3a` satin (roughness 0.5, sheen 0.35),
  tendon/aponeurosis `#e4d9ca`, bone `#cdbfa9`, skin/porcelain head `#d3bfa9`;
  wrap-lit warm scatter instead of real SSS; baked per-vertex AO; AgX tone
  mapping; camera-relative studio key and rim; no post-processing.
- **States:** isolate = selected muscle keeps its colour with a warm lift,
  every other muscle becomes a 10 % warm ghost, bones stay solid but step back
  in tone. Hover (fine pointers only) lifts the muscle slightly and shows a
  name tag.
