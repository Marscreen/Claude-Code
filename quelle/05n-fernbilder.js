// BILDER FÜR DIE FERNE: Bögen, Pfeile, Knallschädel, Totengriff und Risse im Fels
// Ein Bogen läuft von Spitze (-1) zu Spitze (1). wide = halbe Länge, out = wie weit er sich wölbt, tip = was an den Enden wächst
const BOW_LOOKS = {
  krummast: { tones: TONES.lindrel, wrap: ["y", "Y"], string: "#d8ccb0", wide: 6, out: 5.6, tip: (p, x, y, side) => { p.put(x - 1, y, "l"); p.put(x - 1, y - 1, "j"); }, knots: [-0.55, 0.4] },
  greyheuler: { tones: TONES.eldgrey, wrap: ["6", "5"], string: "#c8d0d8", wide: 6.2, out: 6, tip: (p, x, y, side) => { p.put(x - 1, y, "1"); p.put(x - 2, y - side, "2"); }, holes: [-0.62, -0.38, 0.38, 0.62] },
  blutpfeifer: { tones: { M: "#e88880", c: "#b03c48", C: "#8c1f34", p: "#4c0c24" }, wrap: ["o", "O"], string: "#f0a0a8", wide: 6.4, out: 6.2, tip: (p, x, y, side) => { p.put(x - 1, y, "7"); p.put(x - 1, y + side, "8"); }, thorns: [-0.7, -0.42, 0.42, 0.7] },
  seelenrufer: { tones: { M: "#ffe88c", c: "#6c627c", C: "#4a4254", p: "#221d2a" }, wrap: ["g", "G"], string: "#ffe88c", wide: 6.4, out: 6.4, tip: (p, x, y, side) => { p.put(x - 1, y, "g"); p.put(x - 2, y - side, "G"); p.put(x - 1, y + side, "g"); }, bands: [-0.75, -0.45, 0.45, 0.75], eye: true },
};
function bowArt({ wrap, wide, out, tip, knots = [], holes = [], thorns = [], bands = [], eye }) { // steht im Bild, die Sehne ist links
  const p = new Painter(16, 16), spot = (s, more = 0) => { const a = s * 1.25, o = Math.max(0, Math.abs(s) - 0.84) * -7; return [3.6 + (Math.cos(a) - 0.315) * out * 1.46 + o + Math.cos(a) * more, 7.6 + Math.sin(a) * wide * 1.054 + Math.sin(a) * more]; };
  const [ax, ay] = spot(-1), [bx, by] = spot(1); p.line(ax, ay, bx, by, "1");
  for (let s = -1; s <= 1; s += 0.02) { const [x, y] = spot(s), [ox, oy] = spot(s, 1.1), t = Math.floor((s + 1) * 14) % 4; p.put(ox, oy, t === 1 ? "p" : "C"); p.put(x, y, t === 2 ? "M" : "c"); }
  for (const s of knots) p.put(...spot(s, 1.6), "p");
  for (const s of holes) p.put(...spot(s, 0.5), "k");
  for (const s of thorns) p.put(...spot(s, 2.3), "7");
  for (const s of bands) { p.put(...spot(s), "g"); p.put(...spot(s, 1.1), "G"); }
  for (let s = -0.16; s <= 0.17; s += 0.04) { p.put(...spot(s), wrap[0]); p.put(...spot(s, 1.1), wrap[1]); }
  tip(p, Math.round(ax), Math.round(ay), -1); tip(p, Math.round(bx), Math.round(by), 1); p.outline();
  if (eye) { const [x, y] = spot(0, 0.4).map(Math.round); p.rect(x - 1, y - 1, 3, 3, "k"); p.put(x, y, "8"); p.put(x - 1, y - 1, "w"); }
  return p.rows;
}
const ARROW_LOOKS = { // Spitze hell und dunkel, Federn, Schaft
  kieselpfeil: { head: ["#e0e0ea", "#8c8c9c"], wing: ["#b8a888", "#8c7c64"], shaft: ["#a87448", "#66412a"] },
  knochenpfeil: { head: ["#ffffff", "#c8bca0"], wing: ["#c8323f", "#8c1f34"], shaft: ["#e4dcc8", "#a89878"] },
  brandpfeil: { head: ["#ffd866", "#e8541c"], wing: ["#4a4656", "#2a2534"], shaft: ["#8a5c38", "#452a20"], fire: true },
};
function arrowArt({ head, wing, shaft, fire }) { // zwei Stück, schräg nebeneinander
  const p = new Painter(16, 16);
  for (const [dx, dy] of [[-2, -2], [2, 2]]) {
    p.line(3 + dx, 12 + dy, 11 + dx, 4 + dy, shaft[0]); p.line(4 + dx, 12 + dy, 12 + dx, 4 + dy, shaft[1]);
    p.poly([[10 + dx, 3 + dy], [14.6 + dx, 0.4 + dy], [12.4 + dx, 5.4 + dy]], (x, y) => x - dx + y - dy < 15 ? head[0] : head[1]);
    for (const n of [0, 2]) { p.put(2 + n + dx, 11 - n + dy, wing[0]); p.put(1 + n + dx, 11 - n + dy, wing[0]); p.put(4 + n + dx, 13 - n + dy, wing[1]); p.put(4 + n + dx, 14 - n + dy, wing[1]); }
  }
  p.outline(); if (fire) for (const [x, y, key] of [[13, 0, "z"], [14, 1, "Z"], [12, 1, "Z"], [11, 0, "Z"], [15, 3, "z"], [14, 4, "Z"], [10, 1, "#e8541c"]]) p.put(x, y, key);
  return p.rows;
}
function bombArt(lit = false) { // Schädel, vollgestopft bis unter die Decke
  const p = new Painter(16, 16, 3);
  p.line(9, 4, 11, 2, "t"); p.line(10, 4, 12, 2, "T");
  ball(p, 7, 8, 5.6, 5, ["w", "e", "E"], 0.2); p.rect(4, 12, 7, 3, (x, y) => y === 2 ? "E" : x % 2 ? "e" : "w"); p.rect(4, 13, 7, 1, (x) => x % 2 ? "k" : "w");
  p.rect(3, 7, 4, 4, "k"); p.rect(8, 7, 4, 4, "k"); p.rect(4, 8, 2, 2, lit ? "z" : "Z"); p.rect(9, 8, 2, 2, lit ? "z" : "Z"); p.put(4, 8, "#e8541c"); p.put(10, 9, "#e8541c"); p.put(7, 11, "k"); p.line(2, 5, 4, 3, "E");
  p.outline(); p.put(13, 1, "z"); p.put(12, 0, "Z"); p.put(14, 2, "Z"); p.put(14, 0, "#e8541c"); if (lit) { p.put(12, 1, "w"); p.put(13, 0, "z"); p.put(15, 1, "Z"); }
  return p.rows;
}
function hookArt() { // Knochenhand am Seil
  const p = new Painter(16, 16, 5);
  for (const [cx, cy] of [[4, 11], [5, 12]]) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; p.put(cx + Math.cos(a) * 3.2, cy + Math.sin(a) * 2.6, (i + cx) % 3 ? "y" : "Y"); }
  bone(p, 6, 10, 8.4, 7.6, 2.4, 2.8, ["w", "e", "E"]); ball(p, 9.4, 6.6, 2.7, 2.5, ["w", "e", "E"], 0);
  for (const [x0, y0, x1, y1, x2, y2] of [[8, 5, 7, 2, 9, 1], [10, 4, 11, 1, 13, 1], [11, 5, 14, 4, 14, 6], [11, 8, 13, 9, 13, 11]]) { p.line(x0, y0, x1, y1, "w"); p.line(x1, y1, x2, y2, "e"); }
  p.outline(); p.put(9, 6, "E"); p.put(10, 7, "E"); return p.rows;
}
// Im Spiel: gezündeter Schädel am Boden und in der Hand
function bombSprite(lit) {
  const p = new Painter(13, 14, 3);
  ball(p, 6, 7, 4.6, 4.2, lit ? ["#ffffff", "#ffd8a0", "#e89838"] : ["w", "e", "E"], 0.15); p.rect(4, 10, 5, 2, (x, y) => y ? x % 2 ? "k" : "e" : "w");
  p.rect(3, 6, 3, 3, "k"); p.rect(7, 6, 3, 3, "k"); p.put(4, 7, lit ? "w" : "Z"); p.put(8, 7, lit ? "w" : "Z"); p.line(7, 3, 9, 1, "T");
  return p.outline().rows;
}
function bombInHand(lit) { // kleiner, damit sie nicht das Gesicht verdeckt
  const p = new Painter(10, 11, 3);
  ball(p, 5, 5.4, 3.2, 2.9, lit ? ["#ffffff", "#ffd8a0", "#e89838"] : ["w", "e", "E"], 0.1); p.rect(3, 8, 4, 1, (x) => x % 2 ? "e" : "w"); p.rect(3, 5, 2, 2, "k"); p.rect(6, 5, 2, 2, "k"); p.put(6, 2, "T"); p.put(7, 1, "T");
  return p.outline().rows;
}
const fernImages = { bomb: toImage(bombSprite(false)), bombLit: toImage(bombSprite(true)), small: toImage(bombInHand(false)), smallLit: toImage(bombInHand(true)) };
// Risse: Wände in Höhlen und große Felsen, hinter denen etwas liegt. Klingt hohl.
function paintCrack(p, points, light = "J") { for (let i = 1; i < points.length; i++) { const [a, b] = [points[i - 1], points[i]]; p.line(a[0] + 1, a[1] + 1, b[0] + 1, b[1] + 1, light); p.line(a[0], a[1], b[0], b[1], "k"); } }
Object.assign(RUIN_ART, {
  bruch(variant) { // Stück Felswand voller Risse, 16 breit und so hoch wie die Wand
    const p = new Painter(20, 31, variant + 61), ways = [[[[10, 1], [8, 7], [11, 12], [7, 18], [10, 24], [8, 29]], [[8, 7], [3, 10], [4, 15]], [[11, 12], [16, 15], [15, 20]], [[7, 18], [2, 22]], [[10, 24], [15, 27]]], [[[9, 1], [12, 6], [9, 11], [12, 17], [8, 23], [11, 29]], [[12, 6], [17, 9]], [[9, 11], [4, 13], [2, 18]], [[12, 17], [17, 21], [16, 26]], [[8, 23], [3, 26]]]][variant % 2];
    for (const [x, y, w, h] of [[8, 11, 4, 5], [7, 18, 4, 4]]) p.rect(x, y, w, h, "k");
    for (const way of ways) paintCrack(p, way, "Q");
    for (let i = 0; i < 9; i++) { const x = 2 + mix(i, variant, 62) * 15; p.rect(Math.round(x), 28 + (i % 3 ? 1 : 0), i % 2 ? 2 : 3, 2, i % 3 ? "q" : "J"); p.put(Math.round(x) + 1, 30, "W"); }
    return p.rows;
  },
});
function crackRock(rows, salt) { // derselbe Fels, aber gesprungen
  const p = new Painter(rows[0].length, rows.length); p.stamp({ rows: rows.map(row => [...row]) }, 0, 0);
  const w = p.width, h = p.height, x = w * (0.42 + mix(salt, 1, 63) * 0.16), solid = (i, j) => !".k_".includes(p.rows[Math.round(j)]?.[Math.round(i)] ?? "."), way = [[x, h * 0.16], [x - w * 0.07, h * 0.34], [x + w * 0.06, h * 0.5], [x - w * 0.03, h * 0.68], [x + w * 0.04, h * 0.86]];
  const cracks = [way, [way[1], [x - w * 0.24, h * 0.4], [x - w * 0.3, h * 0.56]], [way[2], [x + w * 0.22, h * 0.56], [x + w * 0.27, h * 0.72]], [way[3], [x - w * 0.2, h * 0.78]]];
  for (const list of cracks) for (let i = 1; i < list.length; i++) { const [ax, ay] = list[i - 1], [bx, by] = list[i], n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))); for (let k = 0; k <= n; k++) { const px = ax + (bx - ax) * k / n, py = ay + (by - ay) * k / n; if (solid(px + 1, py)) p.put(px + 1, py, "J"); if (solid(px, py)) p.put(px, py, "k"); } }
  const [gx, gy] = way[2].map(Math.round); // ein Loch, in dem etwas glänzt, und Brocken davor
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const far = Math.abs(i) * 0.9 + Math.abs(j) + mix(i, j, salt + 64) * 1.4; if (far < 4.4) p.put(gx + i, gy + j, "k"); else if (far < 5.4 && i + j > 0) p.put(gx + i, gy + j, "J"); }
  p.put(gx - 1, gy + 1, "g"); p.put(gx, gy + 1, "G"); p.put(gx + 1, gy, "G"); p.put(gx + 1, gy - 1, "g"); p.put(gx - 1, gy - 1, "X");
  for (let i = 0; i < 6; i++) { const bx = Math.round(w * (0.2 + mix(i, salt, 65) * 0.6)), size = i % 3 ? 2 : 3; p.rect(bx, h - 4 - (i % 2), size + 1, size, "k"); p.rect(bx, h - 4 - (i % 2), size, size - 1, i % 2 ? "J" : "q"); }
  return p.rows;
}
