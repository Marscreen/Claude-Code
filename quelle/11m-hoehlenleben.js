// LEBEN IN DEN HÖHLEN: Kristalle, Fallen, der Horcher und die Wächter
// WAS UNTEN STEHT. once = verschwindet nach dem Auslösen, state = welches Bild gerade gilt, tap = was beim Benutzen geschieht, glow = leuchtet
Object.assign(RUIN_PARTS, {
  stufen: { art: "stufen", flat: true, variants: 1 }, strickleiter: piece("strickleiter", { light: "gleam" }),
  leuchtpilz: { art: "leuchtpilz", solid: true, variants: 3, breaks: "leuchtpilz", glow: "pilz", crumbs: ["#7ce8b0", "#d8ffd8", "#b8a888"] },
  kokon: { art: "kokon", solid: true, variants: 3, breaks: "kokon", crumbs: ["#f0ece0", "#b8a888", "#8c7c64"], after: hatch },
  lore: { art: "lore", solid: true, variants: 1, loot: "lore", use: ["Leer. Die Räder drehen sich noch."] },
  kristallaltar: { art: "kristallaltar", solid: true, variants: 3, opened: "altarLeer", tap: takeShard, glow: (x, y) => taken.has(x + "," + y) ? null : ["glut", "frost", "blut"][shardAt(x, y)] },
  stachel: { art: "stachel", flat: true, variants: 1, state: spikesUp }, riss: { art: "riss", flat: true, variants: 1, once: true }, faden: { art: "faden", flat: true, variants: 1, once: true, tap: cutThread },
});
Object.assign(LOOT, {
  hort: { rolls: 5, items: [["barren", 2, 4, 5], ["erz", 3, 6, 3], ["kristall", 1, 3, 4], ["zahn", 4, 9, 4], ["verband", 1, 2, 2], ["fackel", 3, 6, 2]] }, // Truhen in Höhlen
  lore: { rolls: 2, items: [["erz", 2, 4, 5], ["kohle", 3, 6, 4], ["barren", 1, 1, 1]] }, leuchtpilz: { rolls: 1, items: [["mushroom", 1, 2, 1]] },
  kokon: { rolls: 2, none: 2, items: [["fetzen", 1, 3, 4], ["zahn", 1, 3, 3], ["knochen", 1, 2, 3], ["verband", 1, 1, 2], ["kristall", 1, 1, 1]] },
});
HERE.kristall = byZone("frostkristall", "frostkristall", "blutkristall", "glutkristall");
[[["wurzling", 0.55], ["moosling", 0.45]], [["verlorener", 0.45], ["nebelfrau", 0.3], ["moosling", 0.25]], [["egelbrut", 0.6], ["genaehter", 0.4]], [["maskentraeger", 0.5], ["genaehter", 0.25], ["egelbrut", 0.25]]].forEach((list, zone) => { RUIN_FOES[CAVE_KIND + zone] = list; });
for (const [id, [M, c, C, p]] of Object.entries(CRYSTALS)) {
  const kind = id + "kristall"; TONES[kind] = { M, c, C, p };
  Object.assign(LIGHTS, { [id]: makeLight(36, [0, 0, 0], 0.84), [id + "Glow"]: makeLight(36, { glut: [255, 130, 40], frost: [110, 190, 255], blut: [255, 50, 80] }[id], 0.26) });
  for (let v = 0; v < 3; v++) PROPS[kind + v] = ruinImage(kind, CAVE_KIND + 1, v);
}
for (let zone = 0; zone < 4; zone++) for (let v = 0; v < 6; v++) PROPS["tropfstein" + zone + v] = ruinImage("tropfstein", CAVE_KIND + zone, v);
Object.assign(LIGHTS, { pilz: makeLight(34, [0, 0, 0], 0.8), pilzGlow: makeLight(34, [90, 230, 180], 0.17) });
const KIND_LIGHT = { glutkristall: "glut", frostkristall: "frost", blutkristall: "blut" };
Object.assign(HARVEST, { tropfstein: { tool: "pick", level: 2, hits: 5, stones: 3 }, ...Object.fromEntries(Object.keys(KIND_LIGHT).map(kind => [kind, { tool: "pick", level: 2, hits: 10, gives: kind, sound: "chime" }])) });
Object.assign(MAP_ORE, { tropfstein: "#5c5e6c", glutkristall: "#ff9840", frostkristall: "#98dcf4", blutkristall: "#f05060" });
const shardArt = variant => icon16(p => { for (let y = 0; y < 13; y++) { const half = y < 4 ? y * 0.9 + 0.6 : 3.6 - (y - 4) * 0.12; for (let x = Math.round(8 - half + (y - 6) * -0.25); x < 8 + half - (y - 6) * 0.25; x++) p.put(x, y + 1, x < 7 - (y - 6) * 0.25 ? "M" : x < 9 - (y - 6) * 0.25 ? "c" : "C"); } p.line(9, 5, 7, 12, "p"); p.rect(3, 9, 3, 5, x => x ? "C" : "M"); p.put(4, 8, "M"); p.rect(11, 10, 3, 4, x => x > 1 ? "p" : "c"); p.put(12, 9, "M"); });
for (const [id, name, text] of [["glutkristall", "Glutkristall", "Innen brennt etwas, das nie ausgeht."], ["frostkristall", "Frostkristall", "Er wird in der Hand nicht warm. Deine Hand wird kalt."], ["blutkristall", "Blutkristall", "Hält man ihn ans Ohr, hört man ein Herz."]])
  newItem(id, { name, text: text + " Der Ritualaltar will so etwas haben.", art: shardArt(), tones: TONES[id] });

