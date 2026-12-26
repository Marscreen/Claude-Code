// HAUSBAU: Teile mit dem Finger auf den Boden malen oder mit einer Taste direkt vor die Figur stellen.
// Jedes Teil kostet 1 Holz und gibt es beim Abreißen zurück. Geschlossene Räume bekommen von selbst ein Dach.
const PARTS = { wand: "Wand", tuer: "Tür", fenster: "Fenster", boden: "Boden", teppich: "Teppich", zaun: "Zaun", stachel: "Stachelwand", barrikade: "Barrikade", grube: "Fallgrube", abriss: "Abriss" };
Object.assign(THINGS, { // joins = schließt einen Raum ab, strength = Haltbarkeit je Holzart
  wand: { name: "Wand", part: true, joins: true }, fenster: { name: "Fenster", part: true, joins: true }, tuer: { name: "Tür", part: true, joins: true, walk: true }, zaun: { name: "Zaun", part: true },
  stachel: { name: "Stachelwand", part: true, joins: true }, barrikade: { name: "Barrikade", part: true, walk: true, stops: true }, grube: { name: "Fallgrube", part: true, walk: true, pit: true }, // stops = hält nur Monster auf
});
const BUILD_REACH = 6, MAX_ROOM = 240;
let floors = new Map();   // Boden: "x,y" und Holzart
let rooms = [];           // geschlossene Räume, werden aus den Wänden berechnet
let heroRoom = null;
let building = null;      // gewähltes Teil, solange der Baumodus offen ist
let woodPick = "lindrel", brush = null, wallPress = null;

const joinsAt = (x, y) => { const thing = placed.get(x + "," + y); return !!thing && !!THINGS[thing.id].joins; };
const woodFor = () => countItem(woodPick + "holz") ? woodPick : WOODS.filter(wood => countItem(wood + "holz")).sort((a, b) => countItem(b + "holz") - countItem(a + "holz"))[0] ?? null;
const inBuildReach = (x, y) => Math.max(Math.abs(x * TILE + 8 - hero.x - 8), Math.abs(y * TILE + 8 - hero.y - 11)) < BUILD_REACH * TILE + 8;

