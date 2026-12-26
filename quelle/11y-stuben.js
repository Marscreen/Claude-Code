// STUBEN IM DORF: Acht Häuser stehen in jedem Dorf, die meisten sind offen. Drinnen steht jemand mit dem Gesicht zur Wand.
// Solange man nichts anfasst, bleibt das so. Die Zimmer liegen wie alle anderen weit draußen, siehe 10g.
const lookIn = (list, x, y) => { if (!taken.has(x + "," + y)) return false; toast(talkOf(list, x, y, 951), 2000); return true; };
function takeJars(x, y) {
  const key = x + "," + y, left = 2 - (thingSaid.get("glas" + key) ?? 0); if (lookIn(["Die übrigen Gläser gucken zurück. Lass die mal stehen.", "Nur noch das Glas mit dem Auge. Nein danke."], x, y)) return;
  thingSaid.set("glas" + key, 3 - left); if (left <= 1) taken.add(key); dropItem("eingemachtes", 1, x * TILE + 8, y * TILE + 20, { vy: 0.4 }); sound("klick"); toast(left > 1 ? "Kirschen. Hoffentlich." : "Das letzte ohne Auge drin.", 2000); stubeTheft(x, y); save();
}
function openCloset(x, y) {
  const key = x + "," + y; if (lookIn(["Nur noch Mäntel. Die Füße sind weg.", "Leer. Es riecht nach Mottenkugeln und nach jemandem."], x, y)) return; taken.add(key); sound("creak"); save();
  if (random(x, y, 952) < 0.4) { toast("Vier Mäntel. Einer hat Füße.", 1700); cue(80, () => { if (!inside?.stube) return; if (alarmed()) return; const land = inside.stube.land, foe = addFolk(land, x * TILE + 8, y * TILE + 26); foe.alert = clock; sound("scream", foe, 1.1); shakeScreen(6); shockMind(9); raiseAlarm(land, foe); announce("Der Mantel macht einen Schritt nach vorn.", 2200, { now: true }); }); }
  else { toast("Zwischen den Mänteln hängt noch was Brauchbares.", 2200); for (const [id, count] of [["fetzen", 2], ...rollLoot("chest", inside?.stube?.level ?? 1).slice(0, 2)]) dropItem(id, count, x * TILE + 8, y * TILE + 22, { vy: 0.4 }); stubeTheft(x, y); }
}
Object.assign(RUIN_PARTS, {
  essplatz: piece("essplatz", { wide: 2, flames: [[31, 1]], use: ["Gedeckt für fünf. Auf dem fünften Teller liegt ein Zettel mit deinem Namen.", "Die Suppe ist kalt und hat Haut. Richtige Haut.", "Jeder Löffel ist an derselben Stelle abgekaut."] }),
  einmachregal: piece("einmachregal", { pick: (x, y) => taken.has(x + "," + y) ? 1 : 0, act: takeJars, icon: "hand" }), wiege: piece("wiege", { frames: 4, pace: 26, use: ["Sie schaukelt. Drin liegt ein Kürbis mit Häubchen, und er ist zugedeckt.", "Am Rand steht ein Name, sauber eingebrannt: Nachwuchs.", "Du hältst sie an. Hinter dir sagt jemand sehr leise: „Er schläft doch gerade.“"] }),
  schrank: piece("schrank", { pick: (x, y) => taken.has(x + "," + y) ? 1 : 0, act: openCloset, icon: "hand" }), hobelbank: piece("hobelbank", { wide: 2, use: ["Ein Sarg für jemand sehr Kleinen. Oder für einen Teil von jemandem.", "Maße mit Bleistift: 1,71 lang, Schultern breit. Das kommt ungefähr hin bei dir.", "Der Hobel ist noch warm."] }),
  kochherd: piece("kochherd", { frames: 4, pace: 14, light: "hearth", use: ["Im Topf dreht sich ein Auge um und guckt weg. Es ist ihm wohl peinlich.", "Riecht gar nicht schlecht. Das ist ja das Schlimme."] }),
  ahnenbild: piece("ahnenbild", { lift: 5, wide: 2, variants: 2, use: ["Vater, Mutter, zwei Kinder. Gesichter hat der Maler weggelassen, oder es gab keine.", "Unten steht: Weihnachten, wir alle. Da hängt noch ein leerer Haken für den nächsten Rahmen."] }), gemaelde: piece("gemaelde", { lift: 6, variants: 3, use: ["Das Gesicht ist ausgekratzt. Sehr gründlich.", "Der Baum auf dem Bild hat heute einen Ast weniger als gestern."] }),
  stubenofen: piece("kamin", { frames: 4, pace: 12, wide: 2, light: "hearth", use: ["Das Feuer brennt ohne Holz. Praktisch.", "Auf dem Sims steht ein Gebiss im Wasserglas und klappert vor Kälte."] }),
});
const STUBEN = [ // n = wer drin steht: [Spalte, Zeile]
  { id: "kueche", name: "Küche", kind: 9, wall: "tapete", ground: "boards", dark: 0.72, folk: [[2, 3]], rows: ["#########", "#^^F^F^^#", "#E....h<#", "#.......#", "#...e<..#", "#..c..c.#", "#.......#", "#o.....Q#", "####@####"], parts: { F: "fenster", E: "einmachregal", h: "kochherd", e: "essplatz" }, rugs: [{ x: 50, y: 60, w: 58, h: 34, tones: ["#1d2c26", "#2a4038", "#8c7c64"] }] },
  { id: "kammer", name: "Schlafkammer", kind: 8, wall: "tapete", ground: "boards", dark: 0.84, folk: [[4, 3]], rows: ["########", "#^F^^G^#", "#b...S.#", "#.....y#", "#......#", "#b....s#", "#......#", "###@####"], parts: { F: "fenster", G: "gemaelde", S: "schrank" }, rugs: [{ x: 40, y: 58, w: 46, h: 32, tones: ["#3a1c34", "#5a2c4a", "#8c7c64"] }] },
  { id: "werkstatt", name: "Schreinerei", kind: 10, wall: "bretter", ground: "boards", dark: 0.86, folk: [[6, 3]], rows: ["##########", "#^^s^^^^^#", "#K..o<..k#", "#........#", "#K......y#", "#...K....#", "#k......k#", "####@#####"], parts: { s: "sense", o: "hobelbank" }, stains: [["blood1", 70, 62]] },
  { id: "stube", name: "Gute Stube", kind: 9, wall: "holz", ground: "boards", dark: 0.7, folk: [[2, 3], [5, 3]], rows: ["##########", "#^A<^^F^^#", "#....O<.U#", "#........#", "#c.e<.c..#", "#........#", "#s......C#", "#........#", "####@#####"], parts: { A: "ahnenbild", F: "fenster", O: "stubenofen", U: "standuhr", e: "essplatz" }, rugs: [{ x: 34, y: 56, w: 78, h: 38, tones: ["#581426", "#7c1f2e", "#a87020"] }] },
  { id: "kinder", name: "Kinderzimmer", kind: 8, wall: "tapete", ground: "boards", dark: 0.9, folk: [[5, 3]], rows: ["########", "#^G^F^^#", "#S....b#", "#..d...#", "#w....d#", "#...d..#", "#k....b#", "###@####"], parts: { F: "fenster", G: "gemaelde", S: "schrank", w: "wiege" }, rugs: [{ x: 38, y: 54, w: 46, h: 36, tones: ["#22344a", "#34506c", "#8c7c64"] }] },
];
for (const def of STUBEN) for (const row of def.rows) if (row.length !== def.rows[0].length) throw new Error("Schiefes Zimmer: " + def.id);
const stubes = new Map(), stubeSpot = (land, home) => [(land.fx + 900) * 8 + home, land.fy + 5001];
function stubeAt(cx, cy) { // Haus Nummer home im Dorf auf dem Feld (fx, fy)
  if (cy > 15000) return null;
  if (cx < 0 || cx >= 14400) return null; const key = cx + "," + cy; if (stubes.has(key)) return stubes.get(key);
  const home = cx % 8, land = landField((cx - home) / 8 - 900, cy - 5001), block = land?.kind === "dorf" ? land.blocks.find(one => one.home === home) : null; let hall = null;
  if (block) { const def = STUBEN[(home + Math.floor(random(land.fx, land.fy, 953) * STUBEN.length)) % STUBEN.length]; hall = Object.assign(makeHall({ ...def, lit: true }, cx, cy), { id: "stube" + key, hall: 100 + home, level: land.level, out: [block.door[0], block.door[1] + 1], stube: { land, home, name: def.name + " in " + land.name } }); }
  if (stubes.size > 60) stubes.clear(); stubes.set(key, hall); return hall;
}
ROOMS_FAR.push(stubeAt);
WAYS.push((x, y) => { const land = landAt(x, y), block = land?.kind === "dorf" ? blockAt(land, x, y) : null; if (block?.home === undefined || x !== block.door[0] || y !== block.door[1]) return null; return { solid: true, dir: "up", sound: "door", to: () => { const { door } = stubeAt(...stubeSpot(land, block.home)); return [door[0], door[1] - 1, "up"]; } }; });

