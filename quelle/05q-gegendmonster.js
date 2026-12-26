// BILDER DER BEWOHNER: Moorleiche, Köhler, Aschling, Marmorwitwe, Wiedergänger, Nachbarn und Nachtwächter.
// Gleiche Haltungen wie in 05d: walk (frame 0 bis 3), wind, hit, stun, still.
const faceDots = (p, x, y, wide, stun) => { p.put(x, y + (stun ? 1 : 0), "*"); p.put(x + wide, y, "*"); };
Object.assign(FOE_ART, {
  moorleiche(pose, frame, back) { // Haut wie altes Leder, rotes Haar, ein Strick um den Hals. Schaut nach rechts
    const p = wider(38, 42, 61, 5), step = gait(frame), y = frame % 2 + (pose === "stun" ? 3 : 0), hide = ["M", "c", "C"], lean = pose === "hit" ? 5 : pose === "wind" ? -3 : 1, open = pose === "hit" || pose === "wind";
    for (const [s, tones] of [[-1, ["C", "p", "p"]], [1, hide]]) { const lift = s * step > 0 ? 3 : 0, fx = 17 + s * 3 + s * step * 3; bone(p, 17 + s * 2, 26, 17 + s * 4, 32 - lift * 0.5, 4.4, 3.6, tones); bone(p, 17 + s * 4, 32 - lift * 0.5, fx, 38 - lift, 3.4, 2.6, tones); p.rect(fx - 1, 38 - lift, 5, 2, "p"); }
    bone(p, 17, 26, 18 + lean, 15 + y, 8.4, 9.4, hide); for (let i = 0; i < 4; i++) p.line(15 + lean * 0.7, 16 + i * 2.4 + y, 21 + lean * 0.8, 16.6 + i * 2.4 + y, "p"); p.poly([[11, 22], [23, 23], [24, 30], [20, 28], [17, 31], [14, 28], [10, 30]], (x, j) => mix(x, j >> 1, 6) < 0.3 ? "D" : (x + j) % 5 ? "n" : "U"); // Rippen, Lendentuch
    const arm = (dx, dy, tones, off) => { const sx = 19 + lean + off, sy = 16 + y, hx = sx + dx, hy = sy + dy, ex = (sx + hx) / 2 - (open ? 1 : 2), ey = (sy + hy) / 2 + (open ? -3 : 2); bone(p, sx, sy, ex, ey, 3.8, 3, tones); bone(p, ex, ey, hx, hy, 3, 2.2, tones); for (const j of [-2, 0, 2]) p.line(hx, hy, hx + 4, hy + j + (open ? 0 : 2), "C"); };
    const reach = pose === "hit" ? [15, 0] : pose === "wind" ? [6, -10] : pose === "stun" ? [3, 12] : [11, 2 + step]; arm(reach[0] - 2, reach[1] + 2, ["C", "p", "p"], -3);
    const hx = 21 + lean, hy = 8 + y; ball(p, hx, hy, 5, 5.4, back ? ["Z", "f", "F"] : hide, 0.3); p.poly([[hx - 6, hy - 2], [hx - 2, hy - 7], [hx + 4, hy - 6], [hx + 5, hy - 3], [hx - 1, hy - 3], [hx - 2, hy + 6], [hx - 4, hy + 9], [hx - 7, hy + 6]], (x, j) => (x * 2 + j) % 5 < 2 ? "f" : x < hx - 3 ? "Z" : "H"); // rote Strähnen
    p.rect(hx - 4, hy + 5, 8, 2, (x, j) => (x + j) % 3 ? "Y" : "y"); p.line(hx - 3, hy + 7, hx - 5, hy + 15, "Y"); p.put(hx - 5, hy + 16, "y"); // Strick
    if (!back) { p.rect(hx, hy - 1, 2, 2, "k"); p.rect(hx + 3, hy - 1, 2, 2, "k"); faceDots(p, hx + 1, hy - 1, 3, pose === "stun"); p.rect(hx + 1, hy + 2, 3, open ? 4 : 2, "k"); if (open) { p.put(hx + 1, hy + 2, "e"); p.put(hx + 3, hy + 2, "e"); } }
    arm(...reach, hide, 1); for (let i = 0; i < 9; i++) { const x = 11 + mix(i, 1, 61) * 15 + lean * 0.6, j = 12 + mix(i, 2, 61) * 20; if (p.rows[Math.round(j)]?.[Math.round(x) + 5] !== ".") { p.put(x, j, "m"); if (i % 3 === 0) p.put(x, j + 1, "d"); } } // Moos
    return p.outline().rows;
  },
  koehler(pose, frame, back) { // Kerl aus Holzkohle mit Schaufel, in den Rissen glüht es
    const p = wider(48, 52, 63, 6), step = gait(frame), y = frame % 2 + (pose === "stun" ? 2 : 0), coal = ["M", "c", "C"], lean = pose === "hit" ? 3 : pose === "wind" ? -2 : 0, up = pose === "wind", down = pose === "hit";
    const shovel = (x0, y0, x1, y1) => { p.line(x0, y0, x1, y1, "t"); p.line(x0 + 1, y0, x1 + 1, y1, "U"); const a = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x1 + c * u - s * v, y1 + s * u + c * v]; p.poly([at(0, -4), at(7, -4.4), at(10, 0), at(7, 4.4), at(0, 4)], (x, j) => (x - x1) * -s + (j - y1) * c > 1 ? "W" : (x + j) % 7 ? "Q" : "J"); p.line(...at(7, -3), ...at(9, 0), "Z"); };
    for (const s of [-1, 1]) { const lift = s * step > 0 ? 3 : 0; bone(p, 24 + s * 5, 33, 24 + s * 6 + step * s, 46 - lift, 7.4, 6, coal); p.rect(20 + s * 6 + step * s, 46 - lift, 9, 3, (x, j) => j ? "p" : "C"); }
    ball(p, 24 + lean, 24 + y, 12, 11.4, coal, 0.6); p.poly([[14 + lean, 26 + y], [34 + lean, 26 + y], [33, 39], [28, 37], [24, 40], [19, 37], [15, 39]], (x, j) => mix(x >> 1, j >> 1, 9) < 0.2 ? "Z" : (x * 3 + j) % 11 < 2 ? "p" : "n"); // Lederschürze mit Brandlöchern
    for (const list of [[[17, 16], [19, 20], [17, 24]], [[30, 15], [28, 19], [31, 23]], [[23, 14], [25, 18]]]) for (let i = 1; i < list.length; i++) { p.line(list[i - 1][0] + lean, list[i - 1][1] + y, list[i][0] + lean, list[i][1] + y, "E2"); p.put(list[i][0] + lean, list[i][1] + y, "z"); }
    const lh = up ? [15, 4] : down ? [37, 29] : [13, 28 + y], rh = up ? [22, 2] : down ? [32, 33] : [36, 25 + y]; if (up) shovel(20, 3, 6, 10); else if (!down) shovel(12, 34 + y, 38, 12 + y);
    const hx = 24 + lean, hy = 9 + y; ball(p, hx, hy, 6.4, 6.2, coal, 0.3); p.poly([[hx - 7, hy + 1], [hx + 7, hy + 1], [hx + 5, hy + 8], [hx + 1, hy + 12], [hx - 3, hy + 11], [hx - 6, hy + 7]], (x, j) => { const r = mix(x, j, frame + 3); return j > hy + 9 ? r < 0.5 ? "Z" : "E2" : r < 0.3 ? "Z" : r < 0.5 ? "E2" : r < 0.6 ? "z" : "n"; }); // Bart aus Glut
    p.rect(hx - 9, hy - 5, 19, 2, (x, j) => j ? "k" : "p"); p.rect(hx - 5, hy - 11, 11, 6, (x, j) => j === 5 ? "R" : x < 3 ? "c" : x > 8 ? "p" : "C"); p.put(hx + 3, hy - 9, "Z"); // Schlapphut
    if (back) p.rect(hx - 5, hy - 2, 11, 8, (x, j) => mix(x, j, 4) < 0.2 ? "p" : "C"); else { p.rect(hx - 4, hy - 2, 3, 2, "k"); p.rect(hx + 2, hy - 2, 3, 2, "k"); faceDots(p, hx - 3, hy - 2, 6, pose === "stun"); p.put(hx - 2, hy - 2, "*"); p.put(hx + 2, hy - 2, "*"); }
    bone(p, 15 + lean, 18 + y, (15 + lh[0]) / 2 - (up || down ? 0 : 3), (18 + lh[1]) / 2, 7, 6, coal); bone(p, (15 + lh[0]) / 2 - (up || down ? 0 : 3), (18 + lh[1]) / 2, ...lh, 5.6, 4.6, coal); if (down) shovel(24, 24, 45, 41);
    bone(p, 33 + lean, 18 + y, (33 + rh[0]) / 2 + (up || down ? 0 : 3), (18 + rh[1]) / 2, 7, 6, ["c", "C", "p"]); bone(p, (33 + rh[0]) / 2 + (up || down ? 0 : 3), (18 + rh[1]) / 2, ...rh, 5.6, 4.6, ["c", "C", "p"]); ball(p, ...lh, 3, 3, ["M", "c", "C"], 0); ball(p, ...rh, 3, 3, ["c", "C", "p"], 0);
    return p.outline().rows.map(row => row.map(key => key === "E2" ? "8" : key));
  },
  aschling(pose, frame, back) { // Männchen aus Asche, innen glüht ein Stück Kohle
    const p = wider(24, 28, 65, 3), step = gait(frame), y = frame % 2 + (pose === "stun" ? 4 : pose === "wind" ? 3 : 0), ash = ["M", "c", "C"], leap = pose === "hit", crumbs = (x, j) => mix(Math.round(x), Math.round(j), frame + 7) < 0.16;
    if (pose === "still") { for (let j = 0; j < 9; j++) for (let x = -10; x <= 10; x++) if (Math.abs(x) < (j + 2) * 1.05 + mix(x + 20, j, 5)) p.put(12 + x, 18 + j, j < 2 || x < -4 ? "M" : x > 4 ? "C" : "c"); p.put(11, 22, "8"); p.put(13, 23, "Z"); return p.outline().rows; } // nur noch ein Haufen
    for (const s of [-1, 1]) { const lift = s * step > 0 ? 2 : 0; bone(p, 12 + s * 3, 19, 12 + s * (leap ? 6 : 3) + step * s, 25 - lift - (leap ? 2 : 0), 3.6, 3, ash); }
    for (let j = -8; j <= 7; j++) for (let x = -7; x <= 7; x++) if (Math.hypot(x / 6.4, j / 7.2) < 1 && !(Math.hypot(x / 6.4, j / 7.2) > 0.8 && crumbs(x + 20, j + 20))) p.put(12 + x, 15 + j + y * 0.6, Math.hypot(x / 3, (j - 2) / 3) < 1 ? Math.hypot(x, j - 2) < 1.6 ? "z" : "Z" : x < -2 ? "M" : x > 3 ? "C" : "c"); // Glutkern
    for (const s of [-1, 1]) { const hx = 12 + s * (leap ? 10 : pose === "wind" ? 9 : 8), hy = leap ? 9 : pose === "wind" ? 7 : 20 + y - s * step; bone(p, 12 + s * 5, 14 + y * 0.6, hx, hy, 3, 2, ash); p.put(hx + s, hy + 1, "C"); }
    const hy = 6 + y; ball(p, 12, hy, 4.8, 4.2, ash, 0.4); if (!back) { p.rect(9, hy - 1, 2, 2, "k"); p.rect(13, hy - 1, 2, 2, "k"); faceDots(p, 10, hy - 1, 3, pose === "stun"); p.rect(10, hy + 2, 4, leap || pose === "wind" ? 2 : 1, "8"); }
    for (let i = 0; i < 6; i++) p.put(4 + mix(i, frame, 8) * 16, 1 + mix(i, frame, 9) * 7, i % 3 ? "c" : "Z"); // es weht ihn auseinander
    return p.outline().rows;
  },
  marmorwitwe(pose, frame, back) { // Grabfigur mit Schleier. Bewegt sich nur, wenn keiner hinsieht
    const p = wider(34, 50, 67, 6), stone = ["M", "c", "C"], still = pose === "still" || pose === "stun", claw = pose === "hit" || pose === "wind", lean = pose === "hit" ? 4 : 0, sway = pose === "walk" ? [0, 1, 0, -1][frame] : 0;
    for (let y = 0; y < 26; y++) { const w = 6.4 + y * 0.32 + Math.sin(y * 0.5) * 0.5, off = lean * (1 - y / 26); for (let x = -w; x <= w; x++) { const fold = Math.sin(x * 1.25 + y * 0.05) ; p.put(17 + x + off, 20 + y, y > 23 ? "p" : x < -w + 1.5 ? "M" : fold > 0.55 ? "M" : fold < -0.5 ? "p" : x > w * 0.45 ? "C" : "c"); } } // Faltenwurf
    p.rect(6, 45, 23, 3, (x, y) => y === 0 ? "M" : y === 1 ? "c" : "p"); bone(p, 17 + lean, 14, 17 + lean * 0.6, 23, 11, 10, stone);
    const arm = (s, hx, hy, ex, ey) => { bone(p, 17 + s * 5 + lean, 15, ex, ey, 4.2, 3.6, s < 0 ? stone : ["c", "C", "p"]); bone(p, ex, ey, hx, hy, 3.4, 2.6, s < 0 ? stone : ["c", "C", "p"]); };
    const hx = 17 + lean + sway * 0.4, hy = 8; ball(p, hx, hy, 5.2, 5.8, stone, 0.1);
    p.poly([[hx - 7, hy + 9], [hx - 7, hy - 2], [hx - 3, hy - 7], [hx + 3, hy - 7], [hx + 7, hy - 2], [hx + 8, hy + 10], [hx + 4, hy + 5], [hx + 4, hy - 2], [hx, hy - 4], [hx - 4, hy - 2], [hx - 4, hy + 5]], (x, y) => (x * 2 + y) % 7 === 0 ? "p" : x < hx - 3 ? "M" : x > hx + 4 ? "C" : "c"); // Schleier
    if (back) p.poly([[hx - 6, hy + 11], [hx - 6, hy - 3], [hx, hy - 7], [hx + 6, hy - 3], [hx + 7, hy + 11]], (x, y) => (x * 2 + y) % 7 === 0 ? "p" : x < hx - 2 ? "M" : "c");
    else if (claw) { p.rect(hx - 3, hy - 2, 2, 3, "k"); p.rect(hx + 2, hy - 2, 2, 3, "k"); faceDots(p, hx - 3, hy - 1, 6, false); p.rect(hx - 2, hy + 2, 5, 4, "k"); for (const x of [-2, 0, 2]) { p.put(hx + x, hy + 2, "w"); p.put(hx + x, hy + 5, "w"); } p.line(hx - 3, hy + 1, hx - 4, hy + 6, "p"); }
    else if (!still) { p.rect(hx - 3, hy - 1, 2, 2, "p"); p.rect(hx + 2, hy - 1, 2, 2, "p"); p.rect(hx - 1, hy + 3, 3, 1, "p"); }
    if (still) { arm(-1, hx - 2, hy + 1, 9, 16); arm(1, hx + 3, hy + 1, 26, 16); for (const x of [-4, -2, 0, 2, 4]) p.rect(hx + x, hy - 2, 1, 5, x % 4 ? "M" : "c"); p.rect(hx - 1, hy - 2, 1, 5, "p"); } // hält sich die Hände vors Gesicht
    else if (claw) { const far = pose === "hit" ? 1 : 0; arm(-1, 3 + far * 4 + lean, far ? 12 : 2, 6 + lean, 10); arm(1, 31 + far * 5 + lean, far ? 14 : 2, 28 + lean, 10); for (const [x, y] of [[3 + far * 4 + lean, far ? 12 : 2], [31 + far * 5 + lean, far ? 14 : 2]]) for (const d of [-2, 0, 2]) p.line(x, y, x + (far ? 4 : d * 1.2), y + (far ? d * 1.5 : -4), "M"); }
    else { arm(-1, 8, 25 + sway, 8, 19); arm(1, 29 + frame % 2 * 3, 17 - frame % 2 * 3, 27, 20); }
    p.line(12, 26, 14, 34, "p"); p.line(14, 34, 12, 38, "p"); for (const [x, y] of [[11, 40], [23, 42], [25, 36], [12, 22]]) { p.put(x, y, "m"); p.put(x + 1, y, "m"); } return p.outline().rows;
  },
  wiedergaenger(pose, frame, back) { // im guten Anzug begraben, sein Holzkreuz hat er dabei
    const p = wider(40, 44, 69, 5), step = gait(frame), y = frame % 2 + (pose === "stun" ? 2 : 0), suit = ["M", "c", "C"], skin = ["1", "2", "3"], lean = pose === "hit" ? 3 : pose === "wind" ? -2 : 0;
    for (const s of [-1, 1]) { const lift = s * step > 0 ? 3 : 0; bone(p, 18 + s * 3, 27, 18 + s * 4 + step * s * 1.6, 39 - lift, 5, 4, suit); p.rect(16 + s * 4 + step * s * 1.6, 39 - lift, 6, 2, "k"); }
    const cross = (x, y0, a) => { const c = Math.cos(a), s = Math.sin(a); bone(p, x - s * 9, y0 + c * 9, x + s * 9, y0 - c * 9, 3.2, 3.2, ["t", "T", "U"]); bone(p, x - c * 6 + s * 4, y0 - s * 6 - c * 4, x + c * 6 + s * 4, y0 + s * 6 - c * 4, 3.2, 3.2, ["t", "T", "U"]); };
    if (pose === "walk" || pose === "stun") cross(12, 17 + y, -0.35); // auf dem Rücken
    bone(p, 18 + lean, 15 + y, 18, 28, 12, 10, suit); p.poly([[15 + lean, 12 + y], [21 + lean, 12 + y], [18 + lean, 22 + y]], "w"); p.line(18 + lean, 13 + y, 18 + lean, 20 + y, "9"); p.put(17 + lean, 13 + y, "8"); p.put(19 + lean, 13 + y, "8"); p.rect(12 + lean, 18 + y, 2, 2, "8"); p.put(12 + lean, 17 + y, "w"); // Hemd, Schlips und eine welke Blume
    for (let i = 0; i < 8; i++) p.put(12 + mix(i, 1, 69) * 12 + lean * 0.5, 16 + mix(i, 2, 69) * 14, i % 2 ? "T" : "n"); // Erde
    const arm = (s, hx, hy) => { const ex = 18 + s * 9 + lean, ey = (15 + hy) / 2 + 2; bone(p, 18 + s * 6 + lean, 15 + y, ex, ey, 4.6, 4, s < 0 ? suit : ["c", "C", "p"]); bone(p, ex, ey, hx, hy, 4, 3, s < 0 ? suit : ["c", "C", "p"]); ball(p, hx, hy, 2, 2, skin, 0); };
    arm(-1, pose === "wind" ? 9 : pose === "hit" ? 26 : 8, pose === "wind" ? 10 : pose === "hit" ? 20 : 27 + y); if (pose === "wind") cross(9, 6, 0.5);
    const hx = 19 + lean, hy = 7 + y; ball(p, hx, hy, 5, 5.2, back ? ["3", "3", "k"] : skin, 0.2); p.poly([[hx - 5, hy - 2], [hx - 3, hy - 6], [hx + 3, hy - 6], [hx + 5, hy - 3], [hx + 1, hy - 4], [hx - 4, hy - 1]], (x, j) => (x + j) % 3 ? "X" : "v"); // streng gescheitelt
    if (!back) { p.rect(hx - 3, hy - 1, 3, 3, "k"); p.rect(hx + 1, hy - 1, 3, 3, "k"); faceDots(p, hx - 2, hy, 4, pose === "stun"); p.rect(hx - 2, hy + 3, 5, pose === "hit" || pose === "wind" ? 3 : 1, "k"); for (const x of [-2, 0, 2]) p.put(hx + x, hy + 3, "e"); p.put(hx - 4, hy + 2, "9"); p.put(hx - 4, hy + 3, "9"); }
    arm(1, pose === "hit" ? 36 : pose === "wind" ? 27 : 29, pose === "hit" ? 16 : pose === "wind" ? 23 : 26 + y - step); return p.outline().rows;
  },
  nachtwaechter(pose, frame, back) { // Laterne, Hellebarde und ein Mantel, unter dem keiner die Füße sieht
    const p = wider(46, 60, 71, 6), step = gait(frame), y = frame % 2, coat = ["M", "c", "C"], lean = pose === "hit" ? 4 : pose === "wind" ? -3 : 0;
    const pole = (x0, y0, x1, y1) => { bone(p, x0, y0, x1, y1, 2, 2, ["t", "T", "U"]); const a = Math.atan2(y1 - y0, x1 - x0), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x1 + c * u - s * v, y1 + s * u + c * v]; p.poly([at(-6, 1), at(-7, 7), at(0, 8), at(1, 1)], (x, j) => (x + j) % 6 === 0 ? "w" : "J"); p.poly([at(-4, -1), at(-3, -5), at(-1, -1)], "q"); p.line(...at(0, 0), ...at(9, 0), "w"); p.line(...at(0, 1), ...at(6, 1), "q"); };
    if (pose === "walk" || pose === "stun") pole(33, 56, 33, 9 + y);
    for (let j = 0; j < 34; j++) { const w = 6 + j * 0.24 + (j > 28 ? mix(j, 1, 71) : 0), off = lean * (1 - j / 34) + (pose === "walk" ? Math.sin(j * 0.2 + frame * 1.57) * j * 0.03 : 0); for (let x = -w; x <= w; x++) { if (j > 31 && mix(Math.round(x) + 20, j, 3) < 0.4) continue; p.put(21 + x + off, 22 + j + (j < 12 ? y : 0), Math.abs(x) < 0.6 ? "p" : Math.sin(x * 0.9) < -0.75 ? "p" : x < -w * 0.4 ? "M" : x > w * 0.45 ? "C" : "c"); } }
    for (const j of [24, 28, 32, 36]) p.put(23 + lean * 0.7, j + y, "G"); p.poly([[11 + lean, 23 + y], [21 + lean, 17 + y], [31 + lean, 23 + y], [33 + lean, 30 + y], [21 + lean, 27 + y], [9 + lean, 30 + y]], (x, j) => (x + j * 2) % 9 === 0 ? "p" : x < 18 + lean ? "M" : x > 26 + lean ? "C" : "c"); // Schulterkragen
    const hx = 21 + lean, hy = 12 + y; ball(p, hx, hy, 5, 5.6, back ? ["C", "p", "p"] : ["w", "e", "E"], 0.1); p.rect(hx - 5, hy + 3, 11, 5, (x, j) => (x + j) % 5 ? "8" : "9"); // Gesicht, Schal
    if (!back) { p.rect(hx - 3, hy - 2, 3, 3, "k"); p.rect(hx + 1, hy - 2, 3, 3, "k"); faceDots(p, hx - 2, hy - 1, 4, pose === "stun"); }
    p.poly([[hx - 10, hy - 3], [hx - 5, hy - 5], [hx - 4, hy - 13], [hx + 5, hy - 13], [hx + 6, hy - 5], [hx + 11, hy - 3], [hx, hy - 1]], (x, j) => j === hy - 5 ? "9" : x < hx - 2 ? "M" : x > hx + 3 ? "p" : "C"); // Dreispitz
    const lx = pose === "stun" ? 6 : 8 + (pose === "walk" ? step : 0), ly = (pose === "wind" ? 26 : pose === "stun" ? 48 : 30) + y; bone(p, 13 + lean, 24 + y, lx, ly - 4, 5, 3.6, coat); p.rect(lx - 1, ly - 4, 3, 1, "Q"); p.rect(lx - 3, ly - 2, 7, 9, (x, j) => j === 0 || j === 8 ? "W" : x === 0 || x === 6 ? "Q" : x === 3 && j > 1 && j < 6 ? "w" : "z"); p.rect(lx - 2, ly - 3, 5, 1, "W"); // Laterne
    if (pose === "wind") { pole(14, 34, 38, 4); bone(p, 29 + lean, 24, 27, 17, 5, 4, coat); } else if (pose === "hit") { pole(16, 30, 44, 38); bone(p, 29 + lean, 25, 33, 35, 5, 4, coat); } else bone(p, 29 + lean, 24 + y, 33, 32 + y, 5, 3.6, ["c", "C", "p"]);
    return p.outline().rows;
  },
});
// Nachbarn: drei Leute mit glatten Gesichtern. Erst freundlich, dann nicht mehr
const FOLKS = [{ hat: "mütze", coat: ["#6c7c94", "#4c5a70", "#38445a", "#28303f"], hair: ["h", "i"] }, { hat: "tuch", coat: ["#94605c", "#744446", "#583036", "#3c2028"], hair: ["Y", "f"], skirt: true }, { hat: "glatze", coat: ["#7c7c5c", "#5e5e46", "#474836", "#303226"], hair: ["J", "q"] }];
FOLKS.forEach(({ hat, hair, skirt }, look) => {
  FOE_ART["nachbar" + look] = (pose, frame, back) => {
    const p = wider(30, 40, 73 + look, 5), step = gait(frame), y = frame % 2 + (pose === "stun" ? 2 : 0), coat = ["M", "c", "C"], lean = pose === "hit" ? 4 : pose === "wind" ? -2 : 0, mad = pose === "hit" || pose === "wind";
    for (const s of [-1, 1]) { const lift = s * step > 0 ? 2 : 0; bone(p, 15 + s * 3, 26, 15 + s * 3 + step * s, 35 - lift, 4.4, 4, ["n", "U", "k"]); p.rect(13 + s * 3 + step * s, 35 - lift, 5, 2, "k"); }
    if (skirt) p.poly([[10, 22], [20, 22], [24, 33], [6, 33]], (x, j) => j > 31 ? "e" : (x + (j >> 3)) % 4 === 0 ? "p" : x < 13 ? "c" : "C");
    bone(p, 15 + lean, 16 + y, 15, 26, 11, 11, coat); p.line(15 + lean, 14 + y, 15, 28, "p"); if (skirt && !back) p.poly([[11 + lean * 0.5, 18 + y], [19 + lean * 0.5, 18 + y], [20, 30], [10, 30]], (x) => x < 13 ? "w" : "e"); // Schürze
    const arm = (s, hx, hy) => { const ex = 15 + s * 8 + lean, ey = (17 + hy) / 2 + 1; bone(p, 15 + s * 5 + lean, 16 + y, ex, ey, 4.4, 4, s < 0 ? coat : ["c", "C", "p"]); bone(p, ex, ey, hx, hy, 4, 3.2, s < 0 ? coat : ["c", "C", "p"]); ball(p, hx, hy, 1.9, 1.9, ["s", "S", "S"], 0); if (mad) for (const d of [-1, 1]) p.line(hx, hy, hx + (pose === "hit" ? 4 : d * 2), hy + (pose === "hit" ? d * 2 : -4), "S"); };
    arm(-1, pose === "hit" ? 25 : pose === "wind" ? 5 : 7, pose === "hit" ? 19 : pose === "wind" ? 7 : 26 + y + step); const hx = 15 + lean, hy = 8 + y;
    ball(p, hx, hy, 5.2, 5.6, back ? [hair[0], hair[0], hair[1]] : ["#f0cdaa", "s", "S"], 0); if (!back) { if (mad) { p.poly([[hx - 3, hy - 3], [hx + 3, hy - 4], [hx + 4, hy + 2], [hx + 1, hy + 6], [hx - 3, hy + 4]], (x, j) => (j - hy + 9) % 3 === 0 && (x + 1) % 2 ? "w" : "x"); } else { p.line(hx - 3, hy, hx - 1, hy, "S"); p.line(hx + 2, hy, hx + 3, hy, "S"); } faceDots(p, hx - 2, hy - 1, 4, false); if (!mad) for (const x of [-2, 2]) p.put(hx + x, hy - 1, "s"); } // glattes Gesicht. Wenn sie böse werden, geht es auf
    if (hat === "mütze") { p.poly([[hx - 6, hy - 2], [hx - 5, hy - 6], [hx, hy - 8], [hx + 5, hy - 6], [hx + 6, hy - 2]], (x, j) => j > hy - 4 ? "9" : (x + j) % 4 ? "8" : "9"); ball(p, hx, hy - 9, 2, 1.8, ["w", "e", "E"], 0); }
    else if (hat === "tuch") { p.poly([[hx - 6, hy + 5], [hx - 6, hy - 3], [hx - 2, hy - 7], [hx + 3, hy - 7], [hx + 6, hy - 3], [hx + 6, hy + 5], [hx + 4, hy + 3], [hx + 3, hy - 3], [hx - 3, hy - 3], [hx - 4, hy + 3]], (x, j) => (x * 2 + j) % 7 === 0 ? "w" : "l"); if (back) p.rect(hx - 5, hy - 4, 11, 10, (x, j) => (x * 2 + j) % 7 === 0 ? "w" : "l"); p.rect(hx - 1, hy + 6, 3, 2, "l"); }
    else { for (const s of [-1, 1]) p.rect(hx + s * 5 - (s < 0 ? 0 : 1), hy - 2, 2, 4, hair[0]); if (!back) p.rect(hx - 3, hy + 3, 7, mad ? 1 : 5, (x, j) => (x + j) % 3 ? hair[0] : hair[1]); }
    arm(1, pose === "hit" ? 28 : pose === "wind" ? 24 : 23, pose === "hit" ? 15 : pose === "wind" ? 6 : 26 + y - step); return p.outline().rows;
  };
});
FOE_ART.nachbar = (...pose) => FOE_ART.nachbar0(...pose);
