// WER IN DEN GEGENDEN WOHNT: Moorleiche, Köhler, Aschling, Marmorwitwe, Wiedergänger. Und das Dorf mit seinen Nachbarn und dem Nachtwächter
Object.assign(FOE_TONES, {
  moorleiche: { M: "#8a5a3c", c: "#5e3a2a", C: "#40281f", p: "#241612", "*": "#c8ff9a" }, koehler: { M: "#5c565c", c: "#3c383e", C: "#28252b", p: "#151318", "*": "#ffd866" }, aschling: { M: "#b4aeb4", c: "#8a848c", C: "#5e5862", p: "#3a363e", "*": "#ffe88c" },
  marmorwitwe: { M: "#d4d8dc", c: "#a8aeb6", C: "#7c828e", p: "#545a68", "*": "#ff6060" }, wiedergaenger: { M: "#4a4658", c: "#343042", C: "#24212f", p: "#16141e", "*": "#8ce0ff" }, nachtwaechter: { M: "#4c5a78", c: "#36415c", C: "#252d44", p: "#161b2c", "*": "#ffb040" },
});
FOLKS.forEach(({ coat }, look) => { FOE_TONES["nachbar" + look] = { M: coat[0], c: coat[1], C: coat[2], p: coat[3], "*": "#ff5050" }; }); FOE_TONES.nachbar = FOE_TONES.nachbar0;
Object.assign(FOES, {
  moorleiche: { name: "Moorleiche", hp: 13, power: 1.7, speed: 0.46, r: 8, tall: 36, weight: 2, sight: 150, swamp: true, colors: ["#8a5a3c", "#40281f", "#5a6638"],
    moves: [{ type: "grab", from: 0, to: 44, wind: 34, time: 15, speed: 2.8, rest: 64, reach: 11 }, { type: "swipe", from: 0, to: 30, wind: 28, time: 16, rest: 48, range: 33, angle: 72 }], loot: [["fetzen", 1, 2, 0.6], ["knochen", 1, 2, 0.5], ["zahn", 1, 3, 0.6], ["kohle", 1, 2, 0.4], ["sonnentau", 1, 1, 0.35]] },
  koehler: { name: "Köhler", hp: 25, power: 2.6, speed: 0.44, r: 11, tall: 46, weight: 4, sight: 140, colors: ["#3c383e", "#ff8a30", "#28252b"],
    moves: [{ type: "slam", from: 0, to: 46, wind: 46, time: 18, rest: 72, radius: 28, ahead: 20 }, { type: "cast", from: 56, to: 155, wind: 38, time: 36, rest: 84, count: 3, spread: 0.3, speed: 2.1, kind: "coal", life: 90 }], loot: [["kohle", 3, 6, 1], ["erz", 1, 3, 0.7], ["feuerlilie", 1, 1, 0.5], ["zahn", 2, 5, 0.7]] },
  aschling: { name: "Aschling", hp: 6, power: 1.2, speed: 1, r: 6, tall: 20, weight: 0.8, sight: 48, still: true, heaps: true, colors: ["#8a848c", "#5e5862", "#ff8a30"],
    moves: [{ type: "leap", from: 0, to: 56, wind: 24, time: 15, speed: 3.5, rest: 40, reach: 11 }], loot: [["kohle", 1, 1, 0.5], ["zahn", 1, 1, 0.35]] },
  marmorwitwe: { name: "Marmorwitwe", hp: 17, power: 2.8, speed: 1.35, r: 8, tall: 42, weight: 5, sight: 170, statue: true, colors: ["#d4d8dc", "#a8aeb6", "#7c828e"],
    moves: [{ type: "swipe", from: 0, to: 32, wind: 26, time: 16, rest: 70, range: 35, angle: 82 }], loot: [["pebble", 2, 5, 1], ["erz", 1, 2, 0.6], ["zahn", 2, 5, 0.8]] },
  wiedergaenger: { name: "Wiedergänger", hp: 12, power: 1.9, speed: 0.52, r: 7, tall: 36, weight: 1.7, sight: 160, colors: ["#343042", "#c8d0d8", "#8a5c38"],
    moves: [{ type: "cast", from: 48, to: 150, wind: 40, time: 14, rest: 84, count: 1, spread: 0, speed: 2.9, kind: "kreuz", life: 74, size: 6 }, { type: "swipe", from: 0, to: 30, wind: 28, time: 16, rest: 46, range: 32, angle: 74 }], loot: [["knochen", 1, 2, 0.6], ["fetzen", 1, 2, 0.6], ["zahn", 1, 4, 0.7], ["stick", 1, 2, 0.4]] },
  nachbar: { name: "Nachbar", cause: "Die Nachbarn", hp: 11, power: 1.6, speed: 0.84, r: 7, tall: 32, weight: 1.4, sight: 420, folk: true, colors: ["#f0cdaa", "#8c1f34", "#4c5a70"],
    moves: [{ type: "swipe", from: 0, to: 28, wind: 24, time: 15, rest: 40, range: 31, angle: 74 }, { type: "leap", from: 26, to: 64, wind: 28, time: 15, speed: 3.4, rest: 50, reach: 12 }], loot: [["fetzen", 1, 2, 0.6], ["zahn", 1, 3, 0.7], ["eingemachtes", 1, 1, 0.12]] },
  nachtwaechter: { name: "Nachtwächter", cause: "Der Nachtwächter", hp: 30, power: 2.9, speed: 0.6, r: 10, tall: 52, weight: 4.5, sight: 420, folk: true, colors: ["#36415c", "#ffd866", "#c8323f"],
    moves: [{ type: "swipe", from: 0, to: 50, wind: 36, time: 18, rest: 58, range: 56, angle: 66 }, { type: "charge", from: 62, to: 140, wind: 36, time: 40, speed: 2.5, rest: 72, reach: 17 }], loot: [["laterne", 1, 1, 0.5], ["barren", 1, 2, 0.8], ["zahn", 5, 9, 1], ["fetzen", 1, 3, 0.8]] },
});
Object.assign(FOE_NOTES, {
  moorleiche: "Kommt aus dem Schlamm, wo es blubbert. Hält einen fest, bis man ganz drin ist. Auf die Schwerttaste hämmern und raus aus dem Matsch.", koehler: "Haut mit der Schaufel zu und wirft mit glühender Kohle. Vorne stehen bleiben ist dumm, daneben geht es.",
  aschling: "Fällt beim Sterben nur in sich zusammen. Auf den Haufen muss man noch mal draufhauen, sonst steht er wieder auf.", marmorwitwe: "Rührt sich nicht, solange man sie ansieht. Dreh dich weg, warte auf das Kratzen, dann umdrehen und zuschlagen. Oder Hammer.",
  wiedergaenger: "Kommt nach dem Läuten aus dem Grab und wirft mit seinem eigenen Kreuz. Kann man zurückschicken.", nachbar: "Tut keinem was, solange alles seine Ordnung hat. Klauen, Krach und Hauen gehören nicht zur Ordnung.", nachtwaechter: "Dreht seine Runden. Wen das Licht erwischt, den meldet er. Bleib hinter ihm oder hinter einem Haus.",
});
const LAND_FOES = { moor: { looks: ["moorleiche"] }, asche: { looks: ["koehler", "aschling"] }, friedhof: { looks: ["wiedergaenger", "marmorwitwe"] }, dorf: { looks: ["nachbar0", "nachbar1", "nachbar2", "nachtwaechter"] }, see: { looks: ["ertrunkener", "glotzkrabbe", "drunter"] } };
Object.assign(VOICES, { moorleiche: ["bubble", 1.4], koehler: ["growl", 0.9], aschling: ["fizz", 0.8], marmorwitwe: ["sob", 0.7], wiedergaenger: ["breath", 1.3], nachbar: ["mumble", 1.4], nachtwaechter: ["tock", 0.8] });
Object.assign(BOLT_COLORS, { coal: ["#ffe88c", "#ff8a30", "#4c3438"], kreuz: ["#c8935a", "#8a5c38", "#66412a"] });
BOLT_PAINTERS.coal = ({ x, y, t }, px, py) => { ctx.fillStyle = COLORS._; ctx.fillRect(px - 3, py + 9, 6, 2); ctx.fillStyle = "#2a1c20"; ctx.fillRect(px - 4, py - 3, 8, 6); ctx.fillRect(px - 3, py - 4, 6, 8); ctx.fillStyle = "#c8401c"; ctx.fillRect(px - 3, py - 3, 6, 6); ctx.fillStyle = (t >> 2) % 2 ? "#ffd866" : "#ff8a30"; ctx.fillRect(px - 2, py - 2, 3, 3); addLight("candle", x, y); };
BOLT_PAINTERS.kreuz = ({ t }, px, py) => { ctx.fillStyle = COLORS._; ctx.fillRect(px - 6, py + 9, 12, 2); const image = turned("kreuz", t * 0.36, (p, m, dx, dy) => { for (let s = -9; s <= 8; s += 0.5) for (const w of [-0.6, 0.6]) p.put(m + dx * s - dy * w, m + dy * s + dx * w, w < 0 ? "t" : "T"); for (let s = -6; s <= 6; s += 0.5) for (const w of [-0.6, 0.6]) p.put(m + dx * (3 + w) - dy * s, m + dy * (3 + w) + dx * s, w < 0 ? "T" : "U"); }); ctx.drawImage(image, px - (image.width >> 1), py - (image.height >> 1)); };

