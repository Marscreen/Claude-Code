// MONSTER: Sie kriechen aus den Löchern der Ruinen, streifen durch den Wald und belagern dein Haus
const LEVEL_HP = [1, 2.6, 5.6, 11], LEVEL_POWER = [1, 1.5, 2.2, 3], LEVEL_TEAR = [3, 6, 10, 17]; // je Gegend stärker
const FOE_TONES = {
  wurzling: { ...TONES.lindrel, "*": "#ffe88c" }, moosling: { "*": "#b8f078" }, verlorener: { ...TONES.lindrel, f: "#5a6a58", F: "#38463c", "*": "#fffbe8" }, aaskraehe: { M: "#6c7488", c: "#383c4c", C: "#262836", p: "#1a1a24", "*": "#ffffff" },
  nebelfrau: { M: "#dce4ec", c: "#a8b4c4", C: "#76849a", p: "#4c586e", "*": "#d8f0ff" }, genaehter: { "*": "#ff5050" }, egelbrut: { "*": "#ffb040" }, maskentraeger: { "*": "#fff4b0" }, astlaeufer: { ...TONES.aurgrey, "*": "#ffd34c" },
};
// hp, power = Werte in der ersten Gegend. r = Trefferkreis, tall = Höhe, weight = Standfestigkeit. In moves: from/to = Abstand, in dem der Angriff passt,
// wind = Ausholen, time = Dauer, rest = Pause danach. loot: [Gegenstand, min, max, Wahrscheinlichkeit]
const FOES = {
  wurzling: { name: "Wurzling", hp: 8, power: 1.5, speed: 0.72, r: 6, tall: 17, weight: 1, sight: 118, colors: ["#8a5c38", "#66412a", "#4f8a44"],
    moves: [{ type: "leap", from: 0, to: 54, wind: 26, time: 15, speed: 3.2, rest: 42, reach: 11 }], loot: [["stick", 1, 2, 0.5], ["samen", 1, 1, 0.3], ["beere", 1, 2, 0.25]] },
  moosling: { name: "Moosling", hp: 16, power: 2.4, speed: 0.42, r: 9, tall: 20, weight: 3, sight: 104, colors: ["#8c8c9c", "#64647a", "#5c7c44"],
    moves: [{ type: "slam", from: 0, to: 34, wind: 40, time: 18, rest: 62, radius: 24, ahead: 13 }], loot: [["pebble", 2, 4, 0.8], ["erz", 1, 2, 0.4], ["kohle", 1, 1, 0.3]] },
  verlorener: { name: "Verlorener", hp: 12, power: 2, speed: 0.5, r: 7, tall: 34, weight: 1.6, sight: 122, colors: ["#5a6a58", "#8a5c38", "#8c1f34"],
    moves: [{ type: "swipe", from: 0, to: 27, wind: 30, time: 16, rest: 46, range: 31, angle: 75 }], loot: [["knochen", 1, 1, 0.45], ["fetzen", 1, 2, 0.5], ["fleisch", 1, 1, 0.35], ["zahn", 1, 2, 0.5]] },
  aaskraehe: { name: "Aaskrähe", hp: 7, power: 1.3, speed: 1.15, r: 7, tall: 18, weight: 0.8, sight: 150, flies: 20, keep: 62, colors: ["#383c4c", "#262836", "#6c7488"],
    moves: [{ type: "leap", from: 30, to: 96, wind: 22, time: 30, speed: 3.4, rest: 70, reach: 12, dive: true }], loot: [["knochen", 1, 1, 0.3], ["fleisch", 1, 1, 0.5]] },
  nebelfrau: { name: "Nebelfrau", hp: 11, power: 1.8, speed: 0.62, r: 7, tall: 38, weight: 1.4, sight: 132, ghostly: true, colors: ["#dce4ec", "#a8b4c4", "#76849a"],
    moves: [{ type: "shriek", from: 0, to: 54, wind: 44, time: 26, rest: 66, radius: 62, stun: 34 }, { type: "swipe", from: 0, to: 30, wind: 24, time: 16, rest: 46, range: 30, angle: 80 }, { type: "blink", from: 60, to: 130, wind: 24, time: 20, rest: 6 }],
    loot: [["fetzen", 1, 2, 0.7], ["knochen", 1, 1, 0.25], ["kohle", 1, 2, 0.2], ["zahn", 1, 2, 0.35]] },
  genaehter: { name: "Genähter", hp: 17, power: 2.4, speed: 0.46, r: 10, tall: 40, weight: 3.4, sight: 116, colors: ["#c48c68", "#8c1f34", "#b8a888"],
    moves: [{ type: "swipe", from: 0, to: 36, wind: 38, time: 20, rest: 56, range: 42, angle: 82 }, { type: "charge", from: 60, to: 130, wind: 34, time: 46, speed: 2.5, rest: 66, reach: 17 }], loot: [["fleisch", 1, 2, 0.8], ["zahn", 1, 4, 0.6], ["fetzen", 1, 2, 0.6], ["knochen", 1, 2, 0.4]] },
  egelbrut: { name: "Egelbrut", hp: 9, power: 1.6, speed: 0.85, r: 7, tall: 14, weight: 1, sight: 126, digs: true, colors: ["#c8323f", "#8c1f34", "#581426"],
    moves: [{ type: "leap", from: 0, to: 62, wind: 22, time: 17, speed: 3.5, rest: 44, reach: 13, drain: 0.5 }], loot: [["fleisch", 1, 1, 0.6], ["erz", 1, 1, 0.2]] },
  maskentraeger: { name: "Maskenträger", hp: 11, power: 1.9, speed: 0.6, r: 7, tall: 38, weight: 1.6, sight: 160, keep: 84, colors: ["#332d3c", "#e0a834", "#ffe88c"],
    moves: [{ type: "cast", from: 34, to: 150, wind: 40, time: 34, rest: 70, count: 3, spread: 0.32, speed: 1.9 }, { type: "blink", from: 0, to: 40, wind: 18, time: 20, rest: 14, away: true }], loot: [["erz", 1, 2, 0.4], ["zahn", 2, 4, 0.6], ["barren", 1, 1, 0.15], ["fackel", 1, 2, 0.4], ["fetzen", 1, 1, 0.4]] },
  astlaeufer: { name: "Astläufer", hp: 15, power: 2.5, speed: 0.55, r: 9, tall: 54, weight: 3, sight: 58, still: true, colors: ["#4a4254", "#332d3c", "#e0a834"],
    moves: [{ type: "swipe", from: 0, to: 46, wind: 34, time: 18, rest: 52, range: 52, angle: 62 }], loot: [["holz", 1, 3, 0.8], ["samen", 1, 2, 0.4], ["erz", 1, 1, 0.3]] },
};
const RUIN_FOES = [ // wer in welcher Bauart wohnt: [Sorte, Gewicht], in der Reihenfolge von RUIN_KINDS
  [["wurzling", 1]], [["moosling", 0.6], ["wurzling", 0.4]], [["verlorener", 0.62], ["aaskraehe", 0.38]], [["nebelfrau", 0.5], ["verlorener", 0.3], ["moosling", 0.2]],
  [["genaehter", 0.5], ["verlorener", 0.25], ["aaskraehe", 0.25]], [["egelbrut", 0.6], ["genaehter", 0.25], ["nebelfrau", 0.15]], [["astlaeufer", 0.5], ["wurzling", 0.3], ["verlorener", 0.2]], [["maskentraeger", 0.6], ["astlaeufer", 0.2], ["egelbrut", 0.2]]];
