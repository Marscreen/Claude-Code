// ZUHAUSE MALEN: Kiste, Bett, Lagerfeuer, Vogelscheuche, Pflanzen, Hühner und der Hund
function paintChest(open) {
  const p = new Painter(18, 22, 4), y = 9, wood = (i, j) => j % 4 === 3 ? "U" : i < 5 ? "t" : i > 11 ? "U" : "T";
  p.rect(1, y + 2, 16, 10, wood); for (const x of [2, 14]) p.rect(x, y + 2, 2, 10, i => i ? "Q" : "q");
  if (open) { p.rect(1, 1, 16, 7, (i, j) => j === 0 ? "t" : j < 5 ? "U" : "T"); p.rect(2, y - 1, 14, 3, "k"); for (const x of [2, 14]) p.rect(x, 1, 2, 7, i => i ? "Q" : "q"); }
  else { p.rect(1, y - 3, 16, 5, (i, j) => j === 0 ? "H" : j === 4 ? "U" : i > 12 ? "T" : "t"); p.put(1, y - 3, "."); p.put(16, y - 3, "."); for (const x of [2, 14]) p.rect(x, y - 3, 2, 5, i => i ? "q" : "J"); p.rect(8, y, 3, 4, (i, j) => j === 0 ? "z" : i === 1 && j === 2 ? "k" : "G"); }
  return p.outline().shadow(9, 20, 8, 1).rows;
}
function paintBed(used) { // used = jemand liegt darin
  const p = new Painter(18, 31, 6);
  p.rect(1, 1, 16, 6, (x, y) => y === 0 ? "H" : x === 0 || x === 15 ? "T" : x % 5 === 4 ? "U" : "t"); p.rect(1, 7, 16, 21, x => x < 1 || x > 14 ? "U" : "T");
  p.rect(2, 7, 14, 6, (x, y) => y === 0 ? "w" : y > 4 ? "E" : (x + y) % 7 === 0 ? "e" : "w"); p.rect(4, 8, 10, 4, (x, y) => y === 3 ? "e" : "0");
  p.rect(2, 13, 14, 12, (x, y) => y < 2 ? y ? "7" : "e" : x > 11 || (x + (y >> 1)) % 6 === 5 ? "R" : "r"); p.line(5, 17, 6, 23, "R"); p.rect(1, 25, 16, 4, (x, y) => y === 0 ? "H" : y === 3 ? "U" : x % 5 === 4 ? "U" : "T");
  if (used) { p.rect(5, 5, 8, 7, (x, y) => y < 3 ? "h" : x === 0 || x === 7 ? "h" : "s"); p.rect(6, 9, 2, 1, "i"); p.rect(10, 9, 2, 1, "i"); }
  return p.outline().rows;
}
function paintCampfire(frame) {
  const p = new Painter(24, 27, 7), sway = [0, 1, 0, -1][frame], tip = [2, 4, 1, 3][frame];
  p.shadow(12, 23, 11, 3);
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.3, x = 12 + Math.cos(a) * 9, y = 21 + Math.sin(a) * 3.6; if (Math.sin(a) < 0.2) ball(p, x, y, 2.3, 1.9, ["J", "q", "Q"]); }
  bone(p, 5, 22, 17, 18, 3, 3, ["t", "T", "U"]); bone(p, 19, 22, 8, 18, 3, 3, ["T", "U", "U"]); p.put(17, 17, "e"); p.put(8, 17, "e");
  p.poly([[6, 20], [7.5, 13], [9.5 + sway, 15], [11 + sway * 2, tip + 1], [13.5 + sway, 11], [15.5 - sway, 8 + tip], [17, 14], [18, 20], [12, 22]], "r");
  p.poly([[7.5, 20], [9, 15], [10.5 + sway, 16], [12 + sway, tip + 5], [14, 13], [16, 15], [16.5, 20], [12, 22]], "Z"); p.poly([[9.5, 20], [11, 15.5], [12 + sway, tip + 10], [14, 16], [15, 20], [12, 21.5]], "z"); p.rect(11, 18, 3, 3, "w");
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + 0.3, x = 12 + Math.cos(a) * 9, y = 21 + Math.sin(a) * 3.6; if (Math.sin(a) >= 0.2) ball(p, x, y, 2.3, 1.9, ["J", "q", "Q"]); }
  return p.outline().rows;
}
function paintScarecrow(look) { // look 0 bis 3: Sie steht jedes Mal ein wenig anders da
  const p = new Painter(28, 38, look + 3), tilt = [0, 1, -1, 0][look], arms = [[2, 13, 26, 13], [2, 10, 26, 15], [2, 16, 25, 10], [5, 21, 26, 12]][look];
  p.shadow(14, 36, 6, 1); bone(p, 14, 10, 14, 36, 2.4, 2.4, ["t", "T", "U"]); bone(p, 14, 14, arms[0], arms[1], 2.4, 2, ["t", "T", "U"]); bone(p, 14, 14, arms[2], arms[3], 2.4, 2, ["t", "T", "U"]);
  p.poly([[9, 13], [19, 13], [21, 28], [18, 26], [16, 30], [13, 27], [10, 30], [7, 27]], (x, y) => x < 11 ? "B" : (x + y * 3) % 11 === 0 ? "e" : y > 24 && (x + y) % 3 === 0 ? "n" : x > 17 ? "k" : "B"); p.line(14, 14, 14, 26, "k"); p.rect(10, 20, 3, 3, "R"); p.put(11, 21, "e");
  for (const [ax, ay, s] of [[arms[0], arms[1], -1], [arms[2], arms[3], 1]]) { bone(p, 14 + s * 4, 14, ax - s * 4, ay, 5, 4.4, ["B", "B", "k"]); for (const d of [-2, 0, 2]) p.line(ax - s * 3, ay, ax + s * (d ? 1 : 2), ay + d + 1, "y"); }
  const hx = 14 + tilt * 1.5; ball(p, hx, 8, 4.6, 5, ["y", "e", "E"], 0.4); p.rect(hx - 6, 4, 13, 1, "T"); p.poly([[hx - 4, 4], [hx - 2 + tilt, 0], [hx + 3 + tilt, 0.5], [hx + 4.5, 4]], x => x < hx ? "t" : "T"); p.rect(hx - 4, 3, 9, 1, "R");
  if (look === 1) { p.rect(hx - 1, 7, 2, 2, "k"); p.rect(hx + 3, 7, 1, 2, "k"); p.line(hx - 1, 11, hx + 3, 10, "k"); } else if (look === 2) { p.rect(hx - 4, 7, 1, 2, "k"); p.rect(hx, 7, 2, 2, "k"); p.line(hx - 3, 10, hx + 1, 11, "k"); } else { p.rect(hx - 3, 7, 2, 2, "k"); p.rect(hx + 1, 7, 2, 2, "k"); p.line(hx - 3, look === 3 ? 10 : 11, hx + 2, 11, "k"); for (const d of [-2, 0, 2]) p.put(hx + d, 10, "k"); if (look === 3) { p.put(hx - 2, 8, "8"); p.put(hx + 2, 8, "8"); } }
  return p.outline().rows;
}
function paintGrinser() { // Grinskürbis zum Aufstellen
  const p = new Painter(20, 19, 2);
  p.rect(9, 1, 2, 4, "l"); p.put(11, 1, "d"); ball(p, 10, 11, 8.4, 6, ["Z", "a", "A"], 0.1); for (const x of [5, 10, 15]) p.line(x, 7, x, 15, "A");
  p.poly([[4, 10], [6.5, 7.5], [8.5, 10.5]], "w"); p.poly([[12, 10.5], [14, 7.5], [16.5, 10]], "w"); p.rect(4, 12, 13, 3, (x, y) => y === 1 ? "w" : "z"); for (const x of [6, 10, 14]) { p.rect(x, 12, 1, 2, "V"); p.rect(x + 1, 14, 1, 1, "V"); }
  return p.outline().shadow(10, 17, 8, 1).rows;
}

