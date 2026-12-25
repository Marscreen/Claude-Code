// WÄCHTERBÄUME: Wer das Herz eines Riesen einpflanzt, bekommt einen Baum, der auf ihn aufpasst
const HEART_OF = { lindrel: "moosherz", eldgrey: "stillherz", greyred: "blutherz", aurgrey: "goldherz" }, KEEPER_TIME = MINUTE * 6, KEEPER_RING = [0, 56, 88]; // so lange wächst er, so weit reicht er je Stufe
const KEEPERS = {
  moosherz: { kind: "lindrel", name: "Moosherz", glow: [150, 235, 110], does: "heilt dich", text: "Pflanz es draußen ein. Daraus wird ein Baum, der dich heilt, solange du in der Nähe bist.",
    lines: ["Die Rinde ist warm, und drinnen klopft es ganz gemütlich.", "Jemand summt im Stamm, leise und ziemlich falsch.", "Sie klopft gar nicht mehr. Anscheinend gefällt es ihr hier."] },
  stillherz: { kind: "eldgrey", name: "Stillherz", glow: [150, 190, 255], does: "beruhigt dich und hält den Verfolger fern", text: "Pflanz es draußen ein. Daraus wird ein Baum, der dich beruhigt und den Verfolger fernhält.",
    lines: ["Er zählt leise vor sich hin.", "Er ist bei siebenhundertzwölf und hat keine Eile.", "Hier ist es schön ruhig."] },
  blutherz: { kind: "greyred", name: "Blutherz", glow: [255, 70, 80], does: "schlägt mit den Wurzeln nach Monstern", text: "Pflanz es draußen ein. Daraus wird ein Baum, der mit den Wurzeln nach Monstern schlägt.",
    lines: ["Zwischen den Wurzeln liegen ein paar Knochen. Er räumt selber auf.", "Das Herz klopft schneller, wenn draußen etwas herumläuft.", "Vorsicht, Dornen."] },
  goldherz: { kind: "aurgrey", name: "Goldherz", glow: [255, 200, 90], does: "hält alle Monster von seinem Licht fern", text: "Pflanz es draußen ein. Daraus wird ein Baum, an den sich kein Monster herantraut.",
    lines: ["Ein Gesicht hält Wache, die anderen schlafen.", "Er schaut die ganze Zeit zum Waldrand.", "Unter dem Baum ist es so hell, dass man lesen könnte."] },
};
const keeperStage = thing => (thing.grown ?? 0) >= KEEPER_TIME ? 2 : (thing.grown ?? 0) >= KEEPER_TIME / 3 ? 1 : 0;
for (const [id, { kind, name, text, glow }] of Object.entries(KEEPERS)) {
  newItem(id, { name, text, art: heartIcon(kind), place: id });
  THINGS[id] = { name: "Wächterbaum", item: true, fits: (x, y) => {
    const { ground, floor } = tileAt(x, y); if (floor || ["water", "boards", "flags"].includes(ground)) return "Das Herz braucht Erde oder Gras."; if (x > FAR || roomAt(x, y)) return "Drinnen wächst es nicht. Pflanz es draußen ein.";
    for (const [key, thing] of placed) if (thing.id === id) { const [px, py] = key.split(",").map(Number); if (Math.hypot(px - x, py - y) < 11) return "Hier steht schon so einer. Zwei gleiche brauchen mehr Abstand."; } return true;
  } };
  [30, 62, 96].forEach((radius, stage) => { LIGHTS[id + stage] = makeLight(radius, [0, 0, 0], 0.7 + stage * 0.1); LIGHTS[id + stage + "Glow"] = makeLight(radius, glow, 0.16 + stage * 0.02); });
}
const keeperImages = new Map();
function keeperImage(thing) { const { kind } = KEEPERS[thing.id], key = kind + keeperStage(thing); if (!keeperImages.has(key)) keeperImages.set(key, toImage(paintKeeper(kind, keeperStage(thing)))); return keeperImages.get(key); }
function keeperVeil(thing, x, y) { // steht die Figur dahinter, wird er durchsichtig
  if (!KEEPERS[thing.id] || !keeperStage(thing)) return false; const image = keeperImage(thing), dx = hero.x + 8 - x * TILE - 8, up = (y + 1) * TILE - hero.y - 14; return up > 6 && up < image.height - 4 && Math.abs(dx) < image.width / 2 - 2;
}
function drawKeeperGlow(thing, x, y) { // das Herz schlägt im Licht mit
  const stage = keeperStage(thing), beat = stage && (clock + x * 31) % 70 < 9 ? 1 : 0; addLight(thing.id + stage, x * TILE + 8, (y + 1) * TILE - [7, 16, 26][stage] - beat);
}
function growKeeper(key, thing, ticks) {
  if ((thing.grown ?? 0) >= KEEPER_TIME) return; const before = keeperStage(thing); thing.grown = Math.min(KEEPER_TIME, (thing.grown ?? 0) + ticks); if (keeperStage(thing) === before) return;
  const [x, y] = key.split(",").map(Number), at = { x: x * TILE + 8, y: y * TILE + 8 }; if (heroFrom(at) > 220) return;
  burst(at.x, at.y, 24, GIANT_LEAVES[KEEPERS[thing.id].kind].slice(1, 5).map(key => COLORS[key] ?? key), 18, 1.1); sound("bloom", at); if (keeperStage(thing) === 2) announce(`Dein Wächterbaum ist ausgewachsen. Er ${KEEPERS[thing.id].does}.`, 4200);
}
function askKeeper(x, y) {
  const thing = placed.get(x + "," + y), { name, lines, does } = KEEPERS[thing.id], stage = keeperStage(thing), left = Math.ceil((KEEPER_TIME - (thing.grown ?? 0)) / MINUTE); thing.read = ((thing.read ?? -1) + 1) % lines.length; sound("heartbeat", { x: x * TILE + 8, y: y * TILE }, 1.2);
  ask(`Wächterbaum: ${name}`, [lines[thing.read], stage === 2 ? `Er ist ausgewachsen und ${does}.` : `Er wächst noch etwa ${left === 1 ? "eine Minute" : left + " Minuten"}. ${stage ? "Er wirkt schon ein Stück weit" : "Danach gilt: Er " + does}.`],
    ["Stehen lassen"], ["Herz ausgraben", () => { if (placed.get(x + "," + y) !== thing) return; delete thing.grown; delete thing.read; burst(x * TILE + 8, y * TILE + 10, 14, GIANT_LEAVES[KEEPERS[thing.id].kind].slice(1, 5).map(key => COLORS[key] ?? key), 16, 1.1); pickThing(x, y); toast("Herz ausgegraben. Pflanzt du es neu, wächst es wieder von vorn.", 3400); }]);
}

