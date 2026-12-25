// BESUCH: Es klopft an der Tür, Puppen kommen näher, und der Wald vergisst nichts
let visit = null; // { guest, door: [x, y], out: [x, y], t, asked, knocks }
const doorOf = room => { // Tür des Raums und die Kachel davor
  if (!room) return null;
  if (room.hall) { const { hall, door } = room.hall; return hall ? null : { at: door, out: [door[0], door[1] - 1] }; } // in der Hütte: die Tür unten
  for (const key of room.walls) if (placed.get(key)?.id === "tuer") { const [x, y] = key.split(",").map(Number); for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) if (!room.tiles.has(`${x + dx},${y + dy}`) && !room.walls.has(`${x + dx},${y + dy}`) && !isSolid(x + dx, y + dy)) return { at: [x, y], out: [x + dx, y + dy] }; }
  return null;
};
const doorstep = () => [visit.out[0] * TILE + 8, visit.out[1] * TILE + 11];
const DIRECTIONS = ["Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten", "Norden", "Nordosten"];
const directionOf = (dx, dy) => DIRECTIONS[loop(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), 8)];
function rumour() { // erzählt von einer Ruine in der Nähe
  const [tx, ty] = inside ? outsideOf(inside.left, inside.top) : [hero.x / TILE, hero.y / TILE], list = ruinsAround(tx, ty, 2).map(ruin => { const dx = ruin.left + ruin.plan.rows[0].length / 2 - tx, dy = ruin.top + ruin.plan.rows.length / 2 - ty; return { ruin, dx, dy, far: Math.hypot(dx, dy) }; }).filter(({ far }) => far > 14).sort((a, b) => a.far - b.far);
  if (trader.here && Math.random() < 0.6) return `Im ${wayFrom(trader.here.x + 2, trader.here.y)} steht wieder der mit der Maske und verkauft Zeug.`;
  const giant = Math.random() < 0.25 && giantRumour(tx, ty); if (giant) return giant;
  const one = list[Math.floor(Math.random() * Math.min(4, list.length))];
  return one ? `Gut ${Math.round(one.far / 5) * 5} Schritte im ${directionOf(one.dx, one.dy)} steht noch was Altes. ${one.ruin.plan.name} heißt das.` : null;
}
// picture = was man durchs Fenster sieht. evil: 1 = will dir etwas tun. open/wait = was dann geschieht
const GUESTS = {
  wanderer: { weight: 3.2, look: "Ein Mann mit großem Rucksack und Laterne. Er tritt von einem Fuß auf den anderen, ihm ist kalt.",
    open() {
      const zone = zoneHere(), id = pickWeighted([["verband", 3], ["braten", 2], ["samen", 2], ["kohle", 2], ["fackel", 2], ["erz", 1.5], ["barren", 1]]), count = { fackel: 3, kohle: 3, samen: 2, verband: 2 }[id] ?? 1; giveAtDoor(HERE[id]?.[zone] ?? id, count); calmMind(8);
      const tale = rumour(); ask("Der Wanderer", ["Er wärmt sich kurz auf und lässt dir etwas da.", tale ? `„${tale} Aber nimm Licht mit.“` : "„Ist das kalt heute. Na ja, gestern auch schon.“"], ["Danke"]);
    },
    wait() { if (Math.random() < 0.45) { giveAtDoor("beere", 3); announce("Er ist weg, hat dir aber etwas vor die Tür gelegt.", 3400); } else announce("Er geht weiter. Eine Weile hörst du noch seine Töpfe klappern.", 2600); } },
  niemand: { weight: 2, look: "Da steht keiner. Auf der Scheibe ist ein Handabdruck, und der ist auf deiner Seite.",
    open() { shockMind(6); if (Math.random() < 0.5) { giveAtDoor(pickWeighted([["knochen", 3], ["fetzen", 2], ["ei", 1], ["mushroom", 2]]), 1); announce("Keiner da. Aber auf der Schwelle liegt etwas.", 3400); } else announce("Keiner da. Nasse Fußspuren führen bis zur Tür und nicht wieder weg.", 3600); },
    wait() { announce("Es klopft noch mal, diesmal am Schrank. Du hast gar keinen Schrank.", 4200); sound("knock", null, 0.5); shockMind(4); } },
  puppe: { weight: 1.8, look: "Auf dem Fensterbrett sitzt eine Puppe und schaut herein.",
    open() { addDoll(...visit.out, true); announce("Vor der Tür sitzt eine Puppe. Sonst ist da keiner.", 3400); shockMind(4); },
    wait() { addDoll(...visit.out, true); announce("Es hört auf. Unten an der Tür schabt noch etwas Kleines.", 3200); } },
  maske: { weight: 2.2, evil: 1, look: "Ein Mann mit großem Rucksack. Er lächelt breit. Breiter, als das eigentlich geht.",
    open() { const zone = zoneHere(), type = ["verlorener", "verlorener", "genaehter", "maskentraeger"][zone], foe = spawnFoe(type, ...doorstep(), { level: zone, state: "chase", hunt: true }); foe.cool = 34; if (loudScares()) showFace("frau"); else sound("scream"); shockMind(8); announce("Das war gar kein Wanderer!", 2200); },
    wait() { hammer(); } },
  kind: { weight: 1.6, look: "Ein kleines Mädchen im Nachthemd. Es winkt dir zu, obwohl es dich gar nicht sehen kann.",
    open() { const [x, y] = feet(); shades.push({ x: x + 14, y: y - 6, kind: 1, t: 30, gone: 0, life: 150 }); sound("giggle"); shockMind(12); announce("Sie läuft an dir vorbei ins Haus. Drinnen findest du sie nirgends.", 4400); horror.behind = null; for (const n of [1, 2, 3]) setTimeout(() => { if (!vitals.dead && heroRoom) sound("giggle", null, 0.4); }, n * 9000); },
    wait() { sound("sob", { x: visit.at[0] * TILE, y: visit.at[1] * TILE }, 1.4); announce("Sie weint eine ganze Weile. Dann kichert sie und läuft weg.", 3400); shockMind(3); } },
  du: { weight: 1.2, look: "Das bist du. Müde siehst du aus, und der Schal sitzt schief.",
    open() { const [x, y] = visit.out; if (inside) takeWay(wayAt(...inside.door)); blackout = clock + 120; sound("hiss"); if (!inside && !blocked(x * TILE, y * TILE)) { hero.x = x * TILE; hero.y = y * TILE; } shockMind(18); announce("Die Tür fällt zu, und du stehst draußen. Drinnen rückt jemand Stühle.", 4600); },
    wait() { murmur("ICH BIN ES DOCH", visit.at[0] * TILE + 8, visit.at[1] * TILE - 20); sound("knock", null, 0.6); announce("„Ich bin's doch nur!“, ruft es draußen. Das ist deine Stimme.", 3400); shockMind(6); } },
  hund: { weight: 1.6, evil: 1, fits: () => theDog()?.tame && heroFrom(theDog()) < 130, look: "Asche sitzt draußen und will rein. Nur liegt Asche hier neben dir.",
    open() { const zone = zoneHere(), type = zone > 1 ? "egelbrut" : "wurzling"; for (const n of [0, 1]) spawnFoe(type, doorstep()[0] + n * 10, doorstep()[1], { level: zone, state: "chase", hunt: true }).cool = 30 + n * 20; sound("dogGrowl"); announce("Das war gar nicht Asche!", 2600); shockMind(8); },
    wait() { sound("whine"); announce("Draußen winselt es genau wie Asche. Asche knurrt.", 3000); } },
  pflanzer: { weight: 1.4, evil: 1, fits: () => horror.stalks > 1 && !stalkerDead(), look: "Draußen ist alles schwarz. Dann blinzelt es.",
    open() { const [x, y] = doorstep(); stalker = { x, y, mode: "hunt", t: 0, alpha: 1, step: 0, lit: 0, dir: 1 }; stalkerCatches(); },
    wait() { sound("scratch", null, 1.2); announce("Es ritzt etwas in die Tür, ordentlich, Buchstabe für Buchstabe. Das wird dein Name.", 4200); shockMind(5); } },
};
function giveAtDoor(id, count) { const [x, y] = doorstep(); dropItem(id, count, x, y, { vy: 0.2 }); }
function hammer() { // wer böse ist, klopft noch einmal härter und versucht es dann mit Gewalt
  const { at: [x, y] } = visit, thing = placed.get(x + "," + y); sound("knock", null, 1.5); shakeScreen(4); if (!thing) return;
  thing.hitAt = clock; hurtPart(x, y, Math.min(partStrength(thing) * 0.5, partStrength(thing) - (thing.hurt ?? 0) - 1), null); announce("Ein Schlag gegen die Tür, dann ist Ruhe.", 3000); shockMind(3);
}
const pickGuest = () => pickWeighted(Object.entries(GUESTS).filter(([id, guest]) => id !== horror.lastGuest && (guest.fits?.() ?? true)).map(([id, { weight, evil }]) => [id, horror.knocks < 1 ? id === "wanderer" ? 1 : 0 : weight * (evil && vitals.mind < 40 ? 1.4 : 1)])); // beim ersten Mal ist es ein Mensch
function startVisit(id = pickGuest()) {
  const door = doorOf(heroRoom); if (!door) return null;
  visit = { guest: id, ...door, t: 0, asked: false, knocks: 1 }; horror.knocks++; horror.lastGuest = id; knockDoor();
  const [x, y] = doorstep(); if (GUESTS[id].evil || id === "niemand") alarmDog(x, y, "Asche knurrt die Tür an."); startleHens();
  return visit;
}
function knockDoor(strength = 1.3) { const [x, y] = visit.at, thing = placed.get(x + "," + y); if (thing) thing.hitAt = clock; sound("knock", { x: x * TILE + 8, y: y * TILE + 8 }, strength); announce("Es klopft an der Tür.", 1800); }
function endVisit(how) { if (!visit) return; const guest = GUESTS[visit.guest]; if (panel === "ask") closePanel(); guest[how](); visit = null; horror.knockIn = MINUTE * (2.5 + Math.random() * 3); save(); }
function askVisit(looked = false) {
  if (!visit) return; // inzwischen ist niemand mehr da
  const window = windowOf(heroRoom), guest = GUESTS[visit.guest]; let view = null; visit.asked = true;
  if (looked) { view = guestImage(visit.guest); view.className = "picture"; if (visit.guest === "pflanzer" || visit.guest === "maske") shockMind(3); }
  ask(looked ? "Durch das Fenster" : "Es klopft an der Tür", looked ? [view, guest.look] : "Dabei wohnt hier weit und breit keiner.", ["Öffnen", () => endVisit("open")], !looked && (window?.id === "fenster" || heroRoom.hall) && ["Durchs Fenster sehen", () => askVisit(true)], ["Warten", () => endVisit("wait")]);
}
function updateVisit() {
  if (!visit) {
    if (!heroRoom || sleeping || fighting() || stalker || !doorOf(heroRoom)) return;
    if (--horror.knockIn <= 0) { if (panel || building || placing) horror.knockIn = 240; else startVisit(); }
    return;
  }
  visit.t++;
  if (!heroRoom && visit.t > 30 && !panel) { const [x, y] = doorstep(); if (heroFrom({ x, y }) < 60) endVisit("open"); else visit = null; return; } // du bist selbst hinausgegangen
  if (fighting()) { visit = null; return; }
  if (!visit.asked && visit.t > 80) { if (panel || building || placing) { if (visit.t % 260 === 0) knockDoor(1); if (visit.t > 900) endVisit("wait"); } else askVisit(); }
  else if (visit?.asked && panel !== "ask" && visit.t > 80) { if (visit.t % 300 === 0) { if (++visit.knocks > 3) endVisit("wait"); else { knockDoor(1.2); visit.asked = false; visit.t = 0; } } } // Fenster geschlossen, ohne zu antworten
}

