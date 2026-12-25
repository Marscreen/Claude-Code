// MONSTER: jede Gestalt wird aus Knochen, Kugeln und Flächen gemalt. "*" sind Augen, sie leuchten im Dunkeln.
// pose: walk = laufen (frame 0 bis 3), wind = holt aus, hit = schlägt zu, stun = benommen. back = von hinten
function bone(p, x0, y0, x1, y1, w0, w1, tones) { // dicke Linie, Licht von links oben
  const r = Math.max(w0, w1) / 2 + 1, dx = x1 - x0, dy = y1 - y0, length = dx * dx + dy * dy || 1;
  for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / length)), w = (w0 + (w1 - w0) * t) / 2, ox = x - x0 - dx * t, oy = y - y0 - dy * t;
    if (Math.hypot(ox, oy) > w) continue;
    const light = (ox * 0.65 + oy * 0.75) / Math.max(0.6, w);
    p.put(x, y, tones[light < -0.25 ? 0 : light < 0.45 ? 1 : 2]);
  }
}
function ball(p, cx, cy, rx, ry, tones, rough = 0.25) { // gewölbte Fläche in drei Tönen
  for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) {
    if ((x / rx) ** 2 + (y / ry) ** 2 > 1.05) continue;
    const light = x / rx * 0.55 + y / ry * 0.75 + (mix(x + 40, y + 40, p.salt) - 0.5) * rough;
    p.put(cx + x, cy + y, tones[light < -0.35 ? 0 : light < 0.35 ? 1 : 2]);
  }
}
const gait = frame => [0, 1, 0, -1][frame]; // Schritt: Mitte, rechts, Mitte, links
const BARK = ["M", "c", "C"];

