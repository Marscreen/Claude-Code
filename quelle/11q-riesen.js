// BAUMRIESEN: Einen zu fällen dauert lange. Er merkt es. Und wenn er liegt, klettert jemand heraus.
const GIANT_TOUGH = 16, TREMBLE = 80, TOPPLE = 74; // so viel zäher als ein normaler Baum, so lange bebt er, so lange fällt er
const GIANT_EYES = { lindrel: "#fffbe8", eldgrey: "#d8f0ff", greyred: "#ff5050", aurgrey: "#ffd34c" }, GIANT_TINT = { lindrel: [150, 220, 110], eldgrey: [168, 200, 240], greyred: [240, 80, 90], aurgrey: [255, 200, 80] };
for (const [kind, tint] of Object.entries(GIANT_TINT)) { LIGHTS["riese" + kind] = makeLight(94, [0, 0, 0], 0.5); LIGHTS["riese" + kind + "Glow"] = makeLight(94, tint, 0.09); CALM_LIGHT["riese" + kind] = 0; } // man sieht ihn schon von Weitem, aber sein Licht beruhigt niemanden
const GIANT_NAP = { lindrel: "#c8f088", eldgrey: "#d8e4f0", greyred: "#ff8088", aurgrey: "#ffe070" }; // Farbe auf der Karte
const giantLabel = (tx, ty) => { const giant = giantAt(Math.floor(tx + 0.5), Math.floor(ty + 0.7)); return giant ? giantDown(giant) ? "Riesenstumpf" : giant.name : null; };
const GIANT_TALK = { // wake = beim ersten Schlag, steps = bei einem Viertel, der Hälfte, drei Vierteln, fall = kurz vor dem Sturz, stump = am Stumpf
  lindrel: { helpers: ["wurzling"], wake: "Der Baum öffnet die Augen.", steps: ["Von innen klopft jemand zurück.", "„Weiter, weiter!“, ruft es aus dem Holz.", "Jetzt klopft es ganz schnell."], fall: "Der Baum seufzt wie einer, der sich endlich hinsetzen darf.",
    stump: ["Innen ist er hohl, da passt ein Mensch rein.", "Drinnen sind lauter Striche in die Rinde gekratzt, immer fünf und fünf.", "Du zählst die Ringe und gibst bei hundert auf."] },
  eldgrey: { helpers: ["aaskraehe", "wurzling"], wake: "Der Alte im Holz hört auf zu zählen und schaut dich an.", steps: ["„Dreitausendneunhundertneunzig“, brummt der Baum.", "Jetzt zählt er deine Schläge mit.", "Er hat sich verzählt und fängt noch mal an. Schuld bist natürlich du."], fall: "Er zählt rückwärts.",
    stump: ["In die Ringe sind Namen geritzt, winzig klein.", "Der letzte Name ist noch frisch.", "Der Stumpf ist warm. Man könnte gut drauf sitzen."] },
  greyred: { helpers: ["egelbrut"], wake: "Im Stamm fängt ein Herz an zu klopfen, ziemlich schnell.", steps: ["Das spritzt! Und Harz ist das nicht.", "Unter der Rinde kommen Rippen zum Vorschein.", "Er schreit, ganz ohne Mund. Dir tun die Zähne weh."], fall: "Das Herz stolpert und bleibt stehen.",
    stump: ["Aus dem Stumpf sickert es immer noch.", "Die Ringe zucken, wenn man drankommt.", "In der Mitte ist ein Loch. Da saß das Herz."] },
  aurgrey: { helpers: ["astlaeufer", "wurzling"], wake: "Alle Gesichter machen gleichzeitig die Augen auf.", steps: ["„Ach, du schon wieder“, sagt eins der Gesichter.", "Die Früchte lachen. Eine lacht genau wie du.", "„Einmal haben wir dich rausgelassen“, sagt ein Gesicht. „Das kommt davon.“"], fall: "Alle Gesichter holen Luft.",
    stump: ["Die Gesichter in den Ringen schlafen. Eins schnarcht.", "Goldenes Harz läuft in das Loch und wird langsam hart.", "Zwischen den Gesichtern ist ein Platz frei."] },
};
let topplers = []; // Riesen, die gerade stürzen: { giant, away, t }
const giantState = giant => felledGiants.get(giant.id) ?? 0, giantHeart = ({ cx, base }) => ({ x: cx, y: base - 40 });

