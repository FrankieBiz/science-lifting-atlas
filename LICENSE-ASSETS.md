# Third-party asset licences

The application code is GPL-3.0-only (see [`NOTICE.md`](NOTICE.md) and
[`LICENSE`](LICENSE)). The anatomy assets below keep their own licences and are
**not** covered by the GPL.

## Body explorer models and derived data: CC BY-SA 4.0

**Files:**

- `public/body-explorer/models/body-core.glb`
- `public/body-explorer/models/body-deep.glb`
- `public/body-explorer/models/manifest.json`
- `public/body-explorer/poster.webp` and `public/body-explorer/poster-wide.webp` (renders of the model)
- `src/features/body-explorer/data/catalog.json` (structure list built from Z-Anatomy object names)
- `src/features/body-explorer/data/ta2.generated.json` (TA2 terms and ids from Z-Anatomy's `TA2.csv`)

**Licence:** these adapted files are licensed under the Creative Commons
Attribution-ShareAlike 4.0 International licence (CC BY-SA 4.0),
<https://creativecommons.org/licenses/by-sa/4.0/>.

**Attribution, as each source asks for it:**

- Z-Anatomy model licence document
  (<https://docs.google.com/document/d/1peWW_7IiVgTTAwcI_auv38YSJ6qGWRuTMxzzhkRpXIk/edit>,
  read 2026-12-06):
  - "Z-Anatomy" – CC-BY-SA 4.0
  - "BodyParts3D" – The Database Center for Life Science – CC-BY 4.0
- Z-Anatomy `License.txt`
  (<https://github.com/Z-Anatomy/Models-of-human-anatomy>, commit
  `5a07944a0c73f4802450ec6d2adb4a171e8cdb30`, read 2026-12-06):
  - "Z-Anatomy - The libre 3D atlas of anatomy - CC-BY-SA 4.0"
  - "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan"
- DBCLS, the BodyParts3D licensor
  (<https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html>, last updated
  2025-02-27, read 2026-12-06):
  - "BodyParts3D, © The Database Center for Life Science licensed under CC
    Attribution 4.0 International"

Authors credited by Z-Anatomy include Kousaku Okubo (BodyParts3D), Gauthier
Kervyn (design, 3D, anatomy) and Marcin Zielinski (Blender add-on).

**Source:** `Z-Anatomy.zip` at commit
`bb293be456f6d2245191f37752d14ec76894740d` (SHA-256
`e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736`).

**Changes made:**

- Only musculoskeletal structures, skin regions and the outer eye surfaces were
  kept.
- Left and right sides were joined.
- Open boundaries of the head, hands and feet were capped.
- Surfaces were smoothed, ambient occlusion was baked, and the meshes were
  simplified and compressed.

No anatomy was added or generated. `manifest.json` lists the source objects for
every mesh.

**Excluded:** every NonCommercial Z-Anatomy component (inner ear, kidney) and
the white matter, whose terms are not stated. The build fails if one is
selected.

**Rebuild:** `scripts/body-explorer/build-assets.sh` (see
`scripts/body-explorer/README.md`).

**Share-alike for the app code.** Z-Anatomy's licence document says that
integrating the model into an app "requires sharing the modified model and the
code of this app". The app code is therefore published under GPL-3.0-only,
which Creative Commons lists as a one-way BY-SA 4.0 compatible licence.
`NOTICE.md` gives the reasoning. This is a good-faith reading, not legal
advice.

## BodyParts3D sample and benchmark mesh: CC BY 4.0

**Files:**

- `assets/samples/bodyparts3d/FJ1446.obj` (unchanged)
- `assets/derived/bodyparts3d/` and `public/anatomy/models/sbla005-representative.glb`
- `public/anatomy/posters/sbla005-poster.webp`

**Licence:** CC BY 4.0, <https://creativecommons.org/licenses/by/4.0/>.

**Attribution:** "BodyParts3D, © The Database Center for Life Science licensed
under CC Attribution 4.0 International".

**Historical notice:** the unchanged OBJ's header carries BodyParts3D's
historical CC BY-SA 2.1 Japan notice. It is preserved, and the sample is
treated conservatively under both notices. See
`assets/samples/bodyparts3d/LICENSE.md`.

## Not used

OpenStax _Anatomy & Physiology 2e_ (CC BY-NC-SA 4.0, with no LLM ingestion
without written permission) appears only in the licence inventory as an
ineligible candidate. None of its material is in this repository.
