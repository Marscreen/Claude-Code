// FERNKAMPF: Bogen, Knallschädel und Totengriff. Was davon im Gürtel gewählt ist, liegt auf der großen Taste.
// Halten = zielen, loslassen = schießen. Wer auf die Welt tippt, schießt von selbst dorthin.
const BOWS = {
  krummast: { name: "Krummast", text: "Bogen aus krummem Lindrel. Sieht nach nichts aus, trifft aber.", level: 1, power: 4 },
  greyheuler: { name: "Greyheuler", text: "Bogen aus Eldgrey. Er heult, und wen er trifft, der erschrickt.", level: 2, power: 10 },
  blutpfeifer: { name: "Blutpfeifer", text: "Bogen aus Greyred. Jeder Treffer gibt dir etwas Leben zurück.", level: 3, power: 20 },
  seelenrufer: { name: "Seelenrufer", text: "Bogen aus Aurgrey. Voll gespannt drei Pfeile zum Preis von einem.", level: 4, power: 34 },
};
const ARROWS = { // mult = Schaden mal, through = durch so viele geht er durch
  kieselpfeil: { name: "Kieselpfeil", text: "Ein Stock mit einem spitzen Stein vorne dran.", mult: 1, through: 1 },
  knochenpfeil: { name: "Knochenpfeil", text: "Geht durch den Ersten durch und trifft noch den dahinter.", mult: 1.35, through: 2 },
  brandpfeil: { name: "Brandpfeil", text: "Setzt in Brand, was er trifft. Bei Regen zischt er nur.", mult: 0.9, through: 1, fire: true },
};
for (const [id, bow] of Object.entries(BOWS)) { TOOLS[id] = { ...bow, tool: "bow", stack: 1, tones: BOW_LOOKS[id].tones }; newItem(id, { ...TOOLS[id], gear: "bow", art: bowArt(BOW_LOOKS[id]) }); }
for (const [id, arrow] of Object.entries(ARROWS)) newItem(id, { ...arrow, arrow: true, art: arrowArt(ARROW_LOOKS[id]) });
newItem("knallschaedel", { name: "Knallschädel", text: "Schädel voller Kohle. Werfen und wegrennen. Sprengt auch Felsen.", gear: "bomb", stack: 20, art: bombArt() });
newItem("totengriff", { name: "Totengriff", text: "Knochenhand am Seil. Zieht dich zum Baum und Monster zu dir.", gear: "hook", stack: 1, art: hookArt() });
RECIPES.push({ id: "krummast", at: ["werkbank"], needs: { lindrelholz: 5, fetzen: 3 } }, { id: "greyheuler", at: ["harzofen"], needs: { greyeisenbarren: 2, eldgreyholz: 6, fetzen: 4 } },
  { id: "blutpfeifer", at: ["ritualaltar"], needs: { blutsteinbarren: 3, greyredholz: 8, fetzen: 5 } }, { id: "seelenrufer", at: ["ritualaltar"], needs: { auritbarren: 4, aurgreyholz: 10, fetzen: 6 } },
  { id: "kieselpfeil", at: [], needs: { stick: 1, pebble: 1 }, count: 4 }, { id: "knochenpfeil", at: ["werkbank"], needs: { stick: 1, knochen: 1 }, count: 4 }, { id: "brandpfeil", at: ["werkbank"], needs: { stick: 1, kohle: 1, fetzen: 1 }, count: 4 },
  { id: "knallschaedel", at: ["werkbank"], needs: { knochen: 2, kohle: 3, fetzen: 1 }, count: 2 }, { id: "totengriff", at: ["werkbank"], needs: { greyeisenbarren: 2, knochen: 5, fetzen: 6 } });
Object.assign(PLURAL, { kieselpfeil: "e", knochenpfeil: "e", brandpfeil: "e", knallschaedel: "" });
LOOT.chest.items.push(["kieselpfeil", 4, 9, 2], ["knallschaedel", 1, 2, 1]); LOOT.hort.items.push(["knochenpfeil", 5, 10, 2], ["knallschaedel", 1, 3, 2]); LOOT.crate.items.push(["kieselpfeil", 2, 5, 1]);
Object.assign(SOUNDS, {
  bowdraw: [0.3, 0, sing("sawtooth", 92, 158, 0.42, 0.34, { cut: 720, trem: [23, 0.85], attack: 0.1 }), rush(900, 1500, 0.4, 0.3, { attack: 0.25, q: 2 })],
  bowshot: [0.5, 0.1, sing("triangle", 210, 120, 0.12, 0.8), rush(3200, 900, 0.14, 0.9, { q: 0.9 }), thump(170, 90, 0.06, 0.5)],
  bowhowl: [0.4, 0.5, sing("sine", 620, 410, 0.42, 0.4, { attack: 0.03, vib: [9, 22] }), sing("sine", 930, 610, 0.36, 0.22, { attack: 0.05, vib: [8, 30] })],
  arrowhit: [0.5, 0.08, thump(320, 150, 0.06, 0.9), rush(2200, 900, 0.05, 0.9), sing("triangle", 410, 380, 0.16, 0.2, { trem: [44, 0.9] })],
  toss: [0.35, 0, rush(420, 1300, 0.16, 0.9, { attack: 0.07, q: 0.8 })],
  fuse: [0.26, 0, () => [rush(chance(4200, 6200), 3800, chance(0.05, 0.12), 0.8, { q: 1.4 })]],
  boom: [0.62, 0.5, thump(88, 24, 0.9, 1.1), rush(900, 60, 0.75, 1.1, low), rush(3400, 500, 0.16, 0.7), rush(300, 70, 1.5, 0.5, { at: 0.18, ...low }), ...series(5, i => [rush(chance(1500, 2900), 700, 0.05, 0.5, { at: 0.25 + i * 0.09 + chance(0, 0.05) })])],
  hookout: [0.4, 0.05, rush(700, 2500, 0.2, 0.8, { attack: 0.06, q: 1.2 }), ...series(5, i => [rush(2100, 1700, 0.02, 0.7, { at: 0.05 + i * 0.045, q: 4 })])],
  hookhit: [0.6, 0.1, ...series(4, i => [thump(chance(420, 640), 220, 0.05, 0.6, i * 0.022)]), rush(1700, 700, 0.07, 1)],
  hookpull: [0.42, 0, sing("sawtooth", 118, 206, 0.3, 0.3, { cut: 900, trem: [37, 0.9], attack: 0.04 }), rush(500, 1700, 0.3, 0.6, { attack: 0.12, q: 0.8 })],
});