// Wer gerade zu Hause ist
let stubeNow = null, stubeWarned = 0;
const STUBE_LINES = ["„Schuhe aus“, sagt jemand zur Wand.", "Es sitzt keiner am Tisch, aber die Stühle sind warm.", "„Du kommst spät“, sagt die Gestalt. Umdrehen tut sie sich nicht.", "Jemand steht mit dem Gesicht zur Tapete und summt.", "„Mach die Tür zu, es zieht“, sagt der Rücken."];
function updateStube() {
  const now = inside?.stube ? inside : null; if (now === stubeNow) return; stubeNow = now; stubeWarned = 0; if (!now) return;
  const { land } = now.stube, gone = lostFolk.get(land.id)?.[0] ?? 0;
  if (!foes.some(foe => foe.kind.folk && !foe.gone)) now.def.folk.forEach(([x, y], i) => { if (random(now.left + i, now.top, 954) < gone * 0.2) return; const foe = addFolk(land, (now.left + x) * TILE + 8, (now.top + y) * TILE + 4); foe.stand = true; foe.back = true; });
  if (!alarmed() && foes.some(foe => foe.stand)) { cue(50, () => { if (inside === now && !alarmed()) toast(pickOne(STUBE_LINES), 2800); }); hint("stube", "Da steht einer mit dem Gesicht zur Wand. Solange du nichts anfasst, dreht er sich wohl nicht um.", 5200); }
}
function stubeTheft() { // Klauen, während jemand im Zimmer steht: Beim zweiten Mal dreht er sich um
  if (!inside?.stube || alarmed()) return; const near = foes.filter(foe => foe.kind.folk && !foe.gone && foe.calm); if (!near.length) return; stubeWarned++;
  if (stubeWarned === 1 && Math.random() < 0.8) { sound("mumble", near[0], 1.2); announce(pickOne(["„Das war für Sonntag“, sagt der Rücken.", "Die Gestalt an der Wand hört auf zu summen.", "„Stell das zurück“, sagt jemand. Der Kopf dreht sich ein Stück."]), 2800, { now: true }); return; }
  cue(24, () => { if (inside?.stube && !alarmed()) raiseAlarm(inside.stube.land, near.find(foe => !foe.gone) ?? near[0]); });
}
SEARCHED.push((x, y) => stubeTheft(x, y));
STEPS.push(updateStube);
remember("stuben", () => null, () => { stubes.clear(); stubeNow = null; stubeWarned = 0; });

HELP["Unterwegs"].splice(6, 0,
  ["Moor", "Auf den Baumstämmen und im Gras stehst du fest, im Schlamm sinkst du ein. Weiterlaufen hilft. Wer Sonnentau isst, bleibt drei Minuten lang oben.", "Die Lichter überm Moor warten auf dich. Einem blauen kannst du trauen."],
  ["Aschewald", "Fängt ein Loch im Boden an zu glühen, hast du eine Sekunde, um wegzugehen. Monster vertragen das Feuer übrigens auch nicht. Wer eine Feuerlilie gegessen hat, merkt nichts davon."],
  ["Friedhof", "Alle paar Minuten läutet die Glocke, dann gehen in deiner Nähe Gräber auf. Such dir vorher einen freien Platz. Und wenn eine Marmorfrau herumsteht, lass sie nicht aus den Augen."],
  ["Das Dorf", "Hier wohnen Leute, die dich nicht beachten. Klau nichts vor ihren Augen, mach keinen Krach und bleib aus dem Licht vom Nachtwächter. Läutet er Alarm, sind alle hinter dir her. Nach einer knappen Minute ist es vergessen.", "In die Häuser kannst du rein, außer sie sind zugenagelt."]);
