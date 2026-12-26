// WELT
// Feste Orte für die Story: von Hand gebaut, in jeder Welt vorhanden, durch einen Weg verbunden.
// X = Gebäude, @ = Eingang, l = Laterne, b = Fass, h = Heu, p = Übungspuppe, # = Zaun, + = Grab, s = Stein zum Aufheben,
// r = Felsbrocken, D und E = großer Fels (2 Kacheln), A und B = riesiger Fels (3 x 2), 1 bis 4 = Mooskupfer je nach Stufe
const PLACES = [
  { name: "Deine Hütte", distance: 0, plan: [".XXXXX.", ".XXXXX.", ".XXXXX.", ".XXXXX.", "lb.@..p"],
    building: { tilesWide: 5, tilesHigh: 4, door: 2, windows: [0.4, 3.6] } },
  { name: "Taverne", distance: 40, plan: [".XXXXXXXX.", ".XXXXXXXX.", ".XXXXXXXX.", ".XXXXXXXX.", ".XXXXXXXX.", "lb..@...bl"],
    building: { tilesWide: 8, tilesHigh: 5, door: 3, windows: [0.4, 5.1, 6.6], sign: 1.7 } },
  { name: "Alte Scheune", distance: 110, plan: ["..XXXXXXX..", "..XXXXXXX..", "..XXXXXXX..", "+.XXXXXXX..", "..XXXXXXX.#", "+hh..@..l.#", "..h......##"],
    building: { tilesWide: 7, tilesHigh: 5, door: 3, windows: [], barn: true } },
  { name: "Alter Steinbruch", offset: [-5, -17], plan: [ // liegt immer hinter deiner Hütte
    "...AAA..BBB....", ".r.AAA2.BBB.r..", "..1....s...1...", "DD...1....3..EE", "...s....1......", ".1....r......1.", "l.2....@...s..l"] },
];
const PLAN_OBJECTS = { X: "building", l: "lantern", b: "barrel", h: "hay", "#": "fence", "+": "grave", p: "puppe" };
const PLAN_ROCKS = { r: 0, D: 1, E: 1, A: 2, B: 2 };
const CHUNK = 8;           // Kacheln pro Weltstück

let seed = 0, places = [], roads = [], start = { x: 0, y: 0 }, pit = null;
let fixed = new Map();  // Kacheln der festen Orte als "x,y"
let lane = [], lamps = new Set(); // eingezäunter Startweg: Eckpunkte und Laternen im Zaun
let chunks = new Map(); // berechnete Weltstücke, ältere werden wieder vergessen
let bigRocks = new Map(); // große Felsen je Feld, ebenfalls nur berechnet
// Was der Spieler verändert hat. Nur das wird gespeichert, alles andere entsteht aus dem Seed.
let taken = new Set();    // eingesammelte Fundstücke und abgebaute Felsen als "x,y"
let felled = new Map();   // gefällte Bäume: "x,y" und Zeitpunkt
let damage = new Map();   // angeschlagene Bäume und Felsen: "x,y" und Schaden
let placed = new Map();   // Aufgestelltes, zum Beispiel eine Werkbank: "x,y" und Eigenschaften

const random = (x, y, salt) => mix(x, y, seed + salt);
function noise(x, y, salt) { // weiches Rauschen 0..1
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const top = random(x0, y0, salt) * (1 - sx) + random(x0 + 1, y0, salt) * sx;
  const bottom = random(x0, y0 + 1, salt) * (1 - sx) + random(x0 + 1, y0 + 1, salt) * sx;
  return top * (1 - sy) + bottom * sy;
}
const depth = (x, y) => { if (x > FAR) [x, y] = outsideOf(x, y); if (y > KEHR_FROM) y -= KEHR; return Math.max(0, Math.hypot(x, y) + (noise(x / 24, y / 24, 1) - 0.5) * 36); }; // drinnen zählt, wo die Tür liegt
const zoneAt = value => ZONES.findLastIndex(zone => value >= zone.from);

