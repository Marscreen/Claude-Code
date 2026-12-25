// GEGENSTÄNDE IN DER WELT
// Jeder Eintrag: Bild unten mittig auf der Kachel. Alle blockieren den Weg.
const PROPS = {};
const TREE_VARIANTS = 8, BUSH_VARIANTS = 8;
const TREE_SIZE = { width: 46, height: 58 };
// Augen der Aurgrey-Bäume, leuchten im Dunkeln: [seitlich, über dem Boden], je nach Form verschieden
const AUR_EYES = [[[-5, 14], [3, 14]], [[-5, 15], [3, 13]], [[-4, 17], [2, 17]], [[-6, 12], [4, 12]], [[-5, 16], [3, 16]], [[-1, 15]], [[-5, 17], [3, 17], [-3, 13], [1, 13]], [[-5, 13], [3, 15]]];
const TREES = {
  lindrel: { bark: ["t", "T", "U"], leaves: ["j", "l", "d", "D"], cut: ["y", "Y"] },
  eldgrey: { bark: ["4", "5", "6"], leaves: ["0", "1", "2", "3"], cut: ["1", "2"] },
  greyred: { bark: ["4", "5", "6"], leaves: ["7", "8", "9", "x"], cut: ["7", "8"] },
  aurgrey: { bark: ["u", "v", "X"], leaves: ["g", "G", "f", "F"], cut: ["z", "Z"] },
};
// Jede Baumart hat acht Formen. Angaben: seitlich von der Mitte, Höhe über dem Boden, Breite, Höhe
const LINDREL_CROWNS = [
  [[-9, 24, 7, 6], [9, 25, 7, 6], [0, 23, 9, 6], [0, 35, 11, 8]], [[-10, 26, 7, 6], [9, 23, 7, 6], [0, 23, 9, 6], [2, 35, 11, 8]],
  [[-5, 28, 7, 6], [6, 31, 7, 6], [0, 39, 9, 8], [1, 47, 6, 5]], [[-13, 20, 8, 6], [13, 20, 8, 6], [0, 21, 12, 7], [-5, 28, 10, 7], [7, 29, 9, 6]],
  [[0, 24, 6, 4], [-10, 30, 10, 8], [10, 34, 9, 8]], [[12, 20, 7, 5], [-4, 31, 9, 7], [8, 28, 11, 8]],
  [[-9, 26, 8, 6], [10, 28, 7, 5], [0, 36, 9, 7]], [[-9, 25, 7, 6], [10, 26, 8, 6], [0, 24, 9, 6], [-1, 37, 12, 9]]];
const ELDGREY_CROWNS = [
  [[-9, 31, 7, 5], [9, 32, 7, 5], [0, 36, 10, 7]], [[-8, 33, 7, 5], [10, 30, 7, 5], [1, 36, 10, 7]],
  [[-6, 42, 8, 5], [7, 44, 7, 5], [0, 48, 8, 5]], [[-13, 32, 8, 5], [13, 32, 8, 5], [0, 35, 13, 6]],
  [[-10, 28, 8, 5], [-3, 33, 6, 4]], [[-10, 33, 8, 5], [10, 34, 8, 5], [0, 38, 11, 7]],
  [[-10, 32, 8, 6], [10, 36, 8, 6]], [[-12, 31, 4, 3], [11, 36, 4, 3], [2, 44, 4, 3]]];
const GREYRED_TIPS = [
  [[-11, 30], [10, 34], [-1, 38]], [[-10, 32], [12, 30], [1, 39]], [[-7, 36], [7, 42], [0, 49]], [[-14, 27], [-8, 35], [0, 38], [8, 35], [14, 27]],
  [[4, 33], [14, 37], [10, 44]], [[-12, 28], [-6, 38], [4, 41], [13, 33], [2, 31]], [[-11, 32], [10, 36], [0, 41]], [[-12, 33], [-6, 26]]];
const AURGREY_CROWNS = [
  [[-11, 31, 6, 4], [11, 32, 6, 4], [0, 36, 10, 6]], [[-10, 33, 6, 4], [12, 30, 6, 4], [1, 36, 10, 6]], [[-6, 40, 7, 5], [7, 42, 7, 5], [0, 48, 8, 5]],
  [[-15, 29, 6, 4], [15, 29, 6, 4], [-6, 35, 9, 5], [8, 36, 9, 5]], [[-9, 34, 7, 5], [9, 34, 7, 5], [0, 39, 9, 6]], [[8, 34, 8, 5], [14, 27, 5, 4], [0, 38, 7, 5]],
  [[-12, 34, 6, 4], [12, 34, 6, 4], [0, 38, 12, 7]], [[-13, 30, 4, 3], [12, 34, 4, 3], [-3, 42, 4, 3]]];
