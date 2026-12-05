#!/usr/bin/env bash
# Download and verify the pinned source archives into .cache/body-explorer.
# Nothing here is committed; only the optimised web assets are.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
CACHE="$ROOT/.cache/body-explorer"
DL="$CACHE/downloads"
mkdir -p "$DL" "$CACHE/tools" "$CACHE/za"

ZA_COMMIT=bb293be456f6d2245191f37752d14ec76894740d   # Z-Anatomy.zip, 2024-06-07
LICENSE_COMMIT=5a07944a0c73f4802450ec6d2adb4a171e8cdb30
TA2_COMMIT=ba601dcd58059ae2d8502fc712e0743efaaf6c02
ZA_RAW=https://raw.githubusercontent.com/Z-Anatomy/Models-of-human-anatomy

fetch() { # url file sha256
  if [[ ! -f "$DL/$2" ]] || ! echo "$3  $DL/$2" | sha256sum --check --status; then
    echo "fetching $2"
    curl -sSfL --retry 3 -o "$DL/$2.part" "$1"
    mv "$DL/$2.part" "$DL/$2"
  fi
  echo "$3  $DL/$2" | sha256sum --check --quiet
}

fetch https://download.blender.org/release/Blender4.5/blender-4.5.13-linux-x64.tar.xz \
  blender-4.5.13-linux-x64.tar.xz da4e69b06b75b9e642d106496c50e7e240218b411d2f6e18271c1d1d819cef91
fetch "$ZA_RAW/$ZA_COMMIT/Z-Anatomy.zip" Z-Anatomy.zip \
  e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736
fetch "$ZA_RAW/$LICENSE_COMMIT/License.txt" License.txt \
  196b66b56551a862e59872f7cdb70e6d9a6ad84e9105962fca8ec28c14e97520
fetch "$ZA_RAW/$TA2_COMMIT/TA2.csv" TA2.csv \
  0f9092a328b27dcd15d696d9f9a4087deb229a1aad21b75876657622de835974

[[ -x "$CACHE/tools/blender-4.5.13-linux-x64/blender" ]] ||
  tar -xJf "$DL/blender-4.5.13-linux-x64.tar.xz" -C "$CACHE/tools"
[[ -f "$CACHE/za/Z-Anatomy/Startup.blend" ]] ||
  unzip -q -o "$DL/Z-Anatomy.zip" -d "$CACHE/za"
