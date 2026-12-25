// FIGUR UND GEGENSTÄNDE
const HERO_ART = {
  downStand: [
    "................",
    ".....kkkkkk.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khshsshshk...",
    "...kskssssksk...",
    "...kskssssksk...",
    "....kssssssk....",
    "...krrrrrrrrk...",
    "..kbbrrbbbbbbk..",
    "..ksbrrbbbbbsk..",
    "...kbbbbbbbbk...",
    "...kbbbbbbbbk...",
    "...knnkkkknnk...",
    "....kk....kk....",
  ],
  downWalk: [
    "................",
    ".....kkkkkk.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khshsshshk...",
    "...kskssssksk...",
    "...kskssssksk...",
    "....kssssssk....",
    "...krrrrrrrrk...",
    "...kbrrbbbbbbk..",
    "..ksbrrbbbbbsk..",
    "..ksbbbbbbbbk...",
    "...kbbbbbbnnk...",
    "...knnnkkkkk....",
    "....kkk.........",
  ],
  upStand: [
    "................",
    ".....kkkkkk.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "....khhhhhhk....",
    "...krrrrrrrrk...",
    "..kbbbbbrrbbbk..",
    "..ksbbbbrrbbsk..",
    "...kbbbbbrbbk...",
    "...kbbbbbbbbk...",
    "...knnkkkknnk...",
    "....kk....kk....",
  ],
  upWalk: [
    "................",
    ".....kkkkkk.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "....khhhhhhk....",
    "...krrrrrrrrk...",
    "...kbbbbrrbbbk..",
    "..ksbbbbrrbbsk..",
    "..ksbbbbbrbbk...",
    "...kbbbbbbnnk...",
    "...knnnkkkkk....",
    "....kkk.........",
  ],
  // Blick nach rechts. Links wird automatisch gespiegelt.
  sideStand: [
    "................",
    ".....kkkkkk.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khhhhhsssk...",
    "...khhshssksk...",
    "...khhssssksk...",
    "....khsssssk....",
    "..rrrrrrrrrk....",
    ".rrkbbbbbbbk....",
    "...kbbssbbbk....",
    "...kbbssbbbk....",
    "...kbbbbbbbk....",
    "....knnnnnk.....",
    ".....kkkkkk.....",
  ],
  sideWalk: [
    "................",
    ".....kkkkkk.....",
    "....khhhhhhk....",
    "...khhhhhhhhk...",
    "...khhhhhhhhk...",
    "...khhhhhsssk...",
    "...khhshssksk...",
    "...khhssssksk...",
    ".rr.khsssssk....",
    "..rrrrrrrrrk....",
    "...kbbbbbbbk....",
    "...kbbbbssbk....",
    "...kbbbbssbk....",
    "..knbbbbbbbnk...",
    "..knnkkkkknnk...",
    "...kk.....kkk...",
  ],
};

// Licht und Schatten auf die Figur legen: rechts dunkler, Haare oben heller
const HERO_SHADES = { h: "i", s: "S", r: "R", b: "B" };
function shadeHero(rows) {
  return rows.map((row, y) => [...row].map((key, x) => {
    if (key === "h" && y < 4 && x > 4 && x < 9) return "H";
    const nearEdge = row[x + 1] === "k" || (row[x + 2] === "k" && key !== "s");
    return HERO_SHADES[key] && x > 7 && nearEdge ? HERO_SHADES[key] : key;
  }));
}

// Vorlagen: liegender Stamm und Barren
const LOG_ART = [
  "................", "................", "...kkkkkkkkk....", "..kMccccccckkk..", ".kMccCcccckeeek.", ".kccccccCckeeEEk", ".kcCCccCCckeEeEk", ".kCCCCCCCpkeEEek",
  ".kCpCCCpCpkeeeEk", "..kpppppppkkeek.", "...kkkkkkkkkkk..", "................", "................", "................", "................", "................"];
const BAR_ART = [
  "................", "................", "................", "................", "......kkkkkkkk..", ".....kMMMMMMck..", "....kMcccccckCk.", "...kMcccccckCCk.",
  "..kkkkkkkkkCCpk.", "..kccccccCkCpk..", "..kCCCCCCCkpk...", "..kpppppppkk....", "..kkkkkkkkk.....", "................", "................", "................"];
