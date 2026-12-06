#!/usr/bin/env bash
# Render the standard review set of explorer screenshots into <outDir>.
#   scripts/body-explorer/shot-set.sh <outDir> [base-url]
set -euo pipefail
OUT="$1"; BASE="${2:-http://localhost:4321/explore/}"
DIR="$(cd "$(dirname "$0")" && pwd)"
U="${BASE}?perf&static"
shoot() { node "$DIR/shoot.mjs" "$OUT" "$@" 2>&1 | grep -E '(png|  (error|pageerror))' || true; }
export SHOOT_SETTLE_MS=2600
shoot 01-hero-390="$U"@390x844@2 02-hero-768="$U"@768x1024@2 03-hero-1440="$U"@1440x900@2
shoot 04-isolate-chest-1440="$U#pectoralis-major"@1440x900@2 05-isolate-back-1440="$U#latissimus-dorsi"@1440x900@2 \
  06-isolate-legs-390="$U#quadriceps"@390x844@2 07-isolate-reardelt-768="$U#deltoid-spinal"@768x1024@2
SHOOT_EVAL="window.bxPerf.setLayer(0)" shoot 08-layer-skin-1440="$U"@1440x900@2
SHOOT_EVAL="window.bxPerf.setLayer(2)" shoot 09-layer-deep-1440="$U"@1440x900@2 10-layer-deep-390="$U"@390x844@2
SHOOT_EVAL="window.bxPerf.setLayer(3)" shoot 11-layer-skeleton-1440="$U"@1440x900@2
SHOOT_EVAL="window.bxPerf.body.setLayer(1.5,{immediate:true}); window.bxPerf.stage.invalidate()" shoot 12-layer-midpeel-1440="$U"@1440x900@2
SHOOT_REDUCED_MOTION=1 shoot 13-reduced-motion-isolate-390="$U#biceps-brachii"@390x844@2 14-reduced-motion-hero-1440="${BASE}"@1440x900@2
SHOOT_EVAL="document.querySelector('[data-action=search]').click(); const i=document.querySelector('.bx-search__input'); i.value='ham'; i.dispatchEvent(new Event('input'))" shoot 15-search-390="$U"@390x844@2
SHOOT_EVAL="document.querySelector('[data-action=about]').click()" shoot 16-credits-1440="$U"@1440x900@2
SHOOT_EVAL="document.querySelector('[data-action=toggle-tools]').click()" shoot 17-view-tools-1440="$U"@1440x900@2