// PUPPEN: Sie bewegen sich nur, wenn niemand hinsieht, und immer ein Stück näher ans Haus
const DOLL_WORDS = ["Sie guckt jetzt woanders hin als eben.", "Das Kleid ist frisch gewaschen.", "Hinten ist dein Name eingestickt, mit einem Fehler drin.", "Ein Auge fehlt. Das andere reicht ihr anscheinend."];
const dollImages = new Map();
const dollImage = ({ turn, smile }) => { const key = turn + (smile ? "s" : ""); if (!dollImages.has(key)) dollImages.set(key, toImage(paintDoll(turn, smile))); return dollImages.get(key); };
const dollFeet = ({ x, y }) => [x * TILE + 8, y * TILE + 12];
function homeRoom() { // der Raum, in dem du wohnst: mit deinem Bett, sonst der größte
  if (bed) { const [x, y] = bed.split(",").map(Number), room = roomAt(x, y); if (room) return room; }
  return [...rooms].sort((a, b) => b.tiles.size - a.tiles.size)[0] ?? null;
}
function addDoll(x, y, smile = false) { const doll = { x, y, turn: 0, smile, next: clock + 60 * (30 + Math.random() * 40), inside: false }; horror.dolls.push(doll); if (horror.dolls.length > 3) horror.dolls.shift(); save(); return doll; }
function updateDolls() {
  if (clock % 30) return;
  const room = homeRoom(), [hx, hy] = feet();
  if (clock > horror.nextDoll) {
    horror.nextDoll = clock + MINUTE * (9 + Math.random() * 6);
    const middle = room?.hall ? outsideOf(room.left, room.top).map(n => n * TILE) : room && [(room.left + room.right) * 8, (room.top + room.bottom) * 8];
    if (room && !inside && horror.dolls.length < 1 + Math.min(2, horror.dollRage ?? 0)) { const spot = freeSpot(...middle, 210, 270); if (spot) addDoll(Math.floor(spot[0] / TILE), Math.floor(spot[1] / TILE)); }
  }
  for (const doll of horror.dolls) {
    const [x, y] = dollFeet(doll), dx = hx - x, dy = hy - y, near = Math.hypot(dx, dy);
    if (!offScreen(x, y, 6)) { // im Bild rührt sie sich nicht, nur der Kopf dreht sich, wenn du wegsiehst
      if (!facing({ x, y }, 0.1) && near < 130) { const turn = Math.abs(dx) < 14 ? dy > 0 ? 0 : 3 : dx < 0 ? 1 : 2; if (turn !== doll.turn) { doll.turn = turn; if (near < 60) sound("scratch", { x, y }, 0.5); } }
      if (near < 70) hint("doll", "Da sitzt eine Puppe mitten im Wald, ganz sauber. Merk dir, wo.", 3600);
      continue;
    }
    if (clock < doll.next || !room) continue;
    doll.next = clock + 60 * (22 + Math.random() * 38);
    const door = doorOf(room), goal = room.hall ? outsideOf(room.left, room.top) : door ? door.out : [Math.round((room.left + room.right) / 2), room.bottom + 1], far = Math.hypot(goal[0] - doll.x, goal[1] - doll.y);
    if (doll.inside) continue;
    if (far < 1.6) { // sie ist angekommen. Ist niemand da, geht sie hinein
      doll.smile = true; if (heroRoom === room || Math.random() < 0.4) continue;
      const free = [...room.tiles].map(key => key.split(",").map(Number)).filter(([i, j]) => !tileAt(i, j).object && offScreen(i * TILE + 8, j * TILE + 12)), bedAt = bed?.split(",").map(Number); if (!free.length) continue;
      [doll.x, doll.y] = bedAt ? free.sort((a, b) => Math.hypot(a[0] - bedAt[0], a[1] - bedAt[1]) - Math.hypot(b[0] - bedAt[0], b[1] - bedAt[1]))[0] : free[Math.floor(Math.random() * free.length)]; doll.inside = true; doll.turn = 0;
    } else {
      const stride = Math.min(far, 2 + Math.random() * 2.5), a = Math.atan2(goal[1] - doll.y, goal[0] - doll.x), spot = [Math.round(doll.x + Math.cos(a) * stride), Math.round(doll.y + Math.sin(a) * stride)], free = openTile(...spot), at = [Math.floor(free[0] / TILE), Math.floor(free[1] / TILE)];
      if (Math.hypot(goal[0] - at[0], goal[1] - at[1]) < far && offScreen(...free, 6)) { [doll.x, doll.y] = at; if (far < 7) doll.smile = true; }
    }
    save();
  }
  if (slots.some(slot => slot?.id === "porzellan") && clock % 3600 < 30 && !panel) { // im Rucksack bleibt sie auch nicht liegen
    const from = slots.findIndex(slot => slot?.id === "porzellan"), to = Math.floor(Math.random() * SLOTS); if (to !== from) { [slots[from], slots[to]] = [slots[to], slots[from]]; inventoryChanged(); hint("dollMoves", "Die Puppe lag doch eben noch in einem anderen Fach.", 2600); }
  }
}
const dollNear = () => horror.dolls.find(doll => { const [x, y] = dollFeet(doll); return heroFrom({ x, y }) < 30; });
function dollAhead() { // Ziel der Aktionstaste
  const doll = dollNear(); if (!doll || !facing({ x: doll.x * TILE + 8, y: doll.y * TILE + 12 }, 0.2)) return null;
  return { x: doll.x, y: doll.y, left: doll.x, top: doll.y, wide: 1, high: 1, use: () => askDoll(doll), icon: "porzellan" };
}
const dollAt = (x, y) => { const doll = dollNear(); return doll && Math.abs(doll.x - x) < 1 && y <= doll.y && y >= doll.y - 1 ? doll : null; };
const fireNear = () => nearThing(thing => thing.id === "lagerfeuer", 60);
function askDoll(doll) {
  ask("Die Puppe", doll.inside ? "Sie sitzt in deinem Haus. Du warst das nicht." : DOLL_WORDS[Math.floor(Math.random() * DOLL_WORDS.length)], fireNear() && ["Ins Feuer werfen", () => { horror.dolls = horror.dolls.filter(one => one !== doll); dollBurns(); }], ["Mitnehmen", () => takeDoll(doll)], ["Zerschlagen", () => smashDoll(doll)], ["Sitzen lassen"]);
}
function takeDoll(doll) { if (addItem("porzellan")) { toast("Rucksack ist voll"); return; } horror.dolls = horror.dolls.filter(one => one !== doll); toast("Eingepackt. An einem Lagerfeuer wirst du sie los.", 2600); sound("pick"); inventoryChanged(); }
function smashDoll(doll) {
  const [x, y] = dollFeet(doll); horror.dolls = horror.dolls.filter(one => one !== doll); horror.dollRage = (horror.dollRage ?? 0) + 1; horror.nextDoll = Math.min(horror.nextDoll, clock + MINUTE * 6);
  burst(x, y, 6, ["#f0f2ee", "#c8d0d8", "#c8323f"], 18, 1.4); sound("shatter"); sound("giggle", { x, y }, 0.6); shockMind(5); toast("Kaputt. Im Kopf waren lauter Milchzähne.", 3000); if (Math.random() < 0.5) dropItem("knochen", 1, x, y); makeNoise(10); save();
}
function burnDoll() { // aus dem Inventar
  if (!fireNear()) { toast("Dafür brauchst du ein Lagerfeuer in der Nähe.", 2200); return; }
  takeItems("porzellan", 1); dollBurns(); inventoryChanged();
}
function dollBurns() {
  const fire = fireNear(), x = fire.x * TILE + 8, y = fire.y * TILE + 8; for (let i = 0; i < 22; i++) spark(x + (Math.random() - 0.5) * 12, y, 4 + Math.random() * 10);
  sound("fire", null, 1.4); sound("scream", null, 0.35); calmMind(40); horror.nextDoll = clock + MINUTE * 22; horror.dollRage = 0; toast("Das Porzellan springt. Danach schläft es sich besser.", 3600); save();
}
function nightmare() { // schläft man, während eine Puppe im Haus ist
  const doll = horror.dolls.find(one => one.inside) ?? horror.dolls.find(one => Math.hypot(one.x * TILE - hero.x, one.y * TILE - hero.y) < 110); if (!doll) return false;
  const [x, y] = bed.split(",").map(Number), spot = [[1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]].find(([dx, dy]) => !isSolid(x + dx, y + dy) && !(Math.floor((hero.x + 8) / TILE) === x + dx && Math.floor((hero.y + 11) / TILE) === y + dy)); if (spot) Object.assign(doll, { x: x + spot[0], y: y + spot[1], inside: true, smile: true, turn: 0 });
  shockMind(45); sound("giggle"); announce("Du wachst auf, weil dir eine Puppe auf der Brust sitzt.", 4400); return true;
}

