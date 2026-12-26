// KARTE: deckt sich beim Laufen auf. Gemerkt wird je Weltstück (8 x 8 Kacheln) ein Bit, gemalt wird erst beim Ansehen.
let explored = new Map(), mapPaint = new Map(); // Block "bx,by" aus 8 x 8 Weltstücken → acht Bytes, gemalte Blöcke → { image, done }
let pin = null, marked = null, mapView = { x: 0, y: 0, zoom: 1 }, mapZooms = { world: 1, cave: 3 }, mapCount = 0; // eigenes Zeichen, angetippter Punkt, Ausschnitt in Kacheln
const MAP_ZOOM = [0.5, 1, 2, 3], BLOCK = CHUNK * 8; // Fensterpixel je Kachel
const ownMap = cell => !!(cell?.cave || cell?.crypt); // Höhlen und Verliese haben eine eigene Karte
const seenAt = (cx, cy) => ((explored.get((cx >> 3) + "," + (cy >> 3))?.[cy & 7] ?? 0) >> (cx & 7) & 1) === 1;
const seenTile = (x, y) => seenAt(Math.floor(x / CHUNK), Math.floor(y / CHUNK));
function uncover(cx, cy) {
  const key = (cx >> 3) + "," + (cy >> 3); let rows = explored.get(key); if (!rows) explored.set(key, rows = new Uint8Array(8));
  if (!(rows[cy & 7] >> (cx & 7) & 1)) { rows[cy & 7] |= 1 << (cx & 7); mapCount++; }
}
function explore() { // alles rund um die Figur wird sichtbar
  if (inside && !ownMap(inside)) return;
  const x = (hero.x + 8) / TILE / CHUNK, y = (hero.y + 11) / TILE / CHUNK, far = inside ? 1.1 : 1.75;
  for (let cy = Math.floor(y - far); cy <= y + far; cy++) for (let cx = Math.floor(x - far); cx <= x + far; cx++) if (Math.hypot(cx + 0.5 - x, cy + 0.5 - y) < far + 0.35) uncover(cx, cy);
}
const packMap = () => Object.fromEntries([...explored].map(([key, rows]) => [key, [...rows].map(n => n.toString(16).padStart(2, "0")).join("")]));
function unpackMap(data) {
  explored = new Map(Object.entries(data ?? {}).map(([key, hex]) => [key, Uint8Array.from(hex.match(/../g) ?? [], pair => parseInt(pair, 16))])); mapPaint.clear(); mapCount = 0; marked = null;
  if (!data) for (const [key, thing] of placed) if (!thing.fixed) { const [x, y] = key.split(",").map(Number); uncover(Math.floor(x / CHUNK), Math.floor(y / CHUNK)); } // alte Spielstände: wo du gebaut hast, warst du schon
}
function forgetMap(x, y) { // hier hat sich etwas geändert, beim nächsten Blick neu malen
  const cx = Math.floor(x / CHUNK), cy = Math.floor(y / CHUNK), block = mapPaint.get((cx >> 3) + "," + (cy >> 3)); if (block) block.done[cy & 7] &= ~(1 << (cx & 7));
}