// Bild: 5m malt es einmal, hier wird es in Streifen gezeichnet, damit er atmet und sich im Wind wiegt
const giantImages = new Map();
function giantImage(kind, awake) {
  const key = kind + awake; let entry = giantImages.get(key);
  if (!entry) {
    const rows = paintGiant(kind, awake), eyes = [], cover = new Uint8Array(23 * 25); rows.forEach((row, y) => row.forEach((letter, x) => { if (letter === "*") eyes.push([x, y]); if (letter !== ".") cover[(y >> 3) * 23 + (x >> 3)]++; }));
    giantImages.set(key, entry = { image: toImage(rows, { colors: { ...COLORS, "*": GIANT_EYES[kind] } }), eyes, cover }); // cover = wie dicht jedes Feld aus 8 x 8 Punkten ist
  }
  return entry;
}
const stumpImages = new Map(), stumpImage = kind => { if (!stumpImages.has(kind)) stumpImages.set(kind, toImage(paintGiantStump(kind))); return stumpImages.get(kind); };
function prepareGiants() { // malt im Voraus, was gleich ins Bild kommt
  for (const { kind } of giantsAround(hero.x, hero.y, 560)) { for (const awake of [false, true]) if (!giantImages.has(kind + awake)) { giantImage(kind, awake); return true; } if (!stumpImages.has(kind)) { stumpImage(kind); return true; } }
  return false;
}
const visibleGiants = () => giantsAround(camera.x + viewW / 2, camera.y + viewH / 2 + 80, Math.hypot(viewW, viewH) / 2 + 190).filter(({ cx, base }) => cx + 96 > camera.x && cx - 96 < camera.x + viewW && base + 12 > camera.y && base - 200 < camera.y + viewH);
const giantAwake = giant => damage.has(giant.key) || !!giant.open;
let giantEyes = [];
function drawGiantStump({ kind, cx, base }) { const image = stumpImage(kind); ctx.drawImage(image, cx - 64 - camera.x, base - 43 - camera.y); }
function drawGiant(giant) { // true = er verdeckt die Figur
  const { kind, cx, base } = giant, awake = giantAwake(giant), { image, eyes, cover } = giantImage(kind, awake), hurt = damage.get(giant.key), jolt = hurt && clock - hurt.at < 9 ? (clock >> 1) % 2 ? 1 : -1 : 0;
  const left = cx - (GIANT.wide >> 1) - camera.x + jolt, top = base - GIANT.foot - 1 - camera.y, hx = hero.x - cx + (GIANT.wide >> 1), hy = hero.y - base + GIANT.foot + 1; let hidden = 0;
  if (hero.y + 14 < base - 5) for (const [i, j] of [[4, 3], [12, 3], [4, 11], [12, 11]]) { const x = hx + i >> 3, y = hy + j >> 3; if (x >= 0 && x < 23 && y >= 0 && y < 25 && cover[y * 23 + x] > 26) hidden++; }
  giant.alpha = Math.max(0.35, Math.min(1, (giant.alpha ?? 1) + (hidden > 1 ? -0.06 : 0.06)));
  const breath = Math.sin(clock / (awake ? 24 : 58)) * (awake ? 1.2 : 0.8), wind = gustAt(cx), swing = Math.sin(clock / 97 + cx) * 1.3 * (1 - wind) + (gust ? wind * gust.dir * (2.2 + Math.sin(clock / 11) * 0.8) : 0);
  const lift = up => up < 14 ? 0 : Math.round(breath * (up < 90 ? 0.6 : 1.3)), lean = up => Math.round(swing * (Math.max(0, up - 40) / 150) ** 1.4);
  ctx.globalAlpha = giant.alpha;
  for (let y = 0; y < image.height;) { // gleiche Verschiebung = ein Streifen
    const up = GIANT.foot - y, dy = lift(up), dx = lean(up); let end = y + 1; while (end < image.height && lift(GIANT.foot - end) === dy && lean(GIANT.foot - end) === dx) end++;
    const gap = end < image.height ? Math.max(0, dy - lift(GIANT.foot - end)) : 0; ctx.drawImage(image, 0, y, image.width, end - y + gap, left + dx, top + y - dy, image.width, end - y + gap); y = end;
  }
  ctx.globalAlpha = 1;
  if (awake) for (const [x, y] of eyes) giantEyes.push([left + x + lean(GIANT.foot - y), top + y - lift(GIANT.foot - y), GIANT_EYES[kind]]);
  addLight("riese" + kind, cx, base - 58);
  if (kind === "lindrel") { addLight("mushroom", cx - 34, base - 4); addLight("mushroom", cx + 41, base - 3); if (awake) addLight("candle", cx, base - 40); }
  if (kind === "greyred") addLight(Math.sin(clock / (awake ? 9 : 19)) > 0.2 ? "blutstand" : "blut", cx, base - 44); // sein Herz schlägt
  if (kind === "aurgrey") for (const [x, up] of [[-60, 78], [-42, 72], [44, 71], [63, 81]]) addLight("mushroom", cx + x, base - up);
  return hidden > 1;
}
LIGHTS.blutstand = makeLight(34, [0, 0, 0], 0.85); LIGHTS.blutstandGlow = makeLight(34, [240, 60, 70], 0.26); CALM_LIGHT.blutstand = 0;
function drawGiantEyes() { for (const [x, y, color] of giantEyes) { ctx.fillStyle = color; ctx.fillRect(x, y, 1, 1); } giantEyes = []; }
function drawToppler({ giant, away, t }) { // erst bebt er, dann kippt er immer schneller, dann zerfällt er zu Laub
  const { image } = giantImage(giant.kind, true), k = Math.max(0, Math.min(1, (t - TREMBLE) / TOPPLE)), over = t - TREMBLE - TOPPLE, angle = away * (k ** 2.6 * 1.52 + (over > 0 && over < 14 ? Math.sin(over / 14 * Math.PI) * -0.05 : 0)), cut = GIANT.foot - 21, shiver = t < TREMBLE ? (clock >> 1) % 2 ? 1 : -1 : 0;
  ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, over - 26) / 50); ctx.translate(giant.cx - camera.x + shiver, giant.base - 21 - camera.y); ctx.rotate(angle); ctx.drawImage(image, 0, 0, image.width, cut, -(image.width >> 1), -cut, image.width, cut); ctx.restore();
}
function drawGiants(lastRow) { // reiht alles in die Zeilen ein. Ist der Fuß weit unter dem Bild, zählt die letzte Zeile
  let covered = false;
  for (const giant of visibleGiants()) if (giantDown(giant)) inRow(giant.base - 14, () => drawGiantStump(giant)); else inRow(Math.min(giant.base - 5, lastRow * TILE + 15), () => { if (drawGiant(giant)) covered = true; });
  for (const toppler of topplers) inRow(Math.min(toppler.giant.base + (toppler.t > TREMBLE + TOPPLE * 0.8 ? 70 : 1), lastRow * TILE + 15), () => drawToppler(toppler));
  return () => covered;
}

