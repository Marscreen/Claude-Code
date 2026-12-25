// HÖHLEN: alles, was unter der Erde steht, wächst oder zuschnappt. Steinfarben J q Q W kommen von der Gegend
const CRYSTALS = { // hell, mittel, dunkel, Schatten
  glut: ["#fff0b0", "#ffb040", "#d8602c", "#7c2a20"], frost: ["#f0fcff", "#98dcf4", "#4c94c8", "#28507c"], blut: ["#ffd0d0", "#f05060", "#b01c3c", "#5c1028"],
};
function paintCrystal([light, mid, dark, deep], variant) { // Büschel aus schrägen Prismen
  const p = new Painter(22, 27, variant + 5), list = [[[11, 24, 11, 4, 6], [6, 24, 3, 12, 4.4], [16, 24, 19, 11, 4.6]], [[8, 24, 6, 6, 5.6], [14, 24, 17, 9, 5], [11, 25, 12, 15, 4]], [[12, 24, 14, 3, 5.4], [7, 24, 6, 13, 5], [17, 25, 20, 17, 3.6], [3, 25, 1, 19, 3]]][variant % 3];
  for (let x = 2; x < 20; x++) { const h = 1 + mix(x, variant, 6) * 3; p.rect(x, 25 - h, 1, h, mix(x, variant, 7) < 0.5 ? "Q" : "W"); }
  for (const [x0, y0, x1, y1, w] of list) {
    const dx = (x1 - x0) / (y0 - y1);
    for (let y = y1; y <= y0; y++) { const cx = x0 + (y0 - y) * dx, tip = Math.min(1, (y - y1 + 0.6) / 4), half = w / 2 * tip; for (let x = Math.round(cx - half); x < cx + half; x++) { const t = (x - cx + half) / (half * 2); p.put(x, y, y > y0 - 2 ? deep : t < 0.3 ? light : t < 0.62 ? mid : dark); } if (y % 7 === 3) p.put(Math.round(cx - half * 0.2), y, light); }
  }
  return p.outline().shadow(11, 25, 9, 1).rows;
}
Object.assign(RUIN_ART, {
  glutkristall: variant => paintCrystal(CRYSTALS.glut, variant), frostkristall: variant => paintCrystal(CRYSTALS.frost, variant), blutkristall: variant => paintCrystal(CRYSTALS.blut, variant),
  tropfstein(variant) { // wächst seit tausend Jahren
    const p = new Painter(18, 30, variant + 11), list = [[[9, 27, 21, 5.4]], [[6, 26, 14, 4.4], [12, 27, 20, 4.2]], [[9, 27, 12, 6]], [[5, 26, 9, 3.4], [10, 27, 23, 4.6], [14, 26, 7, 2.8]], [[8, 27, 17, 5]], [[6, 27, 21, 4.4], [13, 27, 11, 3.8]]][variant % 6];
    for (const [cx, foot, tall, wide] of list) for (let i = 0; i <= tall; i++) { const t = i / tall, half = wide * (1 - t) ** 0.62 + 0.5, wobble = Math.sin(i * 0.9 + variant) * 0.5; for (let x = Math.round(cx - half + wobble); x <= cx + half + wobble; x++) { const s = (x - cx - wobble + half) / (half * 2 + 1); p.put(x, foot - i, i % 6 === 5 && s > 0.2 ? "W" : s < 0.25 ? "J" : s < 0.55 ? "q" : s < 0.8 ? "Q" : "W"); } if (mix(i, cx, variant) < 0.12) p.put(Math.round(cx - half + wobble), foot - i, "m"); }
    return p.outline().shadow(9, 27, 7, 1).rows;
  },
  leuchtpilz(variant) { // leuchtet, wo sonst nichts mehr leuchtet
    const p = new Painter(20, 20, variant + 21), caps = [["#d8ffd8", "#7ce8b0", "#3c9c80"], ["#e0f4ff", "#80d0e8", "#3c80a8"], ["#f0ffd0", "#b8e868", "#64983c"]][variant % 3];
    for (const [x, top, r, foot] of [[[10, 5, 5, 18], [4, 11, 3, 18], [16, 12, 2.6, 17]], [[6, 7, 4.4, 18], [13, 10, 4, 18], [17, 15, 2, 18]], [[9, 9, 4.6, 18], [15, 6, 3.6, 17], [3, 13, 2.6, 18]]][variant % 3]) {
      p.rect(Math.round(x) - 1, top + 1, 2, foot - top - 1, i => i ? "E" : "e");
      for (let y = 0; y <= r * 0.8; y++) { const w = Math.sqrt(1 - (1 - y / (r * 0.8)) ** 2) * r + 0.4; for (let i = Math.round(x - w); i < x + w; i++) p.put(i, top - Math.ceil(r * 0.8) + 2 + y, i < x - w * 0.3 ? caps[0] : i < x + w * 0.4 ? caps[1] : caps[2]); }
      p.put(Math.round(x), top, "#ffffff"); p.put(Math.round(x + r * 0.5), top + 1, caps[0]);
    }
    return p.outline().shadow(10, 18, 8, 1).rows;
  },
  kokon(variant) { // darin zuckt etwas
    const p = new Painter(18, 30, variant + 31), tall = 22 + variant % 3 * 2;
    ball(p, 9, 27 - tall / 2, 6.4, tall / 2, ["w", "e", "E"], 0.5); for (let i = 0; i < 9; i++) { const y = 27 - tall + 3 + i * 2.6; p.line(3, y + 2, 14, y - 1, i % 2 ? "E" : "w"); }
    if (variant % 3 === 0) { p.rect(6, 12, 6, 6, "k"); p.rect(7, 13, 1, 2, "w"); p.rect(10, 13, 1, 2, "w"); p.rect(7, 16, 4, 1, "9"); } else if (variant % 3 === 1) { p.rect(11, 15, 5, 2, "S"); p.rect(15, 14, 2, 1, "S"); p.rect(15, 17, 2, 1, "S"); } else { p.rect(6, 18, 3, 5, "k"); p.put(7, 19, "9"); }
    p.line(2, 28, 6, 24, "e"); p.line(16, 28, 12, 24, "E"); p.line(9, 1, 9, 29 - tall, "e");
    return p.outline().shadow(9, 28, 6, 1).rows;
  },
  lore() { // Grubenwagen
    const p = new Painter(24, 20, 41);
    p.poly([[2, 6], [22, 6], [19, 15], [5, 15]], (x, y) => x < 5 ? "q" : x > 18 ? "W" : y === 14 ? "W" : (x + y * 2) % 7 === 0 ? "T" : "Q"); p.rect(1, 5, 22, 2, (x, y) => y ? "Q" : "J"); for (const x of [6, 15]) { p.rect(x, 14, 4, 4, "W"); p.rect(x + 1, 15, 2, 2, "J"); }
    for (const [x, y, k] of [[5, 3, "q"], [9, 2, "J"], [13, 3, "Q"], [17, 3, "q"], [11, 4, "k"], [7, 4, "k"]]) p.rect(x, y, 3, 2, k);
    return p.outline().shadow(12, 18, 10, 1).rows;
  },
  strickleiter() { const p = new Painter(14, 48, 43); for (const x of [2, 10]) for (let y = 0; y < 46; y++) p.put(x + (Math.sin(y / 7 + x) > 0.6 ? 1 : 0), y, y % 4 < 2 ? "y" : "Y"); for (let y = 5; y < 44; y += 7) p.rect(2, y, 10, 2, (x, j) => j ? "U" : "T"); for (let y = 0; y < 9; y++) for (let x = 0; x < 14; x++) if (p.rows[y][x] !== "." && mix(x, y, 4) > y / 9) p.put(x, y, "k"); return p.outline().rows; },
  kristallaltar(variant) { // Sockel, über dem ein Splitter schwebt
    const p = new Painter(24, 34, 45), [light, mid, dark, deep] = Object.values(CRYSTALS)[variant % 3];
    p.rect(3, 23, 18, 8, (x, y) => y === 0 ? "J" : y === 7 ? "W" : x < 3 ? "q" : x > 14 ? "W" : "Q"); p.rect(1, 20, 22, 3, (x, y) => y === 0 ? "J" : y === 1 ? "q" : "W"); for (const x of [6, 11, 16]) p.rect(x, 25, 2, 4, (i, y) => y % 2 ? deep : mid);
    for (let y = 0; y < 15; y++) { const half = y < 9 ? y * 0.46 + 0.5 : (15 - y) * 0.7; for (let x = Math.round(12 - half); x < 12 + half; x++) p.put(x, 3 + y, x < 11 ? light : x < 13 ? mid : dark); }
    return p.outline().shadow(12, 31, 10, 1).rows;
  },
  altarLeer: () => { const p = new Painter(24, 34, 45); p.rect(3, 23, 18, 8, (x, y) => y === 0 ? "J" : y === 7 ? "W" : x < 3 ? "q" : x > 14 ? "W" : "Q"); p.rect(1, 20, 22, 3, (x, y) => y === 0 ? "J" : y === 1 ? "q" : "W"); for (const x of [6, 11, 16]) p.rect(x, 25, 2, 4, "k"); p.rect(9, 19, 7, 1, "k"); return p.outline().shadow(12, 31, 10, 1).rows; },
});
Object.assign(RUIN_FLAT, {
  stufen(_, wooden) { // Abstieg: aus Stein eine Treppe, aus Holz eine Luke
    const p = new Painter(18, 20, 51), M = wooden ? "M" : "J", c = wooden ? "c" : "q", C = wooden ? "C" : "Q", d = wooden ? "p" : "W";
    p.rect(0, 0, 18, 20, (x, y) => x === 0 || y === 0 ? M : x === 17 || y === 19 ? d : x < 3 || y < 3 ? c : x > 14 || y > 16 ? C : "k"); if (mix(1, 2, 3) < 2) for (const [x, y] of [[1, 6], [16, 11], [8, 1], [5, 18]]) p.put(x, y, "k");
    for (let i = 0; i < 4; i++) p.rect(3, 14 - i * 3, 12, 2, (x, y) => y ? "k" : i > 2 ? "k" : [c, C, d][i]);
    return p.rows;
  },
  stachel(up) { // 0 = nur Löcher, 1 = halb, 2 = ganz oben
    const p = new Painter(16, 20, 53);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const x = 2 + i * 5, y = 8 + j * 5; p.rect(x, y, 3, 2, "k"); if (up) { const high = up * 4; for (let n = 0; n < high; n++) p.rect(x + (n > high - 3 ? 1 : 0), y + 1 - n, n > high - 3 ? 1 : 2, 1, n > high - 3 ? "w" : i % 2 ? "Q" : "q"); if (up > 1 && (i + j) % 3 === 0) p.put(x + 1, y - 3, "9"); } }
    return p.rows;
  },
  faden() { // gespannte Schnur mit einem Glöckchen
    const p = new Painter(18, 12, 55); for (let x = 0; x < 18; x++) p.put(x, 4 + Math.round(Math.sin(x / 17 * 3.14) * 2), x % 3 ? "e" : "E"); p.rect(12, 6, 4, 4, (x, y) => x === 0 ? "z" : x === 3 || y === 3 ? "F" : "f"); p.put(13, 10, "k"); p.put(14, 10, "k"); return p.rows;
  },
  riss() { // über dieser Stelle bröckelt die Decke
    const p = new Painter(16, 14, 57); for (const [x0, y0, x1, y1] of [[3, 7, 8, 6], [8, 6, 12, 9], [8, 6, 9, 2], [12, 9, 14, 7], [6, 7, 5, 11]]) p.line(x0, y0, x1, y1, "k"); for (const [x, y, k] of [[2, 4, "q"], [6, 3, "Q"], [11, 5, "J"], [13, 11, "Q"], [4, 12, "q"], [9, 11, "Q"]]) p.rect(x, y, 2, 1, k); return p.rows;
  },
  zapfen() { const p = new Painter(12, 26, 59); for (let y = 0; y < 24; y++) { const half = (1 - y / 25) ** 0.7 * 5; for (let x = Math.round(6 - half); x <= 6 + half - 0.5; x++) p.put(x, y, x < 4 ? "J" : x < 7 ? "q" : x < 9 ? "Q" : "W"); } return p.outline().rows; },
});

