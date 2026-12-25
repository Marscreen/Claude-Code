// GRUSEL MALEN: Schatten zwischen den Bäumen, die Puppe, große Gesichter, Besucher vor dem Fenster
const SHADES = 5, GLOOM = ["v", "X", "k"];
function paintShade(kind) { // Gestalten, die nur dastehen. "*" = Augen
  if (kind === 0) { // der Lange
    const p = new Painter(26, 62, 51); for (const s of [-1, 1]) { bone(p, 13 + s * 2, 30, 13 + s * 3, 58, 4, 2.6, GLOOM); bone(p, 13 + s * 5, 15, 13 + s * 8, 32, 3, 2.4, GLOOM); bone(p, 13 + s * 8, 32, 13 + s * 7, 46, 2.4, 2, GLOOM); for (const d of [-1, 0, 1]) p.line(13 + s * 7, 46, 13 + s * 7 + d * 1.4, 51, "k"); }
    bone(p, 13, 14, 13, 32, 9, 6, GLOOM); bone(p, 13, 9, 13, 14, 3, 3, GLOOM); ball(p, 14, 6, 4, 5, GLOOM, 0); p.put(12, 6, "*"); p.put(15, 6, "*"); return p.rows;
  }
  if (kind === 1) { // das Kind hält etwas an der Hand
    const p = new Painter(20, 30, 52); p.poly([[7, 13], [13, 13], [16, 25], [4, 25]], x => x < 8 ? "v" : x > 12 ? "k" : "X"); for (const s of [-1, 1]) { bone(p, 10 + s * 2, 25, 10 + s * 2, 28, 2, 2, GLOOM); bone(p, 10 + s * 3, 14, 10 + s * 6, 21, 2.2, 1.8, GLOOM); }
    ball(p, 10, 7, 5.4, 5.6, GLOOM, 0); p.rect(4, 6, 2, 8, "k"); p.rect(15, 6, 2, 8, "k"); p.put(8, 8, "*"); p.put(12, 8, "*"); p.line(16, 21, 17, 27, "k"); ball(p, 17, 27, 1.8, 2, GLOOM, 0); return p.rows;
  }
  if (kind === 2) { // die Frau mit den Haaren vor dem Gesicht
    const p = new Painter(24, 48, 53); p.poly([[8, 15], [16, 15], [19, 45], [15, 43], [12, 46], [8, 43], [5, 45]], (x, y) => (x + (y >> 3)) % 5 === 0 ? "k" : x < 10 ? "v" : x > 15 ? "k" : "X");
    for (const s of [-1, 1]) { bone(p, 12 + s * 4, 16, 12 + s * 7, 28, 2.6, 2.2, GLOOM); bone(p, 12 + s * 7, 28, 12 + s * 6, 34, 2.2, 1.6, GLOOM); } ball(p, 12, 8, 5, 6, ["X", "k", "k"], 0); for (let x = 6; x < 19; x++) p.line(x, 6, x + (x < 12 ? -1 : 1) * 0.6, 20 + mix(x, 1, 3) * 6, x % 3 ? "k" : "X"); p.put(11, 9, "*"); return p.rows;
  }
  if (kind === 3) { // hockt auf allen vieren, der Kopf sitzt falsch herum
    const p = new Painter(32, 26, 54); bone(p, 8, 14, 22, 9, 7, 8, GLOOM); for (const [x0, y0, x1, y1, x2, y2] of [[8, 14, 3, 9, 4, 23], [10, 15, 12, 10, 11, 23], [21, 11, 24, 17, 21, 23], [23, 10, 29, 13, 28, 23]]) { bone(p, x0, y0, x1, y1, 3, 2.4, GLOOM); bone(p, x1, y1, x2, y2, 2.4, 1.8, GLOOM); p.line(x2 - 1, y2, x2 + 2, y2, "k"); }
    ball(p, 26, 6, 4.4, 4, GLOOM, 0); p.put(25, 7, "*"); p.put(28, 7, "*"); for (let x = 23; x < 30; x += 2) p.line(x, 8, x - 1, 14, "k"); return p.rows;
  }
  const p = new Painter(34, 60, 55); // der mit dem Geweih
  p.poly([[11, 22], [23, 22], [26, 54], [21, 51], [17, 56], [13, 51], [8, 54]], (x, y) => (x * 3 + (y >> 2)) % 7 === 0 ? "k" : x < 14 ? "v" : x > 21 ? "k" : "X"); for (const s of [-1, 1]) { bone(p, 17 + s * 6, 24, 17 + s * 9, 40, 3.4, 2.6, GLOOM); for (const d of [-1, 0, 1]) p.line(17 + s * 9, 40, 17 + s * 9 + d * 1.6, 46, "k"); bone(p, 17 + s * 3, 11, 17 + s * 9, 5, 2, 1.6, GLOOM); bone(p, 17 + s * 9, 5, 17 + s * 14, 1, 1.6, 1, GLOOM); p.line(17 + s * 9, 5, 17 + s * 8, 0, "k"); p.line(17 + s * 12, 3, 17 + s * 15, 5, "k"); }
  ball(p, 17, 15, 4.6, 6.4, GLOOM, 0); p.poly([[14, 17], [20, 17], [17, 24]], "X"); p.put(15, 14, "*"); p.put(19, 14, "*"); return p.rows;
}
function paintDoll(turn, smile = false) { // turn: 0 = nach vorne, 1 = links, 2 = rechts, 3 = von hinten
  const p = new Painter(16, 23, 56), look = [0, -1, 1, 0][turn];
  for (const x of [5, 9]) { p.rect(x, 18, 2, 3, "0"); p.rect(x - (x < 7 ? 1 : 0), 21, 3, 1, "k"); }
  p.poly([[5, 10], [11, 10], [13.5, 18], [2.5, 18]], (x, y) => y === 17 ? "w" : (x + y) % 6 === 0 ? "9" : x > 10 ? "R" : "r"); p.rect(5, 10, 6, 1, "w"); p.line(4, 11, 2, 15, "0"); p.line(12, 11, 13, 15, "1"); p.put(2, 16, "1"); p.put(13, 16, "2");
  ball(p, 8, 5.5, 4.6, 4.4, ["w", "0", "1"], 0);
  if (turn === 3) p.rect(4, 1, 9, 9, (x, y) => (x + y) % 4 ? "k" : "u"); else {
    p.rect(3, 1, 10, 3, (x, y) => (x + y) % 5 ? "k" : "u"); p.rect(3 + (look > 0 ? 0 : 0), 3, look > 0 ? 3 : 1, 7, "k"); p.rect(look < 0 ? 10 : 12, 3, look < 0 ? 3 : 1, 7, "k");
    for (const x of [6, 9]) p.rect(x + look, 5, 2, 2, "k"); p.put(6 + look, 5, "w"); p.put(9 + look, 5, "w"); p.put(5 + look, 7, "7"); p.put(11 + look, 7, "7");
    if (smile) { p.rect(5 + look, 8, 6, 1, "k"); p.put(6 + look, 8, "w"); p.put(8 + look, 8, "w"); p.put(10 + look, 8, "w"); p.line(10 + look, 2, 11 + look, 5, "2"); } else p.rect(7 + look, 8, 2, 1, "8");
  }
  p.rect(6, 0, 2, 2, "8"); p.rect(9, 0, 2, 2, "9"); p.put(8, 1, "R");
  return p.outline().shadow(8, 21, 6, 1).rows;
}
ITEMS.porzellan = { name: "Die Puppe", text: "Macht dich nervös, solange du sie dabeihast. Am Lagerfeuer noch einmal antippen, dann ist sie weg.", stack: 1, use: () => burnDoll(), art: icon16(p => { const doll = paintDoll(0, true); for (let y = 0; y < 14; y++) for (let x = 0; x < 16; x++) if (!".k_".includes(doll[y][x]) || (doll[y][x] === "k" && y < 10)) p.put(x, y + 1, doll[y][x]); }) };
function paintHand() { // greift aus einer Truhe
  const p = new Painter(18, 24, 57); bone(p, 9, 23, 9, 12, 5, 4.4, ["0", "1", "2"]); ball(p, 9, 10, 4.2, 3.6, ["0", "1", "2"], 0.2); for (const [x0, y0, x1, y1, x2, y2] of [[6, 9, 3, 6, 3, 2], [8, 8, 7, 4, 6, 0], [10, 8, 11, 4, 11, 0], [12, 9, 14, 6, 15, 2], [12, 12, 16, 11, 17, 8]]) { bone(p, x0, y0, x1, y1, 2.2, 2, ["0", "1", "2"]); bone(p, x1, y1, x2, y2, 1.8, 1.2, ["1", "2", "3"]); p.put(x2, y2, "9"); }
  p.line(7, 16, 11, 19, "8"); p.line(7, 19, 10, 21, "9"); return p.outline().rows;
}
const CROW_ART = [["u...........u", "vu...k.k...uv", ".kvv.kkk.vvk.", "..kkkkkkkkk..", ".....kkk.....", "......k......"], [".............", ".....k.k.....", "..uuvkkkvuu..", "uvkkkkkkkkkvu", "vk...kkk...kv", "k.....k.....k"]];

