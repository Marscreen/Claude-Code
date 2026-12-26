// BILDER DER MEUTE: Kahlwolf, Knochenschütze, Sargträger, Trommler, Nadelbein, Halber, Blähling und Kistenmaul.
// Gleiche Haltungen wie in 05d: walk (frame 0 bis 3), wind, hit, stun, dazu still beim Kistenmaul.
function wider(width, height, salt, more) { const p = new Painter(width + more * 2, height, salt), put = p.put.bind(p); p.put = (x, y, key) => put(x + more, y, key); return p; } // Rand links und rechts für weite Schläge
Object.assign(FOE_ART, {
  kahlwolf(pose, frame, back) { // Wolf ohne Fell, man sieht jede Rippe. Schaut nach rechts
    const p = wider(48, 32, 21, 4), skin = ["M", "c", "C"], low = pose === "wind" ? 4 : pose === "stun" ? 3 : 0, far = pose === "hit" ? 4 : pose === "wind" ? -3 : 0, y = low + (pose === "walk" ? [0, -1, 0, -1][frame] : 0);
    const swing = pose === "walk" ? [[-3, 3, 2, -2], [0, 1, -1, 1], [3, -2, -3, 3], [1, 0, 1, -1]][frame] : pose === "hit" ? [-8, -6, 8, 6] : pose === "wind" ? [-3, -1, 2, 4] : [-2, 2, -1, 3], lift = pose === "walk" ? [[0, 2, 0, 1], [2, 0, 1, 0], [0, 1, 0, 2], [1, 0, 2, 0]][frame] : pose === "hit" ? [3, 5, 6, 8] : [0, 0, 0, 0];
    const leg = (x, j, n, thigh, tones) => { const fx = x + swing[n], fy = 29 - lift[n], kx = x + swing[n] * 0.35 + (n < 2 ? -2 : 1.5), ky = (j + fy) / 2 + 1; bone(p, x, j, kx, ky, thigh, 2.6, tones); bone(p, kx, ky, fx, fy, 2.2, 1.7, tones); p.rect(fx - 1, fy, 4, 1, "p"); };
    leg(13, 16 + y, 1, 5, ["C", "p", "p"]); leg(29, 16 + y, 3, 3.6, ["C", "p", "p"]); // die hinteren Beine liegen im Schatten
    p.line(9, 14 + y, 4, 17 + y + (frame % 2), "C"); p.line(4, 17 + y + (frame % 2), 1, 23 + y, "C"); p.line(9, 15 + y, 5, 18 + y, "p"); // Schwanz wie bei einer Ratte
    ball(p, 13, 14 + y, 5.4, 5, skin, 0.3); bone(p, 13, 13 + y, 28 + far * 0.4, 12 + y, 7.6, 8.6, skin); ball(p, 28 + far * 0.4, 13.5 + y, 5.4, 6.2, skin, 0.3);
    for (let i = 0; i < 5; i++) { const x = 18 + i * 2.6 + far * 0.3; p.line(x, 11 + y, x - 1, 16 + y + (i > 2 ? 1 : 0), "p"); p.put(x + 1, 11 + y, "M"); } p.rect(16, 16 + y, 6, 2, (x, j) => j ? "." : "p"); // eingefallener Bauch
    for (let i = 0; i < 9; i++) { const x = 11 + i * 2.2 + far * 0.3, h = 1 + Math.floor(mix(i, 5, 21) * 3); p.line(x, 9 + y - (i > 5 ? 1 : 0), x - 1, 9 + y - h - (i > 5 ? 1 : 0), i % 3 ? "6" : "5"); } // ein paar letzte Borsten
    leg(12, 16 + y, 0, 5.4, skin); leg(30, 16 + y, 2, 4, skin);
    const hx = 37 + far + (pose === "wind" ? -1 : 0), hy = (pose === "stun" ? 17 : pose === "wind" ? 12 : 7) + (pose === "stun" ? 0 : y); bone(p, 29 + far * 0.4, 11 + y, hx - 1, hy + 1, 7, 5, skin);
    ball(p, hx, hy, 4.2, 3.7, skin, 0.2); const open = pose === "hit" ? 4 : pose === "wind" ? 2 : 0; bone(p, hx + 2, hy + 0.6, hx + 8.4, hy + 1.2 - open * 0.3, 3.4, 2, skin); p.rect(hx + 8, hy - (open ? 1 : 0), 2, 2, "k"); // Schnauze
    if (open) { p.poly([[hx + 1, hy + 2], [hx + 8, hy + 2], [hx + 7, hy + 3 + open], [hx + 1, hy + 4]], "9"); bone(p, hx + 1, hy + 3 + open * 0.5, hx + 7, hy + 3 + open, 1.8, 1.4, ["c", "C", "p"]); for (const x of [3, 5, 7]) { p.put(hx + x, hy + 2, "w"); p.put(hx + x, hy + 3, x === 7 ? "w" : "."); } } else { p.line(hx + 2, hy + 2, hx + 8, hy + 2, "p"); p.put(hx + 6, hy + 3, "w"); p.put(hx + 3, hy + 3, "w"); }
    p.poly([[hx - 4, hy - 2], [hx - 5, hy - 8], [hx - 1, hy - 3]], (x, j) => x ? "C" : "p"); p.poly([[hx - 1, hy - 3], [hx, hy - 8], [hx + 2, hy - 3]], (x) => x > hx ? "9" : "c"); // zerfetzte Ohren
    if (!back) { p.rect(hx, hy - 1, 3, 2, "k"); p.put(hx + 1, hy - (pose === "stun" ? 0 : 1), "*"); p.put(hx + 2, hy - (pose === "stun" ? 0 : 1), "*"); }
    return p.outline().rows;
  },
  knochenschuetze(pose, frame, back) { // Gerippe mit Bogen. Schaut nach rechts
    const p = new Painter(38, 40, 23), step = gait(frame), y = (frame % 2) + (pose === "stun" ? 2 : 0), rib = ["w", "e", "E"], lean = pose === "wind" ? -1 : pose === "hit" ? 1 : 0;
    for (const [x, s, tones] of [[14, -1, ["e", "E", "T"]], [18, 1, rib]]) { const lift = s * step > 0 ? 2 : 0, fx = x + s * step * 2; bone(p, x, 25, (x + fx) / 2 + 1, 30 - lift, 2.4, 2, tones); bone(p, (x + fx) / 2 + 1, 30 - lift, fx, 36 - lift, 2, 1.8, tones); p.rect(fx - 1, 36 - lift, 4, 1, "E"); p.put((x + fx) / 2 + 1, 30 - lift, "w"); }
    p.poly([[11, 23], [21, 23], [22 + step, 30], [19, 28], [17, 31], [14, 28], [11 + step, 30]], (x, j) => mix(x, j >> 1, 5) < 0.25 ? "p" : x < 15 ? "c" : "C"); // Lumpen um die Hüfte
    p.line(16 + lean * 0.5, 13 + y, 16, 25, "E"); p.line(15 + lean * 0.5, 13 + y, 15, 25, "e"); ball(p, 16, 24, 4.2, 1.9, rib, 0.1);
    for (let i = 0; i < 4; i++) { const j = 14 + i * 2.2 + y, w = [5, 5.4, 4.8, 3.6][i]; for (let x = -w; x <= w; x++) if (!back || Math.abs(x) > 1) p.put(16 + x + lean * 0.4, j + (Math.abs(x) > w - 1.4 ? 1 : 0), x < -1 ? "w" : x > 3 ? "E" : "e"); for (let x = -w + 2; x < w - 1; x++) p.put(16 + x + lean * 0.4, j + 1, x === 0 || x === -1 ? "E" : "k"); }
    const hold = pose === "stun" ? [25, 27] : pose === "walk" ? [26, 21 + y] : [29, 15 + y], pull = pose === "wind" ? [13, 14 + y] : pose === "hit" ? [10, 15 + y] : [8 - step, 24 + y];
    const bowAt = (bx, by, half, bend) => { for (let j = -half; j <= half; j++) { const x = bx + Math.round((1 - (j / half) ** 2) * bend); p.put(x, by + j, Math.abs(j) < 2 ? "V" : j < 0 ? "M" : "c"); p.put(x + 1, by + j, "p"); } p.put(bx, by - half, "w"); p.put(bx, by + half, "w"); };
    bone(p, 20 + lean, 15 + y, (20 + hold[0]) / 2, (15 + hold[1]) / 2 + y + (pose === "walk" ? 2 : 0), 2.4, 2, rib); bone(p, (20 + hold[0]) / 2, (15 + hold[1]) / 2 + y + (pose === "walk" ? 2 : 0), ...hold, 2, 1.8, rib);
    bowAt(hold[0] - (pose === "wind" ? 2 : 1), hold[1], 10, pose === "wind" ? 5 : 3); const bx = hold[0] - (pose === "wind" ? 2 : 1); // Bogen, gespannt oder nicht
    if (pose === "wind") { p.line(bx, hold[1] - 10, pull[0] + 1, hold[1], "J"); p.line(bx, hold[1] + 10, pull[0] + 1, hold[1], "J"); p.line(pull[0], hold[1], hold[0] + 5, hold[1], "Y"); p.rect(hold[0] + 5, hold[1] - 1, 2, 3, "J"); p.put(hold[0] + 7, hold[1], "w"); p.put(pull[0], hold[1] - 1, "8"); p.put(pull[0], hold[1] + 1, "8"); } else p.line(bx, hold[1] - 10, bx, hold[1] + 10, "J");
    bone(p, 12 + lean, 15 + y, (12 + pull[0]) / 2 - 2, (15 + pull[1]) / 2 + 2, 2.4, 2, ["e", "E", "T"]); bone(p, (12 + pull[0]) / 2 - 2, (15 + pull[1]) / 2 + 2, ...pull, 2, 1.8, rib);
    if (pose !== "wind") { for (const [x, l] of [[9, 0], [11, 1], [7, 1]]) { p.line(x, 14 + y - l, x - 2, 8 + y - l, "Y"); p.rect(x - 3, 6 + y - l, 2, 3, "8"); } } // Pfeile im Rücken
    const hx = 16 + lean, hy = 7 + y + (pose === "stun" ? 2 : 0); ball(p, hx, hy, 5, 4.6, rib, 0.1); p.rect(hx - 2, hy + 4, 5, 3, (x, j) => j === 1 ? (x % 2 ? "k" : "w") : "e");
    p.poly([[hx - 6, hy], [hx - 5, hy - 5], [hx, hy - 7], [hx + 5, hy - 4], [hx + 5, hy - 2], [hx - 2, hy - 2], [hx - 3, hy + 4], [hx - 6, hy + 6]], (x, j) => mix(x, j, 3) < 0.2 ? "p" : x < hx - 2 ? "c" : "C"); // zerrissene Kapuze
    if (back) p.rect(hx - 4, hy - 3, 8, 7, (x, j) => mix(x, j, 3) < 0.2 ? "p" : "C"); else { p.rect(hx - 2, hy - 1, 3, 3, "k"); p.rect(hx + 2, hy - 1, 3, 3, "k"); p.put(hx + 3, hy, "*"); if (pose !== "stun") p.put(hx - 1, hy, "*"); p.put(hx + 1, hy + 2, "k"); }
    return p.outline().rows;
  },
  sargtraeger(pose, frame, back, bare) { // Kerl mit Sargdeckel als Schild. bare = der Deckel ist hin
    const p = new Painter(42, 46, 25), step = gait(frame), y = frame % 2, skin = ["J", "q", "Q"], lean = pose === "hit" ? 2 : pose === "wind" ? -1 : 0;
    for (const s of [-1, 1]) { const lift = s * step > 0 ? 2 : 0; bone(p, 21 + s * 5, 31, 21 + s * 5 + step * s, 42 - lift, 6, 5, ["Q", "W", "k"]); p.rect(18 + s * 5 + step * s, 42 - lift, 7, 2, "U"); }
    ball(p, 21 + lean, 22 + y, 11, 10.5, ["c", "C", "p"], 0.5); p.rect(12 + lean, 28 + y, 19, 3, (x) => x > 7 && x < 11 ? "Y" : "U"); // speckiger Mantel mit Gürtel
    p.line(21 + lean, 14 + y, 21 + lean, 27 + y, "p"); for (const j of [17, 21, 25]) p.put(22 + lean, j + y, "Y");
    const up = pose === "wind", arm = up ? [[8, 14], [10, 5]] : pose === "hit" ? [[7, 24], [11, 32]] : [[7, 23], [10, 27]];
    for (const s of [-1, 1]) { const flip = x => 21 + s * (21 - x); bone(p, flip(12) + lean, 17 + y, flip(arm[0][0]), arm[0][1] + y, 6, 5, ["c", "C", "p"]); bone(p, flip(arm[0][0]), arm[0][1] + y, flip(arm[1][0]), arm[1][1] + y, 5, 4, ["c", "C", "p"]); }
    const hx = 21 + lean, hy = 9 + y; ball(p, hx, hy, 5.6, 6, back ? ["q", "Q", "W"] : skin, 0.25); p.line(hx - 3, hy - 6, hx - 5, hy - 3, "W"); p.line(hx + 1, hy - 6, hx + 2, hy - 2, "W"); p.put(hx - 6, hy + 1, "Q"); p.put(hx + 6, hy + 1, "W"); // kahler, rissiger Kopf
    if (!back) { p.rect(hx - 4, hy - 1, 3, 3, "k"); p.rect(hx + 1, hy - 1, 3, 3, "k"); p.put(hx - 3, hy + (pose === "stun" ? 1 : 0), "*"); p.put(hx + 2, hy + (pose === "stun" ? 1 : 0), "*"); p.rect(hx - 3, hy + 4, 6, pose === "walk" ? 1 : 2, "k"); for (const x of [-3, -1, 1]) p.put(hx + x, hy + 4, "e"); }
    if (!bare) {
      const top = up ? -1 : pose === "hit" ? 22 : pose === "stun" ? 24 : 15, high = pose === "hit" ? 20 : 25, left = pose === "stun" ? 28 : 11 + lean, w = pose === "stun" ? 7 : 20; // Sargdeckel mit Kreuz
      const shape = back && pose !== "wind" ? [] : [[left + w * 0.25, top], [left + w * 0.75, top], [left + w, top + high * 0.28], [left + w * 0.8, top + high], [left + w * 0.2, top + high], [left, top + high * 0.28]];
      if (shape.length) { p.poly(shape, "p"); p.poly(shape.map(([x, j]) => [left + w / 2 + (x - left - w / 2) * 0.86, top + high / 2 + (j - top - high / 2) * 0.9]), (x, j) => (x - left) % 5 === 0 ? "U" : mix(x, j >> 2, 7) < 0.22 ? "T" : x < left + w * 0.45 ? "t" : mix(x, j >> 1, 9) < 0.3 ? "U" : "T");
        if (w > 10) { p.rect(left + w / 2 - 1, top + 4, 3, high - 9, (x) => x ? x > 1 ? "f" : "G" : "g"); p.rect(left + w / 2 - 5, top + 8, 11, 3, (x, j) => j ? j > 1 ? "f" : "G" : "g"); for (const [x, j] of [[0.3, 0.06], [0.7, 0.06], [0.1, 0.3], [0.88, 0.3], [0.28, 0.9], [0.7, 0.9]]) p.rect(left + w * x, top + high * j, 2, 2, (i, n) => i || n ? "Q" : "J"); p.line(left + 3, top + high * 0.6, left + 7, top + high * 0.72, "U"); } }
      for (const s of [-1, 1]) if (pose !== "stun" && !back) { const x = left + w / 2 + s * w * 0.46, j = top + high * (up ? 0.55 : 0.42); ball(p, x, j, 2.4, 2.4, skin, 0); p.line(x - s, j - 1, x - s * 2, j - 1, "W"); p.line(x - s, j + 1, x - s * 2, j + 1, "W"); } // Finger am Rand
    } else for (const s of [-1, 1]) ball(p, 21 + s * (21 - arm[1][0]), arm[1][1] + y, 2.8, 2.8, skin, 0);
    return p.outline().rows;
  },
  trommler(pose, frame, back) { // Kind in alter Uniform mit viel zu großer Trommel
    const p = new Painter(32, 40, 27), step = gait(frame), y = frame % 2, coat = ["b", "B", "X"], beat = pose === "wind" ? 2 : pose === "hit" ? 0 : pose === "stun" ? -1 : frame % 2;
    for (const s of [-1, 1]) { const lift = s * step > 0 ? 2 : 0; bone(p, 16 + s * 3, 30, 16 + s * 3 + step * s, 36 - lift, 3.4, 3, ["e", "E", "T"]); p.rect(14 + s * 3 + step * s, 36 - lift, 5, 2, "k"); }
    p.poly([[10, 18 + y], [22, 18 + y], [24, 31], [8, 31]], (x) => x < 13 ? "b" : x > 20 ? "X" : "B"); if (back) { p.line(11, 19 + y, 21, 29, "e"); p.line(21, 19 + y, 11, 29, "e"); }
    for (const [s, high] of [[-1, beat === 2 || (beat === 0 && pose === "walk")], [1, beat >= 1]]) { const hx = 16 + s * (high ? 11 : 8), hy = (pose === "stun" ? 29 : high ? pose === "wind" ? 10 : 17 : 23) + y; bone(p, 16 + s * 5, 19 + y, 16 + s * 9, 22 + y - (pose === "wind" ? 4 : 0), 3.6, 3, coat); bone(p, 16 + s * 9, 22 + y - (pose === "wind" ? 4 : 0), hx, hy, 3, 2.6, coat); p.rect(hx - 1, hy - 1, 2, 2, "S");
      if (!back) { const tx = 16 + s * (high ? 6 : 3), ty = high ? hy - 7 : 23 + y; p.line(hx, hy, tx, ty, "w"); p.line(hx, hy + 1, tx, ty + 1, "E"); p.rect(tx - 1, ty - 1, 3, 3, (i, j) => i + j < 2 ? "w" : "e"); } } // Schlägel aus Knochen
    if (!back) { ball(p, 16, 30, 9, 6.6, ["9", "x", "V"], 0.1); p.rect(7, 27, 19, 7, (x, j) => j === 0 || j === 6 ? "G" : (x + j) % 6 === 0 ? "e" : (x * 3 + j) % 7 === 0 ? "9" : "R"); ball(p, 16, 26, 9.4, 3.4, ["w", "e", "E"], 0.2); p.line(13, 25, 14, 28, "S"); p.line(18, 24, 20, 26, "S"); } // das Fell ist mal wer gewesen
    const hy = 14 + y + (pose === "stun" ? 2 : 0); ball(p, 16, hy, 5, 4.8, back ? ["h", "i", "i"] : ["w", "e", "E"], 0.1);
    if (!back) { p.rect(12, hy - 2, 4, 3, "k"); p.rect(17, hy - 2, 4, 3, "k"); p.put(14, hy - 1, "*"); p.put(18, hy - 1, "*"); p.line(13, hy + 3, 19, hy + 3, "k"); for (const x of [13, 15, 17, 19]) p.put(x, hy + 2, "k"); }
    p.rect(11, hy - 12, 11, 9, (x, j) => j === 7 ? "G" : j > 7 ? "k" : x < 3 ? "b" : x > 8 ? "X" : "B"); p.rect(10, hy - 4, 13, 1, "k"); p.rect(11, hy - 13, 11, 1, "n"); p.rect(15, hy - 9, 3, 3, (x, j) => x === 1 || j === 1 ? "g" : "f"); p.poly([[16, hy - 13], [14, hy - 17], [18, hy - 18], [18, hy - 13]], (x, j) => (x + j) % 3 ? "8" : "9"); // Helm mit Federbusch
    return p.outline().rows;
  },
  nadelbein(pose, frame, back) { // Nadelkissen auf acht Nadeln mit Puppengesicht
    const p = new Painter(46, 32, 29), rear = pose === "wind" ? 4 : pose === "hit" ? -2 : pose === "stun" ? -4 : 0, cy = 17 - rear + (pose === "walk" ? frame % 2 : 0);
    const legs = [[-1, 0], [-1, 1], [-1, 2], [-1, 3], [1, 0], [1, 1], [1, 2], [1, 3]];
    legs.forEach(([s, i]) => { const go = pose === "walk" ? ((frame + i + (s > 0 ? 2 : 0)) % 4 === 0 ? 3 : 0) : 0, front = i === 3 && pose !== "walk" && pose !== "stun", kx = 23 + s * [15, 17, 14, 10][i], ky = cy - [5, 9, 10, 8][i] - (front && pose === "wind" ? 5 : 0), fx = front ? 23 + s * (pose === "wind" ? 13 : 5) : 23 + s * ([21, 19, 15, 10][i] + (pose === "stun" ? 2 : 0)), fy = front ? pose === "wind" ? cy - 14 : 31 : [27, 29, 30, 31][i] - go;
      bone(p, 23 + s * 5, cy - 1, kx, ky, 1.7, 1.5, ["w", "J", "q"]); bone(p, kx, ky, fx, fy, 1.6, 1, ["w", "J", "Q"]); p.rect(kx - 1, ky - 1, 2, 2, "w"); });
    ball(p, 23, cy, 9, 7, ["7", "8", "9"], 0.4); for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.45, x = 23 + Math.cos(a) * 7, y = cy + Math.sin(a) * 5.4; p.line(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, "J"); p.put(x + Math.cos(a) * 4.6, y + Math.sin(a) * 4.6, ["g", "w", "7", "b"][i % 4]); } // Stecknadeln mit bunten Köpfen
    for (let i = 0; i < 5; i++) p.line(15 + i * 4, cy - 4 + (i % 2), 16 + i * 4, cy + 5, "9");
    if (!back) { ball(p, 23, cy + 1.4, 5.2, 5, ["w", "e", "E"], 0); p.rect(18, cy - 4, 11, 2, (x, j) => (x + j) % 3 ? "Y" : "y"); p.rect(17, cy - 3, 2, 6, "Y"); p.rect(28, cy - 3, 2, 6, "Y"); // Puppengesicht mit Knopfauge
      p.rect(20, cy, 2, 2, "k"); p.put(20, cy + (pose === "stun" ? 1 : 0), "*"); p.rect(24, cy - 1, 3, 3, (x, j) => x === 1 && j === 1 ? "*" : "k"); p.put(18, cy + 3, "7"); p.put(27, cy + 3, "7"); p.line(24, cy - 3, 26, cy + 5, "S"); if (pose === "walk") p.rect(22, cy + 4, 2, 1, "9"); else { p.rect(21, cy + 3, 4, 3, "k"); p.put(21, cy + 3, "w"); p.put(24, cy + 3, "w"); } }
    return p.outline().rows;
  },
  halber(pose, frame, back) { // Oberkörper, der sich auf den Händen vorwärts zieht. Schaut nach rechts
    const p = wider(48, 24, 31, 5), step = gait(frame), up = pose === "wind" ? 5 : pose === "hit" ? 2 : 0, far = pose === "hit" ? 5 : pose === "wind" ? -2 : 0, skin = ["s", "S", "o"], y = (pose === "stun" ? 2 : 0) + (frame % 2);
    for (let i = 0; i < 5; i++) { const x = 13 - i * 2.6, j = 18 + Math.sin(i * 1.3 + frame * 1.5) * 1.6; ball(p, x, j, 2.2 - i * 0.2, 1.8, ["7", "8", "9"], 0.2); } p.line(1, 20, 8, 21, "9"); p.line(3, 22, 9, 21, "x"); // was er hinter sich herzieht
    bone(p, 13, 17, 26 + far, 13 + y - up, 9, 10, ["f", "F", "F"]); p.poly([[8, 14], [14, 12 + y], [14, 22], [10, 21], [8, 23], [6, 20]], (x, j) => mix(x, j, 5) < 0.3 ? "9" : "F"); for (const i of [0, 1, 2]) p.line(17 + i * 4 + far * 0.4, 10 + y - up * 0.6, 16 + i * 4 + far * 0.4, 18 + y - up * 0.5, "p"); // zerrissenes Hemd
    const reach = pose === "walk" ? [step * 4, -step * 4] : pose === "hit" ? [9, 7] : pose === "wind" ? [-2, -4] : [2, 5], arm = (n, tones) => { const sx = 27 + far + n * 2, sy = 14 + y - up, hx = 34 + reach[n] + (n ? 2 : 0), hy = pose === "hit" ? 11 + n * 4 : 21, ex = (sx + hx) / 2 - 1, ey = Math.min(sy, hy) - (pose === "hit" ? -1 : 4); bone(p, sx, sy, ex, ey, 4, 3, tones); bone(p, ex, ey, hx, hy, 3, 2.4, tones); for (const a of [-1, 0, 1]) p.line(hx, hy, hx + 4, hy + a * 1.6, tones[0]); p.put(hx + 5, hy + 1, "k"); };
    arm(0, ["S", "o", "O"]); const hx = 32 + far, hy = (pose === "stun" ? 16 : 10) + y - up * 0.9; bone(p, 27 + far, 13 + y - up, hx, hy, 5, 4, skin); ball(p, hx, hy, 4.7, 4.6, back ? ["h", "i", "i"] : skin, 0.2);
    p.poly([[hx - 5, hy - 4], [hx, hy - 6], [hx + 4, hy - 4], [hx + 2, hy - 2], [hx - 1, hy - 2], [hx - 2, hy + 7], [hx - 5, hy + 9], [hx - 7, hy + 5]], (x, j) => (x + (j >> 1)) % 4 ? "i" : "h"); // Haare hängen in Strähnen
    if (!back) { p.rect(hx, hy - 1, 2, 2, "k"); p.rect(hx + 3, hy - 1, 2, 2, "k"); p.put(hx + 1, hy - 1, "*"); p.put(hx + 4, hy - 1, "*"); const open = pose === "walk" ? 1 : pose === "stun" ? 1 : 4; p.rect(hx, hy + 2, 4, open, "k"); p.put(hx, hy + 2, "e"); p.put(hx + 2, hy + 2, "e"); if (open > 2) p.put(hx + 1, hy + 5, "e"); }
    arm(1, skin); return p.outline().rows;
  },
  blaehling(pose, frame, back) { // Haut zum Platzen voll, innen glimmt etwas
    const p = new Painter(38, 38, 33), swell = pose === "wind" ? 3 : pose === "hit" ? 5 : 0, r = 11.4 + swell, y = (frame % 2) - swell * 0.4, cy = 21 + y, step = gait(frame);
    for (const s of [-1, 1]) { const lift = s * step > 0 ? 2 : 0; bone(p, 19 + s * 5, cy + r - 5, 19 + s * 6 + step * s, 35 - lift, 4, 3.4, ["c", "C", "p"]); p.rect(17 + s * 6 + step * s, 35 - lift, 5, 1, "p"); bone(p, 19 + s * (r - 2), cy - 3, 19 + s * (r + 2.4), cy + (swell ? -8 : 4) + step * s, 3, 2.4, ["c", "C", "p"]); }
    ball(p, 19, cy, r, r * 0.95, ["M", "c", "C"], 0.35); const glow = swell ? ["w", "g", "z"] : ["g", "z", "Z"]; ball(p, 20, cy + 3, 5 + swell, 4.4 + swell, glow, 0.5); // Glimmen im Bauch
    for (const [x, j] of [[-7, -5], [6, -6], [-8, 4], [8, 3], [-2, 9], [1, -9]]) { ball(p, 19 + x * r / 12, cy + j * r / 12, 1.7, 1.5, ["7", "8", "9"], 0); p.put(19 + x * r / 12, cy + j * r / 12, "g"); } // Beulen
    for (const [a, l] of [[2.6, 7], [0.5, 6], [1.9, 6], [-2.7, 5]]) { const x = 20 + Math.cos(a) * (5 + swell), j = cy + 3 + Math.sin(a) * (4.4 + swell); p.line(x, j, x + Math.cos(a + 0.4) * l * 0.6, j + Math.sin(a + 0.4) * l * 0.6, "9"); }
    const hy = cy - r + 2; ball(p, 19, hy, 4.4, 3.6, ["M", "c", "C"], 0.2); p.line(15, hy + 3, 23, hy + 3, "p"); p.line(19, hy - 4, 21, hy - 7, "C"); p.put(22, hy - 8, "g"); // Köpfchen ohne Hals
    if (!back) { p.rect(16, hy - 1, 2, 2, "k"); p.rect(21, hy - 1, 2, 2, "k"); p.put(16, hy - 1, "*"); p.put(21, hy - 1, "*"); p.rect(18, hy + 1, 3, swell ? 3 : 1, "k"); }
    return p.outline().rows;
  },
  kistenmaul(pose, frame, back) { // sieht aus wie eine Truhe, bis es den Deckel aufmacht. Gleiche Farben wie die echten Truhen
    if (pose === "still") return RUIN_ART.chest();
    const p = new Painter(30, 38, 35), hop = pose === "stun" ? 0 : pose === "hit" ? 5 : [0, 2, 0, 1][frame], open = pose === "wind" ? 12 : pose === "hit" ? 3 : pose === "stun" ? 9 : [4, 6, 4, 5][frame], base = 34 - hop, left = 5, top = base - 9 - open;
    for (let i = 0; i < 6; i++) { const x = left + 2 + i * 3.4, d = ((i + frame) % 2 ? 1.5 : -1) * (pose === "stun" ? 0.3 : 1); bone(p, x, base - 1, x + d, 36, 2, 1.5, ["s", "S", "o"]); p.put(x + d + 1, 36, "o"); } // läuft auf Fingern
    p.rect(left + 1, top, 18, open + 3, (x, y) => mix(x, y, 9) < 0.2 ? "x" : "k");
    p.rect(left, base - 9, 20, 9, (x, y) => x === 3 || x === 16 ? "Y" : y === 8 ? "p" : (x + y * 2) % 7 === 0 ? "p" : "C");
    for (let i = 0; i < 5; i++) { p.poly([[left + 1 + i * 3.8, base - 9], [left + 4.4 + i * 3.8, base - 9], [left + 2.7 + i * 3.8, base - 13]], "w"); p.poly([[left + 1 + i * 3.8, top], [left + 4.4 + i * 3.8, top], [left + 2.7 + i * 3.8, top + 4]], "e"); }
    if (!back) for (const x of [4, 12]) { const e = top + (open > 7 ? 5 : 1); p.rect(left + x, e, open > 7 ? 3 : 1, 2, "*"); if (open > 7) p.put(left + x + 1, e + 1, "k"); } // zwei Augen im Dunkeln
    if (pose !== "walk" || frame === 1) { p.line(left + 9, base - 9, left + 12, base - 4, "7"); p.line(left + 10, base - 9, left + 13, base - 4, "8"); p.line(left + 11, base - 9, left + 14, base - 3, "9"); } // Zunge hängt raus
    p.rect(left, top - 7, 20, 7, (x, y) => y === 0 ? x === 0 || x === 19 ? "." : "M" : x === 3 || x === 16 ? "Z" : y === 6 ? "p" : "c"); p.rect(left + 8, top - 2, 4, 4, (x, y) => y === 0 || x === 0 ? "z" : "Z"); p.rect(left + 9, top, 2, 1, "k");
    return p.outline().rows;
  },
});
FOE_ART.sarglos = (pose, frame, back) => FOE_ART.sargtraeger(pose, frame, back, true);
