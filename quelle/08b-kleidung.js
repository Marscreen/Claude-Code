// DIE FIGUR ANZIEHEN: Rüstung färbt Haare, Kleidung und Stiefel um und setzt Hörner oder Zacken auf
const WORN_KEYS = { head: "αβγδ", chest: "εζηθ", feet: "ικλμ" }; // je vier Töne: Glanz, hell, mittel, dunkel
let heroColors = {}; // eigene Farben der Figur
function heroRows(id, worn) {
  const rows = styleHero(shadeHero(HERO_ART[id]), id, !!worn.head && worn.head !== "maske"), ore = place => ITEMS[worn[place]]?.ore, put = (x, y, key) => { rows[y][x] = key; };
  const recolor = (place, from, to, map) => { if (ore(place)) for (let y = from; y <= to; y++) rows[y].forEach((key, x) => { const next = map(key, x, y); if (next) rows[y][x] = next; }); };
  const [M, c, C, p] = WORN_KEYS.head, [M2, c2, C2, p2] = WORN_KEYS.chest, [, c3, C3] = WORN_KEYS.feet;
  if (ore("head") === "maske") { // die Maske liegt nur vor dem Gesicht
    if (id.startsWith("down")) { for (let y = 5; y < 9; y++) for (let x = 4; x < 12; x++) if (y < 8 || (x > 4 && x < 11)) put(x, y, x > 10 || y === 8 ? "2" : x > 8 ? "0" : "w"); for (const x of [6, 9]) { put(x, 6, "k"); put(x, 7, "k"); } put(7, 8, "8"); put(8, 8, "8"); }
    else if (id.startsWith("side")) { for (let y = 5; y < 9; y++) for (let x = 9; x < 13; x++) if (y < 8 || x < 11) put(x, y, x > 11 ? "1" : x > 9 ? "w" : "0"); put(11, 6, "k"); put(11, 7, "k"); put(10, 8, "8"); for (const x of [6, 7, 8]) put(x, 5, "x"); }
    else for (let x = 4; x < 12; x++) put(x, 6, x % 3 ? "x" : "9");
  } else recolor("head", 1, 5, (key, x, y) => y === 5 ? "hHi".includes(key) ? p : null : { h: c, H: M, i: C }[key]);
  recolor("chest", 9, 14, (key, x, y) => key === "b" ? y === 11 && x < 7 ? M2 : y === 12 && x % 2 ? p2 : c2 : key === "B" ? C2 : null);
  recolor("feet", 12, 15, (key, x, y) => key === "n" ? y < 14 ? c3 : C3 : null);
  if (ore("head") === "greyeisen") { put(7, 0, C); put(8, 0, C); put(7, 1, M); put(8, 1, c); }
  if (ore("head") === "blutstein") for (const [x, y, key] of [[3, 2, c], [2, 1, c], [2, 0, M], [12, 2, C], [13, 1, c], [13, 0, M]]) put(x, y, key);
  if (ore("head") === "aurit") for (const x of [5, 7, 10]) { put(x, 0, M); put(x, 1, c); }
  if (ore("head") === "mooskupfer") { put(5, 3, p); put(6, 3, p); put(9, 4, p); }
  return rows;
}
function wornColors(worn) {
  const colors = { ...COLORS, ...heroColors };
  for (const [place, keys] of Object.entries(WORN_KEYS)) { const tones = TONES[ITEMS[worn[place]]?.ore]; if (tones) ["M", "c", "C", "p"].forEach((tone, i) => { colors[keys[i]] = tones[tone]; }); }
  return colors;
}
function dressHero(worn = vitals.worn) {
  const colors = wornColors(worn);
  for (const id of Object.keys(HERO_ART)) { const rows = heroRows(id, worn); images[id] = toImage(rows, { colors }); images[id + "Mirror"] = toImage(rows, { colors, mirror: true }); }
}
function recolored(image, paint) { // jedes Pixel durch paint(r, g, b) schicken
  const copy = newCanvas(image.width, image.height), c = copy.getContext("2d"); c.drawImage(image, 0, 0);
  const data = c.getImageData(0, 0, copy.width, copy.height), d = data.data;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const [r, g, b] = paint(d[i], d[i + 1], d[i + 2]); d[i] = r; d[i + 1] = g; d[i + 2] = b; }
  c.putImageData(data, 0, 0);
  return copy;
}
const ghostly = (r, g, b) => { const l = (r * 0.4 + g * 0.45 + b * 0.15) / 255; return [70 + l * 150, 100 + l * 145, 160 + l * 95]; };
const ghostLooks = new Map();
function ghostLook(worn) { // Bilder für das alte Ich: gleiche Rüstung, aber blass und blau
  const key = Object.values(worn).join();
  if (!ghostLooks.has(key)) {
    const colors = wornColors(worn), look = {};
    for (const id of Object.keys(HERO_ART)) { const rows = heroRows(id, worn); for (const mirror of [false, true]) look[id + (mirror ? "Mirror" : "")] = recolored(toImage(rows, { colors, mirror }), ghostly); }
    ghostLooks.set(key, look);
  }
  return ghostLooks.get(key);
}