// Gesichter, die plötzlich den ganzen Bildschirm füllen
function paintFace(kind) {
  const p = new Painter(96, 112, 58), hole = (x, y, rx, ry, ring) => { ball(p, x, y, rx + 3, ry + 3, ring, 0.6); ball(p, x, y, rx, ry, ["k", "k", "k"], 0); };
  if (kind === "pflanzer") {
    ball(p, 48, 62, 30, 40, ["X", "k", "k"], 0.2); for (let i = 0; i < 90; i++) { const a = mix(i, 1, 9) * 6.28, r = 14 + mix(i, 2, 9) * 16; p.line(48 + Math.cos(a) * r, 62 + Math.sin(a) * r * 1.2, 48 + Math.cos(a) * (r + 4), 62 + Math.sin(a) * (r + 6) * 1.2, i % 3 ? "X" : "v"); }
    for (const s of [-1, 1]) { p.poly([[48 + s * 5, 54], [48 + s * 24, 46], [48 + s * 22, 55], [48 + s * 9, 58]], "f"); p.poly([[48 + s * 7, 54], [48 + s * 22, 48], [48 + s * 20, 53], [48 + s * 9, 56]], "g"); p.rect(48 + s * 14 - 1, 50, 3, 4, "w"); }
    p.poly([[16, 72], [30, 80], [48, 83], [66, 80], [80, 72], [72, 94], [48, 102], [24, 94]], "k"); for (let i = 0; i < 13; i++) { const x = 20 + i * 4.6, d = Math.abs(i - 6) * 1.1; p.poly([[x - 2.2, 82 - d], [x + 2.2, 82 - d], [x, 92 - d + mix(i, 3, 3) * 4]], i % 3 ? "e" : "E"); p.poly([[x, 99 - d], [x + 4, 99 - d], [x + 2, 90 - d]], i % 3 ? "E" : "Y"); }
    for (const [x0, x1, y1] of [[26, 14, 111], [36, 30, 111], [48, 50, 111], [60, 66, 111], [70, 84, 111]]) bone(p, x0, 97, x1, y1, 5, 2.4, ["t", "T", "U"]);
    ball(p, 48, 34, 47, 10, ["u", "v", "X"], 0.2); p.poly([[24, 33], [28, 6], [44, 1], [66, 4], [73, 33]], (x, y) => (x * 2 + y) % 9 === 0 ? "X" : x < 38 ? "u" : x > 62 ? "X" : "v"); p.rect(24, 25, 50, 5, (x, y) => y ? y > 3 ? "F" : "f" : "G"); return p.rows;
  }
  if (kind === "puppe") {
    for (const s of [-1, 1]) for (const y of [34, 50, 66, 82]) ball(p, 48 + s * 38, y, 10, 11, ["u", "X", "k"], 0.5); ball(p, 48, 30, 42, 26, ["u", "X", "k"], 0.4); ball(p, 48, 60, 36, 40, ["w", "0", "1"], 0); for (let x = 16; x < 82; x += 3) p.line(x, 26, 48 + (x - 48) * 1.1, 40 + (x % 7), x % 2 ? "k" : "X");
    for (const s of [-1, 1]) { ball(p, 48 + s * 15, 56, 11, 11, ["2", "2", "3"], 0); ball(p, 48 + s * 15, 56, 10, 10, ["k", "k", "k"], 0); p.rect(48 + s * 15 - 6, 49, 4, 4, "w"); p.rect(48 + s * 15 + 3, 60, 2, 2, "2"); for (let i = -2; i <= 2; i++) p.line(48 + s * 15 + i * 5, 46 - Math.abs(i) * -1, 48 + s * 15 + i * 6, 41 + Math.abs(i) * 2, "k"); for (let i = 0; i < 60; i++) { const x = 48 + s * 25 + (mix(i, s + 2, 4) - 0.5) * 14, y = 74 + (mix(i, s + 2, 5) - 0.5) * 9; p.put(x, y, "7"); } }
    p.line(47, 68, 46, 71, "2"); p.line(50, 68, 51, 71, "2"); p.poly([[42, 77], [47, 75], [49, 76], [54, 75], [57, 77], [49, 80]], "8"); // kleiner Mund, dahinter der richtige
    for (let i = 0; i <= 60; i++) { const x = 18 + i, y = 82 + Math.sin(i / 60 * Math.PI) * 9; p.rect(x, y, 1, 2 + Math.sin(i / 60 * Math.PI) * 5, "k"); if (i % 5 === 2) { p.poly([[x - 2, y], [x + 2, y], [x, y + 4]], "w"); } }
    for (const line of [[[62, 22], [58, 32], [63, 38], [57, 46]], [[63, 38], [72, 42], [76, 50]], [[30, 92], [26, 84], [20, 80]]]) line.slice(1).forEach((to, i) => p.line(...line[i], ...to, "3")); p.poly([[22, 32], [33, 28], [36, 38], [27, 42]], "k"); p.rect(28, 34, 3, 3, "8"); p.put(29, 35, "z");
    for (const s of [-1, 1]) p.poly([[48, 8], [48 + s * 22, 0], [48 + s * 24, 16]], s < 0 ? "r" : "R"); ball(p, 48, 8, 5, 5, ["7", "8", "9"], 0); return p.rows;
  }
  const skin = kind === "du" ? ["s", "s", "S"] : ["0", "1", "2"], hair = kind === "du" ? ["H", "h", "i"] : ["v", "X", "k"], dark = kind === "du" ? ["S", "S", "i"] : ["2", "3", "6"];
  ball(p, 48, 52, 42, 52, hair, 0.5); if (kind !== "du") for (let x = 6; x < 91; x += 2) p.line(x, 50, x + (x - 48) * 0.12, 111, x % 3 ? "k" : "X");
  ball(p, 48, 58, 29, 43, skin, 0.22); for (const s of [-1, 1]) { ball(p, 48 + s * 21, 76, 5, 12, dark, 0.9); hole(48 + s * 12.5, 50, 8.4, 10.5, dark); p.rect(48 + s * 12.5 - 1, 51, 2, 2, "w"); for (let i = 0; i < 4; i++) { const x = 48 + s * 12.5 - 5 + i * 3.4; p.line(x, 60, x + (mix(i, s + 3, 2) - 0.5) * 4, 70 + mix(i, s + 3, 1) * 18, i % 2 ? "k" : "9"); } }
  p.line(46, 62, 45, 67, "3"); p.line(51, 62, 52, 67, "3"); ball(p, 48, 88, 15, 17, ["9", "x", "x"], 0.3); ball(p, 48, 88, 13, 15.5, ["k", "k", "k"], 0); for (let i = 0; i < 8; i++) { const x = 37 + i * 3.1, d = Math.abs(i - 3.5) * 0.9; p.rect(x, 74 + d, 2, 4 + mix(i, 4, 4) * 4, i % 3 ? "e" : "w"); p.rect(x + 0.6, 98 - d - mix(i, 5, 4) * 4, 2, 5, i % 2 ? "E" : "e"); }
  if (kind === "du") { for (let x = 14; x < 84; x += 2) p.line(x, 12 + Math.abs(x - 48) * 0.3, x + (x - 48) * 0.06, 26 + mix(x, 1, 2) * 8 + Math.abs(x - 48) * 0.5, x % 3 ? "h" : "i"); }
  else for (const [x0, x1, y1] of [[30, 26, 104], [36, 40, 84], [44, 43, 40], [54, 60, 48], [62, 58, 92], [70, 74, 108], [24, 20, 110], [40, 34, 66]]) for (const d of [0, 1]) p.line(x0 + d, 10, x1 + d, y1, d ? "X" : "k");
  return p.rows;
}
const faces = new Map();
const faceImage = kind => { if (kind === "du") return toImage(paintFace(kind), { colors: { ...COLORS, ...heroColors } }); if (!faces.has(kind)) faces.set(kind, toImage(paintFace(kind))); return faces.get(kind); };

