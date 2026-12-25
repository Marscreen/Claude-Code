// WELCHES FENSTER WELCHES DING IST. Die Bilder richten sich danach, wo die Knöpfe im Fenster liegen.
const partsIn = (spots, id) => spots.filter(({ part }) => part.id === id || part.closest("#" + id));
const boundsOf = list => { const x = Math.min(...list.map(s => s.x)), y = Math.min(...list.map(s => s.y)); return { x, y, w: Math.max(...list.map(s => s.x + s.w)) - x, h: Math.max(...list.map(s => s.y + s.h)) - y }; };
const isWide = () => innerWidth > innerHeight;
function layCompartments(p, slots, salt = 0) { // genähte Fächer, dazwischen Lederstege und Nähte
  if (!slots.length) return; const { x, y, w, h } = boundsOf(slots); p.rect(x - 2, y - 2, w + 4, h + 4, "#120a08"); slots.forEach((s, n) => layPocket(p, s.x, s.y, s.w, s.h, n + salt));
  for (const left of [...new Set(slots.map(s => s.x))]) if (left > x) p.stitch([[left - 1, y + 1], [left - 1 + (left % 2), y + h]], 3, 3);
  for (const top of [...new Set(slots.map(s => s.y))]) if (top > y) { p.rect(x, top - 1, w, 1, LEATHER[3]); p.rect(x, top, w, 1, LEATHER[1]); }
}
function layTag(p, x, y, w, h, s = 5) { // Anhänger aus Papier, links gelocht
  const inside = (px, py) => px >= x && px < x + w && py >= y && py < y + h && (px - x) + (py - y) > 4 && (px - x) + (y + h - 1 - py) > 4 && !((x + w - 1 - px) + (py - y) < 1) && !(px === x + w - 1 && mix(1, py, s) < 0.3) && !(py === y + h - 1 && mix(px, 2, s) < 0.2);
  p.dim(x + 3, y + h, w - 4, 2, 0.4); p.fill(x, y, w, h, inside, PARCHMENT, (px, py) => 0.88 - (cloudy(px / 7, py / 6, s) < 0.3 ? 0.26 : 0) + (mix(px, py, s) - 0.5) * 0.14 - (py - y > h - 4 ? 0.2 : 0)); p.edge(x, y, w, h, inside, "#1a100a"); p.rect(x + 4, y + (h >> 1) - 1, 2, 2, "#1a100a");
}
function layStrap(p, x, y, w, h, s) { layLeather(p, x, y, w, h, { tones: LEATHER_DARK, r: 3, s, lit: 0.85, wob: 0.8, folds: 0.4 }); p.stitch([[x + 2, y + 2], [x + 2, y + h - 3]], 2, 2); p.stitch([[x + w - 3, y + 2], [x + w - 3, y + h - 3]], 2, 2); }
SKINS.rucksack = { pad: [10, 6, 8, 6], parts: "#grid .slot, #worn .slot, #hint, .close", paint(p, w, h, spots) {
  const slots = partsIn(spots, "grid"), at = boundsOf(slots), [tag] = partsIn(spots, "hint"), close = spots.find(({ part }) => part.classList.contains("close")), flap = at.y - 12, low = tag && tag.y > at.y + at.h ? tag.y + tag.h - 6 : at.y + at.h + 9;
  layLeather(p, 6, -6, w - 12, flap + 18, { tones: LEATHER_DARK, r: 14, s: 3, lit: 0.7 }); layCloth(p, 13, 2, w - 26, flap + 4, WINE, 9, 0.74, false); // Klappe, nach hinten aufgeschlagen
  for (let y = 0; y * 10 < flap; y++) for (let x = 20 + y % 2 * 5; x < w - 20; x += 10) { const py = 6 + y * 10; if (py > flap - 4) continue; p.put(x, py, WINE[3]); p.put(x - 1, py + 1, WINE[3]); p.put(x + 1, py + 1, WINE[3]); p.put(x, py + 2, WINE[3]); }
  p.stitch([[12, flap], [12, 7], [17, 1], [w - 18, 1], [w - 13, 7], [w - 13, flap]]);
  layLeather(p, 1, at.y - 8, w - 2, low - at.y + 10, { r: 12, s: 21, bend: 1.6 }); layLeather(p, 0, at.y - 11, w, 11, { r: 5, s: 33, lit: 0.85 });
  for (const x of [14, close ? close.x + ((close.w - 12) >> 1) : w - 26]) { layStrap(p, x, -10, 12, 30, x); layBuckle(p, x - 1, 9, 14, 11); for (const y of [-6, -2, 2]) { p.put(x + 5, y, HOLE); p.put(x + 6, y, HOLE); } layStrap(p, x, low - 6, 12, 14, x + 7); }
  layCompartments(p, slots); p.stitch([[at.x - 5, at.y - 1], [at.x - 5, at.y + at.h + 4], [at.x + at.w + 4, at.y + at.h + 4], [at.x + at.w + 4, at.y - 1]]);
  if (tag) { layTag(p, tag.x, tag.y, tag.w, tag.h); const y = tag.y + (tag.h >> 1), top = Math.min(y - 5, at.y + at.h - 2); p.line(tag.x + 4, y, tag.x - 7, y - 5, "#c8b48c"); p.line(tag.x - 7, y - 5, tag.x - 11, top, "#c8b48c"); }
} };
SKINS.truhe = { pad: [8, 6, 8, 6], parts: "#grid .slot, #chestGrid .slot, #chestButtons button", paint(p, w, h, spots) { // oben die offene Kiste, darunter der Rucksack
  const own = partsIn(spots, "grid"), at = boundsOf(own), box = partsIn(spots, "chestGrid"), top = boundsOf(box); layLeather(p, 1, at.y - 8, w - 2, h - at.y + 12, { r: 10, s: 21, bend: 1.6 }); layCompartments(p, own);
  p.stitch([[at.x - 5, at.y - 1], [at.x - 5, at.y + at.h + 4], [at.x + at.w + 4, at.y + at.h + 4], [at.x + at.w + 4, at.y - 1]]);
  layPlanks(p, 0, -4, w, top.y + 2, 3, RIM.slice(0, 4), [12, 10, 13]); layRim(p, 0, -4, w, top.y + 2, 5, { wide: 5, notch: 0, iron: false }); // Deckel, darunter der Kasten
  layPlanks(p, top.x - 7, top.y - 5, top.w + 14, top.h + 11, 8, RIM.slice(0, 4), [30, 28, 34]); layRim(p, top.x - 7, top.y - 5, top.w + 14, top.h + 11, 7, { wide: 6, notch: 0 }); p.rect(top.x - 1, top.y - 1, top.w + 2, top.h + 2, "#0b0705");
  box.forEach((s, n) => { p.fill(s.x, s.y, s.w, s.h, null, PLANK, (px, py) => 0.02 + cloudy(px / 22 + n, py / 1.8, n) * 0.5 + (py > s.y + s.h - 3 ? 0.3 : 0) - (py < s.y + 3 ? 0.3 : 0)); });
  for (const x of [20, w - 27]) { p.rect(x, -4, 7, top.y - 1, IRON[1]); p.rect(x + 1, -4, 5, top.y - 1, IRON[2]); p.rect(x + 1, -4, 1, top.y - 1, IRON[3]); for (let y = 0; y < top.y - 6; y += 9) p.put(x + 3, y, IRON[4]); }
} };
// Gürtel: hinten der Riemen, vorne die Schlaufen, in denen die Sachen stecken
const layBelt = (p, x, y, w, h, s) => { layLeather(p, x, y, w, h, { tones: LEATHER_DARK, r: 2, s, lit: 0.95, wob: 1.1 }); p.stitch([[x + 1, y + 3], [x + w - 1, y + 3]], 4, 2); p.stitch([[x + 1, y + h - 4], [x + w - 1, y + h - 4]], 4, 2); };
SKINS.guertel = { pad: [2, 30, 4, 30], parts: ".slot, #bag", state: () => isWide(), paint(p, w, h, spots, node, front) {
  const reach = isWide() ? 9 : 29; layBelt(p, -reach, 0, w + reach * 2, h, 60); if (isWide()) for (const x of [-reach + 4, w + reach - 6]) layStud(p, x, (h >> 1) - 1);
  for (const s of spots) { if (s.part.id === "bag") { p.rect(s.x + 1, s.y + 1, s.w - 2, s.h - 2, "#0e0806"); layLeather(p, s.x + 2, s.y + 2, s.w - 4, s.h - 4, { r: 1, s: 88, lit: 0.6, wob: 0 }); layBuckle(p, s.x, s.y - 1, s.w, s.h + 2, false); continue; }
    p.dim(s.x + 2, s.y + 2, s.w - 4, s.h - 5, 0.5); layLeather(front, s.x + 1, s.y + s.h - 8, s.w - 2, 5, { r: 1, s: 70 + s.x, lit: 0.95, wob: 0.5, folds: 0 }); layStud(front, s.x + 1, s.y + s.h - 7); layStud(front, s.x + s.w - 4, s.y + s.h - 7); }
  return true;
} };
SKINS.rolle = { pad: [4, 6, 5, 6], parts: ".slot", paint(p, w, h, spots, node, front) { // Werkzeugrolle für den Hausbau
  layLeather(p, 0, 0, w, h, { r: 4, s: 90, lit: 0.8 }); p.stitch([[2, 2], [w - 3, 2], [w - 3, h - 3], [2, h - 3], [2, 2]]); layStrap(p, w >> 1, -4, 9, 6, 4);
  for (const s of spots) { p.dim(s.x, s.y, s.w, s.h - 2, 0.42); layLeather(front, s.x, s.y + s.h - 7, s.w, 6, { r: 1, s: s.x + s.y, lit: 0.95, wob: 0.5, folds: 0 }); front.stitch([[s.x + 1, s.y + s.h - 6], [s.x + s.w - 1, s.y + s.h - 6]], 2, 2); } return true;
} };
// Holzbrett für Fragen und Gespräche
const laySigns = (p, spots) => { for (const { part, x, y, w, h } of spots) if (part.id === "askTitle") { p.dim(x + 1, y + h, w, 2, 0.4); laySign(p, x, y, w, h); for (const px of [x + 3, x + w - 5]) { p.put(px, y + (h >> 1) - 1, IRON[4]); p.put(px + 1, y + (h >> 1), IRON[1]); p.put(px, y + (h >> 1), IRON[3]); p.put(px + 1, y + (h >> 1) - 1, IRON[3]); } } }; // Titel auf einem angenagelten Brettchen
SKINS.schild = { pad: [16, 6, 8, 6], parts: "#askTitle", paint(p, w, h, spots) { p.dim(2, h + 1, w, 5, 0.4); layPlanks(p, 0, 0, w, h, 3); layRim(p, 0, 0, w, h, 3); laySigns(p, spots); } };
const layFace = (p, spots) => {
  const face = spots.find(({ part }) => part.id === "askFace"), sign = spots.find(({ part }) => part.id === "askTitle"); if (sign && sign.y < 0 && sign.x >= 0) for (const x of [sign.x + 8, sign.x + sign.w - 10]) for (let y = sign.y + sign.h - 1; y < 0; y++) p.put(x + (y & 1), y, y & 1 ? IRON[3] : IRON[2]);
  if (sign) laySign(p, sign.x, sign.y, sign.w, sign.h);
  if (face) { const { x, y, w: a, h: b } = face; p.rect(x - 4, y - 4, a + 8, b + 7, "#0e0704"); p.fill(x - 3, y - 3, a + 6, b + 5, null, RIM.slice(1), (px, py) => 0.5 + (cloudy(px / 9, py / 9, 4) - 0.5) * 0.7 + (px < x || py < y ? 0.2 : -0.1)); }
};
SKINS.gespraech = { pad: [66, 6, 6, 86], parts: "#askFace, #askTitle", paint(p, w, h, spots) { layPlanks(p, 0, 0, w, h, 3); layRim(p, 0, 0, w, h, 3); layFace(p, spots); } };
const layFrameWood = (p, w, h, s = 3) => { layPlanks(p, 0, 0, w, h, s); layRim(p, 0, 0, w, h, s); };
SKINS.zettel = { pad: [8, 6, 6, 6], parts: "#askTitle, #askText", paint(p, w, h, spots) { const { y, h: high } = boundsOf(spots); p.dim(4, y - 1, w - 2, high + 9, 0.45); layPaper(p, 0, y - 6, w, high + 12, 51, "rbt"); } }; // nur das Papier selbst, darunter die Antworten
SKINS.tuch = { pad: [66, 6, 6, 86], parts: "#askFace, #askTitle", paint(p, w, h, spots) { // das Tuch des Händlers liegt auf seinem Karren
  layPlanks(p, 0, 0, w, h, 6); layCloth(p, 3, 3, w - 6, h - 6, WINE, 12, 0.6, false); p.edge(3, 3, w - 6, h - 6, (x, y) => x >= 3 && x < w - 3 && y >= 3 && y < h - 3, "#14060a", "#7c3a42", WINE[0]);
  for (const [a, b] of [[7, 0], [10, 1]]) p.stitch([[a, a], [w - a - 1, a], [w - a - 1, h - a - 1], [a, h - a - 1], [a, a]], 3, b ? 3 : 2, b ? "#a87830" : THREAD, null); for (const [x, y] of [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]]) layBolt(p, x, y); layFace(p, spots);
} };
const masonry = (tones, glow) => ({ pad: [6, 6, 6, 6], paint(p, w, h) { layStones(p, -2, -2, w + 4, h + 4, 4, tones, glow); for (let i = 0; i < 6; i++) { p.dim(-2 + i, h + 1 - i, w + 4 - 2 * i, 1, 0.3 - i * 0.05); } p.frame(-3, -3, w + 6, h + 6, "#0a080e"); layRim(p, -1, -1, w + 2, h + 2, 9, { tones: ["#0e0c12", "#1c1a22", "#2c2a34", "#3e3c48", "#565462"], wide: 4, notch: 0, iron: false }); } });
SKINS.werkbank = { pad: [6, 6, 6, 6], parts: "#recipes .slot, #recipe", paint(p, w, h, spots) {
  layPlanks(p, 0, 0, w, h, 2, ["#1e130c", "#2e1d12", "#3e2818", "#50351f", "#64442a"], [23, 19, 26, 21]); layRim(p, 0, 0, w, h, 6); const [info] = partsIn(spots, "recipe"); layRecesses(p, partsIn(spots, "recipes"), ["#140c08", "#1c120c", "#271a11"]);
  if (info) { const { x, y, w: a, h: b } = info; p.dim(x + 2, y + b, a - 2, 3, 0.35); layLeather(p, x, y, a, b, { tones: LEATHER_DARK, r: 3, s: 14, lit: 0.62, wob: 1.2, folds: 0.6 }); p.stitch([[x + 2, y + 2], [x + a - 3, y + 2], [x + a - 3, y + b - 3], [x + 2, y + b - 3], [x + 2, y + 2]], 2, 3, "#8c6a3e", null); for (const [i, j] of [[4, 4], [a - 6, 4], [4, b - 6], [a - 6, b - 6]]) layStud(p, x + i, y + j); }
} };
function layRecesses(p, slots, tones) { for (const { x, y, w, h } of slots) { p.fill(x, y, w, h, (px, py) => !((px === x || px === x + w - 1) && (py === y || py === y + h - 1)), tones, (px, py) => cloudy(px / 9, py / 2, 3) * 0.7); p.rect(x + 1, y, w - 2, 1, "#080504"); p.rect(x, y + 1, 1, h - 2, "#0a0605"); p.rect(x + 1, y + h - 1, w - 2, 1, "#6c4a2c"); p.rect(x + w - 1, y + 1, 1, h - 2, "#58391f"); } } // ausgestemmte Mulden
for (const [kind, tones, glow] of [["steinofen", STONE, ["#e87828", "#a83c18"]], ["harzstein", ["#1c1614", "#2c221c", "#3c3026", "#4e4032", "#645440"], ["#ffc040", "#b87420"]], ["altarstein", ["#1a1016", "#281820", "#38222c", "#482e38", "#5c3e48"], ["#d02838", "#701422"]], ["feuerstelle", ["#181416", "#262022", "#343030", "#444042", "#565254"], ["#ffa038", "#c04a18"]]]) SKINS[kind] = { pad: [16, 6, 8, 6], parts: "#recipes .slot, #recipe, #craftTitle, #oven, #askTitle, #askText", paint(p, w, h, spots) {
  masonry(tones, glow).paint(p, w, h); laySigns(p, spots); const [info] = partsIn(spots, "recipe"), [title] = partsIn(spots, "craftTitle"), [oven] = partsIn(spots, "oven"), [text] = partsIn(spots, "askText"); if (title) laySign(p, title.x - 3, title.y - 2, title.w + 6, title.h + 3, 8); // Titel auf Holz, sonst liest man ihn auf den Steinen nicht
  for (const part of [oven, text]) if (part) { const { x, y, w: a, h: b } = part; p.rect(x - 3, y - 2, a + 6, b + 4, "#0c0a10"); p.fill(x - 2, y - 1, a + 4, b + 2, null, tones.slice(0, 3), (px, py) => 0.12 + cloudy(px / 12, py / 9, 5) * 0.4); p.rect(x - 2, y + b + 1, a + 4, 1, tones[4]); } layRecesses(p, partsIn(spots, "recipes"), ["#0c090c", "#151016", "#1f1920"]); if (info) { const { x, y, w: a, h: b } = info; p.rect(x, y, a, b, "#0c0a10"); p.fill(x + 1, y + 1, a - 2, b - 2, null, tones.slice(0, 3), (px, py) => 0.15 + cloudy(px / 12, py / 9, 8) * 0.5); p.rect(x + 1, y + b - 1, a - 2, 1, tones[4]); }
} };
SKINS.buch = { pad: [6, 8, 6, 6], parts: "#bookTabs, #bookText", paint(p, w, h, spots) { // Ledereinband mit Rücken, Metallecken und Riemen
  const [text] = partsIn(spots, "bookText"); p.dim(4, h, w, 6, 0.45); for (let i = 0; i < 4; i++) p.rect(w - 2 + i, 5 + i, 1, h - 10, i % 2 ? "#c8b484" : "#8c7448"); layLeather(p, 0, 0, w, h, { r: 5, s: 44, lit: 0.62, wob: 1 }); layLeather(p, 0, 0, 9, h, { tones: LEATHER_DARK, r: 3, s: 46, lit: 0.8, wob: 0.8, folds: 0.3 });
  for (let y = 16; y < h - 10; y += Math.max(40, h - 40 >> 2)) { p.rect(0, y, 9, 1, LEATHER[4]); p.rect(0, y + 1, 9, 3, LEATHER_DARK[1]); p.rect(0, y + 4, 9, 1, "#120a06"); }
  if (text) { const { x, y, w: a, h: b } = text; p.fill(x - 3, y - 2, a + 6, b + 4, null, LEATHER_DARK.slice(0, 4), (px, py) => 0.3 + (cloudy(px / 14, py / 12, 3) - 0.5) * 0.5 - (py < y + 1 ? 0.3 : 0)); p.stitch([[x - 4, y - 3], [x + a + 3, y - 3], [x + a + 3, y + b + 2], [x - 4, y + b + 2], [x - 4, y - 3]], 3, 2); }
  for (const [x, y, sx, sy] of [[w - 1, 0, -1, 1], [w - 1, h - 1, -1, -1]]) for (let j = 0; j < 12; j++) for (let i = 0; i < 12 - j; i++) p.put(x + i * sx, y + j * sy, i === 0 || j === 0 ? BRASS[sy > 0 ? 3 : 1] : i + j === 11 ? BRASS[0] : (i + j) % 5 === 3 ? BRASS[1] : BRASS[2]);
} };
SKINS.karte = { pad: [6, 6, 6, 6], parts: "#mapView, #mapText", paint(p, w, h, spots) { // Haut, in einen Holzrahmen gespannt
  const [view] = partsIn(spots, "mapView"); layPlanks(p, 0, 0, w, h, 7); layRim(p, 0, 0, w, h, 8); if (!view) return; const { x, y, w: a, h: b } = view; p.rect(x - 5, y - 5, a + 10, b + 10, "#0c0806"); layLeather(p, x - 3, y - 3, a + 6, b + 6, { r: 3, s: 12, lit: 0.9, wob: 1, folds: 0.2 });
  for (let i = 6; i < a - 4; i += 11) for (const [from, to] of [[y - 1, y - 6], [y + b, y + b + 5]]) { p.line(x + i, from, x + i + 2, to, THREAD); p.put(x + i, from, HOLE); } for (let i = 6; i < b - 4; i += 11) for (const [from, to] of [[x - 1, x - 6], [x + a, x + a + 5]]) { p.line(from, y + i, to, y + i + 2, THREAD); p.put(from, y + i, HOLE); }
} };
SKINS.spiegel = { pad: [6, 6, 6, 6], parts: "#figureView", paint(p, w, h, spots) { layFrameWood(p, w, h, 5); const [glass] = partsIn(spots, "figureView"); if (!glass) return; const { x, y, w: a, h: b } = glass; layRim(p, x - 3, y - 3, a + 6, b + 6, 4, { wide: 3, notch: 6, iron: false }); p.fill(x, y, a, b, null, ["#12141c", "#1c222e", "#2a3444", "#3c4a5c"], (px, py) => 0.2 + ((px - x + py - y) % 37 < 6 ? 0.34 : 0) + (cloudy(px / 11, py / 11, 2) - 0.5) * 0.4); } };

