// ZUHAUSE: kleines Fenster für Fragen, Kiste, Bett, Lagerfeuer, Felder, Vogelscheuche
let askSkin = "schild"; // woraus das Schild gerade ist
function ask(title, lines, ...choices) { // Schild mit Text und Knöpfen: [Aufschrift, was dann passiert]
  const list = [].concat(lines).filter(Boolean), face = list.find(part => part.dataset?.who); speech = null; if (face) startSpeech(face);
  const parts = list.map(line => line instanceof Node ? line : face ? sentence(line) : element("p", line)), letter = parts[0]?.classList.contains("paper"), box = $("ask");
  askSkin = parts.some(part => part.classList.contains("wares")) ? face ? "tuch" : "altarstein" : letter ? "zettel" : face ? "gespraech" : "schild"; box.classList.toggle("talk", !!face); box.classList.toggle("letter", !!letter); box.classList.toggle("stone", askSkin === "altarstein"); box.classList.toggle("cloth", askSkin === "tuch");
  $("askTitle").textContent = title; $("askFace").replaceChildren(...face ? [face] : []);
  $("askText").replaceChildren(...parts.filter(part => part !== face)); $("askText").scrollTop = 0;
  $("askButtons").classList.toggle("pairs", choices.filter(Boolean).length > 3);
  $("askButtons").replaceChildren(...choices.filter(Boolean).map(([text, run]) => {
    const button = element("button", text);
    button.addEventListener("click", () => { closePanel(); run?.(); });
    return button;
  }));
  openPanel("ask");
}

// Kiste: antippen schiebt einen Stapel hinüber, ziehen legt ihn an einen bestimmten Platz
function openChest(x, y) {
  const thing = placed.get(x + "," + y);
  thing.items ??= Array(THINGS[thing.id].slots ?? CHEST).fill(null);
  closePanel(); openPanel("inventory", { thing, items: thing.items, x, y }); $("chestAway").hidden = !!thing.fixed; sound("chest");
}
function sendOver(i) { // aus dem Inventar in die Kiste oder zurück
  const slot = slotAt(i);
  if (!slot) return;
  const { id, count, ...extra } = slot, rest = addTo(i < SLOTS ? chest.items : slots, id, count, Object.keys(extra).length ? extra : undefined);
  if (rest) { slot.count = rest; toast(i < SLOTS ? "Da passt nichts mehr rein" : "Rucksack ist voll", 1000); } else putSlot(i, null);
  sound("slot"); inventoryChanged();
}
$("sortIn").addEventListener("click", () => { // alles, wovon schon etwas in der Kiste liegt
  let moved = 0;
  for (let i = 0; i < SLOTS; i++) if (slots[i] && chest.items.some(slot => slot?.id === slots[i].id)) { sendOver(i); moved++; }
  if (!moved) toast("Davon liegt hier noch nichts drin.", 1600);
});
$("chestAway").addEventListener("click", () => { const { x, y, thing } = chest; closePanel(); dismantle({ x, y, key: x + "," + y, thing }); });

// Bett: schlafen heilt und lässt vier Minuten vergehen. Hier wacht man nach dem Tod wieder auf.
const SLEEP_TIME = 60 * 60 * 4, SLEEP_STEPS = 170;
let bed = null, sleeping = null; // "x,y" des eigenen Bettes, laufender Schlaf
const DREAMS = ["Geschlafen wie ein Stein.", "Du hast von Linsensuppe geträumt. Mit Speck!", "Ausgeschlafen. Nur der linke Arm noch nicht.", "Du hast geträumt, du wärst ein Zaunpfahl. War ganz erholsam.",
  "Ausgeschlafen. Komisch, deine Schuhe sind nass.", "Im Traum hattest du Rinde statt Haut. Hat furchtbar gejuckt.", "Gut geschlafen. Wer hat dich eigentlich zugedeckt?", "Ausgeschlafen. Im Bett liegt lauter Laub."];
