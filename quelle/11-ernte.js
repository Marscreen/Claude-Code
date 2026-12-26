// Bäume fällen, Felsen und Erz abbauen, lose Gegenstände
const FACING = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] };
// hits = nötiger Schaden, level = nötige Stufe des Werkzeugs
const HARVEST = {
  lindrel: { tool: "axe", level: 1, hits: 8 }, eldgrey: { tool: "axe", level: 3, hits: 18 },
  greyred: { tool: "axe", level: 4, hits: 32 }, aurgrey: { tool: "axe", level: 5, hits: 56 },
  log: { tool: "axe", level: 1, hits: 4 }, deadtree: { tool: "axe", level: 1, hits: 5 },
  rock0: { tool: "pick", level: 2, hits: 4, stones: 3 }, rock1: { tool: "pick", level: 2, hits: 8, stones: 6 }, rock2: { tool: "pick", level: 2, hits: 14, stones: 12 },
  mooskupfer: { tool: "pick", level: 2, hits: 8 }, greyeisen: { tool: "pick", level: 3, hits: 14 },
  blutstein: { tool: "pick", level: 4, hits: 26 }, aurit: { tool: "pick", level: 5, hits: 45 },
};
const ORE_YIELD = [1, 2, 3, 5]; // Erz je Stufe des Klumpens

// Gefällte Bäume wachsen in fünf Stufen nach: Stumpf, Trieb, Setzling, junger Baum, halbhoher Baum
const GROW_TIME = 60 * 60 * 10; // 10 Minuten Spielzeit
const growthOf = (x, y) => Math.max(0, Math.min(4, Math.floor((clock - felled.get(x + "," + y)) / GROW_TIME * 5)));
function updateGrowth() {
  if (clock % 60) return;
  for (const [key, at] of felled) {
    if (clock - at < GROW_TIME) continue;
    const [x, y] = key.split(",").map(Number);
    if (Math.hypot(x * TILE - hero.x, y * TILE - hero.y) < 40) continue; // nicht direkt neben der Figur
    felled.delete(key); damage.delete(key); refreshTile(x, y);
  }
}

// Was steht auf dieser Kachel zum Abbauen?
function harvestAt(x, y) {
  const tile = tileAt(x, y);
  if (tile.giant) return giantHarvest(tile.giant);
  if (tile.thing) return null;
  if (tile.kind) {
    if (!HARVEST[tile.kind]) return null;
    const [left, bottom] = tile.root ?? [x, y], [wide, high] = tile.root ? ROCK_SIZE[+tile.kind[4]] : [1, 1];
    return { ...HARVEST[tile.kind], kind: tile.kind, tile, left, top: bottom - high + 1, wide, high, key: left + "," + bottom };
  }
  const size = tile.growing ? growthOf(x, y) : 0;
  if (size < 3) return null;
  const { hits, ...rest } = HARVEST[tile.growing]; // junge Bäume fallen schneller
  return { ...rest, hits: hits * (size === 3 ? 0.3 : 0.55), kind: tile.growing, young: size, tile, left: x, top: y, wide: 1, high: 1, key: x + "," + y };
}
let wielded = {}; // bewusst gewählte Werkzeuge je Art, sonst nimmt das Spiel das stärkste
function toolFor({ tool, level }) {
  const fits = slot => { const item = slot && TOOLS[slot.id]; return item?.tool === tool && item.level >= level; };
  if (slots.some(slot => fits(slot) && slot.id === wielded[tool])) return wielded[tool];
  return slots.filter(fits).sort((a, b) => TOOLS[b.id].power - TOOLS[a.id].power)[0]?.id ?? null;
}
function weakestTool({ tool, level }) {
  return Object.values(TOOLS).filter(item => item.tool === tool && item.level >= level).sort((a, b) => a.level - b.level)[0].name;
}

