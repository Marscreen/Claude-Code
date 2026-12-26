// DIE KEHRSEITE: das Tor, was drüben wächst, wer dort wohnt und was man daraus schmiedet
Object.assign(FOE_TONES, { haeutling: { "*": "#ffffff" }, rueckling: { "*": "#ff5040" }, maulbaum: { "*": "#ffd866" }, knolle: { "*": "#ffe88c" } }); BOSS_TONES.heimweh = { "*": "#fff4b0" };
Object.assign(HARVEST, { gravered: { tool: "axe", level: 5, hits: 62 }, wurzel: { tool: "axe", level: 1, hits: 9, loot: [["herzfaser", 1, 1, 0.3], ["stick", 1, 2, 0.6]], crumbs: ["#7c4048", "#5c2e3a", "#c8323f"] }, herzstein: { tool: "pick", level: 5, hits: 64 } });
SWAY.gravered = 0.5; MAP_TREES.gravered = ["#5c2e3a", "#7c4048"]; MAP_TREES.wurzel = ["#2c1219", "#3c1a22"]; MAP_ORE.herzstein = "#ff5c50";
LIGHTS.wurzeltor = makeLight(66, [0, 0, 0], 0.9); LIGHTS.wurzeltorGlow = makeLight(66, [255, 50, 60], 0.24); CALM_LIGHT.wurzeltor = 0.4;