// Ein Brocken aus kantigen Bruchflächen. "ore" ist der Anteil der Flächen, die schon reines Erz sind (0 bis 1).
function paintBoulder(width, height, salt, ore, moss = 0) {
  const p = new Painter(width + 2, height + 2, salt), rx = width / 2, ry = height / 2, r = (i, n) => mix(i, salt, n);
  const corners = 8, shape = [];
  for (let i = 0; i < corners; i++) { // Umriss: unregelmäßiges Vieleck mit flachem Boden
    const angle = (i + 0.2 + r(i, 1) * 0.6) / corners * Math.PI * 2, reach = 0.92 + r(i, 2) * 0.16;
    shape.push([1 + rx + Math.cos(angle) * rx * reach, 1 + Math.min(height, ry + Math.sin(angle) * ry * reach * (Math.sin(angle) > 0 ? 1.3 : 1.06))]);
  }
  const lines = height < 14 ? 2 : 3, facets = [];
  for (let j = 0; j < lines; j++) for (let i = 0; i < 3; i++) {
    const n = j * 3 + i, x = (i + 0.1 + r(n, 3) * 0.8) / 3, y = (j + 0.1 + r(n, 4) * 0.8) / lines;
    const light = 0.5 - y * 1.1 - (x - 0.5) * 0.9 + (r(n, 5) - 0.5) * 0.5;
    facets.push({ x: x * width + 1, y: y * height + 1, level: light > 0.42 ? 0 : light > -0.05 ? 1 : light > -0.5 ? 2 : 3, order: r(n, 6) });
  }
  [...facets].sort((a, b) => a.order - b.order).forEach((facet, i) => { facet.ore = i < Math.round(facets.length * ore); });
  const wide = width + 4, nearest = []; // zu jedem Pixel die nächste Fläche, mit einem Pixel Rand
  for (let y = -1; y < height + 3; y++) for (let x = -1; x < width + 3; x++)
    nearest.push(facets.reduce((best, f) => (f.x - x - 0.5) ** 2 + (f.y - y - 0.5) ** 2 < (best.x - x - 0.5) ** 2 + (best.y - y - 0.5) ** 2 ? f : best));
  p.poly(shape, (x, y) => {
    const at = (y + 1) * wide + x + 1, facet = nearest[at];
    let level = facet.level;
    if (nearest[at - 1] !== facet || nearest[at - wide] !== facet) level--;      // helle Kante oben links
    else if (nearest[at + 1] !== facet || nearest[at + wide] !== facet) level++; // dunkle Kante unten rechts
    else if (mix(x, y, salt) < 0.05) level++;
    level = Math.max(0, Math.min(3, level));
    if (moss && y < 2 + ry * 0.9 && mix(x >> 1, y >> 1, salt + 9) < moss * (1.3 - y / ry)) return level > 1 ? "d" : "m";
    return (facet.ore ? "McCp" : "JqQW")[level];
  });
  return p.outline();
}
function paintLump(salt, ore) { // kleiner Brocken als 16 x 16 Symbol
  const p = new Painter(16, 16);
  p.stamp(paintBoulder(12, 10, salt, ore), 1, 2);
  return p.rows;
}

