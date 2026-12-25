// Alle Grafiken einmal vorbereiten
const images = {};
const withTones = tones => ({ colors: { ...COLORS, ...tones } });
for (const [id, art] of Object.entries(HERO_ART)) {
  images[id] = toImage(shadeHero(art));
  images[id + "Mirror"] = toImage(shadeHero(art), { mirror: true });
}
function newItem(id, item) { ITEMS[id] = item; images[id] = toImage(item.art, withTones(item.tones)); item.icon = images[id].toDataURL(); } // auch für Gegenstände, die erst später im Quelltext dazukommen
for (const [id, item] of Object.entries(ITEMS)) newItem(id, item);
const icons = Object.fromEntries(Object.entries(ICONS).map(([id, art]) => [id, toImage(art, withTones(TONES.stone)).toDataURL()]));
ZONES.forEach((zone, z) => {
  const colors = { ...COLORS, ...zone.plants };
  for (const [id, art] of Object.entries(CLUTTER)) images[id + z] = toImage(art, { colors });
  FLOWERS.forEach((art, f) => FLOWER_COLORS.forEach(([c, C], i) => { images["flower" + f + i + z] = toImage(art, { colors: { ...colors, c, C } }); }));
  for (let v = 0; v < BUSH_VARIANTS; v++) { PROPS["bush" + z + v] = toImage(paintBush(v), { colors }); if (v === 1 || v === 4) PROPS["bush" + z + v + "x"] = toImage(paintBush(v, true), { colors }); }
});
for (const { tree, ore } of ZONES) {
  for (let v = 0; v < TREE_VARIANTS; v++) PROPS[tree + v] = toImage(paintTree(tree, v));
  images["growing" + tree] = [paintStump(tree), paintSprout(tree), paintSapling(tree), paintYoung(tree, 0.55), paintYoung(tree, 0.78)].map(rows => toImage(rows));
  for (let stage = 0; stage < ORE_SHARE.length; stage++) for (let v = 0; v < ORE_VARIANTS; v++) PROPS[ore + stage + v] = toImage(paintOre(ore, stage, v), withTones(TONES[ore]));
}
for (let size = 0; size < ROCK_SIZE.length; size++) for (let v = 0; v < ROCK_VARIANTS; v++) PROPS["rock" + size + v] = toImage(paintRock(size, v));
for (let v = 0; v < LOG_VARIANTS; v++) PROPS["log" + v] = toImage(paintLog(v));
for (let v = 0; v < DEAD_VARIANTS; v++) PROPS["deadtree" + v] = toImage(paintDeadTree(v));
for (const [id, arts] of Object.entries(GROUND_ART)) ITEMS[id].lying = [images[id], ...arts.map(art => toImage(art))];
for (let i = 0; i < FLAMES.length; i++) { PROPS["fackel" + i] = toImage(paintTorch(i, 9, true)); images["handTorch" + i] = toImage(paintTorch(i, 7)); }
images.handTorchOut = toImage(paintTorch(null, 7)); images.handLamp = toImage(paintHandLamp(true)); images.handLampOut = toImage(paintHandLamp(false));
Object.assign(PROPS, {
  laterne: images.handLamp, puppe: toImage(paintDummy()),
  lantern: toImage(paintLantern()), grave: toImage(paintGrave()), barrel: toImage(paintBarrel()), hay: toImage(paintHay()),
  werkbank: toImage(paintWorkbench()), ritualaltar: toImage(paintAltar()),
  schmelzofen: toImage(paintFurnace(false)), schmelzofenLit: toImage(paintFurnace(true)),
  harzofen: toImage(paintResinKiln(false)), harzofenLit: toImage(paintResinKiln(true)),
});
for (let mask = 0; mask < 16; mask++) for (let v = 0; v < 3; v++) images["fence" + mask + v] = toImage(paintFence(mask & 1, mask & 2, mask & 4, mask & 8, v));
PLACES.forEach((place, i) => { if (place.building) images["building" + i] = toImage(paintBuilding(place.building)); });

