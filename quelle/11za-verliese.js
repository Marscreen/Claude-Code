// VERLIESE SPIELEN: Zimmer, die zufallen, Schlüssel, Truhen, Fallen und Rätsel
let cryptLog = new Map(), den = null, prize = null; // was je Verlies schon geschehen ist, das Zimmer, in dem du stehst, und was die Figur gerade hochhält
const logOf = crypt => { let log = cryptLog.get(crypt.id); if (!log) cryptLog.set(crypt.id, log = { keys: 0, big: false, open: [], clear: [], seen: [], tool: false, plan: false, boss: false, visits: 0 }); return log; };
remember("verliese", () => [...cryptLog], data => { cryptLog = new Map(data ?? []); den = prize = null; crypts = new Map(); });
const cryptClear = (crypt, room) => logOf(crypt).clear.includes(room.n), thingOf = (x, y) => inside?.crypt ? inside.things.get(x + "," + y) : null;
function doorLook(crypt, door) { // -1 = offen, 0 = Schloss, 1 = Gitter, 2 = Schädel, 3 = lose Steine
  const log = logOf(crypt), open = log.open.includes(door.n); if (den?.shut && den.crypt === crypt && (door.a === den.room || door.b === den.room)) return 1;
  if (door.kind === "zu") return log.boss ? -1 : 1; return open || door.kind === "offen" ? -1 : { schloss: 0, kopf: 2, riss: 3 }[door.kind];
}
function thingGone(crypt, thing, x, y) { // Preise tauchen erst auf, wenn das Zimmer geschafft ist. Was weggeräumt wurde, bleibt weg
  if (thing.part === "gruftkiste" && thing.prize && ["kampf", "raetsel", "mitte"].includes(crypt.rooms[thing.room].type)) return !cryptClear(crypt, crypt.rooms[thing.room]);
  return (thing.part === "schlacke" || thing.part === "erdwall") && taken.has(x + "," + y);
}
const stonesOf = (crypt, room) => den?.room === room && den.stones ? den.stones : cryptClear(crypt, room) ? room.goals : room.blocks; // wo die Schiebesteine gerade stehen
const refreshList = list => { for (const [x, y] of list) refreshTile(x, y); flow.ready = false; };
function repaintRoom(crypt, room) { for (let y = room.y0 - 2; y <= room.y1 + 2; y++) for (let x = room.x0 - 1; x <= room.x1 + 1; x++) forgetMap(crypt.left + x, crypt.top + y); }

