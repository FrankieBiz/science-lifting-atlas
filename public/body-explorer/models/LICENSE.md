# Body explorer model files — licence and notice

The files in this directory (`body-core.glb`, `body-deep.glb`, and the derived
`../poster.webp` image) are adapted from **Z-Anatomy** and are licensed under the
**Creative Commons Attribution-ShareAlike 4.0 International** licence
(CC BY-SA 4.0): <https://creativecommons.org/licenses/by-sa/4.0/>.

This licence covers these model and image files only. The application code that
reads them is published under GPL-3.0-only, because Z-Anatomy's licence document
asks that an app integrating the model share its code; see `NOTICE.md` and
`LICENSE-ASSETS.md` at the repository root. The atlas's editorial content keeps
its own terms.

## Attribution

- **Z-Anatomy — The libre 3D atlas of anatomy**, CC BY-SA 4.0.
  Design, 3D and anatomy: Gauthier Kervyn; Blender add-on: Marcin Zielinski; with
  the contributors listed in Z-Anatomy's `License.txt`.
  Source: <https://github.com/Z-Anatomy/Models-of-human-anatomy>, archive
  `Z-Anatomy.zip` at commit `bb293be456f6d2245191f37752d14ec76894740d`
  (SHA-256 `e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736`).
- Z-Anatomy credits its models in part to **BodyParts3D**, © The Database Center for
  Life Science (DBCLS), Kousaku Okubo, which Z-Anatomy attributes as
  "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan".
  BodyParts3D: <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/>.
- Muscle and structure names follow Terminologia Anatomica 2 (TA2), as listed in
  Z-Anatomy's `TA2.csv`.

## Changes made

Only musculoskeletal structures and the skin regions were taken from the
Z-Anatomy template. Left and right objects of each structure were joined into one mesh;
muscles and skin were smoothed with one level of Catmull-Clark subdivision;
open boundaries of the porcelain head, hands and feet were capped;
ambient occlusion was baked into vertex colours together with a tendon/cartilage
mask derived from the source material slots; meshes were simplified with
meshoptimizer, quantised, and compressed with `EXT_meshopt_compression`. No
anatomy was added, sculpted, or generated, and no NonCommercial component of
Z-Anatomy (inner ear, kidney, white matter) is included.

The upper and lower trapezius objects are relabelled: Z-Anatomy names the upper
fibres "Ascending part" and the lower fibres "Descending part", the reverse of
TA2, so the explorer maps TA2's descending part to the upper fibres and its
ascending part to the lower fibres (2026-12-06; geometry unchanged).

`manifest.json` lists, for every mesh, the exact Z-Anatomy source objects, the
triangle count, and the SHA-256 of each file. The scripts that rebuild these
files from the pinned sources are in `scripts/body-explorer/` of the repository.

## No warranty

The model is provided as is. Z-Anatomy notes that its model has not been
validated by a radiologist; anatomical accuracy is not guaranteed and the model
is not for clinical use.