// Äxte und Spitzhacken: Stiel schräg nach rechts oben, der Kopf besteht aus Vielecken.
// Deren Punkte stehen als [Abstand vom Griffende, seitlich davon], bei etwa 12 endet der Stiel.
// level = Stufe für Bäume und Gestein, power = Schaden pro Schlag
const HANDLES = { lindrel: ["t", "T", "U"], eldgrey: ["4", "5", "6"], greyred: ["o", "O", "P"], aurgrey: ["u", "v", "X"] };
const TOOLS = {
  zweigbeisser: { name: "Zweigbeißer", text: "Axt aus Stöcken. Fällt Lindrel, aber langsam.", tool: "axe", level: 1, power: 1,
    handle: "lindrel", tones: TONES.wood, wrap: ["l", "d"], heads: [[[8.8, 0], [12.8, 0], [14.4, 4.4], [11.4, 6.2], [7.2, 5.6]]] },
  kieselzahn: { name: "Kieselzahn", text: "Axt aus Stein. Fällt Lindrel doppelt so schnell.", tool: "axe", level: 2, power: 2,
    handle: "lindrel", tones: TONES.stone, wrap: ["y", "Y"], heads: [[[8.4, -1.4], [13.4, -2.2], [14.2, 2.6], [11.6, 6.6], [7.8, 4.8]]] },
  eldspalter: { name: "Eldspalter", text: "Axt aus Mooskupfer. Fällt auch Eldgrey.", tool: "axe", level: 3, power: 3.5,
    handle: "lindrel", tones: TONES.mooskupfer, wrap: ["m", "d"], heads: [[[10, 0], [13, 0], [14.6, 4.6], [13.4, 6.4], [9.6, 7], [6, 6.6], [9.2, 2.8]]] },
  rotreisser: { name: "Rotreißer", text: "Axt aus Greyeisen. Fällt auch Greyred.", tool: "axe", level: 4, power: 6,
    handle: "eldgrey", tones: TONES.greyeisen, wrap: ["r", "R"], heads: [[[9.8, 0], [13.2, 0], [14.8, 4.4], [13.4, 6.2], [10, 7], [6, 7.2], [8.8, 3]], [[10.2, 0], [13, 0], [13.2, -5.4]]] },
  aurbrecher: { name: "Aurbrecher", text: "Axt aus Blutstein. Fällt auch Aurgrey.", tool: "axe", level: 5, power: 10,
    handle: "greyred", tones: TONES.blutstein, wrap: ["g", "G"], heads: [[[9.8, 0], [13.4, 0], [14.6, 4.2], [12.8, 6.4], [9.4, 6], [6.4, 6.6], [8.8, 2.8]], [[9.8, 0], [13.4, 0], [15.4, -3.8], [12, -5], [9.6, -4.6], [7, -5.8], [8.8, -2.6]]] },
  seelenfaeller: { name: "Seelenfäller", text: "Axt aus Aurit. Fällt alles mit wenigen Schlägen.", tool: "axe", level: 6, power: 20,
    handle: "aurgrey", tones: TONES.aurit, wrap: ["8", "9"], eye: true, heads: [[[9.4, 0], [13.8, 0], [16, 3.4], [14.4, 6], [10.4, 6.8], [6, 5.8], [8.8, 3]], [[9.4, 0], [13.8, 0], [15.8, -3.6], [13.6, -6], [10, -6.6], [6.4, -5.4], [8.8, -3]]] },
  kieselpicke: { name: "Kieselpicke", text: "Spitzhacke aus Stein. Bricht Felsen und Mooskupfer.", tool: "pick", level: 2, power: 1,
    handle: "lindrel", tones: TONES.stone, wrap: ["y", "Y"], heads: [[[13.8, 0], [13.4, 3], [10.4, 6.4], [10.6, 2], [10.6, -2], [10.8, -6.2], [13.4, -3]]] },
  grubenzahn: { name: "Grubenzahn", text: "Spitzhacke aus Mooskupfer. Bricht auch Greyeisen.", tool: "pick", level: 3, power: 2,
    handle: "lindrel", tones: TONES.mooskupfer, wrap: ["m", "d"], heads: [[[13.8, -1], [13.6, 2.6], [11.6, 5.4], [7.6, 6.8], [10, 3.6], [10.8, 0]], [[14.2, 0], [10.4, 0], [10.2, -4.4], [14.2, -4.4]]] },
  greydorn: { name: "Greydorn", text: "Spitzhacke aus Greyeisen. Bricht auch Blutstein.", tool: "pick", level: 4, power: 4,
    handle: "eldgrey", tones: TONES.greyeisen, wrap: ["r", "R"], heads: [[[14, 0], [13.4, 3.4], [11.2, 5.8], [7.4, 7.2], [10, 4], [11, 1.4], [11, -1.4], [10, -4], [7.4, -7.2], [11.2, -5.8], [13.4, -3.4]]] },
  blutdorn: { name: "Blutdorn", text: "Spitzhacke aus Blutstein. Bricht auch Aurit.", tool: "pick", level: 5, power: 7,
    handle: "greyred", tones: TONES.blutstein, wrap: ["g", "G"], heads: [[[14.6, 0], [13.6, 2], [14.6, 3.4], [12, 5], [11.8, 6.6], [7.6, 7.2], [9.6, 4], [10.6, 1.4], [10.6, -1.4], [9.6, -4], [7.6, -7.2], [11.8, -6.6], [12, -5], [14.6, -3.4], [13.6, -2]]] },
  seelendorn: { name: "Seelendorn", text: "Spitzhacke aus Aurit. Bricht alles mit wenigen Schlägen.", tool: "pick", level: 6, power: 15,
    handle: "aurgrey", tones: TONES.aurit, wrap: ["8", "9"], eye: true, heads: [[[15.4, 0], [13.8, 2.6], [13.4, 4.6], [11, 6.6], [6.4, 7.6], [9.2, 4.6], [10.2, 1.6], [10.2, -1.6], [9.2, -4.6], [6.4, -7.6], [11, -6.6], [13.4, -4.6], [13.8, -2.6]]] },
  // Schwerter: kurzer Griff, lange Klinge. guard = Farben der Parierstange
  dornstecher: { name: "Dornstecher", text: "Ein spitzer Ast voller Dornen. Immer noch besser als nichts.", tool: "sword", level: 1, power: 2,
    handle: "lindrel", tones: TONES.wood, wrap: ["l", "d"], guard: ["l", "d"], heads: [[[4, 1.2], [7, 1.4], [8, 3.2], [9, 1.3], [12, 1.2], [13, 2.7], [14, 1], [17.4, 0], [14, -1], [11.4, -1.2], [10.4, -3.1], [9.4, -1.3], [4, -1.2]]] },
  splitterzunge: { name: "Splitterzunge", text: "Schwert aus Stein, krumm und schartig. Tut trotzdem weh.", tool: "sword", level: 2, power: 3.5,
    handle: "lindrel", tones: TONES.stone, wrap: ["y", "Y"], guard: ["y", "Y"], heads: [[[4, 1.7], [7, 2.6], [9, 1.8], [12, 2.4], [14.5, 1.3], [17.6, -0.4], [14, -1.5], [11, -2.3], [8.6, -1.6], [6, -2.4], [4, -1.5]]] },
  moosklaue: { name: "Moosklaue", text: "Schwert aus Mooskupfer, krumm wie eine Kralle.", tool: "sword", level: 3, power: 6,
    handle: "lindrel", tones: TONES.mooskupfer, wrap: ["m", "d"], guard: ["m", "d"], heads: [[[4, 1.6], [8, 2.9], [12, 2.9], [15.4, 1.2], [17.8, -3], [14.6, -1.6], [11, -0.7], [8, -0.9], [4, -1.6]], [[6, -0.8], [9.4, -4], [9.4, -0.8]]] },
  greybiss: { name: "Greybiss", text: "Schwert aus Greyeisen. Eine Seite ist gezackt wie eine Säge.", tool: "sword", level: 4, power: 10,
    handle: "eldgrey", tones: TONES.greyeisen, wrap: ["r", "R"], guard: ["4", "6"], heads: [[[4, 2.2], [14.6, 2.3], [18, 0], [15.4, -2.1], [14, -1.5], [13, -3.2], [12, -1.5], [11, -3.2], [10, -1.5], [9, -3.2], [8, -1.5], [7, -3.2], [6, -1.6], [4, -2.1]]] },
  bluttrinker: { name: "Bluttrinker", text: "Schwert aus Blutstein. Jeder Treffer gibt dir etwas Leben zurück.", tool: "sword", level: 5, power: 16,
    handle: "greyred", tones: TONES.blutstein, wrap: ["g", "G"], guard: ["g", "G"], heads: [[[4, 2.3], [6, 3], [8, 1.9], [10, 3], [12, 1.9], [14, 2.6], [18.4, 0], [14, -2.6], [12, -1.9], [10, -3], [8, -1.9], [6, -3], [4, -2.3]]] },
  seelenschnitter: { name: "Seelenschnitter", text: "Schwert aus Aurit. Ein besseres gibt es nicht.", tool: "sword", level: 6, power: 26,
    handle: "aurgrey", tones: TONES.aurit, wrap: ["8", "9"], guard: ["8", "9"], heads: [[[4, 1.9], [10, 2.2], [12.4, 3.4], [13.6, 5.8], [16.4, 3.9], [18.2, 0], [15.8, -2.4], [10, -2.2], [4, -1.9]]] },
};
function bladeTone(u, v, reach) { // Klinge: helle Schneide, dunkle Rille in der Mitte
  const out = Math.abs(v) / reach;
  return out > 0.62 ? v < 0 ? "M" : "C" : Math.abs(v) < 0.7 && u < 13 ? "p" : v < 0 ? "c" : "C";
}
const HANDLE_LENGTH = { sword: 4.2 };
function paintTool({ handle, tones, wrap, heads, eye, tool, guard }) {
  const p = new Painter(16, 16), [light, mid, dark] = HANDLES[handle];
  const at = ([u, v]) => [1.6 + u * 0.7 + v * 0.64, 14.4 - u * 0.7 + v * 0.64];
  if (tool === "sword") {
    for (let i = 0; i < 4; i++) { p.put(1 + i, 14 - i, light); p.put(2 + i, 14 - i, i % 2 ? dark : mid); }
    for (const head of heads) p.poly(head.map(at), (x, y) => {
      const right = x - 1.1, up = 13.9 - y; return bladeTone((right + up) / 1.4, (right - up) / 1.28, Math.max(...head.map(point => Math.abs(point[1]))));
    });
    p.poly([[3.4, 3.8], [5, 3.8], [5, -3.8], [3.4, -3.8]].map(at), (x, y) => (x + y) % 2 ? guard[0] : guard[1]);
    return p.outline().rows;
  }
  for (let i = 0; i < 10; i++) { p.put(2 + i, 13 - i, light); p.put(3 + i, 13 - i, i % 3 === 1 ? dark : mid); }
  for (const head of heads) {
    const reach = Math.max(...head.map(point => Math.abs(point[1])));
    p.poly(head.map(at), (x, y) => { // Schneide hell, zum Stiel hin dunkler
      const right = x - 1.1, up = 13.9 - y, side = Math.abs(right - up) / 1.28 / reach;
      return side > 0.82 ? "M" : side > 0.5 ? "c" : side > 0.24 || Math.floor((right + up) * 5) % 3 ? "C" : "p";
    });
  }
  const tied = tones === TONES.wood || tones === TONES.stone; // einfache Köpfe sind festgebunden
  for (const [u, key] of tied ? [[9.6, 0], [10.6, 1], [11.6, 0], [12.6, 1]] : [[7.6, 0], [8.4, 1]]) {
    const [x, y] = at([u, 0]).map(Math.floor);
    p.put(x, y, wrap[key]); p.put(x + 1, y, wrap[key]);
  }
  p.outline();
  if (eye) { const [x, y] = at([11.6, 0]).map(Math.floor); p.rect(x - 1, y - 1, 4, 3, "k"); p.put(x, y, "8"); p.put(x + 1, y, "w"); }
  return p.rows;
}

