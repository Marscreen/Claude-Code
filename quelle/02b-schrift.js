// PIXELSCHRIFT: 3 x 5 Punkte pro Zeichen. Jede Ziffer ist eine Zeile (4 = links, 2 = Mitte, 1 = rechts).
const GLYPHS = {
  A: "25755", B: "65656", C: "34443", D: "65556", E: "74647", F: "74644", G: "34553", H: "55755", I: "72227", J: "11152", K: "55655", L: "44447", M: "57755",
  N: "65555", O: "25552", P: "65644", Q: "25563", R: "65655", S: "34216", T: "72222", U: "55557", V: "55552", W: "55775", X: "55255", Y: "55222", Z: "71247",
  0: "75557", 1: "26227", 2: "61247", 3: "71317", 4: "55711", 5: "74616", 6: "34757", 7: "71222", 8: "75757", 9: "75716",
  "!": "22202", "?": "61202", ".": "00002", ",": "00024", "-": "00700", "+": "02720", ":": "02020", "/": "11244", "%": "51245", "'": "22000",
};
const texts = new Map();
function textImage(text, color) {
  const key = text + color;
  let image = texts.get(key);
  if (!image) {
    if (texts.size > 200) texts.clear();
    const letters = [...text.toUpperCase().replace(/ß/g, "SS")], p = new Painter(letters.length * 4 + 1, 9);
    letters.forEach((letter, i) => {
      const dots = "ÄÖÜ".indexOf(letter), glyph = GLYPHS["AOU"[dots] ?? letter], left = 1 + i * 4;
      if (!glyph) return;
      [...glyph].forEach((row, y) => { for (let x = 0; x < 3; x++) if (row & 4 >> x) p.put(left + x, 3 + y, "w"); });
      if (dots >= 0) { p.put(left, 1, "w"); p.put(left + 2, 1, "w"); }
    });
    texts.set(key, image = toImage(p.outline().rows, { colors: { ...COLORS, w: color } }));
  }
  return image;
}
function writeText(text, x, y, color = "#f0ece0") { // x = Mitte, y = Oberkante, beides auf dem Bildschirm
  const image = textImage(text, color);
  ctx.drawImage(image, Math.round(x - image.width / 2), Math.round(y));
}
// Aufsteigende Zahlen und Wörter in der Welt
let floaters = [];
function floatText(text, x, y, color = "#f0ece0") {
  const near = floaters.filter(f => f.t < 12 && Math.abs(f.x - x) < 14 && Math.abs(f.y - y) < 8).length;
  floaters.push({ text: String(text), x: x + (near % 3 - 1) * near * 4, y: y - near * 3, color, t: 0 });
}
function updateFloaters() {
  for (const f of floaters) f.t++;
  floaters = floaters.filter(f => f.t < 52);
}
function drawFloaters() {
  for (const f of floaters) {
    ctx.globalAlpha = Math.min(1, (52 - f.t) / 14);
    writeText(f.text, f.x - camera.x, f.y - camera.y - 14 * (1 - (1 - Math.min(1, f.t / 30)) ** 2), f.color);
  }
  ctx.globalAlpha = 1;
}