const FOE_ART = {
  wurzling(pose, frame, back) { // Knäuel aus Wurzeln mit einem Auge
    const p = new Painter(28, 22, 3), step = gait(frame), up = pose === "wind" ? 2 : pose === "hit" ? -3 : 0, cy = 11 + up - (frame % 2);
    const legs = [[-9, 8, 1], [-6, 10, -1], [-2, 10, 1], [3, 10, -1], [7, 9, 1], [10, 7, -1]];
    legs.forEach(([x, y, side], i) => { const lift = side * step > 0 ? 2 : 0, reach = pose === "hit" ? 1.15 : pose === "wind" ? 0.75 : 1, ex = 14 + x * reach + side * step, ey = 10 + y - lift; bone(p, 14 + x * 0.35, cy + 1, 14 + x * 0.8 * reach, cy + 2 + (i % 2), 3, 2.4, BARK); bone(p, 14 + x * 0.8 * reach, cy + 2 + (i % 2), ex, ey, 2.4, 1.2, ["c", "C", "p"]); });
    ball(p, 14, cy, 6.2, 5.4, BARK, 0.7); p.line(9, cy + 1, 13, cy + 4, "p"); p.line(16, cy + 3, 19, cy - 1, "p"); p.line(11, cy - 4, 15, cy - 5, "M");
    bone(p, 14, cy - 5, 16, cy - 9, 1.6, 1, ["l", "d", "d"]); p.rect(16, cy - 10, 3, 2, (x, y) => y ? "l" : "j"); p.put(13, cy - 8, "l"); p.put(12, cy - 9, "j");
    if (!back) { p.rect(11, cy - 2, 6, 4, "k"); p.rect(10, cy - 1, 8, 2, "k"); p.rect(pose === "stun" ? 12 : 13, cy - 1, pose === "stun" ? 4 : 3, pose === "stun" ? 1 : 2, "*"); if (pose !== "stun") p.put(14, cy - 1, "k"); if (pose !== "walk") { p.rect(11, cy + 3, 7, 2, "k"); for (const x of [11, 13, 15, 17]) p.put(x, cy + 3, "e"); } }
    return p.outline().rows;
  },
  moosling(pose, frame, back) { // Stein, der aufsteht
    const p = new Painter(26, 23, 5), step = gait(frame), low = pose === "wind" ? 2 : 0, rock = paintBoulder(17, 13, 23, 0, back ? 0.9 : 0.55), y = 3 + low - (pose === "hit" ? 2 : frame % 2);
    for (const [x, side] of [[8, 1], [17, -1]]) bone(p, x, 15, x + step * side * 1.5, 19 - (side * step > 0 ? 1.5 : 0), 4.4, 4, ["q", "Q", "W"]);
    bone(p, 5, y + 8, pose === "hit" ? 1 : 3, pose === "wind" ? y + 3 : y + 14, 3.6, 4, ["J", "q", "Q"]); bone(p, 20, y + 8, pose === "hit" ? 24 : 22, pose === "wind" ? y + 3 : y + 14, 3.6, 4, ["q", "Q", "W"]);
    p.stamp(rock, 3, y);
    if (!back) { const e = y + 6; p.rect(8, e, 4, 3, "k"); p.rect(14, e, 4, 3, "k"); if (pose === "stun") { p.rect(9, e + 1, 2, 1, "*"); p.rect(15, e + 1, 2, 1, "*"); } else { p.rect(9, e, 2, 2, "*"); p.rect(15, e, 2, 2, "*"); } const open = pose === "walk" ? 1 : 3; p.rect(8, e + 5, 10, open, "k"); for (let x = 8; x < 18; x += 3) p.put(x, e + 5, "J"); }
    return p.outline().rows;
  },
  verlorener(pose, frame, back) { // Mensch, der halb zu Holz geworden ist
    const p = new Painter(30, 38, 7), step = gait(frame), bob = frame % 2, lean = pose === "hit" ? 3 : pose === "wind" ? -2 : 0, y = bob + (pose === "wind" ? 1 : 0);
    bone(p, 12, 24, 11 - step * 2, 34 - (step > 0 ? 2 : 0), 4, 3.4, ["C", "p", "p"]); bone(p, 17, 24, 18 + step * 2, 34 - (step < 0 ? 2 : 0), 4, 3, ["c", "C", "p"]); p.rect(9 - step * 2, 34 - (step > 0 ? 2 : 0), 4, 1, "p"); p.rect(17 + step * 2, 34 - (step < 0 ? 2 : 0), 4, 1, "p");
    if (pose === "hit") bone(p, 10 + lean, 17 + y, 3, 20, 3.4, 2.4, BARK); else bone(p, 10 + lean, 17 + y, 7 - step, 26 + y, 3.4, 2.4, ["f", "F", "F"]); // linker Arm
    p.poly([[9 + lean, 14 + y], [20 + lean, 13 + y], [20, 27], [17, 25], [14, 28], [11, 25], [9, 27]], (x, j) => j > 23 && mix(x, j, 3) < 0.2 ? "F" : x + lean < 12 ? "f" : x > 17 + lean ? "F" : mix(x >> 1, j >> 2, 9) < 0.25 ? "F" : "f");
    p.line(13 + lean, 16 + y, 12, 23, "F"); p.rect(14 + lean, 18 + y, 4, 5, (x, j) => (x + j) % 3 ? "C" : "p"); p.put(14 + lean, 19 + y, "M"); // Loch im Hemd, darunter Rinde
    const hand = pose === "wind" ? [23, 5 + y] : pose === "hit" ? [27, 21] : [23 + step, 26 + y], elbow = pose === "wind" ? [25, 13 + y] : pose === "hit" ? [24, 16] : [23, 20 + y]; // rechter Arm ist ganz aus Holz
    bone(p, 19 + lean, 15 + y, ...elbow, 4, 3.4, BARK); bone(p, ...elbow, ...hand, 3.4, 3, BARK); for (const a of [-2, 0, 2]) p.line(hand[0], hand[1], hand[0] + (pose === "hit" ? 3 : a), hand[1] + (pose === "wind" ? -4 : pose === "hit" ? a + 1 : 4), "C");
    const hx = 14 + lean, hy = 9 + y; ball(p, hx, hy, 4.7, 5, back ? BARK : ["s", "S", "p"], 0.3); // Kopf
    p.rect(hx - 5, hy - 5, 9, back ? 9 : 3, (x, j) => mix(x, j, 11) < 0.2 ? "." : (x + j) % 3 ? "i" : "h"); p.rect(hx - 5, hy - 3, 2, 6, "i");
    bone(p, hx + 3, hy - 4, hx + 7, hy - 8, 2.6, 1.2, BARK); p.line(hx + 6, hy - 7, hx + 10, hy - 8, "C"); p.line(hx + 5, hy - 5, hx + 4, hy - 9, "c"); for (const [a, b] of [[9, -9], [10, -8], [4, -9], [7, -9]]) p.rect(hx + a, hy + b, 2, 1, "l"); // Zweige wachsen aus dem Schädel
    if (!back) { p.rect(hx + 2, hy - 2, 3, 7, (x, j) => j % 3 === 2 ? "p" : x ? "C" : "c"); p.rect(hx - 3, hy - 1, 3, 3, "k"); p.rect(hx + 1, hy - 1, 3, 3, "k"); p.put(hx - 2, hy + (pose === "stun" ? 1 : 0), "*"); p.put(hx + 2, hy + (pose === "stun" ? 1 : 0), "*"); p.rect(hx - 2, hy + 3, 4, pose === "walk" ? 1 : 3, "k"); }
    return p.outline().rows;
  },
  aaskraehe(pose, frame, back) { // große Krähe mit weißen Augen
    const p = new Painter(38, 30, 9), wing = pose === "hit" ? 3 : pose === "stun" ? 2 : frame, tip = [-9, -2, 7, -2][wing] ?? -8, y = 15 + [1, 0, -1, 0][frame];
    for (const s of [-1, 1]) { const x = 19 + s * 3; p.poly([[x, y - 2], [x + s * 8, y - 2 + tip * 0.7], [x + s * 15, y + tip], [x + s * 13, y + 3 + tip * 0.9], [x + s * 11, y + 2 + tip * 0.6], [x + s * 9, y + 6 + tip * 0.5], [x + s * 6, y + 3 + tip * 0.2], [x + s * 3, y + 6], [x, y + 4]], (i, j) => mix(i >> 1, j, 3) < 0.25 ? "C" : (i + j) % 4 === 0 ? "p" : "c"); p.line(x, y - 2, x + s * 8, y - 2 + tip * 0.7, "M"); p.line(x + s * 8, y - 2 + tip * 0.7, x + s * 15, y + tip, "M"); }
    p.poly([[15, y + 5], [23, y + 5], [22, y + 11], [20, y + 9], [19, y + 12], [18, y + 9], [16, y + 11]], (i, j) => (i + j) % 3 ? "C" : "p"); ball(p, 19, y + 2, 4.6, 5.4, ["M", "c", "C"], 0.6);
    const hy = y - 4 + (pose === "hit" ? 2 : 0); ball(p, 19, hy, 3.8, 3.6, ["M", "c", "C"]);
    if (!back) { p.poly([[17, hy + 1], [22, hy + 1], [19.6, hy + 7]], (i) => i < 19 ? "e" : "E"); p.rect(16, hy - 1, 2, 2, "*"); p.rect(20, hy - 1, 2, 2, "*"); if (pose !== "walk") p.rect(18, hy + 3, 2, 2, "R"); }
    for (const x of [17, 21]) { p.line(x, y + 7, x, y + 10, "E"); p.put(x - 1, y + 11, "E"); p.put(x + 1, y + 11, "E"); }
    return p.outline().rows;
  },
  nebelfrau(pose, frame, back) { // schwebt, das Kleid löst sich unten in Nebel auf
    const p = new Painter(30, 42, 11), sway = gait(frame), y = [0, -1, 0, 1][frame], reach = pose === "hit" ? 1 : pose === "wind" ? 0.62 : 0.25;
    p.poly([[11, 15 + y], [19, 15 + y], [21, 24 + y], [23 + sway, 37], [18 + sway, 40], [14 - sway, 37], [9 - sway, 40], [8, 28 + y]], (x, j) => j > 32 && mix(x, j, 3 + frame) < (j - 31) / 9 ? "." : (x + Math.floor(j / 5)) % 4 === 0 ? "C" : x < 14 ? "M" : x > 18 ? "C" : "c");
    p.line(13, 18 + y, 12 - sway, 34, "C"); p.line(17, 18 + y, 18 + sway, 34, "C");
    for (const s of [-1, 1]) { const ex = 15 + s * (6 + reach * 2), ey = 20 + y - reach * 5, hx = 15 + s * (5 + reach * 6), hy = 25 + y - reach * 12; bone(p, 15 + s * 4, 17 + y, ex, ey, 3, 2.6, ["M", "c", "C"]); bone(p, ex, ey, hx, hy, 2.4, 1.8, ["w", "e", "E"]); for (const a of [-1, 1]) p.line(hx, hy, hx + a * 1.5 + s, hy + (reach > 0.5 ? -3 : 3), "e"); }
    const hy = 10 + y; ball(p, 15, hy, 4.4, 5.4, ["w", "e", "E"], 0.1);
    p.poly([[9, hy + 1], [10, hy - 5], [15, hy - 8], [20, hy - 5], [21, hy + 2], [22 + sway, hy + 16], [19, hy + 13], [18.6, hy], [16, hy - 3], [13, hy - 3], [11.4, hy], [11, hy + 13], [8 - sway, hy + 16]], (x, j) => mix(x, j >> 3, 21) < 0.34 && (j + x) % 7 ? "3" : "k"); // langes nasses Haar
    if (back) p.rect(11, hy - 4, 9, 14, (x, j) => mix(x, j >> 3, 21) < 0.34 && (j + x) % 7 ? "3" : "k");
    else { p.rect(12, hy - 1, 3, 3, "k"); p.rect(16, hy - 1, 3, 3, "k"); p.put(13, hy, "*"); p.put(17, hy, "*"); const open = pose === "hit" ? 6 : pose === "wind" ? 4 : 2; p.rect(14, hy + 3, 3, open, "k"); p.line(13, hy + 2, 13, hy + 5, "3"); p.line(18, hy + 2, 18, hy + 4, "3"); }
    return p.outline().rows;
  },
  genaehter(pose, frame, back) { // aus Flicken zusammengenäht, mit Beil
    const p = new Painter(40, 42, 13), step = gait(frame), y = frame % 2, lean = pose === "hit" ? 3 : pose === "wind" ? -2 : 0;
    bone(p, 15, 28, 14 - step * 2, 37 - (step > 0 ? 2 : 0), 6, 5, ["a", "A", "V"]); bone(p, 23, 28, 24 + step * 2, 37 - (step < 0 ? 2 : 0), 6, 5, ["A", "V", "V"]);
    bone(p, 11 + lean, 17 + y, 7, 25 + y, 5.4, 4.4, ["s", "S", "o"]); ball(p, 6, 27 + y, 3, 3, ["s", "S", "o"]);
    ball(p, 19 + lean, 21 + y, 9.4, 9.6, ["s", "S", "o"], 0.35); p.rect(19 + lean, 13 + y, 8, 8, (x, j) => mix(x + 12, j, 4) < 0.2 ? "o" : x + j < 8 ? "e" : "E"); p.rect(11 + lean, 20 + y, 7, 7, (x, j) => x - j > 4 ? "." : mix(x, j, 5) < 0.2 ? "O" : "o");
    if (!back) { p.poly([[14 + lean, 19 + y], [25 + lean, 19 + y], [26, 32], [13, 32]], (x, j) => mix(x >> 1, j >> 1, 8) < 0.28 + (j - 18) * 0.02 ? "r" : mix(x, j, 9) < 0.2 ? "R" : x < 19 ? "e" : "E"); p.line(14 + lean, 19 + y, 11 + lean, 14 + y, "U"); p.line(25 + lean, 19 + y, 27 + lean, 14 + y, "U"); } // Schürze
    for (const [x0, y0, x1, y1] of [[19, 13, 19, 18], [10, 19, 18, 19], [27, 20, 21, 22]]) { p.line(x0 + lean, y0 + y, x1 + lean, y1 + y, "k"); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i += 2) { const x = x0 + (x1 - x0) * i / n + lean, j = y0 + (y1 - y0) * i / n + y; if (x0 === x1) { p.put(x - 1, j, "k"); p.put(x + 1, j, "k"); } else { p.put(x, j - 1, "k"); p.put(x, j + 1, "k"); } } } // Nähte
    const hx = 19 + lean, hy = 8 + y; ball(p, hx, hy, 5.2, 5.4, ["e", "E", "T"], 0.4); p.line(hx - 4, hy + 5, hx + 4, hy + 5, "U"); p.put(hx - 3, hy - 6, "E"); p.put(hx - 4, hy - 7, "T"); // Sack über dem Kopf
    if (!back) { p.rect(hx - 4, hy - 2, 3, 3, "k"); p.rect(hx + 1, hy - 2, 3, 3, "k"); p.put(hx - 3, hy - 1, "*"); p.put(hx + 2, hy - 1, "*"); for (let x = -3; x <= 3; x++) p.put(hx + x, hy + 3, x % 2 ? "k" : "T"); p.line(hx, hy - 5, hx, hy + 1, "T"); }
    const hand = pose === "wind" ? [32, 6 + y] : pose === "hit" ? [34, 28] : [31 + step, 27 + y], elbow = pose === "wind" ? [32, 14 + y] : [31, 21 + y]; bone(p, 27 + lean, 16 + y, ...elbow, 5.6, 4.8, ["S", "S", "o"]); bone(p, ...elbow, ...hand, 4.8, 4.2, ["s", "S", "o"]);
    const [cx, cy] = hand, down = pose === "wind" ? -1 : 1; p.line(cx, cy, cx, cy + down * 4, "T"); p.rect(cx - 2, down > 0 ? cy + 3 : cy - 11, 6, 9, (x, j) => x === 5 ? "w" : x === 0 && j < 2 ? "." : mix(x, j, 6) < 0.3 ? "r" : x > 2 ? "J" : "q"); // Beil
    return p.outline().rows;
  },
  egelbrut(pose, frame, back) { // Egel mit rundem Maul
    const p = new Painter(34, 20, 15), long = pose === "wind" ? 0.66 : pose === "hit" ? 1.25 : 1, red = ["8", "9", "x"];
    for (let i = 8; i >= 0; i--) { const x = 25 - i * 2.5 * long, wave = Math.sin(i * 0.9 - frame * Math.PI / 2) * (pose === "walk" ? 1.7 : 0.7), r = [4.6, 4.8, 5, 4.9, 4.5, 4, 3.3, 2.6, 1.8][i]; ball(p, x, 12 + wave - (pose === "hit" && i < 3 ? 2 : 0), r, r * 0.86, red, 0.15); if (i % 2) p.line(x, 9 + wave, x + 1, 15 + wave, "x"); }
    for (let i = 1; i < 7; i++) p.put(25 - i * 2.5 * long, 9 + Math.sin(i * 0.9 - frame * Math.PI / 2), "7");
    if (!back) { const x = 27, y = pose === "hit" ? 10 : 12, r = pose === "walk" ? 2.6 : 3.8; ball(p, x, y, r + 1, r + 1, ["7", "8", "9"], 0); ball(p, x, y, r, r, ["k", "k", "k"], 0); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4; p.put(x + Math.cos(a) * r, y + Math.sin(a) * r, "w"); } p.rect(23, 7, 1, 1, "*"); p.rect(25, 6, 1, 1, "*"); }
    return p.outline().rows;
  },
  maskentraeger(pose, frame, back) { // Kutte und goldene Sonnenmaske
    const p = new Painter(34, 42, 17), sway = gait(frame), y = frame % 2, up = pose === "wind" ? 1 : pose === "hit" ? 0.6 : 0;
    p.poly([[11, 17 + y], [23, 17 + y], [25, 28], [28 + sway, 39], [21, 38], [17, 40], [13, 38], [6 + sway, 39], [9, 28]], (x, j) => j > 36 ? "G" : (x + (j >> 3)) % 5 === 0 ? "X" : x < 15 ? "u" : x > 21 ? "X" : "v"); p.line(17, 18 + y, 17, 38, "f"); p.line(16, 18 + y, 16, 38, "G");
    for (const s of [-1, 1]) { const ex = 17 + s * (9 + up), ey = 23 + y - up * 7, hx = 17 + s * (8 + up * 5), hy = 29 + y - up * 21; bone(p, 17 + s * 5, 18 + y, ex, ey, 5, 5.4, ["u", "v", "X"]); bone(p, ex, ey, hx, hy, 4.4, 4, ["u", "v", "X"]); ball(p, hx, hy + (up ? -2 : 1), 1.6, 1.8, ["e", "E", "T"], 0); if (up) p.rect(hx - 1, hy - 6, 3, 3, (x, j) => (x + j) % 2 ? "z" : "*"); }
    const hy = 11 + y; p.poly([[10, hy + 6], [9, hy - 2], [13, hy - 8], [21, hy - 8], [25, hy - 2], [24, hy + 6]], (x) => x < 13 ? "u" : x > 21 ? "X" : "v");
    if (!back) { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; p.line(17, hy, 17 + Math.cos(a) * 8, hy + Math.sin(a) * 8, i % 2 ? "G" : "g"); } ball(p, 17, hy, 5.6, 6, ["g", "G", "f"], 0.1); p.rect(13, hy - 2, 4, 2, "k"); p.rect(18, hy - 2, 4, 2, "k"); p.rect(14, hy - 1, 2, 1, "*"); p.rect(19, hy - 1, 2, 1, "*"); p.line(17, hy - 1, 17, hy + 2, "f"); p.rect(15, hy + 3, 5, 1, "f"); p.line(14, hy + 1, 13, hy + 5, "f"); }
    return p.outline().rows;
  },
  astlaeufer(pose, frame, back) { // steht wie ein Baum da, bis man nahe ist
    const p = new Painter(56, 60, 19), step = gait(frame), y = frame % 2, still = pose === "still", tones = ["M", "c", "C"], lean = pose === "hit" ? 4 : pose === "wind" ? -3 : 0;
    for (const s of [-1, 1]) { const l = step * s, fx = 28 + s * 6 + l * 2, fy = 56 - (l > 0 ? 3 : 0); bone(p, 28 + s * 2, 34, 28 + s * 6 + l, 45, 4, 3.4, tones); bone(p, 28 + s * 6 + l, 45, fx, fy, 3.4, 2.6, tones); for (const t of [-4, 0, 4]) p.line(fx, fy, fx + t, fy + 2, "C"); }
    bone(p, 28, 35, 28 + lean, 17 + y, 6, 7, tones); p.line(27, 33, 27 + lean, 20 + y, "p"); p.line(29, 32, 30 + lean, 22 + y, "G");
    for (const s of [-1, 1]) { // Arme bis zum Boden
      const strike = s > 0 && (pose === "wind" || pose === "hit"), ex = still ? 28 + s * 11 : pose === "hit" && strike ? 44 : 28 + s * 12 + lean, ey = still ? 12 : strike && pose === "wind" ? 10 : 27 + y, hx = still ? 28 + s * 17 : strike ? pose === "wind" ? 48 : 53 : 28 + s * (13 + step * s), hy = still ? 4 : strike ? pose === "wind" ? 3 : 40 : 43 + y;
      bone(p, 28 + lean + s * 2, 19 + y, ex, ey, 4, 3.2, tones); bone(p, ex, ey, hx, hy, 3.2, 2.4, tones); for (const t of [-3, 0, 3]) p.line(hx, hy, hx + t * (still ? 1 : 0.7) + (strike && pose === "hit" ? 2 : 0), hy + (still || (strike && pose === "wind") ? -5 : 6), "C"); if (still) p.rect(hx - 3, hy - 3, 6, 3, (x, j) => mix(x, j, 5 + s) < 0.3 ? "." : j ? "G" : "g");
    }
    const hx = 28 + lean, hy = 13 + y; ball(p, hx, hy, 4.4, 6, tones, 0.5);
    for (const [ax, ay, bx, by] of [[-2, -4, -9, -11], [-6, -8, -11, -7], [2, -4, 8, -12], [6, -9, 12, -10], [0, -5, 1, -12]]) { p.line(hx + ax, hy + ay, hx + bx, hy + by, "c"); p.line(hx + ax + 1, hy + ay, hx + bx + 1, hy + by, "C"); p.rect(hx + bx - 2, hy + by - 1, 5, 3, (x, j) => mix(x + bx, j, 8) < 0.35 ? "." : j === 0 ? "g" : "G"); }
    if (!back) { p.rect(hx - 3, hy - 2, 3, 3, "k"); p.rect(hx + 1, hy - 2, 3, 3, "k"); p.rect(hx - 3, hy - 1, 2, 1, "*"); p.rect(hx + 2, hy - 1, 2, 1, "*"); if (!still) { p.rect(hx - 2, hy + 3, 5, pose === "walk" ? 2 : 4, "k"); for (const x of [-2, 0, 2]) p.put(hx + x, hy + 3, "e"); } }
    return p.outline().rows;
  },
};