// Ziel der Aktionstaste: was am nächsten vor der Figur liegt
const action = { held: false, pressed: false, tile: null };
let target = null;
const feet = () => [hero.x + 8, hero.y + 11];
// Beeren wachsen an zwei Sorten Büschen und kommen nach acht Minuten wieder
let gathered = new Map();
const berriesAt = (x, y) => { const { object } = tileAt(x, y); return !!object?.startsWith("bush") && "14".includes(object[5]) && !(gathered.get(x + "," + y) > clock); };
function pickBerries(x, y) {
  gathered.set(x + "," + y, clock + 60 * 60 * 8);
  dropItem("beere", 1 + Math.floor(Math.random() * 3), x * TILE + 8, y * TILE + 12, { vy: 0.4 });
  if (Math.random() < 0.2) dropItem("samen", 1, x * TILE + 8, y * TILE + 12, { vy: 0.4 });
  burst(x * TILE + 8, y * TILE + 8, 6, ["#4f8a44", "#336638"], 5, 0.7); sound("cut"); save();
}
function usableAt(x, y) {
  const tile = tileAt(x, y), here = { x, y, left: x, top: y, wide: 1, high: 1 }, home = tile.thing && usableHome(x, y, here, tile.thing);
  if (home) return home;
  const craft = boatTarget(x, y, here); if (craft) return craft;
  const fake = fakeChest(x, y); if (fake) return { ...here, use: () => wakeBox(fake), icon: "hand" };
  const way = usableWay(x, y, here); if (way) return way;
  if (tile.half && placed.get(x - 1 + "," + y)) return usableAt(x - 1, y);
  if (tile.part && RUIN_PARTS[tile.part].inner) return usableInner(x, y, here, tile);
  if (tile.thing?.id === "ritualaltar" && story.step === 8) return { ...here, use: () => askSeed(x, y), icon: "goldsame" };
  if (tile.thing && THINGS[tile.thing.id].station) return { ...here, wide: THINGS[tile.thing.id].wide ?? 1, use: () => openCraft(tile.thing.id), icon: "hand" };
  if (tile.thing && THINGS[tile.thing.id].item) return { ...here, use: () => pickThing(x, y), icon: "hand", minor: true };
  if (tile.part && RUIN_PARTS[tile.part].tap) return { ...here, use: () => RUIN_PARTS[tile.part].tap(x, y), icon: "hand", minor: taken.has(x + "," + y) };
  if (tile.part && RUIN_PARTS[tile.part].breaks) return { ...here, use: () => breakPart(x, y), icon: toolFor({ tool: "axe", level: 1 }) ?? "hand" };
  if (tile.part && (RUIN_PARTS[tile.part].use || RUIN_PARTS[tile.part].loot)) { const { loot, flat } = RUIN_PARTS[tile.part], fresh = loot && !taken.has(x + "," + y); return { ...here, use: () => searchPart(x, y), icon: "hand", minor: !fresh || flat }; }
  if (tile.block) { const door = usableBlock(tile, x, y, here); if (door) return door; }
  if (tile.deed && DEEDS[tile.deed] && (DEEDS[tile.deed].ready?.(x, y) ?? true)) { const { act, icon = "hand", minor, gone, once } = DEEDS[tile.deed], used = (once || gone) && taken.has(x + "," + y); return { ...here, use: () => act(x, y, tile, used), icon, minor: !!minor || used }; }
  if (tile.object === "puppe") return { ...here, use: () => openBook("kampf"), icon: "book", minor: true };
  if (tile.giant && giantDown(tile.giant)) return { x, y, left: tile.giant.x, top: tile.giant.y - 1, wide: 3, high: 2, use: () => lookStump(tile.giant), icon: "hand", minor: true };
  if (berriesAt(x, y)) return { ...here, use: () => pickBerries(x, y), icon: "beere", minor: true, bush: true };
  if (tile.crack) return { ...here, left: tile.root[0], top: tile.root[1] - 1, wide: 3, high: 2, use: () => knockRock(x, y), icon: "hand", crack: true };
  const harvest = harvestAt(x, y);
  return harvest && { x, y, ...harvest, harvest: true, icon: toolFor(harvest) ?? (harvest.tool === "axe" ? "zweigbeisser" : "kieselpicke"), weak: !toolFor(harvest) };
}
function findTarget() {
  const [fx, fy] = feet(), [dx, dy] = FACING[hero.dir], cx = Math.floor(fx / TILE), cy = Math.floor(fy / TILE);
  let best = null, bestScore = Infinity;
  for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
    const nx = Math.max(x * TILE, Math.min(fx, (x + 1) * TILE)) - fx, ny = Math.max(y * TILE, Math.min(fy, (y + 1) * TILE)) - fy;
    const distance = Math.hypot(nx, ny), wanted = action.tile && action.tile[0] === x && action.tile[1] === y;
    if (distance > 15) continue;
    const facing = distance ? (nx * dx + ny * dy) / distance : 1, score = distance - facing * 12 - (wanted ? 100 : 0);
    if ((facing < 0.4 && !wanted) || score >= bestScore) continue;
    const found = usableAt(x, y), rank = score + (found?.minor ? 9 : 0); // Fackeln sollen beim Fällen nicht im Weg sein
    if (found && rank < bestScore) { best = found; bestScore = rank; }
  }
  const near = nearbyThing(); return dollAhead() ?? standAhead() ?? (near?.minor && best && !best.minor ? best : near) ?? (!best || best.minor ? animalAhead() ?? best : best);
}
function faceTo(x, y) {
  const dx = x - hero.x - 8, dy = y - hero.y - 11;
  hero.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? "right" : "left" : dy > 0 ? "down" : "up";
}
function pressAction(tile = null) { if (riding) { if (rodeo) return; getOff(); if (!tile) return; } action.held = action.pressed = true; action.tile = tile; } // vom Pferd aus steigt man erst mal ab
function releaseAction() { action.held = false; }