function askBed(x, y) {
  const key = x + "," + y;
  ask("Bett", [bed === key ? "Stirbst du, wachst du hier wieder auf. Schlafen heilt dich, und draußen vergeht die Zeit schneller." : "Schläfst du hier einmal, wachst du nach dem Tod auch hier auf.", ...bedWords(key)],
    ["Schlafen", () => goToSleep(x, y)], !placed.get(key)?.fixed && ["Abbauen", () => dismantle({ x, y, key, thing: placed.get(key) })]);
}
function goToSleep(x, y) {
  if (kehrHere()) { toast("Hier legst du dich besser nicht hin.", 2200); return; }
  if (siege || clock - vitals.hurtAt < 300 || foes.some(foe => !foe.gone && !["still", "sleep"].includes(foe.state) && heroFrom(foe) < 280)) { toast("So kannst du nicht schlafen, da draußen ist noch jemand.", 2600); return; }
  if (vitals.hunger < 15) { toast("Mit so einem Hunger schläfst du nicht ein.", 2400); return; }
  bed = x + "," + y; sleeping = { t: 0, x, y, visit: !roomAt(x, y) && Math.random() < 0.3 }; swing = null; action.held = false; stopBuilding(); sound("sleep");
}
function updateSleep() {
  if (sleeping.visit && sleeping.t === 70) { // draußen schläft niemand sicher
    const spot = freeSpot(hero.x + 8, hero.y + 11, 60, 110), level = zoneAt(depth(hero.x / TILE, hero.y / TILE));
    sleeping = null; announce("Da zieht jemand an deiner Decke! Schlaf lieber unter einem Dach.", 4200);
    if (spot) spawnFoe(pickWeighted(WILD_FOES[level]), ...spot, { level, hunt: true });
    return;
  }
  if (++sleeping.t === SLEEP_STEPS >> 1) { passTime(SLEEP_TIME); const spare = restUp(bed); vitals.life = maxLife(); vitals.stamina = 100; vitals.hunger = Math.max(5, vitals.hunger - 14 + spare); vitals.heal = 0; calmMind(70); }
  if (sleeping.t === SLEEP_STEPS - 46 && dreamComes()) return; // siehe 11zg
  if (sleeping.t < SLEEP_STEPS) return;
  sleeping = null; if (!nightmare()) announce(DREAMS[Math.floor(Math.random() * DREAMS.length)], 4200); writeSave();
}
const sleepShade = () => sleeping ? Math.min(1, Math.min(sleeping.t, SLEEP_STEPS - sleeping.t) / 45) : 0;
function passTime(ticks) { // die Welt läuft weiter, während du schläfst
  clock += ticks; gust = storm = null; nextGust = clock + 900; calmForest(Math.floor(ticks / MINUTE)); horror.nextStalk = Math.max(horror.nextStalk, clock + MINUTE * 1.5); horror.nextScare = Math.max(horror.nextScare, clock + MINUTE);
  growPlants(ticks);
  for (const [key, thing] of placed) if (thing.queue?.length) {
    let left = thing.done + ticks;
    while (thing.queue.length && left >= ovenTime(thing)) { left -= ovenTime(thing); finishJob(key, thing); }
    thing.done = thing.queue.length ? left : 0;
  }
}
function bedSpot() { // freier Platz neben dem eigenen Bett
  if (!bed || placed.get(bed)?.id !== "bett") { bed = null; return null; }
  const [x, y] = bed.split(",").map(Number);
  for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [1, 1], [-1, 1], [0, -1]]) if (!blocked((x + dx) * TILE, (y + dy) * TILE)) return [(x + dx) * TILE, (y + dy) * TILE];
  return [x * TILE, (y + 1) * TILE];
}

