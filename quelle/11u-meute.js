// DIE MEUTE: acht neue Monster. Manche ziehen in Gruppen herum, vorneweg ein Anführer mit Standarte. Er ruft Befehle, und die anderen hören drauf.
Object.assign(FOE_TONES, {
  kahlwolf: { M: "#c4aca8", c: "#97807f", C: "#6a5860", p: "#40333f", "*": "#ffe070" }, knochenschuetze: { M: "#a87448", c: "#5a4a50", C: "#40343e", p: "#2a2230", "*": "#8ce0ff" }, trommler: { "*": "#ff6a50" }, nadelbein: { "*": "#ffffff" }, halber: { "*": "#ffffff" },
  sargtraeger: { c: "#4c4450", C: "#38323e", p: "#26212c", "*": "#c8ffb0" }, sarglos: { c: "#4c4450", C: "#38323e", p: "#26212c", "*": "#c8ffb0" }, blaehling: { M: "#d4d49a", c: "#a4a468", C: "#707448", p: "#3e4430", "*": "#fffbe8" },
});
FOE_TONES.kistenmaul = { ...RUIN_KINDS[0].colors, "*": "#ff5050" };
RUIN_KINDS.forEach(({ colors }, kind) => { FOE_ART["kistenmaul" + kind] = (...pose) => FOE_ART.kistenmaul(...pose); FOE_TONES["kistenmaul" + kind] = { ...colors, "*": "#ff5050" }; }); // sieht aus wie die Truhen der Ruine, in der es sitzt
Object.assign(FOES, {
  kahlwolf: { name: "Kahlwolf", hp: 9, power: 1.5, speed: 1.02, r: 8, tall: 24, weight: 1.2, sight: 150, colors: ["#97807f", "#6a5860", "#8c1f34"],
    moves: [{ type: "leap", from: 20, to: 68, wind: 25, time: 16, speed: 3.6, rest: 46, reach: 13 }, { type: "swipe", from: 0, to: 24, wind: 21, time: 14, rest: 36, range: 26, angle: 70 }], loot: [["fleisch", 1, 2, 0.6], ["knochen", 1, 1, 0.4], ["zahn", 1, 2, 0.4]] },
  knochenschuetze: { name: "Knochenschütze", hp: 9, power: 1.7, speed: 0.56, r: 7, tall: 34, weight: 1.2, sight: 165, keep: 92, colors: ["#f0ece0", "#b8a888", "#8c7c64"],
    moves: [{ type: "shot", from: 36, to: 172, wind: 60, time: 10, rest: 62, speed: 4.4 }, { type: "swipe", from: 0, to: 26, wind: 27, time: 14, rest: 40, range: 28, angle: 70, mult: 0.8 }], loot: [["knochenpfeil", 2, 4, 0.6], ["knochen", 1, 2, 0.6], ["zahn", 1, 2, 0.4]] },
  sargtraeger: { name: "Sargträger", hp: 19, power: 2.6, speed: 0.42, r: 11, tall: 42, weight: 4, sight: 120, shield: true, colors: ["#66412a", "#8a5c38", "#8c8c9c"],
    moves: [{ type: "slam", from: 0, to: 38, wind: 45, time: 18, rest: 72, radius: 25, ahead: 15 }, { type: "charge", from: 58, to: 125, wind: 38, time: 38, speed: 2.3, rest: 70, reach: 17 }], loot: [["lindrelholz", 2, 4, 0.8], ["zahn", 2, 5, 0.6], ["fetzen", 1, 2, 0.5], ["erz", 1, 2, 0.3]] },
  trommler: { name: "Trommler", hp: 10, power: 1.2, speed: 0.78, r: 7, tall: 34, weight: 1, sight: 140, keep: 104, drums: true, colors: ["#40589c", "#c8323f", "#f0ece0"],
    moves: [{ type: "shriek", from: 0, to: 52, wind: 40, time: 24, rest: 90, radius: 58, stun: 16, cry: "drumroll" }], loot: [["knochen", 1, 2, 0.7], ["fetzen", 1, 2, 0.6], ["zahn", 1, 3, 0.5]] },
  nadelbein: { name: "Nadelbein", hp: 10, power: 1.9, speed: 0.92, r: 9, tall: 22, weight: 1.2, sight: 130, colors: ["#c8323f", "#f07078", "#b4b4c6"],
    moves: [{ type: "web", from: 52, to: 140, wind: 34, time: 12, rest: 62, speed: 2.5 }, { type: "leap", from: 0, to: 58, wind: 27, time: 15, speed: 3.6, rest: 46, reach: 13 }], loot: [["fetzen", 1, 3, 0.8], ["zahn", 1, 2, 0.4], ["erz", 1, 1, 0.25]] },
  halber: { name: "Halber", hp: 11, power: 1.3, speed: 0.62, r: 8, tall: 15, weight: 1.5, sight: 112, colors: ["#c48c68", "#8c1f34", "#684218"],
    moves: [{ type: "grab", from: 0, to: 48, wind: 30, time: 16, speed: 3, rest: 54, reach: 10 }], loot: [["fleisch", 1, 1, 0.5], ["fetzen", 1, 2, 0.6], ["knochen", 1, 1, 0.4], ["zahn", 1, 3, 0.4]] },
  blaehling: { name: "Blähling", cause: "Ein Blähling", hp: 8, power: 2.6, speed: 0.5, r: 11, tall: 31, weight: 2, sight: 130, bursts: true, colors: ["#a4a468", "#ffd866", "#c8323f"],
    moves: [{ type: "burst", from: 0, to: 32, wind: 66, time: 2, rest: 1 }], loot: [["mushroom", 1, 2, 0.6], ["kohle", 1, 2, 0.5], ["fleisch", 1, 1, 0.4], ["glutkristall", 1, 1, 0.06]] },
  kistenmaul: { name: "Kistenmaul", hp: 17, power: 2.7, speed: 0.74, r: 10, tall: 27, weight: 2.6, sight: 15, still: true, mimic: true, colors: ["#8a5c38", "#66412a", "#f07078"],
    moves: [{ type: "leap", from: 0, to: 62, wind: 28, time: 16, speed: 3.3, rest: 52, reach: 14 }], loot: [["zahn", 3, 6, 1]] },
});
[[["kahlwolf", 0.2]], [["blaehling", 0.15]], [["knochenschuetze", 0.3]], [["sargtraeger", 0.25], ["knochenschuetze", 0.15]], [["halber", 0.35], ["blaehling", 0.15]], [["nadelbein", 0.35], ["halber", 0.15]], [["nadelbein", 0.25], ["trommler", 0.12]], [["knochenschuetze", 0.25], ["sargtraeger", 0.2]]].forEach((more, kind) => RUIN_FOES[kind].push(...more));
[[["blaehling", 0.1]], [["knochenschuetze", 0.2], ["sargtraeger", 0.15]], [["halber", 0.25], ["nadelbein", 0.25]], [["sargtraeger", 0.15], ["nadelbein", 0.15]]].forEach((more, zone) => RUIN_FOES[CAVE_KIND + zone].push(...more));
[[["kahlwolf", 0.12]], [["kahlwolf", 0.15], ["knochenschuetze", 0.15]], [["halber", 0.15], ["blaehling", 0.12], ["nadelbein", 0.15]], [["nadelbein", 0.12], ["knochenschuetze", 0.12]]].forEach((more, zone) => WILD_FOES[zone].push(...more));
Object.assign(JOB_KILL, {
  kahlwolf: ["Die haben kein Fell und frieren bestimmt. Trotzdem sollen sie meine Hühner in Ruhe lassen. Ilse", "Drei Stück letzte Nacht. Mit dem Hund haben sie sich gut verstanden, das ist ja das Schlimme."],
  knochenschuetze: ["In meinem Hut steckt ein Pfeil. Der Hut war noch neu! Jupp", "Unser Schützenverein hat sich aufgelöst. Leider nur auf dem Papier. Hermann"],
  sargtraeger: ["Der Deckel gehört zu Opas Sarg. Den Rest hat er dagelassen. Bitte zurückholen, es regnet rein.", "Läuft vor dem Friedhof auf und ab und lässt keinen durch. Ich wollte doch bloß gießen. Berta"],
  trommler: ["Seit Tagen dieses Getrommel. Ich habe einen Laden und Kopfschmerzen.", "Falls es Musik sein soll: Es ist keine. ~Mit freundlichem Gruß~ Thiel"],
  nadelbein: ["Mein Nähkasten ist weg. Die Schere hat er dagelassen. Trude", "Es hat ein Gesicht wie Omas Puppe. Oma sagt, das IST ihre Puppe."],
  halber: ["Er hat mich am Knöchel gehabt. Der Stiefel ist noch da draußen, Größe 43.", "Wo die andere Hälfte ist, will ich lieber nicht wissen. Mutter Harms"],
  blaehling: ["Nicht anstechen!!! Wir streichen jetzt schon zum zweiten Mal. Fam. Kröger", "Ging hoch, als ich Guten Tag gesagt habe. Meine Augenbrauen kommen langsam wieder. Hannes"],
});

