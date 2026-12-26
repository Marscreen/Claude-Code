// KLAPPER: Hufspuren im Wald führen zu einem Pferd aus Knochen. Es ist schreckhaft, verfressen und wirft einen erst mal ab.
// Danach trägt es dich doppelt so schnell durch den Wald, springt von allein über alles, was niedrig genug ist, und kommt, wenn du pfeifst.
const NAG_FOOD = ["beere", "augenruebe", "zahnmais", "blutkuerbis", "fluesterkohl", "fingerwurz", "mushroom"], NAG_BONES = 7, NAG_BAG = 8, NAG_RISE = 60 * 22, NAG_TROT = 1.25, NAG_GALLOP = 2.05;
const freshNag = () => ({ mode: "away", tame: false, trust: 0, falls: 0, tries: 0, x: 0, y: 0, dir: "right", bones: NAG_BONES, next: 0, until: 0, wait: false, gear: { cloth: null, bag: null, lamp: false }, t: 0, fear: 0, path: null, pose: "stand" });
let nag = freshNag(), riding = null, rodeo = null, nagTrail = null; // Klapper, wie man gerade reitet, der Zureit-Versuch, die Spur
const freshRide = () => ({ v: 1, phase: 0, out: [hero.x, hero.y] });
Object.assign(SOUNDS, {
  huf: [0.3, 0.12, () => [thump(chance(170, 210), 70, 0.07, 1), rush(chance(1300, 1900), 700, 0.03, 0.5)]],
  klappern: [0.42, 0.25, () => series(8, i => [rush(chance(1700, 3100), chance(900, 1500), 0.022, chance(0.4, 1), { q: 5, at: i * 0.045 + chance(0, 0.02) })])],
  wiehern: [0.5, 0.5, () => [sing("sawtooth", chance(930, 1040), 430, 0.95, 0.3, { cut: 2300, trem: [17, 0.75], attack: 0.04 }), sing("square", 1470, 640, 0.8, 0.07, { cut: 2600, trem: [17, 0.8], attack: 0.05 }), ...series(9, i => [rush(chance(1700, 2900), 1200, 0.02, 0.45, { q: 5, at: 0.1 + i * 0.085 })])]],
  schnauben: [0.38, 0.15, rush(620, 190, 0.34, 1.1, { q: 0.8, trem: [31, 0.6] }), rush(1800, 700, 0.16, 0.35, { at: 0.03 })],
  pfiff: [0.42, 0.7, sing("sine", 1250, 2250, 0.17, 0.6, { attack: 0.02 }), sing("sine", 2250, 1650, 0.34, 0.6, { at: 0.19, attack: 0.02, vib: [7, 26] })],
});

// WEGE für vier Hufe: A* über freie Kacheln. Gibt den Weg zurück, notfalls bis zur nächsten Stelle, die noch ging
const hoofFree = (x, y) => !isSolid(x, y) && !tileAt(x, y).ruin && !roomAt(x, y) && !wayAt(x, y);
function hoofWay(x0, y0, x1, y1, most = 900, free = hoofFree) {
  const open = [[Math.hypot(x1 - x0, y1 - y0), x0, y0]], from = new Map([[x0 + "," + y0, null]]), cost = new Map([[x0 + "," + y0, 0]]); let best = [Infinity, x0, y0];
  for (let n = 0; n < most && open.length; n++) {
    let at = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[at][0]) at = i; const [, x, y] = open[at]; open[at] = open.at(-1); open.pop();
    const rest = Math.hypot(x1 - x, y1 - y); if (rest < best[0]) best = [rest, x, y]; if (rest < 1) break; const here = cost.get(x + "," + y);
    for (const [dx, dy] of RUG_SIDES) {
      const i = x + dx, j = y + dy, key = i + "," + j, sum = here + (dx && dy ? 1.42 : 1); if ((cost.get(key) ?? Infinity) <= sum || !free(i, j) || dx && dy && (!free(x + dx, y) || !free(x, y + dy))) continue;
      cost.set(key, sum); from.set(key, [x, y]); open.push([sum + Math.hypot(x1 - i, y1 - j) * 1.08, i, j]);
    }
  }
  const path = []; for (let at = best.slice(1); at; at = from.get(at.join())) path.unshift(at); return path;
}
const nagFar = () => { const [fx, fy] = feet(); return Math.hypot(nag.x + 8 - fx, nag.y + 12 - fy); }, nagSpot = () => ({ x: nag.x + 8, y: nag.y + 12 }), nagTile = () => [Math.floor((nag.x + 8) / TILE), Math.floor((nag.y + 11) / TILE)];
function trotAlong(speed) { // läuft seinen Weg ab. true = angekommen
  const next = nag.path?.[0]; if (!next) { nag.path = null; return true; } const dx = next[0] * TILE - nag.x, dy = next[1] * TILE - nag.y, d = Math.hypot(dx, dy); if (d < speed + 0.5) { nag.path.shift(); return !nag.path.length; }
  nag.x += dx / d * speed; nag.y += dy / d * speed; if (Math.abs(dx) > 5 || Math.abs(dx) >= Math.abs(dy)) nag.dir = dx < 0 ? "left" : "right"; else nag.dir = dy < 0 ? "up" : "down"; nag.phase = (nag.phase ?? 0) + speed; nag.pose = speed > 1.5 ? "run" : "walk";
  if (Math.floor(nag.phase / 17) !== Math.floor((nag.phase - speed) / 17) && nagFar() < 300) sound("huf", nagSpot(), 0.7); if (nag.pose === "run" && clock % 7 === 0) burst(nag.x + 8, nag.y + 14, 1, ["#988068", "#6c584a"], 2, 0.6); return false;
}

