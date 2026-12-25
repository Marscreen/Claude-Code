// RUINENBUCH: das Kompendium aller 120 Ruinen. Wer eine betritt, bekommt ihren Grundriss ins Buch.
let atlas = new Map(); // Nummer der Ruine (Bauart mal 15 plus Grundriss) → wo sie zuletzt gesehen wurde, in Kacheln
const PLANS = GUARDIAN + 1, HALL_HINT = 5; // Grundrisse je Bauart, so viele davon verraten die Halle des Hüters
const RUIN_TALES = { // was du dir zu jeder Ruine notiert hast, in der Reihenfolge der Grundrisse
  lindrel: ["Ein Stuhl, ein Bett, ein Wagenrad. Wo der Rest vom Wagen ist, weiß keiner.", "Fünf Minuten drin und schwarz bis zu den Ohren.", "Riecht nach Pferd. Pferde sind aber keine mehr da.", "Von hier sieht man bis zu meiner Hütte. Der Jäger sitzt noch da.", "Alle vier Puppen sind ordentlich gekämmt. Wer macht denn so was?", "Der Schinken ist lange weg, der Geruch ist noch da. Ich hatte den ganzen Heimweg Hunger.", "Eine Murmel rollt hier von allein vom Bett bis in die Ecke. Zweimal ausprobiert.", "In den Urnen summt es. Honig hab ich keinen gefunden, Stiche schon.", "Drei Räder, null Wagen.", "Die Stühle stehen mit dem Rücken zum Altar. Hab sie umgedreht. Am nächsten Tag standen sie wieder andersrum.", "Erst war der Brunnen da, dann das Haus drumherum. Praktisch bei Regen.", "Keine Tür. Ich bin durch ein Loch in der Wand rein und hab mir die Hose zerrissen.", "Netze, Haken und ein einzelner linker Stiefel.", "Zehn Betten. In einem liegt noch jemand, den hab ich schlafen lassen.", "Hier wohnt der Wurzelvater. Anklopfen muss man nicht, der merkt das schon."],
  moosstein: ["Ist zur falschen Seite umgefallen, genau auf den Abort.", "Mahlt noch, sobald Wind geht. Aus dem Mehl würde ich nichts backen.", "Stein reingeworfen, bis zehn gezählt, nichts gehört.", "Acht Gräber. Der neunte Sarg steht daneben, das Loch war zu klein.", "Zwei Öfen, jeder so groß wie meine Küche. Wer hat denn so viel Brot gegessen?", "Die Preisliste hängt noch. Ziege 2, Fass 3, Schwiegermutter frei.", "Man läuft glatt daran vorbei. Oder rein, so wie ich.", "Acht Steine gezählt, dann neun, dann wieder acht. Einer davon war vermutlich ich.", "Sehr hübsch, solange es nicht regnet.", "Letzter Eintrag im Wachbuch: Geh mal eben nachsehen.", "Die Beete sind geharkt. Von mir nicht.", "Schön kühl. Hier würde sich die Milch wochenlang halten.", "Ein Brückentor ohne Brücke und ohne Fluss. Da hat sich einer gewaltig verrechnet.", "Rund um den Brunnen ist eine Rinne in den Boden gelaufen. Mönche haben viel Zeit.", "Der Hausherr ist daheim. Besuch mag er nicht."],
  eldgrey: ["Auf dem Tisch steht noch ein Teller für Alwin.", "Staub bis zu den Knöcheln. Nur der Stuhl ist sauber.", "Sieben Särge und einer, der keinen mehr abgekriegt hat.", "Die Säge ist noch scharf. Der Daumen ist verbunden, geht schon wieder.", "Um die Galgen herum wachsen die schönsten Blumen in der ganzen Gegend.", "Krähen. Hut aufsetzen!", "An der Tafel steht hundertmal: Ich soll nicht aus dem Fenster gucken.", "Auf dem Tisch lag ein Zettel mit meinen Maßen. Die Schultern stimmen genau.", "Links und rechts alles gleich, sogar die Flecken auf dem Tisch.", "Hier weben nur noch die Spinnen. Die sind aber fleißig.", "Nichts angefasst. Hinterher trotzdem zweimal die Hände gewaschen.", "Schafe keine, Wolle überall. Juckt.", "Ein Bootssteg mitten im Wald. Bin trotzdem bis ganz nach vorne gegangen.", "Sechs Betten, alle zu kurz für mich. Die eine Puppe hat eine Schlafmütze auf.", "Hier wird nicht geredet. Auch nicht gehustet."],
  greystein: ["Oben brennt Licht. Ich hab gerufen, ob jemand da ist. „Nein“, hieß es.", "Fünf Türen, ein dicker Schlüsselbund, kein einziger passt.", "Alles nach Größe sortiert. Bei mir zu Hause ist es unordentlicher.", "Die Glocke ist weg. Geläutet hat es trotzdem, Punkt vier.", "Eiskalt und ganz klar. Mein Spiegelbild hat kurz gebraucht.", "Achtzehn Gräber für ein Dorf, das nie mehr als drei Häuser hatte.", "Für die Zuschauer gab es Säulen zum Anlehnen. Die haben an alles gedacht.", "Die Schießscharten zeigen nach innen. Entweder Pfusch oder Absicht.", "Zwei Stunden in einem Krimi gelesen. Die letzte Seite fehlt. In allen anderen auch.", "Einmal rechts herum sind es 64 Schritte, links herum 66.", "Sechs Särge und überall Säulen. Die hatten Geld.", "In der Mitte steht eine Figur, und die Krähen sitzen drumherum wie im Theater.", "Die obere Hälfte fehlt. Die Steine hab ich später in der Abtei wiedererkannt.", "Der Abt hatte ein Bett für sich allein. Die anderen haben anscheinend gestanden.", "Den Vogt immer schön im Auge behalten. Nicht blinzeln."],
  greyred: ["Einmal durchgelaufen. Danach eine Woche nur Rüben gegessen.", "Stinkt. Mehr muss man nicht wissen.", "In einem der Fässer klebt ein Löffel, den kriegt keiner mehr raus.", "Scheußliche Wandfarbe. Ich hoffe jedenfalls, dass es Farbe ist.", "An der Wand stehen lauter Geburtstage. Meiner auch, nur das Jahr stimmt nicht.", "Das Schild hängt noch: Mittwoch Blutwurst.", "Acht Käfige, alle offen. Also Augen auf.", "Lauter Geweihe. Unter einem hängt ein Schild: Gerhard.", "Die Kerzen sind frisch. Da kommt wohl regelmäßig einer vorbei.", "Zwei Puppen vorne, acht Stühle davor. Ich hab mich kurz hingesetzt, und da haben sie angefangen.", "Muss ein großes Fest gewesen sein. Abgewaschen hat hinterher keiner.", "An einem Käfig hängt noch ein Napf. „Asche“ steht drauf.", "Die Fäden laufen alle zu einer Kiste. Da hat sich einer viel Mühe gemacht.", "Mir war schon nach einer Minute heiß. Schnell wieder raus, zwei Tage Tee getrunken.", "Vorher essen. Da drin vergeht es einem."],
  blutstein: ["Im Boden sind Rinnen, damit alles schön abläuft. Da hat einer mitgedacht.", "In der Mitte wächst kein Gras, kein Moos, nicht mal Unkraut.", "Drei Tische mit Rillen. Früher hieß das Medizin.", "Schmeckt wie ein alter Löffel. Ja, ich hab probiert.", "Der Henker hat gleich nebenan geschlafen. Kurzer Arbeitsweg.", "Acht Fürsten, und alle liegen auf dem Bauch. Beim ersten dachte ich noch an ein Versehen.", "Schnell durch. Nichts aufgeschrieben.", "Tolles Echo hier drin. Manchmal kommt es schon vor dem Rufen.", "Ein Geländer wäre nicht schlecht gewesen.", "Warm, rot und kein Abfluss. Die Stiefel kann ich wegwerfen.", "Prima zum Versteckspielen. Allein leider langweilig, dachte ich.", "Nach zwölf Stufen kommt eine Wand. Dahinter hört man Leute reden, aber nur über das Wetter.", "Fünf Figuren mit Masken. Eine davon hat meine Nase.", "Der Boden bebt ganz leicht. Zweimal kurz, Pause, zweimal kurz.", "Unbedingt pünktlich sein. Die Äbtissin ist da eigen."],
  aurgrey: ["Unter jedem Gesicht steht ein Name. Zwei davon kannte ich.", "Eine Wurzel ist durch den Boden gekommen, quer über das Bett gewachsen und im Regal wieder verschwunden.", "Überall Augen an den Wänden. Eins hat gezwinkert. Ich hab zurückgezwinkert, man will ja höflich sein.", "Auf dem Tisch liegt eine halbfertige Maske. Der Bart ist schon dran.", "In den Käfigen sind nur Wurzeln. Eine hat mich am Ärmel festgehalten.", "Beim Einatmen geht die Tür auf, beim Ausatmen knallt sie zu. Vorsicht, Finger!", "Als ich reinkam, waren alle sofort still. Kenn ich aus der Taverne.", "Eierschalen, so groß wie Suppenschüsseln.", "Dreimal an derselben Kiste vorbeigelaufen. Beim dritten Mal stand sie offen.", "Sieht aus wie bei mir daheim, nur aufgeräumt.", "Irgendwer zündet die jeden Abend an. Gesehen hab ich nie jemanden.", "Vier Generationen, und alle mit meinen Ohren.", "Von außen zwölf Schritte breit, von innen zwanzig. Dreimal nachgemessen.", "Feuer aus, Decken noch da, Kaffee kalt.", "Er sitzt den ganzen Tag. Kunststück, er ist festgewachsen."],
  aurstein: ["Ein riesiges Tor, und links und rechts davon kann man einfach vorbeigehen.", "Viel zu hell für vier Kerzen.", "Auf der Sternkarte ist ein Stern mit Bleistift eingekreist. Daneben steht: Donnerstag.", "Hier ist sogar der Staub aus Gold. Ich hab mir die Schuhe extra nicht abgeklopft.", "Die Schrift läuft einmal ganz herum. Nach drei Runden war mir schlecht.", "Immer links halten, hat Opa gesagt. Opa ist auch nie wiedergekommen.", "An der Tür hängt eine Liste, wer sich was geliehen hat. Zurückgebracht hat keiner was.", "Eine der Säulen klingt hohl. Welche, hab ich leider wieder vergessen.", "Das Becken ist knietief und lauwarm. Füße gebadet. War schön.", "Draufgestellt. Acht Pfund mehr als im Frühjahr, das kommt vom Eintopf.", "Die Spiegel hat jemand mitgenommen. Einen Kamm hat er dagelassen.", "Sieben Räder, und alle laufen. Nur Zeiger gibt es keine.", "Stiefel dicht, Socken trotzdem nass.", "Sechs Könige, und alle hießen Otto.", "Hut ins Gesicht ziehen und bloß nicht hochgucken."],
};