// Farben auf der Karte
const MAP_TREES = { lindrel: ["#2c5236", "#3c6844"], eldgrey: ["#4a525c", "#626c76"], greyred: ["#6a2832", "#8a3a40"], aurgrey: ["#4a3a62", "#a87c34"], deadtree: ["#5c4c40", "#5c4c40"], log: ["#6c543c", "#6c543c"], birke: ["#8c9458", "#c8d0d8"], tanne: ["#34584e", "#c8d6e6"], eibe: ["#1e3a30", "#2c4c3c"], trauerweide: ["#3c6440", "#5c8450"], kohlbaum: ["#1c191e", "#2c282c"] };
const MAP_ORE = { mooskupfer: "#c07850", greyeisen: "#9cb4cc", blutstein: "#d04450", aurit: "#f0c040", coal: "#1c1a22" };
function mapColor(tile, x, y) {
  const { zone, kind, object, thing, ground } = tile;
  if (tile.giant) return giantDown(tile.giant) ? "#6c4a30" : GIANT_NAP[tile.giant.kind];
  if (thing) return KEEPERS[thing.id] ? "#a8e070" : THINGS[thing.id].part ? "#c8925c" : THINGS[thing.id].light ? "#ffe08c" : thing.id === "pflanze" ? "#78a850" : "#e4c898";
  if (tile.wall === "%" || (tile.wall && object === "wall")) return RUIN_KINDS[tile.ruin.kind].colors[RUIN_KINDS[tile.ruin.kind].wooden ? "c" : "q"];
  if (tile.ruin?.crypt) return cryptMapColor(tile, tile.ruin, x, y);
  if (tile.ruin?.cave) { if (object === "wall") return "#17141e"; if (!kind && ground !== "water") return tile.part && RUIN_PARTS[tile.part].solid ? "#6c6470" : RUIN_KINDS[tile.kindOf].floor[mix(x, y, 32) < 0.3 ? 3 : 4]; }
  if (inside && object === "wall") return "#2c2430";
  if (tile.floor) return "#8a6442";
  if (object === "building" && tile.mouth) return MAP_TREES.gravered[0]; if (object === "building") return (x + y) % 3 ? "#8a4438" : "#6c3230";
  if (kind in MAP_TREES) return MAP_TREES[kind][mix(x, y, 31) < 0.3 ? 1 : 0];
  if (kind in MAP_ORE) return MAP_ORE[kind]; if (kind?.startsWith("rock")) return "#8c8e9a";
  if (object === "fence") return "#8a6440"; if (object?.startsWith("bush")) return (tile.land?.look ?? ZONES[zone]).ground.grass[1];
  if (tile.part && RUIN_PARTS[tile.part].solid) return "#5c4c44";
  if (tile.ruin && (ground === "boards" || ground === "flags")) return RUIN_KINDS[tile.kindOf ?? tile.ruin.kind].floor[2];
  if (tile.deed) return "#8c8e9a"; const { ground: tones } = tile.land?.look ?? ZONES[zone]; return (tones[ground] ?? tones.soil)[mix(x, y, 32) < 0.25 ? 2 : 3];
}
function paintMap(budget) { // malt fehlende Stücke, die nächsten zuerst, ohne das Spiel aufzuhalten
  const until = performance.now() + budget, bx = mapView.x / BLOCK, by = mapView.y / BLOCK, list = [...explored].map(([key, rows]) => { const [x, y] = key.split(",").map(Number); return { key, rows, x, y, far: Math.hypot(x + 0.5 - bx, y + 0.5 - by) }; }).filter(({ far }) => far < 9).sort((a, b) => a.far - b.far);
  for (const { key, rows, x, y } of list) {
    let block = mapPaint.get(key); if (!block) mapPaint.set(key, block = { image: newCanvas(BLOCK, BLOCK), done: new Uint8Array(8) });
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if ((rows[j] & ~block.done[j]) >> i & 1) {
      const c = block.image.getContext("2d"), data = c.createImageData(CHUNK, CHUNK), out = new Uint32Array(data.data.buffer), left = x * BLOCK + i * CHUNK, top = y * BLOCK + j * CHUNK;
      for (let n = 0; n < 64; n++) { const tx = left + n % CHUNK, ty = top + (n >> 3); out[n] = ink(mapColor(makeTile(tx, ty), tx, ty)); }
      c.putImageData(data, i * CHUNK, j * CHUNK); block.done[j] |= 1 << i; if (bigRocks.size > 5000) bigRocks.clear();
      if (performance.now() > until) return;
    }
  }
}

