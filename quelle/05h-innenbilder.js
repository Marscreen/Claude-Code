// INNENRÄUME MALEN: Möbel, Wirt und Gäste. Farben wie bei den Ruinen: M c C p = Holz, J q Q W = Stein, m d = Spuren
function flame(p, x, y, wide, high, sway) { // Feuer von unten nach oben, drei Farben
  for (const [key, w, h] of [["8", 1, 1], ["Z", 0.72, 0.74], ["z", 0.44, 0.46], ["w", 0.2, 0.22]])
    p.poly([[x - wide * w / 2, y], [x - wide * w * 0.42, y - high * h * 0.45], [x - wide * w * 0.15 + sway, y - high * h * 0.7], [x + sway * 1.6, y - high * h], [x + wide * w * 0.22 + sway, y - high * h * 0.6], [x + wide * w * 0.45, y - high * h * 0.4], [x + wide * w / 2, y]], key);
}
function wax(p, x, y, high) { p.rect(x, y - high, 2, high, i => i ? "E" : "w"); p.put(x, y - high - 1, "k"); } // Kerze, die Flamme kommt beim Zeichnen dazu
function mug(p, x, y) { p.rect(x, y - 3, 3, 4, (i, j) => j === 0 ? "w" : i === 2 ? "T" : "t"); p.put(x + 3, y - 2, "T"); p.put(x + 3, y - 1, "T"); }
const plank = (x, y) => x % 6 === 5 ? "p" : mix(x / 6 | 0, y >> 2, 21) < 0.3 ? "C" : "c";

