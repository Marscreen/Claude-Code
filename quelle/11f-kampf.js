// HÜTER, BELAGERUNG UND DEIN ALTES ICH
const HERO_POWERFUL = { type: "swipe", from: 0, to: 30, wind: 24, time: 16, rest: 34, range: 32, angle: 80 };
FOES.altesich = { name: "Dein altes Ich", cause: "Du selbst", hp: 16, power: 1.5, speed: 0.86, r: 6, tall: 18, weight: 1.6, sight: 150, colors: ["#a8c0e4", "#5c80c8", "#f4f9ff"],
  moves: [HERO_POWERFUL, { type: "leap", from: 34, to: 80, wind: 22, time: 14, speed: 4, rest: 40, reach: 12 }] };
function updateGhosts() { // steht dort auf, wo du gestorben bist
  if (clock % 30 || vitals.dead) return;
  for (const own of ghosts) {
    if (heroFrom(own) > 11 * TILE || foes.some(foe => foe.own === own && !foe.gone)) continue;
    const foe = spawnFoe("altesich", own.x, own.y, { level: zoneAt(depth(own.x / TILE, own.y / TILE)) });
    foe.own = own; foe.hp = foe.max = 14 + own.level * 6; foe.power = 1.5 + own.level * 0.3; foe.alpha = 0.85;
    announce("Dein altes Ich hat dich entdeckt.", 2600); sound("ghost");
  }
}
function loseGhost({ own, x, y }) { // du bekommst alles zurück
  ghosts = ghosts.filter(one => one !== own);
  const back = [...own.items];
  for (const [place, id] of Object.entries(own.worn)) { const at = back.findIndex(item => item.id === id); if (id && !vitals.worn[place] && at >= 0) { vitals.worn[place] = id; back.splice(at, 1); } }
  for (const { id, count, ...extra } of back) if (ITEMS[id]) dropItem(id, count, x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 10, { extra: Object.keys(extra).length ? extra : undefined });
  dressHero(); healHero(4); sound("release"); announce("Geschafft. Du hast deine Sachen wieder.", 4200); inventoryChanged(); writeSave();
}

// BELAGERUNG: Wer ein Haus hat, bekommt ab und zu Besuch
let siege = null, nextSiege = 60 * 60 * 12, sieges = 0;
function updateSiege() {
  if (!siege) {
    if (clock % 60 || clock < nextSiege || vitals.dead || !rooms.length || !swordFor() || foes.some(foe => foe.boss && foe.state !== "sleep")) return;
    const near = rooms.map(room => ({ x: (room.left + room.right + 1) * 8, y: (room.top + room.bottom + 1) * 8 })).sort((a, b) => heroFrom(a) - heroFrom(b))[0];
    if (heroFrom(near) < 15 * TILE) startSiege(near);
    return;
  }
  siege.t++;
  if (siege.t === 460 || siege.t === 1500) { // zwei Wellen
    const list = WILD_FOES[siege.level], count = siege.t === 460 ? Math.ceil(siege.count / 2) : Math.floor(siege.count / 2);
    for (let i = 0; i < count; i++) {
      const spot = freeSpot(siege.x, siege.y, 150, 270), type = pickWeighted(list);
      if (spot) spawnFoe(type, ...spot, { level: siege.level, state: "chase", siege: true });
    }
    sound("howl"); shakeScreen(4); if (siege.t === 460) announce("Da sind sie!", 1800);
  }
  if (siege.t % 240 === 0) for (const foe of foes) if (foe.siege && !foe.gone && !foe.kind.flies && !foe.kind.ghostly && offScreen(foe.x, foe.y, 40) && noWay(Math.floor(foe.x / TILE), Math.floor(foe.y / TILE))) { // wer keinen Weg findet, kommt von woanders
    const spot = freeSpot(siege.x, siege.y, 150, 270); if (spot) [foe.x, foe.y] = spot;
  }
  if (siege.t > 1520 && !foes.some(foe => foe.siege && !foe.gone)) endSiege(true);
  else if (heroFrom(siege) > 45 * TILE) endSiege(false);
}
function startSiege(near) {
  const blade = TOOLS[swordFor()]?.level ?? 0;
  siege = { t: 0, x: near.x, y: near.y, count: 4 + Math.min(6, sieges), level: Math.max(zoneAt(depth(near.x / TILE, near.y / TILE)), Math.min(3, Math.floor((blade - 1) / 2))) };
  announce("Da kommt eine ganze Horde auf dein Haus zu. Tür zu und Schwert raus!", 5000); sound("horn"); startGust(7);
}
function endSiege(won) {
  const { x, y, level } = siege;
  siege = null; nextSiege = clock + 60 * 60 * (14 + Math.random() * 8);
  if (!won) { for (const foe of foes) if (foe.siege) foe.gone = true; return; }
  sieges++; sound("quiet");
  const [fx, fy] = feet(), near = heroFrom({ x, y }) < 220 ? [fx, fy + 14] : [x, y];
  for (const [id, count] of rollLoot("chest", level)) dropItem(id, count, ...near);
  dropItem("funke", 2, ...near);
  announce("Sie ziehen ab. Für heute hast du Ruhe.", 4600); save();
}