// HALTEN UND KLEBEN: Der Halbe hält dich fest, Nadelbeins Fäden machen dich langsam
let grabbed = null, webbed = 0; // wer dich hält / bis wann die Fäden kleben
PACES.push(() => webbed > clock ? 0.42 : 1);
const GRAB_NEED = 5;
function wriggle() { // jeder Druck auf eine Kampftaste reißt ein bisschen
  if (!grabbed) return false;
  if (clock - grabbed.last < 5) return true;
  grabbed.last = clock; grabbed.left--; shakeScreen(3); sound("tug"); burst(hero.x + 8, hero.y + 14, 2, ["#c48c68", "#6c584a"], 3, 0.7);
  if (grabbed.left <= 0) { const { foe } = grabbed; grabbed = null; stunFoe(foe, 90); const [hx, hy] = feet(), n = heroFrom(foe) || 1; foe.vx = (foe.x - hx) / n * 3; foe.vy = (foe.y - hy) / n * 3; vitals.safe = Math.max(vitals.safe, clock + 24); sound("release", null, 0.6); }
  return true;
}
function updateHold() {
  if (!grabbed) return;
  const { foe } = grabbed, [hx, hy] = feet(); grabbed.t++;
  if (foe.gone || vitals.dead || foe.state !== "hold" || heroFrom(foe) > 40 || grabbed.t > 260) { if (!foe.gone && foe.state === "hold") { foe.move = foe.kind.moves[0]; setFoe(foe, "rest"); } grabbed = null; return; }
  hero.moving = false; foe.x += (hx - foe.dir * 13 - foe.x) * 0.3; foe.y += (hy + 1 - foe.y) * 0.3;
  if (grabbed.t % 56 === 40 && clock >= vitals.safe) { vitals.life -= foe.power * 0.5 * (1 - armorShare()); vitals.hurtAt = clock; vitals.cause = foe.kind.name; sound("gulp"); shakeScreen(2); burst(hx, hy, 4, ["#c8323f", "#8c1f34"], 5, 0.7); if (vitals.life <= 0.01) die(); }
}
const heldFast = () => !!grabbed || !!seat;

