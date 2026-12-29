#!/bin/bash
# Regenerate and verify all Dafny files from TypeScript sources.
# Extra args are forwarded to each `lsc regen` call — notably `--no-verify`,
# which does regen + three-way merge + additions-only check but skips
# `dafny verify` (CI verifies separately via the `lsc check` pass).
set -e
cd "$(dirname "$0")"
# The compiler verifies its own kernels too. The first field in the manifest
# is the source path. The remaining fields tune the separate verification run.
sources=(examples/*.ts)
while read -r source_path _ || [[ -n "$source_path" ]]; do
  [[ -z "$source_path" ]] || sources+=("$source_path")
done < LemmaScript-files.txt

for f in "${sources[@]}"; do
  echo "=== $f ==="
  npx tsx tools/src/lsc.ts regen --backend=dafny "$@" "$f"
  echo
done
