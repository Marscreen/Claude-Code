// BILDER DER GEGENDEN: Moor, Aschewald, Friedhof und verlassenes Dorf. Gemalt wird jedes erst, wenn man es zum ersten Mal braucht.
const later = (box, name, make) => Object.defineProperty(box, name, { configurable: true, enumerable: true, get() { const value = make(); Object.defineProperty(box, name, { value, writable: true, configurable: true, enumerable: true }); return value; } });
const LAND_ART = {}; // Name → wie viele Bilder es davon gibt, "birke" liegt als birke0, birke1 … bei den übrigen Bildern
function landArt(box, name, count, paint, more) { LAND_ART[name] = count; for (let v = 0; v < count; v++) later(box, name + v, () => toImage(paint(v), more)); }

// Moor
const MOOR_LEAVES = ["#a0a058", "#7c8446", "#5a6638", "#3a462e"];
landArt(PROPS, "birke", 5, v => { // Krüppelbirke: weißer Stamm, hängende Zweige
  const p = new Painter(40, 54, v + 210), base = 50, bark = ["w", "1", "2"], lean = [1, 5, -4, 0, 2][v], tall = [40, 36, 34, 42, 24][v], at = up => 20 + lean * (up / tall) ** 1.5;
  for (let up = 0; up < tall; up++) { const w = Math.max(1, Math.round(5 - up / tall * 3.4)); for (let n = 0; n < w; n++) p.put(at(up) - w / 2 + n, base - up, bark[Math.min(2, Math.floor(n / w * 2.7))]); }
  p.limb(18, base - 1, 14, base + 1, 2, 1, bark); p.limb(22, base - 1, 27, base + 1, 2, 1, bark);
  const tips = v === 4 ? [] : [[-13, 30], [-9, 38], [3, 45], [10, 39], [15, 31], ...(v === 3 ? [[-4, 46], [7, 26]] : [])];
  for (const [dx, up] of tips) { const x = at(up * 0.8) + dx, from = Math.max(12, up - 12); p.line(at(from), base - from, x, base - up, "2"); p.line(at(from) + 1, base - from, x + 1, base - up, "3");
    if (v !== 2) for (let s = -3; s < 4; s++) for (let n = 0; n < 5 + mix(s + 9, dx + 40, v) * 11; n++) if (mix(s * 7 + n, dx + 50, v + 3) < 0.72) p.put(x + s + (n > 6 ? Math.sign(dx) : 0), base - up - 2 + Math.abs(s) * 0.6 + n * 1.2, MOOR_LEAVES[Math.min(3, (s > 0 ? 1 : 0) + (n > 5 ? 2 : n > 2 ? 1 : 0))]); }
  for (let up = 4, i = 0; up < tall - 3; up += 3 + mix(i, v, 5) * 2.4, i++) { const left = i % 2; p.rect(at(up) - (left ? 2 : 0), base - up, 2 + (i % 3 === 0 ? 1 : 0), 1, "k"); if (i % 4 === 1) { p.rect(at(up) - 1, base - up - 1, 2, 2, "k"); p.put(at(up) - 1, base - up - 1, "5"); } } // schwarze Male, manche sehen aus wie Augen
  if (v === 4) { for (const [x, up] of [[-2, 25], [0, 28], [1, 26]]) p.line(at(24) + x, base - 23, at(24) + x, base - up, "1"); p.rect(at(12) + 2, base - 13, 5, 2, "8"); p.rect(at(12) + 3, base - 11, 4, 1, "9"); } // abgebrochen, mit Baumpilz
  return p.outline().shadow(20, base + 1, 10, 2).rows;
});
landArt(PROPS, "kannenpflanze", 3, v => { // fängt Mücken und Finger. 2 = zugeschnappt
  const p = new Painter(24, 26, v + 220), skin = ["#a8b050", "#7c8c3c", "#4c6430"], jug = (x, y, h, shut) => {
    for (let j = 0; j < h; j++) { const w = 2.2 + Math.sin(j / h * 2.6 + 0.4) * 2.3; for (let i = -w; i <= w; i++) p.put(x + i, y + j, i < -w * 0.3 ? skin[0] : i > w * 0.5 ? skin[2] : mix(i + 9, j, v) < 0.24 ? "8" : skin[1]); }
    p.rect(x - 4, y - 1, 9, 2, (i, j) => j ? "9" : "7"); if (!shut) { p.rect(x - 2, y - 1, 5, 1, "k"); p.poly([[x + 2, y - 2], [x + 7, y - 7], [x + 1, y - 8], [x - 2, y - 5]], (a, b) => (a + b) % 4 ? "8" : "7"); for (const i of [-3, -1, 1, 3]) p.put(x + i, y + 1, "w"); } else { p.rect(x - 4, y - 3, 9, 2, (i, j) => j ? "8" : "7"); for (const i of [-3, -1, 1, 3]) p.put(x + i, y - 1, "w"); }
  };
  for (const [x, y] of [[2, 20], [21, 19], [5, 24], [18, 24]]) { p.line(12, 23, x, y, skin[1]); p.line(12, 24, x, y + 1, skin[2]); }
  jug(v === 1 ? 7 : 8, 13, 10, v === 2); jug(v === 1 ? 16 : 16, v === 1 ? 9 : 11, v === 1 ? 14 : 12, v === 2); return p.outline().shadow(12, 23, 9, 2).rows;
});
landArt(PROPS, "rohrkolben", 3, v => { const p = new Painter(20, 28, v + 230); for (let i = 0; i < 9; i++) { const x = 3 + i * 1.8, h = 11 + mix(i, v, 1) * 12, lean = (mix(i, v, 2) - 0.5) * 5; p.line(x, 25, x + lean, 25 - h, MOOR_LEAVES[1 + i % 3]); if (i % 3 === v % 3) { p.rect(x + lean - 1, 25 - h - 1, 2, 6, a => a ? "U" : "t"); p.put(x + lean, 25 - h - 3, "Y"); p.put(x + lean, 25 - h - 2, "Y"); } } return p.outline().shadow(10, 25, 8, 1).rows; });
landArt(PROPS, "torfstapel", 1, () => { const p = new Painter(26, 20, 4); for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r > 2 ? 1 : 0); i++) { const x = 2 + i * 5.6 + (r % 2) * 1.6 + (r > 2 ? 2 : 0), y = 13 - r * 3.6; p.rect(x, y, 5, 4, (a, b) => b === 0 ? "#6c5438" : a === 4 || b === 3 ? "#241a12" : mix(a + r, b + i, 8) < 0.3 ? "#3a2a1c" : "#4c3a26"); } p.rect(4, 2, 4, 1, MOOR_LEAVES[1]); return p.outline().shadow(13, 17, 12, 2).rows; });
landArt(images, "wollgras", 4, v => { const p = new Painter(11, 10, v); for (let i = 0; i < 3 + v % 2; i++) { const x = 2 + i * 2.6, h = 4 + mix(i, v, 1) * 3; p.line(x, 9, x + (i - 1) * 0.6, 9 - h, MOOR_LEAVES[2]); p.rect(x + (i - 1) * 0.6 - 1, 8 - h - 1, 3, 2, (a, b) => a + b ? "1" : "w"); p.put(x + (i - 1) * 0.6, 8 - h + 1, "2"); } return p.rows; });
landArt(images, "sonnentau", 2, v => { const p = new Painter(9, 6, v); for (const [x, y] of [[1, 2], [4, 0], [7, 2], [2, 4], [6, 4]]) { p.line(4, 4, x, y, "#5a6638"); p.put(x, y, "8"); p.put(x, y - 1 < 0 ? 0 : y - 1, "7"); if (v) p.put(x + 1, y, "w"); } return p.rows; });
landArt(images, "blasen", 3, v => { const p = new Painter(10, 7, v), c = ["#5c5638", "#8c8658", "#1f1b14"]; for (const [x, y, r] of [[[2, 3, 2], [7, 2, 1]], [[4, 3, 2], [8, 5, 1]], [[2, 2, 1], [6, 4, 2]]][v]) { for (let a = 0; a < 6.3; a += 0.4) p.put(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, a > 3.2 && a < 5.4 ? c[1] : c[0]); if (r > 1) p.put(x, y, c[2]); } return p.rows; });