Object.assign(MOVES, {
  shot(foe, move, t) { // ein Pfeil, genau dahin, wo die rote Linie war
    if (t !== 1) return; castBolt(foe, foe.x + foe.ax * 12, foe.y - 7 + foe.ay * 12, Math.atan2(foe.ay, foe.ax), { kind: foe.chief ? "firearrow" : "arrow", speed: move.speed, life: 62, power: foe.power, size: 2 }); sound("bowshot", foe);
  },
  web(foe, move, t) { if (t === 1) castBolt(foe, foe.x, foe.y - 10, Math.atan2(foe.ay, foe.ax), { kind: "web", speed: move.speed, life: 80, power: foe.power * 0.3, size: 4 }); },
  grab(foe, move, t) { // wirft sich nach vorne und hält fest
    pushFoe(foe, foe.ax * move.speed, foe.ay * move.speed); foe.z = Math.sin(t / move.time * Math.PI) * 5;
    if (foe.done || grabbed || heroFrom(foe) > move.reach + 6) return;
    const result = hitHero(foe, foe.power * 0.6, { push: 0.6 }); if (!struck(result)) return; foe.done = true;
    if (result === "hit") { grabbed = { foe, left: GRAB_NEED, last: clock, t: 0 }; vitals.px = vitals.py = 0; foe.z = 0; setFoe(foe, "hold"); swing = null; sword.queue = []; sword.since = 0; hint("grab", "Er hat dich am Bein! Hämmer auf die Schwerttaste, dann lässt er los.", 5200, { now: true }); }
  },
  burst(foe, move, t) { if (t !== 1) return; foe.popped = true; explode(foe.x, foe.y - 6, { power: foe.power * 5, range: 40, sore: foe.power, cause: "Ein Blähling", quiet: true }); killFoe(foe, foe.last ?? {}); },
});
function foeSpecial(foe) { // Dinge, die nur die Neuen haben. true = mehr passiert in diesem Schritt nicht
  if (foe.state === "hold") { foe.dir = heroFrom(foe) && feet()[0] > foe.x ? 1 : -1; if (!grabbed || grabbed.foe !== foe) setFoe(foe, "chase"); return true; }
  if (foe.kind.bursts && foe.state === "wind" && foe.t % 13 === 1) sound("fizz", foe, 0.7 + foe.t / 60);
  if (foe.kind.shield && !foe.bare) { // der Deckel dreht sich nur langsam mit
    const [hx, hy] = feet(), want = Math.atan2(hy - foe.y, hx - foe.x); foe.face ??= want;
    if (foe.state === "chase" || foe.state === "rest") { const off = roundTurn(want - foe.face); foe.face += Math.sign(off) * Math.min(Math.abs(off), 0.032); } else if (foe.state === "wind") foe.face = Math.atan2(foe.ay, foe.ax);
  }
  return false;
}
const roundTurn = a => Math.atan2(Math.sin(a), Math.cos(a)); // Winkel zwischen -180 und 180 Grad
function shielded(foe, damage, dx, dy, info) { // steckt der Deckel den Treffer weg?
  if (!foe.kind.shield || foe.bare || !["chase", "idle", "rest"].includes(foe.state) || (foe.state === "rest" && foe.t < 34) || (!dx && !dy)) return false;
  const n = Math.hypot(dx, dy), front = -(dx * Math.cos(foe.face ?? 0) + dy * Math.sin(foe.face ?? 0)) / n; if (front < 0.2) return false;
  const heavy = !!SWINGS[info.type]?.heavy || info.blast || info.type === "heavy"; foe.lid = (foe.lid ?? foe.max * 0.9) - damage * (heavy ? 2.6 : 0.5); foe.hurtAt = clock;
  if (foe.state === "idle") { setFoe(foe, "chase"); foe.hunt = true; }
  const x = foe.x + Math.cos(foe.face ?? 0) * 10, y = foe.y + Math.sin(foe.face ?? 0) * 6; burst(x, y, 16, ["#8a5c38", "#66412a", "#e0bc84"], heavy ? 9 : 4, 1); sound("wallhit", foe, 1.2); foe.vx += dx / 9; foe.vy += dy / 9;
  if (foe.lid <= 0) { foe.bare = true; foe.look = "sarglos"; burst(x, y, 14, ["#8a5c38", "#66412a", "#ffd866", "#452a20"], 26, 1.7); sound("break", foe, 1.4); shakeScreen(5); stunFoe(foe, 80); announce("Der Sargdeckel ist hin!", 1500); }
  else hint("lid", "Der Deckel hält alles ab. Lauf um ihn herum, warte, bis er ausholt, oder nimm einen Hammer.", 5200, { now: true });
  return true;
}
function swellUp(foe, info) { // ein Blähling stirbt nicht, er platzt
  if (!foe.kind.bursts || foe.popped) return false;
  Object.assign(foe, { popped: true, hp: 0.1, last: info, move: { type: "burst", wind: 30, time: 2, rest: 1 } }); setFoe(foe, "wind"); foe.t = 0; sound("fizz", foe, 1.6); return true;
}
function boltHits(bolt) { // was ein Geschoss außer Schaden anrichtet
  if (bolt.kind === "web") { webbed = clock + 170; sound("cut"); hint("web", "Fäden an den Beinen! Roll dich weg, dann reißen sie.", 3800, { now: true }); }
}
function shakeOffWeb() { if (webbed <= clock) return; webbed = 0; burst(hero.x + 8, hero.y + 13, 3, ["#f0ece0", "#c8d0d8"], 8, 0.9); sound("cut"); }

