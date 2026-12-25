#!/bin/bash
# Führt alle Tests aus, höchstens 4 gleichzeitig. SPIEL=Pfad prüft eine andere Datei als index.html.
# Aufruf: alle.sh [Teil des Namens]   zum Beispiel: alle.sh licht
cd "$(dirname "$0")"; out=$(mktemp -d); export out
ls -S t_*.js | grep -v t_perf.js | grep "${1:-.}" | xargs -P 4 -I{} sh -c 'timeout 170 node {} > $out/{}.txt 2>&1'
fail=0; for f in "$out"/*.txt; do n=$(basename "$f" .txt)
  if tail -1 "$f" | grep -q "alles ok"; then echo "$n: $(grep -c '^ok' "$f") ok"; else fail=1; echo "$n: FEHLER"; grep -v '^ok' "$f" | cut -c1-600 | head -${ZEILEN:-14}; fi; done
rm -r "$out"; exit $fail
