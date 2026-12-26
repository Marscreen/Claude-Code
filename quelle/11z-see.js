// SEEN, BOOT UND INSELN: ein Boot bauen, über das Wasser fahren, Inseln absuchen. Und unter dem Boot schwimmt etwas mit
Object.assign(HARVEST, { trauerweide: { tool: "axe", level: 1, hits: 8, crumbs: ["#7fb458", "#3c5c48", "#66412a"], loot: [["stick", 2, 4, 1], ["lindrelholz", 1, 2, 0.9]] } }); SWAY.trauerweide = 1; TALL.add("trauerweide");
RECIPES.push({ id: "boot", at: ["werkbank"], needs: { lindrelholz: 14, fetzen: 4 } }); PLURAL.boot = "e"; PLURAL.perle = "n"; BUYS.push(["perle", 1, 9]);
LOOT.seekiste = { rolls: 5, items: [["barren", 2, 4, 5], ["erz", 2, 5, 3], ["zahn", 4, 9, 4], ["knallschaedel", 1, 3, 2], ["verband", 1, 3, 2], ["perle", 1, 1, 1.6], ["kartenstueck", 1, 1, 1], ["fackel", 3, 6, 2]] };
Object.assign(FOE_TONES, { ertrunkener: { M: "#a8c4bc", c: "#7ea098", C: "#587a78", p: "#36504f", "*": "#2c3c4c" }, glotzkrabbe: { M: "#c86a58", c: "#a04840", C: "#74302f", p: "#4a1c22", "*": "#15121c" }, drunter: { M: "#5c8480", c: "#3f6466", C: "#2a484e", p: "#182c34", "*": "#ffd866" } });
Object.assign(FOES, {
  glotzkrabbe: { name: "Glotzkrabbe", hp: 11, power: 1.9, speed: 0.95, r: 9, tall: 20, weight: 2, sight: 46, still: true, colors: ["#c86a58", "#a04840", "#f0ece0"],
    moves: [{ type: "swipe", from: 0, to: 26, wind: 26, time: 14, rest: 40, range: 31, angle: 70 }], loot: [["fleisch", 1, 2, 0.8], ["zahn", 1, 3, 0.5], ["perle", 1, 1, 0.05]] },
  drunter: { name: "Das Drunter", cause: "Das Drunter", hp: 58, power: 2.7, speed: 0, r: 13, tall: 54, weight: 9, sight: 400, colors: ["#5c8480", "#3f6466", "#8c1f34"],
    moves: [{ type: "swipe", from: 0, to: 62, wind: 44, time: 17, rest: 56, range: 58, angle: 52 }], loot: [["perle", 1, 2, 1], ["fisch", 2, 4, 1], ["barren", 2, 4, 1], ["zahn", 7, 13, 1]] },
});
Object.assign(FOE_NOTES, { ertrunkener: "Steigt aus dem Wasser, wo Blasen kommen. Hängt manchmal auch an der Angel. Im Trockenen wird er nicht freundlicher.", glotzkrabbe: "Hockt als Stein auf den Inseln und bewacht Kisten. Läuft seitwärts, also ziel dahin, wo sie gleich ist.",
  drunter: "Schwimmt unter dem Boot mit. Wird das Wasser schwarz, dann weg da. Stößt es daneben, bleibt der Kopf eine Weile oben. Das ist deine Gelegenheit." });
Object.assign(VOICES, { glotzkrabbe: ["tock", 0.7], drunter: ["deep", 1] });
Object.assign(SOUNDS, {
  paddle: [0.42, 0.12, () => [rush(chance(520, 700), 1500, 0.2, 0.9, { attack: 0.06, q: 0.7 }), rush(1900, 700, 0.17, 0.45, { at: 0.12 }), sing("sine", chance(250, 330), 150, 0.08, 0.35, { at: 0.22 })]],
  deep: [0.7, 0.8, sing("sine", 60, 45, 2.1, 0.8, { attack: 0.5, vib: [2, 5] }), sing("triangle", 91, 62, 1.8, 0.35, { attack: 0.5, vib: [3, 6] }), rush(190, 90, 1.9, 0.5, { attack: 0.6, ...low })],
  surface: [0.8, 0.45, rush(420, 2100, 0.5, 1, { attack: 0.05, q: 0.6 }), thump(72, 32, 0.45, 0.8), sing("sawtooth", 124, 66, 0.9, 0.3, { cut: 620, trem: [19, 0.7], at: 0.08, attack: 0.08 })],
  horn: [0.6, 0.85, sing("sawtooth", 98, 97, 1.7, 0.5, { cut: 420, attack: 0.25 }), sing("sawtooth", 147, 146, 1.6, 0.25, { cut: 520, attack: 0.3 })],
});
const WATER_BITS = ["#a8c0e4", "#5c80a0", "#e4f0ff"], ripple = (x, y, size = 10, life = 28) => rings.push({ x, y, t: 0, size, life, slow: true, tint: "200, 220, 240" });

