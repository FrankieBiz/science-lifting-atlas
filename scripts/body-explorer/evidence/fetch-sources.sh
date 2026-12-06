#!/usr/bin/env bash
# Fetch the pinned evidence sources for the body explorer into
# .cache/atlas-sources (gitignored) and verify their SHA-256. Nothing fetched
# here is committed or shipped; claims only cite these texts.
#
#   scripts/body-explorer/evidence/fetch-sources.sh
#
# The StatPearls archive is the NCBI Literature Archive open-access export
# (~2.1 GB, CC BY-NC-ND 4.0). Only the anatomy articles the claims cite are
# extracted.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
CACHE="$ROOT/.cache/atlas-sources"
mkdir -p "$CACHE/gray" "$CACHE/statpearls"

fetch() { # url file sha256
  if [[ ! -f "$2" ]] || ! echo "$3  $2" | sha256sum --check --status; then
    echo "fetching $(basename "$2")"
    curl -sSfL --retry 3 -o "$2.part" "$1"
    mv "$2.part" "$2"
  fi
  echo "$3  $2" | sha256sum --check --quiet
}

IA=https://archive.org/download/anatomyofhumanbo1918gray
fetch "$IA/anatomyofhumanbo1918gray_hocr_searchtext.txt.gz" "$CACHE/gray/hocr_searchtext.txt.gz" \
  61a78a60fc7bbb94c0d858a90b0cc5580ad79bfcd230805e05d083c234816ffe
fetch "$IA/anatomyofhumanbo1918gray_hocr_pageindex.json.gz" "$CACHE/gray/hocr_pageindex.json.gz" \
  3998aec57f85ca6ce03537ce0eeb181ae600502fd00d6c5f66eec144244ac137
fetch "$IA/anatomyofhumanbo1918gray_page_numbers.json" "$CACHE/gray/page_numbers.json" \
  1894f1862635c90c028725941669138c287d98833bef67352867f1fba23a0ced
gunzip -kf "$CACHE/gray/hocr_searchtext.txt.gz" "$CACHE/gray/hocr_pageindex.json.gz"

fetch https://ftp.ncbi.nlm.nih.gov/pub/litarch/3d/12/statpearls_NBK430685.tar.gz \
  "$CACHE/statpearls/statpearls_NBK430685.tar.gz" \
  ae8a112041ddaba8265fcd16cf4dcf6f4fbfaef779cc4e0e5d709eb3b969166f
mapfile -t FILES < <(node -e '
  const s = require(process.argv[1]).sources;
  for (const r of Object.values(s)) if (r.retrieval && r.retrieval.file) console.log(r.retrieval.file);
' "$ROOT/research/body-explorer/sources.json")
tar -xzf "$CACHE/statpearls/statpearls_NBK430685.tar.gz" -C "$CACHE/statpearls" "${FILES[@]}"
echo "sources ready in $CACHE"
