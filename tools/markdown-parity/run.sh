#!/usr/bin/env bash
# Renders the corpus with the legacy pipeline (in the legacy frontend container) and the new one, then diffs.
#   bash tools/markdown-parity/run.sh <work-dir> [--spec spec.json] [--bodies bodies.json] [compare flags...]
# Needs the legacy frontend container running (default name rfab-legacy-frontend, see tools/visual-baseline/README.md).
set -euo pipefail
# pwd -W gives a native path on Git Bash (docker.exe needs one); plain pwd elsewhere.
here="$(cd "$(dirname "$0")" && (pwd -W 2>/dev/null || pwd))"
work="$1"; shift
container="${LEGACY_CONTAINER:-rfab-legacy-frontend}"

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
docker cp "$here/legacy-render.cjs" "$container:/tmp/legacy-render.cjs" >/dev/null
docker cp "$work/corpus.json" "$container:/tmp/md-corpus.json" >/dev/null
docker exec "$container" node /tmp/legacy-render.cjs /tmp/md-corpus.json /tmp/md-legacy.json
docker cp "$container:/tmp/md-legacy.json" "$work/legacy.json" >/dev/null
unset MSYS_NO_PATHCONV
node "$here/new-render.mjs" "$work/corpus.json" "$work/new.json"
node "$here/compare.mjs" "$work/corpus.json" "$work/legacy.json" "$work/new.json" --out "$work/diffs.json" "${compare_args[@]}"
