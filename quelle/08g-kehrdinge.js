// DINGE DER KEHRSEITE: Bilder zum späteren Malen, neue Rohstoffe und das Zeug, das man daraus schmiedet
for (let v = 0; v < 8; v++) { later(PROPS, "gravered" + v, () => toImage(paintGravered(v))); later(PROPS, "wurzel" + v, () => toImage(paintRoot(v))); }
for (let stage = 0; stage < ORE_SHARE.length; stage++) for (let v = 0; v < ORE_VARIANTS; v++) later(PROPS, "herzstein" + stage + v, () => toImage(paintOre("blutstein", stage, v), withTones(TONES.herzstein)));
later(images, "growinggravered", () => [paintStump("gravered"), paintSprout("gravered"), paintSapling("gravered"), paintYoung("greyred", 0.55), paintYoung("greyred", 0.78)].map(rows => toImage(rows)));
for (let i = 0; i < 4; i++) later(PROPS, "wurzeltor" + i, () => toImage(paintGate(i))); later(PROPS, "wurzeltor", () => toImage(paintGate(0)));
landArt(images, "wurzelchen", 5, v => { const p = new Painter(12, 9, v + 40); let x = 1, y = 5; for (let i = 0; i < 10; i++) { const nx = x + 1, ny = 5 + Math.sin(i * 0.8 + v * 1.7) * 2.6; p.line(x, y, nx, ny, i % 4 === v % 4 ? "8" : i < 5 ? "o" : "O"); if (i === 4 + v % 3) p.line(nx, ny, nx + 2, ny - 3, "O"); x = nx; y = ny; } return p.rows; });
landArt(images, "bodenauge", 2, v => { const p = new Painter(10, 7, v); p.poly([[0.5, 3.5], [3, 1], [7, 1], [9.5, 3.5], [7, 6], [3, 6]], "9"); p.rect(2, 2, 6, 3, "w"); p.rect(4 + v, 2, 2, 3, "8"); p.put(4 + v, 3, "k"); p.put(1, 3, "7"); return p.rows; });
landArt(images, "milchzahn", 2, v => { const p = new Painter(9, 6, v); for (let i = 0; i < 3 - v; i++) { p.rect(1 + i * 3, 1 + i % 2, 2, 2, "w"); p.put(1 + i * 3, 3 + i % 2, "1"); } return p.rows; });
landArt(images, "blutpfuetze", 2, v => { const p = new Painter(13, 8, v); p.poly(v ? [[1, 4], [4, 1], [9, 1], [12, 4], [8, 7], [3, 7]] : [[0, 3], [5, 2], [8, 0], [12, 3], [10, 6], [4, 6]], (x, y) => y < 3 && x < 6 ? "8" : "9"); return p.rows; });
newItem("graveredholz", { name: "Graveredholz", text: "Warm wie eine Hand. Leg es nicht neben das Bett.", art: LOG_ART, tones: TONES.gravered });
newItem("herzsteinerz", { name: "Herzsteinerz", text: "Zuckt alle paar Sekunden. Muss in den Harzofen.", art: paintLump(17, 0.7), tones: TONES.herzstein });
newItem("herzsteinbarren", { name: "Herzeisen", text: "Hört auch im Barren nicht auf zu klopfen.", art: BAR_ART, tones: TONES.herzstein });
newItem("herzfaser", { name: "Herzfaser", text: "Zäh wie Schweinedarm. Hält alles von drüben zusammen.", art: KEHR_ITEMS.herzfaser() });