// FALLEN: Stacheln im Takt, Fäden mit Glöckchen, eine Decke, die bröckelt
const SPIKE_TIME = 160, SPIKE_WARN = 84, SPIKE_UP = 104, spikeBeat = (x, y) => loop(clock + (inside?.beats?.get(x + "," + y) ?? 0), SPIKE_TIME);
function spikesUp(x, y) { const t = spikeBeat(x, y); return t < SPIKE_WARN ? 0 : t < SPIKE_UP ? 1 : 2; } // unten, Warnung, oben
function threadAt(x, y) { // alle Kacheln desselben Fadens, entfernt ihn
  const list = []; let i = x; while (tileAt(i - 1, y).part === "faden") i--;
  while (tileAt(i, y).part === "faden") { list.push([i, y]); taken.add(i + "," + y); refreshTile(i, y); i++; }
  return list;
}
function cutThread(x, y) { threadAt(x, y); dropItem("fetzen", 1, x * TILE + 8, y * TILE + 8); sound("cut"); toast("Vorsichtig löst du den Faden. Das Glöckchen bleibt still.", 2600); save(); }
function ringThread(x, y) { // jetzt wissen alle, dass du da bist
  threadAt(x, y); sound("glocke"); shakeScreen(2); shockMind(4); toast("Ein Glöckchen. Weit hinten antwortet etwas.", 3200);
  const [hx, hy] = feet(), near = inside.nests.map(([nx, ny]) => ({ x: nx * TILE + 8, y: ny * TILE + 9, key: nx + "," + ny })).filter(nest => heroFrom(nest) > 40 && heroFrom(nest) < 300).sort((a, b) => heroFrom(a) - heroFrom(b)).slice(0, 2);
  for (const { x: nx, y: ny, key } of near) { nestRest.delete(key); if (!nestLeft.has(key)) nestLeft.set(key, 1); spawnFoe(pickWeighted(RUIN_FOES[inside.kind]), nx, ny, { level: inside.zone, ruin: inside, nest: key, hunt: true }); }
  for (let n = near.length; n < 2; n++) { const spot = caveSpot(hx, hy, 90, 210); if (spot) spawnFoe(pickWeighted(RUIN_FOES[inside.kind]), ...spot, { level: inside.zone, hunt: true }); }
  for (const foe of foes) if (foe.kind.hears) { foe.heard = clock; foe.ear = [hx, hy]; if (foe.state === "idle") setFoe(foe, "chase"); }
  save();
}
function caveSpot(x, y, from, to) { // freier Boden in dieser Entfernung
  for (let n = 0; n < 60; n++) {
    const a = Math.random() * 6.28, r = from + Math.random() * (to - from), tx = Math.floor((x + Math.cos(a) * r) / TILE), ty = Math.floor((y + Math.sin(a) * r) / TILE);
    if (inside && within(inside, tx, ty) && !isSolid(tx, ty) && !tileAt(tx, ty).part) return [tx * TILE + 8, ty * TILE + 9];
  }
  return null;
}
function crumble(x, y) { // erst rieselt Staub, dann fällt der Zapfen
  const cx = x * TILE + 8, cy = y * TILE + 9, { zone } = inside;
  taken.add(x + "," + y); refreshTile(x, y); sound("crack"); burst(cx, cy, 40, ["#8c8c9c", "#64647a", "#40404e"], 10, 0.5);
  marks.push({ x: cx, y: cy, r: 14, t: 0, delay: 46, kind: "zapfen", power: 1.5 * LEVEL_POWER[zone], foe: { kind: { name: "Ein Stein von der Decke" } }, after() {
    for (const foe of foes) if (!foe.gone && Math.hypot(foe.x - cx, foe.y - cy) < 14 + foe.r) foe.hurt(7 * LEVEL_HP[zone], (foe.x - cx) / 6, (foe.y - cy) / 6, {});
    dropItem("pebble", 1 + Math.floor(Math.random() * 3), cx, cy);
  } });
  save();
}
const shardAt = (x, y) => Math.floor(random(x, y, 844) * 3); // welcher Kristall über dem Altar schwebt
function takeShard(x, y) { // drei Kristalle auf einmal, aber dann geht das Licht aus
  if (taken.has(x + "," + y)) { toast("Der Sockel ist leer. Trotzdem ist er warm.", 2400); return; }
  taken.add(x + "," + y); refreshTile(x, y); dropItem(["glut", "frost", "blut"][shardAt(x, y)] + "kristall", 4, x * TILE + 8, y * TILE + 18, { vy: 0.5 });
  blackout = clock + 60 * 5; sound("chime"); sound("roar", null, 0.6); shakeScreen(8); shockMind(8); toast("Alle Lichter gehen aus. Etwas steht auf.", 3400);
  for (let n = 0; n < 2 + (inside?.zone > 1 ? 1 : 0); n++) { const spot = caveSpot(x * TILE + 8, y * TILE + 8, 40, 100); if (spot) spawnFoe(pickWeighted(RUIN_FOES[inside.kind]), ...spot, { level: inside.zone, hunt: true }); }
  save();
}
function hatch(x, y, zone) { // was im Kokon war
  if (Math.random() > 0.42) return;
  const foe = spawnFoe(zone > 1 ? "egelbrut" : "wurzling", x * TILE + 8, y * TILE + 11, { level: zone, state: "chase", hunt: true }); foe.vy = 1.5; sound("scream", foe, 0.7); shockMind(5); toast("Der Kokon war nicht leer.", 2200);
}

