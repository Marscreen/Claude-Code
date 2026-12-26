// RÄUME UND WEGE: Zimmer, Keller und Höhlen liegen weit draußen in der Welt, jedes in einem eigenen Feld aus 48 x 48 Kacheln.
// Dadurch gilt drinnen alles wie draußen: Kacheln, Licht, Monster, Speichern. Man kommt nur durch eine Tür oder Treppe hin.
const CELL = 48, INSIDE = CELL * 20000, CAVES = CELL * 40000, FAR = INSIDE / 2;
let halls = [];      // Zimmer dieser Welt, in der Reihenfolge von HALLS
let inside = null;   // Zimmer oder Höhle, in der die Figur gerade ist
let travel = null;   // Wechsel: { t, way }
let leftBehind = new Map(), pound = null; // Monster, die anderswo warten. pound = jemand schlägt von außen gegen die Tür
let wayPress = 0, wayRest = false;

function makeHall(def, i, cy = 0) {
  const { rows } = def, left = INSIDE + i * CELL + 16, top = cy * CELL + 16, width = rows[0].length, height = rows.length, right = left + width - 1, bottom = top + height - 1, door = rows[height - 1].indexOf("@");
  const hall = { id: "hall" + i, hall: i, def, kind: def.kind, index: 0, flip: false, plan: { name: def.name, rows, width, height }, left, top, right, bottom, nests: [], guard: null, door: door < 0 ? null : [left + door, bottom] };
  hall.room = { hall, tiles: new Set(), walls: new Set(), left, top, right, bottom, alpha: 0, lit: !!def.lit };
  rows.forEach((row, y) => [...row].forEach((letter, x) => (y < 2 || "#^".includes(letter) ? hall.room.walls : hall.room.tiles).add(`${left + x},${top + y}`)));
  return hall;
}
function furnish() { // feste Möbel, die man benutzen, aber nicht mitnehmen kann. Was in der Kiste liegt, bleibt
  const old = [...placed].filter(([, thing]) => thing.fixed), keep = new Set();
  for (const hall of halls) for (const [x, y, id, gift] of hall.def.things ?? []) {
    const before = old.find(([key, thing]) => thing.id === id && cellAt(...key.split(",").map(Number)) === hall)?.[1], items = gift && [...Object.entries(gift).map(([id, count]) => ({ id, count })), ...Array(CHEST).fill(null)].slice(0, CHEST);
    const key = `${hall.left + x},${hall.top + y}`; keep.add(key); placed.set(key, before ?? { id, fixed: true, ...(items && { items }) });
  }
  for (const [key] of old) if (!keep.has(key)) placed.delete(key);
}
function cellAt(x, y) { // Zimmer oder Höhle, zu der diese ferne Kachel gehört
  if (x < FAR) return null;
  const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
  if (cx >= 35000) return caveAt(cx - 40000, cy); if (cy === 0) return halls[cx - 20000] ?? null;
  for (const find of ROOMS_FAR) { const cell = find(cx - 20000, cy); if (cell) return cell; } return null;
}
function outsideOf(x, y) { // an welcher Stelle der Welt liegt das?
  const cell = cellAt(x, y);
  if (!cell) return [0, 0];
  if (cell.cave) return cell.above; if (cell.out) return cell.out;
  const { doorX, doorY } = places[cell.def.place]; return [doorX, doorY];
}
const within = (cell, x, y) => !!cell && x >= cell.left && x <= cell.right && y >= cell.top && y <= cell.bottom;
function insideTile(x, y) { // Inhalt einer fernen Kachel
  const cell = cellAt(x, y), tile = { zone: zoneAt(depth(x, y)), ground: "boards", object: "wall", item: null, decor: [] };
  if (!within(cell, x, y)) return tile;
  tile.ruin = cell;
  if (cell.cave) return caveTile(tile, cell, x, y); if (cell.crypt) return cryptTile(tile, cell, x, y);
  const row = cell.plan.rows[y - cell.top], i = x - cell.left, letter = row[i], { parts = {}, ground } = cell.def, half = letter === "<", key = half ? row[i - 1] : letter, id = parts[key] ?? key, part = RUIN_PARTS[id];
  Object.assign(tile, { ground, kindOf: cell.kind });
  if ("#^".includes(letter)) return tile;
  tile.object = null;
  if (letter === "@" || letter === ".") return tile;
  if (!part) { tile.object = "wall"; tile.half = half; return tile; } // rechte Hälfte eines benutzbaren Möbels
  tile.part = id; tile.half = half; if (part.solid) tile.object = "part";
  if (part.gone?.(x, y)) { tile.part = undefined; tile.object = null; }
  return tile;
}