// Felder: Ein Same wird zu irgendeiner der fünf Pflanzen. In der Nähe einer Vogelscheuche wächst alles schneller.
const PLANT_TIME = 60 * 60 * 8, PLANT_MIX = [["auge", 0.26], ["zahn", 0.24], ["kohl", 0.2], ["finger", 0.17], ["kuerbis", 0.13]];
const plantStage = thing => Math.min(4, Math.floor((thing.grown ?? 0) / PLANT_TIME * 4));
Object.assign(THINGS.pflanze, { fresh: () => ({ kind: pickWeighted(PLANT_MIX), grown: 0 }), fits: (x, y) => { const { ground, floor } = tileAt(x, y); return !floor && ["grass", "soil", "path"].includes(ground) ? true : "Hier wächst nichts. Such dir Gras oder Erde."; } });
function growPlants(ticks) {
  const guards = [...placed].filter(([, thing]) => thing.id === "vogelscheuche").map(([key]) => key.split(",").map(Number));
  for (const [key, thing] of placed) if (KEEPERS[thing.id]) growKeeper(key, thing, ticks); else if (thing.id === "pflanze" && thing.grown < PLANT_TIME) {
    const [x, y] = key.split(",").map(Number), watched = guards.some(([gx, gy]) => Math.max(Math.abs(gx - x), Math.abs(gy - y)) <= 5);
    thing.grown = Math.min(PLANT_TIME, thing.grown + ticks * (watched ? 1.6 : 1) * (scarred("daumen") ? 1.4 : 1));
  }
}
function tendPlant(x, y) { // ernten, düngen oder nur ansehen
  const thing = placed.get(x + "," + y), { crop, grown } = PLANTS[thing.kind], name = ITEMS[crop].name;
  if (plantStage(thing) < 4) {
    if (slots[selected]?.id !== "knochen") { toast(plantStage(thing) < 2 ? "Da wächst schon was." : `${name}, noch nicht reif.`, 1300); return; }
    useUp(selected); thing.grown = Math.min(PLANT_TIME, thing.grown + PLANT_TIME / 4);
    burst(x * TILE + 8, y * TILE + 11, 4, ["#f0ece0", "#b8a888"], 9, 0.6); sound("plant"); toast(plantStage(thing) < 4 ? "Gedüngt. Jetzt geht es schneller." : `${name}: reif. ${grown}`, 1500); inventoryChanged();
    return;
  }
  placed.delete(x + "," + y); refreshTile(x, y);
  dropItem(crop, (thing.kind === "kuerbis" ? 1 : 1 + Math.round(Math.random() * 1.4)) + (scarred("daumen") ? 1 : 0), x * TILE + 8, y * TILE + 9, { vy: 0.5 });
  dropItem("samen", Math.random() < 0.45 ? 2 : 1, x * TILE + 8, y * TILE + 9);
  burst(x * TILE + 8, y * TILE + 11, 3, ["#4a3228", "#4a2a1e", "#4f8a44"], 12); sound("harvest"); hint("harvest" + thing.kind, `${name}. ${grown}`, 2600); save();
}
const scareSeen = new WeakMap(); // wann eine Vogelscheuche zuletzt im Bild war
function updateHome() {
  if (clock % 60 === 0) {
    growPlants(60);
    for (const [, thing] of placed) if (thing.id === "vogelscheuche" && scareSeen.has(thing) && clock - scareSeen.get(thing) > 90) { thing.look = ((thing.look ?? 0) + 1 + Math.floor(Math.random() * 3)) % 4; scareSeen.delete(thing); } // sie bewegt sich nur, wenn niemand hinsieht
  }
  if (clock % 16 === 0) for (const [key, thing] of placed) if (thing.id === "lagerfeuer") { const [x, y] = key.split(",").map(Number); if (Math.abs(x * TILE - hero.x) < 200 && Math.abs(y * TILE - hero.y) < 200) spark(x * TILE + 8 + (Math.random() - 0.5) * 8, y * TILE + 8, 6); }
}
const SCARE_WORDS = ["Kein Vogel weit und breit. Sie macht das gut.", "Der Hut sitzt schief. Du rückst ihn gerade.", "Stand die nicht vorhin weiter links?", "Einer ihrer Knöpfe war mal an deiner Jacke."];
function usableHome(x, y, here, { id, kind }) { // was man mit den Sachen zu Hause tun kann
  if (KEEPERS[id]) return { ...here, use: () => askKeeper(x, y), icon: "hand", minor: true }; if (THINGS[id].touch) return { ...here, use: () => THINGS[id].touch(x, y), icon: THINGS[id].icon ?? "hand" };
  if (id === "kiste") return { ...here, use: () => openChest(x, y), icon: "hand" };
  if (id === "bett") return { ...here, use: () => askBed(x, y), icon: "hand" };
  if (id === "pflanze") { const ripe = plantStage(placed.get(x + "," + y)) === 4; return { ...here, use: () => tendPlant(x, y), icon: ripe ? PLANTS[kind].crop : slots[selected]?.id === "knochen" ? "knochen" : "hand", minor: !ripe }; }
  if (id === "vogelscheuche") return { ...here, use: () => ask("Vogelscheuche", SCARE_WORDS[Math.floor(Math.random() * SCARE_WORDS.length)], ["Stehen lassen"], ["Abbauen", () => dismantle({ x, y, key: x + "," + y, thing: placed.get(x + "," + y) })]), icon: "hand", minor: true };
  return null;
}
function homeImage(thing, x, y) { // Bild für Kiste, Bett, Pflanze, Vogelscheuche, Wächterbaum
  if (KEEPERS[thing.id]) return keeperImage(thing); if (THINGS[thing.id].picture) return THINGS[thing.id].picture(thing, x, y);
  if (thing.id === "kiste") return PROPS[chest?.thing === thing ? "kisteOpen" : "kiste"];
  if (thing.id === "bett") return PROPS[sleeping?.x === x && sleeping.y === y ? "bettUsed" : "bett"];
  if (thing.id === "vogelscheuche") { scareSeen.set(thing, clock); return PROPS["vogelscheuche" + (thing.look ?? 0)]; }
  if (thing.id === "pflanze") { const stage = plantStage(thing); return PROPS["pflanze" + thing.kind + stage + (stage === 4 ? mix(clock >> 5, x, y) < 0.4 ? 1 : 0 : 0)]; }
  return null;
}
function drawHomeExtra(thing, x, y) { // die Augenrübe sieht dir nach, der Kürbis leuchtet
  if (KEEPERS[thing.id]) { drawKeeperGlow(thing, x, y); return; } if (THINGS[thing.id].extra) { THINGS[thing.id].extra(thing, x, y); return; }
  if (thing.id !== "pflanze" || plantStage(thing) < 4) return;
  const cx = x * TILE + 8, bottom = (y + 1) * TILE;
  if (thing.kind === "kuerbis") addLight("candle", cx, bottom - 6);
  if (thing.kind !== "auge" || (clock + x * 37) % 260 < 9) return;
  const dx = Math.max(-1.6, Math.min(1.6, (hero.x + 8 - cx) / 24)), dy = Math.max(-1, Math.min(1, (hero.y + 8 - bottom + 6) / 24)), px = Math.round(cx - 1.5 + dx) - camera.x + 1, py = Math.round(bottom - 6 + dy) - camera.y;
  ctx.fillStyle = COLORS.l; ctx.fillRect(px - 1, py - 1, 3, 3); ctx.fillStyle = COLORS.k; ctx.fillRect(px, py - 1, 1, 2);
}

