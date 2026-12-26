// RUNEN UND OPFER: Der Ritualaltar brennt dir Zeichen in die Hand. Jede Waffe trägt sie dann, auch nach deinem Tod.
const RUNES = { // effect = was die Stufe bewirkt, words = was du beim Einbrennen spürst
  glut: { name: "Glutrune", crystal: "glutkristall", tint: "255, 160, 64", effect: ["Treffer setzen in Brand. Was aus Holz ist, brennt doppelt.", "Brennt heißer. Ein Rundumschlag zündet alles um dich an.", "Brennt am heißesten. Was brennend stirbt, steckt andere an."],
    words: ["Au! Es riecht nach angesengten Haaren.", "Das Zeichen geht jetzt bis zum Handgelenk.", "Diesmal hat es gar nicht wehgetan. Das ist vermutlich kein gutes Zeichen."] },
  frost: { name: "Frostrune", crystal: "frostkristall", tint: "152, 220, 244", effect: ["Treffer machen langsam. Beim vierten friert es fest.", "Noch langsamer. Ein Rundumschlag lässt alles um dich erstarren.", "Fast reglos. Was gefroren stirbt, zerspringt und trifft andere."],
    words: ["Der Arm ist taub bis zum Ellbogen.", "Deine Fingernägel sind blau und bleiben es wohl auch.", "Dein Atem dampft jetzt immer, sogar vor dem Kamin."] },
  blut: { name: "Blutrune", crystal: "blutkristall", tint: "240, 80, 96", effect: ["Treffer geben dir Leben. Mit zwei Herzen oder weniger triffst du härter.", "Gibt mehr Leben. Ein Rundumschlag zieht es aus allen um dich.", "Gibt noch mehr. Was stirbt, schenkt dir ein ganzes Herz."],
    words: ["Der Stein saugt alles auf, kein Tropfen bleibt übrig.", "Das Zeichen pocht, immer kurz nach deinem Herzen.", "Du hast jetzt zwei Pulse. Man gewöhnt sich dran."] },
  mond: { name: "Mondrune", crystal: "mondsplitter", tint: "240, 144, 108", effect: ["Jeder fünfte Treffer holt einen Strahl vom Himmel.", "Der Strahl springt auf zwei andere über. Ein Rundumschlag holt gleich mehrere.", "Was im Strahl stirbt, kämpft als Schatten eine Weile für dich."],
    words: ["In deiner Hand geht etwas auf und wieder zu, wie ein Lid.", "Beim Händewaschen guckt es dir zu.", "Dein Schatten hat jetzt mehr Finger als du."] },
};
const RUNE_PRICE = [{ crystals: 3, trophies: 0, hearts: 1 }, { crystals: 6, trophies: 1, hearts: 2 }, { crystals: 10, trophies: 2, hearts: 3 }], ROMAN = ["", "I", "II", "III"];
Object.defineProperty(GROUPS, "trophaee", { enumerable: true, get: () => TROPHIES.filter(id => id !== "goldsame" || story.step > 8) }); // der goldene Same wird noch gebraucht
GROUP_NAMES.trophaee = "Trophäe eines Hüters";
Object.assign(BUFFS, { rage: { name: "triffst härter", color: "#f05060", words: "Du schmeckst Eisen, und dir ist furchtbar warm." } });
const runeLevel = kind => vitals.runes[kind] ?? 0, activeRune = () => runeLevel(vitals.rune) ? vitals.rune : null, ownRunes = () => Object.keys(RUNES).filter(runeLevel);
const runeColors = kind => RUNE_TONES[kind].slice(0, 3);
const runeNeeds = kind => { const { crystals, trophies } = RUNE_PRICE[runeLevel(kind)]; return { [RUNES[kind].crystal]: crystals, ...(trophies ? { trophaee: trophies } : {}) }; };
const canBleed = hearts => vitals.life > hearts * 2; // ein Rest muss bleiben
const canBurn = kind => runeLevel(kind) < 3 && hasAll(runeNeeds(kind)) && canBleed(RUNE_PRICE[runeLevel(kind)].hearts);

