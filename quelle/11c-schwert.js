// SCHWERT: ein Knopf, der Rhythmus entscheidet. Kurz = Stoß, lang = Wisch, halten = Rundumschlag.
// line = [Länge, halbe Breite] trifft gerade nach vorne, arc = [Reichweite, halber Winkel] trifft im Bogen.
// mult = Schaden mal, knock = Rückstoß, push = Ausfallschritt, cancel = ab hier darf der nächste Angriff kommen
Object.assign(SWINGS, {
  charge: { time: 1, hit: 0, flat: true, turn: [[0, 128], [1, 128]], lift: [[0, 0.15], [1, 0.15]] },
  stab: { time: 15, hit: 5, cancel: 10, flat: true, turn: [[0, 10], [0.3, 0], [1, 0]], reach: [[0, -5], [0.34, 9], [0.6, 8], [1, 0]], line: [32, 8], mult: 1, knock: 1, push: 3 },
  slash: { time: 19, hit: 7, cancel: 12, flat: true, turn: [[0, 100], [0.2, 126], [0.55, -88], [0.72, -98], [1, -60]], lift: [[0, 0.2], [0.5, 0], [1, 0.1]], arc: [30, 84], mult: 1.3, knock: 1.7, push: 2, trail: [4, 13] },
  spin: { time: 28, hit: 11, cancel: 23, flat: true, spin: true, turn: [[0, 110], [0.12, 130], [0.82, -252], [1, -262]], arc: [34, 181], mult: 1.9, knock: 3, trail: [4, 24], shake: 3 },
  flurry: { time: 37, hit: [4, 11, 18, 25, 32], cancel: 34, flat: true, turn: [[0, 0], [0.11, 9], [0.3, -13], [0.49, 11], [0.68, -9], [0.86, 0], [1, 0]],
    reach: [[0, -4], [0.11, 10], [0.2, -3], [0.3, 10], [0.39, -3], [0.49, 10], [0.58, -3], [0.68, 10], [0.77, -4], [0.87, 13], [1, 0]], line: [34, 11], mult: 0.8, knock: 0.5, push: 2 },
  heavy: { time: 34, hit: 17, cancel: 28, turn: [[0, 80], [0.36, 168], [0.5, -32], [0.74, -28], [1, 40]], line: [34, 14], mult: 3, knock: 5, push: 6, shake: 6, freeze: 5 },
  cross: { time: 36, hit: [8, 22], cancel: 30, flat: true, turn: [[0, 100], [0.08, 128], [0.28, -92], [0.42, -112], [0.68, 104], [0.78, 114], [1, 70]], arc: [32, 88], mult: 1.7, knock: 2, push: 3, trail: [4, 28], shake: 2 },
  doom: { time: 48, hit: [9, 21, 33], cancel: 42, flat: true, spin: true, turn: [[0, 110], [0.08, 130], [0.86, -950], [1, -960]], arc: [42, 181], mult: 1.5, knock: 2, trail: [4, 42], shake: 4, ring: true },
  // geheime Kombos
  dash: { time: 24, hit: [6, 10, 14], cancel: 19, flat: true, turn: [[0, 6], [1, 0]], reach: [[0, -5], [0.2, 9], [0.7, 9], [1, 0]], line: [26, 13], mult: 1.1, knock: 0.6, dash: [4, 14, 5.4], once: true },
  grave: { time: 38, hit: 18, cancel: 30, turn: [[0, 80], [0.34, 168], [0.48, -40], [0.8, -36], [1, 40]], line: [26, 13], mult: 1.6, knock: 2, shake: 6, shot: "bones" },
  reap: { time: 30, hit: 12, cancel: 24, flat: true, spin: true, turn: [[0, -110], [0.12, -130], [0.8, 220], [1, 230]], arc: [36, 181], mult: 1.7, knock: -2.4, trail: [4, 26], heal: 1, tint: "#f07078" },
  moon: { time: 24, hit: 9, cancel: 18, flat: true, turn: [[0, 100], [0.2, 126], [0.5, -92], [1, -60]], arc: [30, 84], mult: 1.2, knock: 1, trail: [4, 14], shot: "moon", tint: "#a8c0e4" },
  guard: { time: 1, hit: 0, flat: true, turn: [[0, -78], [1, -78]], reach: [[0, 5], [1, 5]], grip: -1.7 }, // Klinge quer vor dem Körper
  punch: { time: 15, hit: 5, cancel: 10, flat: true, turn: [[0, 0], [1, 0]], reach: [[0, -2], [0.34, 8], [0.6, 7], [1, 0]], line: [21, 9], mult: 1, knock: 1.5, push: 2 }, // ohne Schwert: Faust oder Axt
  hack: { time: 24, hit: 10, cancel: 19, flat: true, turn: [[0, 100], [0.3, 132], [0.55, -60], [1, -30]], lift: [[0, 0.2], [1, 0.1]], arc: [28, 74], mult: 0.8, knock: 2, push: 2 },
  last: { time: 84, hit: 46, cancel: 78, flat: true, spin: true, turn: [[0, 110], [0.5, 130], [0.6, -260], [1, -270]], arc: [150, 181], mult: 6, knock: 7, trail: [40, 54], shake: 12, freeze: 8, ring: true, last: true },
});
const COMBOS = {
  "···": { name: "Stichregen", type: "flurry", text: "Fünf schnelle Stiche hintereinander." },
  "··–": { name: "Herzbrecher", type: "heavy", text: "Stich, Stich, dann ein Hieb von oben. Wirft weit zurück." },
  "–·–": { name: "Blutkreuz", type: "cross", text: "Hieb, Stich, Hieb: zwei gekreuzte Schnitte." },
  "–––": { name: "Todeskreis", type: "doom", text: "Drei volle Drehungen. Gut, wenn sie von allen Seiten kommen." },
  // geheime Kombos haben vier Zeichen. Jede steht für einen Buchstaben im Morsealphabet.
  "·––·": { name: "Schattenschritt", type: "dash", letter: "P wie Pfad", text: "Du rennst mitten durch die Gegner. Dabei trifft dich keiner.", secret: true },
  "––··": { name: "Knochensaat", type: "grave", letter: "Z wie Zahn", text: "Das Schwert fährt in den Boden, und vor dir schießen Knochen heraus.", secret: true },
  "–···": { name: "Seelenernte", type: "reap", letter: "B wie Blut", text: "Zieht Gegner zu dir heran und heilt dich.", secret: true },
  "·–··": { name: "Nachtmond", type: "moon", letter: "L wie Licht", text: "Eine Klinge aus Licht fliegt geradeaus. Gut für alles, was weit weg steht.", secret: true },
  "···–––···": { name: "Letzter Ruf", type: "last", text: "SOS. Ein Rundschlag über den halben Bildschirm, höchstens einmal pro Minute.", secret: true },
};
let found = new Set(); // entdeckte geheime Kombos
const TAP_TIME = 200, CHARGE_TIME = 560, BEAT_GAP = 620; // Millisekunden
const sword = { since: 0, last: 0, beats: "", history: "", gaps: [], queue: [], flip: false, lastCall: -99999 };
const swordFor = () => toolFor({ tool: "sword", level: 1 });
TOOLS.faust = { name: "Faust", tool: "fist", level: 0, power: 0.8, tones: TONES.wood };
const weaponFor = () => swordFor() ?? toolFor({ tool: "axe", level: 1 }) ?? toolFor({ tool: "pick", level: 1 }) ?? "faust"; // zur Not alles, was man hat
const armed = () => !!swordFor() || hinted.has("fight"); // ab dem ersten Schwert oder dem ersten Monster
const charging = () => sword.since > 0 && performance.now() - sword.since > TAP_TIME && !!swordFor();

