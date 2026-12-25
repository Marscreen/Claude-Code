// GEGENSTÄNDE IN DER WELT
// Jeder Eintrag: Bild unten mittig auf der Kachel. Alle blockieren den Weg.
const PROPS = {};
const TREE_VARIANTS = 4;
const TREE_SIZE = { width: 36, height: 48 };
const AUR_EYES = [[13, 31], [21, 31]]; // leuchten im Dunkeln
const TREES = {
  lindrel: { bark: ["t", "T", "U"], leaves: ["j", "l", "d", "D"], cut: ["y", "Y"] },
  eldgrey: { bark: ["4", "5", "6"], leaves: ["0", "1", "2", "3"], cut: ["1", "2"] },
  greyred: { bark: ["4", "5", "6"], leaves: ["7", "8", "9", "x"], cut: ["7", "8"] },
  aurgrey: { bark: ["u", "v", "X"], leaves: ["g", "G", "f", "F"], cut: ["z", "Z"] },
};
function paintTree(kind, variant) {
  const p = new Painter(TREE_SIZE.width, TREE_SIZE.height, variant * 17 + kind.length), { bark, leaves: c } = TREES[kind];
  const wobble = (n, size = 2) => Math.round((mix(variant, n, kind.length * 31) - 0.5) * 2 * size);
  const roots = () => { p.limb(14, 41, 9 + wobble(20), 45, 3, 1, bark); p.limb(21, 41, 27 + wobble(21), 45, 3, 1, bark); };
  if (kind === "lindrel") { // rund und dicht
    p.limb(18, 45, 18, 24, 8, 5, bark); roots();
    p.foliage(9 + wobble(1), 21, 7, 6, c);
    p.foliage(27 + wobble(2), 20 + wobble(3), 7, 6, c);
    p.foliage(18, 22, 9, 6, c);
    p.foliage(18 + wobble(4), 10, 11, 8, c);
  } else if (kind === "eldgrey") { // silbrig, mit hängenden Strähnen
    p.limb(18, 45, 18 + wobble(1), 12, 7, 4, bark); roots();
    for (let x = 3; x < 34; x += 2) {
      if (Math.abs(x - 18) < 4) continue;
      const top = 14, length = 7 + Math.floor(mix(x, variant, 9) * 15);
      for (let y = 0; y < length; y++) p.put(x + (y > length * 0.6 ? wobble(x, 1) : 0), top + y, y > length - 4 ? "3" : y % 5 === 0 ? "1" : "2");
    }
    p.foliage(9, 14 + wobble(2), 7, 5, c);
    p.foliage(27, 13 + wobble(3), 7, 5, c);
    p.foliage(18, 9, 10, 7, c);
  } else if (kind === "greyred") { // fast kahl, blutet Harz
    const tips = [[7 + wobble(1), 15 + wobble(2)], [28 + wobble(3), 11 + wobble(4)], [17 + wobble(5), 7]];
    p.limb(18, 45, 17, 25, 8, 5, bark); roots();
    for (const [x, y] of tips) p.limb(17, 27, x, y, 4, 2, bark);
    p.limb(18, 30, 29, 25 + wobble(6), 3, 1, bark); p.limb(29, 25 + wobble(6), 32, 20, 1, 1, bark);
    p.limb(16, 32, 7, 28 + wobble(7), 2, 1, bark);
    tips.forEach(([x, y], i) => {
      p.foliage(x, y, 5, 4, c);
      for (const side of [-3, 0, 2]) for (let n = 4; n < 6 + mix(i, variant, side + 9) * 8; n++) p.put(x + side, y + n, n % 4 ? "8" : "7");
    });
    for (let y = 26; y < 45; y++) { const x = 17 + Math.round(Math.sin(y * 0.6 + variant) * 1.6); p.put(x, y, "8"); if (y % 3 === 0) p.put(x + 1, y, "7"); }
  } else { // aurgrey: schwarzer Stamm mit Gesicht, goldene Krone
    p.limb(18, 45, 18, 20, 15, 11, bark);
    p.limb(12, 39, 4, 45, 5, 2, bark); p.limb(24, 39, 32, 45, 5, 2, bark);
    for (const [x, y] of [[4, 14], [32, 12], [11, 6], [25, 5]]) p.limb(18, 24, x, y + wobble(x), 5, 2, bark);
    p.foliage(7, 14 + wobble(1), 6, 4, c); p.foliage(29, 13 + wobble(2), 6, 4, c); p.foliage(18, 9, 10, 6, c);
    for (const [x, y] of AUR_EYES) p.rect(x - 1, y - 1, 4, 3, "k");
    for (let x = 12; x < 25; x++) p.rect(x, 36 + (x % 3 === 0 ? 1 : 0) - (Math.abs(x - 18) > 4 ? 1 : 0), 1, 3, "k");
  }
  return p.outline().shadow(18, 45, 15, 2).rows;
}
function paintBush(variant) {
  const p = new Painter(20, 17, variant + 40);
  p.foliage(7, 10, 5, 4, ["j", "l", "d", "D"]); p.foliage(13, 9, 5, 5, ["j", "l", "d", "D"]);
  if (variant) for (let i = 0; i < 7; i++) p.put(4 + mix(i, variant, 1) * 12, 6 + mix(i, variant, 2) * 7, variant === 1 ? "8" : "z");
  return p.outline().shadow(10, 14, 9, 2).rows;
}
function paintLantern() {
  const p = new Painter(16, 30);
  p.rect(7, 10, 2, 19, x => x ? "T" : "t");
  p.rect(5, 1, 6, 2, "Q"); p.rect(4, 3, 8, 7, "W"); p.rect(5, 4, 6, 5, (x, y) => x > 1 && x < 4 && y > 0 ? "z" : "Z");
  p.put(7, 5, "w"); p.put(8, 5, "w");
  return p.outline().shadow(8, 28, 5, 1).rows;
}
function paintFence(n, e, s, w, variant) { // verbindet sich mit den Nachbarn
  const p = new Painter(16, 24, variant);
  const upright = !e && !w, top = upright ? 11 : 7; // senkrecht: kurze Pfosten, damit die Lücken sichtbar bleiben
  const wood = (x, y) => y % 3 === 2 ? "U" : (x + y * 2) % 7 === 0 ? "T" : "t";
  if (n && upright) p.rect(7, 8, 2, 3, x => x ? "U" : "T");
  if (s) p.rect(7, 20, 2, 4, x => x ? "U" : "T");
  for (const y of [11, 16]) {
    if (w) p.rect(0, y, 8, 3, wood);
    if (e && !(variant === 2 && y === 11)) p.rect(8, y, 8, 3, (x, j) => wood(x + 8, j));
  }
  p.rect(6, top, 4, 20 - top, x => x === 0 ? "t" : x === 3 ? "U" : "T");
  p.rect(6, top, 4, 2, (x, y) => y ? "t" : "y");
  if (variant === 1) { p.put(6, top + 2, "m"); p.put(7, top + 1, "m"); p.put(7, top + 2, "m"); p.put(6, top + 3, "m"); }
  return p.outline().shadow(8, 21, 6, 1).rows;
}
function paintGrave() {
  const p = new Painter(16, 20);
  p.rect(4, 3, 8, 14, x => x < 2 ? "q" : x > 5 ? "W" : "Q"); p.rect(5, 2, 6, 1, "q");
  p.rect(7, 5, 2, 6, "k"); p.rect(6, 6, 4, 2, "k"); p.rect(4, 14, 3, 3, "m"); p.put(5, 13, "m");
  return p.outline().shadow(8, 17, 7, 2).rows;
}
function paintBarrel() {
  const p = new Painter(16, 20);
  p.rect(3, 4, 10, 13, x => x % 3 === 2 ? "U" : x > 6 ? "T" : "t"); p.rect(2, 7, 12, 7, x => x % 3 === 0 ? "U" : x > 7 ? "T" : "t");
  p.rect(4, 2, 8, 2, "T"); p.rect(2, 7, 12, 1, "Q"); p.rect(2, 13, 12, 1, "Q");
  return p.outline().shadow(8, 17, 7, 2).rows;
}
function paintHay() {
  const p = new Painter(18, 18);
  p.rect(1, 4, 16, 12, (x, y) => x === 4 || x === 11 ? "T" : mix(x, y, 3) < 0.3 || y > 9 ? "Y" : "y");
  for (let x = 2; x < 16; x += 3) p.put(x, 3, "y");
  return p.outline().shadow(9, 16, 8, 1).rows;
}
// Größere Felsen bestehen aus mehreren Brocken: [x, y, Breite, Höhe], von hinten nach vorne
const ROCK_SIZE = [[1, 1], [2, 1], [3, 2]]; // belegte Kacheln: Breite, Höhe
const ROCK_LUMPS = [
  [[1, 1, 15, 12]],
  [[13, 1, 20, 16], [1, 5, 18, 15], [22, 11, 11, 9]],
  [[14, 0, 26, 26], [1, 8, 23, 25], [29, 12, 20, 21], [15, 20, 18, 15]],
];
const ROCK_VARIANTS = 4, ORE_VARIANTS = 3;
const ORE_SHARE = [0.2, 0.45, 0.72, 1]; // vier Stufen: erst fast nur Stein, am Ende reines Erz
function paintRock(size, variant) {
  const lumps = ROCK_LUMPS[size], width = Math.max(...lumps.map(l => l[0] + l[2])) + 3, height = Math.max(...lumps.map(l => l[1] + l[3])) + 4;
  const p = new Painter(width, height), mirrored = variant > 1, moss = variant % 2 ? 0.45 : 0;
  lumps.forEach(([x, y, w, h], i) => p.stamp(paintBoulder(w, h, variant * 31 + size * 7 + i + 1, 0, moss), mirrored ? width - x - w - 2 : x, y));
  return p.shadow(width >> 1, height - 3, (width >> 1) - 1, 2).rows;
}
function paintOre(kind, stage, variant) {
  const p = new Painter(22, 20), salt = variant * 7 + kind.length;
  p.stamp(paintBoulder(18, 16, salt, ORE_SHARE[stage]), 1, 0);
  if (variant === 1) p.stamp(paintBoulder(9, 7, salt + 3, ORE_SHARE[stage]), 12, 10);
  return p.shadow(11, 17, 10, 2).rows;
}
function paintStump(kind) {
  const p = new Painter(20, 15, kind.length), { bark, cut } = TREES[kind], w = kind === "aurgrey" ? 12 : 9, x = 10 - (w >> 1);
  p.limb(x + 1, 10, x - 2, 12, 3, 2, bark); p.limb(x + w - 1, 10, x + w + 2, 12, 3, 2, bark);
  p.rect(x, 4, w, 9, i => bark[i < w * 0.3 ? 0 : i < w * 0.7 ? 1 : 2]);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -w; dx <= w; dx++) { // Schnittfläche mit Jahresringen
    const d = Math.hypot(dx / (w / 2 + 0.2), dy / 2.4);
    if (d <= 1) p.put(10 + dx, 4 + dy, d > 0.8 ? bark[0] : d > 0.55 || d <= 0.25 ? cut[1] : cut[0]);
  }
  if (kind === "greyred") for (const [dx, y, key] of [[2, 8, "8"], [2, 9, "8"], [5, 7, "7"], [5, 8, "8"], [5, 9, "8"], [5, 10, "9"]]) p.put(x + dx, y, key);
  return p.outline().shadow(10, 12, 9, 2).rows;
}
// Nachwachsende Bäume: Trieb am Stumpf, Setzling, junger Baum, halbhoher Baum
function paintSprout(kind) {
  const p = new Painter(20, 21, kind.length), { bark, leaves } = TREES[kind], stump = new Painter(20, 15);
  stump.rows = paintStump(kind); p.stamp(stump, 0, 6);
  p.limb(10, 9, 9, 4, 1, 1, bark); p.limb(10, 8, 13, 5, 1, 1, bark);
  for (const [x, y, n] of [[8, 3, 0], [9, 3, 1], [8, 4, 2], [7, 4, 1], [10, 2, 0], [13, 4, 0], [14, 4, 1], [13, 5, 2], [12, 4, 1]]) p.put(x, y, leaves[n]);
  return p.outline().rows;
}
function paintYoung(kind, s) { // s = Größe im Vergleich zum großen Baum
  const width = Math.round(36 * s) + 2, height = Math.round(48 * s) + 2, p = new Painter(width, height, kind.length + Math.round(s * 50));
  const { bark, leaves } = TREES[kind], x = width >> 1, y = height - 4, r = n => Math.max(3, Math.round(n * s));
  if (kind === "greyred") {
    p.limb(x, y, x - 1, y - 20 * s, 7 * s, 4 * s, bark);
    for (const [dx, dy] of [[-10, 30], [9, 34], [0, 38]]) { p.limb(x - 1, y - 18 * s, x + dx * s, y - dy * s, 3 * s, 1, bark); p.foliage(Math.round(x + dx * s), Math.round(y - dy * s), r(5), r(4), leaves); }
    p.line(x - 1, y - 16 * s, x, y - 2, "8");
  } else {
    p.limb(x, y, x, y - 26 * s, (kind === "aurgrey" ? 12 : 7) * s, 4 * s, bark);
    if (kind === "eldgrey") for (let i = 3; i < width - 3; i += 2) if (Math.abs(i - x) > 2) p.rect(i, Math.round(height * 0.3), 1, Math.round((6 + mix(i, 3, 9) * 12) * s), (a, b) => b % 4 ? "2" : "3");
    p.foliage(Math.round(x - 8 * s), Math.round(height * 0.38), r(7), r(5), leaves); p.foliage(Math.round(x + 8 * s), Math.round(height * 0.36), r(7), r(5), leaves);
    p.foliage(x, Math.round(height * 0.25), r(11), r(8), leaves);
  }
  return p.outline().shadow(x, height - 4, Math.round(13 * s), 2).rows;
}
function paintSapling(kind) {
  const p = new Painter(16, 20, kind.length + 5), { bark, leaves } = TREES[kind];
  p.limb(8, 17, 8, 9, 2, 1, bark); p.limb(8, 13, 12, 10, 1, 1, bark);
  p.foliage(7, 6, 4, 4, leaves); p.foliage(11, 9, 3, 2, leaves);
  return p.outline().shadow(8, 17, 4, 1).rows;
}

