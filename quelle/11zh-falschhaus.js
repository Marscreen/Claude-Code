// DAS FALSCHE HAUS: Ab und zu steht deine Hütte mitten im Wald. Es ist nicht deine. Drinnen ist hinter jeder Tür ein anderes Zimmer.
// Das Haus lügt aber nicht: Irgendetwas in jedem Zimmer zeigt, welche Tür die richtige ist. Fünf richtige, und man ist am Ausgang.
const HOUSE_ROW = 11, HOUSE_FROM = 14500, RIGHT_DOORS = 5, freshHouse = () => ({ next: 0, visits: 0, rooms: 0, known: false, at: null }); let falseHouse = freshHouse(), maze = null; // at = { x, y (vor der Tür), until, seen }
const WAY_NAMES = ["left", "up", "right", "down"], BACK_WAY = { left: "right", right: "left", up: "down", down: "up" }, STEP_IN = { left: [1, 5, "right"], right: [7, 5, "left"], up: [4, 2, "down"], down: [4, 8, "up"] }, DOOR_AT = { left: [0, 5], right: [8, 5], up: [4, 1], down: [4, 9] };

// DRAUSSEN: Spielt sich auf 7 x 9 Kacheln ab. 1 = Vorgarten, 2 = Haus
function houseYard(x, y) { const { at } = falseHouse, i = x - at.x, j = y - at.y; return Math.abs(i) > 3 || j < -5 || j > 3 ? 0 : Math.abs(i) < 3 && j < 0 && j > -5 ? 2 : 1; }
const refreshYard = at => { for (let j = -5; j <= 3; j++) for (let i = -3; i <= 3; i++) refreshTile(at.x + i, at.y + j); };
function yardFree(x, y) {
  if (x > FAR || y > KEHR_FROM || landAt(x, y, 6) || ruinAt(x, y, 8) || giantAt(x, y) || roomAt(x, y)) return false; for (let j = -12; j <= 7; j++) for (let i = -8; i <= 8; i++) if (hideAt(x + i, y + j)) return false;
  for (let j = -6; j <= 4; j++) for (let i = -4; i <= 4; i++) { const tile = tileAt(x + i, y + j); if (["water", "path", "mire", "sand"].includes(tile.ground) || tile.floor || tile.ruin || tile.giant || tile.root || tile.thing || tile.deed || tile.walker || tile.object === "building" || tile.object === "fence") return false; } return true;
}
function buildHouse() { // irgendwo vor dir, aber noch nicht im Bild
  const ahead = Math.atan2(vitals.py || FACING[hero.dir][1], vitals.px || FACING[hero.dir][0]), [hx, hy] = heroTile();
  for (let i = 0; i < 5; i++) { const a = ahead + (Math.random() - 0.5) * 2.6, far = 21 + Math.random() * 13, x = Math.round(hx + Math.cos(a) * far), y = Math.round(hy + Math.sin(a) * far); if (!yardFree(x, y)) continue; falseHouse.at = { x, y, until: clock + MINUTE * 9, seen: false }; refreshYard(falseHouse.at); sound("creak", { x: x * TILE, y: y * TILE }, 2); announce(`Im ${directionOf(x - hx, y - hy)} brennt Licht zwischen den Bäumen.`, 4200); save(); return true; } return false;
}
function vanishHouse() { const { at } = falseHouse; if (!at) return; falseHouse.at = null; falseHouse.next = clock + MINUTE * (26 + Math.random() * 18); refreshYard(at); save(); }
function updateFalseHouse() {
  if (maze) { if (inside?.falsch) stepMaze(); else if (!travel) closeMaze(); return; }
  if (clock % 30 || inside || vitals.dead || sleeping || kehrHere()) return; const { at } = falseHouse;
  if (at) { const [hx, hy] = heroTile(), far = Math.hypot(hx - at.x, hy - at.y); if (far < 7 && !at.seen) { at.seen = true; announce(falseHouse.visits ? "Da steht sie wieder, die Hütte, die nicht deine ist." : falseHouse.known ? "Schon wieder eine Hütte wie deine. Diesmal ist der Schornstein links." : "Da steht deine Hütte. Aber deine Hütte steht doch ganz woanders?", 4800); falseHouse.known = true; shockMind(4); } else if (clock > at.until && far > 24) vanishHouse(); return; }
  falseHouse.next ||= clock + MINUTE * (clock > MINUTE * 40 ? 5 : 24); if (clock < falseHouse.next || story.step < 3 || siege || wakeful() || moonUp() || sailing || visit) return; buildHouse();
}
STEPS.push(() => updateFalseHouse());
WAYS.push((x, y) => { const { at } = falseHouse; return at && x === at.x && y === at.y - 1 ? { solid: true, dir: "up", sound: "creak", to: openMaze, then: () => mazeNews() } : null; });
WORLD_MARKS.push(() => falseHouse.at ? [{ icon: "falsch", x: falseHouse.at.x + 0.5, y: falseHouse.at.y - 1, name: falseHouse.at.seen ? "Deine Hütte?" : "Licht im Wald" }] : []);
Object.assign(MAP_ICONS, { falsch: mapIcon(p => { p.poly([[1, 6], [6, 1], [11, 6]], "#8c3444"); p.rect(2, 6, 9, 6, "#a89878"); p.rect(3, 7, 3, 3, "#ffc850"); p.rect(7, 7, 3, 3, "#ffc850"); p.put(4, 8, "k"); p.put(8, 8, "k"); p.rect(6, 9, 1, 3, "k"); }) });
later(images, "falschhaus", () => { const from = images.building0, copy = newCanvas(from.width, from.height), c = copy.getContext("2d"); c.translate(from.width, 0); c.scale(-1, 1); c.drawImage(from, 0, 0); return copy; }); // deine Hütte, nur spiegelverkehrt
ROW_PAINTERS.push(() => {
  const { at } = falseHouse; if (!at || inside || Math.abs(at.x * TILE - hero.x) > viewW / 2 + 90 || Math.abs(at.y * TILE - hero.y) > viewH / 2 + 110) return;
  const image = images.falschhaus, left = at.x * TILE + 8 - (image.width >> 1), top = at.y * TILE - image.height + 1, far = Math.hypot(hero.x + 8 - left - 44, hero.y - top - 62), shut = (clock + at.x * 31) % 230 < 7;
  inRow((at.y - 1) * TILE + 12, () => {
    ctx.drawImage(image, left - camera.x, top - camera.y); if (far > 120) return; // aus der Nähe sind die Fenster Augen
    for (const wx of [13, 65]) { const x = left + wx - camera.x, y = top + 58 - camera.y; if (shut) { ctx.fillStyle = "#4c2c20"; ctx.fillRect(x, y, 10, 9); ctx.fillStyle = "#2a1712"; ctx.fillRect(x, y + 6, 10, 1); continue; } const dx = hero.x + 8 - left - wx - 5, dy = hero.y + 4 - top - 62, d = Math.hypot(dx, dy) || 1; ctx.fillStyle = "#1a0c14"; ctx.fillRect(Math.round(x + 3.5 + dx / d * 3), Math.round(y + 3 + dy / d * 3), 3, 4); }
  });
  if (!shut) for (const wx of [18, 70]) addLight("lantern", left + wx, top + 64); if (clock % 13 === 0) particles.push({ x: left + 21, y: top + 2, z: 0, vx: 0.08, vy: -0.22, vz: 0, fall: 0, life: 80, color: clock % 2 ? "#5c5468" : "#443e50", size: 2 + clock % 2 });
});

