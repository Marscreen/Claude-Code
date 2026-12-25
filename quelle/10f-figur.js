// EIGENE FIGUR: Haare, Gesicht, Kleidung und Farben aussuchen
const HAIR_TONES = [["Braun", "#6b3f28", "#8c5836", "#4a2a1e"], ["Schwarz", "#2e2836", "#454054", "#1e1a26"], ["Hellbraun", "#9a6a40", "#bc8c58", "#6e4a2c"], ["Blond", "#d0a858", "#ecd084", "#a07c3c"], ["Rot", "#a8482c", "#cc6c40", "#7a3020"], ["Grau", "#84848f", "#a8a8b4", "#5e5e6c"], ["Weiß", "#d4d6dc", "#f2f2f4", "#a0a4b0"], ["Moosgrün", "#5c7c44", "#7fa05c", "#3f5834"], ["Nachtblau", "#3c4c84", "#5a6eac", "#28345e"]];
const SKIN_TONES = [["Hell", "#eab98c", "#c48c68"], ["Blass", "#f4d8c0", "#d0a890"], ["Olive", "#cfa070", "#a67a50"], ["Gebräunt", "#b87c50", "#8f5c3a"], ["Dunkel", "#8a583a", "#683f2a"], ["Sehr dunkel", "#5e3a2c", "#442820"], ["Leichenblass", "#b4c0a8", "#8a9a84"]];
const CLOTH_TONES = [["Blau", "#40589c", "#2c3c74"], ["Rot", "#98323c", "#6c2030"], ["Grün", "#466e48", "#305038"], ["Grau", "#6c6c7c", "#4e4e5e"], ["Schwarz", "#34303e", "#24202c"], ["Braun", "#7c5438", "#5a3c2a"], ["Violett", "#6c4684", "#4c3060"], ["Senf", "#b08838", "#84642c"], ["Knochenweiß", "#c8bca0", "#9c9078"]];
const SCARF_TONES = [["Rot", "#c8323f", "#8c1f30"], ["Weiß", "#e4e0d4", "#b0aca0"], ["Gelb", "#e0b040", "#a87c28"], ["Grün", "#5c9450", "#3e6a3c"], ["Blau", "#4a78c0", "#345490"], ["Violett", "#8c58a8", "#643c7c"], ["Schwarz", "#2c2834", "#1e1a24"], ["Orange", "#dc7834", "#a45424"]];
const LOOKS = { hair: ["Kurz", "Lang", "Zopf", "Locken", "Glatze", "Kapuze", "Hut"], hairTone: HAIR_TONES, face: ["Glatt", "Bart", "Narbe", "Augenklappe"], skin: SKIN_TONES, coat: ["Jacke", "Mantel", "Kleid", "Latzhose"], cloth: CLOTH_TONES, scarf: SCARF_TONES };
const LOOK_NAMES = { hair: "Haare", hairTone: "Haarfarbe", face: "Gesicht", skin: "Haut", coat: "Kleidung", cloth: "Stoff", scarf: "Schal" };
const freshLook = () => Object.fromEntries(Object.keys(LOOKS).map(key => [key, 0]));
let look = freshLook();