// Aschewald
const CHAR = ["#4c4648", "#2c282c", "#1a171b"], EMBER = ["#ffd866", "#ff8a30", "#c8401c"];
landArt(PROPS, "kohlbaum", 7, v => { // verbrannter Stamm, in den Rissen glüht es noch
  const p = new Painter(44, 56, v + 240), base = 52, tall = [38, 30, 44, 18, 40, 34, 26][v], lean = [0, 4, -2, 0, -5, 2, 6][v], limb = (...a) => p.limb(...a, CHAR), w = v === 2 ? 9 : 7;
  limb(22, base, 22 + lean, base - tall, w, v === 3 ? 6 : 3); limb(19, base - 3, 13, base + 1, 3, 1); limb(25, base - 3, 32, base + 1, 3, 1);
  if (v !== 3) for (const [i, [dx, up]] of [[-12, 34], [11, 38], [-8, 46], [15, 28], [6, 48]].entries()) { if (up > tall + 9 || mix(i, v, 9) < 0.18) continue; const from = up * 0.62, x = 22 + lean * from / tall; limb(x, base - from, 22 + lean + dx, base - up, 3, 1); limb(22 + lean + dx * 0.7, base - up + 3, 22 + lean + dx * 1.3, base - up - 3 + i, 1, 1); }
  for (let i = -3; i < 4; i++) p.put(22 + lean + i * 0.8, base - tall - (i & 1 ? 2 : 0), CHAR[1]); // Splitter oben
  if (v % 3 !== 1) for (let up = 4, x = 21; up < tall * 0.7; up++) { x += (mix(up, v, 3) - 0.5) * 1.6; x = Math.max(20, Math.min(24, x)); if (mix(up >> 1, v, 4) < 0.6) { p.put(x + lean * up / tall, base - up, EMBER[mix(up, v, 6) < 0.35 ? 0 : 1]); p.put(x + 1 + lean * up / tall, base - up, EMBER[2]); } }
  if (v === 2) { p.rect(20, base - 22, 5, 7, "k"); p.put(21, base - 19, EMBER[1]); p.put(23, base - 19, EMBER[1]); }
  return p.outline().shadow(22, base + 1, 11, 2).rows;
});
landArt(images, "aschehaufen", 3, v => { const p = new Painter(13, 7, v), w = [6, 4, 5][v]; for (let y = 0; y < 6; y++) for (let x = -w; x <= w; x++) if (Math.abs(x) < w * (y + 1.4) / 6.4 + mix(x + 9, y, v) * 0.8) p.put(6 + x, y, y < 2 || x < -w * 0.4 && y < 4 ? "#a09aa0" : x > w * 0.4 ? "#545058" : "#77727a"); return p.rows; });
landArt(images, "glutriss", 5, v => { const p = new Painter(14, 10, v); let x = 1, y = 2 + mix(v, 1, 7) * 5; for (let i = 0; i < 13; i++) { p.put(x, y - 1, "#141012"); p.put(x, y, EMBER[mix(i, v, 8) < 0.3 ? 0 : 1]); p.put(x, y + 1, EMBER[2]); if (i === 6) { p.put(x + 1, y + 2, EMBER[2]); p.put(x + 2, y + 3, EMBER[1]); } x++; y += Math.round((mix(i, v, 9) - 0.5) * 2.4); y = Math.max(1, Math.min(8, y)); } return p.rows; });
landArt(images, "glutloch", 2, v => { const p = new Painter(15, 12, v); for (let y = -5; y <= 5; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x / 7.2, y / 5.4) + (mix(x + 9, y + 9, 4) - 0.5) * 0.16; if (d < 1) p.put(7 + x, 6 + y, d > 0.78 ? y < 0 ? "#0e0a0c" : "#5c4c48" : d > 0.55 ? v ? EMBER[2] : "#2a1414" : v ? d < 0.28 ? EMBER[0] : EMBER[1] : d < 0.3 ? EMBER[2] : "#5c1c14"); } return p.rows; });
function paintMeiler() { // Kohlenmeiler: ein Hügel aus Erde, unter dem es seit Jahren schwelt
  const p = new Painter(88, 70, 5), cx = 44, base = 65, earth = ["#5a4c48", "#453a3a", "#332a2c", "#221c20"];
  for (let y = 0; y < 52; y++) { const w = 38 * Math.sqrt(1 - ((52 - y) / 54) ** 2.4) + mix(y >> 1, 3, 6) * 1.6; for (let x = -w; x <= w; x++) { const lump = mix((x + 60) >> 2, y >> 2, 12), light = 1.4 + x / w * 1.3 + (y / 52 - 0.4) * 0.9 + (lump - 0.5) * 1.5; p.put(cx + x, base - 51 + y, earth[Math.max(0, Math.min(3, Math.round(light)))]); } }
  for (let i = 0; i < 9; i++) { const x = cx - 34 + i * 8.4, h = 10 + mix(i, 2, 3) * 8; p.limb(x, base, x + (i - 4) * -0.7, base - h, 5, 4, CHAR); p.rect(x - 2, base - h - 1, 4, 2, "#5c4c48"); } // Scheite am Fuß
  p.rect(cx - 6, base - 53, 12, 5, (x, y) => y < 2 ? EMBER[x % 3 ? 1 : 0] : "k"); p.rect(cx - 8, base - 50, 16, 2, "#221c20"); // Loch im Dach
  for (const [x, up] of [[-22, 26], [15, 34], [-8, 38], [26, 18], [4, 20]]) { p.rect(cx + x, base - up, 4, 3, "k"); p.put(cx + x + 1, base - up + 1, EMBER[1]); p.put(cx + x + 2, base - up + 1, EMBER[0]); } // Zuglöcher
  p.poly([[cx - 7, base], [cx - 7, base - 14], [cx - 3, base - 19], [cx + 4, base - 19], [cx + 8, base - 14], [cx + 8, base]], "k"); p.rect(cx - 6, base - 13, 14, 13, (x, y) => (x + y) % 5 === 0 ? "#2c282c" : x % 4 === 3 ? "k" : "#3a2e2c"); p.rect(cx - 6, base - 9, 14, 1, "Q"); p.rect(cx - 6, base - 4, 14, 1, "Q"); for (const [x, y] of [[-3, 11], [2, 7], [4, 2], [-2, 2]]) p.put(cx + x, base - y, EMBER[1]); // Luke aus Eisen und Bohlen
  return p.outline().shadow(cx, base + 1, 40, 3).rows;
}