// BOOT: liegt im Wasser oder trägt die Figur. Beim Fahren stößt sie überall an, wo kein Wasser ist
const BOAT_HP = 3, BOAT_SPOT = [[-12, -2], [-5, -11]]; // Haltbarkeit, Lage der Bilder zur Figur (von der Seite, von vorn)
let boat = null, sailing = false, sail = null, hopping = null, waiting = 0; // { x, y, dir, hp, path }, sitzt man drin, Schwung, Sprung ins Boot oder an Land
const freshSail = () => ({ vx: 0, vy: 0, push: 0, stroke: 0, time: 0 }), sailable = (x, y) => x < FAR && openWater(x, y);
function afloatBlocked(x, y) {
  const left = Math.floor((x + BOX.x) / TILE), right = Math.ceil((x + BOX.x + BOX.w) / TILE) - 1, top = Math.floor((y + BOX.y) / TILE), bottom = Math.ceil((y + BOX.y + BOX.h) / TILE) - 1;
  for (let ty = top; ty <= bottom; ty++) for (let tx = left; tx <= right; tx++) if (!sailable(tx, ty)) return true;
  return false;
}
function waterFrom(x, y, most) { // zusammenhängendes Wasser ab hier, der Reihe nach: [x, y, von wo]
  const list = [[x, y, -1]], seen = new Set([x + "," + y]);
  for (let i = 0; i < list.length && list.length < most; i++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = list[i][0] + dx, ny = list[i][1] + dy, key = nx + "," + ny; if (!seen.has(key) && sailable(nx, ny)) { seen.add(key); list.push([nx, ny, i]); } }
  return list;
}
function hopTo(x, y, then, swim = false) { const far = Math.hypot(x - hero.x, y - hero.y); hopping = { x0: hero.x, y0: hero.y, x, y, t: 0, time: swim ? Math.max(30, far * 0.8) : 15, swim, then }; if (far > 1) faceTo(x + 8, y + 11); swing = roll = aim = null; sword.queue = []; action.held = false; }
function stepHop() {
  const h = hopping, n = Math.min(1, ++h.t / h.time); hero.x = h.x0 + (h.x - h.x0) * n; hero.y = h.y0 + (h.y - h.y0) * n; hero.moving = false; hero.walk = 0;
  if (h.swim && h.t % 9 === 0) { splash(hero.x + 8, hero.y + 12, 4); if (h.t % 18 === 0) sound("paddle", null, 0.7); } if (n < 1) return; hopping = null; h.then?.();
}
const hopLift = () => hopping && !hopping.swim ? Math.sin(hopping.t / hopping.time * Math.PI) * 9 : 0;
function dryLand() { // nächster Platz am Ufer, in Pixeln wie hero.x und hero.y
  const cx = Math.floor((hero.x + 8) / TILE), cy = Math.floor((hero.y + 11) / TILE); let best = null, near = Infinity;
  for (let r = 0; r < 44 && near > r - 1; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const d = Math.hypot(i, j); if (d < near && !isSolid(cx + i, cy + j)) { near = d; best = [(cx + i) * TILE, (cy + j) * TILE]; } }
  return best ?? homeSpot();
}
const boatReady = () => { if (sailing || hopping || inside) return null; const [dx, dy] = FACING[hero.dir], [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE); for (const n of [1, 2]) if (sailable(x + dx * n, y + dy * n)) return [x + dx * n, y + dy * n]; return null; };
function launchBoat(tile = boatReady()) { // mit dem Boot in der Hand aufs Wasser getippt
  if (!tile || sailing || hopping) return false; if (kehrHere()) { toast("Auf dem Zeug schwimmt kein Boot.", 1900); return true; } const [x, y] = tile, [fx, fy] = feet(); if (!sailable(x, y)) { toast("Das ist ein Boot. Das gehört aufs Wasser.", 1700); return true; }
  if (Math.hypot(x * TILE + 8 - fx, y * TILE + 8 - fy) > 46) { toast("Geh näher ans Ufer.", 1300); return true; }
  if (waterFrom(x, y, 14).length < 10) { toast("Das ist eine Pfütze. Da steht das Boot höchstens drin.", 2200); return true; }
  if (boat) toast("Dein altes Boot geht beleidigt unter.", 1900); useUp(selected); inventoryChanged(); boat = { x: x * TILE, y: y * TILE, dir: hero.dir, hp: BOAT_HP, path: null };
  splash(boat.x + 8, boat.y + 12, 16); sound("splash"); climbIn(); save(); return true;
}
function climbIn() {
  if (!boat || sailing || hopping || vitals.dead) return; getOff(true); stopPlacing(); if (building) stopBuilding();
  if (boat.hp < BOAT_HP) { const wood = Math.min(BOAT_HP - boat.hp, countItem("lindrelholz")); if (wood) { takeItems("lindrelholz", wood); boat.hp += wood; inventoryChanged(); sound("build"); toast(boat.hp === BOAT_HP ? "Ein Brett, ein paar Nägel, dicht." : "Halbwegs geflickt.", 1700); } else toast("Das Boot leckt. Mit Lindrelholz kannst du es flicken.", 2200); }
  boat.path = null; hopTo(boat.x, boat.y, () => { sailing = true; sail = freshSail(); hero.dir = boat.dir; splash(hero.x + 8, hero.y + 14, 9); sound("splash", null, 0.5); hint("sailing", "Lenken geht wie Laufen. Kurz wischen gibt einen kräftigen Ruderschlag. Zum Aussteigen fährst du gegen das Ufer.", 6400); save(); });
}
function shoreAhead(dx, dy) { // Land direkt vor dem Bug, auf dem man stehen kann
  const left = hero.x + BOX.x, right = left + BOX.w, top = hero.y + BOX.y, bottom = top + BOX.h, mx = Math.floor((left + right) / 2 / TILE), my = Math.floor((top + bottom) / 2 / TILE), fits = (x, y) => !sailable(x, y) && !isSolid(x, y);
  if (dx) { const x = Math.floor((dx > 0 ? right + 2 : left - 2) / TILE); for (const y of [my, Math.floor(top / TILE), Math.floor((bottom - 1) / TILE)]) if (fits(x, y)) return [x, y]; }
  if (dy) { const y = Math.floor((dy > 0 ? bottom + 2 : top - 2) / TILE); for (const x of [mx, Math.floor(left / TILE), Math.floor((right - 1) / TILE)]) if (fits(x, y)) return [x, y]; }
  return null;
}
function leaveBoat() { if (!sailing) return; Object.assign(boat, { x: hero.x, y: hero.y, dir: hero.dir }); sailing = false; sail = null; }
function sailOn(input) {
  const busy = swing || hand || aim?.gear === "hook" || vitals.dead, x = busy ? 0 : input.x, y = busy ? 0 : input.y, n = Math.hypot(x, y) || 1, pace = 1.6 * (charging() || aim || guarding() ? 0.55 : 1); sail.time++; hero.moving = false; hero.walk = 0;
  sail.vx += (x / n * pace - sail.vx) * (x || y ? 0.05 : 0.022); sail.vy += (y / n * pace - sail.vy) * (x || y ? 0.05 : 0.022);
  if (x || y) {
    const across = x < 0 ? "left" : "right", along = y < 0 ? "up" : "down"; if (!x || !y) hero.dir = x ? across : along; else if (hero.dir !== across && hero.dir !== along) hero.dir = across;
    if (++sail.stroke % 46 === 8) { sound("paddle", null, 0.8); for (const [ox, oy] of oarTips()) splash(hero.x + ox, hero.y + oy, 3); }
  }
  for (const axis of ["x", "y"]) { const v = sail["v" + axis], from = hero[axis]; if (Math.abs(v) < 0.03) continue; moveAxis(axis, v, false); if (Math.abs(hero[axis] - from) < Math.abs(v) * 0.4) { if (Math.abs(v) > 1.7) { sound("wallhit", null, 0.5); shakeScreen(2); } sail["v" + axis] = -v * 0.2; } }
  Object.assign(boat, { x: hero.x, y: hero.y, dir: hero.dir }); const shore = (x || y) && shoreAhead(x, y);
  if (!shore) sail.push = 0; else if (++sail.push > 11) { const [tx, ty] = shore; leaveBoat(); sound("place", null, 0.6); hopTo(tx * TILE, ty * TILE, save); }
}
function rowHard(x, y) { // ein kräftiger Zug mit beiden Armen
  if (vitals.dead || vitals.stun || panel || (!x && !y)) return false; const cost = ROLL_COST * (scarred("rolle") ? 0.7 : 1); if (vitals.stamina < cost) { vitals.tired = clock; toast("Erst mal Luft holen.", 700); return false; }
  const n = Math.hypot(x, y); sail.vx += x / n * 2.9; sail.vy += y / n * 2.9; sail.stroke = 0; vitals.stamina -= cost * (buffed("breath") ? 0.5 : 1); vitals.tired = clock; hero.dir = Math.abs(x) >= Math.abs(y) ? x > 0 ? "right" : "left" : y > 0 ? "down" : "up";
  sound("paddle", null, 1.5); for (const [ox, oy] of oarTips()) splash(hero.x + ox, hero.y + oy, 8); return true;
}
function sinkBoat() {
  splash(hero.x + 8, hero.y + 12, 30); burst(hero.x + 8, hero.y + 10, 6, ["#a87448", "#8a5c38", "#66412a"], 22, 1.6); sound("break"); leaveBoat(); boat = null; shockMind(10);
  if (!vitals.dead) { hopTo(...dryLand(), save, true); toast("Das Boot ist hin. Schwimm!", 2200); }
}
function updateBoat() {
  if (!boat || hopping) return; const mid = [boat.x + 8, boat.y + 14];
  if (sailing) { const fast = Math.hypot(sail.vx, sail.vy); if (fast > 0.5 && sail.time % Math.round(20 / fast) === 0) ripple(...mid, 13, 34); if (boat.hp < 2 && clock % 12 === 0) burst(...mid, 2, WATER_BITS, 2, 0.4); return; }
  if (boat.path) { // kommt von allein angetrieben
    const [tx, ty] = boat.path[0], dx = tx * TILE - boat.x, dy = ty * TILE - boat.y, d = Math.hypot(dx, dy); if (clock % 15 === 0) ripple(...mid, 11);
    if (d > 1.3) { boat.x += dx / d * 1.1; boat.y += dy / d * 1.1; if (Math.abs(dx) > 2 || Math.abs(dy) > 2) boat.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "right" : "left" : dy > 0 ? "down" : "up"; return; }
    boat.path.shift(); if (!boat.path.length) { boat.path = null; sound("creak", { x: mid[0], y: mid[1] }, 0.7); toast(talkOf(["Dein Boot kommt angetrieben. Gerudert hat keiner.", "Da ist ja dein Boot. Die Ruder sind nass.", "Das Boot hat dich gefunden. Nett von ihm."], clock, 3), 2600); save(); } return;
  }
  if (clock % 30 || inside || vitals.dead) return; waiting = !hero.moving && Math.hypot(boat.x - hero.x, boat.y - hero.y) > 9 * TILE ? waiting + 1 : 0; if (waiting < 7) return; waiting = 0; // steht man eine Weile am Ufer, kommt es
  const [fx, fy] = feet(), cx = Math.floor(fx / TILE), cy = Math.floor(fy / TILE); let spot = null; for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [2, 0], [-2, 0], [0, -2]]) if (!spot && sailable(cx + i, cy + j)) spot = [cx + i, cy + j]; if (!spot) return;
  const water = waterFrom(...spot, 160); if (water.length < 14) return; let last = 0; water.forEach(([x, y], i) => { if (Math.hypot(x - cx, y - cy) > Math.hypot(water[last][0] - cx, water[last][1] - cy) && Math.hypot(x - cx, y - cy) < 9) last = i; });
  const path = []; for (let i = last; i >= 0; i = water[i][2]) path.push(water[i].slice(0, 2)); [boat.x, boat.y] = path[0].map(v => v * TILE); boat.path = path;
}
function boatTarget(x, y, here) { return boat && !sailing && !hopping && !boat.path && Math.abs(boat.x - x * TILE) < 20 && Math.abs(boat.y + 3 - y * TILE) < 13 ? { ...here, icon: "boot", use: climbIn } : null; }