function setLook(next) { // ungültige Werte aus alten Spielständen werden 0
  look = freshLook();
  for (const key of Object.keys(LOOKS)) if (Number.isInteger(next?.[key])) look[key] = loop(next[key], LOOKS[key].length);
  const [, h, H, i] = HAIR_TONES[look.hairTone], [, s, S] = SKIN_TONES[look.skin], [, b, B] = CLOTH_TONES[look.cloth], [, r, R] = SCARF_TONES[look.scarf];
  heroColors = { h, H, i, s, S, b, B, r, R };
  ghostLooks.clear(); dressHero();
}
// Schneidet Haare, Gesicht und Kleidung in die Vorlage. helmet = Kopf ist bedeckt
function styleHero(rows, id, helmet) {
  const view = id.startsWith("down") ? "down" : id.startsWith("up") ? "up" : "side", fresh = [], at = (x, y) => rows[y]?.[x];
  const put = (x, y, key) => { if (y >= 0 && y < 16 && x >= 0 && x < 16) { rows[y][x] = key; fresh.push([x, y]); } };
  const fill = (x0, y0, x1, y1, key) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, typeof key === "function" ? key(x, y) : key); };
  const swap = (from, to, map) => { for (let y = from; y <= to; y++) rows[y].forEach((key, x) => { if (map[key]) rows[y][x] = map[key]; }); };
  const { coat, face } = look, hair = helmet && look.hair > 2 ? 0 : look.hair;
  // Kleidung
  if (coat === 1) { fill(3, 12, 12, 13, x => x > 9 ? "B" : "b"); fill(4, 14, 11, 14, "B"); if (view === "down") for (let y = 11; y < 15; y++) put(8, y, y % 2 ? "k" : "B"); }
  if (coat === 2) { fill(3, 12, 12, 12, x => x > 9 ? "B" : "b"); fill(2, 13, 13, 13, x => x % 3 && x < 11 ? "b" : "B"); fill(2, 14, 13, 14, x => x % 3 === 1 ? "b" : "B"); }
  if (coat === 3) { for (const y of [10, 11]) rows[y].forEach((key, x) => { if ((key === "b" || key === "B") && (y === 10 || x < 5 || x > 10)) rows[y][x] = x > 9 ? "E" : "e"; }); if (view !== "side") for (const x of [5, 10]) if ("eE".includes(at(x, 10))) put(x, 10, "b"); else put(x, 11, "b"); }
  // Gesicht
  if (face === 1 && view === "down") { fill(5, 8, 10, 8, x => x > 8 ? "i" : "h"); put(4, 7, "h"); put(11, 7, "i"); put(7, 8, "S"); }
  if (face === 1 && view === "side") { fill(7, 8, 10, 8, "h"); put(11, 7, "h"); put(6, 7, "h"); }
  if (face === 2 && view !== "up") { rows[5][10] = "8"; rows[8][10] = "8"; rows[7][view === "down" ? 11 : 9] = "7"; }
  if (face === 3 && view !== "up") { fill(9, 6, 11, 7, "k"); if (view === "down") fill(4, 5, 8, 5, x => x % 2 ? "k" : at(x, 5)); else fill(4, 6, 8, 6, "k"); }
  // Haare
  if (hair === 1) {
    if (view === "down") for (let y = 5; y < 11; y++) { put(3, y, y > 9 ? "i" : "h"); put(12, y, "i"); }
    if (view === "up") fill(4, 8, 11, 12, (x, y) => (x + (y >> 1)) % 4 === 0 || x > 9 ? "i" : y === 12 && x % 3 === 0 ? at(x, y) : "h");
    if (view === "side") { fill(2, 6, 3, 10, (x, y) => y > 9 ? "i" : "h"); fill(4, 8, 5, 11, (x, y) => x > 4 || y > 10 ? "i" : "h"); }
  }
  if (hair === 2) {
    if (view === "down") { put(4, 9, "h"); put(4, 10, "i"); put(4, 11, "h"); put(4, 12, "r"); }
    if (view === "up") { for (let y = 8; y < 13; y++) { put(7, y, y % 2 ? "i" : "h"); put(8, y, y % 2 ? "h" : "i"); } put(7, 13, "r"); put(8, 13, "R"); }
    if (view === "side") { for (const [x, y, key] of [[2, 4, "h"], [1, 5, "h"], [2, 5, "H"], [1, 6, "h"], [2, 6, "i"], [1, 7, "i"], [2, 7, "h"], [1, 8, "h"], [2, 8, "i"], [2, 9, "r"]]) put(x, y, key); }
  }
  if (hair === 3) { // Locken
    const curl = (x, y) => (x * 2 + y) % 5 === 0 ? "i" : (x + y * 2) % 5 === 1 ? "H" : x > 10 ? "i" : "h", low = view === "side" ? 4 : 6;
    fill(5, 0, 10, 0, "h"); fill(4, 1, 11, 4, curl); fill(3, 2, 3, 7, curl); for (const y of [3, 4, 6]) put(2, y, "h");
    for (let y = 2; y <= low; y++) put(12, y, "i"); for (const y of view === "side" ? [3] : [3, 4, 6]) put(13, y, "i");
    if (view === "up") fill(4, 5, 11, 8, curl); if (view === "side") fill(4, 5, 6, 8, curl);
  }
  if (hair === 4) { swap(1, 8, { h: "s", H: "s", i: "S" }); if (view !== "up" && face !== 1) { rows[2][6] = "w"; } }
  if (hair === 5) { // Kapuze
    swap(1, view === "down" ? 5 : 8, { h: "b", H: "b", i: "B" }); fill(6, 1, 9, 1, "b"); put(7, 0, "b"); put(8, 0, "B");
    if (view === "down") for (let y = 5; y < 9; y++) { put(4, y, "B"); put(11, y, "B"); }
    if (view === "side") { put(8, 5, "B"); put(8, 4, "B"); }
  }
  if (hair === 6) { // Hut
    fill(5, 0, 10, 0, "t"); fill(4, 1, 11, 2, x => x > 8 ? "U" : "T"); fill(4, 3, 11, 3, "r"); fill(1, 4, 14, 4, x => x > 10 ? "U" : x < 5 ? "t" : "T");
  }
  for (const [x, y] of fresh) if (rows[y][x] !== "k") for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (rows[y + j]?.[x + i] === ".") rows[y + j][x + i] = "k"; // Umriss
  return rows;
}
const heroTone = key => heroColors[key] ?? COLORS[key];