// KLEINE TEILE
const HAND_ART = ["..kkkk.......", ".kwwwwkkkkkkk", "kwwwwwwwwwwwk", "kwwwwwkkkkkk.", "kwewwwwk.....", ".kewwwk......", "..kkkk......."], nails = (p, w, h, color = IRON[3]) => { for (const x of [3, w - 5]) for (const y of [3, h - 5]) { p.put(x, y, color); p.put(x + 1, y, IRON[4]); p.put(x, y + 1, IRON[1]); p.put(x + 1, y + 1, IRON[2]); } };
function trimBoard(p, w, h, tones, s) { p.fill(0, 0, w, h, (x, y) => !((x === 0 || x === w - 1) && (y < 2 || y > h - 3)), tones, (x, y) => 0.18 + cloudy(x / 16, y / 1.7, s) * 0.55 + (y === 1 ? 0.35 : 0) - (y > h - 3 ? 0.25 : 0)); p.frame(0, 0, w, h, "#0e0704"); for (const [x, y] of [[0, 0], [w - 1, 0], [0, h - 1], [w - 1, h - 1]]) p.put(x, y, null); nails(p, w, h); }
function trimPatch(p, w, h, tones, s, thread = THREAD) { const inside = (x, y) => x > 0 && y > 0 && x < w - 1 && y < h - 1 && !((x === 1 || x === w - 2) && (y === 1 || y === h - 2)); p.fill(0, 0, w, h, inside, tones, (x, y) => 0.66 - y / h * 0.3 + (cloudy(x / 6, y / 5, s) - 0.5) * 0.5 + (mix(x, y, s) - 0.5) * 0.16); p.edge(0, 0, w, h, inside, "#120a06", tones.at(-1), tones[0]); p.stitch([[3, 3], [w - 4, 3], [w - 4, h - 4], [3, h - 4], [3, 3]], 2, 2, thread, null); }
function trimDisc(p, r, s, tones, sap) { // Baumscheibe mit Rinde und Jahresringen. sap = Farbe, wenn sie blutet
  const c = r - 0.5, cx = c + (mix(s, 1, 9) - 0.5) * 5, cy = c + (mix(s, 2, 9) - 0.5) * 5; for (let y = 0; y < 2 * r; y++) for (let x = 0; x < 2 * r; x++) {
    const a = Math.atan2(y - c, x - c), far = Math.hypot(x - c, y - c), edge = r - 0.6 - soft((a + 3.2) * 5, s) * 1.6; if (far > edge) continue; if (far > edge - 1) { p.put(x, y, "#0d0806"); continue; }
    if (far > edge - 3.4) { p.put(x, y, cloudy(a * 9, far, s) + (y - c) / r * -0.3 > 0.52 ? "#5a3c26" : mix(x, y, s) < 0.3 ? "#22150e" : "#3a2618"); continue; } if (far > edge - 4.2) { p.put(x, y, "#170e09"); continue; }
    const ring = Math.hypot(x - cx, y - cy) + soft((a + 3.2) * 2, s + 3) * 2.2, on = ring % 3.1 < 1; p.put(x, y, on && sap ? sap[mix(x, y, 2) < 0.3 ? 1 : 0] : tones[on ? 0 : Math.min(tones.length - 1, 1 + Math.floor(cloudy(x / 4, y / 4, s) * 1.6 + (y < c ? 0.5 : 0)))]);
  }
  const a = mix(s, 5, 5) * 6.28; for (let i = 2; i < r - 5; i++) p.put(c + Math.cos(a) * i + soft(i, s) * 2 - 1, c + Math.sin(a) * i, sap ? sap[1] : "#140c08"); // Riss im Holz
}
const DISC = ["#2a1a10", "#4a3220", "#5a3e28", "#6a4a30"], SAP = ["#c8323f", "#7c1626"];
for (const [name, tones, s] of [["slat", ["#2a1a10", "#3c2616", "#4e321d", "#614025"], 2], ["slaton", ["#5a3416", "#7a4a22", "#9a6430", "#ba8242"], 5], ["slab", ["#22202a", "#302e3a", "#403e4a"], 3], ["slabon", ["#401822", "#5c2430", "#7a3440"], 6]]) { TRIMS[name] = [56, 24, (p, w, h) => trimBoard(p, w, h, tones, s)]; SLICES[name] = [8, 9]; }
for (const [name, tones, s, thread] of [["patch", LEATHER_DARK, 3, "#8c6a3e"], ["patchon", WINE.concat("#7a3c44"), 7, "#e8b85c"], ["hide", LEATHER.slice(0, 5), 9, THREAD]]) { TRIMS[name] = [32, 32, (p, w, h) => trimPatch(p, w, h, tones, s, thread)]; SLICES[name] = [7, 7]; }
TRIMS.sheet = [112, 104, (p, w, h) => layPaper(p, 2, 2, w - 5, h - 5, 6, "rb")]; TRIMS.sheetb = [100, 112, (p, w, h) => layPaper(p, 2, 2, w - 5, h - 5, 19, "tb")]; SLICES.sheet = SLICES.sheetb = [10, 10];
TRIMS.pick = [24, 24, (p, w, h) => { for (const [x, y, sx, sy] of [[0, 0, 1, 1], [w - 1, 0, -1, 1], [0, h - 1, 1, -1], [w - 1, h - 1, -1, -1]]) { for (let i = 0; i < 7; i++) { p.put(x + sx * i, y + sy, "#120a08"); p.put(x + sx, y + sy * i, "#120a08"); } for (let i = 0; i < 6; i++) { p.put(x + sx * i, y, "#f4e6c4"); p.put(x, y + sy * i, "#f4e6c4"); } } }]; SLICES.pick = [8, 8];
TRIMS.hand = [13, 7, p => p.art(HAND_ART, 0, 0, { w: "#f0e2c0", e: "#b89c74" }), "left"];
for (let i = 0; i < 4; i++) { TRIMS["disc" + i] = [28, 28, p => trimDisc(p, 14, 11 + i, DISC)]; TRIMS["tool" + i] = [21, 21, (p, w, h) => { trimPatch(p, w, h, LEATHER_DARK, 20 + i, i % 2 ? "#8c6a3e" : THREAD); if (i === 1) p.line(w - 6, h - 3, w - 3, h - 7, "#120a06"); if (i === 2) layCloth(p, 3, h - 8, 5, 5, ["#5a3a2a", "#6c4a34", "#7e5a40"], 3, 0.6, false); }]; }
TRIMS.discon = [28, 28, p => trimDisc(p, 14, 12, ["#4a1a18", "#5c2620", "#6c3428", "#7c4030"], SAP)]; TRIMS.discweak = [28, 28, p => trimDisc(p, 14, 13, DISC, SAP)];
const carved = (s, rows) => [20, 20, p => { trimDisc(p, 10, s, DISC); rows.forEach((row, j) => [...row].forEach((key, i) => { if (key === "#") { p.put(i + 5, j + 6, "#120a06"); p.put(i + 5, j + 5, "#f0d8a8"); } })); }]; // in eine kleine Baumscheibe geschnitzt
TRIMS.shut = carved(31, ["##.....##", "###...###", ".###.###.", "..#####..", "...###...", "..#####..", ".###.###.", "###...###", "##.....##"]);
TRIMS.minus = carved(33, [".........", ".........", ".........", ".#######.", ".#######."]); TRIMS.plus = carved(35, ["...##....", "...##....", "...##....", ".#######.", ".#######.", "...##....", "...##....", "...##...."]);
TRIMS.back = carved(37, ["....##...", "...##....", "..##.....", ".##......", ".##......", "..##.....", "...##....", "....##..."]); TRIMS.next = carved(39, ["...##....", "....##...", ".....##..", "......##.", "......##.", ".....##..", "....##...", "...##...."]);
TRIMS.mirror = [22, 26, p => { p.rect(9, 19, 4, 7, "#0e0704"); p.rect(10, 19, 2, 6, RIM[3]); for (let y = 0; y < 21; y++) for (let x = 0; x < 22; x++) { const far = Math.hypot((x - 10.5) / 10.6, (y - 10) / 10.4); if (far > 1) continue; p.put(x, y, far > 0.92 ? "#0e0704" : far > 0.74 ? (Math.atan2(y - 10, x - 10.5) < -0.8 ? BRASS[4] : BRASS[(x + y) % 5 ? 2 : 3]) : far > 0.68 ? "#0e0704" : (x + y) % 13 < 3 ? "#4c5c70" : "#2a3444"); } }]; // Handspiegel: zeigt deine Figur
TRIMS.sigil = [21, 25, p => { for (let a = 0; a < 40; a++) { const x = 10 + Math.cos(a / 6.37) * 9.4, y = 11 + Math.sin(a / 6.37) * 9.4; if (mix(a, 1, 3) < 0.86) p.put(x, y, "#a87c88"); } for (let a = 0; a < 6; a++) p.put(10 + Math.cos(a * 1.047) * 11, 11 + Math.sin(a * 1.047) * 11, "#d8a0a8"); }]; // Kreidekreis für die Rune
for (const [name, tones, reach] of [["blood", ["#c8323f", "#a01c30", "#70101f"], 40], ["gloom", ["#180a26", "#120820", "#0c0518"], 44]]) { TRIMS[name] = [104, 104, (p, w, h) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const near = Math.min(x, w - 1 - x), low = Math.min(y, h - 1 - y), far = Math.max(0, 1 - near / reach) ** 2 + Math.max(0, 1 - low / reach) ** 2; if (far > (BAYER[(y & 3) * 4 + (x & 3)] + 0.7) / 16) p.put(x, y, tones[far > 0.8 ? 2 : far > 0.35 ? 1 : 0]); } }]; SLICES[name] = [48, 48]; } // Ränder des Bildschirms, gerastert
TRIMS.ring = [48, 48, p => { for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const a = Math.atan2(y - 23.5, x - 23.5), far = Math.hypot(x - 23.5, y - 23.5), edge = 23.4 - soft((a + 3.2) * 5, 8); if (far > edge) continue; if (far > edge - 1 || (far > edge - 5 && far < edge - 4)) p.put(x, y, "#0d0806"); else if (far > edge - 4) p.put(x, y, cloudy(a * 9, far, 8) > 0.5 ? "#6a4a30" : "#3a2618"); else if ((x + y) % 2 === 0) p.put(x, y, "#0b0a12"); } }];
TRIMS.knob = [22, 22, p => trimDisc(p, 11, 41, ["#6a4a2c", "#8a6440", "#a07a50", "#b48c60"])];
TRIMS.drop = [7, 9, p => p.art(["...k...", "..krk..", "..krk..", ".krrRk.", "krrrrRk", "krwrrRk", "krrrRRk", ".kRRRk.", "..kkk.."], 0, 0, { w: "#ffb0b0" })];
const CHALK = { head: ["..####..", ".#....#.", "#......#", "#.####.#", "##.##.##", "#..##..#", "#..##..#", ".#.##.#."], chest: ["##....##", "#.####.#", "#......#", ".#....#.", ".#....#.", ".#....#.", ".#....#.", "..####.."], feet: ["##..##..", "#.#.#.#.", "#.#.#.#.", "#.#.#.#.", "#.##.##.", "#...#..#", "#...#..#", "########"] };
for (const [place, art] of Object.entries(CHALK)) TRIMS["chalk" + place] = [22, 22, p => { art.forEach((row, j) => [...row].forEach((key, i) => { if (key === "#") for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (mix(i * 2 + a, j * 2 + b, 6) < 0.8) p.put(3 + i * 2 + a, 5 + j * 2 + b, "#a87c88"); })); p.rect(10, 0, 2, 3, "#8c8c98"); p.put(10, 3, "#5c5c68"); }];