// ZIELEN
const AIM_RANGE = 170, BOW_FULL = 34, BOW_SNAP = 10, ARROW_SPEED = 5.2, THROW_FAR = 104, FUSE = 78, BLAST = 40, HAND_FAR = 124, LEAST_DRAW = { bow: 8, bomb: 5, hook: 2 };
let aim = null;        // wer gerade zielt: { gear, id, t, angle, foe, point, auto }
let bombs = [];        // gezündete Schädel
let groundFires = [];       // kleine Feuer am Boden
let scorches = [];     // Brandflecken
let hand = null;       // der Totengriff unterwegs
let nextShot = 0;
const gearOf = () => dream ? undefined : ITEMS[slots[selected]?.id]?.gear; // im Traum hat man nichts dabei
const FACE_ANGLE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
const quiver = () => slots.findIndex(slot => ITEMS[slot?.id]?.arrow); // es fliegt immer der Pfeil, der im Rucksack am weitesten vorne liegt
const arrowCount = () => slots.reduce((sum, slot) => sum + (ITEMS[slot?.id]?.arrow ? slot.count : 0), 0);
function clearGear() { aim = hand = null; lookOut.x = lookOut.y = 0; bombs = []; groundFires = []; scorches = []; nextShot = 0; }
function stopsShot(x, y) { // hohe Dinge halten Pfeile auf. Über Wasser, Zäune, Büsche und kleine Steine fliegen sie weg
  const tile = tileAt(x, y), { object, thing } = tile;
  if (tile.growing) return growthOf(x, y) > 3;
  if (!object || tile.walk) return stallCovers(x, y);
  if (thing) return !(["zaun", "grube", "barrikade"].includes(thing.id) || (thing.id === "tuer" && doorOpen(x, y)));
  return !(object === "fence" || object.startsWith("bush") || tile.kind === "rock0" || tile.kind === "log" || (tile.part && RUIN_PARTS[tile.part].low));
}
function clearShot(x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7);
  for (let i = 1; i < n; i++) if (stopsShot(Math.floor((x0 + (x1 - x0) * i / n) / TILE), Math.floor((y0 + (y1 - y0) * i / n) / TILE))) return false;
  return true;
}
const aimable = foe => !foe.gone && !foe.hidden && !["sleep", "still", "rise"].includes(foe.state);
function dummyNear(range) { // die Strohpuppe zählt beim Zielen wie ein Gegner
  const [fx, fy] = feet(), cx = Math.floor(fx / TILE), cy = Math.floor(fy / TILE);
  for (let y = cy - 7; y <= cy + 7; y++) for (let x = cx - 7; x <= cx + 7; x++) if (tileAt(x, y).object === "puppe" && Math.hypot(x * TILE + 8 - fx, y * TILE + 11 - fy) < range) return { x: x * TILE + 8, y: y * TILE + 11, z: 0, r: 6, kind: { tall: 22 }, straw: true };
  return null;
}
function aimFoe(range) { // der Beste zum Anvisieren: nah, sichtbar und möglichst da, wo du hinsiehst
  const [fx, fy] = feet(), [dx, dy] = FACING[hero.dir]; let best = null, bestScore = Infinity;
  for (const foe of foes) {
    if (!aimable(foe)) continue;
    const ex = foe.x - fx, ey = foe.y - fy, far = Math.hypot(ex, ey) || 1, score = far * (1.5 - (ex * dx + ey * dy) / far * 0.5);
    if (far > range || score >= bestScore || offScreen(foe.x, foe.y - 8, -2) || !clearShot(fx, fy, foe.x, foe.y)) continue;
    best = foe; bestScore = score;
  }
  return best ?? dummyNear(range * 0.7);
}
function gearFirst() { // gehört die große Taste jetzt dem Bogen oder dem, was vor dir steht?
  const gear = gearOf(); if (!gear) return false;
  if (!target || target.minor) return true;
  if (gear !== "bow" && (target.harvest || target.crack)) return true; // sonst käme man mit der Knochenhand von keiner Insel mehr weg
  const foe = nearFoe(150); return !!foe && aimable(foe);
}
function lookAt(angle) { const x = Math.cos(angle), y = Math.sin(angle); hero.dir = Math.abs(x) > Math.abs(y) ? x > 0 ? "right" : "left" : y > 0 ? "down" : "up"; }
function startAim(more) {
  const id = slots[selected].id, gear = gearOf();
  if (gear === "bow" && quiver() < 0) { action.held = false; toast("Keine Pfeile mehr. Vier Stück baust du aus einem Stock und einem Stein.", 2600); return false; }
  aim = { gear, id, t: Math.min(0, clock - nextShot), angle: FACE_ANGLE[hero.dir], foe: null, point: null, auto: 0, ...more };
  if (gear === "bow") sound("bowdraw"); return true;
}
function tapGear([tx, ty]) { // auf die Welt getippt: schießt von selbst dorthin
  const x = tx * TILE + 8, y = ty * TILE + 8, gear = gearOf(); if (!gear || aim || hand || swing) return;
  const near = [...foes.filter(aimable)].map(foe => [Math.hypot(foe.x - x, foe.y - foe.z - foe.kind.tall / 3 - y) - foe.r, foe]).sort((a, b) => a[0] - b[0])[0];
  startAim({ auto: gear === "bow" ? BOW_FULL - 8 : 7, point: [x, y], foe: near && near[0] < 15 ? near[1] : null });
}
function aimGear(input) { // true = die große Taste gehört gerade Bogen, Schädel oder Knochenhand
  const gear = gearOf();
  if (hand) { if (action.pressed) action.held = false; return true; }
  if (aim && (panel || roll || vitals.stun || guarding() || aim.id !== slots[selected]?.id)) { aim = null; action.held = false; return true; }
  if (!aim) { if (!gear || !action.pressed || action.tile || !gearFirst()) return false; if (!startAim()) return true; }
  const [fx, fy] = feet(), stick = input.x || input.y, range = GEARS[gear]?.range ?? (gear === "hook" ? HAND_FAR : gear === "bomb" ? THROW_FAR + 8 : AIM_RANGE);
  aim.t++;
  if (aim.foe && !aim.foe.straw && (!aimable(aim.foe) || Math.hypot(aim.foe.x - fx, aim.foe.y - fy) > range + 24)) aim.foe = null;
  if (!aim.point) {
    if (gear === "hook" && stick) aim.foe = null; // die Hand geht dahin, wohin der Steuerkreis zeigt
    else if (!aim.foe && (aim.t < 3 || clock % 8 === 0)) aim.foe = aimFoe(range);
    else if (aim.foe && clock % 30 === 0 && !clearShot(fx, fy, aim.foe.x, aim.foe.y)) aim.foe = null;
  }
  if (aim.foe) aim.angle = Math.atan2(aim.foe.y - fy, aim.foe.x - fx);
  else if (aim.point) aim.angle = Math.atan2(aim.point[1] - fy, aim.point[0] - fx);
  else if (stick) aim.angle = Math.atan2(input.y, input.x);
  lookAt(aim.angle);
  if (gear === "bow" && aim.t === BOW_FULL) { sound("slot", null, 1.6); for (let i = 0; i < 4; i++) spark(fx + Math.cos(aim.angle) * 12, fy - 3 + Math.sin(aim.angle) * 10); }
  if (aim.auto ? aim.t >= aim.auto : !action.held && aim.t >= (LEAST_DRAW[gear] ?? 2)) letGo();
  return true;
}
const lookOut = { x: 0, y: 0 }; // beim Zielen wandert der Blick ein Stück in die Richtung mit
function updateLookOut() {
  const far = aim && aim.t > 0 ? 1 : 0, fast = !far && riding && !rodeo && hero.moving ? (riding.v - 1) * 0.2 : 0, goalX = far ? Math.cos(aim.angle) * viewW * 0.3 : (riding?.dx ?? 0) * viewW * fast, goalY = far ? Math.sin(aim.angle) * viewH * 0.17 : (riding?.dy ?? 0) * viewH * fast * 0.6, ease = far ? 0.13 : riding ? 0.035 : 0.09;
  lookOut.x += (goalX - lookOut.x) * ease; lookOut.y += (goalY - lookOut.y) * ease; if (!far && !fast && Math.abs(lookOut.x) + Math.abs(lookOut.y) < 0.6) lookOut.x = lookOut.y = 0;
}
function inView(angle, most) { // so weit reicht der Bildschirm in diese Richtung. Was man nicht sieht, soll man auch nicht treffen
  const dx = Math.abs(Math.cos(angle)), dy = Math.abs(Math.sin(angle)), x = dx > 0.01 ? (viewW / 2 - 10) / dx + viewW * 0.3 : most, y = dy > 0.01 ? (viewH / 2 - 28) / dy + viewH * 0.17 : most;
  return Math.max(40, Math.min(most, x, y));
}
function throwSpot() { // wo der Schädel landet: je länger du hältst, desto weiter
  const [fx, fy] = feet(), goal = aim.foe ? [aim.foe.x, aim.foe.y] : aim.point; let far = 26 + Math.min(1, Math.max(0, aim.t) / 42) * (inView(aim.angle, THROW_FAR) - 26);
  if (goal) far = Math.min(THROW_FAR + 8, Math.hypot(goal[0] - fx, goal[1] - fy));
  return [fx + Math.cos(aim.angle) * far, fy + Math.sin(aim.angle) * far];
}
function letGo() {
  const now = aim, spot = now.gear === "bomb" ? throwSpot() : null; aim = null; action.held = false;
  if (GEARS[now.gear]) { GEARS[now.gear].fire(now); return; }
  if (now.gear === "bow") looseArrow(now); else if (now.gear === "bomb") throwBomb(...spot); else sendHand(now);
}