// DIE SPUR
const crowded = (x, y) => { let n = 0; for (let j = -1; j <= 4; j++) for (let i = -3; i <= 3; i++) if (isSolid(x + i, y + j)) n += j > 0 && Math.abs(i) < 3 ? 2 : 1; return n; }; // im Dickicht würde man es nicht sehen
function startTrail() {
  const [fx, fy] = feet().map(v => Math.floor(v / TILE)); if (!hoofFree(fx, fy)) return false;
  for (let n = 0, a = Math.random() * 6.28; n < 5; n++, a += 1.3) {
    const path = hoofWay(fx, fy, Math.round(fx + Math.cos(a) * 34), Math.round(fy + Math.sin(a) * 34), 1100); if (path.length < 24) continue; let best = [9, 0]; for (let i = path.length - 1; i > 19; i--) { const much = crowded(...path[i]); if (much < best[0] && !landAt(...path[i]) && !nearHome(...path[i])) best = [much, i]; }
    if (!best[1]) continue; path.length = best[1] + 1; const [x, y] = path.at(-1); nagTrail = { path, bone: 7, seen: false }; Object.assign(nag, { mode: "wild", x: x * TILE, y: y * TILE, fear: 0, t: 0, pose: "graze", dir: x < fx ? "right" : "left" }); return true;
  } return false;
}
function stepTrail() {
  const { path } = nagTrail, [fx, fy] = feet(); if (clock % 20) return; let near = Infinity; path.forEach(([x, y], i) => { if (i > 3) near = Math.min(near, Math.hypot(x * TILE + 8 - fx, y * TILE + 8 - fy)); });
  if (!nagTrail.seen && near < 80 && !panel) { nagTrail.seen = true; sound("klappern", { x: path[8][0] * TILE, y: path[8][1] * TILE }, 0.7); announce(nag.trust || nag.falls ? "Da sind wieder diese Hufspuren." : "Hufspuren. Daneben liegt eine Rippe. Wer verliert denn beim Laufen eine Rippe?", 4600); }
  if (nagTrail.bone < path.length - 6) { const [x, y] = path[nagTrail.bone]; if (Math.hypot(x * TILE - fx, y * TILE - fy) < 170) { dropItem("knochen", 1, x * TILE + 12, y * TILE + 12); nagTrail.bone += 13; } }
  if (nagFar() < 330 && clock % 240 === 0) sound("klappern", nagSpot(), 0.6);
  nagTrail.lost = near > 26 * TILE && nagFar() > 26 * TILE ? (nagTrail.lost ?? 0) + 1 : 0; if (nagTrail.lost > 60 * 5) { nagTrail = null; nag.mode = "away"; nag.next = clock + MINUTE * 5; } // zu weit weg, die Spur verweht
}
function stepWildNag(input) {
  const d = nagFar(), offer = NAG_FOOD.includes(slots[selected]?.id), busy = !!roll || !!swing, slow = guarding() || charging(); nag.t++;
  if (nag.mode === "flee") { if (trotAlong(3.1)) { Object.assign(nag, { mode: "wild", fear: 20, t: 0, pose: "look" }); } return; }
  if (d > 190) { nag.fear = Math.max(0, nag.fear - 1); nag.pose = nag.t % 420 < 300 ? "graze" : "stand"; return; }
  if (!nag.met) { nag.met = true; hint("klapper", "Ein Pferd, an dem alles fehlt außer den Knochen. Geh nur ein paar Schritte am Stück und bleib stehen, wenn es dich ansieht. Beeren in der Hand helfen.", 7600, { now: true }); }
  const tired = 1 - Math.min(0.55, nag.falls * 0.12 + nag.trust * 0.2), rate = busy ? 3.4 : hero.moving ? (slow ? 0.14 : 1.05 + (190 - d) / 190) : -0.72; nag.fear = Math.max(0, nag.fear + rate * (rate > 0 ? tired * (offer ? 0.6 : 1) : 1));
  const [fx, fy] = feet(); if (!nag.path) nag.dir = fx < nag.x + 8 ? "left" : "right"; const before = nag.pose; nag.pose = nag.fear > 26 || d < 50 ? "look" : nag.t % 300 < 200 ? "graze" : "stand"; if (nag.pose === "look" && before === "graze") sound("schnauben", nagSpot(), 0.8);
  if (nag.fear >= 100) { fleeNag(); return; }
  if (!hero.moving && !busy && nag.fear < 30 && d > (offer ? 19 : 62) && (offer || nag.trust)) { if (!nag.path || clock % 60 === 0) nag.path = hoofWay(...nagTile(), Math.floor(fx / TILE), Math.floor(fy / TILE), 200).slice(1); if (nag.path.length) trotAlong(0.62); } else nag.path = null;
}
function trailComes() { // irgendwann, wenn gerade nichts anderes los ist
  nag.next ||= clock + MINUTE * (clock > MINUTE * 30 ? 3 : 9); if (clock < nag.next || clock % 90 || story.step < 3 || inside || heroRoom || landHere || kehrHere() || siege || moonUp() || wakeful() || sailing || fighting()) return; if (!startTrail()) nag.next = clock + 60 * 20;
}
const GONE_WORDS = ["Weg ist es. Man hört es noch eine ganze Weile klappern.", "Zu schnell. Die Spuren gehen weiter, immerhin.", "Es ist schon wieder abgehauen. Einen Knochen hat es dir dagelassen."];
function fleeNag() {
  const [x, y] = nagTile(), [fx, fy] = feet(), a0 = Math.atan2(nag.y - fy, nag.x - fx); let path = [];
  for (const turn of [0, 0.6, -0.6, 1.3, -1.3, 2.2]) { const way = hoofWay(x, y, Math.round(x + Math.cos(a0 + turn) * 17), Math.round(y + Math.sin(a0 + turn) * 17), 500); if (way.length > path.length) path = way; if (path.length > 12) break; }
  sound("wiehern", nagSpot()); dropItem("knochen", 1, nag.x + 8, nag.y + 13); nag.falls++; if (path.length < 6) { nag.fear = 60; return; } Object.assign(nag, { mode: "flee", path }); if (nagTrail) nagTrail.path = path.map(tile => [...tile]); toast(pickOne(GONE_WORDS), 2800);
}
const FED_WORDS = [["Er kaut sehr gründlich. Dann fällt unten alles wieder raus.", "Es scheint ihm trotzdem geschmeckt zu haben."], ["Er legt dir den Schädel auf die Schulter. Der ist schwerer, als er aussieht.", "Ich glaube, jetzt darfst du aufsteigen. Versuchen kann man es ja."]];
function feedNag() {
  const id = NAG_FOOD.includes(slots[selected]?.id) ? slots[selected].id : NAG_FOOD.find(one => countItem(one)); if (!id) { toast("Es schnuppert an deiner leeren Hand und schaut beleidigt weg. Beeren wären gut.", 2800); sound("schnauben", nagSpot()); return; }
  takeItems(id, 1); inventoryChanged(); sound("eat"); cue(50, () => { for (let i = 0; i < 7; i++) burst(nag.x + 8, nag.y + 9, 3, ["#c8323f", "#5f8448", "#d0b070"], 1, 0.6); }); nag.fear = 0; const words = FED_WORDS[nag.trust]; nag.trust++; cue(70, () => { sound("schnauben", nagSpot(), 0.7); ask("Ein Pferd, so ungefähr", words, ["Braves Pferd"]); }); save();
}

