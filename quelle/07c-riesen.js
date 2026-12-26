// BAUMRIESEN IN DER WELT: Die Welt ist auch in Felder aus 64 x 64 Kacheln geteilt (so groß wie ein Block der Karte). In manchen steht ein uralter Baum auf seiner Lichtung.
const GIANT_FIELD = 64, GIANT_NAMES = { lindrel: "Uralter Lindrel", eldgrey: "Uralter Eldgrey", greyred: "Uralter Greyred", aurgrey: "Uralter Aurgrey" };
let giantFields = new Map(), sureGiants = new Map(); // berechnete Riesen je Feld, sichere Plätze: Feld → [x, y]
let giantFree = new Set(); // Felder, in denen der Spieler schon gebaut hatte, bevor es Riesen gab
let felledGiants = new Map(); // Feld → 1 = gefällt und jemand ist herausgeklettert, 2 = auch der ist besiegt

function giantFits(x, y) { // x, y = linke untere Kachel des Stamms (3 breit, 2 tief). Ringsum Platz für Lichtung und Krone
  const cx = x + 1;
  if (groundHeight(cx, y) < 0.36 || Math.hypot(cx, y) < 30 || laneDistance(cx, y) < 11) return false;
  for (let j = -12; j <= 6; j += 3) for (let i = -6; i <= 6; i += 3) if (ruinAt(cx + i, y + j) || nearPlace(cx + i, y + j) || landAt(cx + i, y + j, 2)) return false; // die Krone darf nichts verdecken
  if (roadDistance(cx, y) < 7.5) return false;
  for (let j = -4; j <= 6; j++) for (let i = -6; i <= 6; i++) if (Math.hypot(i / 6.6, (j + 0.5) / (j < 0 ? 4.4 : 6.4)) < 1.05 && (groundHeight(cx + i, y + j) < 0.335 || ruinAt(cx + i, y + j, 1) || laneDistance(cx + i, y + j) < 8)) return false;
  return true;
}
function placeGiants() { // je Gegend steht einer sicher irgendwo
  giantFields.clear(); sureGiants = new Map();
  [[34, 34], [88, 56], [186, 60], [300, 60]].forEach(([near, wide], zone) => {
    const from = random(zone, 5, 860) * Math.PI * 2;
    for (let n = 0; n < 900; n++) { // der goldene Winkel tastet den ganzen Ring gleichmäßig ab
      const angle = from + n * 2.39996, reach = near + (n * 0.618 % 1) * wide, x = Math.round(Math.cos(angle) * reach), y = Math.round(Math.sin(angle) * reach), id = Math.floor(x / GIANT_FIELD) + "," + Math.floor(y / GIANT_FIELD), i = loop(x, GIANT_FIELD), j = loop(y, GIANT_FIELD);
      if (sureGiants.has(id) || i < 7 || i > GIANT_FIELD - 10 || j < 6 || j > GIANT_FIELD - 8 || !giantFits(x, y) || zoneAt(depth(x + 1, y)) !== zone) continue;
      sureGiants.set(id, [x, y]); return;
    }
  });
}
function giantField(fx, fy) { // Riese in diesem Feld oder null
  if (fx * GIANT_FIELD > FAR || fy * GIANT_FIELD > KEHR_FROM) return null;
  const id = fx + "," + fy;
  if (giantFields.has(id)) return giantFields.get(id);
  let spot = sureGiants.get(id) ?? null;
  if (!spot && random(fx, fy, 861) < [0.55, 0.42, 0.28, 0.2][zoneAt(depth((fx + 0.5) * GIANT_FIELD, (fy + 0.5) * GIANT_FIELD))]) for (let n = 0; n < 14 && !spot; n++) {
    const x = fx * GIANT_FIELD + 7 + Math.floor(random(fx * 15 + n, fy, 862) * (GIANT_FIELD - 17)), y = fy * GIANT_FIELD + 6 + Math.floor(random(fx * 15 + n, fy, 863) * (GIANT_FIELD - 14));
    if (giantFits(x, y)) spot = [x, y];
  }
  if (giantFree.has(id)) spot = null;
  let giant = null;
  if (spot) { const [x, y] = spot, zone = zoneAt(depth(x + 1, y)), { tree: kind } = ZONES[zone]; giant = { id, kind, zone, x, y, key: "riese" + id, name: GIANT_NAMES[kind], guard: [x + 1, y + 2], nests: [], cx: x * TILE + 24, base: (y + 1) * TILE }; } // guard = dort steht, wer herauskommt
  if (giantFields.size > 1500) for (const [key, one] of giantFields) if (!one) giantFields.delete(key); // die Riesen selbst bleiben, damit jeder nur einmal da ist
  giantFields.set(id, giant); return giant;
}
const giantDown = giant => felledGiants.has(giant.id);
function giantAt(x, y) { // Riese, zu dessen Lichtung diese Kachel gehört
  const giant = giantField(Math.floor(x / GIANT_FIELD), Math.floor(y / GIANT_FIELD)); if (!giant) return null;
  const i = x - giant.x - 1, j = y - giant.y; if (Math.abs(i) > 7 || j < -5 || j > 7) return null;
  return Math.hypot(i / 6, (j + 0.5) / (j < 0 ? 3.6 : 5.6)) < 1 + (noise(x / 2.4, y / 2.4, 864) - 0.5) * 0.34 ? giant : null;
}
function underGiant(x, y) { // hier würde eine Krone verdecken, was am Boden steht
  const giant = giantField(Math.floor(x / GIANT_FIELD), Math.floor(y / GIANT_FIELD));
  return !!giant && !giantDown(giant) && Math.abs(x - giant.x - 1) < 8 && y <= giant.y + 1 && y > giant.y - 14;
}
function giantsAround(px, py, range) { // Riesen im Umkreis, Angaben in Pixeln
  const list = [], x = px / TILE / GIANT_FIELD, y = py / TILE / GIANT_FIELD, r = range / TILE / GIANT_FIELD;
  for (let fy = Math.floor(y - r); fy <= Math.floor(y + r); fy++) for (let fx = Math.floor(x - r); fx <= Math.floor(x + r); fx++) { const giant = giantField(fx, fy); if (giant && Math.hypot(giant.cx - px, giant.base - py) < range) list.push(giant); }
  return list;
}
function giantTile(tile, x, y, giant) { // Lichtung aus Wurzeln und Laub, in der Mitte der Stamm
  const i = x - giant.x, j = y - giant.y, roll = random(x, y, 865), r = random(x, y, 866), add = (image, dy = 4) => tile.decor.push({ image: image + tile.zone, x: Math.floor(random(x, y, 9) * 5), y: dy });
  tile.zone = giant.zone; tile.ground = "soil";
  if (i >= 0 && i < 3 && (j === 0 || j === -1)) { tile.giant = giant; tile.object = giantDown(giant) ? "giantstump" : "giant"; return; }
  if (roll < 0.09) tile.item = r < 0.5 ? "stick" : r < 0.8 ? "mushroom" : "pebble";
  else if (roll < 0.15) add(r < 0.3 ? "skull" : r < 0.5 ? "skullB" : "bone");
  else if (roll < 0.62) addDecor(tile, x, y, 1 + Math.floor(r * 2.4), 0.05);
  if (roll > 0.8) add(r < 0.5 ? "leaves" : "leavesB");
}
