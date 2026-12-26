#!/bin/bash
# Führt alle Tests aus, höchstens 4 gleichzeitig, die langen zuerst. SPIEL=Pfad prüft eine andere Datei als index.html.
# Aufruf: alle.sh [Teil des Namens]   zum Beispiel: alle.sh licht
cd "$(dirname "$0")"; out=$(mktemp -d); export out
long="t_dauer.js t_dauer2.js t_schwert.js t_hoehlen.js t_grusel.js t_haus.js t_ruinen.js t_riesen.js t_ernte.js t_layout.js"
(for t in $long; do [ -f $t ] && echo $t; done; ls -S t_*.js | grep -v -F "$(printf '%s\n' $long)") | grep -v t_perf.js | grep "${1:-.}" | xargs -P 4 -I{} sh -c 's=$(date +%s); timeout 170 node {} > $out/{}.txt 2>&1; echo $(($(date +%s) - s)) > $out/{}.zeit'
fail=0; for f in "$out"/*.txt; do n=$(basename "$f" .txt); z=$(cat "${f%.txt}.zeit")
  if tail -1 "$f" | grep -q "alles ok"; then echo "$n: $(grep -c '^ok' "$f") ok, $z s"; else fail=1; echo "$n: FEHLER, $z s"; grep -v '^ok' "$f" | cut -c1-600 | head -${ZEILEN:-14}; fi; done
rm -r "$out"; exit $fail