// Das Fenster am Altar
const GIFTS = [ // kleine Opfer, die sofort wirken
  { icon: "gabe", name: "Holz zurückgeben", note: () => horror.grudge > 0 ? "Beruhigt den Wald" : "Gerade nicht nötig", needs: { holz: 12 }, open: () => horror.grudge > 0,
    run() { calmForest(99); calmMind(20); sound("root"); announce("Das Holz ist einfach im Stein verschwunden. Der Wald lässt dich jetzt in Ruhe.", 4200); } },
  { icon: "maske", name: "Händler rufen", note: () => trader.here ? "Er ist schon da" : inside ? "Geht nur draußen" : "Er kommt sofort", needs: { zahn: 4 }, open: () => !trader.here && !inside,
    run() { traderComes(); } },
  { icon: "blut", name: "Blutrausch", note: () => buffed("rage") ? "Wirkt noch" : "Drei Minuten lang triffst du härter", needs: {}, hearts: 2, open: () => !buffed("rage"),
    run() { (vitals.buffs ??= {}).rage = clock + BUFF_TIME; sound("heartbeat"); announce(BUFFS.rage.words, 3600); } },
];
function priceTags(needs, hearts) { // was es kostet, grün oder rot
  const line = element("p", undefined, "needs"), add = (text, enough) => line.append(element("span", text, enough ? "enough" : "lacking"));
  for (const [id, count] of Object.entries(needs)) { const have = Math.min(countItem(id), 99); add(`${have}/${count} ${{ trophaee: count > 1 ? "Trophäen" : "Trophäe", holz: "Holz", zahn: "Zähne" }[id] ?? ITEMS[id].name}`, have >= count); }
  if (hearts) add(hearts > 1 ? `${hearts} Herzen Blut` : "1 Herz Blut", canBleed(hearts));
  return line;
}
function altarRow(icon, name, note, className = "") {
  const row = element("div", undefined, "ware gift " + className), image = new Image(), words = element("div");
  image.src = icons[icon] ?? ITEMS[icon].icon; image.alt = ""; words.append(element("b", name), element("p", note)); row.append(image, words); return row;
}
function runeCard(kind) {
  const { name, effect } = RUNES[kind], level = runeLevel(kind), on = activeRune() === kind, row = altarRow("rune" + kind + Math.max(1, level), `${name} ${ROMAN[level]}`.trim(), level ? effect[level - 1] : "Noch nicht eingebrannt.", "rune" + (on ? " on" : level ? "" : " none"));
  if (level) { const wear = element("button", on ? "Aktiv" : "Wählen"); wear.disabled = on; wear.addEventListener("click", () => { chooseRune(kind); openAltar(); }); row.append(wear); } else row.append(element("span"));
  if (level < 3) {
    const next = element("div", undefined, "next"), offer = element("button", "Opfern"); next.append(element("p", `Stufe ${ROMAN[level + 1]}: ${effect[level]}`), priceTags(runeNeeds(kind), RUNE_PRICE[level].hearts));
    offer.disabled = !canBurn(kind); offer.setAttribute("aria-label", `${name} Stufe ${ROMAN[level + 1]}: Opfern`); offer.addEventListener("click", () => burnRune(kind)); next.append(offer); row.append(next);
  }
  return row;
}
function openAltar() {
  const scroll = panel === "ask" && document.querySelector("#askText .rune") ? $("askText").scrollTop : 0, list = element("div", undefined, "wares"), kind = activeRune();
  for (const one of Object.keys(RUNES)) list.append(runeCard(one));
  for (const { icon, name, note, needs, hearts, open, run } of GIFTS) {
    const row = altarRow(icon, name, note()), offer = element("button", "Opfern"); offer.disabled = !open() || !hasAll(needs) || (hearts && !canBleed(hearts)); offer.setAttribute("aria-label", `${name}: Opfern`); row.children[1].append(priceTags(needs, hearts));
    offer.addEventListener("click", () => { closePanel(); takeAll(needs); if (hearts) bleed(hearts); altarFlash("240, 80, 96"); run(); inventoryChanged(); writeSave(); }); row.append(offer); list.append(row);
  }
  ask("Runen", [palmPicture(kind, kind ? runeLevel(kind) : 0), kind ? "Deine Hand kribbelt schon, bevor du sie auflegst." : "Im Stein ist ein Handabdruck. Deine Hand passt genau hinein.", element("p", `Du hast ${String(Math.floor(vitals.life) / 2).replace(".", ",")} Herzen.`, "purse"), list], ["Waffen schmieden", () => openCraft("ritualaltar")], ["Gehen"]);
  $("askText").scrollTop = scroll;
}
const riteSpot = () => { const altar = nearThing(thing => thing.id === "ritualaltar", 90); return altar ? { x: altar.x * TILE + 8, y: altar.y * TILE + 4 } : { x: hero.x + 8, y: hero.y + 8 }; };
function altarFlash(tint) { const { x, y } = riteSpot(); for (let i = 0; i < 3; i++) cue(i * 16 + 1, () => rings.push({ x, y, t: 0, size: 46 + i * 22, life: 34, slow: true, tint })); }
function bleed(hearts) { // du gibst dein eigenes Blut
  vitals.life = Math.max(0.5, vitals.life - hearts * 2); const [x, y] = feet(); burst(x, y, 8, ["#c8323f", "#8c1f34", "#f07078"], 8 + hearts * 4, 1); sound("drip"); $("pain").classList.remove("show"); void $("pain").offsetWidth; $("pain").classList.add("show");
}
let omen = null; // das Zeichen, das nach dem Opfer über dir steht: { kind, level, at }
function burnRune(kind) {
  if (!canBurn(kind)) return;
  const level = runeLevel(kind), { hearts } = RUNE_PRICE[level], { x, y } = riteSpot();
  closePanel(); takeAll(runeNeeds(kind)); bleed(hearts); vitals.runes[kind] = level + 1; vitals.rune = kind; shockMind(10);
  omen = { kind, level: level + 1, at: clock }; altarFlash(RUNES[kind].tint); shakeScreen(5); sound("rite"); burst(x, y - 14, 10, runeColors(kind), 26, 1.6); announce(RUNES[kind].words[level], 4600); inventoryChanged(); writeSave();
  cue(300, () => hint("runes", "Die Rune wirkt in jeder Waffe. Hast du mehrere, wechselst du sie im Rucksack.", 6500));
}
function chooseRune(kind) { if (!runeLevel(kind)) return; vitals.rune = kind; sound("runeturn"); omen = { kind, level: runeLevel(kind), at: clock }; bagDirty = true; save(); }
function nextRune() { const list = ownRunes(); if (list.length) chooseRune(list[(list.indexOf(activeRune()) + 1) % list.length]); }