// HÜTER. Reihenfolge wie RUIN_KINDS. phase: 2 = erst ab der Hälfte ihres Lebens
const BOSS_TONES = { wurzelvater: { ...TONES.lindrel, "*": "#ffe88c" }, moosgraf: { "*": "#b8f078" }, schweigende: { "*": "#ffffff" }, greyvogt: { "*": "#d8f0ff" }, schlaechter: { "*": "#ff5050" }, blutaebtissin: { "*": "#ff3040" }, pflanzer: { ...TONES.aurgrey, "*": "#ffd34c" }, letztesonne: { "*": "#fffbe8" } };
const BOSSES = [
  { id: "wurzelvater", name: "Der Wurzelvater", words: "Er stand schon hier, bevor es die Ruine gab, und umziehen will er nicht.", hp: 130, power: 2.4, speed: 0.24, r: 19, tall: 80, pause: 58, trophy: "wurzelherz", colors: ["#8a5c38", "#66412a", "#4f8a44"], moves: [
    { type: "swipe", from: 0, to: 62, wind: 40, time: 20, rest: 40, range: 64, angle: 90, push: 4.5 },
    { type: "marks", from: 30, to: 320, wind: 26, time: 92, rest: 40, kind: "root", count: 6, every: 15, delay: 46, pattern: "follow" },
    { type: "summon", from: 0, to: 320, wind: 40, time: 24, rest: 30, foe: "wurzling", count: 2, most: 3 },
    { type: "marks", phase: 2, from: 0, to: 320, wind: 40, time: 60, rest: 60, kind: "root", count: 6, every: 10, delay: 40, pattern: "star", arms: 6 }] },
  { id: "moosgraf", name: "Der Moosgraf", words: "Dreihundert Jahre hat er gesessen. Jetzt knackt es in allen Gelenken.", hp: 170, power: 2.8, speed: 0.46, r: 14, tall: 74, pause: 46, trophy: "mooskrone", colors: ["#8c8c9c", "#64647a", "#5c7c44"], moves: [
    { type: "swipe", from: 0, to: 54, wind: 42, time: 20, rest: 40, range: 58, angle: 86, push: 4.5 },
    { type: "slam", from: 0, to: 80, wind: 46, time: 22, rest: 56, radius: 38, ahead: 30, after: (foe, x, y) => { for (let i = 0; i < 6; i++) addMark(foe, x + Math.cos(i * 1.05) * 62, y + Math.sin(i * 1.05) * 50, { kind: "stone", delay: 30 + i * 5 }); } },
    { type: "charge", from: 70, to: 220, wind: 38, time: 60, speed: 2.9, rest: 60, reach: 22 },
    { type: "marks", phase: 2, from: 0, to: 320, wind: 36, time: 80, rest: 40, kind: "stone", count: 12, every: 6, delay: 48, pattern: "rain" }] },
  { id: "schweigende", name: "Die Schweigende", words: "Sie legt den Finger auf den Mund. Der Mund ist zugenäht.", hp: 330, power: 3.2, speed: 0.6, r: 11, tall: 80, ghostly: true, pause: 44, trophy: "stummerfaden", colors: ["#c8d0d8", "#626c7c", "#15121c"], moves: [
    { type: "swipe", from: 0, to: 48, wind: 30, time: 18, rest: 34, range: 54, angle: 80 },
    { type: "shriek", from: 0, to: 110, wind: 52, time: 34, rest: 60, radius: 104, stun: 44 },
    { type: "blink", from: 40, to: 320, wind: 26, time: 18, rest: 4 },
    { type: "cast", phase: 2, from: 30, to: 320, wind: 34, time: 48, rest: 40, count: 6, spread: 0.24, speed: 1.7, kind: "mist" },
    { type: "summon", phase: 2, from: 0, to: 320, wind: 40, time: 24, rest: 30, foe: "nebelfrau", count: 1, most: 2 }] },
  { id: "greyvogt", name: "Der Greyvogt", words: "Er bewegt sich nur, wenn du nicht hinguckst.", hp: 420, power: 3.6, speed: 1.5, r: 14, tall: 80, stare: true, pause: 40, trophy: "greyschluessel", colors: ["#c8d0d8", "#97a2b0", "#626c7c"], moves: [
    { type: "swipe", from: 0, to: 62, wind: 34, time: 20, rest: 40, range: 66, angle: 84, push: 5 },
    { type: "marks", from: 40, to: 320, wind: 30, time: 72, rest: 46, kind: "stone", count: 8, every: 8, delay: 52, pattern: "ring" },
    { type: "marks", phase: 2, from: 0, to: 320, wind: 34, time: 54, rest: 50, kind: "stone", count: 7, every: 7, delay: 34, pattern: "line" }] },
  { id: "schlaechter", name: "Der Schlächter", words: "Er bindet sich die Schürze zu und pfeift dabei ein Kinderlied.", hp: 760, power: 5, speed: 0.72, r: 17, tall: 74, pause: 36, trophy: "fleischhaken", colors: ["#c48c68", "#8c1f34", "#b8a888"], moves: [
    { type: "swipe", from: 0, to: 58, wind: 34, time: 20, rest: 36, range: 62, angle: 86, push: 5 },
    { type: "slam", from: 0, to: 70, wind: 44, time: 20, rest: 50, radius: 40, ahead: 32 },
    { type: "charge", from: 60, to: 260, wind: 34, time: 70, speed: 3.5, rest: 40, reach: 24 },
    { type: "hook", from: 56, to: 190, wind: 34, time: 40, rest: 10, reach: 190 }] },
  { id: "blutaebtissin", name: "Die Blutäbtissin", words: "„Zu spät zur Andacht! Das wird Folgen haben.“", hp: 700, power: 4.6, speed: 0.55, r: 12, tall: 82, keep: 92, pause: 34, trophy: "dornenkranz", colors: ["#c8323f", "#8c1f34", "#f0ece0"], moves: [
    { type: "cast", from: 20, to: 320, wind: 34, time: 50, rest: 34, count: 7, spread: 0.2, speed: 2, kind: "blood" },
    { type: "marks", from: 0, to: 320, wind: 34, time: 90, rest: 40, kind: "blood", count: 9, every: 10, delay: 42, pattern: "follow" },
    { type: "shriek", from: 0, to: 84, wind: 44, time: 26, rest: 44, radius: 80, stun: 20, heal: 0.05 },
    { type: "rays", phase: 2, from: 0, to: 320, wind: 40, time: 120, rest: 60, arms: 3, every: 9, turn: 0.21, speed: 1.6, kind: "blood" },
    { type: "summon", phase: 2, from: 0, to: 320, wind: 40, time: 24, rest: 30, foe: "egelbrut", count: 2, most: 3 }] },
  { id: "pflanzer", name: "Der Pflanzer", words: "„Da bist du ja wieder. Dein Platz im Beet ist noch frei.“", hp: 1500, power: 6.4, speed: 0.72, r: 13, tall: 84, pause: 30, trophy: "goldsame", colors: ["#332d3c", "#e0a834", "#4f8a44"], moves: [
    { type: "swipe", from: 0, to: 56, wind: 30, time: 18, rest: 32, range: 62, angle: 80, push: 5 },
    { type: "marks", from: 30, to: 320, wind: 26, time: 70, rest: 34, kind: "root", count: 9, every: 6, delay: 30, pattern: "line" },
    { type: "marks", from: 0, to: 320, wind: 34, time: 90, rest: 40, kind: "root", count: 14, every: 5, delay: 46, pattern: "rain" },
    { type: "summon", from: 0, to: 320, wind: 40, time: 24, rest: 24, foe: "astlaeufer", count: 1, most: 2 },
    { type: "cast", phase: 2, from: 20, to: 320, wind: 26, time: 40, rest: 30, count: 5, spread: 0.26, speed: 2.3 },
    { type: "charge", phase: 2, from: 60, to: 260, wind: 26, time: 60, speed: 3.8, rest: 34, reach: 20 }] },
  { id: "letztesonne", name: "Die letzte Sonne", words: "Guck bloß nicht direkt rein!", hp: 1700, power: 6.2, speed: 0.6, r: 18, tall: 70, flies: 12, keep: 76, pause: 28, trophy: "sonnenscherbe", colors: ["#ffe88c", "#e0a834", "#15121c"], moves: [
    { type: "rays", from: 0, to: 320, wind: 36, time: 130, rest: 40, arms: 4, every: 11, turn: 0.17, speed: 1.6 },
    { type: "cast", from: 0, to: 320, wind: 26, time: 44, rest: 30, count: 5, spread: 0.3, speed: 2.3 },
    { type: "slam", from: 0, to: 90, wind: 40, time: 20, rest: 40, radius: 46, ahead: 20 },
    { type: "glare", from: 0, to: 320, wind: 78, time: 20, rest: 50, stun: 60 },
    { type: "marks", phase: 2, from: 0, to: 320, wind: 34, time: 100, rest: 40, kind: "sun", count: 18, every: 5, delay: 44, pattern: "rain" }] },
];
for (const boss of BOSSES) { boss.weight = 9; boss.cause = boss.name; boss.sight = 74; }
let slain = new Map(), defeated = new Set(); // gefallene Hüter: Feld der Ruine und Zeitpunkt, dazu die Bauarten
Object.assign(MOVES, {
  marks(foe, move, t) { // Wurzeln, Steine, Blut oder Licht in einem Muster
    if (t % move.every !== 1 || t > move.every * move.count) return;
    const n = Math.floor(t / move.every), [hx, hy] = feet(), a = Math.atan2(hy - foe.y, hx - foe.x), put = (x, y) => addMark(foe, x, y, { kind: move.kind, delay: move.delay, power: foe.power * 0.8 });
    if (move.pattern === "follow") put(hx + (Math.random() - 0.5) * 10, hy + (Math.random() - 0.5) * 8);
    if (move.pattern === "ring") n === move.count - 1 ? put(hx, hy) : put(hx + Math.cos(n / (move.count - 1) * 6.28) * 34, hy + Math.sin(n / (move.count - 1) * 6.28) * 28); // erst ein Käfig, dann die Mitte
    if (move.pattern === "rain") { const b = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 96; put(hx + Math.cos(b) * r, hy + Math.sin(b) * r * 0.8); }
    if (move.pattern === "line") { if (!n) foe.lineA = a; for (const side of foe.phase === 2 ? [-0.35, 0, 0.35] : [0]) put(foe.x + Math.cos(foe.lineA + side) * (26 + n * 20), foe.y + Math.sin(foe.lineA + side) * (26 + n * 20)); }
    if (move.pattern === "star") for (let i = 0; i < move.arms; i++) { const b = i / move.arms * 6.28 + n * 0.12; put(foe.x + Math.cos(b) * (30 + n * 20), foe.y + Math.sin(b) * (26 + n * 17)); }
  },
  rays(foe, move, t) { // Geschosse in einer drehenden Spirale
    if (t % move.every === 1) for (let i = 0; i < move.arms; i++) castBolt(foe, foe.x, foe.y - foe.kind.tall / 3, i / move.arms * 6.28 + t * move.turn / move.every * 1.6, { speed: move.speed, kind: move.kind, power: foe.power * 0.6, life: 130 });
  },
  summon(foe, move, t) {
    if (t !== 8) return;
    const alive = foes.filter(one => one.ruin === foe.ruin && one !== foe && !one.gone).length;
    for (let i = 0, n = 0; i < 20 && n < Math.min(move.count, move.most - alive); i++) {
      const a = Math.random() * 6.28, r = 34 + Math.random() * 40, x = foe.x + Math.cos(a) * r, y = foe.y + Math.sin(a) * r;
      if (foeSolid(Math.floor(x / TILE), Math.floor(y / TILE))) continue;
      spawnFoe(move.foe, x, y, { level: foe.level, ruin: foe.ruin }); n++;
    }
    sound("rise", foe, 1.3);
  },
  hook(foe, move, t) { // Haken an der Kette: zieht dich heran
    const out = Math.min(move.reach, t * 9);
    foe.hook = t < 28 ? { x: foe.x + foe.ax * out, y: foe.y - 14 + foe.ay * out } : null;
    if (foe.done || !foe.hook) return;
    const [hx, hy] = feet();
    if (Math.hypot(hx - foe.hook.x, hy - 4 - foe.hook.y) > 13) return;
    const result = hitHero(foe, foe.power * 0.5, { push: 0, stun: 20 }); foe.done = struck(result);
    if (result === "hit") { const n = Math.hypot(hx - foe.x, hy - foe.y) || 1, pull = Math.min(6, n / 17); vitals.px = -(hx - foe.x) / n * pull * 2.4; vitals.py = -(hy - foe.y) / n * pull * 2.4; foe.hook = null; foe.cool = 0; }
  },
  glare(foe, move, t) { // Blendung: Wer hinsieht, wird getroffen
    if (t !== 4) return;
    const [hx, hy] = feet(), [ax, ay] = FACING[hero.dir], n = Math.hypot(foe.x - hx, foe.y - hy) || 1;
    foe.glare = clock; sound("glare");
    if (((foe.x - hx) * ax + (foe.y - hy) * ay) / n > 0.25) { hitHero(foe, foe.power * 0.8, { pierce: true, stun: move.stun, push: 0 }); toast("Du hast reingeguckt!", 1500); }
  },
});
function watchGuardian(ruin) { // der Hüter wartet regungslos auf seinem Zeichen
  if (slain.has(ruin.id) || foes.some(foe => foe.boss && foe.ruin === ruin && !foe.gone)) return;
  const x = ruin.guard[0] * TILE + 8, y = ruin.guard[1] * TILE + 12;
  if (heroFrom({ x, y }) > 15 * TILE) return;
  const boss = BOSSES[ruin.kind], { zone } = RUIN_KINDS[ruin.kind], further = Math.max(0, zoneAt(depth(...ruin.guard)) - zone);
  const foe = spawnFoe(boss.id, x, y, { boss, level: Math.min(3, zone + further), state: "sleep", ruin });
  foe.hp = foe.max = boss.hp * [1, 2.4, 5, 9][further]; foe.power = boss.power * [1, 1.4, 1.9, 2.5][further]; foe.phase = 1; foe.dir = 1; foe.z = 0;
}
function wakeBoss(foe) { setFoe(foe, "roar"); foe.phase = 1; sound("roar"); shakeScreen(10); announce(foe.kind.words, 4200); save(); }
const wakeful = () => foes.find(foe => foe.boss && !foe.gone && foe.state !== "sleep") ?? null; // der Hüter, gegen den man gerade kämpft
function thinkBoss(foe, far) {
  const { kind } = foe, second = foe.hp < foe.max * 0.5;
  if (far > 17 * TILE && !foe.ruin.crypt) { // der Held ist geflohen: zurück aufs Zeichen
    const x = foe.ruin.guard[0] * TILE + 8, y = foe.ruin.guard[1] * TILE + 12;
    Object.assign(foe, { x, y, hp: foe.max, phase: 1, z: 0, hook: null }); setFoe(foe, "sleep"); return;
  }
  if (second && foe.phase === 1) { foe.phase = 2; setFoe(foe, "roar"); foe.t = 30; sound("roar"); shakeScreen(8); burst(foe.x, foe.y, kind.tall / 2, kind.colors, 30, 2); return; }
  if (foe.cool <= 0) {
    const fits = kind.moves.filter(move => far >= move.from && far <= move.to && (move.phase ?? 1) <= foe.phase && move !== foe.last && !(move.type === "summon" && foes.filter(one => one.ruin === foe.ruin && one !== foe && !one.gone).length >= move.most));
    if (fits.length) { const move = fits[Math.floor(Math.random() * fits.length)]; foe.last = move; beginMove(foe, foe.phase === 2 ? { ...move, wind: Math.round(move.wind * 0.8), rest: Math.round(move.rest * 0.75) } : move); return; }
    foe.last = null;
  }
  const [hx, hy] = feet(), [ax, ay] = FACING[hero.dir], watched = kind.stare && ((foe.x - hx) * ax + (foe.y - hy) * ay) / (far || 1) > 0.4;
  if (watched) return; // der Greyvogt steht still, solange man ihn ansieht
  if (kind.keep && Math.abs(far - kind.keep) < 18) circle(foe, kind.speed); else if (kind.keep && far < kind.keep) approach(foe, kind.speed, true); else if (far > foe.r + 14) approach(foe, kind.speed * (foe.phase === 2 ? 1.25 : 1));
  if (foe.tear && Math.hypot(foe.tear[0] * TILE + 8 - foe.x, foe.tear[1] * TILE + 8 - foe.y) < 24) { hurtPart(...foe.tear, 999, null); foe.tear = null; } // Hüter gehen durch Wände wie durch Papier
}
function bossFalls(foe) {
  const { kind, ruin, level, x, y } = foe, first = !defeated.has(ruin.kind), drop = (id, count) => { if (count) dropItem(HERE[id]?.[level] ?? id, count, x, y, { vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2 }); };
  slain.set(ruin.id, clock); defeated.add(ruin.kind); visionAt = clock + 280; // dann folgt die Erinnerung
  for (const one of foes) if (one.ruin === ruin && one !== foe && !one.gone) { one.gone = true; fades.push({ image: foePose(one).image, x: one.x, y: one.y, t: 0 }); }
  for (const [nx, ny] of ruin.nests) nestRest.set(nx + "," + ny, clock + NEST_REST * 3);
  marks = []; bolts = []; freeze = 14; shakeScreen(14); sound("bossfall");
  for (let i = 0; i < 5; i++) burst(x + (Math.random() - 0.5) * 30, y - Math.random() * kind.tall * 0.8, 6, kind.colors, 14, 1.8);
  dropItem("hueterherz", first ? 1 : 0, x, y); drop(kind.trophy, 1); drop("barren", 5 + Math.floor(Math.random() * 4)); drop("erz", 4 + Math.floor(Math.random() * 5)); drop("holz", 4); drop("funke", 4);
  announce(`${kind.name} ist besiegt.`, 5000); writeSave();
}
