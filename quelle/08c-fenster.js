// FENSTER SIND DINGE: Leder, Holz, Stein, Tuch und Papier, gemalt genau in der Größe des Fensters. 1 Punkt = 1 Fensterpixel (--u).
const LEATHER = ["#2a170e", "#3c2214", "#50301c", "#643e24", "#7a4e2e", "#8e6038"], LEATHER_DARK = ["#1c100a", "#28170e", "#362013", "#442a19", "#54361f"], WINE = ["#2c0e16", "#3c141e", "#4e1c28", "#602632"];
const LININGS = [["#1a1418", "#241a1e", "#2e2226", "#38292c"], ["#161a16", "#1e2620", "#28322a", "#323e34"], ["#1a1410", "#2a2018", "#3a2c20", "#483828"]]; // Futterstoffe
const BRASS = ["#4a3418", "#7a5824", "#b08434", "#dcb45c", "#f8e0a0"], IRON = ["#0e0a10", "#33333f", "#4c4c5c", "#74748a", "#b0b0c4"], THREAD = "#c49a5e", HOLE = "#1e100a";
const PLANK = ["#1c110b", "#281910", "#352216", "#432c1c", "#523823"], RIM = ["#241208", "#4a2a14", "#6c4020", "#8c5a2e", "#b07c42"], STONE = ["#16141c", "#22202a", "#302e3a", "#403e4a", "#52505e"], PARCHMENT = ["#8c7448", "#b09a68", "#c8b484", "#dccb9c"];
const soft = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(i, 0, s) * (1 - u) + mix(i + 1, 0, s) * u; }; // weicher Zufall auf einer Linie
const cloudy = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (mix(i, j, s) * (1 - u) + mix(i + 1, j, s) * u) * (1 - v) + (mix(i, j + 1, s) * (1 - u) + mix(i + 1, j + 1, s) * u) * v; }; // und auf einer Fläche
class Sheet { // Malfläche. pad = so viel darf links und oben über das Fenster hinausragen
  constructor(width, height, left = 0, top = 0) { this.width = width; this.height = height; this.left = left; this.top = top; this.dots = new Uint32Array(width * height); }
  at(x, y) { x = Math.floor(x) + this.left; y = Math.floor(y) + this.top; return x >= 0 && y >= 0 && x < this.width && y < this.height ? y * this.width + x : -1; }
  put(x, y, color) { const i = this.at(x, y); if (i >= 0) this.dots[i] = color ? ink(color) : 0; }
  rect(x, y, w, h, color) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, color); }
  frame(x, y, w, h, color) { this.rect(x, y, w, 1, color); this.rect(x, y + h - 1, w, 1, color); this.rect(x, y, 1, h, color); this.rect(x + w - 1, y, 1, h, color); }
  line(ax, ay, bx, by, color) { const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1; for (let i = 0; i <= n; i++) this.put(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), color); }
  dim(x, y, w, h, share) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = this.at(x + i, y + j); if (n < 0) continue; const v = this.dots[n], k = 1 - share; this.dots[n] = v ? (v & 0xff000000 | (v >> 16 & 255) * k << 16 | (v >> 8 & 255) * k << 8 | (v & 255) * k) >>> 0 : (share * 255 << 24) >>> 0; } } // abdunkeln, wo nichts ist: Schatten
  fill(x0, y0, w, h, inside, tones, light) { // gerasterte Fläche: tones von dunkel nach hell, light = 0 bis 1
    const last = tones.length - 1, colors = tones.map(ink); for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) { if (inside && !inside(x, y)) continue; const n = this.at(x, y); if (n < 0) continue; const v = Math.max(0, Math.min(1, light(x, y))) * last, i = Math.floor(v); this.dots[n] = colors[Math.min(last, i + (v - i > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0))]; }
  }
  edge(x0, y0, w, h, inside, dark, bright, shade) { // Umriss, dazu Lichtkante oben links und Schatten unten rechts
    for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) if (!inside(x, y)) { if (inside(x + 1, y) || inside(x - 1, y) || inside(x, y + 1) || inside(x, y - 1)) this.put(x, y, dark); } else if (bright && (!inside(x, y - 1) || !inside(x - 1, y))) this.put(x, y, bright); else if (shade && (!inside(x, y + 1) || !inside(x + 1, y))) this.put(x, y, shade);
  }
  stitch(points, on = 3, off = 2, thread = THREAD, hole = HOLE) { let k = 0; for (let n = 1; n < points.length; n++) { const [ax, ay] = points[n - 1], [bx, by] = points[n], len = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1; for (let i = 0; i < len; i++, k++) { const x = Math.round(ax + (bx - ax) * i / len), y = Math.round(ay + (by - ay) * i / len); if (k % (on + off) < on) this.put(x, y, thread); else if (hole) this.put(x, y, hole); } } }
  art(rows, x, y, colors) { rows.forEach((row, j) => [...row].forEach((key, i) => { if (key !== ".") this.put(x + i, y + j, colors[key] ?? COLORS[key]); })); }
  image() { const image = newCanvas(this.width, this.height), c = image.getContext("2d"), data = c.createImageData(this.width, this.height); new Uint32Array(data.data.buffer).set(this.dots); c.putImageData(data, 0, 0); return image; }
}
function crooked(x, y, w, h, { r = 7, s = 1, bend = 0, wob = 1.6 } = {}) { // Form mit schiefen Kanten und runden Ecken
  const side = (n, from, base, way, salt, amp) => Array.from({ length: n + 9 }, (_, i) => base + way * bend * Math.sin(Math.max(0, Math.min(1, (i - 4) / n)) * Math.PI) + (soft((from + i) / 11, salt) - 0.5) * amp * 2);
  const l = side(h, y, x, -1, s, wob), e = side(h, y, x + w, 1, s + 1, wob), keep = bend; bend = 0; const t = side(w, x, y, 0, s + 2, wob * 0.6), u = side(w, x, y + h, 0, s + 3, wob * 0.6); bend = keep;
  return (px, py) => { const a = l[py - y + 4], b = e[py - y + 4], c = t[Math.max(0, Math.min(w + 8, px - x + 4))], d = u[Math.max(0, Math.min(w + 8, px - x + 4))]; if (!(px >= a && px < b && py >= c && py < d)) return false; const dx = Math.max(a + r - px, px - (b - r - 1), 0), dy = Math.max(c + r - py, py - (d - r - 1), 0); return dx * dx + dy * dy <= r * r + 2; };
}
function layLeather(p, x, y, w, h, { tones = LEATHER, r = 7, s = 1, bend = 0, lit = 0.62, wob = 1.6, folds = 1 } = {}) {
  const inside = crooked(x, y, w, h, { r, s, bend, wob }), m = Math.ceil(bend + wob) + 2, tall = Math.max(h, 24);
  p.fill(x - m, y - 2, w + 2 * m, h + 4, inside, tones, (px, py) => lit - (py - y) / tall * 0.34 + (0.5 - Math.abs((px - x) / w - 0.42)) * 0.2 + (cloudy(px / 9, py / 7, s) - 0.5) * 0.5 + (mix(px, py, s) - 0.5) * 0.16);
  p.edge(x - m, y - 2, w + 2 * m, h + 4, inside, "#120a06", tones.at(-1), tones[0]);
  for (let n = 0; n < w * h / 420 * folds; n++) { const cx = x + mix(n, 1, s + 40) * w, cy = y + mix(n, 2, s + 40) * h, a = mix(n, 3, s + 40) * 1.1 - 0.5; for (let i = 0; i < 3 + mix(n, 4, s) * 7; i++) { const px = Math.round(cx + Math.cos(a) * i), py = Math.round(cy + Math.sin(a) * i); if (inside(px, py) && inside(px, py + 1)) { p.put(px, py, tones[1]); if (mix(i, n, 5) < 0.7) p.put(px, py + 1, tones.at(-2)); } } } // Knitterfalten
  return inside;
}
function layCloth(p, x, y, w, h, tones, s, lit = 0.6, depth = true) { p.fill(x, y, w, h, null, tones, (px, py) => lit + (cloudy(px / 8, py / 8, s) - 0.5) * 0.6 + ((px + py) % 2 ? 0.07 : -0.07) + (depth && py - y < 4 ? (py - y) * 0.1 - 0.4 : 0)); }
function layPlanks(p, x, y, w, h, s = 1, tones = PLANK, sizes = [17, 14, 19, 15, 18]) { // Bretter mit Maserung und Astlöchern
  for (let k = 0, top = y; top < y + h; k++) {
    const high = Math.min(sizes[(k + s) % sizes.length], y + h - top), at = top; p.fill(x, at, w, high, null, tones, (px, py) => py === at + high - 1 ? 0 : py === at ? 1 : 0.1 + cloudy(px / 26 + k * 7, py / 1.7, s + k) * 0.5 + cloudy(px / 7, py / 3, s) * 0.22);
    p.rect(x, at + high - 1, w, 1, "#0e0805"); const kx = x + 12 + mix(k, s, 3) * (w - 34); if (high > 9) for (let a = 0; a < 20; a++) p.put(kx + Math.cos(a / 3.18) * 4, at + high / 2 + Math.sin(a / 3.18) * 2.4, tones[0]);
    top += high;
  }
  for (let n = 0; n < w * h / 1900; n++) { const cx = x + 8 + mix(n, s, 7) * (w - 26), cy = y + 6 + mix(n, s, 9) * (h - 12); p.line(cx, cy, cx + 5 + mix(n, s, 11) * 8, cy + 2 - mix(n, s, 12) * 4, tones[0]); }
}
function layRim(p, x, y, w, h, s = 1, { tones = RIM, wide = 5, notch = 9, iron = true } = {}) { // Holzrahmen mit Kerben und Eisenecken
  const la = Array.from({ length: Math.max(w, h) + 20 }, (_, i) => (soft(i / 13, s) - 0.5) * 1.8), lb = Array.from({ length: Math.max(w, h) + 20 }, (_, i) => (soft(i / 13, s + 1) - 0.5) * 1.8);
  const inside = (px, py) => { const a = lb[py - y + 8] ?? 0, b = la[px - x + 8] ?? 0; return px >= x - 3 + a && px < x + w + 3 + a && py >= y - 3 + b && py < y + h + 3 + b && !(px >= x + wide - 3 && px < x + w - wide + 3 && py >= y + wide - 3 && py < y + h - wide + 3); };
  p.fill(x - 6, y - 6, w + 12, h + 12, inside, tones, (px, py) => 0.42 + (py < y + 1 || px < x + 1 ? 0.24 : -0.06) + (cloudy(px / 13, py / 13, s) - 0.5) * 0.5 + (mix(px, py, s) - 0.5) * 0.2); p.edge(x - 6, y - 6, w + 12, h + 12, inside, "#0e0704");
  if (notch) for (let px = x + 12; px < x + w - 12; px += notch) for (const py of [y - 1, y + h]) { p.put(px, py, tones[0]); p.put(px + 1, py - 1, tones[0]); p.put(px + 1, py + 1, tones[0]); p.put(px + 2, py, tones[0]); p.put(px + 1, py, tones[4]); }
  if (iron) for (const [px, py] of [[x - 1, y - 1], [x + w - 2, y - 1], [x - 1, y + h - 2], [x + w - 2, y + h - 2]]) layBolt(p, px, py);
}
function layBolt(p, x, y) { p.rect(x - 2, y - 2, 7, 7, IRON[0]); p.rect(x - 1, y - 1, 5, 5, IRON[2]); p.rect(x, y, 3, 3, IRON[3]); p.put(x, y, IRON[4]); }
function layStones(p, x, y, w, h, s = 1, tones = STONE, glow) { // Mauer aus unregelmäßigen Steinen. glow = Farbe in den Fugen, unten am stärksten
  p.rect(x, y, w, h, "#0c0a10"); const high = 13;
  for (let k = 0, top = y; top < y + h; k++, top += high) for (let left = x - Math.floor(mix(k, s, 1) * 14); left < x + w;) {
    const wide = 14 + Math.floor(mix(left, k, s) * 14), a = Math.max(x, left), b = Math.min(x + w, left + wide - 1), bottom = Math.min(y + h, top + high - 1), hue = mix(left, k, s + 5) * 0.24, at = top;
    p.fill(a, at, b - a, bottom - at, (px, py) => !((px === left || px === left + wide - 2) && (py === at || py === at + high - 2)), tones, (px, py) => 0.3 + hue + (py === at || px === left ? 0.3 : 0) - (py === at + high - 2 || px === left + wide - 2 ? 0.24 : 0) + (cloudy(px / 5, py / 5, s) - 0.5) * 0.4 + (mix(px, py, s) - 0.5) * 0.12);
    left += wide;
  }
  if (glow) for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) { const n = p.at(px, py), heat = ((py - y) / h) ** 2 * 1.5 + Math.abs((px - x) / w - 0.5) * 0.5 - 0.42; if (n >= 0 && p.dots[n] === ink("#0c0a10")) { const v = cloudy(px / 14, py / 14, s + 3) + heat; if (v > 0.62) p.put(px, py, glow[v < 0.8 || mix(px, py, 2) < 0.4 ? 1 : 0]); } }
}
function layPaper(p, x, y, w, h, s = 1, torn = "rb", tones = PARCHMENT) { // Papier mit Flecken, torn = gerissene Seiten
  const cut = (n, from, k, amp) => Array.from({ length: n + 11 }, (_, i) => (soft((from + i) / 5, s + k) - 0.5) * amp + (soft((from + i) / 1.7, s + k + 9) - 0.5) * amp * 0.5), rough = side => torn.includes(side) ? 5 : 1.4;
  const l = cut(h, y, 1, rough("l")), e = cut(h, y, 2, rough("r")), t = cut(w, x, 3, rough("t")), u = cut(w, x, 4, rough("b")), inside = (px, py) => px >= x + (l[py - y + 5] ?? 0) && px < x + w + (e[py - y + 5] ?? 0) && py >= y + (t[px - x + 5] ?? 0) && py < y + h + (u[px - x + 5] ?? 0);
  const spots = Array.from({ length: Math.max(2, Math.round(w * h / 3600)) }, (_, n) => [x + mix(n, 1, s) * w, y + mix(n, 2, s) * h, 5 + mix(n, 3, s) * 12]);
  p.fill(x - 5, y - 5, w + 10, h + 10, inside, tones, (px, py) => { const near = Math.min(px - x, x + w - px, py - y, y + h - py); let v = 0.9 + (cloudy(px / 16, py / 14, s) - 0.5) * 0.36 + (mix(px, py, s) - 0.5) * 0.12 - (near < 7 ? (7 - near) * 0.05 : 0); for (const [cx, cy, r] of spots) { const d = Math.hypot(px - cx, py - cy) + (cloudy(px / 4, py / 4, 3) - 0.5) * 4; if (d < r) v -= d > r - 1.6 ? 0.3 : 0.1; } return v; });
  p.edge(x - 5, y - 5, w + 10, h + 10, inside, "#1a100a", tones.at(-1), tones[0]); return inside;
}
function layBuckle(p, x, y, w, h, tongue = true) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i < 2 || j < 2 || i >= w - 2 || j >= h - 2) && !((i === 0 || i === w - 1) && (j === 0 || j === h - 1))) p.put(x + i, y + j, i === 0 || j === 0 ? BRASS[4] : i === w - 1 || j === h - 1 ? BRASS[1] : BRASS[i + j < (w + h) / 2 ? 3 : 2]); if (tongue) { const m = y + (h >> 1); for (let i = 1; i < w - 1; i++) { p.put(x + i, m, BRASS[3]); p.put(x + i, m + 1, BRASS[0]); } p.put(x + w - 2, m - 1, BRASS[4]); } }
function layStud(p, x, y) { p.put(x, y, BRASS[3]); p.put(x + 1, y, BRASS[4]); p.put(x, y + 1, BRASS[1]); p.put(x + 1, y + 1, BRASS[2]); p.put(x + 2, y + 1, HOLE); p.put(x + 1, y + 2, HOLE); p.put(x, y + 2, HOLE); }
function laySign(p, x, y, w, h, s = 5, tones = RIM.slice(1)) { // kleines Brettchen mit zerfasertem Rand
  const inside = (px, py) => px >= x + (py % 5 === 0 ? 1 : 0) && px < x + w - (py % 4 === 1 ? 1 : 0) && py >= y + (soft(px / 11, s) - 0.5) * 2 && py < y + h + (soft(px / 11, s + 1) - 0.5) * 2;
  p.fill(x - 1, y - 2, w + 2, h + 4, inside, tones, (px, py) => 0.55 - (py - y) / h * 0.4 + (cloudy(px / 15, py / 1.6, s) - 0.5) * 0.7); p.edge(x - 1, y - 2, w + 2, h + 4, inside, "#0e0704", tones.at(-1), tones[0]);
}
function layPocket(p, x, y, w, h, n) { // Fach im Rucksack, keins wie das andere
  const tones = LININGS[Math.floor(mix(n, 3, 4) * 3.9) % 3], extra = [2, 0, 4, 2, 0, 0, 6, 2, 4, 0, 5, 0, 1, 2, 3, 0, 2, 5, 3, 1][n % 20]; layCloth(p, x, y, w, h, tones, n + 40, 0.66); p.rect(x, y, w, 1, "#0c0608"); p.rect(x, y + 1, w, 1, "#120a0c"); if (w < 24 || h < 22) return;
  if (extra === 1) { layCloth(p, x + 3, y + h - 15, 11, 11, ["#5a3a2a", "#6c4a34", "#7e5a40"], n + 90, 0.6, false); p.stitch([[x + 2, y + h - 16], [x + 14, y + h - 16], [x + 14, y + h - 4], [x + 2, y + h - 4], [x + 2, y + h - 16]], 1, 1, "#a8845c", null); } // Flicken
  if (extra === 3) { p.line(x + w - 9, y + h - 9, x + w - 3, y + h - 4, "#0c0608"); p.stitch([[x + w - 10, y + h - 6], [x + w - 2, y + h - 8]], 1, 2, "#a8845c", null); } // gestopfter Riss
  if (extra === 5) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; if (mix(i, n, 7) < 0.75) p.put(x + w / 2 + Math.cos(a) * 7, y + h / 2 + Math.sin(a) * 5, tones[0]); } // Fleck
  if (extra === 6) { p.rect(x + w - 7, y + 4, 3, 3, "#8c7448"); p.put(x + w - 6, y + 5, "#2a1a10"); p.put(x + w - 5, y + 7, THREAD); p.put(x + w - 4, y + 8, THREAD); } // Knopf am Faden
}

