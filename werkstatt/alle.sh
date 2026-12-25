#!/bin/bash
# Führt alle Tests gleichzeitig aus. SPIEL=Pfad prüft eine andere Datei als index.html.
cd "$(dirname "$0")"; out=$(mktemp -d); pids=()
for t in t_*.js; do [ "$t" = t_perf.js ] && continue; timeout 170 node "$t" > "$out/$t.txt" 2>&1 & done; wait
fail=0; for f in "$out"/*.txt; do n=$(basename "$f" .txt)
  if tail -1 "$f" | grep -q "alles ok"; then echo "$n: $(grep -c '^ok' "$f") ok"; else fail=1; echo "$n: FEHLER"; grep -v '^ok' "$f" | cut -c1-600 | head -${ZEILEN:-14}; fi; done
[ "$1" = perf ] && node t_perf.js; rm -r "$out"; exit $fail