Object.assign(RUIN_ART, {
  kamin(frame) { // gemauerter Kamin mit Feuer, reicht die Wand hinauf
    const p = new Painter(36, 50, 31), sway = [0, 1, 0, -1][frame % 4], high = [15, 18, 14, 17][frame % 4];
    p.rect(6, 1, 24, 24, brick); p.rect(2, 24, 32, 23, brick); p.rect(1, 21, 34, 4, (x, y) => y === 0 ? "M" : y === 3 ? "p" : x % 9 === 8 ? "C" : "c");
    p.rect(8, 28, 20, 19, "k"); p.rect(9, 27, 18, 1, "k"); p.rect(7, 28, 1, 19, "W"); p.rect(28, 28, 1, 19, "W"); p.rect(9, 44, 18, 3, (x, y) => (x + y) % 4 ? "9" : "x");
    bone(p, 10, 44, 25, 42, 3, 3, ["t", "T", "U"]); bone(p, 25, 45, 12, 42, 3, 3, ["T", "U", "U"]); flame(p, 18, 44, 15, high, sway); p.rect(12, 43, 3, 1, "Z"); p.rect(20, 44, 4, 1, "z");
    wax(p, 5, 21, 5); p.rect(14, 15, 7, 6, (x, y) => y === 3 && (x === 1 || x === 5) || y > 4 && x % 2 ? "k" : y > 3 && (x === 0 || x === 6) ? "." : "e"); p.rect(27, 16, 4, 5, (x, y) => y === 0 ? "J" : x ? "Q" : "q"); p.rect(28, 14, 2, 2, "l");
    return p.outline().rows;
  },
  fenster(variant) { // 0 = Nacht, 1 = Blitz, 2 = jemand sieht herein
    const p = new Painter(26, 24, 32), flash = variant === 1;
    p.rect(1, 1, 24, 21, (x, y) => y === 0 || x === 0 ? "M" : x > 21 || y > 18 ? "p" : "c");
    p.rect(3, 3, 20, 16, (x, y) => flash ? y < 12 ? "1" : "2" : y < 6 ? "3" : y < 11 ? "B" : "X");
    for (const [x, w, h] of [[4, 3, 15], [9, 2, 13], [13, 3, 16], [19, 2, 14]]) { p.rect(x, 19 - h, w, h, "k"); p.line(x, 22 - h, x - 2, 19 - h, "k"); p.line(x + w, 24 - h, x + w + 2, 21 - h, "k"); }
    if (variant === 2) { ball(p, 13, 11, 7, 7, ["k", "k", "k"], 0); p.rect(8, 6, 11, 2, "k"); for (const x of [9, 14]) { p.rect(x, 10, 3, 2, "g"); p.put(x + 1, 10, "w"); } }
    p.rect(12, 3, 2, 16, x => x ? "p" : "c"); p.rect(3, 10, 20, 2, (x, y) => y ? "p" : "c"); if (!flash) { p.line(5, 8, 8, 5, "2"); p.line(17, 16, 20, 13, "3"); }
    p.rect(0, 20, 26, 3, (x, y) => y === 0 ? "M" : y === 1 ? "c" : "p");
    return p.outline().rows;
  },
  gemaelde(variant) { // jemand hat das Gesicht ausgekratzt
    const p = new Painter(18, 22, variant);
    p.rect(1, 1, 16, 19, (x, y) => x === 0 || y === 0 ? "G" : x === 15 || y === 18 ? "F" : "f"); p.rect(3, 3, 12, 15, (x, y) => (x + y * 2) % 7 ? "U" : "i");
    if (variant % 3 === 0) { p.poly([[4, 18], [6, 12], [12, 12], [14, 18]], x => x < 9 ? "9" : "x"); ball(p, 9, 8, 3, 3.6, ["s", "s", "S"], 0); p.rect(6, 4, 6, 2, "k"); for (const [x0, y0, x1, y1] of [[5, 6, 12, 11], [12, 5, 6, 11], [5, 9, 13, 8], [7, 5, 10, 12]]) p.line(x0, y0, x1, y1, "e"); }
    else if (variant % 3 === 1) { p.rect(8, 7, 3, 11, x => x ? "k" : "T"); ball(p, 9, 6, 5, 3.6, ["l", "d", "D"], 0.8); p.put(8, 10, "g"); p.put(10, 10, "g"); }
    else { p.rect(3, 12, 12, 6, "x"); p.rect(6, 8, 6, 5, (x, y) => y === 0 ? "O" : "a"); p.poly([[5, 9], [9, 5], [13, 9]], "P"); p.put(8, 11, "z"); p.put(13, 5, "J"); p.put(12, 5, "J"); }
    return p.outline().rows;
  },
  flaschen(variant) { // Wandregal mit Flaschen
    const p = new Painter(18, 25, variant), tones = [["l", "d"], ["Z", "f"], ["8", "9"], ["b", "B"], ["J", "Q"], ["f", "F"]];
    for (const y of [11, 22]) { p.rect(0, y, 18, 2, (x, j) => j ? "p" : "M"); for (const x of [3, 14]) p.put(x, y + 2, "p"); }
    for (const [row, y] of [[0, 11], [1, 22]]) for (let x = 1; x < 16;) {
      const r = mix(x, row, variant + 22); if (r < 0.14) { x += 2; continue; }
      const [a, b] = tones[Math.floor(r * 53) % 6], h = 5 + Math.floor(r * 17) % 3;
      if (r > 0.86) { mug(p, x, y - 1); x += 5; continue; }
      p.rect(x, y - h + 1, 3, h - 1, i => i ? b : a); p.put(x, y - h + 2, "w"); p.rect(x + 1, y - h - 1, 1, 2, a); x += 4;
    }
    return p.outline().rows;
  },
  geweih() {
    const p = new Painter(30, 26, 34);
    for (const s of [-1, 1]) { bone(p, 15 + s * 2, 13, 15 + s * 8, 8, 2, 1.8, ["e", "e", "E"]); bone(p, 15 + s * 8, 8, 15 + s * 12, 1, 1.8, 1, ["e", "e", "E"]); p.line(15 + s * 8, 8, 15 + s * 6, 2, "e"); p.line(15 + s * 10, 5, 15 + s * 14, 4, "E"); }
    p.poly([[11, 13], [19, 13], [18, 18], [15.5, 24], [12, 18]], (x, y) => x < 14 ? "w" : x > 16 ? "E" : "e"); p.rect(12, 15, 2, 2, "k"); p.rect(16, 15, 2, 2, "k"); p.put(14, 21, "k"); p.put(16, 21, "k");
    return p.outline().rows;
  },
  aushang(variant) { // Brett mit Zetteln, variant 1 = etwas Neues
    const p = new Painter(30, 24, 35);
    p.rect(1, 1, 28, 21, (x, y) => x < 2 || y < 2 ? "M" : x > 25 || y > 18 ? "p" : (x + y * 3) % 8 === 0 ? "C" : "c");
    for (const [x, y, w, h, tilt] of [[4, 4, 7, 9, 0], [13, 5, 6, 7, 1], [21, 4, 5, 8, 0], [6, 14, 8, 5, 1], [17, 13, 7, 6, 0]]) { p.rect(x, y, w, h, (i, j) => j > 1 && j % 2 === 0 && i > 0 && i < w - 1 - (j * 3 + x) % 3 ? "E" : i === w - 1 || j === h - 1 ? "e" : "w"); p.put(x + (w >> 1), y, "8"); }
    p.rect(22, 7, 3, 3, "Y"); p.put(23, 8, "k"); if (variant) { p.rect(14, 7, 4, 4, "8"); p.put(15, 8, "w"); }
    return p.outline().rows;
  },
  theke(variant) { // Stück eines Tresens, setzt sich links und rechts nahtlos fort
    const p = new Painter(16, 26, variant);
    p.rect(0, 7, 16, 1, "k"); p.rect(0, 8, 16, 5, (x, y) => y === 0 ? "M" : y === 4 ? "p" : mix(x >> 1, y, variant + 3) < 0.2 ? "C" : "c"); p.rect(0, 13, 16, 11, (x, y) => y < 1 ? "k" : x % 8 === 0 ? "p" : y === 9 ? "p" : x % 8 === 1 ? "c" : "C"); p.rect(0, 24, 16, 1, "k");
    if (variant === 1) { mug(p, 3, 10); mug(p, 9, 11); } if (variant === 2) { wax(p, 7, 10, 5); p.rect(5, 10, 6, 1, "Q"); } if (variant === 3) { p.rect(4, 9, 8, 2, (x, y) => y ? "Q" : "J"); p.rect(6, 8, 4, 1, "h"); } if (variant === 4) p.rect(5, 9, 6, 2, (x, y) => (x + y) % 2 ? "E" : "e");
    if (variant === 5) { p.rect(0, 0, 16, 26, "."); p.rect(1, 1, 14, 23, (x, y) => y > 11 ? x % 7 === 0 ? "p" : "C" : x === 0 ? "M" : x === 13 ? "p" : "c"); p.outline(); } // Seitenteil
    return p.rows;
  },
  hocker() { const p = new Painter(13, 15); p.rect(2, 3, 9, 4, (x, y) => y === 0 ? "M" : y === 3 ? "p" : "c"); p.rect(3, 7, 2, 6, "C"); p.rect(8, 7, 2, 6, "p"); p.rect(5, 10, 3, 1, "C"); return p.outline().shadow(6, 13, 5, 1).rows; },
  tafel(variant) { // Wirtshaustisch: 0 Krüge, 1 Karten, 2 Funkgerät, 3 leer mit Decke
    const p = new Painter(32, 26, variant);
    p.rect(4, 15, 3, 9, x => x ? "C" : "c"); p.rect(25, 15, 3, 9, x => x ? "p" : "C"); p.rect(1, 7, 30, 8, (x, y) => y === 0 ? "M" : y === 7 ? "p" : y === 6 ? "C" : mix(x >> 2, y >> 1, variant + 5) < 0.25 ? "C" : "c");
    if (variant === 0) { mug(p, 6, 11); p.rect(14, 10, 7, 2, (x, y) => y ? "Q" : "J"); p.rect(15, 9, 4, 1, "9"); wax(p, 24, 11, 5); }
    if (variant === 1) { for (const [x, y] of [[4, 9], [9, 11], [19, 10], [24, 12], [14, 9]]) p.rect(x, y, 3, 2, (i, j) => i + j ? "w" : "8"); for (const [x, y] of [[12, 12], [14, 12], [13, 11], [16, 12]]) p.put(x, y, "e"); wax(p, 27, 10, 4); }
    if (variant === 2) { p.rect(10, 3, 13, 8, (x, y) => y === 0 ? "J" : x === 0 ? "q" : x === 12 || y === 7 ? "W" : "Q"); p.rect(12, 5, 3, 3, "z"); p.put(13, 6, "k"); p.rect(17, 5, 4, 1, "k"); p.rect(17, 7, 4, 1, "k"); p.rect(3, 11, 5, 1, "J"); p.put(7, 10, "8"); wax(p, 27, 11, 5); p.line(22, 3, 26, 0, "J"); }
    if (variant === 3) { p.rect(1, 7, 30, 11, (x, y) => y > 8 && x % 4 === 3 ? "." : y === 7 ? "9" : (x + y) % 9 === 0 ? "9" : "x"); wax(p, 15, 11, 6); }
    return p.outline().shadow(16, 24, 13, 1).rows;
  },
  klavier() {
    const p = new Painter(36, 36, 37);
    p.rect(1, 2, 34, 17, (x, y) => y === 0 ? "M" : y < 3 ? "c" : x === 0 || x === 33 ? "p" : x % 11 === 5 && y > 5 && y < 14 ? "p" : "C"); p.rect(0, 19, 36, 6, (x, y) => y === 0 ? "M" : y === 5 ? "p" : "c"); p.rect(3, 20, 30, 3, (x, y) => y < 2 && x % 7 !== 2 && x % 7 !== 6 && x % 2 ? "k" : x % 2 ? "e" : "w"); p.rect(2, 25, 32, 9, (x, y) => x < 3 || x > 28 ? "c" : y < 7 ? "p" : "k"); p.rect(13, 6, 10, 8, (x, y) => y % 2 && x > 0 && x < 9 ? "E" : "w"); wax(p, 5, 2 + 4, 5); wax(p, 29, 6, 4);
    return p.outline().shadow(18, 34, 15, 1).rows;
  },
  schreibtisch(variant) { // variant 1: der Brief ist gelesen
    const p = new Painter(30, 27, 38);
    p.rect(3, 15, 7, 10, (x, y) => y % 5 === 4 ? "p" : x === 3 && y % 5 === 2 ? "z" : x ? "C" : "c"); p.rect(24, 15, 3, 10, x => x ? "p" : "C"); p.rect(1, 8, 28, 7, (x, y) => y === 0 ? "M" : y === 6 ? "p" : mix(x >> 2, y >> 1, 9) < 0.25 ? "C" : "c");
    p.rect(11, 9, variant ? 6 : 8, 4, (x, y) => y > 0 && y % 2 && x > 0 && x < 7 ? "E" : "w"); if (!variant) p.rect(14, 10, 2, 2, "8"); p.rect(20, 8, 3, 3, (x, y) => y ? "k" : "3"); p.line(22, 7, 25, 2, "w"); p.line(25, 2, 26, 3, "e"); wax(p, 5, 11, 6);
    return p.outline().shadow(15, 25, 12, 1).rows;
  },
  spiegel(variant) { // variant 1: Da steht noch jemand
    const p = new Painter(18, 34, 39);
    ball(p, 9, 14, 7.6, 12.6, ["M", "c", "C"], 0); ball(p, 9, 14, 6, 11, ["2", "3", "3"], 0); p.line(5, 14, 11, 6, "1"); p.line(6, 17, 13, 8, "2"); p.line(7, 21, 9, 18, "2");
    if (variant) { ball(p, 9, 12, 3, 3.6, ["k", "k", "k"], 0); p.rect(5, 16, 9, 7, "k"); p.put(8, 12, "w"); p.put(10, 12, "w"); }
    bone(p, 5, 25, 3, 31, 2.4, 2, ["c", "C", "p"]); bone(p, 13, 25, 15, 31, 2.4, 2, ["C", "p", "p"]);
    return p.outline().shadow(9, 31, 7, 1).rows;
  },
  topf(variant) { // etwas wächst hier, obwohl niemand gießt
    const p = new Painter(18, 26, variant);
    p.poly([[4, 16], [14, 16], [12.5, 24], [5.5, 24]], x => x < 7 ? "Z" : x > 11 ? "A" : "a"); p.rect(3, 15, 12, 2, (x, y) => y ? "A" : "Z"); p.rect(5, 15, 8, 1, "i");
    for (const [x, y, tone] of [[4, 8, "l"], [8, 3, "l"], [13, 7, "d"], [6, 11, "d"], [12, 11, "l"]]) { p.line(9, 15, x, y, "T"); ball(p, x, y, 2.4, 1.9, ["j", tone, "D"], 0.6); } p.rect(8, 9, 2, 1, "g"); p.put(8, 9, "k");
    return p.outline().shadow(9, 24, 6, 1).rows;
  },
  garderobe() { // der Mantel hängt da wie ein Mensch
    const p = new Painter(20, 38, 41);
    p.rect(9, 2, 2, 33, x => x ? "p" : "c"); p.line(4, 6, 15, 4, "C"); p.rect(5, 34, 10, 2, (x, y) => y ? "p" : "c"); p.poly([[5, 9], [15, 9], [17, 28], [14, 27], [11, 30], [8, 27], [3, 29]], (x, y) => (x + (y >> 3)) % 6 === 0 ? "k" : x < 8 ? "3" : x > 13 ? "k" : "W"); bone(p, 5, 11, 3, 22, 3, 2.4, ["3", "W", "k"]); bone(p, 15, 11, 17, 22, 3, 2.4, ["W", "W", "k"]); p.rect(5, 2, 10, 5, (x, y) => y > 3 ? "k" : "W"); p.rect(3, 6, 14, 2, (x, y) => y ? "k" : "W");
    return p.outline().shadow(10, 36, 7, 1).rows;
  },
  standuhr(frame) { // sie läuft rückwärts
    const p = new Painter(18, 42, 42), swing = [-2, 0, 2, 0][frame % 4];
    p.poly([[2, 6], [9, 1], [16, 6]], "c"); p.rect(2, 6, 14, 12, (x, y) => x === 0 || y === 0 ? "M" : x === 13 ? "p" : "C"); p.rect(4, 18, 10, 17, (x, y) => x === 0 ? "c" : x === 9 ? "p" : "k"); p.rect(2, 35, 14, 5, (x, y) => y === 0 ? "M" : x === 13 || y === 4 ? "p" : "c");
    ball(p, 9, 12, 4.4, 4.4, ["w", "w", "e"], 0); p.line(9, 12, 9, 9, "k"); p.line(9, 12, 6, 13, "k"); for (const [x, y] of [[9, 8], [9, 16], [5, 12], [13, 12]]) p.put(x, y, "8"); p.line(9, 18, 9 + swing, 29, "f"); ball(p, 9 + swing, 30, 1.8, 1.8, ["g", "G", "f"], 0);
    return p.outline().shadow(9, 40, 7, 1).rows;
  },
  treppeHoch() { // nach oben, mit einem Seil abgesperrt
    const p = new Painter(34, 46, 43);
    for (let i = 0; i < 9; i++) p.rect(1 + i * 0, 40 - i * 4, 32, 4, (x, y) => y === 0 ? "M" : y === 3 ? "k" : i > 6 ? "p" : i > 4 ? "C" : "c"); p.rect(1, 1, 32, 8, "k"); for (const x of [1, 30]) p.rect(x, 4, 3, 40, i => i === 0 ? "M" : i === 2 ? "p" : "C"); p.rect(4, 30, 26, 2, (x, y) => (x + y) % 3 ? "Y" : "y"); p.rect(15, 32, 5, 4, "w"); p.rect(16, 33, 3, 1, "k");
    return p.outline().rows;
  },
  haken() { // Ketten von der Decke
    const p = new Painter(16, 34, 44); for (const [x, h] of [[4, 20], [11, 25]]) { for (let y = 0; y < h; y++) p.put(x + (y % 4 === 3 ? 1 : 0), y, y % 4 < 2 ? "q" : "W"); for (let a = -0.4; a < 3.6; a += 0.2) p.put(x + Math.cos(a) * 2.6, h + 2 + Math.sin(a) * 3, "J"); p.put(x - 3, h + 1, "8"); } p.put(8, 30, "9"); return p.outline().rows;
  },
  sense() { const p = new Painter(26, 28, 45); p.line(4, 26, 18, 3, "c"); p.line(5, 26, 19, 3, "C"); p.line(9, 15, 13, 17, "c"); p.poly([[18, 3], [9, 1], [2, 5], [1, 10], [5, 6], [12, 4.5]], (x, y) => y < 4 ? "J" : "q"); p.put(3, 8, "8"); p.put(4, 7, "9"); return p.outline().rows; },
  trog() { const p = new Painter(32, 17, 46); p.poly([[1, 4], [31, 4], [28, 14], [4, 14]], (x, y) => y > 11 ? "p" : x % 9 === 8 ? "p" : "C"); p.rect(1, 3, 30, 3, (x, y) => y === 0 ? "M" : "c"); p.rect(4, 4, 24, 2, (x, y) => (x * 3 + y) % 7 ? "x" : "9"); return p.outline().shadow(16, 15, 13, 1).rows; },
  verschlag(variant) { // Bretterwand zwischen den Boxen, setzt sich nahtlos fort
    const p = new Painter(16, 24, variant); for (const y of [4, 11, 17]) p.rect(0, y, 16, 5, (x, j) => j === 0 ? "M" : j === 4 ? "k" : mix(x >> 2, y, variant) < 0.3 ? "C" : "c"); p.rect(variant % 2 ? 1 : 11, 1, 4, 22, x => x === 0 ? "M" : x === 3 ? "k" : "c"); p.rect(0, 22, 16, 1, "k"); return p.rows;
  },
  leiter() { const p = new Painter(18, 48, 47); for (const x of [3, 12]) p.rect(x, 0, 3, 46, i => i === 0 ? "M" : i === 1 ? "c" : "p"); for (let y = 4; y < 44; y += 6) p.rect(5, y, 8, 2, (x, j) => j ? "p" : "c"); for (let y = 0; y < 9; y++) for (let x = 0; x < 18; x++) if (p.rows[y][x] !== "." && mix(x, y, 4) > y / 9) p.put(x, y, "k"); return p.outline().rows; },
  heuhaufen(variant) { const p = new Painter(26, 22, variant); ball(p, 13, 13, 11.6, 8, ["y", "Y", "f"], 0.9); for (let i = 0; i < 26; i++) { const x = 3 + mix(i, 1, variant) * 20, y = 6 + mix(i, 2, variant) * 13; p.line(x, y, x + 3 - mix(i, 3, 1) * 5, y - 2, i % 3 ? "y" : "F"); } return p.outline().shadow(13, 20, 11, 1).rows; },
  pflanzling(variant) { // eingepflanzt: was noch aus der Erde sieht
    const p = new Painter(24, 34, variant), skin = ["0", "1", "2"], kind = variant % 5;
    if (kind === 0) for (const [x, y, x1, y1] of [[9, 28, 8, 17], [15, 28, 16, 20]]) { bone(p, x, y, x1, y1, 3, 2.6, skin); for (const d of [-2, 0, 2]) p.line(x1 + d * 0.4, y1, x1 + d, y1 - 4, d ? "1" : "0"); } // zwei Hände
    if (kind === 1 || kind === 4) { ball(p, 12, 22, 5.4, 6, skin, 0); p.rect(7, 16, 11, 4, (x, y) => (x + y) % 4 ? "k" : "X"); for (const x of [9, 14]) p.rect(x, 22, 2, 1, "k"); for (const [x, y, x1, y1] of [[10, 16, 6, 7], [14, 16, 18, 5], [12, 16, 12, 9]]) { p.line(x, y, x1, y1, "T"); ball(p, x1, y1, 2.2, 1.8, ["j", "l", "D"], 0.6); } if (kind === 4) { p.rect(9, 21, 2, 2, "g"); p.rect(14, 21, 2, 2, "g"); } } // Kopf mit Zweigen
    if (kind === 2) { bone(p, 12, 30, 11, 15, 5, 4, ["t", "T", "U"]); ball(p, 11, 13, 4.4, 5, skin, 0.1); p.rect(9, 12, 1, 2, "k"); p.rect(13, 12, 1, 2, "k"); p.rect(10, 16, 3, 1, "9"); bone(p, 12, 22, 19, 17, 2.4, 1.6, ["t", "T", "U"]); bone(p, 11, 24, 4, 20, 2.4, 1.6, ["t", "T", "U"]); for (const [x, y] of [[8, 7], [13, 6], [20, 15], [3, 18]]) ball(p, x, y, 2.4, 1.9, ["j", "l", "D"], 0.6); p.line(10, 9, 8, 7, "T"); p.line(12, 9, 13, 6, "T"); } // halb Baum
    if (kind === 3) { p.rect(6, 20, 5, 8, x => x < 2 ? "n" : "i"); p.rect(13, 21, 5, 7, x => x < 2 ? "n" : "i"); p.rect(5, 18, 6, 3, "i"); p.rect(13, 19, 6, 3, "i"); } // Stiefel nach oben
    ball(p, 12, 29.5, 10, 3.4, ["H", "n", "i"], 0.8); for (let i = 0; i < 7; i++) p.put(4 + mix(i, 1, variant) * 16, 27 + mix(i, 2, variant) * 5, "h");
    return p.outline().rows;
  },
  wurzelwerk(variant) { const p = new Painter(20, 34, variant); for (let i = 0; i < 5; i++) { const x = 3 + i * 3.6, h = 12 + mix(i, 1, variant) * 19; bone(p, x, 0, x + (mix(i, 2, variant) - 0.5) * 7, h, 2.6, 1, ["t", "T", "U"]); } return p.outline().rows; },
  laterneLene() { const p = new Painter(16, 20, 48); p.rect(4, 5, 8, 11, (x, y) => x === 0 || x === 7 || y === 0 || y === 10 ? "Q" : y > 6 ? "Z" : "z"); p.rect(5, 2, 6, 3, (x, y) => y ? "q" : "W"); p.line(3, 4, 2, 9, "r"); p.line(3, 4, 4, 10, "r"); p.rect(2, 3, 4, 2, "8"); return p.outline().shadow(8, 17, 6, 1).rows; },
});
Object.assign(RUIN_FLAT, {
  falltuer(variant) { // 0 = verschlossen, 1 = offen
    const p = new Painter(24, 20, 49);
    p.rect(1, 1, 22, 18, (x, y) => x < 2 || y < 2 ? "M" : x > 19 || y > 15 ? "p" : "k"); if (variant) for (let i = 0; i < 4; i++) p.rect(5, 15 - i * 3, 14, 2, (x, y) => y ? "k" : ["c", "C", "p", "p"][i]);
    else { p.rect(3, 3, 18, 14, (x, y) => x % 5 === 4 ? "p" : (x + y) % 9 === 0 ? "C" : "c"); p.rect(3, 6, 18, 2, "W"); p.rect(3, 13, 18, 2, "W"); p.rect(10, 9, 5, 4, (x, y) => y === 0 || x === 0 ? "J" : "Q"); p.put(12, 11, "k"); }
    return p.rows;
  },
  luke() { const p = new Painter(20, 20, 50); ball(p, 10, 10, 9, 8, ["w", "1", "2"], 0.4); return p.rows; }, // Licht von oben, darunter steht eine Leiter
});