// DER HORCHER: Er findet dich nur, wenn du Lärm machst. Stehen bleiben oder mit erhobener Deckung schleichen hilft.
FOES.horcher = { name: "Horcher", hp: 20, power: 2.4, speed: 0.92, r: 8, tall: 32, weight: 2.2, sight: 128, hears: true, colors: ["#e4dcd0", "#b4a69c", "#8c1f34"],
  moves: [{ type: "swipe", from: 0, to: 30, wind: 22, time: 16, rest: 44, range: 34, angle: 80 }, { type: "leap", from: 34, to: 92, wind: 26, time: 18, speed: 3.6, rest: 54, reach: 13 }], loot: [["zahn", 3, 6, 0.9], ["knochen", 1, 3, 0.7], ["fleisch", 1, 2, 0.6], ["kristall", 1, 1, 0.5]] };
FOE_TONES.horcher = { M: "#e4dcd0", c: "#b4a69c", C: "#84747a", p: "#54424e" };
function listen(foe, far) { // true = sucht gerade die Stelle ab, an der er dich zuletzt gehört hat
  const loud = !!swing || (hero.moving && !guarding()) || !!roll, { kind } = foe;
  if (!vitals.dead && (far < 15 || (loud && far < kind.sight * (swing || roll ? 1.5 : 1)))) {
    foe.heard = clock; foe.ear = feet();
    if (foe.state === "idle") { setFoe(foe, "chase"); foe.alert = clock; foeVoice(foe, 1.5); hint("horcher", "Er hat keine Augen, aber er hört dich. Schleich mit erhobener Deckung weg. Er sucht dort, wo es zuletzt laut war.", 6400); }
    return false;
  }
  const quiet = clock - (foe.heard ?? -999);
  if (foe.state !== "chase" || quiet < 10) return false;
  const dx = (foe.ear?.[0] ?? foe.x) - foe.x, dy = (foe.ear?.[1] ?? foe.y) - foe.y, n = Math.hypot(dx, dy);
  if (n > 8) walkFoe(foe, dx / n * kind.speed * 0.8, dy / n * kind.speed * 0.8); else if (foe.t % 40 === 0) { foe.dir *= -1; sound("klick", foe, 1.2); }
  if (quiet > 170 || (n <= 8 && quiet > 110)) { setFoe(foe, "idle"); foe.homeX = foe.x; foe.homeY = foe.y; foe.hunt = false; }
  return true;
}