// DER WALD RÄCHT SICH: Er zählt jeden gefällten Baum. Irgendwann stehen andere Bäume nicht mehr dort, wo sie standen.
let walkers = new Map(); // "x,y" → { kind, look, from, next }
let walkedOff = new Set(); // Plätze, die sie verlassen haben
const MAX_WALKERS = 9;
const packForest = () => [...walkers];
function wakeForest(list = []) { walkers = new Map(list); walkedOff = new Set([...walkers.values()].map(one => one.from)); }
function angerForest() { // ein Baum ist gefallen
  if (story.ending) return; // niemand zählt mehr mit
  horror.grudge++;
  if (horror.grudge === 10) { sound("root", null, 1.3); hint("grudge", "Es raschelt ringsum, dabei geht gar kein Wind. Vielleicht fällst du gerade zu viele Bäume.", 4200); }
  if (horror.grudge < horror.wrath) return;
  horror.wrath += 6; wakeTrees(walkers.size ? 1 : 2);
}
const calmForest = amount => { horror.grudge = Math.max(0, horror.grudge - amount); if (horror.grudge < 8) horror.wrath = 14; };
function wakeTrees(count) {
  const [hx, hy] = feet(), cx = Math.floor(hx / TILE), cy = Math.floor(hy / TILE); let woken = 0;
  for (let n = 0; n < 240 && woken < count && walkers.size < MAX_WALKERS; n++) {
    const a = Math.random() * 6.28, r = 9 + Math.random() * 11, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r), key = x + "," + y, tile = tileAt(x, y);
    if (!(tile.kind in TREES) || walkers.has(key) || !offScreen(x * TILE + 8, y * TILE, 16) || nearPlace(x, y)) continue;
    walkers.set(key, { kind: tile.kind, look: +tile.object.at(-1), from: key, next: clock + 60 * (2 + Math.random() * 5) }); walkedOff.add(key); woken++;
  }
  if (woken) { sound("root", null, 1.6); hint("walkers", "Stand der Baum da eben auch schon? Da läuft dir einer nach.", 4600); save(); }
}
function walkerFits(x, y, goal) { // dort darf ein Baum stehen: nie auf Türen, Wegen, im Haus oder direkt neben dir
  const tile = tileAt(x, y);
  if (tile.object !== null || tile.growing || tile.thing || tile.floor || tile.item || tile.ruin || tile.ground === "water" || walkers.has(x + "," + y) || heroFrom({ x: x * TILE + 8, y: y * TILE + 11 }) < 40 || laneDistance(x, y) < 4 || nearPlace(x, y) || roomAt(x, y)) return false;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const id = placed.get(`${x + i},${y + j}`)?.id; if (id === "tuer" || (Math.max(Math.abs(i), Math.abs(j)) < 2 && id && !THINGS[id].joins)) return false; }
  return true;
}
function updateForest() {
  if (horror.grudge && clock % (60 * 75) === 0) calmForest(1);
  if (!walkers.size || clock % 20) return;
  const room = homeRoom(), [hx, hy] = feet(), near = room && Math.hypot((room.left + room.right) * 8 - hx, (room.top + room.bottom) * 8 - hy) < 700, goal = near ? [(room.left + room.right) / 2, (room.top + room.bottom) / 2] : [hx / TILE, hy / TILE];
  for (const [key, walker] of [...walkers]) {
    if (clock < walker.next) continue;
    const [x, y] = key.split(",").map(Number), far = Math.hypot(goal[0] - x, goal[1] - y);
    walker.next = clock + 60 * (3 + Math.random() * 5);
    if (Math.hypot(x * TILE - hx, y * TILE - hy) > 640) continue; // schläft, solange du weit weg bist
    if (!offScreen(x * TILE + 8, y * TILE - 6, 14) || far < 2.4) { if (heroRoom && far < 7 && Math.random() < 0.3) sound("creak", { x: x * TILE, y: y * TILE }, 1.2); continue; }
    const options = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([i, j]) => Math.hypot(goal[0] - i, goal[1] - j) < far && offScreen(i * TILE + 8, j * TILE - 6, 14) && walkerFits(i, j)).sort((a, b) => Math.hypot(goal[0] - a[0], goal[1] - a[1]) - Math.hypot(goal[0] - b[0], goal[1] - b[1]));
    if (!options.length) continue;
    const [nx, ny] = options[0]; walkers.delete(key); walkers.set(nx + "," + ny, walker); damage.delete(key); refreshTile(x, y); refreshTile(nx, ny); flow.ready = false;
    if (Math.random() < 0.35) sound("root", { x: nx * TILE, y: ny * TILE }, 1); save();
  }
}
function fellWalker(key, x, y) { // er blutet, und manchmal war jemand darin
  const walker = walkers.get(key); if (!walker) return false;
  walkers.delete(key); walkedOff.delete(walker.from); damage.delete(key);
  if (walker.from !== key) { felled.set(walker.from, clock); refreshTile(...walker.from.split(",").map(Number)); } else felled.set(key, clock);
  refreshTile(x, y); burst(x * TILE + 8, y * TILE + 12, 12, ["#c8323f", "#8c1f34", "#581426"], 26, 1.3); sound("sob", { x: x * TILE, y: y * TILE }, 1.6); shockMind(4);
  dropItem(walker.kind + "holz", 2, x * TILE + 8, y * TILE + 12); dropItem(pickWeighted([["samen", 3], ["knochen", 3], ["fetzen", 2]]), 1, x * TILE + 8, y * TILE + 12);
  if (Math.random() < 0.35) { spawnFoe("wurzling", x * TILE + 8, y * TILE + 10, { level: zoneAt(depth(x, y)), state: "rise", hunt: true }); announce("Da kommt was aus dem Stumpf gekrochen!", 2200); } else hint("bleeds", "Aus dem Stamm kommt Blut statt Harz.", 3200);
  return true;
}