// PFEILE
function looseArrow({ id, t, angle, foe }) {
  const at = quiver(); if (at < 0) return;
  const look = slots[at].id, arrow = ITEMS[look], share = Math.min(1, t / BOW_FULL), full = share === 1, snap = full && t <= BOW_FULL + BOW_SNAP, wet = arrow.fire && inRain(), [fx, fy] = feet();
  const speed = ARROW_SPEED * (0.7 + 0.3 * share), power = TOOLS[id].power * arrow.mult * (0.4 + 0.6 * share) * (snap ? 1.3 : 1) * runeMight();
  useUp(at); inventoryChanged(); nextShot = clock + 11;
  for (const side of id === "seelenrufer" && full ? [0, -0.17, 0.17] : [0]) {
    const dx = Math.cos(angle + side), dy = Math.sin(angle + side), far = foe ? Math.max(20, Math.hypot(foe.x - fx, foe.y - fy)) : 120;
    shots.push({ kind: "arrow", look, x: fx + dx * 9, y: fy + dy * 7, z: 8, rise: foe ? (foe.z + Math.min(18, foe.kind.tall * 0.45) - 8) / far : -4 / far, dx, dy, t: 0, life: Math.round(AIM_RANGE * (0.6 + 0.4 * share) / speed), speed, power, done: new Set(), through: arrow.through + (id === "sehnenreisser" ? 1 : 0), fire: !!arrow.fire && !wet, spare: side !== 0, stuck: 0, info: { id, type: "arrow", shot: true, combo: snap ? "Volltreffer" : undefined } });
  }
  sound("bowshot"); if (id === "greyheuler") sound("bowhowl"); if (wet) sound("hiss", null, 0.6); vitals.px -= Math.cos(angle) * 0.5; vitals.py -= Math.sin(angle) * 0.5;
}
function flyArrow(shot) {
  shot.t++;
  if (shot.stuck) { if (!--shot.stuck) endArrow(shot); return; }
  for (let i = 0; i < 2; i++) {
    const nx = shot.x + shot.dx * shot.speed / 2, ny = shot.y + shot.dy * shot.speed / 2, tx = Math.floor(nx / TILE), ty = Math.floor(ny / TILE), tile = tileAt(tx, ty), key = tx + "," + ty;
    if (tile.object === "puppe" && !shot.done.has(key) && Math.hypot(nx - tx * TILE - 8, ny - ty * TILE - 11) < 9) { shot.done.add(key); hitDummy(tx, ty, shot.power, shot.dx, shot.info); stickArrow(shot); return; }
    if (tile.part && !shot.done.has(key)) { const part = RUIN_PARTS[tile.part]; shot.done.add(key); if (part.shot?.(tx, ty, shot)) { stickArrow(shot); return; } if (part.breaks) { breakPart(tx, ty); stickArrow(shot); return; } }
    if (stopsShot(tx, ty)) { if (stallCovers(tx, ty)) strikeTrader(); stickArrow(shot); return; }
    shot.x = nx; shot.y = ny; shot.z = Math.max(1, shot.z + shot.rise * shot.speed / 2);
    for (const foe of foes) {
      if (foe.gone || foe.hidden || shot.done.has(foe) || Math.hypot(foe.x - nx, foe.y - ny) > foe.r + 5) continue;
      shot.done.add(foe); arrowHits(foe, shot);
      if (!--shot.through) { if (!shot.spare && !shot.fire && Math.random() < 0.4) dropItem(shot.look, 1, shot.x, shot.y); shot.life = 0; return; }
    }
  }
  if (shot.fire && shot.t % 2 === 0) particles.push({ x: shot.x, y: shot.y, z: shot.z, vx: 0, vy: 0, vz: 0.25, fall: 0, life: 12, color: ["#ffd866", "#ff9840", "#e8541c"][shot.t % 3], size: 1, glow: true });
  if (shot.t >= shot.life - 1) { const tx = Math.floor(shot.x / TILE), ty = Math.floor(shot.y / TILE); if (openWater(tx, ty)) { splash(shot.x, shot.y, 5); sound("plop", shot, 0.7); shot.life = 0; } else { shot.z = 1; stickArrow(shot); } }
}
function arrowHits(foe, shot) {
  const unaware = foe.state === "idle" || foe.state === "still"; // wer dich noch nicht bemerkt hat, den trifft es härter
  hurtVictim(foe, shot.power * (unaware ? 1.5 : 1), shot.x - shot.dx * 9, shot.y - shot.dy * 9, 1.1, shot.info); sound("arrowhit", foe);
  if (shot.info.id === "blutpfeifer") healHero(0.3);
  if (foe.gone) return;
  if (shot.fire) ignite(foe, 1, TOOLS[shot.info.id].power); if (ARROWS[shot.look]?.poison) { foe.poison = 361; foe.poisonPower = TOOLS[shot.info.id].power * 0.17; }
  if (shot.info.id === "greyheuler" && !foe.boss && !["hit", "trapped", "rise"].includes(foe.state)) stunFoe(foe, 24);
}
function stickArrow(shot) { shot.stuck = 26; shot.life = shot.t + 60; sound("arrowhit", shot, 0.7); burst(shot.x, shot.y, shot.z, ["#8a5c38", "#66412a", "#b8a888"], 3, 0.5); if (shot.fire) { lightGround(shot.x, shot.y, TOOLS[shot.info.id].power); shot.stuck = 8; } }
function endArrow(shot) { shot.life = 0; if (shot.spare || shot.fire) return; if (Math.random() < 0.65) dropItem(shot.look, 1, shot.x, shot.y); else burst(shot.x, shot.y, 2, ["#8a5c38", "#66412a"], 4, 0.6); }
function lightGround(x, y, power) { if (inRain()) { sound("hiss", { x, y }, 0.6); return; } groundFires.push({ x, y, t: 0, life: 260, power }); if (groundFires.length > 24) groundFires.shift(); sound("ignite", { x, y }, 0.7); }
function updateGroundFires() {
  for (const flame of groundFires) {
    flame.t += rainNow() > 0.3 && !heroRoom ? 4 : 1;
    if (flame.t % 5 === 0) particles.push({ x: flame.x + (Math.random() - 0.5) * 7, y: flame.y, z: 2 + Math.random() * 4, vx: 0, vy: 0, vz: 0.35, fall: 0, life: 16, color: ["#ffd866", "#ff9840", "#e8541c"][flame.t % 3], size: 1, glow: true });
    if (flame.t % 12 === 0) for (const foe of foes) if (touchable(foe) && !(foe.burn > 40) && !(foe.kind.flies > 6) && Math.hypot(foe.x - flame.x, foe.y - flame.y) < foe.r + 8) ignite(foe, 1, flame.power);
  }
  groundFires = groundFires.filter(flame => flame.t < flame.life);
}