// Schlagbewegungen. turn = Winkel über die Zeit (0 = nach vorne, 90 = zur Seite oder nach oben),
// lift = wie weit das Werkzeug dabei nach oben zeigt, flat = seitlicher Schlag statt von oben
const SWINGS = {
  axe: { time: 26, hit: 13, flat: true, turn: [[0, 50], [0.36, 140], [0.5, -12], [0.66, -4], [1, 50]], lift: [[0, 0.3], [0.36, 0.55], [0.5, -0.05], [1, 0.3]] },
  pick: { time: 28, hit: 15, turn: [[0, 70], [0.42, 152], [0.54, -28], [0.7, -18], [1, 70]] },
};
const HAND_SIDE = { right: [0, 1], left: [0, 1], down: [-1, 0], up: [1, 0] };
let swing = null; // laufender Schlag: { type, id, t, target }
function follow(keys, t) { // Wert zwischen zwei Zeitpunkten weich überblenden
  const i = Math.max(1, keys.findIndex(([at]) => at >= t)), [t0, a] = keys[i - 1], [t1, b] = keys[i], n = (t - t0) / (t1 - t0);
  return a + (b - a) * n * n * (3 - 2 * n);
}
function swingPose(type, progress, dir, flip = false) { // Lage des Werkzeugs auf dem Bildschirm. flip = von der anderen Seite
  const { flat, turn, lift, reach, grip = 1 } = SWINGS[type], angle = follow(turn, progress) * (flip ? -1 : 1) * Math.PI / 180, cos = Math.cos(angle), sin = Math.sin(angle);
  const [fx, fy] = FACING[dir], [sx, sy] = HAND_SIDE[dir], z = lift ? follow(lift, progress) : 0;
  const show = (x, y, up) => [x, y * 0.8 - up * 0.9];
  const push = reach ? follow(reach, progress) : 0;
  const along = flat ? show(fx * cos + sx * sin, fy * cos + sy * sin, z) : show(fx * cos, fy * cos, sin);
  const side = flat ? show(fx * sin - sx * cos, fy * sin - sy * cos, 0) : fx ? show(fx * sin, 0, -cos) : [1, 0]; // von vorne sieht man die Spitzhacke breit
  return { along, side, hand: [8 + along[0] * 4 * grip + fx * push, 10 + along[1] * 3 * grip + fy * push * 0.8], behind: flat ? along[1] < -0.2 : dir === "up" };
}
const heldImages = new Map();
function heldImage(id, type, dir, t, flip = false) {
  const key = id + type + dir + t + flip;
  let image = heldImages.get(key);
  if (!image) {
    if (heldImages.size > 400) heldImages.clear();
    const { along, side } = swingPose(type, t / SWINGS[type].time, dir, flip);
    heldImages.set(key, image = toImage(TOOLS[id].style ? paintHeldWeapon({ look: id, style: TOOLS[id].style }, along, side) : paintHeld(TOOLS[id], along, side), withTones(TOOLS[id].tones)));
  }
  return image;
}