// MENSCHEN, von vorne gesehen und so klein wie die eigene Figur. frame 1 = ausgeatmet
function paintPerson({ skin = ["s", "s", "S"], coat = ["b", "b", "B"], wide = 5, high = 8, legs = "n", head, body, arms = 1 }, frame = 0) {
  const p = new Painter(30, 34, 60), cx = 15, foot = 31, top = foot - 2 - high + frame;
  if (legs) { p.rect(cx - 4, foot - 2, 3, 3, legs); p.rect(cx + 1, foot - 2, 3, 3, legs); }
  p.rect(cx - wide, top, wide * 2, high, (x, y) => y === 0 && (x === 0 || x === wide * 2 - 1) ? "." : x > wide * 1.5 ? coat[2] : x < 2 ? coat[0] : coat[1]);
  if (arms) for (const s of [-1, 1]) { const x = s < 0 ? cx - wide - 2 : cx + wide; p.rect(x, top + 1, 2, high - 3, s < 0 ? coat[0] : coat[2]); p.rect(x, top + high - 2, 2, 2, s < 0 ? skin[0] : skin[2]); }
  body?.(p, cx, top, frame);
  p.rect(cx - 4, top - 8, 8, 8, (x, y) => (y === 0 || y === 7) && (x === 0 || x === 7) ? "." : x > 5 ? skin[2] : skin[0]);
  head?.(p, cx, top - 8, frame);
  return p.outline().shadow(cx, foot, wide + 1, 1).rows;
}
const eyesAt = (p, cx, y, key = "k") => { for (const x of [cx - 3, cx + 2]) p.rect(x, y, 1, 2, key); };
const PEOPLE = {
  wirt: { coat: ["e", "w", "E"], wide: 7, high: 10, // Bram, kahl, grauer Bart, ein blindes Auge
    body(p, cx, y, f) { p.rect(cx - 5, y + 3, 10, 7, (x, i) => i === 0 ? "T" : x > 7 ? "U" : (x + i) % 6 === 5 ? "9" : "T"); p.line(cx - 4, y, cx - 4, y + 3, "T"); p.line(cx + 3, y, cx + 3, y + 3, "U"); p.rect(cx + 2 - f, y + 3, 4, 4, (x, i) => i === 0 ? "w" : "1"); p.rect(cx + 4 - f, y + 5, 3, 2, "s"); },
    head(p, cx, y) { p.rect(cx - 5, y + 2, 1, 3, "S"); p.rect(cx + 4, y + 2, 1, 3, "S"); p.rect(cx - 2, y, 3, 1, "w"); p.rect(cx - 3, y + 2, 1, 1, "3"); p.rect(cx + 2, y + 2, 1, 1, "3"); p.rect(cx - 3, y + 3, 1, 2, "k"); p.rect(cx + 2, y + 3, 1, 2, "0"); p.rect(cx - 4, y + 5, 8, 4, (x, i) => (x === 0 || x === 7) && i === 3 ? "." : i === 1 && x > 2 && x < 5 ? "9" : x > 5 ? "2" : "1"); p.rect(cx - 1, y + 4, 2, 1, "7"); } },
  witwe: { skin: ["0", "0", "1"], coat: ["v", "X", "k"], legs: null, arms: 0, // Schleier vor dem Gesicht
    body(p, cx, y) { p.poly([[cx - 5, y], [cx + 5, y], [cx + 8, y + 10], [cx - 8, y + 10]], x => (x % 4) ? "X" : "v"); p.rect(cx - 2, y + 4, 4, 2, "0"); p.rect(cx - 1, y + 2, 2, 2, "l"); p.put(cx - 1, y + 1, "8"); p.put(cx + 1, y + 1, "8"); },
    head(p, cx, y) { eyesAt(p, cx, y + 4); p.rect(cx - 5, y - 1, 10, 3, (x, i) => i === 0 && (x === 0 || x === 9) ? "." : "k"); p.rect(cx - 6, y + 1, 12, 9, (x, i) => (x + i) % 2 ? "." : x === 0 || x === 11 ? "k" : "X"); p.rect(cx - 6, y + 1, 1, 9, "k"); p.rect(cx + 5, y + 1, 1, 9, "k"); p.put(cx + 3, y - 1, "9"); p.put(cx + 4, y, "8"); } },
  holzfaeller: { coat: ["r", "r", "R"], wide: 6, high: 9, // ihm fehlt ein Arm, der Stumpf hat Knospen
    body(p, cx, y) { p.rect(cx - 6, y, 12, 9, (x, i) => i % 3 === 2 || x % 4 === 3 ? "R" : x > 9 ? "R" : "r"); p.rect(cx + 6, y, 3, 8, "."); p.rect(cx + 6, y + 1, 2, 3, "T"); p.put(cx + 7, y, "j"); p.put(cx + 8, y + 1, "l"); p.put(cx + 7, y + 4, "j"); },
    head(p, cx, y) { eyesAt(p, cx, y + 3); p.rect(cx - 4, y - 1, 8, 3, (x, i) => i === 0 && (x < 1 || x > 6) ? "." : x > 5 ? "i" : "h"); p.rect(cx - 5, y + 5, 10, 6, (x, i) => i > 3 && (x < 2 || x > 7) ? "." : (x + i) % 5 === 0 ? "i" : x < 3 ? "H" : "h"); p.rect(cx - 1, y + 6, 2, 1, "9"); } },
  spielerA: { skin: ["e", "e", "E"], coat: ["6", "W", "k"], // zwei Männer mit demselben Gesicht
    body(p, cx, y) { p.rect(cx - 1, y, 2, 4, "w"); p.put(cx, y + 1, "9"); p.rect(cx - 5, y + 5, 4, 3, "w"); p.put(cx - 4, y + 6, "8"); },
    head(p, cx, y) { eyesAt(p, cx, y + 3); p.rect(cx - 4, y - 1, 8, 2, "k"); p.rect(cx - 6, y + 1, 12, 1, "k"); p.rect(cx - 4, y - 3, 8, 3, (x, i) => i === 2 ? "9" : "X"); p.rect(cx - 2, y + 6, 4, 1, "k"); p.put(cx - 3, y + 5, "k"); p.put(cx + 2, y + 5, "k"); } },
  spielerB: { skin: ["e", "e", "E"], coat: ["6", "W", "k"],
    body(p, cx, y) { p.rect(cx - 1, y, 2, 4, "w"); p.put(cx, y + 1, "9"); p.rect(cx + 1, y + 5, 4, 3, "w"); p.put(cx + 3, y + 6, "k"); },
    head(p, cx, y) { eyesAt(p, cx, y + 3); p.rect(cx - 4, y - 1, 8, 2, "k"); p.rect(cx - 6, y + 1, 12, 1, "k"); p.rect(cx - 4, y - 3, 8, 3, (x, i) => i === 2 ? "9" : "X"); p.rect(cx - 2, y + 6, 4, 1, "k"); p.put(cx - 3, y + 5, "k"); p.put(cx + 2, y + 5, "k"); } },
  funker: { coat: ["m", "D", "D"], // Kopfhörer, die Augen sind zu
    body(p, cx, y, f) { p.rect(cx - 5, y, 10, 1, "m"); p.rect(cx + 1, y + 2, 3, 2, "f"); p.rect(cx - 8, y + 5 + f, 3, 2, "s"); },
    head(p, cx, y) { p.rect(cx - 3, y + 4, 2, 1, "k"); p.rect(cx + 1, y + 4, 2, 1, "k"); p.rect(cx - 4, y - 1, 8, 3, (x, i) => i === 0 && (x < 1 || x > 6) ? "." : x > 5 ? "3" : "2"); p.rect(cx - 5, y - 2, 10, 1, "W"); p.rect(cx - 6, y - 1, 1, 4, "W"); p.rect(cx + 5, y - 1, 1, 4, "W"); p.rect(cx - 6, y + 2, 2, 4, "q"); p.rect(cx + 4, y + 2, 2, 4, "Q"); p.rect(cx - 1, y + 6, 3, 1, "S"); } },
  fremder: { coat: ["v", "X", "k"], wide: 6, legs: null, arms: 0, // man sieht nur die Augen
    body(p, cx, y) { p.poly([[cx - 6, y], [cx + 6, y], [cx + 9, y + 10], [cx - 9, y + 10]], x => x % 5 ? "X" : "k"); },
    head(p, cx, y) { p.rect(cx - 4, y, 8, 8, "k"); p.rect(cx - 4, y - 4, 8, 4, (x, i) => i === 3 ? "F" : "v"); p.rect(cx - 8, y, 16, 2, (x, i) => i ? "k" : "u"); p.rect(cx - 3, y + 4, 2, 1, "g"); p.rect(cx + 1, y + 4, 2, 1, "g"); } },
  lene: { skin: ["s", "s", "S"], coat: ["w", "0", "1"], wide: 4, high: 7, // Brams Tochter, rote Schleife
    body(p, cx, y) { p.poly([[cx - 4, y + 2], [cx + 4, y + 2], [cx + 6, y + 8], [cx - 6, y + 8]], x => x > cx + 2 ? "1" : "0"); p.rect(cx - 4, y + 3, 8, 1, "r"); },
    head(p, cx, y) { eyesAt(p, cx, y + 4); p.rect(cx - 5, y - 1, 10, 3, (x, i) => i === 0 && (x < 1 || x > 8) ? "." : x > 6 ? "Y" : "y"); p.rect(cx - 5, y + 2, 1, 8, "y"); p.rect(cx + 4, y + 2, 1, 8, "Y"); p.rect(cx + 1, y - 3, 3, 2, "r"); p.rect(cx + 4, y - 2, 2, 2, "R"); p.put(cx - 3, y + 6, "7"); p.put(cx + 2, y + 6, "7"); } },
};
for (const [id, spec] of Object.entries(PEOPLE)) RUIN_ART[id] = frame => paintPerson(spec, frame);