// KISTENMAUL: steht in manchen Ruinen herum und wartet, dass jemand den Deckel anfasst
function boxSpot(ruin) { // freier Platz in der Ruine, für dieselbe Ruine immer derselbe
  if (ruin.box !== undefined) return ruin.box; ruin.box = null;
  if (ruin.cave || random(ruin.left, ruin.top, 861) > 0.26) return null;
  const list = []; for (let y = ruin.top + 1; y < ruin.bottom; y++) for (let x = ruin.left + 1; x < ruin.right; x++) { const tile = tileAt(x, y); if (tile.ruin === ruin && !tile.part && !tile.object && !tile.thing && !tile.item && !isSolid(x, y) && isSolid(x, y - 1) && !isSolid(x, y + 1)) list.push([x, y]); }
  return ruin.box = list[Math.floor(random(ruin.left, ruin.top, 862) * list.length)] ?? null;
}
function updateBoxes() {
  if (clock % 36 || clock < MINUTE * 6 || vitals.dead || heroRoom) return;
  for (const ruin of ruinsNear()) {
    if (ruin.guard && !slain.has(ruin.id)) continue;
    const spot = boxSpot(ruin); if (!spot) continue; const key = spot + "", x = spot[0] * TILE + 8, y = spot[1] * TILE + 15;
    if (nestRest.get(key) > clock || foes.some(foe => foe.box === key) || !offScreen(x, y, 8) || heroFrom({ x, y }) > 260 || placed.has(key)) continue;
    const foe = spawnFoe("kistenmaul", x, y, { level: RUIN_KINDS[ruin.kind].zone, state: "still" }); foe.box = key; foe.look = "kistenmaul" + ruin.kind; foe.skin = ruin.kind;
  }
}
const fakeChest = (x, y) => foes.length ? foes.find(foe => foe.kind.mimic && foe.state === "still" && !foe.gone && Math.floor(foe.x / TILE) === x && Math.floor((foe.y - 4) / TILE) === y) : null;
function wakeBox(foe) { setFoe(foe, "wake"); foe.dir = feet()[0] > foe.x ? 1 : -1; sound("scream", foe, 0.8); sound("chest", foe); shakeScreen(6); shockMind(6); burst(foe.x, foe.y, 10, ["#8a5c38", "#ffd866", "#8c1f34"], 14, 1.2); hint("box", "Die Truhe hat Zähne! Hau vorher mal drauf, dann weißt du Bescheid.", 4200); }
function boxFalls(foe) { nestRest.set(foe.box ?? "", clock + NEST_REST * 8); for (const [id, count] of rollLoot("chest", foe.level)) dropItem(id, count, foe.x + (Math.random() - 0.5) * 10, foe.y); }