// WEGE: Türen, Treppen, Leitern. solid = man geht dagegen, sonst tritt man darauf
function wayAt(x, y) {
  if (x < FAR) {
    for (const p of places) if (x === p.doorX && y === p.doorY - 1) { const hall = halls.find(({ def }) => def.place === p.id); return hall ? { solid: true, dir: "up", sound: "door", to: () => [hall.door[0], hall.door[1] - 1, "up"], hall } : null; }
    for (const find of WAYS) { const way = find(x, y); if (way) return way; }
    return caveMouth(x, y);
  }
  const cell = cellAt(x, y);
  if (!within(cell, x, y)) return null;
  if (cell.cave) return caveExit(cell, x, y);
  if (cell.falsch) return cell.wayAt(x, y); // siehe 11zh
  if (cell.door && x === cell.door[0] && y === cell.door[1]) { const out = outsideOf(x, y); return { solid: false, sound: "door", to: () => [...out, "down"] }; }
  if (cell.wayAt) { const way = cell.wayAt(x, y); if (way) return way; }
  const { part } = tileAt(x, y);
  if (part === "falltuer" && trapdoorOpen()) { const cellar = halls[3]; return { solid: false, sound: "creak", to: () => [cellar.left + 1, cellar.top + 3, "down"] }; }
  if (part === "leiter") { const barn = halls[2]; return { solid: true, dir: "up", sound: "creak", to: () => [barn.left + 6, barn.top + 10, "down"] }; }
  return null;
}
function takeWay(way) {
  if (travel || vitals.dead || way.before?.(way)) return; if (riding) getOff(true);
  if ((siege || wakeful()) && !way.free) { if (!wayRest) toast("Die geht nicht auf. Da hält jemand von der anderen Seite dagegen.", 2200); wayRest = true; return; }
  if (building) stopBuilding();
  if (placing) stopPlacing();
  closePanel(); swing = roll = null; sword.queue = []; sword.since = 0; action.held = false; guard.held = false;
  travel = { t: 0, way }; sound(way.sound ?? "door"); wayRest = true; wayPress = 0;
}
const FADE = 15;
const travelShade = () => !travel ? 0 : Math.max(0, Math.min(1, travel.t <= FADE + 3 ? travel.t / FADE : (FADE * 2 + 6 - travel.t) / FADE));
function updateTravel() {
  if (++travel.t === FADE + 1) { const { way } = travel; arrive(...way.to()); way.then?.(); }
  if (travel?.t >= FADE * 2 + 6) travel = null;
}
const regionOf = cell => cell ? cell.id : kehrHere() ? "kehr" : "draußen";
function arrive(x, y, dir = "down") { // die Figur steht jetzt woanders
  const from = regionOf(inside), dog = theDog(), along = dog?.tame && !dog.stay && !dog.digging && heroFrom(dog) < 260, chasing = foes.filter(foe => !foe.gone && !foe.phantom && !foe.boss && ["chase", "wind", "hit", "rest"].includes(foe.state) && heroFrom(foe) < 220).length;
  leftBehind.set(from, { foes: foes.filter(foe => !foe.gone && !foe.phantom && !foe.own && !foe.boss), at: clock });
  Object.assign(hero, { x: x * TILE, y: y * TILE, dir, walk: 0, moving: false }); vitals.px = vitals.py = 0;
  settle();
  const waiting = leftBehind.get(regionOf(inside));
  clearFoes(); shots = []; rings = []; floaters = []; fallers = []; particles = []; murmurs = []; shades = []; line = null; flow.ready = false; trail.length = 0;
  if (waiting && clock - waiting.at < 60 * 45) foes = waiting.foes;
  leftBehind.delete(regionOf(inside));
  if (stalker) { stalkerLeaves(1.5); stalker = null; if (heroRoom) { sound("scratch", null, 1.2); announce("Draußen kratzt es noch eine Weile an der Tür.", 3000); } }
  if (visit) { visit = null; if (!inside) announce("Vor der Tür steht keiner mehr.", 2200); }
  pound = inside && !inside.cave && !inside.crypt && inside.hall !== 3 && chasing && (from === "hall3" || inside.door) ? { until: clock + 60 * 20, next: clock + 80, told: false, at: from === "hall3" ? [x, y - 1] : inside.door } : null;
  if (along && !kehrHere()) { const [dx, dy] = openTile(x + (random(x, y, 9) < 0.5 ? 1 : -1), y + (dir === "up" ? 0 : 1)); Object.assign(dog, { x: dx, y: dy, stuck: 0, idle: 0 }); }
  if (inside?.cave) hint("hoehle", "Hier unten ist es stockdunkel. Nimm eine Fackel oder eine Laterne in die Hand.", 4200); else if (inside?.door) hint("raum", "Raus geht es unten durch die Tür. Lauf einfach drauf zu.", 4200);
  save();
}
function settle() { // wo ist die Figur gerade? Muss nach jedem Ortswechsel stimmen
  const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE);
  inside = cellAt(x, y); heroRoom = roomAt(x, y);
}
function updateWays(input) {
  if (travel || vitals.dead) return;
  const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE), on = wayAt(x, y);
  if (on && !on.solid) { if (!wayRest) takeWay(on); return; }
  wayRest = false;
  const ahead = !!input.x !== !!input.y ? wayAt(x + input.x, y + input.y) : null;
  if (ahead?.solid && hero.dir === (ahead.dir ?? hero.dir)) { if (++wayPress > 9) takeWay(ahead); } else wayPress = 0;
}
function usableWay(x, y, here) { // Tür antippen oder die Aktionstaste davor
  const way = wayAt(x, y);
  return way && { ...here, use: () => { wayRest = false; takeWay(way); }, icon: "tuer" };
}
// Rand des Bildschirms: Zeigt ein Licht auf etwas in einer anderen Gegend, dann führt es zuerst zur Tür
function guideTo(x, y) {
  const mine = inside, other = cellAt(Math.floor(x / TILE), Math.floor(y / TILE));
  if (mine === other) { if (!mine && kehrHere() !== y > KEHR_FROM * TILE) { const gate = nearThing(thing => thing.id === "wurzeltor", 1e9); if (gate) return [gate.x * TILE + 8, gate.y * TILE + 8]; } return [x, y]; }
  if (mine) { const [ex, ey] = mine.door ?? mine.exit ?? [mine.left + 1, mine.top + 2]; return [ex * TILE + 8, ey * TILE + 8]; }
  const [ox, oy] = outsideOf(Math.floor(x / TILE), Math.floor(y / TILE)); return guideTo(ox * TILE + 8, oy * TILE + 8); // erst zur Haustür, und zu der vielleicht erst durchs Wurzeltor
}