// KNALLSCHÄDEL
function throwBomb(x, y) {
  const [fx, fy] = feet(), far = Math.hypot(x - fx, y - fy), time = Math.round(11 + far / 6.5);
  useUp(selected); inventoryChanged(); nextShot = clock + 20;
  bombs.push({ x: fx, y: fy, z: 14, vx: (x - fx) / time, vy: (y - fy) / time, fly: time, time, t: 0, fuse: FUSE }); sound("toss"); sound("fuse");
}
function updateBombs() {
  for (const bomb of bombs) {
    bomb.t++;
    if (bomb.fly > 0) {
      const nx = bomb.x + bomb.vx, ny = bomb.y + bomb.vy, s = 1 - (bomb.fly - 1) / bomb.time;
      if (stopsShot(Math.floor(nx / TILE), Math.floor(ny / TILE))) { bomb.vx *= -0.25; bomb.vy *= -0.25; bomb.fly = Math.min(bomb.fly, 7); } else { bomb.x = nx; bomb.y = ny; }
      bomb.z = Math.max(0, 14 * (1 - s) + Math.sin(s * Math.PI) * (8 + bomb.time * 0.7));
      if (!--bomb.fly) { bomb.z = 0; if (openWater(Math.floor(bomb.x / TILE), Math.floor(bomb.y / TILE))) { bomb.sunk = true; splash(bomb.x, bomb.y, 10); sound("plop", bomb); } else { sound("thud", bomb, 0.35); bomb.vx *= 0.4; bomb.vy *= 0.4; bomb.hop = 12; } }
    } else if (bomb.hop > 0) {
      bomb.hop--; bomb.z = Math.sin(bomb.hop / 12 * Math.PI) * 3; const nx = bomb.x + bomb.vx, ny = bomb.y + bomb.vy;
      if (!isSolid(Math.floor(nx / TILE), Math.floor(ny / TILE))) { bomb.x = nx; bomb.y = ny; } bomb.vx *= 0.86; bomb.vy *= 0.86;
    }
    if (!bomb.sunk) { if (bomb.t % 3 === 0) particles.push({ x: bomb.x + 3, y: bomb.y, z: bomb.z + 13, vx: (Math.random() - 0.5) * 0.7, vy: 0, vz: 0.3 + Math.random() * 0.5, fall: 0.03, life: 12, color: bomb.t % 2 ? "#ffd866" : "#ff9840", size: 1, glow: true }); if (bomb.t % 9 === 0) sound("fuse", bomb); }
    if (bomb.t >= bomb.fuse) { bomb.gone = true; explode(bomb.x, bomb.y); }
  }
  bombs = bombs.filter(bomb => !bomb.gone);
}
const blastPower = () => Math.max(8, ...slots.map(slot => { const tool = TOOLS[slot?.id]; return tool?.tool === "sword" || tool?.tool === "bow" ? tool.power * 4.6 * (scarred("hand") ? 1.15 : 1) : 0; }));
function explode(x, y, { power = blastPower(), range = BLAST, sore = 3, cause = "Dein eigener Knallschädel" } = {}) {
  const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE), wet = openWater(tx, ty), done = new Set();
  sound("boom", { x, y }, 1.6); shakeScreen(12); freeze = Math.max(freeze, 3); makeNoise(48);
  rings.push({ x, y, t: 0, size: range + 12, life: 15, tint: "255, 200, 110" }, { x, y, t: 0, size: range * 0.7, life: 24, slow: true, tint: "255, 150, 60" });
  scorches.push({ x, y, t: 0, wet }); if (scorches.length > 20) scorches.shift();
  burst(x, y, 5, ["#ffd866", "#ff9840", "#e8541c", "#4a4656"], 24, 2.1); burst(x, y, 4, ["#f0ece0", "#b8a888", "#8c7c64"], 8, 1.8);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, s = 1 + Math.random() * 2; particles.push({ x, y, z: 6, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.75, vz: 0.4 + Math.random(), fall: 0.03, life: 14 + Math.random() * 16, color: ["#fffbe8", "#ffd866", "#ff9840", "#e8541c"][i % 4], size: 2, glow: true }); }
  for (let i = 0; i < 12; i++) particles.push({ x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 18, z: 4, vx: (Math.random() - 0.5) * 0.3, vy: 0, vz: 0.35 + Math.random() * 0.4, fall: 0, life: 50 + Math.random() * 30, color: i % 2 ? "#4a4656" : "#332d3c", size: 2 });
  for (const foe of [...foes]) {
    const far = Math.hypot(foe.x - x, foe.y - y) || 1, gap = Math.max(0, far - foe.r); if (foe.gone || foe.hidden || gap > range) continue;
    foe.hurt(power * (1 - gap / range * 0.55), (foe.x - x) / far * 5, (foe.y - y) / far * 5, { type: "heavy", blast: true });
  }
  if (wet) { splash(x, y, 26); for (let n = Math.random() < 0.35 ? 2 : 1; n; n--) flingFish(x, y); }
  const reach = Math.ceil(range / TILE);
  for (let j = ty - reach; j <= ty + reach; j++) for (let i = tx - reach; i <= tx + reach; i++) {
    const nx = Math.max(i * TILE, Math.min(x, (i + 1) * TILE)) - x, ny = Math.max(j * TILE, Math.min(y, (j + 1) * TILE)) - y;
    if (Math.hypot(nx, ny) < range * 0.72) blastTile(i, j, done, power, x);
  }
  for (const bomb of bombs) if (!bomb.gone && Math.hypot(bomb.x - x, bomb.y - y) < range) bomb.fuse = Math.min(bomb.fuse, bomb.t + 6);
  if (trader.here) { const stall = stallSpot(trader.here); if (Math.hypot(stall.x - x, stall.y - 8 - y) < range + 14) strikeTrader(); }
  const gap = heroFrom({ x, y }); if (gap < range + 2) hurtHero(sore * (1 - gap / range * 0.5), x, y, { push: 6, cause, pierce: true });
}
function flingFish(x, y) { // was im Wasser war, fliegt an Land
  const zone = zoneHere(), [hx, hy] = feet(), id = HERE.fisch[zone]; dropItem(id, 1, hx, hy); const drop = drops.at(-1), px = hx + (Math.random() - 0.5) * 24, py = hy + 6;
  Object.assign(drop, { x, y, vx: (px - x) / 28, vy: (py - y) / 28, vz: 2.2, fly: 28 });
}
function blastTile(x, y, done, power, from) { // was eine Kachel aushält
  const tile = tileAt(x, y);
  if (tile.giant) return;
  if (tile.thing) { if (THINGS[tile.thing.id].part) hurtPart(x, y, 22); return; }
  if (tile.part) { const part = RUIN_PARTS[tile.part]; if (part.blast) part.blast(x, y); else if (part.breaks) breakPart(x, y); return; }
  if (tile.object === "puppe") { hitDummy(x, y, power, x * TILE + 8 - from, {}); return; }
  if (tile.object?.startsWith("bush")) { cutBush(x, y); return; }
  const found = harvestAt(x, y); if (!found || done.has(found.key)) return;
  done.add(found.key); const cx = (found.left + found.wide / 2) * TILE, cy = (found.top + found.high) * TILE - 6;
  if (tile.crack) { openRock(found, cx, cy); return; }
  if (found.tool === "pick") { breakRock(found, cx, cy); return; }
  if (!TREES[found.kind]) { breakLog(found, cx, cy); return; }
  const hurt = Math.min(found.hits, (damage.get(found.key)?.hurt ?? 0) + 9); damage.set(found.key, { hurt, at: clock });
  burst(cx, cy, 30, TREES[found.kind].leaves.slice(0, 3).map(key => COLORS[key]), 6, 0.7); if (hurt >= found.hits) fellTree(found, cx, cy);
}