// HERZEISEN: Alles daraus schlägt wie ein Herz, jeder dritte Treffer zählt doppelt
HANDLES.gravered = ["o", "O", "P"];
const HEART_TOOLS = {
  aderhauer: { name: "Aderhauer", text: "Axt aus Herzeisen. Der Stiel ist warm und hat einen Puls.", tool: "axe", power: 34, needs: { herzsteinbarren: 5, graveredholz: 4, herzfaser: 2 }, heads: [[[9.2, 0], [13.8, 0], [16.4, 2.4], [15.6, 5.6], [12.6, 7.4], [11.6, 5.8], [9, 7.6], [5.6, 6.8], [8.8, 3]], [[9.6, 0], [13.6, 0], [15.4, -3.4], [12.2, -6.4], [9.4, -4.2]]] },
  herzbohrer: { name: "Herzbohrer", text: "Spitzhacke aus Herzeisen. Sie zieht von selbst zum Erz.", tool: "pick", power: 27, needs: { herzsteinbarren: 5, graveredholz: 3, herzfaser: 2 }, heads: [[[15.6, 0], [14.6, 2.4], [15, 4.4], [12.4, 5.2], [11.6, 7.4], [6, 8.2], [9, 5], [10, 1.6], [10, -1.6], [9, -5], [6, -8.2], [11.6, -7.4], [12.4, -5.2], [15, -4.4], [14.6, -2.4]]] },
  herzfresser: { name: "Herzfresser", text: "Schwert aus Herzeisen. Jeder dritte Treffer zählt doppelt.", tool: "sword", power: 37, guard: ["8", "9"], needs: { herzsteinbarren: 6, graveredholz: 3, herzfaser: 3 }, heads: [[[4, 2.4], [6.4, 1.6], [8.4, 3.2], [10.4, 1.8], [12.6, 3.4], [14.6, 2.2], [18.8, 0.4], [16.2, -1.4], [14.4, -3.6], [12, -1.8], [9.8, -3.2], [7.8, -1.6], [5.6, -2.8], [4, -2]]] },
};
for (const [id, { needs, ...more }] of Object.entries(HEART_TOOLS)) { TOOLS[id] = { ...more, level: 7, handle: "gravered", tones: TONES.herzstein, wrap: ["7", "9"], eye: more.tool !== "sword", heart: true }; newItem(id, { ...TOOLS[id], stack: 1, art: paintTool(TOOLS[id]) }); RECIPES.push({ id, at: ["ritualaltar"], needs }); }
Object.assign(WEAPON_LOOKS, {
  brustbein: { handle: "gravered", tones: TONES.herzstein, wrap: ["7", "9"], eye: 12, heads: [[[8.4, -3], [9.4, -7], [11.4, -5.4], [13.2, -8], [15, -5.6], [16.8, -6.4], [16.2, 0], [16.8, 6.4], [15, 5.6], [13.2, 8], [11.4, 5.4], [9.4, 7], [8.4, 3]]] },
  letztemahd: { handle: "gravered", tones: TONES.herzstein, wrap: ["7", "9"], edge: true, eye: 14, heads: [[[12.6, -2], [15.6, -4.6], [16, -1], [18, 2], [17, 5.4], [17.4, 7.6], [13.6, 9], [12.4, 11], [6.4, 11.4], [10.6, 7.8], [12.4, 4.6], [12.6, 1]]] },
  rueckgrat: { handle: "gravered", tones: TONES.herzstein, wrap: ["7", "9"], ridge: true, eye: 13, heads: [[[8.4, 1], [9, 3], [10, 1.2], [11.2, 3.6], [12.4, 1.4], [13.6, 3.4], [15, 1.8], [19.9, 0], [15, -1.8], [13.6, -3.4], [12.4, -1.4], [11.2, -3.6], [10, -1.2], [9, -3], [8.4, -1]]] },
});
for (const [id, style, name, text, power, bars, wood] of [["brustbein", "hammer", "Brustbein", "Hammer aus Herzeisen. Drinnen klopft einer im Takt mit.", 39, 7, 3], ["letztemahd", "sense", "Letzte Mahd", "Sense aus Herzeisen. Danach wächst da länger nichts.", 35.5, 6, 5], ["rueckgrat", "speer", "Rückgrat", "Speer aus Herzeisen. Ein Wirbel fehlt, frag lieber nicht.", 36, 5, 6]]) {
  const look = WEAPON_LOOKS[id], needs = { herzsteinbarren: bars, graveredholz: wood, herzfaser: 3 }; WEAPONS[id] = [style, name, text, 7, power, ["ritualaltar"], needs];
  TOOLS[id] = { name, text, tool: "sword", style, level: 7, power, tones: look.tones, handle: look.handle, heart: true }; newItem(id, { ...TOOLS[id], stack: 1, art: weaponArt(id, style) }); RECIPES.push({ id, at: ["ritualaltar"], needs });
}
BOW_LOOKS.sehnenreisser = { tones: { M: "#f0a8a0", c: "#a83844", C: "#701c30", p: "#3c0c1c" }, wrap: ["8", "9"], string: "#f0c8bc", wide: 6.5, out: 6.4, tip: (p, x, y, side) => { p.put(x - 1, y, "w"); p.put(x - 2, y - side, "1"); p.put(x - 1, y + side, "8"); }, thorns: [-0.8, -0.55, -0.3, 0.3, 0.55, 0.8], eye: true };
BOWS.sehnenreisser = { name: "Sehnenreißer", text: "Bogen von drüben. Die Pfeile gehen durch einen mehr durch.", level: 5, power: 47 }; TOOLS.sehnenreisser = { ...BOWS.sehnenreisser, tool: "bow", stack: 1, tones: BOW_LOOKS.sehnenreisser.tones, heart: true };
newItem("sehnenreisser", { ...TOOLS.sehnenreisser, gear: "bow", art: bowArt(BOW_LOOKS.sehnenreisser) }); RECIPES.push({ id: "sehnenreisser", at: ["ritualaltar"], needs: { herzsteinbarren: 3, graveredholz: 8, herzfaser: 5 } }, { id: "herzsteinbarren", at: ["harzofen"], needs: { herzsteinerz: 2, kohle: 2 }, seconds: 12 });
ARMOR.herzstein = { names: ["Aderhaube", "Aderkorsett", "Adertreter"], texts: ["Pocht an den Schläfen, aber im richtigen Takt.", "Atmet mit. Manchmal atmet es auch vor.", "Spüren beim Gehen, was darunter wächst."], share: 0.7 };
Object.keys(WEAR).forEach((place, i) => { const { names, texts, share } = ARMOR.herzstein, id = armorId(place, "herzstein"); newItem(id, { name: names[i], wear: place, ore: "herzstein", armor: share * WEAR_SHARE[place], stack: 1, art: ARMOR_ART[place], tones: TONES.herzstein, text: texts[i] }); RECIPES.push({ id, at: ["ritualaltar"], needs: { herzsteinbarren: [3, 5, 2][i], herzfaser: [2, 4, 2][i] } }); });
let pulse = 0; // Treffer im Takt
SHIELDS.push((foe, damage, dx, dy, info) => {
  if (!TOOLS[info.id]?.heart || info.beat || foe.phantom || foe.state === "sleep" || ++pulse % 3) return false;
  sound("heartbeat", foe, 1.2); healHero(0.5); rings.push({ x: foe.x, y: foe.y - 8, t: 0, size: 22, life: 12, tint: "232, 80, 88" }); hurtFoe(foe, damage * 2, dx * 1.3, dy * 1.3, { ...info, beat: true, lucky: true }); return true;
});
const heartWorn = () => Object.values(vitals.worn).filter(id => ITEMS[id]?.ore === "herzstein").length;
STEPS.push(() => { const worn = heartWorn(); if (worn && clock % 240 === 0 && vitals.life < maxLife() * 0.4 && !vitals.dead) { healHero(worn * 0.25); sound("heartbeat", null, 0.4); } });

