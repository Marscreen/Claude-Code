// HÖHLEN: Unter manchen Ruinen geht es weiter. Eine Höhle entsteht ganz aus dem Feld ihrer Ruine und liegt in einer eigenen fernen Zelle.
// Zwischen zwei Höhlen bleibt immer eine Zelle frei, damit man nie in die nächste hineinsieht.
// # = Fels, . = Boden, = ist Wasser, 1 und 2 = reines Erz, 0 = Felsbrocken, t = Tropfstein, G I R = Kristalle, m = Pilz, alles andere steht in CAVE_THINGS
const CAVE_SHARE = 0.42, CAVE_WIDE = 44, CAVE_HIGH = 40, CLIFF = 26; // Anteil der Ruinen mit Höhle, Größe in Kacheln, Höhe der Felswand in Bildpunkten
const CAVE_THINGS = { C: "C", K: "K", S: "S", B: "B", v: "v", k: "k", u: "u", o: "o", y: "y", n: "n", d: "d", l: "l", p: "leuchtpilz", c: "kokon", L: "lore", A: "kristallaltar", x: "stachel", z: "riss", f: "faden", H: "leiter", h: "strickleiter" };
const CAVE_ROCKS = { G: "glutkristall", I: "frostkristall", R: "blutkristall", t: "tropfstein" }; // lässt sich mit der Spitzhacke abbauen
const CAVE_CRYSTALS = ["GGGIIIR", "IIIIGGR", "RRRRRGI", "GGGRRII"], CAVE_ELITE = ["moosling", "nebelfrau", "genaehter", "maskentraeger"];
const CAVE_WATER = [ZONES[0].pixels.water, ["#0e1c28", "#132a38", "#19394a", "#265468", "#86c0d0"].map(ink), ZONES[2].pixels.water, ["#040309", "#08060f", "#0d0a18", "#3a2c46", "#e0b048"].map(ink)];
let caves = new Map(); // berechnete Höhlen, "fx,fy" der Ruine

function mouthOf(ruin) { // Kachel, an der es in dieser Ruine hinuntergeht, oder null
  if (ruin.mouth !== undefined) return ruin.mouth;
  ruin.mouth = null;
  if (ruin.kind >= ROOM_KIND || ruin.guard) return null;
  const { rows, width, height } = ruin.plan, [fx, fy] = ruin.id.split(",").map(Number), old = rows.findIndex(row => row.includes("E")), around = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  if (old >= 0) return ruin.mouth = [ruin.left + rows[old].indexOf("E"), ruin.top + old]; // die Rote Treppe
  if (random(fx, fy, 870) > CAVE_SHARE) return null;
  const at = (x, y) => rows[y]?.[x] ?? " ", free = (x, y) => { const letter = at(x, y); return !"#%=FT".includes(letter) && !RUIN_PARTS[letter]?.solid; };
  const reach = skip => { // welche Kacheln erreicht man von außen, wenn eine davon fehlt?
    const seen = new Set(["-1,-1"]), list = [[-1, -1]];
    for (const [x, y] of list) for (const [dx, dy] of around) {
      const nx = x + dx, ny = y + dy, key = nx + "," + ny;
      if (nx < -1 || ny < -1 || nx > width || ny > height || seen.has(key) || key === skip || !free(nx, ny)) continue;
      seen.add(key); list.push([nx, ny]);
    }
    return seen;
  };
  const whole = reach(), spots = [];
  rows.forEach((row, y) => [...row].forEach((letter, x) => {
    if (letter !== "." || !whole.has(x + "," + y)) return;
    const shut = around.filter(([dx, dy]) => !free(x + dx, y + dy)).length, busy = around.some(([dx, dy]) => "DnX".includes(at(x + dx, y + dy)));
    spots.push({ x, y, worth: shut + random(ruin.left + x, ruin.top + y, 872) * 1.4 - (busy ? 3 : 0) }); // am liebsten in einer Ecke
  }));
  const spot = spots.sort((a, b) => b.worth - a.worth).find(({ x, y }) => reach(x + "," + y).size === whole.size - 1);
  return ruin.mouth = spot ? [ruin.left + spot.x, ruin.top + spot.y] : null;
}
function caveAt(i, j) { // Höhle in dieser Zelle, nur jede zweite ist belegt
  if (i & 1 || j & 1) return null;
  const id = (i >> 1) + "," + (j >> 1);
  let cave = caves.get(id);
  if (cave === undefined) {
    const ruin = ruinField(i >> 1, j >> 1), above = ruin && mouthOf(ruin);
    if (caves.size > 60) for (const [old, one] of caves) if (one !== inside && !leftBehind.has(one?.id)) { caves.delete(old); break; }
    caves.set(id, cave = above ? makeCave(ruin, above) : null);
  }
  return cave;
}
const caveOf = ruin => { const [fx, fy] = ruin.id.split(",").map(Number); return caveAt(fx * 2, fy * 2); };
function stepOff(x, y) { // freie Kachel neben Treppe oder Leiter
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!isSolid(x + dx, y + dy) && !wayAt(x + dx, y + dy)) return [x + dx, y + dy];
  return [x, y];
}
function caveMouth(x, y) { // von oben
  const { part, ruin } = tileAt(x, y);
  return part === "stufen" || part === "E" ? { solid: part === "E", sound: "creak", to: () => { const [ex, ey] = caveOf(ruin).exit; return [ex, ey + 1, "down"]; } } : null;
}
function caveExit(cave, x, y) { // von unten: zwei Leitern, beide führen zur Ruine
  return [cave.exit, cave.back].some(spot => spot && spot[0] === x && spot[1] === y) ? { solid: true, dir: "up", sound: "creak", to: () => [...stepOff(...cave.above), "down"] } : null;
}