const WILD_FOES = [[["wurzling", 0.75], ["moosling", 0.25]], [["verlorener", 0.5], ["aaskraehe", 0.3], ["wurzling", 0.2]], [["egelbrut", 0.45], ["genaehter", 0.3], ["verlorener", 0.25]], [["astlaeufer", 0.4], ["maskentraeger", 0.35], ["egelbrut", 0.25]]];
function pickWeighted(list, roll = Math.random()) { roll *= list.reduce((sum, [, weight]) => sum + weight, 0); return list.find(([, weight]) => (roll -= weight) < 0)?.[0] ?? list[0][0]; }

let nestRest = new Map(); // Nest "x,y" → ab wann es wieder jemanden ausspuckt
let nestLeft = new Map(); // wie viele noch in einem Nest stecken, bevor es Ruhe gibt
let bolts = [], marks = [], fades = [], nextWild = 0;
const NEST_REST = 60 * 60 * 9;
function clearFoes() { foes = []; bolts = []; marks = []; fades = []; siege = null; clearGear(); }

function spawnFoe(type, x, y, { level = 0, state = "rise", ruin = null, nest = null, hunt = false, siege = false, boss = null } = {}) {
  const kind = boss ?? FOES[type], hp = boss ? boss.hp : kind.hp * LEVEL_HP[level];
  const foe = { type, kind, level, boss, x, y, z: kind.flies ?? 0, vx: 0, vy: 0, hp, max: hp, r: kind.r, power: boss ? boss.power : kind.power * LEVEL_POWER[level], state, t: 0, walk: Math.floor(Math.random() * 60), dir: hero.x + 8 < x ? -1 : 1, back: false,
    homeX: x, homeY: y, cool: 30, flash: 0, alpha: 1, stuck: 0, turn: Math.random() < 0.5 ? 1 : -1, ruin, nest, hunt, siege, move: null, poison: 0 };
  foe.hurt = (damage, dx, dy, info) => hurtFoe(foe, damage, dx, dy, info);
  foes.push(foe);
  return foe;
}
function setFoe(foe, state) { foe.state = state; foe.t = 0; }