// Friedhof
const YEW = ["#4c6c50", "#34523e", "#223c30", "#142822"];
landArt(PROPS, "eibe", 4, v => { // Eibe: dunkel, dicht, mit roten Beeren
  const p = new Painter(42, 60, v + 250), base = 56, wide = [15, 17, 12, 16][v], tall = [42, 38, 48, 34][v]; p.limb(21, base, 21, base - 14, v === 1 ? 10 : 7, 6, ["6", "X", "k"]); p.limb(17, base - 2, 12, base + 1, 3, 1, ["6", "X", "k"]); p.limb(25, base - 2, 30, base + 1, 3, 1, ["6", "X", "k"]);
  for (let i = 0; i < 6; i++) { const t = i / 5, w = wide * (1 - t * 0.72); p.foliage(Math.round(21 + (mix(i, v, 1) - 0.5) * 5), Math.round(base - 14 - t * (tall - 12)), Math.max(4, Math.round(w)), 7, YEW); }
  for (let i = 0; i < 15; i++) { const x = Math.floor(21 + (mix(i, v, 2) - 0.5) * wide * 1.8), y = Math.floor(base - 10 - mix(i, v, 3) * (tall - 8)); if (YEW.includes(p.rows[y]?.[x])) p.put(x, y, i % 3 ? "8" : "7"); }
  if (v === 3) { p.rect(18, base - 12, 6, 8, "k"); p.put(20, base - 9, "w"); p.put(22, base - 9, "w"); }
  return p.outline().shadow(21, base + 1, 12, 2).rows;
});
const GRAVES = 10;
landArt(PROPS, "grab", GRAVES, v => {
  const p = new Painter(22, 28, v + 260), stone = (x, y) => mix(x >> 1, y >> 1, v + 9) < 0.16 ? "Q" : x < 3 ? "J" : x > 9 ? "Q" : "q", script = (x, y, w, n) => { for (let i = 0; i < n; i++) p.rect(x + (i === n - 1 ? 1 : 0), y + i * 2, w - (i === n - 1 ? 2 : 0), 1, i % 2 ? "W" : "Q"); }, moss = (...list) => { for (const [x, y] of list) { p.put(x, y, "m"); p.put(x + 1, y, "#3e5c34"); } };
  const slab = (x, y, w, h) => { p.rect(x, y + 3, w, h - 3, stone); p.rect(x + 1, y + 1, w - 2, 2, (a, b) => b ? "q" : "J"); p.rect(x + 3, y, w - 6, 1, "J"); };
  if (v === 0) { p.rect(9, 3, 4, 20, stone); p.rect(5, 8, 12, 4, (x, y) => y ? x > 8 ? "Q" : "q" : "J"); p.rect(6, 22, 10, 3, (x, y) => y ? "Q" : "q"); moss([6, 21], [9, 14], [12, 23]); }
  else if (v === 1) { slab(5, 5, 13, 20); script(8, 10, 7, 4); moss([5, 23], [15, 21], [6, 8]); }
  else if (v === 2) { p.rect(10, 4, 3, 21, i => "tTU"[i]); p.rect(5, 9, 13, 3, (x, y) => "tTU"[y]); p.put(6, 8, "Q"); p.rect(8, 9, 5, 2, "Y"); p.line(9, 13, 14, 6, "y"); }
  else if (v === 3) { p.poly([[5, 25], [5, 13], [9, 11], [11, 15], [14, 12], [18, 17], [18, 25]], (x, y) => stone(x - 5, y)); p.rect(1, 22, 7, 4, (x, y) => y ? "Q" : "J"); script(8, 18, 7, 3); moss([14, 24], [5, 20]); }
  else if (v === 4) { p.poly([[7, 24], [8.5, 4], [11, 1], [13.5, 4], [15, 24]], (x) => x < 9 ? "J" : x > 13 ? "Q" : "q"); p.rect(5, 22, 13, 4, (x, y) => y ? "Q" : "J"); script(9, 11, 4, 3); }
  else if (v === 5) { p.rect(7, 19, 9, 7, stone); ball(p, 11.5, 8, 2.6, 2.6, ["J", "q", "Q"], 0); p.poly([[9, 10], [14, 10], [16, 19], [7, 19]], (x) => x < 10 ? "J" : x > 13 ? "Q" : "q"); p.poly([[8, 11], [2, 6], [3, 14], [8, 17]], (x, y) => y % 3 ? "q" : "J"); p.poly([[15, 11], [20, 6], [19, 14], [15, 17]], (x, y) => y % 3 ? "Q" : "q"); p.rect(10, 13, 3, 3, "J"); }
  else if (v === 6) { slab(2, 7, 9, 18); slab(12, 7, 9, 18); script(4, 12, 5, 3); script(14, 12, 5, 3); p.rect(10, 15, 3, 2, "J"); }
  else if (v === 7) { p.rect(10, 5, 2, 20, i => i ? "W" : "Q"); p.rect(5, 10, 12, 2, (x, y) => y ? "W" : "Q"); for (const [x, y] of [[10.5, 4], [4, 10.5], [17, 10.5]]) for (const [a, b] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) p.put(x + a, y + b, "Q"); for (let a = 0; a < 6.3; a += 0.4) p.put(10.5 + Math.cos(a) * 4, 10.5 + Math.sin(a) * 4, "W"); p.rect(7, 23, 8, 3, "q"); }
  else if (v === 8) { p.poly([[4, 25], [7, 7], [11, 4], [17, 6], [17, 25]], (x, y) => stone(x - 5, y)); script(9, 11, 6, 4); moss([5, 22], [6, 18], [15, 23], [14, 7], [8, 7]); }
  else { p.rect(6, 18, 11, 8, stone); p.poly([[3, 17], [4, 11], [11, 13], [18, 11], [19, 17], [11, 19]], (x, y) => x === 11 ? "Q" : y > 16 ? "Q" : "w"); for (const y of [13, 15]) { p.rect(5, y, 5, 1, "J"); p.rect(13, y, 5, 1, "J"); } }
  return p.outline().shadow(11, 25, 8, 2).rows;
});
landArt(images, "huegel", 3, v => { const p = new Painter(15, 13, v); for (let y = 0; y < 13; y++) for (let x = 0; x < 15; x++) { const d = Math.hypot((x - 7) / 6.6, (y - 5.5) / 7); if (d < 1 && mix(x, y, v) > 0.08) p.put(x, y, d > 0.86 ? "#1e1a1c" : x < 5 ? "#5c5048" : x > 9 ? "#2e282a" : mix(x >> 1, y >> 1, v + 2) < 0.3 ? "#3a3234" : "#483e3e"); } if (v === 1) for (const [x, y] of [[4, 4], [8, 7], [10, 3]]) { p.put(x, y, "w"); p.put(x + 1, y, "1"); p.put(x, y + 1, "d"); } if (v === 2) { p.rect(4, 3, 7, 6, (x, y) => x === 0 || y === 0 || x === 6 || y === 5 ? "#5c5048" : "#0e0a0c"); p.put(6, 5, "w"); p.put(9, 6, "w"); } return p.rows; });
landArt(images, "lilien", 3, v => { const p = new Painter(10, 11, v); for (let i = 0; i < 3; i++) { const x = 2 + i * 3, h = 5 + (i + v) % 3; p.line(x, 10, x, 10 - h, "#34523e"); p.put(x + 1, 9 - (h >> 1), "#4c6c50"); p.rect(x - 1, 9 - h, 3, 2, (a, b) => b ? "1" : a === 1 ? "." : "w"); p.put(x, 9 - h + 1, "z"); } return p.rows; });
landArt(PROPS, "grablicht", 2, v => { const p = new Painter(6, 9); p.rect(1, 3, 4, 5, (x, y) => x === 0 ? "7" : x === 3 ? "9" : y < 2 ? "8" : "R"); p.rect(1, 2, 4, 1, "G"); p.put(2, v ? 0 : 1, "z"); p.put(3, 1, "Z"); p.rect(1, 8, 4, 1, "k"); return p.rows; });
for (let mask = 0; mask < 16; mask++) later(images, "gitter" + mask, () => { // Eisenzaun, verbindet sich mit den Nachbarn: 1 oben, 2 rechts, 4 unten, 8 links
  const p = new Painter(16, 28), n = mask & 1, e = mask & 2, s = mask & 4, w = mask & 8, upright = !e && !w;
  if (upright) { for (const y of [s ? 10 : 10, 18]) p.rect(7, y, 2, 10, x => x ? "W" : "Q"); if (n) p.rect(7, 4, 2, 8, x => x ? "W" : "Q"); }
  else { for (const y of [11, 20]) { if (w) p.rect(0, y, 8, 2, (x, j) => j ? "W" : "Q"); if (e) p.rect(8, y, 8, 2, (x, j) => j ? "W" : "Q"); } for (const x of [1, 5, 10, 14]) if (x < 8 ? w : e) { p.rect(x, 7, 1, 17, "Q"); p.put(x, 6, "q"); p.put(x - 1, 8, "W"); p.put(x + 1, 8, "W"); } }
  if (!(e && w) || n || s) { p.rect(6, 5, 4, 20, x => x === 0 ? "q" : x === 3 ? "W" : "Q"); ball(p, 7.5, 4, 2, 2, ["J", "q", "Q"], 0); }
  return toImage(p.outline().shadow(8, 25, 6, 1).rows);
});
function paintMausoleum() { // sieben Kacheln breit, die Tür steht einen Spalt offen
  const wide = 7 * 16 + 10, high = 100, p = new Painter(wide, high, 9), cx = wide / 2, base = high - 5, block = (x, y) => { const row = y >> 3, at = x + (row % 2) * 7; return y % 8 === 7 || at % 14 === 13 ? "W" : y % 8 === 0 ? "J" : mix(Math.floor(at / 14), row, 5) < 0.3 ? "Q" : "q"; };
  p.rect(6, 40, wide - 12, base - 44, block); p.rect(2, base - 5, wide - 4, 5, (x, y) => y === 0 ? "J" : y < 3 ? "q" : "Q"); // Mauer und Stufe
  p.poly([[1, 41], [cx, 8], [wide - 1, 41]], (x, y) => y > 37 ? "Q" : Math.abs(x - cx) > (y - 8) * 1.86 - 5 ? "J" : mix(x >> 2, y >> 2, 3) < 0.2 ? "Q" : "q"); p.rect(0, 39, wide, 5, (x, y) => y === 0 ? "J" : y === 4 ? "W" : "q"); // Giebel
  ball(p, cx, 28, 7, 7, ["w", "e", "E"], 0); p.rect(cx - 4, 33, 8, 4, (x) => x % 2 ? "e" : "k"); p.rect(cx - 5, 26, 4, 4, "k"); p.rect(cx + 1, 26, 4, 4, "k"); p.rect(cx - 1, 31, 2, 2, "k"); // Schädel im Giebel
  for (const x of [10, 28, wide - 40, wide - 22]) { p.rect(x, 46, 11, base - 53, (i) => i < 2 ? "J" : i === 5 || i > 8 ? "Q" : i > 6 ? "Q" : "q"); p.rect(x - 2, 43, 15, 4, (i, j) => j ? "q" : "J"); p.rect(x - 2, base - 8, 15, 4, (i, j) => j ? "Q" : "J"); } // Säulen
  p.rect(cx - 11, 52, 22, base - 56, "W"); p.rect(cx - 9, 54, 18, base - 58, (x, y) => x === 8 || x === 9 ? "k" : y % 11 === 0 ? "6" : (x + y) % 7 === 0 ? "#2c3a3c" : x % 4 === 0 ? "#465658" : "#384648"); p.rect(cx - 1, 54, 3, base - 58, "k"); ball(p, cx + 5, 74, 2, 2, ["G", "f", "F"], 0); ball(p, cx - 5, 74, 2, 2, ["G", "f", "F"], 0);
  for (let i = 0; i < 46; i++) { const side = i % 2 ? 1 : -1, x = cx + side * (wide / 2 - 7 - mix(i, 1, 4) * 17 * (1 - i / 60)), y = 44 + mix(i, 2, 4) * 46; p.put(x, y, i % 3 ? "#34523e" : "#4c6c50"); p.put(x + 1, y, "#223c30"); p.put(x, y + 1, "#223c30"); } // Efeu
  p.line(20, 58, 24, 66, "W"); p.line(24, 66, 21, 74, "W"); p.line(wide - 20, 48, wide - 25, 60, "W"); return p.outline().rows;
}