// Blick durchs Fenster: Nacht, Bäume und wer davor steht
function paintGuest(kind) {
  const p = new Painter(68, 56, 59), cx = 34;
  p.rect(0, 0, 68, 56, (x, y) => y < 34 + mix(x >> 2, 1, 3) * 4 ? "X" : (x + y * 3) % 7 ? "k" : "X"); for (const [x, w] of [[6, 4], [15, 3], [25, 5], [45, 3], [54, 6], [63, 3]]) p.rect(x, 0, w, 44, (i, j) => i === 0 ? "v" : "k"); for (let i = 0; i < 40; i++) p.put(mix(i, 1, 1) * 68, mix(i, 2, 1) * 40, "v");
  if (kind !== "niemand" && kind !== "pflanzer") for (let y = 6; y < 52; y++) for (let x = 6; x < 62; x++) { const far = Math.hypot((x - cx) / 26, (y - 34) / 27); if (far < 1 && mix(x, y, 8) > far * 1.1) p.put(x, y, far < 0.7 ? "u" : "v"); } // fahles Licht dahinter
  if (kind === "wanderer" || kind === "maske") {
    const fake = kind === "maske"; ball(p, cx + 13, 40, 10, 13, ["t", "T", "U"], 0.5); p.rect(cx + 6, 26, 14, 4, (x, y) => y === 1 ? "e" : "Y"); // Rucksack mit Decke
    p.poly([[cx - 17, 56], [cx - 13, 38], [cx - 6, 34], [cx + 7, 34], [cx + 13, 39], [cx + 17, 56]], (x, y) => (x + (y >> 2)) % 9 === 0 ? "n" : x < cx - 6 ? "m" : x > cx + 8 ? "D" : "d"); ball(p, cx, 22, 13, 14, ["l", "d", "D"], 0.2);
    ball(p, cx, 25, 8.4, 10, fake ? ["1", "2", "3"] : ["s", "s", "S"], 0.1); p.rect(cx - 9, 15, 18, 3, "D");
    if (fake) { for (const s of [-1, 1]) { p.rect(cx + s * 4 - 2, 21, 4, 4, "w"); p.put(cx + s * 4, 23, "k"); } for (let x = -8; x <= 8; x++) { const y = 29 - Math.abs(x) * 0.35; p.rect(cx + x, y, 1, 4, x % 2 ? "w" : "e"); p.put(cx + x, y - 1, "k"); p.put(cx + x, y + 4, "k"); } }
    else { for (const s of [-1, 1]) { p.rect(cx + s * 4 - 1, 23, 2, 2, "k"); p.rect(cx + s * 4 - 2, 21, 4, 1, "h"); } ball(p, cx, 32, 7, 5.6, ["H", "h", "i"], 0.8); p.rect(cx - 2, 29, 5, 1, "R"); p.line(cx, 24, cx, 27, "S"); for (let i = 0; i < 40; i++) { const a = mix(i, 3, 3) * 6.28, r = mix(i, 4, 3) * 13; p.put(cx - 20 + Math.cos(a) * r, 42 + Math.sin(a) * r, "f"); } ball(p, cx - 20, 42, 4, 5, ["w", "z", "Z"], 0); p.frame(cx - 25, 36, 10, 13, "k"); p.rect(cx - 22, 34, 4, 2, "Q"); } // seine Laterne brennt
  } else if (kind === "kind") {
    p.poly([[cx - 11, 56], [cx - 6, 42], [cx + 6, 42], [cx + 11, 56]], (x, y) => (x + y) % 7 === 0 ? "1" : "0"); ball(p, cx, 32, 11, 12, ["v", "k", "k"], 0.3); ball(p, cx, 34, 7.4, 8.6, ["w", "0", "1"], 0); p.rect(cx - 8, 25, 16, 5, (x, y) => (x + y) % 5 ? "k" : "v"); for (const s of [-1, 1]) { ball(p, cx + s * 3.5, 34, 2, 2.4, ["k", "k", "k"], 0); p.rect(cx + s * 9 - 1, 28, 3, 20, "k"); } p.rect(cx - 1, 39, 3, 1, "3"); p.line(cx + 11, 50, cx + 16, 54, "0");
  } else if (kind === "puppe") p.stamp({ rows: paintDoll(0, true) }, cx - 8, 28);
  else if (kind === "du") {
    p.poly([[cx - 15, 56], [cx - 11, 42], [cx + 11, 42], [cx + 15, 56]], x => x < cx + 4 ? "b" : "B"); p.rect(cx - 9, 38, 18, 5, (x, y) => y < 3 ? "r" : "R"); ball(p, cx, 26, 11, 13, ["s", "s", "S"], 0); p.poly([[cx - 12, 26], [cx - 12, 14], [cx - 6, 9], [cx + 7, 9], [cx + 12, 14], [cx + 12, 26], [cx + 9, 19], [cx - 4, 17], [cx - 9, 20]], (x, y) => (x + y) % 6 ? x < cx - 4 ? "H" : "h" : "i"); for (const s of [-1, 1]) ball(p, cx + s * 5, 27, 2.6, 3.4, ["k", "k", "k"], 0); p.line(cx - 4, 35, cx + 4, 35, "i");
  } else if (kind === "hund") {
    for (const s of [-1, 1]) p.poly([[cx + s * 4, 32], [cx + s * 13, 18], [cx + s * 12, 36]], "k"); ball(p, cx, 38, 12, 10, ["X", "k", "k"], 0.4); ball(p, cx, 45, 6, 6, ["6", "X", "k"], 0.3); for (const s of [-1, 1]) p.rect(cx + s * 5 - 1, 36, 3, 2, "8"); for (let x = -5; x <= 5; x += 2) p.rect(cx + x, 48, 1, 3, "w"); p.poly([[cx - 14, 56], [cx - 9, 46], [cx + 9, 46], [cx + 14, 56]], "k");
  } else if (kind === "pflanzer") { p.rect(0, 0, 68, 56, "k"); for (const s of [-1, 1]) { p.poly([[cx + s * 3, 28], [cx + s * 16, 21], [cx + s * 15, 29], [cx + s * 6, 32]], "f"); p.poly([[cx + s * 5, 28], [cx + s * 14, 22.5], [cx + s * 13, 28], [cx + s * 7, 30.5]], "g"); p.rect(cx + s * 9 - 1, 24, 2, 4, "w"); } }
  else { ball(p, 33, 36, 6, 6, ["2", "2", "3"], 0.5); for (const [x0, y0, x1, y1] of [[29, 32, 26, 23], [32, 31, 31, 20], [35, 31, 36, 20], [38, 32, 41, 23], [38, 37, 45, 33]]) { bone(p, x0, y0, x1, y1, 2.4, 2, ["2", "2", "3"]); ball(p, x1, y1, 1.8, 2, ["1", "1", "2"], 0); } for (const [x, end] of [[31, 49], [36, 46], [26, 34]]) p.line(x, 38, x, end, "3"); } // niemand, nur ein Handabdruck
  const wood = (x, y) => (x + y * 2) % 11 === 0 ? "U" : "T"; // Rahmen und Sprossen
  for (const x of [14, 51]) p.rect(x, 0, 3, 56, (i, j) => i === 0 ? "t" : wood(i, j)); p.rect(0, 8, 68, 3, (x, y) => y === 0 ? "t" : wood(x, y)); p.rect(0, 0, 68, 4, wood); p.rect(0, 51, 68, 5, (x, y) => y === 0 ? "H" : wood(x, y)); p.rect(0, 0, 4, 56, wood); p.rect(64, 0, 4, 56, (x, y) => x ? wood(x, y) : "U"); p.frame(3, 3, 62, 49, "k"); for (const [x, y] of [[6, 16], [54, 26], [22, 13]]) for (let i = 0; i < 5; i++) p.put(x + i, y + 4 - i, "Q"); // Spiegelungen
  return p.rows;
}
const guestImage = kind => toImage(paintGuest(kind), { colors: { ...COLORS, ...(kind === "du" ? heroColors : null) } });
