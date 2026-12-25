// RUINEN: acht Bauarten, dazu alles, was darin herumsteht
// wood = Holztöne, stone = Steintöne der Gegend, mark = Spuren an den Wänden, floor = fünf Stufen für den Boden
const RUIN_KINDS = [
  { id: "lindrel", name: "Lindrel", zone: 0, wooden: true, marks: ["#5c7c44", "#3e5c34"], floor: ["#1e1618", "#38281f", "#4c3628", "#5c4432", "#7a5a40"] },
  { id: "moosstein", name: "Moosstein", zone: 0, marks: ["#6a9050", "#44683a"], floor: ["#20262a", "#3c4444", "#4c5652", "#5c6660", "#7c8878"] },
  { id: "eldgrey", name: "Eldgrey", zone: 1, wooden: true, marks: ["#c8d0d8", "#97a2b0"], floor: ["#1e1e26", "#3a3a44", "#4e4c56", "#605e68", "#827e8a"] },
  { id: "greystein", name: "Greystein", zone: 1, marks: ["#c8d0d8", "#2c303c"], floor: ["#1c202a", "#383e4c", "#4a5060", "#5a6072", "#8088a0"] },
  { id: "greyred", name: "Greyred", zone: 2, wooden: true, marks: ["#c8323f", "#7c1a2c"], floor: ["#1e1018", "#3c222a", "#50303a", "#623e46", "#8a5458"] },
  { id: "blutstein", name: "Blutstein", zone: 2, marks: ["#c8323f", "#8c1f34"], floor: ["#200e16", "#3e222c", "#50303a", "#623e48", "#90525a"] },
  { id: "aurgrey", name: "Aurgrey", zone: 3, wooden: true, marks: ["#e0a834", "#a87020"], floor: ["#14101c", "#2a2436", "#3a3248", "#4a405a", "#a87020"] },
  { id: "aurstein", name: "Aurstein", zone: 3, marks: ["#ffd34c", "#a87020"], floor: ["#14101a", "#2c2636", "#3c3448", "#4c4458", "#c08a30"] },
];
const RUIN_WOOD = [{ M: "#9a7450", c: "#76553a", C: "#573c2c", p: "#352520" }, { M: "#b4b0bc", c: "#84808c", C: "#605c6a", p: "#3c3a48" }, { M: "#a87270", c: "#7c4a50", C: "#5c323c", p: "#341a26" }, { M: "#6e6480", c: "#4c4258", C: "#352e42", p: "#1f1a28" }];
const RUIN_STONE = [{ J: "#a8b2a0", q: "#7e887a", Q: "#5e685e", W: "#3a4442" }, { J: "#c0c6d4", q: "#8c92a4", Q: "#666c7e", W: "#404656" }, { J: "#b27a74", q: "#80525a", Q: "#5e3844", W: "#3a1e2c" }, { J: "#8a7f9c", q: "#5a516c", Q: "#403850", W: "#262032" }];
function finishKind(kind) {
  kind.colors = { ...COLORS, ...RUIN_WOOD[kind.zone], ...RUIN_STONE[kind.zone], m: kind.marks[0], d: kind.marks[1], r: COLORS.r, R: COLORS.R };
  kind.pixels = kind.floor.map(hex => { const v = parseInt(hex.slice(1), 16); return (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; });
  return kind;
}
RUIN_KINDS.forEach(finishKind);

// Einrichtung. Holzfarben: M c C p, Steinfarben: J q Q W, Spuren: m d
const board = (x, y) => y === 0 ? "M" : (x * 3 + y * 5) % 11 === 0 ? "p" : mix(x >> 2, y >> 1, 3) < 0.4 ? "C" : "c";
const brick = (x, y) => y % 4 === 3 || (x + (y >> 2) % 2 * 3) % 6 === 5 ? "W" : y % 4 === 0 ? "J" : mix(Math.floor((x + (y >> 2) % 2 * 3) / 6), y >> 2, 5) < 0.5 ? "q" : "Q";
const RUIN_ART = {
  table() { // zerbrochener Tisch mit Teller und Kerzenstumpf
    const p = new Painter(20, 18);
    p.rect(2, 9, 3, 7, x => x ? "C" : "c"); p.rect(15, 11, 3, 5, x => x ? "p" : "C"); p.rect(1, 5, 12, 5, board); p.rect(13, 6, 6, 5, board);
    p.rect(13, 5, 1, 6, "p"); p.rect(1, 10, 12, 1, "p"); p.rect(13, 11, 6, 1, "p"); p.rect(4, 5, 4, 2, (x, y) => y ? "E" : "e"); p.rect(15, 3, 2, 4, x => x ? "E" : "w");
    return p.outline().shadow(10, 15, 9, 2).rows;
  },
  chair() {
    const p = new Painter(13, 17);
    p.rect(3, 1, 7, 7, (x, y) => x === 0 || x === 6 || y === 0 || y === 3 ? "c" : "."); p.rect(3, 8, 7, 3, board); p.rect(3, 11, 2, 4, "C"); p.rect(8, 11, 2, 3, "p");
    return p.outline().shadow(6, 14, 5, 1).rows;
  },
  bed() {
    const p = new Painter(16, 27);
    p.rect(1, 2, 14, 22, (x, y) => x === 0 || x === 13 ? "c" : y < 2 ? "M" : "C"); p.rect(2, 4, 12, 18, "e");
    p.rect(3, 5, 10, 4, (x, y) => y === 3 ? "E" : "w"); p.rect(2, 11, 12, 11, (x, y) => (x + y) % 6 === 0 ? "R" : y === 0 ? "S" : "O"); p.rect(6, 13, 5, 5, (x, y) => mix(x, y, 4) < 0.6 ? "R" : "O"); p.rect(1, 22, 14, 3, board);
    return p.outline().shadow(8, 25, 7, 1).rows;
  },
  shelf(variant) {
    const p = new Painter(18, 28, variant), books = ["r", "B", "Y", "O", "l", "4", "E"];
    p.rect(1, 1, 16, 24, (x, y) => x === 0 || x === 15 || y === 0 ? "c" : "k"); for (const y of [8, 16, 24]) p.rect(1, y, 16, 2, (x, j) => j ? "p" : "M");
    for (let row = 0; row < 3; row++) for (let x = 3; x < 15; x++) { const r = mix(x, row, variant + 6); if (r < 0.22) continue; const h = 4 + Math.floor(r * 3); p.rect(x, 8 + row * 8 - h, 1, h, books[Math.floor(r * 97) % books.length]); }
    if (variant % 2) { p.rect(4, 13, 3, 3, "2"); p.rect(11, 5, 3, 3, "m"); p.rect(4, 12, 3, 1, "C"); }
    return p.outline().shadow(9, 25, 8, 1).rows;
  },
  hearth() {
    const p = new Painter(22, 27);
    p.rect(2, 3, 18, 21, brick); p.rect(1, 8, 20, 3, (x, y) => y === 0 ? "J" : y === 1 ? "q" : "W"); p.rect(6, 13, 10, 11, "k"); p.rect(7, 12, 8, 1, "k");
    p.rect(7, 21, 8, 3, (x, y) => (x + y) % 3 ? "W" : "Q"); p.rect(8, 20, 6, 1, (x) => x % 2 ? "p" : "C"); p.rect(4, 5, 3, 3, "E"); p.rect(14, 4, 2, 4, "e");
    return p.outline().shadow(11, 24, 10, 1).rows;
  },
  crate() {
    const p = new Painter(16, 17);
    p.rect(1, 2, 14, 5, board); p.rect(1, 7, 14, 8, (x, y) => x === 0 || x === 13 || y === 0 || y === 7 ? "c" : Math.abs(x - 1 - y * 1.6) < 1.4 ? "M" : y % 3 === 2 ? "p" : "C");
    return p.outline().shadow(8, 15, 7, 1).rows;
  },
  urn(variant) {
    const p = new Painter(12, 16), tall = variant % 2;
    for (let y = 0; y < 10; y++) { const w = [2, 3, 4, 4, 4, 4, 4, 3, 3, 2][y] + (tall && y < 6 ? -1 : 0); p.rect(6 - w, 4 + y, w * 2, 1, x => x < w * 0.7 ? "e" : x < w * 1.4 ? "E" : "T"); }
    p.rect(4, 1 + (tall ? 0 : 1), 4, 3, x => x < 2 ? "e" : "E"); p.rect(3, 1 + (tall ? 0 : 1), 6, 1, "e"); p.rect(3, 8, 6, 1, "m"); if (variant > 1) p.line(5, 5, 7, 10, "k");
    return p.outline().shadow(6, 14, 5, 1).rows;
  },
  barrel: () => paintBarrel(),
  sack() {
    const p = new Painter(15, 15);
    for (const [cx, cy, r] of [[5, 9, 4], [10, 10, 4], [7, 5, 3]]) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.hypot(x, y) <= r + 0.3) p.put(cx + x, cy + y, x < 0 && y < 1 ? "e" : x > 1 || y > 2 ? "T" : "E");
    p.put(7, 1, "Y"); p.put(8, 1, "y"); p.rect(6, 2, 3, 1, "U");
    return p.outline().shadow(7, 13, 6, 1).rows;
  },
  chest() {
    const p = new Painter(18, 17);
    p.rect(1, 2, 16, 6, (x, y) => y === 0 ? "M" : x === 2 || x === 13 ? "Z" : y === 5 ? "p" : "c"); p.rect(1, 8, 16, 7, (x, y) => x === 2 || x === 13 ? "Y" : y === 6 ? "p" : (x + y * 2) % 7 === 0 ? "p" : "C");
    p.rect(7, 6, 4, 4, (x, y) => y === 0 || x === 0 ? "z" : "Z"); p.rect(8, 8, 2, 1, "k");
    return p.outline().shadow(9, 15, 8, 1).rows;
  },
  chestOpen() {
    const p = new Painter(18, 21);
    p.rect(1, 1, 16, 5, (x, y) => y === 0 ? "M" : x === 2 || x === 13 ? "Z" : "c"); p.rect(2, 6, 14, 6, "k"); p.rect(1, 12, 16, 7, (x, y) => x === 2 || x === 13 ? "Y" : y === 6 ? "p" : y === 0 ? "M" : "C");
    return p.outline().shadow(9, 19, 8, 1).rows;
  },
  grave(variant) {
    const p = new Painter(16, 21, variant);
    if (variant % 3 === 1) { p.rect(7, 2, 3, 15, x => x ? "C" : "c"); p.rect(3, 6, 11, 3, board); p.rect(6, 16, 5, 1, "m"); }
    else { p.rect(3, 4, 10, 13, brickless); p.rect(4, 3, 8, 1, "J"); p.rect(5, 2, 6, 1, "J"); p.rect(7, 6, 2, 6, "k"); p.rect(6, 7, 4, 2, "k"); if (variant % 3 === 2) p.line(4, 6, 10, 15, "k"); p.rect(3, 14, 3, 3, "m"); p.put(4, 13, "m"); }
    return p.outline().shadow(8, 18, 7, 2).rows;
  },
  well() {
    const p = new Painter(22, 28);
    for (const x of [2, 18]) p.rect(x, 4, 2, 16, i => i ? "p" : "c"); p.rect(1, 2, 20, 3, board); p.rect(10, 5, 1, 6, "Y"); p.rect(8, 11, 5, 4, (x, y) => y === 0 ? "k" : x === 0 ? "c" : "C");
    for (let y = -4; y <= 4; y++) for (let x = -9; x <= 9; x++) if ((x / 9.4) ** 2 + (y / 4.4) ** 2 <= 1) p.put(11 + x, 17 + y, (x / 7.2) ** 2 + (y / 2.9) ** 2 <= 1 ? "k" : "J");
    p.rect(2, 18, 18, 7, (x, y) => (x / 9 - 1) ** 2 + ((y - 1) / 6) ** 2 <= 1.05 && p.rows[18 + y][2 + x] !== "k" ? brick(x, y) : "."); p.rect(8, 11, 5, 4, (x, y) => y === 0 ? "k" : x === 0 ? "c" : "C");
    return p.outline().shadow(11, 25, 9, 2).rows;
  },
  altar() {
    const p = new Painter(24, 23);
    p.rect(4, 12, 16, 8, brick); p.rect(2, 8, 20, 4, (x, y) => y === 0 ? "J" : y === 3 ? "W" : "q"); p.rect(8, 8, 8, 5, (x, y) => mix(x, y, 9) < 0.75 - y * 0.12 ? "r" : "R"); p.rect(10, 13, 1, 4, "R"); p.rect(13, 13, 1, 3, "R");
    for (const [x, h] of [[3, 5], [6, 3], [18, 4], [20, 6]]) { p.rect(x, 8 - h, 2, h + 1, i => i ? "E" : "w"); p.put(x, 7 - h, "Z"); }
    return p.outline().shadow(12, 20, 10, 2).rows;
  },
  tablet() { // Steintafel mit Punkten und Strichen
    const p = new Painter(16, 25);
    p.rect(2, 3, 12, 19, brickless); p.rect(3, 2, 10, 1, "J"); p.rect(4, 5, 8, 13, "W");
    for (const [x, y, w] of [[5, 6, 1], [7, 6, 3], [5, 9, 3], [9, 9, 1], [5, 12, 1], [7, 12, 1], [9, 12, 2], [5, 15, 4], [10, 15, 1]]) p.rect(x, y, w, 1, "m");
    return p.outline().shadow(8, 22, 7, 2).rows;
  },
  statue(variant) { // verhüllte Gestalt
    const p = new Painter(18, 36, variant), lean = variant % 2 ? 1 : 0;
    p.rect(2, 28, 14, 5, brick); p.rect(3, 26, 12, 2, (x, y) => y ? "Q" : "J");
    p.poly([[5, 26], [4, 14], [6, 9], [12, 9], [14, 14], [13, 26]], (x) => x < 7 ? "J" : x < 10 ? "q" : x < 12 ? "Q" : "W"); for (const x of [6, 9, 12]) p.line(x, 14, x - 1, 25, "W");
    p.poly([[5 + lean, 10], [5 + lean, 5], [8 + lean, 2], [11 + lean, 3], [13 + lean, 7], [12 + lean, 11]], (x) => x < 7 ? "J" : x < 11 ? "q" : "Q"); p.rect(7 + lean, 5, 4, 5, "k");
    if (variant > 1) p.rect(3, 14, 4, 2, "J"); else p.rect(7, 14, 5, 3, (x, y) => y === 0 ? "J" : "Q"); p.rect(4, 22, 2, 4, "m");
    return p.outline().shadow(9, 33, 8, 1).rows;
  },
  cage() {
    const p = new Painter(18, 29);
    p.rect(6, 13, 6, 5, (x, y) => (y === 2 && (x === 1 || x === 4)) ? "k" : "e"); p.rect(7, 18, 4, 5, (x, y) => y % 2 ? "k" : "e"); p.rect(5, 23, 8, 2, "E");
    p.rect(2, 5, 14, 2, "Q"); p.rect(2, 25, 14, 2, "W"); p.rect(4, 3, 10, 2, "q"); for (const x of [2, 5, 9, 12, 15]) p.rect(x, 6, 1, 20, "Q"); p.rect(8, 0, 2, 3, "Q");
    return p.outline().shadow(9, 27, 8, 1).rows;
  },
  gallows() { // Balken, an dem ein leerer Käfig hängt
    const p = new Painter(26, 42);
    p.rect(3, 4, 3, 35, x => x === 0 ? "c" : x === 1 ? "C" : "p"); p.rect(1, 37, 8, 3, board); p.rect(3, 2, 20, 3, board); p.line(6, 10, 11, 5, "C"); p.line(6, 11, 12, 5, "p");
    p.rect(19, 5, 1, 6, "Q"); p.rect(15, 11, 9, 1, "q"); for (const x of [15, 17, 19, 21, 23]) p.rect(x, 12, 1, 10, "Q"); p.rect(15, 22, 9, 2, "W"); p.rect(18, 18, 3, 3, (x, y) => y === 1 && x !== 1 ? "k" : "e"); p.rect(18, 21, 3, 1, "E");
    return p.outline().shadow(7, 39, 6, 2).rows;
  },
  candles(variant) {
    const p = new Painter(14, 13);
    for (const [x, h] of [[[3, 5], [6, 7], [9, 4]], [[2, 4], [5, 6], [8, 5], [11, 3]]][variant % 2]) { p.rect(x, 11 - h, 2, h, i => i ? "E" : "w"); p.put(x, 10 - h, "k"); }
    p.rect(2, 11, 10, 1, "e");
    return p.outline().rows;
  },
  rubble(variant, wooden) {
    const p = new Painter(18, 16, variant);
    if (wooden) for (const [x0, y0, x1, y1] of [[2, 12, 15, 9], [3, 8, 14, 13], [5, 12, 10, 3], [8, 13, 16, 6]]) { p.limb(x0, y0, x1, y1, 3, 3, ["M", "c", "C"]); p.line(x0, y0 + 2, x1, y1 + 2, "p"); }
    else for (const [x, y, w, h] of [[1, 8, 6, 5], [9, 9, 7, 4], [5, 4, 7, 5], [4, 10, 8, 4], [11, 5, 4, 4]]) p.rect(x + (variant % 2), y, w, h, (i, j) => j === 0 ? "J" : i === w - 1 || j === h - 1 ? "W" : i < w / 2 ? "q" : "Q");
    for (let i = 0; i < 6; i++) p.put(3 + mix(i, variant, 1) * 12, 5 + mix(i, variant, 2) * 7, "m");
    return p.outline().shadow(9, 13, 8, 2).rows;
  },
  wheel() {
    const p = new Painter(18, 19);
    for (let y = 0; y < 17; y++) for (let x = 0; x < 17; x++) { const d = Math.hypot(x - 8, y - 8), a = Math.atan2(y - 8, x - 8); if (d < 8 && d > 5.6) p.put(x, y, d > 7 ? "c" : "C"); else if (d <= 5.6 && (Math.abs(Math.sin(a * 3 + 0.4)) < 0.24 || d < 2)) p.put(x, y, d < 2 ? "M" : "c"); }
    return p.outline().shadow(8, 16, 7, 1).rows;
  },
  stake(variant) {
    const p = new Painter(10, 27, variant), h = 17 + variant % 3 * 2;
    p.rect(3, 24 - h, 4, h, x => x === 0 ? "M" : x === 3 ? "p" : x === 1 ? "c" : "C"); p.rect(4, 22 - h, 2, 2, "c"); if (variant % 4 === 1) { p.rect(2, 21 - h, 6, 5, (x, y) => y === 2 && (x === 1 || x === 4) ? "k" : "e"); p.rect(3, 26 - h, 4, 1, "E"); }
    return p.outline().shadow(5, 24, 4, 1).rows;
  },
  pillar(variant) {
    const p = new Painter(16, 38, variant);
    p.rect(2, 30, 12, 5, (x, y) => y === 0 ? "J" : x < 4 ? "q" : x > 9 ? "W" : "Q"); p.rect(4, 7, 8, 23, (x, y) => y % 8 === 7 ? "W" : x === 0 ? "J" : x < 3 ? "q" : x < 6 ? "Q" : "W"); p.rect(2, 3, 12, 4, (x, y) => y === 0 ? "J" : x < 5 ? "q" : "Q");
    for (let i = 0; i < 8; i++) p.put(4 + mix(i, variant, 1) * 7, 12 + mix(i, variant, 2) * 20, i % 2 ? "m" : "d"); if (variant % 2) p.line(5, 12, 10, 22, "W");
    return p.outline().shadow(8, 35, 7, 1).rows;
  },
  post(variant) { // Holzpfosten
    const p = new Painter(12, 32, variant);
    p.rect(3, 4, 6, 25, (x, y) => x === 0 ? "M" : x > 3 ? "p" : (y + x) % 9 === 0 ? "p" : x === 1 ? "c" : "C"); p.rect(2, 2, 8, 3, board); for (let i = 0; i < 6; i++) p.put(3 + mix(i, variant, 1) * 5, 10 + mix(i, variant, 2) * 18, "m");
    return p.outline().shadow(6, 29, 5, 1).rows;
  },
  stump(variant, wooden) { // abgebrochene Säule
    const p = new Painter(16, 18, variant);
    if (wooden) p.rect(5, 5, 6, 10, (x, y) => y < 2 && x % 2 ? "." : x < 2 ? "c" : x > 3 ? "p" : "C");
    else { p.rect(2, 10, 12, 5, (x, y) => y === 0 ? "J" : x < 4 ? "q" : x > 9 ? "W" : "Q"); p.rect(4, 4, 8, 7, (x, y) => y < 1 + (x * 5 + variant) % 4 ? "." : x < 3 ? "q" : x < 6 ? "Q" : "W"); }
    return p.outline().shadow(8, 15, 7, 1).rows;
  },
  coffin(variant) {
    const p = new Painter(16, 26);
    p.poly([[4, 1], [12, 1], [15, 8], [12, 22], [4, 22], [1, 8]], (x, y) => x < 3 || y < 2 ? "M" : (x + 1) % 4 === 0 ? "p" : "c"); p.rect(7, 5, 2, 9, "Y"); p.rect(5, 8, 6, 2, "Y"); p.rect(4, 22, 8, 2, "p");
    if (variant % 2) { p.rect(3, 15, 9, 5, "k"); p.rect(5, 17, 1, 1, "w"); p.rect(8, 17, 1, 1, "w"); }
    return p.outline().shadow(8, 23, 7, 1).rows;
  },
  doll(variant) {
    const p = new Painter(13, 16), dress = ["r", "b", "l", "O"][variant % 4];
    p.rect(4, 1, 5, 5, "e"); p.rect(3, 0, 7, 2, variant % 2 ? "Y" : "i"); p.rect(3, 2, 1, 3, variant % 2 ? "Y" : "i"); p.rect(9, 2, 1, 3, variant % 2 ? "Y" : "i"); p.put(5, 3, "k"); p.put(7, 3, "k"); p.rect(5, 5, 3, 1, "R");
    p.poly([[4, 6], [9, 6], [11, 12], [2, 12]], (x) => x < 7 ? dress : dress === "O" ? "P" : dress === "l" ? "d" : dress === "b" ? "B" : "R"); p.rect(2, 7, 2, 3, "e"); p.rect(9, 7, 2, 3, "e"); p.rect(3, 12, 3, 2, "e"); p.rect(7, 12, 3, 2, "e");
    return p.outline().shadow(6, 14, 5, 1).rows;
  },
  stairs() { // Treppe nach unten
    const p = new Painter(18, 18);
    p.rect(1, 2, 16, 14, (x, y) => x === 0 || x === 15 || y === 0 ? "J" : x === 1 || x === 14 ? "Q" : "k"); for (let i = 0; i < 4; i++) p.rect(3, 13 - i * 3, 12, 2, (x, y) => y ? "W" : ["J", "q", "Q", "W"][i]);
    return p.outline().rows;
  },
  lever(variant) {
    const p = new Painter(14, 18), on = variant % 2;
    p.rect(2, 10, 10, 5, brick); p.line(7, 10, on ? 11 : 3, 3, "c"); p.line(8, 10, on ? 12 : 4, 3, "C"); p.rect(on ? 10 : 2, 1, 3, 3, "r"); p.put(on ? 10 : 2, 1, "7");
    return p.outline().shadow(7, 15, 6, 1).rows;
  },
};
function brickless(x, y) { return x < 2 ? "J" : x > 8 ? "W" : mix(x >> 1, y >> 1, 7) < 0.3 ? "Q" : "q"; }
// Flaches auf dem Boden
const RUIN_FLAT = {
  nest() { // Loch, aus dem später etwas kommt
    const p = new Painter(16, 14);
    for (let y = -5; y <= 5; y++) for (let x = -7; x <= 7; x++) { const d = Math.hypot(x / 7.2, y / 5.2) + (mix(x + 9, y + 9, 3) - 0.5) * 0.24; if (d < 1) p.put(8 + x, 7 + y, d > 0.8 ? "W" : d > 0.62 ? "X" : "k"); }
    for (const [x0, y0, x1, y1] of [[1, 3, 4, 5], [14, 2, 11, 5], [2, 12, 5, 9], [13, 12, 10, 9], [8, 0, 8, 3]]) p.line(x0, y0, x1, y1, "U");
    return p.rows;
  },
  bones: () => ["....ee........", "...eeee..e.e..", ".e.kekE.eEeEe.", "..eeee.EeEeEe.", "ee.kk..e.eEe..", "E.eeeeee..Ee..", "..E....Eee....", "....ee...E...."].map(r => r.padEnd(14, ".")),
  skeleton: () => ["......eee.....", ".....eeeee....", ".....ekekE....", "......eeE.....", "...e...e..e...", "..eEeeeeeeEe..", ".e..EeeeE...e.", ".E..eEEEe...E.", "....EeeeE.....", ".....eEe......", "....eEEEe.....", "...eE...Ee....", "...e.....e....", "..eE.....Ee..."],
  web: () => { const p = new Painter(16, 16); for (let i = 0; i < 5; i++) { const a = i * Math.PI / 8; p.line(0, 0, Math.cos(a) * 15, Math.sin(a) * 15, "2"); } for (const r of [5, 9, 13]) for (let a = 0; a < 1.58; a += 0.06) p.put(Math.cos(a) * (r - Math.abs(Math.sin(a * 4)) * 1.4), Math.sin(a) * (r - Math.abs(Math.sin(a * 4)) * 1.4), "3"); return p.rows; },
  plate: () => { const p = new Painter(14, 12); p.rect(0, 0, 14, 12, (x, y) => x === 0 || y === 0 ? "J" : x === 13 || y === 11 ? "W" : x === 1 || y === 1 || x === 12 || y === 10 ? "Q" : "q"); p.rect(5, 4, 4, 4, "m"); return p.rows; },
};
function paintSigil() { // Zeichen, auf dem der Hüter der Ruine wartet
  const p = new Painter(44, 32), ring = (rx, ry, key) => { for (let a = 0; a < 6.3; a += 0.02) p.put(22 + Math.cos(a) * rx, 16 + Math.sin(a) * ry, key); };
  ring(21, 14.5, "d"); ring(20, 13.8, "m"); ring(14, 9.6, "d");
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 0.8 - Math.PI / 2, b = a + Math.PI * 0.8; p.line(22 + Math.cos(a) * 14, 16 + Math.sin(a) * 9.6, 22 + Math.cos(b) * 14, 16 + Math.sin(b) * 9.6, i % 2 ? "m" : "d"); }
  for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; p.rect(21 + Math.cos(a) * 17, 15 + Math.sin(a) * 11.8, 2, 1, "m"); }
  return p.rows;
}
const ruinImages = new Map();
function ruinImage(name, kind, variant = 0) {
  const key = name + kind + "," + variant;
  let image = ruinImages.get(key);
  if (!image) {
    const { colors, wooden } = RUIN_KINDS[kind], art = name === "sigil" ? paintSigil() : (RUIN_ART[name] ?? RUIN_FLAT[name])(variant, wooden);
    ruinImages.set(key, image = toImage(art, { colors }));
  }
  return image;
}