// Dorf
const SNOW = ["#eef4fa", "#c8d6e6", "#9cb0c8", "#7488a4"];
function snowOn(p, most, salt, edge = 0) { // legt Schnee auf alles, was oben liegt
  for (let x = 0; x < p.width; x++) { const y = p.rows.findIndex(row => row[x] !== "."); if (y < 0) continue; const n = Math.round(most * (0.45 + 0.55 * Math.sin(x * 0.23 + salt) ** 2) + mix(x >> 1, salt, 3) * 1.6); for (let i = -1; i < n; i++) if (y + i >= 0 && (i < 0 || p.rows[y + i][x] !== ".")) p.rows[y + i][x] = i < 1 ? SNOW[0] : i < n - 1 ? SNOW[1] : SNOW[edge ? 3 : 2]; }
  return p;
}
const HOUSES = [ // Breite, Höhe in Kacheln, Tür, Fenster, Farbe vom Dach, light = da brennt Licht
  { wide: 4, high: 4, door: 1, windows: [2.9], roof: ["#54606c", "#3e4854", "#2c343e"], wall: ["#a49a88", "#847a6a"], shut: true }, { wide: 5, high: 4, door: 2, windows: [0.4, 3.6], roof: ["#6c4a44", "#523634", "#3a2628"], wall: ["#b0a48c", "#8c806c"] },
  { wide: 5, high: 5, door: 3, windows: [0.5, 1.8], roof: ["#4c5a50", "#38443c", "#28322c"], wall: ["#8c8a94", "#6c6a76"], light: true }, { wide: 6, high: 4, door: 2, windows: [0.4, 3.6, 4.8], roof: ["#5c5264", "#443c4c", "#302a38"], wall: ["#a08c78", "#7e6c5c"] },
  { wide: 4, high: 5, door: 2, windows: [0.5], roof: ["#64503c", "#4a3a2c", "#342820"], wall: ["#98948c", "#76726c"] }, { wide: 6, high: 5, door: 3, windows: [0.4, 1.7, 4.7], roof: ["#5a4448", "#433236", "#2f2327"], wall: ["#aca08c", "#887c6a"], shut: true },
];
function paintHouse(look) { // wie die Hütte, nur verfallen: Risse, Bretter vor den Fenstern, Schnee auf dem Dach
  const { wide, high, door, windows, roof, wall, shut, light } = HOUSES[look], width = wide * 16 + 8, height = high * 16 + 14, p = new Painter(width, height, look + 20), top = height - 27, r = (n, m = 1) => mix(look, n, 77) * m;
  p.rect(5, top, width - 10, 26, (x, y) => y > 21 ? (x + (y > 23 ? 3 : 0)) % 7 === 0 ? "W" : mix(x >> 2, y >> 1, 4) < 0.4 ? "q" : "Q" : y < 6 ? "U" : x < 3 || x > width - 14 || x % 26 < 2 ? x % 2 ? "U" : "T" : mix(x, y, 6) < 0.1 || y < 8 ? wall[1] : wall[0]);
  for (let i = 0; i < 3; i++) { let x = 12 + r(i, width - 28), y = top + 7; for (let n = 0; n < 7 + r(i + 5, 7); n++) { p.put(x, y + n, "#4a4440"); x += (mix(i, n, look) - 0.5) * 2; } } // Risse
  p.poly([[width - 22, top + 21], [width - 21, top + 14], [width - 15, top + 12], [width - 12, top + 21]], (x, y) => (x + y) % 4 ? "#6a5a4c" : "#54463c"); // hier ist der Putz ab
  windows.forEach((at, i) => { const x = 4 + at * 16 + 2, y = top + 8, lit = light && i === 0; p.rect(x - 2, y - 1, 15, 11, "U"); p.rect(x + 1, y, 9, 8, (a, b) => a === 4 || b === 3 ? "U" : lit ? a + b < 5 ? "z" : "Z" : a + b < 4 ? "#3a465a" : "#1a2030"); if (!lit && (i + look) % 2) { p.line(x - 1, y + 1, x + 11, y + 5, "t"); p.line(x - 1, y + 2, x + 11, y + 6, "T"); p.line(x - 1, y + 7, x + 11, y + 3, "t"); p.line(x - 1, y + 8, x + 11, y + 4, "U"); } p.rect(x - 2, y + 9, 15, 2, (a, b) => b ? "U" : SNOW[1]); });
  const dx = 4 + door * 16 + 8; p.rect(dx - 7, top + 6, 14, 20, "U"); p.rect(dx - 5, top + 8, 10, 18, (x, y) => x > 7 && !shut ? "k" : x % 3 === 2 ? "U" : y === 5 || y === 12 ? "W" : x < 5 ? "#6c5440" : "#54402f"); p.put(dx + 1, top + 17, "Q"); if (shut) { p.line(dx - 7, top + 12, dx + 6, top + 15, "t"); p.line(dx - 7, top + 13, dx + 6, top + 16, "T"); }
  const cx = width - 24, roofTop = 11, roofHigh = top + 5 - roofTop; p.rect(cx, 1, 10, 18, (i, j) => j < 2 ? "q" : j % 4 === 3 || (i + (j >> 2) * 3) % 6 === 0 ? "W" : "Q");
  const holes = [[r(20, 0.5) + 0.12, 0.55 + r(21, 0.2), 6 + r(22, 3)], ...(look % 2 ? [[0.62, 0.7, 5]] : [])];
  for (let y = 0; y < roofHigh; y++) { const inset = Math.round((1 - y / roofHigh) * 7), row = Math.floor(y / 5), line = y % 5; for (let x = 1 + inset; x < width - 1 - inset; x++) { const column = Math.floor((x + (row % 2) * 4) / 8), gap = (x + (row % 2) * 4) % 8 === 0, tone = mix(column, row, look + 3); if (holes.some(([hx, hy, size]) => Math.hypot(x - hx * width, (y - hy * roofHigh) * 1.3) < size + (mix(x, y, 5) - 0.5) * 2)) { p.put(x, roofTop + y, (x - 2) % 9 < 2 ? "U" : "k"); continue; } p.put(x, roofTop + y, line === 4 || (gap && line > 0) || tone > 0.94 ? roof[2] : tone < 0.35 || y < 2 ? roof[1] : roof[0]); } }
  p.outline(); return snowOn(p, 9, look, 1).rows;
}
function paintChapel() { // Dorfkirche. Die Turmuhr hat keine Zeiger mehr
  const p = new Painter(122, 132, 31), base = 128, stone = (x, y) => { const row = y >> 2, at = x + (row % 2) * 4; return y % 4 === 3 || at % 9 === 8 ? "#5c5a68" : mix(Math.floor(at / 9), row, 6) < 0.3 ? "#7c7a88" : "#918f9c"; };
  p.rect(8, 84, 108, 43, stone); p.poly([[2, 88], [18, 56], [106, 56], [120, 88]], (x, y) => y % 6 === 5 || (x + (Math.floor(y / 6) % 2) * 5) % 10 === 0 ? "#2c343e" : mix(x >> 3, Math.floor(y / 6), 8) < 0.35 ? "#3e4854" : "#4c5866"); // Schiff
  p.rect(44, 34, 34, 93, (x, y) => x < 2 ? "J" : x > 31 ? "#5c5a68" : stone(x, y)); p.poly([[40, 36], [61, 2], [82, 36]], (x, y) => y % 5 === 4 ? "#2c343e" : x < 60 ? "#56626e" : "#3e4854"); p.rect(60, 0, 2, 8, "G"); p.rect(57, 2, 8, 2, "G"); // Turm mit Kreuz
  ball(p, 61, 50, 9, 9, ["w", "e", "E"], 0); for (let i = 0; i < 12; i++) p.put(61 + Math.sin(i * 0.5236) * 7, 50 - Math.cos(i * 0.5236) * 7, "k"); p.put(61, 50, "k"); p.put(60, 50, "k"); // Uhr ohne Zeiger
  p.rect(54, 66, 14, 12, "k"); p.rect(56, 68, 10, 8, (x, y) => y < 6 && x > 1 && x < 8 ? x < 4 ? "#a87020" : "#684218" : "k"); p.rect(54, 78, 14, 2, "J"); // Glocke
  p.poly([[51, 126], [51, 104], [55, 97], [61, 94], [67, 97], [71, 104], [71, 126]], "#45455a"); p.poly([[53, 126], [53, 105], [57, 99], [61, 97], [65, 99], [69, 105], [69, 126]], (x, y) => x === 61 ? "k" : y === 108 || y === 118 ? "W" : x % 4 === 1 ? "U" : x < 61 ? "#6c5440" : "#54402f"); p.put(59, 113, "G"); p.put(63, 113, "G"); // Tor
  for (const x of [18, 32, 86, 100]) { p.poly([[x - 4, 116], [x - 4, 100], [x, 94], [x + 4, 100], [x + 4, 116]], "W"); p.poly([[x - 3, 115], [x - 3, 101], [x, 96], [x + 3, 101], [x + 3, 115]], (a, b) => a === x || b === 106 ? "W" : (a + b) % 5 === 0 ? "#6c3a5a" : (a * 3 + b) % 7 === 0 ? "#3a5a6c" : "#1e2438"); }
  p.outline(); return snowOn(p, 8, 3, 1).rows;
}
landArt(PROPS, "schneemann", 3, v => { // 0 = von vorne, 1 = mit Zylinder, 2 = von hinten
  const p = new Painter(24, 32, v + 270), tones = [SNOW[0], SNOW[1], SNOW[2]]; p.limb(5, 17, 0, 10, 1, 1, ["T", "T", "U"]); p.limb(18, 17, 23, 11, 1, 1, ["T", "T", "U"]); ball(p, 12, 24, 8, 6, tones, 0.2); ball(p, 12, 16, 6, 5, tones, 0.2); ball(p, 12, 8, 4.6, 4.4, tones, 0.1);
  if (v < 2) { p.put(10, 7, "k"); p.put(14, 7, "k"); p.put(10, 8, "k"); p.put(14, 8, "k"); for (const [x, y] of [[9, 10], [10, 11], [12, 11], [14, 11], [15, 10]]) p.put(x, y, "w"); if (v) { p.rect(12, 9, 4, 1, "Z"); } else p.put(12, 9, "8"); for (const y of [15, 18]) p.put(12, y, "k"); }
  p.rect(7, 12, 10, 2, (x, y) => (x + y) % 4 < 2 ? "8" : "9"); p.rect(15, 13, 2, 6, (x, y) => y % 3 ? "8" : "9"); if (v === 1) { p.rect(7, 3, 11, 2, "v"); p.rect(9, -1, 7, 5, x => x < 2 ? "u" : "v"); p.rect(9, 2, 7, 1, "8"); } return p.outline().shadow(12, 29, 9, 2).rows;
});
landArt(PROPS, "holzstapel", 2, v => { const p = new Painter(28, 22, v + 280); for (let r = 0; r < 4; r++) for (let i = 0; i < 5 - (r > 2 ? 1 : 0); i++) { const x = 3.5 + i * 5 + (r % 2) * 2.4, y = 17 - r * 4; if (x > 25) continue; ball(p, x, y, 2.6, 2.4, ["y", "Y", "T"], 0); p.put(x, y, "T"); } p.outline(); return snowOn(p, 3, v).shadow(14, 20, 12, 1).rows; });
landArt(PROPS, "karren", 1, () => { const p = new Painter(36, 28, 5), wheel = (x, y) => { for (let a = 0; a < 6.3; a += 0.16) { p.put(x + Math.cos(a) * 6, y + Math.sin(a) * 6, "T"); p.put(x + Math.cos(a) * 5, y + Math.sin(a) * 5, "U"); } for (let a = 0; a < 3.2; a += 0.785) p.line(x - Math.cos(a) * 5, y - Math.sin(a) * 5, x + Math.cos(a) * 5, y + Math.sin(a) * 5, "t"); p.rect(x - 1, y - 1, 2, 2, "Q"); }; p.rect(4, 8, 24, 9, (x, y) => y === 0 ? "t" : x % 6 === 5 ? "U" : y > 6 ? "U" : "T"); p.line(28, 14, 35, 20, "t"); p.line(28, 15, 35, 21, "U"); for (const x of [8, 13, 19, 23]) ball(p, x, 7, 3, 2.4, ["#8c7a4c", "#6c5c38", "#4a3e28"], 0.2); p.outline(); snowOn(p, 3, 2); wheel(13, 20); return p.outline().shadow(16, 26, 13, 1).rows; });
landArt(PROPS, "waesche", 2, v => { // Wäscheleine, steif gefroren
  const p = new Painter(52, 34, v); for (const x of [3, 47]) p.rect(x, 5, 2, 26, i => i ? "U" : "T"); for (let x = 4; x < 48; x++) p.put(x, 7 + Math.sin((x - 4) / 44 * 3.14) * 2, "e");
  const shirt = (x, c, d) => { p.rect(x + 2, 9, 9, 13, (i, j) => i === 8 || j > 11 ? d : c); p.rect(x - 1, 9, 4, 8, (i) => i ? c : d); p.rect(x + 10, 9, 4, 8, i => i > 2 ? d : c); p.rect(x + 5, 9, 3, 2, "k"); p.put(x + 3, 8, "Y"); p.put(x + 9, 8, "Y"); };
  shirt(8, "e", "E"); if (v) { p.rect(27, 9, 13, 12, (i, j) => (i + j) % 6 < 1 ? "9" : j > 10 ? "#7c8494" : "#a4b0c0"); } else { shirt(27, "#8494ac", "#5c6c88"); p.rect(30, 22, 3, 8, "#5c6c88"); p.rect(35, 22, 3, 8, "#5c6c88"); } // zu zweit sieht es aus, als hinge da jemand
  p.outline(); return snowOn(p, 2, v).shadow(4, 31, 3, 1).shadow(48, 31, 3, 1).rows;
});
landArt(images, "schneehauf", 3, v => { const p = new Painter(15, 7, v), w = [7, 5, 6][v]; for (let y = 0; y < 7; y++) for (let x = -w; x <= w; x++) if (Math.abs(x) < w * Math.sqrt((y + 1) / 7)) p.put(7 + x, y, y < 2 ? SNOW[0] : x > w * 0.4 || y > 5 ? SNOW[2] : SNOW[1]); return p.rows; });
landArt(images, "halme", 3, v => { const p = new Painter(10, 9, v); for (let i = 0; i < 5; i++) p.line(2 + i * 1.6, 8, 1 + i * 1.6 + (i - 2) * 0.8, 8 - 4 - mix(i, v, 1) * 4, i % 2 ? "Y" : "T"); return p.rows; });
later(images, "meiler", () => toImage(paintMeiler())); later(images, "mausoleum", () => toImage(paintMausoleum())); later(images, "kirche", () => toImage(paintChapel()));
HOUSES.forEach((_, look) => later(images, "haus" + look, () => toImage(paintHouse(look))));

