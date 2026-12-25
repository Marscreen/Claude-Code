window.MUSTER ??= {};
(() => { const M = Muster, LEDER = ["#2a170e", "#3c2214", "#50301c", "#643e24", "#7a4e2e", "#8e6038"], DUNKEL = ["#1c100a", "#28170e", "#362013", "#442a19", "#54361f"], FUTTER = ["#1a1418", "#241a1e", "#2e2226", "#38292c"], WEIN = ["#2c0e16", "#3c141e", "#4e1c28", "#602632"], MESSING = ["#4a3418", "#7a5824", "#b08434", "#dcb45c", "#f8e0a0"], FADEN = "#c49a5e", LOCH = "#1e100a", TINTE = "#2c1c14";
  const hide = () => document.querySelectorAll("body > *:not(canvas#game):not(.muster)").forEach(e => { if (e.tagName !== "SCRIPT") e.style.visibility = "hidden"; });
  const wob = (v, s, amp = 1.6, step = 11) => (M.smooth(v / step, s) - 0.5) * amp * 2;
  function leather(x, y, w, h, { ramp = LEDER, r = 7, s = 1, bend = 0, grain = 1, lit = 0.62 } = {}) {
    const shape = (px, py) => { if (py < y || py >= y + h) return false; const v = (py - y) / h, out = bend * Math.sin(v * Math.PI), l = x - out + wob(py, s), e = x + w + out + wob(py, s + 1), t = y + wob(px, s + 2, 1), u = y + h + wob(px, s + 3, 1); if (px < l || px >= e || py < t || py >= u) return false;
      const dx = Math.max(l + r - px, px - (e - r - 1), 0), dy = Math.max(t + r - py, py - (u - r - 1), 0); return dx * dx + dy * dy <= r * r + 2; };
    const light = (px, py) => { const v = (py - y) / h, u = (px - x) / w; return Math.max(0, Math.min(1, lit - v * 0.34 + (0.5 - Math.abs(u - 0.42)) * 0.2 + (M.field(px / 9, py / 7, s) - 0.5) * 0.5 * grain + (M.hash(px, py, s) - 0.5) * 0.16)); };
    M.area(x - 5, y - 2, w + 10, h + 4, shape, ramp, light); M.edge(x - 5, y - 2, w + 10, h + 4, shape, "#120a06", [ramp.at(-1), ramp[0]]);
    M.seed(s * 977 + 5); for (let n = 0; n < w * h / 420; n++) { const px = x + M.rnd() * w, py = y + M.rnd() * h, len = 3 + M.rnd() * 7, a = -0.5 + M.rnd() * 1.1; for (let i = 0; i < len; i++) { const cx = Math.round(px + Math.cos(a) * i), cy = Math.round(py + Math.sin(a) * i); if (shape(cx, cy) && shape(cx, cy + 1)) { M.put(cx, cy, ramp[1]); if (M.rnd() < 0.7) M.put(cx, cy + 1, ramp.at(-2)); } } } // Knitterfalten und Kratzer
    return shape;
  }
  function cloth(x, y, w, h, ramp, s, lit = 0.6) { M.area(x, y, w, h, () => true, ramp, (px, py) => Math.max(0, Math.min(1, lit + (M.field(px / 8, py / 8, s) - 0.5) * 0.6 + ((px + py) % 2 ? 0.07 : -0.07) + (py - y < 4 ? -0.4 + (py - y) * 0.1 : 0))), s); }
  function buckle(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const rim = i < 2 || j < 2 || i >= w - 2 || j >= h - 2, corner = (i === 0 || i === w - 1) && (j === 0 || j === h - 1); if (rim && !corner) M.put(x + i, y + j, i === 0 || j === 0 ? MESSING[4] : i === w - 1 || j === h - 1 ? MESSING[1] : MESSING[i + j < (w + h) / 2 ? 3 : 2]); } for (let i = 1; i < w - 1; i++) { M.put(x + i, y + (h >> 1), MESSING[3]); M.put(x + i, y + (h >> 1) + 1, MESSING[0]); } M.put(x + w - 2, y + (h >> 1) - 1, MESSING[4]); }
  function stud(x, y) { M.put(x, y, MESSING[3]); M.put(x + 1, y, MESSING[4]); M.put(x, y + 1, MESSING[1]); M.put(x + 1, y + 1, MESSING[2]); M.put(x + 2, y + 1, LOCH); M.put(x + 1, y + 2, LOCH); M.put(x, y + 2, LOCH); }
  function tag(x, y, w, h, s) { const shape = (px, py) => px >= x && px < x + w && py >= y && py < y + h && (px - x) + (py - y) > 4 && (px - x) + (y + h - 1 - py) > 4 && !((x + w - 1 - px) + (py - y) < 1) && !(px === x + w - 1 && M.hash(1, py, s) < 0.3) && !(py === y + h - 1 && M.hash(px, 2, s) < 0.2); M.area(x, y, w, h, shape, ["#8c7448", "#b09a68", "#c8b484", "#dccb9c"], (px, py) => 0.86 - (M.field(px / 7, py / 6, s) < 0.3 ? 0.3 : 0) + (M.hash(px, py, s) - 0.5) * 0.14 - (py - y > h - 4 ? 0.2 : 0)); M.edge(x, y, w, h, shape, "#1a100a"); M.rect(x + 4, y + (h >> 1) - 1, 2, 2, "#1a100a"); }
  window.RUCK = { leather, cloth, buckle, stud, tag, wob, hide, LEDER, DUNKEL, FUTTER, WEIN, MESSING, FADEN, LOCH, TINTE };

  MUSTER.rucksack_inventar = async () => {
    newWorld(4711); furnish(); closePanel(); hero.x = start.x * 16; hero.y = start.y * 16; slots.fill(null); bot.give({ dornstecher: 1, kieselpicke: 1, lindrelholz: 24, fackel: 4, beere: 9 }); bot.give({ kohle: 6, zahn: 7, fetzen: 3, [HERE.erz[0]]: 5, pebble: 14, knochen: 2, samen: 3, mushroom: 2, braten: 1, stick: 11 }); bot.steps(60); draw();
    M.sheet("musterA"); hide(); M.ctx.fillStyle = "#0a070cb8"; M.ctx.fillRect(0, 0, viewW, viewH);
    const X = 5, W = 158;
    // Klappe, nach hinten aufgeschlagen
    leather(X + 5, 36, W - 10, 62, { ramp: DUNKEL, r: 16, s: 3, lit: 0.7 }); cloth(X + 13, 45, W - 26, 52, WEIN, 9, 0.72);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 13; x++) { const px = X + 17 + x * 10 + (y % 2) * 5, py = 49 + y * 10; if (px < X + W - 18) { M.put(px, py, WEIN[3]); M.put(px - 1, py + 1, WEIN[3]); M.put(px + 1, py + 1, WEIN[3]); M.put(px, py + 2, WEIN[3]); } } // eingewebtes Muster
    M.stitch([[X + 12, 97], [X + 12, 50], [X + 17, 44], [X + W - 18, 44], [X + W - 13, 50], [X + W - 13, 97]], FADEN, LOCH);
    // Körper
    leather(X, 92, W, 160, { r: 13, s: 21, bend: 2 }); leather(X + 1, 90, W - 2, 12, { r: 5, s: 33, lit: 0.85 });
    // Riemen mit Schnallen
    for (const x of [X + 26, X + W - 38]) { leather(x, 30, 12, 34, { ramp: DUNKEL, r: 3, s: x, lit: 0.8 }); buckle(x - 1, 52, 14, 11); for (const y of [36, 41, 46]) { M.put(x + 5, y, LOCH); M.put(x + 6, y, LOCH); } leather(x, 232, 12, 26, { ramp: DUNKEL, r: 3, s: x + 7, lit: 0.9 }); M.stitch([[x + 2, 234], [x + 2, 256]], FADEN, LOCH, 2, 2); M.stitch([[x + 9, 234], [x + 9, 256]], FADEN, LOCH, 2, 2); }
    // Fächer
    const cw = 27, ch = 29, gx = X + 8, gy = 104, ids = ["stick", "kohle", "zahn", "fetzen", HERE.erz[0], "pebble", "knochen", "samen", "mushroom", "braten"], counts = [11, 6, 7, 3, 5, 14, 2, 3, 2, 1];
    M.rect(gx - 2, gy - 2, 5 * cw + 4 * 2 + 4, 4 * ch + 4 + 4, "#120a08");
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      const n = r * 5 + c, x = gx + c * (cw + 2), y = gy + r * (ch + 1), ramp = [FUTTER, ["#161a16", "#1e2620", "#28322a", "#323e34"], ["#1a1410", "#2a2018", "#3a2c20", "#483828"], FUTTER][Math.floor(M.hash(c, r, 4) * 4)]; cloth(x, y, cw, ch, ramp, n + 40, 0.66);
      M.rect(x, y, cw, 1, "#0c0608"); M.rect(x, y + 1, cw, 1, "#120a0c");
      const k = [2, 0, 4, 2, 0, 0, 6, 2, 4, 0, 5, 0, 1, 2, 3, 0, 2, 5, 3, 1][n]; // kein Fach wie das andere
      if (k === 1) { const px = x + 3, py = y + 13; cloth(px, py, 11, 11, ["#5a3a2a", "#6c4a34", "#7e5a40"], n + 90, 0.6); M.stitch([[px - 1, py - 1], [px + 11, py - 1], [px + 11, py + 11], [px - 1, py + 11], [px - 1, py - 1]], "#a8845c", null, 1, 1); }
      if (k === 3) { M.line(x + 18, y + 20, x + 24, y + 25, "#0c0608"); M.stitch([[x + 17, y + 23], [x + 25, y + 21]], "#a8845c", null, 1, 2); M.put(x + 21, y + 24, "#a8845c"); }
      if (k === 5) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; if (M.hash(i, n) < 0.75) M.put(x + 13 + Math.cos(a) * 7, y + 17 + Math.sin(a) * 5, ramp[0]); }
      if (k === 6) { M.rect(x + 20, y + 4, 3, 3, "#8c7448"); M.put(x + 21, y + 5, "#2a1a10"); M.put(x + 22, y + 7, "#c49a5e"); M.put(x + 23, y + 8, "#c49a5e"); }
    }
    for (let c = 1; c < 5; c++) M.stitch([[gx + c * (cw + 2) - 2, gy + 2], [gx + c * (cw + 2) - 1, gy + 4 * (ch + 1) - 3]], FADEN, LOCH, 3, 3);
    for (let r = 1; r < 4; r++) { M.rect(gx, gy + r * (ch + 1) - 1, 5 * cw + 8, 1, LEDER[3]); M.rect(gx, gy + r * (ch + 1), 5 * cw + 8, 1, LEDER[1]); }
    M.stitch([[gx - 5, gy - 3], [gx - 5, gy + 125], [gx + 5 * cw + 12, gy + 125], [gx + 5 * cw + 12, gy - 3]], FADEN, LOCH);
    const bild = [], hang = [0, 1, -1, 0, 1, -1, 0, 1, 0, -1]; for (const id of ids) bild.push(await M.icon(id));
    ids.forEach((id, n) => { const x = gx + (n % 5) * (cw + 2) + 6, y = gy + Math.floor(n / 5) * (ch + 1) + 6 + hang[n]; M.ctx.globalAlpha = 0.5; M.rect(x + 2, y + 15, 12, 2, "#000"); M.ctx.globalAlpha = 1; M.image(bild[n], x, y); if (counts[n] > 1) { const t = String(counts[n]), w = M.width(t); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) M.text(t, x + 19 - w + i, y + 19 + j, "#100a08"); M.text(t, x + 19 - w, y + 19, "#e8d4a4"); } });
    // Rüstung: mit Kreide aufgemalt, wo sie hängen soll
    const kreide = "#a07884"; [["helm", X + 54], ["panzer", X + 76], ["stiefel", X + 98]].forEach(([, x], n) => { const art = [["..####..", ".#....#.", "#......#", "#.####.#", "##.##.##", "#..##..#", "#..##..#", ".#.##.#."], ["##....##", "#.####.#", "#......#", ".#....#.", ".#....#.", ".#....#.", ".#....#.", "..####.."], ["##..##..", "#.#.#.#.", "#.#.#.#.", "#.#.#.#.", "#.##.##.", "#...#..#", "#...#..#", "########"]][n]; art.forEach((row, j) => [...row].forEach((v, i) => { if (v === "#") for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (M.hash(x + i * 2 + a, j * 2 + b, 6) < 0.8) M.put(x + i * 2 + a, 60 + j * 2 + b, kreide); })); M.rect(x + 7, 54, 2, 4, "#8c8c98"); M.put(x + 7, 58, "#5c5c68"); });
    // Zettel am Faden
    M.line(X + 118, 94, X + 100, 224, "#00000000"); tag(X + 58, 228, 96, 25, 5); M.line(X + 62, 239, X + 52, 233, "#c8b48c"); M.line(X + 52, 233, X + 47, 226, "#c8b48c"); M.text("Mooskupfererz", X + 69, 238, TINTE); M.text("für den Ofen", X + 69, 249, "#7a5a38");
    { const n = 4, x = gx + (n % 5) * (cw + 2), y = gy; for (const [a, b, c, d] of [[1, 3, 5, 3], [1, 3, 1, 7], [cw - 6, 3, cw - 2, 3], [cw - 2, 3, cw - 2, 7], [1, ch - 7, 1, ch - 3], [1, ch - 3, 5, ch - 3], [cw - 6, ch - 3, cw - 2, ch - 3], [cw - 2, ch - 7, cw - 2, ch - 3]]) M.line(x + a, y + b, x + c, y + d, "#e8dcc0"); }
    // Gürtel statt Leiste
    leather(-6, 258, viewW + 12, 24, { ramp: DUNKEL, r: 2, s: 60, lit: 0.95 }); M.stitch([[0, 261], [viewW, 261]], FADEN, LOCH, 4, 2); M.stitch([[0, 278], [viewW, 278]], FADEN, LOCH, 4, 2);
    const belt = ["dornstecher", "kieselpicke", "lindrelholz", "fackel", "beere"], bn = [1, 1, 24, 4, 9];
    for (let n = 0; n < 5; n++) { const x = 7 + n * 27, up = n === 0 ? -4 : 0, img = await M.icon(belt[n]); M.ctx.globalAlpha = 0.45; M.rect(x + 2, 262, 18, 15, "#000"); M.ctx.globalAlpha = 1; M.image(img, x + 3, 258 + up); leather(x, 270, 22, 5, { ramp: LEDER, r: 1, s: 70 + n, lit: 0.95 }); stud(x, 271); stud(x + 19, 271); if (bn[n] > 1) { const t = String(bn[n]), w = M.width(t); for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) M.text(t, x + 22 - w + i, 267 + j, "#100a08"); M.text(t, x + 22 - w, 267, "#e8d4a4"); } }
    buckle(144, 255, 21, 30);
  };
  function planks(x, y, w, h, s) { // altes Brett mit Rahmen, geschnitzt und genagelt
    const HOLZ = ["#1c110b", "#281910", "#352216", "#432c1c", "#523823"], RAHMEN = ["#241208", "#4a2a14", "#6c4020", "#8c5a2e", "#b07c42"];
    for (let k = 0, py = y; py < y + h; k++) { const ph = Math.min([17, 14, 19, 15, 18][(k + s) % 5], y + h - py); for (let j = 0; j < ph; j++) for (let i = 0; i < w; i++) { const px = x + i, qy = py + j, g = M.field(px / 26 + k * 7, qy / 1.7, s + k) * 0.6 + M.field(px / 7, qy / 3, s) * 0.25; M.put(px, qy, j === ph - 1 ? "#0e0805" : j === 0 ? HOLZ[4] : HOLZ[Math.max(0, Math.min(4, Math.floor(0.4 + g * 3.4)))]); } const kx = x + 14 + M.hash(k, s, 3) * (w - 40); for (let a = 0; a < 20; a++) M.put(kx + Math.cos(a / 20 * 6.28) * 4, py + ph / 2 + Math.sin(a / 20 * 6.28) * 2.4, HOLZ[0]); py += ph; }
    const B = 5, shape = (px, py) => { const n1 = wob(px, s, 0.9, 13), n2 = wob(py, s + 1, 0.9, 13); const out = px >= x - 3 + n2 && px < x + w + 3 + n2 && py >= y - 3 + n1 && py < y + h + 3 + n1, inn = px >= x + B - 3 && px < x + w - B + 3 && py >= y + B - 3 && py < y + h - B + 3; return out && !inn; };
    M.area(x - 6, y - 6, w + 12, h + 12, shape, RAHMEN, (px, py) => 0.42 + (py < y + 3 || px < x + 3 ? 0.26 : -0.06) + (M.field(px / 13, py / 13, s) - 0.5) * 0.5 + (M.hash(px, py) - 0.5) * 0.2); M.edge(x - 6, y - 6, w + 12, h + 12, shape, "#0e0704");
    for (let px = x + 12; px < x + w - 12; px += 9) for (const py of [y - 1, y + h]) { M.put(px, py, RAHMEN[0]); M.put(px + 1, py - 1, RAHMEN[0]); M.put(px + 1, py + 1, RAHMEN[0]); M.put(px + 2, py, RAHMEN[0]); M.put(px + 1, py, RAHMEN[4]); }
    for (const [px, py] of [[x - 1, y - 1], [x + w - 2, y - 1], [x - 1, y + h - 2], [x + w - 2, y + h - 2]]) { M.rect(px - 2, py - 2, 7, 7, "#0e0a10"); M.rect(px - 1, py - 1, 5, 5, "#4c4c5c"); M.rect(px, py, 3, 3, "#74748a"); M.put(px, py, "#b0b0c4"); }
    for (let n = 0; n < 7; n++) { const px = x + 10 + M.hash(n, s, 7) * (w - 30), py = y + 8 + M.hash(n, s, 9) * (h - 16); M.line(px, py, px + 5 + M.hash(n, s, 11) * 8, py + 2 - M.hash(n, s, 12) * 4, HOLZ[0]); }
  }
  function hand(x, y) { const art = ["..####.......", ".#wwww#######", "#wwwwwwwwwww#", "#wwwwww######", "#wvwwww#.....", ".#vwww#......", "..####......."]; art.forEach((row, j) => [...row].forEach((c, i) => { if (c !== ".") M.put(x + i, y + j, c === "#" ? "#120a08" : c === "w" ? "#f0e2c0" : "#b89c74"); })); }
  Object.assign(RUCK, { planks, hand });
  RUCK.bram = async () => { newWorld(4711); furnish(); closePanel(); story.step = 1; arrive(halls[1].left + 3, halls[1].top + 4, "up"); travel = null; slots.fill(null); bot.give({ dornstecher: 1, fackel: 3 }); bot.steps(90); draw(); };
  const SATZ = "Na, auch wieder wach? Setz dich. Nee, nicht da, der Stuhl wackelt. Egal. Was trinkst du?";
  RUCK.SATZ = SATZ; RUCK.WAHL = ["Ich suche Jona.", "Nur Wasser.", "Ich muss weiter."];
  MUSTER.rucksack_wirt = async () => {
    await RUCK.bram(); M.sheet("musterB"); hide(); const x = 7, w = viewW - 14, y = 176, h = 101;
    planks(x, y, w, h, 3);
    // Bram, größer, steht hinter dem Brett
    const face = portrait("wirt"), fx = x + 4, fy = y - 58; M.rect(fx - 4, fy - 4, 76, 63, "#0e0704"); M.area(fx - 3, fy - 3, 74, 61, () => true, ["#4a2a14", "#6c4020", "#8c5a2e", "#b07c42"], (px, py) => 0.5 + (M.field(px / 9, py / 9, 4) - 0.5) * 0.7 + (px < fx || py < fy ? 0.2 : -0.1)); M.ctx.drawImage(face, 0, 0, 68, 56, fx, fy, 68, 56);
    // Namensschild an Ketten
    const sx = x + 84, sy = y - 24; for (const cx of [sx + 8, sx + 46]) for (let j = 0; j < 9; j++) M.put(cx + (j % 2), sy + 18 + j, j % 2 ? "#74748a" : "#4c4c5c"); leatherSign(sx, sy, 56, 18); M.text("Bram", sx + 15, sy + 13, "#1a0e08"); M.text("Bram", sx + 15, sy + 12, "#f0d498");
    let ty = M.lines(SATZ, x + 9, y + 18, w - 18, "#ecdcb8", { step: 12, shade: "#0e0704" });
    ty += 4; RUCK.WAHL.slice(0, 3).forEach((text, n) => { if (n === 0) hand(x + 6, ty - 8); M.text(text, x + 23, ty, n === 0 ? "#ffe09a" : "#a88c64", { shade: "#0e0704" }); ty += 12; });
  };
  function leatherSign(x, y, w, h) { const R = ["#4a2a14", "#6c4020", "#8c5a2e", "#a8743c"]; const shape = (px, py) => px >= x + (py % 5 === 0 ? 1 : 0) && px < x + w - (py % 4 === 1 ? 1 : 0) && py >= y + wob(px, 5, 1) && py < y + h + wob(px, 6, 1); M.area(x - 1, y - 2, w + 2, h + 4, shape, R, (px, py) => 0.55 - (py - y) / h * 0.4 + (M.field(px / 15, py / 1.6, 8) - 0.5) * 0.7); M.edge(x - 1, y - 2, w + 2, h + 4, shape, "#0e0704", [R[3], R[0]]); }
})();