// Im Kampf
const BURN_TIME_RUNE = [0, 120, 160, 210], BURN_SHARE = [0, 0.3, 0.45, 0.65], CHILL_TIME = [0, 130, 170, 220], FREEZE_TIME = [0, 55, 80, 110], DRINK = [0, 0.16, 0.26, 0.38], WAVE = [0, 0, 56, 74];
const WOODEN = new Set(["wurzling", "astlaeufer", "wurzelvater", "pflanzer", ...Object.values(GROWN)]), COLD_BLOOD = new Set(["egelbrut", "aaskraehe", "genaehter", "schlaechter"]), BLOODLESS = new Set(["moosling", "nebelfrau", "moosgraf", "schweigende", "letztesonne"]);
const natureOf = foe => foe.boss?.id ?? foe.type;
const runeMight = () => (buffed("rage") ? 1.3 : 1) * (scarred("hand") ? 1.15 : 1) * (activeRune() === "blut" && vitals.life <= 4 ? 1.1 + runeLevel("blut") * 0.1 : 1); // so viel härter triffst du gerade
const touchable = foe => !foe.gone && !foe.hidden && !foe.phantom && !["sleep", "rise"].includes(foe.state);
function runeHit(foe, info) { // jeder Treffer aus deiner Hand
  const kind = activeRune(); if (!kind || !(info.sword || info.shot) || !touchable(foe)) return;
  const level = runeLevel(kind); if (kind === "glut") ignite(foe, level, TOOLS[info.id].power); else if (kind === "frost") chill(foe, level); else if (kind === "mond") moonHit(foe, level, info); else drink(foe, level);
}
function ignite(foe, level, power) {
  if (!(foe.burn > 0)) sound("ignite", foe);
  foe.burn = BURN_TIME_RUNE[level]; foe.burnPower = Math.max(foe.burnPower ?? 0, power * BURN_SHARE[level] * (WOODEN.has(natureOf(foe)) ? 2 : 1)); foe.burnLevel = level;
}
function chill(foe, level, much = COLD_BLOOD.has(natureOf(foe)) ? 2 : 1) {
  foe.chill = CHILL_TIME[level]; foe.chillLevel = level; if (foe.boss || foe.frozen > clock || foe.state === "trapped") return;
  foe.cold = (foe.cold ?? 0) + much; if (foe.cold < 4) return;
  foe.cold = 0; stunFoe(foe, FREEZE_TIME[level]); foe.frozen = clock + FREEZE_TIME[level]; sound("freeze", foe); burst(foe.x, foe.y, 8, ["#f4fbff", "#98dcf4"], 9, 0.8);
}
function drink(foe, level) {
  if (vitals.life >= maxLife()) return;
  healHero(DRINK[level] * (BLOODLESS.has(natureOf(foe)) ? 0.4 : 1)); bloodThread(foe);
}
function bloodThread(foe) { // Tropfen ziehen vom Gegner zu dir
  const [hx, hy] = feet(); for (let i = 0; i < 5; i++) { const life = 14 + i * 3; particles.push({ x: foe.x, y: foe.y, z: foe.kind.tall / 2 + i, vx: (hx - foe.x) / life, vy: (hy - foe.y) / life, vz: 0.1, fall: 0.012, life, color: i % 2 ? "#f05060" : "#ffb0b8", size: i % 2 ? 2 : 1, glow: true }); }
}
function burning(foe) { // true = ist daran gestorben
  if (clock % 3 === 0) particles.push({ x: foe.x + (Math.random() - 0.5) * foe.r * 1.8, y: foe.y + 1, z: foe.z + Math.random() * foe.kind.tall * 0.8, vx: (Math.random() - 0.5) * 0.2, vy: 0, vz: 0.4 + Math.random() * 0.5, fall: 0, life: 14 + Math.random() * 14, color: ["#ffd866", "#ffa040", "#e8541c"][clock % 9 / 3], size: 2, glow: true });
  if (--foe.burn % 24) return false;
  foe.hp -= foe.burnPower; floatText(Math.max(1, Math.round(foe.burnPower)), foe.x, foe.y - foe.z - foe.kind.tall - 4, "#ffa040"); if (foe.burn <= 0) foe.burnPower = 0;
  if (foe.hp > 0) return false;
  killFoe(foe, {}); return true;
}
const CHILL_SKIP = [0, tick => tick % 3 === 0, tick => tick % 2 === 0, tick => tick % 5 < 3], BOSS_SKIP = [0, tick => tick % 6 === 0, tick => tick % 5 === 0, tick => tick % 4 === 0];
function chilled(foe) { // true = er rührt sich in diesem Schritt nicht
  if (foe.frozen > clock) { if (foe.flash > 0) foe.flash--; return true; }
  if (!(foe.chill > 0)) return false;
  foe.chill--; if (foe.chill % 14 === 0) particles.push({ x: foe.x + (Math.random() - 0.5) * foe.r * 2, y: foe.y, z: foe.z + Math.random() * foe.kind.tall, vx: 0, vy: 0, vz: -0.15, fall: 0, life: 22, color: "#d8f4ff", size: 1, glow: true });
  return (foe.boss ? BOSS_SKIP : CHILL_SKIP)[foe.chillLevel](clock);
}
function runeDeath(foe, info) { // die dritte Stufe wirkt über den Tod hinaus
  const near = range => foes.filter(other => other !== foe && touchable(other) && Math.hypot(other.x - foe.x, other.y - foe.y) < range + other.r);
  if (foe.burn > 0 && foe.burnLevel > 2) { rings.push({ x: foe.x, y: foe.y, t: 0, size: 48, life: 20, slow: true, tint: RUNES.glut.tint }); for (const other of near(48)) ignite(other, 3, foe.burnPower / BURN_SHARE[3] / (WOODEN.has(natureOf(foe)) ? 2 : 1)); }
  if ((foe.frozen > clock || foe.chill > 0) && foe.chillLevel > 2) {
    sound("shatter", foe); burst(foe.x, foe.y, foe.kind.tall / 2, ["#f4fbff", "#98dcf4", "#4a80b4"], 22, 1.9);
    for (const other of near(46)) { const far = Math.hypot(other.x - foe.x, other.y - foe.y) || 1; hurtFoe(other, TOOLS[weaponFor()].power * 1.2, (other.x - foe.x) / far, (other.y - foe.y) / far, { id: weaponFor(), type: "shards" }); if (!other.gone) chill(other, 3); }
  }
  if (activeRune() === "blut" && runeLevel("blut") > 2 && (info.sword || info.type) && !foe.own) { healHero(2); bloodThread(foe); }
}
function runeWave(x, y, now) { // der Rundumschlag entlädt die Rune
  const kind = activeRune(), level = kind ? runeLevel(kind) : 0, size = WAVE[level]; if (!size || !["spin", "doom", "reap"].includes(now.type)) return;
  rings.push({ x, y, t: 0, size, life: 26, slow: true, tint: RUNES[kind].tint }); omen = { ...omen, flash: clock + 22, light: kind }; const reached = foes.filter(foe => touchable(foe) && Math.hypot(foe.x - x, foe.y - y) < size + foe.r);
  const [light, tone] = RUNE_TONES[kind]; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, s = size / 22; particles.push({ x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 5, z: 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.8, vz: kind === "glut" ? 0.3 : 0, fall: 0, life: 16 + i % 7, color: i % 3 ? tone : light, size: i % 2 ? 2 : 1, glow: true }); }
  if (kind === "glut") { sound("ignite", null, 1.6); for (const foe of reached) ignite(foe, level, TOOLS[now.id].power); }
  else if (kind === "frost") { sound("freeze", null, 1.4); for (const foe of reached) chill(foe, level, 4); }
  else if (kind === "mond") reached.slice(0, 2 + level).forEach((foe, i) => moonRay(foe, TOOLS[now.id].power * 0.9, i * 5));
  else if (reached.length) { sound("gulp"); healHero(Math.min(3, reached.length * 0.5)); for (const foe of reached) { bloodThread(foe); hurtFoe(foe, TOOLS[now.id].power * 0.5, 0, 0, { id: now.id, type: "blood" }); } }
}
function runeSwing() { // die Klinge zieht Funken, Reif oder Blut hinter sich her
  const kind = activeRune(); if (!kind || !swing?.sword || swing.t % 2) return;
  const { along, hand } = swingPose(swing.type, swing.t / SWINGS[swing.type].time, hero.dir, swing.flip), reach = swing.id === "faust" ? 2 : 6 + Math.random() * 9, [light, tone, shade] = RUNE_TONES[kind];
  particles.push({ x: hero.x + hand[0] + along[0] * reach, y: hero.y + hand[1] + along[1] * reach, z: 0, vx: 0, vy: 0, vz: kind === "glut" ? 0.4 : -0.2, fall: 0, life: 10 + Math.random() * 10, color: [light, tone, tone, shade][Math.floor(Math.random() * 4)], size: Math.random() < 0.3 ? 2 : 1, glow: true });
}