// AUS DEM BODEN: Erst blubbert oder zittert es, dann kommt jemand
let stirs = [];
function riseHere(type, x, y, level) { const foe = spawnFoe(type, x, y, { level, hunt: true }); sound("rise", foe, 1.3); hint("fight", "Da kommt was aus dem Boden! Rechts sind jetzt Tasten zum Schlagen und Blocken.", 5200, { now: true }); return foe; }
function stirUp(type, x, y, level, time = 90, more = {}) { if (stirs.some(one => Math.hypot(one.x - x, one.y - y) < 20)) return; stirs.push({ type, x, y, level, t: 0, time, ...more }); }
function updateStirs() {
  for (const one of stirs) { one.t++;
    if (one.type === "ertrunkener") { if (one.t % 6 === 0) { burst(one.wx, one.wy, 1, ["#a8c0e4", "#5c80a0", "#e4f0ff"], 3, 0.5); if (one.t % 24 === 0) { sound("bubble", one, 0.8); rings.push({ x: one.wx, y: one.wy, t: 0, size: 12, life: 30, slow: true, tint: "200, 220, 240" }); } } } // siehe 11z
    else if (one.type === "moorleiche") { if (one.t % 7 === 0) { burst(one.x, one.y, 1, ["#8c8658", "#5c5638", "#1f1b14"], 3, 0.6); if (one.t % 21 === 0) sound("bubble", one, 0.7); } } else if (one.t % 4 === 0) { burst(one.x, one.y, 2, ["#60524a", "#393132", "#463c3b"], 3, 0.8); if (one.t % 24 === 0) sound("scratch", one, 0.7); }
    if (one.t >= one.time) riseHere(one.type, one.x, one.y, one.level);
  }
  if (stirs.length) stirs = stirs.filter(one => one.t < one.time);
}
const crowd = (...types) => foes.filter(foe => !foe.gone && !foe.phantom && types.includes(foe.type)).length;
let nextLandFoe = 0, nextToll = 0;
function updateLandFoes() { // wer sich in der Gegend zeigt
  if (!landHere || vitals.dead || clock < nextLandFoe || siege || clock < MINUTE * 3) return; const { kind, level } = landHere, [hx, hy] = feet(), more = level > 1 ? 1 : 0;
  if (kind === "moor") {
    nextLandFoe = clock + 60 * (8 + Math.random() * 9); if (landFor < 420 || crowd("moorleiche") + stirs.length > 1 + more) return;
    for (let n = 0; n < 24; n++) { const a = Math.random() * 6.28, r = 34 + Math.random() * 60, x = Math.floor((hx + Math.cos(a) * r) / TILE), y = Math.floor((hy + Math.sin(a) * r) / TILE); if (!softAt(x, y) || noWay(x, y)) continue; stirUp("moorleiche", x * TILE + 8, y * TILE + 9, level); return; }
  } else if (kind === "asche") {
    nextLandFoe = clock + 60 * (9 + Math.random() * 8); const spot = landSpot(hx, hy, 150, 270); if (!spot) return;
    if (!crowd("koehler") && landFor > 500 && Math.random() < 0.6) spawnFoe("koehler", ...spot, { level, state: "idle", hunt: Math.random() < 0.5 });
    else if (crowd("aschling") < 4 + more) for (let n = 0; n < 2 + more; n++) spawnFoe("aschling", spot[0] + (n - 1) * 17, spot[1] + (n % 2) * 13, { level, state: "still" });
  } else if (kind === "friedhof") {
    nextLandFoe = clock + 60 * 14; if (crowd("marmorwitwe") > more) return; const spot = landSpot(hx, hy, 130, 250); if (spot) spawnFoe("marmorwitwe", ...spot, { level, state: "idle" });
  } else if (kind === "see") updateShore(); else if (kind === "kehr") updateKehrFoes(); else { nextLandFoe = clock + 40; updateVillage(); }
}
function landSpot(x, y, from, to) { for (let n = 0; n < 6; n++) { const spot = freeSpot(x, y, from, to, 14); if (spot && landAt(Math.floor(spot[0] / TILE), Math.floor(spot[1] / TILE)) === landHere && !tileAt(Math.floor(spot[0] / TILE), Math.floor(spot[1] / TILE)).vent) return spot; } return null; }
function updateBell() { // läutet die Glocke, stehen sie auf
  if (landHere?.kind !== "friedhof" || vitals.dead) return; if (landFor < 3) nextToll = Math.max(nextToll, clock + 60 * 26); if (clock < nextToll) return;
  nextToll = clock + 60 * (95 + Math.random() * 70); for (let i = 0; i < 3; i++) cue(1 + i * 80, () => { sound("toll"); shakeScreen(2); }); cue(30, () => announce("Die Glocke läutet. Am Strang zieht keiner.", 2600, { now: true })); cue(210, openGraves);
}
function openGraves() {
  if (landHere?.kind !== "friedhof") return; const [hx, hy] = feet(), cx = Math.floor(hx / TILE), cy = Math.floor(hy / TILE), list = [];
  for (let y = cy - 8; y <= cy + 8; y++) for (let x = cx - 7; x <= cx + 7; x++) if (tileAt(x, y).mound && Math.hypot(x * TILE + 8 - hx, y * TILE + 8 - hy) > 26) list.push([x, y]);
  const most = Math.min(list.length, 2 + Math.min(2, landHere.level)); for (let n = 0; n < most; n++) { const [x, y] = list.splice(Math.floor(Math.random() * list.length), 1)[0]; stirUp("wiedergaenger", x * TILE + 8, y * TILE + 10, landHere.level, 50 + n * 34); }
}