// EIN ZIMMER BETRETEN
const ROOM_LINES = { fallen: "Pass auf, wo du hintrittst.", sperre: { water: "Alles unter Wasser. Zu tief zum Waten.", pit: "Hier ist kein Boden. Oder man sieht ihn nur nicht.", schlacke: "Bis zur Decke voll mit Schlacke.", erdwall: "Alles zugeschüttet." } };
const RIDDLE_HINTS = { schalen: "Zündest du eine Schale an, gehen die daneben mit an. Oder aus.", glocken: "Hör zu, in welcher Reihenfolge die Glocken läuten. Dann bist du dran.", kacheln: "Geh über alle Platten, aber über jede nur ein einziges Mal.", steine: "Lauf gegen die Steine, dann rutschen sie. Verschoben? Geh raus und komm wieder rein." };
function enterRoom(crypt, room) {
  const log = logOf(crypt), first = !log.seen.includes(room.n), clear = cryptClear(crypt, room), old = den; den = { crypt, room, t: 0, shut: false, wave: 0, at: clock };
  if (old?.room.riddle === "steine") refreshList(crypt.rooms.filter(one => one === old.room).flatMap(one => [...(old.stones ?? []), ...one.blocks, ...one.goals])); if (old?.shut) refreshList(old.room.doors.flatMap(door => door.tiles));
  for (const foe of foes) if (foe.den !== undefined && foe.den !== room.n && !foe.boss && heroFrom(foe) > 120) foe.gone = true;
  if (room.riddle && !clear) {
    if (room.riddle === "schalen") den.lit = [...room.start]; if (room.riddle === "glocken") Object.assign(den, { step: 0, show: clock + 50, rung: [0, 0, 0, 0], wrong: 0 }); if (room.riddle === "kacheln") den.done = []; if (room.riddle === "steine") { den.stones = room.blocks.map(spot => [...spot]); refreshList([...room.blocks, ...room.goals]); }
    hint("raetsel" + room.riddle, RIDDLE_HINTS[room.riddle], 6000);
  }
  if (first) {
    log.seen.push(room.n); repaintRoom(crypt, room); for (let y = room.y0 - 2; y <= room.y1 + 1; y += 4) for (let x = room.x0 - 1; x <= room.x1 + 1; x += 4) uncover(Math.floor((crypt.left + x) / CHUNK), Math.floor((crypt.top + y) / CHUNK));
    if (room.type !== "eingang") sound("ignite", null, 0.7); if (room.type === "sperre") announce(ROOM_LINES.sperre[crypt.theme.deep ?? crypt.theme.plug], 3200); if (room.type === "geheim") { sound("solve"); announce("Den Raum hat lange keiner gefunden.", 2800); } save();
  }
  if (!clear && !["kampf", "mitte", "boss"].includes(room.type) && room.guards.length && !foes.some(foe => foe.den === room.n && !foe.gone)) for (const type of room.guards) denFoe(type);
}
function denSpot(least = 58) { // freier Boden in diesem Zimmer, nicht direkt vor deiner Nase
  const { crypt, room } = den; let best = null;
  for (let n = 0; n < 50; n++) { const x = crypt.left + room.x0 + 1 + Math.floor(Math.random() * (room.x1 - room.x0 - 1)), y = crypt.top + room.y0 + 1 + Math.floor(Math.random() * (room.y1 - room.y0 - 1)); if (isSolid(x, y) || tileAt(x, y).part) continue; const spot = [x * TILE + 8, y * TILE + 9], far = heroFrom({ x: spot[0], y: spot[1] }); if (far >= least) return spot; if (!best || far > best[2]) best = [...spot, far]; }
  return best ?? [room.mid[0] * TILE + 8, room.mid[1] * TILE + 25];
}
function denFoe(type, more) { const { level } = den.crypt, foe = spawnFoe(type, ...denSpot(), { level, hunt: true, state: FOES[type].still ? "still" : "rise", ...more }); foe.den = den.room.n; return foe; }
const denAlive = () => foes.filter(foe => !foe.gone && !foe.phantom && foe.den === den.room.n);
function shutDoors(shut) { den.shut = shut; refreshList(den.room.doors.flatMap(door => door.tiles)); for (const door of den.room.doors) forgetMap(...door.tiles[0]); sound(shut ? "trap" : "release"); sound(shut ? "thud" : "chain", null, 0.7); if (shut) shakeScreen(5); }
function roomDone() { // geschafft: Türen auf, Truhe da
  const { crypt, room } = den, log = logOf(crypt); if (cryptClear(crypt, room)) return; log.clear.push(room.n); if (den.shut) shutDoors(false);
  const [x, y] = room.mid; if (room.prize && room.type !== "boss") { refreshTile(x, y); flow.ready = false; sound("solve"); burst(x * TILE + 8, y * TILE + 8, 8, ["#fff0c0", crypt.theme.tone, "#8c8c9c"], 26, 1.4); rings.push({ x: x * TILE + 8, y: y * TILE + 8, t: 0, size: 44, life: 30, slow: true, tint: crypt.theme.glow.join(", ") }); const [hx, hy] = feet(); if (Math.floor(hx / TILE) === x && Math.floor(hy / TILE) === y) hero.y += TILE; } else sound("quiet");
  repaintRoom(crypt, room); save();
}
function startFight() { // alle Türen zu, und dann steht jemand auf
  const { crypt, room } = den, { theme, level } = crypt; den.wave = 1; shutDoors(true);
  if (room.type === "boss") { startCryptBoss(crypt, room); return; }
  if (room.type === "mitte") { const [type, name] = theme.elite, foe = makeChief(denFoe(type), name); foe.hp = foe.max *= 1.5; foe.pack = null; announce(`${name}. Der hat hier wohl das Sagen.`, 3200); if (level > 1) denFoe(pickWeighted(theme.foes)); return; }
  for (const type of room.guards) denFoe(type);
}
function updateFight() {
  if (cryptClear(den.crypt, den.room)) return; const { crypt, room } = den, [fx, fy] = feet(), fight = ["kampf", "mitte", "boss"].includes(room.type);
  if (!den.wave) { if (fight ? withinRoom(crypt, room, Math.floor(fx / TILE), Math.floor(fy / TILE), room.type === "boss" ? 2 : 1) : room.guards.length && den.t > 60) fight ? startFight() : den.wave = 9; return; }
  if (clock % 20) return; const alive = denAlive();
  for (const foe of alive) if (!foe.boss && foe.state !== "rise" && !withinRoom(crypt, room, Math.floor(foe.x / TILE), Math.floor(foe.y / TILE)) && den.shut) { const [x, y] = denSpot(40); Object.assign(foe, { x, y, vx: 0, vy: 0 }); } // keiner drückt sich
  if (alive.length || room.type === "boss") return;
  if (room.type === "kampf" && room.tier > 1 && den.wave === 1) { den.wave = 2; sound("rise", null, 1.3); denFoe(pickOne(crypt.theme.tough)); for (let i = 0; i < crypt.level; i++) denFoe(pickWeighted(crypt.theme.foes)); return; }
  roomDone();
}

