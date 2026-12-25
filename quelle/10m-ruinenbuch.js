// RUINENBUCH: das Kompendium aller 120 Ruinen. Wer eine betritt, bekommt ihren Grundriss ins Buch.
let atlas = new Map(); // Nummer der Ruine (Bauart mal 15 plus Grundriss) → wo sie zuletzt gesehen wurde, in Kacheln
const PLANS = GUARDIAN + 1, HALL_HINT = 5; // Grundrisse je Bauart, so viele davon verraten die Halle des Hüters
const RUIN_TALES = { // ein Satz zu jeder Ruine, in der Reihenfolge der Grundrisse
  lindrel: ["Das Beil im Klotz ist sauber. Der Klotz nicht.", "Die Meiler rauchen noch. Seit Jahren.", "Die Boxen sind von innen zerkratzt.", "Von hier sieht man deine Hütte. Jemand hat die Tage eingekerbt.", "Jede sitzt auf ihrem Platz. Einer ist noch frei.", "An den Haken hängt nichts mehr. Es riecht trotzdem nach Abendessen.", "Es lehnt sich jedes Jahr ein Stück näher zum Weg.", "In den Urnen summt es. Bienen sind das keine.", "Fünf Wagen kamen an. Keiner fuhr wieder ab.", "Die Bänke zeigen nicht zum Altar. Sie zeigen zur Tür.", "Sie bauten das Haus um den Brunnen herum. Damit nichts herauskommt.", "Wer hier wohnte, wollte nicht hinaus. Oder durfte nicht.", "Die Netze sind voller Haare.", "Zehn Betten. Alle sind noch warm.", "Unter dem Boden bewegt sich etwas, so langsam wie ein Jahr."],
  moosstein: ["Er ist nicht eingestürzt. Er wurde umgestoßen, von unten.", "Sie mahlt noch, wenn niemand hinhört. Korn war es nie.", "Das Moos wächst nur dort, wo jemand gekniet hat.", "Acht Gräber und ein Sarg, der nicht hineingepasst hat.", "Der Ofen ist groß genug für einen Erwachsenen.", "Zwei Zöllner. Der eine nahm das Geld, der andere den Rest.", "Das Haus ist weggegangen. Der Keller blieb.", "Zähl die Steine zweimal. Es kommt nie dasselbe heraus.", "Das Dach ist nicht weggeweht. Es wurde geöffnet.", "Das Wachbuch endet mitten im Wort.", "Jemand gießt hier noch.", "So still, dass man die anderen atmen hört.", "Ein Tor für eine Brücke, die es nie gab.", "Die Mönche gingen immer im Kreis. Im Stein sieht man die Rille.", "Ihr Herr hat sich nie ergeben. Er hat nur Moos angesetzt."],
  eldgrey: ["Zwei Teller auf dem Tisch. Einer wird jeden Abend leer.", "Der Staub liegt überall, nur nicht auf dem Stuhl.", "Sieben Särge. Einer klopft.", "Die Sägespäne sind rot.", "Die Seile hat jemand erst gestern gewachst.", "Die Krähen kommen jeden Abend und berichten.", "An der Tafel steht hundertmal: Ich soll nicht aus dem Fenster sehen.", "Er misst nach Augenmaß. Bei dir hat er schon genickt.", "Links und rechts ist alles gleich. Nur atmet rechts noch jemand.", "Der Stoff ist aus Haar. Jedes Kleid passt dir.", "Sie wurden alle wieder gesund. Das war das Schlimme daran.", "Die Schafe haben den Hirten gezählt, bis er einschlief.", "Er führt hinaus auf ein Wasser, das hier nie war.", "Nachts wird noch durchgezählt. Es fehlt immer eins.", "Sie schweigen nicht. Du hörst nur nicht tief genug."],
  greystein: ["Es gibt keine Treppe. Oben brennt trotzdem Licht.", "Vier Zellen. Drei sind von innen verriegelt.", "Nach Größe sortiert. Ein Fach ist noch leer.", "Die Glocke fehlt. Geläutet wird trotzdem.", "Das Wasser spiegelt alles, nur dich nicht.", "Die Steine rücken zusammen, wenn es voll wird.", "Der Henker liegt selbst hier. Ganz vorne.", "Die Zinnen zeigen nach innen.", "In jedem Buch fehlt die letzte Seite.", "Geh dreimal herum, dann bist du nicht mehr allein.", "Der Platz in der Mitte ist für jemanden, der noch lebt.", "Sie sitzen im Kreis und warten, bis du stolperst.", "Der Rest vom Turm liegt nirgends.", "Das Gebet an der Wand hört mitten in deinem Namen auf.", "Gebaut, um etwas draußen zu halten. Es war schon drin."],
  greyred: ["Vieh gab es in dieser Gegend nie.", "Das Leder ist fein. Manchmal zuckt es noch.", "Das Harz kocht schon, wenn man die Hand darauflegt.", "Die Wände waren einmal weiß.", "Sie half allen auf die Welt. Auch denen, die nicht wollten.", "Samstag war Schlachttag. Am Sonntag fehlte immer einer.", "Die Käfige sind offen. Das ist kein gutes Zeichen.", "Über dem Kamin ist noch Platz für einen Kopf.", "Die Kerzen gehen von selbst an. Zähl lieber nicht mit.", "Das Stück läuft noch. Du hast eine Rolle.", "Das Festmahl dauerte drei Tage. Danach waren die Gäste weg.", "Die Hunde sind fort. Die Leinen sind noch gespannt.", "Jeder Faden führt zu jemandem. Einer hängt an deinem Finger.", "Wer hier schläft, träumt von Mehl und Zähnen.", "Er schärft sein Beil nur, wenn Besuch kommt. Es ist scharf."],
  blutstein: ["Der Stein trinkt langsam, aber er trinkt alles.", "In der Mitte wächst kein Gras. Es traut sich nicht.", "Es half gegen jedes Leiden. Am Ende litt niemand mehr.", "Das Wasser ist warm und schmeckt nach Münzen.", "Der Henker wechselte jede Woche. Die Maske blieb dieselbe.", "Sie liegen mit dem Gesicht nach unten. Aus Vorsicht.", "Die Geräte sind gepflegt. Jemand hat sie gern.", "Zwei Altäre. Der zweite ist für die Antwort.", "Der Abgrund hat sich geschlossen. Etwas schaut noch heraus.", "Es läuft nie über und wird nie leer.", "Hinter jeder Säule steht jemand. Gehst du herum, geht er mit.", "Sie führt nur hinunter. Auch wenn du sie hinaufgehst.", "Eine der Masken blinzelt. Nie dieselbe.", "Im Boden schlägt etwas. Zweimal, wenn du näher kommst.", "Die Orgel spielt mit Atem. Es ist nicht ihrer."],
  aurgrey: ["Die Gesichter tauschen nachts die Plätze.", "Die Wurzeln kamen durch den Boden und blieben zum Essen.", "Mach die Tür zu. Dann sehen dich nur noch die hier drinnen.", "Er braucht kein Vorbild. Er braucht nur kurz dein Gesicht.", "Die Käfige sind nicht für Tiere. Sie sind für Wurzeln.", "Geh hinein, wenn es ausatmet.", "Alle reden durcheinander, bis du hereinkommst.", "Zu groß für Vögel. Zu warm für verlassen.", "Der Flur führt immer an derselben Tür vorbei. Beim dritten Mal steht sie offen.", "Hier bist du schon einmal aufgewacht.", "Eine Kerze für jeden, der nicht heimkam. Eine ist frisch.", "Die Ahnen sehen dir ähnlich. Alle.", "Innen ist mehr Platz als außen.", "Das Feuer ist aus. Die Schatten sitzen noch davor.", "Er sitzt nicht auf dem Thron. Er wächst daraus."],
  aurstein: ["Ein Tor ohne Mauer. Trotzdem geht niemand daran vorbei.", "Hier ist es hell. Nur gibt es kein Licht.", "Die Karte zeigt Sterne, die erst noch kommen.", "Sie wollten ihr Gold mitnehmen. Jetzt sind sie Gold.", "Die Schrift wird jedes Mal länger, wenn man sie liest.", "Jemand kennt den Weg. Er wartet an der letzten Ecke.", "Nichts wurde je gestohlen. Die Diebe sind noch da.", "Die Säulen haben Jahresringe.", "Das Wasser bewegt sich im Takt deiner Schritte.", "Auf der einen Schale liegt eine Feder. Die andere ist für dich.", "Die Spiegel sind fort. Die Spiegelbilder nicht.", "Es zählt rückwärts. Frag nicht, bis wann.", "Das Wasser ist schwarz, auch in der Hand.", "Sechs Könige, ein Gesicht.", "Hier haben sie die letzte Sonne begraben. Es war eng."],
};