const planNumber = ruin => ruin.kind * PLANS + ruin.index, middleOf = ruin => [(ruin.left + ruin.right + 1) / 2, (ruin.top + ruin.bottom + 1) / 2];
const plansFound = kind => { let n = 0; for (const number of atlas.keys()) if (Math.floor(number / PLANS) === kind) n++; return n; };
const hallKnown = kind => atlas.has(kind * PLANS + GUARDIAN) || plansFound(kind) >= HALL_HINT;
function hallOf(kind) { // hier steht die Halle des Hüters
  for (const [id, one] of guardians) if (one === kind) { const ruin = ruinField(...id.split(",").map(Number)); return ruin && middleOf(ruin); }
  return null;
}
function visitRuin() { // steht die Figur gerade in einer Ruine?
  if (inside || vitals.dead) return;
  const { ruin } = tileAt(Math.floor((hero.x + 8) / TILE), Math.floor((hero.y + 11) / TILE)); if (!ruin || ruin.cave) return;
  const { kind, plan: { name } } = ruin, number = planNumber(ruin), spot = middleOf(ruin), old = atlas.get(number); if (old && old[0] === spot[0] && old[1] === spot[1]) return;
  atlas.set(number, spot); save(); if (old) return;
  const count = plansFound(kind), group = RUIN_KINDS[kind].name; sound("page", null, 0.6);
  if (!hinted.has("atlas")) { hinted.add("atlas"); announce(`Neu im Buch unter Ruinen: ${name}.`, 3200); } else announce(`Neu im Ruinenbuch: ${name}`, 1900);
  if (count === HALL_HINT && !atlas.has(kind * PLANS + GUARDIAN)) cue(150, () => announce(`Schon fünf Ruinen aus ${group}! Neu auf der Karte: ${RUIN_PLANS[kind][GUARDIAN].name}`, 5200));
  if (count === PLANS) cue(170, () => { give("zahn", 15); shockMind(4); announce(`Alle fünfzehn aus ${group}! Zwischen den Seiten klemmen 15 Zähne, frag nicht, woher.`, 5200); });
  if (atlas.size === RUIN_PLANS.length * PLANS) cue(560, () => { give("zahn", 60); sound("musicbox"); announce("Alle 120 Ruinen! Auf die letzte Seite hat jemand deine Hütte gezeichnet und 60 Zähne dazugelegt.", 6000); });
}
function fillAtlas() { // alte Spielstände: was auf der Karte schon aufgedeckt ist, steht auch im Buch
  mapMarks(); for (const { ruin } of ruinMarks.list) atlas.set(planNumber(ruin), middleOf(ruin));
}
function hallMarks() { // Hallen, die man nur aus dem Buch kennt
  const list = [];
  RUIN_PLANS.forEach((plans, kind) => { if (!hallKnown(kind)) return; const spot = hallOf(kind); if (spot && !seenTile(Math.floor(spot[0] - 0.5), Math.floor(spot[1] - 0.5))) list.push({ icon: defeated.has(kind) ? "beaten" : "hall", x: spot[0], y: spot[1], name: plans[GUARDIAN].name }); });
  return list;
}