// DAS TOR: Du baust es bei dir auf, drüben steht dann das gleiche
THINGS.wurzeltor = { name: "Wurzeltor", text: "Da geht es auf die andere Seite. Bau es nicht direkt neben dein Bett.", needs: { greyredholz: 8, blutsteinbarren: 4, funke: 3 }, home: true, frames: 4, light: "wurzeltor", up: 24, touch: askGate, icon: "hand",
  fits: (x, y) => x > FAR ? "Drinnen ist dafür kein Platz." : y > KEHR_FROM ? "Hier drüben geht das nicht. Du brauchst eins zu Hause." : isSolid(x, y + 1) ? "Vor dem Tor muss Platz bleiben." : true, gone: (x, y) => { if (y < KEHR_FROM) { placed.delete(x + "," + (y + KEHR)); refreshTile(x, y + KEHR); } } };
buildables.push({ id: "wurzeltor", at: [], needs: THINGS.wurzeltor.needs, build: true, home: true });
icons.wurzeltor = toImage(icon16(p => { p.limb(3, 15, 2, 5, 3, 2, ["o", "O", "P"]); p.limb(12, 15, 13, 5, 3, 2, ["o", "O", "P"]); p.limb(2, 6, 7, 1, 2, 2, ["o", "O", "P"]); p.limb(13, 6, 8, 1, 2, 2, ["o", "O", "P"]); ball(p, 7.6, 8.6, 3.6, 5, ["#ff8a80", "#c8323f", "#581426"], 0.2); p.rect(7, 7, 2, 3, "7"); })).toDataURL();
THINGS.bett.fits = (x, y) => kehrseitig(x, y) ? "Hier legst du dich besser nicht hin." : true;
const freshKehr = () => ({ seen: 0, beaten: false, torn: 0 }); let kehr = freshKehr();
function openOther(x, y) { // sorgt drüben für das Gegenstück und für Platz davor
  const ty = y + KEHR, key = x + "," + ty; if (placed.get(key)?.id === "wurzeltor") return; placed.set(key, { id: "wurzeltor", fixed: true });
  for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) refreshTile(x + i, ty + j);
}
function warnGate(way) { // vor dem ersten Mal wird gefragt, und ein Weg zurück ist immer offen
  const [x, y] = way.gate; if (y < KEHR_FROM) openOther(x, y); else if (placed.get(x + "," + (y - KEHR))?.id !== "wurzeltor") { toast("Auf der anderen Seite steht kein Tor mehr.", 2200); wayRest = true; return true; }
  if (way.asked || kehr.seen) { kehr.seen++; return false; }
  sound("heartbeat"); ask("Das Wurzeltor", ["Hinter dem Tor steht derselbe Wald. Nur wachsen die Bäume mit den Wurzeln nach oben, und es regnet in den Himmel.", "Da drüben ist es sehr hart. Zwei, drei Fehler, und du liegst. Nimm deine beste Rüstung mit, viel zu essen und nichts, was du behalten willst."], ["Lieber nicht", () => { wayPress = -70; }], ["Durchgehen", () => takeWay({ ...way, asked: true })]); return true;
}
function gateWay(x, y) {
  if (placed.get(x + "," + y)?.id !== "wurzeltor") return null; const ty = y > KEHR_FROM ? y - KEHR : y + KEHR;
  return { solid: true, dir: "up", sound: "gulp", gate: [x, y], free: true, before: warnGate, to: () => { const [px, py] = openTile(x, ty + 1); return [Math.floor(px / TILE), Math.floor(py / TILE), "down"]; }, then: () => { nextRoot = clock + 60 * 8; sound(kehrHere() ? "heartbeat" : "breath"); const dog = theDog(); if (kehrHere() && dog?.tame && !dog.stay && Math.hypot(dog.x - x * TILE, dog.y - y * TILE) < 300) hint("hundtor", "Der Hund setzt sich vor das Tor und geht keinen Schritt weiter.", 3600); } };
}
WAYS.push(gateWay);
function askGate(x, y) {
  const go = ["Durchgehen", () => { wayRest = false; takeWay(gateWay(x, y)); }]; if (y > KEHR_FROM) { takeWay(gateWay(x, y)); return; }
  ask("Wurzeltor", "Es zieht. Und zwar von unten nach oben.", ["Stehen lassen"], go, ["Abbauen", () => dismantle({ x, y, key: x + "," + y, thing: placed.get(x + "," + y) })]);
}