// RISSE: Manche Felsen und Höhlenwände sind hohl. Da hilft nur ein Knallschädel.
for (let v = 0; v < ROCK_VARIANTS; v++) PROPS["rock2" + v + "x"] = toImage(crackRock(paintRock(2, v), v));
function knockRock(x, y) { // von Hand geht da nichts
  sound("mine", null, 0.7); const [hx, hy] = feet(), [dx, dy] = FACING[hero.dir]; burst(hx + dx * 12, hy + dy * 9, 6, ["#b4b4c6", "#8c8c9c"], 4, 0.6);
  toast(countItem("knallschaedel") ? "Klingt hohl. Wirf einen Knallschädel davor und renn weg." : "Klingt hohl. Von Hand kommst du da nicht rein, den müsste man sprengen.", 2800);
}
function openRock(found, cx, cy) {
  breakRock(found, cx, cy); const zone = tileAt(found.left, found.top).zone;
  for (const [id, count] of rollLoot("hort", zone)) dropItem(id, count, cx, cy); sound("chest"); burst(cx, cy, 8, ["#ffd866", "#e89838"], 12, 1);
  if (Math.random() < 0.28) { spawnFoe(["moosling", "verlorener", "egelbrut", "maskentraeger"][zone], cx, cy, { level: zone, hunt: true }); toast("Da drin hat jemand gewohnt.", 2200); }
  save();
}
RUIN_PARTS.bruch = { art: "bruch", solid: true, variants: 2, blast: openNiche, use: ["Die Wand klingt hohl. Von Hand geht da nichts, das müsste man sprengen."] };
CAVE_THINGS.X = "bruch";
function hideNiche(cave, rows) { // eine Schatzkammer hinter einer rissigen Felswand. Sie steht erst im Plan, wenn die Wand weg ist.
  const { left, top } = cave, at = (x, y) => rows[y]?.[x] ?? "", salt = n => mix(left + n, top, seed + 877); if (salt(0) > 0.5) return;
  const spots = [];
  for (let y = 11; y < CAVE_HIGH - 2; y++) for (let x = 5; x < CAVE_WIDE - 5; x++) {
    if (at(x, y) !== "." || !".mpS".includes(at(x, y + 1))) continue;
    let solid = true; for (let j = y - 8; j < y && solid; j++) for (let i = x - 3; i <= x + 3 && solid; i++) if (at(i, j) !== "#") solid = false;
    if (solid) spots.push([mix(x, y, left + 878), x, y]);
  }
  if (!spots.length) return;
  const [, x, y] = spots.sort((a, b) => a[0] - b[0])[0], key = left + x + "," + (top + y - 1), grid = rows.map(row => [...row]);
  for (const [i, j, letter] of [[0, 1, "."], [0, 2, "."], ...[-1, 0, 1].flatMap(i => [3, 4, 5].map(j => [i, j, "."])), [0, 5, "C"], [-1, 5, salt(1) < 0.5 ? "y" : "S"], [1, 5, salt(2) < 0.5 ? "y" : "u"]]) grid[y - j][x + i] = letter;
  cave.niche = { x: left + x, y: top + y - 1, rows: grid.map(row => row.join("")), chest: [left + x, top + y - 5] };
  if (taken.has(key)) { cave.plan.rows = cave.niche.rows; cave.chests.push(cave.niche.chest); return; }
  const shut = [...rows[y - 1]]; shut[x] = "X"; cave.plan.rows = rows.map((row, j) => j === y - 1 ? shut.join("") : row);
}
function openNiche(x, y) {
  const cave = inside; if (!cave?.niche || cave.niche.x !== x || cave.niche.y !== y) return;
  taken.add(x + "," + y); cave.plan.rows = cave.niche.rows; cave.chests.push(cave.niche.chest);
  for (let j = y - 7; j <= y + 1; j++) for (let i = x - 3; i <= x + 3; i++) refreshTile(i, j);
  for (let j = y - 9; j <= y + 2; j += 1) for (let i = x - 4; i <= x + 4; i += 1) { const chunk = chunks.get(Math.floor(i / CHUNK) + "," + Math.floor(j / CHUNK)); if (chunk?.image) { chunk.image.width = 0; chunk.image = null; } }
  burst(x * TILE + 8, y * TILE + 8, 10, ["#b4b4c6", "#8c8c9c", "#64647a", "#40404e"], 26, 1.8); sound("break"); shakeScreen(6); flow.ready = false; announce("Dahinter ist ein Raum!", 2600); save();
}