// TÜREN UND SCHLÜSSEL
const LOCKED = ["Abgeschlossen. Der Schlüssel liegt irgendwo hier unten.", "Das Gitter geht erst wieder hoch, wenn hier Ruhe ist.", "Im Maul vom Schädel ist ein Schlüsselloch. Dein kleiner Schlüssel wackelt nur darin.", "Die Steine sitzen locker, und dahinter zieht es. Mit einem Knallschädel geht das bestimmt auf."];
function openDoor(x, y) {
  const crypt = inside, door = crypt.doorAt.get(x + "," + y), look = doorLook(crypt, door), log = logOf(crypt); if (look < 0) return;
  if (look === 3 && gearOf() === "faust") { blastDoor(x, y); return; }
  if (look === 0 && log.keys > 0) log.keys--; else if (!(look === 2 && log.big)) { sound(look === 1 ? "chain" : "wallhit", null, 0.6); toast(LOCKED[look] + (look === 1 && door.kind === "zu" && !log.boss ? " Dahinter klopft etwas, ganz ruhig." : ""), 2600); return; }
  freeDoor(crypt, door); sound("chain"); sound("door"); shakeScreen(3); save();
}
function freeDoor(crypt, door) { logOf(crypt).open.push(door.n); refreshList(door.tiles); for (const tile of door.tiles) { forgetMap(...tile); burst(tile[0] * TILE + 8, tile[1] * TILE + 8, 6, ["#b4b4c6", "#8c8c9c", "#64647a"], 8, 1); } }
function blastDoor(x, y) { const crypt = inside, door = crypt?.crypt && crypt.doorAt.get(x + "," + y); if (!door || doorLook(crypt, door) !== 3) return; freeDoor(crypt, door); sound("break"); shakeScreen(6); announce("Dahinter geht es weiter!", 2400); save(); }
let doorPress = 0;
STEPS.push(input => { // gegen eine Tür laufen reicht, wenn der Schlüssel da ist. Gegen einen Schiebestein auch
  if (!inside?.crypt || vitals.dead || travel || panel) { doorPress = 0; return; } const [fx, fy] = feet(), x = Math.floor(fx / TILE) + Math.sign(input.x), y = Math.floor(fy / TILE) + Math.sign(input.y), one = !!input.x !== !!input.y;
  if (!one || hero.dir !== (input.x > 0 ? "right" : input.x < 0 ? "left" : input.y > 0 ? "down" : "up")) { doorPress = 0; return; } const door = inside.doorAt.get(x + "," + y), look = door ? doorLook(inside, door) : -1, log = logOf(inside);
  if ((look === 0 && log.keys) || (look === 2 && log.big)) { if (++doorPress > 9) { doorPress = 0; openDoor(x, y); } return; }
  if (tileAt(x, y).part === "schiebestein") { if (++doorPress > 13) { doorPress = 0; pushStone(x, y, Math.sign(input.x), Math.sign(input.y)); } return; } doorPress = 0;
});

