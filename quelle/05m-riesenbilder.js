// BAUMRIESEN: von jeder Baumart gibt es uralte Riesen, so breit wie ein Haus. In jedem ist jemand eingewachsen.
const GIANT = { wide: 184, high: 198, foot: 190 }; // Bildgröße, foot = Zeile, in der er auf dem Boden steht
const GIANT_BARK = { lindrel: ["#a0704a", "t", "T", "U", "#2c1a17"], eldgrey: ["#b8b4be", "4", "5", "6", "#302c3a"], greyred: ["#a89ca4", "#84767e", "#5e525e", "#40343f", "#281e2a"], aurgrey: ["#5e546c", "u", "v", "X", "k"] };
const GIANT_LEAVES = { lindrel: ["#9cc868", "j", "l", "d", "D", "#12291f"], eldgrey: ["w", "0", "1", "2", "3", "#434c5c"], greyred: ["#ffa098", "7", "8", "9", "x", "#380c1a"], aurgrey: ["#fff6c0", "g", "G", "f", "F", "#40280f"] };
// Stamm Zeile für Zeile: half(up) = halbe Breite in dieser Höhe, sway(up) = Mitte. Furchen laufen senkrecht, das Licht kommt von links oben.
function giantTrunk(p, half, sway, top, tones, salt, shade = 60) {
  for (let up = -2; up <= top; up++) {
    const cx = p.width / 2 + sway(up), w = half(up), y = p.foot - up;
    for (let x = Math.round(cx - w); x <= cx + w; x++) {
      const u = (x - cx) / w, r = Math.floor(x + Math.sin(up * 0.085 + salt) * 2.6 + Math.sin(up * 0.23) * 0.8), rib = loop(r, 5), n = mix(r >> 1, up >> 3, salt);
      let tone = u < -0.82 ? 2 : u < -0.2 ? 1 : u < 0.42 ? 2 : 3;
      if (rib === 0) tone++; else if (rib === 1 && n > 0.45) tone--;
      if (n < 0.12) tone++;
      if (up > shade) tone += up > shade + 12 ? 2 : (x + y) % 2 ? 2 : 1; // Schatten unter der Krone
      p.put(x, y, tones[Math.max(0, Math.min(4, tone))]);
    }
  }
}
function giantRoots(p, list, tones) { for (const [x0, up0, x1, up1, x2, up2, w] of list) { const cx = p.width / 2, y = p.foot; bone(p, cx + x0, y - up0, cx + x1, y - up1, w, w * 0.7, tones.slice(1, 4)); bone(p, cx + x1, y - up1, cx + x2, y - up2, w * 0.7, 2, tones.slice(1, 4)); } }
function giantCrown(p, layers, c) { for (const [i, blobs] of layers.entries()) for (const [x, up, rx, ry] of blobs) p.foliage(p.width / 2 + x, p.foot - up, rx, ry, c.slice(2 - i, 6 - i)); } // hinten dunkel, vorne hell
function giantHollow(p, x, up, rx, ry, rim) { // Loch im Stamm mit wulstigem Rand
  const cx = p.width / 2 + x, cy = p.foot - up;
  for (let j = -ry - 2; j <= ry + 2; j++) for (let i = -rx - 2; i <= rx + 2; i++) { const d = Math.hypot(i / (rx + 2), j / (ry + 2)), e = Math.hypot(i / rx, j / ry); if (e <= 1) p.put(cx + i, cy + j, "k"); else if (d <= 1) p.put(cx + i, cy + j, i + j < 0 ? rim[2] : rim[3]); }
  return [cx, cy];
}
const GIANT_ART = {
  lindrel(p, awake) { // Großmutter: rund, bemoost, in der Höhle schläft eine Frau
    const B = GIANT_BARK.lindrel, C = GIANT_LEAVES.lindrel, cx = p.width / 2, y = p.foot;
    for (const [x0, up0, x1, up1, w] of [[-10, 70, -46, 112, 13], [10, 72, 48, 110, 13], [-4, 76, -20, 126, 12], [6, 76, 22, 128, 12]]) bone(p, cx + x0, y - up0, cx + x1, y - up1, w, 5, B.slice(2, 5));
    giantTrunk(p, up => 21 + Math.max(0, 13 - up) * 0.8 + Math.max(0, up - 62) * 0.35, up => Math.sin(up * 0.05) * 1.5, 88, B, 5);
    giantRoots(p, [[-20, 9, -36, 3, -52, 0, 11], [20, 9, 37, 4, 55, 1, 11], [-10, 5, -18, 0, -30, -4, 9], [11, 5, 20, 0, 27, -4, 9]], B);
    const [hx, hy] = giantHollow(p, 0, 34, 12, 20, B), S = ["#d0bca4", "#a89480", "#6c5c58"];
    p.poly([[hx - 8, hy + 1], [hx + 8, hy + 1], [hx + 9, hy + 16], [hx - 9, hy + 16]], (x, j) => (x + (j >> 2)) % 4 === 0 ? "U" : mix(x, j >> 1, 4) < 0.3 ? "m" : "#4c3a34"); // Wurzeln statt Kleid
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.line(hx + s * (3 + i * 2), hy - 14 + i * 2, hx + s * (6 + i * 2), hy + 14 - i * 3, i % 2 ? "i" : "U");
    ball(p, hx, hy - 7, 5.8, 7.2, S, 0.2); p.rect(hx - 5, hy - 15, 11, 3, "i"); p.line(hx - 5, hy - 12, hx - 1, hy - 14, "U"); bone(p, hx + 4, hy - 13, hx + 5, hy - 2, 2.4, 1.6, B.slice(2, 5)); // ihr Gesicht, die eine Seite ist schon Rinde
    for (const s of [-1, 1]) if (awake) { p.rect(hx + s * 3 - 1, hy - 9, 3, 3, "k"); p.put(hx + s * 3, hy - 8, "*"); } else { p.rect(hx + s * 3 - 1, hy - 7, 3, 1, "k"); p.put(hx + s * 3, hy - 6, "#6c5c58"); }
    p.rect(hx - 1, hy - 3, 3, awake ? 4 : 1, "k"); for (const s of [-1, 1]) { const at = hy + (awake ? 5 : 11), out = awake ? 11 : 4; p.rect(hx + s * out - 1, at, 4, 3, S[1]); for (let i = 0; i < 4; i += 2) p.rect(hx + s * out - 1 + i, at + 3, 1, 2, S[0]); } // Hände: gefaltet, wach greifen sie um den Rand
    for (const [x, up, n] of [[-17, 60, 9], [15, 66, 12], [-14, 24, 5], [18, 30, 7]]) for (let i = 0; i < n * 3; i++) p.put(cx + x + (mix(i, n, 1) - 0.5) * 9, y - up + mix(i, n, 2) * n * 1.6, i % 3 ? "m" : "l");
    for (const s of [-1, 1]) { const ex = cx + s * 11, ey = y - 62; p.rect(ex - 4, ey - 2, 9, 5, B[4]); p.line(ex - 5, ey - 3, ex + 4, ey - 4, B[1]); if (awake) p.rect(ex - 2, ey - 1, 5, 3, "*"); else p.line(ex - 3, ey + 1, ex + 3, ey + 1, B[1]); } // Astlöcher wie Augen
    giantCrown(p, [[[-52, 104, 34, 20], [52, 104, 35, 20], [0, 100, 46, 17]], [[-62, 122, 28, 20], [62, 122, 28, 20], [-24, 114, 32, 18], [27, 114, 32, 18], [0, 138, 46, 28]], [[-46, 140, 28, 19], [44, 142, 28, 18], [0, 164, 34, 21], [-26, 158, 22, 15], [28, 160, 22, 14], [2, 130, 24, 12]]], C);
    for (const [x, up, n] of [[-66, 100, 17], [-49, 90, 22], [-30, 90, 13], [35, 91, 24], [57, 90, 15], [70, 102, 14]]) for (let i = 0; i < n; i++) { p.put(cx + x + Math.round(Math.sin(i * 0.4 + x)), y - up + i, i % 4 ? "d" : "m"); if (i % 3 === 0) p.put(cx + x + 1 + Math.round(Math.sin(i * 0.4 + x)), y - up + i, "D"); } // Moosbärte
  },
  eldgrey(p, awake) { // der Zähler: ein alter Mann mit Haar und Bart aus silbernen Strähnen
    const B = GIANT_BARK.eldgrey, C = GIANT_LEAVES.eldgrey, cx = p.width / 2, y = p.foot;
    for (const [x0, up0, x1, up1, w] of [[-9, 84, -44, 134, 11], [9, 84, 46, 130, 11], [0, 86, -12, 150, 11], [2, 90, 20, 152, 10]]) bone(p, cx + x0, y - up0, cx + x1, y - up1, w, 4, B.slice(2, 5));
    giantTrunk(p, up => 19 + Math.max(0, 14 - up) * 0.9 + Math.max(0, up - 84) * 0.5, up => Math.sin(up * 0.04 + 1) * 2 - 1, 118, B, 11, 94);
    giantRoots(p, [[-19, 10, -34, 4, -49, 1, 9], [19, 10, 33, 4, 50, 1, 9], [-8, 5, -17, 0, -24, -4, 8], [10, 4, 17, 0, 29, -3, 8]], B);
    const fy = y - 62; // Gesicht
    for (const s of [-1, 1]) { const ex = cx - 1 + s * 8; ball(p, ex, fy, 5.6, 4.6, [B[4], B[4], B[4]], 0); if (awake) { p.rect(ex - 2, fy - 1, 4, 3, "*"); p.put(ex, fy, "k"); } else { ball(p, ex, fy - 1, 5, 3.6, [B[1], B[2], B[3]], 0.3); p.line(ex - 4, fy + 2, ex + 4, fy + 2, "k"); } bone(p, ex - s * 6, fy - 4, ex + s * 6, fy - 7 - (awake ? 2 : 0), 3.4, 3, B.slice(0, 3)); }
    p.poly([[cx - 3, fy - 3], [cx + 1, fy - 3], [cx + 4, fy + 13], [cx - 6, fy + 13]], (x) => x < cx - 2 ? B[0] : x < cx + 1 ? B[2] : B[3]); p.rect(cx - 5, fy + 12, 3, 2, "k"); p.rect(cx + 1, fy + 12, 3, 2, "k");
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.line(cx - 1 + s * (10 + i * 2), fy + 7 + i * 3, cx - 1 + s * (14 + i), fy + 14 + i * 4, B[3]); // Falten
    p.rect(cx - 7, fy + 19, 13, awake ? 8 : 2, "k"); if (awake) for (let x = -6; x < 6; x += 3) p.rect(cx + x, fy + 19, 2, 2, "1");
    for (let x = -14; x <= 12; x++) { const long = 26 + mix(x + 20, 3, 8) * 26 - Math.abs(x) * 0.6, from = fy + (Math.abs(x) < 8 ? awake ? 28 : 22 : 15); for (let n = 0; n < long && from + n < y + 1; n++) p.put(cx + x + Math.round(Math.sin(n * 0.12 + x) * 1.2), from + n, n > long - 5 ? "3" : loop(x, 3) === 0 ? "3" : loop(x, 3) === 1 ? "1" : "2"); } // Bart
    for (let i = 0; i < 3; i++) for (let n = 0; n < 5; n++) { const x = cx + [-12, 0, 11][i], top = y - [86, 88, 85][i]; if (n < 4) p.line(x + n * 2 - 4, top, x + n * 2 - 4, top + 5, B[4]); else p.line(x - 5, top + 4, x + 3, top + 1, B[4]); } // Striche auf der Stirn: er zählt
    giantCrown(p, [[[-50, 128, 32, 15], [50, 126, 32, 15], [0, 124, 40, 13]], [[-58, 142, 26, 14], [58, 140, 26, 14], [-22, 142, 32, 17], [26, 140, 30, 16], [0, 156, 42, 20]], [[-40, 156, 26, 13], [42, 155, 26, 13], [0, 174, 30, 14], [-22, 168, 20, 11], [24, 169, 20, 11]]], C);
    for (let x = -82; x <= 82; x += 2) { // Strähnen fallen aus der Krone bis fast auf den Boden
      const edge = Math.abs(x); if (edge < 24 && mix(x + 90, 1, 6) < 0.75) continue;
      const from = 134 - (edge / 82) ** 2 * 10 + mix(x + 90, 2, 6) * 6, long = (edge < 24 ? 14 : 34 + mix(x + 90, 3, 6) * 66) * (edge > 74 ? 0.6 : 1), back = mix(x + 90, 4, 6) < 0.4;
      for (let n = 0; n < long; n++) p.put(cx + x + Math.round(Math.sin(n * 0.07 + x * 0.3) * 1.5), y - from + n, n > long - 5 ? "3" : back ? n % 6 ? "3" : "2" : n % 7 === 0 ? "0" : loop(x >> 1, 3) ? "2" : "1");
    }
  },
  greyred(p, awake) { // der Blutende: kahle Finger, offene Rippen, darin ein Herz aus Harz
    const B = GIANT_BARK.greyred, C = GIANT_LEAVES.greyred, cx = p.width / 2, y = p.foot;
    const hand = (x0, up0, x1, up1, w, tips) => { bone(p, cx + x0, y - up0, cx + x1, y - up1, w, w * 0.65, B.slice(1, 4)); for (const [x2, up2, x3, up3] of tips) { bone(p, cx + x1, y - up1, cx + x2, y - up2, w * 0.6, w * 0.4, B.slice(1, 4)); bone(p, cx + x2, y - up2, cx + x3, y - up3, w * 0.4, 1.6, B.slice(1, 4)); } };
    giantTrunk(p, up => 20 + Math.max(0, 14 - up) * 0.9 + Math.max(0, up - 66) * 0.3 - Math.max(0, up - 86) * 1.5, up => Math.sin(up * 0.06) * 2.5, 96, B, 17, 200);
    hand(-14, 84, -40, 106, 19, [[-62, 101, -80, 89], [-66, 121, -84, 125], [-58, 137, -68, 154], [-42, 139, -46, 166]]);
    hand(16, 84, 42, 108, 19, [[64, 105, 82, 95], [68, 125, 85, 131], [58, 141, 68, 160], [42, 143, 44, 170]]);
    hand(1, 88, 1, 122, 21, [[-16, 144, -24, 172], [-3, 152, -4, 184], [13, 146, 20, 176]]);
    giantRoots(p, [[-20, 10, -36, 5, -53, 1, 10], [20, 10, 35, 5, 52, 0, 10], [-9, 5, -16, 0, -29, -4, 8], [10, 5, 21, 1, 30, -4, 8]], B);
    const [hx, hy] = giantHollow(p, 0, 42, 13, 21, B); // Brustkorb
    for (let j = -18; j < 20; j++) for (let i = -11; i < 12; i++) if ((i / 12) ** 2 + (j / 20) ** 2 < 0.94 && mix(i + 20, j + 30, 5) < 0.5) p.put(hx + i, hy + j, "#380c1a");
    ball(p, hx + 1, hy + 1, 6.5, 7.5, awake ? ["#ffb0a0", "7", "8"] : ["8", "9", "x"], 0.35); p.line(hx - 1, hy - 7, hx - 4, hy - 17, "9"); p.line(hx + 3, hy - 6, hx + 5, hy - 18, "9"); p.line(hx + 1, hy + 8, hx - 1, hy + 19, "9"); if (awake) { p.put(hx - 1, hy - 2, "*"); p.rect(hx - 2, hy - 1, 2, 2, "*"); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const t = -13 + i * 8; bone(p, hx + s * 14, hy + t - 3, hx + s * 8, hy + t, 3.4, 3, B.slice(0, 3)); bone(p, hx + s * 8, hy + t, hx + s * 3, hy + t + 4, 3, 1.6, B.slice(0, 3)); } // Rippen
    for (const s of [-1, 1]) { const ex = cx + 1 + s * 8, ey = y - 76; p.poly([[ex - 5, ey - 3 + (s > 0 ? 2 : 0)], [ex + 5, ey - 3 + (s < 0 ? 2 : 0)], [ex + 3, ey + 4], [ex - 3, ey + 4]], "k"); if (awake) p.rect(ex - 1, ey - 1, 3, 3, "*"); for (let n = 4; n < 16 + s * 4; n++) p.put(ex + Math.round(Math.sin(n * 0.5)), ey + n, n % 4 ? "8" : "7"); } // Augen weinen Harz
    for (const [x, up, n] of [[-19, 70, 44], [17, 60, 52], [-15, 36, 30], [20, 30, 27]]) for (let i = 0; i < n; i++) { const at = cx + x + Math.round(Math.sin(i * 0.3 + x) * 1.5); p.put(at, y - up + i, i % 5 ? "8" : "7"); p.put(at + 1, y - up + i, "9"); } // Harz
    for (const [x, up] of [[-80, 90], [-84, 126], [-68, 156], [-46, 166], [82, 96], [85, 132], [68, 162], [44, 170], [-24, 172], [-4, 183], [20, 176], [-60, 118], [60, 122]]) { p.foliage(Math.round(cx + x), y - up, 9, 6, C.slice(1, 5)); for (const s of [-5, -1, 4]) for (let n = 5; n < 9 + mix(x + 90, up, s + 9) * 14; n++) p.put(cx + x + s, y - up + n, n % 4 ? "8" : "7"); }
  },
  aurgrey(p, awake) { // der Erste: schwarz, mit goldenen Adern und zu vielen Gesichtern
    const B = GIANT_BARK.aurgrey, C = GIANT_LEAVES.aurgrey, cx = p.width / 2, y = p.foot;
    for (const [x0, up0, x1, up1, w] of [[-12, 70, -54, 116, 15], [12, 70, 54, 118, 15], [-6, 76, -26, 138, 14], [8, 76, 28, 138, 14], [0, 80, 0, 150, 14]]) bone(p, cx + x0, y - up0, cx + x1, y - up1, w, 5, B.slice(1, 4));
    giantTrunk(p, up => 24 + Math.max(0, 15 - up) + Math.max(0, up - 56) * 0.4, up => Math.sin(up * 0.05 + 2) * 1.5, 92, B, 23, 74);
    giantRoots(p, [[-24, 11, -40, 5, -57, 1, 13], [24, 11, 41, 5, 58, 1, 13], [-12, 6, -21, 0, -32, -4, 10], [12, 6, 22, 0, 33, -4, 10]], B);
    for (const [x, up, long, wave] of [[-20, 4, 74, 0.13], [-9, 2, 30, 0.2], [13, 2, 40, 0.16], [22, 6, 70, 0.11], [3, 60, 26, 0.18]]) for (let n = 0; n < long; n++) { const at = cx + x + Math.sin(n * wave + x) * 3; p.put(at, y - up - n, n % 5 ? "G" : "g"); if (n % 3 === 0) p.put(at + 1, y - up - n, "f"); if (n % 11 === 5) p.line(at, y - up - n, at + (n % 2 ? 5 : -5), y - up - n - 4, "f"); } // Adern
    const face = (x, up, s, open) => { // ein Gesicht drückt sich durch die Rinde
      const fx = cx + x, fy = y - up; ball(p, fx, fy, 6 * s, 7.5 * s, [B[0], B[1], B[2]], 0.25);
      for (const e of [-1, 1]) { const ex = Math.round(fx + e * 2.6 * s), w = Math.max(1, Math.round(1.6 * s)); p.rect(ex - w, fy - 2 * s, w * 2, Math.max(2, 2.4 * s), "k"); if (open) p.rect(ex - (w > 1 ? 1 : 0), fy - 1.4 * s, w > 1 ? 2 : 1, Math.max(1, s * 1.3), "*"); else p.rect(ex - w, fy - 1 * s, w * 2, 1, B[2]); }
      p.rect(fx - 1.6 * s, fy + 2.6 * s, 3.4 * s, open ? 4 * s : Math.max(1, 1.2 * s), "k"); p.line(fx - 5 * s, fy - 4 * s, fx - 1 * s, fy - 3.4 * s, B[0]); p.line(fx + 1 * s, fy - 3.4 * s, fx + 5 * s, fy - 4 * s, B[1]);
    };
    face(0, 48, 1.9, awake); face(-19, 60, 0.9, awake); face(19, 64, 1, awake); face(-17, 30, 1.1, awake); face(18, 34, 0.9, awake); face(-6, 21, 0.8, awake); face(9, 17, 0.9, awake);
    giantCrown(p, [[[-56, 112, 33, 18], [56, 114, 33, 18], [0, 108, 46, 15]], [[-64, 128, 25, 17], [64, 130, 25, 17], [-26, 122, 32, 17], [28, 122, 32, 17], [0, 144, 46, 24]], [[-48, 144, 27, 16], [48, 146, 27, 16], [0, 168, 32, 18], [-26, 162, 21, 13], [27, 163, 21, 13], [0, 136, 24, 11]]], C);
    for (const [x, up, n] of [[-60, 96, 13], [-42, 97, 20], [44, 98, 22], [63, 98, 12]]) { for (let i = 0; i < n; i++) p.put(cx + x, y - up + i, i % 2 ? "f" : "G"); ball(p, cx + x, y - up + n + 4, 3.4, 4.6, ["#5e546c", "v", "X"], 0.3); p.rect(cx + x - 2, y - up + n + 3, 2, 1, awake ? "*" : "k"); p.rect(cx + x + 1, y - up + n + 3, 2, 1, awake ? "*" : "k"); } // Früchte mit Gesicht
  },
};
function paintGiant(kind, awake) { const p = new Painter(GIANT.wide, GIANT.high, kind.length * 13); p.foot = GIANT.foot; GIANT_ART[kind](p, awake); return p.outline().shadow(GIANT.wide >> 1, GIANT.foot, 52, 5).rows; }
function paintGiantStump(kind) { // was übrig bleibt. Innen hohl, so groß wie ein Mensch
  const p = new Painter(128, 50, kind.length * 7), B = GIANT_BARK[kind], { cut } = TREES[kind], cx = 64, wide = kind === "aurgrey" ? 25 : 21; p.foot = 43;
  for (const [x, high, w] of [[-17, 13, 5], [-9, 9, 6], [-1, 15, 6], [8, 7, 5], [16, 11, 5]]) p.poly([[cx + x - w, 21], [cx + x + w, 21], [cx + x + (x > 0 ? 3 : -1), 17 - high]], i => i < cx + x - 1 ? cut[0] : i < cx + x + 2 ? cut[1] : B[3]); // Splitter, hinten
  giantTrunk(p, up => wide + Math.max(0, 13 - up) * 0.9, () => 0, 21, B, 5, 99);
  giantRoots(p, [[-wide + 1, 9, -wide - 16, 3, -wide - 32, 0, 11], [wide - 1, 9, wide + 17, 4, wide + 33, 1, 11], [-10, 5, -18, 0, -30, -4, 9], [11, 5, 20, 0, 27, -4, 9]], B);
  for (let j = -8; j <= 8; j++) for (let i = -wide; i <= wide; i++) { // Schnittfläche mit Jahresringen und dem Loch in der Mitte
    const d = Math.hypot(i / wide, j / 8), h = Math.hypot((i + 1) / 10, j / 4.6); if (d > 1) continue;
    p.put(cx + i, 21 + j, h <= 1 ? "k" : h < 1.25 ? B[4] : d > 0.9 ? B[1] : Math.floor(d * 11 + mix(i >> 2, j >> 1, 3) * 0.7) % 2 ? cut[1] : cut[0]);
  }
  for (const [x, long] of [[-13, 9], [4, 13], [12, 7]]) for (let n = 0; n < long; n++) p.put(cx + x + Math.round(Math.sin(n * 0.6)), 27 + n, kind === "greyred" ? n % 3 ? "8" : "7" : kind === "aurgrey" ? n % 3 ? "G" : "g" : kind === "eldgrey" ? n % 3 ? "2" : "1" : n % 3 ? "m" : "l"); // was herausläuft
  p.poly([[cx - 8, 22], [cx + 7, 22], [cx + 5, 34], [cx + 1, 41], [cx - 4, 35]], "k"); for (const s of [-1, 1]) p.line(cx + s * 8 - 1, 22, cx + s * 4, 36, B[1]); // vorne aufgerissen
  return p.outline().shadow(cx, 43, 50, 4).rows;
}