const planNumber = ruin => ruin.kind * PLANS + ruin.index, middleOf = ruin => [(ruin.left + ruin.right + 1) / 2, (ruin.top + ruin.bottom + 1) / 2];
const plansFound = kind => { let n = 0; for (const number of atlas.keys()) if (Math.floor(number / PLANS) === kind) n++; return n; };
const hallKnown = kind => atlas.has(kind * PLANS + GUARDIAN) || plansFound(kind) >= HALL_HINT;
function hallOf(kind) { // hier steht die Halle des Hüters
  for (const [id, one] of guardians) if (one === kind) { const ruin = ruinField(...id.split(",").map(Number)); return ruin && middleOf(ruin); }
  return null;
}
function whisper(text, time, tries = 10) { // Meldung, die wartet, bis keine andere mehr dasteht
  if (tries && $("toast").classList.contains("show")) cue(40, () => whisper(text, time, tries - 1)); else toast(text, time);
}
function visitRuin() { // steht die Figur gerade in einer Ruine?
  if (inside || vitals.dead) return;
  const { ruin } = tileAt(Math.floor((hero.x + 8) / TILE), Math.floor((hero.y + 11) / TILE)); if (!ruin || ruin.cave) return;
  const { kind, plan: { name } } = ruin, number = planNumber(ruin), spot = middleOf(ruin), old = atlas.get(number); if (old && old[0] === spot[0] && old[1] === spot[1]) return;
  atlas.set(number, spot); save(); if (old) return;
  const count = plansFound(kind), group = RUIN_KINDS[kind].name; sound("page", null, 0.6);
  if (!hinted.has("atlas")) { hinted.add("atlas"); whisper(`Neu im Buch unter Ruinen: ${name}.`, 3200); } else whisper(`Neu im Ruinenbuch: ${name}`, 1900);
  if (count === HALL_HINT && !atlas.has(kind * PLANS + GUARDIAN)) cue(150, () => whisper(`Fünf Ruinen aus ${group}. Du erkennst ihr Muster. ${RUIN_PLANS[kind][GUARDIAN].name} steht jetzt auf der Karte.`, 5200));
  if (count === PLANS) cue(170, () => { give("zahn", 15); shockMind(4); whisper("Unter der letzten Zeichnung steht jetzt: Danke. Zwischen den Seiten liegen fünfzehn Zähne.", 5200); });
  if (atlas.size === RUIN_PLANS.length * PLANS) cue(560, () => { give("zahn", 60); sound("musicbox"); whisper("Im Buch ist eine neue Seite. Es ist der Grundriss deiner Hütte.", 6000); });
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
  else if (hall && spot) box.append(element("b", name), element("p", "Fünf Ruinen haben dir verraten, wo sie steht. Jemand wartet dort."));
  else box.append(element("b", hall ? "Halle des Hüters" : "Noch nicht gefunden"), element("p", hall ? `Finde fünf Ruinen aus ${RUIN_KINDS[kind].name}, dann steht sie auf deiner Karte.` : `Ruinen aus ${RUIN_KINDS[kind].name} stehen meistens hier: ${ZONES[RUIN_KINDS[kind].zone].name}.`));
  if (hall && defeated.has(kind)) box.append(element("p", "Der Hüter ist besiegt.", "state"));
  if (spot) {
    const far = Math.round(Math.hypot(spot[0] - hx, spot[1] - hy)), on = story.track?.x === spot[0] && story.track?.y === spot[1], button = element("button", on ? "Das goldene Licht zeigt dorthin" : "Dorthin zeigen", "track" + (on ? " selected" : ""));
    button.type = "button"; button.addEventListener("click", () => { story.track = on ? "story" : { x: spot[0], y: spot[1], name }; save(); sound("slot"); turnPage(() => $("bookText").querySelector(".about")); });
    box.append(element("p", far > 6 ? `${far} Schritte im ${directionOf(spot[0] - hx, spot[1] - hy)}.` : "Du bist gerade dort."), button);
  }
  return box;
}
Object.assign(BOOK_PAGES, { ruinen: () => [
  element("p", `${atlas.size} von ${RUIN_PLANS.length * PLANS} Ruinen gefunden. Geh in eine hinein, dann zeichnest du ihren Grundriss.`, "note"),
  ...RUIN_PLANS.flatMap((plans, kind) => chapter(`Aus ${RUIN_KINDS[kind].name}`, `${plansFound(kind)} von ${PLANS}`, () => { const grid = element("div", undefined, "plans"); grid.append(...plans.flatMap((plan, index) => planCard(kind, index))); return grid; })),
] });
