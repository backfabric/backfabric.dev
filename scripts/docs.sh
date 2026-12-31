#!/usr/bin/env bash
# Fetch the documentation of the latest release of the library, or take it from a directory.
# Usage: docs.sh [DIRECTORY]
set -euo pipefail
cd "$(dirname "$0")/.."
target=docs/src/content/docs
rm -rf "$target" && mkdir -p "$target"
if [ $# -gt 0 ]; then
  cp -R "$1/." "$target/"
else
  work=$(mktemp -d)
  trap 'rm -rf -- "$work"' EXIT
  npm pack --silent --pack-destination "$work" @backfabric/pulumi-agent-network@latest
  tar -xzf "$work"/*.tgz -C "$work"
  cp -R "$work/package/docs/." "$target/"
fi