// ZUREITEN: Es steigt oder es buckelt, und du hältst dagegen
function startRodeo() { hopTo(nag.x, nag.y - 1, () => { riding = freshRide(); rodeo = { t: 0, grip: 72, side: Math.random() < 0.5 ? -1 : 1, turn: 70, from: 0, time: Math.max(300, 520 - nag.tries * 60) }; nag.dir = "right"; hero.dir = "right"; sound("wiehern", nagSpot()); hint("rodeo", "Halt dagegen! Zieh immer dahin, wohin der Pfeil zeigt.", 3600, { now: true }); }); }
function stepRodeo(input) {
  const r = rodeo, pull = Math.sign(input.x), fresh = r.t - r.from < 20; r.t++; hero.dir = nag.dir = "right"; hero.moving = false; nag.x = hero.x; nag.y = hero.y;
  if (r.t >= r.turn) { r.side = Math.random() < 0.75 ? -r.side : r.side; r.from = r.t; r.turn = r.t + 44 + Math.random() * 26; sound("huf", null, 1.6); sound("klappern", null, 0.7); shakeScreen(3); burst(hero.x + 8 + r.side * 12, hero.y + 14, 1, ["#988068", "#6c584a"], 7, 0.9); }
  r.grip = Math.min(100, r.grip + (pull === -r.side ? 0.55 : fresh ? 0 : pull === r.side ? -1.5 : -0.95)); if (r.grip <= 0) { thrownOff(r.side); return; }
  if (r.t > r.time) { rodeo = null; Object.assign(nag, { tame: true, mode: "stay", fear: 0, trust: 3 }); nagTrail = null; sound("chime"); sound("schnauben"); dropItem("zahn", 1, hero.x + 20, hero.y + 12); calmMind(20); writeSave(); cue(30, () => ask("Klapper", ["Er bleibt stehen und schnaubt. Unten fällt ein Zahn raus.", "Das war wohl ein Ja. Weil er bei jedem Schritt klappert, heißt er ab jetzt Klapper."], ["Hallo, Klapper", () => hint("ritt", "Lauf los, dann läuft er. Hat er Schwung, springt er von allein über Steine, Zäune und Bäche. Mit der Pferdetaste oben steigst du ab, und später pfeifst du ihn damit her.", 8200, { now: true })])); }
}
const THROWN_WORDS = ["Du liegst im Gras. Er guckt zu dir runter und kaut.", "Fast. Er ist sogar ein bisschen außer Atem, und das ganz ohne Lunge.", "Autsch. Er wartet schon, ob du es noch mal versuchst.", "Das Gras kennst du ja inzwischen. Gleich noch mal."];
function thrownOff(side) {
  rodeo = null; riding = null; nag.tries++; Object.assign(nag, { mode: "wild", fear: 0, t: 0 }); sound("wiehern", nagSpot()); sound("thud", null, 0.7); shakeScreen(6); const at = [[side * 34, 6], [side * 26, 14], [-side * 30, 8], [0, 26], [0, -24]].map(([dx, dy]) => [hero.x + dx, hero.y + dy]).find(([x, y]) => !blocked(x, y));
  const down = () => { vitals.stun = 34; burst(hero.x + 8, hero.y + 14, 1, ["#988068", "#6c584a", "#5f8448"], 10, 1); toast(THROWN_WORDS[Math.min(nag.tries, THROWN_WORDS.length) - 1], 3000); }; if (at) hopTo(...at, down); else down();
}