// DIE ZIMMER: je ein Satz zur Begrüßung und eine Liste von Möbeln: [Buchstabe, wie viele, breit?, nur an der Wand?]
const HOUSE_PARTS = { T: "zimmertuer", L: "seitentuerL", R: "seitentuerR", A: "augenbild", V: "zeigeruhr", F: "fenster", G: "garderobe", U: "standuhr", M: "spiegel", H: "hocker", E: "essplatz", h: "kochherd", e: "einmachregal2", W: "wiege", w: "wurzelwerk", g: "gemaelde", D: "zettelpult", 1: "kopfstuhl", 2: "kopftisch", 3: "kopfbett", 4: "kopfregal", 5: "kopffass", O: "stubenofen", X: "klinkentisch", Y: "schlafender" };
const HOUSE_ROOMS = [
  { name: "Diele", line: "Dein Mantel, dein Hut. Aber der Boden knarrt an den falschen Stellen.", wall: "holz", kind: 8, dark: 0.68, stuff: [["G", 1, 0, 1], ["H", 1], ["y", 1]], clue: "spuren", desk: true },
  { name: "Uhrenzimmer", line: "Jede Uhr hat recht, nur eben woanders.", wall: "tapete", kind: 9, dark: 0.78, stuff: [["U", 6, 0, 1], ["U", 2], ["s", 1]] },
  { name: "Wartezimmer", line: "Lauter Stühle, und alle noch warm.", wall: "tapete", kind: 8, dark: 0.8, stuff: [["c", 11], ["s", 1, 0, 1]] },
  { name: "Schlafsaal", line: "In jedem Bett liegt was unter der Decke, und es ist nie dieselbe Form.", wall: "holz", kind: 8, dark: 0.88, stuff: [["b", 6], ["y", 1]], foe: "halber" },
  { name: "Küche", line: "Im Topf schwimmt ein Löffel, und der winkt.", wall: "tapete", kind: 9, dark: 0.7, stuff: [["h", 1, 1, 1], ["e", 1, 0, 1], ["E", 1, 1], ["c", 2], ["o", 2], ["Q", 1]] },
  { name: "Kerzenkammer", line: "Jemand hat sehr viele Kerzen angezündet und dann doch nicht gewartet.", wall: "holz", kind: 8, dark: 0.9, stuff: [["y", 9], ["t", 1], ["s", 1, 0, 1]] },
  { name: "Falschrum", line: "Die Möbel stehen auf dem Kopf. Der Staub liegt trotzdem oben.", wall: "tapete", kind: 9, dark: 0.78, stuff: [["1", 3], ["2", 1], ["3", 2], ["4", 2, 0, 1], ["5", 1]] },
  { name: "Wurzelzimmer", line: "Hier wohnt der Wald zur Untermiete.", wall: "holz", kind: 10, dark: 0.9, stuff: [["w", 7], ["b", 1], ["k", 2]] },
  { name: "Zimmer mit Stuhl", line: "Ein Stuhl. Er guckt dich an.", wall: "tapete", kind: 8, dark: 0.84, stuff: [["c", 1]] },
  { name: "Vorratskammer", line: "Särge, nach Größe sortiert. Zwischen dem dritten und dem vierten ist noch Platz.", wall: "bretter", kind: 10, dark: 0.88, stuff: [["K", 3], ["k", 3], ["Q", 2]], foe: "verlorener" },
  { name: "Spiegelzimmer", line: "In keinem Spiegel stimmt deine Frisur.", wall: "tapete", kind: 9, dark: 0.8, stuff: [["M", 5, 0, 1], ["H", 2], ["s", 1]] },
  { name: "Esszimmer", line: "Die Teller sind abgeleckt. Auch von unten.", wall: "holz", kind: 9, dark: 0.72, stuff: [["E", 2, 1], ["c", 4], ["s", 1, 0, 1]] },
  { name: "Bibliothek", line: "Alle Bücher heißen wie du. Keins davon ist dick.", wall: "tapete", kind: 8, dark: 0.78, stuff: [["s", 5, 0, 1], ["s", 2], ["t", 1], ["c", 1]] },
  { name: "Kinderzimmer", line: "Die Puppen haben eben noch geredet.", wall: "tapete", kind: 8, dark: 0.86, stuff: [["d", 5], ["W", 1, 0, 1], ["b", 1], ["k", 1]] },
];
const RUG_TONES = [["#581426", "#7c1f2e", "#a87020"], ["#1d2c26", "#2a4038", "#8c7c64"], ["#22344a", "#34506c", "#8c7c64"], ["#3a1c34", "#5a2c4a", "#8c7c64"]], HOUSE_CLUES = ["spuren", "blaetter", "licht", "bild", "uhr", "schatten", "katze"];
const LAST_ROOM = { name: "Deine Hütte?", wall: "holz", kind: 8, dark: 0.7, rows: ["#########", "#F^^^^^F#", "#Y.O<GU.#", "#.......#", "#.......#", "#...X...#", "#.......#", "#......H#", "#.......#", "####@####"], rugs: [{ x: 45, y: 72, w: 54, h: 34, tones: RUG_TONES[0] }] };
function fillRoom(plan, clue) { // Möbel in die vier Ecken, das Kreuz zwischen den Türen bleibt frei
  const grid = ["#########", "#^^^T^^^#", ...Array(3).fill("#.......#"), "L.......R", ...Array(3).fill("#.......#"), "####@####"].map(row => [...row]), corners = [[1, 2], [5, 2], [1, 6], [5, 6]], free = (x, y) => grid[y]?.[x] === "." && x !== 4 && y !== 5 && !(y === 2 && ("AV".includes(grid[1][x]) || (grid[1][x] === "<" && grid[1][x - 1] === "A"))); // vor Bild und Uhr steht nichts
  const wall = shuffled([1, 2, 3, 5, 6, 7]); if (clue === "bild" || Math.random() < 0.3) { const x = pickOne(plan.desk ? [1, 2] : [1, 2, 5, 6]); grid[1][x] = "A"; grid[1][x + 1] = "<"; } if (clue === "uhr" || Math.random() < 0.3) { const x = wall.find(x => grid[1][x] === "^" && !(plan.desk && (x === 5 || x === 6))); grid[1][x] = "V"; } for (const x of wall) if (grid[1][x] === "^" && Math.random() < 0.22) grid[1][x] = Math.random() < 0.5 ? "F" : "g";
  if (plan.desk) { grid[2][5] = "D"; grid[2][6] = "<"; }
  for (const [letter, count, wide, back] of plan.stuff) for (let n = 0; n < count; n++) for (let tries = 0; tries < 12; tries++) { const [left, top] = pickOne(back ? corners.slice(0, 2) : corners), x = left + Math.floor(Math.random() * (wide ? 2 : 3)), y = back ? 2 : top + Math.floor(Math.random() * 3); if (!free(x, y) || (wide && !free(x + 1, y))) continue; grid[y][x] = letter; if (wide) grid[y][x + 1] = "<"; break; }
  return grid.map(row => row.join(""));
}
const doorMats = [[63, 34, 18, 6], [16, 82, 7, 14], [121, 82, 7, 14]].map(([x, y, w, h]) => ({ x, y, w, h, tones: ["#3a281f", "#7a5c3c", "#a88444"] }));
function newRoom(entry, wish = {}) { // entry = durch welche Tür man hereinkommt, wish = Zimmer nach Wunsch für die Tests
  const last = maze.step >= RIGHT_DOORS; if (last) entry = "down"; const rest = HOUSE_ROOMS.slice(1).filter(plan => !maze.used.includes(plan.name)), plan = last ? LAST_ROOM : wish.plan ?? (maze.count === 0 ? HOUSE_ROOMS[0] : pickOne(rest.length ? rest : HOUSE_ROOMS.slice(1))), way = last ? "down" : wish.way ?? pickOne(WAY_NAMES.filter(one => one !== entry));
  const clue = last ? "" : wish.clue ?? plan.clue ?? pickOne(HOUSE_CLUES.filter(one => !maze.clues.includes(one))), cx = HOUSE_FROM + falseHouse.rooms++ % 400; maze.used = [...maze.used, plan.name].slice(-7); maze.clues = [...maze.clues, clue].slice(-3); maze.count++;
  const def = { id: "falsch", ground: "boards", lit: true, parts: HOUSE_PARTS, ...plan, dark: Math.max(0.6, plan.dark - maze.step * 0.02), rows: plan.rows ?? fillRoom(plan, clue), rugs: [...plan.rugs ?? (Math.random() < 0.55 ? [{ x: 43, y: 66, w: 58, h: 42, tones: pickOne(RUG_TONES) }] : []), ...last ? [] : doorMats] };
  const hall = maze.hall = Object.assign(makeHall(def, cx, HOUSE_ROW), { id: "falsch" + cx, hall: 500, out: [falseHouse.at.x, falseHouse.at.y], level: maze.level, falsch: true, way, clue, entry, last, plan2: plan }); hall.wayAt = (x, y) => mazeWay(hall, x, y);
  if (maze.count > 10) def.rows.forEach((row, j) => [...row].forEach((letter, i) => { if (RUIN_PARTS[HOUSE_PARTS[letter] ?? letter]?.loot) taken.add(`${hall.left + i},${hall.top + j}`); })); // wer im Kreis läuft, findet nichts mehr
  Object.assign(maze, { t: 0, late: 60 * Math.max(8, 19 - maze.step - maze.fails * 2), keeper: null, cat: null, shown: 0 }); const [i, j, dir] = STEP_IN[entry]; return [hall.left + i, hall.top + j, dir];
}
ROOMS_FAR.push((cx, cy) => cy === HOUSE_ROW && maze?.hall && Math.floor(maze.hall.left / CELL) - 20000 === cx ? maze.hall : null);
function openMaze() { const { at } = falseHouse; maze = { step: 0, fails: 0, count: 0, used: [], clues: [], level: Math.max(zoneAt(depth(at.x, at.y)), Math.min(3, falseHouse.visits)), prize: false, good: null }; return newRoom("down"); }
function mazeWay(hall, x, y) {
  const i = x - hall.left, j = y - hall.top, dir = hall.last ? (i === 4 && j === 9 ? "down" : null) : WAY_NAMES.find(one => DOOR_AT[one][0] === i && DOOR_AT[one][1] === j); if (!dir) return null;
  return { solid: dir !== "down", dir, sound: hall.last || dir === hall.way ? "door" : "creak", free: true, to: () => throughDoor(dir), then: () => mazeNews() };
}
function throughDoor(dir) {
  const { hall } = maze; if (hall.last) { const [x, y] = hall.out; falseHouse.visits++; maze.out = true; vanishHouse(); const [px, py] = openTile(x, y); return [Math.floor(px / TILE), Math.floor(py / TILE), "down"]; }
  maze.good = dir === hall.way; if (maze.good) { maze.step++; maze.fails = Math.max(0, maze.fails - 1); } else { maze.step = Math.max(0, maze.step - 1); maze.fails++; } return newRoom(BACK_WAY[dir]);
}
function mazeNews() { // was man beim Hereinkommen merkt
  if (maze?.out) { closeMaze(); cue(30, () => announce(pickOne(["Hinter dir ist nur Wald. Nicht mal das Gras ist platt.", "Du drehst dich um, und da stehen wieder Bäume. Aus einem kommt noch ein bisschen Rauch."]), 4600)); return; }
  const { hall, good, step, fails } = maze; if (hall.last) { sound("chime"); announce("Das ist ja deine Hütte. Nur liegt in deinem Bett schon jemand.", 4600, { now: true }); return; }
  announce(hall.plan2.line, 3600, { now: true }); if (good) { sound(["ton0", "ton1", "ton2", "ton3"][Math.min(3, step - 1)]); toast(step === RIGHT_DOORS - 1 ? "Richtig. Noch eine Tür." : `Richtig. Noch ${["", "eine", "zwei", "drei", "vier"][RIGHT_DOORS - step]} Türen.`, 2200); }
  else if (good === false) { sound("wrong", null, 0.7); shockMind(3); toast(fails === 2 ? "Wieder falsch. Irgendwas im Zimmer zeigt doch bestimmt den Weg." : pickOne(["Falsche Tür. Das Haus kichert.", "Falsch. Die Tür hinter dir ist jetzt eine Wand, bis du hinguckst.", "Hier warst du schon mal. Oder das Zimmer bei dir."]), 2800); }
  const { foe } = hall.plan2; if (foe && Math.random() < 0.55) { const spots = [[1, 4], [7, 4], [1, 6], [7, 6], [2, 3], [6, 7]].filter(([i, j]) => !isSolid(hall.left + i, hall.top + j)); if (spots.length) { const [i, j] = pickOne(spots); spawnFoe(foe, (hall.left + i) * TILE + 8, (hall.top + j) * TILE + 11, { level: maze.level, state: "still" }); } }
}
function closeMaze() { const low = INSIDE + HOUSE_FROM * CELL, high = low + 400 * CELL; for (const key of taken) { const x = parseInt(key); if (x >= low && x < high) taken.delete(key); } maze = null; save(); }