// Felsen und Erze als Kachelinhalt. "kind" ist die Sorte in HARVEST, "root" die Kachel unten links, an der ein großer Fels hängt.
const rockAt = (size, left, bottom) => ({ kind: "rock" + size, object: "rock" + size + Math.floor(random(left, bottom, 8) * ROCK_VARIANTS), root: size ? [left, bottom] : undefined });
const oreAt = (kind, stage, x, y) => ({ kind, stage, variant: Math.floor(random(x, y, 8) * ORE_VARIANTS), object: kind });

function newWorld(newSeed) {
  seed = newSeed;
  chunks = new Map(); bigRocks = new Map(); fixed = new Map(); ruinFields = new Map(); ruinFree = new Set(); caves = new Map(); giantFree = new Set(); felledGiants = new Map();
  hideFields.clear(); crypts.clear(); taken = new Set(); felled = new Map(); damage = new Map(); placed = new Map(); floors = new Map(); rooms = []; wakeForest();
  const east = random(1, 1, 90) < 0.5 ? 1 : -1; // Taverne und Scheune liegen links oder rechts der Hütte
  places = PLACES.map((place, i) => {
    const angle = (random(i, 2, 90) - 0.5) * 1.1, row = place.plan.findIndex(line => line.includes("@"));
    const [dx, dy] = place.offset ?? [Math.round(Math.cos(angle) * place.distance), Math.round(Math.sin(angle) * place.distance)];
    const doorX = dx * east, doorY = dy;
    return { ...place, id: i, doorX, doorY, gateY: doorY + 4, left: doorX - place.plan[row].indexOf("@"), top: doorY - row,
      width: place.plan[0].length, height: place.plan.length, row };
  });
  for (const p of places) p.plan.forEach((line, py) => [...line].forEach((letter, px) => {
    const x = p.left + px, y = p.top + py, key = x + "," + y, size = PLAN_ROCKS[letter];
    if (fixed.has(key)) return; // gehört schon zu einem großen Felsen
    if (PLAN_OBJECTS[letter]) fixed.set(key, { object: PLAN_OBJECTS[letter] });
    else if (letter === "s") fixed.set(key, { item: "pebble" });
    else if (letter >= "1" && letter <= "4") fixed.set(key, oreAt("mooskupfer", letter - 1, x, y));
    else if (size !== undefined) {
      const [wide, high] = ROCK_SIZE[size], rock = rockAt(size, x, y + high - 1);
      for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) fixed.set(`${x + i},${y + j}`, rock);
    }
  }));
  // Startweg: gerade Stücke mit zwei Kurven, damit die Zäune sauber stehen. Er liegt abseits vom Weg zur Taverne.
  const [home] = places, x0 = home.doorX, y0 = home.gateY;
  const x1 = x0 - east * (6 + Math.floor(random(4, 4, 90) * 3)), x2 = x1 + (random(5, 5, 90) < 0.5 ? -6 : 6);
  lane = [[x0, y0], [x0, y0 + 10], [x1, y0 + 10], [x1, y0 + 20], [x2, y0 + 20], [x2, y0 + 27]];
  start = { x: x2, y: y0 + 27 };
  lamps = new Set([`${x2 - 3},${y0 + 25}`, `${x2 + 3},${y0 + 25}`]);
  for (let i = 1; i < lane.length - 1; i++) { // je eine Laterne innen und außen in der Kurve
    const [px, py] = lane[i], dx = Math.sign(lane[i - 1][0] + lane[i + 1][0] - 2 * px), dy = Math.sign(lane[i - 1][1] + lane[i + 1][1] - 2 * py);
    for (const side of [-3, 3]) lamps.add(`${px + dx * side},${py + dy * side}`);
  }
  const gate = p => ({ x: p.doorX, y: p.gateY });
  const villages = places.filter(p => p.building), quarry = places.find(p => !p.building);
  roads = [];
  villages.forEach((p, i) => {
    roads.push({ a: { x: p.doorX, y: p.doorY }, b: gate(p) });
    if (i) roads.push({ a: gate(villages[i - 1]), b: gate(p) });
  });
  // Ein Pfad führt außen um die Hütte herum zum Steinbruch
  const corner = { x: home.doorX - east * 7, y: home.doorY + 1 };
  roads.push({ a: gate(home), b: corner }, { a: corner, b: { x: quarry.doorX, y: quarry.doorY } });
  pit = { x: quarry.left + quarry.width / 2, y: quarry.top + quarry.height / 2, rx: quarry.width / 2 + 1.5, ry: quarry.height / 2 + 1.5 };
  halls = HALLS.map((def, i) => makeHall(def, i)); inside = travel = pound = null; leftBehind.clear(); furnish();
  placeGuardians(); placeLands(); placeGiants();
}
function laneDistance(x, y) { // Startweg: 0 und 1 = Weg, 2 = Blumenrand, 3 = Zaun
  let best = Infinity;
  for (let i = 1; i < lane.length; i++) {
    const [ax, ay] = lane[i - 1], [bx, by] = lane[i];
    const dx = Math.max(Math.min(ax, bx) - x, 0, x - Math.max(ax, bx)), dy = Math.max(Math.min(ay, by) - y, 0, y - Math.max(ay, by));
    best = Math.min(best, Math.max(dx, dy));
  }
  return best;
}
function roadDistance(x, y) { // Abstand zu den freien Wegen, die sich leicht schlängeln
  let near = Infinity;
  for (const { a, b } of roads) near = Math.min(near, Math.hypot(x - a.x, y - a.y), Math.hypot(x - b.x, y - b.y));
  const bend = Math.min(1, near / 16) * 7; // an den Orten genau treffen
  const px = x + (noise(x / 20, y / 20, 20) - 0.5) * bend, py = y + (noise(x / 20, y / 20, 21) - 0.5) * bend;
  let best = Infinity;
  for (const { a, b } of roads) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / (dx * dx + dy * dy)));
    best = Math.min(best, Math.hypot(px - a.x - dx * t, py - a.y - dy * t));
  }
  return best;
}
const PATH_WIDTH = 1.15;
const nearHome = (x, y) => Math.hypot(x - places[0].doorX, y - places[0].gateY) < 5;
const nearPlace = (x, y) => places.find(p => x >= p.left - 2 && x < p.left + p.width + 2 && y >= p.top - 2 && y < p.doorY + (p.building ? 7 : 3));
const groundHeight = (x, y) => { // unter 0.29 liegt Wasser, darüber ein schmaler Strand
  const rx = x * 0.8 + y * 0.6, ry = y * 0.8 - x * 0.6; // gedrehtes Raster, sonst werden die Seen eckig
  return noise(rx / 15, ry / 15, 3) * 0.55 + noise(x / 8, y / 8, 4) * 0.3 + noise(rx / 4, ry / 4, 14) * 0.15;
};
const isRocky = (x, y) => noise(x / 12, y / 12, 50) > 0.7; // Felsfelder mit Kies, viel Gestein und Erz