// Dasselbe Werkzeug in der Hand, in jeder Lage. "along" ist die Richtung des Stiels, "side" die der Schneide,
// beides so, wie man es auf dem Bildschirm sieht. Der Griff liegt genau in der Bildmitte.
const HELD_SIZE = 46;
function paintHeld(tool, along, side) {
  const p = new Painter(HELD_SIZE, HELD_SIZE), middle = HELD_SIZE / 2, isSword = tool.tool === "sword", grip = isSword ? 1.6 : 2.5, [light, mid, dark] = HANDLES[tool.handle];
  const at = ([u, v]) => [middle + (u - grip) * along[0] + v * side[0], middle + (u - grip) * along[1] + v * side[1]];
  const flat = Math.abs(along[0]) > Math.abs(along[1]), end = HANDLE_LENGTH[tool.tool] ?? 12.5;
  for (let u = 0; u <= end; u += 0.35) {
    const [x, y] = at([u, 0]).map(Math.floor);
    p.put(x, y, light); p.put(flat ? x : x + 1, flat ? y + 1 : y, Math.floor(u) % 3 === 1 ? dark : mid);
  }
  const turn = along[0] * side[1] - along[1] * side[0]; // nahe 0: man schaut genau auf die Kante
  for (const head of tool.heads) {
    const reach = Math.max(...head.map(point => Math.abs(point[1]))), points = head.map(at);
    points.forEach(([x, y], i) => { const [bx, by] = points[(i + 1) % points.length]; p.line(x - 0.5, y - 0.5, bx - 0.5, by - 0.5, "C"); });
    p.poly(points, (x, y) => {
      if (isSword) {
        const px = x + 0.5 - middle, py = y + 0.5 - middle;
        return Math.abs(turn) < 0.2 ? "c" : bladeTone((px * side[1] - py * side[0]) / turn + grip, (py * along[0] - px * along[1]) / turn, reach);
      }
      const away = Math.abs(turn) < 0.2 ? 0.7 : Math.abs(along[0] * (y + 0.5 - middle) - along[1] * (x + 0.5 - middle)) / Math.abs(turn) / reach;
      return away > 0.82 ? "M" : away > 0.5 ? "c" : away > 0.24 || (x + y) % 3 ? "C" : "p";
    });
  }
  if (isSword) for (let v = -3.4; v <= 3.4; v += 0.4) { const [x, y] = at([4.2, v]); p.put(x - 0.5, y - 0.5, tool.guard[v < 0 ? 0 : 1]); }
  return p.outline().rows;
}

