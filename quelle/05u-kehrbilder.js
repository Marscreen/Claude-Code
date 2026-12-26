// BILDER DER KEHRSEITE: Bäume, die auf dem Kopf stehen, Wurzeln, das Tor, die Knolle und wer da drüben wohnt
Object.assign(TONES, { gravered: { M: "#a8605c", c: "#7c4048", C: "#5c2e3a", p: "#34161e", e: "#f07078", E: "#a01838" }, herzstein: { M: "#ffe0d8", c: "#ff5c50", C: "#8a1a3c", p: "#2a0a20" } });
TREES.gravered = { bark: ["o", "O", "P"], leaves: ["7", "8", "9", "x"], cut: ["7", "9"] };
const HANGERS = [ // je Form: Wurzeln am oberen Ende. [Weite zur Seite, Höhe des Bogens, wie tief die Spitze hängt]
  [[-17, 13, 12], [16, 15, 9], [-9, 18, 5], [8, 17, 14], [1, 21, 3]], [[-14, 16, 6], [18, 11, 14], [-19, 9, 16], [6, 20, 6], [-4, 21, 2]], [[-12, 20, 4], [11, 22, 7], [-18, 14, 10], [17, 14, 6], [2, 24, 1]],
  [[-20, 10, 18], [20, 12, 16], [-13, 15, 13], [13, 16, 10], [-5, 18, 6], [5, 19, 5]], [[-16, 18, 2], [15, 17, 3], [-7, 22, 1], [8, 23, 1]], [[-19, 12, 9], [12, 19, 12], [-8, 20, 9], [18, 9, 6], [3, 22, 5]],
  [[-13, 14, 17], [14, 13, 19], [-18, 17, 8], [19, 18, 7], [0, 21, 11]], [[-15, 19, 11], [17, 16, 13], [-6, 23, 4], [9, 21, 3], [-20, 12, 4]]];