// TOTENGRIFF
const holdsHand = (x, y) => { const tile = tileAt(x, y); return isSolid(x, y) && !(tile.ground === "water" && !tile.object); };
function handWay(angle) { // wo die Hand zupackt und wo du landest
  const [fx, fy] = feet(), dx = Math.cos(angle), dy = Math.sin(angle), most = inView(angle, HAND_FAR) + 8;
  for (let n = 8; n <= most; n += 2) {
    const x = fx + dx * n, y = fy + dy * n; if (!holdsHand(Math.floor(x / TILE), Math.floor(y / TILE))) continue;
    for (let back = 0; back <= 36 && n - back > 6; back += 2) for (const side of [0, 4, -4, 8, -8]) { const lx = Math.round(x - dx * back - dy * side - 8), ly = Math.round(y - dy * back + dx * side - 11); if (!blocked(lx, ly)) return { x, y, far: n, land: [lx, ly] }; }
    return { x, y, far: n, land: null };
  }
  return { x: fx + dx * most, y: fy + dy * most, far: most, land: null, air: true };
}
function bestWay(angle) { let first = null; for (const turn of [0, 0.06, -0.06, 0.12, -0.12]) { const way = handWay(angle + turn); first ??= way; if (way.land) return { ...way, angle: angle + turn }; } return { ...first, angle }; } // hilft ein bisschen beim Zielen
function sendHand({ angle, foe }) {
  const way = foe && !foe.straw ? { far: HAND_FAR, land: null, air: true, angle } : bestWay(angle), [fx, fy] = feet();
  hand = { state: "out", x: fx, y: fy, dx: Math.cos(way.angle), dy: Math.sin(way.angle), far: 8, way, t: 0, load: [], foe: null }; sound("hookout"); lookAt(way.angle);
}
function updateHand() {
  if (!hand) return;
  const [fx, fy] = feet(), { way } = hand; hand.t++;
  if (vitals.dead || hand.t > 200) { hand = null; return; }
  for (const drop of hand.load) { drop.x = hand.x; drop.y = hand.y; drop.t = 0; drop.vx = drop.vy = 0; }
  if (hand.state === "out") {
    hand.far += 6.5; hand.x = fx + hand.dx * hand.far; hand.y = fy + hand.dy * hand.far;
    const foe = foes.find(one => aimable(one) && !one.phantom && Math.hypot(one.x - hand.x, one.y - hand.y) < one.r + 8); if (foe) { grabFoe(foe); return; }
    for (const drop of drops) if (!hand.load.includes(drop) && Math.hypot(drop.x - hand.x, drop.y - hand.y) < 11) hand.load.push(drop);
    const tx = Math.floor(hand.x / TILE), ty = Math.floor(hand.y / TILE), item = itemAt(tx, ty); if (item) { taken.add(tx + "," + ty); dropItem(item, 1, fx, fy); const drop = drops.at(-1); drop.x = hand.x; drop.y = hand.y; hand.load.push(drop); save(); }
    if (hand.far < way.far) return;
    if (way.air) { hand.state = "back"; return; }
    hand.x = way.x; hand.y = way.y; sound("hookhit", hand); burst(way.x, way.y, 8, ["#f0ece0", "#b8a888", "#8c7c64"], 5, 0.8);
    if (way.land && Math.hypot(way.land[0] - hero.x, way.land[1] - hero.y) > 9) { leaveBoat(); hand.state = "pull"; hand.t = 0; sound("hookpull"); }
    else { hand.state = "back"; if (!way.land) toast("Da drüben ist kein Platz zum Stehen.", 1600); }
  } else if (hand.state === "pull") { // du fliegst
    const dx = way.land[0] - hero.x, dy = way.land[1] - hero.y, far = Math.hypot(dx, dy); vitals.safe = Math.max(vitals.safe, clock + 6); wayRest = true;
    if (far > 4.4) { hero.x += dx / far * 4.2; hero.y += dy / far * 4.2; if (hand.t % 3 === 0) { const tx = Math.floor((hero.x + 8) / TILE), ty = Math.floor((hero.y + 13) / TILE); if (openWater(tx, ty)) burst(hero.x + 8, hero.y + 14, 0, ["#a8c0e4", "#e4f0ff"], 2, 0.5); } return; }
    hero.x = way.land[0]; hero.y = way.land[1]; hand = null; sound("thud", null, 0.4); burst(hero.x + 8, hero.y + 14, 0, ["#988068", "#6c584a"], 6, 0.7);
  } else if (hand.state === "drag") { // ein leichtes Monster kommt mit
    const { foe } = hand, dx = fx - foe.x, dy = fy - foe.y, far = Math.hypot(dx, dy); if (foe.gone || far < foe.r + 14 || hand.t > 60) { if (!foe.gone) stunFoe(foe, 44); hand = null; return; }
    foe.x += dx / far * 5; foe.y += dy / far * 5; foe.stun = 60; foe.t = 0; hand.x = foe.x; hand.y = foe.y - 6;
  } else { // zurück zur Hand
    const dx = fx - hand.x, dy = fy - hand.y, far = Math.hypot(dx, dy); if (far < 12) { hand = null; return; }
    hand.x += dx / far * Math.min(far, 8); hand.y += dy / far * Math.min(far, 8);
  }
}
function grabFoe(foe) {
  sound("hookhit", foe); foe.hurt(TOOLS[weaponFor()].power * 0.4, 0, 0, { type: "hook" }); if (foe.gone) { hand.state = "back"; return; }
  if (foe.boss || foe.kind.weight >= 2.5) { if (!foe.boss) stunFoe(foe, 34); hand.state = "back"; return; } // zu schwer, der zuckt nur
  stunFoe(foe, 60); Object.assign(hand, { state: "drag", foe, t: 0 }); sound("hookpull");
}
function updateFern() { updateLookOut(); updateBombs(); updateGroundFires(); updateHand(); for (const scorch of scorches) scorch.t++; if (scorches[0]?.t > 60 * 60) scorches.shift(); }