function updateAction(input) {
  updateSword(input);
  if (swing) {
    aim = null;
    const { hit, time } = SWINGS[swing.type];
    swing.t++;
    if (swing.sword) { strikeStep(swing); runeSwing(); if ([].concat(hit).includes(swing.t)) strike(swing); }
    else if (swing.t === hit) hitTarget(swing);
    if (swing.t >= time) swing = null;
  }
  if (!swing) {
    target = riding ? null : findTarget();
    const walkingAway = (input.x || input.y) && !(target && input.x === FACING[hero.dir][0] && input.y === FACING[hero.dir][1]);
    if (line) { if (action.pressed) pullLine(); }
    else if (!placing && aimGear(input)) action.pressed = false; // Bogen, Knallschädel oder Totengriff
    else if (placing && action.pressed) placeThing();
    else if (action.pressed && !action.tile && ITEMS[slots[selected]?.id]?.rod && (!target || target.minor) && castLine()) action.held = false;
    else if (action.pressed && !action.tile && ITEMS[slots[selected]?.id]?.boat && (!target || target.minor) && launchBoat()) action.held = false;
    else if (target?.use && action.pressed) { target.use(); action.held = false; }
    else if (target?.harvest && (action.pressed || (action.held && !walkingAway))) startHarvest();
    else if (action.pressed && !target && !placeSelected(action.spot ?? undefined) && !(ITEMS[slots[selected]?.id]?.eat && useSlot(selected))) toast("Hier gibt es nichts zu tun.", 900);
    if (action.pressed && !action.held) action.tile = null;
    action.pressed = false; action.spot = null;
  }
}
function startHarvest() {
  const id = toolFor(target);
  if (!id) {
    const owned = slots.some(slot => TOOLS[slot?.id]?.tool === target.tool);
    toast(`${owned ? "Dafür ist dein Werkzeug zu schwach. Du brauchst" : target.tool === "axe" ? "Dafür brauchst du eine Axt, zum Beispiel" : "Dafür brauchst du eine Spitzhacke, zum Beispiel"}: ${weakestTool(target)}`, 2400);
    action.held = false;
    return;
  }
  faceTo((target.left + target.wide / 2) * TILE, (target.top + target.high / 2) * TILE);
  swing = { type: target.tool, id, t: 0, target };
}
function hitTarget({ target: aim, id }) {
  const now = harvestAt(aim.x, aim.y);
  if (!now || now.key !== aim.key) return; // inzwischen verschwunden
  const cx = (now.left + now.wide / 2) * TILE, cy = (now.top + now.high) * TILE - 6, isTree = now.tool === "axe";
  const before = damage.get(now.key)?.hurt ?? 0, hurt = Math.min(now.hits, before + TOOLS[id].power * (scarred("ruhig") ? 1.35 : 1));
  damage.set(now.key, { hurt, at: clock });
  const tree = TREES[now.kind], colors = isTree ? HARVEST[now.kind]?.crumbs ?? (tree?.cut ?? ["t", "T", "y"]).map(key => COLORS[key]) : now.stones ? ["#b4b4c6", "#8c8c9c", "#64647a"] : [TONES[now.kind].c, TONES[now.kind].C, "#8c8c9c"];
  const [fx, fy] = FACING[hero.dir], edgeX = hero.x + 8 + fx * 13, edgeY = hero.y + 12 + fy * 9;
  burst(edgeX, edgeY, 7, colors, 6);
  if (tree) burst(cx, cy, 30, TREES[now.kind].leaves.slice(0, 3).map(key => COLORS[key]), 3, 0.5);
  sound(isTree ? "chop" : "mine"); makeNoise(isTree ? 6 : 8);
  const crumbs = now.stones ?? (isTree ? 0 : 3 - now.tile.stage); // Steine bröckeln nach und nach ab
  const count = Math.floor(crumbs * hurt / now.hits) - Math.floor(crumbs * before / now.hits);
  if (count) dropItem("pebble", count, edgeX, edgeY + 2, { vx: -fx * 0.5, vy: -fy * 0.4 });
  if (now.giant) giantHit(now.giant, before / now.hits, hurt / now.hits);
  if (hurt >= now.hits) now.giant ? fellGiant(now.giant) : tree ? fellTree(now, cx, cy) : isTree ? breakLog(now, cx, cy) : breakRock(now, cx, cy);
  save();
}
let fallers = []; // Bäume, die gerade umfallen
function fellTree({ kind, young, tile, left, top, key, struck }, cx, cy) { // struck = vom Blitz getroffen
  if (!struck) vitals.tally.trees++;
  const image = young ? images["growing" + kind][young] : PROPS[tile.object], away = hero.x + 8 < cx - 2 ? 1 : hero.x + 8 > cx + 2 ? -1 : random(left, top, 15) < 0.5 ? 1 : -1;
  if (!fellWalker(key, left, top)) { damage.delete(key); felled.set(key, clock); refreshTile(left, top); if (!struck) angerForest(); }
  fallers.push({ image, x: cx + (young ? 0 : treeShift(left, top)), y: (top + 1) * TILE, away, t: 0, kind, young });
  sound("fall", { x: cx, y: cy }, 1.3); if (!struck) makeNoise(20);
}
function treeLands({ x, y, away, kind, young, image }) {
  const wood = (young ? 1 : 3 + (Math.random() < 0.4 ? 1 : 0)) * (story.ending === "gaertner" ? 2 : 1), length = image.height * 0.7;
  for (let i = 0; i < wood; i++) dropItem(kind + "holz", 1, x + away * length * (0.3 + 0.6 * i / wood), y - 4, { vx: away * 0.2 });
  dropItem("stick", young ? 1 : 1 + Math.round(Math.random()), x + away * length, y - 4);
  if (!young && Math.random() < 0.3) dropItem("kohle", 1, x, y - 3);
  for (let i = 0; i < 6; i++) burst(x + away * length * i / 6, y - 3, 3, TREES[kind].leaves.map(leaf => COLORS[leaf]), 4);
  shakeScreen(young ? 2 : 6); sound("thud");
}
function breakLog({ kind, tile, left, top, key }, cx, cy) { // umgestürzter Stamm oder toter Baum
  taken.add(key); damage.delete(key); refreshTile(left, top);
  const { loot, crumbs = ["#8a5c38", "#66412a", "#5c7c44"] } = HARVEST[kind]; burst(cx, cy, 6, crumbs, 14, 1.2);
  if (loot) { for (const [id, min, max, odds] of loot) if (Math.random() < odds) dropItem(id, min + Math.floor(Math.random() * (max - min + 1)), cx, cy); shakeScreen(2); sound("break"); makeNoise(12); return; }
  dropItem("stick", kind === "log" ? 1 : 2 + Math.round(Math.random()), cx, cy);
  if (kind === "log" && tile.zone === 0) dropItem("lindrelholz", 1, cx, cy);
  if (Math.random() < 0.3) dropItem("kohle", 1, cx, cy);
  shakeScreen(2); sound("break");
}
function breakRock({ kind, tile, left, top, wide, high, key }, cx, cy) {
  vitals.tally.stones++;
  taken.add(key); damage.delete(key);
  for (let y = top; y < top + high; y++) for (let x = left; x < left + wide; x++) refreshTile(x, y);
  const { gives } = HARVEST[kind], tones = gives ? TONES[gives] : null;
  burst(cx, cy, 6, tones ? [tones.M, tones.c, tones.C] : ["#b4b4c6", "#8c8c9c", "#64647a"], 8 + wide * high * 5, 1.3);
  if (gives) dropItem(gives, 1 + (Math.random() < 0.4 ? 1 : 0), cx, cy);
  if (tile.stage !== undefined) {
    dropItem(kind + "erz", ORE_YIELD[tile.stage], cx, cy);
    if (Math.random() < 0.6) dropItem("kohle", 1 + Math.round(Math.random()), cx, cy);
  }
  shakeScreen(3); sound(HARVEST[kind].sound ?? "break");
}