// Wege: vom Helden aus wird eine Karte gefüllt, die jedem Feld sagt, wie weit es noch ist. Eigene Wände sind teuer, aber nicht unmöglich.
const FLOW = 19, FLOW_WIDE = FLOW * 2 + 1;
const flow = { x: 0, y: 0, at: -999, cost: new Float32Array(FLOW_WIDE * FLOW_WIDE), ready: false };
const breakable = tile => { const thing = tile.thing && THINGS[tile.thing.id]; return !!thing?.part && !thing.pit; };
function foeSolid(x, y) { // Türen halten sie auf, außer du stehst selbst darin
  const tile = tileAt(x, y);
  return tile.thing ? tile.thing.id === "tuer" ? !doorOpen(x, y) : !!THINGS[tile.thing.id].stops || isSolid(x, y) : isSolid(x, y);
}
function updateFlow() {
  const [fx, fy] = feet(), cx = Math.floor(fx / TILE), cy = Math.floor(fy / TILE);
  if (flow.ready && clock - flow.at < (flow.x === cx && flow.y === cy ? 50 : 10)) return;
  Object.assign(flow, { x: cx, y: cy, at: clock, ready: true });
  const { cost } = flow, buckets = [[FLOW * FLOW_WIDE + FLOW]];
  cost.fill(Infinity); cost[FLOW * FLOW_WIDE + FLOW] = 0;
  for (let value = 0; value < buckets.length && value < 200; value++) for (const at of buckets[value] ?? []) {
    if (cost[at] !== value) continue;
    const i = at % FLOW_WIDE, j = at / FLOW_WIDE | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ni = i + dx, nj = j + dy;
      if (ni < 0 || nj < 0 || ni >= FLOW_WIDE || nj >= FLOW_WIDE) continue;
      const next = nj * FLOW_WIDE + ni, x = cx + ni - FLOW, y = cy + nj - FLOW;
      if (value + 1 >= cost[next]) continue;
      const solid = foeSolid(x, y);
      if (solid && !breakable(tileAt(x, y))) continue;
      const total = value + (solid ? 9 : 1);
      if (total < cost[next]) { cost[next] = total; (buckets[total] ??= []).push(next); }
    }
  }
}
const flowAt = (x, y) => { const i = x - flow.x + FLOW, j = y - flow.y + FLOW; return i < 0 || j < 0 || i >= FLOW_WIDE || j >= FLOW_WIDE ? Infinity : flow.cost[j * FLOW_WIDE + i]; };
function clearLine(foe) { // freie Bahn zum Helden?
  if (foe.lineAt !== undefined && clock - foe.lineAt < 10) return foe.line;
  const [hx, hy] = feet(), steps = Math.ceil(Math.hypot(hx - foe.x, hy - foe.y) / 7);
  foe.lineAt = clock; foe.line = true;
  for (let n = 1; n < steps && foe.line; n++) if (foeSolid(Math.floor((foe.x + (hx - foe.x) * n / steps) / TILE), Math.floor((foe.y + (hy - foe.y) * n / steps) / TILE))) foe.line = false;
  return foe.line;
}
function foeBlocked(foe, x, y) {
  if (foe.kind.flies || foe.kind.ghostly) return false;
  for (const dx of [-5, 5]) for (const dy of [-3, 3]) if (foeSolid(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE))) return true;
  return false;
}
function pushFoe(foe, dx, dy) { // bewegt und bleibt an Hindernissen hängen. true = es ging voran
  const inside = foeBlocked(foe, foe.x, foe.y);
  let moved = false;
  if (dx && (inside || !foeBlocked(foe, foe.x + dx, foe.y))) { foe.x += dx; moved = true; }
  if (dy && (inside || !foeBlocked(foe, foe.x, foe.y + dy))) { foe.y += dy; moved = true; }
  return moved;
}
function approach(foe, speed, away = false) { // auf den Helden zu, notfalls außen herum oder durch die Wand
  const [hx, hy] = feet();
  let dx = hx - foe.x, dy = hy - foe.y;
  foe.tear = null;
  if (!away && !foe.kind.flies && !foe.kind.ghostly && !clearLine(foe)) {
    const x = Math.floor(foe.x / TILE), y = Math.floor(foe.y / TILE);
    let best = flowAt(x, y), next = null;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const value = flowAt(x + i, y + j) + (i && j ? 0.4 : 0);
      if (value >= best || (i && j && (foeSolid(x + i, y) || foeSolid(x, y + j) || foeSolid(x + i, y + j)))) continue;
      best = value; next = [x + i, y + j];
    }
    if (next) {
      dx = next[0] * TILE + 8 - foe.x; dy = next[1] * TILE + 8 - foe.y;
      if (foeSolid(...next) && breakable(tileAt(...next))) foe.tear = next;
    }
  }
  const length = Math.hypot(dx, dy) || 1;
  let vx = dx / length * speed * (away ? -1 : 1), vy = dy / length * speed * (away ? -1 : 1);
  walkFoe(foe, vx, vy);
}
function walkFoe(foe, vx, vy) {
  if (foe.hurry > clock) { vx *= 1.3; vy *= 1.3; } // im Takt der Trommel
  const { x, y } = foe;
  pushFoe(foe, vx, vy);
  foe.walk += Math.min(2, Math.hypot(vx, vy) * 1.7);
  if (Math.abs(vx) > 0.12) foe.dir = vx > 0 ? 1 : -1;
  foe.back = vy < -0.25 && Math.abs(vy) > Math.abs(vx) * 1.3;
  if (Math.hypot(foe.x - x, foe.y - y) > 0.08) foe.stuck = 0;
  else if (++foe.stuck > 50 && !foe.tear) { foe.x = Math.floor(foe.x / TILE) * TILE + 8; foe.y = Math.floor(foe.y / TILE) * TILE + 8; foe.stuck = 0; } // festgefahren: in die Mitte der Kachel
}
const turnTo = (foe, x) => { if (Math.abs(x - foe.x) > 3) foe.dir = x > foe.x ? 1 : -1; };