// Stationen, die man selbst aufstellt
function paintWorkbench() {
  const p = new Painter(24, 24);
  for (const x of [2, 18]) p.rect(x, 13, 4, 9, i => i === 0 ? "t" : i === 3 ? "U" : "T");
  p.rect(5, 17, 14, 2, (i, j) => j ? "U" : "T");
  p.rect(1, 7, 22, 6, (i, j) => j === 0 ? "y" : (i + j * 5) % 11 === 0 || j % 3 === 2 ? "T" : mix(i >> 2, j >> 1, 4) < 0.4 ? "Y" : "t");
  p.rect(1, 13, 22, 2, (i, j) => j ? "U" : "T");
  p.rect(3, 7, 7, 2, (i, j) => i < 2 ? "T" : j ? "Q" : "J"); // Säge
  for (let i = 4; i < 10; i += 2) p.put(i, 9, "Q");
  for (let i = 0; i < 6; i++) p.put(13 + i, 9 - (i >> 1), i < 4 ? "T" : "t"); // Hammer
  p.rect(17, 3, 3, 5, (i, j) => j < 2 ? "J" : i === 2 ? "W" : "Q"); p.rect(16, 5, 5, 2, "Q");
  return p.outline().shadow(12, 21, 11, 2).rows;
}
function paintFurnace(lit) {
  const p = new Painter(24, 31, 3);
  const stones = (x, y) => {
    const row = y >> 2, at = x + (row % 2) * 3;
    return y % 4 === 3 || at % 6 === 5 ? "W" : y % 4 === 0 ? "J" : mix(Math.floor(at / 6), row, 5) < 0.45 && x < 19 ? "q" : "Q";
  };
  p.rect(8, 1, 8, 8, stones); p.rect(7, 1, 10, 2, (i, j) => j ? "Q" : "J");
  p.poly([[2, 29], [2, 14], [5, 9], [9, 7], [15, 7], [19, 9], [22, 14], [22, 29]], stones);
  p.poly([[7, 28], [7, 21], [9, 18], [15, 18], [17, 21], [17, 28]], "k");
  if (lit) p.poly([[8, 28], [8, 23], [10, 21], [11, 23], [12, 19], [14, 22], [15, 21], [16, 24], [16, 28]], (x, y) => y > 25 ? "w" : y > 23 ? "z" : y > 21 ? "Z" : "r");
  else p.rect(9, 26, 6, 2, (i, j) => (i + j) % 3 ? "W" : "Q");
  p.rect(6, 28, 12, 1, "W");
  for (const [x, y] of [[3, 25], [4, 26], [3, 27], [4, 27], [5, 27], [20, 13], [19, 12], [8, 8]]) p.put(x, y, "m");
  return p.outline().shadow(12, 28, 12, 2).rows;
}
function paintResinKiln(lit) {
  const p = new Painter(24, 36, 6);
  p.poly([[3, 34], [4, 16], [7, 9], [17, 9], [20, 16], [21, 34]], (x, y) => {
    const row = y >> 2, at = x + (row % 2) * 2;
    return y % 4 === 3 || at % 5 === 4 ? "P" : mix(Math.floor(at / 5), row, 7) < 0.5 && x < 18 ? "o" : "O";
  });
  for (const y of [15, 31]) p.rect(3, y, 18, 2, (i, j) => j ? "6" : i % 5 === 2 ? "1" : "4"); // Bänder aus Eldgrey
  p.rect(5, 4, 14, 5, (i, j) => j === 0 ? "6" : i < 3 ? "5" : i > 10 ? "X" : "6"); // Kessel mit Harz
  p.rect(6, 3, 12, 2, (i, j) => (i * 3 + j) % 7 === 0 ? "z" : j ? "f" : "Z");
  for (const [x, n] of [[7, 6], [10, 3], [15, 8], [17, 4]]) { p.rect(x, 5, 1, n, "Z"); p.put(x, 5 + n, "z"); }
  p.poly([[8, 31], [8, 23], [10, 20], [14, 20], [16, 23], [16, 31]], "k");
  p.poly([[9, 31], [9, 26], [11, 24], [12, 21], [13, 24], [15, 26], [15, 31]], (x, y) => lit ? y > 28 ? "w" : y > 26 ? "z" : y > 24 ? "Z" : "r" : y > 28 ? "f" : "k");
  return p.outline().shadow(12, 33, 11, 2).rows;
}
function paintAltar() {
  const p = new Painter(26, 32, 2);
  p.rect(5, 20, 16, 9, i => i < 2 ? "u" : i > 12 ? "X" : "v");
  p.rect(3, 27, 20, 3, (i, j) => j === 0 ? "u" : i > 15 ? "X" : "v");
  p.rect(2, 15, 22, 5, (i, j) => j === 0 ? "4" : j === 1 ? "u" : i > 17 ? "X" : "v");
  p.rect(10, 15, 6, 11, (i, j) => i === 0 || i === 5 ? "G" : i > 3 || (j > 8 && i % 2) ? "R" : "r"); // Tuch
  for (const [x, y] of [[12, 21], [13, 21], [11, 22], [14, 22], [12, 23], [13, 23]]) p.put(x, y, "g");
  for (const x of [4, 18]) for (const [dx, y] of [[0, 17], [1, 18], [2, 17], [3, 18]]) p.put(x + dx, y, "G"); // Runen
  for (const x of [4, 20]) { p.rect(x, 10, 2, 5, i => i ? "E" : "w"); p.put(x, 9, "Z"); p.put(x, 8, "z"); p.put(x + 1, 9, "z"); } // Kerzen
  p.poly([[13, 1], [16.5, 6], [15, 11], [13, 13], [11, 11], [9.5, 6]], (x, y) => x < 12 ? (y < 6 ? "w" : "g") : x < 14 ? (y < 8 ? "g" : "G") : "f"); // schwebender Seelenstein
  p.rect(12, 6, 2, 2, "8"); p.put(12, 6, "7");
  return p.outline().shadow(13, 29, 12, 2).rows;
}