// TRUHEN
HELP["Unter der Erde"] = [
  ["Verliese", "Unter dem Turm im Moor, dem Mausoleum auf dem Friedhof, dem Meiler im Aschewald und der Kirche im Dorf geht es tief runter. Jedes Verlies hat ein Dutzend Zimmer, und jedes sieht anders aus.", "Kleine Schlüssel öffnen Türen mit goldenem Schloss, aber nur unten im selben Verlies. Für die Tür mit dem Schädel brauchst du den Schädelschlüssel. Fällt hinter dir ein Gitter runter, musst du erst aufräumen."],
  ["Fallen", "Stacheln klicken, bevor sie kommen. Sägeblätter fahren immer dieselbe Schiene. Steinerne Gesichter machen kurz die Augen auf, bevor sie spucken. Mit einer Rolle kommst du überall durch, wenn du den Moment erwischst."],
  ["Rätselzimmer", "Schalen: Jede steckt ihre Nachbarn an, oder löscht sie. Glocken: erst zuhören, dann nachläuten. Dunkle Platten: über alle laufen, über jede nur einmal. Steine mit Gesicht: dagegenlaufen, bis jeder auf einer Platte steht. Hast du dich verrannt, geh raus und wieder rein."],
  ["Werkzeuge", "In jedem Verlies liegt eins, und du brauchst es, um dort weiterzukommen. Die Frosthand macht Eis, das Totenlicht zeigt Unsichtbares, die Eisenfaust räumt Schlacke und Felsen weg, und die Grabschaufel gräbt.", "Leg sie in den Gürtel und wähl sie aus, dann gehört ihnen die große Taste."],
  ["Die vier Hausherren", "Ganz unten wohnt einer, dem normale Schläge fast nichts ausmachen. Benutz das Werkzeug, das du in seinem Verlies gefunden hast, und pass den richtigen Moment ab. Danach hast du ein paar Sekunden, in denen alles wehtut."],
  ["Verstecke", "Mit den Werkzeugen kommst du auch oben im Wald an neue Sachen: Truhen in einem Ring aus Feuer, Felsen mit einem Handabdruck, frische Grabhügel und Stellen, an denen es ohne Grund glitzert.", "Manchmal liegt ein Herzsplitter dabei. Vier davon sind ein ganzes Herz."],
];
LOOT.gruft = { rolls: 6, items: [["barren", 2, 4, 5], ["kristall", 1, 3, 4], ["zahn", 5, 11, 4], ["verband", 1, 3, 4], ["erz", 4, 8, 2], ["knallschaedel", 1, 2, 3], ["knochenpfeil", 6, 12, 2]] };
LOOT.herzkammer = { rolls: 9, items: [["barren", 4, 7, 5], ["kristall", 3, 5, 4], ["zahn", 12, 25, 4], ["funke", 5, 9, 3], ["eibenpfeil", 8, 14, 2]] };
function holdUp(image, text, time = 3200) { prize = { image, t: 0 }; sound("solve"); announce(text, time); }
function openCryptChest(x, y) {
  const crypt = inside, log = logOf(crypt), thing = thingOf(x, y), key = x + "," + y, { tool } = crypt.theme;
  if (taken.has(key)) { if (thing.prize === "werkzeug" && !countItem(tool)) { give(tool, 1); holdUp(images[tool], `Ganz unten liegt noch eine: ${ITEMS[tool].name}.`); save(); return; } toast(pickOne(["Leer. Und staubig.", "Nichts mehr drin.", "Der Boden ist mit Zeitung ausgelegt."]), 1800); return; }
  taken.add(key); refreshTile(x, y); forgetMap(x, y); sound("chest"); burst(x * TILE + 8, y * TILE + 8, 10, ["#ffd866", crypt.theme.tone], 12, 0.9);
  if (thing.prize === "schluessel") { log.keys++; holdUp(cryptIcon("klein"), "Ein kleiner Schlüssel. Er passt zu einer der Türen hier unten."); }
  else if (thing.prize === "kopf") { log.big = true; holdUp(cryptIcon("kopf"), "Der Schädelschlüssel! Damit geht die Tür mit dem Schädel auf.", 4000); }
  else if (thing.prize === "werkzeug") { log.tool = true; give(tool, 1); holdUp(images[tool], `${ITEMS[tool].name}! ${GEARS[ITEMS[tool].gear].news}`, 6500); hint("gear" + ITEMS[tool].gear, GEARS[ITEMS[tool].gear].hint, 7000); }
  else { const rich = thing.prize === "herz"; if (rich) { newHeart(); holdUp(images.hueterherz, "Ein Hüterherz, und es schlägt noch.", 3600); } for (const [id, count] of rollLoot(rich ? "herzkammer" : "gruft", crypt.level)) dropItem(id, count, x * TILE + 8, y * TILE + 18, { vx: (Math.random() - 0.5) * 1.4, vy: 0.6 }); if (thing.prize === "beute" || inside.rooms[thing.room].type === "geheim") dropItem("herzsplitter", 1, x * TILE + 8, y * TILE + 18, { vy: 0.8 }); }
  save();
}
const cryptIcons = {}; // Schlüssel sind keine Sachen für den Rucksack, sie bleiben im Verlies
function cryptIcon(id) {
  return cryptIcons[id] ??= id === "klein" ? toImage(icon16(p => { ball(p, 5, 5, 3.6, 3.6, ["z", "Z", "f"], 0); p.rect(4, 4, 2, 2, "."); p.line(8, 8, 13, 13, "Z"); p.line(7, 8, 12, 13, "z"); p.rect(12, 10, 2, 2, "Z"); p.rect(10, 13, 2, 2, "f"); })) : toImage(icon16(p => { skullOn(p, 6, 5, 0.75); p.put(4, 5, "r"); p.put(8, 5, "r"); p.line(8, 10, 13, 14, "e"); p.line(7, 10, 12, 15, "w"); p.rect(13, 11, 2, 2, "E"); p.rect(10, 13, 2, 2, "E"); }));
}
function cryptStatus() { if (!inside?.crypt) return null; const { keys, big } = logOf(inside); return keys || big ? { keys, big } : null; }
OVER_PAINTERS.push(() => { // die Figur hält ihren Fund hoch
  if (!prize) return; const t = prize.t, x = Math.round(hero.x) + 8 - camera.x, y = Math.round(hero.y) - 9 - Math.min(9, t) - camera.y; ctx.globalAlpha = Math.min(1, (96 - t) / 20); ctx.fillStyle = "rgba(255, 216, 102, 0.32)";
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + t / 40; for (let r = 11; r < 17 + Math.sin(t / 6 + i * 2) * 4; r += 2) ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2); } ctx.drawImage(prize.image, x - 8, y - 8); ctx.globalAlpha = 1;
});