// WER DA WOHNT
Object.assign(FOES, {
  haeutling: { name: "Häutling", hp: 7, power: 4.6, speed: 1.42, r: 8, tall: 26, weight: 1, sight: 200, colors: ["#d86a6a", "#a83844", "#701c30"],
    moves: [{ type: "leap", from: 0, to: 80, wind: 27, time: 17, speed: 4.6, rest: 46, reach: 12 }], loot: [["herzfaser", 1, 2, 0.6], ["fleisch", 1, 2, 0.8], ["zahn", 1, 3, 0.6]] },
  rueckling: { name: "Rückling", hp: 15, power: 6.2, speed: 0.74, r: 9, tall: 38, weight: 2.2, sight: 190, keep: 82, colors: ["#d8d0c4", "#c09c90", "#a83844"],
    moves: [{ type: "charge", from: 44, to: 190, wind: 40, time: 46, speed: 3.7, rest: 66, reach: 15 }, { type: "swipe", from: 0, to: 34, wind: 27, time: 16, rest: 44, range: 37, angle: 84 }], loot: [["herzfaser", 1, 2, 0.7], ["zahn", 4, 9, 0.9], ["fetzen", 1, 3, 0.6], ["verband", 1, 1, 0.3]] },
  maulbaum: { name: "Maulbaum", hp: 24, power: 7, speed: 0, r: 10, tall: 50, weight: 9, sight: 58, still: true, rooted: 104, colors: ["#7c4048", "#5c2e3a", "#c8323f"],
    moves: [{ type: "lick", from: 0, to: 104, wind: 38, time: 28, rest: 74, reach: 96 }, { type: "slam", from: 0, to: 34, wind: 34, time: 18, rest: 60, radius: 30, ahead: 10 }], loot: [["graveredholz", 3, 6, 1], ["herzfaser", 1, 3, 0.8], ["zahn", 3, 8, 1]] },
  knolle: { name: "Wurzelherz", cause: "Ein Wurzelherz", hp: 40, power: 6.4, speed: 0, r: 17, tall: 40, weight: 9, sight: 104, still: true, rooted: 230, colors: ["#e0585c", "#a82840", "#64142c"],
    moves: [{ type: "marks", from: 0, to: 210, wind: 34, time: 60, rest: 70, kind: "blood", count: 7, every: 6, delay: 46, pattern: "ring" }, { type: "cast", from: 40, to: 210, wind: 32, time: 40, rest: 70, count: 5, spread: 0.3, speed: 2, kind: "herzblut" }, { type: "summon", from: 0, to: 220, wind: 40, time: 20, rest: 80, foe: "haeutling", count: 2, most: 3 }, { type: "marks", from: 0, to: 210, wind: 34, time: 74, rest: 80, kind: "blood", count: 6, every: 12, delay: 44, pattern: "follow" }],
    loot: [["herzsteinerz", 5, 9, 1], ["herzfaser", 3, 5, 1], ["funke", 1, 3, 0.8], ["zahn", 6, 14, 1]] },
});
Object.assign(FOE_NOTES, {
  haeutling: "Ein Hase, dem das Fell fehlt. Duckt sich, bevor er springt. Zur Seite weg und dann drauf, solange er schlittert.", rueckling: "Läuft rückwärts und hält Abstand. Wenn er sich nach hinten umklappt, kommt er gleich angerannt. Lass ihn gegen einen Baum laufen.",
  maulbaum: "Steht da wie die anderen Bäume. Die rote Linie zeigt, wohin die Zunge geht. Wer sie abkriegt, hängt direkt vor dem Maul.", knolle: "Sitzt mitten in den Wurzeln, wo bei uns eine Ruine steht. Ist das Herz kaputt, fällt das ganze Nest zusammen.",
});
LAND_FOES.kehr = { looks: ["haeutling", "rueckling", "maulbaum", "knolle"] }; Object.assign(VOICES, { haeutling: ["snarl", 1.2], rueckling: ["breath", 1.4], maulbaum: ["creak", 1.4], knolle: ["heartbeat", 1.4] }); BOLT_COLORS.herzblut = ["#ffb0a8", "#e0404c", "#701c30"]; BOLT_COLORS.ziegel = ["#c86858", "#8c1f34", "#4c0c24"];
moods.kehr = 0; ARRIVAL.kehr = "Alles steht noch da, wo es hingehört, nur stimmt nichts davon. Wenn der Boden sich rot färbt, geh weg. Auf Dielen kommen die Wurzeln nicht durch."; DISTANT.kehr = "Aus dem $ hörst du ein Herz.";
SPECIALS.push((foe, far) => { // was angewachsen ist, bleibt, wo es ist
  if (!foe.kind.rooted) return false; foe.vx = foe.vy = 0; foe.stuck = 0; foe.x = foe.homeX; foe.y = foe.homeY; if (foe.state !== "hit") foe.tongue = 0; if (foe.state !== "chase") return false;
  if (far > foe.kind.rooted) { if (foe.t > 200) { setFoe(foe, "still"); foe.hp = Math.min(foe.max, foe.hp + foe.max * 0.3); } return true; }
  const [hx] = feet(); turnTo(foe, hx); foe.walk += 0.6; if (foe.cool > 0) return true; const fits = foe.kind.moves.filter(move => far >= move.from && far <= move.to && !(move.type === "summon" && foes.filter(one => one.ruin === foe.ruin && one !== foe && !one.gone).length >= move.most) && move !== foe.last);
  if (fits.length) beginMove(foe, foe.last = pickOne(fits)); else foe.last = null; return true;
});
Object.assign(MOVES, {
  lick(foe, move, t) { // die Zunge schnellt vor, und wer dranklebt, kommt mit
    foe.tongue = move.reach * (t < 7 ? t / 7 : t < 14 ? 1 : Math.max(0, 1 - (t - 14) / 11)); if (t === 1) sound("whoosh", foe, 1.4); if (foe.done || t > 14) return;
    const [hx, hy] = feet(), along = (hx - foe.x) * foe.ax + (hy - foe.y) * foe.ay, aside = Math.abs((hx - foe.x) * foe.ay - (hy - foe.y) * foe.ax); if (along < 0 || along > foe.tongue + 5 || aside > 10) return;
    const result = hitHero(foe, foe.power, { push: 0, stun: 12 }); foe.done = struck(result); if (result === "hit") { const n = Math.hypot(hx - foe.x, hy - foe.y) || 1, pull = Math.min(7, n / 14); vitals.px = -(hx - foe.x) / n * pull * 2.2; vitals.py = -(hy - foe.y) / n * pull * 2.2; sound("tug"); }
  },
});
GROUND_PAINTERS.push(() => { for (const foe of foes) { if (foe.gone || foe.state !== "wind" || foe.move.type !== "lick") continue; const sure = foe.t >= foe.move.wind * 0.6; ctx.fillStyle = sure ? "rgba(240, 64, 88, 0.6)" : "rgba(240, 64, 88, 0.24)"; for (let s = 8; s < foe.move.reach; s += 3) ctx.fillRect(Math.round(foe.x + foe.ax * s - camera.x) - 4, Math.round(foe.y - 2 + foe.ay * s - camera.y) - 1, 8, 3); } });
ROW_PAINTERS.push(() => { for (const foe of foes) if (foe.tongue > 6 && !foe.gone) inRow(foe.y + Math.max(3, foe.ay * foe.tongue), () => { // Zunge
  const sx = foe.x - camera.x, sy = foe.y - (foe.boss ? 12 : 17) - camera.y, ex = foe.x + foe.ax * foe.tongue - camera.x, ey = foe.y - 4 + foe.ay * foe.tongue - camera.y, n = Math.ceil(foe.tongue / 2);
  for (const [grow, color] of [[1, "#3c0c1c"], [0, "#c8323f"], [-2, "#f07078"]]) for (let i = 0; i <= n; i++) { const s = i / n, w = 4 + (i > n - 4 ? 2 : 0) + grow * 2, y = sy + (ey - sy) * s - Math.sin(s * Math.PI) * 7 + Math.sin(i * 0.5 + clock * 0.6) * 1.2; ctx.fillStyle = color; if (w > 0) ctx.fillRect(Math.round(sx + (ex - sx) * s - w / 2), Math.round(y - w / 2), w, w); }
}); });
let nextRoot = 0; const GRABBERS = { kind: { name: "Die Wurzeln" } };
function updateKehrFoes() { // Häutlinge kommen zu zweit oder zu dritt, ein Rückling reicht allein
  nextLandFoe = clock + 60 * (9 + Math.random() * 9); if (landFor < 900 || wakeful() || crowd("haeutling", "rueckling") > 1) return; const [hx, hy] = feet(), spot = landSpot(hx, hy, 140, 250); if (!spot) return;
  if (Math.random() < 0.55) for (let n = 0, many = 2 + Math.floor(Math.random() * 2); n < many; n++) spawnFoe("haeutling", spot[0] + (n - 1) * 15, spot[1] + n % 2 * 12, { level: 3, state: "idle", hunt: true }); else spawnFoe("rueckling", ...spot, { level: 3, state: "idle", hunt: true });
}
function nestsAround(reach) { // Wurzelnester in der Nähe
  const tx = hero.x / TILE, ty = hero.y / TILE - KEHR, list = [], at = v => Math.floor(v / RUIN_FIELD); for (let fy = at(ty - reach); fy <= at(ty + reach); fy++) for (let fx = at(tx - reach); fx <= at(tx + reach); fx++) { const ruin = ruinField(fx, fy); if (ruin) list.push(nestOf(ruin)); } return list;
}
const homePlace = () => places[0], homeMid = () => { const p = homePlace(); return [(p.left + p.plan[0].indexOf("X") + 2.5) * TILE, (p.doorY + KEHR) * TILE]; };
const homeBeast = () => foes.find(foe => foe.type === "heimweh" && !foe.gone);
STEPS.push(() => {
  if (!kehrHere() || inside || vitals.dead) return; const [hx, hy] = feet(), tx = Math.floor(hx / TILE), ty = Math.floor(hy / TILE);
  if (clock % 126 === 0 && !wakeful()) sound("heartbeat", null, 0.42);
  if (clock % 20 === 0) {
    for (let y = ty - 11; y <= ty + 11; y++) for (let x = tx - 10; x <= tx + 10; x++) if (tileAt(x, y).mouth && !foes.some(foe => foe.spot === x + "," + y && !foe.gone)) spawnFoe("maulbaum", x * TILE + 8, y * TILE + 14, { level: 3, state: "still" }).spot = x + "," + y;
    for (const nest of nestsAround(20)) if (!nestTorn(nest) && Math.hypot(nest.x - tx, nest.y - ty) < 18 && !foes.some(foe => foe.spot === nest.key && !foe.gone)) { const foe = spawnFoe("knolle", nest.x * TILE + 8, nest.y * TILE + 16, { level: 3, state: "still", ruin: { id: "wurzelnest" + nest.key, kind: 0, nests: [], plan: { name: "Wurzelnest" }, guard: [nest.x, nest.y] } }); foe.spot = nest.key; foe.root = nest; }
    const [mx, my] = homeMid(); if (!kehr.beaten && Math.hypot(mx - hx, my - hy) < 330 && !homeBeast()) spawnFoe("heimweh", mx, my, { boss: HEIMWEH, level: 3, state: "sleep", ruin: { id: "kehrhaus", kind: 0, nests: [], plan: { name: "Dein Zuhause" }, guard: [Math.floor(mx / TILE), Math.floor(my / TILE) - 1] } });
  }
  const beast = homeBeast(), up = kehr.beaten || !!beast && beast.state !== "sleep"; if (beast?.state === "sleep") { [beast.x, beast.y] = homeMid(); } if (up !== hutUp) { hutUp = up; const p = homePlace(); for (let y = p.top; y <= p.doorY + 1; y++) for (let x = p.left - 1; x <= p.left + p.width; x++) refreshTile(x, y + KEHR); }
  if (clock > nextRoot && landFor > 240) { // sie greifen von unten nach den Füßen. Wer rennt oder Krach macht, den finden sie schneller
    nextRoot = clock + 60 * (4.5 + Math.random() * 4.5) * (racket > LOUD * 0.4 ? 0.6 : 1) * (wakeful() ? 1.6 : 1); if (!tileAt(tx, ty).floor) { const [dx, dy] = hero.moving ? FACING[hero.dir] : [0, 0]; addMark(GRABBERS, hx + dx * 16, hy + dy * 14, { r: 14, delay: 50, kind: "blood", power: 13 }); sound("rise", null, 0.8); }
  }
});
DEATHS.push((foe) => { // Baum bleibt gefällt, Nest fällt zusammen
  if (foe.spot === undefined) return false; taken.add(foe.spot);
  if (foe.root) { const { x, y, rx, ry } = foe.root; kehr.torn++; for (let j = -Math.ceil(ry) - 2; j <= ry + 2; j++) for (let i = -Math.ceil(rx) - 2; i <= rx + 2; i++) { const kind = tileAt(x + i, y + j).kind; refreshTile(x + i, y + j); if (kind === "wurzel" && tileAt(x + i, y + j).kind !== "wurzel") burst((x + i) * TILE + 8, (y + j) * TILE + 10, 6, ["#7c4048", "#5c2e3a", "#c8323f"], 6, 1); } shakeScreen(10); announce("Das Herz steht still. Die Wurzeln lassen los.", 3400); sound("bossfall", foe, 0.7); dropItem("herzsplitter", kehr.torn % 3 === 1 ? 1 : 0, foe.x, foe.y); }
  else { const [x, y] = foe.spot.split(",").map(Number); refreshTile(x, y); } return false;
});

