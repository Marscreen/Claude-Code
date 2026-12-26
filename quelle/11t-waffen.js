// HAMMER, SENSE UND SPEER: Sie liegen auf derselben Taste wie das Schwert, schlagen aber anders zu und haben eigene Kombos.
// Genommen wird, was man im Rucksack oder Gürtel zuletzt angetippt hat.
Object.assign(SWINGS, {
  // Hammer: langsam, dafür fliegt alles weg oder taumelt. crush = zerschlägt auch Felsen vor dir
  ram: { time: 21, hit: 8, cancel: 15, flat: true, turn: [[0, 14], [0.3, 0], [1, 0]], reach: [[0, -6], [0.4, 9], [0.65, 8], [1, 0]], line: [28, 11], mult: 1.05, knock: 3.6, push: 4, deep: true },
  smash: { time: 34, hit: 17, cancel: 27, turn: [[0, 80], [0.36, 168], [0.5, -32], [0.74, -28], [1, 40]], line: [34, 15], mult: 2.3, knock: 3, push: 5, shake: 5, freeze: 4, heavy: true, crush: true, dust: true, deep: true },
  quake: { time: 42, hit: 22, cancel: 34, turn: [[0, 80], [0.42, 172], [0.54, -38], [0.85, -34], [1, 40]], arc: [48, 181], mult: 1.9, knock: 3.5, shake: 9, freeze: 5, ring: true, heavy: true, crush: true, dust: true, deep: true },
  nails: { time: 42, hit: [8, 20, 33], cancel: 36, turn: [[0, 60], [0.12, 125], [0.2, -30], [0.32, 110], [0.48, -30], [0.62, 160], [0.79, -36], [1, 20]], line: [32, 14], mult: 1.35, knock: 0.6, push: 2, shake: 3, heavy: true, crush: true, dust: true, deep: true },
  coffin: { time: 45, hit: 26, cancel: 38, turn: [[0, 80], [0.45, 176], [0.6, -34], [0.85, -30], [1, 40]], line: [40, 19], mult: 3.8, knock: 5, push: 24, hop: 15, shake: 10, freeze: 7, heavy: true, crush: true, dust: true, deep: true },
  bell: { time: 39, hit: [9, 26], cancel: 33, flat: true, turn: [[0, 100], [0.08, 128], [0.28, -92], [0.42, -112], [0.68, 104], [0.78, 114], [1, 70]], arc: [36, 100], mult: 1.7, knock: 2.6, push: 3, trail: [4, 30], shake: 4, heavy: true, bell: 92, deep: true },
  slide: { time: 63, hit: [13, 31, 51], cancel: 55, turn: [[0, 80], [0.12, 165], [0.21, -34], [0.3, 60], [0.42, 165], [0.5, -34], [0.6, 60], [0.72, 170], [0.82, -38], [1, 40]], arc: [38, 181], grow: 9, mult: 1.6, knock: 2.5, shake: 7, freeze: 3, ring: true, heavy: true, crush: true, dust: true, push: 5, deep: true },
  // Sense: weite Bögen, mäht Büsche und reife Felder
  cut: { time: 17, hit: 6, cancel: 11, flat: true, swap: true, turn: [[0, 78], [0.2, 96], [0.6, -60], [1, -40]], lift: [[0, 0.15], [1, 0.05]], arc: [33, 62], mult: 0.8, knock: 0.7, push: 2, trail: [3, 12], reap: true },
  mow: { time: 25, hit: 9, cancel: 17, flat: true, swap: true, turn: [[0, 118], [0.18, 140], [0.6, -118], [0.75, -126], [1, -70]], lift: [[0, 0.2], [0.5, 0], [1, 0.1]], arc: [41, 112], mult: 1.2, knock: 1.4, push: 2, trail: [4, 18], reap: true },
  whirl: { time: 35, hit: [12, 23], cancel: 29, flat: true, spin: true, turn: [[0, 110], [0.1, 130], [0.84, -590], [1, -600]], arc: [44, 181], mult: 1.1, knock: -1.6, trail: [4, 31], shake: 2, reap: true },
  straw: { time: 42, hit: [5, 15, 25, 35], cancel: 37, flat: true, turn: [[0, 80], [0.12, -70], [0.24, -80], [0.36, 70], [0.48, 80], [0.6, -70], [0.7, -80], [0.86, 100], [1, 70]], arc: [35, 78], mult: 0.9, knock: 0.6, push: 8, trail: [3, 38], reap: true },
  hang: { time: 38, hit: [9, 25], cancel: 32, flat: true, turn: [[0, 20], [0.14, 30], [0.3, -20], [0.48, 128], [0.72, -110], [1, -70]], reach: [[0, 0], [0.2, 10], [0.36, -4], [1, 0]], arc: [48, 58], mult: 1.9, knock: -2.6, trail: [16, 30], freeze: 4, behead: 0.22, tint: "#f07078", reap: true },
  waltz: { time: 42, hit: [8, 17, 26, 35], cancel: 37, flat: true, spin: true, turn: [[0, 90], [1, -1350]], arc: [38, 181], mult: 0.85, knock: 0.6, dash: [4, 36, 1.9], trail: [3, 40], reap: true },
  homing: { time: 30, hit: 10, cancel: 26, flat: true, turn: [[0, 110], [0.2, 140], [0.5, -90], [1, -60]], arc: [22, 60], mult: 1.4, knock: 1, shot: "scythe", reap: true },
  // Speer: weit weg bleiben. tip = mit der Spitze getroffen zählt mehr
  poke: { time: 17, hit: 6, cancel: 11, flat: true, turn: [[0, 6], [0.3, 0], [1, 0]], reach: [[0, -8], [0.36, 11], [0.6, 10], [1, 0]], line: [48, 6], mult: 1, knock: 0.9, push: 2, tip: 1.35 },
  pole: { time: 23, hit: 9, cancel: 16, flat: true, swap: true, turn: [[0, 90], [0.2, 110], [0.6, -70], [1, -50]], arc: [40, 72], mult: 0.9, knock: 4.2, push: 1, trail: [4, 15] },
  rush: { time: 31, hit: [6, 10, 14, 18], cancel: 25, flat: true, turn: [[0, 6], [1, 0]], reach: [[0, -6], [0.15, 10], [0.75, 10], [1, 0]], line: [40, 11], mult: 1.9, knock: 1.6, dash: [4, 18, 5.2], once: true, shake: 2 },
  pins: { time: 41, hit: [4, 9, 14, 19, 24, 32], cancel: 36, flat: true, turn: [[0, 0], [0.1, 8], [0.22, -11], [0.34, 9], [0.46, -8], [0.58, 6], [0.78, 0], [1, 0]],
    reach: [[0, -5], [0.1, 11], [0.16, -4], [0.22, 11], [0.28, -4], [0.34, 11], [0.4, -4], [0.46, 11], [0.52, -4], [0.58, 11], [0.66, -7], [0.78, 14], [1, 0]], line: [50, 10], mult: 0.76, knock: 0.3, push: 2, tip: 1.35 },
  skewer: { time: 38, hit: 15, cancel: 31, flat: true, turn: [[0, 10], [0.3, 4], [0.42, 0], [1, 0]], reach: [[0, 0], [0.3, -10], [0.42, 15], [0.7, 14], [1, 0]], line: [54, 8], mult: 3, knock: 7, push: 8, shake: 5, freeze: 6, heavy: true, tip: 1.2 },
  mill: { time: 46, hit: [8, 17, 26, 35], cancel: 40, flat: true, spin: true, turn: [[0, 90], [1, -1350]], arc: [42, 181], mult: 0.8, knock: 2.4, trail: [3, 44], sweep: 50 },
  dive: { time: 58, hit: 41, cancel: 51, turn: [[0, 40], [0.3, 100], [0.62, 96], [0.72, -84], [0.88, -80], [1, 10]], arc: [36, 181], mult: 3.4, knock: 3.4, hop: 34, fly: [6, 40], shake: 10, freeze: 6, ring: true, heavy: true, dust: true },
});
// Jede Waffenart: kurz, lang, halten und vier eigene Kombos. Die geheimen Kombos gehen mit allem.
const STYLES = {
  sword: { name: "Schwert", tap: "stab", long: "slash", hold: "spin", combos: Object.fromEntries(Object.entries(COMBOS).filter(([, combo]) => !combo.secret)) },
  hammer: { name: "Hammer", tap: "ram", long: "smash", hold: "quake", text: "Langsam, dafür taumelt jeder, den er trifft. Felsen haut er gleich mit klein.", moves: [["Rammstoß", "Schubst alles weg, was dir zu nahe kommt."], ["Wuchtschlag", "Von oben drauf. Wer getroffen wird, sieht erst mal Sterne."], ["Erdbeben", "Ein Schlag auf den Boden, und ringsum wackelt es."]], combos: {
    "···": { name: "Nagelprobe", type: "nails", text: "Drei Schläge auf dieselbe Stelle, wie auf einen Nagel." },
    "··–": { name: "Sargdeckel", type: "coffin", text: "Ein Satz nach vorne, und der Hammer kommt mit. Der härteste Schlag von allen." },
    "–·–": { name: "Totenglocke", type: "bell", text: "Hin und her wie eine Glocke. Beim zweiten Mal taumelt alles in Hörweite." },
    "–––": { name: "Bergrutsch", type: "slide", text: "Dreimal auf den Boden, und jede Welle geht weiter als die davor." },
  } },
  sense: { name: "Sense", tap: "cut", long: "mow", hold: "whirl", text: "Weite Bögen, gut gegen viele auf einmal. Büsche und reife Felder mäht sie im Vorbeigehen.", moves: [["Schnitt", "Schnell und breiter als mit dem Schwert."], ["Mahd", "Ein Halbkreis, der alles vor dir erwischt."], ["Erntekreis", "Zweimal rundherum. Zieht sie zu dir heran."]], combos: {
    "···": { name: "Strohtod", type: "straw", text: "Vier Schnitte im Gehen, links, rechts, links, rechts." },
    "··–": { name: "Henkersmahl", type: "hang", text: "Heranziehen, ausholen, ab. Wer fast hinüber ist, ist danach ganz hinüber." },
    "–·–": { name: "Totentanz", type: "waltz", text: "Du drehst dich mitten durch sie durch. Dabei trifft dich keiner." },
    "–––": { name: "Heimkehrer", type: "homing", text: "Du wirfst die Sense. Keine Sorge, die kommt zurück." },
  } },
  speer: { name: "Speer", tap: "poke", long: "pole", hold: "rush", text: "Der längste Arm im Wald. Mit der Spitze trifft er am härtesten, also bleib auf Abstand.", moves: [["Stich", "Kommt doppelt so weit wie ein Schwert."], ["Stangenhieb", "Mit dem Stiel zur Seite. Hält sie dir vom Leib."], ["Sturmlauf", "Augen zu und durch. Spießt auf dem Weg alles auf."]], combos: {
    "···": { name: "Nadelkissen", type: "pins", text: "Sechs Stiche, der letzte sitzt am tiefsten." },
    "··–": { name: "Aufgespießt", type: "skewer", text: "Weit ausholen, einmal durch. Danach liegt er ein ganzes Stück weiter hinten." },
    "–·–": { name: "Windmühle", type: "mill", text: "Der Speer kreist um dich. Was geflogen kommt, prallt ab." },
    "–––": { name: "Himmelssturz", type: "dive", text: "Hochspringen und mit der Spitze voran auf den Nächsten drauf." },
  } },
};
const styleOf = id => STYLES[TOOLS[id]?.style ?? "sword"];
const comboFor = rhythm => { const combo = COMBOS[rhythm]; return combo?.secret ? combo : styleOf(swordFor()).combos[rhythm]; };