// Jedes Fenster bekommt eine Leinwand hinter seinem Inhalt. pad = Überstand oben, rechts, unten, links. paint(p, Breite, Höhe, Lage eines Teils, Fenster)
const SKINS = {}, dressed = new Map(), skinCache = new Map();
let unit = 2; // Bildschirmpunkte je Fensterpixel
const skinWatch = new ResizeObserver(list => { for (const { target } of list) paintDress(target); });
function dress(node, kind) {
  let one = dressed.get(node); if (!one) { one = { back: newCanvas(1, 1), front: newCanvas(1, 1) }; one.back.className = "skin"; one.front.className = "skin front"; node.prepend(one.back); node.append(one.front); dressed.set(node, one); skinWatch.observe(node); }
  if (one.kind === kind) return; one.kind = kind; one.key = ""; paintDress(node);
}
function paintDress(node) {
  const one = dressed.get(node), { pad = [0, 0, 0, 0], paint, parts = "", state } = SKINS[one.kind], box = node.getBoundingClientRect(); if (!box.width) return;
  const size = v => Math.round(v / unit), w = size(box.width), h = size(box.height), spots = parts ? [...node.querySelectorAll(parts)].map(part => { const r = part.getBoundingClientRect(); return r.width ? { part, x: size(r.left - box.left), y: size(r.top - box.top), w: size(r.width), h: size(r.height) } : null; }).filter(Boolean) : [];
  const key = [one.kind, w, h, state?.(node), unit, ...spots.map(s => `${s.x},${s.y},${s.w},${s.h}`)].join(" "); if (key === one.key) return; one.key = key;
  let images = skinCache.get(key); if (!images) { const [t, r, b, l] = pad, back = new Sheet(w + l + r, h + t + b, l, t), front = new Sheet(w + l + r, h + t + b, l, t); images = paint(back, w, h, spots, node, front) ? [back.image(), front.image()] : [back.image()]; if (skinCache.size > 30) skinCache.clear(); skinCache.set(key, images); }
  for (const [i, canvas] of [one.back, one.front].entries()) { const image = images[i]; canvas.hidden = !image; if (!image) continue; canvas.width = image.width; canvas.height = image.height; canvas.getContext("2d").drawImage(image, 0, 0); Object.assign(canvas.style, { left: -pad[3] * unit + "px", top: -pad[0] * unit + "px", width: image.width * unit + "px", height: image.height * unit + "px" }); }
}
// Kleine Teile, die es oft gibt, kommen als fertige Bilder in die Gestaltung: var(--name). Sie sind schon auf Bildschirmgröße gebracht, damit nichts verschwimmt.
const TRIMS = {}; // name → [Breite, Höhe, malen, Lage]
const SLICES = {}; // name → so viel Rand oben und seitlich bleibt stehen, die Mitte wiederholt sich
let trimmed = 0, trimRules = null;
function trimAll(zoom) { // zoom = echte Bildpunkte je Fensterpixel
  if (trimmed === zoom) return; trimmed = zoom; if (!trimRules) { trimRules = document.createElement("style"); document.head.append(trimRules); }
  trimRules.textContent = ":root {" + Object.entries(TRIMS).map(([name, [w, h, paint, place = "center"]]) => {
    const p = new Sheet(w, h), big = newCanvas(w * zoom, h * zoom), c = big.getContext("2d"), cut = SLICES[name]; paint(p, w, h); c.imageSmoothingEnabled = false; c.drawImage(p.image(), 0, 0, w * zoom, h * zoom);
    return `--${name}: url(${big.toDataURL()}) ${cut ? `${cut[0] * zoom} ${cut[1] * zoom} fill / ${cut[0] * unit}px ${cut[1] * unit}px repeat` : `${place} / ${w * unit}px ${h * unit}px no-repeat`};`;
  }).join("") + "}";
}
function updateMore() { // kleiner Pfeil am unteren Rand, solange im offenen Fenster noch etwas darunter steht
  if (clock % 8) return; const box = panel && !speech?.lines[speech.line] ? $(panel).querySelector(".scroll") : null, left = box ? box.scrollHeight - box.clientHeight - box.scrollTop : 0;
  if ($("more").hidden = left < 6 * unit) return; const at = box.getBoundingClientRect(); $("more").style.left = at.left + at.width / 2 + "px"; $("more").style.top = at.bottom + "px";
}
let screenU = { w: 160, h: 284, wide: false }, screenIs = [320, 568, 2, 1]; // freier Platz in Fensterpixeln, ohne Kerbe und Balken des Telefons
function fitWindows(...size) { // size = Breite und Höhe in echten Bildpunkten, Bildpunkte je Spielpixel, Bildpunkte je CSS-Pixel
  if (size.length) screenIs = size; const [width, height, scale, dpr] = screenIs;
  const zoom = Math.max(1, Math.min(scale, Math.floor(Math.min(width, height) / 160), Math.floor(Math.max(width, height) / 284))), edge = getComputedStyle($("edge")), side = name => parseFloat(edge["padding" + name]) || 0; unit = zoom / dpr;
  const w = Math.floor((width / dpr - side("Left") - side("Right")) / unit), h = Math.floor((height / dpr - side("Top") - side("Bottom")) / unit), wide = width > height, set = (name, value) => document.documentElement.style.setProperty(name, value * unit + "px"), fit = (space, count, most, least = 20) => Math.max(least, Math.min(most, Math.floor(space / count)));
  screenU = { w, h, wide }; set("--u", 1); set("--slot", wide ? fit(w - (chest ? 62 : 52), 10, 28) : fit(w - 34, 5, 30)); set("--loop", wide ? 24 : fit(w - 38, 5, 28));
  set("--row", chest ? wide ? fit(h - 87, 4, 28, 20) : fit(h - 106, 8, 29, 20) : wide ? fit(h - 110, 2, 28) : fit(h - 160, 4, 29)); trimAll(zoom); dressPanel(); // erst umziehen, sonst wird der Rucksack als Kiste gemalt
  for (const node of dressed.keys()) if (node.isConnected) paintDress(node); else dressed.delete(node);
}