// MÖBEL. lift = hängt so hoch an der Wand, wide = Kacheln breit, frames = Bilder der Bewegung, flames = Kerzen im Bild,
// act = was beim Benutzen geschieht, use = Sätze beim Ansehen, pick = welches Bild gerade gilt
const piece = (art, more) => ({ inner: true, solid: true, art, variants: 1, ...more });
const person = (art, more) => piece(art, { frames: 2, icon: "reden", act: () => talkTo(art), gone: () => gone(art), ...more });
Object.assign(THINGS, { kamin: { name: "Kamin", text: "Hier kannst du auch kochen.", station: true, oven: 1.5, light: "hearth", frames: 4, up: 8, wide: 2 } });
for (const recipe of RECIPES) if (recipe.at.includes("lagerfeuer")) recipe.at.push("kamin"); // auf dem Kamin lässt sich auch kochen
for (let i = 0; i < 4; i++) PROPS["kamin" + i] = ruinImage("kamin", ROOM_KIND + 1, i);
Object.assign(LIGHTS, { hearth: makeLight(120, [0, 0, 0], 0.93), hearthGlow: makeLight(120, [255, 130, 50], 0.13), gleam: makeLight(38, [0, 0, 0], 0.85), gleamGlow: makeLight(38, [255, 170, 80], 0.13) });
Object.assign(RUIN_PARTS, {
  fenster: piece("fenster", { lift: 5, pick: windowView, use: ["Nebel, Bäume, noch mehr Nebel.", "Müsste mal geputzt werden. Aber nicht heute.", "Da draußen hat sich was bewegt. Vielleicht nur ein Ast."] }),
  garderobe: piece("garderobe", { use: ["Dein Mantel. Das Futter ist an drei Stellen geflickt.", "In der Tasche sind ein warmer Same und zwei Bonbons. Die Bonbons kleben zusammen.", "Der Hut hing doch vorhin andersrum."] }),
  standuhr: piece("standuhr", { frames: 4, pace: 30, use: ["Sie läuft rückwärts, aber sehr zuverlässig.", "Kurz vor zwölf. Das war es gestern auch schon.", "Sie tickt so laut, dass man irgendwann mitzählt."] }),
  schreibtisch: piece("schreibtisch", { wide: 2, pick: () => letterRead() ? 1 : 0, flames: [[5, 2]], act: () => readDesk(), icon: "book" }),
  spiegel: piece("spiegel", { pick: mirrorView, act: () => { figureNew = false; if (vitals.mind < 35) toast("Dein Spiegelbild blinzelt ein bisschen früher als du.", 2600); openPanel("figure"); } }),
  hocker: piece("hocker", {}),
  topf: piece("topf", { act: () => askPot(), use: ["Du hast sie noch nie gegossen. Sie wächst wie verrückt.", "In der Mitte der Pflanze ist ein Auge. Zum Glück schläft es."] }),
  flaschen: piece("flaschen", { lift: 3, variants: 6 }), geweih: piece("geweih", { lift: 4, wide: 2 }),
  aushang: piece("aushang", { lift: 4, wide: 2, pick: () => boardNews() ? 1 : 0, act: () => openBoard(), icon: "reden" }),
  theke0: piece("theke", { act: () => talkTo("wirt"), icon: "reden" }), theke1: piece("theke", { variant: 1, act: () => talkTo("wirt"), icon: "reden" }), theke2: piece("theke", { variant: 2, flames: [[7, 2]], act: () => talkTo("wirt"), icon: "reden" }), theke5: piece("theke", { variant: 5, act: () => talkTo("wirt"), icon: "reden" }),
  klavier: piece("klavier", { wide: 2, flames: [[5, -2], [29, -1]], act: () => playPiano() }),
  treppeHoch: piece("treppeHoch", { wide: 2, use: ["Quer davor hängt ein Seil mit einem Schild: Belegt.", "Oben schnarcht jemand, dass die Lampen wackeln.", "Da oben geht einer auf und ab. Zwölf Schritte hin, zwölf zurück."] }),
  tafel0: piece("tafel", { variant: 0, wide: 2, flames: [[24, 3]], act: () => talkTo("holzfaeller"), icon: "reden" }), tafel1: piece("tafel", { variant: 1, wide: 2, flames: [[27, 3]], act: () => talkTo("spieler"), icon: "reden" }),
  tafel2: piece("tafel", { variant: 2, wide: 2, flames: [[27, 3]], act: () => talkTo("funker"), icon: "reden" }), tafel3: piece("tafel", { variant: 3, wide: 2, flames: [[15, 2]], act: () => talkTo("witwe"), icon: "reden" }),
  wirt: person("wirt", { pace: 34, shift: () => Math.round(bram.x) }), funker: person("funker", { wide: 2 }), holzfaeller: person("holzfaeller", { wide: 2 }), witwe: person("witwe", { wide: 2, pace: 52 }), fremder: person("fremder", { pace: 70 }),
  spielerA: person("spielerA", { act: () => talkTo("spieler"), pace: 46 }), spielerB: person("spielerB", { act: () => talkTo("spieler"), pace: 46 }), lene: person("lene", { pace: 26 }),
  haken: piece("haken", { lift: 0, use: ["Da hing wohl mal Speck dran.", "Die Haken schwingen, dabei zieht es hier gar nicht."] }), sense: piece("sense", { lift: 3, use: ["Frisch geschliffen. Lieber nicht anfassen."] }),
  heuhaufen: piece("heuhaufen", { variants: 3, use: ["Im Heu ist eine Kuhle. Hier hat wohl jemand geschlafen.", "Es raschelt. Mäuse, vermutlich."] }),
  verschlag: piece("verschlag", { variants: 2 }), trog: piece("trog", { wide: 2, use: ["Das Wasser ist ganz rot. Sagen wir mal, das ist Rost.", "Daraus würde kein Tier trinken, und du auch nicht."] }),
  falltuer: { inner: true, flat: true, art: "falltuer", pick: () => trapdoorOpen() ? 1 : 0, act: () => tryTrapdoor() },
  leiter: piece("leiter", { light: "gleam" }), wurzelwerk: piece("wurzelwerk", { variants: 4 }),
  pflanzling: piece("pflanzling", { variants: 4, gone: (x, y) => story.ending === "frei" || taken.has(x + "," + y), use: ["Der atmet ja! Man sieht es an den Blättern.", "Unter der Erde klopft es. Kurz, kurz, kurz.", "Die Blätter drehen sich nach deinem Licht.", "Um den Hals hängt ein Schild: Bezahlt."] }),
  laterneLene: piece("laterneLene", { light: "gleam", gone: () => cellarDone(), act: () => takeLantern() }), lieferbuch: piece("tafel", { variant: 3, wide: 2, flames: [[15, 2]], act: () => readLedger(), icon: "book" }),
});
const sayAt = new Map();
function say({ use }, x, y) { // jedes Mal der nächste Satz
  const key = x + "," + y, n = (sayAt.get(key) ?? Math.floor(random(x, y, 843) * use.length) - 1) + 1;
  sayAt.set(key, n); toast(use[n % use.length], 2600);
}
function usableInner(x, y, here, tile) {
  const part = RUIN_PARTS[tile.part], root = tile.half ? x - 1 : x;
  if (!part.act && !part.use) return null;
  return { ...here, x: root, left: root, wide: part.wide ?? 1, use: () => part.act ? part.act(root, y) : say(part, root, y), icon: part.icon ?? "hand", minor: !part.act };
}
function drawCandle(px, py, seedX, seedY) { ctx.fillStyle = mix(clock >> 2, seedX, seedY) < 0.3 ? "#e89838" : "#ffd866"; ctx.fillRect(px, py - (mix(clock >> 3, seedX, seedY + 1) < 0.4 ? 1 : 0), 1, 2); }
function innerView(tile, x, y) { // Bild eines Möbels und wo es hinkommt
  const part = RUIN_PARTS[tile.part], n = part.pick ? part.pick(x, y) : part.frames ? loop(Math.floor((clock + x * 23) / (part.pace ?? 40)), part.frames) : part.variants > 1 ? Math.floor(random(x, y, 844) * part.variants) : part.variant ?? 0;
  const image = ruinImage(part.art, tile.ruin.kind, n), cx = x * TILE + (part.wide ?? 1) * 8 + (part.shift?.() ?? 0);
  return { part, image, cx, left: cx - (image.width >> 1), top: part.flat ? (y + 1) * TILE - 8 - (image.height >> 1) : (y + 1) * TILE - image.height + 2 - (part.lift ?? 0) };
}
function drawInner(tile, x, y) {
  if (tile.half) return;
  const { part, image, cx, left, top } = innerView(tile, x, y), covers = !part.flat && image.height > 30 && y * TILE > hero.y + 10 && top < hero.y + 12 && Math.abs(cx - hero.x - 8) < image.width / 2 + 5; // verdeckt die Figur
  if (covers) ctx.globalAlpha = 0.45;
  ctx.drawImage(image, left - camera.x, top - camera.y); ctx.globalAlpha = 1;
  for (const [fx, fy] of part.flames ?? []) { drawCandle(left + fx - camera.x, top + fy - camera.y, x + fx, y); addLight("gleam", left + fx, top + fy + 4); }
  const light = typeof part.light === "function" ? part.light(x, y) : part.light; if (light) addLight(light, cx, (y + 1) * TILE - 10 - (part.lift ?? 0));
}