// Gebäude am Stück gemalt: Dach mit Schindeln, Fachwerk oder Bretter, Fenster, Tür
function paintBuilding({ tilesWide, tilesHigh, door, windows, barn, sign }) {
  const width = tilesWide * TILE + 8, height = tilesHigh * TILE + 12, wallHeight = 25;
  const p = new Painter(width, height, tilesWide), wallTop = height - 1 - wallHeight;
  const doorX = 4 + door * TILE + 8;
  p.rect(5, wallTop, width - 10, wallHeight, (x, y) => {
    if (y > wallHeight - 5) return (x + (y > wallHeight - 3 ? 3 : 0)) % 7 === 0 ? "W" : mix(x >> 2, y >> 1, 4) < 0.4 ? "q" : "Q";
    if (y < 6) return barn ? "V" : "T";
    if (barn) return x % 6 === 5 ? "V" : mix(Math.floor(x / 6), y >> 3, 8) < 0.4 ? "A" : "a";
    if (x < 3 || x > width - 14 || x % 24 < 2) return x % 2 ? "T" : "t";
    return mix(x, y, 6) < 0.12 || y < 8 ? "E" : "e";
  });
  for (const at of windows) {
    const x = 4 + at * TILE + 2, y = wallTop + 8;
    p.rect(x - 2, y - 1, 15, 11, "T"); p.rect(x + 1, y, 9, 8, (i, j) => i === 4 || j === 3 ? "U" : i + j < 5 ? "z" : "Z");
    p.rect(x - 2, y, 2, 8, "U"); p.rect(x + 11, y, 2, 8, "U"); p.rect(x - 2, y + 9, 15, 2, "U");
  }
  if (barn) { // großes Tor, einen Spalt offen
    p.rect(doorX - 13, wallTop + 6, 26, 19, "k");
    for (const side of [0, 1]) p.rect(doorX - 12 + side * 14, wallTop + 7, 10, 17, (x, y) =>
      x === 0 || x === 9 || y < 2 || y > 14 || Math.abs((side ? 9 - x : x) * 1.6 - y) < 1.5 ? "E" : "A");
  } else {
    p.rect(doorX - 7, wallTop + 6, 14, 19, "U");
    p.rect(doorX - 5, wallTop + 8, 10, 17, (x, y) => (y < 2 && (x === 0 || x === 9)) ? "U" : x % 3 === 2 ? "U" : y === 5 || y === 12 ? "W" : x < 5 ? "t" : "T");
    p.put(doorX + 3, wallTop + 17, "z"); p.put(doorX + 3, wallTop + 18, "Z");
  }
  if (sign !== undefined) { // Wirtshausschild mit Krug
    const x = 4 + sign * TILE + 1, y = wallTop + 7;
    p.rect(x, y, 14, 12, "t"); p.frame(x, y, 14, 12, "U");
    p.rect(x + 3, y + 4, 6, 6, "Z"); p.rect(x + 3, y + 2, 6, 2, "w"); p.frame(x + 8, y + 4, 3, 4, "Z");
  }
  if (!barn) { // Schornstein
    const x = width - 26;
    p.rect(x, 1, 10, 16, (i, j) => j < 2 ? "q" : j % 4 === 3 || (i + (j >> 2) * 3) % 6 === 0 ? "W" : "Q");
  }
  const roofTop = 9, roofHeight = wallTop + 4 - roofTop;
  for (let y = 0; y < roofHeight; y++) {
    const inset = Math.round((1 - y / roofHeight) * 7), row = Math.floor(y / 5), line = y % 5;
    for (let x = 1 + inset; x < width - 1 - inset; x++) {
      const column = Math.floor((x + (row % 2) * 4) / 8), gap = (x + (row % 2) * 4) % 8 === 0;
      const tone = mix(column, row, tilesWide + 3);
      let key = line === 4 || (gap && line > 0) ? "P" : tone < 0.3 ? "O" : tone > 0.93 ? "P" : line === 0 && tone > 0.55 ? "E" : "o";
      if (key === "E") key = barn ? "O" : "o";
      if (mix(x >> 2, y >> 1, 12) < 0.09 && y > roofHeight * 0.45) key = "m";
      if (y < 2) key = "O";
      p.put(x, roofTop + y, key);
    }
  }
  return p.outline().rows;
}