// Lose Gegenstände: hüpfen heraus, bleiben liegen und fliegen zur Figur, wenn sie nahe ist
let drops = [], fullAt = -999;
function dropItem(id, count, x, y, { vx = 0, vy = 0, away = false, extra } = {}) {
  if (count < 1) return;
  if (!away) { vx += (Math.random() - 0.5) * 0.9; vy += (Math.random() - 0.3) * 0.7; }
  if (isSolid(Math.floor(x / TILE), Math.floor(y / TILE))) { [x, y] = feet(); }
  drops.push({ id, count, x, y, z: 6, vx, vy, vz: 1.6, t: 0, away, extra });
  if (drops.length > 160) drops.shift();
}
function updateDrops() {
  const [fx, fy] = feet();
  for (const drop of drops) {
    drop.t++;
    const dx = fx - drop.x, dy = fy - drop.y, distance = Math.hypot(dx, dy) || 1;
    if (drop.away && distance > 46) drop.away = false; // Weggeworfenes erst wieder aufheben, wenn man zurückkommt
    if (drop.fly > 0) { drop.fly--; drop.x += drop.vx; drop.y += drop.vy; } // vom Haken im Bogen an Land
    else if (drop.t > 22 && !drop.away && distance < 44 && !vitals.dead && (ITEMS[drop.id].touch || hasRoom(drop.id))) {
      const speed = 1 + (44 - distance) / 16;
      drop.x += dx / distance * speed; drop.y += dy / distance * speed; drop.vx = drop.vy = 0;
      if (distance < 9 && ITEMS[drop.id].touch) { for (let n = 0; n < drop.count; n++) ITEMS[drop.id].touch(); drop.count = 0; sound("pick"); }
      else if (distance < 9) {
        const rest = addItem(drop.id, drop.count, drop.extra);
        toastGain(drop.id, drop.count - rest); drop.count = rest;
        sound("pick"); inventoryChanged();
      }
    } else {
      if (drop.t > 22 && !drop.away && distance < 14 && clock - fullAt > 240) { fullAt = clock; toast("Rucksack ist voll"); }
      if (!isSolid(Math.floor((drop.x + drop.vx) / TILE), Math.floor(drop.y / TILE))) drop.x += drop.vx;
      if (!isSolid(Math.floor(drop.x / TILE), Math.floor((drop.y + drop.vy) / TILE))) drop.y += drop.vy;
    }
    drop.z += drop.vz; drop.vz -= 0.16;
    if (drop.z <= 0) { drop.z = 0; drop.vz = drop.vz < -0.8 ? -drop.vz * 0.4 : 0; drop.vx *= 0.6; drop.vy *= 0.6; }
  }
  if (clock % 40 === 0) for (const a of drops) for (const b of drops) // gleiche Häufchen zusammenlegen
    if (a !== b && a.count && b.count && a.id === b.id && !a.extra && !b.extra && stackSize(a.id) > 1 && a.away === b.away && Math.hypot(a.x - b.x, a.y - b.y) < 12) { a.count += b.count; b.count = 0; }
  drops = drops.filter(drop => drop.count > 0);
}