function repelFoes(x, y, ring) { // niemand im Wald kommt diesem Licht zu nahe
  for (const foe of foes) {
    if (foe.gone || foe.boss || foe.phantom) continue; const dx = foe.x - x, dy = foe.y - y + 8, d = Math.hypot(dx, dy) || 1; if (d > ring + 50) continue;
    if (foe.siege && (foe.daunted = (foe.daunted ?? 0) + 1) > 900) { foe.gone = true; fades.push({ image: foePose(foe).image, x: foe.x, y: foe.y, t: 0 }); continue; } // Belagerer geben irgendwann auf
    foe.cool = Math.max(foe.cool ?? 0, 30); if (d >= ring) continue;
    if (["wind", "hit"].includes(foe.state)) { foe.move = null; foe.z = foe.kind.flies ?? 0; foe.alpha = 1; foe.cool = 60; setFoe(foe, "chase"); } foe.vx = dx / d * 1.6; foe.vy = dy / d * 1.6;
  }
}
let keepers = []; // [x, y, thing], jede Sekunde neu gesucht
function updateKeepers() {
  if (clock % 60 === 0) keepers = [...placed].filter(([, thing]) => KEEPERS[thing.id]).map(([key, thing]) => [...key.split(",").map(Number), thing]);
  if (vitals.dead || inside) return;
  for (const [tx, ty, thing] of keepers) {
    const stage = keeperStage(thing), ring = KEEPER_RING[stage], x = tx * TILE + 8, y = ty * TILE + 12; if (!stage || Math.abs(hero.x - x) > 420 || Math.abs(hero.y - y) > 420 || placed.get(tx + "," + ty) !== thing) continue;
    const far = heroFrom({ x, y }), near = far < ring + 6; if (far < 40 && clock % 70 === 0) sound("heartbeat", { x, y }, 0.45);
    if (thing.id === "goldherz") repelFoes(x, y, ring);
    else if (thing.id === "blutherz") { if (clock % 84 === 0) keeperStrikes(x, y, ring); }
    else if (near && thing.id === "moosherz" && clock % 300 === 0 && vitals.life < maxLife()) { healHero(1); sound("bloom", null, 0.7); }
    else if (near && thing.id === "stillherz" && clock % 30 === 0) { calmMind(1); horror.nextStalk = Math.max(horror.nextStalk, clock + MINUTE); horror.nextScare = Math.max(horror.nextScare, clock + MINUTE); if (stalker) stalkerLeaves(); }
  }
}
function keeperStrikes(x, y, ring) { // eine Wurzel für das Monster, das dir am nächsten ist
  const foe = foes.filter(foe => !foe.gone && !foe.hidden && !foe.phantom && !["still", "sleep", "rise"].includes(foe.state) && !woodKin(foe) && Math.hypot(foe.x - x, foe.y - y) < ring + 10).sort((a, b) => heroFrom(a) - heroFrom(b))[0]; if (!foe) return;
  addMark(foe, foe.x + foe.vx * 8, foe.y, { r: 12, delay: 24, kind: "ally", power: foe.boss ? 12 : Math.max(6, foe.max * 0.26) });
}
