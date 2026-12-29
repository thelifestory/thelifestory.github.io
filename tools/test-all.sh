#!/bin/bash
# Runs every test in Chrome's, Safari's and Firefox's engines at the same time.
# Usage: tools/test-all.sh   (logs go to test-results/)
cd "$(dirname "$0")/.." || exit 1
export PLAYWRIGHT_BROWSERS_PATH=./.pw-browsers
mkdir -p test-results
own=""
if ! curl -s -o /dev/null http://localhost:4173/; then node tools/serve.mjs >/dev/null 2>&1 & own=$!; sleep 1; fi
runs=()
for engine in chromium webkit firefox; do
  workers=1; [ "$engine" = firefox ] && workers=2
  npx playwright test --project=$engine --retries=0 --workers=$workers --output="test-results/$engine" "$@" > "test-results/$engine.log" 2>&1 &
  runs+=($!)
done
failed=0
for run in "${runs[@]}"; do wait "$run" || failed=1; done
[ -n "$own" ] && kill "$own"
for engine in chromium webkit firefox; do
  echo "== $engine"
  grep -E "✘|passed|failed|skipped|Error:|Received|Expected" "test-results/$engine.log" | cut -c1-200 | head -24
done
exit $failed