// Was ein Bissen oder ein Helm bringt: dieselben Zeichen wie oben links, dahinter die Zahl. Und was eine Weile anhält
const BUFFS = { glow: { name: "leuchtet von innen", color: "#ffd866", words: "Du leuchtest. Im Ernst, guck dir mal deine Hände an." }, sight: { name: "sieht besser im Dunkeln", color: "#7fb458", words: "Auf einmal siehst du viel besser." }, breath: { name: "außer Atem kommst du langsamer", color: "#a8c0e4", words: "Du bekommst viel besser Luft." } };
const BUFF_TIME = 60 * 60 * 3, buffed = id => (vitals.buffs?.[id] ?? 0) > clock;
const effectText = n => `${n < 0 ? "–" : "+"}${Math.floor(Math.abs(n) / 2) || ""}${n % 2 ? "½" : ""}`; // n = halbe Herzen
function effectOf({ eat, armor }) {
  const box = element("span", undefined, "effects"), { hunger, life = 0, heal = 0, buff, mind } = eat ?? {}, hearts = life + heal;
  for (const [art, text, name] of [armor && ["shield", `${Math.round(armor < 1 ? armor * 100 : armor)} %`, "Schutz"], hunger && ["meat", "+" + hunger, "Hunger"], hearts && ["heart", effectText(hearts), "Herzen"], mind && ["eye", "+" + mind, "Verstand"], buff && [buff, "3 Min.", BUFFS[buff].name]].filter(Boolean)) {
    const icon = new Image(); icon.src = statusIcon(art); icon.alt = name; box.append(icon, text);
  }
  return box;
}
