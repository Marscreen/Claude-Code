// VERLIESE: Unter Turm, Mausoleum, Meiler und Kirche liegt je eines. Es entsteht ganz aus dem Feld seiner Gegend und belegt vier ferne Zellen.
// Die Zimmer liegen in einem Raster und hängen zusammen wie ein Baum: Was eine Tür verlangt, liegt immer in einem Zimmer, an das man vorher schon herankommt.
const CRYPT_KIND = RUIN_KINDS.length, CRYPT_FAR = 20000, ROOM_W = 12, ROOM_H = 13, CRYPT_COLS = 5, CRYPT_ROWS = 6; // Zimmer mit Wand, innen 10 x 10 Kacheln
RUIN_KINDS.push(...[
  { id: "turm", name: "Turm", zone: 0, marks: ["#7ca848", "#3e6038"], floor: ["#0b1516", "#1b2b2a", "#263a37", "#334a45", "#52706a"], stone: ["#a4bcae", "#6e887c", "#485e58", "#273835"] },
  { id: "gruft", name: "Gruft", zone: 1, marks: ["#c8a858", "#7c6434"], floor: ["#11131c", "#272b3a", "#383e50", "#4b5266", "#7a8198"], stone: ["#e0e4f0", "#a8aec2", "#70768e", "#3a3f54"] },
  { id: "meilergrund", name: "Meilergrund", zone: 2, marks: ["#ff9840", "#b8401c"], floor: ["#0c080a", "#1e1519", "#2b1f24", "#392a2f", "#6a4030"], stone: ["#8c7c82", "#5c5058", "#3c323a", "#1f181e"] },
  { id: "krypta", name: "Krypta", zone: 0, marks: ["#a8323f", "#5c1a26"], floor: ["#130d0a", "#2c2018", "#3d2e21", "#4e3c2b", "#75603f"], stone: ["#d0b48c", "#9a805c", "#6c5840", "#3c2e24"] },
].map(kind => { finishKind(kind); const [J, q, Q, W] = kind.stone; Object.assign(kind.colors, { J, q, Q, W }); return kind; }));

// Wie die vier sich unterscheiden. deep = was im Boden klafft, foes = [Sorte, Gewicht], plug = womit Gänge zugestopft sind, wenn es kein Loch ist
const CRYPTS = {
  moor: { deep: "water", tool: "frosthand", boss: "schlick", elite: ["ertrunkener", "Der Bademeister"], glow: [120, 235, 170], tone: "#7ce8b0", foes: [["egelbrut", 0.35], ["ertrunkener", 0.35], ["nadelbein", 0.3]], tough: ["moorleiche", "glotzkrabbe"], decor: ["u", "B", "leuchtpilz", "o", "v"],
    names: ["Der ersoffene Turm", "Das nasse Treppenhaus", "Turm ohne Boden"], motto: ["Unten steht: „Bitte die Füße abtreten.“ Das Wasser steht drei Finger hoch.", "Jemand hat Striche in die Wand geritzt, für jeden Tag einen. Nach vierzig kommt ein Wellenstrich."] },
  friedhof: { deep: "pit", tool: "totenlicht", boss: "hausherr", elite: ["sargtraeger", "Der Oberkellner"], glow: [140, 180, 255], tone: "#a8c8ff", foes: [["wiedergaenger", 0.35], ["knochenschuetze", 0.3], ["nebelfrau", 0.35]], tough: ["sargtraeger", "marmorwitwe"], decor: ["K", "u", "B", "y", "Z"],
    names: ["Haus derer von Und", "Erbbegräbnis Ungefähr", "Die bessere Gesellschaft"], motto: ["Auf dem Schild steht: „Nur für Familienmitglieder.“ Darunter hat jemand deinen Namen nachgetragen.", "Ein Gästebuch aus Stein. Der letzte Eintrag lautet: „Sehr ruhig. Gern wieder.“"] },
  asche: { plug: "schlacke", tool: "eisenfaust", boss: "ofenkopf", elite: ["genaehter", "Der Heizer"], glow: [255, 140, 60], tone: "#ff9840", foes: [["aschling", 0.35], ["koehler", 0.2], ["genaehter", 0.25], ["trommler", 0.2]], tough: ["koehler", "genaehter"], decor: ["o", "k", "B", "Q", "r"],
    names: ["Unterm Meiler", "Der schwarze Keller", "Ofen Nummer drei"], motto: ["Mit Kohle steht da: „Tür zu, es zieht.“ Die Schrift ist noch warm.", "An der Wand hängen siebzehn Schutzhelme. An jedem klebt noch ein bisschen Haar."] },
  dorf: { plug: "erdwall", tool: "grabschaufel", boss: "gelaeut", elite: ["halber", "Der ganze Halbe"], glow: [255, 200, 110], tone: "#ffd866", foes: [["verlorener", 0.3], ["halber", 0.25], ["maskentraeger", 0.25], ["wurzling", 0.2]], tough: ["maskentraeger", "sargtraeger"], decor: ["+", "y", "B", "k", "d"],
    names: ["Das Kirchenloch", "Unterm Altar", "Die Gemeindegrube"], motto: ["Im Stein steht die Sitzordnung vom Sonntag. Dein Platz ist vorne links.", "Eine Liste mit Namen, alle durchgestrichen. Unten ist noch viel Platz."] },
};
const DOOR_LOOKS = ["schloss", "zu", "kopf", "riss"];