// Zeichnen
Object.assign(LIGHTS, { ember: makeLight(26, [0, 0, 0], 0.55), emberGlow: makeLight(26, [255, 130, 40], 0.13), rime: makeLight(24, [0, 0, 0], 0.4), rimeGlow: makeLight(24, [110, 190, 255], 0.07) }); // klein, denn oft leuchten viele zugleich
const ices = new WeakMap(), embers = new WeakMap(), runeImages = Object.fromEntries(Object.keys(RUNES).flatMap(kind => [1, 2, 3].map(level => [kind + level, toImage(runeArt(kind, level))])));
function drawRuneMarks(foe, image, left, top, show) { // Eis und Glut auf dem Gegner
  const frozen = foe.frozen > clock, high = image.height, wide = image.width, cover = (cache, color, alpha) => { ctx.globalAlpha = alpha; ctx.drawImage(tinted(cache, image, color, "source-in"), 0, 0, wide, show, left, top + high - show, wide, show); ctx.globalAlpha = 1; };
  if (foe.burn > 0) { cover(embers, "#ff7828", 0.2 + Math.sin(clock / 4) * 0.08); addLight("ember", foe.x, foe.y - 8); }
  if (!frozen && !(foe.chill > 0)) return;
  cover(ices, "#78b8e8", frozen ? 0.58 : 0.3); if (!frozen) return;
  const cx = Math.round(foe.x) - camera.x, bottom = Math.round(foe.y) - camera.y + 3, r = Math.round(foe.r); addLight("rime", foe.x, foe.y - 8);
  for (const [dx, h] of [[-r, 7], [-r + 4, 11], [r - 3, 9], [r + 1, 6], [0, 6]]) for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round((1 - i / h) * 4)); ctx.fillStyle = i < 1 ? "#4a80b4" : i > h - 3 ? "#f4fbff" : "#98dcf4"; ctx.fillRect(cx + dx - (w >> 1), bottom - i, w, 1); }
  ctx.fillStyle = "#f4fbff"; for (const [x, y] of [[0.35, 0.3], [0.6, 0.55], [0.42, 0.75]]) ctx.fillRect(Math.round(left + wide * x), Math.round(top + high * y), 2, 1);
}
const barColor = foe => foe.burn > 0 ? "#ffa040" : foe.chill > 0 || foe.frozen > clock ? "#98dcf4" : foe.poison > 0 ? "#7fb458" : "#c8323f";
function runeLights() { if (omen?.flash > clock) { const [x, y] = feet(); addLight("torch", x, y - 6); addLight(omen.light, x, y - 6); } }
function drawOmen() { // steigt über dir auf und verblasst
  if (!omen?.kind || clock - omen.at > 110) return;
  const t = clock - omen.at, image = runeImages[omen.kind + omen.level], [hx, hy] = feet(), size = t < 6 ? 16 + (6 - t) * 5 : 16; ctx.globalAlpha = Math.min(1, (110 - t) / 40);
  ctx.drawImage(image, Math.round(hx - camera.x - size / 2), Math.round(hy - camera.y - 34 - t * 0.12 - size / 2), size, size); ctx.globalAlpha = 1;
}
