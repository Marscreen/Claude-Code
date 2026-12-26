// GRUSEL: Licht und Verstand, Lärm, Gewitter, der Verfolger, Schreckmomente
const MINUTE = 60 * 60;
// Was davon gespeichert wird. Zeiten zählen in Spielschritten wie clock.
const freshHorror = () => ({ nextStalk: clock + MINUTE * 6, stalks: 0, nextStorm: clock + MINUTE * 7, nextScare: clock + MINUTE * 7, nextVisitor: clock + MINUTE * 5, knockIn: MINUTE * 2, knocks: 0, dolls: [], nextDoll: clock + MINUTE * 18, grudge: 0, wrath: 14 });
let horror = null; // entsteht in startWorld oder load
let murmurs = [], shades = [], flock = [];           // geflüsterte Wörter, Schatten am Rand, Krähen
let racket = 0, storm = null, bolt = null, stalker = null, blackout = 0, wet = false, face = null, screamer = null;
let nextMurmur = 0, nextShade = 0, nextPhantom = 0, nextBeat = 0;
function calmHorror() { murmurs = []; shades = []; flock = []; racket = 0; storm = bolt = stalker = screamer = visit = null; blackout = 0; wet = false; stepsBehind = null; hideFace(); } // nach Tod, Laden, neuer Welt

// Wie hell ist es hier? 0 = stockdunkel, 1 = direkt an der Flamme. own = auch das Licht in deiner Hand zählt
const CALM_LIGHT = { mushroom: 0.4, pilz: 0.6, blut: 0 }; // manches Licht beruhigt weniger, Blutkristalle gar nicht
function lightAt(x, y, own = true) {
  let best = 0;
  if (blackout > clock) return 0;
  for (const [kind, lx, ly] of lights) {
    if (kind === "hero" || (!own && kind.startsWith("held"))) continue;
    const share = (1 - Math.hypot(lx - x, ly - y) / (LIGHTS[kind].width / 2)) * (CALM_LIGHT[kind] ?? 1);
    if (share > best) best = share;
  }
  return best;
}
const zoneHere = () => zoneAt(depth(hero.x / TILE, hero.y / TILE));
const offScreen = (x, y, margin = 10) => x < camera.x - margin || x > camera.x + viewW + margin || y < camera.y - margin || y > camera.y + viewH + margin + 40;
const fighting = () => !!siege || !!wakeful() || foes.some(foe => !foe.gone && !foe.phantom && !["still", "sleep", "idle"].includes(foe.state) && heroFrom(foe) < 170);
const dread = () => vitals.dead ? 0 : Math.min(1, Math.max(0, (75 - vitals.mind) / 75) * 0.75 + (stalker ? 0.5 : 0) + rainNow() * 0.2 + (siege || wakeful() ? 0.25 : 0));
const alarmDog = (x, y, text) => { const dog = theDog(); if (dog?.tame && !vitals.dead && heroFrom(dog) < 220 && !(dog.warn > clock)) { warnDog(dog, x, y, text); sound("whine", dog); } };
const startleHens = () => { for (const hen of animals) if (hen.type === "huhn" && heroFrom(hen) < 260) hen.stare = clock + 200; };