function cryptNodes(pick) { // welche Zimmer es gibt und wo sie hängen. Zwei kleine Schlüssel, zwei Schlösser, der zweite passt erst hinter dem ersten
  const list = [], add = (type, parent, door, more) => { const node = { n: list.length, type, parent, door, wide: 1, tier: 1, ...more }; list.push(node); return node; };
  const start = add("eingang"), fight = add("kampf", start, "offen", { prize: "schluessel" }), traps = add("fallen", pick([start, fight]), "offen"), riddle = add("raetsel", traps, "offen", { prize: "schluessel" });
  const middle = add("mitte", pick([start, fight, traps]), "schloss", { prize: "werkzeug", tier: 2 }), block = add("sperre", middle, "offen", { tier: 2 }), store = add("schatz", pick([block, middle]), "offen", { tier: 2 }), late = add("fallen", pick([block, store]), "offen", { tier: 2 });
  add("kammer", block, "schloss", { prize: "kopf", tier: 2 }); const last = add("kampf", pick([late, store]), "offen", { prize: "beute", tier: 3 }), boss = add("boss", late, "kopf", { wide: 2, tier: 3 });
  add("herz", boss, "zu", { prize: "herz" }); add("geheim", pick([fight, traps, riddle, store, last]), "riss"); return list;
}
function placeRooms(nodes, next) { // legt die Zimmer ins Raster, jedes neben das, an dem es hängt
  for (let round = 0; round < 60; round++) {
    const used = new Set(); let steps = 0; const free = (c, r, wide) => { for (let i = 0; i < wide; i++) if (c + i < 0 || c + i >= CRYPT_COLS || r < 0 || r >= CRYPT_ROWS || used.has(c + i + "," + r)) return false; return true; };
    const fit = i => {
      if (i === nodes.length) return true; if (++steps > 500) return false; const node = nodes[i], { parent, wide } = node, options = [];
      if (!parent) options.push({ c: Math.floor(next() * CRYPT_COLS), r: Math.floor(next() * CRYPT_ROWS) });
      else for (let k = 0; k < parent.wide; k++) for (const [dx, dy] of NEXT) for (let back = 0; back < wide; back++) { if (dx && back !== (dx < 0 ? wide - 1 : 0)) continue; const c = parent.c + k + dx, r = parent.r + dy; if (parent.wide > 1 && dx && (dx < 0 ? k : k < parent.wide - 1)) continue; options.push({ c: c - back, r, link: { from: [parent.c + k, parent.r], to: [c, r] } }); }
      for (const option of options.map(one => [next(), one]).sort((a, b) => a[0] - b[0]).map(([, one]) => one)) {
        if (!free(option.c, option.r, wide)) continue; Object.assign(node, option); for (let k = 0; k < wide; k++) used.add(option.c + k + "," + option.r);
        if (fit(i + 1)) return true; for (let k = 0; k < wide; k++) used.delete(option.c + k + "," + option.r); if (steps > 500) return false;
      }
      return false;
    };
    if (fit(0)) return true;
  }
  return false;
}
// MUSTER für den Boden eines Zimmers. H = Säule, = klafft, u = Zierrat an der Stelle, x = Stacheln
const PATTERNS = [
  ["..........", "..........", "..H....H..", "..........", "..........", "..........", "..........", "..H....H..", "..........", ".........."],
  ["==......==", "=........=", "..........", "..........", "..........", "..........", "..........", "..........", "=........=", "==......=="],
  ["..........", "..........", "..======..", "..=....=..", "..=.u..=..", "..=..u.=..", "..=....=..", "..==..==..", "..........", ".........."],
  ["..........", ".H..H.....", "..........", "......H..H", "..........", "..........", "H..H......", "..........", ".....H..H.", ".........."],
  ["..........", "..==..==..", "..==..==..", "..........", "..........", "..........", "..........", "..==..==..", "..==..==..", ".........."],
  ["u........u", "..........", "...H..H...", "..H....H..", "..........", "..........", "..H....H..", "...H..H...", "..........", "u........u"],
  ["..........", ".===..===.", ".=......=.", ".=......=.", "..........", "..........", ".=......=.", ".=......=.", ".===..===.", ".........."],
  ["..........", "..HuuuuH..", "..........", "..........", "..........", "..........", "..........", "..........", "..HuuuuH..", ".........."],
  ["....==....", "....==....", "..........", "..........", "==..uu..==", "==..uu..==", "..........", "..........", "....==....", "....==...."],
];
for (const rows of PATTERNS) if (rows.length !== 10 || rows.some(row => row.length !== 10)) throw new Error("Schiefes Muster");