// ZEICHNEN: alles aus denselben Pixeln, für jede Richtung einmal gemalt und dann gemerkt
const turnImages = new Map(), TURNS = 32;
function turned(name, angle, paint, size = 26, tones) { // paint(Maler, Mitte, Richtung x, y)
  const n = loop(Math.round(angle / 6.2832 * TURNS), TURNS), key = name + n; let image = turnImages.get(key);
  if (!image) { const p = new Painter(size, size), a = n / TURNS * 6.2832; paint(p, size / 2, Math.cos(a), Math.sin(a) * 0.86); turnImages.set(key, image = toImage(p.outline().rows, tones ? withTones(tones) : {})); }
  return image;
}
const arrowTurned = (look, angle) => turned(look, angle, (p, m, dx, dy) => { const { head, wing, shaft } = ARROW_LOOKS[look]; for (let s = -6; s <= 4; s += 0.5) p.put(m + dx * s, m + dy * s, shaft[s > -1 ? 0 : 1]); for (const side of [-1, 1]) for (const s of [-6, -5, -4]) p.put(m + dx * s - dy * side * 1.2, m + dy * s + dx * side * 1.2, wing[s % 2 ? 0 : 1]); for (let s = 4.5; s <= 7; s += 0.5) { p.put(m + dx * s, m + dy * s, head[0]); if (s < 6) p.put(m + dx * s - dy, m + dy * s + dx, head[1]); } }, 22);
const bowTurned = (id, angle, pull) => turned(id + pull, angle, (p, m, dx, dy) => {
  const { wrap, string, eye } = BOW_LOOKS[id], spot = (s, more = 0) => { const ahead = 3.4 - s * s * (5 + pull * 0.7) + more, aside = s * (8.4 - pull * 0.45); return [m + dx * ahead - dy * aside, m + dy * ahead + dx * aside]; }, nock = [m - dx * (1.6 + pull * 1.7), m - dy * (1.6 + pull * 1.7)];
  for (const s of [-1, 1]) p.line(...spot(s), ...nock, string);
  for (let s = -1; s <= 1; s += 0.03) { const key = Math.abs(s) < 0.16 ? wrap : Math.abs(s) > 0.86 ? ["M", "c"] : ["c", "C"]; p.put(...spot(s, 0.9), key[1]); p.put(...spot(s), key[0]); }
  if (eye) p.put(...spot(0, 0.5), "8");
}, 28, BOW_LOOKS[id].tones);
const handTurned = (angle, open) => turned("hand" + open, angle, (p, m, dx, dy) => {
  bone(p, m - dx * 5, m - dy * 5, m - dx * 1.5, m - dy * 1.5, 2, 2.4, ["w", "e", "E"]); ball(p, m, m, 2.4, 2.3, ["w", "e", "E"], 0);
  for (const side of [-1, 0, 1]) { const wide = open ? 2.6 : 1.4, x = m + dx * 3 - dy * side * wide, y = m + dy * 3 + dx * side * wide; p.line(m + dx, m + dy, x, y, "e"); p.line(x, y, x + dx * 2.4 + dy * side * (open ? 0.4 : 1.4), y + dy * 2.4 - dx * side * (open ? 0.4 : 1.4), "w"); }
}, 20);
const fistAt = (x, y) => { ctx.fillStyle = COLORS.k; ctx.fillRect(x - 2, y - 1, 4, 3); ctx.fillStyle = heroTone("s"); ctx.fillRect(x - 1, y - 1, 2, 2); };
function drawGear(x, y) { // was die Figur davon in der Hand hat
  const gear = gearOf(); if (!gear || vitals.dead || roll || swing) return;
  const [hx, hy] = LIGHT_HAND[hero.dir], bob = hero.moving && Math.floor(hero.walk / 8) % 2 ? 1 : 0;
  if (GEARS[gear]) { drawToolInHand(gear, x, y, hx, hy, bob); return; }
  if (gear === "bow") {
    const id = slots[selected].id;
    if (!aim) { const tilt = { right: 0.5, left: 2.64, down: 0.9, up: 2.2 }[hero.dir], image = bowTurned(id, tilt, 0); ctx.drawImage(image, x + hx - 14, y + hy - 13 + bob); fistAt(x + hx, y + hy + bob); return; }
    const share = Math.max(0, Math.min(1, aim.t / BOW_FULL)), pull = Math.round(share * 3), dx = Math.cos(aim.angle), dy = Math.sin(aim.angle) * 0.86, cx = Math.round(x + 8 + dx * 7), cy = Math.round(y + 9 + dy * 7), shiver = aim.t > BOW_FULL + 50 && (clock >> 1) % 2 ? 1 : 0, look = slots[quiver()]?.id;
    ctx.drawImage(bowTurned(id, aim.angle, pull), cx - 14 + shiver, cy - 14);
    if (look) { const image = arrowTurned(look, aim.angle), back = 2 - pull * 1.7; ctx.drawImage(image, Math.round(cx + dx * (back + 3)) - 11 + shiver, Math.round(cy + dy * (back + 3)) - 11); if (ITEMS[look].fire && !inRain()) { ctx.fillStyle = (clock >> 2) % 2 ? "#ffd866" : "#ff9840"; ctx.fillRect(Math.round(cx + dx * (back + 10)) - 1, Math.round(cy + dy * (back + 10)) - 2, 2, 3); addLight("candle", hero.x + 8 + dx * 14, hero.y + 8 + dy * 14); } }
    fistAt(Math.round(cx + dx * 3), Math.round(cy + dy * 3)); fistAt(Math.round(cx - dx * (1.6 + pull * 1.7)), Math.round(cy - dy * (1.6 + pull * 1.7)));
    if (aim.t >= BOW_FULL && aim.t <= BOW_FULL + BOW_SNAP) { const px = Math.round(cx + dx * 11), py = Math.round(cy + dy * 11); ctx.fillStyle = "#fffbe8"; ctx.fillRect(px - 2, py, 5, 1); ctx.fillRect(px, py - 2, 1, 5); }
    return;
  }
  if (gear === "bomb") { const up = aim ? 11 : 0, side = aim ? 0 : { right: 2, left: -2, down: 0, up: 0 }[hero.dir]; ctx.drawImage(fernImages[aim ? (clock >> 2) % 2 ? "bombLit" : "bomb" : "small"], x + (aim ? 2 : hx - 5 + side), y + hy - 7 - up - (aim ? 5 : 0) + bob); if (!aim) fistAt(x + hx + side, y + hy + 3 + bob); return; } // beim Zielen hält er ihn über den Kopf
  if (!hand) { const angle = aim ? aim.angle : { right: 0.3, left: 2.84, down: 1.4, up: -1.4 }[hero.dir]; ctx.drawImage(handTurned(angle, !!aim), x + hx - 10, y + hy - 11 + bob); fistAt(x + hx, y + hy + bob); }
}
function drawArrow(shot) {
  const px = Math.round(shot.x - camera.x), py = Math.round(shot.y - camera.y), wobble = shot.stuck > 12 ? Math.sin(shot.stuck * 1.6) * (shot.stuck - 12) * 0.012 : 0;
  if (!shot.stuck) { ctx.fillStyle = COLORS._; ctx.fillRect(px - 3, py, 6, 1); }
  ctx.drawImage(arrowTurned(shot.look, Math.atan2(shot.dy, shot.dx) + wobble), px - 11, py - 11 - Math.round(shot.z)); if (shot.fire) addLight("torch", shot.x, shot.y - shot.z);
}
function drawBomb(bomb) {
  const px = Math.round(bomb.x - camera.x), py = Math.round(bomb.y - camera.y), left = bomb.fuse - bomb.t, lit = left < 34 ? (clock >> 1) % 2 : (clock >> 3) % 2;
  if (bomb.sunk) { if (bomb.t % 12 === 0) splash(bomb.x, bomb.y, 2); return; }
  ctx.fillStyle = COLORS._; ctx.fillRect(px - 5, py - 1, 10, 3); const image = lit ? fernImages.bombLit : fernImages.bomb; ctx.drawImage(image, px - 6 + (left < 20 ? (clock % 2 ? 1 : -1) : 0), py - 12 - Math.round(bomb.z)); addLight("candle", bomb.x, bomb.y - bomb.z - 8);
}
function drawGroundFire(flame) { const px = Math.round(flame.x - camera.x), py = Math.round(flame.y - camera.y), high = Math.min(1, (flame.life - flame.t) / 60) * (5 + (clock >> 2) % 3); ctx.fillStyle = "#e8541c"; ctx.fillRect(px - 4, py - 2, 8, 3); ctx.fillStyle = "#ff9840"; ctx.fillRect(px - 3, py - 2 - high * 0.6, 6, high * 0.6 + 2); ctx.fillStyle = "#ffd866"; ctx.fillRect(px - 1 + (clock >> 3) % 2, py - 1 - high, 2, high); addLight("torch", flame.x, flame.y - 4); }
function drawScorches() { for (const { x, y, t, wet } of scorches) { const px = Math.round(x - camera.x), py = Math.round(y - camera.y); if (t < 14) addLight("fire", x, y); if (wet || px < -30 || py < -30 || px > viewW + 30 || py > viewH + 30) continue; ctx.globalAlpha = 0.5 * Math.min(1, (3600 - t) / 600); ctx.fillStyle = "#15121c"; for (let j = -9; j <= 9; j++) { const half = Math.round(Math.sqrt(81 - j * j) * 1.4 + mix(j + 9, Math.round(x), 879) * 5); ctx.fillRect(px - half, py + Math.round(j * 0.75), half * 2, 1); } ctx.globalAlpha = 1; } }
function drawBlasts() { // Feuerball und Qualm, über der Dunkelheit
  for (const { x, y, t, wet } of scorches) {
    if (t > 34) continue;
    const px = Math.round(x - camera.x), py = Math.round(y - 8 - camera.y), disc = (cx, cy, r, tone, salt) => { ctx.fillStyle = tone; for (let j = -r; j <= r; j += 2) { const half = Math.round(Math.sqrt(Math.max(0, r * r - j * j)) + mix(j + 50, salt, 880) * 4 - 1); if (half > 0) ctx.fillRect(cx - (half >> 1 << 1), cy + Math.round(j * 0.85 / 2) * 2, half >> 1 << 2, 2); } };
    if (t < 12) { const r = Math.round(8 + 24 * (1 - (1 - t / 12) ** 2)), [out, mid, core] = wet ? ["#5c80a0", "#a8c0e4", "#f4f9ff"] : ["#e8541c", "#ff9840", "#fff4c0"]; ctx.globalAlpha = t < 8 ? 1 : 1 - (t - 8) / 5; disc(px, py, r, out, 1); disc(px, py - 1, Math.round(r * 0.78), mid, 2); if (t < 7) disc(px, py - 2, Math.round(r * (0.62 - t * 0.05)), core, 3); }
    if (t > 5 && !wet) for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, far = 10 + t * 0.7, r = Math.round(9 - Math.abs(t - 16) * 0.32 - i % 3); if (r < 2) continue; ctx.globalAlpha = Math.max(0, 0.75 * (1 - t / 34)); disc(Math.round(px + Math.cos(a) * far), Math.round(py + Math.sin(a) * far * 0.7 - t * 0.7), r, i % 2 ? "#332d3c" : "#4a4656", i); }
    ctx.globalAlpha = 1;
  }
}
function drawFernRows() { for (const bomb of bombs) inRow(bomb.y, () => drawBomb(bomb)); for (const flame of groundFires) inRow(flame.y, () => drawGroundFire(flame)); if (hand) inRow(Math.max(hand.y, hero.y + 12), drawHand); }
function drawHand() { // Seil und Hand
  const x0 = Math.round(hero.x + 8 - camera.x), y0 = Math.round(hero.y + 9 - camera.y), x1 = Math.round(hand.x - camera.x), y1 = Math.round(hand.y - 8 - camera.y), n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), slack = hand.state === "back" ? 5 : 0;
  for (const [more, tone] of [[1, "#15121c"], [0, null]]) for (let i = 0; i <= n; i++) { const s = i / n, x = Math.round(x0 + (x1 - x0) * s), y = Math.round(y0 + (y1 - y0) * s + Math.sin(s * 9 - clock / 3) * slack * s * (1 - s) * 2); ctx.fillStyle = tone ?? (i % 4 < 2 ? "#d8b868" : "#a88444"); ctx.fillRect(x - more, y - more, 1 + more * 2, 1 + more * 2); }
  const image = handTurned(Math.atan2(hand.dy, hand.dx), hand.state === "out"); ctx.drawImage(image, x1 - 10, y1 - 10);
}
function drawAim() { // Hilfslinie beim Zielen, liegt über der Dunkelheit
  drawBlasts();
  if (!aim || aim.t < 1) return;
  const [fx, fy] = feet(), ox = Math.round(hero.x + 8 - camera.x), oy = Math.round(hero.y + 7 - camera.y), blink = (clock >> 3) % 2;
  if (aim.foe) { const { x, y, z, r, kind } = aim.foe, cx = Math.round(x - camera.x), cy = Math.round(y - z - camera.y), w = r + 5, h = Math.min(44, kind.tall) + 6; ctx.fillStyle = aim.gear === "bow" && aim.t >= BOW_FULL ? "#ffd866" : "#f0ece0"; for (const [sx, sy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { const px = cx + sx * w, py = cy + 3 - sy * h; ctx.fillRect(sx < 0 ? px : px - 3, py, 4, 1); ctx.fillRect(px, sy ? py : py - 3, 1, 4); } }
  if (aim.gear === "bomb") { const [x, y] = throwSpot(), px = Math.round(x - camera.x), py = Math.round(y - camera.y); ctx.fillStyle = blink ? "#ff9840" : "#ffd866"; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.283 + clock / 60; if (i % 4 < 2) ctx.fillRect(Math.round(px + Math.cos(a) * BLAST), Math.round(py + Math.sin(a) * BLAST * 0.8), 2, 1); } ctx.fillRect(px - 2, py, 5, 1); ctx.fillRect(px, py - 2, 1, 5); return; }
  if (aim.gear === "hook" && !aim.foe) { const way = bestWay(aim.angle), px = Math.round(way.x - camera.x), py = Math.round(way.y - 6 - camera.y), good = !!way.land; dots(ox, oy, px, py, good ? "#d8b868" : "#8c7c64"); ctx.fillStyle = good ? "#ffd866" : "#c8323f"; if (good) { ctx.fillRect(px - 3, py - 3, 3, 1); ctx.fillRect(px - 3, py - 3, 1, 3); ctx.fillRect(px + 2, py - 3, 3, 1); ctx.fillRect(px + 4, py - 3, 1, 3); ctx.fillRect(px - 3, py + 4, 3, 1); ctx.fillRect(px + 2, py + 4, 3, 1); } else for (let i = -2; i < 3; i++) { ctx.fillRect(px + i, py + i, 1, 1); ctx.fillRect(px + i, py - i, 1, 1); } return; }
  const far = GEARS[aim.gear] ? GEARS[aim.gear].range : aim.foe ? Math.hypot(aim.foe.x - fx, aim.foe.y - fy) - aim.foe.r : aim.gear === "bow" ? AIM_RANGE * (0.6 + 0.4 * Math.min(1, aim.t / BOW_FULL)) : HAND_FAR; dots(ox, oy, ox + Math.cos(aim.angle) * far, oy + Math.sin(aim.angle) * far, "#b8a888");
}
function dots(x0, y0, x1, y1, tone) { const far = Math.hypot(x1 - x0, y1 - y0), step = 7, from = 16 + clock / 5 % step; ctx.fillStyle = tone; for (let n = from; n < far; n += step) ctx.fillRect(Math.round(x0 + (x1 - x0) * n / far), Math.round(y0 + (y1 - y0) * n / far), 1, 1); }

HELP["Kämpfen"].splice(5, 0,
  ["Bogen", "Leg ihn in den Gürtel und wähl ihn aus, dann schießt die große Taste. Gedrückt halten spannt, loslassen schießt. Lässt du genau beim Aufblitzen los, sitzt der Schuss besser. Du kannst auch einfach auf ein Monster tippen.", "Es fliegt immer der Pfeil, der im Rucksack am weitesten vorne liegt. Viele kannst du danach wieder aufheben. Wer dich noch nicht bemerkt hat, den trifft es härter."],
  ["Knallschädel", "Je länger du hältst, desto weiter fliegt er. Danach hast du gut eine Sekunde. Er sprengt Felsen, Erz und Wände, und zwar auch deine eigenen. Hat ein großer Felsen oder eine Höhlenwand Risse, ist dahinter etwas versteckt.", "Im Wasser geht das auch. Dann regnet es Fisch."],
  ["Totengriff", "Zeig mit dem Steuerkreis in eine Richtung und lass die Taste los. Die Hand packt Bäume, Felsen und Wände und zieht dich hin, auch über Wasser. Leichte Monster und Sachen vom Boden holt sie zu dir. Steht am Ende der Linie ein rotes Kreuz, findet sie keinen Halt."]);
