// BILDER FÜR RÄTSEL: versiegelte Truhe, Bodenplatten, Gewichtsplatte, Klopfstein und die Steintafeln zum Lesen
const SEAL = ["#fff0c0", "#ffc850", "#c87828"], RUNE_LIT = ["#e8fcff", "#88d8f0", "#3c88b0"]; // leuchtendes Siegel, leuchtende Zeichen
const PLATE_SIGNS = [ // Auge, Zahn, Baum, Sonne
  ["..xxxx..", "xx....xx", "x..xx..x", "xx....xx", "..xxxx.."], ["xxxxxx", "x.xx.x", "xxxxxx", ".xxxx.", ".x..x."],
  ["..xx..", ".xxxx.", "xxxxxx", "..xx..", ".xxxx."], ["x..x..x", ".xxxxx.", "xxx.xxx", ".xxxxx.", "x..x..x"],
];
Object.assign(RUIN_ART, {
  chestSealed() { // Ketten über Kreuz, in der Mitte ein Siegel, das glimmt
    const p = new Painter(20, 19);
    p.rect(2, 3, 16, 6, (x, y) => y === 0 ? "M" : x === 2 || x === 13 ? "Z" : y === 5 ? "p" : "c"); p.rect(2, 9, 16, 7, (x, y) => x === 2 || x === 13 ? "Y" : y === 6 ? "p" : (x + y * 2) % 7 === 0 ? "p" : "C");
    for (let i = 0; i < 17; i++) for (const y of [2 + i * 0.86, 16 - i * 0.86]) { const Y = Math.round(y); p.put(2 + i, Y, i % 3 === 2 ? "k" : i % 3 ? "J" : "q"); p.put(2 + i, Y + 1, i % 3 === 0 ? "Q" : "k"); }
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.hypot(x, y); if (d < 4.4) p.put(10 + x, 9 + y, d > 3.4 ? SEAL[2] : d > 2.4 ? SEAL[1] : (Math.abs(x) + Math.abs(y)) % 2 ? SEAL[0] : SEAL[2]); }
    return p.outline().shadow(10, 17, 9, 1).rows;
  },
  tafel() { // Steintafel, in die Hebel geritzt sind
    const p = new Painter(18, 26);
    p.rect(2, 4, 14, 19, (x, y) => x < 2 ? "J" : x > 10 ? "W" : mix(x >> 1, y >> 1, 17) < 0.3 ? "Q" : "q"); p.rect(4, 2, 10, 2, (x, y) => y ? "q" : "J"); p.rect(4, 6, 10, 12, "W");
    for (const [x, up] of [[5, true], [8, false], [11, true]]) { p.rect(x, 11, 2, 1, RUNE_LIT[2]); p.rect(x, up ? 8 : 12, 1, 3, RUNE_LIT[1]); p.rect(x, up ? 7 : 15, 2, 1, RUNE_LIT[0]); } p.rect(2, 20, 3, 3, "m"); p.put(5, 22, "m"); p.put(14, 21, "m");
    return p.outline().shadow(9, 23, 8, 2).rows;
  },
  hebel(down) { // Kasten mit Schlitz, der Griff zeigt nach oben oder nach unten
    const p = new Painter(14, 26);
    p.rect(2, 9, 10, 14, (x, y) => y === 0 ? "J" : x === 0 ? "q" : x === 9 || y === 13 ? "W" : mix(x >> 1, y >> 1, 79) < 0.25 ? "q" : "Q"); p.rect(5, 11, 4, 10, "k"); p.rect(5, 15, 4, 2, "W");
    if (down) { p.rect(6, 16, 2, 5, x => x ? "C" : "M"); p.rect(5, 20, 4, 4, (x, y) => x + y < 2 ? "7" : x + y > 4 ? "R" : "r"); } else { p.rect(6, 5, 2, 11, x => x ? "C" : "M"); p.rect(5, 2, 4, 4, (x, y) => x + y < 2 ? "7" : x + y > 4 ? "R" : "r"); }
    return p.outline().shadow(7, 23, 6, 1).rows;
  },
  klopfstein(lit) { // runder Stein mit einem Ohr aus Kreisen, das beim Klopfen aufleuchtet
    const p = new Painter(22, 30, 71), tone = lit ? RUNE_LIT : ["k", "k", "W"];
    for (let y = 0; y < 26; y++) { const half = y < 9 ? Math.sqrt(1 - ((9 - y) / 9.5) ** 2) * 8 : 8 + (y - 9) * 0.07; for (let x = Math.round(11 - half); x < 11 + half; x++) { const s = (x - 11) / half; p.put(x, 1 + y, s < -0.72 ? "J" : s < 0 ? mix(x >> 1, y >> 1, 72) < 0.24 ? "Q" : "q" : s < 0.6 ? mix(x >> 1, y >> 1, 73) < 0.2 ? "q" : "Q" : "W"); } }
    for (let a = 0; a < 15; a += 0.12) { const r = 1 + a * 0.36; if (r < 6) p.put(Math.round(10.5 + Math.cos(a) * r), Math.round(11 + Math.sin(a) * r), lit ? r < 2.6 ? tone[0] : r < 4.4 ? tone[1] : tone[2] : r < 5 ? "k" : "W"); }
    for (const [x, y] of [[4, 24], [5, 23], [3, 25], [16, 25], [17, 24], [6, 25]]) p.put(x, y, "m"); p.put(5, 25, "d"); p.put(17, 25, "d");
    return p.outline().shadow(11, 27, 9, 1).rows;
  },
});
Object.assign(RUIN_FLAT, {
  platte(variant) { // vier Zeichen, dunkel oder leuchtend
    const p = new Painter(16, 14), lit = variant & 1, sign = PLATE_SIGNS[variant >> 1 & 3];
    p.rect(0, 0, 16, 14, (x, y) => x === 0 || y === 0 ? lit ? RUNE_LIT[1] : "J" : x === 15 || y === 13 ? lit ? RUNE_LIT[2] : "W" : x === 1 || y === 1 || x === 14 || y === 12 ? lit ? RUNE_LIT[2] : "k" : lit ? "#24506c" : mix(x >> 1, y >> 1, 74) < 0.3 ? "Q" : "q");
    const left = 8 - (sign[0].length >> 1); sign.forEach((row, y) => [...row].forEach((dot, x) => { if (dot === "x") p.put(left + x, 5 + y, lit ? RUNE_LIT[y < 2 ? 0 : 1] : "k"); }));
    return p.rows;
  },
  waage(down) { // eiserne Platte, die unter Gewicht nachgibt
    const p = new Painter(18, 14), y0 = down ? 1 : 0; p.rect(0, 0, 18, 14, (x, y) => x === 0 || y === 0 ? "W" : x === 17 || y === 13 ? "J" : "k");
    p.rect(2, 1 + y0, 14, 11, (x, y) => down ? x === 0 || y === 0 ? "W" : x === 13 || y === 10 ? "Q" : "W" : x === 0 || y === 0 ? "J" : x === 13 || y === 10 ? "W" : (x + y) % 5 === 0 ? "Q" : "q");
    p.rect(8, 3 + y0, 2, 5, down ? SEAL[2] : "k"); p.rect(6, 8 + y0, 6, 2, down ? SEAL[2] : "k"); p.rect(7, 2 + y0, 4, 1, down ? SEAL[2] : "k"); // ein Gewicht als Zeichen
    if (!down) for (const [x, y] of [[3, 2], [14, 2], [3, 10], [14, 10]]) p.put(x, y, "J");
    return p.rows;
  },
});

