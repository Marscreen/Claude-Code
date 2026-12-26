# Konzept

2D-Survival-Horror mit Crafting und Kampf in Pixel-Art. Orientierung: Minecraft (sammeln, bauen, kämpfen)
und Stardew Valley (Ansicht, Welt). Läuft als Web-App, später Verpackung als iPhone-App.

## Entschieden
- Welt: endlos und zufällig, dazu feste handgebaute Story-Orte (z. B. Taverne, Scheune, Steinbruch)
- Anfang: eingezäunter Weg mit Laternen und Blumen führt zum ersten Haus
- Stimmung: unheimlicher Horror, von Anfang an gleich düster, gelegentlich Jumpscares
- Tod: nur das Inventar geht verloren. Wer will, startet eine Welt mit nur einem Leben
- Bedienung: Spiel im Vollbild, Steuerstick zum Ziehen, Inventar und Hotbar
- Bäume der Reihe nach: Lindrel, Eldgrey, Greyred, Aurgrey. Fällen durch Gedrückthalten, sie wachsen langsam nach
- Erze der Reihe nach: Mooskupfer, Greyeisen, Blutstein, Aurit. Klumpen in vier Stufen, vom Stein bis zum reinen Erz
- Äxte: Zweigbeißer, Kieselzahn, Eldspalter, Rotreißer, Aurbrecher, Seelenfäller
- Spitzhacken: Kieselpicke, Grubenzahn, Greydorn, Blutdorn, Seelendorn
- Schwerter: Dornstecher, Splitterzunge, Moosklaue, Greybiss, Bluttrinker, Seelenschnitter
- Stationen: Werkbank, Schmelzofen, Harzofen, Ritualaltar
- Name des Spiels: Rindenblut

## Bauplan (von oben nach unten, nach jeder Etappe testen und hochladen)
1. [x] Bäume fällen, alle Äxte und Spitzhacken, kleine Steine, größere Felsen, Erzklumpen,
   Kohle (aus Bäumen und als Nebenprodukt vom Erz), Schmelzofen, Baumenü mit den Stationen
2. [x] Animationen: Bäume wackeln unregelmäßig, ab und zu fährt eine Windböe durch und alle wehen in eine Richtung.
   Eigene Schlaganimation für Axt und Spitzhacke. Bäume wachsen Stück für Stück nach.
   Mehr Varianten aller Naturgegenstände, damit nichts gleich aussieht
3. [x] Licht: Fackeln zum Aufstellen und für die Hand, Laterne, Kohle als Brennstoff
4. [x] Schwerter an einem Knopf: kurz tippen = Stoß, lang drücken = Wisch, halten = Rundumschlag.
   Kombos aus dem Rhythmus wie beim Morsen. Übungspuppe neben der Hütte zeigt Treffer, Schaden und Kombo
5. [x] Hausbau über einen eigenen Knopf: über den Boden tippen oder ziehen, dazu ein Knopf für eine Wand direkt vor der Figur.
   Sehr schnell, auch für den Kampf. Jedes Teil kostet 1 Holz, beim Abreißen kommt es zurück.
   Geschlossene Räume bekommen automatisch ein Dach, das innen durchsichtig wird
6. [x] Ruinen: 15 verschiedene für jede Holzart und jede Steinart (Moosstein, Greystein, Blutstein, Aurstein), jede mit
   eigenem Namen, Einrichtung und Beute. Die schwarzen Löcher im Boden sind die Startpunkte der Monster,
   die 15. Ruine jeder Art ist die Halle eines Hüters (Boss)
7. [x] Monster und Überleben: Herzen, Hunger, Ausdauer, Beeren und Verbände. Neun Monster aus den Ruinen und dem Wald,
   Ausweichen (schneller Wisch) und Blocken (im richtigen Moment taumelt der Gegner), Rüstung aus jedem Erz,
   Stachelwand, Barrikade und Fallgrube, acht Hüter in den größten Ruinen mit eigenen Angriffen und eigener Beute,
   Belagerung des eigenen Hauses. Tod: Inventar weg, das alte Ich trägt es herum und kann besiegt werden