// ANFÜHRER UND BEFEHLE
const PACKS = [ // je Gegend: Anführer und wer mitläuft [Sorte, mindestens, höchstens], w = Gewicht
  [{ w: 3, chief: "kahlwolf", rest: [["kahlwolf", 2, 3]] }, { w: 2, chief: "moosling", rest: [["wurzling", 2, 3], ["trommler", 1, 1]] }],
  [{ w: 2, chief: "kahlwolf", rest: [["kahlwolf", 3, 3]] }, { w: 3, chief: "verlorener", rest: [["sargtraeger", 1, 1], ["knochenschuetze", 1, 2], ["verlorener", 0, 1]] }, { w: 1, chief: "knochenschuetze", rest: [["knochenschuetze", 1, 2], ["trommler", 1, 1]] }],
  [{ w: 3, chief: "genaehter", rest: [["halber", 2, 3], ["blaehling", 1, 1]] }, { w: 3, chief: "nadelbein", rest: [["nadelbein", 2, 3]] }, { w: 1, chief: "kahlwolf", rest: [["kahlwolf", 3, 4]] }],
  [{ w: 3, chief: "maskentraeger", rest: [["sargtraeger", 1, 1], ["knochenschuetze", 1, 2], ["trommler", 1, 1]] }, { w: 2, chief: "sargtraeger", rest: [["halber", 1, 2], ["blaehling", 1, 2], ["trommler", 1, 1]] }, { w: 2, chief: "kahlwolf", rest: [["kahlwolf", 4, 4]] }],
];
const CHIEF_NAMES = { kahlwolf: ["Grindmaul", "Einohr", "Schorf", "Kaltnase", "Der alte Rüde"], moosling: ["Klumpfuß", "Der dicke Enno", "Bollo"], verlorener: ["Alter Wilm", "Stiller Arne", "Schiefzahn"], knochenschuetze: ["Knochen-Hinnerk", "Der lange Veit", "Klapperjost"], genaehter: ["Würger Thies", "Fleischhauer Kurt", "Naht-Otto"], nadelbein: ["Tante Elend", "Die feine Hedwig", "Stichlinde"], maskentraeger: ["Gevatter Lump", "Der Vorleser", "Herr von Und"], sargtraeger: ["Der Bestatter", "Gruben-Gerd", "Deckel-Hans"] };
const HERS = new Set(["Tante Elend", "Die feine Hedwig", "Stichlinde"]);
let packs = [], nextPack = 0, chiefs = 0; // chiefs = wie viele Anführer schon gefallen sind
const packRole = ({ kind }) => kind.drums ? "drum" : kind.shield ? "shield" : kind.keep && !kind.flies ? "shoot" : "melee";
function makeChief(foe, name) { Object.assign(foe, { chief: name ?? CHIEF_NAMES[foe.type]?.[Math.floor(Math.random() * CHIEF_NAMES[foe.type].length)] ?? "Der Größte", hp: foe.hp * 2.4, max: foe.max * 2.4, power: foe.power * 1.2 }); foe.kind = { ...foe.kind, weight: foe.kind.weight + 1.4 }; return foe; }
function startPack(level, spot, { list = PACKS[level], hunt = true } = {}) {
  const plan = pickWeighted(list.map(one => [one, one.w])), members = [], add = type => { for (let n = 0; n < 12; n++) { const x = spot[0] + (Math.random() - 0.5) * 70, y = spot[1] + (Math.random() - 0.5) * 60; if (n < 11 && foeSolid(Math.floor(x / TILE), Math.floor(y / TILE))) continue; members.push(spawnFoe(type, x, y, { level, state: "idle", hunt })); return members.at(-1); } };
  const chief = makeChief(add(plan.chief)); for (const [type, min, max] of plan.rest) for (let n = min + Math.floor(Math.random() * (max - min + 1)); n > 0; n--) add(type);
  const pack = { chief, name: chief.chief, members, size: members.length, order: "ring", t: 0, until: 120, turn: Math.random() * 6.28, way: Math.random() < 0.5 ? 1 : -1, sign: -99, seen: false, over: false };
  for (const foe of members) foe.pack = pack; packs.push(pack); return pack;
}
function giveOrder(pack, order) {
  Object.assign(pack, { order, t: 0, until: { ring: 150, strike: 125, back: 130 }[order] + Math.random() * 50, sign: clock });
  const { chief } = pack; sound(chief.type === "kahlwolf" ? order === "strike" ? "snarl" : "howl" : order === "strike" ? "warcry" : "signal", chief, order === "strike" ? 1.5 : 1.2);
  if (order === "strike") { rings.push({ x: chief.x, y: chief.y - 10, t: 0, size: 60, life: 20, slow: true, tint: "200, 50, 63" }); pack.members.forEach((foe, i) => { foe.cool = 12 + i * 13; }); hint("chief", "Der mit der Standarte gibt die Befehle. Ruft er, greifen alle zugleich an. Hol ihn dir zuerst!", 5600); }
  if (order === "back") chief.hp = Math.min(chief.max, chief.hp + chief.max * 0.08);
}
function scatter(pack) { // ohne Anführer laufen sie auseinander
  pack.over = true; for (const foe of pack.members) { foe.pack = null; if (["still", "rise", "trapped"].includes(foe.state)) continue; foe.panic = clock + 190 + Math.random() * 130; if (["wind", "hit", "rest"].includes(foe.state) && !foe.popped) { foe.move = null; setFoe(foe, "chase"); } }
  if (pack.members.length) announce(`Ohne ${pack.name} laufen sie auseinander.`, 2800);
}
function chiefFalls(foe) {
  chiefs++; const { x, y, level } = foe; for (const [id, count] of rollLoot("chest", level)) dropItem(id, count, x + (Math.random() - 0.5) * 16, y); dropItem("zahn", 4 + Math.floor(Math.random() * 5), x, y); dropItem("funke", 2, x, y);
  if (Math.random() < 0.4) dropItem(...(level > 1 && Math.random() < 0.5 ? ["brandpfeil", 6] : ["knallschaedel", 2]), x, y); sound("release", foe);
}
function updatePacks() {
  for (const pack of packs) {
    pack.members = pack.members.filter(foe => !foe.gone); const { chief, members } = pack; if (!members.length) { pack.over = true; continue; }
    if (chief.gone) { chief.hp > 0 ? pack.over = true : scatter(pack); continue; }
    if (!pack.seen) { if (members.some(foe => foe.state === "chase" && heroFrom(foe) < 200)) { pack.seen = true; for (const foe of members) if (foe.state === "idle") { foe.hunt = true; setFoe(foe, "chase"); } announce(`${pack.name} und ${HERS.has(pack.name) ? "ihre" : "seine"} Meute haben dich gewittert.`, 3600); sound(chief.type === "kahlwolf" ? "howl" : "signal", chief, 1.4); } continue; }
    pack.turn += 0.006 * pack.way; if (++pack.t < pack.until || ["stun", "trapped"].includes(chief.state)) continue;
    const weak = chief.hp < chief.max * 0.45 || members.length <= pack.size / 2; giveOrder(pack, pack.order !== "strike" ? "strike" : weak && Math.random() < 0.6 ? "back" : "ring");
  }
  if (packs.some(pack => pack.over)) packs = packs.filter(pack => !pack.over);
  if (clock % 46 === 0) for (const foe of foes) if (foe.kind.drums && !foe.gone && foe.state === "chase" && heroFrom(foe) < 230) { // Trommelschlag: die anderen werden schneller
    const near = foes.filter(one => one !== foe && !one.gone && !one.boss && Math.hypot(one.x - foe.x, one.y - foe.y) < 140); if (!near.length) continue;
    for (const one of near) one.hurry = clock + 60; foe.beat = clock; sound("drum", foe, 1.4); rings.push({ x: foe.x, y: foe.y - 6, t: 0, size: 44, life: 16, slow: true, tint: "224, 168, 52" });
  }
  if (clock % 60 || clock < nextPack || vitals.dead || landHere) return; // Zeit für eine neue Meute?
  if (!nextPack) { nextPack = clock + MINUTE * 12; return; }
  const [hx, hy] = feet(), level = zoneAt(depth(hx / TILE, hy / TILE)), blade = TOOLS[swordFor()]?.level ?? 0; nextPack = clock + 60 * 25;
  if (blade < Math.min(4, level + 2) || siege || heroRoom || packs.length || foes.filter(foe => !foe.gone).length > 2 || wakeful() || Math.hypot(hx / TILE - places[0].doorX, hy / TILE - places[0].doorY) < 16) return;
  const spot = freeSpot(hx, hy, 210, 290); if (spot) { startPack(level, spot); nextPack = clock + MINUTE * (8 + Math.random() * 7); nextWild = Math.max(nextWild, clock + 60 * 90); }
}
function packPlace(foe, pack) { // wo er stehen soll: [Winkel um den Helden, Abstand]
  const [hx, hy] = feet(), now = Math.atan2(foe.y - hy, foe.x - hx), role = packRole(foe), same = pack.members.filter(one => packRole(one) === role), i = same.indexOf(foe);
  if (pack.order === "back") return [now, role === "melee" ? 98 : 112];
  if (role === "shield") { const cover = pack.members.find(one => ["shoot", "drum"].includes(packRole(one))) ?? pack.chief; return [cover === foe ? now : Math.atan2(cover.y - hy, cover.x - hx) + i * 0.6, 48]; }
  if (role !== "melee") return [pack.turn + 3.14 + (i - (same.length - 1) / 2) * 0.55, role === "drum" ? 112 : 96];
  return [pack.turn + i / Math.max(2, same.length) * 6.283, foe === pack.chief ? 76 : 60];
}
function packMove(foe, far, busy) { // true = er hört auf den Befehl und hat sich schon bewegt
  const speed = foe.kind.speed * 1.12;
  if (foe.panic > clock) { approach(foe, foe.kind.speed * 1.3, true); if (foe.stuck > 24) foe.panic = 0; return true; }
  const { pack } = foe; if (!pack || pack.over || !pack.seen || foe.siege) return false;
  if (far > 150) { approach(foe, speed * 1.1); return !foe.tear; }
  const role = packRole(foe); if (pack.order === "strike" && role !== "drum") return false;
  if (foe.cool <= 0 && busy < 1 && (role === "shoot" ? far > 60 : pack.order === "ring" && far < 27)) return false; // zu nahe dran gibt es trotzdem eins drauf, und Schützen schießen weiter
  const [angle, reach] = packPlace(foe, pack), [hx, hy] = feet(), now = Math.atan2(foe.y - hy, foe.x - hx), off = roundTurn(angle - now), step = now + Math.sign(off) * Math.min(Math.abs(off), 16 / Math.max(26, far));
  const dx = hx + Math.cos(step) * reach - foe.x, dy = hy + Math.sin(step) * reach - foe.y, left = Math.hypot(dx, dy); if (left > 4) walkFoe(foe, dx / left * Math.min(speed, left), dy / left * Math.min(speed, left)); turnTo(foe, hx);
  if (foe.stuck > 34) { pack.way *= -1; foe.stuck = 0; }
  return true;
}

