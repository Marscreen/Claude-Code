// BILDER DER MITBEWOHNER: sechs Gesichter, sechs Figuren im Stil der eigenen und der Käfig, in dem man sie findet
const LODGER_LOOKS = { // Nummern aus der Auswahl für die eigene Figur
  rieke: { hair: 2, hairTone: 6, skin: 1, coat: 2, cloth: 6, scarf: 1 }, balduin: { hair: 4, face: 1, skin: 2, coat: 3, cloth: 5, scarf: 6 }, jette: { hair: 5, hairTone: 1, face: 2, skin: 3, coat: 1, cloth: 2, scarf: 7 },
  ottilie: { hair: 6, hairTone: 4, skin: 0, coat: 2, cloth: 7, scarf: 3 }, quast: { hair: 0, hairTone: 5, face: 3, skin: 4, coat: 1, cloth: 4, scarf: 1 }, pim: { hair: 3, hairTone: 3, skin: 0, coat: 0, cloth: 1, scarf: 2, small: true },
};
const ring = (p, cx, cy, r, key) => { for (let a = 0; a < 6.28; a += 0.12) p.put(cx + Math.cos(a) * r, cy + Math.sin(a) * r, key); };
Object.assign(MORE_FACES, {
  rieke(p, { cx, glow, shoulders, face, eyes }) { // Brille, Dutt, Kochlöffel
    glow(9, 44, 22, "Z", "f"); shoulders(["#7c5494", "#5e3c74", "#402850"], 18, 39); p.poly([[cx - 9, 56], [cx - 6, 41], [cx + 6, 41], [cx + 9, 56]], (x, y) => (x + y) % 7 ? "w" : "e"); ball(p, cx + 1, 7, 6, 5, ["w", "0", "1"], 0.4); ball(p, cx, 16, 11, 7, ["w", "0", "1"], 0.4); face(["#f4d8c0", "#ecc8ac", "#c89c80"], 9, 11, 26);
    p.poly([[cx - 10, 24], [cx - 8, 15], [cx, 13], [cx + 8, 15], [cx + 10, 24], [cx + 6, 18], [cx - 5, 18]], (x, y) => (x + y) % 4 ? "0" : "1"); eyes(26, 4); for (const s of [-1, 1]) { ring(p, cx + s * 4.5, 26.5, 4, "#8c6a34"); p.rect(cx + s * 7 - 1, 32, 3, 1, "#e0a08c"); } p.rect(cx - 1, 26, 2, 1, "#8c6a34"); p.rect(cx - 1, 29, 3, 2, "#c89c80"); p.rect(cx - 3, 34, 6, 1, "#a04a44"); p.put(cx + 3, 33, "#a04a44");
    bone(p, 55, 54, 58, 32, 3.4, 3, ["t", "T", "U"]); ball(p, 58, 27, 4.4, 6, ["t", "T", "U"], 0); ball(p, 57, 26, 2.4, 3.4, ["T", "U", "U"], 0);
  },
  balduin(p, { cx, glow, shoulders, face, eyes }) { // Glatze, Vollbart, Ruß, Hammer
    glow(58, 46, 24, "Z", "f"); shoulders(["#b8a888", "#94866a", "#6c604c"], 23, 39); p.poly([[cx - 12, 56], [cx - 9, 42], [cx + 9, 42], [cx + 12, 56]], (x, y) => (x + y * 3) % 17 ? "#6a4630" : "#4a3020"); face(["#d8ac80", "#c89868", "#94683e"], 11, 13, 24); p.rect(cx - 6, 13, 5, 2, "#f4d8b0"); eyes(23, 5); for (const s of [-1, 1]) p.rect(cx + s * 5 - 3, 20, 6, 2, "i"); p.rect(cx - 1, 25, 3, 4, "#94683e");
    ball(p, cx, 38, 12, 10, ["H", "h", "i"], 0.8); p.rect(cx - 7, 31, 15, 3, (x, y) => (x + y) % 3 ? "h" : "i"); p.rect(cx - 2, 34, 5, 1, "k"); for (const [x, y] of [[-8, 17], [-7, 18], [7, 27], [8, 26], [6, 28], [3, 12]]) p.put(cx + x, y, "#5a4a40"); bone(p, 9, 55, 11, 32, 3.6, 3.4, ["t", "T", "U"]); p.rect(3, 24, 16, 9, (x, y) => y < 2 ? "J" : x > 12 || y > 6 ? "W" : "Q");
  },
  jette(p, { cx, shoulders, face, eyes }) { // Kapuze, Narbe, Bogen auf dem Rücken
    for (let a = -1.35; a < 1.35; a += 0.03) for (const r of [0, 1]) p.put(8 + Math.cos(a) * (15 + r) - 6, 28 + Math.sin(a) * 27, r ? "T" : "t"); p.line(5, 3, 5, 53, "e"); shoulders(["#5a8450", "#3e6240", "#2a442e"], 19, 39); ball(p, cx, 22, 14, 17, ["#5a8450", "#3e6240", "#2a442e"], 0.3); ball(p, cx, 26, 10, 12, ["k", "k", "k"], 0); face(["#c88c5c", "#b87c50", "#8f5c3a"], 8, 11, 27); p.poly([[cx - 9, 24], [cx - 6, 16], [cx + 6, 16], [cx + 9, 24], [cx + 2, 19], [cx - 3, 22]], (x, y) => (x + y) % 5 ? "#2e2836" : "#454054");
    eyes(26, 4); for (const s of [-1, 1]) p.line(cx + s * 2, 24, cx + s * 6, 23, "#2e2836"); p.line(cx + 5, 21, cx + 3, 33, "#e8a890"); p.rect(cx - 1, 29, 2, 2, "#8f5c3a"); p.rect(cx - 3, 34, 6, 1, "#7a3a34"); p.rect(cx - 12, 39, 24, 3, (x, y) => y > 1 ? "#a45424" : "#dc7834");
    for (const [x, y] of [[54, 14], [58, 12], [62, 15]]) { p.line(x, y, x - 5, 44, "T"); p.rect(x - 1, y - 3, 3, 6, "#c8323f"); }
  },
  ottilie(p, { cx, glow, shoulders, face, eyes }) { // Strohhut, Zöpfe, Sommersprossen
    glow(12, 24, 22, "Z", "f"); shoulders(["#d0a848", "#b08838", "#84642c"], 16, 41); p.rect(cx - 7, 45, 14, 11, (x, y) => (x + y) % 6 ? "#6c945c" : "#4c7044"); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) ball(p, cx + s * (10 + (i > 3 ? 1 : 0)), 26 + i * 3.4, 2.6, 2.2, ["#cc6c40", "#a8482c", "#7a3020"], 0); for (const s of [-1, 1]) p.rect(cx + s * 11 - 2, 44, 5, 2, "#5c9450"); face(["#f0c49c", "#eab98c", "#c48c68"], 9, 10, 28);
    p.rect(cx - 9, 17, 18, 5, (x, y) => (x + y) % 3 ? "#a8482c" : "#cc6c40"); ball(p, cx, 10, 10, 7, ["#ecd084", "#d0a858", "#a07c3c"], 0.2); ball(p, cx, 17, 21, 3.6, ["#ecd084", "#d0a858", "#a07c3c"], 0); p.rect(cx - 10, 13, 20, 2, "#5c9450"); eyes(28, 4, "d"); for (const [x, y] of [[-6, 31], [-4, 32], [-7, 32], [5, 31], [7, 32], [4, 33]]) p.put(cx + x, y, "#b06a44"); p.rect(cx - 1, 30, 2, 2, "#c48c68"); p.rect(cx - 3, 35, 7, 1, "#a04a44"); p.put(cx - 4, 34, "#a04a44"); p.put(cx + 4, 34, "#a04a44");
    p.line(56, 54, 57, 38, "#4c7044"); for (const [x, y] of [[52, 36], [62, 36], [57, 31], [57, 40]]) ball(p, x, y, 3, 3, ["#fff4c8", "#e8d890", "#c0a860"], 0); ball(p, 57, 36, 2.4, 2.4, ["f", "f", "F"], 0);
  },
  quast(p, { cx, glow, shoulders, face, eyes }) { // Einglas, Schnauzer, sehr sauberer Kragen
    glow(57, 20, 20, "Z", "f"); shoulders(["#4a4654", "#34303e", "#1e1a26"], 18, 39); p.poly([[cx - 7, 38], [cx, 50], [cx + 7, 38]], "w"); p.rect(cx - 1, 42, 3, 9, "#8c1f30"); for (const s of [-1, 1]) ball(p, cx + s * 9, 19, 4, 7, ["#c4c4cc", "#a0a0ac", "#6c6c7a"], 0.6); face(["#9c6848", "#8a583a", "#683f2a"], 9, 12, 25); p.poly([[cx - 9, 20], [cx - 7, 12], [cx + 3, 10], [cx + 9, 14], [cx + 9, 20], [cx + 4, 15], [cx - 4, 16]], (x, y) => (x + y) % 4 ? "#a0a0ac" : "#c4c4cc"); eyes(25, 4); p.rect(cx - 6, 22, 5, 1, "#a0a0ac"); p.line(cx + 2, 22, cx + 7, 20, "#a0a0ac");
    ring(p, cx + 4.5, 25.5, 4.4, "#ffd866"); p.put(cx + 3, 23, "w"); for (let i = 0; i < 9; i++) p.put(cx + 9 + i * 0.7, 28 + i * 1.8, i % 2 ? "#ffd866" : "#a87c28"); p.rect(cx - 1, 27, 3, 4, "#683f2a"); for (const s of [-1, 1]) p.poly([[cx, 32], [cx + s * 9, 31], [cx + s * 7, 34], [cx, 35]], (x, y) => (x + y) % 3 ? "#a0a0ac" : "#c4c4cc"); p.rect(cx - 2, 36, 5, 1, "#4a2820");
    for (const [x, tone] of [[6, "#6c9a50"], [14, "#c8323f"]]) { p.rect(x, 39, 7, 13, (a, b) => b < 5 ? "#c8d8dc" : a === 1 ? "#f4f9ff" : tone); p.rect(x + 2, 35, 3, 4, "#a87c4c"); }
  },
  pim(p, { cx, glow, shoulders, face, eyes }) { // Lockenkopf mit Zahnlücke und Zwille
    glow(12, 40, 22, "Z", "f"); shoulders(["#b8404c", "#98323c", "#6c2030"], 14, 44); for (let y = 46; y < 56; y += 4) p.rect(cx - 12, y, 24, 1, "#d8707c"); for (let i = 0; i < 13; i++) { const a = Math.PI * (0.86 + i * 0.107); ball(p, cx + Math.cos(a) * 11, 24 + Math.sin(a) * 11, 4.6, 4.4, ["#ecd084", "#d0a858", "#a07c3c"], 0.3); } ball(p, cx, 19, 11, 8, ["#ecd084", "#d0a858", "#a07c3c"], 0.8); face(["#f4d0ac", "#eab98c", "#c48c68"], 8.6, 9.4, 30);
    for (const [x, y] of [[-6, 21], [-1, 20], [4, 21], [8, 23]]) ball(p, cx + x, y, 3, 2.6, ["#ecd084", "#d0a858", "#a07c3c"], 0); eyes(29, 4, "#345490"); for (const s of [-1, 1]) { p.rect(cx + s * 4, 29, 1, 3, "k"); p.rect(cx + s * 6 - 1, 33, 3, 1, "#e08c74"); } p.rect(cx - 1, 31, 2, 1, "#c48c68"); p.rect(cx - 4, 35, 8, 2, "w"); p.rect(cx, 35, 2, 2, "k"); p.rect(cx - 4, 37, 8, 1, "#a04a44"); p.line(cx + 5, 33, cx + 7, 35, "#5a4a40");
    bone(p, 57, 55, 57, 42, 3.4, 3.4, ["t", "T", "U"]); bone(p, 57, 43, 52, 33, 3, 2.6, ["t", "T", "U"]); bone(p, 57, 43, 62, 33, 3, 2.6, ["t", "T", "U"]); p.line(52, 34, 57, 38, "#7a3020"); p.line(62, 34, 57, 38, "#7a3020");
  },
});
function paintCage(front, open) { // Käfig aus Ästen, mit Draht zusammengebunden. front = die Stäbe vor der Person
  const p = new Painter(26, 36, 71), wood = ["t", "T", "U"], dark = ["U", "U", "k"];
  if (!front) { p.rect(3, 29, 20, 4, (x, y) => (x + y * 2) % 5 ? "f" : "Y"); for (const x of [6, 11, 16, 20]) bone(p, x, 8, x, 28, 2, 2, dark); for (let x = 3; x < 23; x++) p.put(x, 28, "k"); return p.outline().rows; }
  bone(p, 2, 32, 24, 32, 3, 3, wood); bone(p, 2, 7, 24, 7, 3, 3, wood); bone(p, 3, 8, 13, 2, 2.6, 2.6, wood); bone(p, 23, 8, 13, 2, 2.6, 2.6, wood); ring(p, 13, 1.6, 1.6, "Q"); for (const x of [3, 23]) { bone(p, x, 7, x, 32, 2.6, 2.6, wood); p.rect(x - 1, 9, 3, 1, "Q"); p.rect(x - 1, 30, 3, 1, "W"); } p.outline();
  if (!open) { for (const x of [7, 18]) for (let y = 9; y < 31; y++) { p.put(x, y, y % 7 ? "t" : "Q"); p.put(x + 1, y, "U"); } p.rect(18, 17, 7, 8, "k"); p.rect(19, 18, 5, 6, (x, y) => y < 1 || x < 1 ? "J" : x > 3 || y > 4 ? "W" : "Q"); p.rect(21, 20, 1, 3, "k"); p.rect(20, 15, 4, 3, (x, y) => y < 1 || x < 1 || x > 2 ? "Q" : "."); } return p.rows;
}
Object.assign(ICONS, { kaefig: icon16(p => { for (const x of [3, 7, 11]) bone(p, x, 5, x, 14, 1.6, 1.6, ["t", "T", "U"]); bone(p, 2, 14, 13, 14, 2, 2, ["t", "T", "U"]); bone(p, 2, 5, 13, 5, 2, 2, ["t", "T", "U"]); p.line(3, 4, 7, 1, "T"); p.line(12, 4, 8, 1, "T"); p.rect(8, 9, 4, 4, "Q"); p.put(9, 10, "k"); }) });
