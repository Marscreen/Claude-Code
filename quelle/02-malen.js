// WERKZEUGE ZUM MALEN
const TILE = 16;
function mix(a, b, c) { // gleichmäßige Zufallszahl 0..1, immer gleich bei gleicher Eingabe
  let h = Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 1274126177);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const loop = (n, size) => ((n % size) + size) % size; // Rest, auch bei negativen Zahlen immer positiv
function newCanvas(width, height) {
  const c = document.createElement("canvas");
  c.width = width; c.height = height;
  return c;
}
function toImage(rows, { mirror = false, colors = COLORS } = {}) {
  const width = rows[0].length, image = newCanvas(width, rows.length), c = image.getContext("2d");
  rows.forEach((row, y) => { for (let x = 0; x < width; x++) {
    if (row[x] === ".") continue;
    c.fillStyle = colors[row[x]] ?? row[x]; // auch fertige Farbwerte sind erlaubt
    c.fillRect(mirror ? width - 1 - x : x, y, 1, 1);
  } });
  return image;
}
// Leinwand aus Buchstaben mit ein paar Pinseln
class Painter {
  constructor(width, height, salt = 0) {
    this.width = width; this.height = height; this.salt = salt;
    this.rows = Array.from({ length: height }, () => Array(width).fill("."));
  }
  put(x, y, key) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.rows[y][x] = key;
  }
  rect(x, y, width, height, key) {
    for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) this.put(x + i, y + j, typeof key === "function" ? key(i, j) : key);
  }
  frame(x, y, width, height, key) {
    this.rect(x, y, width, 1, key); this.rect(x, y + height - 1, width, 1, key);
    this.rect(x, y, 1, height, key); this.rect(x + width - 1, y, 1, height, key);
  }
  // Laub aus vielen kleinen Büscheln; tones = vier Stufen von hell nach dunkel
  foliage(cx, cy, rx, ry, tones) {
    const tufts = [];
    const count = Math.round(rx * ry * 0.55) + 6;
    for (let i = 0; i < count; i++) {
      const angle = mix(i, this.salt, cx) * Math.PI * 2, r = Math.sqrt(mix(i, this.salt, cy + 50));
      tufts.push([Math.cos(angle) * r * (rx - 2), Math.sin(angle) * r * (ry - 1.5)]);
    }
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
      if ((x / (rx + 0.3)) ** 2 + (y / (ry + 0.3)) ** 2 <= 1) this.put(cx + x, cy + y, tones[3]);
    tufts.sort((a, b) => b[1] - a[1]);
    for (const [tx, ty] of tufts) {
      const base = Math.max(0, Math.min(2, Math.round(1.3 + tx / rx * 0.8 + ty / ry * 1.5)));
      const shape = [[-1, -1, 0], [0, -1, 0], [-2, 0, 0], [-1, 0, 0], [0, 0, 0], [1, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [2, 1, 1]];
      for (const [x, y, darker] of shape) this.put(cx + tx + x, cy + ty + y, tones[base + darker]);
    }
  }
  // Ast oder Stamm mit Rindenstruktur; tones = hell, mittel, dunkel
  limb(x0, y0, x1, y1, w0, w1, tones) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, w = Math.max(1, Math.round(w0 + (w1 - w0) * t));
      const left = Math.round(x0 + (x1 - x0) * t - w / 2), y = Math.round(y0 + (y1 - y0) * t);
      for (let n = 0; n < w; n++) {
        const streak = mix(n, Math.floor(y / 4), this.salt + 7) < 0.25 ? 1 : 0;
        this.put(left + n, y, tones[Math.min(2, Math.floor(n / w * 2.6) + (w > 3 ? streak : 0))]);
      }
    }
  }
  poly(points, key) { // gefülltes Vieleck
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
      let inside = false;
      points.forEach(([ax, ay], i) => {
        const [bx, by] = points[(i + 1) % points.length], px = x + 0.5, py = y + 0.5;
        if (ay > py !== by > py && px < (bx - ax) * (py - ay) / (by - ay) + ax) inside = !inside;
      });
      if (inside) this.put(x, y, typeof key === "function" ? key(x, y) : key);
    }
  }
  line(x0, y0, x1, y1, key) {
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
    for (let i = 0; i <= steps; i++) this.put(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, key);
  }
  stamp(other, x, y) { // legt ein anderes Bild darüber
    other.rows.forEach((row, j) => row.forEach((key, i) => { if (key !== ".") this.put(x + i, y + j, key); }));
  }
  outline() {
    const source = this.rows, filled = (x, y) => ![".", "_"].includes(source[y]?.[x] ?? ".");
    this.rows = source.map((row, y) => row.map((key, x) => filled(x, y) ? key
      : filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1) ? "k" : key));
    return this;
  }
  shadow(cx, cy, rx, ry) { // nur dort, wo noch nichts gemalt ist
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
      if ((x / rx) ** 2 + (y / ry) ** 2 <= 1 && this.rows[cy + y]?.[cx + x] === ".") this.put(cx + x, cy + y, "_");
    return this;
  }
}