// BAUPLAN: Kammern werden mit Gängen verbunden, danach eingerichtet
function makeCave(ruin, above) {
  const [fx, fy] = ruin.id.split(",").map(Number), zone = zoneAt(depth(...above)), left = CAVES + fx * 2 * CELL + 2, top = fy * 2 * CELL + 4, W = CAVE_WIDE, H = CAVE_HIGH;
  let n = 0; const next = () => mix(fx * 977 + n++, fy * 1013, seed + 873), roll = size => Math.floor(next() * size), mixed = list => list.map(one => [next(), one]).sort((a, b) => a[0] - b[0]).map(([, one]) => one);
  const grid = Array.from({ length: H }, () => Array(W).fill("#")), at = (x, y) => grid[y]?.[x] ?? "#", open = (x, y) => at(x, y) !== "#", dig = (x, y) => { if (x >= 2 && x < W - 2 && y >= 5 && y < H - 2) grid[y][x] = "."; };
  const chambers = [], most = 5 + roll(3) + (zone > 1 ? 1 : 0);
  for (let tries = 0; tries < 300 && chambers.length < most; tries++) {
    const rx = 3 + next() * 2.4, ry = 2.4 + next() * 1.9, x = 3 + rx + next() * (W - 6 - rx * 2), y = 6 + ry + next() * (H - 9 - ry * 2);
    if (chambers.every(o => Math.abs(o.x - x) > o.rx + rx + 2 || Math.abs(o.y - y) > o.ry + ry + 3)) chambers.push({ x, y, rx, ry });
  }
  const within = (c, x, y, more) => ((x + 0.5 - c.x) / (c.rx + more)) ** 2 + ((y + 0.5 - c.y) / (c.ry + more)) ** 2, each = (c, run) => { for (let y = Math.floor(c.y - c.ry - 1); y <= c.y + c.ry + 1; y++) for (let x = Math.floor(c.x - c.rx - 1); x <= c.x + c.rx + 1; x++) run(x, y); };
  for (const c of chambers) each(c, (x, y) => { if (within(c, x, y, 0) + (noise((left + x) / 2.3, (top + y) / 2.3, 874) - 0.5) * 0.9 < 1) dig(x, y); });
  const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), links = [], linked = [chambers[0]], rest = chambers.slice(1);
  while (rest.length) { // immer die kürzeste neue Verbindung
    let best = null;
    for (const a of linked) for (const b of rest) if (!best || far(a, b) < far(...best)) best = [a, b];
    links.push(best); linked.push(best[1]); rest.splice(rest.indexOf(best[1]), 1);
  }
  const more = chambers.flatMap((a, i) => chambers.slice(i + 1).map(b => [a, b])).filter(([a, b]) => !links.some(link => link.includes(a) && link.includes(b))).sort((a, b) => far(...a) - far(...b));
  if (more.length) links.push(more[0]); // ein Rundweg, damit man ausweichen kann
  for (const [a, b] of links) {
    const long = far(a, b), bend = (next() - 0.5) * Math.min(9, long * 0.5), wide = 1.2 + next() * 0.4;
    for (let t = 0; t <= 1; t += 0.4 / long) {
      const s = Math.sin(t * Math.PI) * bend, x = a.x + (b.x - a.x) * t - (b.y - a.y) / long * s, y = a.y + (b.y - a.y) * t + (b.x - a.x) / long * s;
      for (let j = Math.floor(y) - 2; j <= y + 2; j++) for (let i = Math.floor(x) - 2; i <= x + 2; i++) if (Math.hypot(i + 0.5 - x, j + 0.5 - y) < wide) dig(i, j);
    }
  }
  for (let pass = 0; pass < 4; pass++) for (let y = 5; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
    const sides = open(x - 1, y) + open(x + 1, y) + open(x, y - 1) + open(x, y + 1);
    if (!open(x, y) ? sides > 2 || (open(x, y - 1) && open(x, y + 1)) : false) grid[y][x] = "."; // eine Felswand braucht zwei Kacheln Höhe, einzelne Zapfen fallen weg
    else if (open(x, y) && sides < 2 && pass < 2) grid[y][x] = "#"; // Nischen, in die niemand passt
  }
  for (let y = 5; y < H - 2; y++) for (let x = 2; x < W - 2; x++) if (!open(x, y) && open(x, y - 1) && open(x, y + 1)) grid[y][x] = ".";
  // Leitern lehnen an einer geraden Felswand
  const steps = [[0, 1], [1, 0], [-1, 0], [0, -1]], shut = (x, y) => [1, 2, 3].every(d => !open(x, y - d));
  const wall = (c, strict) => { let best = null; each(c, (x, y) => { if (open(x, y) && open(x, y + 1) && shut(x, y) && (!strict || [-1, 1].every(d => open(x + d, y) && shut(x + d, y))) && (!best || Math.abs(x - c.x) < Math.abs(best[0] - c.x))) best = [x, y]; }); return best; };
  const ladder = c => wall(c, true) ?? wall(c, false);
  const flood = ([x, y]) => { const seen = new Map([[x + "," + y, 0]]), list = [[x, y]]; for (const [cx, cy] of list) for (const [dx, dy] of steps) { const key = cx + dx + "," + (cy + dy); if (!open(cx + dx, cy + dy) || seen.has(key)) continue; seen.set(key, seen.get(cx + "," + cy) + 1); list.push([cx + dx, cy + dy]); } return seen; };
  const order = mixed(chambers), first = order.find(ladder), foot = ladder(first), dist = flood(foot);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (open(x, y) && !dist.has(x + "," + y)) grid[y][x] = "#"; // abgeschnittene Reste zuschütten
  const depthOf = c => { let best = 0; each(c, (x, y) => { best = Math.max(best, dist.get(x + "," + y) ?? 0); }); return best; }, last = chambers.filter(c => c !== first).sort((a, b) => depthOf(b) - depthOf(a)).find(ladder) ?? first, heel = last === first ? null : ladder(last);
  const way = []; if (heel) for (let spot = heel; dist.get(spot + "") > 0;) { way.unshift(spot); spot = steps.map(([dx, dy]) => [spot[0] + dx, spot[1] + dy]).find(next => dist.get(next + "") === dist.get(spot + "") - 1); }

  // Einrichten. Festes darf nie einen Weg versperren.
  const keep = new Set(), solid = letter => "#=012GIRt".includes(letter) || !!RUIN_PARTS[CAVE_THINGS[letter]]?.solid, free = (x, y) => !solid(at(x, y));
  const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  const safe = (x, y) => { const go = ring.map(([dx, dy]) => free(x + dx, y + dy)); let parts = 0; for (let i = 0; i < 8; i += 2) if (go[i] && !(go[i + 1] && go[(i + 2) % 8])) parts++; return parts < 2; };
  const lonely = (x, y) => steps.some(([dx, dy]) => "CKAL".includes(at(x + dx, y + dy)) && steps.filter(([ex, ey]) => free(x + dx + ex, y + dy + ey)).length < 2); // würde einer Truhe den letzten freien Platz nehmen
  const put = (x, y, letter) => { if (at(x, y) !== "." || keep.has(x + "," + y) || (solid(letter) && (!safe(x, y) || lonely(x, y)))) return false; grid[y][x] = letter; return true; };
  const guard = ([x, y], size) => { for (let j = -1; j <= size; j++) for (let i = -size; i <= size; i++) keep.add(x + i + "," + (y + j)); };
  grid[foot[1] - 1][foot[0]] = "H"; guard(foot, 1); if (heel) { grid[heel[1] - 1][heel[0]] = "h"; guard(heel, 1); }
  const inRoom = (x, y) => chambers.some(c => within(c, x, y, 0.8) < 1), beats = new Map(), spikes = [];
  let traps = 0, before = 0; const types = mixed(["x", "z", "f", "x"]), limit = 2 + roll(2) + (zone > 1 ? 1 : 0);
  way.forEach(([x, y], i) => {
    if (i < 7 || i - before < 7 || way.length - i < 4 || traps >= limit || inRoom(x, y)) return;
    const line = (dx, dy) => { const list = [[x, y]]; for (const s of [-1, 1]) for (let k = 1; open(x + dx * k * s, y + dy * k * s); k++) list.push([x + dx * k * s, y + dy * k * s]); return list; }, across = line(1, 0), down = line(0, 1), tiles = across.length <= down.length ? across : down;
    let type = types[traps % types.length]; if (type === "f" && tiles !== across) type = "x";
    if (type === "z") tiles.length = 1;
    if (tiles.length > 4 || tiles.some(([i, j]) => at(i, j) !== "." || keep.has(i + "," + j))) return;
    const phase = roll(160); for (const [i, j] of tiles) { grid[j][i] = type; if (type === "x") beats.set(left + i + "," + (top + j), phase); }
    if (type === "x") spikes.push({ x: (left + x) * TILE + 8, y: (top + y) * TILE + 8, phase });
    for (const spot of tiles) guard(spot, 1);
    traps++; before = i;
  });
  const tilesOf = c => { const list = []; each(c, (x, y) => { if (at(x, y) === "." && within(c, x, y, 0.8) < 1.1) list.push([x, y]); }); return mixed(list); };
  const strew = (tiles, letter, count, where) => { for (const [x, y] of tiles) { if (count < 1) break; const back = !open(x, y - 1), edge = back || !open(x - 1, y) || !open(x + 1, y); if ((where === "wall" && !edge) || (where === "back" && !back) || (where === "middle" && edge)) continue; if (put(x, y, typeof letter === "function" ? letter() : letter)) count--; } };
  const crystal = () => { const list = CAVE_CRYSTALS[zone]; return list[roll(list.length)]; };
  const THEMES = {
    erz: t => { strew(t, "1", 3 + roll(3), "wall"); strew(t, "0", 1 + roll(2)); strew(t, "L", roll(2), "wall"); },
    nest: t => { strew(t, "n", 1 + roll(2), "middle"); strew(t, "v", 2, "wall"); strew(t, "B", 2); strew(t, "c", 1 + roll(2), "wall"); strew(t, "1", 1, "wall"); },
    kristall: t => { strew(t, crystal, 2 + roll(2), "wall"); strew(t, "t", 2, "wall"); strew(t, "p", 1); },
    pilz: (t, c) => { each(c, (x, y) => { if (within(c, x, y, -1.4 - next() * 0.4) < 1) put(x, y, "="); }); strew(t, "p", 3 + roll(2)); strew(t, "m", 2 + roll(3)); },
    knochen: t => { strew(t, "S", 2); strew(t, "B", 3); strew(t, "u", 2, "wall"); strew(t, "n", 1, "middle"); strew(t, "K", roll(2), "back"); },
    lager: t => { strew(t, "k", 2 + roll(2), "wall"); strew(t, "o", 2, "wall"); strew(t, "L", 1, "wall"); strew(t, "l", 1, "wall"); strew(t, "S", 1); },
    start: t => { strew(t, "l", next() < 0.7 ? 1 : 0, "back"); strew(t, "B", 1); strew(t, "t", 2, "wall"); strew(t, "p", roll(2)); strew(t, "0", 1); },
    schatz: t => { strew(t, "C", 2, "back"); strew(t, "u", 2, "wall"); strew(t, "y", 2); strew(t, "S", 1); strew(t, "1", 2, "wall"); },
    gruft: t => { strew(t, "K", 3 + roll(2), "back"); strew(t, "C", 1, "wall"); strew(t, "y", 3); strew(t, "S", 2); },
    altar: (t, c) => { put(Math.floor(c.x), Math.floor(c.y), "A") || strew(t, "A", 1, "middle"); strew(t, crystal, 3, "wall"); strew(t, "C", 1, "back"); strew(t, "y", 2); },
    brut: t => { strew(t, "n", 2, "middle"); strew(t, "c", 3 + roll(2), "wall"); strew(t, "v", 3, "wall"); strew(t, "C", 1, "back"); strew(t, "B", 3); },
  };
  const inner = order.filter(c => c !== first && c !== last), themes = [...mixed(["erz", "nest", "kristall"]), ...mixed(["pilz", "knochen", "lager", "erz"])], end = ["schatz", "gruft", "altar", "brut"][roll(4)];
  if (heel) THEMES[end](tilesOf(last), last); THEMES.start(tilesOf(first), first);
  inner.forEach((c, i) => { const tiles = tilesOf(c); THEMES[themes[i % themes.length]](tiles, c); if (next() < 0.3) strew(tiles, "C", 1, "back"); });
  const all = mixed([...dist.keys()].map(key => key.split(",").map(Number)));
  strew(all, "t", 8 + roll(6), "wall"); strew(all, "1", 2 + roll(3), "wall"); if (zone) strew(all, "2", 2 + roll(2), "wall"); strew(all, "p", 2 + roll(3), "wall"); strew(all, crystal, 1, "wall"); strew(all, "z", 1 + roll(2), "middle"); strew(all, "0", 2);

  const rows = grid.map(row => row.join("")), spot = (list, letter) => { rows.forEach((row, y) => [...row].forEach((one, x) => { if (one === letter) list.push([left + x, top + y]); })); return list; };
  const middle = c => { let best = null; each(c, (x, y) => { if (free(x, y) && (!best || within(c, x, y, 0) < within(c, ...best, 0))) best = [x, y]; }); return best && [left + best[0], top + best[1]]; };
  const id = "cave" + ruin.id, names = RUIN_KINDS[CAVE_KIND + zone].names, right = left + W - 1, bottom = top + H - 1, lairs = [];
  if (heel && middle(last)) lairs.push({ key: id + ":elite", type: CAVE_ELITE[zone], at: middle(last), elite: true });
  if (inner.length && random(fx, fy, 876) < [0.35, 0.6, 0.6, 0.75][zone]) { const at = middle(inner[roll(inner.length)]); if (at) lairs.push({ key: id + ":horcher", type: "horcher", at }); }
  const cave = { id, cave: true, zone, above, end, kind: CAVE_KIND + zone, index: 0, flip: false, guard: null, left, top, right, bottom, exit: [left + foot[0], top + foot[1] - 1], back: heel && [left + heel[0], top + heel[1] - 1], beats, spikes, lairs,
    nests: spot([], "n"), chests: spot([], "C"), plan: { name: names[Math.floor(random(fx, fy, 875) * names.length)], rows, width: W, height: H } };
  cave.room = { cave, tiles: new Set(), walls: new Set(), left, top, right, bottom, alpha: 0, lit: false };
  return cave;
}
function caveTile(tile, cave, x, y) { // was auf dieser Kachel steht
  const letter = cave.plan.rows[y - cave.top][x - cave.left], { zone } = cave, part = CAVE_THINGS[letter];
  Object.assign(tile, { zone, kindOf: cave.kind, ground: "gravel" });
  if (letter === "#") return tile;
  tile.object = null;
  if (letter === "=") tile.ground = "water";
  else if (letter === "1" || letter === "2") Object.assign(tile, oreAt(ZONES[letter === "1" || !zone ? zone : zone - 1].ore, 3, x, y));
  else if (letter === "0") Object.assign(tile, rockAt(0, x, y));
  else if (CAVE_ROCKS[letter]) { const kind = CAVE_ROCKS[letter]; Object.assign(tile, { kind, object: kind === "tropfstein" ? kind + zone + Math.floor(random(x, y, 8) * 6) : kind + Math.floor(random(x, y, 8) * 3) }); }
  else if (letter === "m") tile.item = "mushroom";
  else if (part && !(RUIN_PARTS[part].once && taken.has(x + "," + y))) { tile.part = part; if (RUIN_PARTS[part].solid) tile.object = "part"; }
  else if (letter === "." && random(x, y, 841) < 0.2) tile.decor.push({ image: ["pebbles", "pebblesB", "pebblesC", "bone", "pebbles"][Math.floor(random(x, y, 842) * 5)] + zone, x: Math.floor(random(x, y, 9) * 5), y: 5 });
  return tile;
}

