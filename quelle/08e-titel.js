// DER SCHRIFTZUG: „Rindenblut", aus Ästen gelegt. Das untere Wort hat sich vollgesogen und tropft. Er steht beim Start kurz über dem Bild und hält niemanden auf.
const BOUGHS = { // Breite des Buchstabens, dann seine Äste: [x, y, x, y, Dicke]
  R: [23, [3, 0, 3, 28, 6], [3, 3, 14, 4, 5], [14, 4, 18, 9, 5], [18, 9, 13, 14, 5], [13, 14, 3, 15, 4], [8, 15, 20, 28, 5]],
  I: [6, [3, 0, 3, 28, 6]],
  N: [23, [3, 0, 3, 28, 6], [4, 2, 19, 26, 5], [20, 0, 20, 28, 5]],
  D: [22, [3, 0, 3, 28, 6], [3, 3, 12, 4, 5], [12, 4, 19, 12, 5], [19, 12, 12, 24, 5], [12, 24, 3, 25, 5]],
  E: [18, [3, 0, 3, 28, 6], [3, 3, 16, 2, 5], [3, 14, 13, 13, 4], [3, 25, 16, 26, 5]],
  B: [22, [3, 0, 3, 28, 6], [3, 3, 14, 3, 5], [14, 3, 16, 9, 5], [16, 9, 3, 13, 4], [6, 13, 16, 15, 4], [16, 15, 18, 21, 5], [18, 21, 3, 26, 5]],
  L: [18, [3, 0, 3, 28, 6], [3, 25, 16, 26, 5]],
  U: [23, [3, 0, 3, 20, 6], [3, 20, 8, 26, 5], [8, 26, 15, 26, 5], [15, 26, 20, 19, 5], [20, 19, 20, 0, 5]],
  T: [23, [0, 3, 22, 2, 5], [11, 3, 11, 28, 6]],
};
const DRY_WOOD = ["#1c110b", "#33200f", "#50331c", "#74492a", "#97683c", "#c4935a"], SOAKED = ["#22060d", "#440b18", "#741226", "#a31c32", "#cc3644", "#f4868a"];
function paintTitle(flat) { // flat = beide Wörter nebeneinander, wenn das Handy quer liegt
  const W = flat ? 254 : 148, H = flat ? 56 : 92, p = new Sheet(W, H), solid = (x, y) => { const n = p.at(x, y); return n >= 0 && p.dots[n] !== 0; };
  const bough = ([ax, ay, bx, by, thick], x0, y0, tones, s) => {
    const dx = bx - ax, dy = by - ay, long = Math.hypot(dx, dy), nx = -dy / long, ny = dx / long, r = thick / 2;
    for (let y = Math.floor(Math.min(ay, by) - r - 2); y <= Math.max(ay, by) + r + 2; y++) for (let x = Math.floor(Math.min(ax, bx) - r - 2); x <= Math.max(ax, bx) + r + 2; x++) {
      const along = ((x - ax) * dx + (y - ay) * dy) / long, off = (x - ax) * nx + (y - ay) * ny, half = r + (soft(along / 3.4, s) - 0.5) * 1.5; if (along < -0.6 || along > long + 0.6 || Math.abs(off) > half) continue;
      const light = -(nx * 0.5 + ny * 0.86) * off / half, grain = cloudy(along / 7, off / 1.1 + 9, s) - 0.5, knot = mix(Math.round(along / 6), s, 4) < 0.12 && Math.abs(off) < 1 ? -0.4 : 0;
      const v = Math.max(0, Math.min(0.999, 0.47 + light * 0.38 + grain * 0.7 + knot)) * tones.length; p.put(x0 + x, y0 + y, tones[Math.floor(v)]);
    }
  };
  const word = (text, x, y, tones, salt) => [...text].map((letter, i) => { const [wide, ...boughs] = BOUGHS[letter], at = x, tilt = Math.round((mix(i, salt, 2) - 0.5) * 3); boughs.forEach((one, n) => bough(one, at, y + tilt, tones, salt + i * 13 + n * 5)); x += wide + 3; return [at, y + tilt]; });
  const wide = text => [...text].reduce((n, letter) => n + BOUGHS[letter][0] + 3, -3), upper = word("RINDEN", flat ? 6 : Math.round((W - wide("RINDEN")) / 2), 5, DRY_WOOD, 3), lower = word("BLUT", flat ? wide("RINDEN") + 17 : Math.round((W - wide("BLUT")) / 2) + 2, flat ? 7 : 40, SOAKED, 50);
  const run = (x, y, long, thick = 1) => { for (let i = 0; i < long; i++) { const px = x + Math.round((soft(i / 6, x) - 0.5) * 1.6); p.put(px, y + i, "#c8323f"); if (thick > 1 && i < long - 3) p.put(px + 1, y + i, "#8c1f34"); } const px = x + Math.round((soft(long / 6, x) - 0.5) * 1.6); p.rect(px - 1, y + long - 2, 3, 3, "#c8323f"); p.put(px, y + long - 3, "#c8323f"); p.put(px, y + long + 1, "#a01c30"); p.put(px - 1, y + long - 2, "#f4868a"); p.put(px + 1, y + long, "#8c1f34"); };
  for (const [letter, x, y, long] of [[0, 14, 14, 9], [2, 19, 21, 11], [3, 3, 9, 8], [5, 3, 25, 7]]) run(upper[letter][0] + x, upper[letter][1] + y, long); // Harz aus der Rinde
  for (const [letter, x, y, long] of [[0, 3, 27, 13], [0, 13, 25, 6], [1, 12, 27, 8], [2, 11, 27, 17], [3, 11, 28, 11]]) run(lower[letter][0] + x, lower[letter][1] + y, long, 2);
  for (const [letter, x, y, way] of [[0, 1, 1, -1], [3, 13, 3, 1], [5, 22, 1, 1]]) { const [cx, cy] = [upper[letter][0] + x, upper[letter][1] + y]; p.line(cx, cy, cx + way * 3, cy - 4, "#50331c"); for (const [lx, ly] of [[3, -5], [5, -3], [1, -4]]) { p.rect(cx + way * lx - (way < 0 ? 1 : 0), cy + ly, 2, 2, "#4f8a44"); p.put(cx + way * lx, cy + ly, "#7fb458"); } } // ein paar Blätter leben noch
  const shape = Array.from(p.dots, dot => dot !== 0), full = (x, y) => x >= 0 && y >= 0 && x < W && y < H && shape[y * W + x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!full(x, y)) { if (full(x - 1, y) || full(x + 1, y) || full(x, y - 1) || full(x, y + 1) || full(x - 1, y - 1)) p.put(x, y, "#0b070a"); else if (full(x - 1, y - 2) || full(x, y - 2) || full(x - 2, y - 2)) p.dots[p.at(x, y)] = 0xa00a070b; }
  return p.image();
}
let titleTicks = 0; // zählt nur, solange kein Fenster offen ist. Solange der Schriftzug steht, sind die Anzeigen am Rand ausgeblendet
function updateTitle() {
  if (titleTicks > 250) return; const old = $("title");
  if (panel || vitals.dead) { if (titleTicks) { titleTicks = 999; old?.remove(); document.body.classList.remove("titled"); } return; }
  if (++titleTicks === 1) document.body.classList.add("titled");
  if (titleTicks === 12) {
    const flat = innerWidth > innerHeight, image = paintTitle(flat), { style } = image; image.id = "title"; document.body.append(image);
    Object.assign(style, { width: image.width * unit + "px", height: image.height * unit + "px", left: Math.round((innerWidth / unit - image.width) / 2) * unit + "px", top: Math.max(4, Math.round(innerHeight / unit / 2 - (flat ? 72 : 116))) * unit + "px" }); void image.offsetWidth; image.className = "show";
  }
  if (titleTicks === 180) { old.className = ""; document.body.classList.remove("titled"); } if (titleTicks === 250) old.remove();
}