// Gras und Kram in den Farben der Gegenden
const LAND_PLANTS = { see: { j: "#86a878", l: "#5c8060", d: "#3c5c48", D: "#243c34" }, moor: { j: "#a0a058", l: "#7c8446", d: "#565f34", D: "#343c28" }, asche: { j: "#6c6864", l: "#545050", d: "#3c383c", D: "#242227" }, friedhof: { j: "#6c8c78", l: "#4c6c60", d: "#34504a", D: "#1e3432" }, dorf: { j: "#b0c0c4", l: "#8a9ca4", d: "#66787f", D: "#48585f" } };
for (const [kind, plants] of Object.entries(LAND_PLANTS)) for (const [id, art] of Object.entries(CLUTTER)) later(images, id + kind, () => toImage(art, { colors: { ...COLORS, ...plants } }));
landArt(PROPS, "tanne", 4, v => { // Schneetanne
  const p = new Painter(42, 62, v + 290), base = 58, tall = [48, 40, 52, 30][v], wide = [15, 13, 16, 11][v], green = ["#4c7468", "#34584e", "#223e3a", "#14282a"]; p.limb(21, base, 21, base - 10, 5, 4, ["T", "T", "U"]); p.limb(18, base - 1, 14, base + 1, 2, 1, ["T", "T", "U"]); p.limb(24, base - 1, 28, base + 1, 2, 1, ["T", "T", "U"]);
  for (let tier = 0; tier < 5; tier++) { const top = base - 6 - (tier + 1.55) * (tall - 6) / 5.2, high = (tall - 6) / 5.2 * 1.75, w = wide * (1 - tier * 0.185); for (let y = 0; y < high; y++) { const half = w * (y + 1) / high + (mix(y, tier, v) - 0.5) * 1.6; for (let x = -half; x <= half; x++) { const drop = y > high - 2 && mix(Math.round(x) >> 1, tier, v + 2) < 0.4; if (!drop) p.put(21 + x, top + y, y < 2 + mix(Math.round(x) + 30 >> 1, tier, v + 5) * 3.4 ? x > half * 0.5 ? SNOW[1] : SNOW[0] : green[Math.min(3, (x > 0 ? 1 : 0) + (y > high * 0.7 ? 2 : mix(Math.round(x) + 30, y, v) < 0.4 ? 1 : 0))]); } } }
  return p.outline().shadow(21, base + 1, 11, 2).rows;
});
landArt(PROPS, "brunnen", 1, () => { // Dorfbrunnen. Am Seil zieht etwas
  const p = new Painter(38, 48, 3); for (const x of [5, 30]) p.rect(x, 14, 3, 22, i => "tTU"[i]); p.poly([[1, 16], [19, 3], [37, 16]], (x, y) => y > 14 ? "U" : (x + y) % 6 === 0 ? "#2c343e" : x < 19 ? "#54606c" : "#3e4854"); p.rect(8, 19, 22, 2, (x, y) => y ? "U" : "T"); p.rect(16, 18, 6, 4, (x) => x % 2 ? "Y" : "y"); p.line(19, 22, 19, 31, "Y");
  for (let y = 0; y < 13; y++) for (let x = 0; x < 28; x++) { const row = y >> 2, at = x + row % 2 * 3; p.put(5 + x, 31 + y, y < 3 ? y === 0 ? "J" : "q" : y % 4 === 3 || at % 7 === 6 ? "W" : x < 4 ? "J" : x > 21 ? "Q" : "q"); } p.rect(9, 32, 20, 3, "k"); p.rect(16, 31, 6, 3, (x, y) => y ? "U" : "t"); p.outline(); return snowOn(p, 4, 6, 1).shadow(19, 45, 15, 2).rows;
});
landArt(images, "eisgesicht", 2, v => { const p = new Painter(12, 12, v), a = "#6c8ca0", b = "#86a4b4"; for (let y = -5; y <= 5; y++) for (let x = -4; x <= 4; x++) if (Math.hypot(x / 4.4, y / 5.6) < 1) p.put(6 + x, 6 + y, Math.hypot(x / 4.4, y / 5.6) > 0.8 ? a : b); p.rect(4, 4, 2, 2, "#1c2c3a"); p.rect(7, 4, 2, 2, "#1c2c3a"); v ? p.rect(5, 8, 3, 3, "#1c2c3a") : p.rect(4, 9, 5, 1, "#33495e"); if (v) { p.rect(0, 2, 2, 3, a); p.rect(10, 1, 2, 3, a); } return p.rows; });
function paintTower() { // von der Moorkirche guckt nur noch der Turm raus
  const p = new Painter(62, 92, 41), base = 86, stone = (x, y) => { const row = y >> 2, at = x + (row % 2) * 4; return y % 4 === 3 || at % 9 === 8 ? "#34362f" : mix(Math.floor(at / 9), row, 6) < 0.32 ? "#53564a" : x < 4 ? "#7c8070" : "#666a5c"; }, lean = y => Math.round((base - y) * 0.09);
  for (let y = 34; y < base; y++) for (let x = 0; x < 34; x++) p.put(12 + x + lean(y), y, y > base - 9 + mix(x >> 2, 3, 5) * 5 ? "#2d261c" : x > 30 ? "#3c3f36" : stone(x, y));
  p.poly([[10 + lean(35), 36], [32 + lean(2), 3], [49 + lean(35), 36]], (x, y) => y % 5 === 4 ? "#22261f" : mix(x >> 2, y / 5 | 0, 8) < 0.12 ? "k" : x < 32 + lean(y) ? "#4c5244" : "#363b31"); p.line(36, 5, 40, -1, "G"); p.line(34, 1, 41, 3, "G");
  p.poly([[23, 59], [23, 47], [27, 43], [33, 43], [37, 47], [37, 59]].map(([x, y]) => [x + lean(y), y]), "k"); ball(p, 33, 52, 5, 5, ["#a87020", "#7c5418", "#4c3410"], 0); p.rect(29, 56, 10, 2, "#5c3c14"); p.put(33, 59, "#3a2a10"); // Glocke
  p.poly([[21, base - 1], [21, 73], [25, 68], [32, 66], [38, 70], [39, 75], [38, base - 1]], "#34362f"); p.poly([[23, base - 1], [23, 74], [26, 70], [31, 68], [36, 71], [37, base - 1]], (x, y) => x % 4 === 0 ? "U" : y === 76 ? "W" : "#4a3c2a"); p.put(34, 79, "G"); // Tür, halb im Schlamm
  for (let i = 0; i < 40; i++) { const x = 12 + mix(i, 1, 6) * 34, y = 38 + mix(i, 2, 6) * 40; if (mix(i, 3, 6) < 0.7) { p.put(x + lean(y), y, "#5a6638"); p.put(x + 1 + lean(y), y, "#3a462e"); p.put(x + lean(y), y + 1, "#3a462e"); } }
  p.outline(); for (let x = 5; x < 58; x++) { const y = base - 1 + Math.sin(x * 0.4) * 1.4; p.rect(x, y, 1, 3 + mix(x, 1, 7) * 2, x < 12 || x > 50 ? mix(x, 2, 7) < 0.5 ? "#2d261c" : "." : "#2d261c"); if (x % 7 < 3) p.put(x, y, "#645c3c"); } return p.rows;
}
later(images, "turm", () => toImage(paintTower()));
