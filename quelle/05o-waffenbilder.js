// WAFFENBILDER: Hammer, Sense und Speer. Dieselben Formen gelten für das Symbol und für das Bild in der Hand.
// Punkte wie bei den anderen Werkzeugen: [Abstand vom Griffende, seitlich davon]. pole = Ende des Stiels, grip = wo er angefasst wird, big = Vergrößerung in der Hand
const STYLE_ART = { hammer: { pole: 12.4, grip: 3.4, big: 1.14 }, sense: { pole: 14.8, grip: 5.6, big: 1.24 }, speer: { pole: 13.6, grip: 6.2, big: 1.4 } };
const WEAPON_LOOKS = {
  kieselfaust: { handle: "lindrel", tones: TONES.stone, wrap: ["y", "Y"], tied: true, heads: [[[8.6, -3.4], [10.4, -5.2], [13.4, -5.4], [15.4, -3.2], [15.6, 1.4], [14.2, 4.6], [11.2, 5.4], [8.8, 3.6], [8, 0]]] },
  greybrecher: { handle: "eldgrey", tones: TONES.greyeisen, wrap: ["r", "R"], heads: [[[9.2, -6.2], [14.4, -6.2], [14.4, -4], [15.6, -2.6], [15.6, 2.6], [14.4, 4], [14.4, 6.2], [9.2, 6.2], [9.2, 4], [8.2, 2.2], [8.2, -2.2], [9.2, -4]]] },
  blutstampfer: { handle: "greyred", tones: TONES.blutstein, wrap: ["g", "G"], heads: [[[8.6, -5], [10.8, -7.4], [12.2, -5.4], [14.8, -6], [14.4, -2.8], [16.8, 0], [14.4, 2.8], [14.8, 6], [12.2, 5.4], [10.8, 7.4], [8.6, 5], [9.4, 0]]] },
  seelenamboss: { handle: "aurgrey", tones: TONES.aurit, wrap: ["8", "9"], eye: 12, heads: [[[8.6, -3.2], [10, -5.4], [12.4, -7.6], [15.4, -7], [15.8, 5.6], [14.6, 7.8], [12.6, 5.8], [10, 4.6], [8.6, 3.2]]] },
  moosmaeher: { handle: "lindrel", tones: TONES.mooskupfer, wrap: ["m", "d"], edge: true, heads: [[[13.4, -1.6], [15.6, -1.4], [16.6, 1.6], [15.8, 5.2], [13.2, 8], [8.6, 9.6], [11.6, 6.6], [13, 3.8], [13.2, 1]]] },
  greymahd: { handle: "eldgrey", tones: TONES.greyeisen, wrap: ["r", "R"], edge: true, heads: [[[13, -1.8], [15.8, -2.6], [17, 0.8], [16.6, 4.8], [14, 8.2], [8, 10.2], [10.2, 8], [9.8, 6.6], [12, 6], [11.6, 4.4], [13.2, 3.6], [12.8, 1]]] },
  bluternte: { handle: "greyred", tones: TONES.blutstein, wrap: ["g", "G"], edge: true, heads: [[[13.4, -1.4], [16, -1], [17, 2], [15.8, 6.4], [12.8, 8.8], [7.4, 9.8], [11.4, 6.8], [13, 3.8], [13.2, 1]], [[9.6, 0.6], [11, 2.6], [10.6, 4.8], [7.6, 6.6], [9.2, 4], [9, 1.6]]] },
  seelenmahd: { handle: "aurgrey", tones: TONES.aurit, wrap: ["8", "9"], edge: true, eye: 14, heads: [[[12.6, -1.4], [14.4, -5], [15.4, -1.8], [17.6, 1.4], [17, 6], [13.6, 9.4], [7, 10.8], [11, 7.4], [12.6, 4.4], [12.6, 1]]] },
  dornlanze: { handle: "lindrel", tones: TONES.wood, wrap: ["l", "d"], tied: true, ridge: true, heads: [[[12.6, 1], [14.4, 2], [19.6, 0], [14.4, -2], [12.6, -1]], [[9.4, 0.4], [11, 3], [11.2, 0.4]], [[11.6, -0.4], [13, -3.2], [13.2, -0.4]]] },
  greystachel: { handle: "eldgrey", tones: TONES.greyeisen, wrap: ["r", "R"], ridge: true, heads: [[[12.8, 1.2], [12, 3.8], [15.4, 2.6], [19.8, 0], [15.4, -2.6], [12, -3.8], [12.8, -1.2]]] },
  blutstachel: { handle: "greyred", tones: TONES.blutstein, wrap: ["g", "G"], ridge: true, heads: [[[12, 1.4], [12.4, 3], [14, 2.2], [14.4, 3.8], [16.2, 2], [19.9, 0], [16.2, -2], [14.4, -3.8], [14, -2.2], [12.4, -3], [12, -1.4]]] },
  seelenstachel: { handle: "aurgrey", tones: TONES.aurit, wrap: ["8", "9"], ridge: true, eye: 13, heads: [[[11.8, 1.2], [11.6, 4], [13.4, 5.2], [18, 4.4], [15, 3], [14.6, 1.8], [19.9, 0], [14.6, -1.8], [15, -3], [18, -4.4], [13.4, -5.2], [11.6, -4], [11.8, -1.2]]] },
};
function headTone({ edge, ridge }, u, v, reach) { // Hammer: heller Rand. Sense: innen die Schneide. Speer: Grat in der Mitte
  if (ridge) return Math.abs(v) < 0.6 && u > 13 ? "p" : v < 0 ? Math.abs(v) > reach * 0.4 ? "M" : "c" : "C";
  if (edge) { const inner = u - 13.2 + 0.045 * v * v; return inner < 0.8 ? "M" : inner < 1.9 ? "c" : inner < 3.4 ? "C" : "p"; }
  return v < -reach * 0.62 || u > 14.6 ? "M" : v < -reach * 0.2 ? "c" : v > reach * 0.62 ? "p" : Math.floor(u) % 3 ? "C" : "p";
}
function weaponArt(id, style) { // Symbol, 16 x 16
  const look = WEAPON_LOOKS[id], { heads, wrap, eye, tied } = look, p = new Painter(16, 16), [light, mid, dark] = HANDLES[look.handle], at = ([u, v]) => [1.2 + u * 0.7 + v * 0.62, 14.8 - u * 0.7 + v * 0.62];
  for (let i = 0; i < STYLE_ART[style].pole * 0.7; i++) { p.put(1 + i, 14 - i, light); p.put(2 + i, 14 - i, i % 3 === 1 ? dark : mid); }
  for (const head of heads) { const reach = Math.max(...head.map(point => Math.abs(point[1]))); p.poly(head.map(at), (x, y) => { const right = x + 0.5 - 1.2, up = 14.8 - y - 0.5; return headTone(look, (right + up) / 1.4, (right - up) / 1.24, reach); }); }
  for (const [u, key] of tied ? [[9.6, 0], [10.6, 1], [11.6, 0]] : [[STYLE_ART[style].pole - 5.6, 0], [STYLE_ART[style].pole - 4.8, 1]]) { const [x, y] = at([u, 0]).map(Math.floor); p.put(x, y, wrap[key]); p.put(x + 1, y, wrap[key]); }
  p.outline(); if (eye) { const [x, y] = at([eye, 0]).map(Math.floor); p.put(x, y, "8"); p.put(x + 1, y, "k"); }
  return p.rows;
}
function paintHeldWeapon({ look, style }, along, side) { // in der Hand, in jeder Lage. Der Griff liegt genau in der Bildmitte
  const p = new Painter(HELD_SIZE, HELD_SIZE), middle = HELD_SIZE / 2, { pole, grip, big } = STYLE_ART[style], { heads, wrap, eye } = WEAPON_LOOKS[look], [light, mid, dark] = HANDLES[WEAPON_LOOKS[look].handle];
  const at = ([u, v]) => [middle + (u - grip) * big * along[0] + v * big * side[0], middle + (u - grip) * big * along[1] + v * big * side[1]], flat = Math.abs(along[0]) > Math.abs(along[1]), turn = along[0] * side[1] - along[1] * side[0], thin = Math.abs(turn) < 0.2;
  for (let u = 0; u <= pole; u += 0.3) { const [x, y] = at([u, 0]).map(Math.floor), tied = u > pole - 6 && u < pole - 4.4; p.put(x, y, tied ? wrap[0] : light); p.put(flat ? x : x + 1, flat ? y + 1 : y, tied ? wrap[1] : Math.floor(u) % 3 === 1 ? dark : mid); }
  for (const head of heads) {
    const reach = Math.max(...head.map(point => Math.abs(point[1]))), points = head.map(at);
    points.forEach(([x, y], i) => { const [bx, by] = points[(i + 1) % points.length]; p.line(x - 0.5, y - 0.5, bx - 0.5, by - 0.5, "C"); });
    p.poly(points, (x, y) => { if (thin) return "c"; const px = (x + 0.5 - middle) / big, py = (y + 0.5 - middle) / big; return headTone(WEAPON_LOOKS[look], (px * side[1] - py * side[0]) / turn + grip, (py * along[0] - px * along[1]) / turn, reach); });
  }
  p.outline(); if (eye) { const [x, y] = at([eye, 0]).map(Math.floor); p.put(x, y, "8"); p.put(x + 1, y, "k"); }
  return p.rows;
}