const timeOf = e => e?.timeStamp || performance.now(); // Zeit des Fingers, nicht die der Rechnung: ruckelt das Bild, stimmt der Rhythmus trotzdem
function pressSword(e) {
  if (tuned) { pressKey(e); return; } // am Funkgerät ist sie die Morsetaste
  if (vitals.dead || vitals.stun || roll || wriggle()) return;
  aim = null; // Schwert geht vor
  if (swordFor()) sword.since = timeOf(e); else if (armed()) queueStrike(weaponFor() === "faust" ? "punch" : "hack");
}
function releaseSword(e) {
  if (tuned) { releaseKey(e); return; }
  if (!sword.since) return;
  const now = timeOf(e), held = now - sword.since, gap = sword.since - sword.last;
  sword.since = 0; sword.last = now;
  if (held >= CHARGE_TIME) { sword.beats = sword.history = ""; queueStrike(styleOf(swordFor()).hold); showBeats(); }
  else beat(held < TAP_TIME ? "·" : "–", gap);
}
function beat(symbol, gap) { // ein Schlag im Rhythmus
  if (gap > BEAT_GAP) { sword.beats = sword.history = ""; sword.gaps = []; }
  sword.beats += symbol; sword.history = (sword.history + symbol).slice(-9); sword.gaps.push(gap);
  const rhythm = [sword.history, sword.beats.slice(-4), sword.beats.slice(-3)].find(part => comboFor(part)), combo = rhythm && comboFor(rhythm); // die längste zählt
  if (!combo) { const { tap, long } = styleOf(swordFor()); queueStrike(symbol === "·" ? tap : long); showBeats(); return; }
  const pause = (sword.gaps.at(-1) + sword.gaps.at(-2)) / 2, bonus = 1 + 0.5 * Math.max(0, Math.min(1, (420 - pause) / 300)); // schneller Rhythmus trifft härter
  if (combo.type === "last" && clock - sword.lastCall < 60 * 60) { queueStrike("stab"); toast("Das ging gerade erst. Warte noch ein bisschen."); return; }
  if (combo.type === "last") sword.lastCall = clock;
  if (combo.secret && !found.has(rhythm)) { found.add(rhythm); announce(`Geheime Kombo entdeckt: ${combo.name}`, 3500); save(); }
  queueStrike(combo.type, { combo: combo.name, bonus });
  showBeats(combo.name, bonus > 1.35);
  sword.beats = ""; if (rhythm.length > 4) sword.history = "";
  sound("combo");
}
function queueStrike(type, extra) {
  if (extra) sword.queue = sword.queue.slice(-1); // eine Kombo wartet nicht hinter alten Stößen
  if (sword.queue.length < 2) sword.queue.push({ type, bonus: 1, ...extra });
}
let beatTimer = 0;
function showBeats(name, fast) { // Rhythmus über den Tasten anzeigen
  const parts = [beats(sword.beats)];
  if (name) parts.unshift(element("b", name + (fast ? "!" : "")));
  $("combo").replaceChildren(...parts); $("combo").classList.add("show");
  clearTimeout(beatTimer); beatTimer = setTimeout(() => $("combo").classList.remove("show"), name ? 1300 : BEAT_GAP + 100);
}
let shownSword = null;
function showSword() { // Taste erscheint mit dem ersten Schwert
  const id = tuned ? "morsetaste" : armed() ? weaponFor() : null, rune = activeRune(), state = id && id + rune + runeLevel(rune);
  $("guard").hidden = !id || !!tuned;
  if (state === shownSword) return;
  if (id && !shownSword && swordFor()) hint("sword", "Neue Taste: das Schwert. Kurz tippen, lang drücken oder gedrückt halten.", 4200);
  shownSword = state; $("sword").hidden = !id;
  if (id) fillSlot($("sword"), id); else sword.since = 0;
  if (id && rune && !tuned) { const mark = new Image(); mark.src = icons["rune" + rune + runeLevel(rune)]; mark.alt = ""; mark.className = "mark"; $("sword").append(mark); }
}