// Pflanzen: fünf Sorten in fünf Stufen, die reife bewegt sich (frame)
const PLANTS = {
  auge: { crop: "augenruebe", grown: "Sie schaut dir nach." }, finger: { crop: "fingerwurz", grown: "Sie winkt." }, zahn: { crop: "zahnmais", grown: "Sie klappert leise." },
  kuerbis: { crop: "blutkuerbis", grown: "Er grinst." }, kohl: { crop: "fluesterkohl", grown: "Er sagt deinen Namen." },
};
function paintPlant(kind, stage, frame = 0) {
  const p = new Painter(20, 30, stage + 5), y = 25, s = frame ? 1 : 0;
  ball(p, 10, 26.5, stage ? 7 : 5.5, 2.4, ["n", "i", "U"], 0.8); for (const [x, j] of [[5, 26], [8, 27], [13, 26], [11, 28]]) p.put(x, j, "H");
  const leaf = (x0, y0, x1, y1, tone = "l") => { p.line(x0, y0, x1, y1, tone); p.put(x1, y1, "j"); };
  if (stage === 0) { p.rect(9, 23, 2, 2, "t"); return p.outline().rows; }
  if (stage === 1) { leaf(10, y, 10, 21); leaf(10, 22, 7, 20); leaf(10, 22, 13, 19); return p.outline().rows; }
  if (kind === "auge") {
    const big = stage - 1; for (const [dx, up] of [[-5, 9], [-2, 13], [2, 14], [5, 9]]) leaf(10, y - 2, 10 + dx * big / 3 + s, y - up * big / 3);
    if (stage > 2) { ball(p, 10, y - 2, stage === 3 ? 3.6 : 5.4, stage === 3 ? 3 : 4.4, ["w", "e", "E"], 0.1); p.rect(stage === 3 ? 7 : 5, y - (stage === 3 ? 5 : 7), stage === 3 ? 7 : 11, 1, "7"); }
    if (stage === 4) { p.rect(8, y - 4, 5, 4, "w"); p.rect(7, y - 5, 7, 1, "8"); }
  } else if (kind === "finger") {
    for (const [i, x, up] of [[0, 5, 9], [1, 8, 14], [2, 12, 13], [3, 15, 8]]) if (stage > 2 || i % 3) { const h = up * (stage - 1) / 3, bend = stage === 4 ? (i % 2 ? s : -s) * 2 : 0; bone(p, x, y, x + bend * 0.4 + (x - 10) * 0.15, y - h * 0.55, 3.2, 3, ["s", "S", "h"]); bone(p, x + bend * 0.4 + (x - 10) * 0.15, y - h * 0.55, x + bend + (x - 10) * 0.2, y - h, 3, 2.4, ["s", "S", "h"]); p.put(x + bend + (x - 10) * 0.2, y - h - 0.6, "7"); }
  } else if (kind === "zahn") {
    const h = [0, 0, 9, 16, 22][stage]; bone(p, 10, y, 10 + s, y - h, 2.4, 1.6, ["j", "l", "d"]); for (let n = 1; n < h / 5; n++) { const side = n % 2 ? 1 : -1; p.line(10, y - n * 5, 10 + side * 5, y - n * 5 - 3 + s, "l"); p.line(10 + side * 5, y - n * 5 - 3 + s, 10 + side * 7, y - n * 5, "d"); }
    if (stage > 2) for (const [dx, up] of stage === 3 ? [[2, 11]] : [[3, 15], [-3, 11]]) { ball(p, 10 + dx, y - up, 2.6, 4, ["l", "l", "d"]); if (stage === 4) { p.rect(9 + dx, y - up - 3, 3, 6, "9"); p.rect(9 + dx, y - up - 3 + s, 3, 2, "w"); p.rect(9 + dx, y - up + s, 3, 2, "e"); p.put(10 + dx, y - up - 2 + s, "J"); } }
  } else if (kind === "kuerbis") {
    p.line(4, y, 9, y - 3, "l"); p.line(16, y, 11, y - 4, "l"); leaf(4, y, 2, y - 4, "d"); leaf(16, y, 18, y - 5, "d"); p.rect(2, y - 5, 3, 2, "l"); p.rect(16, y - 6, 3, 2, "l");
    if (stage === 2) p.rect(9, y - 5, 2, 2, "z"); if (stage > 2) { const r = stage === 3 ? 4 : 7; ball(p, 10, y - r * 0.6, r, r * 0.78, ["Z", "a", "A"], 0.1); p.rect(9, y - r * 1.5, 2, 2, "l"); for (const dx of [-0.5, 0.5]) p.line(10 + dx * r, y - r, 10 + dx * r, y - 1, "A"); }
    if (stage === 4) { p.poly([[5, y - 5], [7, y - 7], [8.6, y - 4.6]], s ? "w" : "z"); p.poly([[12, y - 4.6], [13.4, y - 7], [15.4, y - 5]], s ? "w" : "z"); p.rect(6, y - 3, 9, 2, s ? "w" : "z"); for (const x of [7, 10, 13]) p.put(x, y - 3, "V"); }
  } else {
    const r = [0, 0, 3.4, 5.4, 7.4][stage] + (stage === 4 ? s * 0.5 : 0); ball(p, 10, y - r * 0.5, r, r * 0.8, ["j", "l", "d"], 0.7); p.line(10, y - r * 1.2, 10, y - r * 0.7, "0");
    if (stage > 2) { p.line(10 - r * 0.8, y - r * 0.8, 10 - r * 0.4, y - r * 0.5, "0"); p.line(10 + r * 0.8, y - r * 0.8, 10 + r * 0.4, y - r * 0.5, "1"); }
    if (stage === 4) { p.rect(7, y - 5, 6, 3 + s, "9"); p.rect(8, y - 4, 4, 1 + s, "k"); p.put(8, y - 5, "w"); p.put(11, y - 5, "w"); }
  }
  return p.outline().rows;
}