// DEIN ZUHAUSE: steht genau da, wo bei uns die Hütte steht. Es brennt sogar Licht
const HEIMWEH = { id: "heimweh", name: "Dein Zuhause", cause: "Dein Zuhause", words: "Die Tür geht auf. Dahinter ist kein Flur, dahinter ist ein Rachen.", hp: 2100, power: 17, speed: 0.66, r: 30, tall: 84, weight: 9, sight: 0, house: true, colors: ["#8a6e68", "#4c2430", "#c8323f"], falls: homeFalls, moves: [
  { type: "slam", from: 0, to: 92, wind: 48, time: 20, rest: 46, radius: 46, ahead: 32 }, { type: "lick", from: 30, to: 150, wind: 38, time: 28, rest: 46, reach: 124 }, { type: "charge", from: 90, to: 400, wind: 46, time: 62, speed: 3.1, rest: 62, reach: 30 }, { type: "cast", from: 60, to: 400, wind: 34, time: 46, rest: 40, count: 6, spread: 0.32, speed: 2.2, kind: "ziegel", size: 6 },
  { type: "summon", from: 0, to: 400, wind: 40, time: 20, rest: 34, foe: "rueckling", count: 1, most: 2 }, { type: "marks", phase: 2, from: 0, to: 400, wind: 36, time: 90, rest: 44, kind: "blood", count: 14, every: 6, delay: 46, pattern: "rain" }, { type: "rays", phase: 2, from: 0, to: 400, wind: 40, time: 84, rest: 44, arms: 4, every: 14, turn: 0.22, speed: 1.6, kind: "ziegel" }] };
