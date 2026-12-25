// HAUSTEILE: Wand, Fenster, Tür, Boden, Zaun und Dach in jeder Holzart
const WOODS = ["lindrel", "eldgrey", "greyred", "aurgrey"], WALL_HIGH = 10; // Höhe der Wände in Pixeln
const HOUSE_TONES = { ...TONES, // Häuser etwas ruhiger als das rohe Holz
  greyred: { M: "#b07a78", c: "#8c5258", C: "#6c3a44", p: "#3c1e2a", e: "#c8666a", E: "#8c3440" },
  aurgrey: { M: "#7c7090", c: "#544a62", C: "#3c3448", p: "#241e2e", e: "#e0a834", E: "#a87020" },
};
const N = 1, EAST = 2, SOUTH = 4, WEST = 8; // Nachbarn als Bits
function paintWall(part, mask, state) { // oben die Oberseite, darunter die Vorderseite
  const p = new Painter(16, 16 + WALL_HIGH, part.length), across = (mask & (EAST | WEST)) !== 0 || !(mask & (N | SOUTH)), top = 16;
  const open = part === "tuer" && state === "open";
  const cap = (x0, x1) => p.rect(x0, 0, x1 - x0, 16, (x, y) => across ? y % 5 === 4 ? "p" : y === 0 ? "M" : mix(x >> 2, y >> 2, 3) < 0.25 ? "C" : "c" : (x + x0) % 5 === 4 ? "p" : x === 0 ? "M" : mix(x >> 2, y >> 2, 3) < 0.25 ? "C" : "c");
  const face = (x0, x1) => p.rect(x0, top, x1 - x0, WALL_HIGH, (x, y) => y === 0 ? "p" : y === WALL_HIGH - 1 ? "p" : (x + x0) % 4 === 3 ? "p" : mix((x + x0) >> 2, y >> 2, 6) < 0.3 ? "c" : "C");
  if (open) { // nur die Pfosten bleiben stehen
    if (across) for (const x of [0, 13]) { p.rect(x, 4, 3, 12, (i, j) => j === 0 ? "M" : i === 2 ? "C" : "c"); p.rect(x, top, 3, WALL_HIGH, i => i === 2 ? "p" : "C"); }
    else for (const y of [0, 13]) p.rect(4, y, 8, 3, (i, j) => j ? "C" : "c");
  } else if (part === "tuer" && !across) { // Tür in einer senkrechten Wand: dünnes Brett von oben
    p.rect(5, 0, 6, 16, (x, y) => x === 0 ? "M" : y % 7 === 6 ? "p" : "e"); p.rect(5, top, 6, WALL_HIGH, (x, y) => y === 0 ? "p" : x % 3 === 2 ? "E" : "e"); p.put(9, 21, "k");
  } else {
    cap(0, 16); face(0, 16);
    if (part === "tuer") {
      p.rect(2, top + 1, 12, WALL_HIGH - 1, (x, y) => x === 0 || x === 11 || y === 0 ? "k" : x % 3 === 0 ? "E" : "e"); p.put(11, top + 5, "k"); p.put(11, top + 6, "k");
      p.rect(2, 5, 12, 6, (x, y) => y === 0 || y === 5 ? "p" : "e");
    }
    if (part === "fenster") {
      p.rect(3, top + 2, 10, 6, (x, y) => x === 0 || x === 9 || y === 0 || y === 5 ? "k" : x === 4 || x === 5 ? "p" : state === "lit" ? x + y < 5 ? "z" : "Z" : x + y < 4 ? "2" : "B");
      if (across) p.rect(3, 6, 10, 4, (x, y) => y === 0 || y === 3 ? "p" : state === "lit" ? "Z" : "2"); else p.rect(6, 3, 4, 10, (x, y) => x === 0 || x === 3 ? "p" : state === "lit" ? "Z" : "2");
    }
  }
  if (part === "stachel") for (const x of across ? [1, 6, 11] : [2, 11]) { // angespitzte Pfähle
    p.rect(x, 7, 4, 17, (i, j) => i === 0 || i === 3 ? "k" : j > 14 ? "p" : i === 1 ? "M" : "C"); p.rect(x + 1, 4, 2, 4, i => i ? "e" : "w"); p.put(x + 1, 3, "w"); p.put(x, 6, "k"); p.put(x + 3, 6, "k"); p.put(x, 5, "k"); p.put(x + 3, 5, "k"); p.rect(x + 1, 12, 2, 1, "R");
  }
  const edge = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (p.rows[y + j][x + i] !== ".") p.put(x + i, y + j, "k"); };
  if (!open) { // Umriss nur dort, wo keine Wand anschließt
    if (!(mask & WEST)) edge(0, 0, 1, 16 + WALL_HIGH);
    if (!(mask & EAST)) edge(15, 0, 1, 16 + WALL_HIGH);
    if (!(mask & N)) edge(0, 0, 16, 1);
    edge(0, 15 + WALL_HIGH, 16, 1);
  }
  return p.rows;
}
function paintFloor(variant) { // Dielen
  const p = new Painter(16, 16);
  p.rect(0, 0, 16, 16, (x, y) => {
    const row = y >> 2, joint = Math.floor(mix(row, variant, 4) * 16);
    return y % 4 === 3 || x === joint ? "p" : y % 4 === 0 ? "c" : mix(x >> 2, row, variant + 9) < 0.2 ? "c" : "C";
  });
  return p.rows;
}
function paintBarricade() { // gekreuzte Pfähle: du kletterst darüber, sie nicht
  const p = new Painter(18, 20, 3), stake = (x0, y0, x1, y1) => { p.line(x0 - 1, y0, x1 - 1, y1, "M"); p.line(x0, y0, x1, y1, "c"); p.line(x0 + 1, y0, x1 + 1, y1, "C"); p.put(x1, y1, "e"); p.put(x1, y1 - 1, "w"); };
  stake(2, 18, 8, 3); stake(8, 18, 3, 4); stake(9, 18, 15, 3); stake(15, 18, 10, 4); p.rect(1, 10, 16, 3, (x, y) => y === 0 ? "M" : y === 2 ? "p" : x % 5 === 4 ? "p" : "C"); p.rect(5, 9, 2, 5, "E"); p.rect(12, 9, 2, 5, "E");
  return p.outline().rows;
}
function paintPit(open) { // Fallgrube: Zweige und Laub über einem Loch
  const p = new Painter(16, 16, 9);
  p.rect(0, 0, 16, 16, (x, y) => { const edge = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)); return edge > 7.4 && (x + y) % 3 ? "." : edge > 6.4 ? "p" : open ? edge > 5.4 ? "X" : "k" : mix(x >> 1, y >> 1, 5) < 0.3 ? "m" : mix(x, y, 6) < 0.3 ? "U" : mix(x >> 1, y, 7) < 0.5 ? "l" : "d"; });
  if (open) for (const [x, y] of [[4, 6], [9, 4], [7, 10], [12, 9]]) { p.rect(x, y, 1, 4, "C"); p.put(x, y - 1, "w"); } else for (const [x0, y0, x1, y1] of [[1, 4, 14, 6], [2, 11, 13, 9], [5, 1, 7, 14], [11, 2, 10, 14]]) { p.line(x0, y0, x1, y1, "c"); p.line(x0, y0 + 1, x1, y1 + 1, "p"); }
  return p.rows;
}
const cracks = [5, 12, 20].map(count => { const p = new Painter(16, 26, count); for (let i = 0; i < count; i++) { let x = Math.floor(mix(i, 1, 3) * 15), y = Math.floor(mix(i, 2, 3) * 22); for (let n = 0; n < 5; n++) { p.put(x, y, "k"); x += mix(i, n, 5) < 0.5 ? 1 : -1; y++; } } return toImage(p.rows); }); // Risse in beschädigten Wänden
const partImages = new Map(); // erst malen, wenn ein Teil wirklich gebraucht wird
function partImage(part, wood, mask = 0, state = "") {
  const key = part + wood + mask + state;
  let image = partImages.get(key);
  if (!image) {
    const tones = HOUSE_TONES[wood], fence = { t: tones.c, T: tones.C, U: tones.p, y: tones.M };
    const rows = part === "boden" ? paintFloor(mask) : part === "barrikade" ? paintBarricade() : part === "grube" ? paintPit(state === "open") : part === "zaun" ? paintFence(mask & N, mask & EAST, mask & SOUTH, mask & WEST, 0) : paintWall(part, mask, state);
    partImages.set(key, image = toImage(rows, { colors: { ...COLORS, ...(part === "zaun" ? fence : tones) } }));
  }
  return image;
}
function partIcon(part, wood) {
  const icon = newCanvas(20, 20), image = partImage(part, wood, part === "zaun" ? EAST | WEST : 0);
  icon.getContext("2d").drawImage(image, 2, Math.min(2, 20 - image.height));
  return icon.toDataURL();
}
// Dach über einem ganzen Raum: Schindeln, in der Mitte der First. covered(x, y) = gehört die Kachel zum Dach?
const ROOF_TONES = { lindrel: ["#8a5a44", "#744838", "#5c362c", "#40241f"], eldgrey: ["#a4a8b4", "#7c808e", "#5e6270", "#40434e"], greyred: ["#a8404c", "#84303e", "#642432", "#441824"], aurgrey: ["#c08428", "#4a4254", "#383144", "#241e2e"] };
function paintRoof(left, top, right, bottom, covered, wood) {
  const width = (right - left + 1) * TILE, height = (bottom - top + 1) * TILE, image = newCanvas(width, height), c = image.getContext("2d"), data = c.createImageData(width, height), out = new Uint32Array(data.data.buffer);
  const tones = [...ROOF_TONES[wood], COLORS.k].map(hex => { const v = parseInt(hex.slice(1), 16); return (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; });
  for (let tx = left; tx <= right; tx++) {
    const column = []; for (let ty = top; ty <= bottom; ty++) if (covered(tx, ty)) column.push(ty);
    if (!column.length) continue;
    const from = (column[0] - top) * TILE, ridge = Math.round(from + (column.at(-1) - column[0] + 1) * TILE * 0.38);
    for (const ty of column) for (let py = 0; py < TILE; py++) for (let px = 0; px < TILE; px++) {
      const x = (tx - left) * TILE + px, y = (ty - top) * TILE + py, row = Math.floor(y / 5), line = y % 5, shift = x + (row % 2) * 4, tone = mix(Math.floor(shift / 8), row, 5);
      let level = line === 4 || (shift % 8 === 0 && line > 0) ? 3 : tone < 0.3 ? 2 : line === 0 && tone > 0.6 ? 0 : 1;
      if (y < ridge) level = Math.min(3, level + 1); // abgewandte Seite liegt im Schatten
      if (y === ridge || y === ridge + 1) level = 0; else if (y === ridge + 2) level = 3;
      if ((px === 0 && !covered(tx - 1, ty)) || (px === 15 && !covered(tx + 1, ty)) || (py === 0 && !covered(tx, ty - 1)) || (py > 14 && !covered(tx, ty + 1))) level = 4;
      out[y * width + x] = tones[level];
    }
  }
  c.putImageData(data, 0, 0);
  return image;
}