// Tiere, alle mit Blick nach rechts. "*" leuchtet im Dunkeln.
const HEN_ART = {
  stand: ["..........rr...", ".........krrk..", ".........kCCCk.", "k........kC*Cyy", "Ck......kcCCCk.", "CCkkkkkkcCCCk..", "kCCCCCCCCCCCk..", ".kCcCCcCCCCk...", ".kCCccCCcCCk...", "..kCCCCCCCk....", "...kkkkkkk.....", ".....y..y......", "....yy.yy......"],
  walk: ["..........rr...", ".........krrk..", ".........kCCCk.", "k........kC*Cyy", "Ck......kcCCCk.", "CCkkkkkkcCCCk..", "kCCCCCCCCCCCk..", ".kCcCCcCCCCk...", ".kCCccCCcCCk...", "..kCCCCCCCk....", "...kkkkkkk.....", "....y....y.....", "...yy....yy...."],
  peck: ["...............", "...............", "k..............", "Ck.............", "CCkkkkkkk......", "kCCCCCCCCkk....", ".kCcCCcCCCck...", ".kCCccCCcCCCrr.", "..kCCCCCCkCCCr.", "...kkkkkk.kC*k.", ".....y..y..kyk.", ".....y..y...y..", "....yy.yy......"],
  sit: ["...............", "..........rr...", ".........krrk..", ".........kCCCk.", "k........kC*Cyy", "Ck......kcCCCk.", "CCkkkkkkcCCCk..", "kCCCCCCCCCCCk..", "kCcCCcCCCCCCk..", "kCCccCCcCCCCk..", ".kCCCCCCCCCk...", "..kkkkkkkkk....", "..............."],
  stare: ["......rr.......", ".....krrk......", ".....kCCk......", "....k*CC*k.....", "....kCyyCk.....", "...kkCyyCkk....", "..kCCCCCCCCk...", ".kCcCCCCCCcCk..", ".kCCcCCCCcCCk..", "..kCCCCCCCCk...", "...kkkkkkkk....", ".....y..y......", "....yy..yy....."],
};
const CHICK_ART = {
  stand: [".....kkk.", "....kccCk", "....kc*Cy", "k..kccCk.", "ckkccccCk", ".kccCccCk", "..kCCCCk.", "...ykyk.."],
  walk: [".....kkk.", "....kccCk", "....kc*Cy", "k..kccCk.", "ckkccccCk", ".kccCccCk", "..kCCCCk.", "..y..ky.."],
  peck: [".........", ".........", "k........", "ckkkkkkk.", "kccccccCk", ".kccCc*Ck", "..kCCCCy.", "...ykyk.."],
};
const DOG_ART = {
  stand: ["...............kk..kk..", "...............kCkkCk..", "k..............kCCCCkk.", "Ck.............kC*CCCCk", "kCk...........kCCCCCCkk", ".kCk.........kcCCCCCk..", ".kCCkkkkkkkkkcCCrrkk...", "..kCCccCCCCCCCrrzrk....", "..kCCCCcccCCCCCrrCk....", "..kCCCCCCCCCCCCCCCk....", "..kCCCCCCCCCcCCCCCk....", "..kCCkkkkkkkkkCCCCk....", "..kCCk.......kCkkCk....", "..kCk........kCk.kCk...", "..kCk........kCk.kCk...", "..kCCk.......kCCkkCCk..", "...kk.........kk..kk..."],
  walkA: ["...............kk..kk..", "...............kCkkCk..", ".k.............kCCCCkk.", ".Ck............kC*CCCCk", ".kCk..........kCCCCCCkk", ".kCk.........kcCCCCCk..", ".kCCkkkkkkkkkcCCrrkk...", "..kCCccCCCCCCCrrzrk....", "..kCCCCcccCCCCCrrCk....", "..kCCCCCCCCCCCCCCCk....", "..kCCCCCCCCCcCCCCCk....", "..kCCkkkkkkkkkCCCCk....", ".kCCCk......kCkkCCk....", ".kCkkCk....kCk..kCCk...", "kCk..kCk..kCk....kkCk..", "kCCk.kCCk.kCCk....kCCk.", ".kk...kk...kk......kk.."],
  walkB: ["...............kk..kk..", "k..............kCkkCk..", "Ck.............kCCCCkk.", "kCk............kC*CCCCk", ".kCk..........kCCCCCCkk", ".kCk.........kcCCCCCk..", ".kCCkkkkkkkkkcCCrrkk...", "..kCCccCCCCCCCrrzrk....", "..kCCCCcccCCCCCrrCk....", "..kCCCCCCCCCCCCCCCk....", "..kCCCCCCCCCcCCCCCk....", "..kCCkkkkkkkkkCCCCk....", "..kCCCk......kCCCk.....", "...kCkCk......kCCk.....", "...kCkkCk.....kCkCk....", "...kCCkCCk....kCCkCk...", "....kk.kk......kk.k...."],
  sit: ["..........kk..kk.......", "..........kCkkCk.......", "..........kCCCCkk......", "..........kC*CCCCk.....", ".........kCCCCCCkk.....", ".........kcCCCCk.......", "........kcCCrrk........", ".......kcCCrrzk........", "......kcCCCCrrk........", ".....kcCCCCCCCk........", "....kcCCCCCCCCk........", "....kCCCcCCCCCk........", "...kCCCCCcCCkCk........", "...kCCCCCCkCkCk........", "k..kCCCCCCkCkCk........", "CkkCCCCCCCkCCkCk.......", ".kkkkkkkkkkkkkkk......."],
  growl: ["k......................", "Ck.....................", "kCk............kk.kk...", ".kCk..........kCkkCk...", ".kCCkkkkkkkkkkcCCCCkk..", "..kCCccCCCCCCCC*CCCCCk.", "..kCCCCcccCCCrrCCCCwkk.", "..kCCCCCCCCCCrrCCkwkwk.", "..kCCCCCCCCCCCrzCCCCk..", "..kCCkkkkkkkCCCCCkkk...", "..kCCk......kCkkCCk....", "..kCk.......kCk.kCk....", "..kCk.......kCk..kCk...", "..kCCk......kCCk.kCCk..", "...kk........kk...kk...", ".......................", "......................."],
  lie: [".......................", ".......................", ".......................", ".......................", ".......................", ".......................", ".......................", "...............kk.kk...", "..kkkkkkkkk...kCkkCk...", ".kCCccCCCCCkkkcCCCCkk..", "kCCCCCcccCCCCrrCkkCCCk.", "kCCCCCCCCCCCCrzCCCCCkk.", "kCCCCCCCCCCCCrCCCCCk...", "CkCCkkCCCCkkCCCCCkk....", "kCCCCkkkkkkCCCCCCk.....", ".kkkkk....kkkkkkk......", "......................."],
};
const BEAST_TONES = { huhn: { c: "#4a4458", C: "#2c2836", y: "#d8a050", "*": "#ff8060" }, hund: { c: "#4c4c60", C: "#2c2c3a", "*": "#ffe8a0" }, kueken: { c: "#5c5468", C: "#3c364a", y: "#d8a050", "*": "#ff8060" } };
Object.assign(ICONS, { // kleine Bilder fürs Baumenü
  kiste: icon16(p => { p.rect(2, 3, 12, 4, (x, y) => y === 0 ? "H" : x > 9 ? "T" : "t"); p.rect(1, 7, 14, 7, (x, y) => y % 3 === 2 ? "U" : x > 9 ? "U" : "T"); for (const x of [3, 11]) p.rect(x, 3, 2, 11, i => i ? "q" : "J"); p.rect(7, 6, 2, 3, "z"); p.put(7, 8, "G"); p.put(8, 8, "G"); }),
  bett: icon16(p => { p.rect(1, 2, 3, 12, x => x ? "T" : "t"); p.rect(3, 6, 12, 6, (x, y) => y === 0 ? "w" : x < 4 ? "w" : x > 9 ? "R" : "r"); p.rect(4, 5, 3, 2, "0"); p.rect(3, 11, 12, 2, "U"); p.rect(13, 7, 2, 7, "T"); }),
  lagerfeuer: icon16(p => { p.poly([[4, 11], [4.5, 6], [6.5, 8], [8, 1], [10.5, 6], [12, 5], [12, 11]], "r"); p.poly([[5.5, 11], [6.5, 8], [8, 4.5], [10, 8], [11, 11]], "Z"); p.poly([[7, 11], [8.4, 7.5], [9.8, 11]], "z"); p.line(3, 11, 13, 13, "t"); p.line(13, 11, 3, 13, "T"); for (const x of [1, 5, 9, 13]) p.rect(x, 13, 2, 2, "J"); }),
  vogelscheuche: icon16(p => { p.rect(7, 8, 2, 7, "T"); p.rect(1, 8, 14, 2, "t"); p.rect(5, 8, 6, 5, x => x > 3 ? "k" : "B"); p.rect(5, 3, 6, 5, x => x > 3 ? "E" : "y"); p.put(6, 5, "k"); p.put(9, 5, "k"); p.line(6, 7, 9, 7, "k"); p.rect(3, 2, 10, 1, "T"); p.rect(5, 0, 6, 2, "t"); p.put(1, 10, "y"); p.put(14, 10, "y"); }),
});