// FALLEN: Stacheln, Sägeblätter, spuckende Gesichter
const bladeSpot = ({ x0, y0 }, { left, top }, { down, at, span, time, phase }) => { const n = 10 + span * (0.5 - 0.5 * Math.cos((clock + phase) / time * 6.2832)), x = (left + x0) * TILE, y = (top + y0) * TILE; return down ? [x + at, y + n] : [x + n, y + at]; };
const SPIT_TIME = 150, SPIT_WARN = 26, spitBeat = phase => loop(clock + phase, SPIT_TIME);
function updateCryptTraps(crypt, room) {
  const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE), { level } = crypt;
  if (!vitals.dead && !roll && tileAt(x, y).part === "stachel" && spikesUp(x, y) === 2) hurtHero(1.3 * LEVEL_POWER[level], x * TILE + 8, y * TILE + 8, { pierce: true, push: 3, cause: "Stacheln im Boden" });
  if (clock % 160 === 0 || clock % 4 === 0) for (const group of crypt.spikes) if (Math.abs(group.x - fx) < 200 && Math.abs(group.y - fy) < 200) { const t = loop(clock + group.phase, SPIKE_TIME); if (t >= SPIKE_WARN && t < SPIKE_WARN + 4) sound("klick", group, 0.5); else if (t >= SPIKE_UP && t < SPIKE_UP + 4) sound("trap", group, 0.6); }
  for (const blade of room.blades) {
    const [bx, by] = bladeSpot(room, crypt, blade), n = loop(clock + blade.phase, blade.time); if (n === 0 || n === blade.time >> 1) sound("scratch", { x: bx, y: by }, 0.4);
    if (!vitals.dead && !roll && Math.hypot(bx - fx, (by - fy) * 1.1) < 12) hurtHero(1.7 * LEVEL_POWER[level], bx, by, { pierce: true, push: 4.5, cause: "Ein Sägeblatt" });
    for (const foe of foes) if (!foe.gone && !foe.boss && !foe.kind.flies && !foe.kind.ghostly && clock > (foe.pricked ?? 0) && Math.hypot(bx - foe.x, by - foe.y) < foe.r + 7) { foe.pricked = clock + 60; foe.hurt(5 * LEVEL_HP[level], (foe.x - bx) / 5, (foe.y - by) / 5, {}); }
  }
  for (const { x: sx, y: sy, phase } of room.spouts) { const t = spitBeat(phase); if (t === SPIT_TIME - SPIT_WARN) sound("ventwarn", { x: sx * TILE + 8, y: sy * TILE + 8 }, 0.5); if (t === SPIT_TIME - 1) castBolt({ x: sx * TILE + 8, y: sy * TILE + 8, r: 8, level, power: 1.5 * LEVEL_POWER[level], kind: { name: "Ein Gesicht in der Wand", tall: 10 } }, sx * TILE + 8, (sy + 1) * TILE + 1, Math.PI / 2, { speed: 2.3, kind: "crypt", power: 1.5 * LEVEL_POWER[level], life: 75 }); }
}
const sawImages = []; // vier Bilder einer Umdrehung
function sawImage(n) { return sawImages[n] ??= (() => { const p = new Painter(24, 24, 81); for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const far = Math.hypot(i, j), a = Math.atan2(j, i) + n * 0.131, tooth = 8 + ((a / 0.524 % 1 + 1) % 1) * 2.6; if (far < tooth) p.put(12 + i, 12 + j, far < 2 ? "k" : far < 3.4 ? "8" : i + j < -5 ? "w" : i + j < 2 ? "J" : (i + j) % 5 === 0 ? "9" : "q"); } return toImage(p.outline().rows); })(); }
GROUND_PAINTERS.push(() => { // Schienen im Boden
  if (!inside?.crypt) return; for (const room of inside.rooms) for (const { down, at } of room.blades) { const x = (inside.left + room.x0) * TILE - camera.x + (down ? at : 4), y = (inside.top + room.y0) * TILE - camera.y + (down ? 4 : at); if (x > viewW || y > viewH || x < -170 || y < -170) continue; ctx.fillStyle = "rgba(8, 6, 16, 0.7)"; ctx.fillRect(x - (down ? 1 : 0), y - (down ? 0 : 1), down ? 3 : 152, down ? 152 : 3); ctx.fillStyle = "rgba(180, 180, 198, 0.25)"; ctx.fillRect(x + (down ? 2 : 0), y + (down ? 0 : 2), down ? 1 : 152, down ? 152 : 1); }
});
ROW_PAINTERS.push(() => {
  if (!inside?.crypt) return;
  for (const room of inside.rooms) for (const blade of room.blades) { const [x, y] = bladeSpot(room, inside, blade); if (Math.abs(x - hero.x) > viewW || Math.abs(y - hero.y) > viewH) continue; inRow(y + 3, () => { const px = Math.round(x - camera.x), py = Math.round(y - camera.y); ctx.fillStyle = COLORS._; ctx.fillRect(px - 9, py + 5, 18, 4); ctx.drawImage(sawImage(clock >> 1 & 3), px - 12, py - 15); }); addLight("gleam", x, y); }
  if (den?.slide) { const { x, y, dx, dy, t } = den.slide, image = ruinImage("schiebestein", inside.kind, 0), px = (x - dx * (1 - t / 14)) * TILE + 8, py = (y - dy * (1 - t / 14)) * TILE; inRow(py + 12, () => ctx.drawImage(image, Math.round(px) - (image.width >> 1) - camera.x, Math.round(py) + TILE - image.height + 2 - camera.y)); }
});