// ZEICHNEN: Standarte, Befehle, Ziellinie, Fäden
const bannerImages = [0, 1, 2].map(frame => { const p = new Painter(20, 52, 41); p.rect(4, 9, 2, 42, x => x ? "U" : "t"); p.rect(1, 12, 9, 2, (x, y) => y ? "U" : "t"); ball(p, 5, 5, 3.6, 3.4, ["w", "e", "E"], 0.1); p.rect(3, 5, 2, 2, "k"); p.rect(6, 5, 2, 2, "k"); p.rect(4, 8, 3, 1, (x) => x % 2 ? "k" : "e");
  for (let x = 0; x < 13; x++) { const sway = Math.round(Math.sin(x * 0.7 + frame * 2.1) * x * 0.13), end = 15 + (mix(x, 3, 41) * 7 | 0) - (x > 9 ? 3 : 0); for (let y = 0; y < end; y++) p.put(6 + x, 14 + y + sway, y === 0 || x === 12 ? "x" : (x * 3 + y) % 11 === 0 ? "7" : x % 5 === 4 ? "9" : "r"); } p.line(10, 18, 14, 24, "w"); p.line(14, 18, 10, 24, "w"); return toImage(p.outline().rows); });
const ORDER_SIGNS = Object.fromEntries(Object.entries({
  ring: ["..www..", ".w...w.", "w.....w", "w..r..w", "w.....w", ".w...w.", "..www.."], strike: ["r.....r", ".r...r.", "..r.r..", "...r...", "..r.r..", ".r...r.", "r.....r"], back: ["...g...", "..ggg..", ".g.g.g.", "g..g..g", "...g...", "...g...", "...g..."],
}).map(([id, rows]) => { const p = new Painter(11, 11); p.rect(0, 0, 11, 11, "k"); p.rect(1, 1, 9, 9, "n"); p.stamp({ rows: rows.map(row => [...row]) }, 2, 2); return [id, toImage(p.rows)]; }));
const chiefTints = new WeakMap(), chiefOf = image => tinted(chiefTints, image, "rgba(120, 12, 34, 0.26)", "source-atop");
function drawBanner(foe, cx, bottom, top) { ctx.drawImage(bannerImages[Math.floor((clock + foe.homeX) / 11) % 3], cx - 5 - foe.dir * 5, Math.min(top - 14, bottom - 52)); }
const bowHigh = far => 13 * Math.max(0, 1 - far / 60); // der Pfeil startet oben am Bogen und sinkt bis auf Brusthöhe
GROUND_PAINTERS.push(() => { // Ziellinie der Schützen: weiß, solange er dir folgt, dann rot und fest
  for (const foe of foes) if (!foe.gone && foe.state === "wind" && foe.move.type === "shot") {
    const fixed = foe.t >= foe.move.wind * 0.6, x = foe.x + foe.ax * 12 - camera.x, y = foe.y - 7 + foe.ay * 12 - camera.y; ctx.fillStyle = fixed ? "rgba(240, 64, 88, 0.85)" : "rgba(240, 236, 224, 0.35)";
    for (let s = 0; s < 176; s += fixed ? 4 : 7) ctx.fillRect(Math.round(x + foe.ax * s), Math.round(y + foe.ay * s - bowHigh(s)), 2, fixed ? 2 : 1);
  }
});
OVER_PAINTERS.push(() => {
  for (const foe of foes) {
    if (foe.gone || foe.hidden || !foe.chief || ["still", "rise"].includes(foe.state)) continue; const { image } = foePose(foe), x = Math.round(foe.x) - camera.x, top = Math.round(foe.y) - camera.y - Math.max(image.height, 52);
    if (foe.pack?.seen) { const y = Math.max(34, top - 6), age = clock - foe.pack.sign; writeText(foe.chief, x, y, "#ffd866"); if (age < 62) ctx.drawImage(ORDER_SIGNS[foe.pack.order], x - 5, y - 14 - Math.round(Math.max(0, 8 - age) ** 2 / 8)); }
  }
  if (!grabbed) return; const x = Math.round(hero.x) + 8 - camera.x, y = Math.round(hero.y) - camera.y; drawBar(x - 10, y - 12, 20, 1 - grabbed.left / GRAB_NEED, "#ffd866"); if ((clock >> 3) % 2) writeText("!", x, y - 24, "#ffd866");
});
function drawWeb(x, y) { // weiße Fäden um die Beine der Figur
  if (webbed <= clock) return; const thin = webbed - clock < 40; ctx.fillStyle = "#f0ece0"; for (let i = 0; i < (thin ? 3 : 6); i++) { ctx.fillRect(x + 3 + (i * 5) % 7, y + 10 + (i * 3) % 5, 4, 1); } ctx.fillStyle = "#97a2b0"; for (let i = 0; i < 4; i++) ctx.fillRect(x + 1 + i * 4, y + 15, 3, 1);
}
Object.assign(BOLT_COLORS, { arrow: ["#f0ece0", "#b8a888", "#8c7c64"], firearrow: ["#fffbe8", "#ffb040", "#e8541c"], web: ["#f0ece0", "#c8d0d8", "#97a2b0"] });
function drawFlying(bolt) { // Pfeile und Fadenknäuel. true = schon gemalt
  const { kind, x, y, vx, vy, t } = bolt, px = Math.round(x - camera.x), py = Math.round(y - camera.y - (kind.endsWith("arrow") && !bolt.back ? bowHigh(t * 4.4) : 0));
  if (kind === "arrow" || kind === "firearrow") { ctx.fillStyle = COLORS._; ctx.fillRect(px - 4, Math.round(y - camera.y) + 8, 8, 1); ctx.drawImage(arrowTurned(kind === "arrow" ? "knochenpfeil" : "brandpfeil", Math.atan2(vy, vx)), px - 11, py - 11); if (kind === "firearrow") addLight("torch", x, y); return true; }
  if (kind !== "web") return false;
  ctx.fillStyle = "#97a2b0"; ctx.fillRect(px - 4, py - 3, 8, 6); ctx.fillStyle = "#c8d0d8"; ctx.fillRect(px - 3, py - 4, 6, 8); ctx.fillStyle = "#f0ece0"; for (let i = 0; i < 4; i++) { const a = t * 0.3 + i * 1.57; ctx.fillRect(Math.round(px + Math.cos(a) * 5), Math.round(py + Math.sin(a) * 4), 2, 1); } ctx.fillRect(px - 2, py - 2, 3, 2); return true;
}