// Zeichen auf der Karte, je 11 x 11 Bildpunkte
function mapIcon(paint) { const p = new Painter(13, 13, 3); paint(p); p.outline(); return toImage(p.rows); }
const MAP_ICONS = {
  home: mapIcon(p => { p.poly([[6.5, 1], [12, 6], [1, 6]], "r"); p.rect(3, 6, 7, 5, "e"); p.rect(6, 8, 2, 3, "T"); }), bed: mapIcon(p => { p.rect(2, 3, 9, 7, "T"); p.rect(3, 4, 7, 2, "w"); p.rect(3, 6, 7, 3, "8"); }),
  mug: mapIcon(p => { p.rect(2, 3, 6, 8, "Z"); p.rect(2, 2, 6, 2, "w"); p.frame(8, 4, 3, 5, "t"); p.rect(4, 5, 1, 5, "z"); }), barn: mapIcon(p => { p.poly([[6.5, 1], [12, 5], [12, 11], [1, 11], [1, 5]], "a"); p.rect(4, 6, 5, 5, "V"); p.line(4, 6, 8, 10, "w"); }),
  pick: mapIcon(p => { p.line(2, 11, 9, 4, "T"); p.line(5, 2, 9, 3, "J"); p.line(9, 3, 11, 8, "Q"); p.line(5, 3, 8, 4, "q"); }), ruin: mapIcon(p => { p.rect(2, 3, 2, 8, "q"); p.rect(8, 2, 3, 9, "Q"); p.rect(1, 10, 11, 1, "W"); p.rect(4, 3, 3, 1, "J"); }),
  hall: mapIcon(p => { p.rect(2, 1, 9, 7, "w"); p.rect(4, 8, 5, 3, "e"); p.rect(3, 4, 2, 2, "9"); p.rect(8, 4, 2, 2, "9"); p.put(6, 9, "k"); p.put(6, 6, "k"); }), beaten: mapIcon(p => { p.rect(2, 1, 9, 7, "Q"); p.rect(4, 8, 5, 3, "W"); p.rect(3, 4, 2, 2, "k"); p.rect(8, 4, 2, 2, "k"); p.line(1, 11, 11, 1, "8"); }),
  cave: mapIcon(p => { p.poly([[1, 11], [2, 4], [6, 1], [11, 4], [12, 11]], "Q"); p.rect(4, 6, 5, 5, "k"); p.rect(4, 9, 5, 1, "q"); p.rect(5, 7, 4, 1, "W"); }), ghost: mapIcon(p => { p.rect(3, 1, 6, 6, "0"); p.rect(2, 7, 8, 4, "1"); p.put(4, 4, "k"); p.put(7, 4, "k"); p.put(3, 11, "1"); p.put(6, 11, "1"); }),
  goal: mapIcon(p => p.poly([[6.5, 0.5], [8.2, 4.4], [12.5, 4.8], [9.2, 7.6], [10.3, 12], [6.5, 9.6], [2.7, 12], [3.8, 7.6], [0.5, 4.8], [4.8, 4.4]], (x, y) => x + y < 11 ? "g" : "G")), pin: mapIcon(p => { p.line(3, 3, 9, 9, "8"); p.line(9, 3, 3, 9, "8"); p.line(4, 3, 10, 9, "7"); p.line(10, 3, 4, 9, "7"); }),
  altar: mapIcon(p => { p.rect(2, 7, 9, 4, "W"); p.rect(1, 6, 11, 2, "Q"); p.rect(5, 2, 3, 4, "8"); p.put(6, 1, "Z"); }), mask: mapIcon(p => { p.poly([[2, 2], [11, 2], [10, 9], [6.5, 12], [3, 9]], "w"); p.rect(3, 5, 3, 1, "k"); p.rect(8, 5, 3, 1, "k"); p.rect(5, 9, 4, 1, "8"); }),
  cross: mapIcon(p => { for (const d of [0, 1]) { p.line(2 + d, 3, 9 + d, 10, "8"); p.line(9 + d, 3, 2 + d, 10, d ? "9" : "8"); } }), chest: mapIcon(p => { p.rect(2, 4, 9, 7, "T"); p.rect(2, 3, 9, 3, "t"); p.rect(2, 6, 9, 1, "U"); p.rect(5, 5, 3, 3, "g"); p.put(6, 7, "k"); }),
  stump: mapIcon(p => { p.rect(3, 5, 7, 6, "T"); p.rect(3, 4, 7, 2, "y"); p.rect(5, 4, 3, 2, "Y"); p.put(2, 11, "T"); p.put(10, 11, "T"); }), heart: mapIcon(p => paintHeart(p, 6.5, 6, 4.4, "greyred")),
  lock: mapIcon(p => { p.frame(4, 1, 5, 6, "q"); p.rect(2, 5, 9, 7, (x, y) => y === 0 || x === 0 ? "z" : "Z"); p.rect(6, 7, 2, 3, "k"); }),
  giant: mapIcon(p => { p.rect(5, 6, 3, 6, "T"); ball(p, 6.5, 4.5, 5.5, 4, ["g", "l", "d"], 0.3); p.put(5, 8, "8"); p.put(7, 8, "8"); }),
};
let ruinMarks = { count: -1, list: [] };
function mapMarks() { // alles, was auf der Karte ein Zeichen hat: Ort in Kacheln, Bild, Name
  const list = [], add = (icon, x, y, name, more) => list.push({ icon, x, y, name, ...more }), key = mapCount + ":" + explored.size + ":" + defeated.size;
  if (ownMap(inside)) { for (const mark of (inside.crypt ? cryptMarks : caveMarks)(inside)) list.push(mark); }
  else {
    if (ruinMarks.count !== key) { // entdeckte Ruinen und Hallen
      const found = new Set(), marks = [];
      for (const block of explored.keys()) { const [bx, by] = block.split(",").map(Number); if (bx * BLOCK > FAR) continue; for (const ruin of ruinsAround(bx * BLOCK + BLOCK / 2, by * BLOCK + BLOCK / 2, 2)) if (!found.has(ruin.id) && seenTile((ruin.left + ruin.right) >> 1, (ruin.top + ruin.bottom) >> 1)) { found.add(ruin.id); const mouth = mouthOf(ruin); marks.push({ icon: ruin.guard ? defeated.has(ruin.kind) ? "beaten" : "hall" : mouth ? "cave" : "ruin", x: (ruin.left + ruin.right + 1) / 2, y: (ruin.top + ruin.bottom + 1) / 2, name: ruin.plan.name + (mouth ? " mit Höhle" : ""), ruin }); } }
      ruinMarks = { count: key, list: marks };
    }
    list.push(...ruinMarks.list); for (const mark of worldMarks()) list.push(mark);
    const [home, tavern, barn, quarry] = places; add("home", home.doorX + 0.5, home.doorY, home.name);
    if (story.step || seenTile(tavern.doorX, tavern.doorY)) add("mug", tavern.doorX + 0.5, tavern.doorY, tavern.name); if (story.step > 1 || seenTile(barn.doorX, barn.doorY)) add("barn", barn.doorX + 0.5, barn.doorY, barn.name); if (seenTile(quarry.doorX, quarry.doorY)) add("pick", quarry.doorX, quarry.doorY, quarry.name);
    for (const room of rooms) if (room.tiles.size > 5) add("home", (room.left + room.right + 1) / 2, (room.top + room.bottom + 1) / 2, "Dein Haus");
    for (const [place, { id }] of placed) if (id === "ritualaltar") { const [x, y] = place.split(",").map(Number); if (x < FAR) add("altar", x + 0.5, y + 0.5, "Ritualaltar"); }
    for (const [place, { id }] of placed) if (KEEPERS[id]) { const [x, y] = place.split(",").map(Number); add("heart", x + 0.5, y + 0.5, `Wächterbaum: ${KEEPERS[id].name}`); }
    const at = bedSpot(); if (at && at[0] / TILE < FAR) add("bed", at[0] / TILE + 0.5, at[1] / TILE + 0.5, "Dein Bett");
    for (const ghost of ghosts) { const [x, y] = ghost.x / TILE < FAR ? [ghost.x / TILE, ghost.y / TILE] : outsideOf(Math.floor(ghost.x / TILE), Math.floor(ghost.y / TILE)); add("ghost", x, y, "Dein altes Ich"); }
    for (const job of story.jobs) if (job.kind === "search" && !job.have) add("goal", job.ruin.x + 0.5, job.ruin.y + 0.5, jobTitle(job));
  }
  if (pin && (pin.x > FAR) === ownMap(inside)) add("pin", pin.x, pin.y, "Dein Zeichen", { pin: true });
  const goal = QUESTS[story.step].spot(); if (goal) { const [x, y] = guideTo(...goal); add("goal", x / TILE, y / TILE, QUESTS[story.step].title, { quest: true }); }
  return list;
}
const mapHero = () => inside && !ownMap(inside) ? outsideOf(inside.left, inside.top).map((n, i) => n + (i ? 0.2 : 0.5)) : [(hero.x + 8) / TILE, (hero.y + 11) / TILE];
function openMap() { closePanel(); [mapView.x, mapView.y] = mapHero(); marked = null; openPanel("map"); mapView.zoom = mapZooms[ownMap(inside) ? "cave" : "world"]; zoomMap(0); sound("page"); }
function showMap() { // Zeile unter der Karte
  const [hx, hy] = mapHero(), text = $("mapText"), button = $("mapGo"), drop = $("mapDrop");
  if (!marked) { text.textContent = "Zieh die Karte umher oder tipp auf eine Stelle."; button.hidden = drop.hidden = true; return; }
  const far = Math.round(Math.hypot(marked.x - hx, marked.y - hy)), shown = tracked(marked);
  text.textContent = `${marked.name}${far > 2 ? `, ${far} Schritte im ${directionOf(marked.x - hx, marked.y - hy)}` : ", du bist da"}`;
  button.hidden = false; button.textContent = shown ? "Licht aus" : "Weg zeigen"; drop.hidden = !marked.pin;
}
const tracked = mark => mark.quest ? story.track === "story" : story.track?.x === mark.x && story.track?.y === mark.y;
$("mapGo").addEventListener("click", () => { if (!marked) return; story.track = tracked(marked) || marked.quest ? "story" : { x: marked.x, y: marked.y, name: marked.name }; save(); showMap(); sound("slot"); });
$("mapDrop").addEventListener("click", () => { if (story.track?.name === marked?.name) story.track = "story"; pin = marked = null; save(); showMap(); });
function zoomMap(way) { const i = MAP_ZOOM.indexOf(mapView.zoom) + way; if (way && MAP_ZOOM[i]) { mapView.zoom = mapZooms[ownMap(inside) ? "cave" : "world"] = MAP_ZOOM[i]; sound("slot"); } $("mapOut").disabled = i <= 0; $("mapIn").disabled = i >= MAP_ZOOM.length - 1; }
$("mapIn").addEventListener("click", () => zoomMap(1)); $("mapOut").addEventListener("click", () => zoomMap(-1));