// Fenster
let figureNew = false; // wird am Anfang einer neuen Welt gefragt
function showFigure() {
  $("figureTitle").textContent = figureNew ? "Wer bist du?" : "Deine Figur";
  $("looks").replaceChildren(...Object.keys(LOOKS).map(key => {
    const row = element("div", undefined, "look"), choice = LOOKS[key][look[key]], name = element("span"), step = way => {
      const button = element("button"); button.type = "button"; button.setAttribute("aria-label", `${LOOK_NAMES[key]} ${way < 0 ? "zurück" : "weiter"}`);
      button.addEventListener("click", () => { setLook({ ...look, [key]: look[key] + way }); showFigure(); save(); });
      return button;
    };
    const value = element("b"); if (Array.isArray(choice)) { const dab = element("i"); dab.style.background = choice[1]; value.append(dab); } value.append(Array.isArray(choice) ? choice[0] : choice);
    name.append(element("small", LOOK_NAMES[key]), value); row.append(step(-1), name, step(1));
    return row;
  }));
}
function drawFigure() { // dreht sich langsam im Kreis und läuft
  const c = $("figureView").getContext("2d"), dir = ["down", "right", "up", "left"][Math.floor(clock / 130) % 4], view = { down: "down", up: "up", left: "side", right: "side" }[dir], phase = Math.floor(clock / 9) % 4;
  c.clearRect(0, 0, 20, 20); c.fillStyle = "rgba(8, 6, 16, 0.5)"; c.fillRect(5, 17, 10, 2);
  c.drawImage(images[view + (phase % 2 ? "Walk" : "Stand") + ((view === "side" ? dir === "left" : phase === 3) ? "Mirror" : "")], 2, 2);
}
$("figureRandom").addEventListener("click", () => { setLook(Object.fromEntries(Object.entries(LOOKS).map(([key, list]) => [key, Math.floor(Math.random() * list.length)]))); showFigure(); save(); });
$("figureOpen").addEventListener("click", () => { figureNew = false; openPanel("figure"); });