function updateSword(input) {
  if (charging()) {
    const full = performance.now() - sword.since >= CHARGE_TIME;
    if (full && !sword.full) { sound("charged"); for (let i = 0; i < 8; i++) spark(hero.x + 8 + Math.cos(i * 0.8) * 10, hero.y + 10 + Math.sin(i * 0.8) * 7); }
    sword.full = full;
    if (full && clock % 5 === 0) spark(hero.x + Math.random() * 16, hero.y + 12);
  } else sword.full = false;
  if (!sword.queue.length || (swing?.sword && swing.t < SWINGS[swing.type].cancel) || scytheOut()) return; // eine geworfene Sense muss erst zurück
  const next = sword.queue.shift(), id = next.type === "punch" || next.type === "hack" ? weaponFor() : swordFor();
  if (!id) return;
  if (input.x || input.y) { // mit gedrücktem Stick bestimmt er die Richtung
    const { x, y } = { x: input.x < 0 ? "left" : "right", y: input.y < 0 ? "up" : "down" };
    if (!input.y) hero.dir = x; else if (!input.x) hero.dir = y; else if (hero.dir !== x && hero.dir !== y) hero.dir = x;
  } else aimSword();
  sword.flip = next.type === "slash" || SWINGS[next.type].swap ? !sword.flip : false; // aufeinanderfolgende Hiebe kommen abwechselnd von links und rechts
  swing = { ...next, id, t: 0, sword: true, flip: sword.flip, done: new Set() };
  target = null;
  sound(swingSound(next.type));
}
function strikeStep(now) { // Ausfallschritt und Gleiten
  const { type, t } = now; styleStep(now);
  const { push = 0, hit, dash } = SWINGS[type], [dx, dy] = FACING[hero.dir], first = [].concat(hit)[0];
  if (dash && t >= dash[0] && t < dash[1]) {
    vitals.safe = Math.max(vitals.safe, clock + 5); // solange trifft nichts
    for (let i = 0; i < 2; i++) dx ? moveAxis("x", dx * dash[2] / 2, true) : moveAxis("y", dy * dash[2] / 2, true);
    particles.push({ x: hero.x + 8, y: hero.y + 14, z: 0, vx: 0, vy: 0, vz: 0, fall: 0, life: 14, size: 0, ghost: images[({ down: "downStand", up: "upStand", right: "sideStand", left: "sideStandMirror" })[hero.dir]] });
  } else if (push && t <= first) dx ? moveAxis("x", dx * push / first, false) : moveAxis("y", dy * push / first, false);
}