function paintTree(kind, variant) {
  const { width, height } = TREE_SIZE, cx = width >> 1, base = height - 3, p = new Painter(width, height, variant * 17 + kind.length), { bark, leaves: c } = TREES[kind];
  const wobble = (n, size = 2) => Math.round((mix(variant, n, kind.length * 31) - 0.5) * 2 * size);
  const limb = (x0, up0, x1, up1, w0, w1) => p.limb(cx + x0, base - up0, cx + x1, base - up1, w0, w1, bark);
  const crown = parts => { for (const [x, up, rx, ry] of parts) p.foliage(cx + x, base - up, rx, ry, c); };
  const roots = (w = 4) => { limb(-w, 4, -w - 5 + wobble(20), 0, 3, 1); limb(w - 1, 4, w + 5 + wobble(21), 0, 3, 1); };
  const hollow = (x, up) => { p.rect(cx + x - 1, base - up - 3, 4, 7, "k"); p.rect(cx + x - 2, base - up - 2, 6, 5, "k"); p.put(cx + x - 2, base - up - 3, bark[0]); };
  if (kind === "lindrel") { // rund und dicht
    if (variant === 4) { limb(0, 0, 0, 15, 8, 7); limb(-1, 13, -9, 27, 5, 3); limb(2, 13, 9, 30, 5, 3); }
    else if (variant === 5) limb(0, 0, 4, 26, 8, 5);
    else limb(0, 0, 0, variant === 2 ? 32 : 21, variant === 3 || variant === 6 ? 11 : variant === 2 ? 7 : 8, 5);
    roots(variant === 3 || variant === 6 ? 5 : 4);
    if (variant === 6) { limb(2, 22, 16, 38, 3, 1); limb(12, 32, 18, 31, 1, 1); hollow(-1, 12); for (let i = 0; i < 9; i++) p.put(cx - 5 + mix(i, 6, 1) * 5, base - 2 - mix(i, 6, 2) * 9, i % 3 ? "m" : "d"); }
    crown(LINDREL_CROWNS[variant]);
    if (variant === 7) for (let i = 0; i < 60; i++) { const x = Math.floor(mix(i, 7, 1) * width), y = Math.floor(mix(i, 7, 2) * 38); if (c.includes(p.rows[y][x])) { p.put(x, y, i % 3 ? "w" : "z"); if (i % 4 === 0) p.put(x + 1, y, "g"); } } // Lindenblüte
  } else if (kind === "eldgrey") { // silbrig, mit hängenden Strähnen
    const reach = [17, 17, 13, 20, 17, 19, 18, 15][variant], top = [30, 31, 42, 32, 28, 33, 34, 34][variant], long = [15, 15, 18, 9, 14, 12, 16, 9][variant], least = [7, 7, 8, 5, 6, 17, 7, 3][variant];
    if (variant === 6) { limb(0, 0, 0, 12, 8, 7); limb(-1, 10, -9, 30, 5, 3); limb(2, 10, 9, 34, 5, 3); }
    else limb(0, 0, wobble(1), variant === 2 ? 46 : variant === 4 ? 27 : 33, variant === 3 ? 9 : 7, variant === 4 ? 6 : 4);
    roots();
    if (variant === 4) { for (const [x, up] of [[-2, 28], [0, 31], [1, 29], [3, 33], [4, 28]]) p.rect(cx + x, base - up, 1, 4, "5"); limb(-1, 22, -10, 27, 3, 2); }
    if (variant === 7) { limb(0, 24, -13, 32, 3, 1); limb(1, 27, 12, 37, 3, 1); limb(0, 33, 2, 46, 3, 1); limb(-7, 28, -9, 38, 1, 1); }
    for (let x = -reach; x <= (variant === 4 ? 1 : reach); x += variant === 7 ? 4 : 2) {
      if (Math.abs(x) < (variant === 5 ? 6 : 4)) continue;
      const from = top - Math.abs(x) * (variant === 3 || variant === 5 ? 0.12 : 0), length = least + Math.floor(mix(x + 40, variant, 9) * long);
      for (let n = 0; n < length; n++) p.put(cx + x + (n > length * 0.6 ? wobble(x, 1) : 0), base - from + n, n > length - 4 ? "3" : n % 5 === 0 ? "1" : "2");
    }
    crown(ELDGREY_CROWNS[variant]);
    if (variant === 7) { p.rect(cx - 13, base - 38, 4, 2, "k"); p.rect(cx - 14, base - 39, 2, 2, "k"); p.put(cx - 15, base - 38, "k"); p.put(cx - 9, base - 36, "k"); } // Krähe
  } else if (kind === "greyred") { // fast kahl, blutet Harz
    const tips = GREYRED_TIPS[variant].map(([x, up], i) => [x + wobble(i), up + wobble(i + 9, 1)]), lean = variant === 4 ? 5 : -1, fork = variant === 2 ? 26 : variant === 7 ? 16 : 18;
    limb(0, 0, lean, fork + 3, variant === 6 ? 10 : 8, 5); roots();
    for (const [x, up] of tips) limb(lean, fork, x, up, 4, 2);
    if (variant !== 7) { limb(lean + 1, fork - 3, lean + 12, fork + 2 + wobble(6), 3, 1); limb(lean + 12, fork + 2 + wobble(6), lean + 15, fork + 8, 1, 1); limb(lean - 1, fork - 5, lean - 10, fork - 1 + wobble(7), 2, 1); }
    else for (const [x, up] of [[-3, 19], [-1, 23], [1, 20], [2, 24]]) p.rect(cx + x, base - up, 1, 6, "4");
    tips.forEach(([x, up], i) => {
      p.foliage(cx + x, base - up, variant === 5 ? 6 : 5, 4, c);
      for (const side of [-3, 0, 2]) for (let n = 4; n < 6 + mix(i, variant, side + 9) * 8; n++) p.put(cx + x + side, base - up + n, n % 4 ? "8" : "7");
    });
    if (variant === 6) hollow(-1, 11);
    const flow = variant === 6 ? 9 : 19; // Harz läuft am Stamm herunter
    for (let up = flow; up > 0; up--) { const x = cx - 1 + Math.round(Math.sin(up * 0.6 + variant) * 1.6 + (variant === 4 ? up * 0.2 : 0)); p.put(x, base - up, "8"); if (up % 3 === 0 || variant === 6) p.put(x + 1, base - up, "7"); }
  } else { // aurgrey: schwarzer Stamm mit Gesicht, goldene Krone
    const tall = variant === 2 ? 34 : 25;
    limb(0, 0, variant === 5 ? 4 : 0, tall, 15, variant === 2 ? 8 : 11);
    limb(-6, 6, -14, 0, 5, 2); limb(6, 6, 14, 0, 5, 2);
    for (const [x, up] of AURGREY_CROWNS[variant]) limb(variant === 5 ? 3 : 0, 22, x, up + wobble(x), 5, 2);
    if (variant === 7) { limb(-9, 28, -16, 38, 2, 1); limb(8, 29, 17, 28, 2, 1); limb(-2, 34, 5, 45, 2, 1); }
    crown(AURGREY_CROWNS[variant]);
    if (variant === 6) for (let up = 2; up < 24; up++) { p.put(cx - 7 + Math.round(Math.sin(up * 0.5) * 1.5), base - up, "G"); p.put(cx + 5 + Math.round(Math.sin(up * 0.4 + 2) * 1.5), base - up, up % 4 ? "f" : "G"); } // goldene Adern
    for (const [x, up] of AUR_EYES[variant]) p.rect(cx + x - 1, base - up - 1, 4, 3, "k");
    const mouth = variant === 4 ? [[-3, 11, 6, 7], [-2, 12, 4, 9]] : variant === 2 ? [[-4, 10, 8, 2]] : null;
    if (mouth) for (const [x, up, w, h] of mouth) p.rect(cx + x, base - up, w, h, "k"); // Schrei oder gerader Strich
    else for (let x = -6; x < 7; x++) p.rect(cx + x, base - 9 + (x % 3 === 0 ? 1 : 0) - (Math.abs(x) > 4 ? 1 : 0), 1, 3, "k");
  }
  return p.outline().shadow(cx, base, 16, 2).rows;
}
function paintBush(variant, bare = false) { // bare = abgepflückt
  const p = new Painter(22, 20, variant + 40), green = ["j", "l", "d", "D"];
  if (variant === 4) { // Dornbusch
    for (const [x, y] of [[2, 6], [6, 2], [11, 4], [15, 2], [19, 7], [9, 8]]) { p.limb(11, 17, x, y, 2, 1, ["T", "U", "U"]); p.put(x - 1, y + 3, "T"); p.put(x + 2, y + 5, "T"); }
    if (!bare) for (const [x, y] of [[6, 7], [13, 6], [16, 9]]) { p.put(x, y, "8"); p.put(x, y + 1, "R"); }
  } else if (variant === 5) { // hohes Gras
    for (let i = 0; i < 26; i++) { const x = 4 + mix(i, 5, 1) * 14, h = 7 + mix(i, 5, 2) * 9, lean = (x - 11) * 0.45; p.line(x, 17, x + lean, 17 - h, green[i % 3]); if (i % 5 === 0) p.put(x + lean, 16 - h, "y"); }
  } else if (variant === 6) { // großer Farn
    for (const [x, y] of [[1, 8], [4, 4], [10, 2], [17, 4], [20, 9], [2, 13], [19, 14]]) for (let i = 0; i <= 12; i++) {
      const t = i / 12, px = 11 + (x - 11) * t, py = 16 + (y - 16) * t - Math.sin(t * 3) * 2;
      p.put(px, py, "l"); if (i % 2) { p.put(px - 1, py + 1, "d"); p.put(px + 1, py - 1, "j"); }
    }
  } else {
    const [a, b] = [[[8, 12, 5, 4], [14, 11, 5, 5]], [[7, 12, 5, 4], [15, 12, 5, 4]], [[11, 10, 7, 6]], [[8, 11, 6, 5], [15, 13, 4, 3]], 0, 0, 0, [[7, 13, 4, 3], [13, 11, 6, 5]]][variant];
    p.foliage(...a, green); if (b) p.foliage(...b, green);
    const dots = { 1: "8", 2: "z", 3: "w", 7: "k" }[variant];
    if (dots && !bare) for (let i = 0; i < 9; i++) { const x = Math.round(4 + mix(i, variant, 1) * 14), y = Math.round(7 + mix(i, variant, 2) * 8); if (p.rows[y][x] !== ".") { p.put(x, y, dots); if (variant === 3) p.put(x + 1, y, "z"); } }
  }
  return p.outline().shadow(11, 17, 9, 2).rows;
}
const LOG_VARIANTS = 3, DEAD_VARIANTS = 4;
function paintLog(variant) { // umgestürzter Stamm mit Moos
  const p = new Painter(30, 18, variant + 60), w = variant === 2 ? 20 : 25;
  p.rect(2, 6, w, 8, (x, y) => y === 0 ? "t" : mix(x >> 2, y, variant) < 0.25 ? "U" : y > 5 ? "U" : "T");
  for (let y = -4; y <= 4; y++) for (let x = -2; x <= 2; x++) { const d = Math.hypot(x / 2.4, y / 4.3); if (d <= 1) p.put(w + 1 + x, 10 + y, variant === 1 && d < 0.6 ? "k" : d > 0.75 ? "T" : d > 0.4 ? "Y" : "y"); }
  for (let i = 0; i < 16; i++) p.put(3 + mix(i, variant, 1) * (w - 4), 5 + mix(i, variant, 2) * 3.4, i % 3 ? "m" : "j");
  if (variant !== 1) { p.limb(9, 7, 5, 2, 2, 1, ["t", "T", "U"]); p.rect(13, 3, 3, 2, "8"); p.put(14, 3, "w"); p.rect(14, 5, 1, 2, "e"); }
  return p.outline().shadow(14, 15, 13, 2).rows;
}
function paintDeadTree(variant) { // kahler toter Baum
  const p = new Painter(36, 48, variant + 70), bark = ["5", "6", "X"], limb = (...a) => p.limb(...a, bark), r = n => (mix(variant, n, 71) - 0.5) * 6;
  limb(18, 45, 18 + r(1), 26, 7, 4); limb(14, 42, 10, 45, 2, 1); limb(21, 42, 26, 45, 2, 1);
  if (variant === 3) { for (const [x, y] of [[15, 24], [17, 20], [19, 23], [20, 18]]) p.rect(x, y, 1, 6, "5"); limb(18, 33, 27, 27, 2, 1); }
  else for (const [x, y] of [[6, 14], [13, 5], [22, 4], [30, 12], [27, 22]]) { const ex = x + r(x), ey = y + r(y); limb(18 + r(1), 28, ex, ey, 3, 1); limb((18 + ex) / 2 + 1, (28 + ey) / 2, ex + 4, ey + 5, 1, 1); }
  if (variant === 1) { // eine kleine Puppe hängt am Ast
    p.rect(25, 11, 1, 8, "Y"); p.rect(23, 19, 5, 4, "e"); p.rect(23, 18, 5, 1, "i"); p.put(24, 20, "k"); p.put(26, 20, "k");
    p.rect(24, 23, 3, 4, "r"); p.put(23, 24, "r"); p.put(27, 24, "R"); p.put(24, 27, "e"); p.put(26, 27, "E");
  }
  if (variant === 2) { p.rect(16, 32, 4, 5, "k"); p.put(16, 33, "z"); p.put(19, 33, "z"); } // etwas schaut heraus
  return p.outline().shadow(18, 45, 11, 2).rows;
}
function paintLantern() {
  const p = new Painter(16, 30);
  p.rect(7, 10, 2, 19, x => x ? "T" : "t");
  p.rect(5, 1, 6, 2, "Q"); p.rect(4, 3, 8, 7, "W"); p.rect(5, 4, 6, 5, (x, y) => x > 1 && x < 4 && y > 0 ? "z" : "Z");
  p.put(7, 5, "w"); p.put(8, 5, "w");
  return p.outline().shadow(8, 28, 5, 1).rows;
}
function paintFence(n, e, s, w, variant) { // verbindet sich mit den Nachbarn
  const p = new Painter(16, 24, variant);
  const upright = !e && !w, top = upright ? 11 : 7; // senkrecht: kurze Pfosten, damit die Lücken sichtbar bleiben
  const wood = (x, y) => y % 3 === 2 ? "U" : (x + y * 2) % 7 === 0 ? "T" : "t";
  if (n && upright) p.rect(7, 8, 2, 3, x => x ? "U" : "T");
  if (s) p.rect(7, 20, 2, 4, x => x ? "U" : "T");
  for (const y of [11, 16]) {
    if (w) p.rect(0, y, 8, 3, wood);
    if (e && !(variant === 2 && y === 11)) p.rect(8, y, 8, 3, (x, j) => wood(x + 8, j));
  }
  p.rect(6, top, 4, 20 - top, x => x === 0 ? "t" : x === 3 ? "U" : "T");
  p.rect(6, top, 4, 2, (x, y) => y ? "t" : "y");
  if (variant === 1) { p.put(6, top + 2, "m"); p.put(7, top + 1, "m"); p.put(7, top + 2, "m"); p.put(6, top + 3, "m"); }
  return p.outline().shadow(8, 21, 6, 1).rows;
}
function paintGrave() {
  const p = new Painter(16, 20);
  p.rect(4, 3, 8, 14, x => x < 2 ? "q" : x > 5 ? "W" : "Q"); p.rect(5, 2, 6, 1, "q");
  p.rect(7, 5, 2, 6, "k"); p.rect(6, 6, 4, 2, "k"); p.rect(4, 14, 3, 3, "m"); p.put(5, 13, "m");
  return p.outline().shadow(8, 17, 7, 2).rows;
}
function paintBarrel() {
  const p = new Painter(16, 20);
  p.rect(3, 4, 10, 13, x => x % 3 === 2 ? "U" : x > 6 ? "T" : "t"); p.rect(2, 7, 12, 7, x => x % 3 === 0 ? "U" : x > 7 ? "T" : "t");
  p.rect(4, 2, 8, 2, "T"); p.rect(2, 7, 12, 1, "Q"); p.rect(2, 13, 12, 1, "Q");
  return p.outline().shadow(8, 17, 7, 2).rows;
}
function paintDummy() { // Übungspuppe aus Stroh
  const p = new Painter(22, 30, 4), oval = (cx, cy, rx, ry, key) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2 <= 1) p.put(cx + x, cy + y, key(x, y)); };
  p.rect(10, 20, 3, 8, i => "tTU"[i]);
  p.rect(2, 13, 18, 2, (i, j) => j ? "U" : "T");
  for (const x of [1, 18]) p.rect(x, 12, 3, 4, (i, j) => (i + j) % 2 ? "y" : "Y");
  oval(11, 17, 5, 5, (x, y) => mix(x + 9, y + 9, 5) < 0.25 ? "T" : x > 2 || y > 3 ? "Y" : "y");
  p.rect(6, 17, 11, 1, "8"); p.rect(10, 13, 3, 1, "T");
  oval(11, 7, 5, 5, (x, y) => x > 2 || y > 3 ? "E" : "e");
  for (const x of [8, 12]) for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) p.put(x + dx, 5 + dy, "k");
  p.rect(9, 10, 5, 1, "R"); p.rect(9, 1, 1, 2, "y"); p.rect(12, 0, 1, 3, "Y"); p.rect(14, 1, 1, 2, "y");
  return p.outline().shadow(11, 28, 7, 1).rows;
}
function paintHay() {
  const p = new Painter(18, 18);
  p.rect(1, 4, 16, 12, (x, y) => x === 4 || x === 11 ? "T" : mix(x, y, 3) < 0.3 || y > 9 ? "Y" : "y");
  for (let x = 2; x < 16; x += 3) p.put(x, 3, "y");
  return p.outline().shadow(9, 16, 8, 1).rows;
}
// Größere Felsen bestehen aus mehreren Brocken: [x, y, Breite, Höhe], von hinten nach vorne
const ROCK_SIZE = [[1, 1], [2, 1], [3, 2]]; // belegte Kacheln: Breite, Höhe
const ROCK_LUMPS = [
  [[1, 1, 15, 12]],
  [[13, 1, 20, 16], [1, 5, 18, 15], [22, 11, 11, 9]],
  [[14, 0, 26, 26], [1, 8, 23, 25], [29, 12, 20, 21], [15, 20, 18, 15]],
];
const ROCK_VARIANTS = 6, ORE_VARIANTS = 4;
const ORE_SHARE = [0.2, 0.45, 0.72, 1]; // vier Stufen: erst fast nur Stein, am Ende reines Erz
function paintRock(size, variant) {
  const lumps = ROCK_LUMPS[size], width = Math.max(...lumps.map(l => l[0] + l[2])) + 3, height = Math.max(...lumps.map(l => l[1] + l[3])) + 4;
  const p = new Painter(width, height), mirrored = variant % 3 === 2, moss = [0, 0.45, 0, 0.7, 0, 0.3][variant];
  lumps.forEach(([x, y, w, h], i) => p.stamp(paintBoulder(w, h, variant * 31 + size * 7 + i + 1, 0, moss), mirrored ? width - x - w - 2 : x, y));
  return p.shadow(width >> 1, height - 3, (width >> 1) - 1, 2).rows;
}
function paintOre(kind, stage, variant) {
  const p = new Painter(22, 20), salt = variant * 7 + kind.length;
  p.stamp(paintBoulder(18, 16, salt, ORE_SHARE[stage]), 1, 0);
  if (variant === 1) p.stamp(paintBoulder(9, 7, salt + 3, ORE_SHARE[stage]), 12, 10);
  if (variant === 3) p.stamp(paintBoulder(8, 7, salt + 5, ORE_SHARE[stage]), 0, 10);
  return p.shadow(11, 17, 10, 2).rows;
}
function paintStump(kind) {
  const p = new Painter(20, 15, kind.length), { bark, cut } = TREES[kind], w = kind === "aurgrey" ? 12 : 9, x = 10 - (w >> 1);
  p.limb(x + 1, 10, x - 2, 12, 3, 2, bark); p.limb(x + w - 1, 10, x + w + 2, 12, 3, 2, bark);
  p.rect(x, 4, w, 9, i => bark[i < w * 0.3 ? 0 : i < w * 0.7 ? 1 : 2]);
  for (let dy = -2; dy <= 2; dy++) for (let dx = -w; dx <= w; dx++) { // Schnittfläche mit Jahresringen
    const d = Math.hypot(dx / (w / 2 + 0.2), dy / 2.4);
    if (d <= 1) p.put(10 + dx, 4 + dy, d > 0.8 ? bark[0] : d > 0.55 || d <= 0.25 ? cut[1] : cut[0]);
  }
  if (kind === "greyred") for (const [dx, y, key] of [[2, 8, "8"], [2, 9, "8"], [5, 7, "7"], [5, 8, "8"], [5, 9, "8"], [5, 10, "9"]]) p.put(x + dx, y, key);
  return p.outline().shadow(10, 12, 9, 2).rows;
}
// Nachwachsende Bäume: Trieb am Stumpf, Setzling, junger Baum, halbhoher Baum
function paintSprout(kind) {
  const p = new Painter(20, 21, kind.length), { bark, leaves } = TREES[kind], stump = new Painter(20, 15);
  stump.rows = paintStump(kind); p.stamp(stump, 0, 6);
  p.limb(10, 9, 9, 4, 1, 1, bark); p.limb(10, 8, 13, 5, 1, 1, bark);
  for (const [x, y, n] of [[8, 3, 0], [9, 3, 1], [8, 4, 2], [7, 4, 1], [10, 2, 0], [13, 4, 0], [14, 4, 1], [13, 5, 2], [12, 4, 1]]) p.put(x, y, leaves[n]);
  return p.outline().rows;
}
function paintYoung(kind, s) { // s = Größe im Vergleich zum großen Baum
  const width = Math.round(36 * s) + 2, height = Math.round(48 * s) + 2, p = new Painter(width, height, kind.length + Math.round(s * 50));
  const { bark, leaves } = TREES[kind], x = width >> 1, y = height - 4, r = n => Math.max(3, Math.round(n * s));
  if (kind === "greyred") {
    p.limb(x, y, x - 1, y - 20 * s, 7 * s, 4 * s, bark);
    for (const [dx, dy] of [[-10, 30], [9, 34], [0, 38]]) { p.limb(x - 1, y - 18 * s, x + dx * s, y - dy * s, 3 * s, 1, bark); p.foliage(Math.round(x + dx * s), Math.round(y - dy * s), r(5), r(4), leaves); }
    p.line(x - 1, y - 16 * s, x, y - 2, "8");
  } else {
    p.limb(x, y, x, y - 26 * s, (kind === "aurgrey" ? 12 : 7) * s, 4 * s, bark);
    if (kind === "eldgrey") for (let i = 3; i < width - 3; i += 2) if (Math.abs(i - x) > 2) p.rect(i, Math.round(height * 0.3), 1, Math.round((6 + mix(i, 3, 9) * 12) * s), (a, b) => b % 4 ? "2" : "3");
    p.foliage(Math.round(x - 8 * s), Math.round(height * 0.38), r(7), r(5), leaves); p.foliage(Math.round(x + 8 * s), Math.round(height * 0.36), r(7), r(5), leaves);
    p.foliage(x, Math.round(height * 0.25), r(11), r(8), leaves);
  }
  return p.outline().shadow(x, height - 4, Math.round(13 * s), 2).rows;
}
function paintSapling(kind) {
  const p = new Painter(16, 20, kind.length + 5), { bark, leaves } = TREES[kind];
  p.limb(8, 17, 8, 9, 2, 1, bark); p.limb(8, 13, 12, 10, 1, 1, bark);
  p.foliage(7, 6, 4, 4, leaves); p.foliage(11, 9, 3, 2, leaves);
  return p.outline().shadow(8, 17, 4, 1).rows;
}

