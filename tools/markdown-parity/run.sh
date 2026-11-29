#!/usr/bin/env bash
# Renders the corpus with the legacy pipeline and the new one, then diffs.
#   bash tools/markdown-parity/run.sh <work-dir> [--spec spec.json] [--bodies bodies.json] [compare flags...]
# The legacy side runs in a one-off node:16 container on the legacy app's node_modules volume
# (rfab-legacy-nm, created with the legacy frontend container, see tools/visual-baseline/README.md);
# the legacy app itself does not have to be running.
set -euo pipefail
# pwd -W gives a native path on Git Bash (docker.exe needs one); plain pwd elsewhere.
here="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))"
work="$1"; shift
volume="${LEGACY_NM_VOLUME:-rfab-legacy-nm}"

build_args=()
compare_args=()
while [ $# -gt 0 ]; do
  case "$1" in
    --spec|--bodies) build_args+=("$1" "$2"); shift 2 ;;
    *) compare_args+=("$1"); shift ;;
  esac
done

mkdir -p "$work"
work="$(cd "$work" && (pwd -W 2>/dev/null || pwd))"
node "$here/build-corpus.mjs" "$work/corpus.json" "${build_args[@]}"
# MSYS_NO_PATHCONV: stop Git Bash on Windows from rewriting the container paths (no effect elsewhere).
export MSYS_NO_PATHCONV=1
docker run --rm -v "$volume":/app/node_modules:ro -v "$here":/tool:ro -v "$work":/work \
  node:16 node /tool/legacy-render.cjs /work/corpus.json /work/legacy.json
unset MSYS_NO_PATHCONV
node "$here/new-render.mjs" "$work/corpus.json" "$work/new.json"
node "$here/compare.mjs" "$work/corpus.json" "$work/legacy.json" "$work/new.json" --out "$work/diffs.json" "${compare_args[@]}"