// Alles, was man treffen kann: { x, y, r, hurt(Schaden, Richtung x, Richtung y, Angaben) }
let foes = [];
function victims(range = 48) {
  const [fx, fy] = feet(), cx = Math.floor(fx / TILE), cy = Math.floor(fy / TILE), reach = Math.ceil(range / TILE), list = [];
  for (const foe of foes) if (!foe.gone && !foe.hidden && Math.hypot(foe.x - fx, foe.y - fy) < range + foe.r) list.push(foe);
  if (trader.here) { const { x, y } = stallSpot(trader.here); if (Math.hypot(x - fx, y - 12 - fy) < range + 26) list.push({ x, y: y - 12, r: 20, plant: true, hurt: strikeTrader }); }
  for (let y = cy - reach; y <= cy + reach; y++) for (let x = cx - reach; x <= cx + reach; x++) {
    const { object } = tileAt(x, y);
    if (object === "puppe") list.push({ x: x * TILE + 8, y: y * TILE + 11, r: 6, hurt: (damage, dx, dy, info) => hitDummy(x, y, damage, dx, info) });
    else if (object === "part" && RUIN_PARTS[tileAt(x, y).part].breaks) list.push({ x: x * TILE + 8, y: y * TILE + 11, r: 6, plant: true, hurt: () => breakPart(x, y) });
    else if (object?.startsWith("bush")) list.push({ x: x * TILE + 8, y: y * TILE + 11, r: 5, plant: true, hurt: () => cutBush(x, y) });
  }
  return list;
}
function aimSword() { // ohne Stick dreht sich die Figur zum nächsten Gegner
  const [fx, fy] = feet(), near = victims(40).filter(v => !v.plant).sort((a, b) => Math.hypot(a.x - fx, a.y - fy) - Math.hypot(b.x - fx, b.y - fy))[0];
  if (near) faceTo(near.x, near.y);
}
function inReach({ line, arc }, { x, y, r }) {
  const [fx, fy] = feet(), dx = x - fx, dy = y - fy, [ax, ay] = FACING[hero.dir];
  if (line) { const ahead = dx * ax + dy * ay, aside = Math.abs(dx * ay - dy * ax); return ahead > -4 && ahead - r < line[0] && aside < line[1] + r; }
  const distance = Math.hypot(dx, dy), angle = Math.acos(Math.max(-1, Math.min(1, (dx * ax + dy * ay) / (distance || 1)))) * 180 / Math.PI;
  return distance - r < arc[0] && (arc[1] > 180 || angle < arc[1] + 8 || distance < 10);
}
const strikePower = ({ id, type, bonus }) => TOOLS[id].power * SWINGS[type].mult * bonus * runeMight();
function strike(now) {
  const base = SWINGS[now.type], spec = base.grow ? { ...base, arc: [base.arc[0] + base.grow * base.hit.indexOf(now.t), base.arc[1]] } : base, [fx, fy] = feet(); // grow = jede Welle geht weiter
  let hits = 0;
  for (const victim of victims(spec.line?.[0] ?? spec.arc[0])) {
    if (!inReach(spec, victim) || (spec.once && now.done.has(victim))) continue;
    now.done.add(victim);
    if (hurtVictim(victim, strikePower(now) * (spec.tip && Math.hypot(victim.x - fx, victim.y - fy) > 29 ? spec.tip : 1), fx, fy, spec.knock, now)) hits++;
    if (spec.behead && foes.includes(victim) && !victim.gone && !victim.boss && victim.hp < victim.max * spec.behead) hurtVictim(victim, victim.hp + 1, fx, fy, 0, now);
  }
  if (spec.shot) spec.shot === "scythe" ? throwScythe(now) : shoot(spec.shot, now);
  styleStrike(now, hits);
  runeWave(fx, fy, now);
  if (spec.ring) rings.push({ x: fx, y: fy, t: 0, size: spec.arc[0], life: spec.last ? 26 : 12 });
  if (spec.shake) shakeScreen(spec.shake);
  if (spec.last) sound("scream");
  if (hits) { freeze = Math.max(freeze, spec.freeze ?? 2); sound("hit"); if (spec.heal || TOOLS[now.id].level === 5) healHero(spec.heal ? hits * 1.5 : Math.min(hits, now.id === "bluttrinker" ? 9 : 2) * 0.25); } // alles aus Blutstein heilt
}
function hurtVictim(victim, power, fx, fy, knock, info) {
  const lucky = Math.random() < 0.08, damage = power * (0.9 + Math.random() * 0.2) * (lucky ? 1.6 : 1), distance = Math.hypot(victim.x - fx, victim.y - fy) || 1;
  victim.hurt(damage, (victim.x - fx) / distance * knock, (victim.y - fy) / distance * knock, { ...info, lucky });
  if (victim.plant) return false;
  const colors = (info.sword || info.shot) && activeRune() ? runeColors(activeRune()) : ["#fffbe8", "#ffd866", "#f0ece0"];
  for (let i = 0; i < 7; i++) { const a = Math.random() * 6.3, s = 0.8 + Math.random() * 1.6; particles.push({ x: victim.x, y: victim.y, z: 8, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: Math.random(), fall: 0.08, life: 7 + Math.random() * 7, color: colors[i % 3], size: 1, glow: true }); }
  return true;
}