// WER HIER RUMLÄUFT: Das Buch merkt sich, wen du schon getroffen hast
let met = {}; // Sorte → wie oft erschlagen
const FOE_NOTES = {
  wurzling: "Springt einen an, sobald man nah genug ist. Ein Schritt zur Seite reicht, danach hängt er kurz in der Luft.", moosling: "Langsam, haut aber kräftig auf den Boden. Raus aus dem roten Kreis, dann von der Seite drauf.", verlorener: "War mal ein Mensch. Holt weit aus, das kann man gut abwehren.",
  aaskraehe: "Kreist erst und stürzt sich dann runter. Schild hoch oder im Sturzflug erwischen.", nebelfrau: "Geht durch Wände. Ihr Schrei macht steif: Wenn der Ring kommt, abrollen.", genaehter: "Rennt los wie ein Stier. Vor eine Wand stellen und im letzten Moment weggehen.",
  egelbrut: "Wühlt sich unter der Erde ran. Wo der Hügel aufhört, kommt sie raus. Saugt sich am Biss gesund.", maskentraeger: "Schießt drei Lichter hintereinander. Gut abgewehrt fliegen sie zurück zu ihm.", astlaeufer: "Steht da wie ein Baum, bis man vorbeiläuft. Hat ein Gesicht, wenn man genau hinguckt.",
  horcher: "Blind, hört aber alles. Schild gedrückt halten, dann schleicht man an ihm vorbei.", ertrunkener: "Hängt manchmal an der Angel. Wird im Trockenen nicht freundlicher.",
  kahlwolf: "Kommt selten allein. Einer lenkt ab, der andere beißt von hinten. Hilft: Rücken an einen Felsen und warten.", knochenschuetze: "Zielt lange, trifft dafür genau. Wird die Linie rot, geh zur Seite. Pfeile kann man auch zurückschicken.",
  sargtraeger: "Durch den Deckel kommt von vorne nichts durch. Warten, bis er ausholt, oder um ihn herum. Ein Hammer macht Kleinholz draus.", trommler: "Tut selber kaum was. Solange er trommelt, sind aber alle anderen schneller. Den zuerst.",
  nadelbein: "Wirft Fäden, dann kommt man kaum vom Fleck. Abrollen zerreißt sie.", halber: "Packt einen am Bein und lässt nicht los. Auf die Schwerttaste hämmern, bis er aufgibt.", blaehling: "Platzt. Am besten aus der Ferne abschießen, wenn er gerade bei den anderen steht.", kistenmaul: "Sieht aus wie eine Truhe. Einmal draufhauen, bevor man reinfasst.",
};
function foeGone(foe) { const { type, own, phantom, boss } = foe; if (!phantom) toughen(foeGrit(foe)); if (!own && !phantom && !boss && type in FOE_NOTES) met[type] = (met[type] ?? 0) + 1; }
STEPS.push(() => { if (clock % 40) return; for (const foe of foes) if (!foe.gone && !foe.phantom && foe.type in FOE_NOTES && !(foe.type in met) && !["still", "rise", "idle"].includes(foe.state) && heroFrom(foe) < 130) met[foe.type] = 0; });
function foePages() { // Kapitel im Buch unter Kampf
  const list = Object.keys(FOE_NOTES).filter(type => type in met); if (!list.length) return [];
  return [element("h3", "Wer hier rumläuft"), chapter("Monster", `${list.length} von ${Object.keys(FOE_NOTES).length}`, () => list.map(type => {
    const row = element("div", undefined, "beast"), shot = new Image(), { image } = foeImage(type, FOES[type].mimic ? "wind" : "walk", 0), text = element("div"); shot.src = image.toDataURL(); shot.alt = ""; shot.style.width = `calc(var(--u) * ${image.width})`;
    text.append(element("h3", FOES[type].name), element("p", FOE_NOTES[type]), element("small", met[type] ? `${met[type]} erschlagen` : "Noch keinen erwischt")); row.append(shot, text); return row;
  }))].flat();
}
remember("meute", () => ({ met, nextPack, chiefs }), data => { met = { ...data?.met }; nextPack = data?.nextPack ?? 0; chiefs = data?.chiefs ?? 0; packs = []; grabbed = null; webbed = 0; });

