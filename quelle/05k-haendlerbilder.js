// BILDER FÜR DEN HÄNDLER: sein Karren, der auch sein Stand ist, seine Masken und was es nur bei ihm gibt
const MASK_FACES = 4; // 0 = ruhig, 1 = lächelt, 2 = weint, 3 = wütend
function paintMask(p, cx, y, face) { // weiße Maske, 12 breit und 12 hoch
  const top = y; p.rect(cx - 5, top, 11, 9, (x, i) => (i === 0 || i === 8) && (x < 2 || x > 8) ? "." : x > 8 ? "1" : x > 6 || i > 6 ? "0" : "w"); p.rect(cx - 3, top + 9, 7, 2, (x, i) => i && (x < 1 || x > 5) ? "." : x > 4 ? "1" : "0");
  const eye = (x, side) => { // Augenlöcher je nach Gesicht
    if (face === 1) { p.rect(x - 1, top + 4, 3, 1, "k"); p.put(x - 1, top + 5, "k"); p.put(x + 1, top + 5, "k"); }
    else if (face === 3) { p.rect(x - 1, top + 4, 3, 2, "k"); p.put(x + side, top + 3, "k"); p.put(x - side, top + 4, "w"); }
    else { p.rect(x - 1, top + 3, 3, 3, "k"); if (face === 2) { p.line(x, top + 6, x, top + 9, "8"); p.put(x, top + 10, "9"); } }
    p.put(x, top + 4, "g");
  };
  eye(cx - 3, -1); eye(cx + 3, 1); p.put(cx, top + 6, "1"); p.put(cx, top + 7, "2");
  if (face === 1) { p.rect(cx - 3, top + 8, 7, 1, "k"); p.put(cx - 4, top + 7, "k"); p.put(cx + 4, top + 7, "k"); p.put(cx - 1, top + 8, "w"); p.put(cx + 1, top + 8, "w"); }
  else if (face === 3) { p.rect(cx - 3, top + 8, 7, 2, (x, i) => (x + i) % 2 ? "w" : "k"); }
  else if (face === 2) { p.rect(cx - 2, top + 8, 5, 1, "k"); p.put(cx - 3, top + 9, "k"); p.put(cx + 3, top + 9, "k"); }
  else p.rect(cx - 1, top + 8, 3, 1, "8");
}
function paintStall(face, lean = 0) { // lean: -1, 0, 1 = er neigt sich zur Seite, von der du kommst
  const p = new Painter(64, 66, 131), cx = 32, floor = 62;
  for (const x of [9, 52]) p.rect(x, 12, 3, 40, i => i ? i > 1 ? "U" : "T" : "t"); // Pfosten
  p.rect(12, 16, 40, 28, (x, y) => (x + y * 3) % 11 === 0 ? "X" : "k"); // dunkler Innenraum
  // Masken und Puppen, die unter dem Dach hängen
  for (const [x, y, kind] of [[15, 18, 0], [50, 18, 1], [50, 32, 2], [15, 33, 2]]) { p.rect(x - 2, y, 5, 6, (i, j) => (j === 0 || j === 5) && (i === 0 || i === 4) ? "." : i > 3 ? "2" : "1"); p.put(x - 1, y + 2, "k"); p.put(x + 1, y + 2, "k"); if (kind === 1) p.rect(x - 1, y + 4, 3, 1, "k"); else if (kind === 2) p.put(x - 1, y + 3, "8"); }
  for (const [x, long] of [[20, 8], [45, 9]]) { p.line(x, 14, x, 14 + long, "E"); p.rect(x - 1, 14 + long, 3, 3, "0"); p.put(x - 1, 15 + long, "k"); p.put(x + 1, 15 + long, "k"); p.rect(x - 2, 13 + long, 5, 1, "k"); p.poly([[x - 1, 17 + long], [x + 2, 17 + long], [x + 3, 22 + long], [x - 2, 22 + long]], i => i > x ? "R" : "r"); }
  // Er selbst: Kapuze, Kragen, Maske
  const hx = cx + lean * 2; p.poly([[cx - 11, 46], [cx - 9, 36], [cx - 4, 33], [cx + 4, 33], [cx + 10, 36], [cx + 12, 46]], (x, y) => (x * 2 + y) % 9 === 0 ? "k" : x < cx - 4 ? "9" : "x");
  ball(p, hx, 26, 10, 11, ["9", "x", "k"], 0.15); ball(p, hx, 28, 7.4, 9, ["k", "k", "k"], 0); paintMask(p, hx, 21, face); p.rect(cx - 6, 36, 13, 2, (x, y) => y ? "k" : x % 3 ? "g" : "f");
  for (const s of [-1, 1]) { bone(p, cx + s * 10, 39, cx + s * 14, 44, 4, 3, ["9", "x", "k"]); for (const d of [0, 2, 4]) p.line(cx + s * 13 - 2 + d, 43, cx + s * 13 - 2 + d, 46, d ? "1" : "0"); } // lange Finger auf dem Brett
  // Brett mit Ware
  p.rect(6, 45, 52, 3, (x, y) => y === 0 ? "t" : y === 2 ? "U" : (x + 3) % 13 === 0 ? "U" : "T"); p.rect(7, 48, 50, 9, (x, y) => x % 10 === 9 ? "k" : y === 8 ? "U" : (x * 3 + y * 5) % 17 === 0 ? "t" : (x + y) % 13 === 0 ? "U" : "T"); p.rect(7, 48, 50, 1, "U");
  p.rect(9, 41, 4, 4, x => x > 2 ? "b" : "B"); p.rect(10, 39, 2, 2, "e"); p.put(9, 42, "w"); // Flasche
  p.rect(15, 42, 3, 3, "e"); p.rect(16, 39, 1, 3, "w"); p.put(16, 38, "Z"); p.put(16, 37, "z"); // Kerze
  p.rect(46, 42, 7, 3, (x, y) => (x + y) % 2 ? "w" : "e"); p.rect(45, 44, 9, 1, "E"); p.put(48, 41, "w"); p.put(50, 41, "e"); // Schale voller Zähne
  p.rect(54, 41, 3, 4, i => i ? "Y" : "y"); p.rect(54, 42, 3, 1, "8"); // Kartenrolle
  p.poly([[24, 49], [40, 49], [38, 56], [32, 59], [26, 56]], (x, y) => y < 50 ? "8" : (x + y) % 5 === 0 ? "x" : x < 32 ? "9" : "x"); for (const [x, y] of [[29, 53], [34, 53]]) p.rect(x, y, 2, 1, "g"); // Tuch mit Augen
  for (const s of [-1, 1]) { const wx = cx + s * 24; for (let a = 0; a < 6.28; a += 0.08) for (const [r, key] of [[7, "k"], [6, s < 0 ? "t" : "T"], [5, "U"]]) p.put(Math.round(wx + Math.cos(a) * r), Math.round(56 + Math.sin(a) * r), key); for (let a = 0.3; a < 6.28; a += Math.PI / 3) p.line(wx, 56, wx + Math.cos(a) * 5, 56 + Math.sin(a) * 5, "T"); p.rect(wx - 1, 55, 3, 3, (x, y) => x + y < 2 ? "J" : "W"); }
  // Dach aus gestreiftem Stoff, unten ausgefranst
  for (let y = 3; y < 16; y++) { const wide = 23 + Math.min(6, (y - 3) * 0.8); for (let x = Math.round(cx - wide); x < cx + wide; x++) { const strip = Math.floor((x - cx + 60) / 6) % 2, edge = y > 12 && mix(x >> 1, 7, 133) * 4 + 12 < y; if (!edge) p.put(x, y, y === 3 ? strip ? "e" : "8" : strip ? y > 11 || x > cx + 18 ? "E" : "e" : x > cx + 18 || y > 12 ? "x" : y > 8 ? "R" : "9"); } }
  p.rect(cx - 25, 2, 50, 1, "U"); p.rect(cx - 1, 0, 3, 3, "g"); p.put(cx, 0, "w"); // Glöckchen auf dem Dach
  // Laterne am langen Haken rechts
  p.line(55, 10, 61, 8, "W"); p.line(61, 8, 61, 12, "W"); p.rect(58, 13, 6, 9, (x, y) => y === 0 || y === 8 ? "W" : x === 0 || x === 5 ? "Q" : y > 4 ? "#c8a8ff" : "#f0e4ff"); p.rect(60, 12, 2, 1, "J");
  return p.outline().shadow(cx, floor + 1, 28, 2).rows;
}
const stallImages = new Map();
function stallImage(face, lean) { const key = face + "," + lean; if (!stallImages.has(key)) stallImages.set(key, toImage(paintStall(face, lean))); return stallImages.get(key); }
function paintDigSite(dug) { // aufgewühlte Erde mit einem Kreuz aus Ästen. dug = wie tief schon gegraben ist
  const p = new Painter(28, 22, 137), soil = ["#7c5a3c", "#54392a", "#33222a"];
  ball(p, 14, 15, 11, 5.4, soil, 0.5); for (let i = 0; i < 9; i++) p.put(4 + mix(i, 1, 9) * 20, 11 + mix(i, 2, 9) * 8, i % 2 ? soil[0] : soil[2]);
  if (dug) ball(p, 14, 15, 3 + dug * 1.7, 1.6 + dug * 0.8, ["k", "k", "k"], 0.1); if (dug > 2) { p.rect(10, 13, 9, 3, (x, y) => y ? "U" : x === 4 ? "g" : "T"); }
  if (dug < 2) { p.line(8, 4, 19, 14, "T"); p.line(8, 5, 19, 15, "U"); p.line(19, 3, 9, 14, "t"); p.line(20, 3, 10, 14, "T"); p.rect(13, 8, 3, 3, (x, y) => (x + y) % 2 ? "9" : "8"); }
  return p.shadow(14, 19, 11, 1).rows;
}
const digImages = [0, 1, 2, 3].map(dug => toImage(paintDigSite(dug)));
TONES.maske = { M: "#ffffff", c: "#e4e8ec", C: "#a8b4c4", p: "#5c6880" };
Object.assign(ITEMS, { // steht vor 08-bilder.js, bekommt dort sein Bild
  kartenstueck: { name: "Kartenstück", text: "Drei davon ergeben eine Schatzkarte. Dann noch einmal antippen.", art: icon16(p => { p.poly([[2, 4], [8, 2], [14, 4], [12.5, 9], [14, 13], [7, 12], [3, 14], [4, 9]], (x, y) => (x * 3 + y * 5) % 13 === 0 ? "E" : x > 11 || y > 11 ? "Y" : "y"); p.line(5, 6, 7, 8, "T"); p.line(8, 9, 10, 10, "T"); p.line(9, 4, 12, 7, "8"); p.line(12, 4, 9, 7, "8"); }) },
  stillkerze: { name: "Stillkerze", text: "Drei Minuten lang bemerkt dich kaum einer. Zum Anzünden noch einmal antippen.", art: icon16(p => { p.rect(6, 7, 5, 7, (x, y) => x === 0 ? "u" : x > 3 ? "k" : (x + y) % 5 === 0 ? "u" : "v"); p.put(5, 9, "v"); p.put(11, 11, "v"); p.rect(4, 13, 9, 1, "Q"); p.rect(8, 5, 1, 2, "k"); p.rect(7, 2, 3, 3, (x, y) => x === 1 ? y ? "#ffffff" : "#c8a8ff" : y === 1 ? "#a878ff" : y ? "#7850c8" : "."); }) },
  maske: { name: "Fremdes Gesicht", text: "Ist innen noch warm. Mit der Maske bemerken dich Monster später.", wear: "head", ore: "maske", armor: 2, stack: 1, art: icon16(p => paintMask(p, 7, 2, 0)) },
});
