// VERLIESE, BILDER: Tore, Truhen, Fallen, Rätsel, die vier Hausherren und ihre Werkzeuge. < > ^ = Flamme hell, mittel, dunkel (in jedem Verlies eine andere Farbe)
const blaze = (p, cx, y, wide, high, sway) => { for (const [key, share] of [["^", 1], [">", 0.7], ["<", 0.4]]) for (let j = 0; j < high * share; j++) { const t = j / (high * share), half = wide / 2 * share * (1 - t) ** 0.7 * (t < 0.2 ? 0.7 + t * 1.5 : 1), x = cx + Math.sin(t * 2.6 + sway * 1.9) * t * 2.2; for (let i = -half; i <= half; i++) p.put(x + i, y - j, key); } };
const block = (p, x, y, w, h, salt = 0) => p.rect(x, y, w, h, (i, j) => j === 0 || i === 0 && j < h - 1 ? "J" : j === h - 1 || i === w - 1 ? "W" : mix(x + i >> 1, y + j >> 1, 3 + salt) < 0.26 ? "Q" : "q");
const cracks = (p, list) => { for (const [a, b, c, d] of list) { p.line(a, b, c, d, "k"); p.line(a + 1, b, c + 1, d, "k"); } };
const skullOn = (p, x, y, s = 1) => { // Schädel, 13 breit bei s = 1
  ball(p, x, y, 6.4 * s, 5.8 * s, ["w", "e", "E"], 0.1); p.rect(x - 3.4 * s, y + 4 * s, 7 * s, 4 * s, (i, j) => i % 2 ? "E" : j < 1 ? "e" : "w"); for (const d of [-1, 1]) ball(p, x + d * 2.8 * s, y + 0.6 * s, 1.9 * s, 2 * s, ["k", "k", "k"], 0); p.rect(x - 0.4, y + 2.6 * s, 1.4, 1.6, "k");
};
Object.assign(RUIN_ART, {
  grufttor(look) { // zwei Kacheln breit: 0 Schloss, 1 Gitter, 2 Totenkopf, 3 lose Steine
    const p = new Painter(38, 38, 51);
    if (look === 3) { p.rect(3, 6, 32, 29, "k"); for (const [x, y, w, h] of [[3, 6, 11, 8], [15, 5, 9, 8], [25, 6, 10, 9], [3, 15, 8, 9], [12, 14, 13, 9], [26, 16, 9, 8], [3, 25, 12, 10], [16, 24, 8, 11], [25, 25, 10, 10]]) block(p, x, y, w, h); cracks(p, [[18, 4, 15, 12], [15, 12, 20, 18], [20, 18, 17, 26], [17, 26, 21, 34], [15, 12, 8, 16], [20, 18, 29, 21], [17, 26, 10, 29]]); return p.outline().rows; }
    for (const x of [1, 32]) { p.rect(x, 4, 5, 31, (i, j) => (j + (x & 1)) % 9 === 8 ? "W" : i === 0 ? "J" : i === 4 ? "W" : "q"); } p.rect(0, 1, 38, 5, (x, y) => y === 0 ? "J" : y === 4 ? "W" : x % 10 === 9 ? "W" : "q"); ball(p, 19, 3, 4, 3, ["m", "m", "d"], 0);
    if (look === 1) { p.rect(6, 6, 26, 29, "k"); for (let x = 8; x < 32; x += 5) { p.rect(x, 6, 3, 27, i => ["J", "q", "W"][i]); p.poly([[x, 32], [x + 3, 32], [x + 1.5, 36]], "Q"); } for (const y of [12, 23]) p.rect(6, y, 26, 2, (x, j) => j ? "W" : "J"); return p.outline().rows; }
    if (look === 0) {
      p.rect(6, 6, 26, 29, (x, y) => x === 13 ? "k" : (x + 1) % 5 === 0 ? "p" : mix(x / 5 | 0, y >> 2, 52) < 0.3 ? "C" : "c"); for (const y of [10, 27]) p.rect(6, y, 26, 3, (x, j) => j === 0 ? "q" : j === 2 ? "W" : x % 6 === 2 ? "J" : "Q");
      p.frame(16, 15, 7, 5, "Q"); p.rect(14, 18, 11, 9, (x, y) => y === 0 || x === 0 ? "z" : y === 8 || x === 10 ? "F" : "Z"); p.rect(19, 20, 2, 2, "k"); p.rect(19, 22, 1, 3, "k"); return p.outline().rows;
    }
    p.rect(6, 6, 26, 29, (x, y) => x === 13 ? "k" : y % 10 === 9 ? "k" : x % 13 === 0 || y % 10 === 0 ? "Q" : "W"); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { p.rect(18.5 + s * (4 + i * 1.6), 13 - i * 1.2, 2, 2, i % 2 ? "q" : "J"); p.rect(18.5 + s * (4 + i * 1.6), 27 + i, 2, 2, i % 2 ? "J" : "q"); }
    skullOn(p, 19, 19, 1.35); for (const s of [-1, 1]) { p.line(19 + s * 8, 15, 19 + s * 11, 8, "e"); p.line(19 + s * 9, 15, 19 + s * 12, 9, "E"); p.put(19 + s * 4, 20, "r"); } return p.outline().rows;
  },
  seitentor(look) { // dasselbe von der Seite, steht zwischen zwei Zimmern
    const p = new Painter(18, 52, 52);
    if (look === 3) { p.rect(1, 6, 16, 44, "k"); for (const [x, y, w, h] of [[1, 5, 9, 8], [11, 6, 6, 9], [1, 14, 7, 9], [9, 16, 8, 8], [1, 24, 10, 8], [12, 25, 5, 9], [1, 33, 7, 8], [9, 35, 8, 7], [1, 42, 9, 8], [11, 43, 6, 7]]) block(p, x, y, w, h); cracks(p, [[9, 5, 6, 14], [6, 14, 11, 21], [11, 21, 7, 30], [7, 30, 12, 38], [12, 38, 9, 49]]); return p.outline().rows; }
    for (const y of [2, 41]) { block(p, 2, y, 14, 9); p.rect(2, y, 14, 3, (x, j) => j === 2 ? "Q" : "J"); }
    if (look === 1) { p.rect(6, 11, 6, 30, "k"); for (let y = 12; y < 41; y += 5) p.rect(5, y, 8, 3, (x, j) => ["J", "q", "W"][j]); p.rect(8, 9, 2, 33, i => i ? "W" : "J"); return p.outline().rows; }
    p.rect(5, 9, 8, 33, look ? (x, y) => x === 0 ? "J" : x > 5 ? "W" : y % 10 === 9 ? "k" : "Q" : (x, y) => x === 0 ? "M" : x > 5 ? "p" : y % 5 === 4 ? "p" : "c"); for (const y of [14, 34]) p.rect(4, y, 10, 3, (x, j) => j === 0 ? "J" : j === 2 ? "W" : "Q");
    if (look) { skullOn(p, 9, 24, 0.95); for (const s of [-1, 1]) p.line(9 + s * 5, 21, 9 + s * 7, 16, "e"); } else { p.frame(6, 20, 6, 5, "Q"); p.rect(5, 23, 8, 8, (x, y) => y === 0 || x === 0 ? "z" : y === 7 || x === 7 ? "F" : "Z"); p.rect(8, 25, 2, 2, "k"); p.rect(8, 27, 1, 2, "k"); }
    return p.outline().rows;
  },
  gruftkiste(v) { // 0 zu, 1 offen, 2 und 3 = die große, um die es geht
    const p = new Painter(26, 28, 53), big = v > 1, open = v & 1, w = big ? 22 : 18, x = 13 - w / 2, y = open ? 14 : 11, wood = big ? (i, j) => (i + 1) % 6 === 0 ? "W" : j ? "Q" : "q" : (i, j) => (i + 1) % 6 === 0 ? "p" : j % 5 === 0 ? "c" : "C", rim = big ? ["z", "Z", "F"] : ["J", "q", "W"];
    if (open) { p.rect(x, y - 9, w, 7, (i, j) => j === 0 ? rim[0] : j === 6 || i === 0 || i === w - 1 ? rim[1] : "k"); p.rect(x + 1, y - 2, w - 2, 5, "k"); } else { p.rect(x, y - 5, w, 6, (i, j) => j === 0 ? big ? "J" : "M" : wood(i, j)); p.rect(x + 1, y - 6, w - 2, 1, big ? "J" : "M"); }
    p.rect(x, y + 1, w, 11, wood); for (const i of [0, w - 3]) p.rect(x + i, open ? y + 1 : y - 5, 3, open ? 11 : 17, (a, j) => a === 0 ? rim[0] : a === 2 ? rim[2] : j % 5 === 2 ? rim[0] : rim[1]); p.rect(x, y + 10, w, 2, (i, j) => j ? rim[2] : rim[1]);
    if (!open) { p.rect(x, y, w, 2, (i, j) => j ? rim[2] : rim[1]); if (big) { skullOn(p, 13, y + 2, 0.7); p.put(11, y + 2, ">"); p.put(15, y + 2, ">"); } else { p.rect(11, y - 1, 4, 5, (i, j) => i && j ? "Z" : "z"); p.rect(12, y + 1, 2, 2, "k"); } }
    return p.outline().shadow(13, 26, 11, 1).rows;
  },
  wandlicht(v) { // Halter an der Wand, 0 = aus, 1 bis 3 = brennt
    const p = new Painter(16, 28, 54); p.rect(6, 17, 5, 3, (x, y) => y ? "W" : "J"); p.rect(7, 19, 3, 6, x => ["q", "Q", "W"][x]); p.rect(5, 15, 7, 3, (x, y) => y === 0 ? "J" : x > 4 ? "W" : "q"); p.put(8, 25, "Q"); if (v) blaze(p, 8, 15, 7, 11 + v % 2 * 2, v); else p.rect(6, 14, 5, 1, "k"); return p.outline().rows;
  },
  speier(v) { // Steingesicht, das gleich spuckt
    const p = new Painter(20, 24, 55); ball(p, 10, 11, 8.6, 9.4, ["J", "q", "Q"], 0.3); for (const s of [-1, 1]) { p.poly([[10 + s * 6, 5], [10 + s * 9, 0], [10 + s * 9, 7]], "q"); p.rect(10 + s * 4 - 1.5, 7, 4, 3, "k"); p.line(10 + s * 1, 7, 10 + s * 7, 5, "W"); if (v) p.rect(10 + s * 4 - 0.5, 8, 2, 1, "<"); }
    p.rect(9, 9, 3, 4, (x, y) => x ? "Q" : "J"); ball(p, 10, 16, 4.6, 3.6, ["k", "k", "k"], 0); if (v) ball(p, 10, 16, 3, 2.4, ["<", ">", "^"], 0); for (const x of [6, 8, 11, 13]) p.rect(x, 13, 1, 2, "J"); return p.outline().rows;
  },
  schlacke(v) { // Schlackebrocken, innen noch heiß. v & 1 = kippt gleich
    const p = new Painter(22, 26, 56 + v); ball(p, 11, 14, 9.6, 9.8, ["q", "Q", "W"], 0.7); ball(p, 8, 9, 5, 4, ["J", "q", "Q"], 0.5); cracks(p, []); for (const [a, b, c, d] of [[4, 13, 9, 16], [9, 16, 13, 13], [13, 13, 18, 17], [9, 16, 10, 22], [13, 13, 14, 7]]) { p.line(a, b, c, d, "^"); p.line(a, b - 1, c, d - 1, v % 3 ? "k" : ">"); } return p.outline().shadow(11, 23, 9, 1).rows;
  },
  erdwall(v) { // festgetretene Erde, aus der etwas herausguckt
    const p = new Painter(22, 26, 60 + v), EARTH = ["f", "n", "i"]; ball(p, 11, 15, 10, 9, EARTH, 0.9); ball(p, 7, 10, 6, 5, ["Y", "f", "n"], 0.9); ball(p, 15, 11, 6, 5, EARTH, 0.8); for (let i = 0; i < 7; i++) p.put(3 + mix(i, v, 1) * 16, 8 + mix(i, v, 2) * 14, i % 2 ? "E" : "X");
    if (v % 4 === 1) { p.line(5, 18, 11, 15, "e"); ball(p, 4, 18, 1.4, 1.4, ["w", "e", "E"], 0); ball(p, 12, 15, 1.4, 1.4, ["w", "e", "E"], 0); } if (v % 4 === 2) for (const x of [12, 14, 16]) bone(p, x, 15, x + 0.6, 10 + (x === 14 ? 0 : 1), 1.8, 1.2, ["e", "E", "E"]); if (v % 4 === 3) { p.line(2, 14, 8, 18, "T"); p.line(8, 18, 9, 23, "T"); p.line(8, 18, 14, 17, "U"); } return p.outline().shadow(11, 23, 9, 1).rows;
  },
  schale(v) { // Feuerschale, 0 = aus
    const p = new Painter(22, 34, 64); p.rect(9, 22, 4, 7, x => ["J", "q", "Q", "W"][x]); p.rect(6, 28, 10, 3, (x, y) => y === 0 ? "J" : y === 2 ? "W" : "q"); p.poly([[2, 15], [20, 15], [16, 23], [6, 23]], (x, y) => y < 17 ? "J" : x < 8 ? "q" : x > 14 ? "W" : "Q"); p.rect(4, 14, 14, 2, v ? "^" : "k"); if (v) blaze(p, 11, 15, 12, 13 + v % 2 * 2, v); else for (const x of [6, 10, 13]) p.rect(x, 13, 2, 2, "W"); return p.outline().shadow(11, 31, 8, 1).rows;
  },
  gruftglocke(v) { // vier Größen, dazu 0 ruhig, 1 und 2 schwingt
    const p = new Painter(24, 38, 65), size = 4.4 + (v / 3 | 0) * 1.1, sway = [0, 2, -2][v % 3], cx = 12 + sway; for (const x of [2, 19]) p.rect(x, 7, 3, 28, i => ["c", "C", "p"][i]); p.rect(1, 4, 22, 4, (x, y) => y === 0 ? "M" : y === 3 ? "p" : "c"); p.line(12, 8, cx, 11, "J");
    for (let y = 0; y < size * 2; y++) { const half = y < size ? size * (0.55 + y / size * 0.28) : size * (0.83 + (y / size - 1) ** 2 * 0.5); for (let x = Math.round(cx - half); x <= cx + half; x++) p.put(x, 11 + y, y > size * 2 - 2.2 ? "F" : x < cx - half * 0.4 ? "z" : x > cx + half * 0.45 ? "f" : "Z"); } p.rect(cx - 1 - sway * 0.6, 11 + size * 2, 2, 2, "f"); return p.outline().shadow(12, 35, 10, 1).rows;
  },
  schiebestein(v) { // schwerer Stein mit Gesicht
    const p = new Painter(20, 26, 66); p.rect(1, 3, 18, 7, (x, y) => y === 0 || x === 0 ? "J" : mix(x >> 1, y >> 1, 67) < 0.25 ? "J" : "q"); p.rect(1, 10, 18, 13, (x, y) => y === 0 ? "J" : x === 0 ? "q" : x === 17 || y === 12 ? "W" : "Q"); p.rect(4, 13, 4, 3, "k"); p.rect(12, 13, 4, 3, "k"); p.rect(7, 18, 6, 2, "k"); if (v) { p.rect(5, 14, 2, 1, "<"); p.rect(13, 14, 2, 1, "<"); } p.rect(9, 14, 2, 3, "q"); return p.outline().shadow(10, 24, 9, 1).rows;
  },
  aufgang() { return RUIN_ART.leiter(0); },
});
Object.assign(RUIN_FLAT, {
  gruftplatte(v) { // 0 frei, 1 gedrückt, 2 dunkel, 3 leuchtet
    const p = new Painter(16, 16, 68); p.rect(1, 1, 14, 14, (x, y) => x === 0 || y === 0 ? v === 1 ? "W" : "J" : x === 13 || y === 13 ? v === 1 ? "q" : "k" : v === 3 ? ">" : "Q"); if (v < 2) p.frame(4, 4, 8, 8, v ? "<" : "m"); else { for (const [x, y] of [[7, 3], [7, 11], [3, 7], [11, 7]]) p.rect(x, y, 2, 2, v === 3 ? "<" : "W"); p.rect(6, 6, 4, 4, v === 3 ? "<" : "W"); } return p.rows;
  },
});

