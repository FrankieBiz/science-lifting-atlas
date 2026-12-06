# Licensing notice

Science-Based Lifting Atlas. Copyright © 2026 FrankieBiz and contributors.

This repository mixes three kinds of material under different terms. Each file
is covered by the first row of this table that matches it.

| Material                                              | Paths                                                                                                                                                                                                                                                | Licence                                                                                                                           |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Third-party anatomy models and data derived from them | `public/body-explorer/models/`, `public/body-explorer/poster*.webp`, `src/features/body-explorer/data/catalog.json`, `src/features/body-explorer/data/ta2.generated.json`                                                                            | **CC BY-SA 4.0**. See [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md)                                                                    |
| BodyParts3D sample and the SBLA-005 benchmark mesh    | `assets/samples/bodyparts3d/`, `assets/derived/bodyparts3d/`, `public/anatomy/models/`, `public/anatomy/posters/`                                                                                                                                    | **CC BY 4.0**, with BodyParts3D's historical CC BY-SA 2.1 Japan notice preserved. See [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md)    |
| Editorial and evidence content                        | `content/`, `content-drafts/`, `research/`, `reviews/`, `docs/`, `public/data/`, `src/features/body-explorer/data/drafts.json`, `src/features/body-explorer/data/evidence.generated.json`, and the prose in `README.md`, `DESIGN.md` and `AGENTS.md` | **Not licensed for reuse yet: all rights reserved** until the owner chooses a content licence (an open owner decision; see below) |
| Everything else: application and tooling source code  | `src/`, `scripts/`, `tests/`, configuration files                                                                                                                                                                                                    | **GPL-3.0-only**, with Creative Commons as proxy under section 14 (below). Full text: [`LICENSE`](LICENSE)                        |

## Application code: GPL-3.0-only

This program is free software: you can redistribute it and/or modify it under
the terms of the GNU General Public License as published by the Free Software
Foundation, version 3.

This program is distributed in the hope that it will be useful, but WITHOUT ANY
WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A
PARTICULAR PURPOSE. See the GNU General Public License for more details. You
should have received a copy of the GNU General Public License along with this
program. If not, see <https://www.gnu.org/licenses/>.

**Proxy for later versions (GPLv3 section 14).** Creative Commons, through its
compatible-licences list at <https://creativecommons.org/compatiblelicenses>,
is designated as the proxy who may decide whether a future version of the GNU
General Public License can be used for this program. Until Creative Commons
declares a later GPL version compatible with CC BY-SA 4.0, only version 3
applies.

### Why GPL version 3 only

- Z-Anatomy's model licence document states: "Yes, the integration of (a part
  of) the model inside an app made to read it requires sharing the modified
  model and the code of this app." The code is therefore published.
- CC BY-SA 4.0 lets contributions to adaptations be licensed under a
  "BY-SA Compatible License". Creative Commons declared GPLv3 one such licence
  on 8 October 2015, one way only.
- Creative Commons' compatibility analysis says the adapter "must specify
  version 3 of the GPL". It suggests the section 14 proxy, used above, for
  later versions. A plain "or later" grant could allow a GPL version that is
  not BY-SA compatible, so it is not used.

The model files themselves are **not** relicensed: they remain CC BY-SA 4.0.

This is a good-faith reading of public licence texts, not legal advice. Before
selling or relicensing the app, get a lawyer's opinion.

## Shipped third-party code

The browser bundle contains only MIT-licensed third-party code:

- three.js 0.187.0 (MIT), including its GLTFLoader and meshopt decoder add-ons;
- camera-controls 3.1.2 (MIT);
- small Astro runtime helpers (MIT).

All are compatible with GPL-3.0. Build-time tools are not distributed with the
app: Blender 4.5.13 (GPL-2.0-or-later), glTF-Transform (MIT), meshoptimizer
(MIT), Astro, Vite and Playwright. No web fonts are shipped; the interface uses
the platform's system fonts.

## Open owner decision

The editorial and evidence content (claims, syntheses, research packets,
reviews, documentation prose) is the owner's writing. It has not been placed
under the GPL, because a code licence does not suit prose and the owner has not
chosen a content licence. Options are CC BY 4.0, CC BY-SA 4.0, or keeping it
all rights reserved. Until the owner decides, it is all rights reserved.