// RÄTSEL
function touchBowl(x, y) { // zündet an oder löscht, und die Nachbarn gleich mit
  const { i, room } = thingOf(x, y); if (den?.room.n !== room || cryptClear(inside, den.room)) { toast("Die brennen alle. Warm wird einem davon nicht.", 1800); return; }
  for (const j of [i - 1, i, i + 1]) if (j in den.lit) { den.lit[j] ^= 1; const [bx, by] = den.room.spots[j]; burst(bx * TILE + 8, by * TILE, 10, den.lit[j] ? [inside.theme.tone, "#fff0c0"] : ["#4a4656", "#706c7a"], 8, 0.7); } sound(den.lit[i] ? "ignite" : "hiss"); if (den.lit.every(Boolean)) roomDone();
}
function ringBell(x, y) {
  const { i, room } = thingOf(x, y); sound("glocke", { x: x * TILE, y: y * TILE }, 0.35); sound("ton" + i); if (den?.room.n !== room) return; if (den.rung) den.rung[i] = clock; if (cryptClear(inside, den.room)) return; const { code } = den.room; if (clock < den.show + code.length * 34 && clock > den.show) { den.show = clock + 90; den.step = 0; return; }
  if (code[den.step] === i) { den.show = clock + 420; if (++den.step === code.length) roomDone(); return; }
  den.step = 0; den.show = clock + 100; sound("wrong"); shakeScreen(3); if (++den.wrong % 2 === 0) { denFoe(pickWeighted(inside.theme.foes)); toast("Das war falsch, und jetzt ist einer wach geworden.", 2400); }
}
const bellSwing = i => den?.rung && clock - den.rung[i] < 26 ? 1 + ((clock - den.rung[i]) >> 3 & 1) : 0;
function pushStone(x, y, dx, dy) {
  const { room, stones } = den ?? {}; if (!stones || den.slide || cryptClear(inside, room)) return; const one = stones.find(spot => spot[0] === x && spot[1] === y), tx = x + dx, ty = y + dy; if (!one) return;
  if (!withinRoom(inside, room, tx, ty) || isSolid(tx, ty) || foes.some(foe => !foe.gone && Math.floor(foe.x / TILE) === tx && Math.floor(foe.y / TILE) === ty)) { sound("wallhit", null, 0.3); return; }
  one[0] = tx; one[1] = ty; den.slide = { x: tx, y: ty, dx, dy, t: 0 }; refreshList([[x, y], [tx, ty]]); sound("stone"); makeNoise(4);
}
function updateRiddle(crypt, room) {
  if (cryptClear(crypt, room)) return; const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE);
  if (den.slide && ++den.slide.t >= 14) { const { x: sx, y: sy } = den.slide; den.slide = null; refreshTile(sx, sy); const home = room.goals.some(([gx, gy]) => gx === sx && gy === sy); if (home) { sound("lever"); burst(sx * TILE + 8, sy * TILE + 12, 2, [crypt.theme.tone, "#fff0c0"], 8, 0.7); } if (room.goals.every(([gx, gy]) => den.stones.some(([i, j]) => i === gx && j === gy))) roomDone(); }
  if (room.riddle === "glocken") { const t = clock - den.show, n = Math.floor(t / 34); if (t >= 0 && t % 34 === 0 && n < room.code.length) { den.rung[room.code[n]] = clock; const [bx, by] = room.spots[room.code[n]]; sound("ton" + room.code[n], { x: bx * TILE + 8, y: by * TILE + 8 }, 0.8); } if (n > room.code.length + 7) { den.show = clock + 30; den.step = 0; } }
  if (room.riddle === "kacheln") {
    const i = room.path.findIndex(([px, py]) => px === x && py === y), mid = Math.abs(loop(fx, TILE) - 8) < 6 && Math.abs(loop(fy, TILE) - 8) < 6; if (i < 0) { if (den.done.length && den.done.length < room.path.length) { den.done = []; den.last = -1; sound("wrong", null, 0.6); } return; }
    if (!mid || i === den.last) return; if (den.done.includes(i)) { den.done = [i]; den.last = i; sound("wrong"); shakeScreen(2); return; } den.last = i; den.done.push(i); sound("ton" + den.done.length % 4, null, 0.6); if (den.done.length === room.path.length) roomDone();
  }
}