// Fällen
function giantHarvest(giant) { const { level, hits } = HARVEST[giant.kind]; return giantDown(giant) ? null : { tool: "axe", level, hits: hits * GIANT_TOUGH, kind: giant.kind, giant, tile: tileAt(giant.x, giant.y), left: giant.x, top: giant.y - 1, wide: 3, high: 2, key: giant.key }; }
const giantBody = giant => giant.body ??= { kind: { name: giant.name }, x: giant.cx, y: giant.base, power: 1.4 + giant.zone * 0.8, gone: false, state: "" }; // Absender seiner Wurzeln
function giantHit(giant, before, now) { // before und now = Anteil, der schon durch ist
  const { kind } = giant, talk = GIANT_TALK[kind], at = giantHeart(giant), body = giantBody(giant), [hx, hy] = feet();
  sound("thud", at, 0.35); if (kind === "greyred") burst(hero.x + 8 + FACING[hero.dir][0] * 13, hero.y + 8, 9, ["#f07078", "#c8323f", "#8c1f34"], 7, 1.2);
  if (!before) { sound("groan", at, 1.5); shakeScreen(9); shockMind(10); announce(talk.wake, 4200); giant.nextRoot = clock + 60 * 5; startleHens(); return; }
  const step = [0.25, 0.5, 0.75].findIndex(share => before < share && now >= share);
  if (step < 0) { // zwischendurch schlägt eine Wurzel nach dir
    if (now < 1 && now > 0.06 && clock > (giant.nextRoot ?? 0)) { giant.nextRoot = clock + 60 * (3 + Math.random() * 3.4 - giant.zone * 0.3); addMark(body, hx, hy, { delay: 48, power: body.power }); hint("giantRoots", "Roll weg, wenn sich ein Kreis um dich zieht! Dann geht es weiter.", 4200, { now: true }); }
    return;
  }
  sound("groan", at, 1.2); shakeScreen(8); announce(talk.steps[step], 3800); giant.nextRoot = clock + 60 * 6;
  for (let i = 0; i < 5 + step * 2; i++) cue(20 + i * 15, () => { const [x, y] = feet(); addMark(body, x + (i % 2 ? (Math.random() - 0.5) * 46 : 0), y + (i % 2 ? (Math.random() - 0.5) * 34 : 0), { delay: 46, power: body.power }); });
  const count = 1 + Math.ceil((step + 1) / 2) - (kind === "aurgrey" ? 1 : 0);
  for (let i = 0; i < count; i++) { const spot = giantSpot(giant); if (spot) spawnFoe(talk.helpers[i % talk.helpers.length], ...spot, { level: giant.zone, state: "rise", hunt: true, ruin: giant }); }
}
function giantSpot({ cx, base }) { // freie Stelle am Rand der Lichtung
  for (let n = 0; n < 30; n++) { const a = Math.random() * 6.28, r = 46 + Math.random() * 34, x = Math.floor((cx + Math.cos(a) * r) / TILE), y = Math.floor((base + 6 + Math.sin(a) * r * 0.8) / TILE); if (!foeSolid(x, y) && heroFrom({ x: x * TILE + 8, y: y * TILE + 8 }) > 26) return [x * TILE + 8, y * TILE + 9]; }
  return null;
}
function fellGiant(giant) { // der letzte Schlag
  const { kind, cx, base } = giant, [hx] = feet(), away = hx < cx - 4 ? 1 : hx > cx + 4 ? -1 : Math.random() < 0.5 ? 1 : -1, body = giantBody(giant);
  vitals.tally.trees++; damage.delete(giant.key); felledGiants.set(giant.id, 1); giant.fellAt = clock; action.held = false; marks = marks.filter(mark => mark.foe !== body); flow.ready = false;
  for (let y = giant.y - 1; y <= giant.y; y++) for (let x = giant.x; x < giant.x + 3; x++) refreshTile(x, y);
  topplers.push({ giant, away, t: 0 }); sound("timber", giantHeart(giant), 1.5); announce(GIANT_TALK[kind].fall, 3000); shakeScreen(6);
  for (const [far, r] of [[34, 17], [64, 19], [98, 34], [136, 42], [166, 34]]) marks.push({ x: cx + away * far, y: base - 12, r, t: 0, delay: TREMBLE + TOPPLE, kind: "warn", foe: body });
  horror.grudge += 2; angerForest(); save();
}
const underTrunk = ({ giant: { cx, base }, away }, x, y) => { const far = (x - cx) * away; return far > 14 && far < 190 && Math.abs(y - base + 12) < (far < 82 ? 20 : 46); };
function giantLands(toppler) {
  const { giant, away } = toppler, { kind, cx, base, zone } = giant, double = story.ending === "gaertner" ? 2 : 1, leaves = GIANT_LEAVES[kind].slice(1, 5).map(key => COLORS[key] ?? key);
  shakeScreen(20); sound("thud", null, 1.3); sound("break", giantHeart(giant), 1.4); makeNoise(60); freeze = Math.max(freeze, 5);
  for (let i = 0; i < 16; i++) burst(cx + away * (20 + i * 10.5), base - 12 + (Math.random() - 0.5) * (i > 6 ? 70 : 20), 4 + Math.random() * 20, i > 5 ? leaves : ["#8a5c38", "#66412a", "#b8a888"], 9, 1.9);
  let crushed = 0; for (let y = Math.floor((base - 62) / TILE); y <= Math.floor((base + 40) / TILE); y++) for (let i = 1; i < 13; i++) { const x = Math.floor((cx + away * i * TILE) / TILE), tile = tileAt(x, y); if (tile.kind in TREES && !tile.giant && crushed < 9 && underTrunk(toppler, x * TILE + 8, y * TILE + 10)) { crushed++; fellTree({ ...harvestAt(x, y), struck: true }, x * TILE + 8, (y + 1) * TILE - 6); } }
  for (const foe of foes) if (!foe.gone && !foe.boss && !foe.phantom && underTrunk(toppler, foe.x, foe.y)) foe.hurt(40 + zone * 70, away * 4, 0, {});
  const [hx, hy] = feet(); if (underTrunk(toppler, hx, hy)) hurtHero(3.5 + zone * 1.5, cx, hy, { pierce: true, push: 6, stun: 24, cause: giant.name });
  for (let i = 0; i < 9; i++) dropItem(kind + "holz", 3 * double, cx + away * (30 + i * 17), base - 8 + (Math.random() - 0.5) * 26, { vx: away * 0.2 });
  for (let i = 0; i < 3; i++) { dropItem("stick", 3, cx + away * (90 + i * 30), base - 12 + (Math.random() - 0.5) * 50); dropItem("samen", 1, cx + away * (100 + i * 24), base - 12 + (Math.random() - 0.5) * 50); } dropItem("kohle", 4, cx + away * 50, base - 4);
  save();
}

