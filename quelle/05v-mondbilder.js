// BILDER ZUM BLUTMOND: der Mond selbst (er hat ein Auge), das Mondkalb und sein Splitter
const MOON_SIZE = 92;
function paintMoon(open) { // open = 0 (zu) bis 1 (offen)
  const p = new Painter(MOON_SIZE, MOON_SIZE, 91), m = MOON_SIZE / 2 - 0.5, r = 43, craters = [[26, 24, 7], [66, 20, 5], [20, 60, 5], [70, 66, 8], [44, 76, 6], [48, 14, 4], [78, 42, 4], [12, 42, 4]];
  for (let y = 0; y < MOON_SIZE; y++) for (let x = 0; x < MOON_SIZE; x++) {
    const dx = x - m, dy = y - m, d = Math.hypot(dx, dy); if (d > r + 0.4) continue; let level = 2.2 + (-dx - dy) / r * 1.5 + (mix(x >> 1, y >> 1, 92) - 0.5) * 0.9 - (d > r - 3 ? 1.2 : 0);
    for (const [cx, cy, cr] of craters) { const c = Math.hypot(x - cx, y - cy); if (c < cr) level -= 1.1; else if (c < cr + 1.4 && x - cx + y - cy > 0) level += 0.9; }
    p.put(x, y, ["#3c0a14", "#64121e", "#8c1f2a", "#b43834", "#d85c44", "#f08c60"][Math.max(0, Math.min(5, Math.round(level + ((x + y) % 2 ? 0.2 : -0.2))))]);
  }
  const high = 15 * open; for (let x = -27; x <= 27; x++) { const bow = Math.sqrt(1 - (x / 27) ** 2), up = Math.round(bow * high), down = Math.round(bow * high * 0.8); // Lidspalt
    for (let y = -up; y <= down; y++) { const at = Math.hypot(x, y * 1.05), key = at < 4.2 || (Math.abs(x) < 2.4 && at < 11) ? "k" : at < 11.6 ? (Math.floor(Math.atan2(y, x) * 9) % 2 ? "#ffd866" : "#e0a030") : at < 13 ? "#5c1420" : up - Math.abs(y) < 2 ? "#e8a8a0" : (mix(x, y >> 1, 93) < 0.1 ? "#d85c5c" : "#fff0e0"); p.put(Math.round(m + x), Math.round(m + y), key); }
    p.put(Math.round(m + x), Math.round(m - up - 1), "#3c0a14"); p.put(Math.round(m + x), Math.round(m + down + 1), "#3c0a14"); if (up > 3) p.put(Math.round(m + x), Math.round(m - up - 2), "#64121e"); }
  if (open > 0.4) { p.rect(m - 6, m - 6, 3, 3, "w"); p.put(m - 3, m - 4, "w"); } if (open < 0.1) for (const x of [-20, -13, -6, 1, 8, 15, 21]) p.line(m + x, m + 1, m + x * 1.12, m + 6, "#3c0a14"); return p.rows;
}
const MILK = ["#ffffff", "#d8dcec", "#9ca4c4"], MILK_FAR = ["#a8b0cc", "#7c84a8", "#565c80"];
FOE_ART.mondkalb = (pose, frame, back) => { // ein Kalb mit sechs Beinen, der Kopf ist ein halber Mond
  const p = wider(46, 40, 95, 4), y = (pose === "walk" ? [0, -1, 0, -1][frame] : pose === "stun" ? 5 : pose === "wind" ? 2 : 0), run = pose === "hit" ? [6, -6, 7, -7, 5, -5] : pose === "walk" ? [[-3, 3, 0, 2, -2, 0], [0, 1, 3, -1, 0, -3], [3, -3, 0, -2, 2, 0], [0, -1, -3, 1, 0, 3]][frame] : [-1, 1, 0, 1, -1, 0];
  [[12, 1], [20, 1], [28, 1], [10, 0], [18, 0], [27, 0]].forEach(([x, far], n) => { const tones = far ? MILK_FAR : MILK, fx = x + run[n], ky = 29 + y * 0.5; bone(p, x, 23 + y, x + run[n] * 0.4 + 1, ky, 3.4, 2.4, tones); bone(p, x + run[n] * 0.4 + 1, ky, fx, 36, 2.2, 1.8, tones); p.rect(fx - 1, 36, 3, 2, "#3a3f5c"); });
  ball(p, 13, 19 + y, 8, 7, MILK, 0.2); ball(p, 26, 18.5 + y, 7.4, 6.6, MILK, 0.2); p.rect(13, 12 + y, 13, 13, (i, j) => j < 3 ? MILK[0] : j > 9 ? MILK[2] : MILK[1]); for (const [x, j, r] of [[12, 17, 2.6], [20, 21, 1.8], [24, 15, 2.2], [17, 14, 1.4]]) { ball(p, x, j + y, r, r * 0.8, [MILK[2], MILK[2], MILK_FAR[1]], 0); }
  p.line(5, 17 + y, 2, 24 + y + frame % 2, MILK[1]); p.rect(1, 24 + y + frame % 2, 3, 3, "#c8323f");
  const hx = pose === "hit" ? 40 : 37, hy = 11 + y + (pose === "stun" ? 5 : 0); bone(p, 29, 16 + y, hx - 3, hy + 3, 5.6, 4.6, MILK);
  for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) { const out = Math.hypot(i, j), cut = Math.hypot(i - 5.4, j + (back ? -1 : 1)); if (out > 10.6 || cut < 9.4) continue; p.put(hx + i - 1, hy + j, out > 9.6 ? MILK[2] : i + j < -9 ? MILK[0] : mix(i, j, 96) < 0.14 ? "#e8a0a0" : MILK[1]); } // Mondsichel
  if (!back) { p.rect(hx - 9, hy - 2, 3, 4, "k"); p.put(hx - 8, hy - 1, "*"); p.put(hx - 8, hy, "*"); p.line(hx - 6, hy + 6, hx - 3, hy + 5, "#8c1f34"); } p.line(hx - 10, hy - 6, hx - 14, hy - 9, MILK[2]); p.line(hx - 10, hy - 5, hx - 14, hy - 8, MILK[1]); return p.outline().rows;
};
const moonShard = () => icon16(p => { for (let j = 1; j < 15; j++) for (let i = 1; i < 15; i++) { const out = Math.hypot(i - 7, j - 7.5), cut = Math.hypot(i - 11, j - 6); if (out > 6.6 || cut < 5.4) continue; p.put(i, j, out > 5.6 && i + j > 13 ? "#8c1f2a" : i + j < 9 ? "#ffd0b0" : mix(i, j, 97) < 0.2 ? "#b43834" : "#f08c60"); } });