// DRINNEN
const wayPoint = way => { const [i, j] = DOOR_AT[way]; return [(maze.hall.left + i) * TILE + 8, (maze.hall.top + j) * TILE + (way === "up" ? 20 : way === "down" ? 2 : 10)]; }, midPoint = () => [(maze.hall.left + 4) * TILE + 8, (maze.hall.top + 5) * TILE + 9];
function stepMaze() {
  const { hall } = maze; if (panel || hall.last) return; maze.t++; const [dx, dy] = wayPoint(hall.way), [mx, my] = midPoint();
  if (hall.clue === "blaetter" && clock % 11 === 0) { const a = Math.atan2(my - dy, mx - dx) + (Math.random() - 0.5) * 0.7; particles.push({ x: dx, y: dy + 2, z: 2 + Math.random() * 5, vx: Math.cos(a) * (0.5 + Math.random() * 0.6), vy: Math.sin(a) * (0.5 + Math.random() * 0.5), vz: 0.2, fall: 0.012, life: 90, color: pickOne(["#8c6a30", "#6c8c3c", "#a84c2c"]), size: 2 }); }
  if (hall.clue === "katze") { const cat = maze.cat ??= { x: mx, y: my, goal: null }; const goal = maze.t < 90 ? [mx, my] : [dx - (hall.way === "right" ? 16 : hall.way === "left" ? -16 : 0), dy + (hall.way === "up" ? 8 : hall.way === "down" ? -12 : 0)], gx = goal[0] - cat.x, gy = goal[1] - cat.y, far = Math.hypot(gx, gy); cat.walks = far > 2; if (cat.walks) { cat.x += gx / far * 0.8; cat.y += gy / far * 0.8; if (Math.abs(gx) > 2) cat.dir = Math.sign(gx); } else if (maze.t > 100) { cat.dir = hall.way === "left" ? -1 : 1; cat.sits = true; if (maze.t % 130 === 0) sound("miau", cat); if (maze.t % 47 === 0) sound("scratch", cat, 0.35); } }
  if (maze.t === maze.late - 170) { sound("schluessel", null, 0.7); hint("schluessel", "Nebenan klimpern Schlüssel. Da kommt gleich jemand, such dir lieber schnell eine Tür.", 4600); } if (maze.t === maze.late - 60) sound("schluessel", null, 1.1);
  if (maze.t === maze.late) { const [i, j] = STEP_IN[hall.entry], foe = maze.keeper = spawnFoe("hausmeister", (hall.left + i) * TILE + 8, (hall.top + j) * TILE + 11, { level: maze.level, state: "chase" }); foe.hunt = true; sound("door"); sound("schluessel", foe, 1.3); shakeScreen(4); shockMind(5); hint("hausmeister", "Der Hausmeister! Erwischt er dich, trägt er dich zurück an den Anfang.", 4200); }
}
MOVES.abfuehren = (foe, move, t) => { if (t < 7) pushFoe(foe, foe.ax * 1.5, foe.ay * 1.5); if (t < 3 || t > 10 || foe.done || heroFrom(foe) > move.reach) return; const result = hitHero(foe, foe.power, { push: 1 }); foe.done = struck(result); if (result === "hit" && maze && !vitals.dead) { maze.step = 0; maze.good = null; maze.count = 0; announce("„Besuch wird vorher angemeldet.“ Er klemmt dich unter den Arm und trägt dich zurück.", 4200, { now: true }); takeWay({ free: true, sound: "thud", to: () => newRoom("down") }); } };
FOES.hausmeister = { name: "Hausmeister", cause: "Der Hausmeister", hp: 44, power: 2.4, speed: 0.66, r: 8, tall: 52, weight: 5, sight: 900, colors: DRAB, moves: [{ type: "abfuehren", from: 0, to: 34, wind: 34, time: 16, rest: 74, reach: 27 }], loot: [["zahn", 4, 8, 1], ["barren", 1, 2, 0.6], ["kristall", 1, 1, 0.2]] };
FOE_TONES.hausmeister = { "*": "#ffc850" }; VOICES.hausmeister = ["schluessel", 0.8]; FOE_NOTES.hausmeister = "Hat zu jeder Tür den Schlüssel und selbst ein Schlüsselloch im Gesicht. Hebt erst beide Arme, dann greift er zu. Man kann ihn umhauen, aber im nächsten Zimmer ist er wieder da.";
const clueWay = clue => maze?.hall?.clue === clue ? WAY_NAMES.indexOf(maze.hall.way) : -1;
Object.assign(RUIN_PARTS, {
  zimmertuer: piece("zimmertuer", {}), seitentuerL: piece("seitentuer", { variant: 0 }), seitentuerR: piece("seitentuer", { variant: 1 }),
  augenbild: piece("augenbild", { lift: 5, wide: 2, pick: () => { const way = clueWay("bild"); return way < 0 ? 4 : way; }, light: "gleam", use: ["Der Herr sieht dich nicht an. Er sieht woandershin.", "Ölfarbe. Nur die Augen sind noch nass."] }),
  zeigeruhr: piece("zeigeruhr", { lift: 7, pick: () => { const way = clueWay("uhr"); return way < 0 ? 4 + (clock >> 3) % 8 : way; }, light: "gleam", use: ["Ein einziger Zeiger. Ziffern hat sie keine.", "Hinter dem Glas krabbelt was im Kreis."] }),
  einmachregal2: piece("einmachregal", { use: ["Alle Gläser sind mit deiner Schrift beschriftet. Lies es lieber nicht."] }), zettelpult: piece("schreibtisch", { wide: 2, variant: 1, flames: [[5, 2]], icon: "book", act: () => { sound("page"); ask("Zettel", paper(["Falls das hier jemand findet: Das Haus lügt nicht. In jedem Zimmer zeigt etwas auf die richtige Tür. Mal war es der Schatten, mal die Katze.", "Fünfmal richtig, und man ist raus. Trödeln darf man nicht, sonst kommt der Hausmeister.", "Ich hatte vier. Vier!"], "Irgendwer, vierter Tag"), ["Zurücklegen"]); } }),
  kopfstuhl: piece("kopfchair", {}), kopftisch: piece("kopftable", {}), kopfbett: piece("kopfbed", { use: ["Unten ist die Matratze. Oder oben. Sie hält jedenfalls."] }), kopfregal: piece("kopfshelf", { use: ["Die Bücher müssten alle herausfallen. Tun sie nicht. Schade eigentlich."] }), kopffass: piece("kopfbarrel", {}),
  schlafender: piece("schlafender", { use: ["Das bist du. Du schnarchst.", "Du ziehst dir die Decke weg. Du ziehst sie zurück.", "Lass dich lieber schlafen. Wer weiß, wer sonst aufwacht."] }),
  klinkentisch: piece("klinkentisch", { pick: () => maze?.prize ? 1 : 0, light: "candle", act: (x, y) => takeKnob(x, y) }),
});
LOOT.falschhaus = { rolls: 7, items: [["barren", 2, 5, 5], ["verband", 2, 3, 3], ["zahn", 8, 16, 4], ["kristall", 1, 2, 3], ["knallschaedel", 2, 3, 2], ["schlafsand", 1, 2, 2], ["herzsplitter", 1, 1, 0.8], ["mondsplitter", 1, 1, 0.8]] };
function takeKnob(x, y) {
  if (!maze || maze.prize) { toast("Nur noch das Deckchen. Gehäkelt, von wem auch immer.", 2000); return; } maze.prize = true; sound("chest");
  if (!countItem("klinke") && !falseHouse.knob) { falseHouse.knob = true; give("klinke", 1); announce("Eine Türklinke. Sie ist warm und dreht sich in deiner Hand von allein.", 4600, { now: true }); } else { spillLoot("falschhaus", maze.level, x, y); toast("Unter dem Deckchen war noch Platz.", 2000); } save();
}
const catArt = (pose, frame) => artOf("katze" + pose + frame, () => paintCat(pose, frame));
GROUND_PAINTERS.push(() => {
  if (!maze?.hall || !inside?.falsch || inside.last) return; const { hall, t } = maze, [mx, my] = midPoint(), [dx, dy] = wayPoint(hall.way), far = Math.hypot(dx - mx, dy - my), ax = (dx - mx) / far, ay = (dy - my) / far;
  if (hall.clue === "spuren") for (let i = 0; i < 7; i++) { const side = i % 2 ? 3 : -3, x = Math.round(mx + ax * (6 + i * 8) - ay * side - camera.x), y = Math.round(my + ay * (6 + i * 8) + ax * side - camera.y), lit = loop((clock >> 4) - i, 9) < 2; ctx.fillStyle = lit ? "rgba(160, 200, 220, 0.85)" : "rgba(110, 150, 175, 0.55)"; if (ax) { ctx.fillRect(x - 2, y - 1, 4, 2); ctx.fillRect(x + (ax > 0 ? 3 : -4), y - 1, 1, 3); } else { ctx.fillRect(x - 1, y - 2, 2, 4); ctx.fillRect(x - 1, y + (ay > 0 ? 3 : -4), 3, 1); } } // nasse Füße
  if (hall.clue === "blaetter") for (let i = 0; i < 9; i++) { const x = dx - ax * (4 + mix(i, hall.left, 1) * 26) + (mix(i, hall.left, 2) - 0.5) * 26, y = dy - ay * (4 + mix(i, hall.left, 1) * 22) + (mix(i, hall.left, 3) - 0.5) * 18; ctx.fillStyle = ["#8c6a30", "#5c7c34", "#a84c2c"][i % 3]; ctx.fillRect(Math.round(x - camera.x), Math.round(y - camera.y), 3, 2); ctx.fillRect(Math.round(x + 1 - camera.x), Math.round(y - 1 - camera.y), 1, 1); }
  if (hall.clue === "licht") for (const way of WAY_NAMES) { const [x, y] = wayPoint(way), good = way === hall.way, wide = way === "left" || way === "right" ? 14 : 22, high = way === "left" || way === "right" ? 20 : 11, sx = x + (way === "left" ? 14 : way === "right" ? -14 : 0) - camera.x, sy = y + (way === "up" ? 16 : way === "down" ? -14 : 0) - camera.y; for (let i = 3; i > 0; i--) { ctx.fillStyle = good ? `rgba(120, 180, 255, ${0.13 + Math.sin(clock / 30) * 0.03})` : "rgba(255, 170, 70, 0.12)"; ctx.fillRect(Math.round(sx - wide * i / 6), Math.round(sy - high * i / 6), Math.round(wide * i / 3), Math.round(high * i / 3)); } addLight(good ? "frost" : "gleam", sx + camera.x, sy + camera.y); }
  if (hall.clue === "schatten") { const [hx, hy] = feet(), bend = Math.sin(clock / 25) * 1.5; ctx.fillStyle = "rgba(4, 2, 12, 0.72)"; for (let i = 0; i < 34; i++) { const w = i < 8 ? 3 : i < 24 ? 6 : i < 27 ? 2.4 : 5; ctx.fillRect(Math.round(hx + ax * i - Math.abs(ay) * w / 2 + ay * bend * i / 34 - camera.x), Math.round(hy + 3 + ay * i - Math.abs(ax) * w / 2 + ax * bend * i / 34 - camera.y), Math.ceil(Math.abs(ay) * w) || 1, Math.ceil(Math.abs(ax) * w) || 1); } for (let i = 10; i < 32; i++) ctx.fillRect(Math.round(hx + ax * i + ay * (3 + (i - 10) * 0.22) - camera.x), Math.round(hy + 3 + ay * i - ax * (3 + (i - 10) * 0.22) - camera.y), 2, 2); } // dein Schatten streckt den Arm aus
});
ROW_PAINTERS.push(() => { const cat = inside?.falsch && maze?.cat; if (!cat) return; const image = catArt(cat.walks ? 0 : cat.sits && (clock >> 5) % 3 === 0 ? 2 : 1, clock >> 3 & 1); inRow(cat.y + 4, () => { ctx.save(); ctx.translate(Math.round(cat.x - camera.x), Math.round(cat.y + 4 - image.height - camera.y)); if (cat.dir < 0) ctx.scale(-1, 1); ctx.drawImage(image, -(image.width >> 1), 0); ctx.restore(); }); });
OVER_PAINTERS.push(() => { const cat = inside?.falsch && maze?.cat; if (cat && clock % 190 > 6) { const s = cat.dir < 0 ? -1 : 1; ctx.fillStyle = "#e8f048"; for (const x of cat.walks ? [5, 7] : [0, 2]) ctx.fillRect(Math.round(cat.x + s * x - camera.x), Math.round(cat.y - 7 - camera.y), 1, 1); } });