// WER DARIN WAR. Maße wie bei den Hütern: walk, wind (holt aus), hit (schlägt zu), stun
function grownLegs(p, cx, hip, foot, step, tones, spread = 1) { // Wurzeln statt Beine
  for (const [x, s] of [[-17, 1], [18, -1], [-9, -1], [10, 1], [-2, 1], [5, -1]]) { const lift = s * step > 0 ? 3 : 0, kx = cx + x * 0.72 * spread + s * step, ky = hip + (foot - hip) * 0.55 - lift; bone(p, cx + x * 0.3, hip, kx, ky, 6, 4, tones); bone(p, kx, ky, cx + x * 1.15 * spread + s * step * 2, foot - lift, 4, 1.6, tones); }
}
function grownArm(p, s, [sx, sy], pose, step, tones, count = 4, wide = 7) { // lange Arme mit Wurzelfingern
  const up = pose === "wind", down = pose === "hit", ex = sx + s * (up ? 12 : down ? 7 : 9), ey = sy + (up ? -10 : down ? 13 : 16), hx = sx + s * (up ? 14 : down ? -2 : 13 - step * s), hy = sy + (up ? -30 : down ? 32 : 34 + step * s);
  bone(p, sx, sy, ex, ey, wide, wide * 0.7, tones); bone(p, ex, ey, hx, hy, wide * 0.7, wide * 0.55, tones); fingers(p, hx, hy, 0, up ? -9 : 10, tones[2], count, 2.6); fingers(p, hx - 1, hy, 0, up ? -7 : 8, tones[1], count, 2.6);
  return [ex, ey, hx, hy];
}
const GROWN_ART = {
  lindrel(p, pose, frame) { // die Eingewachsene
    const B = GIANT_BARK.lindrel.slice(1, 4), S = ["#d8c4ac", "#b09a84", "#75635c"], cx = 42, step = gait(frame), y = frame % 2 + (pose === "wind" ? 2 : pose === "hit" ? 4 : 0);
    for (const [x, x1, y1] of [[-9, -20, 5], [10, 22, 7], [-3, -9, -2]]) { bone(p, cx + x, 40 + y, cx + x1, y1 + y, 5, 2, B); for (const [i, j] of [[0, 0], [-4, 3], [4, 2]]) p.foliage(cx + x1 + i, y1 + y + 1 + j, 4, 3, ["j", "l", "d", "D"]); } // Äste aus dem Rücken
    grownLegs(p, cx, 56, 86, step, B);
    p.poly([[cx - 9, 31 + y], [cx + 9, 31 + y], [cx + 8, 44 + y], [cx + 17, 70], [cx + 9, 76], [cx, 71], [cx - 10, 77], [cx - 17, 70], [cx - 8, 44 + y]], (x, j) => { const r = Math.floor(x + Math.sin(j * 0.2) * 1.6); return j > 66 && mix(x, j, 4) < 0.3 ? "." : r % 4 === 0 ? "U" : mix(r, j >> 3, 6) < 0.24 ? "m" : x < cx - 3 ? "t" : x > cx + 6 ? "U" : "T"; });
    for (const s of [-1, 1]) grownArm(p, s, [cx + s * 10, 33 + y], pose, step, s < 0 ? B : ["T", "U", GIANT_BARK.lindrel[4]]);
    ball(p, cx, 34 + y, 7, 4, S, 0.2); bone(p, cx, 32 + y, cx, 27 + y, 4, 4, S); // Schlüsselbein
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const w = Math.sin(i + frame * 0.9) * 1.6; p.line(cx + s * (3 + i * 0.7), 9 + i + y, cx + s * (6 + i * 1.5) + w, 46 + i * 3 + y, i % 3 === 1 ? "h" : i % 2 ? "i" : "U"); } // Haar
    ball(p, cx, 19 + y, 6.4, 8, S, 0.2); ball(p, cx, 11.5 + y, 7, 4, ["h", "i", "U"], 0.6); bone(p, cx + 5, 13 + y, cx + 5.5, 25 + y, 3, 2, B);
    for (const s of [-1, 1]) { p.rect(cx + s * 3 - 1, 17 + y, 3, 3, "k"); if (pose === "stun") p.put(cx + s * 3, 18 + y, "#75635c"); else p.rect(cx + s * 3 - (s > 0 ? 1 : 0), 17 + y, 2, 2, "*"); p.line(cx + s * 3, 20 + y, cx + s * 3, 23 + y, "U"); }
    p.rect(cx - 1, 23 + y, 3, pose === "wind" ? 6 : pose === "hit" ? 4 : 2, "k"); for (const [i, j] of [[-6, 8], [0, 6], [6, 9]]) { p.rect(cx + i, j + y, 3, 2, "l"); p.put(cx + i, j + y, "j"); }
  },
  eldgrey(p, pose, frame) { // der Zähler
    const B = GIANT_BARK.eldgrey.slice(1, 4), cx = 42, step = gait(frame), y = 5 + frame % 2 + (pose === "wind" ? 1 : pose === "hit" ? 4 : 0);
    grownLegs(p, cx, 58, 86, step, B, 0.8);
    p.poly([[cx - 13, 30 + y], [cx + 13, 28 + y], [cx + 11, 50 + y], [cx + 14, 74], [cx + 5, 79], [cx - 4, 74], [cx - 13, 78], [cx - 12, 52 + y]], (x, j) => { const r = Math.floor(x + Math.sin(j * 0.16) * 2); return j > 70 && mix(x, j, 7) < 0.35 ? "." : r % 5 === 0 ? "6" : x < cx - 5 ? "4" : x > cx + 7 ? "6" : mix(r, j >> 3, 2) < 0.2 ? "6" : "5"; });
    for (const [x0, y0] of [[-10, 36], [3, 35], [-9, 45], [4, 44], [-3, 54]]) for (let n = 0; n < 5; n++) if (n < 4) p.line(cx + x0 + n * 2, y0 + y, cx + x0 + n * 2, y0 + 5 + y, "k"); else p.line(cx + x0 - 1, y0 + 4 + y, cx + x0 + 7, y0 + 1 + y, "k"); // Striche in der Haut
    for (const s of [-1, 1]) grownArm(p, s, [cx + s * 13, 32 + y], pose, step, s < 0 ? B : ["5", "6", "#302c3a"], s < 0 ? 4 : 7, 6);
    const hx = cx + 1, hy = 20 + y;
    for (let x = -11; x <= 11; x++) { const long = 30 + mix(x + 20, 5, 3) * 22, sway = Math.sin(frame * 1.57 + x * 0.4) * 1.2; if (Math.abs(x) < 5) continue; for (let n = 0; n < long; n++) p.put(hx + x * (0.72 + n * 0.012) + sway * n / long, hy - 7 + n, n > long - 4 ? "3" : loop(x, 3) === 0 ? "3" : loop(x, 3) === 1 ? "1" : "2"); } // Haar
    ball(p, hx, hy, 7, 8, B, 0.25); ball(p, hx, hy - 6, 6.5, 3.4, ["0", "1", "2"], 0.6);
    for (const s of [-1, 1]) { p.rect(hx + s * 3 - 1, hy - 1, 4, 3, "k"); if (pose === "stun") p.rect(hx + s * 3 - 1, hy, 3, 1, "6"); else p.rect(hx + s * 3, hy - 1, 2, 2, "*"); bone(p, hx + s * 1.5, hy - 2.5, hx + s * 6, hy - 4.5, 2, 2, ["0", "1", "2"]); }
    p.rect(hx, hy, 2, 5, "4"); p.rect(hx - 2, hy + 6, 5, pose === "walk" || pose === "stun" ? 2 : 5, "k"); if (pose !== "walk") p.rect(hx - 1, hy + 6, 3, 1, "1");
    for (let x = -5; x <= 5; x++) { const long = 26 + mix(x + 9, 8, 3) * 16 - Math.abs(x) * 2, from = hy + (Math.abs(x) < 3 ? pose === "walk" || pose === "stun" ? 9 : 12 : 5); for (let n = 0; n < long; n++) p.put(hx + x * (1 - n * 0.006) + Math.sin(n * 0.15 + frame) * 0.8, from + n, n > long - 4 ? "3" : loop(x, 3) === 0 ? "2" : loop(x, 3) === 1 ? "0" : "1"); } // Bart
  },
  greyred(p, pose, frame) { // der Blutende
    const B = GIANT_BARK.greyred.slice(1, 4), D = GIANT_BARK.greyred.slice(2, 5), cx = 42, step = gait(frame), y = 2 + frame % 2 + (pose === "wind" ? 1 : pose === "hit" ? 4 : 0);
    const horn = (x0, y0, x1, y1, x2, y2, w) => { bone(p, x0, y0 + y, x1, y1 + y, w, w * 0.6, B); bone(p, x1, y1 + y, x2, y2 + y, w * 0.6, 1.4, B); };
    for (const s of [-1, 1]) { horn(cx + s * 4, 14, cx + s * 14, 8, cx + s * 17, -1, 4); horn(cx + s * 11, 10, cx + s * 22, 9, cx + s * 27, 3, 3); horn(cx + s * 13, 8, cx + s * 11, 3, cx + s * 9, -1, 2.4); for (const [x, j] of [[17, 1], [27, 4], [9, 1]]) { p.foliage(cx + s * x, j + y, 4, 3, ["7", "8", "9", "x"]); p.line(cx + s * x, j + 3 + y, cx + s * x, j + 6 + (x % 4) + y, "8"); } } // Geweih mit rotem Laub
    for (const [x, s] of [[-7, 1], [7, -1]]) { const l = step * s; bone(p, cx + x * 0.8, 56 + y * 0.5, cx + x * 1.5 + l, 70 - (l > 0 ? 2 : 0), 9, 7, x < 0 ? B : D); bone(p, cx + x * 1.5 + l, 70 - (l > 0 ? 2 : 0), cx + x * 1.4 + l * 2, 83 - (l > 0 ? 3 : 0), 7, 5, x < 0 ? B : D); fingers(p, cx + x * 1.4 + l * 2, 83 - (l > 0 ? 3 : 0), 0, 4, "#40343f", 5, 2.6); }
    p.poly([[cx - 15, 28 + y], [cx + 15, 28 + y], [cx + 13, 46 + y], [cx + 8, 60 + y * 0.5], [cx - 8, 60 + y * 0.5], [cx - 13, 46 + y]], (x, j) => { const r = Math.floor(x + Math.sin(j * 0.2) * 1.5); return r % 5 === 0 ? "#40343f" : x < cx - 6 ? "#84767e" : x > cx + 8 ? "#40343f" : "#5e525e"; });
    for (let j = -11; j <= 12; j++) for (let i = -9; i <= 9; i++) if ((i / 9) ** 2 + (j / 12) ** 2 < 1) p.put(cx + i, 42 + j + y, mix(i + 10, j + 20, 3) < 0.45 ? "#380c1a" : "k"); // offener Brustkorb
    ball(p, cx + 1, 42 + y + (frame % 2 ? 0 : 0), pose === "wind" ? 6 : 5, pose === "wind" ? 6.6 : 5.6, ["#ffa098", "8", "9"], 0.3); p.put(cx - 1, 39 + y, "*"); p.rect(cx - 2, 40 + y, 2, 2, "*"); p.line(cx, 36 + y, cx - 2, 31 + y, "9"); p.line(cx + 2, 48 + y, cx + 1, 53 + y, "9");
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { bone(p, cx + s * 11, 33 + i * 5 + y, cx + s * 6, 34 + i * 5 + y, 2.6, 2.2, GIANT_BARK.greyred.slice(0, 3)); bone(p, cx + s * 6, 34 + i * 5 + y, cx + s * 2, 37 + i * 5 + y, 2.2, 1.2, GIANT_BARK.greyred.slice(0, 3)); }
    for (const s of [-1, 1]) { const [ex, ey] = grownArm(p, s, [cx + s * 15, 31 + y], pose, step, s < 0 ? B : D, 4, 8); for (let n = 0; n < 11; n++) p.put(ex + Math.round(Math.sin(n) * 0.6), ey + n, n % 4 ? "8" : "7"); }
    ball(p, cx, 19 + y, 6.6, 7.6, B, 0.25); // Kopf ohne Haut
    for (const s of [-1, 1]) { p.poly([[cx + s * 1, 17 + y], [cx + s * 6, 14 + y], [cx + s * 6, 20 + y], [cx + s * 2, 21 + y]], "k"); if (pose === "stun") p.rect(cx + s * 4 - 1, 18 + y, 3, 1, "9"); else p.rect(cx + s * 4 - (s > 0 ? 1 : 0), 17 + y, 2, 2, "*"); for (let n = 0; n < 8; n++) p.put(cx + s * 4, 21 + n + y, n % 3 ? "8" : "7"); }
    const open = pose === "walk" || pose === "stun" ? 3 : 7; p.rect(cx - 3, 23 + y, 7, open, "k"); for (let x = -3; x < 4; x += 2) { p.put(cx + x, 23 + y, "e"); p.put(cx + x, 22 + open + y, "e"); }
  },
  aurgrey(p, pose, frame) { // der Erste
    const B = GIANT_BARK.aurgrey.slice(0, 3), D = GIANT_BARK.aurgrey.slice(1, 4), cx = 42, step = gait(frame), y = 3 + frame % 2 + (pose === "wind" ? 1 : pose === "hit" ? 4 : 0);
    for (let i = 0; i < 13; i++) { const a = Math.PI * (1 + i / 12), long = i % 2 ? 15 : 20; bone(p, cx + Math.cos(a) * 7, 17 + y + Math.sin(a) * 7, cx + Math.cos(a) * long, 18 + y + Math.sin(a) * long, 2.6, 1.2, ["g", "G", "f"]); if (i % 2 === 0) p.foliage(Math.round(cx + Math.cos(a) * long), Math.round(18 + y + Math.sin(a) * long), 4, 3, ["g", "G", "f", "F"]); } // Krone aus Gold und Ästen
    grownLegs(p, cx, 58, 86, step, D, 1.1);
    for (const s of [-1, 1]) grownArm(p, s, [cx + s * 13, 44 + y], pose === "wind" ? "walk" : pose === "hit" ? "wind" : pose, -step, D, 3, 6); // das zweite Paar Arme
    p.poly([[cx - 16, 29 + y], [cx + 16, 29 + y], [cx + 13, 50 + y], [cx + 18, 72], [cx + 8, 79], [cx - 1, 73], [cx - 9, 80], [cx - 18, 72], [cx - 13, 50 + y]], (x, j) => { const r = Math.floor(x + Math.sin(j * 0.17) * 2); return j > 70 && mix(x, j, 9) < 0.3 ? "." : r % 5 === 0 ? "X" : x < cx - 6 ? "u" : x > cx + 9 ? "X" : "v"; });
    for (const [x, from, long, wave] of [[-13, 32, 40, 0.2], [12, 34, 38, 0.17], [1, 58, 18, 0.3]]) for (let n = 0; n < long; n++) { const at = cx + x + Math.sin(n * wave + x) * 2; p.put(at, from + n + y * 0.5, n % 4 ? "G" : "g"); if (n % 7 === 3) p.line(at, from + n + y * 0.5, at + (n % 2 ? 3 : -3), from + n - 3 + y * 0.5, "f"); }
    const face = (x, j, r) => { ball(p, cx + x, j + y, 4.6 * r, 5.6 * r, B, 0.25); for (const s of [-1, 1]) { p.rect(cx + x + s * 2 * r - 1, j - 1 + y, 2, 2, "k"); if (pose !== "stun") p.put(cx + x + s * 2 * r - (s > 0 ? 1 : 0), j - 1 + y, "*"); } p.rect(cx + x - 1, j + 2 * r + y, 2, pose === "walk" || pose === "stun" ? 1 : 3, "k"); };
    face(-7, 40, 1); face(7, 43, 1.1); face(-2, 53, 0.95); // sie reden alle gleichzeitig
    for (const s of [-1, 1]) grownArm(p, s, [cx + s * 16, 32 + y], pose, step, s < 0 ? B : D, 5, 8);
    ball(p, cx, 19 + y, 7.4, 8.6, B, 0.2); for (const s of [-1, 1]) { p.rect(cx + s * 4 - 2, 16 + y, 4, 4, "k"); if (pose === "stun") p.rect(cx + s * 4 - 2, 18 + y, 4, 1, "f"); else p.rect(cx + s * 4 - 1, 17 + y, 2, 2, "*"); bone(p, cx + s * 1.5, 15 + y, cx + s * 7, 13 + y, 2, 2, B); }
    p.line(cx, 9 + y, cx + 1, 16 + y, "G"); p.line(cx + 1, 11 + y, cx + 4, 8 + y, "f"); const open = pose === "wind" ? 6 : pose === "hit" ? 5 : 2; p.rect(cx - 3, 23 + y, 6, open, "k"); if (open > 2) p.rect(cx - 2, 23 + y, 4, 1, "g");
  },
};
const GROWN = { lindrel: "eingewachsene", eldgrey: "zaehler", greyred: "blutender", aurgrey: "erster" }; // wer in welchem Baum steckt
for (const [kind, id] of Object.entries(GROWN)) BOSS_ART[id] = (pose, frame) => { const p = new Painter(88, 100, kind.length * 3), { put } = p; p.put = (x, y, key) => put.call(p, x + 2, y + 10, key); GROWN_ART[kind](p, pose, frame); return p.outline().rows; }; // oben Platz für Geweih und Hände

