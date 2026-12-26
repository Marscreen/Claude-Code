// BILDER FÜR DIE RUNEN: die Siegel des Altars und die Hand, in die er sie brennt
const RUNE_TONES = { glut: ["#fff0b0", "#ffa040", "#b8401c", "#4c1a18"], frost: ["#f4fbff", "#98dcf4", "#4a80b4", "#1c2e50"], blut: ["#ffd0d4", "#f05060", "#98203c", "#3e1026"], mond: ["#fff0d8", "#f0906c", "#8c4a7c", "#2c1838"] }; // hell, Farbe, Schatten, Grund
const RUNE_SIGNS = { // 9 breit, 9 hoch
  glut: ["....#....", "...##....", "...###.#.", ".#.####..", ".##.####.", "###..###.", "##.#..##.", "##.##.##.", ".##..##.."],
  frost: ["#...#...#", ".#..#..#.", "..#.#.#..", "...###...", "#########", "...###...", "..#.#.#..", ".#..#..#.", "#...#...#"],
  blut: ["....#....", "...###...", "...#.#...", "..##.##..", "..#...#..", ".##.#.##.", ".#.###.#.", ".##.#.##.", "..#####.."],
  mond: ["...###...", ".##......", ".#....#..", "##...###.", "##....#..", "##.......", ".#......#", ".###..##.", "...###..."],
};
function runeArt(kind, level) { // Täfelchen mit Zeichen, darunter so viele Punkte wie Stufen
  const p = new Painter(16, 16, 5), [light, tone, shade, ground] = RUNE_TONES[kind];
  p.rect(1, 0, 14, 16, (x, y) => { const edge = Math.min(x, 13 - x) + Math.min(y, 15 - y); return edge < 1 ? "." : x === 0 || y === 0 || x === 13 || y === 15 || edge < 3 ? "k" : x === 1 || y === 1 ? shade : ground; });
  RUNE_SIGNS[kind].forEach((row, y) => [...row].forEach((dot, x) => { if (dot === "#") p.put(x + 4, y + 2, y < 4 ? light : tone); }));
  for (let i = 0; i < 3; i++) p.rect(5 + i * 3, 12, 1, 2, i < level ? light : "k");
  return p.rows;
}
for (const kind of Object.keys(RUNE_SIGNS)) for (let level = 1; level < 4; level++) ICONS["rune" + kind + level] = runeArt(kind, level);
ICONS.blut = icon16(p => { p.poly([[8, 1], [12.4, 8], [12, 12], [8, 14.4], [4, 12], [3.6, 8]], (x, y) => x < 6 && y > 7 && y < 11 ? "7" : x > 10 || y > 12 ? "x" : x > 8 ? "9" : "8"); });
ICONS.gabe = icon16(p => { p.poly([[2, 9], [14, 9], [12, 13], [4, 13]], (x, y) => y < 10 ? "J" : x > 10 ? "W" : "Q"); p.rect(6, 13, 4, 1, "W"); p.poly([[8, 1], [10.6, 5], [10, 8], [6, 8], [5.4, 5]], (x, y) => y < 4 ? "z" : x < 8 ? "Z" : "F"); p.put(8, 6, "w"); }); // Schale mit Flamme

