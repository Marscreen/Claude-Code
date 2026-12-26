// RUINEN IN DER WELT: Die Welt ist in Felder aus 24 x 24 Kacheln geteilt, in den meisten steht eine Ruine
const RUIN_FIELD = 24;
let ruinFields = new Map(), guardians = new Map(); // berechnete Ruinen je Feld, feste Plätze der Hüter
let ruinOrder = []; // Reihenfolge der Grundrisse in dieser Welt
let ruinFree = new Set(); // Felder, in denen der Spieler schon gebaut hatte, bevor es Ruinen gab

function mixedOrder(size, salt) { // gemischte Reihenfolge 0 bis size - 1
  const order = Array.from({ length: size }, (_, i) => i);
  for (let i = size - 1; i > 0; i--) { const j = Math.floor(mix(i, salt, 811) * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
}
function ruinFits(left, top, { width, height }) { // Platz ohne Wege, Orte und Wasser
  for (const [x, y] of [[left - 1, top - 1], [left + width, top - 1], [left - 1, top + height], [left + width, top + height], [left + (width >> 1), top + (height >> 1)]])
    if (laneDistance(x, y) < 7 || roadDistance(x, y) < 3 || nearPlace(x, y)) return false;
  for (let y = top - 1; y <= top + height; y += 2) for (let x = left - 1; x <= left + width; x += 2)
    if (groundHeight(x, y) < 0.34 || laneDistance(x, y) < 6 || roadDistance(x, y) < 2.6 || nearPlace(x, y)) return false;
  return true;
}
function placeRuin(fx, fy, kind, index) { // sucht im Feld eine passende Stelle
  const plan = RUIN_PLANS[kind][index], id = fx + "," + fy;
  for (let n = 0; n < 9; n++) {
    const left = fx * RUIN_FIELD + 1 + Math.floor(random(fx * 9 + n, fy, 821) * (RUIN_FIELD - plan.width - 1)), top = fy * RUIN_FIELD + 1 + Math.floor(random(fx * 9 + n, fy, 822) * (RUIN_FIELD - plan.height - 2));
    if (!ruinFits(left, top, plan)) continue;
    const flip = random(fx, fy, 823) < 0.5, ruin = { id, kind, index, plan: flip ? { ...plan, rows: plan.rows.map(row => [...row].reverse().join("")) } : plan, flip, left, top, right: left + plan.width - 1, bottom: top + plan.height - 1, nests: [], guard: null };
    ruin.plan.rows.forEach((row, y) => [...row].forEach((letter, x) => { if (letter === "n") ruin.nests.push([left + x, top + y]); else if (letter === "X") ruin.guard = [left + x, top + y]; }));
    return ruin;
  }
  return null;
}
function placeGuardians() { // je Bauart steht die Halle des Hüters sicher irgendwo in ihrer Gegend
  guardians = new Map(); ruinOrder = mixedOrder(GUARDIAN * 2, seed);
  RUIN_KINDS.slice(0, ROOM_KIND).forEach(({ zone }, kind) => {
    const far = [46, 112, 212, 320][zone], from = random(kind >> 1, 3, 830) * Math.PI * 2 + kind % 2 * Math.PI;
    for (let n = 0; n < 40; n++) {
      const angle = from + n * 0.37, reach = far + (n % 4) * 6, fx = Math.floor(Math.cos(angle) * reach / RUIN_FIELD), fy = Math.floor(Math.sin(angle) * reach / RUIN_FIELD), id = fx + "," + fy;
      if (guardians.has(id) || !placeRuin(fx, fy, kind, GUARDIAN)) continue;
      guardians.set(id, kind);
      return;
    }
  });
}
function ruinField(fx, fy) {
  if (fx * RUIN_FIELD > FAR) return cellAt(fx * RUIN_FIELD, fy * RUIN_FIELD); if (fy * RUIN_FIELD > KEHR_FROM) return null;
  const id = fx + "," + fy;
  if (ruinFields.has(id)) return ruinFields.get(id);
  let ruin = null;
  if (guardians.has(id)) ruin = placeRuin(fx, fy, guardians.get(id), GUARDIAN);
  else if (random(fx, fy, 800) < 0.82) {
    const zone = zoneAt(Math.max(0, depth((fx + 0.5) * RUIN_FIELD, (fy + 0.5) * RUIN_FIELD))), wild = zone && random(fx, fy, 801) < 0.28 ? Math.floor(random(fx, fy, 802) * zone) : zone;
    // Die 28 normalen Ruinen einer Gegend wechseln sich ab, die gleiche kommt frühestens fünf Felder weiter wieder
    const pick = ruinOrder[loop(fx + fy * 6, GUARDIAN * 2)], again = zone === 3 && random(fx, fy, 804) < 0.06; // tief im Kern stehen weitere Hallen von Hütern
    ruin = again ? placeRuin(fx, fy, Math.floor(random(fx, fy, 805) * 8), GUARDIAN) : placeRuin(fx, fy, wild * 2 + pick % 2, pick >> 1);
  }
  if (ruinFree.has(id) || (ruin && !guardians.has(id) && [[ruin.left, ruin.top], [ruin.right, ruin.top], [ruin.left, ruin.bottom], [ruin.right, ruin.bottom], [ruin.left + ruin.right >> 1, ruin.top + ruin.bottom >> 1]].some(([x, y]) => landAt(x, y, 3)))) ruin = null;
  if (ruinFields.size > 3000) ruinFields.clear();
  ruinFields.set(id, ruin);
  return ruin;
}
function ruinAt(x, y, margin = 0) { // Ruine an dieser Kachel, margin = so viele Kacheln darum herum zählen mit
  const ruin = ruinField(Math.floor(x / RUIN_FIELD), Math.floor(y / RUIN_FIELD));
  return ruin && x >= ruin.left - margin && x <= ruin.right + margin && y >= ruin.top - margin && y <= ruin.bottom + margin ? ruin : null;
}

// Was die Buchstaben bedeuten. solid = blockiert, light = Lichtart, flat = liegt am Boden, use = Texte beim Ansehen,
// loot = lässt sich einmal durchsuchen, breaks = zerbricht beim Zuschlagen und kann etwas enthalten
const RUIN_PARTS = {
  t: { art: "table", solid: true, variants: 1, use: ["Auf dem Teller liegt noch eine halbe Kartoffel.", "Hier hat jemand „Hannes war da“ in die Platte geritzt.", "Vier Löffel, aber nur drei Teller. Einer hat wohl aus dem Topf gegessen."], breaks: "wood" },
  c: { art: "chair", solid: true, variants: 1, use: ["Ein Bein wackelt. Lieber nicht hinsetzen."], breaks: "wood" },
  b: { art: "bed", solid: true, variants: 1, loot: "bed", use: ["Die Matratze ist mit Heu gestopft und piekst.", "Unter dem Kissen liegt ein Milchzahn.", "Das Bett ist frisch gemacht. Von wem denn?"] },
  s: { art: "shelf", solid: true, variants: 6, loot: "shelf", use: ["Nur noch Staub.", "Lauter leere Bücher. Da hatte einer noch viel vor."] },
  f: { art: "hearth", solid: true, variants: 1, loot: "hearth", use: ["Kalte Asche. Da hat schon jemand drin gewühlt."] },
  k: { art: "crate", solid: true, variants: 1, breaks: "crate" },
  u: { art: "urn", solid: true, variants: 4, breaks: "urn" },
  o: { art: "barrel", solid: true, variants: 1, breaks: "crate" },
  Q: { art: "sack", solid: true, variants: 1, breaks: "urn" },
  C: { art: "chest", solid: true, variants: 1, loot: "chest", opened: "chestOpen", use: ["Leer, bis auf ein paar Krümel."] },
  "+": { art: "grave", solid: true, variants: 6, use: ["Kein Name, nur ein eingeritzter Baum.", "Die Erde ist frisch umgegraben.", "„Hier ruht Karl. Bitte nicht wecken.“"] },
  K: { art: "coffin", solid: true, variants: 4, loot: "coffin", use: ["Leer. Der Deckel ist innen ganz zerkratzt."] },
  w: { art: "well", solid: true, variants: 1, use: ["Du rufst runter. Von unten kommt: „Was?“", "Der Eimer fehlt, das Seil ist noch da."] },
  a: { art: "altar", solid: true, variants: 1, use: ["Auf dem Altar liegen ein Apfel und drei Knöpfe.", "Das Tuch ist feucht. Besser nicht anfassen."] },
  i: { art: "tablet", solid: true, variants: 1, use: ["Punkte und Striche, tief in den Stein geritzt."], tablet: true },
  Z: { art: "statue", solid: true, variants: 4, use: ["Unter der Kapuze ist kein Gesicht. Da war der Bildhauer wohl faul.", "Hat die nicht eben noch woandershin geguckt?"] },
  g: { art: "cage", solid: true, variants: 1, use: ["Das Schloss sitzt auf der Innenseite. Komisch."] },
  G: { art: "gallows", solid: true, variants: 1, use: ["Der Käfig quietscht. Ein Tropfen Öl würde helfen."] },
  l: { art: "lantern", solid: true, variants: 1, light: "lantern" },
  y: { art: "candles", solid: false, variants: 2, light: "candle" },
  r: { art: "rubble", solid: true, variants: 4 },
  W: { art: "wheel", solid: true, variants: 1, breaks: "wood" },
  p: { art: "stake", solid: true, variants: 12 },
  d: { art: "doll", solid: false, variants: 4, use: ["Sie hat Glasaugen. Eins schielt.", "Sie riecht nach Seife.", "Saß die vorhin nicht noch gerade?"] },
  E: { art: "stairs", solid: true, variants: 1, use: ["Die Treppe ist zugeschüttet. Von unten klopft es."] },
  L: { art: "lever", solid: true, variants: 1, use: ["Der Hebel rührt sich nicht."] },
  H: { art: "pillar", woodArt: "post", solid: true, variants: 6 },
  h: { art: "stump", solid: true, variants: 4 },
  O: { art: "plate", flat: true, variants: 1 }, S: { art: "skeleton", flat: true, variants: 1, loot: "skeleton", use: ["Den hast du schon durchsucht. Er nimmt es dir nicht übel."] },
  B: { art: "bones", flat: true, variants: 1 }, v: { art: "web", flat: true, variants: 1 }, n: { art: "nest", flat: true, variants: 1 },
};
function ruinTile(tile, x, y, ruin) { // legt fest, was auf dieser Kachel der Ruine steht. false = gehört nicht dazu
  const letter = ruin.plan.rows[y - ruin.top][x - ruin.left], { zone, tree, wooden } = { ...RUIN_KINDS[ruin.kind], tree: ZONES[RUIN_KINDS[ruin.kind].zone].tree };
  if (letter === " ") return false;
  const wild = "Ff,+pT".includes(letter) && letter !== "f", hole = !WALLS.includes(letter) && random(x, y, 840) < 0.1 && !"nXCO".includes(letter);
  tile.ruin = ruin; tile.zone = Math.max(tile.zone, zone);
  const mouth = letter === "." && mouthOf(ruin); // hier geht es hinunter
  if (mouth && mouth[0] === x && mouth[1] === y) { tile.ground = wooden ? "boards" : "flags"; tile.kindOf = ruin.kind; tile.part = "stufen"; return true; }
  const extra = letter === "." && puzzlePart(ruin, x, y); // gehört zu einem Rätsel
  if (extra) { tile.ground = wooden ? "boards" : "flags"; tile.kindOf = ruin.kind; tile.part = extra; if (RUIN_PARTS[extra].solid) tile.object = "part"; return true; }
  if (letter === "=") { tile.ground = "water"; return true; }
  if (!wild && !hole) { tile.ground = wooden ? "boards" : "flags"; tile.kindOf = ruin.kind; }
  if (WALLS.includes(letter)) { tile.wall = letter; if (letter !== ":" && letter !== "D") tile.object = "wall"; return true; }
  if (letter === "F") { tile.object = "fence"; return true; }
  if (letter === "T") { tile.kind = tree; tile.object = tree + Math.floor(random(x, y, 8) * TREE_VARIANTS); return true; }
  if (letter === "m") { tile.item = "mushroom"; return true; }
  const part = RUIN_PARTS[letter];
  if (part) { tile.part = letter; if (part.solid) tile.object = "part"; if (letter === "+" && wild) tile.zone = zone; }
  else if (letter === "~") tile.decor.push({ image: "blood" + tile.zone, x: Math.floor(random(x, y, 9) * 5), y: 4 });
  else if (wild || hole) { addDecor(tile, x, y, 1 + Math.floor(random(x, y, 9) * 2.6), 0.12); }
  else if (letter === "." && random(x, y, 841) < 0.2) { const r = random(x, y, 842); tile.decor.push({ image: ["pebbles", "pebblesB", "leaves", "leavesB", "twig", "bone", "pebblesC"][Math.floor(r * 7)] + tile.zone, x: Math.floor(random(x, y, 9) * 5), y: 4 }); }
  return true;
}
function narrowIn({ plan: { rows }, left, top }, x, y) { // schmaler Durchgang zwischen zwei Mauern: hier darf nichts Festes wachsen
  const shut = (i, j) => { const letter = rows[y - top + j]?.[x - left + i] ?? " "; return "#%=FT".includes(letter) || !!RUIN_PARTS[letter]?.solid; };
  return (shut(0, -1) && shut(0, 1)) || (shut(-1, 0) && shut(1, 0));
}
const partArt = (part, kind) => RUIN_KINDS[kind].wooden && part.woodArt || part.art;

// Beute: [Gegenstand, kleinste und größte Menge, Gewicht]. Reicht ein Eintrag über vier Gegenden, gilt der passende.
const byZone = (...ids) => ids;
const HERE = { holz: byZone("lindrelholz", "eldgreyholz", "greyredholz", "aurgreyholz"), erz: byZone("mooskupfererz", "greyeisenerz", "blutsteinerz", "auriterz"), barren: byZone("mooskupferbarren", "greyeisenbarren", "blutsteinbarren", "auritbarren"), fisch: byZone(...Object.keys(FISH)) };
const LOOT = { // rolls = so oft wird gezogen, none = Gewicht für nichts
  chest: { rolls: 4, items: [["barren", 1, 3, 5], ["erz", 2, 5, 4], ["fackel", 2, 5, 4], ["kohle", 2, 6, 4], ["holz", 3, 8, 2], ["samen", 1, 3, 2], ["zahn", 2, 5, 3]] },
  bed: { rolls: 1, none: 2, items: [["fetzen", 1, 2, 6], ["knochen", 1, 1, 2]] },
  coffin: { rolls: 1, none: 4, items: [["barren", 1, 1, 2], ["erz", 1, 2, 3], ["fackel", 1, 2, 2], ["fetzen", 1, 2, 3], ["knochen", 1, 2, 2], ["zahn", 1, 4, 4]] },
  shelf: { rolls: 1, none: 5, items: [["fackel", 1, 2, 3], ["mushroom", 1, 2, 2], ["kohle", 1, 2, 2]] },
  hearth: { rolls: 1, none: 1, items: [["kohle", 1, 3, 5]] },
  skeleton: { rolls: 1, none: 3, items: [["fackel", 1, 2, 3], ["barren", 1, 1, 1], ["erz", 1, 2, 2], ["fetzen", 1, 2, 3], ["knochen", 1, 1, 2], ["zahn", 1, 4, 5]] },
  crate: { rolls: 1, items: [["holz", 1, 3, 5], ["kohle", 1, 2, 3], ["fackel", 1, 2, 2], ["stick", 1, 3, 3], ["pebble", 2, 4, 2], ["samen", 1, 2, 2]] },
  urn: { rolls: 1, none: 3, items: [["kohle", 1, 1, 3], ["erz", 1, 1, 2], ["mushroom", 1, 1, 2], ["barren", 1, 1, 0.5], ["samen", 1, 1, 1.5], ["zahn", 1, 2, 1.5]] },
  wood: { rolls: 1, items: [["stick", 1, 2, 5], ["holz", 1, 1, 3]] },
};
function rollLoot(table, zone) { // gibt [[Gegenstand, Menge], …] zurück
  const { rolls, none = 0, items } = LOOT[table], out = [];
  for (let n = 0; n < rolls; n++) {
    let roll = Math.random() * (none + items.reduce((sum, item) => sum + item[3], 0)) - none;
    if (roll < 0) continue;
    const [id, min, max] = items.find(item => (roll -= item[3]) < 0) ?? items[0];
    out.push([HERE[id]?.[zone] ?? id, min + Math.floor(Math.random() * (max - min + 1))]);
  }
  return out;
}
function searchPart(x, y) { // durchsuchen oder ansehen
  const tile = tileAt(x, y), part = RUIN_PARTS[tile.part], key = x + "," + y, zone = tile.ruin.level ?? RUIN_KINDS[tile.ruin.kind].zone, lock = part.loot === "chest" && sealedAt(x, y), freed = !lock && !tile.ruin.cave && puzzleOf(tile.ruin)?.chest.join() === key;
  if (lock) { sound("chain"); toast(SEAL_TEXT[lock.type], 3400); return; }
  if (part.loot && !taken.has(key)) {
    taken.add(key); refreshTile(x, y); findPage(tile.ruin, part.loot); jobSearch(tile.ruin);
    const found = rollLoot(part.loot === "chest" && tile.ruin.cave ? "hort" : freed ? "siegel" : part.loot, zone);
    sound(part.loot === "chest" ? "chest" : "cut");
    if (found.length) {
      for (const [id, count] of found) dropItem(id, count, x * TILE + 8, y * TILE + (part.solid ? 18 : 10), { vy: 0.5 });
      if (part.loot === "chest") { burst(x * TILE + 8, y * TILE + 8, 10, ["#ffd866", "#e89838"], 10, 0.8); chestHand(x, y); }
      for (const run of SEARCHED) run(x, y, tile);
      save(); return;
    }
  }
  const lines = part.use;
  if (lines) toast(lines[Math.floor(random(x, y, 843) * lines.length)], 2600);
}
function breakPart(x, y) { // Kiste, Urne, Stuhl zerschlagen
  const tile = tileAt(x, y), { breaks, crumbs, after } = RUIN_PARTS[tile.part], zone = tile.ruin.level ?? RUIN_KINDS[tile.ruin.kind].zone;
  taken.add(x + "," + y); refreshTile(x, y);
  burst(x * TILE + 8, y * TILE + 10, 6, crumbs ?? (breaks === "urn" ? ["#b8a888", "#8c7c64", "#e4dcc8"] : [RUIN_WOOD[zone].M, RUIN_WOOD[zone].c, RUIN_WOOD[zone].p]), 12, 1.1);
  for (const [id, count] of rollLoot(breaks, zone)) dropItem(id, count, x * TILE + 8, y * TILE + 10);
  sound(breaks === "urn" ? "shatter" : crumbs ? "cut" : "break"); makeNoise(5); after?.(x, y, zone); save();
}
const gonePart = (tile, x, y) => RUIN_PARTS[tile.part]?.breaks && taken.has(x + "," + y); // zerschlagen

// Zeichnen
const ruinRows = new Map();
let ruinRound = 0; // zählt hoch, wenn der Speicher geleert wurde
function prepareRuin() { // malt höchstens ein Stück einer nahen Ruine im Voraus, damit es beim Laufen nicht ruckelt
  for (const ruin of visibleRuins(150)) if (ruin.ready !== ruinRound && ruin.kind < ROOM_KIND) {
    const { rows } = ruin.plan, done = ruin.done ??= new Set();
    if (ruin.ready === undefined || ruin.ready < 0) ruin.ready = -1;
    for (let row = 0; row < rows.length; row++) if (!done.has(row)) { done.add(row); if (ruinRow(ruin, ruin.top + row)) return true; }
    for (let row = 0; row < rows.length; row++) for (let i = 0; i < rows[row].length; i++) {
      const part = RUIN_PARTS[rows[row][i]], x = ruin.left + i, y = ruin.top + row;
      if (!part || part.art === "lantern") continue;
      const before = ruinImages.size;
      ruinImage(partArt(part, ruin.kind), ruin.kind, part.flat ? 0 : Math.floor(random(x, y, 844) * part.variants));
      if (ruinImages.size > before) return true;
    }
    if (ruin.guard) ruinImage("sigil", ruin.kind);
    ruin.ready = ruinRound; ruin.done = null;
  }
  return false;
}
function ruinRow(ruin, y) { // Mauern einer Reihe als ein Bild
  const row = y - ruin.top, key = ruin.kind + "," + ruin.index + "," + ruin.flip + "," + row;
  let image = ruinRows.get(key);
  if (image === undefined) {
    if (ruinRows.size > 260) { ruinRows.clear(); ruinRound++; }
    image = [...ruin.plan.rows[row]].some(letter => letter !== " " && WALLS.includes(letter)) ? toImage(paintRuinRow(ruin.plan.rows, row, ruin.kind, ruin.kind * 100 + ruin.index), { colors: RUIN_KINDS[ruin.kind].colors }) : null;
    ruinRows.set(key, image);
  }
  return image;
}
function drawRuinRow(ruin, y) { // Mauern, hinter denen die Figur steht, werden rund um sie durchsichtig
  if (ruin.kind >= ROOM_KIND) return;
  const image = ruinRow(ruin, y);
  if (!image) return;
  const left = ruin.left * TILE - 1 - camera.x, top = y * TILE - RUIN_HIGH - camera.y, row = ruin.plan.rows[y - ruin.top], back = ruin.plan.rows[y - ruin.top - 1], away = y * TILE - hero.y - 15;
  if (away < -8 || away > 40 || hero.x < ruin.left * TILE - 32 || hero.x > ruin.right * TILE + 32) { ctx.drawImage(image, left, top); return; }
  let from = 0;
  const part = (a, b) => { if (b > a) ctx.drawImage(image, a, 0, b - a, image.height, left + a, top, b - a, image.height); };
  for (let px = 0; px < row.length * TILE; px += 8) {
    const x = px >> 4, clear = WALLS.includes(row[x]) && !WALLS.includes(back?.[x] ?? " ") || row[x] !== " " && !back;
    const seen = clear ? Math.max(away < 0 ? -away / 8 : 0, Math.min(1, Math.max(0, Math.hypot(ruin.left * TILE + px + 4 - hero.x - 8, away) - 18) / 26)) : 1;
    if (seen >= 1) continue;
    const a = px ? px + 1 : 0, b = px + 8 >= row.length * TILE ? image.width : px + 9;
    part(from, a); ctx.globalAlpha = 0.3 + seen * 0.7; part(a, b); ctx.globalAlpha = 1; from = b;
  }
  part(from, image.width);
}
function visibleRuins(margin = 40) {
  const list = [], x0 = camera.x - margin, y0 = camera.y - margin, x1 = camera.x + viewW + margin, y1 = camera.y + viewH + margin, size = RUIN_FIELD * TILE;
  for (let fy = Math.floor(y0 / size); fy * size < y1; fy++) for (let fx = Math.floor(x0 / size); fx * size < x1; fx++) {
    const ruin = ruinField(fx, fy);
    if (ruin && !list.includes(ruin) && ruin.left * TILE < x1 && (ruin.right + 1) * TILE > x0 && ruin.top * TILE < y1 && (ruin.bottom + 1) * TILE > y0) list.push(ruin);
  }
  return list;
}
function drawPartFlat(tile, x, y, left, bottom) { // Knochen, Nester, Spinnweben
  if (RUIN_PARTS[tile.part].inner) { drawInner(tile, x, y); return; }
  const part = RUIN_PARTS[tile.part], image = ruinImage(part.art, tile.ruin.kind, part.state?.(x, y) ?? 0);
  ctx.drawImage(image, left + 8 - (image.width >> 1), bottom - 8 - (image.height >> 1)); glowPart(part, x, y);
}
function drawPartUp(tile, x, y, left, bottom) {
  if (RUIN_PARTS[tile.part].inner) { drawInner(tile, x, y); return; }
  const part = RUIN_PARTS[tile.part], opened = part.opened && taken.has(x + "," + y), variant = Math.floor(random(x, y, 844) * part.variants);
  const image = part.art === "lantern" ? PROPS.lantern : ruinImage(opened ? part.opened : part.skin?.(x, y) ?? partArt(part, tile.ruin.kind), tile.ruin.kind, part.state?.(x, y) ?? variant);
  const away = y * TILE - hero.y - 15, hides = away >= -2 && image.height > 20 && (y + 1) * TILE - image.height < hero.y + 10 && Math.abs(x * TILE - hero.x) < 14; // verdeckt die Figur
  if (hides) ctx.globalAlpha = 0.45;
  ctx.drawImage(image, left + 8 - (image.width >> 1), bottom - image.height + 2);
  ctx.globalAlpha = 1;
  if (part.light === "candle") {
    const lit = random(x, y, 845) < 0.75;
    if (!lit) return;
    addLight("candle", x * TILE + 8, y * TILE + 7);
    for (const [cx, h] of [[[3, 5], [6, 7], [9, 4]], [[2, 4], [5, 6], [8, 5], [11, 3]]][variant % 2]) { ctx.fillStyle = mix(clock >> 2, x + cx, y) < 0.3 ? "#e89838" : "#ffd866"; ctx.fillRect(left + 1 + cx, bottom - h - 4 - (mix(clock >> 3, cx, x) < 0.4 ? 1 : 0), 1, 2); }
  } else if (part.light && lanternLit(x, y)) addLight("lantern", x * TILE + 8, y * TILE - 6);
  glowPart(part, x, y);
}
function glowPart({ glow }, x, y) { const kind = typeof glow === "function" ? glow(x, y) : glow; if (kind) addLight(kind, x * TILE + 8, y * TILE + 6); }
const lanternLit = (x, y) => lanternSign(x, y) ? rhythmLit(lanternSign(x, y), loop(clock, rhythmTime(lanternSign(x, y)) + 130)) : mix(clock >> 2, x, y) > 0.12 && mix(clock >> 6, x, y + 7) > 0.25; // flackert und fällt manchmal aus