// MARMORWITWE UND ASCHLING
SPECIALS.push((foe, far) => {
  if (!foe.kind.statue) return false;
  const watched = !vitals.dead && blackout < clock && !offScreen(foe.x, foe.y - 14, -4) && facing(foe, 0.3) && ["chase", "idle"].includes(foe.state); foe.stone = watched; if (watched) { foe.vx = foe.vy = 0; foe.moved = 0; return true; }
  if (foe.state === "idle") { if (far < foe.kind.sight) { setFoe(foe, "chase"); foe.hunt = true; } return true; } // wartet, bis keiner guckt
  if (foe.state === "chase" && (foe.moved = (foe.moved ?? 0) + 1) % 26 === 4) { sound("stone", foe, 1.2); hint("statue1", "Hinter dir kratzt Stein über Stein. Dreh dich mal um.", 3400); }
  return false;
});
SHIELDS.push((foe, damage, dx, dy, info) => {
  if (!foe.kind.statue || !foe.stone) return false; const heavy = !!SWINGS[info.type]?.heavy || info.blast || info.type === "heavy"; burst(foe.x, foe.y, 18, ["#d4d8dc", "#a8aeb6", "#7c828e"], heavy ? 12 : 4, 1); sound("wallhit", foe, heavy ? 1.3 : 0.8);
  if (heavy) { foe.stone = false; return false; } hint("statue2", "Solange du sie ansiehst, ist sie aus Stein. Ein Hammer hilft. Oder dreh dich weg und schlag zu, wenn sie dich angreift.", 5600, { now: true }); return true;
});
DEATHS.push(foe => { // fällt in sich zusammen und steht nach vier Sekunden wieder auf
  if (!foe.kind.heaps || foe.heap !== undefined || foe.burn > 0) return false;
  foe.heap = clock + 240; foe.hp = 0.1; foe.vx = foe.vy = 0; foe.move = null; foe.z = 0; setFoe(foe, "still"); burst(foe.x, foe.y, 8, ["#b4aeb4", "#8a848c", "#ff8a30"], 16, 1.1); sound("fall", foe, 0.5); hint("heap", "Nur ein Haufen Asche, aber es glimmt noch. Hau lieber noch mal drauf.", 3800, { now: true }); return true;
});
SPECIALS.push(foe => {
  if (!foe.kind.heaps || !foe.heap || foe.state !== "still") return false; if (foe.t % 9 === 0) particles.push({ x: foe.x + (Math.random() - 0.5) * 8, y: foe.y, z: 6, vx: 0, vy: 0, vz: 0.4, fall: 0, life: 22, color: "#ff8a30", size: 1, glow: true });
  if (clock > foe.heap) { foe.heap = undefined; foe.hp = foe.max * 0.6; foe.hunt = true; setFoe(foe, "wake"); sound("fizz", foe, 1); burst(foe.x, foe.y, 10, ["#b4aeb4", "#8a848c", "#ff8a30"], 10, 0.8); } return true;
});