// Angriffe. Jede Funktion läuft in jedem Schritt des Schlags, t zählt ab 1.
const struck = result => result !== "safe";
function hitHero(foe, power = foe.power, options = {}) { // trifft den Helden und verrechnet Blocken
  if (foe.phantom) { if (clock < vitals.safe) return "safe"; vitals.safe = clock + 46; shockMind(8); sound("hurt", null, 0.5); shakeScreen(3); dissolve(foe); return "block"; }
  const result = hurtHero(power, foe.x, foe.y, { cause: foe.kind.cause ?? foe.kind.name, ...options });
  if (result === "parry" && !options.far) { stunFoe(foe, foe.boss ? 80 : 110); foe.vx = foe.vx - foe.dir * 2; }
  return result;
}
const MOVES = {
  leap(foe, move, t) { // Sprung oder Sturzflug
    pushFoe(foe, foe.ax * move.speed, foe.ay * move.speed);
    foe.z = move.dive ? Math.max(3, foe.kind.flies * Math.abs(1 - t / move.time * 2)) : Math.sin(t / move.time * Math.PI) * 9;
    if (!foe.done && heroFrom(foe) < move.reach + 5) { const result = hitHero(foe); if (struck(result)) foe.done = true; if (result === "hit" && move.drain) foe.hp = Math.min(foe.max, foe.hp + foe.max * move.drain * 0.4); }
    if (t === move.time) foe.z = foe.kind.flies ?? 0;
  },
  swipe(foe, move, t) { // Hieb nach vorne
    if (t < 6) pushFoe(foe, foe.ax * 1.1, foe.ay * 1.1);
    if (t < 4 || t > 8 || foe.done) return;
    const [hx, hy] = feet(), dx = hx - foe.x, dy = hy - foe.y, far = Math.hypot(dx, dy) || 1, angle = Math.acos(Math.max(-1, Math.min(1, (dx * foe.ax + dy * foe.ay) / far))) * 180 / Math.PI;
    if (far < move.range + 4 && (angle < move.angle || far < 9)) foe.done = struck(hitHero(foe, foe.power * (move.mult ?? 1), { push: move.push ?? 2.6 }));
  },
  slam(foe, move, t) { // Schlag auf den Boden, trifft im Kreis
    if (t !== 5) return;
    const x = foe.x + foe.ax * move.ahead, y = foe.y + foe.ay * move.ahead;
    rings.push({ x, y, t: 0, size: move.radius, life: 14 }); shakeScreen(5); sound("thud"); burst(x, y, 1, ["#988068", "#6c584a", "#8c8c9c"], 14, 1.3);
    if (heroFrom({ x, y }) < move.radius + 4) hitHero(foe, foe.power * (move.mult ?? 1), { push: 4 });
    move.after?.(foe, x, y);
  },
  shriek(foe, move, t) { // Schrei als wachsender Ring
    if (t === 1) sound(move.cry ?? "scream", foe, 1.2);
    if (t % 5 === 1) rings.push({ x: foe.x, y: foe.y - 6, t: 0, size: move.radius, life: move.time, slow: true, tint: "200, 220, 240" });
    if (foe.done || Math.abs(heroFrom(foe) - move.radius * t / move.time) > 9) return;
    foe.done = struck(hitHero(foe, foe.power * 0.6, { push: 1.4, stun: move.stun }));
  },
  cast(foe, move, t) { // Geschosse, eins nach dem anderen
    const each = Math.max(2, Math.floor(move.time / move.count));
    if (t % each !== 1 || t > each * move.count) return;
    const n = Math.floor(t / each), [hx, hy] = feet(), aim = Math.atan2(hy - 4 - foe.y + 14, hx - foe.x), sway = move.count > 1 ? (n - (move.count - 1) / 2) * move.spread : 0;
    castBolt(foe, foe.x, foe.y - 14, aim + sway, move);
  },
  blink(foe, move, t) { // verschwinden und woanders wieder auftauchen
    if (t === 1) {
      const [hx, hy] = feet(), [dx, dy] = FACING[hero.dir], from = foe.x + "," + foe.y;
      for (let n = 0; n < 12; n++) { // hinter dem Helden oder weit weg
        const angle = move.away ? Math.random() * 6.28 : Math.atan2(-dy, -dx) + (n - 1) * 0.5 * (n % 2 ? 1 : -1), reach = move.away ? 92 : 30, x = hx + Math.cos(angle) * reach, y = hy + Math.sin(angle) * reach;
        if (foeSolid(Math.floor(x / TILE), Math.floor(y / TILE))) continue;
        burst(foe.x, foe.y, 14, foe.kind.colors, 8, 0.6); foe.x = x; foe.y = y; break;
      }
      if (from !== foe.x + "," + foe.y) sound("whoosh", foe);
    }
    foe.alpha = Math.min(1, t / move.time); turnTo(foe, feet()[0]);
  },
  charge(foe, move, t) { // rennt geradeaus, an einer Wand prallt er ab
    if (foe.done) return;
    const ok = pushFoe(foe, foe.ax * move.speed, foe.ay * move.speed); foe.walk += 3;
    if (t % 6 === 0) burst(foe.x, foe.y, 1, ["#988068", "#6c584a"], 3, 0.6);
    if (heroFrom(foe) < move.reach + 4 && struck(hitHero(foe, foe.power * 1.3, { push: 5 }))) { foe.done = true; if (foe.state === "hit") foe.t = move.time; return; }
    if (!ok || foeBlocked(foe, foe.x + foe.ax * 4, foe.y + foe.ay * 4)) {
      const x = Math.floor((foe.x + foe.ax * 12) / TILE), y = Math.floor((foe.y + foe.ay * 12) / TILE);
      if (breakable(tileAt(x, y))) hurtPart(x, y, LEVEL_TEAR[foe.level] * 3, foe);
      shakeScreen(5); sound("thud"); stunFoe(foe, 70);
    }
  },
};
const heroFrom = ({ x, y }) => { const [hx, hy] = feet(); return Math.hypot(hx - x, hy - y); };