// VERSTAND: sinkt im Dunkeln, erholt sich an jedem Licht, das irgendwo steht, und im eigenen Haus
const MIND_FALL = 100 / (MINUTE * 6.5), MIND_RISE = 100 / MINUTE;
const calmMind = amount => { vitals.mind = Math.min(100, vitals.mind + amount); }, shockMind = amount => { vitals.mind = Math.max(0, vitals.mind - amount * (scarred("kopf") ? 0.6 : 1)); showDread(); };
const WHISPERS = [["PSST", "HALLO?", "HIER DRÜBEN", "NA KOMM", "WARTE MAL", "BLEIB DOCH", "NICHT SO LAUT"], ["WAR DIE TÜR ZU?", "LICHT AUS", "DA STEHT EINER", "ZÄHL NOCH MAL NACH", "DU GEHST FALSCH", "DREH DICH UM"], ["NICHT DEINE SCHUHE", "HIER IST NOCH PLATZ", "TIEFER GRABEN", "DU SCHLÄFST NOCH", "MUND AUF", "DU WURZELST SCHON"]];
const madness = () => vitals.mind >= 70 ? 0 : vitals.mind >= 45 ? 1 : vitals.mind >= 25 ? 2 : 3; // 0 = klar, 3 = fast verloren
function updateMind() {
  const [x, y] = feet(), stage = madness();
  if (clock % 10 === 0) {
    const near = lightAt(x, y, false), held = lightAt(x, y), zone = zoneHere();
    let change = 0;
    if (inside && !heroRoom.lit) change = near > 0.1 ? MIND_RISE * 0.7 : held > 0.3 ? -MIND_FALL * 0.35 : -MIND_FALL * 1.9; // Keller und Höhlen zehren an dir
    else if (heroRoom?.lit) change = MIND_RISE * 1.5; else if (near > 0.1) change = MIND_RISE; else if (heroRoom) change = MIND_RISE * 0.15;
    else if (held > 0.3) change = stage > 1 ? MIND_RISE * 0.06 : 0; // Licht in der Hand hält den Verstand nur fest
    else if (clock > MINUTE * 2) change = -MIND_FALL * [1, 1.12, 1.25, 1.4][zone] * (1 + rainNow() * 0.4) * (stalker ? 1.6 : 1) * (countItem("porzellan") ? 1.5 : 1);
    if (kehrHere() && !near) change = Math.min(change, 0) - MIND_FALL * 0.8; // drüben hilft auch die Fackel in der Hand nicht ganz
    if (change < 0 && story.ending === "frei") change /= 2; if (change < 0 && scarred("kopf")) change /= 2; if (change < 0 && buffed("still")) change = 0;
    vitals.mind = Math.max(0, Math.min(100, vitals.mind + change * 10));
    if (clock % 30 === 0) showDread();
  }
  if (vitals.mind < 70) hint("mind", "Du hörst schon Stimmen. Im Dunkeln verlierst du langsam den Verstand. Bleib am Licht oder geh ins Haus.", 6500);
  const danger = vitals.life <= 3 || vitals.mind < 20 || (stalker?.mode === "hunt" && heroFrom(stalker) < 150);
  if (danger && clock > nextBeat) { nextBeat = clock + (vitals.life <= 3 || heroFrom(stalker ?? { x: 1e6, y: 0 }) < 80 ? 48 : 66); sound("heartbeat", null, 0.8); }
  if (vitals.mind <= 0 && clock % 540 === 0 && vitals.life > 2) { vitals.life = Math.max(2, vitals.life - 1); vitals.hurtAt = clock; sound("breath"); announce("Dir brummt der Schädel vor lauter Stimmen. Du brauchst Licht!", 2600); horror.nextStalk = Math.min(horror.nextStalk, clock + 600); }
  if (!stage || heroRoom?.lit) return;
  if (clock > nextMurmur) { // Flüstern, dazu ein Wort zwischen den Bäumen
    nextMurmur = clock + 60 * (5 + vitals.mind / 6 + Math.random() * 9);
    const a = Math.random() * 6.28, r = 40 + Math.random() * 36, spot = { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r - 10 }, words = WHISPERS[Math.floor(Math.random() * stage)];
    sound("whisper", spot, 1 + stage * 0.3); murmur(theDog()?.tame && Math.random() < 0.05 ? "ASCHE WEISS ES" : words[Math.floor(Math.random() * words.length)], spot.x, spot.y);
    if (stage > 1 && Math.random() < 0.3) chasingSteps();
  }
  if (stage > 1 && clock > nextShade) { nextShade = clock + 60 * (6 + Math.random() * 12); addShade(); }
  if (stage > 2 && clock > nextPhantom) { nextPhantom = clock + 60 * (14 + Math.random() * 16); if (foes.length < 3 && !fighting()) addPhantom(); }
}
const murmur = (text, x, y) => { murmurs.push({ text, x, y, t: 0 }); };
let stepsBehind = null; // Schritte, die näher kommen, ohne dass jemand da ist
function chasingSteps() { stepsBehind ??= { n: 0, next: clock }; }
function addShade(kind = Math.floor(Math.random() * SHADES), far = 62 + Math.random() * 24) { // am Rand des Sichtfelds, nie im Licht
  const [x, y] = feet();
  for (let n = 0; n < 16; n++) {
    const a = Math.random() * 6.28, spot = { x: x + Math.cos(a) * far, y: y + Math.sin(a) * far, kind, t: 0, gone: 0, life: 240 + Math.random() * 300 };
    if (lightAt(spot.x, spot.y) > 0.05 || isSolid(Math.floor(spot.x / TILE), Math.floor(spot.y / TILE)) || shades.length > 2) continue;
    shades.push(spot); return spot;
  }
  return null;
}
const PHANTOMS = ["wurzling", "verlorener", "nebelfrau", "genaehter", "egelbrut"];
function addPhantom() { // sieht aus wie ein Monster, ist aber nur in deinem Kopf
  const [x, y] = feet(), spot = freeSpot(x, y, 120, 190); if (!spot) return null;
  const foe = spawnFoe(PHANTOMS[Math.floor(Math.random() * PHANTOMS.length)], ...spot, { level: zoneHere(), state: "chase", hunt: true }); foe.phantom = true; foe.hp = foe.max = 1;
  return foe;
}
function dissolve(foe) { // Trugbild getroffen
  foe.gone = true; fades.push({ image: foePose(foe).image, x: foe.x, y: foe.y - foe.z, t: 0 }); sound("ghost", foe, 0.7);
  hint("phantom", "Da war ja gar nichts. Geh mal ans Licht, sonst siehst du noch mehr davon.", 3600);
}
let dreadShown = -1;
function showDread() { // dunkler Rand am Bildschirm
  const share = vitals.dead ? 0 : Math.round(Math.max(0, (50 - vitals.mind) / 50) * 20) / 20;
  if (share !== dreadShown) { dreadShown = share; $("dread").style.opacity = share; }
}
const LOST = ["Falsch abgebogen", "Schon wieder hier", "Irgendwo", "Hier warst du nie", "Links? Rechts?", "Zu weit"];
const placeName = text => vitals.mind < 25 && !vitals.dead && mix(clock >> 8, seed, 5) < 0.4 ? LOST[Math.floor(mix(clock >> 8, seed, 6) * LOST.length)] : text;