// Splitter, Blätter, Rauch
let particles = [], screenShake = 0;
const shakeScreen = amount => { screenShake = Math.max(screenShake, amount); };
function burst(x, y, z, colors, count, power = 1) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2, speed = (0.3 + Math.random() * 0.9) * power;
    particles.push({ x, y, z: z + Math.random() * 3, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed * 0.6, vz: 0.6 + Math.random() * 1.1 * power, fall: 0.11,
      life: 24 + Math.random() * 22, color: colors[Math.floor(Math.random() * colors.length)], size: Math.random() < 0.35 ? 2 : 1 });
  }
}
function updateParticles() {
  for (const p of particles) {
    p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vz -= p.fall; p.life--;
    if (p.float) { p.vz = Math.sin(p.life * 0.17 + p.float) * 0.45 - 0.12; p.vy = Math.cos(p.life * 0.11 + p.float) * 0.3; } // Blatt im Wind
    if (p.z < 0) { p.z = 0; p.vz = 0; p.vx *= 0.5; p.vy *= 0.5; }
  }
  particles = particles.filter(p => p.life > 0).slice(-400);
  if (screenShake > 0) screenShake -= 0.5;
  for (const faller of fallers) if (++faller.t === FALL_TIME) treeLands(faller);
  fallers = fallers.filter(faller => faller.t < FALL_TIME + 26);
  if (clock % 14 === 0) for (const [key, thing] of placed) if (thing.queue?.length) { // Rauch über brennenden Öfen
    const [x, y] = key.split(",").map(Number);
    if (Math.abs(x * TILE - hero.x) < 260 && Math.abs(y * TILE - hero.y) < 260)
      particles.push({ x: x * TILE + 8 + Math.random() * 3, y: y * TILE + 8, z: 26, vx: 0.05 + Math.random() * 0.1, vy: 0, vz: 0.3, fall: 0, life: 60, color: "#6a6a7a", size: 2 });
  }
}
const FALL_TIME = 38;
