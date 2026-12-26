// Läuft ein Verlies durch wie ein Spieler: Schlüssel holen, Türen öffnen, Werkzeug benutzen. Wird im Spiel ausgeführt
function solveCrypt(crypt) { // läuft das Verlies durch wie ein Spieler. Ergebnis: Liste der Fehler
  const wrong = [], { rows } = crypt.plan, W = crypt.plan.width, H = crypt.plan.height, world = (x, y) => crypt.left + x + "," + (crypt.top + y), open = new Set(), got = new Set(); let keys = 0, big = false, tool = false, boss = false;
  const deep = crypt.theme.deep, walk = (x, y) => { const c = rows[y]?.[x]; if (!c || c === "#") return false; const door = crypt.doorAt.get(world(x, y)); if (door && door.kind !== "offen" && !open.has(door.n)) return false; if (c === "=") return deep === "water" && tool; if (c === "~") return tool; const thing = crypt.things.get(world(x, y)); if (thing?.part === "schlacke" || thing?.part === "erdwall") return tool; if (thing && RUIN_PARTS[thing.part].solid && !RUIN_PARTS[thing.part].breaks) return false; const room = crypt.rooms.find(r => r.blocks?.some(([i, j]) => i === crypt.left + x && j === crypt.top + y)); return !room; };
  const start = [crypt.exit[0] - crypt.left, crypt.exit[1] - crypt.top + 1];
  if (!walk(...start)) return ["Leiter zugestellt"];
  for (let round = 0; round < 12; round++) {
    const seen = new Set([start.join()]), list = [start]; for (const [x, y] of list) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const id = x + dx + "," + (y + dy); if (!seen.has(id) && walk(x + dx, y + dy)) { seen.add(id); list.push([x + dx, y + dy]); } }
    const beside = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => seen.has(x + i + "," + (y + j))); let news = false;
    for (const [key, thing] of crypt.things) if (thing.part === "gruftkiste" && !got.has(key)) { const [x, y] = key.split(",").map(Number); if (!beside(x - crypt.left, y - crypt.top)) continue; got.add(key); news = true; if (thing.prize === "schluessel") keys++; if (thing.prize === "kopf") big = true; if (thing.prize === "werkzeug") tool = true; }
    const den = crypt.rooms.find(room => room.type === "boss"); if (!boss && seen.has(den.x0 + 10 + "," + (den.y0 + 8))) { boss = true; news = true; }
    for (const door of crypt.doors) if (door.kind !== "offen" && !open.has(door.n) && door.tiles.some(([x, y]) => beside(x - crypt.left, y - crypt.top))) { if (door.kind === "schloss") { if (!keys) continue; keys--; } else if (door.kind === "kopf") { if (!big) continue; } else if (door.kind === "zu") { if (!boss) continue; } open.add(door.n); news = true; }
    if (!news) break;
  }
  if (keys) wrong.push("Schlüssel übrig"); if (!tool) wrong.push("Werkzeug nicht erreicht"); if (!big) wrong.push("Schädelschlüssel nicht erreicht"); if (!boss) wrong.push("Boss nicht erreicht"); const chests = [...crypt.things.values()].filter(thing => thing.part === "gruftkiste").length; if (got.size < chests) wrong.push(`Truhen ${got.size}/${chests}`); if (open.size < crypt.doors.filter(door => door.kind !== "offen").length) wrong.push("Türen zu"); return wrong;
}
if (typeof module !== "undefined") module.exports = solveCrypt;
