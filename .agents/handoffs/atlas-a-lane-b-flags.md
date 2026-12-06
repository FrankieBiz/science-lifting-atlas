# Lane A → Lane B: mesh and layer flags (2026-12-06)

From the Lane A anatomy audit (`research/body-explorer/anatomy-audit.md`,
branch `FrankieBiz/atlas-pro-content`). Each item names the exact catalog id.

## Already fixed in Lane A's PR (please keep when you rebuild)

- `trapezius-descending` / `trapezius-ascending`: Z-Anatomy names its upper
  fibres "Ascending part" and lower fibres "Descending part" (reversed from
  TA2). The catalog `sources` for the two parts are now swapped, so a full
  `scripts/body-explorer/build-assets.sh` rebuild produces correct node names.
  The shipped `body-core.glb` was patched by renaming the two nodes and meshes
  only (`scripts/body-explorer/swap-node-names.mjs`). **If Lane B rebuilds the
  GLBs from an older catalog, the bug comes back.** Rebuild from this catalog.
- `anconeus` region → forearm; `intercostals` region → chest.

## Needs mesh or layer work (not fixable in metadata)

| id                                                     | Issue                                                                                                                              | Suggested fix                                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `rectus-abdominis`                                     | Mesh includes pyramidalis (separate TA2 muscle 2363).                                                                              | Split `Pyramidalis muscle` into its own context structure or drop it.           |
| `semispinalis`                                         | Semispinalis capitis (TA2 2283), the largest part and visible in the neck, is not meshed.                                          | Add `Semispinalis capitis muscle` to the sources (deep layer).                  |
| `intercostals`                                         | Innermost intercostals (TA2 2313) absent.                                                                                          | Optional; add to sources if available.                                          |
| `flexor-digitorum-superficialis`                       | Drawn in the deep layer; TA2 puts it in the superficial part of the anterior forearm (intermediate under the superficial flexors). | Either move to superficial or keep and label the layer control as visual depth. |
| `abductor-pollicis-longus`, `extensor-pollicis-brevis` | Drawn superficial; TA2 puts them in the deep part of the posterior forearm.                                                        | Move to deep, or accept as "emerging" muscles and document.                     |
| `brachialis`                                           | Drawn superficial; it lies mostly under biceps.                                                                                    | Consider the deep layer.                                                        |
| `calcaneal-tendon`                                     | Shared by gastrocnemius and soleus but only selectable as a gastrocnemius part.                                                    | Optional: make it its own structure or include it when soleus is isolated.      |
| `iliotibial-tract`                                     | Fascia, grouped as a part of tensor fasciae latae (it also receives gluteus maximus).                                              | Optional relabel; the Lane A claim text explains it.                            |

Lane A's claims and card text do not depend on any of these changes.