function stunFoe(foe, time) { if (foe.gone) return; setFoe(foe, "stun"); foe.stun = time; foe.move = null; foe.z = foe.kind.flies ? Math.min(foe.z, 6) : 0; foe.alpha = 1; foe.hidden = false; }
function beginMove(foe, move) {
  const [hx, hy] = feet(), length = Math.hypot(hx - foe.x, hy - foe.y) || 1;
  foe.move = move; foe.done = false; foe.ax = (hx - foe.x) / length; foe.ay = (hy - foe.y) / length;
  setFoe(foe, "wind"); turnTo(foe, hx); foe.back = foe.ay < -0.8;
  if (move.type === "slam") marks.push({ x: foe.x + foe.ax * move.ahead, y: foe.y + foe.ay * move.ahead, r: move.radius, t: 0, delay: move.wind + 5, kind: "warn", foe });
}
function thinkFoe(foe) {
  const { kind } = foe, [hx, hy] = feet(), far = Math.hypot(hx - foe.x, hy - foe.y);
  if (chilled(foe)) return;
  foe.t++; if (foe.cool > 0) foe.cool--; if (foe.flash > 0) foe.flash--;
  if (foe.vx || foe.vy) { pushFoe(foe, foe.vx, foe.vy); foe.vx *= 0.8; foe.vy *= 0.8; if (Math.hypot(foe.vx, foe.vy) < 0.1) foe.vx = foe.vy = 0; }
  if (foe.poison > 0 && --foe.poison % 40 === 0) { foe.hp -= foe.poisonPower; floatText(Math.max(1, Math.round(foe.poisonPower)), foe.x, foe.y - kind.tall - 4, "#7fb458"); burst(foe.x, foe.y, kind.tall / 2, ["#7fb458", "#4f8a44"], 3, 0.5); if (foe.hp <= 0) { killFoe(foe, {}); return; } }
  if (foe.burn > 0 && burning(foe)) return;
  if (kind.hears && listen(foe, far)) return;
  if (foe.hurry > clock && foe.cool > 0) foe.cool--; if (foeSpecial(foe) || SPECIALS.some(run => run(foe, far))) return;
  switch (foe.state) {
    case "rise": // klettert aus dem Loch
      if (foe.t % 5 === 0) burst(foe.x, foe.y, 0, ["#2a2534", "#45384a", "#6c584a"], 3, 0.7);
      if (foe.t >= 44) foe.boss ? wakeBoss(foe) : setFoe(foe, "chase");
      return;
    case "still": // steht da wie ein Baum
      if (far < kind.sight * unseen() && !vitals.dead && !woodKin(foe)) { if (kind.mimic) { wakeBox(foe); return; } setFoe(foe, "wake"); sound("creak", foe, 1.5); shakeScreen(3); burst(foe.x, foe.y, 40, foe.kind.colors, 12); }
      return;
    case "wake": if (foe.t > 26) setFoe(foe, "chase"); return;
    case "trapped": // in der Fallgrube
      if (foe.t >= foe.stun) { setFoe(foe, "chase"); foe.vy = 2.5; }
      return;
    case "sleep": if (far < kind.sight && !vitals.dead) wakeBoss(foe); return; // Hüter auf seinem Zeichen
    case "roar": if (foe.t > 64) { foe.cool = 10; setFoe(foe, "chase"); } return;
    case "stun": if (foe.t >= foe.stun) { foe.cool = 14; setFoe(foe, "chase"); } return;
    case "idle":
      if (foe.t % 110 === 1) { const a = Math.random() * 6.28, back = Math.hypot(foe.homeX - foe.x, foe.homeY - foe.y) > 70; foe.wx = back ? (foe.homeX - foe.x) / 90 : Math.cos(a) * kind.speed * 0.4; foe.wy = back ? (foe.homeY - foe.y) / 90 : Math.sin(a) * kind.speed * 0.4; }
      if (foe.t % 110 < 60) walkFoe(foe, foe.wx, foe.wy);
      if (!vitals.dead && !woodKin(foe) && !kind.hears && (foe.hunt || foe.siege || (far < kind.sight * (foe.level > 1 ? 1.1 : 1) * unseen() && (far < 44 || clearLine(foe))))) { setFoe(foe, "chase"); foe.alert = clock; foeVoice(foe, 1.4); }
      return;
    case "wind":
      if (foe.t < foe.move.wind * 0.6 && foe.move.type !== "slam") { const length = far || 1; foe.ax = (hx - foe.x) / length; foe.ay = (hy - foe.y) / length; turnTo(foe, hx); } // zielt noch
      if (foe.move.type === "blink") foe.alpha = 1 - foe.t / foe.move.wind;
      if (foe.t >= foe.move.wind) { setFoe(foe, "hit"); sound("attack", foe, 1.3); }
      return;
    case "hit":
      MOVES[foe.move.type](foe, foe.move, foe.t);
      if (foe.state === "hit" && foe.t >= foe.move.time) { foe.z = kind.flies ?? 0; foe.alpha = 1; setFoe(foe, "rest"); }
      return;
    case "rest":
      if (kind.keep && foe.t > 14) approach(foe, kind.speed * 0.8, far < kind.keep);
      if (foe.t >= foe.move.rest) { foe.move = null; foe.cool = 6; setFoe(foe, "chase"); }
      return;
    case "tear": { // reißt eine Wand ein
      const [x, y] = foe.tear ?? [0, 0];
      if (!foe.tear || !breakable(tileAt(x, y)) || !foeSolid(x, y)) { setFoe(foe, "chase"); return; }
      turnTo(foe, x * TILE + 8);
      if (foe.t % 46 === 22) hurtPart(x, y, LEVEL_TEAR[foe.level] * (kind.weight > 2.5 ? 1.7 : 1), foe);
      if (clearLine(foe) && far < 40) setFoe(foe, "chase");
      return;
    }
  }
  // chase
  if (vitals.dead) { if (foe.t > 90) setFoe(foe, "idle"); foe.hunt = false; return; }
  if (foe.boss) { thinkBoss(foe, far); return; }
  if (far > 19 * TILE && !foe.siege) { foe.hunt = false; setFoe(foe, "idle"); return; }
  foe.hidden = !!kind.digs && far > 74 && foe.t > 20; // Egel wühlen sich unter der Erde heran
  if (foe.hidden && clock % 5 === 0) burst(foe.x, foe.y, 0, ["#6c584a", "#45384a", "#8c1f34"], 2, 0.6);
  if (kind.ghostly) foe.alpha += ((far > 70 ? 0.32 : 0.95) - foe.alpha) * 0.05;
  const busy = foes.filter(other => !other.gone && !other.boss && (other.state === "wind" || other.state === "hit")).length, open = kind.flies || kind.ghostly || clearLine(foe);
  if (packMove(foe, far, busy)) return;
  if (foe.cool <= 0 && !foe.hidden && open && busy < (foe.pack?.order === "strike" ? 3 : 2)) {
    const fits = kind.moves.filter(move => far >= move.from && far <= move.to);
    if (fits.length) { beginMove(foe, fits[Math.floor(Math.random() * fits.length)]); return; }
  }
  if (kind.keep && Math.abs(far - kind.keep) < 16) { circle(foe, kind.speed); return; } // hält Abstand und kreist
  if (kind.keep && far < kind.keep) { approach(foe, kind.speed, true); return; }
  if (far < kind.moves[0].to * 0.7 && open && !kind.keep) { circle(foe, kind.speed * 0.55); return; } // wartet, bis es an der Reihe ist
  approach(foe, kind.speed * (foe.hidden ? 1.7 : 1));
  if (foe.tear && Math.hypot(foe.tear[0] * TILE + 8 - foe.x, foe.tear[1] * TILE + 8 - foe.y) < 19) setFoe(foe, "tear");
}
function circle(foe, speed) {
  const [hx, hy] = feet(), dx = hx - foe.x, dy = hy - foe.y, length = Math.hypot(dx, dy) || 1, { x, y } = foe;
  if (Math.random() < 0.006) foe.turn *= -1;
  walkFoe(foe, -dy / length * speed * foe.turn, dx / length * speed * foe.turn); turnTo(foe, hx);
  if (Math.hypot(foe.x - x, foe.y - y) < 0.05) foe.turn *= -1;
}