// WER HERAUSKLETTERT. Gebaut wie die Hüter, aber jeder gehört zu seinem Baum
const GROWN_FOES = {
  lindrel: { name: "Die Eingewachsene", words: "Elf Jahre hat sie von innen geklopft. Jetzt ist sie sauer.", last: "Sie sagt Danke und wird wieder zu Holz.", hp: 120, power: 1.9, speed: 0.46, r: 12, tall: 78, colors: ["#8a5c38", "#66412a", "#5c7c44"], moves: [
    { type: "swipe", from: 0, to: 50, wind: 38, time: 18, rest: 42, range: 54, angle: 84, push: 4 },
    { type: "marks", from: 30, to: 320, wind: 30, time: 72, rest: 44, kind: "root", count: 4, every: 17, delay: 48, pattern: "follow" },
    { type: "shriek", from: 0, to: 96, wind: 50, time: 30, rest: 60, radius: 88, stun: 24 },
    { type: "summon", from: 0, to: 320, wind: 40, time: 24, rest: 30, foe: "wurzling", count: 1, most: 2 },
    { type: "marks", phase: 2, from: 0, to: 320, wind: 40, time: 52, rest: 60, kind: "root", count: 5, every: 10, delay: 40, pattern: "star", arms: 5 }] },
  eldgrey: { name: "Der Zähler", words: "„Viertausend! Und wer hat dich gerufen?“", last: "„Dann eben noch mal von vorn“, murmelt er und legt sich hin.", hp: 290, power: 2.7, speed: 0.5, r: 12, tall: 74, colors: ["#c8d0d8", "#97a2b0", "#4a4656"], moves: [
    { type: "swipe", from: 0, to: 50, wind: 34, time: 18, rest: 38, range: 56, angle: 84, push: 4.5 },
    { type: "count", from: 0, to: 320, wind: 40, time: 176, rest: 56, every: 18, delay: 34 },
    { type: "cast", from: 40, to: 320, wind: 34, time: 48, rest: 44, count: 5, spread: 0.24, speed: 1.7, kind: "mist" },
    { type: "summon", phase: 2, from: 0, to: 320, wind: 40, time: 24, rest: 30, foe: "aaskraehe", count: 1, most: 2 },
    { type: "rays", phase: 2, from: 0, to: 320, wind: 40, time: 100, rest: 60, arms: 2, every: 9, turn: 0.24, speed: 1.5, kind: "mist" }] },
  greyred: { name: "Der Blutende", words: "Er tropft und läuft genau auf dich zu.", last: "Er kippt um und ist still. Nur sein Herz klopft noch weiter.", hp: 620, power: 3.9, speed: 0.66, r: 14, tall: 82, colors: ["#c8323f", "#8c1f34", "#706c7a"], moves: [
    { type: "swipe", from: 0, to: 54, wind: 32, time: 18, rest: 36, range: 60, angle: 84, push: 5 },
    { type: "charge", from: 60, to: 240, wind: 36, time: 60, speed: 3.2, rest: 46, reach: 20 },
    { type: "cast", from: 30, to: 320, wind: 32, time: 44, rest: 40, count: 5, spread: 0.26, speed: 2, kind: "blood" },
    { type: "marks", from: 0, to: 320, wind: 34, time: 78, rest: 40, kind: "blood", count: 7, every: 11, delay: 42, pattern: "follow" },
    { type: "rays", phase: 2, from: 0, to: 320, wind: 40, time: 110, rest: 60, arms: 3, every: 10, turn: 0.21, speed: 1.6, kind: "blood" }] },
  aurgrey: { name: "Der Erste", words: "Der erste Baum war ein Mensch, der nicht mehr aufstehen wollte.", last: "„Danke“, sagen alle Gesichter durcheinander.", hp: 1250, power: 5.2, speed: 0.6, r: 15, tall: 82, colors: ["#332d3c", "#e0a834", "#4a4254"], moves: [
    { type: "swipe", from: 0, to: 58, wind: 30, time: 18, rest: 34, range: 64, angle: 88, push: 5 },
    { type: "marks", from: 30, to: 320, wind: 26, time: 70, rest: 36, kind: "root", count: 9, every: 6, delay: 32, pattern: "line" },
    { type: "cast", from: 20, to: 320, wind: 28, time: 42, rest: 34, count: 5, spread: 0.28, speed: 2.2 },
    { type: "summon", from: 0, to: 320, wind: 40, time: 24, rest: 24, foe: "astlaeufer", count: 1, most: 1 },
    { type: "marks", phase: 2, from: 0, to: 320, wind: 34, time: 96, rest: 44, kind: "sun", count: 15, every: 6, delay: 44, pattern: "rain" },
    { type: "rays", phase: 2, from: 0, to: 320, wind: 36, time: 120, rest: 50, arms: 4, every: 11, turn: 0.17, speed: 1.6 }] },
};
for (const [kind, foe] of Object.entries(GROWN_FOES)) { Object.assign(foe, { id: GROWN[kind], weight: 9, cause: foe.name, sight: 74 }); BOSS_TONES[GROWN[kind]] = { "*": GIANT_EYES[kind] }; }
MOVES.count = (foe, move, t) => { // er zählt weiter, und mit jeder Zahl schlägt er einmal öfter zu
  if (t === 1) { foe.counted = (foe.counted ?? 0) + 1; murmur(`4 ${String(foe.counted).padStart(3, "0")}`, foe.x, foe.y - 88); sound("mumble", foe, 1.3); }
  const count = Math.min(9, 2 + foe.counted); if (t % move.every !== 1 || t > move.every * count) return;
  const [hx, hy] = feet(); addMark(foe, hx, hy, { kind: "stone", delay: move.delay, power: foe.power * 0.8 }); if (t > move.every * (count - 1)) foe.t = Math.max(foe.t, move.time - 20);
};
function watchGiants() { // steht noch jemand am Stumpf?
  for (const giant of giantsAround(hero.x + 8, hero.y + 11, 15 * TILE)) {
    if (giantState(giant) !== 1 || foes.some(foe => foe.ruin === giant && foe.boss && !foe.gone)) continue;
    const fresh = giant.fellAt !== undefined && clock - giant.fellAt < 1200; if (fresh && clock - giant.fellAt < TREMBLE + TOPPLE + 90) continue;
    const kind = GROWN_FOES[giant.kind], [x, y] = giant.guard, foe = spawnFoe(kind.id, x * TILE + 8, y * TILE + 12, { boss: kind, level: giant.zone, state: fresh ? "rise" : "sleep", ruin: giant }); Object.assign(foe, { phase: 1, dir: 1, z: 0 }); giant.fellAt = undefined;
    if (fresh) { sound("dig", foe, 1.6); shakeScreen(5); burst(foe.x, foe.y - 14, 6, ["#6c584a", "#45384a", ...kind.colors], 24, 1.5); if (loudScares()) sound("scare", null, 0.6); }
  }
}
function grownFalls(foe) { // erlöst
  const { kind, ruin: giant, level, x, y } = foe;
  felledGiants.set(giant.id, 2);
  for (const one of foes) if (one.ruin === giant && one !== foe && !one.gone) { one.gone = true; fades.push({ image: foePose(one).image, x: one.x, y: one.y, t: 0 }); }
  marks = []; bolts = []; freeze = 12; shakeScreen(12); sound("bossfall"); for (let i = 0; i < 5; i++) burst(x + (Math.random() - 0.5) * 26, y - Math.random() * 70, 6, kind.colors, 12, 1.7);
  const drop = (id, count) => dropItem(id, count, x, y, { vx: (Math.random() - 0.5) * 1.8, vy: (Math.random() - 0.5) * 1.8 });
  drop(HEART_OF[giant.kind], 1); drop("zahn", 3 + level * 2 + Math.floor(Math.random() * 3)); drop("funke", 3); drop(HERE.barren[level], 2 + Math.floor(Math.random() * 3));
  calmMind(30); cue(80, () => announce(kind.last, 5200)); cue(420, () => hint("treeheart", "Da liegt ein Herz, und es klopft noch. Pflanz es bei dir zu Hause ein.", 6500)); writeSave();
}