// DIE KLINKE: macht aus jedem Hindernis eine Tür
let knobDoor = null; later(images, "klinkentuer", () => toImage(RUIN_ART.zimmertuer(), { colors: RUIN_TONES }));
GEARS.klinke = { range: 0, news: "Halt sie an einen Baum. Oder an einen Fels. Oder an eine Wand.", hint: "Stell dich vor etwas, durch das du nicht durchkommst, und drück die große Taste. Auf der anderen Seite kommst du wieder heraus.", fire() {
  if (inside || sailing || hopping) { toast("Hier hält sie nicht. Die Wände wissen, was sie vorhat.", 2000); return; } if (wakeful() || heldFast()) { toast("Die Klinke dreht durch. Jetzt gerade nicht.", 1800); return; } if (gearRest(70)) return;
  const [x, y] = heroTile(), [dx, dy] = FACING[hero.dir]; if (!isSolid(x + dx, y + dy)) { toast("Dafür brauchst du etwas Festes vor der Nase.", 1800); return; } let n = 2; while (n < 10 && (isSolid(x + dx * n, y + dy * n) || tileAt(x + dx * n, y + dy * n).object !== null)) n++;
  if (n > 9 || y + dy * n > KEHR_FROM !== y > KEHR_FROM) { sound("bump"); toast("Dahinter hört es nicht auf. Such dir was Dünneres.", 2000); return; }
  knobDoor = { x: x + dx, y: y + dy, until: clock + 80 }; sound("creak"); burst((x + dx) * TILE + 8, (y + dy) * TILE + 12, 8, ["#ffe08a", "#ffc850"], 6, 0.7); cue(16, () => takeWay({ free: true, sound: "door", to: () => { knobDoor = { x: x + dx * (n - 1), y: y + dy * (n - 1), until: clock + 60 }; return [x + dx * n, y + dy * n, hero.dir]; } }));
} };
ROW_PAINTERS.push(() => { if (!knobDoor) return; if (clock > knobDoor.until) { if (Math.abs(clock - knobDoor.until) < 9) sound("door", null, 0.6); knobDoor = null; return; } const { x, y } = knobDoor, image = images.klinkentuer; inRow(y * TILE + 15.5, () => ctx.drawImage(image, x * TILE + 8 - (image.width >> 1) - camera.x, (y + 1) * TILE - image.height + 2 - camera.y)); });
newItem("klinke", { name: "Falsche Klinke", text: "Passt an Bäume, Felsen und Wände.", gear: "klinke", stack: 1, art: ICONS.klinke });
Object.assign(SOUNDS, {
  schluessel: [0.4, 0.4, ...series(9, i => metal(2100 + (i * 7 % 4) * 260, 0.12, 0.12, i * 0.07 + (i % 3) * 0.02))],
  miau: [0.3, 0.3, sing("sawtooth", 520, 760, 0.16, 0.35, { cut: 1700, attack: 0.03 }), sing("sawtooth", 760, 430, 0.4, 0.35, { cut: 1400, at: 0.15 })],
});
HELP["Im dunklen Wald"].push(["Das falsche Haus", "Manchmal steht mitten im Wald eine Hütte, die aussieht wie deine. Drinnen ist hinter jeder Tür ein anderes Zimmer.", "Such in jedem Zimmer das eine Ding, das nicht normal ist. Es zeigt auf die richtige Tür. Nach fünf richtigen kommst du zum Ausgang, und da liegt auch etwas für dich."]);
remember("falschhaus", () => ({ ...falseHouse, in: !!maze }), data => { falseHouse = Object.assign(freshHouse(), data); const was = falseHouse.in; delete falseHouse.in; maze = null; knobDoor = null; if (was && falseHouse.at) { hero.x = falseHouse.at.x * TILE; hero.y = falseHouse.at.y * TILE; } });