const bushAt = (tile, x, y) => "bush" + tile.zone + Math.floor(random(x, y, 8) * BUSH_VARIANTS);
function addDecor(tile, x, y, count, chance) { // Blumen in Farbgruppen, dazu Gras und Farn
  for (let i = 0; i < count; i++) {
    const r = n => random(x * 8 + i, y, 30 + n);
    let image;
    if (r(0) < chance) {
      const group = Math.floor(noise(x / 5, y / 5, 40) * 1.6 * FLOWER_COLORS.length);
      const color = (r(1) < 0.65 ? group : Math.floor(r(2) * 97)) % FLOWER_COLORS.length;
      image = "flower" + Math.floor(r(3) * FLOWERS.length) + color;
    } else image = LITTER[tile.zone][Math.floor(r(1) * LITTER[tile.zone].length)];
    image += tile.zone;
    const { width, height } = images[image];
    tile.decor.push({ image, x: Math.floor(r(4) * (TILE - width + 1)), y: Math.floor(r(5) * (TILE - height + 1)) });
  }
  tile.decor.sort((a, b) => a.y - b.y);
}
// Große Felsen belegen mehrere Kacheln. In jedem Feld aus 5 x 4 Kacheln liegt höchstens einer,
// rechts und unten bleibt immer Platz zum Vorbeigehen.
function bigRock(x, y) {
  const cx = Math.floor(x / 5), cy = Math.floor(y / 4), id = cx + "," + cy;
  if (!bigRocks.has(id)) {
    const size = random(cx, cy, 61) < 0.6 ? 1 : 2, [wide, high] = ROCK_SIZE[size];
    const left = cx * 5 + Math.floor(random(cx, cy, 62) * (5 - wide)), top = cy * 4 + Math.floor(random(cx, cy, 63) * (4 - high));
    let fits = random(cx, cy, 60) < (isRocky(left, top) ? 0.5 : 0.035);
    for (let j = 0; j < high && fits; j++) for (let i = 0; i < wide && fits; i++)
      fits = Math.min(laneDistance(left + i, top + j), roadDistance(left + i, top + j)) > 5 && !nearPlace(left + i, top + j) && !ruinAt(left + i, top + j, 1) && !giantAt(left + i, top + j) && !landAt(left + i, top + j) && groundHeight(left + i, top + j) >= 0.33;
    const content = fits && rockAt(size, left, top + high - 1); if (fits && size === 2 && random(cx, cy, 883) < 0.16) Object.assign(content, { object: content.object + "x", crack: true }); // hohl und voller Risse
    bigRocks.set(id, fits ? { left, top, wide, high, content } : null);
  }
  const rock = bigRocks.get(id);
  return rock && x >= rock.left && x < rock.left + rock.wide && y >= rock.top && y < rock.top + rock.high ? rock.content : null;
}
function wildOre(x, y, value) { // je weiter draußen, desto weniger Stein steckt noch im Klumpen
  const v = Math.max(0, value + (random(x, y, 52) - 0.5) * 24), z = zoneAt(v), older = z > 0 && random(x, y, 53) < 0.3 ? 1 : 0;
  const from = ZONES[z].from, to = ZONES[z + 1]?.from ?? from + 150, progress = older || Math.min(1, (v - from) / (to - from));
  return oreAt(ZONES[z - older].ore, Math.min(3, Math.floor((progress + random(x, y, 54)) * 2)), x, y);
}
function generateTile(x, y) {
  if (x > FAR) return insideTile(x, y); if (y > KEHR_FROM) return deadTile(x, y);
  const value = depth(x, y);
  const tile = { zone: zoneAt(Math.max(0, value + (random(x, y, 2) - 0.5) * 6)), ground: "grass", object: null, item: null, decor: [] };
  const roll = random(x, y, 6), place = nearPlace(x, y);
  if (Math.hypot((x + 0.5 - pit.x) / pit.rx, (y + 0.5 - pit.y) / pit.ry) < 1 + (noise(x / 3, y / 3, 51) - 0.5) * 0.3) tile.ground = "gravel";
  const content = place && fixed.get(x + "," + y);
  if (content) return Object.assign(tile, content);

  const fromLane = laneDistance(x, y), fromRoad = roadDistance(x, y), distance = Math.min(fromLane, fromRoad);
  const overgrown = fromLane === 1 && noise(x / 2.5, y / 2.5, 22) > 0.56;
  if (tile.ground !== "gravel" && (fromRoad < PATH_WIDTH || (fromLane < 2 && !overgrown))) {
    tile.ground = "path";
    if (roll < 0.08) tile.decor.push({ image: ["pebbles", "pebblesB", "leaves", "leavesB", "twig"][Math.floor(roll * 60)] + tile.zone, x: 4, y: 6 });
    return tile;
  }
  // Startweg: Blumen am Rand, dahinter auf beiden Seiten ein durchgehender Zaun, dahinter Büsche
  if (fromLane < 5 && !nearHome(x, y) && fromRoad > 2) {
    if (fromLane === 3) { tile.object = "fence"; tile.lamp = lamps.has(x + "," + y); }
    else if (fromLane === 4 && roll < 0.22) tile.object = bushAt(tile, x, y);
    else addDecor(tile, x, y, fromLane === 4 ? 2 : 2 + Math.floor(random(x, y, 9) * 3), fromLane === 4 ? 0.4 : 0.8);
    if (fromLane < 3 && random(x, y, 10) < 0.08) tile.item = "stick";
    return tile;
  }
  if (tile.ground === "gravel") { // Boden im Steinbruch
    if (roll < 0.3) tile.decor.push({ image: ["pebbles", "pebblesB", "pebblesC"][Math.floor(roll * 10)] + tile.zone, x: Math.floor(random(x, y, 9) * 5), y: 5 });
    else if (roll > 0.9) addDecor(tile, x, y, 1, 0.1);
    return tile;
  }
  // Rand der übrigen Wege und die Gärten an den Häusern
  if (distance < 2.5 || place) {
    if (!place && roll < 0.1) tile.object = bushAt(tile, x, y);
    else if (!place && roll > 0.985) tile.object = "lantern";
    else if (roll < 0.7) addDecor(tile, x, y, 1 + Math.floor(random(x, y, 9) * 3), place ? 0.45 : 0.65);
    return tile;
  }

  const land = landAt(x, y); if (land) { landTile(tile, x, y, land); return tile; }
  const ruin = ruinAt(x, y);
  if (ruin && (ruinTile(tile, x, y, ruin) || narrowIn(ruin, x, y))) return tile;
  const giant = giantAt(x, y);
  if (giant) { giantTile(tile, x, y, giant); return tile; }
  const hide = hideAt(x, y); if (hide) { hideTile(tile, x, y, hide); return tile; }
  const height = groundHeight(x, y);
  if (height < 0.29 && distance > 5) {
    tile.ground = "water";
    if (height > 0.2 && roll < 0.09) tile.decor.push({ image: (roll < 0.03 ? "lilyBloom" : "lily") + tile.zone, x: Math.floor(random(x, y, 9) * 5), y: 5 });
    return tile;
  }
  if (height < 0.33 && distance > 5) {
    tile.ground = "sand";
    if (roll < 0.05) tile.item = "pebble";
    else if (roll < 0.35) tile.decor.push({ image: (height < 0.305 || roll < 0.12 ? "reed" : roll < 0.24 ? "pebblesB" : "twig") + tile.zone, x: Math.floor(random(x, y, 9) * 4), y: 4 });
    return tile;
  }

  const rocky = distance > 4 && isRocky(x, y), rock = bigRock(x, y);
  if (rocky) tile.ground = "gravel";
  if (rock) return Object.assign(tile, rock);
  if (rocky) {
    const r = random(x, y, 55);
    if (r < 0.075) Object.assign(tile, wildOre(x, y, value));
    else if (r < 0.15) Object.assign(tile, rockAt(0, x, y));
    else if (r < 0.23) tile.item = "pebble";
    else if (r < 0.45) tile.decor.push({ image: ["pebbles", "pebblesB", "pebblesC"][Math.floor(r * 300) % 3] + tile.zone, x: Math.floor(random(x, y, 9) * 5), y: 4 });
    else if (r > 0.93) addDecor(tile, x, y, 1, 0.1);
    return tile;
  }

  // Höchstens gut 30 % Bäume, damit immer Wege offen bleiben. An Wegen steht der Wald dicht.
  const forest = noise(x / 11, y / 11, 5);
  const treeChance = Math.max(0.05 + Math.max(0, forest - 0.35) * 0.42, distance < 7 ? 0.27 : 0);
  const hidesFence = laneDistance(x, y - 2) < 4 || laneDistance(x, y - 3) < 4 || !!ruin || !!ruinAt(x, y, 1) || !!ruinAt(x, y - 3); // Baumkronen sollen Startweg und Ruinen nicht verdecken
  if (forest > 0.6 && distance > 5) tile.ground = "soil"; // dichter Wald: Laub statt Gras
  if (roll < treeChance) {
    if (!hidesFence) {
      tile.kind = ZONES[zoneAt(Math.max(0, value + (random(x, y, 7) - 0.5) * 24))].tree;
      tile.object = tile.kind + Math.floor(random(x, y, 8) * TREE_VARIANTS);
    }
  } else if (roll > 0.985) Object.assign(tile, rockAt(0, x, y));
  else if (roll > 0.955) tile.object = bushAt(tile, x, y);
  else if (roll > 0.952) tile.object = "grave";
  else if (roll > 0.925) tile.item = "stick";
  else if (roll > 0.913) tile.item = "pebble";
  else if (roll > 0.9 && forest > 0.45) tile.item = "mushroom";
  else if (roll > 0.897) tile.decor.push({ image: (random(x, y, 9) < 0.5 ? "skull" : "skullB") + tile.zone, x: 4, y: 5 });
  else if (roll > 0.894) Object.assign(tile, wildOre(x, y, value));
  else if (random(x, y, 56) < 0.012 && !hidesFence) Object.assign(tile, { kind: "deadtree", object: "deadtree" + Math.floor(random(x, y, 8) * DEAD_VARIANTS) });
  else if (random(x, y, 56) > 0.988) Object.assign(tile, { kind: "log", object: "log" + Math.floor(random(x, y, 8) * LOG_VARIANTS) });
  else if (roll > 0.5) addDecor(tile, x, y, 1 + Math.floor(random(x, y, 9) * 2.4), tile.ground === "soil" ? 0.06 : 0.2);
  return tile;
}
// Natur plus alles, was der Spieler verändert hat
function makeTile(x, y) {
  const tile = generateTile(x, y), key = x + "," + y, thing = placed.get(key);
  if (tile.giant) { tile.floor = null; return tile; }
  if (falseHouse.at && x < FAR) { const yard = houseYard(x, y); if (yard === 2 || (yard && !thing)) return Object.assign(tile, { object: yard === 2 ? "building" : null, kind: null, item: null, root: undefined, floor: null }); } // hier steht gerade das falsche Haus
  tile.floor = floors.get(key) ?? null;
  if (thing) return Object.assign(tile, { object: thing.id, thing, kind: null, item: null, root: undefined, part: undefined, wall: undefined, walk: !!THINGS[thing.id].walk });
  if (gonePart(tile, x, y)) { tile.object = null; tile.part = undefined; }
  if ((tile.kind || tile.object?.startsWith("bush")) && taken.has("" + (tile.root ?? key))) tile.object = tile.kind = null;
  else if (felled.has(key)) { tile.growing = tile.kind; tile.object = tile.kind = null; }
  const walker = walkers.get(key); // ein Baum, der nicht hierher gehört
  if (walker) { if (walker.from === key || (tile.object === null && tile.ground !== "water")) Object.assign(tile, { kind: walker.kind, object: walker.kind + walker.look, walker: true, stage: undefined, root: undefined }); }
  else if (walkedOff.has(key)) tile.object = tile.kind = null;
  return tile;
}
function chunkAt(cx, cy) {
  const id = cx + "," + cy;
  let chunk = chunks.get(id);
  if (!chunk) {
    chunk = { cx, cy, image: null, tiles: [] };
    for (let i = 0; i < CHUNK * CHUNK; i++) chunk.tiles.push(makeTile(cx * CHUNK + i % CHUNK, cy * CHUNK + Math.floor(i / CHUNK)));
    if (chunks.size >= 200) { // ältestes Stück vergessen, es lässt sich neu berechnen
      const [oldId, old] = chunks.entries().next().value;
      if (old.image) old.image.width = 0; // gibt den Bildspeicher sofort frei
      chunks.delete(oldId);
    }
    if (bigRocks.size > 5000) bigRocks.clear();
    chunks.set(id, chunk);
  }
  return chunk;
}
function tileAt(x, y) {
  const cx = Math.floor(x / CHUNK), cy = Math.floor(y / CHUNK);
  return chunkAt(cx, cy).tiles[(y - cy * CHUNK) * CHUNK + x - cx * CHUNK];
}
function refreshTile(x, y) { // nach einer Änderung neu berechnen
  const cx = Math.floor(x / CHUNK), cy = Math.floor(y / CHUNK), chunk = chunks.get(cx + "," + cy);
  if (chunk) chunk.tiles[(y - cy * CHUNK) * CHUNK + x - cx * CHUNK] = makeTile(x, y);
  forgetMap(x, y);
}
function isSolid(x, y) {
  const tile = tileAt(x, y);
  return (tile.ground === "water" && !tile.floor && !frozenAt(x, y)) || (tile.pit && !(tile.pit === 2 && ghostLight())) || (tile.object !== null && !tile.walk) || (!!tile.growing && growthOf(x, y) > 2) || stallCovers(x, y);
}
const itemAt = (x, y) => { const { item } = tileAt(x, y); return item && !taken.has(x + "," + y) ? item : null; };

