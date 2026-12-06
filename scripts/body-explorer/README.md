# Body explorer asset pipeline

Rebuilds `public/body-explorer/models/*.glb`, `manifest.json` and
`src/features/body-explorer/data/ta2.generated.json` from pinned sources.
Linux x64, no sudo, no accounts.

```bash
scripts/body-explorer/build-assets.sh          # ~7 min on 16 CPU cores
pnpm dev                                       # then, in another shell:
node scripts/body-explorer/capture-poster.mjs http://localhost:4321/explore/
```

| Step | File                              | What it does                                                                                                                                                                                                                                                                                                                         |
| ---- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | `fetch-sources.sh`                | Downloads Blender 4.5.13 LTS (portable tarball) and Z-Anatomy (`Z-Anatomy.zip`, `License.txt`, `TA2.csv`) at pinned URLs into `.cache/body-explorer/` (gitignored) and verifies SHA-256.                                                                                                                                             |
| 2    | `build-plan.mjs`                  | Turns `src/features/body-explorer/data/catalog.json` (the allowlist of muscles, parts, bones and skin regions) into a Blender export plan, resolves TA2 ids, and refuses NonCommercial Z-Anatomy components.                                                                                                                         |
| 3    | `blender/export_subset.py`        | Headless Blender: joins left/right source objects per structure, re-winds mirrored objects, bakes per-layer ambient occlusion (Cycles CPU) into vertex colour G and a tendon/cartilage mask into R, straightens serrated muscle-sheet rims (Taubin smoothing along fold lines), subdivides muscles and skin once, exports a raw GLB. |
| 4    | `optimize.mjs`                    | glTF-Transform + meshoptimizer: weld, area-proportional triangle budgets per layer, simplify with locked borders, split into `body-core.glb` / `body-deep.glb`, quantise and meshopt-compress.                                                                                                                                       |
| 5    | `write-manifest.mjs`              | Writes `manifest.json`: licence, source pins, every mesh's Z-Anatomy source objects, triangle counts and file checksums.                                                                                                                                                                                                             |
| —    | `blender/inspect_blend.py`        | Inventories a `.blend` (collections, meshes, triangle counts) to author the catalog.                                                                                                                                                                                                                                                 |
| —    | `shoot.mjs`, `capture-poster.mjs` | Headless Chromium screenshots and the loading posters (skin layer: the intro's first frame).                                                                                                                                                                                                                                         |

Nothing anatomical is generated: every surface is Z-Anatomy geometry
(CC BY-SA 4.0). See `public/body-explorer/models/LICENSE.md`.

Review and measurement helpers (need a running page):

```bash
node scripts/body-explorer/tour-shots.mjs http://localhost:4321/explore/ out/ 1920x1080   # every tour step
node scripts/body-explorer/measure.mjs http://localhost:4321/explore/ uncapped projector # 1080p and 4K frame times
```
