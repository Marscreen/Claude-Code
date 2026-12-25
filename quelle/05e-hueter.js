// HÜTER: die acht Bosse. Gleiche Posen wie bei den Monstern: walk, wind (holt aus), hit (schlägt zu), stun
const RED = ["8", "9", "x"], ROCK = ["J", "q", "Q"], GOLD = ["g", "G", "f"], DARK = ["u", "v", "X"], BONE = ["w", "e", "E"], SKIN = ["s", "S", "o"];
function fingers(p, x, y, dx, dy, key, count = 4, spread = 2.4) { for (let i = 0; i < count; i++) { const n = (i - (count - 1) / 2) * spread; p.line(x, y, x + dx + n * (Math.abs(dy) > Math.abs(dx) ? 1 : 0.3), y + dy + n * (Math.abs(dy) > Math.abs(dx) ? 0.3 : 1), key); } }
const BOSS_ART = {
  wurzelvater(pose, frame) { // uralter Baum mit Gesicht, in seiner Krone hängen Bündel
    const p = new Painter(92, 92, 31), step = gait(frame), y = frame % 2, wind = pose === "wind", hit = pose === "hit", B = ["M", "c", "C"], b = ["c", "C", "p"];
    for (const [x, s] of [[24, 1], [32, -1], [41, 1], [50, -1], [59, 1], [67, -1]]) { bone(p, 46 + (x - 46) * 0.5, 72, x, 80, 9, 6, b); bone(p, x, 80, x + (x < 46 ? -7 : 7) + step * s * 2, 87 - (step * s > 0 ? 3 : 0), 6, 2, b); }
    for (const [x0, y0, x1, y1] of [[40, 38, 25, 20], [46, 36, 46, 12], [53, 38, 68, 19], [30, 26, 16, 24], [64, 24, 78, 26]]) bone(p, x0, y0 + y, x1, y1 + y, 6, 3, B);
    for (const [cx, cy, rx, ry] of [[20, 19, 15, 9], [72, 20, 15, 9], [46, 12, 19, 10], [33, 16, 12, 8], [60, 16, 12, 8]]) p.foliage(cx, cy + y, rx, ry, ["j", "l", "d", "D"]);
    for (const [x, top, l] of [[14, 27, 12], [77, 28, 14], [28, 25, 8]]) { p.line(x, top + y, x, top + l + y, "p"); ball(p, x, top + l + 6 + y, 3.6, 6.4, ["e", "E", "T"], 0.6); p.line(x - 3, top + l + 4 + y, x + 3, top + l + 7 + y, "U"); p.line(x - 3, top + l + 9 + y, x + 3, top + l + 6 + y, "U"); p.rect(x - 1, top + l + 2 + y, 3, 2, "k"); } // eingewickelte Menschen
    p.poly([[33, 34 + y], [59, 34 + y], [63, 50 + y], [68, 80], [24, 80], [29, 50 + y]], (x, j) => { const r = Math.floor(x + Math.sin(j * 0.16) * 2.4), n = mix(r >> 1, j >> 4, 5); return r % 5 === 0 ? "p" : x < 36 ? n < 0.4 ? "M" : "c" : x > 57 ? "C" : n < 0.2 ? "M" : n < 0.66 ? "c" : "C"; });
    for (const s of [-1, 1]) { // Arme
      const up = wind ? 1 : 0, down = hit ? 1 : 0, ex = 46 + s * (30 + up * 2 - down * 4), ey = 54 + y - up * 22 + down * 6, hx = 46 + s * (32 + up * 4 - down * 16), hy = 73 + y - up * 54 + down * 9;
      bone(p, 46 + s * 14, 43 + y, ex, ey, 11, 9, s < 0 ? B : b); bone(p, ex, ey, hx, hy, 9, 7, s < 0 ? B : b); fingers(p, hx, hy, 0, wind ? -8 : 8, "C", 4, 3); fingers(p, hx + 1, hy, 0, wind ? -7 : 7, "c", 4, 3);
    }
    for (const s of [-1, 1]) { const ex = 46 + s * 7; ball(p, ex, 49 + y, 4.4, 3.8, ["k", "k", "k"], 0); if (pose === "stun") p.rect(ex - 2, 49 + y, 4, 1, "*"); else p.rect(ex - 1, 48 + y, 3, 3, "*"); bone(p, ex - s * 5, 46 + y, ex + s * 6, 42 + y, 3, 3, B); }
    bone(p, 46, 50 + y, 46, 56 + y, 4, 5, B); const open = wind ? 10 : hit ? 13 : 6; p.poly([[34, 60 + y], [58, 60 + y], [55, 60 + open + y], [37, 60 + open + y]], "k"); for (let x = 36; x < 57; x += 4) { p.rect(x, 60 + y, 2, 3, "e"); if (open > 7) p.rect(x + 1, 58 + open + y, 2, 2, "E"); }
    for (let x = 36; x <= 56; x += 4) p.line(x, 61 + open + y, x + step + (x - 46) * 0.2, 82, x % 8 ? "M" : "C"); // Wurzelbart
    return p.outline().rows;
  },
  moosgraf(pose, frame) { // Ritter aus Mauersteinen mit einem Turm als Krone
    const p = new Painter(92, 88, 32), step = gait(frame), y = frame % 2, wind = pose === "wind", hit = pose === "hit", x0 = hit ? 3 : wind ? -2 : 0;
    p.poly([[26 + x0, 34 + y], [58 + x0, 34 + y], [66, 74], [60, 80], [54, 74], [46, 82], [38, 75], [28, 81], [20, 74]], (x, j) => j > 70 && mix(x >> 1, j, 3) < 0.3 ? "." : mix(x >> 1, j >> 2, 4) < 0.3 ? "l" : x % 5 ? "d" : "D"); // Umhang aus Moos
    for (const s of [-1, 1]) { const l = step * s; bone(p, 42 + s * 7, 58, 42 + s * 9 + l * 2, 70 - (l > 0 ? 2 : 0), 11, 10, s < 0 ? ROCK : ["q", "Q", "W"]); p.rect(42 + s * 9 + l * 2 - 7, 71 - (l > 0 ? 2 : 0), 14, 8, (x, j) => j === 0 ? "J" : (x + (j >> 2) * 3) % 6 === 5 || j % 4 === 3 ? "W" : x < 6 ? "q" : "Q"); }
    ball(p, 42 + x0, 46 + y, 17, 16, ROCK, 0.2); for (let j = 34; j < 62; j += 5) for (let x = 26; x < 60; x++) if (((x - 43) / 17) ** 2 + ((j - 46) / 16) ** 2 < 0.94) p.put(x + x0, j + y, "W"); for (let j = 34; j < 60; j += 5) for (let x = 28 + (j % 2) * 4; x < 58; x += 8) if (((x - 43) / 17) ** 2 + ((j - 44) / 16) ** 2 < 0.8) p.line(x + x0, j + y, x + x0, j + 4 + y, "W");
    for (let i = 0; i < 46; i++) { const a = mix(i, 1, 7) * 6.3, r = mix(i, 2, 7) * 15; p.rect(42 + x0 + Math.cos(a) * r, 44 + y + Math.sin(a) * r, 2, 1, mix(i, 3, 7) < 0.5 ? "m" : "l"); }
    const hand = wind ? [74, 24] : hit ? [60, 60] : [67, 58 + y], elbow = wind ? [72, 36] : hit ? [66, 48] : [68, 46 + y], tip = wind ? [58, 0] : hit ? [18, 80] : [80, 82];
    bone(p, 24 + x0, 38 + y, 17, 50 + y, 9, 9, ROCK); bone(p, 17, 50 + y, 19 - step, 62 + y, 9, 8, ROCK); ball(p, 19 - step, 64 + y, 5, 5, ROCK);
    bone(p, ...hand, ...tip, 9, 5, ["J", "q", "W"]); p.line(hand[0], hand[1], tip[0], tip[1], "Q"); for (let i = 2; i < 9; i++) { const t = i / 9; p.rect(hand[0] + (tip[0] - hand[0]) * t + (i % 2 ? 3 : -4), hand[1] + (tip[1] - hand[1]) * t, 2, 2, i % 3 ? "m" : "."); } // Klinge aus Stein
    bone(p, 59 + x0, 38 + y, ...elbow, 9, 9, ["q", "Q", "W"]); bone(p, ...elbow, ...hand, 9, 8, ["q", "Q", "W"]); { const a = Math.atan2(tip[1] - hand[1], tip[0] - hand[0]) + Math.PI / 2; bone(p, hand[0] + Math.cos(a) * 8, hand[1] + Math.sin(a) * 8, hand[0] - Math.cos(a) * 8, hand[1] - Math.sin(a) * 8, 4, 4, ["z", "Y", "U"]); } ball(p, ...hand, 5, 5, ROCK);
    for (const s of [-1, 1]) { ball(p, 42 + x0 + s * 17, 34 + y, 8, 7, s < 0 ? ROCK : ["q", "Q", "W"]); p.rect(42 + x0 + s * 17 - 5, 28 + y, 9, 2, "m"); }
    const hx = 42 + x0, hy = 21 + y; ball(p, hx, hy, 9.5, 10.5, ROCK, 0.15); p.rect(hx - 8, hy - 2, 17, 4, "k"); p.rect(hx - 1, hy + 2, 2, 8, "k"); for (const s of [-1, 1]) p.rect(hx + s * 4 - 1, hy - 1, 3, pose === "stun" ? 1 : 2, "*"); for (const s of [-5, 4]) for (let j = 0; j < 3; j++) p.put(hx + s + j % 2, hy + 4 + j * 2, "k");
    p.rect(hx - 10, hy - 14, 21, 7, (x, j) => j < 3 && x % 7 > 3 ? "." : j === 0 || (j === 3 && x % 7 > 3) ? "J" : (x + (j >> 1) * 2) % 5 === 4 || j === 6 ? "W" : x > 14 ? "Q" : "q"); p.rect(hx - 6, hy - 9, 4, 2, "l"); p.rect(hx + 5, hy - 10, 3, 3, "m");
    return p.outline().rows;
  },
  schweigende(pose, frame) { // zugenähter Mund, Arme bis zum Boden
    const p = new Painter(72, 92, 33), sway = gait(frame), y = [0, -1, 0, 1][frame], wind = pose === "wind", hit = pose === "hit", C = ["0", "1", "2"], D = ["2", "3", "6"];
    p.poly([[23, 26 + y], [49, 26 + y], [56, 60], [61 + sway, 86], [11 - sway, 86], [16, 60]], (x, j) => j > 78 && mix(x, j, 3 + frame) < (j - 77) / 11 ? "." : mix(x, j >> 4, 8) < 0.35 ? "3" : "k"); // Haar wie ein Mantel
    p.poly([[29, 34 + y], [43, 34 + y], [45, 52], [52 + sway, 84], [43 + sway, 90], [36, 85], [28 - sway, 90], [20 - sway, 84], [27, 52]], (x, j) => { const f = (x + Math.floor(Math.sin(j * 0.1) * 2)) % 6; return j > 80 && mix(x, j, 5 + frame) < (j - 79) / 13 ? "." : f === 0 ? "4" : f === 1 ? "5" : x < 34 ? "1" : x > 41 ? "3" : "2"; });
    bone(p, 36, 34 + y, 36, 25 + y, 4, 4, C);
    for (const s of [-1, 1]) { const up = wind ? 1 : hit ? 0.55 : 0, ex = 36 + s * (18 + up * 4), ey = 52 + y - up * 26, hx = 36 + s * (17 + up * 12 + (hit ? 4 : 0)), hy = 72 + y - up * 62; bone(p, 36 + s * 7, 36 + y, ex, ey, 5, 3.6, D); bone(p, ex, ey, hx, hy, 3.4, 2.8, C); fingers(p, hx, hy, 0, up ? -9 : 10, "1", 4, 2.2); }
    const hx = 36, hy = 17 + y; ball(p, hx, hy, 7.4, 10.6, C, 0.12);
    p.poly([[25, hy + 12], [26, hy - 8], [32, hy - 14], [40, hy - 14], [46, hy - 8], [47, hy + 12], [43, hy + 8], [42, hy - 5], [36, hy - 9], [30, hy - 5], [29, hy + 8]], (x, j) => mix(x, j >> 3, 9) < 0.3 ? "3" : "k");
    for (const s of [-1, 1]) { ball(p, hx + s * 3.4, hy, 2.3, 3, ["k", "k", "k"], 0); if (pose !== "stun") p.rect(hx + s * 3.4 - 0.5, hy, 2, 2, "*"); p.line(hx + s * 4, hy + 3, hx + s * 4.6, hy + 7, "k"); }
    if (hit) { ball(p, hx, hy + 8, 3.6, 6, ["k", "k", "k"], 0); for (const x of [-3, -1, 1, 3]) { p.put(hx + x, hy + 3, "R"); p.put(hx + x, hy + 13, "R"); } } else { p.line(hx - 4, hy + 7, hx + 4, hy + 7, "k"); for (const x of [-4, -2, 0, 2, 4]) p.line(hx + x, hy + 5, hx + x, hy + 9, "k"); }
    return p.outline().rows;
  },
  greyvogt(pose, frame) { // Statue mit Hellebarde, das Gesicht ist eine leere Maske
    const p = new Painter(88, 94, 34), step = gait(frame), y = frame % 2, wind = pose === "wind", hit = pose === "hit", G = ["1", "2", "3"], x0 = hit ? 3 : 0;
    p.poly([[26 + x0, 36 + y], [56 + x0, 36 + y], [60, 60], [64, 86], [18, 86], [22, 60]], (x, j) => { const f = (x + 1) % 6; return f === 0 ? "W" : f === 1 ? "3" : x < 32 ? f < 4 ? "1" : "2" : x > 52 ? "3" : f === 3 ? "1" : "2"; }); // Falten wie Säulen
    p.rect(16 - (step > 0 ? 1 : 0), 85, 50, 5, (x, j) => j === 0 ? "1" : (x + j) % 9 === 0 ? "W" : j === 4 ? "W" : "3"); p.poly([[34 + x0, 36 + y], [48 + x0, 36 + y], [45, 64], [41, 70], [37, 64]], (x, j) => (x + j) % 7 ? "3" : "6"); // Schärpe
    for (const [x, j, l] of [[24, 48, 14], [52, 56, 18], [44, 72, 10]]) for (let i = 0; i < l; i++) p.put(x + Math.round(Math.sin(i * 0.8 + x) * 1.6) + (i >> 2), j + i, "k"); // Risse
    p.line(30, 66, 30, 72, "Y"); for (const [x, j] of [[27, 74], [30, 76], [33, 74]]) { p.frame(x - 1, j - 2, 4, 4, "Z"); p.line(x + 1, j + 2, x + 1, j + 7, "Z"); p.put(x + 2, j + 6, "Z"); } // Schlüsselbund
    const hand = wind ? [68, 20] : hit ? [58, 58] : [66, 54 + y], elbow = wind ? [70, 34] : hit ? [66, 48] : [64, 44 + y], a = wind ? [80, 44] : hit ? [78, 34] : [66, 90], b = wind ? [58, 0] : hit ? [22, 86] : [66, 14 + y];
    bone(p, 27 + x0, 40 + y, 18, 50 + y, 8, 7.6, G); bone(p, 18, 50 + y, 26, 62 + y, 7, 6, G); ball(p, 27, 62 + y, 4, 4, G);
    bone(p, ...a, ...b, 3, 3, ["t", "T", "U"]); { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(t), s = Math.sin(t), at = (u, v) => [b[0] + c * u - s * v, b[1] + s * u + c * v]; p.poly([at(-2, 1), at(0, 11), at(-7, 15), at(-15, 12), at(-13, 1)], (x, j) => (x + j) % 6 ? "q" : "J"); p.poly([at(8, 0), at(-3, 3), at(-3, -3)], "J"); p.poly([at(-3, -1), at(-6, -9), at(-10, -1)], "Q"); const e1 = at(0, 11), e2 = at(-15, 12), m = at(-7, 15); p.line(...e1, ...m, "w"); p.line(...m, ...e2, "w"); } // Hellebarde
    bone(p, 55 + x0, 40 + y, ...elbow, 8, 7.6, ["2", "3", "W"]); bone(p, ...elbow, ...hand, 7.4, 6, ["2", "3", "W"]); ball(p, ...hand, 4.6, 4.6, G);
    for (const s of [-1, 1]) ball(p, 41 + x0 + s * 14, 37 + y, 7, 5.6, s < 0 ? G : ["2", "3", "W"]);
    const hx = 41 + x0, hy = 21 + y; p.poly([[hx - 12, hy + 14], [hx - 10, hy - 6], [hx, hy - 12], [hx + 10, hy - 6], [hx + 12, hy + 14]], (x) => x < hx - 6 ? "2" : x > hx + 5 ? "W" : "3"); ball(p, hx, hy + 1, 7.4, 9.4, ["0", "1", "2"], 0.05);
    p.line(hx + 1, hy - 8, hx - 1, hy - 3, "k"); p.line(hx - 1, hy - 3, hx + 2, hy + 1, "k"); ball(p, hx, hy + 1, pose === "stun" ? 1.5 : 3.4, pose === "stun" ? 1 : 4.6, ["k", "k", "k"], 0); if (pose !== "stun") p.rect(hx - 1, hy, 3, 3, "*"); // Loch statt Gesicht
    for (let i = -2; i <= 2; i++) { bone(p, hx + i * 4.6, hy - 9, hx + i * 5.6, hy - 15 - (i % 2 ? 0 : 4), 3, 1.4, ["J", "q", "Q"]); } p.rect(hx - 11, hy - 10, 23, 3, (x, j) => j === 0 ? "J" : x % 5 ? "q" : "z");
    return p.outline().rows;
  },
  schlaechter(pose, frame) { // Schweineschädel, Riesenbeil und Fleischerhaken
    const p = new Painter(104, 88, 35), step = gait(frame), y = frame % 2, wind = pose === "wind", hit = pose === "hit", x0 = hit ? 4 : wind ? -3 : 0;
    for (const s of [-1, 1]) { const l = step * s; bone(p, 50 + s * 9, 62, 50 + s * 11 + l * 2, 76 - (l > 0 ? 3 : 0), 14, 11, s < 0 ? ["a", "A", "V"] : ["A", "V", "k"]); p.rect(50 + s * 11 + l * 2 - 7, 77 - (l > 0 ? 3 : 0), 15, 6, (x, j) => j === 5 ? "k" : x < 6 ? "T" : "U"); }
    bone(p, 32 + x0, 36 + y, 20, 48 + y, 13, 11, SKIN); bone(p, 20, 48 + y, 18 + step, 60 + y, 11, 9, SKIN); ball(p, 18 + step, 62 + y, 5.6, 5.4, SKIN);
    { const x = 17 + step, t = 66 + y; for (let i = 0; i < 4; i++) p.frame(x - 1 + i % 2, t + i * 2, 3, 3, i % 2 ? "Q" : "J"); for (let a = -0.4; a < 4; a += 0.12) p.rect(x + Math.cos(a) * 5 - 1, t + 13 + Math.sin(a) * 5, 2, 2, a > 3 ? "r" : "J"); } // Haken
    ball(p, 50 + x0, 48 + y, 22, 20, SKIN, 0.25);
    p.poly([[36 + x0, 38 + y], [64 + x0, 38 + y], [69, 58], [66, 74], [58, 78], [50, 75], [42, 78], [34, 74], [31, 58]], (x, j) => { const n = mix(x >> 2, j >> 2, 8) + mix(x, j, 9) * 0.25; return n < 0.42 + (j - 40) * 0.006 ? "R" : n < 0.6 ? "r" : x < 50 ? "e" : "E"; }); p.line(36 + x0, 38 + y, 31 + x0, 29 + y, "U"); p.line(64 + x0, 38 + y, 69 + x0, 29 + y, "U");
    for (const [ax, ay, bx, by] of [[30, 44, 36, 52], [66, 46, 71, 56]]) { p.line(ax + x0, ay + y, bx + x0, by + y, "k"); for (let i = 0; i < 4; i++) { const t = i / 3; p.rect(ax + (bx - ax) * t + x0 - 1, ay + (by - ay) * t + y, 3, 1, "k"); } }
    const hand = wind ? [86, 20] : hit ? [84, 60] : [83 + step, 60 + y], elbow = wind ? [86, 36] : hit ? [80, 46] : [82, 48 + y]; bone(p, 68 + x0, 35 + y, ...elbow, 14, 12, ["S", "S", "o"]); bone(p, ...elbow, ...hand, 12, 9, ["S", "S", "o"]);
    { const [hx, hy] = hand, up = wind ? -1 : 1; p.rect(hx - 1, up > 0 ? hy : hy - 9, 3, 9, (x) => x ? "T" : "t"); p.rect(hx - 9, up > 0 ? hy + 7 : hy - 24, 17, 17, (x, j) => { const e = up > 0 ? j : 16 - j; return x < 3 && e < 3 ? "." : x > 14 ? "w" : x === 14 ? "J" : x < 5 && e > 11 && x > 1 && e < 15 ? "k" : mix(x >> 1, j >> 1, 6) < 0.24 ? "r" : mix(x >> 1, j >> 1, 7) < 0.14 ? "R" : e < 2 ? "Q" : x > 8 ? "J" : "q"; }); ball(p, hx, hy, 5.4, 5, SKIN); } // Riesenbeil
    const hx = 50 + x0, hy = 21 + y; ball(p, hx, hy + 8, 13, 6, SKIN); ball(p, hx, hy - 1, 10.4, 10, BONE, 0.2); ball(p, hx, hy + 7, 6.6, 6, BONE, 0.1); p.rect(hx - 3, hy + 7, 2, 4, "k"); p.rect(hx + 2, hy + 7, 2, 4, "k"); for (let x = -5; x <= 5; x += 2) p.put(hx + x, hy + 12, "k");
    for (const s of [-1, 1]) { ball(p, hx + s * 5, hy - 1, 3, 3.4, ["k", "k", "k"], 0); p.rect(hx + s * 5 - 1, hy - 1, 2, pose === "stun" ? 1 : 2, "*"); bone(p, hx + s * 6, hy + 11, hx + s * 11, hy + 4, 3, 1.4, BONE); p.poly([[hx + s * 6, hy - 9], [hx + s * 14, hy - 13], [hx + s * 11, hy - 4]], s < 0 ? "s" : "S"); } p.line(hx + 2, hy - 10, hx - 1, hy - 5, "k"); p.line(hx - 1, hy - 5, hx + 1, hy - 3, "k");
    return p.outline().rows;
  },
  blutaebtissin(pose, frame) { // rote Nonne mit Dornenkranz, weint Blut
    const p = new Painter(80, 94, 36), sway = gait(frame), y = [0, -1, 0, 1][frame], wind = pose === "wind", hit = pose === "hit";
    { const cy = 22 + y; for (let a = 0; a < 6.28; a += 0.05) { p.put(40 + Math.cos(a) * 18, cy + Math.sin(a) * 18, "9"); p.put(40 + Math.cos(a) * 17, cy + Math.sin(a) * 17, "x"); } for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + frame * 0.05; bone(p, 40 + Math.cos(a) * 17, cy + Math.sin(a) * 17, 40 + Math.cos(a + 0.12) * (i % 2 ? 21 : 24), cy + Math.sin(a + 0.12) * (i % 2 ? 21 : 24), 2, 1, RED); } } // Dornenkranz
    p.poly([[30, 40 + y], [50, 40 + y], [54, 58], [64 + sway, 86], [55, 90], [40, 88], [25, 90], [16 - sway, 86], [26, 58]], (x, j) => { const f = (x + Math.floor(Math.sin(j * 0.09) * 3)) % 7; return j > 85 && mix(x, j, 3) < 0.35 ? "." : f === 0 ? "x" : f === 1 ? "9" : x < 36 ? f === 4 ? "7" : "8" : x > 48 ? "x" : f === 4 ? "8" : "9"; });
    p.rect(39, 42 + y, 3, 30, (x) => x === 1 ? "g" : "G"); p.rect(35, 50 + y, 11, 3, (x, j) => j === 1 ? "g" : "G"); // umgedrehtes Kreuz
    for (let i = 0; i < 9; i++) { const x = 20 + i * 5; p.line(x, 84, x, 88 + mix(i, frame, 3) * 5, "8"); }
    for (const s of [-1, 1]) { const up = wind ? 1 : hit ? 0.5 : 0, ex = 40 + s * (17 + up * 3), ey = 52 + y - up * 16, hx = 40 + s * (up ? 24 + up * 3 : 4), hy = 54 + y - up * 38; bone(p, 40 + s * 10, 42 + y, ex, ey, 9, 11, s < 0 ? RED : ["9", "9", "x"]); bone(p, ex, ey, hx, hy, 10, 6, s < 0 ? RED : ["9", "9", "x"]); ball(p, hx, hy - (up ? 3 : 0), 2.6, 3, BONE, 0); fingers(p, hx, hy - 3, 0, -5, "w", 3, 1.4); if (up) { ball(p, hx, hy - 13, 4.4, 4.4, ["7", "8", "9"], 0.1); p.put(hx - 1, hy - 15, "w"); } }
    p.poly([[24, 50 + y], [25, 20 + y], [31, 9 + y], [40, 6 + y], [49, 9 + y], [55, 20 + y], [56, 50 + y], [47, 44 + y], [40, 40 + y], [33, 44 + y]], (x, j) => x < 29 ? "u" : x > 51 ? "X" : mix(x, j >> 3, 5) < 0.3 ? "u" : "v"); // Schleier
    const hy = 24 + y; ball(p, 40, hy, 8, 10, ["w", "w", "e"], 0.05); p.rect(33, hy - 10, 15, 4, (x, j) => j === 3 ? "E" : "w");
    for (const s of [-1, 1]) { p.rect(40 + s * 4 - 1.5, hy - 2, 4, 3, "k"); if (pose !== "stun") p.rect(40 + s * 4 - 0.5, hy - 1, 2, 1, "*"); p.line(40 + s * 4, hy + 1, 40 + s * 4, hy + 8, "8"); p.line(40 + s * 4 + 1, hy + 1, 40 + s * 4 + 1, hy + 5, "9"); } p.rect(38, hy + 5, 4, hit || wind ? 4 : 1, hit || wind ? "k" : "R");
    return p.outline().rows;
  },
  pflanzer(pose, frame) { // langer Mantel, breiter Hut, Spaten. Auf dem Rücken trägt er Setzlinge
    const p = new Painter(92, 98, 37), step = gait(frame), y = frame % 2, wind = pose === "wind", hit = pose === "hit", x0 = hit ? 3 : wind ? -2 : 0;
    p.poly([[24 + x0, 40 + y], [60 + x0, 40 + y], [57 + x0, 66], [27 + x0, 66]], (x, j) => (x + j) % 4 === 0 || (x - j + 90) % 4 === 0 ? "Y" : "U"); // Korb
    for (const [x, h, gold] of [[27, 22, 1], [33, 13, 0], [52, 12, 0], [58, 20, 1], [62, 30, 0]]) { p.line(x + x0, 42 + y, x + x0 + (x < 42 ? -3 : 3), h + y, "T"); p.line(x + x0 + 1, 42 + y, x + x0 + (x < 42 ? -2 : 4), h + y, "U"); for (const [a, b] of [[-4, 0], [-1, -3], [2, -1], [-3, 4], [3, 4]]) p.rect(x + x0 + (x < 42 ? -3 : 3) + a, h + b + y, 3, 2, (i, j) => j ? gold ? "G" : "l" : gold ? "g" : "j"); }
    for (const s of [-1, 1]) { const l = step * s; bone(p, 42 + s * 5, 74, 42 + s * 7 + l * 2, 88 - (l > 0 ? 2 : 0), 8, 7, ["v", "X", "k"]); p.rect(42 + s * 7 + l * 2 - 5, 88 - (l > 0 ? 2 : 0), 11, 5, (x, j) => j === 4 ? "k" : x < 4 ? "T" : "U"); }
    p.poly([[28 + x0, 38 + y], [56 + x0, 38 + y], [60, 58], [64 + step, 84], [54, 81], [43, 86], [31, 81], [20 + step, 84], [24, 58]], (x, j) => { const f = (x + (j >> 4)) % 8; return j > 78 && mix(x, j, 4) < 0.25 ? "." : x > 41 && x < 44 ? "k" : f === 0 ? "k" : x < 33 ? f < 4 ? "u" : "v" : x > 53 ? "X" : f === 3 ? "u" : "v"; }); for (let j = 44; j < 74; j += 7) p.rect(45, j + y, 2, 2, "G");
    const left = wind ? [18, 40 + y] : [22 - step, 62 + y]; bone(p, 30 + x0, 42 + y, 20, 52 + y, 8, 7, DARK); bone(p, 20, 52 + y, ...left, 7, 5, DARK); fingers(p, ...left, 0, wind ? -8 : 8, "C", 4, 2.6); ball(p, left[0], left[1] + (wind ? -9 : 9), 2.6, 2.6, ["*", "g", "G"], 0); // glühender Samen in Wurzelfingern
    const hand = wind ? [74, 26] : hit ? [66, 58] : [68, 54 + y], elbow = wind ? [72, 42] : hit ? [70, 48] : [68, 46 + y], a = wind ? [84, 52] : hit ? [84, 36] : [70, 28 + y], b = wind ? [64, 4] : hit ? [36, 82] : [70, 84];
    bone(p, ...a, ...b, 3.4, 3.4, ["t", "T", "U"]); { const t = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(t), s = Math.sin(t), at = (u, v) => [b[0] + c * u - s * v, b[1] + s * u + c * v]; p.poly([at(-6, -6), at(-6, 6), at(5, 6), at(11, 0), at(5, -6)], (x, j) => mix(x >> 1, j >> 1, 5) < 0.2 ? "R" : (x + j) % 5 ? "q" : "J"); p.line(...at(5, 6), ...at(11, 0), "w"); p.line(...at(11, 0), ...at(5, -6), "w"); const g1 = [a[0] - c * 2 - s * 5, a[1] - s * 2 + c * 5], g2 = [a[0] - c * 2 + s * 5, a[1] - s * 2 - c * 5]; bone(p, ...g1, ...g2, 3, 3, ["t", "T", "U"]); } // Spaten
    bone(p, 55 + x0, 42 + y, ...elbow, 8, 7, ["v", "v", "X"]); bone(p, ...elbow, ...hand, 7, 5, ["v", "v", "X"]); ball(p, ...hand, 3.4, 3.4, BARK);
    const hx = 42 + x0, hy = 27 + y; ball(p, hx, hy + 2, 7.6, 9, ["X", "k", "k"], 0); p.poly([[hx - 9, hy + 14], [hx - 7, hy + 6], [hx + 7, hy + 6], [hx + 9, hy + 14]], (x) => x < hx ? "u" : "X");
    for (const s of [-1, 1]) p.rect(hx + s * 3.4 - 1, hy, 3, pose === "stun" ? 1 : 2, "*"); if (pose !== "walk") { p.rect(hx - 4, hy + 6, 9, 3, "k"); for (let x = -4; x <= 4; x += 2) p.put(hx + x, hy + 6, "e"); }
    ball(p, hx, hy - 4, 18, 4, ["u", "v", "X"], 0.1); p.poly([[hx - 9, hy - 5], [hx - 7, hy - 16], [hx + 2, hy - 18], [hx + 8, hy - 15], [hx + 9, hy - 5]], (x) => x < hx - 3 ? "u" : x > hx + 4 ? "X" : "v"); p.rect(hx - 9, hy - 8, 19, 2, (x, j) => j ? "f" : "G"); p.line(hx + 9, hy - 8, hx + 15, hy - 18, "e"); p.line(hx + 10, hy - 9, hx + 14, hy - 17, "w"); // Hut mit Feder
    return p.outline().rows;
  },
  letztesonne(pose, frame) { // schwebende Maske mit schwarzen Armen
    const p = new Painter(108, 104, 38), y = [0, -1, 0, 1][frame], wind = pose === "wind", hit = pose === "hit", cx = 54, cy = 48 + y;
    for (const [s, a0] of [[-1, 0.5], [1, 0.5], [-1, -0.35], [1, -0.35]]) { const low = a0 > 0, wave = Math.sin(frame * Math.PI / 2 + a0 * 4) * 2, up = wind ? -16 : hit ? 8 : 0, ex = cx + s * (low ? 34 : 38), ey = cy + (low ? 28 : -6) + wave + up * 0.5, hx = cx + s * (low ? 24 : 46), hy = cy + (low ? 46 : -26) + wave + up; bone(p, cx + s * 16, cy + a0 * 20, ex, ey, 7, 5, ["X", "k", "k"]); bone(p, ex, ey, hx, hy, 5, 4, ["X", "k", "k"]); fingers(p, hx, hy, 0, low && !wind ? 7 : -7, "X", 5, 2.2); if (!low) ball(p, hx, hy - 1, 2, 2, ["*", "*", "g"], 0); }
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + frame * Math.PI / 32, long = i % 2 ? 30 : 38 + (wind ? 4 : 0), w = i % 2 ? 0.09 : 0.13; p.poly([[cx + Math.cos(a - w) * 22, cy + Math.sin(a - w) * 22], [cx + Math.cos(a) * long, cy + Math.sin(a) * long], [cx + Math.cos(a + w) * 22, cy + Math.sin(a + w) * 22]], (x, j) => (x - cx) * 0.6 + (j - cy) * 0.8 < 0 ? "g" : i % 2 ? "f" : "G"); }
    ball(p, cx, cy, 23, 23, GOLD, 0.12); for (let a = 0; a < 6.28; a += 0.03) p.put(cx + Math.cos(a) * 19.5, cy + Math.sin(a) * 19.5, "f"); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; p.rect(cx + Math.cos(a) * 21.5 - 0.5, cy + Math.sin(a) * 21.5 - 0.5, 1, 1, "F"); }
    const open = wind || hit; for (const s of [-1, 1]) { ball(p, cx + s * 8, cy - 4, 5, open ? 4 : 1.6, ["k", "k", "k"], 0); if (pose !== "stun") p.rect(cx + s * 8 - (open ? 2 : 3), cy - 5 + (open ? 0 : 1), open ? 4 : 6, open ? 3 : 1, "*"); bone(p, cx + s * 3, cy - 9, cx + s * 14, cy - 12, 2.6, 2, ["g", "f", "F"]); p.line(cx + s * 8, cy, cx + s * 7, cy + 15, "x"); p.line(cx + s * 9, cy, cx + s * 8.4, cy + 10, "9"); }
    bone(p, cx, cy - 6, cx, cy + 4, 3, 5, ["g", "G", "f"]); const m = hit ? 7 : wind ? 5 : 1.6; ball(p, cx, cy + 11, 7, m, ["k", "k", "k"], 0); if (open) for (let x = -5; x <= 5; x += 2) { p.rect(cx + x, cy + 11 - m + 1, 1, 2, "e"); }
    for (const [x, j, l, d] of [[-14, -16, 16, 0.6], [12, 2, 14, -0.4], [-4, 14, 8, 1]]) for (let i = 0; i < l; i++) p.put(cx + x + i * d + Math.sin(i * 1.1) * 1.5, cy + j + i * 0.9, "F");
    return p.outline().rows;
  },
};
