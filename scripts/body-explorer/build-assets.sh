#!/usr/bin/env bash
# Rebuild the body explorer web assets from the pinned sources.
#
#   scripts/body-explorer/build-assets.sh
#
# 1. fetch-sources.sh downloads and verifies the pinned Blender and Z-Anatomy
#    archives into .cache/body-explorer (gitignored);
# 2. build-plan.mjs turns the committed catalog into an export plan;
# 3. Blender joins, bakes AO and exports the raw GLB;
# 4. optimize.mjs simplifies, splits and meshopt-compresses into public/.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
CACHE="$ROOT/.cache/body-explorer"
BUILD="$CACHE/build"
"$ROOT/scripts/body-explorer/fetch-sources.sh"
mkdir -p "$BUILD/out"
node "$ROOT/scripts/body-explorer/build-plan.mjs" "$CACHE/downloads/TA2.csv" "$BUILD/plan.json"
"$CACHE/tools/blender-4.5.13-linux-x64/blender" --background --factory-startup --disable-autoexec \
  "$CACHE/za/Z-Anatomy/Startup.blend" \
  --python "$ROOT/scripts/body-explorer/blender/export_subset.py" -- "$BUILD/plan.json" "$BUILD/raw.glb" \
  > "$BUILD/export.log" 2>&1 || { tail -40 "$BUILD/export.log"; exit 1; }
grep -E '^(BAKED|EXPORTED)' "$BUILD/export.log"
node "$ROOT/scripts/body-explorer/optimize.mjs" "$BUILD/raw.glb" "$BUILD/plan.json" "$BUILD/out"
mkdir -p "$ROOT/public/body-explorer/models"
cp "$BUILD/out/body-core.glb" "$BUILD/out/body-deep.glb" "$ROOT/public/body-explorer/models/"
node "$ROOT/scripts/body-explorer/write-manifest.mjs" "$BUILD"
pnpm --dir "$ROOT" exec prettier --write public/body-explorer/models/manifest.json src/features/body-explorer/data >/dev/null