// DIE VIER HAUSHERREN. Posen wie bei den Hütern: walk, wind (holt aus), hit (schlägt zu), stun
Object.assign(BOSS_ART, {
  schlick(pose, frame) { // ein Haufen Schlamm mit Kopftuch und sehr vielen Kindern
    const p = new Painter(96, 82, 71), y = [0, 1, 2, 1][frame], wind = pose === "wind", hit = pose === "hit", stun = pose === "stun", MUD = ["M", "c", "C"], low = wind ? 4 : hit ? -3 : 0;
    p.poly([[4, 79], [10, 62 + y], [24, 44 + low + y], [72, 44 + low + y], [86, 62 + y], [92, 79]], (x, j) => { const n = mix(x >> 1, j >> 1, 5); return j > 75 && n < 0.35 ? "." : x < 24 && n < 0.5 ? "M" : x > 74 ? "p" : n < 0.18 ? "M" : n < 0.66 ? "c" : "C"; });
    ball(p, 48, 46 + low + y, 31, 25, MUD, 0.55); for (const [x, j, r] of [[17, 40, 5], [22, 31, 4.4], [78, 38, 5], [73, 30, 4.2], [14, 50, 4], [82, 49, 4.4], [84, 59, 3.6]]) { ball(p, x, j + low + y, r, r, ["1", "2", "3"], 0); p.rect(x - 1, j - 1 + low + y, 2, 2, "k"); } // ihre Eier
    for (const [x, top, l] of [[9, 40, 24], [12, 34, 30], [88, 42, 22], [85, 36, 28]]) { p.line(x, top, x + (x < 40 ? 3 : -3), top + l, "d"); p.rect(x - 1, top - 1, 2, 7, "U"); }
    p.poly([[25, 27 + low + y], [37, 9 + low + y], [59, 9 + low + y], [71, 27 + low + y], [60, 24 + low + y], [48, 22 + low + y], [36, 24 + low + y]], (x, j) => (x + j * 2) % 9 < 2 && (j + x) % 5 < 2 ? "w" : x < 40 ? "7" : x > 60 ? "9" : "8"); // Kopftuch
    for (const s of [-1, 1]) { const x = 48 + s * 16, e = 29 + low + y; ball(p, x, e, 9.6, 9, MUD, 0.2); ball(p, x, e, 6.8, 6.4, ["w", "g", "G"], 0); if (stun) { p.line(x - 4, e - 3, x + 4, e + 3, "k"); p.line(x + 4, e - 3, x - 4, e + 3, "k"); } else { p.rect(x - 4, e - 1, 9, 3, "k"); p.rect(x - 1, e - 1, 3, 3, "*"); } p.rect(x - 9, e - 9, 19, wind || hit ? 5 : 7, (i, j) => (i - 9) ** 2 + (j - 9) ** 2 < 96 && j < (wind || hit ? 4 : 6) ? "C" : p.rows[Math.round(e - 9 + j)]?.[Math.round(x - 9 + i)] ?? "."); }
    const open = wind ? 12 : hit ? 16 : stun ? 9 : 4, my = 49 + low + y; p.poly([[20, my], [76, my], [68, my + open * 0.8], [48, my + open], [28, my + open * 0.8]], "k"); if (open > 6) { p.poly([[36, my + open * 0.55], [60, my + open * 0.55], [56, my + open - 1], [40, my + open - 1]], "9"); for (let x = 24; x < 74; x += 6) p.poly([[x, my], [x + 4, my], [x + 2, my + 4]], "e"); } p.line(20, my, 76, my, "p"); for (const x of [18, 77]) p.rect(x, my - 2, 2, 4, "p");
    for (const s of [-1, 1]) { const ex = 48 + s * 37, ey = wind ? 48 : 60, hx = 48 + s * (hit ? 30 : 41), hy = wind ? 32 : hit ? 76 : 74; bone(p, 48 + s * 26, 56 + y, ex, ey, 10, 8, s < 0 ? MUD : ["c", "C", "p"]); bone(p, ex, ey, hx, hy, 8, 6, s < 0 ? MUD : ["c", "C", "p"]); fingers(p, hx, hy, 0, wind ? -6 : 5, "M", 4, 3.4); }
    for (let i = 0; i < 9; i++) { const x = 12 + mix(i, 3, 8) * 72, j = 58 + mix(i, 4, 8) * 14; p.line(x, j, x, j + 4 + mix(i, frame, 9) * 5, "p"); } return p.outline().rows;
  },
  hausherr(pose, frame) { // feiner Herr im Frack. Von ihm selbst sieht man nur Bart, Monokel und Handschuhe
    const p = new Painter(84, 96, 72), step = gait(frame), y = frame % 2, wind = pose === "wind", hit = pose === "hit", stun = pose === "stun", COAT = ["W", "v", "X"], lean = hit ? 5 : wind ? -3 : stun ? 3 : 0;
    for (const s of [-1, 1]) { const l = step * s; bone(p, 42 + s * 4, 62, 42 + s * 5 + l * 3, 88 - (l > 0 ? 3 : 0), 6, 5, s < 0 ? COAT : ["v", "X", "k"]); p.rect(42 + s * 5 + l * 3 - 4, 88 - (l > 0 ? 3 : 0), 10, 4, (x, j) => j === 0 ? "W" : "X"); p.line(42 + s * 4, 64, 42 + s * 5 + l * 3, 86, "Q"); }
    p.poly([[30 + lean, 34 + y], [54 + lean, 34 + y], [57, 52], [53, 66], [60, 84], [50, 78], [46, 66], [38, 66], [34, 78], [24, 84], [31, 66], [27, 52]], (x, j) => x < 34 + lean ? "W" : x > 51 ? "X" : (x + j) % 13 === 0 ? "W" : "v"); // Frack mit Schößen
    p.poly([[37 + lean, 34 + y], [47 + lean, 34 + y], [44 + lean * 0.5, 56], [40 + lean * 0.5, 56]], (x, j) => j % 6 === 3 && Math.abs(x - 42 - lean * 0.7) < 1 ? "k" : x < 41 + lean * 0.8 ? "w" : "1"); p.poly([[36 + lean, 33 + y], [42 + lean, 36 + y], [36 + lean, 39 + y]], "8"); p.poly([[48 + lean, 33 + y], [42 + lean, 36 + y], [48 + lean, 39 + y]], "9"); p.line(33 + lean, 40 + y, 36 + lean, 50, "z"); // Fliege, Uhrkette
    const hx = 42 + lean * 1.3, hy = 22 + y; p.rect(hx - 9, hy + 6, 19, 4, (x, j) => j === 0 ? "w" : "1"); // Kragen, darüber niemand
    ball(p, hx + 5, hy - 1, 4.6, 4.6, ["z", "Z", "f"], 0); ball(p, hx + 5, hy - 1, 3.2, 3.2, ["1", "1", "2"], 0); if (stun) p.line(hx + 3, hy - 2, hx + 7, hy + 1, "k"); else p.rect(hx + 4, hy - 2, 3, 3, "*"); p.line(hx + 9, hy + 1, hx + 11, hy + 9, "Z"); if (!stun) p.rect(hx - 6, hy - 1, 3, 2, "*");
    for (const s of [-1, 1]) { bone(p, hx + s, hy + 4, hx + s * 7, hy + 4 - (wind ? 1 : 0), 3, 2, ["Q", "W", "W"]); bone(p, hx + s * 7, hy + 4, hx + s * 10, hy + 1, 2, 1, ["Q", "W", "W"]); }
    const hatY = hy - 6 - (stun ? 5 : hit ? 1 : 0); p.rect(hx - 12, hatY, 25, 3, (x, j) => j === 0 ? "W" : j === 2 ? "k" : "v"); p.rect(hx - 8, hatY - 16, 17, 16, (x, j) => j === 0 ? "Q" : j > 11 && j < 15 ? "9" : x < 3 ? "W" : x > 13 ? "k" : "v"); p.line(hx - 6, hatY - 14, hx - 6, hatY - 6, "Q");
    const right = wind ? [70, 20, 58, 34] : hit ? [72, 58, 62, 46] : [66, 56 + step, 60, 44], left = stun ? [14, 40, 24, 46] : wind ? [16, 48, 24, 44] : [18, 58 - step, 24, 44]; // Handschuhe und Stock
    for (const [x, j, ex, ey, s] of [[...left, -1], [...right, 1]]) { bone(p, 42 + lean + s * 12, 38 + y, ex, ey, 7, 6, s < 0 ? COAT : ["v", "X", "k"]); bone(p, ex, ey, x, j, 6, 5, s < 0 ? COAT : ["v", "X", "k"]); }
    const [cx, cy, dx, dy] = wind ? [70, 20, -14, -16] : hit ? [72, 58, 9, 24] : [66, 56 + step, 3, 32]; bone(p, cx - dx * 0.3, cy - dy * 0.3, cx + dx, cy + dy, 2.4, 2, ["T", "U", "U"]); skullOn(p, cx - dx * 0.42, cy - dy * 0.42, 0.55); for (const [x, j] of [left, right]) { ball(p, x, j, 3.8, 3.6, ["w", "0", "1"], 0); fingers(p, x, j, 0, 4, "w", 3, 2); } return p.outline().rows;
  },
  ofenkopf(pose, frame) { // Heizer mit Lederschürze, auf den Schultern ein Ofen
    const p = new Painter(92, 92, 73), step = gait(frame), y = frame % 2, wind = pose === "wind", hit = pose === "hit", stun = pose === "stun", IRON = ["Q", "W", "X"], ARM = ["H", "h", "i"], lean = hit ? 4 : wind ? -3 : 0;
    for (const s of [-1, 1]) { const l = step * s; bone(p, 46 + s * 8, 66, 46 + s * 11 + l * 3, 82 - (l > 0 ? 3 : 0), 12, 10, s < 0 ? ["W", "u", "v"] : ["u", "v", "X"]); p.rect(46 + s * 11 + l * 3 - 7, 82 - (l > 0 ? 3 : 0), 15, 6, (x, j) => j === 0 ? "n" : j > 4 ? "k" : x < 4 ? "T" : "U"); }
    ball(p, 46 + lean, 56 + y, 21, 18, ARM, 0.3); p.poly([[34 + lean, 42 + y], [58 + lean, 42 + y], [64, 60], [60, 78], [32, 78], [28, 60]], (x, j) => j === 78 || mix(x >> 1, j >> 1, 6) < 0.1 ? "F" : x < 36 ? "Y" : x > 56 ? "F" : "f"); p.rect(38, 62, 16, 9, (x, j) => j === 0 ? "Y" : j === 8 || x === 0 || x === 15 ? "U" : "F"); p.rect(43, 58, 4, 6, "Q");
    const hx = 46 + lean, hy = 26 + y; p.rect(hx - 17, hy - 16, 34, 32, (x, j) => j === 0 ? "J" : x === 0 ? "q" : x > 30 || j === 31 ? "X" : j === 5 || j === 27 ? "k" : (x % 8 === 4 && (j === 3 || j === 29)) ? "J" : mix(x >> 1, j >> 1, 7) < 0.12 ? "u" : x < 7 ? "Q" : "W"); // der Ofen
    const open = wind ? 9 : hit ? 11 : stun ? 10 : 6; p.rect(hx - 13, hy + 1, 26, open + 3, (x, j) => j === 0 || j === open + 2 || x === 0 || x === 25 ? "q" : j > open - 2 ? "<" : j > open - 5 ? ">" : "^"); for (let x = hx - 11; x < hx + 12; x += 4) p.rect(x, hy + 2, 1, open + 1, "k"); if (stun) p.rect(hx - 12, hy + 2, 24, open + 1, (x, j) => mix(x >> 2, j >> 2, 3) < 0.5 ? "k" : "W"); // Feuermaul
    for (const s of [-1, 1]) { ball(p, hx + s * 8, hy - 5, 4.4, 3.4, ["k", "k", "k"], 0); if (stun) p.rect(hx + s * 8 - 2, hy - 5, 4, 1, "*"); else p.rect(hx + s * 8 - 1, hy - 6, 3, 3, "*"); p.line(hx + s * 3, hy - 8, hx + s * 13, hy - 11, "q"); }
    p.rect(hx + 4, hy - 25, 8, 10, (x, j) => j < 2 ? "J" : x < 2 ? "Q" : x > 5 ? "X" : "W"); for (let i = 0; i < 4; i++) ball(p, hx + 9 + Math.sin(frame + i) * 3, hy - 26 - i * 3, 2 + i * 0.4, 1.8, ["5", "6", "6"], 0.5);
    const right = wind ? [80, 14, 74, 34] : hit ? [80, 72, 74, 54] : [76, 66 + step * 2, 74, 50], left = wind ? [12, 18, 16, 36] : hit ? [14, 74, 18, 56] : [15, 66 - step * 2, 17, 50]; for (const [x, j, ex, ey, s] of [[...left, -1], [...right, 1]]) { bone(p, 46 + lean + s * 17, 44 + y, ex, ey, 11, 9, ARM); bone(p, ex, ey, x, j, 9, 9, ARM); ball(p, x, j, 6, 5.6, ["Q", "W", "X"], 0.2); fingers(p, x, j, 0, j < 40 ? -5 : 5, "W", 4, 2.6); } return p.outline().rows;
  },
  gelaeut(pose, frame) { // eine Kirchenglocke, die sich Beine besorgt hat
    const p = new Painter(100, 96, 74), step = gait(frame), y = [0, 1, 0, 1][frame], wind = pose === "wind", hit = pose === "hit", stun = pose === "stun", WOOD = ["M", "c", "C"], WOOD2 = ["c", "C", "p"], up = wind ? -8 : hit ? 5 : 0, tilt = stun ? 16 : 0;
    for (const [s, back] of [[-1, 1], [1, 1], [-1, 0], [1, 0]]) { const l = step * s * (back ? -1 : 1), fx = 50 + s * (back ? 28 : 38) + l * 3, fy = (back ? 80 : 90) - (l > 0 ? 3 : 0), kx = 50 + s * (back ? 32 : 43), ky = 46 + (back ? -4 : 4) + up * 0.6; bone(p, 50 + s * 14, 16 + up + y, kx, ky, 7, 6, back ? WOOD2 : WOOD); bone(p, kx, ky, fx, fy, 6, 4, back ? WOOD2 : WOOD); for (const d of [-3, 0, 3]) p.line(fx, fy, fx + d, fy + 4, "C"); p.rect(kx - 4, ky - 2, 8, 4, (x, j) => j === 0 ? "J" : j === 3 ? "W" : "q"); }
    p.rect(24, 8 + up + y, 52, 9, (x, j) => j === 0 ? "M" : j === 8 ? "p" : (x + j * 2) % 13 === 0 ? "p" : "c"); for (const x of [36, 60]) p.rect(x, 6 + up + y, 4, 13, i => ["J", "q", "q", "W"][i]);
    const top = 16 + up + y, high = 50; for (let j = 0; j < high; j++) { const t = j / high, half = t < 0.18 ? 9 + t * 40 : t < 0.7 ? 16.2 + (t - 0.18) * 14 : 23.5 + (t - 0.7) ** 2 * 130, cx = 50 + tilt * t * t * 1.6; for (let x = Math.round(cx - half); x <= cx + half; x++) { const a = (x - cx) / half; let key = a < -0.62 ? "Z" : a < -0.3 ? "z" : a < 0.25 ? "Z" : a < 0.66 ? "f" : "F"; if (j === 8 || j === 36) key = a < 0.2 ? "F" : "P"; if (j === 9 || j === 37) key = a < 0 ? "g" : "Z"; if (j > high - 4) key = a < -0.2 ? "g" : a < 0.4 ? "Z" : "F"; if (mix(x >> 1, j >> 1, 12) < 0.09) key = a < 0.2 ? "l" : "d"; p.put(x, top + j, key); } } // Grünspan
    for (const [x, j] of [[40, 24], [59, 24]]) { const cx = x + tilt * 0.5; ball(p, cx, top + j, 5, 5.6, ["k", "k", "k"], 0); if (stun) { p.line(cx - 3, top + j - 2, cx + 3, top + j + 2, "*"); p.line(cx + 3, top + j - 2, cx - 3, top + j + 2, "*"); } else p.rect(cx - 1, top + j - 1, 3, 3, "*"); } p.line(33 + tilt * 0.4, top + 14, 45 + tilt * 0.4, top + 18, "F"); p.line(67 + tilt * 0.4, top + 14, 55 + tilt * 0.4, top + 18, "F");
    const mx = 50 + tilt * 1.5, my = top + high; p.poly([[mx - 28, my - 3], [mx + 28, my - 3], [mx + 23, my + 4], [mx - 23, my + 4]], "k"); for (let x = -22; x < 22; x += 7) p.poly([[mx + x, my - 3], [mx + x + 5, my - 3], [mx + x + 2.5, my + 2]], "e"); const cx = stun ? mx + 18 : mx + step * 6 + (hit ? 6 : 0), cy = stun ? my + 16 : my + (hit ? 16 : 10); bone(p, mx, my, cx, cy, 5, 4, ["7", "8", "9"]); ball(p, cx, cy + 3, 7, 6.4, ["J", "Q", "W"], 0.2); if (stun) { p.rect(cx - 3, cy + 1, 2, 2, "*"); p.rect(cx + 2, cy + 1, 2, 2, "*"); } return p.outline().rows; // die Zunge ist der Klöppel
  },
});