// Feuer in vier Bildern, für Fackeln und alles, was brennt
const FLAMES = [
  ["...r...", "...Z...", "..ZzZ..", ".rZzZr.", ".ZzwzZ.", ".ZzwzZ.", "..zwz.."],
  ["..r....", "..Zr...", "..zZ...", ".ZzzZ..", ".ZwzZr.", ".ZzwzZ.", "..zwz.."],
  ["....r..", "...Zr..", "..Zz...", ".rZzZ..", ".ZzwzZ.", ".ZzwzZ.", "..zwz.."],
  ["...r...", "..rZ...", "...zZ..", "..ZzzZ.", ".rZzwZ.", ".ZzwzZ.", "..zwz.."]];
function paintTorch(frame, length, planted) { // Fackel, unten steckt sie im Boden oder in der Hand. frame null = aus
  const p = new Painter(planted ? 13 : 9, length + 9), x = p.width >> 1, top = 7;
  p.rect(x - 1, top, 2, length, (i, j) => i ? "T" : "t"); p.rect(x - 1, top, 3, 2, (i, j) => j ? "U" : "Y");
  p.outline();
  if (frame !== null) FLAMES[frame].forEach((row, j) => [...row].forEach((key, i) => { if (key !== ".") p.put(x - 3 + i, j, key); }));
  if (planted) { for (const [dx, dy, key] of [[-4, 0, "Q"], [-3, 0, "q"], [-2, -1, "q"], [2, -1, "Q"], [3, 0, "q"], [-1, 1, "W"], [0, 1, "Q"], [1, 1, "W"]]) p.put(x + dx, length + top - 1 + dy, key); p.shadow(x, length + top, 5, 1); }
  return p.rows;
}
function paintHandLamp(lit) {
  const p = new Painter(10, 14);
  p.rect(4, 1, 2, 1, "Q"); p.put(3, 2, "Q"); p.put(6, 2, "Q"); p.rect(2, 3, 6, 2, (i, j) => j ? "Q" : "J");
  p.rect(2, 5, 6, 5, (i, j) => i === 0 || i === 5 ? "W" : !lit ? (i + j) % 3 ? "W" : "Q" : j === 4 || j === 0 ? "Z" : i === 1 || i === 4 ? "z" : "w"); p.rect(2, 10, 6, 2, (i, j) => j ? "W" : "Q");
  return p.outline().rows;
}
function iconOf(rows) { // Bild mittig auf 16 x 16
  const p = new Painter(16, 16); p.stamp({ rows: rows.map(row => [...row]) }, (16 - rows[0].length) >> 1, (16 - rows.length) >> 1); return p.rows;
}