// ZEICHNEN: erst das Heck, dann die Figur, dann die Bordwand davor
const sideOn = dir => dir === "left" || dir === "right", oarTips = () => { const n = Math.sin((sail?.stroke ?? 0) / 46 * 6.28); return sideOn(hero.dir) ? [[8 - n * 9, 22]] : [[-9, 15 - n * 6], [25, 15 - n * 6]]; };
const boatHalf = (dir, part, x, y) => { const turned = sideOn(dir) ? 0 : 1, [ox, oy] = BOAT_SPOT[turned]; ctx.drawImage(images["boot" + turned + part], x + ox, y + oy); };
const pixelLine = (x0, y0, x1, y1, color) => { ctx.fillStyle = color; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 2, 1); };
const boatBob = () => Math.round(Math.sin(clock / 24)) + (boat?.hp < 2 ? 2 : 0);
function drawSailor(x, y) {
  y += boatBob(); boatHalf(hero.dir, 0, x, y); ctx.save(); ctx.beginPath(); ctx.rect(x - 60, y - 60, 136, 60 + (vitals.dead ? 9 : 13)); ctx.clip(); drawHero(x, y - 5); ctx.restore(); boatHalf(hero.dir, 1, x, y);
  if (swing || vitals.dead) return; for (const [ox, oy] of oarTips()) { const hx = sideOn(hero.dir) ? 8 : ox < 0 ? 2 : 13; pixelLine(x + hx, y + 10, x + ox, y + oy, "#452a20"); pixelLine(x + hx, y + 9, x + ox, y + oy - 1, "#a87448"); ctx.fillStyle = "#8a5c38"; ctx.fillRect(Math.round(x + ox) - 1, Math.round(y + oy) - 1, 4, 3); }
}
ROW_PAINTERS.push(() => {
  if (boat && !sailing && !inside) { const x = Math.round(boat.x) - camera.x, y = Math.round(boat.y) - camera.y + boatBob(); if (x > -40 && y > -40 && x < viewW + 40 && y < viewH + 40) inRow(boat.y + 13, () => { boatHalf(boat.dir, 0, x, y); boatHalf(boat.dir, 1, x, y); }); }
  for (const land of landsInView(280)) if (beaconLit(land)) { // das Licht dreht sich
    const x = land.x * TILE + 8, y = land.y * TILE - 104, a = clock / 95; addLight("fire", x, y); for (const turn of [0, Math.PI]) for (let n = 1; n < 9; n++) addLight(n < 5 ? "torch" : "fire", x + Math.cos(a + turn) * n * 27, y + Math.sin(a + turn) * n * 21 + n * 7);
  }
});