// Ziehen, Tippen und mit zwei Fingern vergrößern
const mapFingers = new Map(); let pinch = 0, mapMoved = 0;
$("mapView").addEventListener("pointerdown", e => { e.preventDefault(); $("mapView").setPointerCapture(e.pointerId); mapFingers.set(e.pointerId, [e.clientX, e.clientY]); if (mapFingers.size === 1) mapMoved = 0; pinch = 0; });
$("mapView").addEventListener("pointermove", e => {
  const last = mapFingers.get(e.pointerId); if (!last) return;
  const dx = e.clientX - last[0], dy = e.clientY - last[1]; mapFingers.set(e.pointerId, [e.clientX, e.clientY]); mapMoved += Math.hypot(dx, dy);
  mapView.x -= dx / unit / mapView.zoom / mapFingers.size; mapView.y -= dy / unit / mapView.zoom / mapFingers.size;
  if (mapFingers.size === 2) { const [[ax, ay], [bx, by]] = [...mapFingers.values()], wide = Math.hypot(ax - bx, ay - by); mapMoved = 99; if (!pinch) pinch = wide; else if (wide > pinch * 1.35) { zoomMap(1); pinch = wide; } else if (wide < pinch / 1.35) { zoomMap(-1); pinch = wide; } }
});
for (const type of ["pointerup", "pointercancel"]) $("mapView").addEventListener(type, e => {
  if (!mapFingers.delete(e.pointerId) || type === "pointercancel" || mapFingers.size || mapMoved > 9) return;
  const box = $("mapView").getBoundingClientRect(), x = mapView.x + (e.clientX - box.left - box.width / 2) / unit / mapView.zoom, y = mapView.y + (e.clientY - box.top - box.height / 2) / unit / mapView.zoom;
  tapMap(x, y);
});
function tapMap(x, y) {
  const near = mapMarks().map(mark => ({ mark, far: Math.hypot(mark.x - x, mark.y - y) * mapView.zoom - (mark.quest || mark.ruin ? 0 : 2) })).filter(({ far }) => far < 10).sort((a, b) => a.far - b.far)[0]?.mark;
  if (near) marked = near;
  else { if (story.track?.name === "Dein Zeichen") story.track = "story"; pin = { x: Math.round(x * 2) / 2, y: Math.round(y * 2) / 2 }; marked = { ...pin, name: "Dein Zeichen", pin: true, icon: "pin" }; save(); }
  sound("slot"); showMap();
}
let mapPaper = null;
function drawMap() {
  const view = $("mapView"), wide = Math.max(1, Math.round(view.clientWidth / unit)), high = Math.max(1, Math.round(view.clientHeight / unit)); if (view.width !== wide || view.height !== high) { view.width = wide; view.height = high; }
  const c = view.getContext("2d"), { x, y, zoom } = mapView, ox = Math.round(wide / 2 - x * zoom), oy = Math.round(high / 2 - y * zoom), put = (image, px, py) => c.drawImage(image, Math.round(px - image.width / 2), Math.round(py - image.height / 2));
  paintMap(5); c.imageSmoothingEnabled = false;
  if (!mapPaper) { const p = new Sheet(64, 64), bump = (i, j) => { const a = i / 64 * 6.283, b = j / 64 * 6.283; return Math.sin(a) * Math.cos(b * 2) + Math.sin(a * 3 + b) * 0.5 + Math.cos(b * 4 - a * 2) * 0.4; }; p.fill(0, 0, 64, 64, null, ["#48321e", "#543c26", "#60462e", "#6c5036"], (i, j) => 0.48 + bump(i, j) * 0.13 + (mix(i, j, 41) - 0.5) * 0.22); mapPaper = p.image(); } // blanke Haut, hier warst du noch nicht
  c.fillStyle = c.createPattern(mapPaper, "repeat"); c.save(); c.translate(ox & 63, oy & 63); c.fillRect(-64, -64, wide + 128, high + 128); c.restore();
  const cave = ownMap(inside) ? inside : null;
  for (const [key, { image }] of mapPaint) { const [bx, by] = key.split(",").map(Number); if ((bx * BLOCK > FAR) !== !!cave) continue; const px = ox + bx * BLOCK * zoom, py = oy + by * BLOCK * zoom; if (px < wide && py < high && px + BLOCK * zoom > 0 && py + BLOCK * zoom > 0) c.drawImage(image, px, py, BLOCK * zoom, BLOCK * zoom); }
  for (const mark of mapMarks()) {
    const px = ox + mark.x * zoom, py = oy + mark.y * zoom, out = px < 7 || py < 7 || px > wide - 7 || py > high - 7; if (out && !mark.quest) continue;
    if (zoom < 1 && mark.icon === "ruin") { c.fillStyle = "#15121c"; c.fillRect(Math.round(px) - 2, Math.round(py) - 2, 4, 4); c.fillStyle = "#c8ccd8"; c.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2); continue; }
    put(MAP_ICONS[mark.icon], Math.max(7, Math.min(wide - 7, px)), Math.max(7, Math.min(high - 7, py - (mark.quest ? 8 + Math.round(Math.sin(performance.now() / 260)) : 0))));
  }
  if (marked) { const px = Math.round(ox + marked.x * zoom), py = Math.round(oy + marked.y * zoom - (marked.quest ? 8 : 0)), r = 8 + Math.round(Math.sin(performance.now() / 260)); for (const [color, d] of [["#15121c", 1], ["#ffe09a", 0]]) { c.fillStyle = color; for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const ax = px + sx * r, ay = py + sy * r; c.fillRect(sx > 0 ? ax - 3 : ax, ay + d, 4, 1); c.fillRect(ax + d, sy > 0 ? ay - 3 : ay, 1, 4); } } }
  const [hx, hy] = mapHero(), px = Math.round(ox + hx * zoom), py = Math.round(oy + hy * zoom), [dx, dy] = FACING[hero.dir]; // Pfeil: hier bist du, dorthin schaust du
  const blink = Math.floor(performance.now() / 400) % 3 ? "#ffffff" : "#ffd866"; for (const [color, r] of [["#15121c", 1], [blink, 0]]) { c.fillStyle = color; c.fillRect(px - 2 - r, py - 1 - r, 4 + 2 * r, 3 + 2 * r); c.fillRect(px - 1 - r, py - 2 - r, 3 + 2 * r, 4 + 2 * r); for (let i = 2; i < 5; i++) { const w = 4 - i + r; c.fillRect(px + dx * i - (dy ? w : r), py + dy * i - (dx ? w : r), dy ? 2 * w + 1 : 1 + 2 * r, dx ? 2 * w + 1 : 1 + 2 * r); } }
}
const worldMarks = () => [...hallMarks(), ...giantMarks(), ...traderMarks(), ...WORLD_MARKS.flatMap(list => list())];