const ITEMS = {
  fackel: { name: "Fackel", text: "Macht hell, bis sie abgebrannt ist. Tipp auf den Boden, um sie aufzustellen. Dort brennt sie für immer.", art: iconOf(paintTorch(0, 8)), place: "fackel" },
  laterne: { name: "Laterne", text: "Leuchtet weiter als eine Fackel und hält Regen aus. Ein Stück Kohle reicht für fünf Minuten.", art: iconOf(paintHandLamp(true)), stack: 1, place: "laterne" },
  stick: { name: "Stock", text: "Damit fängt alles an. Aus fünf Stück wird deine erste Axt.", art: [
    "............kk..", "...........kttk.", "..........kttk..", ".....kk..kttTk..", "....kttkkttTk...", ".....kTtttTk....",
    "......kttTk.....", ".....kttTk......", "....kttTkkk.....", "...kttTk.ktk....", "..kttTk...kk....", ".kttTk..........",
    ".kTTk...........", "..kk............", "................", "................"] },
  pebble: { name: "Stein", text: "Liegt gut in der Hand. Für Werkzeug und Öfen.", art: [
    "................", "................", "................", "......kkkk......", "....kkqqqqkk....", "...kqwqqqqqQk...",
    "..kqwqqqqqQQk...", "..kqqqqqqqQQWk..", ".kqqqqQqqqQQWk..", ".kqqqqqQQQQQWk..", ".kQqqqQQQQQWWk..", "..kQQQQQQWWWk...",
    "...kkkkkkkkk....", "................", "................", "................"] },
  mushroom: { name: "Glimmpilz", text: "Leuchtet ein bisschen. Roh liegt er schwer im Magen.", art: [
    "................", "................", ".....kkkkkk.....", "...kkzzZZZZkk...", "..kzzwzZZZZZZk..", "..kzzZZZwZZZfk..",
    ".kzZZZZZZZZZffk.", ".kZZwZZZZwZfffk.", "..kkkffffffkkk..", "....kkeeeEkk....", ".....keeeEk.....", ".....keeEEk.....",
    ".....keeeEk.....", "....keeeEEEk....", ".....kkkkkk.....", "................"] },
  lindrelholz: { name: "Lindrelholz", text: "Helles, weiches Holz. Gut für den Anfang.", art: LOG_ART, tones: TONES.lindrel },
  eldgreyholz: { name: "Eldgreyholz", text: "Graues Holz, schwer wie Stein. Gibt feste Wände.", art: LOG_ART, tones: TONES.eldgrey },
  greyredholz: { name: "Greyredholz", text: "Rotes Holz. Das Harz geht nie wieder aus der Hose raus.", art: LOG_ART, tones: TONES.greyred },
  aurgreyholz: { name: "Aurgreyholz", text: "Schwarz mit goldenem Kern. Das beste Holz, das es gibt.", art: LOG_ART, tones: TONES.aurgrey },
  kohle: { name: "Kohle", text: "Brennstoff für Öfen, Fackeln und Laternen.", art: paintLump(5, 1), tones: TONES.coal },
  mooskupfererz: { name: "Mooskupfererz", text: "Rot mit grünem Belag. Muss in den Ofen.", art: paintLump(13, 0.7), tones: TONES.mooskupfer },
  greyeisenerz: { name: "Greyeisenerz", text: "Bläulich und ganz schön schwer. Muss in den Ofen.", art: paintLump(12, 0.7), tones: TONES.greyeisen },
  blutsteinerz: { name: "Blutsteinerz", text: "Fühlt sich immer ein bisschen feucht an. Muss in den Ofen.", art: paintLump(14, 0.7), tones: TONES.blutstein },
  auriterz: { name: "Auriterz", text: "Summt leise vor sich hin. Muss in den Ofen.", art: paintLump(18, 0.7), tones: TONES.aurit },
  mooskupferbarren: { name: "Mooskupferbarren", text: "Für Eldspalter und Grubenzahn.", art: BAR_ART, tones: TONES.mooskupfer },
  greyeisenbarren: { name: "Greyeisenbarren", text: "Für Rotreißer und Greydorn.", art: BAR_ART, tones: TONES.greyeisen },
  blutsteinbarren: { name: "Blutsteinbarren", text: "Für den Ritualaltar, Aurbrecher und Blutdorn.", art: BAR_ART, tones: TONES.blutstein },
  auritbarren: { name: "Auritbarren", text: "Für Seelenfäller und Seelendorn.", art: BAR_ART, tones: TONES.aurit },
};
for (const [id, tool] of Object.entries(TOOLS)) ITEMS[id] = { ...tool, stack: 1, art: paintTool(tool) };