// REITEN
function mountNag() {
  if (riding || hopping || vitals.dead || travel || sailing || seat || roll) return; if (heroRoom || inside) { toast("Hier drin wird nicht geritten.", 1400); return; } if (building) stopBuilding(); if (placing) stopPlacing(); if (nag.mode === "heap") { toast("Er sucht noch sein linkes Vorderbein.", 1800); return; }
  nag.path = null; nag.mode = "stay"; hopTo(nag.x, nag.y, () => { riding = freshRide(); hero.dir = nag.dir; sound("klappern", null, 0.6); });
}
function getOff(quiet = false) { // quiet = ohne Sprung, weil gleich etwas anderes passiert
  if (!riding) return; riding = rodeo = null; Object.assign(nag, { x: hero.x, y: hero.y, dir: hero.dir, mode: nag.tame ? "stay" : "wild", path: null, t: 0, pose: "stand" }); if (quiet) return;
  const side = hero.dir === "up" || hero.dir === "down", at = (side ? [[17, 1], [-17, 1], [0, 15], [0, -13]] : [[0, 14], [0, -13], [19, 0], [-19, 0]]).map(([dx, dy]) => [hero.x + dx, hero.y + dy]).find(([x, y]) => !blocked(x, y)); if (at) { const { dir } = hero; hopTo(...at, () => { hero.dir = dir; }); }
}
const LOW_KINDS = new Set(["rock0", "log"]), LOW_OBJECTS = /^(bush|fence|rohrkolben|torfstapel|grave|grabhuegel|hay|barrel)/, LOW_THINGS = new Set(["zaun", "stachel", "barrikade", "grube", "pflanze", "lagerfeuer", "kiste", "stuhl", "vogelscheuche"]);
function lowTile(x, y) { // darüber kommt ein Pferd, das nur aus Knochen besteht, locker weg
  const tile = tileAt(x, y); if (tile.thing) return LOW_THINGS.has(tile.thing.id); if (tile.giant || tile.block || tile.part) return false; if (tile.ground === "water" && !tile.floor || tile.pit) return tile.object === null; return LOW_KINDS.has(tile.kind) || LOW_OBJECTS.test(tile.object ?? "");
}
function leapNag(dx, dy) { // Sprung in Laufrichtung, wenn dahinter Platz ist
  if (hopping || rodeo || (!dx && !dy)) return false; const n = Math.hypot(dx, dy); dx /= n; dy /= n; let over = false;
  for (let far = 4; far <= 66; far += 3) {
    const x = hero.x + dx * far, y = hero.y + dy * far; if (blocked(x, y)) { over = true; const left = Math.floor((x + BOX.x) / TILE), right = Math.ceil((x + BOX.x + BOX.w) / TILE) - 1, top = Math.floor((y + BOX.y) / TILE), bottom = Math.ceil((y + BOX.y + BOX.h) / TILE) - 1; for (let j = top; j <= bottom; j++) for (let i = left; i <= right; i++) if (isSolid(i, j) && !lowTile(i, j)) return false; }
    else if (over ? true : far > 38) { hopTo(x, y, () => { burst(hero.x + 8, hero.y + 14, 1, ["#988068", "#6c584a"], 8, 0.9); sound("huf", null, 1.5); sound("klappern", null, 0.4); makeNoise(4); }); hopping.time = Math.max(13, Math.min(27, far / 2.5)); hopping.high = 9 + far * 0.13; if (riding) riding.v = Math.max(riding.v, 1.7); sound("whoosh", null, 0.6); return true; }
  } return false;
}
PACES.push(() => riding ? riding.v * (guarding() ? 1.6 : 1) : 1);
function stepRide(input) {
  const r = riding; if (hopping) { nag.x = hero.x; nag.y = hero.y; r.phase += 2.6; return; }
  if (vitals.dead || inside || sailing || seat || sleeping || kehrHere() !== kehrseitig(...nagTile()) || Math.hypot(hero.x - nag.x, hero.y - nag.y) > 70) { riding = rodeo = null; nag.mode = nag.tame ? "stay" : "wild"; nag.path = null; return; }
  if (heroRoom) { getOff(true); [nag.x, nag.y] = r.out; toast("Klapper wartet draußen. Er passt nicht durch die Tür.", 2200); return; } r.out = [hero.x, hero.y];
  const stuck = Math.hypot(hero.x - nag.x, hero.y - nag.y) < 0.3, moving = hero.moving && !stuck, [dx, dy] = [input.x, input.y]; Object.assign(nag, { x: hero.x, y: hero.y, dir: hero.dir, mode: "ride" });
  const turned = moving && r.dx !== undefined && r.dx * dx + r.dy * dy < 0; if (moving) { r.dx = dx; r.dy = dy; } r.v = Math.max(1, Math.min(NAG_GALLOP + (moonUp() ? 0.15 : 0), r.v + (turned ? -0.45 : moving ? r.v < NAG_TROT ? 0.03 : 0.0125 : -0.07)));
  if (moving) { const was = r.phase; r.phase += r.v * 1.25; const beat = r.v > 1.6 ? 15 : 13; if (Math.floor(r.phase / beat) !== Math.floor(was / beat)) { sound("huf", null, r.v > 1.6 ? 1.1 : 0.7); if (r.v > 1.6) burst(hero.x + 8 - dx * 12, hero.y + 14, 1, ["#988068", "#6c584a"], 2, 0.6); } if (clock % 34 === 0) makeNoise(r.v > 1.6 ? 1.6 : 0.6); }
  if (r.way && r.look && hero.moving && !swing && !aim) hero.dir = r.look; if (r.v > 1.55) trample(r, dx, dy);
}
function nagHit() { if (rodeo) { thrownOff(rodeo.side); return; } nag.bones--; sound("klappern"); burst(hero.x + 8, hero.y + 8, 8, NAG_BONE, 5, 1); if (nag.bones <= 0) fallApart(); } // jeder Treffer kostet ihn einen Knochen
const clearRun = (dx, dy, far) => { for (let d = 4; d <= far; d += 4) if (blocked(hero.x + dx * d, hero.y + dy * d)) return false; return true; };
function guideNag(input) { // Du sagst die Richtung, den Weg um die Bäume herum sucht er sich selbst
  const r = riding; if (!r || rodeo) return input; const key = input.x + "," + input.y; if (!input.x && !input.y || r.wayFor !== key) { r.way = null; r.wayFor = key; } if (!input.x && !input.y) return input;
  const n = Math.hypot(input.x, input.y), dx = input.x / n, dy = input.y / n; if (r.way && clearRun(dx, dy, 44)) r.way = null;
  if (!r.way) {
    r.look = null; if (clearRun(dx, dy, 8 + r.v * 7)) return input; if (r.v > 1.5 && leapNag(dx, dy)) return { x: 0, y: 0 }; if (clock < (r.wayAt ?? 0)) return input; r.wayAt = clock + 12;
    const x = Math.floor((hero.x + 8) / TILE), y = Math.floor((hero.y + 11) / TILE); let tries = 0;
    search: for (const far of [7, 5, 9]) for (const side of [0, 1, -1, 2, -2, 4, -4]) {
      const i = Math.round(x + dx * far - dy * side), j = Math.round(y + dy * far + dx * side); if (!hoofFree(i, j)) continue; if (tries++ > 4) break search;
      const path = hoofWay(x, y, i, j, 130), [ex, ey] = path.at(-1); if (ex === i && ey === j && path.length < far * 2 + 5) { r.way = path; break search; }
    } if (!r.way) return input;
  }
  while (r.way.length && Math.hypot(r.way[0][0] * TILE - hero.x, r.way[0][1] * TILE - hero.y) < 5) r.way.shift(); if (!r.way.length) { r.way = null; return input; }
  let goal = 0; for (let i = Math.min(3, r.way.length - 1); i > 0; i--) { const gx = r.way[i][0] * TILE - hero.x, gy = r.way[i][1] * TILE - hero.y, d = Math.hypot(gx, gy); if (clearRun(gx / d, gy / d, d)) { goal = i; break; } } if (goal) r.way.splice(0, goal); // Kurven abkürzen
  const gx = r.way[0][0] * TILE - hero.x, gy = r.way[0][1] * TILE - hero.y, d = Math.hypot(gx, gy) || 1, both = Math.abs(gx) > 0.4 && Math.abs(gy) > 0.4 ? Math.SQRT2 : 1;
  if (Math.abs(gx) > Math.abs(gy) * 1.3) r.look = gx < 0 ? "left" : "right"; else if (Math.abs(gy) > Math.abs(gx) * 1.3) r.look = gy < 0 ? "up" : "down"; return { x: Math.abs(gx) > 0.4 ? gx / d * both : 0, y: Math.abs(gy) > 0.4 ? gy / d * both : 0 };
}
function trample(r, dx, dy) {
  const [fx, fy] = feet(); for (const foe of foes) if (!foe.gone && !foe.hidden && !foe.phantom && !(foe.trampled > clock) && foe.state !== "sleep" && Math.hypot(foe.x - fx - dx * 8, foe.y - fy - dy * 8) < foe.r + 11) {
    foe.trampled = clock + 46; hurtFoe(foe, 4 * LEVEL_HP[foe.level], dx * 5, dy * 5, { type: "trample" }); if (!foe.gone && !foe.boss && foe.kind.weight < 4) stunFoe(foe, 40); sound("thud", foe, 0.8); shakeScreen(3); r.v = Math.max(1.15, r.v - (foe.boss || foe.kind.weight >= 4 ? 0.8 : 0.22));
  }
}
function fallApart() {
  getOff(true); Object.assign(nag, { mode: "heap", until: clock + NAG_RISE, bones: NAG_BONES }); sound("shatter", null, 0.5); sound("klappern", null, 1.4); burst(nag.x + 8, nag.y + 8, 8, NAG_BONE, 22, 1.5); shakeScreen(5); vitals.safe = Math.max(vitals.safe, clock + 40); toast("Klapper ist auseinandergefallen. Das macht er manchmal. Er sammelt sich gleich wieder ein.", 3400);
}
// PFEIFEN: Er kommt aus dem Dunkeln angelaufen, egal wo er zuletzt stand
function whistle() {
  if (vitals.dead || travel || panel) return; if (riding) { if (!rodeo) getOff(); return; } if (inside || kehrHere()) { sound("pfiff", null, 0.7); toast(kehrHere() ? "Hier drüben antwortet nur das Echo, und das pfeift falsch." : "Drinnen hört er dich nicht.", 2000); return; }
  if (nag.mode === "heap") { sound("pfiff"); toast("Es klappert irgendwo. Er sucht noch sein linkes Vorderbein.", 2400); return; } if (nagFar() < 34) { mountNag(); return; } if (nag.mode === "come") return;
  sound("pfiff"); nag.wait = false; cue(26, () => { if (!comeHere(true)) toast("Er findet keinen Weg zu dir. Geh ein Stück ins Freie.", 2200); });
}
function comeHere(called) {
  if (inside || riding || nag.mode === "heap") return false; const [fx, fy] = feet().map(v => Math.floor(v / TILE)); let [x, y] = nagTile(), path = [];
  if (nagFar() < 420) { path = hoofWay(x, y, fx, fy, 700); const [ex, ey] = path.at(-1); if (Math.hypot(ex - fx, ey - fy) > 3) path = []; } if (!path.length && !called) return false;
  for (let n = 0, a = Math.atan2(y - fy, x - fx); !path.length && n < 7; n++, a += 0.9) { const way = hoofWay(fx, fy, Math.round(fx + Math.cos(a) * 13), Math.round(fy + Math.sin(a) * 13), 420); if (way.length > 8 || n > 4 && way.length > 3) path = way.reverse(); }
  if (path.length < 2) return nagFar() < 60; while (path.length > 1 && Math.hypot(path.at(-1)[0] - fx, path.at(-1)[1] - fy) < 1) path.pop(); if (called && nagFar() >= 420) { nag.x = path[0][0] * TILE; nag.y = path[0][1] * TILE; } Object.assign(nag, { mode: "come", path, called }); if (called) sound("wiehern", nagSpot(), 0.9); return true;
}
const STAY_POSES = ["stand", "graze", "graze", "stand", "look", "graze"];
function stepTameNag() {
  nag.t++; if (nag.bones < NAG_BONES && clock % (60 * 14) === 0) nag.bones++;
  if (nag.mode === "heap") { if (clock < nag.until) return; nag.mode = "stay"; nag.t = 0; sound("klappern", nagSpot(), 1.2); if (nagFar() < 260) toast("Klapper steht wieder. Das Vorderbein sitzt jetzt allerdings rechts.", 2600); return; }
  if (nag.mode === "come") { if (trotAlong(nag.called ? 3 : 1.5) || nagFar() < 20) { Object.assign(nag, { mode: "stay", path: null, t: 0, pose: "stand" }); if (nag.called) { sound("schnauben", nagSpot(), 0.7); hint("aufsteigen", "Da ist er. Noch mal die Pferdetaste, und du sitzt oben.", 3200, { now: true }); } } return; }
  nag.mode = "stay"; nag.pose = STAY_POSES[Math.floor(nag.t / 260) % STAY_POSES.length]; const d = nagFar();
  if (!nag.wait && !inside && !heroRoom && d > 130 && d < 560 && clock % 80 === 0 && !vitals.dead && !hopping && !sailing) comeHere(false); // er bleibt in deiner Nähe
  if (d < 90 && clock % 900 === 0 && Math.random() < 0.5) { sound("schnauben", nagSpot(), 0.6); const dog = theDog(); if (dog?.tame && Math.hypot(dog.x - nag.x, dog.y - nag.y) < 70 && Math.random() < 0.4) toast("Asche hat eine Rippe im Maul. Klapper hätte sie gern wieder.", 2800); }
}
STEPS.push(input => {
  if (rodeo) { if (vitals.dead) thrownOff(rodeo.side); else stepRodeo(input); return; } if (riding) { stepRide(input); return; } if (dream || telling) return; if (nag.tame) { stepTameNag(); return; }
  if (nag.mode === "away") { trailComes(); return; }
  if (nagTrail) stepTrail(); if (nag.mode === "away" || inside || kehrHere()) return; stepWildNag(input);
});