// Lichtkreis mit gerasterten Stufen, wie bei alten Spielen
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function makeLight(radius, [r, g, b], strength) {
  const image = newCanvas(radius * 2, radius * 2), c = image.getContext("2d"), data = c.createImageData(radius * 2, radius * 2);
  for (let y = 0; y < radius * 2; y++) for (let x = 0; x < radius * 2; x++) {
    const d = Math.hypot(x + 0.5 - radius, y + 0.5 - radius) / radius, t = Math.max(0, Math.min(1, (1 - d) * 1.6));
    const level = Math.min(8, Math.floor(t * t * (3 - 2 * t) * 8 + BAYER[(y & 3) * 4 + (x & 3)] / 16));
    data.data.set([r, g, b, level / 8 * strength * 255], (y * radius * 2 + x) * 4);
  }
  c.putImageData(data, 0, 0);
  return image;
}
// Jede Lichtart nimmt ein Stück Dunkelheit weg, "…Glow" legt einen farbigen Schein darüber
const LIGHTS = {
  hero: makeLight(74, [0, 0, 0], 0.88), // ohne Licht in der Hand
  heldTorch: makeLight(104, [0, 0, 0], 0.96), heldTorchGlow: makeLight(104, [255, 140, 50], 0.13), heldTorchLow: makeLight(99, [0, 0, 0], 0.95), heldTorchLowGlow: makeLight(99, [255, 140, 50], 0.11),
  heldLamp: makeLight(124, [0, 0, 0], 0.97), heldLampGlow: makeLight(124, [255, 200, 120], 0.09),
  window: makeLight(26, [0, 0, 0], 0.7), windowGlow: makeLight(26, [255, 170, 80], 0.24),
  torch: makeLight(62, [0, 0, 0], 0.93), torchGlow: makeLight(62, [255, 130, 45], 0.24), torchLow: makeLight(58, [0, 0, 0], 0.91), torchLowGlow: makeLight(58, [255, 130, 45], 0.2),
  lamp: makeLight(76, [0, 0, 0], 0.93), lampGlow: makeLight(76, [255, 180, 90], 0.17),
  lantern: makeLight(46, [0, 0, 0], 0.9), lanternGlow: makeLight(46, [255, 150, 60], 0.2),
  candle: makeLight(24, [0, 0, 0], 0.8), candleGlow: makeLight(24, [255, 170, 70], 0.22),
  mushroom: makeLight(16, [0, 0, 0], 0.7), mushroomGlow: makeLight(16, [255, 190, 80], 0.22),
  fire: makeLight(56, [0, 0, 0], 0.92), fireGlow: makeLight(56, [255, 120, 40], 0.26),
  altar: makeLight(40, [0, 0, 0], 0.85), altarGlow: makeLight(40, [255, 200, 70], 0.2),
};
const FOG = 128;
const fog = (() => {
  const image = newCanvas(FOG, FOG), c = image.getContext("2d"), a = smooth(4, 600), b = smooth(8, 601);
  for (let y = 0; y < FOG; y++) for (let x = 0; x < FOG; x++) {
    const i = (y >> 1) * TEX + (x >> 1), n = a[i] * 0.65 + b[i] * 0.35;
    const level = Math.max(0, Math.floor((n - 0.42) * 14 + BAYER[(y & 3) * 4 + (x & 3)] / 16));
    if (level) { c.fillStyle = `rgba(150, 165, 190, ${Math.min(4, level) * 0.045})`; c.fillRect(x, y, 1, 1); }
  }
  return image;
})();
// Alles rund ums Zuhause
Object.assign(PROPS, { kiste: toImage(paintChest(false)), kisteOpen: toImage(paintChest(true)), bett: toImage(paintBed(false)), bettUsed: toImage(paintBed(true)), grinser: toImage(paintGrinser()) });
for (let i = 0; i < 4; i++) { PROPS["lagerfeuer" + i] = toImage(paintCampfire(i)); PROPS["vogelscheuche" + i] = toImage(paintScarecrow(i)); }
for (const kind of Object.keys(PLANTS)) for (let stage = 0; stage < 5; stage++) for (let f = 0; f < (stage === 4 ? 2 : 1); f++) PROPS["pflanze" + kind + stage + f] = toImage(paintPlant(kind, stage, f));
const beasts = {}; // Tiere: Bild und Lage der leuchtenden Augen, beide Richtungen
for (const [type, arts] of [["huhn", HEN_ART], ["hund", DOG_ART], ["kueken", CHICK_ART]]) for (const [pose, rows] of Object.entries(arts)) for (const mirror of [false, true]) {
  const eyes = []; rows.forEach((row, y) => [...row].forEach((key, x) => { if (key === "*") eyes.push([mirror ? row.length - 1 - x : x, y]); }));
  beasts[type + pose + (mirror ? "Mirror" : "")] = { image: toImage(rows, { mirror, ...withTones(BEAST_TONES[type]) }), eyes };
}