// LÄRM: Fällen und Abbauen hört man weit. Zu viel davon lockt etwas an.
const LOUD = 240;
function makeNoise(amount) {
  if (vitals.dead || buffed("still")) return; if (scarred("sohlen")) amount /= 2;
  racket += amount * (rainNow() > 0.4 || leafNow() > 0.4 ? 0.6 : 1); // Regen und Wind übertönen vieles
  const share = racket / LOUD;
  if (share > 0.45) { const [x, y] = feet(); rings.push({ x, y, t: 0, size: 14 + Math.min(1.3, share) * 34, life: 34, slow: true, noise: true, tint: share > 0.8 ? "200, 80, 63" : "216, 168, 96" }); }
  if (share > 0.55) hint("noise", "Das ist ganz schön laut. Die Kreise zeigen, wie weit man dich hört. Mach Pausen, sonst kommt jemand gucken.", 6000);
  if (share < 1 || clock < horror.nextVisitor || heroRoom || fighting()) return;
  const [x, y] = feet(), level = zoneHere(), spot = freeSpot(x, y, 190, 300), type = pickWeighted(WILD_FOES[level].filter(([one]) => !FOES[one].still));
  racket = 0; horror.nextVisitor = clock + 60 * (90 + Math.random() * 60);
  if (!spot) return;
  spawnFoe(type, ...spot, { level, state: "chase", hunt: true }); if (level && Math.random() < 0.35) spawnFoe(type, spot[0] + 14, spot[1] + 6, { level, state: "chase", hunt: true });
  sound("howl", spot[0] > x ? { x: x + 120, y } : { x: x - 120, y }, 1.4); announce("Das hat jemand gehört.", 2600); alarmDog(...spot);
}
function updateNoise() {
  racket = Math.max(0, racket - 0.02);
  if (stepsBehind && clock > stepsBehind.next) { // rennt auf dich zu und ist dann weg
    const [x, y] = feet(), [dx, dy] = FACING[hero.dir], n = stepsBehind.n++, far = 110 - n * 9;
    sound("stepPath", { x: x - dx * far, y: y - dy * far }, 2.4); stepsBehind.next = clock + 15 - Math.min(8, n); if (n > 9) { stepsBehind = null; sound("breath", { x: x - dx * 14, y: y - dy * 14 }); }
  }
}

// GEWITTER: Regen, Wind, Blitze. Im Blitz sieht man kurz, wer noch da draußen steht.
const rainNow = () => kehrHere() ? 0 : Math.max(drizzle(), storm ? Math.max(0, Math.min(1, (clock - storm.at) / 420, (storm.end - clock) / 420)) : 0);
const FLASH = [1, 1, 0.9, 0.35, 0.2, 0.75, 1, 0.8, 0.6, 0.45, 0.32, 0.22, 0.14, 0.08];
const flashNow = () => storm ? FLASH[clock - storm.flash] ?? 0 : 0;
const inRain = () => rainNow() > 0.3 && !heroRoom;
function startStorm(time = MINUTE * (2.4 + Math.random() * 1.6)) {
  storm = { at: clock, end: clock + time, flash: -99, next: clock + 500, thunder: [], count: 0, angles: Array.from({ length: 6 }, (_, i) => i * 1.047 + Math.random() * 0.8), watchers: [] };
  horror.nextStorm = storm.end + MINUTE * (7 + Math.random() * 8); sound("rumble"); hint("storm", "Ein Gewitter! Regen löscht die Fackel in deiner Hand, eine Laterne brennt weiter.", 5200);
}
function updateStorm() {
  if (!storm) { if (clock > horror.nextStorm && !wakeful()) startStorm(); return; }
  if (clock > storm.end) { storm = null; sound("quiet", null, 0.5); return; }
  if (clock % 240 === 0 && !gust && Math.random() < 0.55) startGust(5 + Math.random() * 3);
  if (clock % 60 === 0) growPlants(30 * rainNow()); // Regen lässt alles schneller wachsen
  for (const one of storm.thunder) if (clock === one.at) { sound("thunder", null, one.loud); shakeScreen(one.loud * 3); }
  if (clock >= storm.next) strikeSky();
}
function strikeSky() {
  if (inside) { storm.flash = clock; storm.next = clock + 60 * (5 + Math.random() * 11); storm.watchers = []; storm.thunder = [{ at: clock + 20 + Math.round(Math.random() * 90), loud: ownMap(inside) ? 0.3 : 0.7 }]; storm.count++; return; }
  const far = Math.random(), n = ++storm.count, [x, y] = feet(), closer = Math.max(44, 138 - n * 11), center = heroRoom ? [(heroRoom.left + heroRoom.right + 1) * 8, (heroRoom.top + heroRoom.bottom + 1) * 8] : [x, y], keep = heroRoom ? Math.max(heroRoom.right - heroRoom.left, heroRoom.bottom - heroRoom.top) * 8 + 30 : 0;
  storm.flash = clock; storm.next = clock + 60 * (5 + Math.random() * 11); storm.thunder = [{ at: clock + 14 + Math.round(far * 110), loud: 1.1 - far * 0.6 }];
  storm.watchers = [];
  if (n > 2 && n % 9 !== 0 && !fighting()) storm.angles.slice(0, Math.min(6, 1 + (n >> 1))).forEach((a, i) => { // jedes Mal stehen sie ein Stück näher
    const r = Math.max(keep, closer + i % 3 * 12), wx = center[0] + Math.cos(a) * r, wy = center[1] + Math.sin(a) * r;
    if (!isSolid(Math.floor(wx / TILE), Math.floor(wy / TILE)) && lightAt(wx, wy) < 0.3) storm.watchers.push({ x: wx, y: wy, kind: (i * 2 + storm.count % 2) % SHADES });
  });
  if (storm.watchers.length) { shockMind(3); hint("flash", "Da stand doch gerade jemand?", 2600); }
  if (far < 0.4) { const tree = lightningTree(); if (tree) strikeTree(...tree); }
}
function lightningTree() { // Baum im Bild, aber nicht direkt neben der Figur
  const [x, y] = feet(), list = [];
  for (let j = -9; j <= 8; j++) for (let i = -5; i <= 5; i++) { const tx = Math.floor(x / TILE) + i, ty = Math.floor(y / TILE) + j, tile = tileAt(tx, ty); if (tile.kind in TREES && !offScreen(tx * TILE, ty * TILE, -8) && Math.hypot(i, j) > 3.4) list.push([tx, ty]); }
  return list[Math.floor(Math.random() * list.length)] ?? null;
}
function strikeTree(x, y) {
  const { kind } = tileAt(x, y), cx = x * TILE + 8, cy = (y + 1) * TILE;
  bolt = { x: cx, y: cy - 30, at: clock, seed: Math.floor(Math.random() * 999) }; storm.thunder = [{ at: clock + 3, loud: 1.3 }];
  fellTree({ ...harvestAt(x, y), struck: true }, cx, cy - 6); dropItem("kohle", 2 + Math.round(Math.random() * 2), cx, cy + 2);
  for (let i = 0; i < 26; i++) spark(cx + (Math.random() - 0.5) * 16, cy, Math.random() * 34); burst(cx, cy, 20, ["#fffbe8", "#ffd866", "#e89838", ...TREES[kind].leaves.slice(0, 2).map(key => COLORS[key])], 22, 1.8);
  for (const foe of foes) if (!foe.gone && Math.hypot(foe.x - cx, foe.y - cy) < 34) hurtFoe(foe, 24, (foe.x - cx) / 20, (foe.y - cy) / 20, { type: "slash" });
}