// ANFASSEN
const nagAhead = () => { const [fx, fy] = feet(), dx = nag.x + 8 - fx, dy = nag.y + 12 - fy, d = Math.hypot(dx, dy), [lookX, lookY] = FACING[hero.dir]; return d < 13 || (dx * lookX + dy * lookY) / d > 0.4; };
const nagAt = (x, y) => { const [nx, ny] = nagTile(), wide = nag.dir === "left" || nag.dir === "right" ? 1 : 0; return Math.abs(x - nx) <= wide && y <= ny && y >= ny - 2; };
NEARBY.push((x, y) => {
  if (riding || hopping || inside || nag.mode === "away" || nag.mode === "flee" || nagFar() > (x === undefined ? 27 : 44)) return null; const [nx, ny] = nagTile(); if (x !== undefined && !nagAt(x, y)) return null;
  if (x === undefined && !nagAhead()) return null; return { x: nx, y: ny, left: nx, top: ny, wide: 1, high: 1, icon: nag.tame || nag.trust > 1 ? "pferd" : NAG_FOOD.find(id => countItem(id)) ?? "hand", minor: nag.tame, use: () => useNag(x !== undefined) };
});
function useNag(tapped) { if (!nag.tame) { nag.trust < 2 ? feedNag() : startRodeo(); return; } tapped || nag.mode === "heap" ? askNag() : mountNag(); }
const NAG_WORDS = ["Der Wind zieht durch seine Rippen. Es klingt ein bisschen nach Blockflöte.", "Im Moos an seinem Hals wohnt eine Spinne. Die beiden verstehen sich.", "Er kaut auf nichts herum. Damit kann er sich stundenlang beschäftigen.", "Er stupst dich an. Ohne Nase tut das ganz schön weh.", "Einer der Hufe ist viel älter als die anderen drei.", "Wenn man ihn hinterm Ohr krault, fällt das Ohr ab. Er hebt es wieder auf."];
function askNag() {
  if (nag.mode === "heap") { ask("Klapper", "Ein Haufen Knochen. Der Schädel guckt dich an und wartet, dass du ihm hilfst. Du weißt nur nicht, wo was hingehört.", ["Er schafft das"]); return; } nag.told = ((nag.told ?? Math.floor(Math.random() * 6)) + 1) % NAG_WORDS.length; const { bag } = nag.gear;
  ask("Klapper", NAG_WORDS[nag.told], ["Aufsteigen", mountNag], ["Kraulen", () => { sound("schnauben"); if (clock > (nag.petted ?? 0) || nag.petted > clock + MINUTE * 9) { nag.petted = clock + MINUTE * 3; calmMind(14); toast("Er hält ganz still. Du auch.", 2000); } else toast("Er dreht den Kopf weg. Genug gekrault.", 1600); }], bag ? ["Satteltasche", openNagBag] : ["Ausstatten", askNagGear], bag ? ["Ausstatten", askNagGear] : [nag.wait ? "Komm mit" : "Warte hier", toggleNag], bag && [nag.wait ? "Komm mit" : "Warte hier", toggleNag]);
}
function toggleNag() { nag.wait = !nag.wait; toast(nag.wait ? "Er bleibt hier stehen. Pfeifen kannst du trotzdem nach ihm." : "Er trottet dir wieder hinterher.", 2200); save(); }
const openNagBag = () => { closePanel(); openPanel("inventory", { thing: { name: "Satteltasche", fixed: true }, items: nag.gear.bag, x: 0, y: 0 }); $("chestAway").hidden = true; sound("chest"); };
const NAG_GEAR = { bag: { name: "Satteltasche", needs: { fetzen: 6, knochen: 3 }, text: "Acht Fächer. Was da drin ist, bleibt dir auch, wenn du stirbst." }, lamp: { name: "Laterne", needs: { laterne: 1 }, text: "Hast du eine übrig? Im Brustkorb wäre noch Platz." }, cloth: { name: "Decke", needs: { fetzen: 2 }, text: "Dann sitzt du nicht mehr auf der blanken Wirbelsäule." } };
const priceWords = needs => Object.entries(needs).map(([id, n]) => `${n} ${n > 1 ? PLURAL[id] ?? ITEMS[id].name : ITEMS[id].name}`).join(" und ");
function askNagGear() {
  const { gear } = nag, open = Object.entries(NAG_GEAR).filter(([id]) => !gear[id]);
  ask("Klapper ausstatten", open.length ? open.map(([id, { name, needs, text }]) => `${name}${id === "lamp" ? "" : ", " + priceWords(needs)}: ${text}`) : "Mehr passt an ihn nicht dran. Er hat ja kaum etwas, woran man es festmachen könnte.",
    ...open.map(([id, { name, needs }]) => [name, () => { if (!hasAll(needs)) { toast(`Dafür brauchst du ${priceWords(needs)}.`, 2200); return; } takeAll(needs); gear[id] = id === "bag" ? Array(NAG_BAG).fill(null) : id === "cloth" ? "greyred" : true; sound("build"); inventoryChanged(); toast({ bag: "Die Tasche hängt. Ein bisschen schief, aber sie hängt.", lamp: "Jetzt leuchtet er von innen.", cloth: "Steht ihm. Noch mal antippen, und du suchst eine andere Farbe aus." }[id], 2600); save(); }]),
    gear.cloth && ["Andere Decke", () => { gear.cloth = WOODS[(WOODS.indexOf(gear.cloth) + 1) % WOODS.length]; sound("slot"); save(); askNagGear(); }], ["Fertig"]);
}