function buildPart(part, x, y) { // true, wenn etwas gebaut wurde
  if (part === "teppich") return layRug(x, y); // siehe 11zk
  if (inside && !inside.cave) { if (clock - noWoodAt > 90) toast("Hier drinnen kannst du nichts bauen.", 1200); noWoodAt = clock; return false; }
  const tile = tileAt(x, y), key = x + "," + y, bush = tile.object?.startsWith("bush"), wood = woodFor();
  if (part === "boden") {
    if (tile.floor || (tile.object && !tile.walk && !bush)) return false;
  } else if (tile.thing || (isSolid(x, y) && !bush) || (!THINGS[part].walk && heroOn(x, y)) || foes.some(foe => !foe.gone && Math.floor(foe.x / TILE) === x && Math.floor(foe.y / TILE) === y)) return false;
  if (!wood) { if (clock - noWoodAt > 90) toast("Dir fehlt Holz.", 1000); noWoodAt = clock; return false; }
  takeItems(wood + "holz", 1);
  if (bush) taken.add(key);
  const item = itemAt(x, y);
  if (item) { taken.add(key); if (addItem(item)) dropItem(item, 1, hero.x + 8, hero.y + 12); } // was im Weg liegt, wird eingesteckt
  if (part === "boden") { floors.set(key, wood); refreshTile(x, y); }
  else { setThing(x, y, { id: part, wood, born: clock }); partChanged(x, y); }
  burst(x * TILE + 8, y * TILE + 14, 2, [HOUSE_TONES[wood].M, HOUSE_TONES[wood].C], 4, 0.7);
  sound("build"); inventoryChanged();
  return true;
}
let noWoodAt = -999;
function removePart(x, y, onlyParts = false) {
  const key = x + "," + y, thing = placed.get(key);
  let wood = null;
  if (thing) {
    if (!THINGS[thing.id].part) { if (!onlyParts && THINGS[thing.id].item) { pickThing(x, y); return true; } if (building === "abriss" && THINGS[thing.id].group && !thing.fixed) { dismantle({ x, y, key, thing }); return true; } return false; }
    wood = thing.wood; placed.delete(key); refreshTile(x, y); partChanged(x, y);
  } else if (building === "abriss" && liftRug(x, y)) return true;
  else if (!onlyParts && floors.has(key)) {
    if (tileAt(x, y).ground === "water" && heroOn(x, y)) return false; // nicht den eigenen Steg wegreißen
    wood = floors.get(key); floors.delete(key); refreshTile(x, y);
  }
  if (!wood) return false;
  if (addItem(wood + "holz")) dropItem(wood + "holz", 1, x * TILE + 8, y * TILE + 10);
  burst(x * TILE + 8, y * TILE + 10, 5, [HOUSE_TONES[wood].M, HOUSE_TONES[wood].C, HOUSE_TONES[wood].p], 6);
  sound("unbuild"); inventoryChanged();
  return true;
}
const AROUND = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function partChanged(x, y) { // Anschlüsse der Nachbarn und Räume neu bestimmen
  for (const [dx, dy] of AROUND) delete tileAt(x + dx, y + dy).mask;
  loosen(x, y); const shown = new Map(rooms.map(room => [room, room.alpha])), key = x + "," + y;
  rooms = rooms.filter(room => !room.walls.has(key) && !AROUND.some(([dx, dy]) => room.tiles.has(`${x + dx},${y + dy}`)));
  const open = new Set(); // was nach draußen führt, muss nur einmal gefüllt werden
  for (const [dx, dy] of AROUND) findRoom(x + dx, y + dy, open);
  for (const room of rooms) if (!shown.has(room)) for (const [old, alpha] of shown) if (!rooms.includes(old) && [...room.tiles].some(tile => old.tiles.has(tile))) room.alpha = alpha; // das Dach soll beim Umbauen nicht flackern
  heroRoom = null;
}
function findRoom(x, y, open = null) { // füllt von hier aus; kommt man nirgends hinaus, ist es ein Raum
  const first = x + "," + y;
  if (joinsAt(x, y) || open?.has(first) || rooms.some(room => room.tiles.has(first))) return;
  const tiles = new Set([first]), walls = new Set(), queue = [[x, y]], woods = {};
  while (queue.length) {
    const [cx, cy] = queue.pop();
    for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]]) {
      const key = nx + "," + ny;
      if (tiles.has(key) || walls.has(key)) continue;
      if (joinsAt(nx, ny)) { walls.add(key); continue; }
      tiles.add(key); queue.push([nx, ny]);
      if (tiles.size > MAX_ROOM || open?.has(key)) { if (open) for (const one of tiles) open.add(one); return; }
    }
  }
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const key of [...tiles]) { const [cx, cy] = key.split(",").map(Number); for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) if (joinsAt(cx + i, cy + j)) walls.add(`${cx + i},${cy + j}`); } // Ecken gehören dazu
  for (const key of walls) {
    const [cx, cy] = key.split(",").map(Number), { wood } = placed.get(key);
    left = Math.min(left, cx); right = Math.max(right, cx); top = Math.min(top, cy); bottom = Math.max(bottom, cy); woods[wood] = (woods[wood] ?? 0) + 1;
  }
  const wood = Object.keys(woods).sort((a, b) => woods[b] - woods[a])[0], covered = (cx, cy) => { const key = cx + "," + cy; return tiles.has(key) || walls.has(key); };
  rooms.push({ tiles, walls, left, top, right, bottom, alpha: 0, lit: false, image: paintRoof(left, top, right, bottom, covered, wood) });
  if (clock > 30 && !hinted.has("roof")) hint("roof", "Rundherum zu. Jetzt hast du ein Dach über dem Kopf.");
}
function findAllRooms() { // nach dem Laden
  rooms = []; heroRoom = null;
  const open = new Set();
  for (const [key, thing] of placed) if (THINGS[thing.id].joins) { const [x, y] = key.split(",").map(Number); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) findRoom(x + dx, y + dy, open); }
  for (const room of rooms) room.alpha = 1;
}
const roomAt = (x, y) => { if (x > FAR) return cellAt(x, y)?.room ?? null; const key = x + "," + y; return rooms.find(room => room.tiles.has(key) || (room.walls.has(key) && placed.get(key)?.id === "tuer")) ?? null; };
function updateHouse() {
  const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE);
  inside = cellAt(x, y);
  if (inside) heroRoom = inside.room;
  else if (rooms.length) {
    heroRoom = roomAt(x, y);
    for (const room of rooms) {
      room.alpha += ((room === heroRoom ? 0 : 1) - room.alpha) * 0.14;
      if (clock % 30 === 0 && Math.abs(room.left * TILE - fx) < 500 && Math.abs(room.top * TILE - fy) < 500) room.lit = [...room.tiles].some(key => { const thing = placed.get(key); return thing && (THINGS[thing.id].light || thing.queue?.length); });
    }
  } else heroRoom = null;
  if (wallPress && performance.now() - wallPress.at > 260) { // länger gedrückt: drei Wände nebeneinander
    const { x: wx, y: wy, dir, mode } = wallPress, side = FACING[dir][0] ? [0, 1] : [1, 0];
    for (const n of [-1, 1]) mode === "remove" ? removePart(wx + side[0] * n, wy + side[1] * n, true) : buildPart("wand", wx + side[0] * n, wy + side[1] * n);
    wallPress = null;
  }
}