const WEAPONS = {
  kieselfaust: ["hammer", "Kieselfaust", "Ein Stein am Stiel. Langsam, aber wen er trifft, der taumelt.", 2, 3.8, ["werkbank"], { pebble: 14, lindrelholz: 3 }],
  greybrecher: ["hammer", "Greybrecher", "Hammer aus Greyeisen. Haut Monster um und Felsen gleich mit.", 4, 10.5, ["harzofen"], { greyeisenbarren: 5, eldgreyholz: 3 }],
  blutstampfer: ["hammer", "Blutstampfer", "Hammer aus Blutstein. Treffer geben dir etwas Leben zurück.", 5, 17, ["ritualaltar"], { blutsteinbarren: 6, greyredholz: 3 }],
  seelenamboss: ["hammer", "Seelenamboss", "Hammer aus Aurit. Der Boden merkt sich jeden Schlag.", 6, 27, ["ritualaltar"], { auritbarren: 7, aurgreyholz: 3 }],
  moosmaeher: ["sense", "Moosmäher", "Sense aus Mooskupfer. Trifft breit und vergiftet manchmal.", 3, 6, ["werkbank"], { mooskupferbarren: 4, lindrelholz: 5 }],
  greymahd: ["sense", "Greymahd", "Sense aus Greyeisen. Mit den Zacken bleibt sie überall hängen.", 4, 9.6, ["harzofen"], { greyeisenbarren: 4, eldgreyholz: 5 }],
  bluternte: ["sense", "Bluternte", "Sense aus Blutstein. Jeder Schnitt gibt dir etwas Leben.", 5, 15.5, ["ritualaltar"], { blutsteinbarren: 5, greyredholz: 5 }],
  seelenmahd: ["sense", "Seelenmahd", "Sense aus Aurit. Damit mäht man mehr als nur Gras.", 6, 25, ["ritualaltar"], { auritbarren: 6, aurgreyholz: 5 }],
  dornlanze: ["speer", "Dornlanze", "Langer Ast mit Spitze. Hält dir alles ein Stück vom Leib.", 1, 2.2, [], { stick: 8, pebble: 2 }],
  greystachel: ["speer", "Greystachel", "Speer aus Greyeisen. Hinter der Spitze sitzt ein Widerhaken.", 4, 9.8, ["harzofen"], { greyeisenbarren: 3, eldgreyholz: 6 }],
  blutstachel: ["speer", "Blutstachel", "Speer aus Blutstein. Jeder Stich gibt dir etwas Leben.", 5, 15.8, ["ritualaltar"], { blutsteinbarren: 4, greyredholz: 6 }],
  seelenstachel: ["speer", "Seelenstachel", "Speer aus Aurit mit drei Spitzen. Eine trifft immer.", 6, 25.5, ["ritualaltar"], { auritbarren: 5, aurgreyholz: 6 }],
};
for (const [id, [style, name, text, level, power, at, needs]] of Object.entries(WEAPONS)) {
  TOOLS[id] = { name, text, tool: "sword", style, level, power, tones: WEAPON_LOOKS[id].tones, handle: WEAPON_LOOKS[id].handle };
  newItem(id, { ...TOOLS[id], stack: 1, art: weaponArt(id, style) }); RECIPES.push({ id, at, needs });
}
Object.assign(SOUNDS, {
  heave: [0.5, 0, rush(240, 900, 0.3, 1, { attack: 0.16, q: 0.8 }), thump(90, 60, 0.12, 0.3, 0.1)],
  crash: [0.72, 0.25, thump(110, 34, 0.32, 1.3), rush(800, 110, 0.3, 1.2, low), rush(2400, 900, 0.07, 0.8), ...series(3, i => [rush(chance(1300, 2300), 700, 0.04, 0.4, { at: 0.08 + i * 0.06 })])],
  mow: [0.46, 0, rush(700, 3400, 0.24, 1, { attack: 0.1, q: 1 }), sing("triangle", 2300, 1500, 0.16, 0.08, { at: 0.06 })],
  toll: [0.6, 0.8, sing("sine", 196, 194, 1.7, 0.9, { attack: 0.004 }), sing("sine", 415, 412, 1.2, 0.5, { attack: 0.004 }), sing("sine", 623, 618, 0.8, 0.3, { attack: 0.004 }), thump(160, 70, 0.07, 0.8)],
  whirr: [0.3, 0, () => [rush(chance(900, 1300), 2200, 0.09, 0.9, { q: 2, attack: 0.03 })]],
});
const swingSound = type => { const { deep, reap } = SWINGS[type]; return deep ? "heave" : reap ? "mow" : ["stab", "flurry", "poke", "pins", "skewer", "rush"].includes(type) ? "stab" : "slash"; };