// Wände und Böden der Zimmer: x, y = Bildpunkt in der Rückwand (32 hoch), Ergebnis = Farbbuchstabe
const WALL_LOOK = {
  holz(x, y) { // Blockhaus
    if (y < 5) return y < 2 ? "k" : y === 2 ? "C" : "p";
    if (x % 58 < 5) return ["C", "c", "C", "p", "k"][x % 58];
    const row = Math.floor((y - 5) / 7), line = (y - 5) % 7; return line === 6 ? "k" : line === 5 ? "p" : line === 0 ? "C" : mix(x >> 3, row, 5) < 0.16 || mix(x, y, 6) < 0.04 ? "k" : mix(x >> 2, row, 7) < 0.34 ? "U" : "p";
  },
  tapete(x, y) { // Tapete über einer Holzvertäfelung
    if (y < 4) return y < 1 ? "k" : y === 1 ? "C" : "p";
    if (y > 18) return y === 19 ? "c" : y === 20 ? "C" : y === 21 || y > 29 ? "k" : x % 11 === 10 ? "k" : x % 11 === 0 ? "C" : mix(x / 11 | 0, y >> 2, 8) < 0.3 ? "U" : "p";
    const dx = Math.abs(x % 12 - 6), dy = Math.abs((y + (x / 12 & 1) * 5) % 10 - 5); return mix(x >> 4, y >> 3, 9) < 0.08 ? "U" : dx + dy === 4 ? "9" : dx + dy === 0 ? "F" : "x";
  },
  bretter(x, y) { // Scheune: Mondlicht zwischen den Brettern
    if (y < 4 || y > 29) return y === 2 ? "U" : "k";
    if (y === 15 || y === 16) return y === 15 ? "A" : "k";
    return x % 9 === 8 ? mix(x / 9 | 0, y >> 4, 10) < 0.22 ? "3" : "k" : x % 9 === 0 ? "A" : mix(x / 9 | 0, y >> 3, 11) < 0.35 ? "x" : mix(x, y >> 1, 12) < 0.07 ? "P" : "V";
  },
  erde(x, y) { // Keller: Erde, Steine, Wurzeln
    if (y < 2 || y > 29) return "k";
    const stone = mix(x >> 3, y >> 2, 13) < 0.24; if (stone) return (x & 7) === 7 || (y & 3) === 3 ? "k" : (y & 3) === 0 ? "Q" : "W";
    if (mix(Math.floor((x + Math.sin(y / 4) * 3) / 3), 1, 14) < 0.1) return "T"; return mix(x >> 1, y >> 1, 15) < 0.24 ? "X" : mix(x, y, 16) < 0.2 ? "n" : "i";
  },
};
const inks = new Map();
function ink(hex) { let value = inks.get(hex); if (value === undefined) { const v = parseInt(hex.slice(1), 16); inks.set(hex, value = (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0); } return value; }
const NOTHING = "#07060c";
function hallImage(hall) { // Boden und Wände eines Zimmers als ein Bild
  if (hall.image) return hall.image;
  const { rows, wall, ground, rugs = [], stains = [] } = hall.def, { colors, pixels } = RUIN_KINDS[hall.kind], wide = rows[0].length * TILE, high = rows.length * TILE, image = newCanvas(wide, high), c = image.getContext("2d"), data = c.createImageData(wide, high), out = new Uint32Array(data.data.buffer);
  const look = WALL_LOOK[wall], end = high - TILE + 2, gap = hall.door ? (hall.door[0] - hall.left) * TILE : -99, edge = wall === "erde" ? ["k", "X", "i", "W", "X", "k"] : ["k", "p", "C", "c", "p", "k"];
  for (let py = 0; py < high; py++) for (let px = 0; px < wide; px++) {
    const side = Math.min(px, wide - 1 - px), open = px >= gap && px < gap + TILE; let color = ink(NOTHING);
    if (side < 8) { /* nichts */ }
    else if (py < 32) color = side < 10 ? ink(colors.k) : ink(colors[look(px, py)]);
    else if (py >= end && !open) { if (py < end + 6) color = ink(colors[edge[py - end]]); }
    else if (side < 14) color = ink(colors[edge[side - 8]]);
    else {
      let level = TEXTURES[ground][(py & 63) * TEX + (px & 63)];
      if (py < 35) level = 0; else if (py < 39 || side < 16) level = Math.min(level, 1);
      color = pixels[level];
      if (open && py >= end) { // Schwelle, dahinter kaltes Licht von draußen
        const i = px - gap, j = py - end;
        color = ink(i < 2 || i > 13 ? colors[i === 0 || i === 14 ? "c" : "p"] : j < 3 ? colors["cCp"[j]] : mix(px, py, 20) < 0.16 ? "#2a3346" : ["#232a3c", "#1c2231", "#151a27", "#10131e", "#0b0d16"][Math.min(4, (j - 3) / 2.2 | 0)]);
      } else if (gap > 0 && py > end - 11 && py < end - 3 && px >= gap - 3 && px < gap + 19) color = ink(px === gap - 3 || px === gap + 18 ? COLORS.Y : (px + py * 2) % 5 < 2 || mix(px, py, 21) < 0.1 ? COLORS.F : COLORS.f); // Fußmatte
      for (const { x, y, w, h, tones } of rugs) if (px >= x && px < x + w && py >= y && py < y + h) {
        const i = px - x, j = py - y, rim = Math.min(i, j, w - 1 - i, h - 1 - j), dx = Math.abs((i - w / 2) % 18), dy = Math.abs(j - h / 2 + 0.5);
        if (rim < 1 && i > 0 && i < w - 1 || mix(px >> 1, py >> 1, 17) < 0.03) color = ink(tones[0]); else if (i < 2 || i > w - 3) { if (j % 2) color = ink(tones[2]); }
        else color = ink(rim === 3 || Math.abs(dx - 9) + dy < 2 || Math.round(Math.abs(dx - 9) + dy) === 6 ? tones[2] : mix(px >> 1, py, 18) < 0.3 ? tones[0] : tones[1]);
      }
    }
    out[py * wide + px] = color;
  }
  c.putImageData(data, 0, 0);
  for (const [name, x, y] of stains) c.drawImage(images[name], x, y);
  return hall.image = image;
}
function paintInside(chunk) { // Boden eines fernen Weltstücks
  const size = CHUNK * TILE, image = newCanvas(size, size), c = image.getContext("2d"), cell = cellAt(chunk.cx * CHUNK, chunk.cy * CHUNK);
  c.fillStyle = NOTHING; c.fillRect(0, 0, size, size);
  if (cell?.cave) paintCave(cell, chunk, c); else if (cell?.crypt) paintCrypt(cell, chunk, c); else if (cell) c.drawImage(hallImage(cell), cell.left * TILE - chunk.cx * size, cell.top * TILE - chunk.cy * size);
  chunk.image = image;
}
function roomView(camX, camY) { // kleine Zimmer stehen ruhig in der Mitte des Bildes, in großen läuft es mit
  if (!inside || inside.cave || inside.crypt) return [camX, camY];
  if (dream && inside.dream) return dreamView(camX, camY); // siehe 11zg
  const { left, top, right, bottom } = inside, wide = (right - left + 1) * TILE, high = (bottom - top + 1) * TILE, fit = (at, from, size, view, share) => size <= view * share ? from + (size - view) / 2 : Math.max(from - view * 0.12, Math.min(from + size - view * 0.7, at));
  return [Math.round(wide <= viewW ? left * TILE + (wide - viewW) / 2 : Math.max(left * TILE - 8, Math.min((right + 1) * TILE + 8 - viewW, camX))), Math.round(fit(camY, top * TILE, high, viewH, 0.72) + (high <= viewH * 0.72 ? viewH * 0.05 : 0))];
}

// WAS DRINNEN GESCHIEHT
const bram = { x: 0 }; // der Wirt geht hinter der Theke auf und ab
let peeking = 0;       // bis wann jemand durchs Fenster sieht
function windowView(x) { // 0 = Nacht, 1 = Blitz, 2 = jemand sieht herein
  if (inside?.hall !== 0) return 0;
  const seen = Math.abs(hero.x + 8 - x * TILE - 8) < 26 && hero.dir === "up" && hero.y < (inside.top + 5) * TILE, there = peeking > clock && x === (peeking & 1 ? inside.left + 1 : inside.right - 1);
  if (there && seen) { peeking = 0; shockMind(4); sound("breath"); }
  return there && !seen ? 2 : flashNow() > 0.3 ? storm.count % 3 === 2 ? 2 : 1 : 0;
}
function mirrorView() { return vitals.mind < 45 && mix(clock >> 7, 3, 19) < 0.5 ? 1 : 0; }
function updateInside() {
  if (inside?.cave) updateCave();
  if (!inside || inside.cave || inside.crypt) return;
  if (inside.hall === 1) { // Bram kommt zu dir, sonst poliert er am einen oder anderen Ende
    const home = (inside.left + 3) * TILE + 8, near = hero.y < (inside.top + 6) * TILE && hero.x < (inside.left + 7) * TILE, goal = near ? Math.max(-24, Math.min(8, hero.x + 8 - home)) : clock % 1100 < 560 ? -20 : 6;
    if (Math.abs(goal - bram.x) > 0.6) bram.x += Math.sign(goal - bram.x) * 0.45;
  }
  if (inside.hall === 0 && clock % 600 === 0 && !storm && Math.random() < 0.16) peeking = clock + 60 * 14 | 0;
  if (pound && !panel) {
    if (clock > pound.until) { pound = null; announce("Draußen ist jetzt Ruhe.", 1800); for (const { foes: list } of leftBehind.values()) for (const foe of list) if (["chase", "wind", "hit", "rest"].includes(foe.state)) { foe.hunt = false; setFoe(foe, "idle"); } }
    else if (clock > pound.next) { const [x, y] = pound.at; pound.next = clock + 70 + Math.random() * 130; sound(Math.random() < 0.6 ? "wallhit" : "knock", { x: x * TILE, y: y * TILE }, 1.5); shakeScreen(3); if (!pound.told) { pound.told = true; announce(pound.at === inside.door ? "Da wirft sich was gegen die Tür!" : "Da drückt was von unten gegen die Klappe!", 2400); } }
  }
}
function playPiano() { // ein paar Takte, die du nie gelernt hast
  if (tune.length) return;
  const notes = [392, 330, 330, 392, 330, 330, 392, 440, 392, 330, 294, 262]; let at = clock + 6;
  notes.forEach((note, i) => { tune.push([at, note * (i > 8 && Math.random() < 0.6 ? 0.944 : 1), 0.16]); at += [18, 18, 34][i % 3]; });
  toast(["Deine Finger können das Lied. Du hast nie Klavier gelernt.", "Am Tisch hinter dir summt jemand mit, knapp daneben.", "Eine Taste klemmt. Darunter steckt ein Zahn."][Math.floor(Math.random() * 3)], 3000); calmMind(6);
}