// Taste: Wand sofort vor die Figur, noch einmal drücken nimmt sie wieder weg
function frontTile() { // nächste Kachel in Blickrichtung, auf der die Figur nicht steht
  const [dx, dy] = FACING[hero.dir], [fx, fy] = feet();
  const x = dx > 0 ? Math.floor((hero.x + BOX.x + BOX.w - 0.01) / TILE) + 1 : dx < 0 ? Math.floor((hero.x + BOX.x) / TILE) - 1 : Math.floor(fx / TILE);
  const y = dy > 0 ? Math.floor((hero.y + BOX.y + BOX.h - 0.01) / TILE) + 1 : dy < 0 ? Math.floor((hero.y + BOX.y) / TILE) - 1 : Math.floor(fy / TILE);
  return [x, y];
}
function pressWall() {
  const [x, y] = frontTile(), mode = joinsAt(x, y) ? "remove" : "place";
  if (mode === "remove") removePart(x, y, true); else buildPart("wand", x, y);
  wallPress = { at: performance.now(), mode, x, y, dir: hero.dir };
}
const releaseWall = () => { wallPress = null; };

// Baumodus
function startBuilding() {
  closePanel(); stopPlacing(); building = "wand";
  document.body.classList.add("building"); showParts();
  hint("build", "Zieh mit dem Finger über den Boden. Jedes Teil kostet 1 Holz. Laufen kannst du mit dem Kreis links.", 5200);
}
function stopBuilding() { building = null; brush = null; document.body.classList.remove("building"); showParts(); }
function toggleBuilding() { if (sailing) { toast("Im Boot baut man lieber nichts.", 1300); return; } if (rodeo) return; getOff(); building ? stopBuilding() : startBuilding(); }
let partsShown = "";
function showParts() {
  const wood = woodFor() ?? woodPick, count = countItem(wood + "holz"), cloth = countItem("fetzen"), state = building + wood + count + cloth + rugPick;
  $("wall").hidden = !hinted.has("wall");
  if (countItem("holz") && !hinted.has("wall")) { hint("wall", "Neue Taste: Wand. Sie steht sofort vor dir. Nochmal drücken nimmt sie weg.", 4600); $("wall").hidden = false; }
  if (state === partsShown) return;
  partsShown = state;
  setButton($("wall"), partIcon("wand", wood), countItem("holz"));
  setButton($("house"), building ? icons.cancel : icons.house);
  if (!building) return;
  $("parts").replaceChildren(...Object.entries(PARTS).map(([part, name]) => {
    const button = element("button", undefined, "slot" + (part === building ? " selected" : ""));
    setButton(button, part === "abriss" ? icons.cancel : part === "teppich" ? rugIcon() : partIcon(part, wood), part === building && part !== "abriss" ? part === "teppich" ? cloth : count : 0); button.setAttribute("aria-label", name);
    button.addEventListener("click", () => {
      if (building === part && part === "teppich") { rugPick = WOODS[(WOODS.indexOf(rugPick) + 1) % WOODS.length]; toast(RUG_NAMES[rugPick], 900); }
      else if (building === part && part !== "abriss") { // noch einmal antippen wechselt die Holzart
        const owned = WOODS.filter(one => countItem(one + "holz"));
        if (owned.length > 1) { woodPick = owned[(owned.indexOf(wood) + 1) % owned.length]; toast(ITEMS[woodPick + "holz"].name, 900); }
      } else { building = part; toast(name, 700); }
      if (part === "teppich") hint("teppich", "Teppich: Jede Kachel kostet einen Fetzen. Tippst du ihn hier noch mal an, wechselt die Farbe.", 4600);
      if (part === "stachel") hint("stachel", "Stachelwand: Wer daran rüttelt, sticht sich.", 3600);
      if (part === "barrikade") hint("barrikade", "Barrikade: Du kletterst langsam drüber. Monster müssen sie erst einreißen.", 4200);
      if (part === "grube") hint("grube", "Fallgrube: Du läufst einfach drüber. Monster fallen rein.", 4200);
      showParts();
    });
    return button;
  }));
}
function setButton(button, source, count = 0) {
  const icon = new Image(), number = document.createElement("span");
  icon.src = source; icon.alt = ""; icon.draggable = false; number.textContent = count || "";
  button.replaceChildren(icon, number);
}
// Pinsel: der erste Strich entscheidet, ob gebaut oder abgerissen wird
function startBrush(e) {
  const [x, y] = tileUnder(e), thing = placed.get(x + "," + y), same = building === "teppich" ? rugs.has(x + "," + y) : building === "boden" ? floors.has(x + "," + y) && !thing : thing?.id === building;
  brush = { id: e.pointerId, remove: building === "abriss" || same, x, y, last: "" };
  paintTile(x, y);
}
function moveBrush(e) { // auch bei schnellen Bewegungen keine Kachel auslassen
  const [x, y] = tileUnder(e), steps = Math.max(Math.abs(x - brush.x), Math.abs(y - brush.y)), { x: x0, y: y0 } = brush;
  for (let i = 1; i <= steps; i++) paintTile(Math.round(x0 + (x - x0) * i / steps), Math.round(y0 + (y - y0) * i / steps));
  brush.x = x; brush.y = y;
}
function paintTile(x, y) {
  if (!inBuildReach(x, y)) { if (brush.last !== "far") toast("Das ist zu weit weg.", 700); brush.last = "far"; return; }
  if (brush.remove && building === "teppich") liftRug(x, y); else if (brush.remove) removePart(x, y, building !== "abriss" && building !== "boden"); else buildPart(building, x, y);
}