// DER HORCHER: blass, ohne Augen, mit riesigen Ohren. Er findet dich nur, wenn du dich bewegst
FOE_ART.horcher = (pose, frame, back) => {
  const p = new Painter(40, 34, 61), step = gait(frame), tones = ["M", "c", "C"], low = pose === "wind" ? 3 : pose === "hit" ? -2 : frame % 2, reach = pose === "hit" ? 7 : pose === "wind" ? -3 : 0, y = 14 + low;
  bone(p, 25, y + 5, 30 - step, y + 9, 4, 3, tones); bone(p, 30 - step, y + 9, 27 - step * 2, 31, 3, 2.2, ["c", "C", "p"]); bone(p, 15, y + 6, 11 + step, y + 11, 4, 3, tones); bone(p, 11 + step, y + 11, 13 + step * 2, 31, 3, 2.2, ["c", "C", "p"]); // Beine wie bei einer Spinne
  ball(p, 20, y + 3, 7.5, 5.6, tones, 0.5); for (let i = 0; i < 4; i++) p.line(15 + i * 3, y - 1, 16 + i * 3, y + 5, i % 2 ? "C" : "p"); // Rippen
  for (const s of [-1, 1]) { const ex = 20 + s * (9 + (pose === "wind" ? 3 : 0)), hx = 20 + s * (pose === "wind" ? 13 : 7) + (s > 0 ? step : -step), hy = pose === "wind" ? y - 6 : pose === "hit" ? 27 + reach * 0.4 : 30; bone(p, 20 + s * 6, y + 1, ex, y + 6, 3.4, 2.8, tones); bone(p, ex, y + 6, hx, hy, 2.8, 2, tones); for (const a of [-2, 0, 2]) p.line(hx, hy, hx + a, hy + (pose === "wind" ? -4 : 2), "e"); } // lange Arme
  const hy = y - 6 + (pose === "hit" ? 3 : 0); ball(p, 20, hy, 5, 5.6, tones, 0.2);
  for (const s of [-1, 1]) { p.poly([[20 + s * 3, hy - 3], [20 + s * 9, hy - 8 - (frame % 2)], [20 + s * 15, hy - 8], [20 + s * 11, hy - 3], [20 + s * 12, hy], [20 + s * 6, hy + 2]], (x, j) => { const far = Math.abs(x - 20); return far > 5 && j > hy - 7 && j < hy - far * 0.2 + 1 && far < 12 ? (x + j) % 3 ? "x" : "9" : far > 9 ? "p" : "C"; }); } // zerfranste Ohren
  if (!back) { // wo die Augen waren, ist glatte Haut. Der Mund steht senkrecht
    p.rect(16, hy - 2, 3, 1, "C"); p.rect(22, hy - 2, 3, 1, "C"); p.put(17, hy - 1, "p"); p.put(23, hy - 1, "p"); const wide = pose === "walk" || pose === "stun" ? 2 : 4, tall = pose === "walk" ? 6 : pose === "stun" ? 4 : 8;
    p.rect(20 - (wide >> 1), hy - 1, wide + 1, tall, "k"); for (let i = 0; i < tall; i += 2) { p.put(20 - (wide >> 1), hy - 1 + i, "w"); p.put(20 + (wide >> 1), hy + i, "w"); } if (wide > 2) p.rect(20, hy + 2, 1, 4, "9");
  }
  return p.outline().rows;
};