// Große Bilder für Gespräche, gleiche Größe wie der Blick aus dem Fenster
function paintPortrait(kind) {
  const p = new Painter(68, 56, 61), cx = 34, warm = !["haendler", "lenePflanze", "jona"].includes(kind);
  p.rect(0, 0, 68, 56, (x, y) => warm ? x % 11 === 10 ? "k" : (x + y * 2) % 13 === 0 ? "i" : "U" : (x + y * 3) % 7 ? "k" : "X");
  if (warm) for (const y of [13, 29]) { p.rect(0, y, 68, 2, (x, j) => j ? "k" : "T"); for (let x = 2; x < 66; x += 6) { const r = mix(x, y, 5); if (r > 0.2) { p.rect(x, y - 7 + (r * 3 | 0), 3, 7 - (r * 3 | 0), i => i ? ["D", "F", "x", "B"][Math.floor(r * 31) % 4] : ["d", "f", "9", "b"][Math.floor(r * 31) % 4]); p.rect(x + 1, y - 9 + (r * 3 | 0), 1, 2, "k"); } } }
  const glow = (x0, y0, r, a, b) => { for (let y = 0; y < 56; y++) for (let x = 0; x < 68; x++) { const far = Math.hypot(x - x0, y - y0) / r; if (far < 1 && mix(x, y, 8) > far * 1.15) p.put(x, y, far < 0.5 ? a : b); } };
  const shoulders = (tones, w = 17, top = 38) => p.poly([[cx - w, 56], [cx - w + 4, top + 1], [cx - 6, top - 3], [cx + 6, top - 3], [cx + w - 4, top + 1], [cx + w, 56]], (x, y) => (x * 2 + (y >> 2)) % 11 === 0 ? tones[2] : x < cx - 6 ? tones[0] : x > cx + 7 ? tones[2] : tones[1]);
  const face = (skin, rx = 9, ry = 11, y = 25) => { for (const s of [-1, 1]) ball(p, cx + s * rx, y + 1, 2, 3, skin, 0); ball(p, cx, y, rx, ry, skin, 0.08); };
  const eyes = (y, gap = 4, key = "k") => { for (const s of [-1, 1]) { p.rect(cx + s * gap - 1, y, 3, 2, "w"); p.rect(cx + s * gap, y, 2, 2, key); } };
  if (kind === "wirt") { glow(8, 40, 22, "Z", "f"); shoulders(["w", "e", "E"], 21, 39); p.rect(cx - 11, 44, 22, 12, (x, y) => (x + y) % 8 === 0 ? "9" : x > 17 ? "U" : "T"); face(["s", "s", "S"], 11, 13, 23); p.rect(cx - 5, 11, 5, 1, "w"); eyes(23, 5); p.rect(cx + 4, 23, 3, 2, "0"); p.line(cx + 3, 17, cx + 8, 29, "9"); for (const s of [-1, 1]) p.rect(cx + s * 5 - 2, 20, 5, 1, "2"); ball(p, cx, 27, 2.4, 2, ["7", "7", "S"], 0); ball(p, cx, 35, 10, 7, ["1", "2", "3"], 0.9); p.rect(cx - 7, 30, 14, 3, (x, y) => (x + y) % 5 ? "1" : "2"); p.rect(cx - 2, 34, 5, 1, "9"); p.rect(4, 36, 5, 8, i => i ? "E" : "w"); p.rect(5, 32, 3, 4, (x, y) => y ? "z" : "w"); }
  if (kind === "witwe") { glow(58, 40, 18, "f", "F"); shoulders(["v", "X", "k"], 17, 38); face(["0", "0", "1"], 8, 10, 25); eyes(24); p.rect(cx - 2, 32, 4, 1, "9"); p.line(cx - 4, 27, cx - 5, 32, "2"); ball(p, cx, 14, 12, 6, ["v", "X", "k"], 0.3); for (let y = 12; y < 42; y++) for (let x = cx - 14; x <= cx + 14; x++) if ((x + y) % 2 === 0 && Math.abs(x - cx) < 9 + (y - 12) * 0.22) p.put(x, y, "X"); for (const s of [-1, 1]) p.line(cx + s * 9, 13, cx + s * 15, 42, "k"); for (const [x, y] of [[cx + 8, 11], [cx + 11, 13], [cx + 8, 14]]) ball(p, x, y, 2, 2, ["8", "9", "x"], 0); p.rect(cx - 1, 46, 3, 10, "l"); ball(p, cx, 45, 3, 2.6, ["j", "l", "D"], 0.5); }
  if (kind === "holzfaeller") { glow(10, 42, 18, "f", "F"); shoulders(["r", "r", "R"], 20, 38); for (let y = 39; y < 56; y++) for (let x = cx - 19; x < cx + 20; x++) if ((y % 6 < 2) !== (x % 8 < 2) && p.rows[y][x] !== "k" && "rR".includes(p.rows[y][x])) p.put(x, y, "9"); bone(p, cx + 17, 43, cx + 23, 38, 5, 4, ["t", "T", "U"]); for (const [x, y] of [[cx + 25, 35], [cx + 21, 33], [cx + 27, 39]]) ball(p, x, y, 2.4, 2, ["j", "l", "d"], 0.4); face(["s", "s", "S"], 10, 12, 24); eyes(23); for (const s of [-1, 1]) p.rect(cx + s * 4 - 2, 20, 5, 2, "h"); ball(p, cx, 13, 11, 5, ["H", "h", "i"], 0.6); ball(p, cx, 36, 11, 10, ["H", "h", "i"], 0.9); p.rect(cx - 3, 33, 7, 2, "9"); p.rect(cx - 1, 25, 3, 4, "S"); }
  if (kind === "spieler") for (const s of [-1, 1]) { const x0 = cx + s * 15; p.poly([[x0 - 13, 56], [x0 - 9, 40], [x0 + 9, 40], [x0 + 13, 56]], x => x < x0 ? "W" : "k"); p.rect(x0 - 1, 40, 3, 12, "w"); p.rect(x0, 42, 1, 6, "9"); ball(p, x0, 28, 8, 10, ["e", "e", "E"], 0); p.rect(x0 - 8, 14, 16, 7, (x, y) => y > 4 ? "9" : "X"); p.rect(x0 - 12, 21, 24, 2, "k"); for (const t of [-1, 1]) p.rect(x0 + t * 3 - 1, 26, 2, 3, "k"); p.rect(x0 - 5, 33, 10, 1, "k"); p.put(x0 - 6, 32, "k"); p.put(x0 + 5, 32, "k"); for (let i = -4; i < 5; i += 2) p.put(x0 + i, 34, "w"); }
  if (kind === "spieler") { p.rect(cx - 9, 46, 8, 10, (x, y) => x === 0 || y === 0 ? "w" : "e"); p.rect(cx + 2, 46, 8, 10, (x, y) => x === 0 || y === 0 ? "w" : "e"); p.poly([[cx - 6, 50], [cx - 4, 48], [cx - 2.4, 50], [cx - 4, 53]], "8"); ball(p, cx + 6, 51, 1.6, 2, ["k", "k", "k"], 0); }
  if (kind === "funker") { glow(56, 44, 18, "z", "f"); shoulders(["m", "d", "D"], 17, 39); face(["s", "s", "S"], 9, 11, 25); for (const s of [-1, 1]) { p.rect(cx + s * 4 - 2, 25, 5, 1, "k"); p.rect(cx + s * 4 - 2, 26, 5, 1, "S"); ball(p, cx + s * 11, 26, 4, 6, ["J", "Q", "W"], 0); } p.rect(cx - 2, 33, 5, 1, "9"); ball(p, cx, 14, 10, 4, ["1", "2", "3"], 0.5); for (let a = Math.PI; a < 6.29; a += 0.05) for (const r of [0, 1]) p.put(cx + Math.cos(a) * (12 + r), 24 + Math.sin(a) * (14 + r), r ? "W" : "Q"); p.rect(48, 38, 16, 14, (x, y) => y === 0 ? "J" : x === 15 || y === 13 ? "W" : "Q"); ball(p, 53, 44, 3, 3, ["w", "z", "Z"], 0); p.line(53, 44, 55, 42, "k"); for (const x of [58, 60, 62]) p.rect(x, 41, 1, 8, "k"); }
  if (kind === "fremder") { p.rect(0, 0, 68, 56, "k"); shoulders(["v", "X", "k"], 20, 38); ball(p, cx, 26, 10, 12, ["k", "k", "k"], 0); p.rect(cx - 20, 17, 40, 4, (x, y) => y ? y === 3 ? "k" : "v" : "u"); p.poly([[cx - 11, 17], [cx - 8, 4], [cx + 9, 3], [cx + 11, 17]], (x, y) => x < cx - 4 ? "u" : x > cx + 5 ? "X" : "v"); p.rect(cx - 11, 14, 22, 3, "F"); for (const s of [-1, 1]) p.poly([[cx + s * 2, 27], [cx + s * 8, 24.5], [cx + s * 7, 28], [cx + s * 3, 29.5]], "g"); }
  if (kind === "lene") { glow(12, 30, 24, "Z", "f"); shoulders(["w", "0", "1"], 13, 41); p.rect(cx - 9, 46, 18, 3, "r"); for (const s of [-1, 1]) p.rect(cx + s * 9 - 2, 20, 5, 26, (x, y) => (x + (y >> 2)) % 3 ? "y" : "Y"); face(["s", "s", "S"], 9, 10, 28); eyes(28, 4, "d"); for (const s of [-1, 1]) p.rect(cx + s * 6 - 1, 32, 3, 1, "7"); p.rect(cx - 1, 35, 4, 1, "8"); ball(p, cx, 19, 11, 6, ["y", "y", "Y"], 0.5); p.poly([[cx + 5, 13], [cx - 1, 9], [cx, 16]], "r"); p.poly([[cx + 5, 13], [cx + 12, 9], [cx + 11, 17]], "R"); ball(p, cx + 5, 13, 1.6, 1.6, ["7", "r", "R"], 0); }
  if (kind === "haendler") { glow(56, 28, 22, "Z", "f"); for (const [x, w] of [[4, 4], [15, 3], [27, 4], [60, 5]]) p.rect(x, 0, w, 56, i => i ? "k" : "v"); ball(p, cx + 4, 34, 24, 21, ["T", "U", "k"], 0.6); for (const [x, y] of [[cx - 14, 22], [cx + 22, 26], [cx + 20, 40]]) { p.rect(x, y, 4, 6, "E"); p.put(x + 1, y + 2, "k"); p.put(x + 3, y + 2, "k"); } shoulders(["9", "x", "k"], 18, 40); ball(p, cx, 22, 14, 14, ["9", "x", "k"], 0.2); ball(p, cx, 25, 9.4, 12, ["w", "0", "1"], 0); for (const s of [-1, 1]) { p.poly([[cx + s * 2, 23], [cx + s * 7, 21], [cx + s * 7, 25], [cx + s * 3, 26]], "k"); p.put(cx + s * 5, 23, "g"); p.line(cx + s * 5, 27, cx + s * 5, 33, "8"); } p.rect(cx - 6, 32, 12, 2, (x, y) => x % 2 ? "k" : "w"); p.put(cx - 7, 31, "k"); p.put(cx + 6, 31, "k"); p.line(56, 6, 56, 20, "Q"); p.rect(51, 20, 11, 14, (x, y) => x === 0 || x === 10 || y === 0 || y === 13 ? "Q" : y > 8 ? "Z" : "z"); }
  if (kind === "lenePflanze") { for (let i = 0; i < 9; i++) bone(p, 4 + i * 7.5, 0, 6 + i * 7.5 + (mix(i, 1, 1) - 0.5) * 9, 10 + mix(i, 2, 1) * 14, 3, 1, ["t", "T", "U"]); glow(cx, 34, 26, "u", "v"); face(["0", "0", "1"], 9, 10, 28); for (const s of [-1, 1]) { p.rect(cx + s * 4 - 2, 28, 4, 1, "3"); p.rect(cx + s * 9 - 2, 20, 5, 28, (x, y) => (x + (y >> 2)) % 3 ? "Y" : "f"); } p.rect(cx - 1, 34, 3, 1, "2"); ball(p, cx, 19, 11, 6, ["y", "Y", "f"], 0.5); p.poly([[cx + 5, 13], [cx - 1, 9], [cx, 16]], "8"); p.poly([[cx + 5, 13], [cx + 12, 9], [cx + 11, 17]], "9"); for (const [x0, y0, x1, y1] of [[cx - 6, 18, cx - 14, 6], [cx - 2, 16, cx - 5, 3], [cx + 8, 18, cx + 17, 8]]) { bone(p, x0, y0, x1, y1, 2.4, 1.6, ["t", "T", "U"]); ball(p, x1, y1, 4, 3, ["j", "l", "D"], 0.6); } ball(p, cx, 52, 28, 11, ["H", "n", "i"], 0.8); }
  if (kind === "jona") { // daheim in der Hütte: Bretterwand, das Fenster und das Licht vom Kamin
    p.rect(0, 0, 68, 56, (x, y) => y % 9 === 8 ? "k" : (x + (y / 9 | 0) * 23) % 41 === 0 ? "k" : mix(x >> 2, y, 7) < 0.16 ? "T" : "U"); glow(6, 46, 30, "T", "T");
    p.rect(45, 5, 19, 20, (x, y) => x === 0 || x === 18 || y === 0 || y === 19 ? "T" : x === 9 || y === 9 ? "T" : mix(x, y, 3) < 0.12 ? "u" : "X"); p.rect(44, 25, 21, 2, (x, y) => y ? "U" : "t"); p.rect(5, 12, 12, 1, "t"); p.rect(7, 7, 3, 5, (x, y) => x ? "Q" : "J"); p.rect(12, 9, 3, 3, (x, y) => y ? "o" : "a");
    shoulders(["m", "m", "D"], 18, 39); for (let i = 0; i < 6; i++) p.line(cx - 15 + i * 6, 42 + (i % 2) * 3, cx - 13 + i * 6, 46 + (i % 2) * 3, "D"); p.rect(cx - 6, 36, 13, 4, (x, y) => (x + y) % 3 ? "e" : "E"); p.rect(cx, 40, 1, 16, "D"); for (const y of [44, 50]) p.put(cx + 2, y, "t");
    face(["s", "s", "S"], 9, 11, 25); eyes(24); for (const s of [-1, 1]) { p.rect(cx + s * 4 - 2, 21, 5, 1, "h"); p.rect(cx + s * 4 - 1, 27, 3, 1, "S"); } p.rect(cx - 1, 26, 3, 3, "S"); p.rect(cx - 2, 32, 5, 1, "9"); for (let x = -7; x < 8; x++) for (let y = 30; y < 36; y++) if (mix(x + 9, y, 6) < 0.3 && (Math.abs(x) > 3 || y > 33) && Math.hypot(x / 9, (y - 25) / 11) < 0.98) p.put(cx + x, y, "h");
    ball(p, cx, 15, 11, 6, ["H", "h", "i"], 0.7); for (const [x, y, w, h] of [[-11, 17, 3, 8], [9, 17, 3, 8], [-7, 19, 4, 2], [2, 19, 5, 1]]) p.rect(cx + x, y, w, h, (a, b) => (a + b) % 4 ? "h" : "i"); for (const [x, y, dx, dy] of [[-8, 10, -3, -3], [-2, 9, 1, -4], [6, 10, 4, -2], [10, 15, 3, -1]]) p.line(cx + x, y, cx + x + dx, y + dy, "h");
    for (const [x, y, a, b] of [[-9, 8, "j", "l"], [4, 7, "l", "d"], [9, 13, "G", "f"], [-12, 41, "l", "d"]]) p.poly([[cx + x, y], [cx + x + 3, y - 2], [cx + x + 6, y], [cx + x + 3, y + 2]], (i, j) => j < y ? a : b); // das Laub geht nicht mehr raus
  }
  MORE_FACES[kind]?.(p, { cx, glow, shoulders, face, eyes }); return pictureFrame(p);
}
const MORE_FACES = {}; // weitere Gesichter, siehe 05zb
function pictureFrame(p) { // Holzrahmen um ein großes Bild
  p.rect(0, 0, 68, 2, (x, y) => y ? "U" : "T"); p.rect(0, 54, 68, 2, (x, y) => y ? "U" : "T"); p.rect(0, 0, 2, 56, x => x ? "U" : "T"); p.rect(66, 0, 2, 56, x => x ? "U" : "T"); p.frame(2, 2, 64, 52, "k");
  return p.rows;
}
const portraits = new Map();
function portrait(kind) { if (!portraits.has(kind)) portraits.set(kind, toImage(paintPortrait(kind))); const copy = newCanvas(68, 56); copy.getContext("2d").drawImage(portraits.get(kind), 0, 0); copy.className = "picture"; copy.dataset.who = kind; return copy; }
Object.assign(ICONS, {
  reden: ["................", "..kkkkkkkkkkkk..", ".kwwwwwwwwwwwek.", ".kwwwwwwwwwwwek.", ".kwkkwwkkwwkkek.", ".kwkkwwkkwwkkek.", ".kwwwwwwwwwwwek.", ".kwwwwwwwwwweek.", ".keeeeeeeeeeeek.", "..kkkkeekkkkkk..", ".....kek........", ".....kk.........", "................", "................", "................", "................"],
  tuer: ["................", "...kkkkkkkkkk...", "...kHttttttHk...", "...kttUttUtTk...", "...kttUttUtTk...", "...kttUttUtTk...", "...kttUttUtTk...", "...kttUttUzTk...", "...kttUttUZTk...", "...kttUttUtTk...", "...kttUttUtTk...", "...kttUttUtTk...", "...kttUttUtTk...", "...kTTUTTUTUk...", "...kkkkkkkkkk...", "................"],
});
ICONS.map = ["................", "..kk......kkk...", ".keeekk.kkeeek..", ".keeeeekeeeeek..", ".keGeeEkEeeeek..", ".keeGeEkEee8ek..", ".keeeGEkE8e8ek..", ".keeeeGkEe8eek..", ".keeeeEGE8e8ek..", ".kejjeEkGeeeek..", ".kejjjEkEGGeek..", ".keejeEkEeeeek..", ".kkkeeEkEeekkk..", "....kkkkkkk.....", "................", "................"];