// Malt den Boden eines Weltstücks einmal als fertiges Bild
function paintGround(chunk) {
  if (chunk.cx * CHUNK > FAR) { paintInside(chunk); return; }
  const size = CHUNK * TILE, left = chunk.cx * CHUNK, top = chunk.cy * CHUNK, wide = CHUNK + 4;
  const local = [];
  for (let y = -2; y < CHUNK + 2; y++) for (let x = -2; x < CHUNK + 2; x++) local.push(tileAt(left + x, top + y));
  const source = (px, py) => { // Kachel, deren Material an diesem Pixel gilt
    const i = (py & 63) * TEX + (px & 63);
    return local[((py + EDGE_Y[i] >> 4) + 2) * wide + (px + EDGE_X[i] >> 4) + 2];
  };
  const image = newCanvas(size, size), c = image.getContext("2d"), data = c.createImageData(size, size), out = new Uint32Array(data.data.buffer);
  for (let py = 0; py < size; py++) for (let px = 0; px < size; px++) {
    const tile = source(px, py), ground = tile.ground;
    let level = TEXTURES[ground][(py & 63) * TEX + (px & 63)], material = ground;
    if (THICK[ground]) {
      if (!THICK[source(px, py + 1).ground]) level = 4;             // Grashalme an der Kante
      else if (!THICK[source(px, py + 2).ground]) level = 3;
    } else {
      const above = source(px, py - 1).ground, above2 = source(px, py - 3).ground;
      if (ground === "water") {
        if (above !== "water") { material = "path"; level = 0; }     // Uferkante
        else if (above2 !== "water") { material = "path"; level = 1; }
        else if (source(px - 1, py).ground !== "water" || source(px + 1, py).ground !== "water" || source(px, py + 1).ground !== "water") level = 4;
      } else if (THICK[above]) level = 0;                          // Schatten unter dem Gras
      else if (THICK[above2]) level = 1;
    }
    out[py * size + px] = tile.kindOf !== undefined && (material === "boards" || material === "flags") ? RUIN_KINDS[tile.kindOf].pixels[level] : (tile.land?.look ?? ZONES[tile.zone]).pixels[material][level];
  }
  c.putImageData(data, 0, 0);
  chunk.tiles.forEach((tile, i) => {
    tile.decor.forEach(({ image: name, x, y }, n) => { // jedes zweite Stück gespiegelt, das verdoppelt die Vielfalt
      const image = images[name], px = i % CHUNK * TILE + x, py = Math.floor(i / CHUNK) * TILE + y;
      if (random(left + i, top + n, 41) < 0.5) c.drawImage(image, px, py);
      else { c.save(); c.translate(px + image.width, py); c.scale(-1, 1); c.drawImage(image, 0, 0); c.restore(); }
    });
  });
  chunk.image = image;
}

// Bereitet pro Bild höchstens ein Weltstück außerhalb des Bildschirms vor, damit es beim Laufen nicht ruckelt
function prepareAhead() {
  const size = CHUNK * TILE, cx = Math.floor(hero.x / size), cy = Math.floor(hero.y / size);
  const rx = Math.ceil(viewW / 2 / size) + 1, ry = Math.ceil(viewH / 2 / size) + 1;
  for (const [margin, ready, prepare] of [[1, (x, y) => chunks.has(x + "," + y), chunkAt], [0, (x, y) => chunkAt(x, y).image, (x, y) => paintGround(chunkAt(x, y))]])
    for (let y = cy - ry - margin; y <= cy + ry + margin; y++) for (let x = cx - rx - margin; x <= cx + rx + margin; x++)
      if (!ready(x, y)) { prepare(x, y); return; }
  prepareRuin() || prepareGiants() || prepareFoes();
}