Object.assign(SOUNDS, {
  snarl: [0.55, 0.15, sing("sawtooth", 96, 70, 0.55, 0.5, { cut: 900, trem: [27, 0.8], attack: 0.05 }), rush(900, 500, 0.5, 0.5, { q: 1.4, attack: 0.06 })],
  clack: [0.4, 0.15, () => series(3, i => [rush(chance(2300, 3200), 1500, 0.025, 0.9, { q: 3, at: i * chance(0.07, 0.12) }), sing("triangle", chance(900, 1200), 800, 0.04, 0.3, { at: i * 0.09 })])],
  drum: [0.62, 0.3, thump(128, 62, 0.2, 1.1), rush(420, 180, 0.09, 0.8, low), rush(1900, 1200, 0.03, 0.35)],
  drumroll: [0.5, 0.25, ...series(9, i => [thump(150 - i * 3, 74, 0.09, 0.4 + i * 0.06, i * 0.045), rush(1700, 1100, 0.02, 0.3, { at: i * 0.045 })])],
  needles: [0.32, 0.1, () => series(6, i => [sing("triangle", chance(3000, 4200), 2600, 0.03, 0.3, { at: i * chance(0.05, 0.08) })])],
  drag: [0.42, 0.1, rush(420, 260, 0.5, 1, { attack: 0.18, q: 0.8 }), sing("sawtooth", 112, 92, 0.5, 0.16, { cut: 520, attack: 0.2, trem: [9, 0.7] })],
  bubble: [0.42, 0.1, () => series(4, i => [sing("sine", chance(160, 240), chance(300, 460), 0.09, 0.6, { at: i * 0.11 })])],
  fizz: [0.4, 0, rush(3800, 6200, 0.26, 0.8, { attack: 0.03, ...high }), sing("sawtooth", 180, 320, 0.24, 0.12, { cut: 900 })],
  tug: [0.5, 0, rush(700, 1400, 0.09, 1, { q: 1.2 }), thump(150, 90, 0.07, 0.6)],
  signal: [0.55, 0.6, sing("sawtooth", 147, 147, 0.34, 0.4, { cut: 760, attack: 0.05 }), sing("sawtooth", 196, 194, 0.62, 0.42, { cut: 820, at: 0.32, attack: 0.05 }), sing("sawtooth", 98, 97, 0.9, 0.2, { cut: 500, attack: 0.08 })],
  warcry: [0.6, 0.45, sing("sawtooth", 190, 250, 0.42, 0.4, { cut: 1100, attack: 0.04, trem: [19, 0.5] }), sing("sawtooth", 143, 188, 0.42, 0.34, { cut: 900, attack: 0.04, trem: [23, 0.5] }), rush(900, 1500, 0.4, 0.5, { q: 1.2, attack: 0.05 }), thump(110, 50, 0.2, 0.6, 0.02)],
});
Object.assign(VOICES, { kahlwolf: ["snarl", 1.2], knochenschuetze: ["clack", 1.4], sargtraeger: ["groan", 0.5], trommler: ["giggle", 0.9], nadelbein: ["needles", 1.4], halber: ["drag", 1.4], blaehling: ["bubble", 1.4], kistenmaul: ["creak", 1.1] });
STEPS.push(() => { updateHold(); updateBoxes(); updatePacks(); });
HELP["Kämpfen"].splice(9, 0, ["Meuten", "Manche Monster ziehen zusammen los. Der mit der Standarte ist der Anführer. Über ihm siehst du, was er ruft: Beim Kreis umzingeln sie dich, beim roten Kreuz greifen alle zugleich an, beim Pfeil ziehen sie sich zurück.", "Fällt der Anführer, laufen die anderen erst mal weg. Wen du schon getroffen hast, steht im Buch unter Kampf."]);
