// BILDER FÜR DIE TRÄUME: die Lehrerin, Schafe und was sich darunter mischt, Schulsachen, die Tür am Ende vom Flur
const WOOL = ["#f0ece0", "#c4bcac", "#8c8478"], DRESS = ["#4a4458", "#2c2838", "#1a1624"];
function paintTeacher(pose) { // 0 schreibt an die Tafel, 1 dreht den Kopf, 2 guckt
  const p = new Painter(44, 74, 201), cx = 21; p.poly([[cx - 7, 30], [cx + 7, 30], [cx + 12, 70], [cx - 12, 70]], (x, y) => x < cx - 4 ? DRESS[0] : x > cx + 5 ? DRESS[2] : DRESS[1]); for (const x of [cx - 8, cx - 1, cx + 6]) p.line(x, 50, x + (x > cx ? 2 : -1), 69, DRESS[2]);
  p.rect(cx - 6, 70, 4, 3, "k"); p.rect(cx + 3, 70, 4, 3, "k"); p.limb(cx, 32, cx, 17, 3, 2.4, ["s", "s", "S"]); p.rect(cx - 4, 28, 9, 3, "w"); // sehr langer Hals
  if (pose === 0) { p.limb(cx + 6, 33, cx + 15, 14, 2.6, 2, DRESS); p.limb(cx + 15, 14, cx + 16, 8, 1.8, 1.4, ["s", "s", "S"]); p.rect(cx + 15, 5, 2, 3, "w"); p.limb(cx - 6, 33, cx - 10, 50, 2.6, 2, DRESS); }
  else { p.limb(cx + 6, 33, cx + 12, 52, 2.6, 2, DRESS); p.limb(cx - 6, 33, cx - 12, 52, 2.6, 2, DRESS); p.line(cx + 12, 52, cx + 15, 72, "f"); p.line(cx + 13, 52, cx + 16, 72, "F"); for (const s of [-1, 1]) fingers(p, cx + s * 12, 53, s * 1, 6, "s", 3, 3); }
  ball(p, cx, 12, 6, 6.6, pose === 0 ? ["1", "2", "3"] : ["s", "s", "S"], 0.1); ball(p, cx, 4.5, 3.6, 3, ["1", "2", "3"], 0.4); // Dutt
  if (pose === 1) { p.rect(cx - 6, 6, 9, 9, (x, y) => (x + y) % 5 ? "2" : "3"); p.put(cx + 4, 12, "k"); p.put(cx + 5, 12, "*"); }
  if (pose === 2) { p.rect(cx - 6, 5, 13, 3, "2"); for (const s of [-1, 1]) { ball(p, cx + s * 3, 11.5, 2.4, 2.4, ["w", "w", "1"], 0); p.put(cx + s * 3, 11, "k"); } p.rect(cx - 5, 9, 11, 1, "k"); p.rect(cx - 5, 16, 11, 2, "k"); for (let x = -4; x <= 4; x += 2) p.put(cx + x, 16, "w"); }
  return p.outline().rows;
}
function paintSheep(kind, frame) { // 0 Schaf, 1 Mann in Wolle, 2 Wolf in Wolle. frame 2 = im Sprung
  const p = new Painter(28, 22, 210 + kind), up = frame === 2, legs = up ? [[7, 3], [10, 2], [16, -2], [19, -3]] : frame ? [[7, 1], [10, -1], [16, 1], [19, -1]] : [[7, -1], [10, 1], [16, -1], [19, 1]], skin = [["k", "2"], ["s", "S"], ["3", "2"]][kind];
  for (const [x, lean] of legs) { p.line(x, 13, x + lean, 19, kind ? skin[1] : "k"); p.line(x + 1, 13, x + 1 + lean, 19, skin[0]); } ball(p, 13, 9, 8.6, 5.6, WOOL, 0.35); for (const [x, y] of [[7, 6], [11, 4], [16, 5], [19, 8], [9, 11], [15, 12]]) ball(p, x, y, 2.2, 1.8, WOOL, 0.2);
  if (kind === 0) { p.rect(20, 5, 5, 6, (x, y) => y === 0 || x === 4 && y === 5 ? "." : x > 2 ? "2" : "k"); p.put(23, 7, "w"); p.rect(19, 6, 2, 1, "k"); ball(p, 21, 4.5, 2, 1.4, WOOL, 0); }
  if (kind === 1) { ball(p, 22.5, 7.5, 3.4, 3.8, ["s", "s", "S"], 0); p.rect(20, 3, 5, 2, "U"); p.put(23, 7, "k"); p.put(25, 7, "k"); p.rect(23, 9, 3, 1, "9"); for (const [x, lean] of [legs[0], legs[2]]) p.rect(x + lean, 19, 3, 1, "s"); p.rect(3, 9, 3, 2, "b"); }
  if (kind === 2) { p.poly([[19, 4], [23, 4], [27, 8], [27, 10], [20, 11]], (x, y) => y > 8 ? "2" : "3"); p.poly([[20, 1], [22, 4], [19, 4]], "2"); p.put(23, 6, "8"); for (const x of [23, 25, 27]) p.put(x, 10, "w"); p.line(4, 9, 0, 13, "3"); p.line(4, 10, 0, 14, "2"); }
  return p.outline().rows;
}
Object.assign(RUIN_ART, {
  traumbett: () => RUIN_ART.bed(0),
  schultafel() { // drei Kacheln breit, dreimal derselbe Satz
    const p = new Painter(50, 26, 220); p.rect(1, 1, 48, 22, (x, y) => x === 0 || y === 0 ? "M" : x === 47 || y === 21 ? "p" : x < 2 || y < 2 || x > 45 || y > 19 ? "C" : mix(x >> 3, y >> 2, 4) < 0.25 ? "#28443c" : "#203830"); for (const y of [5, 10, 15]) for (let x = 5; x < 44; x++) if (mix(x, y, 6) < 0.62 && x % 9 !== 8 && !(y === 15 && x > 24)) p.put(x, y + (mix(x, y, 7) < 0.4 ? 1 : 0), "#d8e0d0"); p.rect(8, 23, 34, 2, "C"); p.rect(12, 22, 3, 1, "w"); return p.outline().rows;
  },
  schulbank(variant) { // Pult mit Tintenfass, manchmal mit eingeritztem Namen
    const p = new Painter(20, 20, 221 + variant); p.rect(2, 9, 2, 10, "C"); p.rect(16, 9, 2, 10, "p"); p.rect(1, 3, 18, 7, (x, y) => y === 0 ? "M" : y > 5 ? "p" : x % 6 === 5 ? "C" : "c"); if (variant) { p.rect(5, 5, 7, 4, (x, y) => y % 2 ? "2" : "w"); } else for (const x of [5, 7, 8, 10]) p.line(x, 5, x, 7, "p"); p.rect(14, 4, 2, 2, "k"); return p.outline().rows;
  },
  flurtuer(frame) { // unter der Tür scheint Licht durch
    const p = new Painter(20, 32, 223), lit = frame % 4 === 3 ? "#e0a840" : "#ffe08c"; p.rect(1, 1, 18, 30, (x, y) => x < 2 || x > 15 || y < 2 ? (x === 0 || y === 0 ? "M" : "p") : "c"); p.frame(5, 5, 10, 9, "p"); p.frame(5, 17, 10, 10, "p"); p.rect(14, 16, 2, 2, "z"); p.rect(3, 29, 14, 2, lit); p.rect(2, 3, 1, 26, lit); return p.outline().rows;
  },
  quertuer(frame) { const p = new Painter(18, 28, 224); p.rect(1, 1, 16, 26, (x, y) => x === 0 || y === 0 ? "M" : x === 15 ? "p" : x % 5 === 4 ? "p" : "c"); p.rect(1, 6, 16, 2, "q"); p.rect(1, 20, 16, 2, "Q"); p.rect(12, 13, 3, 3, "z"); if (frame % 2) p.put(8, 10, "8"); return p.outline().rows; },
  lattenzaun() { const p = new Painter(10, 24, 225); for (const y of [7, 14]) p.rect(0, y, 10, 2, "c"); for (const x of [1, 6]) p.poly([[x, 4], [x + 1.5, 1], [x + 3, 4], [x + 3, 22], [x, 22]], (i) => i === x ? "M" : "C"); return p.outline().rows; },
});
ICONS.schlafsand = icon16(p => { p.poly([[4, 6], [12, 6], [14, 14], [2, 14]], (x, y) => x < 6 ? "#8c7cb4" : x > 11 ? "#3c3060" : "#5c4c8c"); p.poly([[5, 2], [11, 2], [10, 6], [6, 6]], (x) => x < 8 ? "#8c7cb4" : "#5c4c8c"); p.rect(4, 5, 9, 1, "z"); for (const [x, y] of [[6, 9], [9, 11], [7, 12], [11, 9]]) p.put(x, y, "#ffe08c"); p.put(13, 3, "#ffe08c"); p.put(2, 2, "#ffe08c"); p.put(14, 7, "#ffe08c"); });