// DAS DRUNTER: ein langer Schatten, der mitschwimmt, von unten stößt und manchmal den Kopf hebt
const DEEP_LINKS = 16, DEEP_FAT = [7, 8, 7, 6, 6, 7, 9, 11, 12, 12, 11, 9, 7, 5, 4, 3], deepCanvas = newCanvas(180, 180), DEEP_REST = 60 * 60 * 25;
const freshDeep = () => ({ mode: "rest", t: 0, until: 0, hp: 1, x: 0, y: 0, a: 0, v: 0, turn: 0, links: [], foe: null, next: 0, seen: 0, fade: 0 }); let deep = freshDeep(), beacons = new Map();
const beaconLit = land => (beacons.get(land.id) ?? 0) > clock, deepMode = mode => { deep.mode = mode; deep.t = 0; };
function steerDeep(x, y, top) {
  const want = Math.atan2(y - deep.y, x - deep.x), off = Math.atan2(Math.sin(want - deep.a), Math.cos(want - deep.a)); deep.a += Math.max(-0.055, Math.min(0.055, off)); deep.v += (top * (Math.abs(off) > 1.6 ? 0.5 : 1) - deep.v) * 0.04;
  deep.x += Math.cos(deep.a) * deep.v; deep.y += Math.sin(deep.a) * deep.v * 0.85; deep.links[0] = [deep.x, deep.y];
  for (let i = 1; i < deep.links.length; i++) { const [px, py] = deep.links[i - 1], [qx, qy] = deep.links[i], d = Math.hypot(px - qx, py - qy); if (d > 6.4) deep.links[i] = [px - (px - qx) / d * 6.4, py - (py - qy) / d * 6.4]; }
}
function deepAt(x, y) { deep.x = x; deep.y = y; deep.v = 0; deep.links = Array.from({ length: DEEP_LINKS }, () => [x, y]); }
function updateDeep() {
  const lake = landHere?.kind === "see" ? landHere : null, [hx, hy] = feet(); deep.t++; deep.fade = Math.max(0, Math.min(1, deep.fade + (["rest", "leave", "up"].includes(deep.mode) ? -0.012 : 0.012)));
  if (deep.mode === "rest") {
    if (!lake || !sailing || sail.time < 480 || clock < deep.until || beaconLit(lake) || vitals.dead) return; const a = Math.atan2(sail.vy, sail.vx) + Math.PI + (Math.random() - 0.5); deepAt(hx + Math.cos(a) * 150, hy + Math.sin(a) * 130); deep.a = a + Math.PI; deep.turn = a; deepMode("follow"); deep.next = clock + 60 * (13 + Math.random() * 8);
    sound("deep", deep); hint("drunter", "Unter dem Boot schwimmt etwas mit. Es ist länger als das Boot.", 4800); return;
  }
  if (deep.mode === "up") { updateDeepHead(hx, hy); return; }
  if (deep.mode !== "leave" && (!lake || beaconLit(lake) || vitals.dead || (!sailing && deep.t > 1500))) deepMode("leave");
  if (deep.mode === "leave") { const a = Math.atan2(deep.y - hy, deep.x - hx); steerDeep(hx + Math.cos(a) * 400, hy + Math.sin(a) * 400, 1.7); if (!deep.fade) { deepMode("rest"); deep.until = Math.max(deep.until, clock + 60 * 45); } }
  else if (deep.mode === "follow") {
    deep.turn += 0.011; const r = sailing ? 54 + Math.sin(clock / 90) * 16 : 104; steerDeep(hx + Math.cos(deep.turn) * r, hy + Math.sin(deep.turn) * r * 0.8, 1.55); if (clock % 400 === 0) sound("deep", deep, 0.5);
    if (sailing && clock > deep.next && !swing) deepMode("aim");
  } else if (deep.mode === "aim") { steerDeep(hx + (sail?.vx ?? 0) * 14, hy + (sail?.vy ?? 0) * 14, 2.3); if (!sailing) deepMode("follow"); else if (Math.hypot(deep.x - hx, deep.y - hy) < 16 || deep.t > 170) { deep.hx = hx + sail.vx * 9; deep.hy = hy + sail.vy * 9; deepMode("strike"); sound("deep", null, 1.2); hint("drunter2", "Das Wasser unter dir wird schwarz. Weg da! Kurz wischen gibt einen kräftigen Ruderschlag.", 4200, { now: true }); } }
  else if (deep.mode === "strike") { // der Schatten wächst, dann kommt der Kopf von unten
    steerDeep(deep.hx, deep.hy, 0.9); const time = deep.seen ? 68 : 132; if (deep.t % 5 === 0) burst(deep.hx + (Math.random() - 0.5) * 30, deep.hy + (Math.random() - 0.5) * 18, 1, WATER_BITS, 1, 0.5); if (deep.t % 22 === 0) { ripple(deep.hx, deep.hy, 18 + deep.t / 5, 30); sound("bubble", null, 0.8); } if (deep.t >= time) { deep.seen++; deepStrike(hx, hy); }
  }
}
function deepStrike(hx, hy) {
  const { hx: x, hy: y } = deep, level = landHere?.level ?? 0, hit = sailing && Math.hypot(hx - x, (hy - y) * 1.15) < 25; splash(x, y, 26); ripple(x, y, 34, 34); shakeScreen(hit ? 10 : 6); sound("surface", { x, y }); deep.next = clock + 60 * (15 + Math.random() * 10);
  if (hit) {
    const a = Math.hypot(hx - x, hy - y) > 2 ? Math.atan2(hy - y, hx - x) : Math.random() * 6.28; sail.vx += Math.cos(a) * 3.6; sail.vy += Math.sin(a) * 3.6; boat.hp--; sound("break"); burst(hx, hy, 4, ["#a87448", "#8a5c38", "#66412a"], 12, 1.4); vitals.safe = Math.min(vitals.safe, clock); hurtHero(1.4 * LEVEL_POWER[level], x, y, { cause: "Das Drunter", pierce: true, push: 0 });
    deepMode("follow"); if (boat.hp <= 0) sinkBoat(); else if (!vitals.dead) toast(boat.hp === 1 ? "Das Boot läuft voll. An Land mit dir!" : "Das hat gekracht. Ein Brett ist lose.", 2400); return;
  }
  if (!sailable(Math.floor(x / TILE), Math.floor(y / TILE))) { deepMode("follow"); return; }
  const foe = spawnFoe("drunter", x, y, { level, state: "idle", hunt: true }); foe.hp = Math.max(1, foe.max * deep.hp); foe.cool = 40; deep.foe = foe; deep.from = foe.hp; deepMode("up"); hint("drunter3", "Vorbei! Jetzt steckt der Kopf oben. Fahr ran und hau drauf, oder schieß.", 4200, { now: true }); hint("fight", "Rechts sind jetzt Tasten zum Schlagen und Blocken.", 5200, { now: true });
}
function updateDeepHead(hx, hy) { // der Kopf ist oben: ein paar Sekunden lang kann man ihn treffen
  const { foe } = deep; if (!foes.includes(foe) && !foe.gone) { deepMode("rest"); return; } if (deep.t % 26 === 0) ripple(foe.x, foe.y, 17, 34);
  if (foe.gone && foe.hp <= 0) { deep = { ...freshDeep(), seen: deep.seen, until: clock + DEEP_REST }; splash(foe.x, foe.y, 34); shakeScreen(8); sound("deep", null, 1.3); cue(90, () => { announce("Das Wasser wird ganz glatt. Da unten ist jetzt Platz.", 3600); sound("quiet"); }); save(); return; }
  const tired = deep.t > 700 || foe.hp < deep.from - foe.max * 0.36 || Math.hypot(hx - foe.x, hy - foe.y) > 170 || vitals.dead; if (!tired || ["wind", "hit"].includes(foe.state)) return;
  deep.hp = foe.hp / foe.max; foe.gone = true; splash(foe.x, foe.y, 22); ripple(foe.x, foe.y, 30, 34); sound("splash", foe, 1.2); deepAt(foe.x, foe.y); deep.a = Math.atan2(foe.y - hy, foe.x - hx); deep.foe = null; deepMode("follow"); deep.next = clock + 60 * (16 + Math.random() * 10);
}
SPECIALS.push((foe, far) => { // steht fest im Wasser und schnappt nur zu
  if (foe.type !== "drunter") return false; foe.x = foe.homeX; foe.y = foe.homeY; foe.vx = foe.vy = 0; if (foe.state === "chase" || foe.state === "idle") { turnTo(foe, hero.x + 8); foe.walk += 0.4; if (foe.cool <= 0 && far < 66 && !vitals.dead) beginMove(foe, foe.kind.moves[0]); return true; } return false;
});
SPECIALS.push((foe, far) => { // Krabben laufen seitwärts
  if (foe.type !== "glotzkrabbe" || foe.state !== "chase" || far > 90) return false; if (foe.t % 70 === 0) foe.turn *= -1; if (foe.t % 70 < 34) { const [hx, hy] = feet(), dx = (hx - foe.x) / far, dy = (hy - foe.y) / far; pushFoe(foe, -dy * foe.turn * 1.25, dx * foe.turn * 1.25); foe.walk += 1; } return false;
});
GROUND_PAINTERS.push(() => { // der Schatten im Wasser. Was unter Land liegt, wird weggeschnitten
  if (!deep.fade || !deep.links.length || inside) return; const [mx, my] = deep.links[7], left = Math.round(mx) - 90, top = Math.round(my) - 90; if (left > camera.x + viewW || top > camera.y + viewH || left + 180 < camera.x || top + 180 < camera.y) return; const c = deepCanvas.getContext("2d"); c.clearRect(0, 0, 180, 180); c.fillStyle = "#03080e";
  deep.links.forEach(([x, y], i) => { const r = DEEP_FAT[i] + (i > 5 && i < 12 ? Math.sin(clock / 14 + i) : 0); for (let j = -r; j <= r; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)); c.fillRect(Math.round(x - w) - left, Math.round(y + j * 0.75) - top, Math.round(w * 2), 1); } if (i === 7 || i === 10) for (const s of [-1, 1]) { const [bx, by] = deep.links[i - 1], a = Math.atan2(by - y, bx - x) + s * (1.9 + Math.sin(clock / 20 + i) * 0.35); for (let n = 0; n < 19; n++) c.fillRect(Math.round(x + Math.cos(a) * n) - left, Math.round(y + Math.sin(a) * n * 0.8) - top, 4 - (n >> 3), 3 - (n >> 3)); } }); // Flossen
  if (deep.mode === "strike") { const n = Math.min(1, deep.t / (deep.seen ? 68 : 132)), r = 6 + n * 20; for (let j = -r; j <= r; j++) { const w = Math.sqrt(r * r - j * j); c.fillRect(Math.round(deep.hx - w) - left, Math.round(deep.hy + j * 0.72) - top, Math.round(w * 2), 1); } }
  for (let y = Math.floor(top / TILE); y <= (top + 180) / TILE; y++) for (let x = Math.floor(left / TILE); x <= (left + 180) / TILE; x++) if (!openWater(x, y)) c.clearRect(x * TILE - left, y * TILE - top, TILE, TILE);
  ctx.globalAlpha = (deep.mode === "strike" ? 0.74 : 0.56) * deep.fade; ctx.drawImage(deepCanvas, left - camera.x, top - camera.y); ctx.globalAlpha = 1; const [x, y] = deep.links[0]; if (deep.fade > 0.6 && openWater(Math.floor(x / TILE), Math.floor(y / TILE)) && clock % 260 > 14) { ctx.fillStyle = "rgba(255, 216, 102, 0.6)"; for (const s of [-1, 1]) ctx.fillRect(Math.round(x + Math.cos(deep.a + s * 1.2) * 4) - camera.x, Math.round(y + Math.sin(deep.a + s * 1.2) * 3) - camera.y, 1, 1); }
});