// DER VERFOLGER: Er kommt nur näher, solange du ihn nicht ansiehst. Licht hält ihn auf, Klingen nicht.
const STALKER = "pflanzer", stalkerDead = () => defeated.has(6);
const facing = ({ x, y }, share = 0.42) => { const [hx, hy] = feet(), [dx, dy] = FACING[hero.dir], far = Math.hypot(x - hx, y - hy) || 1; return ((x - hx) * dx + (y - hy) * dy) / far > share; };
function summonStalker(mode) {
  const [hx, hy] = feet(), [dx, dy] = FACING[hero.dir], back = Math.atan2(-dy, -dx);
  if (heroRoom && mode !== "watch") mode = "window";
  if (mode === "window") {
    const window = windowOf(heroRoom); if (!window) return null;
    stalker = { x: window.out[0] * TILE + 8, y: window.out[1] * TILE + 12, mode, t: 0, alpha: 0, step: 0, lit: 0, dir: window.out[0] * TILE + 8 > hx ? -1 : 1 };
  } else for (let n = 0; n < 30 && !stalker; n++) {
    const a = mode === "watch" ? (viewW > viewH ? 0 : Math.PI / 2) + (Math.random() < 0.5 ? Math.PI : 0) + (Math.random() - 0.5) * 1.5 : back + (Math.random() - 0.5) * 1.8, r = mode === "watch" ? 92 + Math.random() * 26 : 150 + Math.random() * 40, x = hx + Math.cos(a) * r, y = hy + Math.sin(a) * r;
    if (lightAt(x, y) > 0.05 || tileAt(Math.floor(x / TILE), Math.floor(y / TILE)).ground === "water" || roomAt(Math.floor(x / TILE), Math.floor(y / TILE))) continue;
    stalker = { x, y, mode, t: 0, alpha: 0, step: 0, lit: 0, dir: x > hx ? -1 : 1 };
  }
  if (!stalker) return null;
  horror.stalks++; startleHens(); alarmDog(stalker.x, stalker.y, "Asche winselt und drückt sich an dein Bein."); sound("ghost", { x: stalker.x, y: stalker.y }, 0.8);
  return stalker;
}
function stalkerLeaves(minutes = 4 + Math.random() * 4) { if (!stalker || stalker.mode === "leave") return; stalker.mode = "leave"; stalker.t = 0; horror.nextStalk = clock + MINUTE * minutes; }
function updateStalker() {
  if (!stalker) {
    if (clock < horror.nextStalk || stalkerDead()) return;
    if (fighting() || panel || building || sleeping) { horror.nextStalk = clock + 60 * 12; return; }
    if (!summonStalker(horror.stalks < 2 ? "watch" : "hunt")) horror.nextStalk = clock + 60 * 8;
    return;
  }
  const [hx, hy] = feet(), far = heroFrom(stalker), seen = facing(stalker) && far < 230;
  stalker.t++;
  if (stalker.mode === "leave") { stalker.alpha -= 0.03; if (stalker.alpha <= 0) stalker = null; return; }
  stalker.alpha = Math.min(1, stalker.alpha + 0.02);
  if (fighting() && far > 60) { stalkerLeaves(2); return; }
  if (stalker.mode === "watch") { // steht nur da und sieht zu
    stalker.dir = hx < stalker.x ? -1 : 1;
    if (seen && stalker.t > 40) hint("stalker", "Da hinten steht einer zwischen den Bäumen. Ein ziemlich großer.", 4200);
    if (far < 64 || stalker.t > 720 || (lightAt(stalker.x, stalker.y) > 0.15 && stalker.t > 60)) { stalkerLeaves(3 + Math.random() * 2); sound("whisper", stalker, 1.4); }
    return;
  }
  if (stalker.mode === "window") { if (stalker.t === 120) { sound("scratch", stalker, 1.5); murmur("MACH AUF", stalker.x, stalker.y - 60); shockMind(8); } if (stalker.t > 640 || !heroRoom) stalkerLeaves(); return; }
  if (heroRoom) { stalkerLeaves(1.5); return; } // im eigenen Haus bist du sicher, aber er merkt sich das
  if (heldLight() === "torch" && far < 170) torchLeft = Math.max(1, torchLeft - 2); // seine Nähe frisst die Flamme
  hint("hunted", "Der Große läuft dir nach! Er kommt nur näher, wenn du nicht hinguckst. Ab ins Licht!", 6500, { now: true });
  if (lightAt(hx, hy) > 0.2 && ++stalker.lit > 60 * 11) { stalkerLeaves(); sound("breath", stalker, 1.2); return; }
  if (stalker.t > MINUTE * 0.8 || far > 420) { stalkerLeaves(3); return; }
  if (far < 17 && lightAt(hx, hy) < 0.25 && !seen) { stalkerCatches(); return; }
  if (seen || stalker.t < 50) { stalker.held = clock; return; }
  if (stalker.t % 6) return;
  const speed = Math.min(12, 8.4 + horror.stalks * 0.35), a = Math.atan2(hy - stalker.y, hx - stalker.x); // springt in Rucken wie ein altes Filmbild
  for (const turn of [0, 0.7, -0.7, 1.4, -1.4]) {
    const x = stalker.x + Math.cos(a + turn) * Math.min(speed, far), y = stalker.y + Math.sin(a + turn) * Math.min(speed, far);
    if (lightAt(x, y) > 0.14) continue;
    stalker.x = x; stalker.y = y; stalker.step++; stalker.dir = hx < x ? -1 : 1;
    if (stalker.step % 3 === 0) sound("twig", stalker, 0.8); if (stalker.step % 5 === 0) sound("root", stalker, 0.7);
    break;
  }
}
function stalkerCatches() {
  const { x, y } = stalker; stalker = null; horror.nextStalk = clock + MINUTE * (6 + Math.random() * 4);
  showFace(STALKER); shockMind(35); vitals.safe = 0; hurtHero(4, x, y, { pierce: true, push: 5, cause: "Zwei gelbe Augen unter einem Hut" });
  hint("caught", "Guck ihn an, dann bleibt er stehen. Am Licht bist du auch sicher.", 5200, { now: true });
}
function windowOf(room) { // ein Fenster oder die Tür des Raums und die Kachel davor
  if (!room) return null;
  const spots = [...room.walls].map(key => ({ id: placed.get(key)?.id, at: key.split(",").map(Number) })).filter(({ id }) => id === "fenster" || id === "tuer").sort((a, b) => (a.id === "tuer") - (b.id === "tuer"));
  for (const { id, at: [x, y] } of spots) for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const key = `${x + dx},${y + dy}`; if (!room.tiles.has(key) && !room.walls.has(key)) return { id, at: [x, y], out: [x + dx, y + dy] }; }
  return null;
}