// Zeichnen
function maskOf(tile, x, y) {
  const fence = tile.thing.id === "zaun", joins = (dx, dy) => fence ? tileAt(x + dx, y + dy).thing?.id === "zaun" || joinsAt(x + dx, y + dy) : joinsAt(x + dx, y + dy);
  return tile.mask ??= joins(0, -1) * N + joins(1, 0) * EAST + joins(0, 1) * SOUTH + joins(-1, 0) * WEST;
}
const openDoors = new Set();
const doorOpen = (x, y) => Math.abs(hero.x - x * TILE) < 17 && Math.abs(hero.y + 3 - y * TILE) < 18;
function drawPart(tile, x, y, left, bottom) {
  const { thing } = tile, mask = maskOf(tile, x, y);
  let state = "";
  if (thing.id === "grube") return; // liegt flach am Boden
  if (clock - thing.hitAt < 8) left += (clock >> 1) % 2 ? 1 : -1;
  if (thing.id === "tuer") {
    const open = doorOpen(x, y);
    state = open ? "open" : "";
    if (open !== (openDoors.has(thing))) { open ? openDoors.add(thing) : openDoors.delete(thing); sound("door", { x: +x * TILE + 8, y: +y * TILE + 8 }, 1.2); }
    if (open && !tile.floor) ctx.drawImage(partImage("boden", thing.wood), left, bottom - 16); // Schwelle
  }
  if (thing.id === "fenster") {
    const room = rooms.find(room => room.lit && room.walls.has(x + "," + y));
    if (room) { // das Licht fällt nach draußen
      state = "lit";
      const out = [[0, 1, 0, 12], [-1, 0, -16, 4], [1, 0, 16, 4], [0, -1, 0, -20]].find(([dx, dy]) => !room.tiles.has(`${x + dx},${y + dy}`) && !room.walls.has(`${x + dx},${y + dy}`));
      if (out) addLight("window", x * TILE + 8 + out[2], y * TILE + 8 + out[3]);
    }
  }
  const image = partImage(thing.id, thing.wood, mask, state), age = clock - (thing.born ?? -99), rise = age < 7 && age >= 0 ? age / 7 : 1;
  const high = Math.max(4, Math.round(image.height * rise)), wide = image.width, hides = thing.id !== "zaun" && Math.abs(x * TILE - hero.x) < 14 && y * TILE - hero.y > 2 && y * TILE - hero.y < 18;
  if (hides) ctx.globalAlpha = 0.55; // Wand vor der Figur wird etwas durchsichtig
  ctx.drawImage(image, 0, 0, wide, high, left + 8 - (wide >> 1), bottom - high + (thing.id === "zaun" || thing.id === "barrikade" ? 1 : 0), wide, high);
  if (thing.hurt && image.height > 20 && rise === 1) ctx.drawImage(cracks[Math.min(2, Math.floor(thing.hurt / partStrength(thing) * 3))], left, bottom - 26);
  ctx.globalAlpha = 1;
}
function drawBuildGrid(camX, camY) { // zeigt im Baumodus die Kacheln in Reichweite
  const cx = Math.floor((hero.x + 8) / TILE), cy = Math.floor((hero.y + 11) / TILE);
  ctx.fillStyle = "rgba(240, 236, 224, 0.16)";
  for (let y = cy - BUILD_REACH; y <= cy + BUILD_REACH + 1; y++) for (let x = cx - BUILD_REACH; x <= cx + BUILD_REACH + 1; x++) {
    const px = x * TILE - camX, py = y * TILE - camY;
    ctx.fillRect(px - 1, py, 3, 1); ctx.fillRect(px, py - 1, 1, 3);
  }
  if (brush) drawBrackets({ left: brush.x, top: brush.y, wide: 1, high: 1, weak: brush.remove }, "#7fb458");
}
