// GEGENDEN: Moor, Aschewald, Friedhof und verlassenes Dorf liegen als große Flecken im Wald. Die Welt ist dafür in Felder aus 128 x 128 Kacheln
// geteilt, in jedem liegt höchstens eine. Von jeder Sorte steht eine sicher irgendwo, weitere nach Zufall.
const LAND_FIELD = 128;
const LANDS = { // near, wide = Ring um die Hütte, in dem die sichere liegt. ground = fünf Stufen je Boden wie bei den Zonen
  moor: { title: "Moor", reach: 24, near: 78, wide: 56, step: "stepMire", names: ["Schmatzmoor", "Gluckermoor", "Blasses Moor", "Kleines Schluckauf", "Nasser Anton", "Schlürfmoor"], ground: {
    grass: ["#26301f", "#37432a", "#445033", "#525f3c", "#74804e"], mire: ["#15120e", "#221d16", "#2d261c", "#3a3224", "#645c3c"], water: ["#0a1012", "#10181a", "#162022", "#202e2c", "#4c6458"], logs: ["#1a1410", "#3a2c20", "#523e2a", "#695138", "#8a7050"],
    path: ["#221e18", "#322a20", "#3e3428", "#4c4030", "#685840"], soil: ["#221e18", "#322a20", "#3e3428", "#4c4030", "#685840"], gravel: ["#26281f", "#393b2f", "#46483a", "#545646", "#707260"], sand: ["#26281f", "#393b2f", "#46483a", "#545646", "#707260"] } },
  friedhof: { title: "Friedhof", reach: 22, near: 84, wide: 60, box: [16, 14], names: ["Sankt Niemand", "Stiller Acker", "Sankt Hedwig", "Kaltes Feld", "Zur letzten Ruhe", "Sankt Ungefähr"], ground: {
    grass: ["#1c2a2b", "#283a39", "#324645", "#3d5251", "#587066"], path: ["#2a2a32", "#42424c", "#50505b", "#5f5f6b", "#7e7e8a"], gravel: ["#2a2a32", "#42424c", "#50505b", "#5f5f6b", "#7e7e8a"], soil: ["#1e1a1c", "#2e2828", "#393132", "#463c3b", "#60524a"], sand: ["#2a2a32", "#42424c", "#50505b", "#5f5f6b", "#7e7e8a"], water: ["#0c1218", "#121a24", "#1a2430", "#24303e", "#506478"] } },
  dorf: { title: "Dorf", reach: 27, near: 140, wide: 66, step: "stepSnow", names: ["Niemandsleben", "Ohnsorg", "Leerstedt", "Witwenhagen", "Kaltenherd", "Schweigerode", "Hungerode", "Hinterletz"], ground: {
    snow: ["#4e5e76", "#74869f", "#8798b1", "#98a8bf", "#b6c4d6"], path: ["#3e4856", "#596473", "#687382", "#778291", "#929dab"], ice: ["#33495e", "#4a647c", "#59758d", "#6a879f", "#a4bccc"], soil: ["#2a262a", "#40393b", "#4e4545", "#5b504e", "#766862"], grass: ["#343e44", "#46535a", "#546168", "#637077", "#849498"],
    gravel: ["#383e48", "#505864", "#5f6773", "#6e7682", "#8e96a0"], sand: ["#4e5e76", "#74869f", "#8798b1", "#98a8bf", "#b6c4d6"], water: ["#182230", "#223044", "#2c3e54", "#3a4e66", "#7c94ac"] } },
  asche: { title: "Aschewald", reach: 25, near: 180, wide: 80, step: "stepAsh", names: ["Köhlerforst", "Schwarzer Schlag", "Rußholz", "Der alte Brand", "Funkenloh", "Kratzhals"], ground: {
    ash: ["#242227", "#36333a", "#434047", "#504c54", "#6e686e"], soil: ["#141216", "#201c21", "#2a252a", "#352e33", "#58443e"], gravel: ["#1c1a20", "#302d34", "#3c3840", "#4a464e", "#68626a"], path: ["#1e1a1c", "#2f292a", "#3b3434", "#483f3e", "#64564e"], grass: ["#282a24", "#383a2e", "#434434", "#50503e", "#6a684e"],
    sand: ["#242227", "#36333a", "#434047", "#504c54", "#6e686e"], water: ["#140c0e", "#1e1214", "#28181a", "#362022", "#5c3430"] } },
  see: { title: "See", reach: 31, near: 96, wide: 70, names: ["Blinder See", "Kaltwasser", "Kein Grund", "Muttersee", "Schwarzer Teller", "Tiefer Heinrich"], ground: { // neue Sorten immer hinten anhängen, sonst rutschen alte Welten durcheinander
    grass: ["#1c2e28", "#2a4036", "#355043", "#426050", "#5c7c66"], sand: ["#3c3a38", "#5a564e", "#6c675c", "#7e786a", "#9c9480"], water: ["#070f18", "#0c1a28", "#112536", "#1a3448", "#4c7890"], logs: ["#14100e", "#382c22", "#50402e", "#66543c", "#887454"],
    path: ["#26241f", "#3a372e", "#48443a", "#575246", "#746e5c"], soil: ["#26241f", "#3a372e", "#48443a", "#575246", "#746e5c"], gravel: ["#2c2e32", "#44484c", "#54585c", "#66696c", "#868a8a"] } },
};
for (const look of Object.values(LANDS)) look.pixels = Object.fromEntries(Object.entries(look.ground).map(([name, tones]) => [name, tones.map(hex => { const v = parseInt(hex.slice(1), 16); return (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; })]));
for (const look of Object.values(LANDS)) if (look.pixels.logs) { look.pixels.logs2 = look.pixels.logs; look.ground.logs2 = look.ground.logs; }
const THICK = { grass: true, snow: true, ash: true }; // liegt oben auf und wirft an der Kante einen Schatten
Object.assign(TEXTURES, {
  mire: makeTexture(720, 1.5, 46, (put, x, y, r) => { if (r < 0.5) { const w = 3 + r * 8; for (let i = 0; i < w; i++) { put(x + i, y, 1); put(x + i, y + 1, i > 0 && i < w - 1 ? 0 : 1); } put(x + 1, y + 1, 4); } else { put(x, y, 3); put(x + 1, y, 3); put(x + 1, y + 1, 1); } }),
  ash: makeTexture(740, 0.9, 120, (put, x, y, r) => { if (r < 0.35) { put(x, y, 4); put(x + 1, y, 3); } else if (r < 0.7) { put(x, y, 1); put(x + 1, y + 1, 1); } else { put(x, y, 0); put(x + 1, y, 0); put(x + 1, y + 1, 3); } }),
  snow: makeTexture(760, 0.8, 34, (put, x, y, r) => { if (r < 0.5) { for (let i = 0; i < 3 + r * 5; i++) put(x + i, y, 4); put(x + 1, y + 1, 1); put(x + 2, y + 1, 1); } else { put(x, y, 4); put(x + 1, y + 1, 1); } }),
  ice: makeTexture(780, 1.2, 9, (put, x, y, r) => { for (let i = 0; i < 9 + r * 9; i++) put(x + i, y - Math.floor(i * (0.3 + r * 0.7)), i % 5 === 4 ? 3 : 4); }),
});
for (const [name, turned] of [["logs", false], ["logs2", true]]) { // Knüppeldamm: Stamm neben Stamm, quer zum Weg
  const out = TEXTURES[name] = new Uint8Array(TEX * TEX);
  for (let y = 0; y < TEX; y++) for (let x = 0; x < TEX; x++) { const a = turned ? y : x, b = turned ? x : y, log = Math.floor(a / 5.34), i = a - Math.floor(log * 5.34), r = mix(log, 3, 790); out[y * TEX + x] = i === 0 ? 0 : r < 0.1 ? 1 : i === 1 ? 4 - (mix(b >> 2, log, 791) < 0.4 ? 1 : 0) : i > 3 ? 1 : mix(b >> 1, log, 792) < 0.2 ? 1 : mix(a, b, 793) < 0.12 ? 1 : 2 + (r > 0.7 ? 1 : 0); }
}

let landFields = new Map(), sureLands = new Map(), noLands = new Set(), seenLands = new Set(); // berechnete Gegenden, sichere: Feld → [Sorte, x, y], gesperrte Felder, besuchte
function landFits(x, y, reach, shy) { // Platz ohne Wege, Orte und Hallen von Hütern. shy = nichts verändern, was schon aufgedeckt ist
  if (Math.hypot(x, y) < reach + 30 || laneDistance(x, y) < reach + 6 || roadDistance(x, y) < reach + 4 || places.some(p => Math.hypot(x - p.doorX, y - p.doorY) < reach + 16)) return false;
  for (const { left, right, top, bottom } of guardHalls()) if (x > left - reach - 7 && x < right + reach + 7 && y > top - reach - 7 && y < bottom + reach + 7) return false;
  let dry = 0; for (let a = 0; a < 12; a++) if (groundHeight(Math.round(x + Math.cos(a * 0.5236) * (reach + 4)), Math.round(y + Math.sin(a * 0.5236) * (reach + 4))) > 0.33) dry++;
  if (dry < 8) return false;
  if (shy) {
    for (let j = -reach - 8; j <= reach + 8; j += 6) for (let i = -reach - 8; i <= reach + 8; i += 6) if (seenTile(x + i, y + j)) return false;
    if ([...story.jobs.map(job => job.ruin), ...trader.holes].some(spot => spot && Math.hypot(spot.x - x, spot.y - y) < reach + 20)) return false;
  }
  return true;
}
let hallsOfGuards = { key: null, list: [] };
function guardHalls() { if (hallsOfGuards.key !== guardians) hallsOfGuards = { key: guardians, list: [...guardians].map(([id, kind]) => placeRuin(...id.split(",").map(Number), kind, GUARDIAN)).filter(Boolean) }; return hallsOfGuards.list; }
function placeLands(shy = false, wanted = Object.keys(LANDS)) { // der goldene Winkel tastet den ganzen Ring gleichmäßig ab
  landFields.clear(); for (const [id, [kind]] of sureLands) if (wanted.includes(kind)) sureLands.delete(id); lastLand = null;
  Object.entries(LANDS).forEach(([kind, { near, wide, reach }], salt) => {
    if (!wanted.includes(kind)) return;
    const from = random(salt, 7, 910) * Math.PI * 2;
    for (let n = 0; n < 1400; n++) {
      const angle = from + n * 2.39996, far = near + (n * 0.618 % 1) * (wide + n * 0.08), x = Math.round(Math.cos(angle) * far), y = Math.round(Math.sin(angle) * far), id = Math.floor(x / LAND_FIELD) + "," + Math.floor(y / LAND_FIELD), i = loop(x, LAND_FIELD), j = loop(y, LAND_FIELD);
      if (sureLands.has(id) || Math.min(i, j) < reach + 5 || Math.max(i, j) > LAND_FIELD - reach - 6 || !landFits(x, y, reach, shy)) continue;
      sureLands.set(id, [kind, x, y]); return;
    }
  });
}
function landField(fx, fy) { // Gegend in diesem Feld oder null
  if (fy * LAND_FIELD > KEHR_FROM) return null;
  const id = fx + "," + fy; if (landFields.has(id)) return landFields.get(id);
  let spot = sureLands.get(id) ?? null;
  const dry = random(fx, fy, 911) < 0.72; // in den übrigen Feldern liegt oft ein See
  if (!spot && !noLands.has(id) && (dry || random(fx, fy, 945) < 0.62)) {
    const kind = dry ? Object.keys(LANDS)[Math.floor(random(fx, fy, 912) * 4)] : "see", { reach } = LANDS[kind], room = LAND_FIELD - 2 * reach - 12;
    for (let n = 0; n < 8 && !spot; n++) { const x = fx * LAND_FIELD + reach + 6 + Math.floor(random(fx * 9 + n, fy, 913) * room), y = fy * LAND_FIELD + reach + 6 + Math.floor(random(fx * 9 + n, fy, 914) * room); if (landFits(x, y, reach, false)) spot = [kind, x, y]; }
  }
  const land = spot && makeLand(id, ...spot); if (landFields.size > 400) landFields.clear(); landFields.set(id, land); return land;
}
let lastLand = null; // zuletzt gefragtes Feld, das spart bei Tausenden Kacheln viel Zeit
function landAt(x, y, margin = 0) {
  if (x > FAR) return null; if (y > KEHR_FROM) return KEHRLAND;
  const fx = Math.floor(x / LAND_FIELD), fy = Math.floor(y / LAND_FIELD); if (lastLand?.fx !== fx || lastLand.fy !== fy || lastLand.fields !== landFields) lastLand = { fx, fy, fields: landFields, land: landField(fx, fy) };
  const { land } = lastLand; if (!land) return null;
  const d = Math.hypot(x - land.x, y - land.y), { box } = land.look; if (d > land.reach + 5 + margin) return null; if (box && Math.abs(x - land.x) <= box[0] + margin && Math.abs(y - land.y) <= box[1] + margin) return land;
  return d < land.reach + margin + (noise(x / 6, y / 6, 915) - 0.5) * 9 ? land : null;
}
function makeLand(id, kind, x, y) {
  const look = LANDS[kind], [fx, fy] = id.split(",").map(Number), pick = salt => random(fx, fy, salt), land = { id, fx, fy, kind, look, x, y, reach: look.reach, level: zoneAt(depth(x, y)), blocks: [], ways: [], name: look.names[Math.floor(pick(916) * look.names.length)] };
  const block = (art, left, bottom, wide, high, more) => { const one = { art, left: x + left, right: x + left + wide - 1, top: y + bottom - high + 1, bottom: y + bottom, ...more }; land.blocks.push(one); return one; };
  const way = (x0, y0, x1, y1, w = 1) => land.ways.push([x + Math.min(x0, x1), y + Math.min(y0, y1), x + Math.max(x0, x1) + (y0 === y1 ? 0 : w), y + Math.max(y0, y1) + (y0 === y1 ? w : 0), y0 === y1 ? 1 : 2]);
  LAND_PLANS[kind](land, block, way, pick); return land;
}
const LAND_PLANS = { // was fest an seinem Platz steht
  moor(land, block, way, pick) {
    block("turm", -1, -1, 3, 3, { door: [land.x, land.y - 1], gate: "moor" });
    const end = land.reach + 2, arm = salt => [7 + Math.floor(pick(salt) * 5), (pick(salt + 10) < 0.5 ? -1 : 1) * (4 + Math.floor(pick(salt + 20) * 5))]; // vier Dämme mit je zwei Knicken
    { const [a, b] = arm(920); way(0, 1, a, 1); way(a, 1, a, b); way(a, b, end, b); } { const [a, b] = arm(921); way(0, 1, 0, a); way(0, a, b, a); way(b, a, b, end); }
    { const [a, b] = arm(922); way(0, 1, -a, 1); way(-a, 1, -a, b); way(-a, b, -end, b); } { const [a, b] = arm(923); way(3, 1, 3, -a); way(3, -a, 3 + b, -a); way(3 + b, -a, 3 + b, -end); }
  },
  asche(land, block, way, pick) {
    block("meiler", -2, -1, 5, 4, { door: [land.x, land.y - 1], gate: "asche" });
    const a = pick(920) < 0.5 ? -9 : 8; way(0, 0, a, 0); way(a, 0, a, land.reach); way(0, 0, -a, 0); way(-a, -land.reach, -a, 0);
  },
  friedhof(land, block, way) { block("mausoleum", -3, -6, 7, 5, { door: [land.x, land.y - 6], gate: "friedhof" }); way(-1, -5, -1, 14, 2); way(-14, 2, 14, 2); },
  dorf(land, block, way, pick) {
    block("kirche", -3, -3, 7, 5, { door: [land.x, land.y - 3], gate: "dorf", tower: [land.x - 1, land.x + 1, land.y - 10] });
    way(-24, 0, 24, 0); way(-20, 10, 18, 10); way(-1, -2, -1, 12, 2); way(-7, 1, 7, 1, 3);
    const flip = pick(920) < 0.5 ? 1 : 0, looks = flip ? [1, 0, 2, 3, 4, 5, 1, 0] : [3, 4, 1, 0, 5, 1, 2, 4]; let n = 0, home = 0;
    for (const [u, v] of [[-19, -2], [-12, -2], [6, -2], [13, -2], [-18, 8], [-10, 8], [4, 8], [12, 8]]) { const look = looks[n++], { wide, high, door, shut, light } = HOUSES[look], one = block("haus" + look, u, v, wide, high, { door: [land.x + u + door, land.y + v], shut, light, windows: HOUSES[look].windows }); if (!shut) one.home = home++; }
    for (const one of land.blocks) one.garden = !one.gate && !land.blocks.some(other => other.left > one.right && other.left < one.right + 6 && other.top <= one.bottom && other.bottom >= one.top - 1);
  },
};
LAND_PLANS.see = (land, block, way, pick) => { // Steg und Bootshaus im Süden, in der Mitte der Leuchtturm, vier kleine Inseln
  land.isles = [{ x: land.x, y: land.y, r: 6.4, look: "turm" }]; const looks = ["kiste", "wrack", "kiste", "weide"], from = Math.floor(pick(920) * 4), turn = 45 + (pick(921) - 0.5) * 26;
  for (let n = 0; n < 4; n++) { const a = (turn + n * 90 + (pick(922 + n) - 0.5) * 22) * Math.PI / 180, far = 15 + pick(926 + n) * 3.4, look = looks[(from + n) % 4]; land.isles.push({ x: Math.round(land.x + Math.cos(a) * far), y: Math.round(land.y + Math.sin(a) * far), r: look === "weide" ? 2.7 : 3.3, look }); }
  block("leuchtturm", -1, -1, 3, 2, { door: [land.x, land.y - 1], deed: "leuchtturm" }); const wreck = land.isles.find(({ look }) => look === "wrack"); block("wrack", wreck.x - land.x - 2, wreck.y - land.y, 4, 2, { deed: "wrack" });
  let v = 18; while (v < 40 && landRim(land, land.x - 5, land.y + v) > 2.4) v++; block("bootshaus", -7, v, 4, 3, { door: [land.x - 5, land.y + v], deed: "bootshaus" }); way(0, 18, 0, 38);
};
const landRim = (land, x, y) => land.reach + (noise(x / 6, y / 6, 915) - 0.5) * 9 - Math.hypot(x - land.x, y - land.y); // wie viele Kacheln es noch bis zum Rand der Gegend sind
const landWay = ({ ways }, x, y) => { for (const [x0, y0, x1, y1, way] of ways) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return way; return 0; };
const blockAt = ({ blocks }, x, y, margin = 0) => blocks.find(({ left, right, top, bottom, tower }) => (x >= left - margin && x <= right + margin && y >= top - margin && y <= bottom + margin) || (tower && x >= tower[0] && x <= tower[1] && y >= tower[2] && y <= bottom)) ?? null;

// Was auf den einzelnen Kacheln liegt und wächst
function landDecor(tile, x, y, ...list) { // ein Name ohne Zahl am Ende bekommt die Farben der Gegend
  const name = list[Math.floor(random(x, y, 930) * list.length)], image = /\d$/.test(name) ? name : name + tile.land.kind, { width, height } = images[image]; tile.decor.push({ image, x: Math.floor(random(x, y, 931) * Math.max(1, TILE - width + 1)), y: Math.floor(random(x, y, 932) * Math.max(1, TILE - height + 1)) }); }
const some = (name, x, y) => name + Math.floor(random(x, y, 8) * LAND_ART[name]); // eines der Bilder
const grows = (tile, kind, x, y) => { tile.kind = kind; tile.object = some(kind, x, y); };
const stands = (tile, name, x, y, deed = name) => { tile.object = some(name, x, y); tile.deed = deed; }; // steht herum und lässt sich ansehen, siehe DEEDS
const LAND_TILES = {
  moor(tile, x, y, land) {
    const d = Math.hypot(x - land.x, y - land.y), r = random(x, y, 6), rim = land.reach - d, way = landWay(land, x, y);
    if (way) { tile.ground = d > 5 && random(x >> 1, y >> 1, 933) < 0.13 ? "mire" : way === 1 ? "logs" : "logs2"; if (tile.ground !== "mire" && r > 0.96) landDecor(tile, x, y, "leaves", "twig"); return; }
    const h = noise(x / 6.5, y / 6.5, 934) * 0.65 + noise(x / 3, y / 3, 935) * 0.35 + Math.max(0, 6 - d) * 0.09 + Math.max(0, 4 - rim) * 0.05;
    if (h < 0.32) { tile.ground = "water"; if (h > 0.25 && r < 0.1) tile.decor.push({ image: r < 0.03 ? "lilyBloommoor" : "lilymoor", x: Math.floor(random(x, y, 9) * 5), y: 5 }); return; }
    if (h < 0.49) { tile.ground = "mire"; if (r < 0.1) landDecor(tile, x, y, "blasen0", "blasen1", "blasen2"); else if (r < 0.16) landDecor(tile, x, y, "wollgras0", "wollgras1", "sonnentau0"); else if (r > 0.985) landDecor(tile, x, y, "bone", "skull"); else if (r > 0.95) stands(tile, "rohrkolben", x, y, null); return; }
    const free = !landWay(land, x, y + 1) && !landWay(land, x, y + 2);
    if (r < 0.17 && free) grows(tile, "birke", x, y); else if (r < 0.19) stands(tile, "kannenpflanze", x, y); else if (r < 0.225) stands(tile, "rohrkolben", x, y, null); else if (r < 0.234) stands(tile, "torfstapel", x, y);
    else if (r < 0.258) tile.item = "sonnentau"; else if (r < 0.272) tile.item = "stick"; else if (r < 0.28) tile.item = "mushroom"; else if (r < 0.7) for (let i = 0; i < 1 + r * 3; i++) landDecor(tile, x * 7 + i, y, "wollgras0", "wollgras1", "wollgras2", "wollgras3", "tuftA", "tuftC", "fernB", "sonnentau1");
  },
  asche(tile, x, y, land) {
    const r = random(x, y, 6), h = noise(x / 6, y / 6, 936), way = landWay(land, x, y), vent = ventAt(land, x, y); tile.ground = way ? "path" : h < 0.32 ? "soil" : h > 0.72 ? "gravel" : "ash";
    if (vent) { tile.vent = true; tile.ground = "soil"; tile.decor.push({ image: "glutloch0", x: 1, y: 2 }); return; }
    if (way) { if (r < 0.1) landDecor(tile, x, y, "aschehaufen0", "aschehaufen1", "glutriss0"); return; }
    const near = ventAt(land, x - 1, y) || ventAt(land, x + 1, y) || ventAt(land, x, y - 1), free = !landWay(land, x, y + 1) && !landWay(land, x, y + 2) && !ventAt(land, x, y + 1) && !ventAt(land, x, y + 2);
    if (near && r < 0.24) { tile.item = "feuerlilie"; return; }
    if (r < 0.07 + Math.max(0, noise(x / 8, y / 8, 937) - 0.35) * 0.45) { if (free) grows(tile, "kohlbaum", x, y); return; }
    if (r > 0.985) { Object.assign(tile, wildOre(x, y, Math.max(0, depth(x, y)))); return; }
    if (r > 0.975) tile.item = "pebble"; else if (r > 0.965) landDecor(tile, x, y, "bone", "skull", "ribs"); else if (r > 0.86) landDecor(tile, x, y, "glutriss0", "glutriss1", "glutriss2", "glutriss3", "glutriss4"); else if (r > 0.7) landDecor(tile, x, y, "aschehaufen0", "aschehaufen1", "aschehaufen2");
  },
  friedhof(tile, x, y, land) {
    const u = x - land.x, v = y - land.y, r = random(x, y, 6), wide = Math.abs(u), W = 15, H = 13, inside = wide < W && v > -H && v < H, wall = (wide === W && v >= -H && v <= H) || (wide <= W && Math.abs(v) === H), gate = v === H && wide < 2;
    if (wall) { tile.ground = gate ? "path" : "grass"; const gap = random(x >> 1, y >> 1, 938) < 0.09; if (!gate && !(gap && wide > 3)) tile.object = "gitter"; else if (gap && !gate) landDecor(tile, x, y, "bone", "twig"); return; }
    if (!inside) { if (gate || (wide < 2 && v > 0)) tile.ground = "path"; else if (r < 0.1) grows(tile, "eibe", x, y); else if (r < 0.13) tile.item = "stick"; else if (r < 0.5) landDecor(tile, x, y, "tuftA", "tuftB", "lilien0", "leaves", "fern"); return; }
    if (landWay(land, x, y)) { tile.ground = "path"; if (r < 0.08) landDecor(tile, x, y, "leaves", "pebbles", "twig"); return; }
    const spot = graveAt(land, x, y), above = graveAt(land, x, y - 1);
    if (spot) { if (spot === "eibe") { grows(tile, "eibe", x, y); return; } stands(tile, "grab", x, y); return; }
    if (above && above !== "eibe") { tile.ground = "soil"; tile.mound = true; tile.decor.push({ image: "huegel" + (r < 0.62 ? 0 : r < 0.93 ? 1 : 2), x: 0, y: 0 }); return; }
    if (r < 0.05) { tile.object = "grablicht" + (r < 0.025 ? 0 : 1); tile.walk = true; tile.glow = "candle"; } else if (r < 0.12) landDecor(tile, x, y, "lilien0", "lilien1", "lilien2"); else if (r < 0.45) landDecor(tile, x, y, "tuftA", "tuftB", "leaves", "clover"); else if (r > 0.99) landDecor(tile, x, y, "bone");
  },
  dorf(tile, x, y, land) {
    const u = x - land.x, v = y - land.y, r = random(x, y, 6), way = landWay(land, x, y), d = Math.hypot(u, v); tile.ground = way ? "path" : "snow";
    if (u === 5 && v === 3) { stands(tile, "brunnen", x, y); return; }
    if (Math.hypot((u - 20) / 4.4, (v - 5) / 2.8) < 1 + (noise(x / 2, y / 2, 939) - 0.5) * 0.4) { tile.ground = "ice"; if (r < 0.08) landDecor(tile, x, y, "eisgesicht0", "eisgesicht1"); return; } // der Dorfteich ist zugefroren
    if (way) { if (r < 0.07) landDecor(tile, x, y, "schneehauf1", "twig", "pebbles"); else if (r > 0.992 && v > 2) stands(tile, "schneemann", x, y); return; }
    const front = blockAt(land, x, y - 1) || blockAt(land, x, y - 2), near = blockAt(land, x, y, 1);
    if (near) { if (!front && r < 0.16) stands(tile, r < 0.09 ? "holzstapel" : "karren", x, y); else if (r < 0.4) landDecor(tile, x, y, "schneehauf0", "schneehauf2", "halme0"); return; }
    const bed = land.blocks.find(one => one.garden && x > one.right + 1 && x < one.right + 5 && y > one.bottom - 4 && y <= one.bottom); // Gärtchen neben dem Haus
    if (bed) { tile.ground = "soil"; if (x === bed.right + 3 && y === bed.bottom - 1) { tile.object = "vogelscheuche0"; tile.deed = "scheuche"; } else if (r < 0.16) tile.item = "samen"; else if (r < 0.8) landDecor(tile, x, y, "halme0", "halme1", "halme2"); return; }
    const free = !landWay(land, x, y + 1) && !landWay(land, x, y + 2) && !blockAt(land, x, y + 1, 1) && !blockAt(land, x, y + 3);
    if (r < 0.02 + (d > 16 ? 0.15 : 0.02) && free) grows(tile, "tanne", x, y); else if (r > 0.99) stands(tile, "schneemann", x, y); else if (r > 0.984 && free) stands(tile, "waesche", x, y); else if (r > 0.976) stands(tile, "holzstapel", x, y); else if (r > 0.965) tile.item = "stick"; else if (r > 0.72) landDecor(tile, x, y, "schneehauf0", "schneehauf1", "schneehauf2", "halme1");
  },
};
LAND_TILES.see = (tile, x, y, land) => {
  const r = random(x, y, 6), rim = landRim(land, x, y), wave = (noise(x / 2.6, y / 2.6, 946) - 0.5) * 1.8, isle = land.isles.find(one => Math.hypot(x - one.x, y - one.y) < one.r + wave), shore = isle ? isle.r + wave - Math.hypot(x - isle.x, y - isle.y) : 3.8 + wave - rim; // Abstand zum Wasser
  if (landWay(land, x, y) && (rim > 1.5 || !isle)) { tile.ground = "logs2"; return; }
  if (shore < 0) { tile.ground = "water"; if (rim < 7 && r < 0.1) tile.decor.push({ image: r < 0.03 ? "lilyBloomsee" : "lilysee", x: Math.floor(random(x, y, 9) * 5), y: 5 }); else if (r > 0.997 && rim > 7) tile.object = some("boje", x, y); return; }
  const free = !landWay(land, x, y + 1) && !landWay(land, x, y + 2) && !blockAt(land, x, y + 1, 1) && !blockAt(land, x, y + 3); tile.ground = shore < 1.5 ? "sand" : noise(x / 4, y / 4, 947) < 0.3 ? "soil" : "grass";
  if (isle) { const u = x - isle.x, v = y - isle.y;
    if (isle.look === "kiste" && !u && !v || isle.look === "turm" && u === -3 && v === 1 || isle.look === "weide" && !u && v === -1) { stands(tile, "seekiste", x, y); tile.object = "seekiste0"; return; }
    if (isle.look === "weide" && !u && !v) { tile.kind = "trauerweide"; tile.object = "trauerweide2"; return; } if (isle.look === "turm" && u === 3 && v === 1) { stands(tile, "anker", x, y); return; } if (isle.look === "turm" && u === -4 && v === -2) { stands(tile, "netz", x, y); return; }
    if (isle.look === "kiste" && u === 1 && v === -1 && free) { grows(tile, "trauerweide", x, y); return; }
  }
  if (shore < 1.5) { if (r < 0.04) tile.item = "pebble"; else if (r < 0.06) tile.item = "stick"; else if (!isle && r < 0.075 && free) stands(tile, "netz", x, y); else if (r < 0.4) landDecor(tile, x, y, "muscheln0", "muscheln1", "muscheln2", "tang0", "tang1", "tang2"); else if (r > 0.985) landDecor(tile, x, y, "bone", "ribs"); return; }
  if (r < (isle ? 0.05 : 0.13) && free && !blockAt(land, x, y, 1)) grows(tile, "trauerweide", x, y); else if (r < 0.16) tile.item = "stick"; else if (r < 0.7) landDecor(tile, x, y, "tuftA", "tuftB", "tuftC", "clover", "fern", "leaves");
};
function ventAt(land, x, y) { // Glutlöcher: höchstens eins je 5 x 5 Kacheln
  const cx = Math.floor(x / 5), cy = Math.floor(y / 5); if (random(cx, cy, 940) > 0.42 || x - cx * 5 !== 1 + Math.floor(random(cx, cy, 941) * 3) || y - cy * 5 !== 1 + Math.floor(random(cx, cy, 942) * 3)) return false;
  return Math.hypot(x - land.x, y - land.y) > 7 && !landWay(land, x, y);
}
function graveAt(land, x, y) { // steht hier ein Grabstein oder eine Eibe?
  const u = x - land.x, v = y - land.y, col = Math.abs(u) - 3; if (col < 0 || col % 3 || Math.abs(u) > 13 || loop(v + 12, 3) !== 2 || v < -11 || v > 10 || blockAt(land, x, y, 1) || landWay(land, x, y) || landWay(land, x, y + 1)) return null;
  const r = random(x, y, 943); return r < 0.13 ? "eibe" : r < 0.2 ? null : "grab";
}
function landTile(tile, x, y, land) {
  tile.land = land; tile.zone = Math.max(tile.zone, land.level); const one = blockAt(land, x, y);
  if (one) { tile.object = "building"; tile.block = one; tile.ground = land.kind === "dorf" ? "snow" : land.kind === "asche" ? "ash" : "grass"; if (one.deed && y === one.bottom) tile.deed = one.deed; return; }
  if (land.blocks.some(({ door }) => door && x === door[0] && y > door[1] && y < door[1] + 2)) { tile.ground = land.kind === "moor" ? "logs2" : "path"; return; } // vor Türen bleibt frei
  LAND_TILES[land.kind](tile, x, y, land); if (tile.kind === "eibe") tile.deed = "eibe"; if (tile.deed === "seekiste" && taken.has(x + "," + y)) tile.object = "seekiste1";
  if ((tile.kind || DEEDS[tile.deed]?.gone) && taken.has("" + (tile.root ?? [x, y]))) tile.object = tile.kind = tile.deed = null;
}
function exploredFields() { // Felder, in denen man schon war
  const list = new Set(); for (const key of explored.keys()) { const [bx, by] = key.split(",").map(Number); if (bx * BLOCK > FAR) continue; for (const x of [bx * BLOCK, (bx + 1) * BLOCK - 1]) for (const y of [by * BLOCK, (by + 1) * BLOCK - 1]) list.add(Math.floor(x / LAND_FIELD) + "," + Math.floor(y / LAND_FIELD)); } return list;
}
// Der Spielstand merkt sich, wo die Gegenden liegen. Bei alten Spielständen kommen sie nur dorthin, wo noch nie jemand war.
function setLands(data) {
  noLands = new Set(data?.no); seenLands = new Set(data?.seen); landFields.clear(); lastLand = null;
  if (data) {
    sureLands = new Map(data.sure.map(([id, ...spot]) => [id, spot])); const missing = Object.keys(LANDS).filter(kind => ![...sureLands.values()].some(([one]) => one === kind));
    if (missing.length) { placeLands(true, missing); for (const id of exploredFields()) if (!sureLands.has(id) && random(...id.split(",").map(Number), 911) >= 0.72) noLands.add(id); landFields.clear(); } // seit dem letzten Mal kam eine Sorte dazu
  } else { const old = explored.size > 0; placeLands(old); if (old) for (const id of exploredFields()) if (!sureLands.has(id)) noLands.add(id); landFields.clear(); lastLand = null; }
  chunks.clear(); bigRocks.clear(); ruinFields.clear(); caves.clear(); mapPaint.clear(); placeGiants(); settle(); findAllRooms();
}
remember("gegenden", () => ({ sure: [...sureLands].map(([id, spot]) => [id, ...spot]), no: [...noLands], seen: [...seenLands] }), setLands);