function cutBush(x, y) { // Büsche lassen sich mit dem Schwert schneiden
  const { zone, object } = tileAt(x, y), sweet = berriesAt(x, y);
  taken.add(x + "," + y); refreshTile(x, y);
  burst(x * TILE + 8, y * TILE + 11, 6, ["l", "d", "j"].map(key => ZONES[zone].plants?.[key] ?? COLORS[key]), 14, 1.1);
  if (sweet) dropItem("beere", 1 + Math.round(Math.random()), x * TILE + 8, y * TILE + 10);
  if (Math.random() < 0.3) dropItem("stick", 1, x * TILE + 8, y * TILE + 10);
  sound("cut"); save();
  return object;
}

// Geschosse: fliegen geradeaus und treffen jeden nur einmal
let shots = [], rings = [];
function shoot(kind, now) {
  const [dx, dy] = FACING[hero.dir], [fx, fy] = feet();
  shots.push({ kind, x: fx + dx * 14, y: fy + dy * 12, dx, dy, t: 0, life: kind === "moon" ? 44 : 30, speed: kind === "moon" ? 3.1 : 3, power: strikePower(now) * (kind === "moon" ? 1.1 : 1), done: new Set(), info: now });
}
function updateShots() {
  for (const shot of shots) {
    if (shot.kind === "arrow" || shot.kind === "scythe") { shot.kind === "arrow" ? flyArrow(shot) : flyScythe(shot); continue; }
    shot.t++; shot.x += shot.dx * shot.speed; shot.y += shot.dy * shot.speed;
    if (shot.kind === "bones" && shot.t % 4 === 0) { burst(shot.x, shot.y, 1, ["#b8a888", "#8c7c64", "#5a4840"], 5, 0.9); shakeScreen(2); }
    const tile = tileAt(Math.floor(shot.x / TILE), Math.floor(shot.y / TILE));
    if (shot.kind === "moon" && tile.object && !tile.walk && !["puppe"].includes(tile.object) && !tile.object.startsWith("bush")) { shot.life = 0; burst(shot.x, shot.y, 8, ["#a8c0e4", "#f4f9ff"], 8); }
    for (const victim of victimsAt(shot.x, shot.y, 11)) {
      const id = victim.plant || !foes.includes(victim) ? Math.round(victim.x) + "," + Math.round(victim.y) : victim;
      if (shot.done.has(id)) continue;
      shot.done.add(id); hurtVictim(victim, shot.power, shot.x - shot.dx * 8, shot.y - shot.dy * 8, 1.5, shot.info);
    }
  }
  shots = shots.filter(shot => shot.t < shot.life);
  for (const ring of rings) ring.t++;
  rings = rings.filter(ring => ring.t < ring.life);
}
const victimsAt = (x, y, r) => victims(180).filter(v => Math.hypot(v.x - x, v.y - y) < r + v.r);
function drawShot(shot) {
  const { kind, x, y, dx, dy, t } = shot; if (kind === "arrow") { drawArrow(shot); return; } if (kind === "scythe") { drawScythe(shot); return; }
  const px = Math.round(x - camera.x), py = Math.round(y - camera.y);
  if (kind === "bones") { // Knochenspitzen brechen aus dem Boden
    for (let i = 0; i < 5; i++) {
      const back = i * 8, age = t - i * 2.6, high = Math.round(Math.max(0, Math.sin(Math.min(1, age / 9) * Math.PI)) * 15), sx = px - dx * back + (i % 2 ? 3 : -3), sy = py - dy * back;
      if (age < 0 || !high) continue;
      ctx.fillStyle = "#15121c"; ctx.fillRect(sx - 3, sy - high - 1, 6, high + 2); ctx.fillStyle = "#b8a888"; ctx.fillRect(sx - 2, sy - high, 4, high); ctx.fillStyle = "#f0ece0"; ctx.fillRect(sx - 1, sy - high - 2, 2, high);
    }
    return;
  }
  for (let i = -9; i <= 9; i++) for (let n = 0; n < 4; n++) { // Mondsichel
    const bend = Math.round((1 - (i / 9) ** 2) * 6) - n, wide = Math.abs(i) > 7 ? 1 : Math.abs(i) > 4 ? 2 : 4;
    if (n >= wide) continue;
    ctx.fillStyle = n ? "#a8c0e4" : "#f4f9ff"; ctx.fillRect(px + dx * bend + (dx ? 0 : i), py - 7 + dy * bend + (dx ? i : 0), 1, 1);
  }
  addLight("mushroom", x, y - 7);
}
function drawRings(loud = false) { // Druckwelle beim Todeskreis. loud = Lärmkreise, die liegen über der Dunkelheit
  for (const { x, y, t, size, life, slow, tint = "240, 236, 224", noise = false } of rings) {
    if (noise !== loud) continue;
    const r = size * (slow ? t / life : 0.5 + 0.5 * t / life), steps = Math.round(r * 2.2);
    ctx.fillStyle = `rgba(${tint}, ${0.6 * (1 - t / life)})`;
    for (let i = 0; i < steps; i++) { const a = i / steps * Math.PI * 2; ctx.fillRect(Math.round(x + Math.cos(a) * r - camera.x), Math.round(y + Math.sin(a) * r * 0.8 - camera.y), 2, 1); }
  }
}
function drawTrail(now, x, y) { // Schweif hinter der Klinge
  const { trail, time, tint } = SWINGS[now.type], tip = { hammer: 13, sense: 18, speer: 23 }[TOOLS[now.id].style] ?? 15 + (TOOLS[now.id].level > 3 ? 2 : 0);
  if (!trail) return;
  for (let i = 48; i >= 0; i--) { // in kleinen Schritten, damit keine Lücken entstehen
    const t = now.t - i * 0.1;
    if (t < trail[0] || t > trail[1]) continue;
    const { along, hand } = swingPose(now.type, t / time, hero.dir, now.flip), hx = x + hand[0], hy = y + hand[1];
    ctx.globalAlpha = 0.34 * (1 - i / 49);
    ctx.fillStyle = tint ?? (activeRune() ? RUNE_TONES[activeRune()][1] : TOOLS[now.id].tones.M);
    for (let r = 8 + i * 0.12; r <= tip; r += 1) ctx.fillRect(Math.round(hx + along[0] * r), Math.round(hy + along[1] * r), 1, 1);
  }
  ctx.globalAlpha = 1;
}