8. [x] Zuhause: Kiste (20 Plätze, übersteht den Tod), Bett (schlafen, dort aufwachen), Lagerfeuer mit elf Gerichten, manche
   wirken nach (Glut, Weitblick, Atem). Felder mit fünf unheimlichen Pflanzen, Vogelscheuche, Hühner mit Eiern und Küken,
   der Hund Asche (warnt, beißt mit, gräbt), Angeln mit vier Fischen und dem Ertrunkenen, eigene Figur
9. [x] Grusel: 88 berechnete Geräusche (Schritte je nach Boden, Monster hört man aus ihrer Richtung), Verstand (violetter Balken,
   sinkt im Dunkeln: Stimmen, Schatten, Trugbilder), Lärm lockt an, der Verfolger (kommt nur, wenn man wegsieht, Licht hält
   ihn auf), Gewitter mit Gestalten im Blitz, es klopft an der eigenen Tür (acht Besucher), wandernde Puppen, der Wald rächt
   sich (Bäume laufen, wenn niemand hinsieht), sechs Schreckmomente. Optionen im Buch: Ton und Schreckmomente
10. [x] Welt und Story, in Teilen:
    - [x] Räume zum Betreten: deine Hütte, die Taverne, die Scheune mit dem Keller
    - [x] Geschichte von Jona, dem Wirt Bram und dem Pflanzer, 16 Tagebuchseiten, Aufträge gegen Zähne, goldenes Licht zum
          Ziel, zwei Enden (Same verbrennen oder einpflanzen)
    - [x] Karte, die sich beim Laufen aufdeckt, mit eigenem Zeichen
    - [x] Höhlen unter Ruinen: reines Erz, leuchtende Kristalle, Fallen und der Horcher, der nur hört
    - [x] Rätsel in Ruinen (Hebel, Platten, Klopfstein, Gewichte) und Hinweise auf die geheimen Morse-Kombos (Tafeln, Laternen,
          Steine, klopfende Treppen)
    - [x] Maskierter Händler am Wegrand (Kaufen und Verkaufen mit Zähnen, dein alter Rucksack, vergrabene Kisten, Stillkerze, Maske)
    - [x] Runen und Opfer am Ritualaltar (Glut, Frost und Blut in je drei Stufen, kleine Gaben)
    - [x] Baumriesen: in jeder Gegend uralte Riesen mit Gesicht, sie wehren sich mit Wurzeln, aus dem Stumpf klettert jemand.
          Sein Herz wächst eingepflanzt zum Wächterbaum (heilt, beruhigt, schlägt nach Monstern oder hält sie fern)
    - [x] Ruinenbuch: jede der 120 Ruinen mit Grundriss und Geschichte, sobald man dort war. Fünf einer Bauart zeigen die
          Halle ihres Hüters auf der Karte
    - [x] Welt mit nur einem Leben, mit Bilanz und längstem Leben am Ende
    - [x] Hilfe im Buch in sechs Kapiteln, Meldungen in drei Zeilen, die aufeinander warten, letzter Durchgang durch das ganze Spiel
11. [x] Eigener Stil statt App-Fenstern (Bild 1 "Rucksack und Holz" ausgewählt, Muster in `werkstatt/stil/`), in Teilen:
    - [x] Selbst gezeichnete Pixelschrift "Rinde" im ganzen Spiel
    - [x] Jedes Fenster ist ein Ding aus Leder, Holz oder Stein: Rucksack mit Zettel und Handspiegel, Gürtel statt Leiste,
          Truhe, Werkbank, Öfen und Altar, Buch aus Leder, Karte auf Haut, Tuch beim Händler, Zettel am Auftragsbrett
    - [x] Gespräche wie beim alten Zelda: Brett unten, großes Bild, Buchstabe für Buchstabe mit gemurmelter Stimme, Antworten
          mit kleiner Hand. Wer redet, blinzelt und bewegt den Mund
    - [x] Alle Texte neu: Jeder redet auf seine Art, und nicht jeder Satz will gruselig sein
    - [x] Der Name: Rindenblut, mit Schriftzug aus Ästen beim Start und eigenem App-Symbol