// SCHRECKMOMENTE: selten, und nur wenn gerade sonst nichts los ist
const loudScares = () => settings.schreck;
function showFace(kind) { if (!loudScares()) { sound("breath"); return; } face = { kind, at: clock }; sound("scare"); shakeScreen(6); }
function hideFace() { face = null; $("face").hidden = true; }
const SCARES = {
  crows() { // ein Schwarm fliegt auf
    const [x, y] = feet(), a = Math.random() * 6.28, cx = x + Math.cos(a) * 52, cy = y + Math.sin(a) * 52;
    for (let i = 0; i < 14; i++) flock.push({ x: cx + (Math.random() - 0.5) * 34, y: cy + (Math.random() - 0.5) * 20, z: 4 + Math.random() * 16, vx: Math.cos(a + 2.6) * 1.2 + (Math.random() - 0.5) * 2.4, vy: Math.sin(a + 2.6) * 0.6 + (Math.random() - 0.5) * 1.2, vz: 0.7 + Math.random() * 0.9, t: Math.floor(Math.random() * 9) });
    burst(cx, cy, 14, ["#15121c", "#2a2534", "#383c4c"], 16, 1.3); sound("crows", { x: cx, y: cy }, 1.6); shockMind(4);
  },
  dark() { blackout = clock + 130; sound("hiss"); shockMind(6); }, // alle Lichter gehen aus, jemand atmet
  tree() { // ein Baum schreit
    const [hx, hy] = feet(), spot = nearTree(hx, hy, 74); if (!spot) return false;
    screamer = { x: spot[0], y: spot[1], at: clock }; sound("scream", { x: spot[0] * TILE, y: spot[1] * TILE }, 1.5); shakeScreen(4); shockMind(6); return true;
  },
  behind() { // sagt, du sollst dich umdrehen, und dann ist da jemand
    const [x, y] = feet(), [dx, dy] = FACING[hero.dir]; murmur("DREH DICH UM", x, y - 44); sound("whisper", { x: x - dx * 20, y: y - dy * 20 }, 1.8);
    horror.behind = { dir: hero.dir, until: clock + 420 }; return true;
  },
  steps() { chasingSteps(); },
  face() { if (vitals.mind > 65 || !loudScares()) return false; showFace(Math.random() < 0.6 ? "frau" : "du"); shockMind(8); return true; },
};
function nearTree(hx, hy, reach) { let best = null, near = reach; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = Math.floor(hx / TILE) + i, y = Math.floor(hy / TILE) + j, far = Math.hypot(x * TILE + 8 - hx, y * TILE + 8 - hy); if (far < near && far > 20 && tileAt(x, y).kind in TREES) { near = far; best = [x, y]; } } return best; }
function updateScares() {
  if (blackout && clock > blackout - 60 && clock <= blackout - 59) sound("breath", null, 1.3);
  if (blackout && clock > blackout) { blackout = 0; sound("fire", null, 0.6); }
  const { behind } = horror;
  if (behind) { // Hinter der Figur steht jemand, sobald sie sich umdreht
    if (clock > behind.until) horror.behind = null;
    else if (hero.dir !== behind.dir) { horror.behind = null; const [x, y] = feet(), [dx, dy] = FACING[hero.dir]; shades.push({ x: x + dx * 24, y: y + dy * 24, kind: 2, t: 40, gone: 0, life: 58 }); if (loudScares()) { sound("scare", null, 0.55); shakeScreen(4); } else sound("breath"); shockMind(7); }
  }
  if (clock < horror.nextScare) return;
  horror.nextScare = clock + MINUTE * (3.5 + Math.random() * 4.5 - Math.min(1.5, dread() * 1.5));
  if (fighting() || panel || building || heroRoom || stalker || places.some(p => Math.hypot(hero.x / TILE - p.doorX, hero.y / TILE - p.doorY) < 7)) { horror.nextScare = clock + 60 * 25; return; }
  const name = pickWeighted([["crows", 3], ["steps", 2], ["behind", loudScares() ? 2 : 1], ["tree", 2], ["dark", 1.6], ["face", vitals.mind < 50 ? 1.4 : 0.5]]);
  if (SCARES[name]() === false) SCARES.crows();
}
function chestHand(x, y) { // manchmal greift etwas aus der Truhe
  if (Math.random() > 0.09) return;
  horror.hand = { x, y, at: clock }; sound(loudScares() ? "scare" : "bite", null, 0.6); shakeScreen(4); shockMind(8); hurtHero(1, x * TILE + 8, y * TILE + 8, { pierce: true, push: 3, cause: "Eine Hand aus der Truhe" });
}