function paintGravered(variant, mouth = null) { // steht auf dem Kopf: unten der dünne Wipfel im Boden, oben die Wurzeln. mouth = 0 bis 1 weit offen
  const { width, height } = TREE_SIZE, cx = width >> 1, base = height - 3, p = new Painter(width, height, variant * 13 + 5), { bark } = TREES.gravered, lean = Math.round((mix(variant, 3, 71) - 0.5) * 7), top = [29, 31, 27, 32, 30, 28, 33, 29][variant], fat = [9, 8, 9, 12, 8, 9, 11, 9][variant];
  for (const [x, up] of [[-9, 2], [9, 1], [-5, 0], [6, 0]]) p.limb(cx + x, base - up, cx, base - 7, 1, 3, ["O", "P", "P"]); // der Wipfel, in den Boden gedrückt
  p.limb(cx, base, cx + lean, base - top, fat - 4, fat, bark); p.limb(cx + lean, base - top + 5, cx + lean, base - top - 3, fat, fat + 5, bark);
  for (const [far, high, drop] of HANGERS[variant]) { let px = cx + lean, py = base - top; const steps = 22; for (let i = 1; i <= steps; i++) { const t = i / steps, x = cx + lean + far * Math.min(1, t * 1.15), y = base - top - Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.62) * high + Math.max(0, t - 0.55) * drop * 2.2; p.limb(px, py, x, y, Math.max(1, 4.6 - t * 5), Math.max(1, 4.4 - t * 5), bark); px = x; py = y; } for (let n = 1; n < 3 + mix(far + 30, variant, 8) * 6; n++) p.put(px + Math.sin(n + far) * 0.6, py + n, n % 3 ? "P" : "O"); }
  for (let i = 0; i < 9; i++) { const x = cx + lean - 6 + mix(i, variant, 4) * 13, y = base - top - 4 + mix(i, variant, 5) * 6; p.rect(x, y, 2, 2, i % 3 ? "U" : "T"); } // Erde hängt noch dran
  for (let y = 4; y < top; y++) if (mix(y >> 1, variant, 6) < 0.6) p.put(cx + lean * y / top + Math.sin(y * 0.4 + variant) * 1.6, base - y, y % 5 ? "8" : "7"); // Adern
  if (mouth === null && (variant === 5 || variant === 1)) { const ey = base - top + 11, ex = cx + lean * 0.7; p.rect(ex - 2, ey, 5, 3, "k"); p.rect(ex - 1, ey, 3, 2, "w"); p.put(ex, ey, "k"); p.put(ex, ey + 1, "8"); }
  if (mouth !== null) { const mx = cx + lean * 0.5, my = base - 17, w = 1.2 + mouth * 5.4, h = 9; for (let y = -h; y <= h; y++) { const half = Math.sqrt(1 - (y / (h + 0.4)) ** 2) * w; for (let x = -Math.ceil(half); x <= half; x++) { const edge = Math.abs(x) > half - 1.4 && mouth > 0.2; p.put(mx + x, my + y, edge ? (y + 20) % 3 ? "w" : "9" : Math.abs(x) < half * 0.5 && y > 1 ? "9" : "k"); } } }
  return p.outline().shadow(cx, height - 4, 13, 3).rows;
}
function paintRoot(variant) { // Wurzel, die aus dem Boden kommt und wieder hinein will
  const p = new Painter(24, 24, variant + 300), bark = ["o", "O", "P"], arcs = [[[4, 19, 10, 5]], [[3, 17, 13, 5], [12, 21, 6, 3]], [[5, 21, 8, 4], [3, 12, 5, 3]], [[2, 13, 7, 4], [11, 22, 12, 5]], [[7, 18, 16, 6]], [[3, 12, 11, 4], [10, 20, 9, 4]], [[2, 21, 6, 5]], [[4, 14, 9, 4], [13, 21, 4, 3], [2, 8, 3, 2]]][variant];
  for (const [from, to, high, thick] of arcs) { let px = from, py = 21; for (let i = 1; i <= 20; i++) { const t = i / 20, x = from + (to - from) * t, y = 21 - Math.sin(t * Math.PI) * high; p.limb(px, py, x, y, thick - Math.abs(t - 0.5), thick - Math.abs(t - 0.5), bark); if (i % 4 === 1) p.put(x, y, "8"); px = x; py = y; } }
  for (let i = 0; i < 7; i++) p.rect(2 + mix(i, variant, 1) * 19, 19 + mix(i, variant, 2) * 3, 2, 1, i % 2 ? "U" : "P");
  if (variant === 4) { p.rect(10, 7, 5, 3, "k"); p.rect(11, 7, 3, 2, "w"); p.put(12, 7, "8"); }
  return p.outline().shadow(12, 22, 9, 1).rows;
}
function paintGate(frame) { // das Wurzeltor: zwei Stränge, oben verknotet, dazwischen geht es nach drüben
  const p = new Painter(38, 50, 77), bark = ["o", "O", "P"];
  if (frame >= 0) for (let y = 8; y < 47; y++) for (let x = 9; x < 29; x++) { const d = Math.hypot((x - 19) / 10.4, (y - 28) / 20.5); if (d > 1) continue; const swirl = Math.sin(Math.atan2(y - 28, (x - 19) * 1.9) * 3 + d * 9 - frame * 1.57); p.put(x, y, d > 0.86 ? "9" : swirl > 0.72 ? "7" : swirl > 0.2 ? "8" : swirl > -0.45 ? "9" : d < 0.35 ? "k" : "x"); }
  for (const s of [-1, 1]) for (const [w, off, turn] of [[5, 0, 0], [3, 2, 2.4]]) { let px = 19 + s * (14 - off), py = 47; for (let i = 1; i <= 34; i++) { const t = i / 34, x = 19 + s * ((14 - off) * Math.cos(t * 1.5) + Math.sin(t * 9 + turn) * 1.5), y = 47 - Math.sin(t * 1.57) * 40; p.limb(px, py, x, y, w - t * 1.5, w - t * 1.5, bark); px = x; py = y; } }
  for (const [x, y] of [[19, 7], [16, 8], [22, 8], [19, 5]]) p.rect(x - 2, y - 2, 4, 4, (i, j) => i + j < 3 ? "o" : "O"); p.rect(18, 5, 3, 3, "k"); p.rect(18, 5, 2, 2, "8"); p.put(18, 5, "7");
  for (const [x0, y0, x1, y1] of [[13, 9, 7, 3], [25, 9, 32, 4], [17, 4, 15, 0], [22, 4, 25, 0], [6, 26, 1, 22], [32, 28, 37, 25]]) p.limb(x0, y0, x1, y1, 2, 1, bark);
  for (const x of [4, 8, 30, 34]) p.limb(x, 47, x + (x < 19 ? -3 : 3), 48, 3, 1, bark);
  return p.outline().shadow(19, 48, 16, 1).rows;
}
const KEHR_ITEMS = {
  herzfaser() { const p = new Painter(16, 16, 5); for (let i = 0; i < 6; i++) { let px = 2 + i * 0.7, py = 12 - i * 1.4; for (let n = 1; n <= 10; n++) { const t = n / 10, x = 2 + i * 0.7 + t * (9 + i * 0.4), y = 12 - i * 1.4 + Math.sin(t * 5 + i * 1.3) * 2.2 - t * (3 - i); p.line(px, py, x, y, ["8", "9", "7", "8", "9", "7"][i]); px = x; py = y; } } p.rect(6, 5, 2, 7, (x, y) => (x + y) % 3 ? "T" : "t"); return p.outline().rows; },
  heimschluessel() { const p = new Painter(16, 16, 6); p.poly([[4.5, 1], [9, 4.6], [9, 9], [0.4, 9], [0.4, 4.6]], (x, y) => y < 4 ? x + y < 7 ? "8" : "9" : "e"); p.rect(4, 6, 2, 3, "k"); p.put(2, 6, "z"); p.put(7, 6, "z"); p.line(8, 9, 14, 15, "Q"); p.line(8, 8, 14, 14, "J"); p.line(12, 14, 10, 15, "J"); p.line(14, 12, 12, 13, "J"); return p.outline().rows; },
};
const HARE = ["#d86a6a", "#a83844", "#701c30"], SHIRT = ["#d8d0c4", "#aaa090", "#74685e"], PALE = ["#e8d0c0", "#c09c90", "#8a6460"], MEAT = ["#e0585c", "#a82840", "#64142c"];
Object.assign(FOE_ART, {
  haeutling(pose, frame, back) { // ein Hase ohne Fell, so groß wie ein Hund
    const p = wider(44, 34, 71, 4), leap = pose === "hit", crouch = pose === "wind", y = crouch ? 5 : leap ? -3 : pose === "stun" ? 7 : [0, -2, 0, 1][frame], run = pose === "walk" ? [[-6, 5], [2, -3], [6, -6], [-2, 3]][frame] : leap ? [-11, 11] : [0, 0];
    for (const [x, n] of [[13, 0], [16, 0], [30, 1], [33, 1]]) { const dark = x === 13 || x === 30 ? 2 : 0, fx = x + run[n] * (dark ? 0.7 : 1), fy = leap ? 25 : 31, tones = dark ? [HARE[1], HARE[2], "#3c0c1c"] : HARE; bone(p, x, 20 + y, x + run[n] * 0.4 - (n ? -2 : 3), 25 + y * 0.5, n ? 3.4 : 5.4, 2.6, tones); bone(p, x + run[n] * 0.4 - (n ? -2 : 3), 25 + y * 0.5, fx, fy, 2.4, 1.8, tones); p.rect(fx, fy, n ? 3 : 5, 1, "w"); }
    ball(p, 15, 18 + y, 8, 6.6, HARE, 0.5); ball(p, 25, 18 + y, 8, 5.6, HARE, 0.5); for (let i = 0; i < 6; i++) p.line(11 + i * 4, 13 + y + (i % 2), 10 + i * 4, 21 + y, i % 2 ? "#e8b0a8" : HARE[2]); p.line(8, 16 + y, 32, 14 + y, "#f0c8bc"); // Sehnen
    const hx = leap ? 38 : 35, hy = (crouch ? 17 : 11) + y; ball(p, hx, hy, 5.2, 4.6, HARE, 0.3); ball(p, hx + 4, hy + 2, 3, 2.4, ["#f0c8bc", HARE[0], HARE[1]], 0); p.rect(hx + 1, hy - 2, 3, 3, "k"); p.put(hx + 2, hy - 1, "*"); if (pose === "stun") p.put(hx + 3, hy - 2, "*"); p.rect(hx + 4, hy + 4, 3, leap || crouch ? 4 : 2, (x, j) => j ? x % 2 ? "k" : "w" : "w");
    for (const [d, far] of [[-2, 0], [1, 1]]) { const bend = leap ? -9 : crouch ? -6 : -1 + (frame % 2); bone(p, hx + d, hy - 4, hx + d + bend * 0.6, hy - 11 - far, 2.4, 2.6, PALE); bone(p, hx + d + bend * 0.6, hy - 11 - far, hx + d + bend * 1.4, hy - 16 + (leap ? 7 : crouch ? 4 : 0), 2.4, 1.2, PALE); }
    ball(p, 7, 14 + y, 2.6, 2.2, ["#ffffff", "#e8d0c0", PALE[2]], 0.6); return p.outline().rows; // das Schwänzchen ist noch dran
  },
  rueckling(pose, frame, back) { // geht rückwärts, der Kopf sitzt falsch herum. Vor dem Sprung klappt er nach hinten um
    const p = wider(48, 46, 73, 5), crab = pose === "hit" || pose === "wind", step = gait(frame);
    if (crab) { const low = pose === "wind", y = low ? 0 : -2, x = low ? 0 : 5, tones = SHIRT; // Brücke
      for (const [a, b, far] of [[10, 4, 0], [14, 9, 1], [33, 39, 0], [37, 44, 1]]) { bone(p, a + x, 27 + y, (a + b) / 2 + x + (b < a ? -3 : 3), 24 + y + far * 3, 4, 3.4, a < 20 ? ["#5a5f78", "#3c4258", "#262a3c"] : PALE); bone(p, (a + b) / 2 + x + (b < a ? -3 : 3), 24 + y + far * 3, b + x * (low ? 1 : 0.4), 42, 3.4, 2.4, a < 20 ? ["#5a5f78", "#3c4258", "#262a3c"] : PALE); p.rect(b + x * (low ? 1 : 0.4) - 1, 42, 4, 2, a < 20 ? "n" : PALE[1]); }
      for (let i = 0; i <= 24; i++) { const t = i / 24; ball(p, 11 + t * 25 + x, 27 - Math.sin(t * Math.PI) * 9 + y, 4.6, 5, t < 0.4 ? ["#5a5f78", "#3c4258", "#262a3c"] : tones, 0); } for (let i = 0; i < 5; i++) p.rect(23 + i * 3 + x, 15 + y + Math.abs(i - 1), 1, 5, SHIRT[2]);
      const hx = 41 + x, hy = 29 + y; ball(p, hx, hy, 5.4, 5.6, PALE, 0); p.rect(hx - 5, hy + 3, 11, 4, (i, j) => mix(i, j, 3) < 0.2 ? "." : "#2c1c20"); for (let i = 0; i < 5; i++) p.rect(hx - 4 + i * 2, hy + 7, 1, 2 + (i * 7) % 4, "#2c1c20"); p.rect(hx - 3, hy - 4, 7, low ? 3 : 4, (i, j) => j === 0 ? i % 2 ? "w" : "k" : "k"); p.rect(hx - 3, hy + 1, 2, 2, "k"); p.rect(hx + 2, hy + 1, 2, 2, "k"); p.put(hx - 3, hy + 1, "*"); p.put(hx + 3, hy + 1, "*"); return p.outline().rows; }
    const y = frame % 2 + (pose === "stun" ? 5 : 0), pants = ["#5a5f78", "#3c4258", "#262a3c"], sway = pose === "stun" ? 3 : [0, 1, 0, -1][frame];
    for (const s of [-1, 1]) { const lift = s * step > 0 ? 3 : 0; bone(p, 24 + s * 3, 28 + y * 0.5, 24 + s * 5 - step * s, 35, 4.6, 4, pants); bone(p, 24 + s * 5 - step * s, 35, 24 + s * 4, 42 - lift, 4, 3.2, pants); p.rect(24 + s * 4 - (s < 0 ? 3 : 1), 42 - lift, 5, 2, "n"); } // die Schuhe zeigen in beide Richtungen
    for (const s of [-1, 1]) { bone(p, 24 + s * 7 + sway, 16 + y, 24 + s * 11, 22 + y, 3.8, 3.2, SHIRT); bone(p, 24 + s * 11, 22 + y, 24 + s * (8 + step * s * 0.4), 29 + y, 3, 2.4, PALE); p.rect(24 + s * 8 - 1, 29 + y, 3, 3, PALE[1]); }
    for (let j = 0; j < 16; j++) for (let i = -7; i <= 7; i++) if (Math.abs(i) < 7.6 - Math.abs(j - 5) * 0.13) p.put(24 + i + sway * (1 - j / 16), 14 + j + y, Math.abs(Math.abs(i) - (j < 8 ? 5 - j * 0.6 : 0)) < 0.8 ? "T" : i < -4 ? SHIRT[0] : i > 4 ? SHIRT[2] : (i * 5 + j * 3) % 17 ? SHIRT[1] : SHIRT[2]); // Hosenträger gekreuzt: das ist der Rücken
    const hx = 24 + sway, hy = 8 + y; ball(p, hx, hy, 6, 6.2, PALE, 0);
    if (back) p.rect(hx - 6, hy - 5, 13, 9, (i, j) => mix(i, j, 5) < 0.12 ? "#4a2e30" : "#2c1c20"); else { p.rect(hx - 6, hy + 4, 13, 4, (i, j) => mix(i, j, 3) < 0.15 ? "." : "#2c1c20"); for (let i = 0; i < 6; i++) p.rect(hx - 5 + i * 2, hy + 8, 1, 2 + (i * 5) % 4, "#2c1c20"); p.rect(hx - 4, hy + 1, 3, 2, "k"); p.rect(hx + 2, hy + 1, 3, 2, "k"); p.put(hx - 3, hy + 1, "*"); p.put(hx + 3, hy + 1, "*"); p.rect(hx - 4, hy - 5, 9, 4, (i, j) => (j === 0 && Math.abs(i - 4) < 3) || (j === 3 && Math.abs(i - 4) > 1) ? "." : j === 0 || j === 3 || i === 0 || i === 8 ? "#a83844" : i % 2 ? "w" : "k"); p.put(hx, hy, PALE[2]); } // Gesicht auf dem Kopf: Augen unten, Mund oben
    return p.outline().rows;
  },
  maulbaum(pose, frame) { // sieht aus wie jeder andere Baum hier, bis er den Mund aufmacht
    const rows = paintGravered(3, pose === "still" ? null : pose === "wind" ? 1 : pose === "hit" ? 0.85 : pose === "stun" ? 0.6 : 0.3 + (frame % 2) * 0.2); if (pose === "still") return rows; const p = wider(TREE_SIZE.width + 20, TREE_SIZE.height, 5, 0); p.stamp({ rows }, 10, 0); const cx = 10 + (TREE_SIZE.width >> 1), my = TREE_SIZE.height - 20;
    if (pose === "hit") { for (let i = 0; i < 26; i++) p.rect(cx + i * 0.9, my + 3 + Math.sin(i * 0.4) * 3 + i * 0.35, 4 - (i > 20), 4 - (i > 20), (a, b) => b === 0 ? "7" : b > 2 ? "9" : "8"); } if (pose === "walk" || pose === "wind") { p.put(cx - 1, my - 14, "*"); p.put(cx + 3, my - 14, "*"); }
    return p.rows;
  },
  knolle(pose, frame) { // das Herz eines Wurzelnests
    const p = wider(52, 50, 75, 3), beat = pose === "wind" ? 3 : pose === "hit" ? -2 : pose === "stun" ? -1 : [0, 2, 1, 0][frame], pale = pose === "stun", tones = pale ? ["#c8a0a4", "#8a5a64", "#54303c"] : MEAT;
    for (const [x, y, w] of [[4, 46, 4], [48, 45, 4], [13, 48, 3], [39, 48, 3], [0, 38, 3], [51, 36, 3]]) { bone(p, 26 + (x - 26) * 0.4, 36, 26 + (x - 26) * 0.75, 40 + (y - 40) * 0.4, w + 2, w, ["#7c4048", "#5c2e3a", "#34161e"]); bone(p, 26 + (x - 26) * 0.75, 40 + (y - 40) * 0.4, x, y, w, 1.6, ["#7c4048", "#5c2e3a", "#34161e"]); }
    for (const [x0, y0, x1, y1, w] of [[20, 14, 14, 4, 5], [30, 12, 33, 2, 6], [36, 18, 45, 11, 4]]) { bone(p, x0, y0, x1, y1, w + 1, w, tones); p.rect(x1 - w / 2, y1 - 1, w, 2, "k"); }
    ball(p, 20, 23, 12 + beat, 12 + beat * 0.7, tones, 0.3); ball(p, 32, 25, 11 + beat, 12 + beat * 0.7, tones, 0.3); for (let y = 24; y < 45; y++) { const half = (45 - y) * 0.72 + beat * 0.5; for (let x = -half; x <= half; x++) p.put(26 + x, y, x < -half * 0.5 ? tones[0] : x > half * 0.4 ? tones[2] : tones[1]); }
    for (const list of [[[26, 13], [24, 22], [27, 30], [25, 40]], [[24, 22], [15, 26], [12, 33]], [[27, 30], [35, 32], [39, 27]], [[14, 16], [18, 21], [24, 22]]]) for (let i = 1; i < list.length; i++) p.line(...list[i - 1], ...list[i], pale ? "#74505c" : i % 2 ? "#ff9c90" : "#44102a");
    const open = pose === "wind" || pose === "hit" ? 3 : 1; p.rect(19, 27 - open, 9, open * 2 + 1, "k"); p.rect(20, 28 - open, 7, open * 2 - 1, "w"); p.rect(22, 28 - open, 3, open * 2 - 1, "8"); p.put(23, 27, "*"); return p.outline().rows; // mittendrin sitzt ein Auge
  },
});
BOSS_ART.heimweh = (pose, frame) => { // deine Hütte. Sie kann aufstehen
  const hut = paintBuilding(PLACES[0].building), w = hut[0].length, h = hut.length, W = w + 44, H = h + 40, p = new Painter(W, H, 81), up = pose === "still" ? 0 : pose === "hit" ? 2 : pose === "wind" ? 34 : pose === "stun" ? 6 : 22 + [0, 2, 0, 1][frame], left = 22, top = H - h - up, tilt = pose === "stun" ? 0.14 : pose === "wind" ? -0.05 : 0, step = pose === "walk" ? [5, 0, -5, 0][frame] : 0;
  const DEAD = { o: "#4c2430", O: "#341622", P: "#200c16", t: "#4c3038", T: "#341e26", U: "#1c0e14", e: "#8a6e68", E: "#5e4646", y: "#6a4a48", Y: "#4a3034", z: "#ff5040", Z: "#a01830", w: "#b89c94", J: "#6e6470", q: "#524a56", Q: "#38323e", W: "#241f2a", l: "#5c2e3a", d: "#3c1c28", j: "#7c4048", D: "#2a121c", m: "#5c2e3a", a: "#4c2430", A: "#341622", V: "#200c16", g: "#ff8c50", G: "#c83038" };
  if (up > 4) for (const [x, s, far] of [[left + 12, -1, 1], [left + w - 12, 1, 1], [left + 26, -1, 0], [left + w - 26, 1, 0]]) { const fx = x + s * (far ? 14 : 5) + step * (far ? s : -s), lift = step * s * (far ? 1 : -1) > 0 ? 4 : 0, kx = x + s * (far ? 13 : 7), ky = H - up - 6 - far * 4; bone(p, x, H - up - 4, kx, ky, 7, 5.4, ["#7c4048", "#5c2e3a", "#34161e"]); bone(p, kx, ky, fx, H - 4 - lift, 5.4, 3.4, ["#7c4048", "#5c2e3a", "#34161e"]); for (const t of [-5, 0, 5]) p.limb(fx, H - 5 - lift, fx + t, H - 2 - lift, 3, 1, ["o", "O", "P"]); }
  hut.forEach((row, y) => row.forEach((key, x) => { if (key === "." || key === "_") return; p.put(left + x + (h - y) * tilt, top + y - (x - w / 2) * tilt * 0.6, DEAD[key] ?? key); }));
  const door = left + 2 * 16 + 4, base = top + h, at = (x, y) => [x + (base - y) * tilt, y - (x - left - w / 2) * tilt * 0.6];
  if (pose !== "still") { const open = pose === "hit" || pose === "wind" ? 1 : 0.6; p.poly([at(door - 1, base - 25), at(door + 17, base - 25), at(door + 17, base - 1), at(door - 1, base - 1)], (x, y) => y < base - 21 || y > base - 4 ? (x - door + 40) % 4 < 2 ? "w" : "k" : "k"); // die Tür ist ein Maul
    if (open === 1) { const [tx, ty] = at(door + 8, base - 6), long = pose === "hit" ? 24 : 9; for (let i = 0; i < long; i++) p.rect(tx - 4 + Math.sin(i * 0.35) * 2, ty + i, 8 - i * 0.12, 1, (a) => a < 2 ? "7" : a > 5 ? "9" : "8"); } }
  for (const at0 of PLACES[0].building.windows) { const [x, y] = at(left + 4 + at0 * 16 + 8, base - 13); if (pose === "still") continue; p.rect(x - 5, y - 5, 11, 10, "k"); p.rect(x - 4, y - 4, 9, 8, pose === "stun" ? "#8a6e68" : "w"); p.rect(x - 1, y - 2, 4, 5, "8"); p.rect(x, y - 1, 2, 3, "k"); p.put(x, y - 1, "*"); if (pose === "wind") p.rect(x - 5, y - 6, 11, 3, DEAD.P); }
  if (pose !== "still") for (let i = 0; i < 12; i++) p.limb(left + 4 + i * (w - 8) / 11, base - 1, left + 4 + i * (w - 8) / 11 + (mix(i, 3, 1) - 0.5) * 6, base + 3 + mix(i, 3, 2) * 7, 2, 1, ["o", "O", "P"]); // abgerissene Wurzeln unter dem Boden
  return p.outline().rows;
};