### Zweiter Bauplan (vom Nutzer ausgesucht am 26.12.2026, Reihenfolge: Kampf zuerst)
Vorgaben des Nutzers: Verliese hart, die Kehrseite sehr hart. Bewohner sterben nicht für immer (gehen zu Boden, stehen
später auf und humpeln eine Weile). Das Pferd heißt Klapper. Jede Etappe geht online, sobald sie fertig und geprüft ist.
Sind alle Punkte fertig und es ist noch Volumen da: selbst weitere Ideen ausdenken und einbauen (Wunsch vom 26.12.2026, nachts).

**Kampf**
12. [x] Bogen, Bomben und Haken: aus der Ferne schießen, Wände und Felsen sprengen, sich über Wasser und Gruben ziehen
13. [x] Hammer, Sense und Speer: drei neue Waffenarten mit eigenen Schlägen und eigenen Morse-Kombos
14. [x] Mehr Monster: acht neue Monster und kleine Anführer, die in Gruppen angreifen und sich absprechen
15. [x] Talente: fürs Überleben gibt es Punkte, damit sucht man sich Fähigkeiten aus

**Orte**
16. [x] Neue Gegenden: Moor, Aschewald, Friedhof, verlassenes Dorf, jeweils mit eigenen Pflanzen, Monstern und Wetter
17. [x] Boot und Inseln: Boot bauen, über Seen fahren, Inseln mit Schätzen, unter dem Boot schwimmt etwas mit
18. [x] Vier Verliese wie bei Zelda: viele Räume, Schlüssel, Fallen, Boss, in jedem ein neues Werkzeug, das draußen neue
    Stellen öffnet (hart)
19. [x] Die Kehrseite: ein Tor bauen und in denselben Wald kommen, nur tot, rot und voller Wurzeln. Eigene Monster und
    Material für die stärksten Sachen (sehr hart)

**Grusel**
20. [x] Blutmond: ab und zu wird alles rot, die Bäume bluten, Monster sind stärker, dafür gibt es seltene Beute
21. [x] Funkgerät: Morsezeichen kommen herein, mit dem Schwertknopf zurückmorsen und geheime Orte finden
22. [x] Albträume zum Spielen: im Schlaf landet man manchmal in einem Traum, wer ihn schafft, bekommt eine Belohnung
23. [x] Das falsche Haus: steht manchmal im Wald, drinnen sind die Zimmer nach jeder Tür anders

**Zuhause**
24. [x] Musik und Wetter: leise düstere Musik, die sich mit der Gefahr verändert, Regen, Nebel, treibende Blätter
25. [x] Möbel und Trophäen: je gemütlicher das Haus, desto besser der Schlaf
26. [x] Klapper, das knochige Pferd: zähmen und viel schneller durch den Wald kommen
27. [x] Bewohner: gerettete Leute ziehen in selbst gebaute Zimmer ein, arbeiten, erzählen und helfen bei Angriffen

Eigene Ideen obendrauf (vom Nutzer gewünscht, falls noch Volumen da ist):

28. [x] Kerben im Türrahmen: 34 kleine Auszeichnungen im Tagebuch, jede gibt fünf Zähne
29. [x] Schrift: das große U ist nicht mehr mit dem V zu verwechseln
30. [x] Flaschenpost: am Ufer treiben zehn Briefe von einem Leuchtturmwärter, dessen Turm mitten im Wald steht
31. [x] Stabiler: zwei seltene Abstürze behoben (Seeungeheuer ohne Boot, Klopfen im Albtraum), ein einzelner Fehler hält das Spiel nicht mehr an, zweiter Dauerlauf-Test für alle neuen Orte

## Aufbau des Projekts
- `quelle/` enthält den Code in Einzeldateien. Hier wird gearbeitet, auch an Unfertigem.
- `node werkstatt/bauen.js` macht daraus `index.html`. Nur diese Datei läuft auf dem Handy, sie wird erst nach den Tests neu gebaut.
- `werkstatt/alle.sh` führt alle Tests aus, `werkstatt/bild.js` macht Bilderbögen zum Anschauen.
