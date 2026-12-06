#!/usr/bin/env bash
# Render the standard review set of explorer screenshots into <outDir>.
#   scripts/body-explorer/shot-set.sh <outDir> [base-url]
set -euo pipefail
OUT="$1"; BASE="${2:-http://localhost:4321/explore/}"
DIR="$(cd "$(dirname "$0")" && pwd)"
U="${BASE}?perf"
shoot() { node "$DIR/shoot.mjs" "$OUT" "$@" 2>&1 | grep -E '(  (error|pageerror))' || true; }
export SHOOT_SETTLE_MS=2600
shoot hero-390="$U"@390x844@2 hero-768="$U"@768x1024@2 hero-1024="$U"@1024x768@2 hero-1440="$U"@1440x900@2
shoot isolate-chest-1440="$U#pectoralis-major"@1440x900@2 isolate-back-1024="$U#latissimus-dorsi"@1024x768@2 \
  isolate-legs-390="$U#quadriceps"@390x844@2 isolate-shoulders-768="$U#deltoid"@768x1024@2 \
  isolate-chest-390="$U#pectoralis-major"@390x844@2 isolate-back-1440="$U#latissimus-dorsi"@1440x900@2
for n in 0 2 3; do
  name=$( [ $n = 0 ] && echo skin || ([ $n = 2 ] && echo deep || echo skeleton))
  SHOOT_EVAL="window.bxPerf.setLayer($n)" shoot layer-$name-1440="$U"@1440x900@2 layer-$name-390="$U"@390x844@2
done
SHOOT_EVAL="window.bxPerf.body.setLayer(1.5,{immediate:true}); window.bxPerf.stage.invalidate()" shoot midpeel-1440="$U"@1440x900@2 midpeel-390="$U"@390x844@2
SHOOT_EVAL="window.bxPerf.body.setLayer(0.5,{immediate:true}); window.bxPerf.stage.invalidate()" shoot midpeel-skin-1440="$U"@1440x900@2
SHOOT_REDUCED_MOTION=1 shoot reduced-motion-isolate-390="$U#biceps-brachii"@390x844@2 reduced-motion-hero-1440="$U"@1440x900@2
SHOOT_EVAL="document.querySelector('[data-action=search]').click(); const i=document.querySelector('.bx-search__input'); i.value='ham'; i.dispatchEvent(new Event('input'))" shoot search-390="$U"@390x844@2 search-1440="$U"@1440x900@2
SHOOT_EVAL="document.querySelector('[data-action=about]').click()" shoot credits-1440="$U"@1440x900@2 credits-390="$U"@390x844@2
SHOOT_EVAL="document.querySelector('[data-action=toggle-tools]').click()" shoot view-tools-1440="$U"@1440x900@2
SHOOT_EVAL="document.querySelector('[data-action=sheet-toggle]').click()" shoot sheet-full-390="$U#quadriceps"@390x844@2