function hurtFoe(foe, damage, dx, dy, info = {}) {
  if (foe.gone || foe.hidden || foe.popped) return;
  if (shielded(foe, damage, dx, dy, info) || SHIELDS.some(run => run(foe, damage, dx, dy, info))) return;
  if (foe.phantom) { dissolve(foe); return; }
  if (woodKin(foe)) for (const one of foes) if (Math.hypot(one.x - foe.x, one.y - foe.y) < 90) one.provoked = true; // auch der Gärtner darf sie nicht schlagen
  const { kind } = foe, level = TOOLS[info.id]?.tool === "sword" ? TOOLS[info.id].level : 0, heavy = ["heavy", "cross", "doom", "last", "grave", "reap"].includes(info.type) || !!SWINGS[info.type]?.heavy;
  if (foe.state === "sleep") { wakeBoss(foe); return; }
  if (foe.state === "still" || foe.state === "idle") { setFoe(foe, foe.state === "still" ? "wake" : "chase"); foe.hunt = true; }
  if (foe.state === "stun" || foe.state === "trapped") damage *= 1.35; if (scarred("blut") && foe.hp < foe.max / 2 && !foe.boss) damage *= 1.4;
  foe.hp -= damage; foe.flash = 6; foe.hurtAt = clock;
  floatText(Math.max(1, Math.round(damage)) + (info.lucky ? "!" : ""), foe.x, foe.y - foe.z - kind.tall - 5, info.lucky ? "#ffd866" : "#f0ece0");
  burst(foe.x, foe.y, foe.z + kind.tall / 2, kind.colors, 5, 0.9);
  if (level === 3 && Math.random() < 0.6) { foe.poison = 161; foe.poisonPower = TOOLS[info.id].power * 0.22; } // Moosklaue vergiftet
  runeHit(foe, info);
  if (foe.hp <= 0) { killFoe(foe, info); return; }
  const weight = foe.boss ? 9 : kind.weight; foe.vx += dx / weight * 1.5; foe.vy += dy / weight * 1.5;
  if (foe.boss || foe.state === "trapped" || foe.state === "rise") return;
  const firm = foe.state === "hit" || (foe.state === "stun" && foe.stun > 60);
  if (!firm && (kind.weight < 2.5 || heavy || level === 4 && Math.random() < 0.4)) stunFoe(foe, heavy ? 40 : level === 4 ? 30 : 15); // Greybiss lässt auch Schwere taumeln
}
function rollFoeLoot(foe) {
  const drop = (id, count) => dropItem(HERE[id]?.[foe.level] ?? id, count, foe.x, foe.y);
  for (const [id, min, max, chance] of foe.kind.loot ?? []) if (Math.random() < chance) drop(id, min + Math.floor(Math.random() * (max - min + 1)));
  if (vitals.life < maxLife() && Math.random() < 0.3) dropItem("funke", 1, foe.x, foe.y);
}
function killFoe(foe, info) {
  if (swellUp(foe, info) || DEATHS.some(run => run(foe, info))) return;
  foe.gone = true; foe.hp = 0; vitals.tally.foes++; foeGone(foe);
  const { image } = foePose(foe);
  fades.push({ image, x: foe.x, y: foe.y - foe.z, t: 0 });
  burst(foe.x, foe.y, foe.kind.tall / 2, foe.kind.colors, 18, 1.3); sound("kill"); runeDeath(foe, info);
  if (TOOLS[info.id]?.id === "seelenschnitter" || info.id === "seelenschnitter") healHero(1); // Seelenschnitter zehrt von jedem, der fällt
  if (foe.own) { loseGhost(foe); return; }
  if (foe.boss) { foe.kind.falls ? foe.kind.falls(foe) : foe.ruin.kind in GROWN ? grownFalls(foe) : bossFalls(foe); return; }
  rollFoeLoot(foe); if (foe.chief) chiefFalls(foe); if (foe.kind.mimic) boxFalls(foe); jobKill(foe.type); if (foe.lair) lairFalls(foe);
  if (foe.nest) {
    const left = (nestLeft.get(foe.nest) ?? 1) - 1;
    nestLeft.set(foe.nest, left);
    if (left <= 0) { nestRest.set(foe.nest, clock + NEST_REST); nestLeft.delete(foe.nest); }
    const ruin = foe.ruin;
    if (ruin && ruin.nests.every(([x, y]) => nestRest.get(x + "," + y) > clock) && !foes.some(other => !other.gone && other.ruin === ruin)) { announce(`${ruin.plan.name}: Hier ist jetzt Ruhe.`, 3200); sound("quiet"); }
  }
  save();
}