function updateCave() { // läuft in jedem Schritt, solange du unten bist
  const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE), { part } = tileAt(x, y), { zone } = inside;
  if (clock % 60 === 0) for (const { key, type, at, elite } of inside.lairs) { // feste Bewohner, sie warten außer Sicht
    const spot = { x: at[0] * TILE + 8, y: at[1] * TILE + 10 }, far = heroFrom(spot);
    if (nestRest.get(key) > clock || far < 140 || far > 25 * TILE || foes.some(foe => foe.lair === key && !foe.gone)) continue;
    const foe = spawnFoe(type, spot.x, spot.y, { level: zone, state: "idle" }); foe.lair = key;
    if (elite) { foe.elite = true; foe.hp = foe.max *= 2.4; foe.power *= 1.2; }
  }
  if (!vitals.dead && !roll) {
    if (part === "stachel" && spikesUp(x, y) === 2) hurtHero(1.2 * LEVEL_POWER[zone], x * TILE + 8, y * TILE + 8, { pierce: true, push: 3, cause: "Stacheln im Boden" });
    else if (part === "riss") crumble(x, y); else if (part === "faden") ringThread(x, y);
  }
  for (const group of inside.spikes) { const t = loop(clock + group.phase, SPIKE_TIME); if (t === SPIKE_WARN) sound("klick", group, 0.6); else if (t === SPIKE_UP) sound("trap", group, 0.7); }
  for (const foe of foes) if (!foe.gone) {
    if (foe.elite && clock % 5 === 0) particles.push({ x: foe.x + (Math.random() - 0.5) * 22, y: foe.y - Math.random() * foe.kind.tall, z: 0, vx: 0, vy: -0.35, vz: 0, fall: 0, life: 24, color: Object.values(CRYSTALS)[Math.min(2, zone === 3 ? 0 : zone)][clock % 2], size: 1, glow: true });
    if (foe.kind.flies || foe.kind.ghostly || foe.hidden || foe.z > 2 || clock < (foe.pricked ?? 0)) continue;
    const i = Math.floor(foe.x / TILE), j = Math.floor(foe.y / TILE);
    if (tileAt(i, j).part === "stachel" && spikesUp(i, j) === 2) { foe.pricked = clock + 60; foe.hurt(4 * LEVEL_HP[zone], 0, -0.4, {}); }
  }
}
function lairFalls(foe) { // Wächter und Horcher kommen erst nach langer Zeit wieder
  nestRest.set(foe.lair, clock + NEST_REST * 2);
  if (!foe.elite) return;
  dropItem(HERE.kristall[foe.level], 2 + Math.floor(Math.random() * 2), foe.x, foe.y); dropItem("zahn", 4 + Math.floor(Math.random() * 5), foe.x, foe.y); sound("quiet"); toast("Was hier unten Wache hielt, hält jetzt still.", 3200);
}
function caveMarks(cave) { // Zeichen auf der Karte
  const list = [];
  for (const [i, spot] of [cave.exit, cave.back].entries()) if (spot && seenTile(spot[0], spot[1] + 1)) list.push({ icon: "cave", x: spot[0] + 0.5, y: spot[1] + 0.9, name: i ? "Strickleiter nach oben" : "Leiter nach oben" });
  for (const [x, y] of cave.chests) if (seenTile(x, y) && !taken.has(x + "," + y)) list.push({ icon: "chest", x: x + 0.5, y: y + 0.5, name: "Truhe" });
  for (const ghost of ghosts) if (cellAt(Math.floor(ghost.x / TILE), Math.floor(ghost.y / TILE)) === cave) list.push({ icon: "ghost", x: ghost.x / TILE, y: ghost.y / TILE, name: "Dein altes Ich" });
  return list;
}