let crypts = new Map(); // berechnete Verliese je Feld
const cryptHome = land => [INSIDE + (land.fx + 900) * 2 * CELL + 4, (CRYPT_FAR + (land.fy + 5000) * 2) * CELL + 4];
function cryptAt(cx, cy) { // Verlies, das diese ferne Zelle belegt
  if (cy < CRYPT_FAR || cx < 0) return null; const land = landField((cx >> 1) - 900, (cy - CRYPT_FAR >> 1) - 5000); return land && CRYPTS[land.kind] ? cryptOf(land) : null;
}
function cryptOf(land) {
  let crypt = crypts.get(land.id); if (crypt === undefined) { if (crypts.size > 12) for (const [id, one] of crypts) if (one !== inside) { crypts.delete(id); break; } crypts.set(land.id, crypt = makeCrypt(land)); } return crypt;
}
ROOMS_FAR.push(cryptAt);
function makeCrypt(land) {
  const { fx, fy } = land, theme = CRYPTS[land.kind], gate = land.blocks.find(block => block.gate), [left, top] = cryptHome(land), W = CRYPT_COLS * ROOM_W, H = CRYPT_ROWS * ROOM_H + 1; if (!gate) return null;
  let n = 0; const next = () => mix(fx * 1361 + n++, fy * 1511, seed + 961), roll = size => Math.floor(next() * size), pick = list => list[roll(list.length)], mixed = list => list.map(one => [next(), one]).sort((a, b) => a[0] - b[0]).map(([, one]) => one);
  let nodes; do nodes = cryptNodes(pick); while (!placeRooms(nodes, next));
  const grid = Array.from({ length: H }, () => Array(W).fill("#")), things = new Map(), doors = [], doorAt = new Map(), beats = new Map(), spikes = [], cells = new Map(), key = (x, y) => left + x + "," + (top + y), put = (x, y, part, more) => things.set(key(x, y), { part, ...more });
  const dig = (x, y) => { grid[y][x] = "."; }, solidPart = part => !!RUIN_PARTS[part]?.solid;
  const rooms = nodes.map(({ n, type, c, r, wide, prize, tier, door }) => ({ n, type, c, r, wide, prize, tier, x0: c * ROOM_W + 1, y0: r * ROOM_H + 2, x1: (c + wide) * ROOM_W - 2, y1: r * ROOM_H + 11, doors: [], entries: [], blades: [], spouts: [], guards: [] }));
  for (const room of rooms) { for (let y = room.y0; y <= room.y1; y++) for (let x = room.x0; x <= room.x1; x++) dig(x, y); for (let i = 0; i < room.wide; i++) cells.set(room.c + i + "," + room.r, room); }
  for (const node of nodes) if (node.parent) { // Durchgänge und Türen
    const { from, to } = node.link, a = rooms[node.parent.n], b = rooms[node.n], flat = from[1] === to[1], c = Math.min(from[0], to[0]), r = Math.max(from[1], to[1]), x = flat ? c * ROOM_W + 11 : to[0] * ROOM_W + 5, y = flat ? r * ROOM_H + 6 : r * ROOM_H + 1;
    const door = { n: doors.length, kind: node.door, a, b, flat, tiles: flat ? [[left + x, top + y], [left + x, top + y + 1]] : [[left + x, top + y], [left + x + 1, top + y]] }; doors.push(door); a.doors.push(door); b.doors.push(door); for (const tile of door.tiles) doorAt.set(tile.join(), door);
    if (flat) { for (const i of [0, 1]) { dig(x, y + i); dig(x + 1, y + i); } const [near, far] = from[0] < to[0] ? [a, b] : [b, a]; near.entries.push([x - 1, y], [x - 1, y + 1]); far.entries.push([x + 2, y], [x + 2, y + 1]); }
    else { for (const i of [0, 1]) for (const j of [-2, -1, 0]) dig(x + i, y + j); const [upper, lower] = from[1] < to[1] ? [a, b] : [b, a]; upper.entries.push([x, y - 3], [x + 1, y - 3]); lower.entries.push([x, y + 1], [x + 1, y + 1]); }
  }
  // EINRICHTEN: u, v = Kachel im Zimmer
  const near = (room, x, y) => Math.min(99, ...room.entries.map(([i, j]) => Math.max(Math.abs(i - x), Math.abs(j - y)))), free = (x, y) => grid[y]?.[x] === "." && !solidPart(things.get(key(x, y))?.part);
  const middleOf = room => [room.x0 + (room.wide * ROOM_W - 2 >> 1) - 1, room.y0 + 4];
  const flood = ([x, y]) => { const seen = new Set([x + "," + y]), list = [[x, y]]; for (const [i, j] of list) for (const [dx, dy] of NEXT) { const id = i + dx + "," + (j + dy); if (!seen.has(id) && free(i + dx, j + dy)) { seen.add(id); list.push([i + dx, j + dy]); } } return seen; };
  const open = room => { const goals = [...room.entries, ...(room.prize ? [[middleOf(room)[0], middleOf(room)[1] + 1]] : [])], seen = goals.length ? flood(goals[0]) : new Set(); return goals.every(goal => seen.has(goal.join())); };
  const lay = (room, rows) => { // legt ein Muster aus. Vor Türen und vor der Truhe bleibt es frei
    const before = [], [mx, my] = middleOf(room);
    for (let v = 0; v < 10; v++) for (let u = 0; u < room.wide * ROOM_W - 2; u++) { const letter = rows[v][room.wide > 1 ? (u < 11 ? u : 21 - u) % 11 % 10 : u], x = room.x0 + u, y = room.y0 + v; if (letter === "." || near(room, x, y) < 2 || (room.prize && Math.max(Math.abs(x - mx), Math.abs(y - my)) < 2)) continue; before.push([x, y]); if (letter === "=") { if (theme.deep) grid[y][x] = "="; else put(x, y, theme.plug, { room: room.n }); } else if (letter === "x") spike(room, x, y, 0); else put(x, y, letter === "H" ? "H" : pick(theme.decor)); }
    if (open(room)) return true; for (const [x, y] of before) { grid[y][x] = "."; things.delete(key(x, y)); } return false;
  };
  const spike = (room, x, y, phase) => { if (!free(x, y) || near(room, x, y) < 2 || things.has(key(x, y))) return false; put(x, y, "stachel"); beats.set(key(x, y), phase); return true; };
  const strew = (room, count) => { // Kram an den Wänden
    const spots = []; for (let y = room.y0; y <= room.y1; y++) for (let x = room.x0; x <= room.x1; x++) if ((x === room.x0 || x === room.x1 || y === room.y0 || y === room.y1) && near(room, x, y) > 1 && free(x, y) && !things.has(key(x, y))) spots.push([x, y]);
    for (const [x, y] of mixed(spots)) { if (count < 1) break; const part = pick(theme.decor); if (y > room.y0 && ["K", "Z", "+", "leuchtpilz"].includes(part)) continue; put(x, y, part); if (open(room)) count--; else things.delete(key(x, y)); }
  };
  const wall = (room, u, part, more) => { const x = room.x0 + u, y = room.y0 - 1; if (grid[y][x] === "#") put(x, y, part, { wall: true, ...more }); };
  const pattern = room => { for (const rows of mixed(PATTERNS)) if (lay(room, rows)) return; }, guards = (room, count) => { for (let i = 0; i < count; i++) room.guards.push(pickWeighted(theme.foes, next())); };
  const fill = room => { // das ganze Zimmer ist dicht, nur vor den Türen steht man
    for (let y = room.y0; y <= room.y1; y++) for (let x = room.x0; x <= room.x1; x++) if (near(room, x, y) > 1) { if (theme.deep) grid[y][x] = "="; else put(x, y, theme.plug, { room: room.n, stuffed: next() < 0.16 }); }
    if (theme.deep !== "pit") return; const [first] = room.entries; // unsichtbare Bretter, auf Umwegen von Tür zu Tür
    for (let i = 2; i < room.entries.length; i += 2) { let [x, y] = first; const [gx, gy] = room.entries[i]; const via = [room.x0 + 2 + roll(6), room.y0 + 2 + roll(6)]; for (const [tx, ty] of [via, [gx, gy]]) while (x !== tx || y !== ty) { if (x !== tx && (y === ty || next() < 0.5)) x += Math.sign(tx - x); else y += Math.sign(ty - y); if (grid[y][x] === "=") grid[y][x] = "~"; } }
  };
  const moat = room => { // die Truhe steht hinter einem Graben oder ist eingemauert
    const [mx, my] = middleOf(room), wide = theme.deep ? 2 : 1;
    for (let y = my - wide; y <= my + 1 + wide; y++) for (let x = mx - wide; x <= mx + 1 + wide; x++) { if (x >= mx && x <= mx + 1 && y >= my && y <= my + 1) continue; if (theme.deep) grid[y][x] = "="; else put(x, y, theme.plug, { room: room.n }); }
    if (theme.deep === "pit") { const down = next() < 0.5, u = mx + roll(2); for (const j of [2, 3]) grid[down ? my + j : my - j + 1][u] = "~"; }
  };
  for (const room of rooms) {
    const [mx, my] = middleOf(room); room.mid = [left + mx, top + my]; room.phase = roll(200);
    for (const u of room.wide > 1 ? [2, 8, 13, 19] : [1, 8]) wall(room, u, "wandlicht", { room: room.n });
    if (room.type === "eingang") { wall(room, 2, "aufgang"); room.exit = [left + room.x0 + 2, top + room.y0 - 1]; room.entries.push([room.x0 + 2, room.y0]); put(room.x0 + 7, room.y0, "inschrift"); put(room.x0 + 9, room.y0 + 8, "S"); strew(room, 3); }
    else if (room.type === "kampf") { pattern(room); guards(room, room.tier + 2); strew(room, 2); }
    else if (room.type === "mitte") { lay(room, pick([PATTERNS[0], PATTERNS[1], PATTERNS[4]])); strew(room, 2); }
    else if (room.type === "sperre") fill(room);
    else if (room.type === "kammer") { moat(room); guards(room, 2); strew(room, 2); }
    else if (room.type === "fallen") {
      const kinds = mixed(["stacheln", "klingen", "speier"]).slice(0, room.tier > 1 ? 2 : 1); if (!kinds.includes("klingen")) lay(room, pick([PATTERNS[0], PATTERNS[4], PATTERNS[8]]));
      if (kinds.includes("stacheln")) { const down = next() < 0.5; for (let i = 2; i < 8; i++) for (let j = 0; j < 10; j++) if (i % 3 !== 1 || room.tier > 1) spike(room, room.x0 + (down ? j : i), room.y0 + (down ? i : j), (i * 27 + (room.tier > 1 ? (j >> 1) % 2 * 80 : 0)) % 160); for (const i of [2, 5]) spikes.push({ x: (left + room.x0 + (down ? 5 : i)) * TILE, y: (top + room.y0 + (down ? i : 5)) * TILE, phase: i * 27 % 160 }); }
      if (kinds.includes("klingen")) for (const at of [2, 5, 7]) if (at !== 5 || room.tier > 1) { const down = next() < 0.4; room.blades.push({ down, at: at * TILE + 8, span: 10 * TILE - 20, time: 130 + roll(50), phase: roll(200) }); }
      if (kinds.includes("speier")) for (const u of mixed([0, 3, 6, 9]).slice(0, room.tier + 1)) { wall(room, u, "speier"); if (things.get(key(room.x0 + u, room.y0 - 1))?.part === "speier") room.spouts.push({ x: left + room.x0 + u, y: top + room.y0 - 1, phase: roll(110) }); }
      if (room.tier > 1) guards(room, 1); strew(room, 2);
    }
    else if (room.type === "raetsel") room.riddle = pick(["schalen", "glocken", "kacheln", "steine"]);
    else if (room.type === "schatz") { for (const u of [2, 7]) put(room.x0 + u, room.y0, "gruftkiste", { room: room.n }); put(room.x0 + 5, room.y0 + 7, "planleiche"); guards(room, 2); strew(room, 4); }
    else if (room.type === "geheim") { for (const u of [1, 4, 8]) if (near(room, room.x0 + u, room.y0 + 3) > 1) put(room.x0 + u, room.y0 + 3, "gruftkiste", { room: room.n }); strew(room, 3); }
    else if (room.type === "herz") { wall(room, 3, "aufgang"); if (things.get(key(room.x0 + 3, room.y0 - 1))?.part === "aufgang") { room.exit = [left + room.x0 + 3, top + room.y0 - 1]; room.entries.push([room.x0 + 3, room.y0]); } strew(room, 2); }
    else if (room.type === "boss" && land.kind === "moor") for (const u of [3, 16]) for (let j = 0; j < 9; j++) { const x = room.x0 + u + j % 3, y = room.y0 + 4 + Math.floor(j / 3); if (near(room, x, y) > 1) grid[y][x] = "="; }
    if (room.riddle) furnishRiddle(room, { left, top, put, near, next, roll, mixed, free });
    if (room.prize) put(mx, my, "gruftkiste", { room: room.n, prize: room.prize });
  }
  const start = rooms[0], level = Math.max(1, land.level), rows = grid.map(row => row.join("")), id = "verlies" + land.id;
  const crypt = { id, crypt: true, land, theme, kind: CRYPT_KIND + Object.keys(CRYPTS).indexOf(land.kind), def: { id: "verlies", lit: false, dark: 1.12 }, hall: 300, index: 0, flip: false, guard: null, nests: [], level, left, top, right: left + W - 1, bottom: top + H - 1, door: null, exit: start.exit, exits: rooms.filter(room => room.exit).map(room => room.exit),
    out: [gate.door[0], gate.door[1] + 1], rooms, doors, doorAt, things, beats, spikes, cells, plan: { name: theme.names[Math.floor(random(fx, fy, 962) * theme.names.length)], rows, width: W, height: H }, wayAt: cryptWay };
  crypt.room = { cave: true, crypt, tiles: new Set(), walls: new Set(), left, top, right: crypt.right, bottom: crypt.bottom, alpha: 0, lit: false }; return crypt;
}
function cryptRoom(crypt, x, y) { return crypt.cells.get(Math.floor((x - crypt.left) / ROOM_W) + "," + Math.floor((y - crypt.top) / ROOM_H)) ?? null; } // Zimmer an dieser Kachel, Wände zählen mit
const withinRoom = (crypt, room, x, y, rim = 0) => x >= crypt.left + room.x0 + rim && x <= crypt.left + room.x1 - rim && y >= crypt.top + room.y0 + rim && y <= crypt.top + room.y1 - rim;
function cryptWay(x, y) { // Leitern nach oben
  return inside?.crypt && this.exits.some(([ex, ey]) => ex === x && ey === y) ? { solid: true, dir: "up", sound: "creak", to: () => [...this.out, "down"] } : null;
}
WAYS.push((x, y) => { // von oben: die Türen, die früher zugenagelt waren
  const land = landAt(x, y), gate = land && CRYPTS[land.kind] ? blockAt(land, x, y) : null; if (!gate?.gate || x !== gate.door[0] || y !== gate.door[1]) return null;
  return { solid: true, dir: "up", sound: "door", crypt: land, before: warnCrypt, to: () => { const [ex, ey] = cryptOf(land).exit; return [ex, ey + 1, "down"]; } };
});

