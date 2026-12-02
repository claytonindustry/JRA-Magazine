#!/bin/bash
# Build a testable copy of index.html and run every test against it.
#   tests/run.sh            all of them
#   tests/run.sh paste      only the ones whose name matches
cd "$(dirname "$0")/.." || exit 1
python3 tests/build.py >/dev/null || { echo "the build failed"; exit 1; }
PAGE="$PWD/tests/t.html"
fail=0
for f in tests/*.js; do
  name=$(basename "$f" .js)
  [ "$name" = "lib" ] && continue
  [ -n "$1" ] && [[ "$name" != *"$1"* ]] && continue
  out=$(timeout 240 node "$f" "$PAGE" 2>&1)
  # a blocked font or image is the sandbox, not the program
  clean=$(printf '%s' "$out" | grep -v 'net::ERR\|Failed to load resource')
  bad=$(printf '%s' "$clean" | grep -ci 'WRONG\|PAGEERROR\|TypeError\|Error:\|MISSING' || true)
  if [ "$bad" = "0" ]; then
    printf '%-14s clean\n' "$name"
  else
    fail=$((fail+1))
    printf '%-14s *** %s ***\n' "$name" "$bad"
    printf '%s' "$clean" | grep -i 'WRONG\|PAGEERROR\|TypeError\|Error:\|MISSING' | head -4 | sed 's/^/    /'
  fi
done
echo
[ "$fail" = "0" ] && echo "all clean" || echo "$fail failed"
exit $fail