DEEDS.heimtuer = { icon: "tuer", ready: () => homeBeast()?.state === "sleep", act() { sound("creak"); ask("Deine Hütte", ["Deine Hütte. Die Tür ist nur angelehnt, und drinnen brennt Licht. Es riecht nach Suppe.", "Auf der Fußmatte steht dein Name. Du hast gar keine Fußmatte."], ["Lieber nicht"], ["Reingehen", () => { const foe = homeBeast(); if (foe) wakeBoss(foe); }]); } };
function homeFalls(foe) {
  kehr.beaten = true; const { x, y } = foe, drop = (id, count) => dropItem(id, count, x, y, { vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2 }); marks = []; bolts = []; freeze = 16; shakeScreen(16); sound("bossfall"); for (const one of foes) if (one.ruin === foe.ruin && one !== foe && !one.gone) { one.gone = true; fades.push({ image: foePose(one).image, x: one.x, y: one.y, t: 0 }); }
  for (let i = 0; i < 8; i++) burst(x + (Math.random() - 0.5) * 60, y - Math.random() * 60, 6, foe.kind.colors, 16, 2); drop("heimschluessel", 1); drop("herzsteinbarren", 8); drop("herzfaser", 6); drop("graveredholz", 8); for (let i = 0; i < 4; i++) drop("herzsplitter", 1);
  announce("Dein Zuhause ist besiegt. Der Schlüssel steckt noch.", 5200); writeSave();
}
const hung = new Map(); ROW_PAINTERS.push(() => { // Taverne und Scheune stehen drüben auf dem Dach
  if (!kehrHere()) return; for (const p of places) { if (!p.building) continue; const [x, y] = [(p.left + p.plan[0].indexOf("X")) * TILE - 4, (p.doorY + KEHR) * TILE]; if (p.id === 0) { if (homeBeast()?.state === "sleep") for (const at of p.building.windows) addLight("lantern", x + 4 + at * TILE + 8, y - 12); continue; }
    if (Math.abs(x - hero.x) > 420 || Math.abs(y - hero.y) > 420) continue; if (!hung.has(p.id)) { const image = images["building" + p.id], turned = newCanvas(image.width, image.height), c = turned.getContext("2d"); c.translate(0, image.height); c.scale(1, -1); c.drawImage(image, 0, 0); c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(72, 14, 30, 0.5)"; c.fillRect(0, 0, image.width, image.height); hung.set(p.id, turned); }
    const image = hung.get(p.id); inRow(y - 2, () => ctx.drawImage(image, x - camera.x, y - image.height + 1 - camera.y)); }
});
SKY_PAINTERS.push(() => { // Regen, nur falsch herum
  const much = moods.kehr; if (much < 0.02 || inside) return; ctx.globalAlpha = much; const count = viewW * viewH / 700, span = viewH + 34;
  for (let i = 0; i < count; i++) { const at = clock * (1.5 + i % 5 * 0.4) + i * 97, round = Math.floor(at / span), x = loop(Math.floor(mix(i, round, 76) * (viewW + 40)) - camera.x, viewW + 16) - 8; ctx.fillStyle = i % 3 ? "rgba(176, 44, 60, 0.42)" : "rgba(232, 92, 96, 0.6)"; ctx.fillRect(x, Math.round(viewH + 16 - at % span), 1, 3 + i % 3); } ctx.globalAlpha = 1;
});

// DER SCHLÜSSEL: schließt überall deine eigene Haustür auf
GEARS.heim = { range: 0, news: "Dreh ihn um, und du stehst neben deinem Bett.", hint: "Der Heimschlüssel passt überall. Große Taste, umdrehen, und du bist zu Hause. Danach muss er ein paar Minuten auskühlen.", fire() {
  if (inside?.crypt || sailing || hopping) { toast("Hier findest du kein Schlüsselloch.", 1600); return; } if (fighting()) { toast("So wie deine Hände gerade zittern, triffst du das Schlüsselloch nicht.", 2400); return; }
  if (clock < keyRest) { toast(`Der Schlüssel ist noch heiß. Noch ${inWords(keyRest - clock)}.`, 2000); return; }
  ask("Heimschlüssel", "Du hältst den Schlüssel in die Luft, und da ist ein Schlüsselloch.", ["Einstecken"], ["Umdrehen", () => { keyRest = clock + MINUTE * 5; wayRest = false; takeWay({ free: true, sound: "door", to: () => { const [x, y] = homeSpot(); return [x / TILE, y / TILE, "down"]; } }); }]);
} }; let keyRest = 0;
newItem("heimschluessel", { name: "Heimschlüssel", text: "Bringt dich von überall nach Hause. Danach ist er erst mal heiß.", gear: "heim", stack: 1, art: KEHR_ITEMS.heimschluessel() });

HELP["Drüben"] = [
  ["Das Wurzeltor", "Bau es im Baumenü unter Zuhause. Du brauchst Greyredholz, Blutsteinbarren und Funken. Lauf einfach hinein, und zurück geht es genauso. Fliehen kannst du dadurch immer."],
  ["Wurzeln von unten", "Drüben wird der Boden rot, bevor die Wurzeln kommen. Geh zur Seite oder roll weg. Durch Dielen kommen sie nicht, also bau dir ein Stück Fußboden, wenn du Pause brauchst. Schlafen kannst du dort nicht."],
  ["Gravered und Herzstein", "Für beides brauchst du Werkzeug aus Blutstein oder besser. Herzsteinerz wird im Harzofen zu Herzeisen. Daraus gibt es am Ritualaltar die stärksten Sachen, und jeder dritte Treffer damit zählt doppelt."],
  ["Wurzelnester", "Wo bei uns eine Ruine steht, wächst drüben ein Nest. In der Mitte sitzt das Herz. Wenn du es kaputt machst, liegt Herzstein drin und manchmal auch ein Herzsplitter."],
];
remember("kehrseite", () => ({ ...kehr, keyRest }), data => { kehr = Object.assign(freshKehr(), data); keyRest = data?.keyRest ?? 0; delete kehr.keyRest; hutUp = kehr.beaten; nextRoot = 0; pulse = 0; for (const [key, thing] of [...placed]) if (thing.id === "wurzeltor") { const [x, y] = key.split(",").map(Number); if (y < KEHR_FROM) openOther(x, y); } });