// DAS DORF: Alle gehen ihren Sachen nach und gucken weg. Bei Alarm gucken alle her
let alarm = { until: 0, land: null, warned: 0 }, lostFolk = new Map(), lastRacket = 0; // läuft gerade Alarm? / Gegend → [wie viele fehlen, seit wann]
const alarmed = () => alarm.until > clock;
const GREETS = ["„Das Essen ist fertig“, sagt sie. Seit wann, sagt sie nicht.", "„Schön, dass du wieder da bist“, sagt er zur Wand.", "Er fegt den Schnee von links nach rechts und dann wieder zurück.", "„Nicht umdrehen, der Junge ist wieder da“, flüstert jemand.", "Sie nickt dir zu. Ein Gesicht hat sie dabei nicht.", "„Hast du schon unterschrieben?“, fragt er und geht weiter.",
  "Er zählt seine Finger. Er kommt auf elf.", "„Wir sind hier alle verwandt“, sagt sie. Es klingt wie eine Warnung.", "„Bald ist Fest“, murmelt er. „Du bringst das Fleisch mit.“"];
function raiseAlarm(land, foe) {
  if (alarmed()) { alarm.until = Math.max(alarm.until, clock + 60 * 30); return; } alarm = { until: clock + 60 * 50, land: land?.id ?? null, warned: 0 };
  sound("toll"); sound("scream", foe, 0.7); shakeScreen(6); announce("ALARM! Alle Gesichter gehen auf.", 2400, { now: true }); shockMind(8); hint("alarm", "Das ganze Dorf ist hinter dir her. Lauf raus oder versteck dich, nach einer Weile vergessen sie dich.", 5200);
  if (!inside && land) { const [hx, hy] = feet(), doors = land.blocks.filter(({ home, door }) => home !== undefined && Math.hypot(door[0] * TILE - hx, door[1] * TILE - hy) < 260).slice(0, 2 + Math.min(1, land.level)); for (const { door } of doors) cue(40 + Math.random() * 60, () => { if (!alarmed() || inside) return; const one = addFolk(land, door[0] * TILE + 8, (door[1] + 1) * TILE + 8); one.hunt = true; sound("door", one, 1.2); }); }
}
function addFolk(land, x, y, watch = false) { const look = Math.floor(Math.random() * 3), foe = spawnFoe(watch ? "nachtwaechter" : "nachbar", x, y, { level: land.level, state: "idle" }); Object.assign(foe, { look: watch ? "nachtwaechter" : "nachbar" + look, calm: true, village: land, wait: 30 + Math.random() * 200, ax: 1, ay: 0, notice: 0, step: Math.floor(Math.random() * 6) }); return foe; }
const folkOf = land => foes.filter(foe => !foe.gone && foe.kind.folk && foe.village === land);
function updateVillage() {
  const land = landHere, here = folkOf(land), lost = lostFolk.get(land.id); if (lost && clock - lost[1] > MINUTE * 9) lostFolk.delete(land.id); const missing = lostFolk.get(land.id)?.[0] ?? 0; if (alarmed()) return;
  const [hx, hy] = feet(), watch = here.some(foe => foe.type === "nachtwaechter"), folk = here.length - (watch ? 1 : 0); if (folk >= 5 - missing && watch) return;
  for (let n = 0; n < 12; n++) { const row = Math.random() < 0.5 ? 0 : 10, u = -20 + Math.floor(Math.random() * 40), x = (land.x + u) * TILE + 8, y = (land.y + row) * TILE + 9, far = Math.hypot(x - hx, y - hy); if (!offScreen(x, y, 14) || far > 400 || isSolid(land.x + u, land.y + row)) continue; addFolk(land, x, y, !watch && !(lost && lost[2]) && n < 6); return; }
}
const ROUND = [[-21, 0], [-8, 0], [8, 0], [21, 0], [0, 0], [0, 5], [0, 10], [15, 10], [0, 10], [-17, 10], [0, 10], [0, 4], [0, 0]]; // Runde des Nachtwächters
function goThere(foe, tx, ty, speed) { const dx = tx - foe.x, dy = ty - foe.y, far = Math.hypot(dx, dy); if (far < 5) return true; foe.ax = dx / far; foe.ay = dy / far; const before = [foe.x, foe.y]; walkFoe(foe, foe.ax * speed, foe.ay * speed); foe.jam = Math.hypot(foe.x - before[0], foe.y - before[1]) < 0.1 ? (foe.jam ?? 0) + 1 : 0; return foe.jam > 60; }
function chore(foe, far) { // ein ganz normaler Tag
  const land = foe.village, [hx, hy] = feet(), watch = foe.type === "nachtwaechter"; foe.alpha = 1;
  if (far < 27 && !vitals.dead && !watch && !foe.stand) { turnTo(foe, hx); foe.back = false; if (!(foe.greeted > clock)) { foe.greeted = clock + 60 * 45; sound("mumble", foe, 0.9); toast(pickOne(GREETS), 3000); } return; }
  if (foe.look2 > clock) { turnTo(foe, hx); foe.back = false; return; } if (foe.stand) { foe.back = true; return; } // steht mit dem Gesicht zur Wand
  if (foe.wait > 0) { foe.wait--; if (foe.turnedAway) foe.back = true; if (!watch) return; }
  if (watch) {
    if (foe.wait > 4) { const base = foe.base ??= Math.atan2(foe.ay, foe.ax), a = base + Math.sin(foe.wait / 22) * 1.2; foe.ax = Math.cos(a); foe.ay = Math.sin(a); if (Math.abs(foe.ax) > 0.3) foe.dir = Math.sign(foe.ax); foe.back = foe.ay < -0.6; } // sieht sich um
    else { foe.base = undefined; const [u, v] = ROUND[foe.step % ROUND.length]; if (goThere(foe, (land.x + u) * TILE + 8, (land.y + v) * TILE + 12, foe.kind.speed)) { foe.step++; foe.jam = 0; foe.wait = u === 0 ? 4 : 90; } }
    const dx = hx - foe.x, dy = hy - foe.y, ahead = (dx * foe.ax + dy * foe.ay) / (far || 1), sees = !vitals.dead && !inside && far < WATCH_FAR * unseen() && (ahead > 0.78 || far < 20) && clearLine(foe);
    const before = foe.notice; foe.notice = Math.max(0, Math.min(1, foe.notice + (sees ? 1 / 46 : -1 / 100))); if (before <= 0.12 && foe.notice > 0.12) { sound("tock", foe, 1); hint("watch", "Der Nachtwächter! Bleib aus seinem Licht, sonst schlägt er Alarm.", 4200, { now: true }); } if (foe.notice >= 1) { foe.alert = clock; sound("signal", foe, 1.3); raiseAlarm(land, foe); } return;
  }
  if (!foe.goal) { const row = foe.y > (land.y + 5) * TILE ? 10 : 0; foe.goal = [(land.x - 20 + Math.random() * 40) * TILE, (land.y + row + Math.random() * 1.2) * TILE + 9]; }
  if (goThere(foe, ...foe.goal, foe.kind.speed * 0.42)) { foe.goal = null; foe.jam = 0; foe.wait = 120 + Math.random() * 420; foe.turnedAway = Math.random() < 0.5; }
}
const WATCH_FAR = 96;
SPECIALS.push((foe, far) => {
  if (!foe.kind.folk || !foe.village) return false;
  if (alarmed()) { if (foe.calm) { foe.calm = false; foe.hunt = true; foe.back = false; foe.notice = 0; foe.stand = false; setFoe(foe, "chase"); foe.alert = clock; } return false; }
  if (!foe.calm) { foe.calm = true; foe.hunt = false; foe.move = null; foe.goal = null; foe.wait = 60; foe.z = 0; setFoe(foe, "idle"); }
  chore(foe, far); return true;
});
SHIELDS.push(foe => { if (foe.kind.folk && foe.calm && foe.village) { foe.calm = false; raiseAlarm(foe.village, foe); } return false; });
DEATHS.push(foe => { if (foe.kind.folk && foe.village) { const [n, , watch] = lostFolk.get(foe.village.id) ?? [0, 0, false]; lostFolk.set(foe.village.id, [n + (foe.type === "nachbar" ? 1 : 0), clock, watch || foe.type === "nachtwaechter"]); } return false; });
function villageTheft(x, y) { // hat das einer gesehen?
  if (landHere?.kind !== "dorf" || alarmed()) return; const near = folkOf(landHere).filter(foe => heroFrom(foe) < 120 && clearLine(foe) && !offScreen(foe.x, foe.y)); if (!near.length) return;
  for (const foe of near) { foe.look2 = clock + 120; foe.wait = 0; } alarm.warned++; if (alarm.warned > 1 || Math.random() < 0.4) raiseAlarm(landHere, near[0]); else announce("Einer hat dich gesehen und sagt nichts. Noch einmal, und er sagt was.", 3200, { now: true });
}
function updateAlarm() {
  if (alarm.until && alarm.until <= clock) { alarm.until = 0; alarm.warned = 0; announce("Im Dorf wird es wieder ruhig. Alle gucken woandershin.", 2800); sound("quiet", null, 0.5); }
  if (alarmed() && !inside && landHere?.kind !== "dorf" && clock % 60 === 0) alarm.until = Math.min(alarm.until, clock + 60 * 8); // draußen vergessen sie dich schneller
  if (racket > lastRacket + 4 && landHere?.kind === "dorf" && !alarmed()) { const near = folkOf(landHere).filter(foe => heroFrom(foe) < 170); if (near.length) { for (const foe of near) foe.look2 = clock + 100; if ((alarm.warned += 0.34) > 1.2) raiseAlarm(landHere, near[0]); else if (alarm.warned < 0.5) announce("Es wird still. Alle horchen in deine Richtung.", 2600, { now: true }); } } lastRacket = racket;
}
const eyeOf = foe => [foe.x + foe.ax * 5, foe.y - 6 + foe.ay * 3];
GROUND_PAINTERS.push(() => { for (const foe of foes) { // Lichtkegel der Laterne
  if (foe.type !== "nachtwaechter" || !foe.calm || foe.gone) continue; const [x, y] = eyeOf(foe), a = Math.atan2(foe.ay, foe.ax), far = WATCH_FAR * unseen(); ctx.fillStyle = `rgba(255, ${Math.round(216 - foe.notice * 150)}, 102, 0.13)`; ctx.beginPath(); ctx.moveTo(x - camera.x, y - camera.y); for (let i = -4; i <= 4; i++) ctx.lineTo(Math.round(x + Math.cos(a + i * 0.165) * far - camera.x), Math.round(y + Math.sin(a + i * 0.165) * far - camera.y)); ctx.fill(); addLight("lantern", x + foe.ax * 26, y + foe.ay * 26); addLight("candle", foe.x - 8 * foe.dir, foe.y - 18); } });
OVER_PAINTERS.push(() => { for (const foe of foes) if (foe.notice > 0.08 && foe.calm && !foe.gone) writeText("?", foe.x - camera.x, foe.y - foe.kind.tall - 14 - camera.y, foe.notice > 0.6 ? "#ff9840" : "#ffd866"); });
STEPS.push(() => { updateLandFoes(); updateBell(); updateStirs(); updateAlarm(); });
remember("bewohner", () => ({ lost: [...lostFolk], nextToll }), data => { lostFolk = new Map(data?.lost); nextToll = data?.nextToll ?? 0; alarm = { until: 0, land: null, warned: 0 }; stirs = []; nextLandFoe = 0; lastRacket = 0; });