function updateShades() {
  for (const shade of shades) { shade.t++; if (shade.gone) shade.gone++; else if (heroFrom(shade) < 44 && shade.life > 60 || shade.t > shade.life || lightAt(shade.x, shade.y) > 0.12) { shade.gone = 1; if (heroFrom(shade) < 44) sound("whisper", shade); } }
  shades = shades.filter(shade => shade.gone < 16);
  for (const word of murmurs) word.t++; murmurs = murmurs.filter(word => word.t < 150);
  for (const crow of flock) { crow.t++; crow.x += crow.vx; crow.y += crow.vy; crow.z += crow.vz; } flock = flock.filter(crow => crow.t < 150);
}
function updateGrusel() {
  if (vitals.dead) { if (stalker || shades.length || visit) calmHorror(); showDread(); return; }
  updateMind(); updateNoise(); if (kehrHere()) { if (stalker) stalker = null; return; } updateStorm(); updateStalker(); updateScares(); updateShades(); updateVisit(); updateDolls(); updateForest();
}

// ZEICHNEN
const gloomy = new WeakMap(), shadeImages = [];
function shadeImage(kind, mirror) { // Bild und Lage der Augen
  const key = kind * 2 + (mirror ? 1 : 0);
  if (!shadeImages[key]) { const rows = paintShade(kind), eyes = []; rows.forEach((row, y) => row.forEach((letter, x) => { if (letter === "*") { eyes.push([mirror ? row.length - 1 - x : x, y]); row[x] = "k"; } })); shadeImages[key] = { image: toImage(rows, { mirror }), eyes }; }
  return shadeImages[key];
}
const stalkerPose = () => foeImage(STALKER, "walk", stalker.mode === "hunt" ? stalker.step % 4 : 0, false, stalker.dir < 0);
function drawHorrorRows() { // steht zwischen den Bäumen und wird von ihnen verdeckt
  const flash = flashNow();
  if (stalker) inRow(stalker.y, () => { const { image } = stalkerPose(); ctx.globalAlpha = stalker.alpha; ctx.drawImage(tinted(gloomy, image, "rgba(8, 7, 16, 0.86)", "source-atop"), Math.round(stalker.x) - camera.x - (image.width >> 1), Math.round(stalker.y) - camera.y + 3 - image.height); ctx.globalAlpha = 1; });
  if (flash > 0.15) for (const one of storm.watchers) inRow(one.y, () => { const { image } = shadeImage(one.kind, one.x > hero.x + 8); ctx.globalAlpha = Math.min(1, flash * 1.4); ctx.drawImage(image, Math.round(one.x) - camera.x - (image.width >> 1), Math.round(one.y) - camera.y + 2 - image.height); ctx.globalAlpha = 1; });
  drawTrader();
  for (const doll of horror.dolls) { const [x, y] = dollFeet(doll); if (!offScreen(x, y, 20)) inRow(y, () => { const image = dollImage(doll); ctx.drawImage(image, x - camera.x - (image.width >> 1), y - camera.y + 1 - image.height); }); }
}
function drawRain() {
  const rain = rainNow(); if (!rain) return;
  const lean = 0.18 + (gust ? gustAt(hero.x) * gust.dir * 0.5 : 0), count = Math.round(viewW * viewH / 640 * rain), roof = heroRoom && [heroRoom.left * TILE - camera.x, (heroRoom.top - 1) * TILE - camera.y, (heroRoom.right + 1) * TILE - camera.x, (heroRoom.bottom + 1) * TILE - camera.y];
  const tint = zoneHere() === 2 && !inside ? ["rgba(188, 116, 112, 0.36)", "rgba(226, 158, 146, 0.5)"] : ["rgba(150, 172, 204, 0.34)", "rgba(190, 208, 232, 0.5)"]; // im roten Wald regnet es rostig
  for (let i = 0; i < count; i++) {
    const speed = 7 + i % 4, span = viewH + 40, fall = clock * speed + i * 83, round = Math.floor(fall / span), y = fall % span - 20, x = loop(Math.floor(mix(i, round, 71) * (viewW + 60) + y * lean) - camera.x, viewW + 20) - 10;
    if (roof && x > roof[0] && x < roof[2] && y > roof[1] && y < roof[3]) continue;
    ctx.fillStyle = tint[i % 3 ? 0 : 1]; for (let n = 0; n < 3; n++) ctx.fillRect(Math.round(x + n * lean * 3), Math.round(y) + n * 3, 1, 3);
    if (i % 3 === 0) { const sx = Math.floor(mix(i, clock >> 3, 72) * viewW), sy = Math.floor(mix(i, clock >> 3, 73) * viewH); if (!roof || sx < roof[0] || sx > roof[2] || sy < roof[1] || sy > roof[3]) { ctx.fillStyle = "rgba(190, 208, 232, 0.4)"; ctx.fillRect(sx - 1, sy, 1, 1); ctx.fillRect(sx + 1, sy, 1, 1); ctx.fillRect(sx, sy - 1 - (clock >> 1) % 2, 1, 1); } }
  }
}
const nightNow = () => blackout > clock ? 0.975 / DARKNESS : inside ? (inside.def?.dark ?? 1.22) * (1 - flashNow() * (inside.def?.lit ? 0.3 : 0)) : (1 + rainNow() * 0.07) * (1 - flashNow() * 0.82); // Faktor auf die Dunkelheit
function drawHorrorLights() { // Augen, Worte und Blitze über der Dunkelheit
  drawRings(true);
  if (stalker) {
    const { image, eyes } = stalkerPose(), left = Math.round(stalker.x) - camera.x - (image.width >> 1), top = Math.round(stalker.y) - camera.y + 3 - image.height;
    ctx.globalAlpha = stalker.alpha; ctx.fillStyle = "#ffd34c"; if (clock % 340 > 8) for (const [x, y] of eyes) if (y < 40) ctx.fillRect(left + x, top + y, 1, 1); ctx.globalAlpha = 1; // weiter unten wäre es seine Lampe
  }
  for (const shade of shades) {
    const { image, eyes } = shadeImage(shade.kind, shade.x > hero.x + 8), show = Math.min(1, shade.t / 40) * (shade.gone ? 1 - shade.gone / 16 : 1), left = Math.round(shade.x) - camera.x - (image.width >> 1), top = Math.round(shade.y) - camera.y + 2 - image.height;
    ctx.globalAlpha = show * 0.62; ctx.drawImage(image, left, top); ctx.globalAlpha = show; ctx.fillStyle = "#e4dcf0"; for (const [x, y] of eyes) ctx.fillRect(left + x, top + y, 1, 1); ctx.globalAlpha = 1;
  }
  for (const { text, x, y, t } of murmurs) { ctx.globalAlpha = Math.sin(Math.min(1, t / 150) * Math.PI) * 0.5; writeText(text, Math.max(text.length * 2 + 3, Math.min(viewW - text.length * 2 - 3, x - camera.x)) + Math.round(Math.sin(t / 9) * 1.4), y - camera.y - t / 12, "#b8a8d0"); ctx.globalAlpha = 1; }
  for (const { x, y, z, vx, t } of flock) { const art = crowImages[(t >> 2) % 2]; ctx.drawImage(art, Math.round(x - camera.x) - 6, Math.round(y - z - camera.y)); ctx.fillStyle = "#ffffff"; ctx.fillRect(Math.round(x - camera.x) + (vx > 0 ? 1 : -1), Math.round(y - z - camera.y) + 2, 1, 1); }
  if (screamer) { // Augen und Mund im Stamm
    const t = clock - screamer.at, cx = screamer.x * TILE + 8 + treeShift(screamer.x, screamer.y) - camera.x + ((clock >> 1) % 2), cy = (screamer.y + 1) * TILE - 15 - camera.y, wide = Math.min(6, 1 + t / 4);
    ctx.fillStyle = "#0b0a12"; for (const s of [-4, 2]) { ctx.fillRect(cx + s, cy - 9, 3, 6); ctx.fillRect(cx + s - 1, cy - 8, 5, 4); }
    const deep = Math.round(wide * 1.6); ctx.fillRect(cx - 2, cy - 1, 5, deep + 2); ctx.fillRect(cx - 3, cy, 7, deep); ctx.fillStyle = "#c8323f"; ctx.fillRect(cx - 1, cy + deep - 1, 3, 1);
    ctx.fillStyle = "#fffbe8"; ctx.fillRect(cx - 3, cy - 7, 2, 2); ctx.fillRect(cx + 2, cy - 7, 2, 2); for (const s of [-2, 0, 2]) ctx.fillRect(cx + s, cy, 1, 1);
    if (t > 56) screamer = null;
  }
  if (horror.hand) { const { x, y, at } = horror.hand, t = clock - at; if (t > 34 || t < 0) horror.hand = null; else { const up = Math.round(Math.sin(Math.min(1, t / 34) * Math.PI) * 22); ctx.drawImage(handImage, 0, 0, 18, up, x * TILE - 1 - camera.x, y * TILE + 8 - up - camera.y, 18, up); } }
  for (const doll of horror.dolls) if (doll.smile) { const [x, y] = dollFeet(doll); if (!offScreen(x, y) && doll.turn < 3 && clock % 190 > 5) { ctx.fillStyle = "#fffbe8"; const look = [0, -1, 1][doll.turn]; ctx.fillRect(x - camera.x - 2 + look, y - camera.y - 17, 1, 1); ctx.fillRect(x - camera.x + 1 + look, y - camera.y - 17, 1, 1); } }
  const flash = flashNow();
  if (bolt) { // der Blitz selbst
    const t = clock - bolt.at; if (t > 12 || t < 0) bolt = null; else { let x = bolt.x - camera.x + (mix(bolt.seed, 1, 1) - 0.5) * 70; const end = bolt.y - camera.y, step = 9; for (let y = -10; y < end; y += step) { const goal = bolt.x - camera.x, left = (end - y) / (end + 10), next = goal + (x - goal) * (1 - step / Math.max(step, end - y)) + (mix(bolt.seed, y, 2) - 0.5) * 22 * left; for (let n = 0; n <= step; n++) { const px = Math.round(x + (next - x) * n / step); ctx.fillStyle = "rgba(168, 192, 255, 0.5)"; ctx.fillRect(px - 2, Math.round(y + n), 5, 1); ctx.fillStyle = "#ffffff"; ctx.fillRect(px - (t < 5 ? 1 : 0), Math.round(y + n), t < 5 ? 3 : 1, 1); } x = next; } }
  }
  if (flash > 0) { ctx.fillStyle = `rgba(214, 226, 255, ${flash * (loudScares() ? 0.2 : 0.08)})`; ctx.fillRect(0, 0, viewW, viewH); }
}
const crowImages = CROW_ART.map(art => toImage(art)), handImage = toImage(paintHand());
function drawFace() { // eigene Leinwand über allem
  if (!face) return;
  const sheet = $("face"), c = sheet.getContext("2d"), wide = Math.ceil(viewW / 2), high = Math.ceil(viewH / 2), t = clock - face.at;
  if (t > 30 || t < 0) { hideFace(); return; }
  if (sheet.width !== wide || sheet.height !== high) { sheet.width = wide; sheet.height = high; } sheet.hidden = false;
  const image = face.image ??= faceImage(face.kind), size = Math.max(wide / 96, high * 0.62 / 112) * (0.72 + Math.min(1, t / 7) * 0.5), w = Math.round(96 * size), h = Math.round(112 * size), jolt = () => Math.round((Math.random() - 0.5) * 7);
  c.imageSmoothingEnabled = false; c.fillStyle = t % 6 < 1 ? "#3c0c14" : "#07060c"; c.fillRect(0, 0, wide, high); c.globalAlpha = t > 24 ? (31 - t) / 7 : 1; c.drawImage(image, (wide - w >> 1) + jolt(), (high - h >> 1) + jolt(), w, h); c.globalAlpha = 1;
}