function hopOf(now) { // wie hoch die Figur beim Sprungangriff ist
  const { hop, fly, hit } = now ? SWINGS[now.type] : {}; if (!hop) return 0;
  const from = fly?.[0] ?? 5, to = [].concat(hit)[0] - 1; return now.t <= from || now.t >= to ? 0 : Math.round(Math.sin((now.t - from) / (to - from) * Math.PI) * hop);
}
function flyStrike(now) { // Himmelssturz: der Nächste wird das Ziel, sonst geht es ein Stück nach vorne
  const [from, to] = SWINGS[now.type].fly, [fx, fy] = feet(); if (now.t < from || now.t >= to) return;
  if (!now.goal) { const foe = aimFoe(96), [dx, dy] = FACING[hero.dir]; now.goal = foe ? [foe.x, foe.y + 3] : [fx + dx * 44, fy + dy * 44]; now.foe = foe && !foe.straw ? foe : null; }
  if (now.foe && !now.foe.gone && now.t < to - 8) now.goal = [now.foe.x, now.foe.y + 3];
  const left = to - now.t, dx = (now.goal[0] - fx) / left, dy = (now.goal[1] - fy) / left; vitals.safe = Math.max(vitals.safe, clock + 6);
  if (dx) moveAxis("x", dx, true); if (dy) moveAxis("y", dy, true); if (Math.abs(dx) + Math.abs(dy) > 0.3) lookAt(Math.atan2(dy, dx));
}
function styleStep(now) { // was während des Schlags dauernd passiert
  const { fly, sweep } = SWINGS[now.type]; if (fly) flyStrike(now);
  if (sweep) { const [fx, fy] = feet(); bolts = bolts.filter(bolt => { if (Math.hypot(bolt.x - fx, bolt.y - fy) > sweep) return true; for (let i = 0; i < 5; i++) spark(bolt.x, bolt.y); sound("parry", bolt, 0.6); return false; }); }
}
function styleStrike(now, hits) { // was beim Treffen noch dazukommt
  const spec = SWINGS[now.type], [fx, fy] = feet(), [dx, dy] = FACING[hero.dir], n = [].concat(spec.hit).indexOf(now.t);
  if (spec.dust) { const all = !!spec.arc, x = all ? fx : fx + dx * 24, y = all ? fy : fy + dy * 20; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, s = 0.7 + Math.random(); particles.push({ x: x + Math.cos(a) * 5, y: y + Math.sin(a) * 3, z: 1, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: 0.4 + Math.random() * 0.8, fall: 0.07, life: 16 + Math.random() * 10, color: ["#b8a888", "#8c7c64", "#64647a"][i % 3], size: 1 + i % 2 }); } sound("crash"); makeNoise(10); if (!all) rings.push({ x, y, t: 0, size: 20, life: 10, tint: "200, 190, 170" }); }
  if (spec.crush) crushRocks(now, fx, fy);
  if (spec.bell && n === 1) { sound("toll"); rings.push({ x: fx, y: fy, t: 0, size: spec.bell, life: 30, slow: true, tint: "255, 216, 102" }, { x: fx, y: fy, t: 0, size: spec.bell * 0.6, life: 22, slow: true, tint: "255, 216, 102" }); makeNoise(26); for (const foe of foes) if (touchable(foe) && !foe.boss && !foe.gone && Math.hypot(foe.x - fx, foe.y - fy) < spec.bell) stunFoe(foe, 80); }
  if (spec.reap) reapField(spec, now);
}
function crushRocks(now, fx, fy) { // der Hammer nimmt Felsen mit, wenn sie weich genug sind
  const spec = SWINGS[now.type], [dx, dy] = FACING[hero.dir], done = new Set(), all = !!spec.arc;
  for (const [ax, ay] of all ? [[0, -1], [1, 0], [0, 1], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]] : [[dx, dy]]) {
    const x = Math.floor((fx + ax * 17) / TILE), y = Math.floor((fy + ay * 15) / TILE), found = harvestAt(x, y); if (!found || found.tool !== "pick" || found.tile.crack || done.has(found.key) || TOOLS[now.id].level < found.level) continue;
    done.add(found.key); hitTarget({ target: { ...found, x, y }, id: now.id });
  }
}
function reapField(spec, now) { // reife Pflanzen fallen beim Mähen gleich mit
  const [fx, fy] = feet(), cx = Math.floor(fx / TILE), cy = Math.floor(fy / TILE);
  for (let y = cy - 3; y <= cy + 3; y++) for (let x = cx - 3; x <= cx + 3; x++) { const thing = placed.get(x + "," + y); if (thing?.id === "pflanze" && plantStage(thing) === 4 && inReach(spec, { x: x * TILE + 8, y: y * TILE + 10, r: 5 })) tendPlant(x, y); }
}