// Stationen, die man selbst aufstellt
function paintWorkbench() {
  const p = new Painter(24, 24);
  for (const x of [2, 18]) p.rect(x, 13, 4, 9, i => i === 0 ? "t" : i === 3 ? "U" : "T");
  p.rect(5, 17, 14, 2, (i, j) => j ? "U" : "T");
  p.rect(1, 7, 22, 6, (i, j) => j === 0 ? "y" : (i + j * 5) % 11 === 0 || j % 3 === 2 ? "T" : mix(i >> 2, j >> 1, 4) < 0.4 ? "Y" : "t");
  p.rect(1, 13, 22, 2, (i, j) => j ? "U" : "T");
  p.rect(3, 7, 7, 2, (i, j) => i < 2 ? "T" : j ? "Q" : "J"); // Säge
  for (let i = 4; i < 10; i += 2) p.put(i, 9, "Q");
  for (let i = 0; i < 6; i++) p.put(13 + i, 9 - (i >> 1), i < 4 ? "T" : "t"); // Hammer
  p.rect(17, 3, 3, 5, (i, j) => j < 2 ? "J" : i === 2 ? "W" : "Q"); p.rect(16, 5, 5, 2, "Q");
  return p.outline().shadow(12, 21, 11, 2).rows;
}
function paintFurnace(lit) {
  const p = new Painter(24, 31, 3);
  const stones = (x, y) => {
    const row = y >> 2, at = x + (row % 2) * 3;
    return y % 4 === 3 || at % 6 === 5 ? "W" : y % 4 === 0 ? "J" : mix(Math.floor(at / 6), row, 5) < 0.45 && x < 19 ? "q" : "Q";
  };
  p.rect(8, 1, 8, 8, stones); p.rect(7, 1, 10, 2, (i, j) => j ? "Q" : "J");
  p.poly([[2, 29], [2, 14], [5, 9], [9, 7], [15, 7], [19, 9], [22, 14], [22, 29]], stones);
  p.poly([[7, 28], [7, 21], [9, 18], [15, 18], [17, 21], [17, 28]], "k");
  if (lit) p.poly([[8, 28], [8, 23], [10, 21], [11, 23], [12, 19], [14, 22], [15, 21], [16, 24], [16, 28]], (x, y) => y > 25 ? "w" : y > 23 ? "z" : y > 21 ? "Z" : "r");
  else p.rect(9, 26, 6, 2, (i, j) => (i + j) % 3 ? "W" : "Q");
  p.rect(6, 28, 12, 1, "W");
  for (const [x, y] of [[3, 25], [4, 26], [3, 27], [4, 27], [5, 27], [20, 13], [19, 12], [8, 8]]) p.put(x, y, "m");
  return p.outline().shadow(12, 28, 12, 2).rows;
}
function paintResinKiln(lit) {
  const p = new Painter(24, 36, 6);
  p.poly([[3, 34], [4, 16], [7, 9], [17, 9], [20, 16], [21, 34]], (x, y) => {
    const row = y >> 2, at = x + (row % 2) * 2;
    return y % 4 === 3 || at % 5 === 4 ? "P" : mix(Math.floor(at / 5), row, 7) < 0.5 && x < 18 ? "o" : "O";
  });
  for (const y of [15, 31]) p.rect(3, y, 18, 2, (i, j) => j ? "6" : i % 5 === 2 ? "1" : "4"); // Bänder aus Eldgrey
  p.rect(5, 4, 14, 5, (i, j) => j === 0 ? "6" : i < 3 ? "5" : i > 10 ? "X" : "6"); // Kessel mit Harz
  p.rect(6, 3, 12, 2, (i, j) => (i * 3 + j) % 7 === 0 ? "z" : j ? "f" : "Z");
  for (const [x, n] of [[7, 6], [10, 3], [15, 8], [17, 4]]) { p.rect(x, 5, 1, n, "Z"); p.put(x, 5 + n, "z"); }
  p.poly([[8, 31], [8, 23], [10, 20], [14, 20], [16, 23], [16, 31]], "k");
  p.poly([[9, 31], [9, 26], [11, 24], [12, 21], [13, 24], [15, 26], [15, 31]], (x, y) => lit ? y > 28 ? "w" : y > 26 ? "z" : y > 24 ? "Z" : "r" : y > 28 ? "f" : "k");
  return p.outline().shadow(12, 33, 11, 2).rows;
}
function paintAltar() {
  const p = new Painter(26, 32, 2);
  p.rect(5, 20, 16, 9, i => i < 2 ? "u" : i > 12 ? "X" : "v");
  p.rect(3, 27, 20, 3, (i, j) => j === 0 ? "u" : i > 15 ? "X" : "v");
  p.rect(2, 15, 22, 5, (i, j) => j === 0 ? "4" : j === 1 ? "u" : i > 17 ? "X" : "v");
  p.rect(10, 15, 6, 11, (i, j) => i === 0 || i === 5 ? "G" : i > 3 || (j > 8 && i % 2) ? "R" : "r"); // Tuch
  for (const [x, y] of [[12, 21], [13, 21], [11, 22], [14, 22], [12, 23], [13, 23]]) p.put(x, y, "g");
  for (const x of [4, 18]) for (const [dx, y] of [[0, 17], [1, 18], [2, 17], [3, 18]]) p.put(x + dx, y, "G"); // Runen
  for (const x of [4, 20]) { p.rect(x, 10, 2, 5, i => i ? "E" : "w"); p.put(x, 9, "Z"); p.put(x, 8, "z"); p.put(x + 1, 9, "z"); } // Kerzen
  p.poly([[13, 1], [16.5, 6], [15, 11], [13, 13], [11, 11], [9.5, 6]], (x, y) => x < 12 ? (y < 6 ? "w" : "g") : x < 14 ? (y < 8 ? "g" : "G") : "f"); // schwebender Seelenstein
  p.rect(12, 6, 2, 2, "8"); p.put(12, 6, "7");
  return p.outline().shadow(13, 29, 12, 2).rows;
}

