// BILDER FÜR DAS FALSCHE HAUS: Türen, Dinge die den Weg zeigen, der Hausmeister, die Katze
const DRAB = ["#94917f", "#6c6a5c", "#4a4940"], WAX_SKIN = ["#dcc8b0", "#bca48c", "#8c7664"], SOOT = ["#3c3848", "#24212e", "#15131c"];
Object.assign(RUIN_ART, {
  zimmertuer() { // Tür in der Rückwand
    const p = new Painter(20, 32, 230); p.rect(1, 1, 18, 30, (x, y) => x < 2 || x > 15 || y < 2 ? (x === 0 || y === 0 ? "M" : x === 17 ? "k" : "C") : x % 5 === 4 ? "p" : y % 11 === 9 ? "k" : "c"); p.frame(5, 5, 10, 8, "p"); p.frame(5, 16, 10, 11, "p"); p.rect(13, 15, 3, 3, "z"); p.put(14, 16, "k"); return p.outline().rows;
  },
  seitentuer(side) { // Tür in der Seitenwand, man sieht sie schräg von der Seite
    const p = new Painter(16, 34, 231), at = x => side ? 15 - x : x; for (let y = 3; y < 33; y++) for (let x = 5; x < 14; x++) { const slope = (13 - x) * 0.5, top = 3 + slope, end = 32 - slope * 0.3; if (y < top || y > end) continue; const edge = y < top + 2 || x > 11 || x < 6; p.put(at(x), y, edge ? (x > 11 ? "M" : "C") : x === 8 ? "p" : (y + (x >> 1)) % 9 === 0 ? "p" : "c"); } p.rect(side ? 4 : 9, 18, 3, 3, "z"); return p.outline().rows;
  },
  augenbild(way) { // ein Herr im Rahmen. Nur die Pupillen bewegen sich: links, oben, rechts, unten, geradeaus
    const p = new Painter(32, 28, 232), [dx, dy] = [[-2, 0], [0, -1], [2, 0], [0, 2], [0, 0]][way] ?? [0, 0]; p.rect(1, 1, 30, 26, (x, y) => { const rim = Math.min(x, y, 29 - x, 25 - y); return rim === 0 ? "e" : rim === 1 ? "z" : rim === 2 ? "Z" : mix(x >> 2, y >> 2, 33) < 0.4 ? "#1c2a28" : "#16211f"; });
    p.poly([[7, 27], [9, 21], [23, 21], [25, 27]], (x) => x === 16 ? "8" : x < 15 ? "#4c3a5c" : "#34283f"); ball(p, 16, 13, 7.6, 8.4, WAX_SKIN, 0.05); p.rect(9, 4, 15, 3, "#3a2a20"); p.rect(8, 6, 2, 7, "#3a2a20"); p.rect(23, 6, 2, 7, "#3a2a20");
    for (const s of [-1, 1]) { const x = 16 + s * 4; p.rect(x - 3, 10, 6, 5, "k"); p.rect(x - 2, 11, 5, 3, "#fff8e8"); p.rect(x - 1 + dx, 11 + Math.max(0, dy === 2 ? 1 : 0) + (dy < 0 ? 0 : 0), 2, dy ? 2 : 3, "#a01c28"); if (dy < 0) p.rect(x - 2, 13, 5, 1, "#fff8e8"); if (dy > 0) p.rect(x - 2, 11, 5, 1, "#fff8e8"); p.rect(x - 3, 8, 6, 1, "#3a2a20"); } p.rect(15, 15, 2, 2, WAX_SKIN[2]); p.rect(11, 18, 11, 1, "#5c2c2c"); p.rect(12, 19, 9, 1, "#3a2a20"); return p.outline().rows;
  },
  zeigeruhr(way) { // runde Wanduhr mit einem einzigen Zeiger. Ab 4 dreht er sich
    const p = new Painter(20, 22, 233), a = way < 4 ? [Math.PI, -Math.PI / 2, 0, Math.PI / 2][way] : (way - 4) / 8 * Math.PI * 2; ball(p, 10, 10, 9, 9, ["M", "c", "C"], 0); ball(p, 10, 10, 7, 7, ["#f0e4c4", "#dccca4", "#b8a47c"], 0); for (let i = 0; i < 12; i++) p.put(Math.round(9.5 + Math.cos(i / 6 * Math.PI) * 5.8), Math.round(9.5 + Math.sin(i / 6 * Math.PI) * 5.8), i % 3 ? "#8c7450" : "k");
    p.line(10, 10, Math.round(10 + Math.cos(a) * 5), Math.round(10 + Math.sin(a) * 5), "#a01c28"); p.line(10, 9, Math.round(10 + Math.cos(a) * 5), Math.round(9 + Math.sin(a) * 5), "#a01c28"); p.rect(9, 9, 2, 2, "k"); p.rect(8, 19, 4, 2, "z"); return p.outline().rows;
  },
  schlafender() { // dein Bett, aber es liegt schon jemand drin, der aussieht wie du
    const rows = RUIN_ART.bed(0).map(row => typeof row === "string" ? [...row] : [...row]), wide = rows[0].length, mid = wide >> 1, set = (x, y, key) => { if (rows[y]?.[x] !== undefined) rows[y][x] = key; };
    for (let y = 4; y < 10; y++) for (let x = mid - 4; x < mid + 4; x++) set(x, y, y < 7 || x === mid - 4 || x === mid + 3 ? "h" : "s"); set(mid - 2, 8, "k"); set(mid + 1, 8, "k"); for (let x = mid - 5; x < mid + 5; x++) set(x, 10, "w"); set(mid + 4, 12, "s"); set(mid + 5, 12, "s"); return rows;
  },
  klinkentisch(taken) { // ein Tisch mit einer Türklinke auf einem Deckchen
    const p = new Painter(22, 22, 235); p.rect(3, 12, 3, 9, "C"); p.rect(16, 12, 3, 9, "p"); p.rect(1, 7, 20, 6, (x, y) => y === 0 ? "M" : y > 4 ? "p" : x % 7 === 6 ? "C" : "c"); p.poly([[5, 6], [17, 6], [16, 11], [6, 11]], (x, y) => (x + y) % 3 ? "w" : "e"); if (!taken) { p.rect(8, 5, 3, 4, "z"); p.rect(10, 5, 6, 2, (x, y) => y ? "Z" : "#fff0b0"); p.put(15, 7, "Z"); } return p.outline().rows;
  },
});
for (const art of ["table", "chair", "bed", "shelf", "barrel"]) RUIN_ART["kopf" + art] = (...more) => [...RUIN_ART[art](...more)].reverse(); // für das Zimmer, in dem alles auf dem Kopf steht
FOE_ART.hausmeister = (pose, frame, back) => { // sehr lang, grauer Kittel, und wo das Gesicht sein müsste, ist ein Schlüsselloch
  const p = wider(36, 58, 92, 7), step = gait(frame), y = frame % 2 + (pose === "stun" ? 3 : 0), lean = pose === "hit" ? 6 : pose === "wind" ? -3 : 0, cx = 18;
  for (const s of [-1, 1]) { const lift = s * step > 0 ? 2 : 0; bone(p, cx + s * 3, 40, cx + s * 3 + step * s, 53 - lift, 4.6, 4, SOOT); p.rect(cx - 2 + s * 3 + step * s, 53 - lift, 6, 3, "k"); }
  bone(p, cx + lean, 21 + y, cx, 38, 12, 13, DRAB); p.poly([[cx - 7, 33], [cx + 7, 33], [cx + 8, 47], [cx - 8, 47]], (x, j) => j > 45 ? DRAB[2] : x < cx - 3 ? DRAB[0] : x > cx + 4 ? DRAB[2] : DRAB[1]); if (!back) { p.line(cx + lean, 20 + y, cx, 46, DRAB[2]); for (const j of [26, 32, 38]) p.rect(cx + 2, j, 2, 2, "k"); p.rect(cx - 6 + (lean >> 1), 25 + y, 4, 4, DRAB[0]); p.put(cx - 5 + (lean >> 1), 24 + y, "8"); }
  const arm = (s, hx, hy, tones) => { const ex = cx + s * 9 + (lean >> 1), ey = (22 + hy) / 2; bone(p, cx + s * 6 + lean, 21 + y, ex, ey, 4.8, 4.2, tones); bone(p, ex, ey, hx, hy, 4.2, 3.4, tones); ball(p, hx, hy + 1, 2.4, 2.4, WAX_SKIN, 0); fingers(p, hx, hy + 1, pose === "hit" ? 5 : s, pose === "hit" ? 1 : 4, WAX_SKIN[1], 3, 2); };
  const keys = (x, j) => { for (let a = 0; a < 12; a++) p.put(Math.round(x + Math.cos(a / 6 * Math.PI) * 4), Math.round(j + 4 + Math.sin(a / 6 * Math.PI) * 4), "z"); for (const [dx, dy] of [[-3, 7], [0, 9], [3, 7]]) { p.line(x + dx, j + dy, x + dx, j + dy + 4, dx ? "Q" : "z"); p.put(x + dx + 1, j + dy + 4, "Q"); } };
  if (pose === "hit") { arm(-1, 34, 26, DRAB); arm(1, 37, 21, [DRAB[1], DRAB[2], DRAB[2]]); } else if (pose === "wind") { arm(-1, 3, 12, DRAB); arm(1, 32, 9, [DRAB[1], DRAB[2], DRAB[2]]); } else { arm(-1, 5 + step, 41 + y, DRAB); arm(1, 30 - step, 40 + y, [DRAB[1], DRAB[2], DRAB[2]]); } keys(pose === "hit" ? 35 : pose === "wind" ? 32 : 31 - step, pose === "hit" ? 23 : pose === "wind" ? 11 : 42 + y);
  const hx = cx + lean, hy = 10 + y; p.rect(hx - 2, hy + 5, 5, 6, WAX_SKIN[2]); ball(p, hx, hy, 5.8, 7, back ? SOOT : WAX_SKIN, 0.04); if (!back) { ball(p, hx + 1, hy - 1, 2.2, 2.2, ["k", "k", "k"], 0); p.poly([[hx, hy], [hx + 2, hy], [hx + 3, hy + 5], [hx - 1, hy + 5]], "k"); p.put(hx + 1, hy - 1, "*"); p.put(hx + 1, hy + 1, "*"); } // Schlüsselloch, dahinter brennt Licht
  p.rect(hx - 6, hy - 7, 13, 3, SOOT[1]); p.rect(hx - 5, hy - 9, 11, 3, SOOT[0]); if (!back) p.rect(hx - 1, hy - 4, 9, 1, SOOT[2]); return p.outline().rows;
};
function paintCat(pose, frame) { // 0 läuft, 1 sitzt, 2 kratzt an der Tür. Blick nach rechts
  const p = new Painter(20, 17, 236), step = frame ? 1 : -1; if (pose === 0) { ball(p, 9, 9, 6, 3, SOOT, 0.1); for (const [x, s] of [[5, 1], [7, -1], [12, 1], [14, -1]]) p.line(x, 11, x + s * step, 15, SOOT[1]); p.line(3, 8, 1, 3 + frame, SOOT[1]); } else { ball(p, 9, 11, 3.6, 4.4, SOOT, 0.1); p.rect(7, 13, 6, 3, SOOT[1]); p.line(6, 15, 2, 14, SOOT[1]); p.put(1, 13, SOOT[1]); if (pose === 2) p.line(11, 10, 16, 7 + step * 2, SOOT[0]); }
  const hx = pose === 0 ? 16 : 11, hy = pose === 0 ? 6 : 6; ball(p, hx, hy, 2.8, 2.5, SOOT, 0); p.put(hx - 2, hy - 3, SOOT[1]); p.put(hx + 1, hy - 3, SOOT[1]); p.put(hx - 2, hy - 4, SOOT[1]); p.put(hx + 1, hy - 4, SOOT[1]); p.put(hx + 1, hy, "#d8e048"); p.put(hx - 1, hy, "#d8e048"); return p.outline().rows;
}
ICONS.klinke = icon16(p => { p.rect(3, 2, 4, 12, (x, y) => y === 0 ? "#fff0b0" : x === 0 ? "z" : x === 3 ? "Z" : "z"); p.rect(4, 10, 2, 3, "k"); p.rect(6, 5, 8, 3, (x, y) => y === 0 ? "#fff0b0" : y === 2 ? "Z" : "z"); p.rect(12, 7, 2, 2, "Z"); p.put(4, 4, "k"); });