// Nester: Kommt man nahe, klettert etwas heraus. Nach zwei oder drei ist für eine Weile Ruhe.
function ruinsAround(tx, ty, range) { // Ruinen im Umkreis von range Feldern, jede nur einmal
  const fx = Math.floor(tx / RUIN_FIELD), fy = Math.floor(ty / RUIN_FIELD), list = [];
  for (let y = fy - range; y <= fy + range; y++) for (let x = fx - range; x <= fx + range; x++) { const ruin = ruinField(x, y); if (ruin && !list.includes(ruin)) list.push(ruin); }
  return list;
}
const ruinsNear = (range = 1) => ruinsAround((hero.x + 8) / TILE, (hero.y + 11) / TILE, range);
function updateNests() {
  if (clock % 24 || vitals.dead) return;
  const [hx, hy] = feet(), early = clock < MINUTE * 3 && !swordFor(); // wer neu ist und noch kein Schwert hat, darf sich erst umsehen
  for (const ruin of ruinsNear()) {
    if (ruin.guard) watchGuardian(ruin);
    if (early || !ruin.nests.length) continue;
    let alive = foes.filter(foe => foe.ruin === ruin && !foe.gone && !foe.boss).length;
    const { zone } = RUIN_KINDS[ruin.kind], most = wakeful() ? 0 : Math.min(ruin.guard ? 2 : 4, 1 + ruin.nests.length); // beim Kampf mit einem Hüter hält der Rest Abstand
    for (const [x, y] of ruin.nests) {
      const key = x + "," + y, far = Math.hypot(x * TILE + 8 - hx, y * TILE + 8 - hy);
      if (alive >= most || far > 128 || far < 22 || nestRest.get(key) > clock || foes.some(foe => foe.nest === key && !foe.gone && Math.hypot(foe.x - x * TILE - 8, foe.y - y * TILE - 8) < 30)) continue;
      if (Math.random() < 0.55) continue;
      nestRest.delete(key);
      if (!nestLeft.has(key)) nestLeft.set(key, 1 + (random(x, y, 850) < 0.45 ? 1 : 0) + (zone > 1 ? 1 : 0));
      const type = pickWeighted(RUIN_FOES[ruin.kind]), still = FOES[type].still;
      spawnFoe(type, x * TILE + 8, y * TILE + 9, { level: zone, ruin, nest: key, state: still ? "still" : "rise" });
      alive++; sound("rise", { x: x * TILE + 8, y: y * TILE + 9 }, 1.4);
      hint("fight", "Da kommt was aus dem Boden! Rechts sind jetzt Tasten zum Schlagen und Blocken.", 5200, { now: true });
    }
  }
}
const noWay = (tx, ty) => Math.max(Math.abs(tx - flow.x), Math.abs(ty - flow.y)) <= FLOW && flowAt(tx, ty) === Infinity; // ringsum zugewachsen, von hier führt kein Weg zum Helden
function freeSpot(x, y, from, to, tries = 40) { // zufälliger freier Platz rund um einen Punkt (in Pixeln), außerhalb des Bildes, möglichst mit einem Weg zum Helden
  let shut = null; updateFlow();
  for (let n = 0; n < tries; n++) {
    const a = Math.random() * 6.28, r = from + Math.random() * (to - from), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
    if (px > camera.x - 20 && px < camera.x + viewW + 20 && py > camera.y - 20 && py < camera.y + viewH + 60) continue;
    if (isSolid(tx, ty) || tileAt(tx, ty).ruin || laneDistance(tx, ty) <= 3) continue;
    const spot = [tx * TILE + 8, ty * TILE + 8]; if (!noWay(tx, ty)) return spot;
    shut ??= spot;
  }
  return shut;
}
function updateWild() { // ab und zu streift etwas durch den Wald
  if (vitals.dead || clock < nextWild) return;
  if (!nextWild) { nextWild = clock + 60 * 200; return; } // am Anfang ist Ruhe
  nextWild = clock + 60 * (55 + Math.random() * 90);
  const [hx, hy] = feet(), x = hx / TILE, y = hy / TILE;
  if (siege || heroRoom || landHere || foes.filter(foe => !foe.gone).length > 2 || Math.hypot(x - places[0].doorX, y - places[0].doorY) < 13) return;
  const spot = freeSpot(hx, hy, 190, 300), level = zoneAt(depth(x, y));
  if (spot && !scaredOff(...spot)) { const type = pickWeighted(WILD_FOES[level]); spawnFoe(type, ...spot, { level, state: FOES[type].still ? "still" : "idle", hunt: !FOES[type].still }); hint("fight", "Da läuft was im Wald herum. Rechts sind jetzt Tasten zum Schlagen und Blocken.", 5200, { now: true }); }
}

// Wände halten nur eine Weile. Stachelwände wehren sich.
const PART_STRENGTH = { lindrel: 14, eldgrey: 28, greyred: 50, aurgrey: 90 }, PART_TOUGH = { wand: 1, fenster: 0.6, tuer: 0.8, zaun: 0.5, stachel: 1.1, barrikade: 1.5 };
const partStrength = thing => PART_STRENGTH[thing.wood] * (PART_TOUGH[thing.id] ?? 1);
function hurtPart(x, y, power, foe) {
  const thing = placed.get(x + "," + y);
  if (!thing || foe?.phantom) return;
  thing.hurt = (thing.hurt ?? 0) + power; thing.hitAt = clock;
  const tones = HOUSE_TONES[thing.wood];
  burst(x * TILE + 8, y * TILE + 12, 8, [tones.M, tones.C, tones.p], 5, 0.9); sound("wallhit", { x: x * TILE + 8, y: y * TILE + 8 }, 1.3);
  if (thing.id === "stachel" && foe) { foe.hurt(PART_STRENGTH[thing.wood] * 0.35, (foe.x - x * TILE - 8) / 6, (foe.y - y * TILE - 8) / 6, {}); }
  if (thing.hurt < partStrength(thing)) { save(); return; }
  placed.delete(x + "," + y); refreshTile(x, y); partChanged(x, y); flow.ready = false;
  burst(x * TILE + 8, y * TILE + 10, 8, [tones.M, tones.c, tones.C, tones.p], 20, 1.5); shakeScreen(3); sound("break", { x: x * TILE + 8, y: y * TILE + 8 }, 1.4); save();
}
function updateTraps() { // Fallgruben schnappen zu
  for (const foe of foes) {
    if (foe.gone || foe.boss || foe.phantom || foe.hidden || foe.kind.flies || foe.kind.ghostly || foe.z > 2 || ["rise", "trapped", "still"].includes(foe.state)) continue;
    const x = Math.floor(foe.x / TILE), y = Math.floor(foe.y / TILE), { thing } = tileAt(x, y);
    if (!thing || !THINGS[thing.id].pit || thing.full > clock) continue;
    thing.full = clock + 420; foe.x = x * TILE + 8; foe.y = y * TILE + 10; foe.stun = foe.kind.weight > 2.5 ? 170 : 260; setFoe(foe, "trapped");
    sound("trap"); shakeScreen(2); foe.hurt(PART_STRENGTH[thing.wood] * 0.45, 0, 0, {});
  }
}

