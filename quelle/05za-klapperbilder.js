// KLAPPER, das knochige Pferd. Jede Haltung ist nur ein Satz Gelenke, gemalt wird immer auf die gleiche Weise.
const NAG_BONE = ["#f2e8d0", "#cbbb9a", "#8e7c60"], NAG_FAR = ["#a5977c", "#80725a", "#584c3c"], NAG_MOSS = ["#94b860", "#5f8448", "#3a5a34"], NAG_REED = ["#d0b070", "#a88850", "#745a34"], NAG_HOLLOW = "#33262c", NAG_GLOW = "#9ff5d8";
const NAG_W = 60, NAG_H = 54, NAG_GROUND = 49, NAG_MID = 27; // Maße des Bilds von der Seite, Bodenlinie, Mitte
const nagLeg = (p, [x, y], [kx, ky], [hx, hy], tones, wide = 1) => { // Oberbein, Unterbein, Huf
  bone(p, x, y, x + kx, y + ky, 4 * wide, 3, tones); bone(p, x + kx, y + ky, x + hx, y + hy - 1, 2.4, 2.4, tones); ball(p, Math.round(x + kx), Math.round(y + ky), 1.6, 1.6, tones, 0); const fx = Math.round(x + hx), fy = Math.round(y + hy); p.rect(fx - 1, fy - 1, 4, 2, "#3c302c"); p.put(fx - 1, fy - 1, "#5c4a40");
};
const nagStep = (phase, reach, lift, hind) => { const s = Math.sin(phase) * reach, up = Math.max(0, Math.cos(phase)) * lift; return [[s * 0.45 + (hind ? -2 : 1.5) - (hind ? up * 0.3 : -up * 0.4), 8 - up * 0.45], [s, 17 - up]]; }; // Knie und Huf unter dem Gelenk
const NAG_POSES = {
  stand: n => ({ hip: [18, 32], neck: [35, 31], head: [44, 20 + n], turn: 0.42, legs: [[[-1, 8], [2, 17]], [[4, 8], [4, 17]], [[-3, 8], [-3, 17]], [[0, 8], [-2, 18]]], tail: n }),
  look: n => ({ hip: [18, 32], neck: [35, 31], head: [43, 16 + n], turn: 0.12, legs: [[[-1, 8], [2, 17]], [[4, 8], [4, 17]], [[-3, 8], [-3, 17]], [[0, 8], [-2, 18]]], tail: 2 }),
  graze: n => ({ hip: [18, 32], neck: [35, 32], head: [44, 39 + n], turn: 0.95, legs: [[[-1, 8], [1, 17]], [[3, 8], [4, 17]], [[-3, 8], [-2, 17]], [[0, 8], [-2, 17]]], tail: n }),
  walk: n => { const at = n * Math.PI / 2; return { hip: [18, 32 - n % 2], neck: [35, 31 - (n + 1) % 2], head: [44, 20 + n % 2], turn: 0.42, legs: [nagStep(at + Math.PI, 5, 3, true), nagStep(at + Math.PI * 1.5, 5, 3), nagStep(at, 5, 3, true), nagStep(at + Math.PI / 2, 5, 3)], tail: n % 2 }; },
  run: n => { // gesammelt, Abstoß, gestreckt, Landung
    const up = [0, 2, 3, 1][n], legs = [[[[3, 7], [8, 14]], [[-2, 7], [-6, 13]], [[1, 8], [5, 16]], [[-1, 7], [-3, 15]]], [[[-3, 8], [-7, 17]], [[5, 5], [5, 11]], [[-5, 8], [-10, 18]], [[6, 4], [9, 10]]], [[[-6, 5], [-12, 11]], [[7, 5], [13, 10]], [[-7, 5], [-14, 9]], [[7, 6], [14, 13]]], [[[0, 7], [3, 12]], [[3, 9], [5, 18]], [[-2, 8], [-1, 13]], [[1, 9], [0, 18]]]][n];
    return { hip: [17, 32 - [0, 1, 4, 3][n]], neck: [35, 32 - [1, 4, 3, 0][n]], head: [46, [24, 19, 22, 25][n]], turn: 0.34, legs, tail: 3 + up % 2 };
  },
  rear: n => ({ hip: [19, 34], neck: [30, 21 + n], head: [36, 9 + n], turn: 0.3, legs: [[[-1, 7], [3, 15]], [[7, 1 + n], [7, 9]], [[-4, 7], [-2, 15]], [[7, -3 - n], [11, 3 - n]]], tail: 1 }),
  buck: n => ({ hip: [20, 26 - n], neck: [34, 33], head: [44, 31], turn: 1.05, legs: [[[-6, 2], [-12, -2 - n]], [[2, 8], [3, 16]], [[-7, 4], [-14, 3 - n]], [[0, 8], [-1, 16]]], tail: 4 }),
};
function nagSkull(p, x, y, turn, tones) { // Schädel von der Seite, Nase nach rechts
  const dx = Math.cos(turn), dy = Math.sin(turn), at = (along, down) => [Math.round(x + dx * along - dy * down), Math.round(y + dy * along + dx * down)];
  for (const [side, tone] of [[-1, NAG_REED[2]], [0, NAG_REED[1]]]) { const [ex, ey] = at(-1 - side * 3, -3); p.put(ex, ey, tone); p.put(ex, ey - 1, tone); p.put(ex - 1, ey - 1, tone); p.put(ex - 1, ey - 2, tone); p.put(ex - 1, ey - 3, NAG_REED[side + 1]); } // Ohren aus welken Blättern
  bone(p, ...at(1, 3), ...at(9, 3.4), 2.6, 2, [tones[1], tones[2], tones[2]]); bone(p, ...at(2, 0), ...at(10.5, 1), 6.4, 4, tones); ball(p, ...at(0, 0), 3.7, 3.7, tones, 0);
  for (let n = 5; n < 11; n++) { const [tx, ty] = at(n, 3); p.put(tx, ty, n % 2 ? "#fffbe8" : NAG_HOLLOW); } const [ex, ey] = at(2.6, -0.6); p.rect(ex - 1, ey - 1, 3, 3, NAG_HOLLOW); p.put(ex, ey, "*"); const [nx, ny] = at(10.4, 0.2); p.put(nx, ny, NAG_HOLLOW); p.put(...at(6, -0.4), tones[2]); p.put(...at(7, -0.2), tones[2]);
}
function paintNag(pose, n, { cloth, bag, lamp } = {}) {
  const p = new Painter(NAG_W, NAG_H, 61), { hip, neck, head, turn, legs, tail } = NAG_POSES[pose](n), [hx, hy] = hip, [sx, sy] = neck, dx = sx - hx, dy = sy - hy, far = Math.hypot(dx, dy), ux = dx / far, uy = dy / far, on = (t, down) => [hx + dx * t - uy * down, hy + dy * t + ux * down];
  nagLeg(p, [hx + 1, hy + 1], ...legs[0], NAG_FAR); nagLeg(p, [sx - 2, sy + 1], ...legs[1], NAG_FAR); // die hinteren zuerst
  for (let i = 0; i < 4; i++) { const sway = [0, 1.5, -1, -7, -10][tail] ?? 0, low = tail > 2 ? 5 : 13; p.line(hx - 3, hy - 1, hx - 6 - i * 0.7 + sway * 0.4, hy + 5 - (tail > 2 ? 5 : 0), NAG_REED[i % 3]); p.line(hx - 6 - i * 0.7 + sway * 0.4, hy + 5 - (tail > 2 ? 5 : 0), hx - 6 - i + sway + (i % 2), hy + low + i % 3, NAG_REED[i % 3]); }
  p.poly([on(0.06, 0), on(1, 0), on(0.98, 8), on(0.75, 11), on(0.35, 10), on(0.08, 6)], NAG_HOLLOW); // Brustkorb: erst die Höhlung, dann die Rippen
  if (lamp) { const [lx, ly] = on(0.56, 6).map(Math.round); p.rect(lx - 1, ly - 3, 4, 6, "#ffd866"); p.rect(lx, ly - 2, 2, 4, "#fff6cc"); p.rect(lx - 1, ly - 4, 4, 1, "#6c7488"); p.rect(lx - 1, ly + 3, 4, 1, "#6c7488"); p.put(lx, ly - 5, "#6c7488"); }
  else ball(p, ...on(0.5, 9).map(Math.round), 3, 1.6, NAG_MOSS);
  bone(p, ...on(0.3, 9.4), ...on(0.92, 9.6), 1.6, 2.4, [NAG_BONE[1], NAG_BONE[1], NAG_BONE[2]]);
  for (let i = 0; i < 5; i++) { const t = 0.22 + i * 0.155, deep = 9.6 - Math.abs(i - 2.6) * 0.9, a = on(t, 1), b = on(t - 0.05, deep * 0.55), c = on(t + 0.05, deep); for (const [o, tone] of [[1, NAG_BONE[2]], [0, NAG_BONE[0]]]) { p.line(a[0] + o, a[1], b[0] + o, b[1], tone); p.line(b[0] + o, b[1], c[0] + o, c[1], tone); } }
  bone(p, hx, hy, sx, sy, 3.6, 3.6, NAG_BONE); for (let t = 0.08; t < 1; t += 0.13) { const [vx, vy] = on(t, -2.4); p.put(vx, vy, NAG_BONE[1]); } // Wirbel
  const [ax, ay] = head, nx = sx + 1, ny = sy - 1; bone(p, nx, ny, ax - 1, ay + 1, 6, 4, NAG_BONE); for (let t = 0.2; t < 0.95; t += 0.2) p.put(nx + (ax - nx) * t + 1, ny + (ay - ny) * t + 1, NAG_BONE[2]);
  const back = Math.atan2(ay - ny, ax - nx) - Math.PI / 2; for (let i = 0; i < 6; i++) { const t = i / 5.4, mx = nx + (ax - nx) * t + Math.cos(back) * 2.6, my = ny + (ay - ny) * t + Math.sin(back) * 2.6; ball(p, Math.round(mx), Math.round(my), 2, 2.2, NAG_MOSS); if (i % 2) p.put(mx - 1, my + 2, NAG_MOSS[1]); } p.put(nx + (ax - nx) * 0.55 + Math.cos(back) * 3, ny + (ay - ny) * 0.55 + Math.sin(back) * 3, "#e8c8e0"); // Mähne aus Moos
  ball(p, hx, hy + 1, 4, 4.4, NAG_BONE, 0); p.rect(hx - 1, hy + 1, 2, 2, NAG_HOLLOW); bone(p, sx - 1, sy, sx - 2, sy + 7, 5, 3, NAG_BONE); // Becken und Schulterblatt
  nagLeg(p, [hx, hy + 2], ...legs[2], NAG_BONE, 1.15); nagLeg(p, [sx - 2, sy + 1], ...legs[3], NAG_BONE);
  if (cloth) { const [edge, area, mark] = RUGS[cloth]; for (let i = 0; i < 9; i++) for (let j = -3; j < 5; j++) { const [cx, cy] = on(0.34 + i * 0.045, j); p.put(cx, cy, j > 3 ? i % 2 ? mark : edge : j < -2 || !i || i === 8 ? edge : (i + j) % 4 ? area : mark); } }
  if (bag) { const [bx, by] = on(0.2, 1).map(Math.round); p.rect(bx - 3, by, 7, 7, (i, j) => j < 3 ? "#a0683c" : i > 5 || j > 5 ? "#5a3420" : "#7c4c2c"); p.rect(bx - 3, by + 3, 7, 1, "#4a2a1a"); p.put(bx, by + 3, "#e8b84c"); p.put(bx, by + 4, "#e8b84c"); }
  nagSkull(p, ax, ay, turn, NAG_BONE); return p.outline().rows;
}
const NAG_FW = 32, NAG_FM = 16; // von vorne und von hinten, zwei Schichten: hinter und vor dem Reiter
function paintNagFront(n, front, { lamp, cloth, bag } = {}) {
  const p = new Painter(NAG_FW, NAG_H, 62), up = [0, 1, 0, -1][n], bob = n % 2;
  if (front) { // Hals und Schädel, auf einen zu
    for (const side of [-1, 1]) { const ex = NAG_FM + side * 4; p.rect(ex, 13 + bob, 2, 4, NAG_REED[1]); p.put(ex + (side > 0 ? 1 : 0), 12 + bob, NAG_REED[0]); p.put(ex, 15 + bob, NAG_REED[2]); }
    bone(p, NAG_FM, 34, NAG_FM, 24 + bob, 8, 7, NAG_BONE); ball(p, NAG_FM, 19 + bob, 5, 4.6, NAG_BONE, 0); bone(p, NAG_FM, 21 + bob, NAG_FM, 32 + bob, 8, 5.6, NAG_BONE); ball(p, NAG_FM, 15 + bob, 3, 2, NAG_MOSS); p.put(NAG_FM, 17 + bob, NAG_MOSS[1]); p.put(NAG_FM - 1, 18 + bob, NAG_MOSS[2]);
    for (const side of [-1, 1]) { p.rect(NAG_FM + (side < 0 ? -4 : 2), 20 + bob, 3, 3, NAG_HOLLOW); p.put(NAG_FM + side * 3, 21 + bob, "*"); p.put(NAG_FM + side * 1.4, 32 + bob, NAG_HOLLOW); p.put(NAG_FM + side * 1.4, 31 + bob, NAG_HOLLOW); }
    for (let i = -2; i < 3; i++) p.put(NAG_FM + i, 35 + bob, i % 2 ? NAG_HOLLOW : "#fffbe8"); p.rect(NAG_FM - 2, 36 + bob, 5, 1, NAG_BONE[2]); p.rect(NAG_FM, 24 + bob, 1, 5, NAG_BONE[2]); return p.outline().rows;
  }
  for (const side of [-1, 1]) nagLeg(p, [NAG_FM + side * 3, 34], [side, 6], [side, 12 - Math.max(0, up * side) * 2], NAG_FAR);
  ball(p, NAG_FM, 33, 8, 8.5, [NAG_HOLLOW, NAG_HOLLOW, NAG_HOLLOW], 0); if (lamp) { p.rect(NAG_FM - 2, 33, 4, 6, "#ffd866"); p.rect(NAG_FM - 1, 34, 2, 4, "#fff6cc"); }
  for (let j = 0; j < 4; j++) { const wide = [6, 7, 7, 5][j]; p.line(NAG_FM - wide, 30 + j * 3, NAG_FM - 1, 32 + j * 3, NAG_BONE[1]); p.line(NAG_FM + wide, 30 + j * 3, NAG_FM + 1, 32 + j * 3, NAG_BONE[1]); } p.rect(NAG_FM, 30, 1, 12, NAG_BONE[0]);
  if (cloth) for (const side of [-1, 1]) p.rect(side < 0 ? NAG_FM - 9 : NAG_FM + 7, 25, 3, 8, (i, j) => j > 6 ? RUGS[cloth][2] : RUGS[cloth][j % 3 ? 1 : 0]); if (bag) for (const side of [-1, 1]) p.rect(side < 0 ? NAG_FM - 11 : NAG_FM + 8, 30, 4, 7, (i, j) => j < 3 ? "#a0683c" : "#7c4c2c");
  for (const side of [-1, 1]) { nagLeg(p, [NAG_FM + side * 6, 31], [side * 0.6, 8 - Math.max(0, -up * side) * 2], [side * 0.4, 17 - Math.max(0, -up * side) * 4], NAG_BONE); ball(p, NAG_FM + side * 6, 30, 3.4, 3.6, NAG_BONE, 0); }
  return p.outline().rows;
}
function paintNagBack(n, front, { lamp, cloth, bag } = {}) {
  const p = new Painter(NAG_FW, NAG_H, 63), up = [0, 1, 0, -1][n], bob = n % 2;
  if (front) { for (let i = 0; i < 6; i++) p.line(NAG_FM - 1 + i * 0.4, 32, NAG_FM - 3 + i * 1.2 + up * 1.6, 44 + i % 3, NAG_REED[i % 3]); return p.outline().rows; }
  for (const side of [-1, 1]) { const ex = NAG_FM + side * 4; p.rect(ex, 11 + bob, 2, 4, NAG_REED[2]); p.put(ex + (side > 0 ? 1 : 0), 10 + bob, NAG_REED[1]); }
  for (const side of [-1, 1]) nagLeg(p, [NAG_FM + side * 3, 34], [side, 6], [side, 12 - Math.max(0, -up * side) * 2], NAG_FAR);
  ball(p, NAG_FM, 17 + bob, 5, 4.6, NAG_BONE, 0); bone(p, NAG_FM, 20 + bob, NAG_FM, 31, 7, 8, NAG_BONE); for (let i = 0; i < 6; i++) ball(p, NAG_FM + (i % 2 ? 1 : 0), 15 + bob + i * 3, 2, 2, NAG_MOSS); // Nacken mit Mähne
  ball(p, NAG_FM, 33, 8, 7, [NAG_HOLLOW, NAG_HOLLOW, NAG_HOLLOW], 0); if (lamp) p.rect(NAG_FM - 2, 34, 4, 5, "#ffd866");
  if (cloth) for (const side of [-1, 1]) p.rect(side < 0 ? NAG_FM - 9 : NAG_FM + 7, 24, 3, 7, (i, j) => j > 5 ? RUGS[cloth][2] : RUGS[cloth][j % 3 ? 1 : 0]); if (bag) for (const side of [-1, 1]) p.rect(side < 0 ? NAG_FM - 11 : NAG_FM + 8, 29, 4, 7, (i, j) => j < 3 ? "#a0683c" : "#7c4c2c");
  for (const side of [-1, 1]) { nagLeg(p, [NAG_FM + side * 6, 31], [side * 0.8, 8 - Math.max(0, up * side) * 2], [side * 0.4, 17 - Math.max(0, up * side) * 4], NAG_BONE, 1.1); ball(p, NAG_FM + side * 5, 31, 4.2, 4, NAG_BONE, 0); p.rect(NAG_FM + side * 5 - 1, 31, 2, 2, NAG_HOLLOW); }
  bone(p, NAG_FM, 27, NAG_FM, 34, 4, 2.4, NAG_BONE); return p.outline().rows;
}
function paintNagHeap(n) { // auseinandergefallen. n = 1: fängt schon wieder an zu wackeln
  const p = new Painter(44, 28, 64), b = NAG_BONE; for (const [x0, y0, x1, y1, tones] of [[5, 22, 22, 18, NAG_FAR], [38, 22, 20, 16, NAG_FAR], [8, 17, 30, 23, b], [35, 17, 16, 24, b], [12, 24, 36, 23, b]]) { bone(p, x0, y0 - n, x1, y1, 3, 3, tones); ball(p, x0, y0 - n, 2, 2, tones, 0); ball(p, x1, y1, 2, 2, tones, 0); }
  for (let i = 0; i < 4; i++) { const x = 13 + i * 4; p.line(x, 23, x - 2, 17, b[0]); p.line(x - 2, 17, x + 1, 13 - n, b[0]); p.line(x + 1, 23, x - 1, 17, b[2]); } ball(p, 9, 20, 4, 2.4, NAG_MOSS); ball(p, 33, 20, 3, 2, NAG_MOSS); for (let i = 0; i < 4; i++) p.line(36, 21, 41, 17 + i * 2, NAG_REED[i % 3]);
  nagSkull(p, 19, 10 - n, 0.3, b); return p.shadow(21, 25, 18, 2).outline().rows;
}
function paintHoof(way) { // Abdruck im Boden: way = in welche Richtung
  const p = new Painter(7, 7), [dx, dy] = way; for (const [x, y] of [[2, 0], [3, 0], [4, 0], [1, 1], [2, 1], [4, 1], [5, 1], [1, 2], [5, 2], [1, 3], [5, 3], [1, 4], [5, 4], [2, 5], [4, 5]].slice(0, 13)) { const a = x - 3, b = y - 3; dy < 0 ? p.put(x, y, "n") : dy > 0 ? p.put(x, 6 - y, "n") : p.put(3 - b * dx, 3 + a, "n"); } return p.rows;
}
Object.assign(ICONS, {
  pferd: icon16(p => { bone(p, 3, 15, 5, 7, 5, 5, NAG_BONE); for (const [x, y] of [[2, 6], [1, 9], [1, 12]]) ball(p, x, y, 1.6, 1.8, NAG_MOSS); nagSkull(p, 6, 6, 0.42, NAG_BONE); for (const row of p.rows) row.forEach((key, x) => { if (key === "*") row[x] = NAG_GLOW; }); }),
  absteigen: icon16(p => { p.rect(3, 1, 5, 8, (x, y) => x < 1 ? "#a0683c" : "#7c4c2c"); p.rect(3, 9, 9, 3, (x, y) => y < 1 ? "#a0683c" : "#7c4c2c"); p.rect(3, 12, 9, 1, "#3c2418"); p.rect(3, 1, 5, 1, "#c89058"); p.rect(12, 2, 2, 4, "#ffd866"); p.poly([[10, 6], [16, 6], [13, 9.5]], "#ffd866"); }),
});