// KACHELN: Was sich ändert (Türen, Truhen, Rätsel), fragt beim Spielstand nach, siehe 11za
function cryptTile(tile, crypt, x, y) {
  const letter = crypt.plan.rows[y - crypt.top][x - crypt.left], key = x + "," + y, thing = crypt.things.get(key), door = crypt.doorAt.get(key); Object.assign(tile, { zone: crypt.level, kindOf: crypt.kind, ground: "flags" });
  if (thing?.wall) { tile.part = thing.part; return tile; } if (letter === "#") return tile; tile.object = null;
  if (letter === "=" || letter === "~") { if (crypt.theme.deep === "water") tile.ground = "water"; else { tile.ground = "pit"; tile.pit = letter === "~" ? 2 : 1; } }
  if (door) { const look = doorLook(crypt, door); if (look >= 0) { const second = door.tiles[1].join() === key; tile.object = "part"; tile.part = door.flat ? second ? "seitentor" : "seitentorOben" : "grufttor"; if (!door.flat && second) tile.half = true; } return tile; }
  const own = cryptRoom(crypt, x, y); if (own?.riddle === "steine" && stonesOf(crypt, own).some(([i, j]) => i === x && j === y)) { tile.part = den?.slide?.x === x && den.slide.y === y ? "steinweg" : "schiebestein"; tile.object = "part"; return tile; }
  if (thing && !thingGone(crypt, thing, x, y)) { const part = RUIN_PARTS[thing.part]; tile.part = thing.part; if (part.solid) tile.object = "part"; if (part.breaks && taken.has(key)) { tile.part = undefined; tile.object = null; } }
  else if (letter === "." && random(x, y, 841) < 0.13) tile.decor.push({ image: ["pebbles", "pebblesB", "pebblesC", "bone", "pebbles"][Math.floor(random(x, y, 842) * 5)] + Math.min(3, crypt.level), x: Math.floor(random(x, y, 9) * 5), y: 5 });
  return tile;
}