// Grundriss als kleines Bild, 4 x 4 Bildpunkte je Kachel. Holz: M c C p, Stein: J q Q W
const SKETCH = {
  D: ["M..M", "....", "....", "M..M"], H: [".JJ.", "JqqW", "JqQW", ".WW."], h: ["....", ".JJ.", ".qW.", "...."], F: [".t.t", "TTTT", ".t.t", "...."], p: [".t..", ".T..", ".U..", "...."], t: ["....", "MMMM", "cccc", "p..p"], c: ["....", ".M..", ".cc.", ".pp."],
  b: ["wwww", "rrrr", "rRRr", "pppp"], s: ["pppp", "rbgm", "pppp", "CCCC"], f: ["qqqq", "qkkq", "qZzq", "WWWW"], k: ["MMMM", "McpM", "MpcM", "cccc"], u: [".EE.", "EeeE", "EEEE", ".UU."], o: [".MM.", "pppp", "cccc", "pppp"], Q: ["....", ".eE.", "eEEE", "EEEE"], C: ["....", "gccg", "cggc", "pppp"],
  "+": [".JJ.", "JqqJ", "JWWJ", "QQQQ"], K: [".cc.", "cMMc", "cMMc", ".pp."], w: [".JJ.", "JbBJ", "JBkJ", ".QQ."], a: ["....", "wrrw", "JrrJ", "QQQQ"], i: [".JJ.", ".qW.", ".Wq.", ".QQ."], Z: [".JJ.", ".Jq.", "JqqW", ".WW."], g: ["pppp", "p.p.", "p.p.", "pppp"], G: ["ppp.", "p.k.", "p.k.", "p..."],
  l: [".zz.", ".zZ.", ".pp.", ".pp."], y: ["....", ".z..", ".w.z", "...w"], r: ["....", ".q..", "qQq.", "...W"], W: [".cc.", "cp.c", "c.pc", ".cc."], d: [".ss.", ".ss.", ".rr.", ".r.r"], m: ["....", ".zz.", "zzzz", ".e.."], E: ["JJJJ", "WWWW", "QQQQ", "kkkk"], L: ["..r.", ".p..", ".p..", "qqqq"], O: ["....", ".JJ.", ".qq.", "...."],
  S: [".ww.", ".ww.", "e..e", ".ee."], B: ["w...", ".w..", "..w.", "...."], v: ["1..1", ".11.", ".11.", "1..1"], n: [".kk.", "kk9k", "k9kk", ".kk."], X: ["9..9", ".99.", ".99.", "9..9"], "~": ["..9.", ".99.", ".x..", "...."], ":": ["....", ".#..", "...#", "#..."],
};
function ruinSketch(kind, index, known) {
  const { rows, width, height } = RUIN_PLANS[kind][index], { colors, floor, wooden, zone } = RUIN_KINDS[kind], sheet = newCanvas(width * 4, height * 4), c = sheet.getContext("2d"), data = c.createImageData(width * 4, height * 4), out = new Uint32Array(data.data.buffer), { grass, water } = ZONES[zone].ground, trees = MAP_TREES[ZONES[zone].tree];
  rows.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter === " ") return;
    const wall = letter === "#" || letter === "%", wild = "F,+pT".includes(letter), art = SKETCH[letter];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      let hex = !known ? wall || letter === "H" ? "#4a4358" : "#312b3c" : wild ? grass[mix(x * 4 + i, y * 4 + j, 5) < 0.2 ? 3 : 2] : wooden ? floor[j === 3 ? 1 : (x + (y & 1)) % 3 === 0 && i === 0 ? 1 : 2] : floor[j === 3 || i === (y & 1 ? 1 : 3) ? 1 : 2];
      if (known) {
        const mark = art?.[j][i];
        if (wall) hex = colors[letter === "%" && mix(x * 4 + i, y * 4 + j, 9) < 0.4 ? wooden ? "p" : "W" : j === 0 ? wooden ? "M" : "J" : j === 3 ? wooden ? "C" : "Q" : wooden ? "c" : "q"];
        else if (letter === "=") hex = water[(x * 4 + i + (y * 4 + j) * 3) % 11 ? 2 : 4]; else if (letter === "T") { if ((i % 3 || j % 3)) hex = trees[i + j < 3 ? 1 : 0]; }
        else if (mark && mark !== ".") hex = mark === "#" ? colors[wooden ? "c" : "q"] : colors[mark];
      }
      out[(y * 4 + j) * width * 4 + x * 4 + i] = ink(hex);
    }
  }));
  const sharp = devicePixelRatio || 1, size = Math.max(1, Math.min(2, Math.floor(Math.min(74 / sheet.width, 56 / sheet.height) * sharp) / sharp)); // kleine Ruinen größer zeigen, aber scharf
  c.putImageData(data, 0, 0); sheet.style.width = sheet.width * size + "px"; sheet.style.height = sheet.height * size + "px"; return sheet;
}