// Mauern als kleines Höhenrelief: jede Reihe Steine und jedes Brett ist anders hoch abgebrochen
const RUIN_HIGH = 24, WALLS = "#%:D"; // Buchstaben, die sich zu einer Mauer verbinden
function paintRuinRow(plan, row, kind, salt) {
  const { wooden, marks } = RUIN_KINDS[kind], line = plan[row], p = new Painter(line.length * TILE + 2, TILE + RUIN_HIGH + 2, salt), at = (x, y) => plan[y]?.[x] ?? " ";
  const thick = wooden ? 5 : 3, base = wooden ? { "#": 14, "%": 7, ":": 1 } : { "#": 3.4, "%": 1.8, ":": 0.45 }, covered = [];
  const height = (px, py) => { // Höhe über dem Boden an dieser Stelle der Reihe
    const x = Math.floor(px / TILE), letter = at(x, row), i = px - x * TILE;
    if (!WALLS.includes(letter) || letter === " ") return 0;
    const joins = (dx, dy) => WALLS.includes(at(x + dx, row + dy)) || "Hh".includes(at(x + dx, row + dy));
    const west = joins(-1, 0), east = joins(1, 0), north = joins(0, -1), south = joins(0, 1), cx = i >= thick && i < TILE - thick, cy = py >= thick && py < TILE - thick;
    if (!((cx && cy) || (cy && ((i < thick && west) || (i >= TILE - thick && east))) || (cx && ((py < thick && north) || (py >= TILE - thick && south))))) return 0;
    if (letter === "D") { const front = west || east, along = front ? i : py; return along < 3 ? 20 : along > 12 ? front ? 20 : 5 : 0; }
    if (wooden) { const post = cx && cy && (north || south) && (west || east) && i > 4 && i < 11, plank = mix(px >> 2, (py >> 2) + row * 4, salt); return Math.max(0, Math.round(base[letter] + (post ? 4 : 0) + (plank - 0.5) * (letter === ":" ? 5 : 9))); }
    const block = mix(Math.floor((px + (row * 16 + py >> 3) % 2 * 4) / 8), row * 16 + py >> 3, salt);
    return Math.max(0, Math.min(5, Math.round(base[letter] + (block - 0.5) * 2.4))) * 4;
  };
  const span = line.length * TILE + 2, heights = new Uint8Array(span * TILE);
  for (let x = 0; x < line.length; x++) if (WALLS.includes(line[x])) for (let py = 0; py < TILE; py++) for (let i = 0; i < TILE; i++) heights[py * span + x * TILE + i + 1] = height(x * TILE + i, py);
  for (let py = 0; py < TILE; py++) for (let px = 0; px < line.length * TILE; px++) {
    const at = py * span + px + 1, h = heights[at];
    if (!h) continue;
    const next = py < TILE - 1 ? heights[at + span] : 0, wy = row * TILE + py, left = heights[at - 1], right = heights[at + 1];
    const spot = mix(px >> 1, (wy >> 1) + h, salt + 5), top = RUIN_HIGH + py - h;
    let tone = wooden ? ["c", "C"][(px >> 2) % 2] : (px + (wy >> 3) % 2 * 4) % 8 === 7 || wy % 8 === 7 ? "Q" : mix(px >> 3, wy >> 3, salt) < 0.35 ? "Q" : "q";
    if (left < h || (py > 0 ? heights[at - span] : h) < h) tone = wooden ? "M" : "J"; else if (left > h || right > h) tone = wooden ? "p" : "W";
    if (spot < (kind === 1 ? 0.2 : 0.08)) tone = spot < 0.03 ? "d" : "m";
    p.put(px + 1, top, tone);
    if (py === 0) covered.push([px + 1, top - 1]);
    for (let n = 1; n <= h - next; n++) { // Vorderseite
      const up = h - n, x = px, course = up >> 2;
      let face = wooden ? x % 4 === 3 ? "p" : up % 7 === 6 ? "p" : mix(x >> 2, up >> 2, salt) < 0.35 ? "C" : "c" : up % 4 === 0 || (x + course % 2 * 4) % 8 === 7 ? "W" : up % 4 === 3 ? "q" : mix((x + course % 2 * 4) >> 3, course, salt + row) < 0.5 ? "Q" : "q";
      const stain = mix(x, 3, salt + row);
      if (kind === 4 || kind === 5 ? stain < 0.1 && n < 3 + stain * 90 : kind >= 6 ? (x * 3 + course * 5 + row) % 23 === 0 : mix(x >> 1, up >> 1, salt + 8) < (kind === 1 ? 0.2 : 0.06)) face = n % 3 ? "m" : "d";
      if (up === 0) face = wooden ? "p" : "W";
      p.put(px + 1, top + n, face);
    }
  }
  for (let x = 0; x < line.length; x++) if (line[x] === "D" && (WALLS + "Hh").includes(at(x - 1, row)) && (WALLS + "Hh").includes(at(x + 1, row)) && at(x - 1, row) !== " ") // Sturz über der Tür
    p.rect(x * TILE - 1, RUIN_HIGH - 16, 20, 5, (i, j) => j === 0 ? wooden ? "M" : "J" : j === 4 ? wooden ? "p" : "W" : i % 7 === 6 ? wooden ? "C" : "Q" : wooden ? "c" : "q");
  p.outline();
  for (const [x, y] of covered) if (WALLS.includes(at(Math.floor((x - 1) / TILE), row - 1)) && p.rows[y]?.[x] === "k") p.rows[y][x] = "."; // die Mauer geht nach hinten weiter
  return p.rows;
}
