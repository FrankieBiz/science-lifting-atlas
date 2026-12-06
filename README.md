# Science-Based Lifting Atlas

An evidence-first, static web atlas for resistance-training anatomy, exercise mechanics, and claim-level source inspection.

**SBLA-001 through SBLA-011 are accepted.** The repository contains the
static shell, command contract, license inventory, the Gate A 2D-authoritative
anatomy decision, validated evidence schemas, and one reviewed evidence slice:
pectoralis major, barbell flat bench press, and standing cable fly, with 23
approved claims and 68 sources compiled into a deterministic evidence graph.
Those claims are not yet published; publication needs owner approval of an
exact batch manifest.

From SBLA-012 onward, work follows
[ADR 0007](docs/adr/0007-throughput-and-parallel-delivery.md): risk-tiered
review and three parallel lanes (Product, Evidence, 3D). The canonical product
and execution requirements live in
[`docs/product/master-plan.md`](docs/product/master-plan.md).

## Prerequisites

- Node.js 24.20.0 LTS (exactly; see `.node-version` and `.nvmrc`)
- Corepack from the Node.js 24 distribution
- Git

## Clean-checkout setup

```bash
corepack enable
corepack prepare pnpm@11.24.0 --activate
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm verify
pnpm test:e2e
```

On Linux CI, install Chromium system dependencies with:

```bash
pnpm exec playwright install --with-deps chromium
```

## Commands

| Command                 | Foundation-stage behavior                                                                                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`              | Run the Astro development server.                                                                                                                                                        |
| `pnpm build`            | Generate the static production output.                                                                                                                                                   |
| `pnpm preview`          | Preview the most recent static build.                                                                                                                                                    |
| `pnpm verify`           | Run formatting, linting, type checking, unit tests, stage-aware content/graph/evidence checks, the production build, repository contract, asset scorecard, and Gate A decision contract. |
| `pnpm test:portability` | Serve the existing static output with a bare `node:http` server. For direct use, run `pnpm build && pnpm test:portability`; `pnpm verify` already builds first.                          |
| `pnpm test:e2e`         | Build and test the static output in Chromium, including JavaScript-disabled behavior.                                                                                                    |
| `pnpm test:a11y`        | Check the executable foundation accessibility contract. Later tasks expand this into the full accessibility matrix.                                                                      |
| `pnpm test:visual`      | Check deterministic viewport definitions. Later tasks add screenshot baselines.                                                                                                          |
| `pnpm test:performance` | Check that the master-plan budgets are represented. Later tasks measure actual bundles and assets.                                                                                       |
| `pnpm evidence:status`  | Report identifier, retraction, and freshness status for every source record; fails closed on a stale or retracted source.                                                                |
| `pnpm handoff`          | Print or `--write` the machine-generated handoff facts: base, commit, tree, changed paths, and real `--run` check results.                                                               |

## Current boundaries

- Publish nothing without an owner-approved batch manifest; the claim components fail closed.
- Agent roles, review tiers, Claude environments, branch/worktree rules, the current-work ledger, and the handoff template are defined in [`AGENTS.md`](AGENTS.md) and [`docs/runbooks/`](docs/runbooks/). The canonical structured policy is [`docs/runbooks/operating-policy.json`](docs/runbooks/operating-policy.json). Claim your task in [`docs/runbooks/current-work.md`](docs/runbooks/current-work.md) before editing; the session holding the Codex role records restricted-role claims.
- Generate handoff facts with `pnpm handoff <task-id> --base <commit>`.
- Accepted history and every review round are preserved under [`reviews/`](reviews/); decisions are in [`docs/adr/`](docs/adr/) and [`docs/product/gates/`](docs/product/gates/).

Work follows the authoritative SBLA-001–SBLA-020 queue in master plan §18.

## Licensing

| What                                                                                                             | Licence                                                                                                                                       |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Application and tooling code (`src/`, `scripts/`, `tests/`, configuration)                                       | **GPL-3.0-only**, with Creative Commons as the section 14 proxy for later GPL versions. See [`LICENSE`](LICENSE) and [`NOTICE.md`](NOTICE.md) |
| Body explorer 3D models, posters and the Z-Anatomy-derived catalog/TA2 data                                      | **CC BY-SA 4.0**, adapted from Z-Anatomy, which itself partly derives from BodyParts3D. See [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md)          |
| BodyParts3D sample and SBLA-005 benchmark mesh                                                                   | **CC BY 4.0**, with the historical CC BY-SA 2.1 Japan notice preserved. See [`LICENSE-ASSETS.md`](LICENSE-ASSETS.md)                          |
| Editorial and evidence content (`content/`, `content-drafts/`, `research/`, `reviews/`, `docs/`, `public/data/`) | All rights reserved until the owner chooses a content licence (an open decision)                                                              |

**Why the code is GPL.** Z-Anatomy's model licence states that integrating the
model into an app "requires sharing the modified model and the code of this
app". Creative Commons declared GPLv3 a one-way compatible licence for
contributions to BY-SA 4.0 adaptations, and asks that version 3 be specified.

**Shipped dependencies.** All are MIT: three.js, camera-controls and Astro's
small runtime helpers. No web fonts are shipped.

**Rebuilding the models.** Run `scripts/body-explorer/build-assets.sh`. It
fetches pinned, checksum-verified Blender and Z-Anatomy archives into the
gitignored `.cache/`, then exports, bakes, simplifies and compresses the
models; `scripts/body-explorer/README.md` documents each step. The sources are
not committed.

This is a good-faith reading of the licences, not legal advice. Before selling
or relicensing the app, get a lawyer's opinion.