// ZEICHNEN: Boden mit gewachsenen Kanten, darüber die Felswand von vorne, oben auf dem Fels ist nichts als Dunkelheit
function paintCave(cave, chunk, c) {
  const size = CHUNK * TILE, pad = 4, wide = size + pad * 2, high = size + pad + CLIFF + 12, x0 = chunk.cx * size - pad, y0 = chunk.cy * size - pad, { rows } = cave.plan, { colors, pixels } = RUIN_KINDS[cave.kind], water = CAVE_WATER[cave.zone], map = new Uint8Array(wide * high);
  for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) { // 0 = Fels, 1 = Boden, 2 = Wasser
    const px = x0 + i, py = y0 + j, e = (py & 63) * TEX + (px & 63), letter = rows[(py + EDGE_Y[e] >> 4) - cave.top]?.[(px + EDGE_X[e] >> 4) - cave.left] ?? "#";
    map[j * wide + i] = letter === "=" ? 2 : "#Hh".includes(letter) ? 0 : 1;
  }
  const data = c.createImageData(size, size), out = new Uint32Array(data.data.buffer), tones = Object.fromEntries(["J", "q", "Q", "W", "m", "d", "k"].map(key => [key, ink(colors[key])])), dark = ink(NOTHING), dust = ink("#0d0c15"), salt = cave.kind * 7;
  for (let i = 0; i < size; i++) {
    const px = x0 + pad + i, rise = CLIFF + (EDGE_Y[px & 63] >> 1), drip = mix(px >> 1, 5, salt) * 13, wave = Math.sin(px / 13) * 2.2 + Math.sin(px / 5.3) * 0.9; let run = 99;
    for (let j = high - pad - 1; j >= 0; j--) {
      const at = (j + pad) * wide + i + pad, kind = map[at]; run = kind ? 0 : run + 1;
      if (j >= size) continue;
      const py = y0 + pad + j, e = (py & 63) * TEX + (px & 63); let color = dark;
      if (kind) {
        const up = d => map[at - wide * Math.min(d, j + pad)], near = !up(1) || !up(2), soon = !up(3) || !up(4), side = !map[at - 1] || !map[at - 2] || !map[at + 1] || !map[at + 2];
        if (kind === 2) color = up(1) === 1 || up(2) === 1 ? pixels[0] : up(5) === 1 ? water[0] : map[at - 1] === 1 || map[at + 1] === 1 || map[at + wide] === 1 ? water[4] : map[at - 3] === 1 || map[at + 3] === 1 ? water[3] : water[TEXTURES.water[e]];
        else { const level = TEXTURES.gravel[e]; color = pixels[near ? 0 : soon || side ? Math.min(1, level) : level]; }
      } else if (run <= rise) { // Felswand
        const s = py + Math.round(wave), band = loop(s, 9), t = run / rise; let level = t > 0.9 ? 3 : t > 0.55 ? 2 : t > 0.2 ? 1 : 0;
        if (band === 0 || ((px & 7) === 0 && mix(px >> 3, Math.floor(s / 9), salt + 1) < 0.5)) level--; else if (band === 8 && mix(px >> 2, s, salt + 2) < 0.6) level++; else if (mix(px, py, salt + 3) < 0.07) level += mix(px, py, 4) < 0.5 ? 1 : -1;
        let key = "WQqJ"[Math.max(0, Math.min(3, level))];
        if (run < 3) key = run < 2 ? "k" : "W";
        else if (cave.zone === 0) { if (run > rise - drip * 0.8 && mix(px >> 2, 7, salt) < 0.62) key = mix(px, py, 5) < 0.5 ? "m" : "d"; }
        else if (cave.zone === 1) { if (run > rise - drip * 0.55 && mix(px >> 1, 7, salt) < 0.3) key = run > rise - drip * 0.25 ? "m" : "d"; }
        else if (cave.zone === 2) { const v = Math.abs(run - 12 - Math.sin(px / 9.5) * 6 - Math.sin(px / 3.7) * 1.4); if (v < 0.8 || (mix(px >> 1, 3, salt) < 0.08 && run < 12 + Math.sin(px / 9.5) * 6)) key = v < 0.8 && mix(px, py, 6) < 0.6 ? "m" : "d"; }
        else if (loop(px + s * 2, 53) < 2 && mix(px >> 3, s >> 3, salt) < 0.75) key = mix(px, py, 6) < 0.5 ? "m" : "d";
        color = tones[key];
      } else { // Oberkante des Felsens
        const edge = d => map[at - d] || map[at + d] || map[at - wide * Math.min(d, j + pad)];
        color = run < rise + 2 ? tones.q : run < rise + 4 || edge(1) ? tones.Q : edge(2) || run < rise + 6 ? tones.W : edge(3) && (px + py) % 2 ? tones.W : mix(px >> 1, py >> 1, salt + 9) < 0.05 ? dust : dark;
      }
      out[j * size + i] = color;
    }
  }
  c.putImageData(data, 0, 0);
  chunk.tiles.forEach((tile, i) => { for (const { image, x, y } of tile.decor) c.drawImage(images[image], i % CHUNK * TILE + x, Math.floor(i / CHUNK) * TILE + y); });
}
