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
