// RÄTSEL: In etwa jeder vierten Ruine ist eine Truhe versiegelt. Was sie öffnet, steht in derselben Ruine.
// Alles entsteht aus dem Feld der Ruine und passt sich in jeden Grundriss ein, ohne einen Weg zu versperren.
const PUZZLE_SHARE = 0.27, SECRETS = ["·––·", "––··", "–···", "·–··"]; // Anteil der Ruinen; geheime Kombos, die man von Steinen, Tafeln und Laternen lernt
const NEXT = [[0, 1], [1, 0], [-1, 0], [0, -1]];
let solved = new Set(), pulled = new Set(), clues = new Set(); // gelöste Rätsel, umgelegte Hebel, gesehene Rhythmen

function groundOf({ plan: { rows, width, height } }) { // was ist in einem Grundriss frei, und was erreicht man von außen?
  const at = (x, y) => rows[y]?.[x] ?? " ", free = (x, y) => { const letter = at(x, y); return !"#%=FT".includes(letter) && !RUIN_PARTS[letter]?.solid; };
  const reach = shut => { // alle Kacheln, zu denen man kommt, wenn die in "shut" versperrt sind
    const seen = new Set(["-1,-1"]), list = [[-1, -1]];
    for (const [x, y] of list) for (const [dx, dy] of NEXT) {
      const i = x + dx, j = y + dy, key = i + "," + j;
      if (i < -1 || j < -1 || i > width || j > height || seen.has(key) || shut?.has(key) || !free(i, j)) continue;
      seen.add(key); list.push([i, j]);
    }
    return seen;
  };
  return { at, free, reach };
}
function puzzleOf(ruin) { // { type, chest, parts, … } oder null
  if (ruin.puzzle !== undefined) return ruin.puzzle;
  ruin.puzzle = null;
  const { rows } = ruin.plan, [fx, fy] = ruin.id.split(",").map(Number), old = rows.some(row => row.includes("O")), plain = ruin.kind < ROOM_KIND && !ruin.guard;
  if (!plain || (!old && random(fx, fy, 880) > PUZZLE_SHARE)) return null;
  const { at, reach } = groundOf(ruin), { zone } = RUIN_KINDS[ruin.kind], whole = reach(), mouth = mouthOf(ruin), touch = [], spots = [], chests = [];
  let n = 0; const next = () => random(fx * 31 + n++, fy, 882), world = ([x, y]) => [ruin.left + x, ruin.top + y], beside = (seen, x, y) => NEXT.some(([dx, dy]) => seen.has(x + dx + "," + (y + dy)));
  rows.forEach((row, y) => [...row].forEach((letter, x) => {
    if (RUIN_PARTS[letter]?.solid && beside(whole, x, y)) { touch.push([x, y]); if (letter === "C") chests.push([x, y]); }
    if (letter === "." && whole.has(x + "," + y) && !(mouth && mouth[0] === ruin.left + x && mouth[1] === ruin.top + y)) spots.push({ x, y, back: "#%".includes(at(x, y - 1)) ? 1 : 0, busy: NEXT.some(([dx, dy]) => "DnX".includes(at(x + dx, y + dy))) ? 1 : 0 });
  }));
  let shut = new Set(), parts = new Map();
  const put = (name, wall, others = [], line = false) => { // sucht den besten freien Platz. wall = wie gern es an der Wand steht, line = kein anderes darf in derselben Spalte stehen
    const { solid } = RUIN_PARTS[name], list = spots.filter(({ x, y }) => !parts.has(x + "," + y) && others.every(([i, j]) => Math.max(Math.abs(i - x), Math.abs(j - y)) > 1 && !(line && i === x))).map(spot => ({ ...spot, worth: spot.back * wall - spot.busy * 2 + next() })).sort((a, b) => b.worth - a.worth);
    const spot = list.find(({ x, y }) => {
      if (!solid) return true;
      const closed = new Set(shut).add(x + "," + y), left = reach(closed); // versperrt es hier etwas?
      return left.size === whole.size - closed.size && beside(left, x, y) && touch.every(([i, j]) => beside(left, i, j));
    });
    if (!spot) return null;
    parts.set(spot.x + "," + spot.y, name); if (solid) { shut.add(spot.x + "," + spot.y); touch.push([spot.x, spot.y]); }
    return [spot.x, spot.y];
  };
  const group = (name, size, wall, line) => { const list = []; while (list.length < size) { const spot = put(name, wall, list, line); if (!spot) return null; list.push(spot); } return list; };
  const chest = chests.length ? chests[Math.floor(next() * chests.length)] : put("C", 3);
  if (!chest) return null;
  const build = {
    hebel() {
      const levers = group("hebel", zone > 1 ? 4 : 3, 3, true), sign = levers && put("tafel", 2); if (!sign) return null;
      const code = levers.map(() => next() < 0.5 ? 1 : 0); if (!code.includes(1)) code[Math.floor(next() * code.length)] = 1;
      return { levers: levers.sort((a, b) => a[0] - b[0]).map(world), sign: world(sign), code };
    },
    platten() {
      const plates = group("platte", 4, 0); if (!plates) return null;
      const code = []; while (code.length < 3 + zone) { const one = Math.floor(next() * 4); if (one !== code.at(-1)) code.push(one); }
      return { plates: plates.map(world), code };
    },
    klopfstein() { const stone = put("klopfstein", 3); return stone && { stone: world(stone), rhythm: SECRETS[Math.floor(next() * 4)] }; },
    gewichte() {
      if (old) { const plates = [], levers = []; rows.forEach((row, y) => [...row].forEach((letter, x) => { if (letter === "O") plates.push(world([x, y])); else if (letter === "L") levers.push(world([x, y])); })); return { plates, chains: levers }; }
      const plates = group("waage", zone > 1 ? 3 : 2, 0); return plates && { plates: plates.map(world) };
    },
  };
  const types = ["hebel", "platten", "klopfstein", "gewichte"], first = old ? 3 : [0, 0, 0, 1, 2, 3][Math.floor(next() * 6)], before = [parts, shut, touch.length];
  for (let i = 0; i < 4 && !ruin.puzzle; i++) { // passt eine Sorte nicht hinein, kommt die nächste
    const type = types[(first + i) % 4]; parts = new Map(before[0]); shut = new Set(before[1]); touch.length = before[2];
    const made = build[type](); if (made) ruin.puzzle = { type, chest: world(chest), parts, ...made };
  }
  return ruin.puzzle;
}
const puzzlePart = (ruin, x, y) => puzzleOf(ruin)?.parts.get(x - ruin.left + "," + (y - ruin.top)); // was das Rätsel auf diese Kachel stellt
const isSolved = (ruin, puzzle = puzzleOf(ruin)) => !puzzle || solved.has(ruin.id) || taken.has(puzzle.chest.join());
function sealedAt(x, y) { // liefert das Rätsel, solange diese Truhe versiegelt ist
  const { ruin } = tileAt(x, y), puzzle = ruin && !ruin.cave && puzzleOf(ruin);
  return puzzle && puzzle.chest[0] === x && puzzle.chest[1] === y && !isSolved(ruin, puzzle) ? puzzle : null;
}

// RHYTHMEN AUS LICHT: ein Punkt ist kurz an, ein Strich lang
const BEAT_ON = { "·": 10, "–": 30 }, BEAT_OFF = 15;
const rhythmTime = rhythm => [...rhythm].reduce((sum, beat) => sum + BEAT_ON[beat] + BEAT_OFF, 0);
function rhythmLit(rhythm, t) {
  for (const beat of rhythm) { if (t < 0) return false; if (t < BEAT_ON[beat]) return true; t -= BEAT_ON[beat] + BEAT_OFF; }
  return false;
}
const lanternSign = (x, y) => random(x, y, 885) < 0.35 ? SECRETS[Math.floor(random(x, y, 886) * 4)] : null; // manche Laterne in den Ruinen flackert nicht einfach so
