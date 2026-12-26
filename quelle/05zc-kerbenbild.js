// Symbol für die Kerben: ein Türpfosten mit eingeritzten Strichen
Object.assign(ICONS, { kerben: icon16(p => {
  p.rect(4, 1, 8, 14, (x, y) => x < 1 ? "t" : x > 5 ? "U" : (x + y * 3) % 11 ? "T" : "U"); p.rect(3, 0, 10, 1, "t"); p.rect(3, 15, 10, 1, "U");
  for (const [y, wide] of [[3, 5], [6, 4], [8, 6], [11, 4]]) { p.rect(5, y, wide, 1, "f"); p.rect(5, y + 1, wide, 1, "k"); }
}) });