// GROSSE TAFELN für das Fenster: glatter Stein, die Zeichen sind eingeritzt oder leuchten
const SLAB = { stone: ["#a8a4b0", "#86828f", "#6a6674", "#4c4956", "#33313d"], lit: RUNE_LIT };
function slab(wide, high, draw) { // gibt ein fertiges Bild als Leinwand zurück
  const p = new Painter(wide, high, 75), [a, b, c, d, e] = SLAB.stone;
  for (let y = 0; y < high; y++) for (let x = 0; x < wide; x++) {
    const edge = Math.min(x, y, wide - 1 - x, high - 1 - y), chip = mix(x >> 2, y >> 2, 76) * 2.4; if (edge < chip - 1.4 || (x + y < 4) || (wide - x + y < 5) || (x + high - y < 5) || (wide - x + high - y < 6)) continue;
    const n = mix(x >> 2, y >> 1, 77) * 0.5 + mix(x, y, 78) * 0.5; p.put(x, y, edge < 3 ? x < 3 || y < 3 ? a : d : x < 8 && edge < 5 || y < 5 ? b : x > wide - 6 || y > high - 6 ? d : n < 0.2 ? d : n > 0.78 ? b : c);
  }
  for (const [x, y] of [[4, high - 5], [5, high - 5], [4, high - 6], [6, high - 4], [wide - 7, high - 5], [wide - 6, high - 6], [wide - 6, high - 5]]) p.put(x, y, "j");
  draw(p, { cut: e, shine: a, dark: d }); const image = toImage(p.rows); image.className = "slab"; return image;
}
const carve = (p, x, y, w, h, tone, lit) => { p.rect(x, y, w, h, lit ? RUNE_LIT[1] : tone.cut); if (lit) p.rect(x + 1, y + 1, Math.max(1, w - 2), Math.max(1, h - 2), RUNE_LIT[0]); else { p.rect(x, y + h, w, 1, tone.shine); p.rect(x + w, y + 1, 1, h, tone.shine); } }; // eingeritzt, das Licht fällt von oben links
function rhythmSlab(rhythm) { // Punkte und Striche
  const long = [...rhythm].reduce((sum, beat) => sum + (beat === "–" ? 17 : 8), -4);
  const wide = Math.max(96, long + 28); return slab(wide, 40, (p, tone) => { let x = Math.round((wide - long) / 2); for (const beat of rhythm) { const w = beat === "–" ? 13 : 4; carve(p, x, 18, w, 4, tone); x += w + 4; } for (const [x0, y0, x1, y1] of [[10, 8, 22, 12], [wide - 16, 30, wide - 8, 26], [wide - 26, 7, wide - 22, 13]]) p.line(x0, y0, x1, y1, tone.dark); });
}
function leverSlab(code) { // Hebel von links nach rechts, hoch oder runter
  return slab(24 + code.length * 18, 48, (p, tone) => code.forEach((down, i) => { const x = 20 + i * 18; carve(p, x - 4, 24, 10, 4, tone); p.rect(x, down ? 28 : 13, 2, 11, tone.cut); carve(p, x - 2, down ? 35 : 10, 6, 5, tone); }));
}
function knockSlab(lit) { // der Klopfstein ganz nah
  return slab(72, 56, (p, tone) => { for (let a = 0.6; a < 22; a += 0.05) { const r = 1 + a * 1.02; if (r < 22) { const x = Math.round(36 + Math.cos(a) * r), y = Math.round(28 + Math.sin(a) * r); if (lit) { p.put(x, y, RUNE_LIT[r < 8 ? 0 : r < 16 ? 1 : 2]); p.put(x + 1, y, RUNE_LIT[r < 12 ? 1 : 2]); } else { p.put(x, y, tone.cut); if (p.rows[y + 1]?.[x + 1] !== tone.cut) p.put(x + 1, y + 1, tone.shine); } } } });
}
