window.MUSTER ??= {};
(() => { const M = Muster, PAPIER = ["#7c6844", "#9c8658", "#b8a274", "#ccb88a", "#dccb9e"], INK = "#2a1a18", BLASS = "#6c5440", ROT = "#8c2a24";
  // schräg gestellt wirkt die Schrift wie von Hand geschrieben
  const HAND = Object.fromEntries(Object.entries(RINDE).map(([ch, { w, dots }]) => [ch, { w, dots: dots.map(([i, j]) => [i + (j < -4 ? 1 : j > 0 ? -1 : 0), j]) }]));
  const write = (t, x, y, c = INK, o = {}) => M.text(t, x, y, c, { font: HAND, wobble: 0.6, ...o });
  function sheet(x, y, w, h, s, torn = "rb") { const cut = (v, k, a) => (M.smooth(v / 5, s + k) - 0.5) * a + (M.smooth(v / 1.7, s + k + 9) - 0.5) * a * 0.5;
    const shape = (px, py) => px >= x + cut(py, 1, torn.includes("l") ? 6 : 1.4) && px < x + w + cut(py, 2, torn.includes("r") ? 6 : 1.4) && py >= y + cut(px, 3, torn.includes("t") ? 6 : 1.4) && py < y + h + cut(px, 4, torn.includes("b") ? 6 : 1.4);
    M.ctx.globalAlpha = 0.5; for (let py = y; py < y + h + 6; py++) for (let px = x; px < x + w + 6; px++) if (shape(px - 3, py - 4)) M.put(px, py, "#000"); M.ctx.globalAlpha = 1;
    const spots = Array.from({ length: 5 }, (_, n) => [x + M.hash(n, 1, s) * w, y + M.hash(n, 2, s) * h, 6 + M.hash(n, 3, s) * 14]);
    M.area(x - 5, y - 5, w + 10, h + 10, shape, PAPIER, (px, py) => { let v = 0.88 + (M.field(px / 16, py / 14, s) - 0.5) * 0.4 + (M.hash(px, py, s) - 0.5) * 0.12; const near = Math.min(px - x, x + w - px, py - y, y + h - py); if (near < 9) v -= (9 - near) * 0.045; for (const [cx, cy, r] of spots) { const d = Math.hypot(px - cx, py - cy) + (M.field(px / 4, py / 4, 3) - 0.5) * 4; if (d < r) v -= d > r - 1.6 ? 0.34 : 0.12; } return Math.max(0, Math.min(1, v)); });
    M.edge(x - 5, y - 5, w + 10, h + 10, shape, "#1a100c", [PAPIER[4], PAPIER[0]]); return shape; }
  const ring = (cx, cy, rx, ry, s, c = INK, gaps = 0.06) => { for (let turn = 0; turn < 2; turn++) for (let i = 0; i < 90; i++) { const a = i / 90 * 6.28, r = 1 + (M.smooth(i / 9, s + turn * 7) - 0.5) * 0.2; if (M.hash(i, s, turn) < (turn ? 0.45 : 1 - gaps)) M.put(Math.round(cx + Math.cos(a) * rx * r), Math.round(cy + Math.sin(a) * ry * r), c); } };
  const scribble = (points, c = INK) => { for (let n = 1; n < points.length; n++) M.line(...points[n - 1], ...points[n], c); };
  function eye(x, y) { ring(x, y, 9, 4, 5); ring(x, y, 3, 3, 8); M.rect(x - 1, y - 1, 2, 2, INK); for (let i = -3; i <= 3; i++) M.line(x + i * 3, y - 5 + Math.abs(i), x + i * 4, y - 8 + Math.abs(i), INK); }
  function tree(x, y, h = 26) { M.line(x, y, x + 1, y - h, INK); M.line(x + 3, y, x + 3, y - h, INK); for (let n = 0; n < 7; n++) { const by = y - 8 - n * 3, d = n % 2 ? 1 : -1; scribble([[x + 1, by], [x + 1 + d * 5, by - 4], [x + 1 + d * (7 + n % 3), by - 9 + n % 2]]); } M.put(x + 1, y - 7, ROT); M.put(x + 2, y - 7, ROT); }
  function pin(x, y) { M.rect(x, y, 3, 3, "#8c1f34"); M.put(x, y, "#e0505c"); M.put(x + 1, y + 3, "#74748a"); M.put(x + 2, y + 4, "#00000088"); }
  MUSTER.papier_inventar = async () => {
    newWorld(4711); furnish(); closePanel(); hero.x = start.x * 16; hero.y = start.y * 16; slots.fill(null); bot.give({ dornstecher: 1, kieselpicke: 1, lindrelholz: 24, fackel: 4, beere: 9 }); bot.steps(60); draw(); M.sheet("musterC"); RUCK.hide(); M.ctx.fillStyle = "#0a070cb0"; M.ctx.fillRect(0, 0, viewW, viewH);
    sheet(12, 26, 148, 222, 31, "rb"); sheet(6, 20, 150, 222, 17, "rt"); for (let y = 30; y < 236; y += 9) { M.rect(9, y, 3, 3, "#1a100c"); M.put(9, y, "#4c4c5c"); M.line(4, y + 1, 9, y + 1, "#8c8c98"); }
    write("Was ich noch habe", 22, 43); M.line(21, 45, 104, 44, INK); M.line(24, 47, 96, 46, BLASS); eye(134, 38);
    const ids = ["stick", "kohle", "zahn", "fetzen", HERE.erz[0], "pebble", "knochen", "samen", "mushroom", "braten"], counts = [11, 6, 7, 3, 5, 14, 2, 3, 2, 1];
    for (let n = 0; n < 20; n++) { const c = n % 4, r = Math.floor(n / 4), x = 34 + c * 34 + Math.round((M.hash(n, 1) - 0.5) * 3), y = 66 + r * 33 + Math.round((M.hash(n, 2) - 0.5) * 3); if (n < 10) { ring(x, y, 13, 11, n + 60, n === 4 ? ROT : INK); if (n === 4) ring(x, y, 15, 13, 99, ROT); M.ctx.globalAlpha = 0.28; M.rect(x - 6, y + 7, 13, 2, INK); M.ctx.globalAlpha = 1; M.image(await M.icon(ids[n]), x - 8, y - 9); if (counts[n] > 1) write(String(counts[n]), x + 9, y + 13); } else if (n < 14) ring(x, y, 12, 10, n + 60, BLASS, 0.35); }
    write("Mooskupfererz.", 22, 206, ROT); write("Muss in den Ofen.", 22, 218); write("Riecht nach Blut.", 22, 230, BLASS); tree(132, 230, 40); ring(104, 176, 15, 13, 4, "#8c6c44", 0.3); for (let i = 0; i < 9; i++) if (i % 5 < 4) M.line(74 + i * 3, 190, 74 + i * 3, 183, BLASS); else M.line(60 + i * 3, 189, 74 + i * 3, 184, BLASS);
    // aufgeklebter Streifen statt Leiste
    sheet(3, 254, 162, 26, 77, "lr"); const belt = ["dornstecher", "kieselpicke", "lindrelholz", "fackel", "beere"], bn = [1, 1, 24, 4, 9]; for (let n = 0; n < 5; n++) { const x = 20 + n * 27; if (n) M.line(x - 14, 257 + n % 2, x - 13, 276, BLASS); M.image(await M.icon(belt[n]), x - 9, 258); if (n === 0) ring(x, 266, 12, 10, 12, ROT); if (bn[n] > 1) write(String(bn[n]), x + 4, 276); } scribble([[148, 261], [158, 273]], INK); scribble([[149, 261], [159, 273]], INK); scribble([[158, 261], [148, 273]], INK); scribble([[159, 262], [149, 274]], INK); pin(7, 252); pin(157, 252);
  };
  MUSTER.papier_wirt = async () => {
    await RUCK.bram(); M.sheet("musterD"); RUCK.hide(); sheet(4, 172, 160, 106, 51, "tr"); 
    // Bild von Bram, mit Tinte gezeichnet
    const c = document.createElement("canvas"); c.width = 68; c.height = 56; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(portrait("wirt"), 0, 0, 68, 56); const { data } = g.getImageData(0, 0, 68, 56), px = 6, py = 108; sheet(px - 3, py - 3, 74, 66, 63, "lb");
    for (let y = 0; y < 56; y++) for (let x = 0; x < 68; x++) { const i = (y * 68 + x) * 4, v = (data[i] * 0.35 + data[i + 1] * 0.5 + data[i + 2] * 0.15) / 255, right = x < 67 ? (data[i + 4] * 0.35 + data[i + 5] * 0.5 + data[i + 6] * 0.15) / 255 : v, down = y < 55 ? (data[i + 272] * 0.35 + data[i + 273] * 0.5 + data[i + 274] * 0.15) / 255 : v, edge = Math.abs(v - right) + Math.abs(v - down), near = Math.hypot(x - 34, (y - 30) * 1.1); if (near > 34 + M.smooth(Math.atan2(y - 30, x - 34) * 4, 3) * 5) continue; const hatch = v < 0.2 ? (x + y) % 2 === 0 || y % 3 === 0 : v < 0.34 ? (x + y) % 3 === 0 : v < 0.5 ? (x - y + 80) % 5 === 0 : false; if (edge > 0.2 || hatch) M.put(px + x, py + y, edge > 0.2 ? INK : BLASS); } pin(px + 32, py - 5);
    sheet(80, 150, 46, 20, 8, "rt"); write("Bram", 88, 163); M.line(86, 166, 114, 165, INK); 
    let y = 194; for (const line of M.wrap(RUCK.SATZ, 142)) { write(line, 13, y); y += 12; } y += 5; RUCK.WAHL.forEach((t, n) => { ring(16, y - 3, 4, 3, n + 3, n ? BLASS : INK, 0.1); if (n === 0) scribble([[14, y - 4], [16, y - 1], [21, y - 9]], ROT); write(t, 27, y, n ? BLASS : INK); y += 12; });
  };
})();