function paintPalm(kind, level, skin) { // offene Hand über dem roten Tuch, das Zeichen glüht darin
  const p = new Painter(68, 56, 67), cx = 34, [light, tone, shade, ground] = RUNE_TONES[kind] ?? ["#8c7c64", "#5a4840", "#3a2c30", "#241c24"];
  p.rect(0, 0, 68, 56, (x, y) => (x * 3 + y * 5) % 17 === 0 ? "X" : "k");
  const glow = (x0, y0, r, a, b) => { for (let y = 0; y < 56; y++) for (let x = 0; x < 68; x++) { const far = Math.hypot(x - x0, y - y0) / r; if (far < 1 && mix(x, y, 8) > far * 1.15) p.put(x, y, far < 0.45 ? a : b); } };
  glow(9, 16, 13, "f", "F"); glow(59, 16, 13, "f", "F"); if (level) glow(cx, 34, 30, shade, ground);
  for (const x of [8, 57]) { p.rect(x, 19, 4, 26, (i, j) => (i + j * 3) % 11 === 0 ? "w" : i > 2 ? "E" : i ? "e" : "w"); p.put(x + 4, 24, "e"); p.put(x - 1, 30, "e"); p.rect(x + 1, 17, 2, 2, "k"); p.poly([[x + 2, 9], [x + 4, 14], [x + 2, 17], [x, 14]], (i, j) => j < 12 ? "z" : i < x + 2 ? "w" : "Z"); } // Kerzen
  p.rect(0, 44, 68, 12, (x, y) => y < 2 ? "G" : (x + y) % 9 === 0 ? "x" : x % 13 < 2 ? "R" : "r"); p.rect(0, 46, 68, 1, (x) => x % 6 < 3 ? "g" : "G"); // Tuch
  for (const [x, top, lean] of [[-11, 15, -3], [-4.5, 9, -1], [2.5, 8, 0.6], [9.5, 13, 2.6]]) { bone(p, cx + x, 30, cx + x + lean, top, 6.4, 5, skin); p.rect(Math.round(cx + x + lean) - 1, top - 2, 3, 2, skin[0]); for (const s of [0.36, 0.66]) p.rect(Math.round(cx + x + lean * s) - 2, Math.round(30 + (top - 30) * s), 4, 1, skin[2]); }
  bone(p, cx - 11, 41, cx - 21, 29, 7, 5, skin); ball(p, cx, 36, 14, 13, skin, 0.06); p.poly([[cx - 9, 45], [cx + 9, 45], [cx + 8, 56], [cx - 8, 56]], (x) => x > cx + 4 ? skin[2] : x < cx - 5 ? skin[0] : skin[1]);
  p.line(cx - 10, 32, cx - 3, 44, skin[2]); p.line(cx - 10, 29, cx + 9, 28, skin[2]); p.line(cx - 8, 27, cx + 4, 25, skin[2]); p.rect(cx - 9, 51, 18, 5, (x, y) => (x * 3 + y) % 7 === 0 ? "E" : y % 2 ? "0" : "w"); // Handlinien, Verband am Gelenk
  if (level) { for (let y = 0; y < 56; y++) for (let x = 0; x < 68; x++) { const far = Math.hypot(x - cx, (y - 36) * 1.05); if (far < 12 && far > 10.4) p.put(x, y, mix(x, y, 3) > 0.3 ? shade : tone); }
    for (const [grow, key] of [[1, () => ground], [0, y => y > 4 ? tone : light]]) RUNE_SIGNS[kind].forEach((row, y) => [...row].forEach((dot, x) => { if (dot === "#") p.rect(cx - 9 + x * 2 - grow, 27 + y * 2 - grow, 2 + grow * 2, 2 + grow * 2, key(y)); })); // verbrannter Rand, darin die Glut
    for (let i = 0; i < 9; i++) p.put(cx - 15 + Math.floor(mix(i, 4, 6) * 32), 8 + Math.floor(mix(i, 5, 6) * 18), i % 2 ? tone : light); }
  return pictureFrame(p);
}
function palmPicture(kind, level) { // frisch gemalt, denn die Haut ist deine
  const copy = toImage(paintPalm(kind, level, [heroTone("s"), heroTone("s"), heroTone("S")])); copy.className = "picture"; return copy;
}
Object.assign(ICONS, { // Zeichen für die Seiten im Buch
  feder: ["..........kkkk..", "........kkwwek..", ".......kwwwek...", "......kwwwek....", ".....kwwewek....", "....kwwewEk.....", "....kwewwek.....", "...kwewwEk......", "...kewwwek......", "...kwwEkk.......", "..kTkkk.........", "..kTk....kkkk...", ".kTk....kxxxk...", ".kk....kxkkkxk..", "........kxxxk...", ".........kkk...."],
  ruine: ["................", "...kkkkk..kk....", "..kJJqqQkkqQk...", "..kJqqWqqqQQk...", ".kJqkkkkkkkQQk..", ".kqWk.....kqQk..", ".kJqk.....kkkk..", ".kqQk......kqk..", ".kWWk.....kqQQk.", ".kJqk.....kWWWk.", ".kqQk.....kJqQk.", ".kJQk.....kqQQk.", ".kWWkk.k..kWWWk.", ".kJqQkkqk.kJqQk.", "kkkkkkkkkkkkkkkk", "................"],
  klingen: ["kk............kk", "kwk..........kwk", "kJwk........kwJk", ".kJwk......kwJk.", "..kJwk....kwJk..", "...kJwk..kwJk...", "....kJwkkwJk....", ".....kJwwJk.....", "......kwJk......", ".kk..kwJJwk..kk.", ".kzkkwJkkJwkkzk.", "..kzzJk..kJzzk..", "...kzk....kzk...", "..kTkzk..kzkTk..", ".kTk.kk..kk.kTk.", ".kk..........kk."],
  kerze: [".......k........", "......kZk.......", "......kzZk......", ".....kZzzk......", ".....kzwzk......", "......kzk.......", ".......k........", ".....kkkkk......", ".....kwwek......", ".....kwwek......", ".....kweEk......", ".....kwwek......", "..kkkkwweEkkk...", "..kJqqqqqqQWkk..", "...kQQQQQQWkQk..", "....kkkkkkk.kk.."],
  zahnrad: ["......kkkk......", "..kkk.kttk.kkk..", ".kttTkkttkkttTk.", ".kttttttttttTTk.", "..ktttTTTTttTk..", "..kttTkkkkTTTk..", "kkktTk....kTTkkk", "kttttk....kTTTTk", "ktttTk....kTTTUk", "kkktTk....kTTkkk", "..kttTkkkkTTUk..", "..ktTTTTTTTTUk..", ".kTTTTTTTTTTUUk.", ".kTTUkkTTkkTUUk.", "..kkk.kTUk.kkk..", "......kkkk......"],
});