// Übungspuppe neben der Hütte: zeigt Treffer, Schaden und die letzte Kombo
const dummy = { key: "", at: -999, hits: 0, total: 0, dir: 1, combo: "" };
function hitDummy(x, y, damage, dx, { combo, lucky }) {
  if (clock - dummy.at > 150 || dummy.key !== x + "," + y) Object.assign(dummy, { hits: 0, total: 0, combo: "" });
  Object.assign(dummy, { key: x + "," + y, at: clock, hits: dummy.hits + 1, total: dummy.total + damage, dir: dx < 0 ? -1 : 1, combo: combo ?? dummy.combo });
  floatText(Math.max(1, Math.round(damage)) + (lucky ? "!" : ""), x * TILE + 8, y * TILE - 12, lucky ? "#ffd866" : "#f0ece0");
  burst(x * TILE + 8, y * TILE + 11, 10, ["#d8b868", "#a88444", "#f0d890"], 6, 0.9);
}
function drawDummy(x, y, left, bottom) {
  const age = dummy.key === x + "," + y ? clock - dummy.at : 999, image = PROPS.puppe;
  drawBent(image, left + 8 - (image.width >> 1), bottom - image.height + 2, age < 60 ? Math.round(Math.cos(age / 3.2) * 9 * (1 - age / 60) ** 2) * dummy.dir : 0);
}
function drawDummyText() {
  if (clock - dummy.at > 170) return;
  const [x, y] = dummy.key.split(",").map(Number), px = x * TILE + 8 - camera.x, py = (y + 1) * TILE - camera.y;
  if (dummy.combo) writeText(dummy.combo, px, py + 2, "#ffd866");
  writeText(`${dummy.hits} Treffer  ${Math.round(dummy.total)} Schaden`, px, py + (dummy.combo ? 10 : 2), "#b8a888");
}
