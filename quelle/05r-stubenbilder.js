// STUBEN MALEN: was in den Häusern im Dorf herumsteht. Farben wie bei den Ruinen: M c C p = Holz, J q Q W = Stein
Object.assign(RUIN_ART, {
  essplatz() { // gedeckt für fünf, gegessen hat keiner
    const p = new Painter(34, 27, 61);
    p.rect(3, 15, 3, 10, "C"); p.rect(28, 15, 3, 10, "p"); p.rect(1, 5, 32, 13, (x, y) => y === 0 ? "w" : y > 9 ? (x % 6 === 5 || y === 12 ? "2" : "1") : x === 0 ? "w" : (x * 3 + y * 5) % 23 === 0 ? "1" : "0"); for (const x of [2, 9, 17, 24, 30]) p.put(x, 18, "1");
    for (const [x, y] of [[4, 7], [13, 6], [22, 7], [8, 11], [18, 11]]) { p.rect(x, y, 6, 3, (i, j) => (i === 0 || i === 5) && j !== 1 ? "." : j === 2 ? "Q" : "J"); p.rect(x + 1, y + 1, 4, 1, x === 18 ? "9" : "h"); p.put(x - 1, y + 1, "q"); p.put(x + 6, y + 1, "q"); }
    p.rect(19, 11, 2, 1, "8"); wax(p, 30, 8, 5); p.rect(29, 8, 4, 1, "Q"); return p.outline().rows;
  },
  einmachregal(variant) { // Gläser: 0 voll, 1 nur noch ein paar, 2 leer
    const p = new Painter(20, 34, 62); p.rect(1, 0, 18, 33, (x, y) => x === 0 || y === 0 ? "M" : x === 17 ? "p" : x < 2 || x > 15 ? "C" : "k");
    for (const [n, y] of [[0, 10], [1, 20], [2, 30]]) { p.rect(1, y, 18, 2, (x, j) => j ? "p" : "c");
      for (let i = 0; i < 4; i++) { const x = 3 + i * 4, r = mix(i, n, 63); if (variant === 2 || variant === 1 && r < 0.6) continue; const [a, b] = [["8", "9"], ["Z", "f"], ["l", "d"], ["7", "8"], ["S", "K"]][Math.floor(r * 37) % 5]; p.rect(x, y - 6, 3, 6, (i, j) => j === 0 ? "J" : i === 0 && j < 3 ? "w" : (i + j * 2) % 3 ? b : a); p.rect(x, y - 7, 3, 1, "q"); if (n === 1 && i === 2) { p.rect(x, y - 4, 3, 2, "w"); p.put(x + 1, y - 4, "k"); } } }
    return p.outline().rows;
  },
  wiege(frame) { // schaukelt von allein, drin liegt ein Kürbis mit Häubchen
    const p = new Painter(26, 24, 64), s = [0, 1, 0, -1][frame % 4];
    p.poly([[4 + s, 10], [22 + s, 10], [20, 19], [6, 19]], (x, y) => y < 12 ? "M" : x % 5 === 0 ? "p" : "c"); p.poly([[17 + s, 2], [23 + s, 4], [22 + s, 11], [16 + s, 11]], (x, y) => x > 20 ? "p" : "C"); ball(p, 13 + s, 9, 4, 3.4, ["Z", "Z", "f"], 0.2); p.put(12 + s, 9, "k"); p.put(14 + s, 9, "k"); p.line(11 + s, 11, 15 + s, 11, "k");
    p.rect(9 + s, 5, 9, 2, "w"); p.put(9 + s, 7, "w"); p.put(17 + s, 7, "1"); p.rect(5 + s, 12, 13, 3, (x, y) => (x + y) % 4 ? "7" : "w"); p.line(3 + s, 20 - (s < 0 ? 1 : 0), 8, 21, "C"); p.line(8, 21, 18, 21, "p"); p.line(18, 21, 23 + s, 20 - (s > 0 ? 1 : 0), "C"); return p.outline().rows;
  },
  schrank(variant) { // 1 = offen, da hängen Mäntel. Einer hat Füße
    const p = new Painter(26, 40, 65); p.rect(1, 3, 24, 34, (x, y) => x === 0 ? "M" : x === 23 ? "p" : "c"); p.rect(0, 1, 26, 3, (x, y) => y === 0 ? "M" : y === 2 ? "p" : "c"); p.rect(2, 36, 3, 3, "p"); p.rect(21, 36, 3, 3, "p");
    if (!variant) { for (const x of [3, 14]) { p.frame(x, 6, 9, 28, "C"); p.rect(x + 1, 7, 7, 26, (i, j) => (i * 3 + j) % 13 === 0 ? "p" : "c"); p.frame(x + 2, 9, 5, 9, "p"); p.frame(x + 2, 21, 5, 9, "p"); } p.put(11, 20, "g"); p.put(14, 20, "g"); p.rect(12, 6, 2, 28, "k"); return p.outline().rows; }
    p.rect(3, 6, 20, 29, "k"); p.rect(3, 8, 20, 1, "q"); for (const [x, key, dark, long] of [[4, "3", "2", 19], [9, "x", "9", 22], [14, "X", "D", 20], [18, "2", "3", 18]]) p.rect(x, 9, 4, long, (i, j) => j === 0 ? "q" : i === 0 ? key : (i + j) % 5 === 0 ? dark : key); p.rect(10, 31, 2, 4, "S"); p.rect(13, 31, 2, 4, "S"); p.rect(9, 34, 3, 1, "K"); p.rect(13, 34, 3, 1, "K");
    return p.outline().rows;
  },
  hobelbank() { // hier wird ein kleiner Sarg gebaut
    const p = new Painter(34, 28, 66); p.rect(3, 15, 3, 11, "C"); p.rect(28, 15, 3, 11, "p"); p.rect(6, 21, 22, 2, "p"); p.rect(1, 12, 32, 5, (x, y) => y === 0 ? "M" : y === 4 ? "p" : x % 9 === 8 ? "C" : "c");
    p.poly([[7, 6], [18, 4], [24, 6], [24, 10], [18, 12], [7, 10]], (x, y) => y < 7 ? "a" : y > 9 ? "U" : "t"); p.rect(12, 7, 6, 1, "U"); p.rect(14, 6, 1, 4, "U"); p.line(27, 11, 32, 6, "J"); p.line(28, 12, 33, 7, "q"); p.rect(25, 11, 3, 2, "T"); for (const [x, y] of [[4, 26], [9, 25], [15, 26], [22, 26], [26, 25]]) p.put(x, y, "y"); return p.outline().rows;
  },
  kochherd(frame) { // gusseiserner Herd, im Topf dreht sich etwas
    const p = new Painter(28, 42, 67); p.rect(18, 0, 6, 22, (x, y) => x === 0 ? "Q" : y % 8 === 7 ? "k" : "W"); p.rect(2, 20, 24, 19, (x, y) => y < 2 ? "Q" : x === 0 ? "Q" : x === 23 ? "k" : "W"); p.rect(1, 19, 26, 2, (x, y) => y ? "W" : "q"); p.rect(4, 38, 3, 3, "k"); p.rect(21, 38, 3, 3, "k");
    p.rect(5, 26, 13, 9, "k"); p.rect(6, 27, 11, 7, (x, y) => mix(x, y + frame, 68) < 0.22 ? "z" : y > 3 ? "Z" : mix(x, y, frame + 69) < 0.5 ? "8" : "9"); for (const x of [8, 11, 14]) p.rect(x, 27, 1, 7, "k"); p.rect(20, 26, 3, 3, "q"); p.rect(20, 31, 3, 3, "q");
    p.rect(4, 11, 12, 8, (x, y) => y === 0 ? "q" : x === 0 ? "Q" : x > 9 ? "k" : "W"); p.rect(3, 13, 1, 3, "Q"); p.rect(16, 13, 1, 3, "k"); p.rect(5, 10, 10, 2, (x, y) => (x + frame) % 5 === 0 ? "e" : "9"); if (frame % 4 === 1) { p.rect(8, 9, 3, 2, "w"); p.put(9, 9, "k"); } if (frame % 2) { p.put(6, 6, "1"); p.put(12, 4, "1"); } else { p.put(9, 6, "1"); p.put(7, 3, "1"); } return p.outline().rows;
  },
  ahnenbild(variant) { // Familienbild ohne ein einziges Gesicht
    const p = new Painter(30, 22, 70 + variant); p.rect(1, 1, 28, 19, (x, y) => x === 0 || y === 0 ? "G" : x === 27 || y === 18 ? "F" : "f"); p.rect(3, 3, 24, 15, (x, y) => (x + y * 3) % 11 ? "U" : "i");
    [[6, 9, "3"], [11, 7, "x"], [16, 8, "X"], [21, 10, "2"]].forEach(([x, y, coat], i) => { p.rect(x - 1, y + 4, 5, 18 - y - 4, coat); ball(p, x + 1.5, y + 2, 2.2, 2.6, ["s", "s", "S"], 0); p.rect(x, y - 1, 4, 1, "kTUk"[i]); if (variant === 1 && i === 3) p.rect(x - 1, y - 1, 5, 6, "k"); }); return p.outline().rows;
  },
});