// ZEICHNEN
const nagArts = new Map();
function nagArt(key, make, mirror) { let image = nagArts.get(key); if (!image) nagArts.set(key, image = toImage(make().map(row => row.map(one => one === "*" ? NAG_HOLLOW : one)), { mirror })); return image; }
const nagLook = () => { const { cloth, bag, lamp } = nag.gear; return { cloth, bag: !!bag, lamp }; };
function nagFrame() { // Haltung und Bild, je nachdem was er tut
  if (rodeo) return [rodeo.side < 0 ? "rear" : "buck", (rodeo.t >> 3) & 1]; if (riding) return hopping ? ["run", hopping.t / hopping.time < 0.3 ? 1 : hopping.t / hopping.time < 0.8 ? 2 : 3] : hero.moving ? riding.v > 1.6 ? ["run", Math.floor(riding.phase / 15) & 3] : ["walk", Math.floor(riding.phase / 10) & 3] : ["stand", (clock >> 5) & 1];
  return nag.pose === "run" ? ["run", Math.floor(nag.phase / 15) & 3] : nag.pose === "walk" ? ["walk", Math.floor(nag.phase / 9) & 3] : [nag.pose, (clock >> 5) & 1];
}
function nagLayers(x, y, dir, [pose, n]) { // Bilder mit Platz: hinter und vor dem Reiter, dazu Sitz und Augen
  const gear = nagLook(), look = JSON.stringify(gear), side = dir === "left" || dir === "right" || pose === "rear" || pose === "buck", mirror = dir === "left";
  if (side) {
    const joints = NAG_POSES[pose](n), { hip, neck, head, turn } = joints, flip = v => mirror ? NAG_W - 1 - v : v, left = x + 8 - (mirror ? NAG_W - NAG_MID : NAG_MID), top = y + 16 - NAG_GROUND, sx = hip[0] + (neck[0] - hip[0]) * 0.44, sy = hip[1] + (neck[1] - hip[1]) * 0.44;
    return { back: [[nagArt(pose + n + mirror + look, () => paintNag(pose, n, gear), mirror), left, top]], front: [], seat: [left + flip(sx), top + sy - 2], eyes: [[left + flip(Math.round(head[0] + Math.cos(turn) * 2.6 + Math.sin(turn) * 0.6)), top + Math.round(head[1] + Math.sin(turn) * 2.6 - Math.cos(turn) * 0.6)]], lamp: [left + flip(sx + 3), top + sy + 7] };
  }
  const step = pose === "stand" || pose === "graze" || pose === "look" ? 0 : n, up = dir === "up", left = x + 8 - NAG_FM, top = y + 16 - NAG_GROUND, head = up ? 0 : pose === "graze" ? 14 : riding ? 11 : 8, paint = up ? paintNagBack : paintNagFront, key = (up ? "up" : "down") + step + look;
  return { back: [[nagArt(key + "b", () => paint(step, false, gear)), left, top]], front: [[nagArt(key + "f", () => paint(step, true, gear)), left, top + head]], seat: [left + NAG_FM, top + (up ? 28 : 24)], eyes: up ? [] : [[left + NAG_FM - 3, top + head + 21 + step % 2], [left + NAG_FM + 3, top + head + 21 + step % 2]], lamp: [left + NAG_FM, top + 36] };
}
let nagEyes = [];
const nagShade = (x, y, side) => { ctx.fillStyle = COLORS._; const wide = side ? 32 : 22, left = Math.round(x + 8 - wide / 2); ctx.fillRect(left + 3, y + 13, wide - 6, 1); ctx.fillRect(left, y + 14, wide, 2); ctx.fillRect(left + 3, y + 16, wide - 6, 1); }; // bleibt beim Sprung unten
const nagEyeTone = () => { const f = nag.tame ? 0 : nag.fear; return moonUp() ? "#ff5a48" : f > 70 ? "#ff6a40" : f > 26 ? "#ffd060" : NAG_GLOW; };
function drawNagAt(x, y, rider, ghost) {
  const { back, front, seat: at, eyes, lamp } = nagLayers(x, y, riding ? hero.dir : nag.dir, nagFrame()); for (const [image, left, top] of back) ctx.drawImage(image, Math.round(left), Math.round(top)); rider?.(at); for (const [image, left, top] of front) ctx.drawImage(image, Math.round(left), Math.round(top));
  if (ghost) return; for (const [ex, ey] of eyes) nagEyes.push([Math.round(ex), Math.round(ey)]); if (nag.gear.lamp) addLight("lamp", lamp[0] + camera.x, lamp[1] + camera.y);
}
function drawRider(x, y, ghost) { // Figur auf dem Pferd: Oberkörper hinter dem Bein, das man sieht. ghost = schimmert durch Baumkronen
  if (!ghost) nagShade(x, y, hero.dir === "left" || hero.dir === "right"); y -= hopping ? Math.sin(hopping.t / hopping.time * Math.PI) * (hopping.high ?? 9) : 0; const side = hero.dir === "left" || hero.dir === "right";
  drawNagAt(x, y, ([sx, sy]) => {
    const hx = Math.round(sx) - 8, hy = Math.round(sy) - 12 + (hero.moving && riding.v > 1.6 && !hopping ? [0, -1, 0, 0][Math.floor(riding.phase / 15) & 3] : 0); ctx.save(); ctx.beginPath(); ctx.rect(hx - 40, hy - 40, 96, 53); ctx.clip(); drawHero(hx, hy); ctx.restore();
    if (!side || vitals.dead) return; const lx = hx + 6; ctx.fillStyle = COLORS.k; ctx.fillRect(lx - 1, hy + 12, 5, 8); ctx.fillRect(lx - 1, hy + 18, 7, 4); ctx.fillStyle = heroTone("b"); ctx.fillRect(lx, hy + 12, 3, 6); ctx.fillStyle = heroTone("n"); ctx.fillRect(hero.dir === "left" ? lx - 2 : lx, hy + 18, 5, 2);
  }, ghost);
}
ROW_PAINTERS.push(() => {
  if (riding || inside || nag.mode === "away" || nag.mode === "ride") return; const x = Math.round(nag.x) - camera.x, y = Math.round(nag.y) - camera.y; if (x < -50 || y < -20 || x > viewW + 50 || y > viewH + 60) return;
  inRow(nag.y + 12, () => { if (nag.mode === "heap") { const n = nag.until - clock < 200 ? clock >> 3 & 1 : 0; ctx.drawImage(nagArt("heap" + n, () => paintNagHeap(n)), x + 8 - 21, y + 16 - 25); nagEyes.push([x + 8 - 21 + 21, y + 16 - 25 + 10 - n]); } else { nagShade(x, y, nag.dir === "left" || nag.dir === "right"); drawNagAt(x, y); } });
});
const hoofArts = {}, hoofArt = way => hoofArts[way.join()] ??= toImage(paintHoof(way).map(row => row.map(key => key === "n" ? "#efe4c8" : key)));
const trailSteps = function* () { const { path } = nagTrail; for (let i = 4; i < path.length - 1; i++) { const [x, y] = path[i], [nx, ny] = path[i + 1], left = x * TILE - camera.x, top = y * TILE - camera.y; if (left > -16 && top > -16 && left < viewW && top < viewH) yield [left, top, nx - x, ny - y, i]; } };
GROUND_PAINTERS.push(() => { if (!nagTrail || inside) return; ctx.globalAlpha = 0.5; for (const [left, top, dx, dy, i] of trailSteps()) { const way = Math.abs(dx) >= Math.abs(dy) && dx ? [Math.sign(dx), 0] : [0, Math.sign(dy) || 1], image = hoofArt(way), s = i % 2 ? 3 : -3; ctx.drawImage(image, left + 4 + (way[1] ? s : -3), top + 5 + (way[0] ? s : -3)); ctx.drawImage(image, left + 4 + (way[1] ? -s : 4), top + 5 + (way[0] ? -s : 4)); } ctx.globalAlpha = 1; });
OVER_PAINTERS.push(() => {
  if (nagTrail && !inside) for (const [left, top, , , i] of trailSteps()) { const glow = Math.max(0, Math.sin(clock / 26 - i * 0.55)); if (glow > 0.25) { ctx.fillStyle = `rgba(200, 245, 225, ${glow * 0.3})`; ctx.fillRect(left + 6, top + 7, 4, 2); ctx.fillRect(left + 7, top + 6, 2, 4); } } // ein Schimmer läuft in die Richtung, in die es ging
  if (nagEyes.length) { ctx.fillStyle = nagEyeTone(); for (const [x, y] of nagEyes) ctx.fillRect(x, y, 1, 1); ctx.globalAlpha = 0.28; for (const [x, y] of nagEyes) ctx.fillRect(x - 1, y - 1, 3, 3); ctx.globalAlpha = 1; nagEyes = []; }
  if (!nag.tame && nag.mode === "wild" && !riding && !inside && nag.fear > 26) { // so viel fehlt noch, bis es wegrennt
    const x = Math.round(nag.x + 8 - camera.x), y = Math.round(nag.y - camera.y) - 44, full = Math.round(Math.min(1, nag.fear / 100) * 7); ctx.fillStyle = COLORS.k; ctx.fillRect(x - 2, y - 1, 5, 9); ctx.fillRect(x - 2, y + 8, 5, 5); ctx.fillStyle = "#6c5a48"; ctx.fillRect(x - 1, y, 3, 7); ctx.fillStyle = nag.fear > 70 ? "#ff6a40" : "#ffd060"; ctx.fillRect(x - 1, y + 7 - full, 3, full); ctx.fillRect(x - 1, y + 9, 3, 3);
  }
  if (rodeo) { // Pfeil und Halt
    const x = Math.round(hero.x + 8 - camera.x), y = Math.round(hero.y - camera.y), way = -rodeo.side, push = Math.round(Math.abs(Math.sin(clock / 7)) * 4), ax = x + way * (34 + push); ctx.fillStyle = COLORS.k; for (let i = -1; i < 9; i++) ctx.fillRect(ax + way * i - (way < 0 ? 1 : 0), y - 10 - Math.max(0, 9 - i), 2, Math.max(0, 9 - i) * 2 + 2); ctx.fillStyle = "#ffd866"; for (let i = 0; i < 8; i++) ctx.fillRect(ax + way * i, y - 9 - (7 - i), 1, (7 - i) * 2 + 1);
    const wide = 44, full = Math.round(rodeo.grip / 100 * wide); ctx.fillStyle = COLORS.k; ctx.fillRect(x - wide / 2 - 1, y + 22, wide + 2, 6); ctx.fillStyle = "#3a2c28"; ctx.fillRect(x - wide / 2, y + 23, wide, 4); ctx.fillStyle = rodeo.grip < 30 ? "#e8503c" : "#7fb458"; ctx.fillRect(x - wide / 2, y + 23, full, 4); const done = Math.round(rodeo.t / rodeo.time * wide); ctx.fillStyle = "#ffd866"; ctx.fillRect(x - wide / 2 + Math.min(done, wide - 1), y + 21, 1, 8);
  }
});