// ZEICHNEN: Mauern von vorne, oben drauf Schwärze, im Boden Platten, Wasser oder ein Loch
const CRYPT_WALLS = [ // x, y = Bildpunkt, run = Höhe über dem Boden (1 bis 26). Ergebnis = Farbbuchstabe
  (x, y, run, salt) => { const row = run >> 3, i = x + (row & 1) * 9, stone = i % 18; if ((run & 7) === 7 || stone === 17) return "W"; const wet = 10 + mix(x >> 2, 3, salt) * 9; if (run < wet * 0.7 && mix(x >> 1, run >> 1, salt) < 0.55) return mix(x, run, salt) < 0.4 ? "m" : "d"; return (run & 7) === 6 ? "J" : mix(Math.floor(i / 18), row, salt) < 0.42 ? "Q" : "q"; },
  (x, y, run, salt) => { if (run > 22) return run === 23 ? "m" : run === 24 ? "d" : "J"; if (run < 4) return run === 3 ? "J" : "q"; const i = x % 24, niche = mix(Math.floor(x / 24), 5, salt) < 0.5; if (i === 0 || i === 23) return "J"; if (i === 1 || i === 22) return "Q"; if (niche && i > 5 && i < 18 && run > 6 && run < 19) { const dx = i - 11.5, dy = run - 12; if (run === 7) return "q"; if (Math.hypot(dx, dy * 1.05) < 4.2) return Math.abs(Math.abs(dx) - 1.6) < 1 && run > 11 && run < 14 ? "k" : run < 10 ? (i & 1 ? "w" : "1") : "w"; return "k"; } return mix(x >> 2, run >> 2, salt) < 0.18 ? "Q" : "q"; },
  (x, y, run, salt) => { const row = Math.floor(run / 5), i = x + row % 2 * 5, joint = run % 5 === 4 || i % 10 === 9; if (joint) return mix(Math.floor(i / 10), row, salt) < 0.2 && run < 18 ? (mix(x >> 1, run, 3) < 0.5 ? "m" : "d") : "k"; return run % 5 === 3 ? "q" : mix(Math.floor(i / 10), row, salt + 1) < 0.35 ? "W" : "Q"; },
  (x, y, run, salt) => { const post = x % 38; if (post < 5) return ["k", "c", "M", "C", "k"][post]; if (run > 21) return run === 22 ? "k" : run === 25 ? "M" : "c"; if (run < 3) return "W"; const stone = mix(x >> 3, run >> 2, salt); if (stone < 0.3) return (x & 7) === 7 || (run & 3) === 3 ? "W" : (run & 3) === 2 ? "J" : "q"; return stone > 0.9 ? "d" : mix(x >> 1, run >> 1, salt) < 0.3 ? "p" : "Q"; },
];
const CRYPT_FLOORS = [ // Helligkeit 0 bis 4 je Bildpunkt
  (x, y, salt) => { const i = x & 31, j = y & 15, brick = (y >> 4 & 1) * 16; if (j === 15 || (i + brick & 31) === 31) return 0; const stone = mix(x + brick >> 5, y >> 4, salt); return j === 0 ? 3 : mix(x, y, 4) < 0.05 ? 1 : stone < 0.35 ? 1 : stone > 0.86 ? 3 : 2; },
  (x, y, salt) => { const dark = (x >> 4) + (y >> 4) & 1, i = x & 15, j = y & 15; if (i === 15 || j === 15) return 0; const crack = Math.abs(i - 7 - Math.sin(j / 2 + (x >> 4)) * 3) < 0.6 && mix(x >> 4, y >> 4, salt) < 0.16; if (crack) return 0; return dark ? (i + j === 0 ? 2 : 1) : i === 0 || j === 0 ? 4 : mix(x >> 1, y >> 1, 5) < 0.08 ? 2 : 3; },
  (x, y, salt) => { const i = x + (y >> 3 & 1) * 11, j = y & 7; if (j === 7 || i % 22 === 21) return mix(Math.floor(i / 22), y >> 3, salt) < 0.05 ? 4 : 0; return mix(Math.floor(i / 22), y >> 3, salt + 2) < 0.4 ? 1 : mix(x, y, 6) < 0.06 ? 3 : 2; },
  (x, y, salt) => { const level = TEXTURES.gravel[(y & 63) * TEX + (x & 63)]; const slab = mix(x >> 5, y >> 4, salt) < 0.3; if (slab) { const i = x & 31, j = y & 15; return i === 0 || j === 0 ? 3 : i > 29 || j > 13 ? 0 : i === 15 && j > 3 && j < 11 || j === 5 && i > 11 && i < 20 ? 1 : 2; } return level; },
];
function paintCrypt(crypt, chunk, c) {
  const size = CHUNK * TILE, pad = 4, wide = size + pad * 2, high = size + pad + CLIFF + 12, x0 = chunk.cx * size - pad, y0 = chunk.cy * size - pad, { rows } = crypt.plan, { colors, pixels } = RUIN_KINDS[crypt.kind], look = crypt.kind - CRYPT_KIND, map = new Uint8Array(wide * high), water = CAVE_WATER[0];
  for (let j = 0; j < high; j++) for (let i = 0; i < wide; i++) { const letter = rows[(y0 + j >> 4) - crypt.top]?.[(x0 + i >> 4) - crypt.left] ?? "#"; map[j * wide + i] = letter === "#" ? 0 : letter === "=" || letter === "~" ? 2 : 1; }
  const data = c.createImageData(size, size), out = new Uint32Array(data.data.buffer), dark = ink(NOTHING), tone = key => ink(colors[key] ?? COLORS[key]), dust = ink("#0d0c15"), salt = look * 31 + 7;
  for (let i = 0; i < size; i++) { let run = 99; const px = x0 + pad + i;
    for (let j = high - pad - 1; j >= 0; j--) {
      const at = (j + pad) * wide + i + pad, kind = map[at]; run = kind ? 0 : run + 1; if (j >= size) continue; const py = y0 + pad + j; let color = dark;
      if (kind === 1) { const up = d => map[at - wide * Math.min(d, j + pad)], side = !map[at - 1] || !map[at + 1], hole = map[at + wide] === 2 || map[at - 1] === 2 || map[at + 1] === 2 || up(1) === 2; let level = CRYPT_FLOORS[look](px, py, salt); if (!up(1) || !up(2)) level = 0; else if (!up(4) || side) level = Math.max(0, level - 1); color = hole ? tone(look === 0 ? "d" : "Q") : pixels[level]; }
      else if (kind === 2) {
        const up = d => map[at - wide * Math.min(d, j + pad)], deep = [1, 2, 3, 4, 5, 6, 7, 8, 9].findIndex(d => up(d) === 1); // Höhe der Kante darüber
        if (crypt.theme.deep === "water") color = deep >= 0 && deep < 3 ? tone(deep ? "W" : "Q") : deep === 3 ? water[0] : map[at - 1] === 1 || map[at + 1] === 1 || map[at + wide] === 1 ? water[4] : water[TEXTURES.water[(py & 63) * TEX + (px & 63)]];
        else color = deep >= 0 && deep < 9 && !(deep > 5 && mix(px >> 1, py, 7) < 0.4) ? tone(deep < 1 ? "J" : (px + (py >> 3) * 5) % 9 === 8 ? "k" : deep < 4 ? "Q" : "W") : map[at - 1] === 1 || map[at + 1] === 1 ? tone("W") : mix(px >> 1, py >> 1, 9) < 0.02 ? dust : dark;
      } else if (run <= CLIFF) color = run === 1 ? tone("k") : tone(CRYPT_WALLS[look](px, py, run, salt));
      else { const edge = d => map[at - d] || map[at + d] || map[at - wide * Math.min(d, j + pad)]; color = run < CLIFF + 2 ? tone("J") : run < CLIFF + 4 || edge(1) ? tone("q") : edge(2) || edge(3) ? tone("Q") : edge(4) ? tone("W") : mix(px >> 1, py >> 1, salt + 9) < 0.04 ? dust : dark; }
      out[j * size + i] = color;
    }
  }
  c.putImageData(data, 0, 0); chunk.tiles.forEach((tile, i) => { for (const { image, x, y } of tile.decor) c.drawImage(images[image], i % CHUNK * TILE + x, Math.floor(i / CHUNK) * TILE + y); });
}
const BOWL_SPOTS = [[1, 2], [3, 2], [6, 2], [8, 2]]; // Schalen und Glocken stehen in einer Reihe
function furnishRiddle(room, { left, top, put, near, next, roll, mixed }) { // baut ein Rätsel ein, das sicher aufgeht: Es wird vom gelösten Zustand aus verstellt
  const { x0, y0, riddle } = room, world = ([u, v]) => [left + x0 + u, top + y0 + v], here = (u, v) => near(room, x0 + u, y0 + v);
  if (riddle === "schalen") { const presses = mixed([0, 1, 2, 3]).slice(0, 2 + roll(2)); room.start = [1, 1, 1, 1]; for (const i of presses) for (const j of [i - 1, i, i + 1]) if (j in room.start) room.start[j] ^= 1; }
  if (riddle === "glocken") { room.code = []; while (room.code.length < 4 + room.tier) { const one = roll(4); if (one !== room.code.at(-1)) room.code.push(one); } }
  if (riddle === "schalen" || riddle === "glocken") { room.spots = BOWL_SPOTS.map(world); BOWL_SPOTS.forEach(([u, v], i) => put(x0 + u, y0 + v, riddle === "schalen" ? "schale" : "gruftglocke", { room: room.n, i })); return; }
  if (riddle === "kacheln") { // ein Weg, auf dem jede Platte genau einmal vorkommt
    let best = [];
    for (let n = 0; n < 40 && best.length < 13 + room.tier * 2; n++) { let [u, v] = [1 + roll(8), 6 + roll(3)]; const path = [[u, v]], used = new Set([u + "," + v]); for (;;) { const ways = NEXT.map(([dx, dy]) => [u + dx, v + dy]).filter(([i, j]) => i > 0 && i < 9 && j > 5 && j < 9 && !used.has(i + "," + j)); if (!ways.length || path.length === 13 + room.tier * 2) break; [u, v] = ways[roll(ways.length)]; used.add(u + "," + v); path.push([u, v]); } if (path.length > best.length) best = path; }
    room.path = best.map(world); best.forEach(([u, v], i) => put(x0 + u, y0 + v, "trittplatte", { room: room.n, i })); return;
  }
  for (let round = 0; round < 80; round++) { // Steine rückwärts von ihren Platten wegziehen
    const goals = mixed([[2, 2], [7, 2], [2, 7], [7, 7]]).slice(0, 2), blocks = goals.map(goal => [...goal]), taken = (u, v) => blocks.some(([i, j]) => i === u && j === v), clear = (u, v) => u > 0 && v > 0 && u < 9 && v < 9 && !taken(u, v);
    for (let n = 0; n < 9; n++) { const one = blocks[roll(2)], [dx, dy] = NEXT[roll(4)]; for (let k = roll(3); k >= 0; k--) if (clear(one[0] + dx, one[1] + dy) && clear(one[0] + dx * 2, one[1] + dy * 2)) { one[0] += dx; one[1] += dy; } }
    if (blocks.some(([u, v], i) => here(u, v) < 2 || goals.some(goal => goal[0] === u && goal[1] === v) || Math.abs(u - goals[i][0]) + Math.abs(v - goals[i][1]) < 2) && round < 79) continue;
    room.goals = goals.map(world); room.blocks = blocks.map(world); goals.forEach(([u, v], i) => put(x0 + u, y0 + v, "druckplatte", { room: room.n, i })); return;
  }
}