// INSELN UND UFER
let watched = new Set(); // Inseln, auf denen die Krabben schon sitzen
function updateIsles() {
  if (landHere?.kind !== "see") { if (watched.size && !landHere) watched.clear(); return; } if (clock % 20) return; const [hx, hy] = feet();
  landHere.isles.forEach((isle, n) => { const key = landHere.id + ":" + n; if (watched.has(key) || isle.look === "wrack" || Math.hypot(isle.x * TILE - hx, isle.y * TILE - hy) > 190) return; watched.add(key); const chest = isle.look === "turm" ? [isle.x - 3, isle.y + 1] : isle.look === "weide" ? [isle.x, isle.y - 1] : [isle.x, isle.y]; if (taken.has("" + chest) && Math.random() < 0.7) return;
    let left = isle.look === "weide" ? 1 : 2 + (landHere.level > 1 ? 1 : 0); for (const [i, j] of [[-1, 1], [1, 1], [2, 0], [-2, 0], [0, 2], [-1, -1], [1, 2]]) { const x = chest[0] + i, y = chest[1] + j; if (left && !isSolid(x, y) && !blockAt(landHere, x, y, 1)) { spawnFoe("glotzkrabbe", x * TILE + 8, y * TILE + 9, { level: landHere.level, state: "still" }); left--; } } });
}
function updateShore() { // wo Blasen kommen, steigt jemand an Land
  nextLandFoe = clock + 60 * (17 + Math.random() * 18); if (sailing || hopping || landFor < 700 || beaconLit(landHere) || crowd("ertrunkener") + stirs.length > (landHere.level > 1 ? 1 : 0)) return; const spot = wetSpot(40, 112); if (spot) drownedRise(spot, landHere.level);
}
function wetSpot(from, to) { // Uferstück mit Wasser daneben: [x, y, wx, wy] in Pixeln
  const [hx, hy] = feet(); for (let n = 0; n < 40; n++) { const a = Math.random() * 6.28, r = from + Math.random() * (to - from), x = Math.floor((hx + Math.cos(a) * r) / TILE), y = Math.floor((hy + Math.sin(a) * r) / TILE); if (foeSolid(x, y) || noWay(x, y)) continue; for (const [i, j] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (openWater(x + i, y + j)) return [x * TILE + 8, y * TILE + 9, (x + i) * TILE + 8, (y + j) * TILE + 8]; } return null;
}
function drownedRise([x, y, wx, wy], level) { stirUp("ertrunkener", x, y, level, 84, { wx, wy }); }
Object.assign(DEEDS, {
  seekiste: { once: true, act(x, y, tile, used) {
    if (used) { toast("Leer. Eine kleine Krabbe wohnt jetzt drin und ist sauer.", 1900); return; } const { level } = tile.land; taken.add(x + "," + y); refreshTile(x, y); sound("chest"); toast("Das Schloss ist durchgerostet. Zum Glück.", 1700); spill(x, y, [["zahn", 2, 5]]); for (const [id, count] of rollLoot("seekiste", level)) dropItem(id, count, x * TILE + 8, y * TILE + 14, { vy: 0.7 });
    save(); if (Math.random() < 0.65) cue(70, () => { const spot = wetSpot(24, 90); if (spot && !inside) { drownedRise(spot, level); announce("Hinter dir tropft etwas.", 1900, { now: true }); } });
  } },
  wrack: { once: true, act(x, y, tile, used) {
    const key = tile.block.left + "," + tile.block.bottom; if (used || taken.has(key)) { toast("Nur noch Muscheln und ein sehr langer Kratzer im Rumpf.", 2000); return; } taken.add(key); for (let i = tile.block.left; i <= tile.block.right; i++) taken.add(i + "," + y); sound("break", null, 0.6);
    toast("Im Logbuch steht jeden Tag dasselbe: Es ist noch da. Nur am letzten Tag steht nichts.", 3800); for (const [id, count] of rollLoot("chest", tile.land.level)) dropItem(id, count, x * TILE + 8, y * TILE + 22, { vy: 0.8 }); spill(x, y, [["fetzen", 2, 4], ["perle", 1, 1, 0.5], ["kartenstueck", 1, 1, 0.4]]); save();
  } },
  bootshaus: { once: true, icon: "tuer", act(x, y, tile, used) {
    const key = tile.block.left + "," + tile.block.bottom; if (used || taken.has(key)) { toast(nextOf(["Drinnen tropft es. Das Dach ist aber heil.", "An der Wand steht, wie viele Fische er gefangen hat. Daneben, wie viele ihn."], x, y), 2600); return; } taken.add(key); for (let i = tile.block.left; i <= tile.block.right; i++) taken.add(i + "," + y); sound("door");
    ask("Bootshaus", ["Auf der Werkbank liegen Bretter und Stoff, daneben ein Zettel.", "Bin nur kurz draußen auf dem Wasser. Nehmt euch, was ihr braucht. Und guckt nicht nach unten."], ["Einstecken", () => { spill(x, y, [["lindrelholz", 9, 9], ["fetzen", 4, 4], ["bratfisch", 1, 2]]); hint("bootbauen", "Aus Lindrelholz und Fetzen baust du an der Werkbank ein Boot.", 4600); save(); }]);
  } },
  leuchtturm: { icon: "kohle", act(x, y, tile) {
    const { land } = tile; if (beaconLit(land)) { toast("Oben brennt es noch. Das Wasser bleibt so lange ruhig.", 2200); return; }
    ask("Der Leuchtturm", ["Oben steht ein Ofen mit einem Spiegel dahinter. Der ist kalt, aber sauber geputzt.", "Solange das Licht brennt, traut sich nichts aus der Tiefe hoch. Vier Stück Kohle reichen zehn Minuten."], ["Wieder gehen"], ["Anzünden", () => lightBeacon(land)]);
  } },
  anker: { minor: true, act(x, y) { toast(nextOf(["Die Kette führt ins Wasser. Und sie ist straff.", "Du ziehst dran. Es zieht zurück.", "Du lässt die Kette lieber in Ruhe."], x, y), 2400); sound("mine", null, 0.4); } },
  netz: { minor: true, act(x, y) { toast(talkOf(["Im Netz hängt ein Stiefel. Drin steckt noch, was in Stiefeln so steckt.", "Das Loch im Netz ist so groß wie ein Scheunentor.", "Frisch geflickt. Mit Haar."], x, y), 2600); } },
});
function lightBeacon(land) {
  if (countItem("kohle") < 4) { toast("Du brauchst vier Stück Kohle.", 1700); return; } takeItems("kohle", 4); inventoryChanged(); beacons.set(land.id, clock + MINUTE * 10); sound("fire"); cue(40, () => { sound("horn"); announce("Der Leuchtturm brennt. Draußen auf dem See dreht etwas ab.", 3200); });
  const r = Math.ceil((land.reach + 6) / CHUNK), cx = Math.floor(land.x / CHUNK), cy = Math.floor(land.y / CHUNK); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) <= r) uncover(cx + i, cy + j); save(); // von oben sieht man alles
}
Object.assign(MAP_ICONS, {
  see: mapIcon(p => { p.rect(0, 8, 13, 4, (x, y) => (x + y * 2) % 5 === 0 ? "#7c9cb4" : "#24465c"); p.poly([[5, 9], [5.6, 3], [8, 3], [8.6, 9]], (x, y) => y % 4 < 2 ? "8" : "w"); p.rect(5, 1, 4, 2, "z"); }),
  boot: mapIcon(p => { p.poly([[0, 6], [13, 6], [10, 11], [3, 11]], (x, y) => y > 8 ? "T" : "t"); p.line(3, 6, 10, 1, "y"); p.line(0, 12, 12, 12, "#7c9cb4"); }),
});
WORLD_MARKS.push(() => boat && !sailing ? [{ icon: "boot", x: boat.x / TILE + 0.5, y: boat.y / TILE + 0.5, name: "Dein Boot" }] : []);
HELP["Unterwegs"].push(
  ["Boot", "Aus 14 Lindrelholz und 4 Fetzen baust du an der Werkbank ein Boot. Nimm es in die Hand und tipp aufs Wasser. Kurz wischen gibt einen Ruderschlag, zum Aussteigen fährst du ans Ufer. Mit Lindrelholz im Rucksack flickst du es beim Einsteigen. Lässt du es liegen, kommt es dir irgendwann von allein nach."],
  ["Der See", "Auf jeder Insel steht eine Kiste, und auf jeder Kiste passt jemand auf. Unter dem Boot schwimmt etwas mit. Wird das Wasser schwarz, dann weg da. Vier Kohle machen den Leuchtturm an, dann ist zehn Minuten Ruhe."]);
STEPS.push(() => { updateBoat(); updateDeep(); updateIsles(); });
remember("see", () => ({ boat: boat && { x: boat.x, y: boat.y, dir: boat.dir, hp: boat.hp }, sailing, tief: { hp: deep.hp, until: deep.until, seen: deep.seen }, feuer: [...beacons] }), data => {
  boat = data?.boat ? { ...data.boat, path: null } : null; sailing = !!(boat && data.sailing); sail = sailing ? freshSail() : null; hopping = null; waiting = 0; deep = { ...freshDeep(), ...data?.tief }; beacons = new Map(data?.feuer); watched.clear(); if (sailing) { hero.x = boat.x; hero.y = boat.y; }
});