// Gebäude am Stück gemalt: Dach mit Schindeln, Fachwerk oder Bretter, Fenster, Tür
function paintBuilding({ tilesWide, tilesHigh, door, windows, barn, sign }) {
  const width = tilesWide * TILE + 8, height = tilesHigh * TILE + 12, wallHeight = 25;
  const p = new Painter(width, height, tilesWide), wallTop = height - 1 - wallHeight;
  const doorX = 4 + door * TILE + 8;
  p.rect(5, wallTop, width - 10, wallHeight, (x, y) => {
    if (y > wallHeight - 5) return (x + (y > wallHeight - 3 ? 3 : 0)) % 7 === 0 ? "W" : mix(x >> 2, y >> 1, 4) < 0.4 ? "q" : "Q";
    if (y < 6) return barn ? "V" : "T";
    if (barn) return x % 6 === 5 ? "V" : mix(Math.floor(x / 6), y >> 3, 8) < 0.4 ? "A" : "a";
    if (x < 3 || x > width - 14 || x % 24 < 2) return x % 2 ? "T" : "t";
    return mix(x, y, 6) < 0.12 || y < 8 ? "E" : "e";
  });
  for (const at of windows) {
    const x = 4 + at * TILE + 2, y = wallTop + 8;
    p.rect(x - 2, y - 1, 15, 11, "T"); p.rect(x + 1, y, 9, 8, (i, j) => i === 4 || j === 3 ? "U" : i + j < 5 ? "z" : "Z");
    p.rect(x - 2, y, 2, 8, "U"); p.rect(x + 11, y, 2, 8, "U"); p.rect(x - 2, y + 9, 15, 2, "U");
  }
  if (barn) { // großes Tor, einen Spalt offen
    p.rect(doorX - 13, wallTop + 6, 26, 19, "k");
    for (const side of [0, 1]) p.rect(doorX - 12 + side * 14, wallTop + 7, 10, 17, (x, y) =>
      x === 0 || x === 9 || y < 2 || y > 14 || Math.abs((side ? 9 - x : x) * 1.6 - y) < 1.5 ? "E" : "A");
  } else {
    p.rect(doorX - 7, wallTop + 6, 14, 19, "U");
    p.rect(doorX - 5, wallTop + 8, 10, 17, (x, y) => (y < 2 && (x === 0 || x === 9)) ? "U" : x % 3 === 2 ? "U" : y === 5 || y === 12 ? "W" : x < 5 ? "t" : "T");
    p.put(doorX + 3, wallTop + 17, "z"); p.put(doorX + 3, wallTop + 18, "Z");
  }
  if (sign !== undefined) { // Wirtshausschild mit Krug
    const x = 4 + sign * TILE + 1, y = wallTop + 7;
    p.rect(x, y, 14, 12, "t"); p.frame(x, y, 14, 12, "U");
    p.rect(x + 3, y + 4, 6, 6, "Z"); p.rect(x + 3, y + 2, 6, 2, "w"); p.frame(x + 8, y + 4, 3, 4, "Z");
  }
  if (!barn) { // Schornstein
    const x = width - 26;
    p.rect(x, 1, 10, 16, (i, j) => j < 2 ? "q" : j % 4 === 3 || (i + (j >> 2) * 3) % 6 === 0 ? "W" : "Q");
  }
  const roofTop = 9, roofHeight = wallTop + 4 - roofTop;
  for (let y = 0; y < roofHeight; y++) {
    const inset = Math.round((1 - y / roofHeight) * 7), row = Math.floor(y / 5), line = y % 5;
    for (let x = 1 + inset; x < width - 1 - inset; x++) {
      const column = Math.floor((x + (row % 2) * 4) / 8), gap = (x + (row % 2) * 4) % 8 === 0;
      const tone = mix(column, row, tilesWide + 3);
      let key = line === 4 || (gap && line > 0) ? "P" : tone < 0.3 ? "O" : tone > 0.93 ? "P" : line === 0 && tone > 0.55 ? "E" : "o";
      if (key === "E") key = barn ? "O" : "o";
      if (mix(x >> 2, y >> 1, 12) < 0.09 && y > roofHeight * 0.45) key = "m";
      if (y < 2) key = "O";
      p.put(x, roofTop + y, key);
    }
  }
  return p.outline().rows;
}