// KARTE eines Verlieses: was du noch nicht betreten hast, bleibt fast schwarz
function cryptMapColor(tile, crypt, x, y) {
  const log = logOf(crypt), room = cryptRoom(crypt, x, y), known = room && log.seen.includes(room.n), wall = tile.object === "wall"; if (!known) return log.plan && room && !wall ? "#3a3240" : "#0d0b12"; if (wall) return "#1c1822";
  if (crypt.doorAt.has(x + "," + y) && tile.part) return ["#ffd866", "#b4b4c6", "#f0ece0", "#5c5058"][doorLook(crypt, crypt.doorAt.get(x + "," + y))]; if (tile.pit) return "#08070c"; if (tile.ground === "water") return "#34585c"; if (tile.part && RUIN_PARTS[tile.part].solid) return "#6c6470"; return RUIN_KINDS[crypt.kind].floor[mix(x, y, 32) < 0.3 ? 3 : 4];
}
function cryptMarks(crypt) {
  const log = logOf(crypt), list = [], known = room => log.seen.includes(room.n), at = (icon, [x, y], name) => list.push({ icon, x: x + 0.5, y: y + 0.5, name });
  for (const room of crypt.rooms) { if (room.exit && known(room)) at("cave", room.exit, "Leiter nach oben"); if (room.type === "boss" && (known(room) || log.plan)) at(log.boss ? "beaten" : "hall", [crypt.left + (room.x0 + room.x1 >> 1), room.mid[1]], log.boss ? "Hier ist Ruhe" : "Hier wohnt der Hausherr"); }
  for (const [key, thing] of crypt.things) if (thing.part === "gruftkiste" && known(crypt.rooms[thing.room]) && !taken.has(key)) { const spot = key.split(",").map(Number); if (!thingGone(crypt, thing, ...spot)) at("chest", spot, "Truhe"); }
  for (const door of crypt.doors) { const look = doorLook(crypt, door); if (look >= 0 && (known(door.a) || known(door.b)) && look !== 1) at("lock", door.tiles[0], ["Verschlossen", "", "Die Tür mit dem Schädel", "Hier zieht es"][look]); } return list;
}