// Symbole für Knöpfe und Stationen
const ICONS = {
  house: [
    "................", ".......kk.......", "......krRk......", ".....krrRRk.....", "....krrrRRRk....", "...krrrrRRRRk...", "..krrrrrRRRRRk..", ".kkkkkkkkkkkkkk.",
    "..keeeeeeeeEEk..", "..kezZekkkeEEk..", "..keZZektTkEEk..", "..keeeektTkEEk..", "..keeeektTkEEk..", "..kQQQQkkkkQQk..", "...kkkkkkkkkk...", "................"],
  book: [
    "................", "..kkkkkkkkkkk...", ".krrrrrrrrrrRk..", ".krRRRRRRRRRRk..", ".krRkkkkkkkRRk..", ".krRkzzzzzkRRk..", ".krRkkkkkkkRRk..", ".krRRRRzRRRRRk..",
    ".krRRRzkzRRRRk..", ".krRRRRzRRRRRk..", ".krRRRRRRRRRRk..", ".krrrrrrrrrrRk..", ".kweeweewewekk..", ".keweewewewwek..", "..kkkkkkkkkkkk..", "................"],
  hammer: paintTool({ handle: "lindrel", tones: TONES.stone, wrap: ["T", "T"], heads: [[[9.6, -4.8], [14.4, -4.8], [14.4, 4.4], [9.6, 4.4]]] }),
  hand: [
    "................", "......kk.kk.....", ".....kssksSk....", "...kkkssksSkkk..", "..kskkssksSksSk.", "..kskkssksSksSk.", "..ksskssssSksSk.", "...kssssssssSSk.",
    "...kssssssssSSk.", "....ksssssssSSk.", "....kssssssSSk..", ".....krrrrRRk...", ".....krrrrRRk...", ".....kbbbbBBk...", "......kkkkkk....", "................"],
  cancel: [
    "................", "................", "...kk......kk...", "..krrk....krRk..", "..krrrk..krrRk..", "...krrrkkrrRk...", "....krrrrrRk....", ".....krrrRk.....",
    ".....krrrRk.....", "....krrrrrRk....", "...krrRkkrrRk...", "..krrRk..krrRk..", "..krRk....krRk..", "...kk......kk...", "................", "................"],
  werkbank: [
    "................", "..........kkk...", "..........kJQk..", "..kkkk..kkkJQk..", ".kJJJJkkTTTQQk..", "kkkkkkkkkkkkkkkk", "kyyYyyyYyyyYyyYk", "kYttYtttYttYttTk",
    "kTTTTTTTTTTTTTUk", "kkkkkkkkkkkkkkkk", ".ktTk......ktUk.", ".ktTkkkkkkkktUk.", ".ktTkTTTTTTktUk.", ".ktTkkkkkkkktUk.", ".kkkk......kkkk.", "................"],
  schmelzofen: [
    "......kkkkk.....", "......kJqQk.....", "......kqqWk.....", "....kkkkkkkkk...", "...kJqqWqqQWk...", "..kJqqqWqqqQWk..", "..kWWWWWWWWWWk..", ".kJqWkkkkkkqQWk.",
    ".kqqkkrZZrkkQWk.", ".kWWkrZzzZrkWWk.", ".kJqkZzzzzZkqQk.", ".kqqkZzwwzZkQWk.", ".kWWkzwwwwzkWWk.", ".kkkkkkkkkkkkkk.", "................", "................"],
  harzofen: [
    "................", "....kkkkkkkk....", "...kZzZZzZZfk...", "...k6Z66Z6XXk...", "....kZkkZkkk....", "...koOPoOPoOk...", "...k44144145k...", "..kPPPPPPPPPPk..",
    "..koOkkkkkkOOk..", "..kOPkrZZrkPOk..", "..kPokZzzZkOPk..", "..koOkzwwzkOOk..", "..k44kwwwwk45k..", "..kkkkkkkkkkkk..", "................", "................"],
  ritualaltar: [
    ".......kk.......", "......kwgk......", ".kk..kwgGfk..kk.", "kzZk.kg88Gk.kzZk", ".kk...kGfk...kk.", ".kwk...kk...kwk.", ".kwkkkkkkkkkkwk.", "k4444GrrrRG4445k",
    "kvGvGGrrrRGvGvXk", "kkkkkGrggRGkkkkk", "..kuvGgrrgGvXk..", "..kuvGrggRGvXk..", "..kuvvGRRGvvXk..", ".kuuvvvvvvvvXXk.", ".kkkkkkkkkkkkkk.", "................"],
};