// DINGE, die unten herumstehen
const doorPick = (x, y) => { const door = inside?.crypt && inside.doorAt.get(x + "," + y); return door ? Math.max(0, doorLook(inside, door)) : 0; };
const lampOn = (x, y) => inside?.crypt && logOf(inside).seen.includes(thingOf(x, y)?.room), wandLight = (x, y) => inside?.crypt && lampOn(x, y) ? "wand" + inside.land.kind : null, riddleLook = (x, y, run) => { const thing = thingOf(x, y), room = thing && inside.rooms[thing.room]; return !room ? 0 : run(thing.i, room, cryptClear(inside, room), den?.room === room); };
const bowlLit = (i, room, clear, here) => clear || (here && den.lit ? den.lit[i] : room.start[i]);
RUIN_ART.nichts = () => [["."]];
Object.assign(RUIN_PARTS, {
  grufttor: piece("grufttor", { wide: 2, pick: doorPick, act: openDoor, icon: "tuer", blast: blastDoor }), seitentorOben: piece("nichts", { act: openDoor, icon: "tuer", blast: blastDoor }),
  seitentor: piece("seitentor", { pick: doorPick, act: openDoor, icon: "tuer", blast: blastDoor }), aufgang: piece("aufgang", { light: "gleam" }),
  gruftkiste: piece("gruftkiste", { pick: (x, y) => (thingOf(x, y)?.prize ? 2 : 0) + (taken.has(x + "," + y) ? 1 : 0), act: openCryptChest, light: (x, y) => taken.has(x + "," + y) ? null : "gleam" }),
  wandlicht: piece("wandlicht", { lift: 5, pick: (x, y) => lampOn(x, y) ? 1 + loop((clock >> 3) + x, 3) : 0, light: wandLight }), speier: piece("speier", { lift: 4, pick: (x, y) => { const spout = den?.room.spouts.find(one => one.x === x && one.y === y); return spout && spitBeat(spout.phase) > SPIT_TIME - SPIT_WARN ? 1 : 0; } }),
  schlacke: piece("schlacke", { variants: 6, use: ["Noch warm, und schwer wie ein Amboss. Mit bloßen Händen geht da nichts.", "Der Brocken lacht dich aus. Vielleicht war es auch nur der Ofen."] }), erdwall: piece("erdwall", { variants: 8, use: ["Festgetretene Erde. Dafür bräuchte man eine richtige Schaufel.", "Aus der Erde guckt ein kleiner Finger. Er zeigt nach oben."] }),
  schale: piece("schale", { act: touchBowl, icon: "fackel", pick: (x, y) => riddleLook(x, y, (...all) => bowlLit(...all) ? 1 + loop((clock >> 3) + x, 3) : 0), light: (x, y) => riddleLook(x, y, bowlLit) ? "wand" + inside.land.kind : null }),
  gruftglocke: piece("gruftglocke", { act: ringBell, pick: (x, y) => riddleLook(x, y, (i, room, clear, here) => i * 3 + (here ? bellSwing(i) : 0)) }),
  trittplatte: { inner: true, flat: true, art: "gruftplatte", pick: (x, y) => riddleLook(x, y, (i, room, clear, here) => clear || (here && den.done?.includes(i)) ? 3 : 2) }, druckplatte: { inner: true, flat: true, art: "gruftplatte", pick: (x, y) => riddleLook(x, y, (i, room) => stonesOf(inside, room).some(([a, b]) => a === x && b === y) ? 1 : 0) },
  schiebestein: piece("schiebestein", { pick: (x, y) => { const room = inside?.crypt && cryptRoom(inside, x, y); return room?.goals?.some(([i, j]) => i === x && j === y) ? 1 : 0; }, use: ["Der Stein hat ein Gesicht und guckt gelangweilt. Lauf dagegen, dann rutscht er."] }), steinweg: piece("nichts", {}),
  inschrift: piece("tablet", { act: (x, y) => { sound("page"); toast(pickOne(inside.theme.motto), 4200); }, icon: "book" }),
  planleiche: piece("skeleton", { act: () => { const log = logOf(inside), crypt = inside; if (log.plan) { toast("Mehr hat er nicht in den Taschen. Nur ein Butterbrot, versteinert.", 2400); return; } log.plan = true; for (const room of crypt.rooms) { repaintRoom(crypt, room); for (let y = room.y0 - 2; y <= room.y1 + 1; y += 4) for (let x = room.x0 - 1; x <= room.x1 + 1; x += 4) uncover(Math.floor((crypt.left + x) / CHUNK), Math.floor((crypt.top + y) / CHUNK)); } sound("page"); announce("Er hält einen Plan von hier unten in der Hand. Auf der Karte siehst du jetzt alle Zimmer.", 4600); save(); }, icon: "hand" }),
});
for (const [land, { glow }] of Object.entries(CRYPTS)) { LIGHTS["wand" + land] = makeLight(74, [0, 0, 0], 0.93); LIGHTS["wand" + land + "Glow"] = makeLight(74, glow, 0.16); }
for (const [i, { glow, tone }] of Object.values(CRYPTS).entries()) Object.assign(RUIN_KINDS[CRYPT_KIND + i].colors, { "<": "#fffbe8", ">": tone, "^": `rgb(${glow.map(n => Math.round(n * 0.62)).join(",")})` });
BOLT_COLORS.crypt = ["#fffbe8", "#ffd866", "#c8323f"];