// Geschosse der Gegner. Im richtigen Moment geblockt, fliegen sie zurück.
function castBolt(foe, x, y, angle, { speed = 1.9, kind = "sun", power = foe.power * 0.8, life = 150, curve = 0, size = 3 } = {}) {
  bolts.push({ kind, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, curve, t: 0, life, power, size, foe, back: false }); sound("bolt", { x, y }, 1.2);
}
const BOLT_COLORS = { sun: ["#fffbe8", "#ffe88c", "#e0a834"], blood: ["#ffc0b0", "#f04058", "#8c1f34"], mist: ["#f4f9ff", "#a8c0e4", "#5c80c8"] };
function updateBolts() {
  for (const bolt of bolts) {
    bolt.t++;
    if (bolt.curve) { const a = Math.atan2(bolt.vy, bolt.vx) + bolt.curve, s = Math.hypot(bolt.vx, bolt.vy); bolt.vx = Math.cos(a) * s; bolt.vy = Math.sin(a) * s; }
    bolt.x += bolt.vx; bolt.y += bolt.vy;
    if (bolt.t % 3 === 0 && bolt.kind !== "arrow" && bolt.kind !== "web") particles.push({ x: bolt.x, y: bolt.y, z: 0, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, vz: 0, fall: 0, life: 14, color: BOLT_COLORS[bolt.kind][1 + bolt.t % 2], size: 1, glow: true });
    const tx = Math.floor(bolt.x / TILE), ty = Math.floor((bolt.y + 7) / TILE), tile = tileAt(tx, ty);
    if (isSolid(tx, ty) && tile.ground !== "water" && !tile.pit && !tile.kind?.startsWith("rock0")) { if (breakable(tile)) hurtPart(tx, ty, LEVEL_TEAR[bolt.foe.level] * 0.6, null); popBolt(bolt); continue; }
    if (bolt.back) {
      const foe = foes.find(one => !one.gone && !one.hidden && Math.hypot(one.x - bolt.x, one.y - one.kind.tall / 3 - bolt.y) < one.r + 9);
      if (foe) { hurtFoe(foe, bolt.power * 5, bolt.vx, bolt.vy, { type: "heavy" }); popBolt(bolt); }
    } else if (Math.hypot(hero.x + 8 - bolt.x, hero.y + 8 - bolt.y) < 8 + bolt.size) {
      const result = hurtHero(bolt.power, hero.x + 8 - bolt.vx * 5, hero.y + 11 - bolt.vy * 5, { cause: bolt.foe.kind.name, push: 1.6 });
      if (result === "parry") { const { x, y, kind } = bolt.foe, dx = x - bolt.x, dy = y - kind.tall / 3 - bolt.y, n = Math.hypot(dx, dy) || 1; Object.assign(bolt, { back: true, vx: dx / n * 3.4, vy: dy / n * 3.4, curve: 0, t: 0 }); }
      else if (result !== "safe") { if (result === "hit") boltHits(bolt); popBolt(bolt); }
    }
  }
  bolts = bolts.filter(bolt => bolt.t < bolt.life);
}
function popBolt(bolt) { bolt.t = bolt.life; for (let i = 0; i < 8; i++) { const a = i * 0.8; particles.push({ x: bolt.x, y: bolt.y, z: 0, vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 1.2, vz: 0, fall: 0, life: 12, color: BOLT_COLORS[bolt.kind][i % 3], size: 1, glow: true }); } }
// Angekündigte Schläge aus dem Boden oder vom Himmel: erst ein Kreis, dann der Treffer
function addMark(foe, x, y, { r = 13, delay = 46, kind = "root", power = foe.power } = {}) { marks.push({ x, y, r, t: 0, delay, kind, power, foe }); }
function updateMarks() {
  for (const mark of marks) {
    if (++mark.t !== mark.delay || mark.kind === "warn") continue;
    shakeScreen(3); sound("erupt", mark, 1.2); burst(mark.x, mark.y, 2, { root: ["#8a5c38", "#66412a", "#452a20"], stone: ["#b4b4c6", "#8c8c9c", "#64647a"], blood: ["#f07078", "#c8323f", "#8c1f34"], sun: ["#fffbe8", "#ffe88c", "#e0a834"], zapfen: ["#b4b4c6", "#8c8c9c", "#64647a"], ally: ["#c8323f", "#706c7a", "#4a4656"] }[mark.kind], 10, 1.2); mark.after?.();
    if (mark.kind === "ally") { for (const foe of foes) if (!foe.gone && !foe.hidden && Math.hypot(foe.x - mark.x, foe.y - mark.y) < mark.r + foe.r) foe.hurt(mark.power, 0, 0, {}); continue; } // die Wurzeln deines Wächterbaums
    if (Math.hypot(hero.x + 8 - mark.x, (hero.y + 11 - mark.y) * 1.2) < mark.r + 3) hurtHero(mark.power, mark.x, mark.y, { pierce: true, push: 2, cause: mark.foe.kind.name });
  }
  marks = marks.filter(mark => mark.t < mark.delay + (mark.kind === "warn" ? 0 : 22) && !(mark.kind === "warn" && (mark.foe.gone || mark.foe.state === "stun")));
}

function updateFoes() {
  if (foes.length) updateFlow();
  updateNests(); updateWild(); updateGhosts(); updateSiege();
  for (const foe of foes) if (!foe.gone) thinkFoe(foe);
  for (let i = 0; i < foes.length; i++) for (let j = 0; j < i; j++) { // niemand steht im anderen
    const a = foes[i], b = foes[j], dx = a.x - b.x || 0.1, dy = a.y - b.y, near = Math.hypot(dx, dy), room = a.r + b.r + 2;
    if (near >= room || a.gone || b.gone || a.hidden || b.hidden) continue;
    const push = Math.min(0.7, (room - near) * 0.1), free = foe => !foe.boss && !["rise", "trapped", "still"].includes(foe.state);
    if (free(a)) pushFoe(a, dx / near * push, dy / near * push); if (free(b)) pushFoe(b, -dx / near * push, -dy / near * push);
  }
  updateTraps(); updateBolts(); updateMarks();
  for (const fade of fades) fade.t++;
  fades = fades.filter(fade => fade.t < 26);
  if (clock % 30 === 0) for (const foe of foes) if (!foe.gone && !foe.siege && heroFrom(foe) > 27 * TILE) foe.gone = true; // weit weg: vergessen
  if (foes.some(foe => foe.gone)) foes = foes.filter(foe => !foe.gone);
}