// HERZEN: Was in den Riesen schlug. Eingepflanzt wächst daraus ein Wächterbaum.
const HEART_TONES = { lindrel: ["#d8f0a0", "j", "l", "d"], eldgrey: ["#f4f9ff", "#a8c0e4", "#5c80c8", "#38466c"], greyred: ["#ffc0b0", "7", "8", "9"], aurgrey: ["#fffbe0", "g", "G", "f"] };
function paintHeart(p, cx, cy, r, kind) { // schlagendes Herz mit Wurzeln statt Adern
  const [shine, light, mid, dark] = HEART_TONES[kind], bark = GIANT_BARK[kind];
  for (const s of [-1, 1]) ball(p, cx + s * r * 0.42, cy - r * 0.25, r * 0.62, r * 0.62, [light, mid, dark], 0.3);
  p.poly([[cx - r, cy - r * 0.1], [cx + r, cy - r * 0.1], [cx + r * 0.1, cy + r * 1.15], [cx - r * 0.1, cy + r * 1.15]], (x, y) => x - cx + (y - cy) * 0.6 < -r * 0.35 ? light : x - cx + (y - cy) * 0.6 < r * 0.4 ? mid : dark);
  p.put(cx - r * 0.55, cy - r * 0.45, shine); p.put(cx - r * 0.55 + 1, cy - r * 0.45, shine); p.line(cx - r * 0.1, cy - r * 0.5, cx + r * 0.25, cy + r * 0.5, dark);
  bone(p, cx + r * 0.1, cy - r * 0.6, cx + r * 0.5, cy - r * 1.25, 1.8, 1.2, bark.slice(1, 4)); bone(p, cx - r * 0.2, cy - r * 0.6, cx - r * 0.5, cy - r * 1.1, 1.5, 1, bark.slice(1, 4));
}
function heartIcon(kind) {
  const bark = GIANT_BARK[kind], c = GIANT_LEAVES[kind];
  return icon16(p => { for (const [x, y] of [[3, 13], [6, 14], [11, 14], [13, 12]]) p.line(8, 9, x, y, bark[2]); paintHeart(p, 7.5, 7, 4.6, kind); p.put(11, 1, c[1]); p.put(12, 1, c[2]); p.put(12, 2, c[3]); p.put(3, 2, c[2]); });
}
function paintKeeper(kind, stage) { // Wächterbaum: Keim, junger Baum, ausgewachsen
  if (stage === 0) { const p = new Painter(20, 20, 3), c = GIANT_LEAVES[kind], bark = GIANT_BARK[kind]; ball(p, 10, 16, 7, 2.6, ["#6c5a40", "#4a3a2c", "#33281f"], 0.6); paintHeart(p, 10, 12, 3.6, kind); p.limb(10, 9, 9, 3, 1, 1, bark.slice(1, 4)); for (const [x, y, n] of [[8, 3, 1], [7, 3, 2], [10, 2, 1], [11, 2, 2], [11, 3, 3], [7, 4, 3]]) p.put(x, y, c[n]); return p.outline().shadow(10, 17, 8, 1).rows; }
  const big = stage === 2, W = big ? 60 : 36, H = big ? 74 : 42, p = new Painter(W, H, kind.length * 5 + stage), B = GIANT_BARK[kind], C = GIANT_LEAVES[kind].slice(1, 5), cx = W >> 1, y = H - 4, k = big ? 1 : 0.56, at = (x, up) => [cx + x * k, y - up * k];
  for (const [x, up] of [[-15, 44], [14, 46], [1, 52]]) bone(p, ...at(0, 24), ...at(x, up), 7 * k, 2.4 * k, B.slice(1, 4));
  for (const s of [-1, 1]) bone(p, ...at(s * 6, 6), ...at(s * 16, -1), 7 * k, 2, B.slice(1, 4));
  p.limb(cx, y, cx, y - 34 * k, 17 * k, 11 * k, B.slice(1, 4));
  const blobs = kind === "greyred" ? [[-17, 48, 9, 6], [15, 50, 9, 6], [0, 58, 10, 7], [-9, 42, 6, 4], [9, 42, 6, 4]] : [[-16, 42, 12, 8], [16, 43, 12, 8], [0, 44, 14, 8], [-8, 52, 13, 9], [9, 53, 13, 8], [0, 60, 12, 7]];
  for (const [x, up, rx, ry] of blobs) p.foliage(Math.round(cx + x * k), Math.round(y - up * k), Math.max(3, Math.round(rx * k)), Math.max(3, Math.round(ry * k)), C);
  if (kind === "eldgrey") for (let x = -26; x <= 26; x += 2) { if (Math.abs(x) < 9) continue; const n0 = (12 + mix(x + 30, 2, 5) * 22) * k; for (let n = 0; n < n0; n++) p.put(cx + x * k, y - 40 * k + n, n > n0 - 3 ? "3" : n % 5 ? "2" : "1"); }
  if (kind === "greyred") for (const [x, up, rx] of blobs) for (const s of [-1, 0, 1]) for (let n = 0; n < (5 + mix(x + 30, s + 2, 4) * 9) * k; n++) p.put(cx + (x + s * rx * 0.6) * k, y - (up - 5) * k + n, n % 3 ? "8" : "7");
  if (kind === "aurgrey") for (const [x, long] of [[-5, 22], [6, 26]]) for (let n = 0; n < long * k; n++) p.put(cx + x * k + Math.sin(n * 0.4) * 1.2, y - 2 - n, n % 4 ? "G" : "g");
  if (kind === "lindrel") for (let i = 0; i < 22 * k; i++) p.put(cx + (mix(i, 2, 9) - 0.5) * 16 * k, y - mix(i, 3, 9) * 26 * k, i % 3 ? "m" : "l");
  const hy = y - 18 * k; ball(p, cx, hy, 6.4 * k, 8 * k, ["k", "k", "k"], 0); paintHeart(p, cx, hy, Math.max(2.4, 4.4 * k), kind); // das Herz schlägt im Stamm
  return p.outline().shadow(cx, y, Math.round(20 * k), 2).rows;
}