// TASTE, KARTE, HILFE, SPIELSTAND
const horseButton = $("horse"); horseButton.addEventListener("click", () => { whistle(); horseButton.blur(); }); let shownHorse = "";
STEPS.push(() => { if (clock % 10) return; const state = nag.tame && !dream ? riding ? "absteigen" : "pferd" : ""; if (state === shownHorse) return; shownHorse = state; horseButton.hidden = !state; if (state) fillSlot(horseButton, state); });
MAP_ICONS.pferd = mapIcon(p => { ball(p, 4, 4, 2.6, 2.6, ["w", "e", "q"], 0); bone(p, 5, 5, 10, 8, 4, 3, ["w", "e", "q"]); p.put(5, 4, "k"); p.rect(2, 1, 1, 2, "T"); p.rect(4, 0, 1, 2, "T"); bone(p, 3, 6, 2, 11, 3, 4, ["w", "e", "q"]); });
WORLD_MARKS.push(() => nag.tame && !riding && nag.mode !== "away" ? [{ icon: "pferd", x: nag.x / TILE + 0.5, y: nag.y / TILE + 0.5, name: "Klapper" }] : []);
HELP.Klapper = [
  ["Das Pferd finden", "Irgendwann stößt du im Wald auf Hufspuren. Folge ihnen, der Schimmer läuft in die richtige Richtung. Am Ende grast ein Pferd aus Knochen. Bleib stehen, wenn es dich ansieht, und halte etwas zu fressen in der Hand. Mit gedrücktem Schild gehst du so langsam, dass es sich kaum erschreckt."],
  ["Reiten", "Je länger er läuft, desto schneller wird er. Im Galopp springt er über Steine, Büsche, Zäune, Gräben und schmale Bäche und rennt kleinere Monster um. Mit einem schnellen Wisch springt er sofort. Schlagen und schießen kannst du auch von oben."],
  ["Pfeifen", "Mit der Pferdetaste steigst du auf und ab. Ist er nicht in der Nähe, pfeifst du damit nach ihm. Wird er zu oft getroffen, fällt er auseinander. Nach einer halben Minute hat er sich wieder zusammengesucht."],
  ["Ausstatten", "Tipp ihn an, wenn du neben ihm stehst. Für ein paar Fetzen und Knochen bekommt er eine Satteltasche oder eine Decke, und in den Brustkorb passt eine Laterne."],
];
remember("klapper", () => { const { path, met, ...rest } = nag; return { ...rest, mode: nag.tame ? nag.mode === "heap" ? "heap" : "stay" : "away", next: nag.tame || nag.mode === "away" ? nag.next : clock + MINUTE * 2, ride: !!riding && !rodeo }; }, data => {
  nag = Object.assign(freshNag(), data, { gear: { ...freshNag().gear, ...data?.gear } }); riding = rodeo = nagTrail = null; nag.path = null; nag.fear = 0; nag.pose = "stand"; if (nag.ride && nag.tame) { nag.x = hero.x; nag.y = hero.y; riding = freshRide(); hopping = null; } delete nag.ride; shownHorse = "?";
});
