// BILDER ZUM FUNK: das Gerät für zu Hause, die Klappe im Boden, die Kiste am Fallschirm und die Bunker der alten Funker
const METAL = ["#8c9484", "#5c6458", "#3a4038"], CLOTH = ["#d8d0b4", "#a89c80", "#6c6450"];
function radioBox(p, x, y, lit) { // grünes Blech, runde Skala, Knöpfe
  p.rect(x, y, 18, 13, (i, j) => i === 0 || j === 0 ? METAL[0] : i === 17 || j === 12 ? METAL[2] : (i * 5 + j * 3) % 19 === 0 ? METAL[2] : METAL[1]); ball(p, x + 5.5, y + 5.5, 3.6, 3.6, ["#ffe8a0", "#e0a840", "#8c5a20"], 0); p.line(x + 5, y + 6, x + 7, y + 3, "k"); p.put(x + 5, y + 6, "8");
  p.rect(x + 11, y + 2, 5, 4, (i, j) => j % 2 ? "k" : METAL[2]); p.put(x + 11, y + 8, "#d8d0b4"); p.put(x + 13, y + 8, "#d8d0b4"); p.rect(x + 15, y + 8, 2, 2, lit ? "#ff5040" : "#5c1c1c"); if (lit) p.put(x + 15, y + 8, "#ffd0b0"); p.rect(x + 2, y + 11, 14, 1, "k");
}
function headphones(p, x, y) { p.line(x, y + 4, x + 1, y + 1, "k"); p.line(x + 1, y + 1, x + 4, y, "k"); p.line(x + 4, y, x + 6, y + 2, "k"); p.line(x + 6, y + 2, x + 6, y + 4, "k"); p.rect(x - 1, y + 4, 3, 4, (i) => i ? "#5a3a2c" : "#8c5c44"); p.rect(x + 5, y + 4, 3, 4, (i) => i < 2 ? "#5a3a2c" : "k"); }
function paintRadio(lit) { // auf einer Kiste, die Antenne aus einer Harke
  const p = new Painter(26, 40, 101); p.line(20, 15, 20, 1, METAL[0]); for (const x of [15, 17, 19, 21, 23, 25]) p.line(x, 1, x, 4, METAL[0]); p.line(15, 1, 25, 1, METAL[0]);
  p.rect(2, 28, 22, 10, (x, y) => y === 0 || x === 0 ? "M" : x === 21 || y === 9 ? "p" : y % 5 === 4 ? "p" : "c"); p.rect(1, 26, 24, 3, (x, y) => y ? "C" : "M"); radioBox(p, 3, 14, lit); p.rect(20, 23, 4, 3, (x, y) => y === 2 ? "p" : METAL[0]); p.line(19, 22, 23, 22, "k"); headphones(p, 7, 8); p.line(4, 27, 2, 33, "k"); p.line(2, 33, 5, 36, "k"); return p.outline().rows;
}
function paintHatch(open) { // Eisenklappe im Moos, oder das Loch mit Leiter
  const p = new Painter(26, 20, 102); p.rect(2, 4, 22, 14, (x, y) => x === 0 || y === 0 ? "q" : x === 21 || y === 13 ? "W" : "Q"); p.rect(4, 6, 18, 10, (x, y) => open ? (y < 2 ? "W" : "k") : x === 0 || y === 0 ? METAL[0] : x === 17 || y === 9 ? METAL[2] : mix(x >> 1, y, 5) < 0.2 ? "#7a4a2c" : METAL[1]);
  if (open) { for (const x of [10, 15]) p.line(x, 6, x, 15, "c"); for (const y of [8, 11, 14]) p.line(10, y, 15, y, "C"); p.poly([[4, 6], [22, 6], [22, 0], [4, 0]], (x, y) => y < 1 ? METAL[0] : x > 20 ? METAL[2] : METAL[1]); p.rect(12, 2, 3, 2, "k"); }
  else { p.rect(11, 9, 5, 4, (x, y) => y === 0 || x === 0 || x === 4 ? METAL[2] : "."); p.put(5, 7, "k"); p.put(20, 7, "k"); p.put(5, 14, "k"); p.put(20, 14, "k"); } for (const [x, y] of [[1, 5], [3, 17], [20, 18], [24, 9], [8, 18], [23, 16]]) { p.put(x, y, "l"); p.put(x + 1, y, "d"); p.put(x, y - 1, "g"); } return p.outline().rows;
}
function paintDrop(open) { // Kiste vom Himmel, der Schirm liegt halb darüber
  const p = new Painter(38, 34, 103); p.poly([[2, 14], [10, 4], [24, 2], [35, 8], [36, 20], [28, 14], [20, 17], [12, 14], [5, 21]], (x, y) => (Math.floor((x + y * 0.4) / 5) % 2 ? CLOTH[1] : CLOTH[0])); for (const [x0, y0, x1, y1] of [[10, 4, 12, 14], [18, 3, 20, 17], [26, 3, 28, 14]]) p.line(x0, y0, x1, y1, CLOTH[2]);
  p.rect(8, 14, 21, 17, (x, y) => open && y < 5 ? "k" : x === 0 || y === 0 ? "M" : x === 20 || y === 16 ? "p" : x % 7 === 6 ? "p" : "c"); p.rect(7, 22, 23, 2, "Q"); p.rect(15, open ? 20 : 16, 8, 5, (x, y) => (x === 3 || x === 4 || y === 2) && x > 0 && x < 7 ? "9" : "w"); if (!open) { p.line(12, 14, 9, 8, "J"); p.line(26, 14, 29, 9, "J"); } else p.poly([[7, 14], [9, 9], [31, 9], [29, 14]], (x, y) => y < 10 ? "M" : "C"); return p.outline().rows;
}
function paintBait() { // Funkgerät auf einem Baumstumpf, das Kabel endet im Gras
  const p = new Painter(26, 32, 109); p.rect(4, 19, 18, 10, (x, y) => x === 0 ? "M" : x > 14 ? "p" : x % 4 === 3 ? "C" : "c"); ball(p, 12.5, 19, 9, 3, ["y", "Y", "M"], 0); p.line(3, 28, 1, 31, "C"); p.line(21, 28, 24, 31, "p"); radioBox(p, 4, 5, true); p.line(18, 5, 20, 0, METAL[0]); p.line(20, 17, 23, 22, "k"); p.line(23, 22, 22, 27, "k"); p.put(22, 28, "8"); return p.outline().rows;
}
Object.assign(RUIN_ART, {
  funktisch(frame) { // zwei Kacheln breit: Geräte bis unter die Decke, Kabel, eine Lampe
    const p = new Painter(36, 40, 104), lit = frame % 2; p.rect(1, 24, 34, 5, (x, y) => y === 0 ? "M" : y === 4 ? "p" : "c"); p.rect(3, 29, 3, 10, "C"); p.rect(29, 29, 3, 10, "p"); p.rect(8, 30, 14, 2, "p"); radioBox(p, 2, 11, lit);
    p.rect(20, 4, 14, 20, (x, y) => x === 0 || y === 0 ? METAL[0] : x === 13 || y === 19 ? METAL[2] : METAL[1]); for (const [x, y] of [[24, 9], [30, 9], [27, 15]]) { ball(p, x, y, 2.4, 2.4, ["#ffe8a0", "#e0a840", "#8c5a20"], 0); p.put(x + (lit ? 1 : -1), y - 1, "k"); } p.rect(22, 19, 10, 2, "k"); for (const x of [23, 26, 29]) p.put(x, 19, lit ? "l" : "9");
    p.rect(3, 2, 14, 7, (x, y) => x === 0 || y === 0 ? "w" : (y === 2 || y === 4) && x > 1 && x < 11 ? "2" : "e"); p.put(10, 2, "8"); p.line(19, 14, 20, 12, "k"); p.line(17, 27, 24, 34, "k"); p.line(24, 34, 21, 38, "k"); p.rect(24, 21, 5, 3, (x, y) => y ? "C" : METAL[0]); return p.outline().rows;
  },
  funkmann(variant) { // sitzt noch da. 0 Gerippe, 1 trägt deine Sachen, 2 der Vater mit Mütze, 3 Puppe aus Stroh, 4 die Puppe hat sich umgedreht, 5 leerer Stuhl
    const p = new Painter(24, 34, 105), straw = variant === 3 || variant === 4, rib = straw ? ["f", "F", "U"] : ["w", "e", "E"], coat = [["#5c6458", "#3a4038"], ["b", "B"], ["#4a4458", "#2c2838"], ["c", "p"], ["c", "p"], []][variant];
    p.rect(6, 20, 13, 3, "c"); p.rect(7, 23, 2, 10, "C"); p.rect(16, 23, 2, 10, "p"); p.rect(4, 10, 2, 22, "C"); p.rect(18, 10, 2, 12, "p"); if (variant === 5) { p.rect(6, 12, 12, 2, "c"); p.rect(6, 16, 12, 2, "p"); return p.outline().rows; } bone(p, 10, 22, 9, 31, 3, 2, rib); bone(p, 14, 22, 15, 31, 3, 2, rib);
    p.poly([[7, 12], [17, 12], [18, 22], [6, 22]], (x) => x > 12 ? coat[1] : coat[0]); if (variant === 1) p.rect(8, 12, 8, 2, "r"); if (straw) for (const x of [7, 10, 14, 17]) p.line(x, 22, x - 1, 25, "f"); bone(p, 8, 14, 6, 4, 2.6, 2, rib); bone(p, 16, 14, 18, 5, 2.6, 2, rib); // Arme nach vorn auf dem Tisch
    ball(p, 12, 7, 4.8, 4.6, straw ? ["J", "f", "F"] : rib, 0.1); if (variant === 4) { for (const x of [9, 14]) { p.rect(x, 5, 2, 2, "k"); p.put(x, 5, "8"); } p.line(9, 10, 14, 10, "9"); for (const x of [9, 11, 13]) p.put(x, 9, "k"); } if (variant === 1) p.rect(7, 2, 10, 5, (x, y) => (x + y) % 5 ? "T" : "U"); if (variant === 2) { p.poly([[7, 5], [8, 1], [16, 1], [17, 5]], (x, y) => y > 3 ? "k" : "#4a4458"); p.rect(6, 5, 12, 1, "k"); } p.line(7, 7, 8, 2, "k"); p.line(17, 7, 16, 2, "k"); p.rect(5, 6, 3, 4, (x) => x ? "#5a3a2c" : "#8c5c44"); p.rect(16, 6, 3, 4, (x) => x < 2 ? "#5a3a2c" : "k"); return p.outline().rows;
  },
  funkkarte() { // Karte mit Nadeln und Fäden
    const p = new Painter(30, 20, 106); p.rect(1, 1, 28, 18, (x, y) => x === 0 || y === 0 ? "M" : x === 27 || y === 17 ? "p" : mix(x >> 2, y >> 1, 7) < 0.3 ? "#b4a478" : "#d0c090"); p.line(4, 14, 11, 6, "9"); p.line(11, 6, 19, 11, "9"); p.line(19, 11, 25, 5, "9"); for (const [x, y] of [[4, 14], [11, 6], [19, 11], [25, 5], [15, 15]]) { p.rect(x, y - 1, 2, 2, "8"); p.put(x, y - 1, "7"); } p.line(6, 4, 8, 9, "#8c9ca8"); p.line(8, 9, 7, 16, "#8c9ca8"); return p.outline().rows;
  },
  gluehbirne(frame) { const p = new Painter(10, 16, 107); p.line(5, 0, 5, 6, "k"); p.rect(3, 6, 4, 2, METAL[1]); ball(p, 4.5, 11, 3, 3.4, frame % 4 === 3 ? ["#c89040", "#8c5a20", "#5c3818"] : ["#fffbe0", "#ffe08c", "#e0a840"], 0); return p.outline().rows; },
  funkkiste(variant) { // Feldkiste mit Riegeln
    const p = new Painter(24, 22, 108); p.rect(1, 7, 22, 14, (x, y) => x === 0 || y === 0 ? METAL[0] : x === 21 || y === 13 ? METAL[2] : METAL[1]); p.rect(1, 12, 22, 2, METAL[2]); if (variant) { p.rect(3, 8, 18, 4, "k"); p.rect(1, 1, 22, 6, (x, y) => y === 0 ? METAL[0] : y === 5 ? METAL[2] : METAL[1]); } else for (const x of [5, 16]) p.rect(x, 10, 3, 5, "#d8d0b4"); p.rect(9, 15, 6, 4, (x, y) => (x + y) % 3 ? "#d8d0b4" : "k"); return p.outline().rows;
  },
});
ICONS.morsetaste = icon16(p => { p.rect(1, 12, 14, 3, (x, y) => y === 0 ? "M" : y === 2 ? "p" : "c"); p.line(3, 10, 13, 7, "#ffe08c"); p.line(3, 11, 13, 8, "#a87020"); p.rect(6, 9, 2, 4, "#8c9484"); p.rect(10, 4, 5, 3, (x, y) => y === 0 ? "#5a5a6c" : "k"); p.rect(12, 7, 1, 2, "k"); p.rect(2, 11, 2, 1, "8"); });
ICONS.funk = icon16(p => { p.line(12, 2, 12, 6, METAL[0]); p.rect(1, 6, 14, 9, (x, y) => x === 0 || y === 0 ? METAL[0] : x === 13 || y === 8 ? METAL[2] : METAL[1]); ball(p, 5, 10.5, 2.4, 2.4, ["#ffe8a0", "#e0a840", "#8c5a20"], 0); p.put(5, 9, "k"); p.rect(9, 8, 4, 2, "k"); p.rect(12, 12, 1, 1, "#ff5040"); p.put(12, 1, "#ff8a68"); });