// Seite im Buch
let planPicked = null; // angetippte Karte
function planCard(kind, index) {
  const number = kind * PLANS + index, known = atlas.has(number), hall = index === GUARDIAN, on = planPicked === number, card = element("button", undefined, "plan" + (known ? "" : " unknown") + (on ? " selected" : ""));
  card.type = "button"; card.append(ruinSketch(kind, index, known), element("span", known || (hall && hallKnown(kind)) ? RUIN_PLANS[kind][index].name : hall ? "Halle des Hüters" : "???"));
  card.addEventListener("click", () => { planPicked = on ? null : number; sound("slot"); turnPage(() => $("bookText").querySelector(".about")); });
  return on ? [card, planNotes(kind, index, known)] : [card];
}
function planNotes(kind, index, known) { // was unter der Karte steht
  const hall = index === GUARDIAN, { name } = RUIN_PLANS[kind][index], spot = hall && hallKnown(kind) ? hallOf(kind) ?? atlas.get(kind * PLANS + index) : atlas.get(kind * PLANS + index), box = element("div", undefined, "job about"), [hx, hy] = mapHero();
  if (known) box.append(element("b", name), element("p", RUIN_TALES[RUIN_KINDS[kind].id][index]));
  else if (hall && spot) box.append(element("b", name), element("p", "Hier wohnt ein Hüter. Drinnen warst du noch nicht."));
  else box.append(element("b", hall ? "Halle des Hüters" : "Noch nicht gefunden"), element("p", hall ? `Finde fünf Ruinen aus ${RUIN_KINDS[kind].name}, dann steht sie auf deiner Karte.` : `Ruinen aus ${RUIN_KINDS[kind].name} stehen meistens hier: ${ZONES[RUIN_KINDS[kind].zone].name}.`));
  if (hall && defeated.has(kind)) box.append(element("p", "Der Hüter ist besiegt.", "state"));
  if (spot) {
    const far = Math.round(Math.hypot(spot[0] - hx, spot[1] - hy)), on = story.track?.x === spot[0] && story.track?.y === spot[1], button = element("button", on ? "Weg wird gezeigt" : "Weg zeigen", "track" + (on ? " selected" : ""));
    button.type = "button"; button.addEventListener("click", () => { story.track = on ? "story" : { x: spot[0], y: spot[1], name }; save(); sound("slot"); turnPage(() => $("bookText").querySelector(".about")); });
    box.append(element("p", far > 6 ? `${far} Schritte im ${directionOf(spot[0] - hx, spot[1] - hy)}.` : "Du bist gerade dort."), button);
  }
  return box;
}
Object.assign(BOOK_PAGES, { ruinen: () => [
  element("p", `${atlas.size} von ${RUIN_PLANS.length * PLANS} Ruinen gefunden. Geh in eine hinein, dann zeichnest du ihren Grundriss.`, "note"),
  ...RUIN_PLANS.flatMap((plans, kind) => chapter(`Aus ${RUIN_KINDS[kind].name}`, `${plansFound(kind)}/${PLANS}`, () => { const grid = element("div", undefined, "plans"); grid.append(...plans.flatMap((plan, index) => planCard(kind, index))); return grid; })),
] });