// Heimkehrer: die Sense fliegt weit nach vorne und dann zurück in die Hand
const scytheOut = () => shots.some(shot => shot.kind === "scythe");
function throwScythe(now) { const [dx, dy] = FACING[hero.dir], [fx, fy] = feet(); shots.push({ kind: "scythe", x: fx + dx * 12, y: fy + dy * 10, dx, dy, t: 0, life: 200, power: strikePower(now), done: new Set(), info: now, back: false }); }
function flyScythe(shot) {
  shot.t++; const [fx, fy] = feet();
  if (!shot.back) { const speed = Math.max(0.4, 5 - shot.t * 0.16), nx = shot.x + shot.dx * speed, ny = shot.y + shot.dy * speed; if (stopsShot(Math.floor(nx / TILE), Math.floor(ny / TILE)) || shot.t > 28) { shot.back = true; shot.done.clear(); if (shot.t <= 28) sound("arrowhit", shot); } else { shot.x = nx; shot.y = ny; } }
  else { const dx = fx - shot.x, dy = fy - shot.y, far = Math.hypot(dx, dy); if (far < 12 || shot.t > 120) { shot.life = 0; sound("slot"); return; } const speed = Math.min(far, 5.4); shot.x += dx / far * speed; shot.y += dy / far * speed; }
  if (shot.t % 7 === 0) sound("whirr", shot);
  for (const victim of victims(190)) { const id = victim.plant || !foes.includes(victim) ? Math.round(victim.x) + "," + Math.round(victim.y) : victim; if (shot.done.has(id) || Math.hypot(victim.x - shot.x, victim.y - shot.y) > 15 + victim.r) continue; shot.done.add(id); if (hurtVictim(victim, shot.power, shot.x, shot.y, 0.8, shot.info)) { freeze = Math.max(freeze, 1); sound("hit", victim); } }
}
function drawScythe({ x, y, t, info }) {
  const turn = Math.floor(t / 2) % 8, a = turn / 8 * 6.283, key = "fly" + info.id + turn; let image = heldImages.get(key);
  if (!image) heldImages.set(key, image = toImage(paintHeldWeapon({ look: info.id, style: TOOLS[info.id].style ?? "sense" }, [Math.cos(a), Math.sin(a) * 0.8], [-Math.sin(a), Math.cos(a) * 0.8]), withTones(TOOLS[info.id].tones)));
  const px = Math.round(x - camera.x), py = Math.round(y - camera.y); ctx.fillStyle = COLORS._; ctx.fillRect(px - 9, py, 18, 3); ctx.drawImage(image, px - HELD_SIZE / 2, py - 10 - HELD_SIZE / 2);
}

HELP["Kämpfen"].splice(5, 0, ["Hammer, Sense, Speer", "Alle liegen auf der Schwerttaste. Tipp im Gürtel auf die Waffe, die du nehmen willst, oder im Rucksack zweimal. Der Hammer lässt Monster taumeln, die Sense trifft viele auf einmal, der Speer reicht am weitesten.", "Jede hat eigene Schläge und eigene Kombos. Welche das sind, steht im Buch unter Kampf."]);