// In der Nähe eines Riesen
const COUNT_WORDS = ["WIR", "SIND", "ALLE", "NOCH", "HIER", "DRIN"];
function giantMood(giant) { // jeder macht sich auf seine Art bemerkbar
  const { kind } = giant, at = giantHeart(giant), far = heroFrom(at), behind = !facing(at, 0.15);
  if (giant.open === undefined) giant.open = false;
  if (far > 170) { giant.open = false; return; }
  if (behind && !giant.open && !giant.look) giant.look = clock + 70; if (!behind) { giant.look = 0; if (giant.open) { giant.open = false; if (far < 130) hint("giantLook", "Der hatte doch eben noch die Augen auf?", 3200); } } else if (giant.look && clock > giant.look) { giant.open = true; giant.look = 0; } // die Augen gehen nur auf, wenn du wegsiehst
  hint("giant" + kind, { lindrel: "Ein Baumriese! Uralt, und wenn du genau hinhörst, atmet er.", eldgrey: "Ein Baumriese! Im Holz steckt ein alter Mann und zählt.", greyred: "Ein Baumriese! Da drin schlägt doch etwas.", aurgrey: "Ein Baumriese! Die Rinde ist voller Gesichter." }[kind], 5200);
  if (clock < (giant.nextCall ?? 0) || fighting() || panel) return;
  if (kind === "lindrel") { giant.nextCall = clock + 60 * (13 + Math.random() * 8); morse("···–––···", at, "tock", 1); cue(200, () => { if (!giantDown(giant)) hint("giantKnock", "Da klopft einer im Baum!", 3600); }); }
  else if (kind === "eldgrey") { giant.nextCall = clock + 60 * 4; giant.count = (giant.count ?? 3900 + Math.floor(mix(giant.x, giant.y, 7) * 60)) + 1; if (giant.count > 3999) giant.count = 3900; murmur(String(giant.count).replace(/^(\d)/, "$1 "), at.x, at.y - 30); sound("mumble", at, 0.5); }
  else if (kind === "greyred") { giant.nextCall = clock + 64; sound("heartbeat", at, 1.2); }
  else { giant.nextCall = clock + 60 * (3 + Math.random() * 2); giant.count = ((giant.count ?? -1) + 1) % COUNT_WORDS.length; murmur(COUNT_WORDS[giant.count], at.x + (Math.random() - 0.5) * 60, at.y - 40 + (Math.random() - 0.5) * 50); sound("whisper", at, 1.1); }
}
function lookStump(giant) { const { stump } = GIANT_TALK[giant.kind]; giant.read = ((giant.read ?? -1) + 1) % stump.length; toast(stump[giant.read], 3600); }
function updateGiants() {
  for (const toppler of topplers) {
    const { giant } = toppler, t = ++toppler.t; if (t < TREMBLE && t % 16 === 1) { shakeScreen(4); sound("creak", giantHeart(giant), 1.6); burst(giant.cx + (Math.random() - 0.5) * 120, giant.base - 60, 70, GIANT_LEAVES[giant.kind].slice(1, 5).map(key => COLORS[key] ?? key), 9, 0.9); }
    if (t === TREMBLE + TOPPLE) giantLands(toppler);
  }
  topplers = topplers.filter(({ t }) => t < TREMBLE + TOPPLE + 76);
  if (clock % 6 || inside || vitals.dead) return;
  for (const giant of giantsAround(hero.x + 8, hero.y + 11, 260)) if (!giantDown(giant)) giantMood(giant);
  if (clock % 12 === 0) watchGiants();
}
function giantMarks() { // auf der Karte
  const list = []; for (const id of explored.keys()) { const giant = giantField(...id.split(",").map(Number)); if (!giant || !seenTile(giant.x + 1, giant.y)) continue; const state = giantState(giant); list.push({ icon: state ? "stump" : "giant", x: giant.x + 1.5, y: giant.y + 0.5, name: state === 1 ? `Stumpf. Dort wartet ${GROWN_FOES[giant.kind].name}` : state ? "Riesenstumpf" : giant.name }); }
  return list;
}
function giantRumour(tx, ty) { // Gerücht über einen Riesen, den du noch nicht gefällt hast
  const list = giantsAround(tx * TILE, ty * TILE, 150 * TILE).filter(giant => !giantDown(giant)).map(giant => ({ giant, dx: giant.x - tx, dy: giant.y - ty })).filter(({ dx, dy }) => Math.hypot(dx, dy) > 14).sort((a, b) => Math.hypot(a.dx, a.dy) - Math.hypot(b.dx, b.dy)), one = list[Math.floor(Math.random() * Math.min(3, list.length))];
  return one ? `Gut ${Math.round(Math.hypot(one.dx, one.dy) / 5) * 5} Schritte im ${directionOf(one.dx, one.dy)} steht ein Baum, so dick wie ein Haus. Mit Gesicht, sagen sie.` : null;
}
