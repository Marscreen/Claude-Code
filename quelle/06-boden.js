// BODENSTRUKTUR
// Jedes Material ist eine nahtlose Fläche von 64 x 64 Pixeln mit Helligkeitsstufen 0 bis 4.
const TEX = 64;
function smooth(cells, salt) { // nahtloses weiches Rauschen
  const out = new Float32Array(TEX * TEX), size = TEX / cells;
  for (let y = 0; y < TEX; y++) for (let x = 0; x < TEX; x++) {
    const cx = Math.floor(x / size), cy = Math.floor(y / size), fx = x / size - cx, fy = y / size - cy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy), at = (i, j) => mix((cx + i) % cells, (cy + j) % cells, salt);
    out[y * TEX + x] = (at(0, 0) * (1 - sx) + at(1, 0) * sx) * (1 - sy) + (at(0, 1) * (1 - sx) + at(1, 1) * sx) * sy;
  }
  return out;
}
function makeTexture(salt, spread, marks, stamp) {
  const a = smooth(8, salt), b = smooth(16, salt + 1), out = new Uint8Array(TEX * TEX);
  for (let i = 0; i < out.length; i++) {
    const n = 0.5 + (a[i] * 0.6 + b[i] * 0.4 - 0.5) * spread + (mix(i, salt, 2) - 0.5) * 0.12;
    out[i] = n < 0.4 ? 1 : n > 0.62 ? 3 : 2;
  }
  const put = (x, y, level) => { out[(y & 63) * TEX + (x & 63)] = level; };
  for (let i = 0; i < marks; i++) stamp(put, Math.floor(mix(i, salt, 3) * TEX), Math.floor(mix(i, salt, 4) * TEX), mix(i, salt, 5));
  return out;
}
const TEXTURES = {
  grass: makeTexture(100, 1, 110, (put, x, y, r) => { // Halme
    put(x, y, r < 0.35 ? 4 : 3); put(x, y + 1, 3); put(x + 1, y + 1, 1); put(x + (r < 0.5 ? 1 : -1), y + 2, 1);
  }),
  path: makeTexture(200, 1.1, 40, (put, x, y, r) => { // Steinchen
    if (r < 0.45) { put(x, y, 3); put(x, y + 1, 1); return; }
    put(x, y, 4); put(x + 1, y, 3); put(x, y + 1, 3); put(x + 1, y + 1, 3); put(x, y + 2, 0); put(x + 1, y + 2, 0); put(x + 2, y + 1, 1);
  }),
  gravel: makeTexture(500, 1.2, 70, (put, x, y, r) => { // grobe Steine
    if (r < 0.4) { put(x, y, 1); put(x + 1, y + 1, 1); put(x + 2, y + 1, 0); return; }
    const w = r < 0.75 ? 2 : 3;
    for (let i = 0; i < w; i++) { put(x + i, y, 4); put(x + i, y + 1, 3); put(x + i, y + 2, 0); }
    put(x + w, y + 1, 1);
  }),
  soil: makeTexture(600, 1.1, 120, (put, x, y, r) => { // Waldboden mit altem Laub
    if (r < 0.3) { put(x, y, 4); put(x + 1, y, 3); put(x + 1, y + 1, 1); }
    else if (r < 0.6) { put(x, y, 3); put(x + 1, y + 1, 3); put(x, y + 1, 1); }
    else { put(x, y, 1); put(x + 1, y, 0); put(x + 2, y + 1, 1); }
  }),
  sand: makeTexture(300, 0.8, 34, (put, x, y, r) => { for (let i = 0; i < 3 + r * 4; i++) put(x + i, y + (i > 2 ? 1 : 0), r < 0.5 ? 1 : 3); }),
  boards: (() => { // alte Dielen, manche fehlen
    const out = new Uint8Array(TEX * TEX);
    for (let y = 0; y < TEX; y++) for (let x = 0; x < TEX; x++) {
      const row = y >> 3, joint = Math.floor(mix(row, 7, 700) * 32), at = (x + joint) & 63, board = at >> 5, r = mix(row, board, 701), line = y & 7;
      out[y * TEX + x] = r < 0.1 && at % 32 > 4 && at % 32 < 22 ? line === 0 ? 0 : 1 : line === 7 || at % 32 === 0 ? 0 : (at % 32 === 2 || at % 32 === 30) && (line === 2 || line === 5) ? 4 : mix(x >> 3, y, 702) < 0.16 ? 1 : r < 0.45 ? 2 : line === 0 ? 3 : mix(x >> 2, row, 703) < 0.3 ? 3 : 2;
    }
    return out;
  })(),
  flags: (() => { // Steinplatten mit Rissen
    const out = new Uint8Array(TEX * TEX);
    for (let y = 0; y < TEX; y++) for (let x = 0; x < TEX; x++) {
      const row = y >> 4, shift = row % 2 * 8, column = ((x + shift) & 63) >> 4, i = (x + shift) & 15, j = y & 15, r = mix(row, column, 710), split = r < 0.4 ? i === 8 : r < 0.6 ? j === 8 : false;
      const crack = r > 0.75 && Math.abs(i - 8 - Math.round(Math.sin(j * 0.8 + r * 30) * 3)) < 1;
      out[y * TEX + x] = i === 0 || j === 0 || split ? 0 : crack ? 1 : i === 1 || j === 1 ? 3 : mix(x >> 1, y >> 1, 711) < 0.08 ? 1 : r > 0.93 ? 4 : r < 0.3 || (r > 0.6 && r < 0.7) ? 3 : 2;
    }
    return out;
  })(),
  water: makeTexture(400, 1, 26, (put, x, y, r) => { for (let i = 0; i < 4 + r * 5; i++) put(x + i, y, 3); }),
};
// Verschiebt Materialgrenzen um ein paar Pixel, damit Wege und Ufer natürlich aussehen
const EDGE_X = smooth(8, 500).map((v, i) => Math.round((v - 0.5) * 11 + (mix(i, 1, 500) - 0.5) * 1.6));
const EDGE_Y = smooth(8, 501).map((v, i) => Math.round((v - 0.5) * 11 + (mix(i, 2, 500) - 0.5) * 1.6));
for (const zone of ZONES) zone.pixels = Object.fromEntries(Object.entries(zone.ground).map(([name, tones]) => [name, tones.map(hex => {
  const v = parseInt(hex.slice(1), 16);
  return (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0;
})]));