// LÄUFT IN JEDEM SCHRITT
STEPS.push(() => { if (prize && ++prize.t > 95) prize = null; if (inside?.crypt) updateCrypt(inside); else if (den) den = null; });
function updateCrypt(crypt) {
  const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE), room = cryptRoom(crypt, x, y); if (room && (den?.crypt !== crypt || den.room !== room) && withinRoom(crypt, room, x, y)) enterRoom(crypt, room);
  if (!den || den.crypt !== crypt) return; den.t++; if (vitals.dead) return; updateFight(); updateCryptTraps(crypt, den.room); if (den.room.riddle) updateRiddle(crypt, den.room);
}
const CRYPT_WARNING = { moor: "Hinter der Tür geht eine Treppe nach unten, und auf der dritten Stufe fängt das Wasser an.", friedhof: "Kerzenlicht, eine Treppe, eine Garderobe. An jedem Haken hängt ein Totenhemd in einer anderen Größe.", asche: "Unter der Luke ist eine Leiter. Es ist so heiß, dass die Sprossen kleben.", dorf: "Unter dem Altar ist ein Loch mit einer Leiter. Der Gesang kommt von da unten." };
function warnCrypt(way) { // beim ersten Mal wird gefragt
  if (way.asked) return false; const log = cryptLog.get("verlies" + way.crypt.id); if (log?.visits) { log.visits++; return false; }
  const crypt = cryptOf(way.crypt); sound("creak"); ask(crypt.plan.name, [CRYPT_WARNING[way.crypt.kind], "Da unten ist es hart. Ohne gute Rüstung, Verbände und etwas zu essen kommst du nicht weit. Und einer von denen passt auf die Tür auf."], ["Später", () => { wayPress = -70; }], ["Runtersteigen", () => { logOf(crypt).visits = 1; takeWay({ ...way, asked: true }); }]); return true;
}
