// DER MASKIERTE: Ab und zu steht sein Karren am Weg. Er nimmt Zähne und verkauft Sachen, die ihm nicht gehören.
const TRADER_STAY = MINUTE * 5.5, TRADER_RING = 86; // so lange bleibt er, so weit halten Monster Abstand
const freshTrader = () => ({ next: clock + MINUTE * 9, visits: 0, grudge: 0, here: null, holes: [] });
let trader = null; // here = { x, y, until, stock, face, warned, memory }: Kachel unten links vom Karren. holes = vergrabene Kisten
Object.assign(LIGHTS, { stand: makeLight(88, [0, 0, 0], 0.95), standGlow: makeLight(88, [168, 136, 255], 0.17) });
Object.assign(LOOT, { schatz: { rolls: 5, items: [["barren", 3, 6, 5], ["kristall", 2, 3, 4], ["zahn", 5, 9, 4], ["verband", 2, 4, 2], ["stillkerze", 1, 1, 2]] } });
LOOT.chest.items.push(["kartenstueck", 1, 1, 1.4]); LOOT.hort.items.push(["kartenstueck", 1, 1, 2]); LOOT.siegel.items.push(["kartenstueck", 1, 1, 2.5]);
Object.assign(BUFFS, { still: { name: "wirst kaum bemerkt", color: "#a878ff", words: "Es wird still. Niemand hört dich mehr." } });
const unseen = () => (vitals.worn.head === "maske" ? 0.6 : 1) * (buffed("still") ? 0.35 : 1); // Anteil der Sichtweite, auf die dich Monster bemerken

// Wo er steht
const stallCovers = (x, y) => { const here = trader?.here; return !!here && x >= here.x && x < here.x + 4 && (y === here.y || y === here.y - 1); };
const stallSpot = ({ x, y }) => ({ x: x * TILE + 32, y: (y + 1) * TILE }); // Mitte unten in Pixeln
function stallFits(x, y, road) { // vier Kacheln breit, zwei tief, davor ist Platz zum Stehen
  for (let j = -2; j < 4; j++) for (let i = -1; i < 5; i++) {
    const tx = x + i, ty = y + j, tile = tileAt(tx, ty), across = i >= 0 && i < 4, body = across && (j === 0 || j === -1);
    if (tile.part || tile.ruin || tile.thing || tile.floor || tile.half || tile.growing || nearPlace(tx, ty)) return false;
    if (body && (isSolid(tx, ty) || tile.item || tile.lamp || (road && roadDistance(tx, ty) < PATH_WIDTH + 0.2) || laneDistance(tx, ty) < 5)) return false;
    if (across && j > 0 && (j < 3 && isSolid(tx, ty) || tile.kind in TREES)) return false; // kein Baum verdeckt ihn
  }
  return true;
}
function stallPlace() { // am liebsten am Weg, sonst mitten im Wald. Immer außerhalb des Bildes
  const hx = hero.x / TILE, hy = hero.y / TILE, points = [], away = (x, y) => offScreen((x + 2) * TILE, y * TILE, 60);
  for (const { a, b } of roads) { const long = Math.hypot(b.x - a.x, b.y - a.y); for (let t = 4; t < long - 4; t += 3) { const x = a.x + (b.x - a.x) * t / long, y = a.y + (b.y - a.y) * t / long, far = Math.hypot(x - hx, y - hy); if (far > 13 && far < 48) points.push([Math.round(x), Math.round(y)]); } }
  points.sort(() => Math.random() - 0.5);
  let best = null, near = 5;
  for (const [px, py] of points.slice(0, 16)) {
    for (let j = -7; j <= 4; j++) for (let i = -7; i <= 4; i++) { const x = px + i, y = py + j, far = roadDistance(x + 2, y + 2); if (far < near - 0.3 && away(x, y) && stallFits(x, y, true)) { near = far; best = { x, y }; } }
    if (near < 2) break;
  }
  if (best) return best;
  for (let n = 0; n < 160; n++) { const a = Math.random() * 6.28, r = 15 + Math.random() * 16, x = Math.round(hx + Math.cos(a) * r), y = Math.round(hy + Math.sin(a) * r); if (away(x, y) && !ruinAt(x + 2, y, 3) && stallFits(x, y, false)) return { x, y }; }
  return null;
}
const wayFrom = (x, y) => { const [tx, ty] = inside && !inside.cave ? outsideOf(inside.left, inside.top) : [hero.x / TILE, hero.y / TILE]; return directionOf(x - tx, y - ty); };
function traderComes(spot = stallPlace()) {
  if (!spot) { trader.next = clock + 60 * 20; return null; }
  trader.visits++; trader.here = { ...spot, until: clock + TRADER_STAY, face: trader.grudge ? 3 : 0, warned: 0, memory: false, stock: null }; trader.here.stock = freshStock(); if (trader.grudge) trader.grudge--;
  sound("schelle", null, 0.8); toast(`Irgendwo im ${wayFrom(spot.x + 2, spot.y)} bimmelt ein Glöckchen.`, 4200); setTimeout(() => { if (trader.here) hint("trader", "Der Maskierte ist da. Er handelt mit Zähnen. Auf der Karte siehst du ihn als weiße Maske.", 6000); }, 4600); save();
  return trader.here;
}
function traderLeaves(text) {
  const { here } = trader; if (!here) return;
  const { x, y } = stallSpot(here); trader.here = null; trader.next = clock + MINUTE * (12 + Math.random() * 6); flow.ready = false; if (story.track?.name === "Der Maskierte") story.track = "story";
  if (trading()) closePanel();
  if (!offScreen(x, y - 20, 30)) { blackout = clock + 34; sound("schelle", { x, y }, 0.6); burst(x, y - 10, 10, ["#8c1f34", "#581426", "#15121c"], 22, 1.2); toast(text ?? "Als das Licht wieder da ist, ist der Wegrand leer. Nur die Radspuren sind noch warm.", 4000); }
  save();
}
function freshStock() { // was heute auf dem Brett liegt: { id, count, price, left }
  const zone = zoneHere(), dear = trader.grudge ? 1.5 : 1, list = [], add = (id, count, price, left) => list.push({ id, count, price: Math.ceil(price * dear), left });
  add("fackel", 5, 1, 4); add("verband", 2, 2, 3); add("samen", 2, 1, 4); add("kartenstueck", 1, 3, 1 + trader.visits % 2);
  const more = [["tee", 1, 2, 3], ["kohle", 6, 1, 4], ["kuchen", 1, 3, 2], ["stillkerze", 1, 4, 2], [HERE.kristall[zone % 3], 1, 4, 3], [HERE.barren[zone], 2, 3 + zone, 3]].sort(() => Math.random() - 0.5);
  if (trader.visits === 1) more.unshift(["stillkerze", 1, 4, 2]);
  for (const [i, ware] of more.entries()) if (list.length < 7 && !list.some(({ id }) => id === ware[0])) add(...more[i]);
  if (trader.visits > 1 && !countItem("maske") && vitals.worn.head !== "maske") add("maske", 1, 14, 1);
  return list;
}

// Kaufen und verkaufen
const BUYS = [["porzellan", 1, 5], ["goldauge", 1, 4], ["blutaal", 1, 2], ["greyhecht", 1, 1], ["blindling", 2, 1], ["ei", 2, 1], ["zahnmais", 2, 1], ["fingerwurz", 2, 1], ["knochen", 4, 1], ["fetzen", 5, 1], ["mooskupferbarren", 2, 1], ["greyeisenbarren", 1, 1], ["blutsteinbarren", 1, 2], ["auritbarren", 1, 3], ["maske", 1, 7]]; // so viele Stück für so viele Zähne
const TRADER_LINES = [
  "„Fass die Puppen nicht an“, sagt er. „Die sind schon verkauft. An dich, später.“", "„Ich war gestern bei dir. Du hast geschlafen. Ich habe gezählt, wie oft du atmest.“",
  "„Gesichter nehme ich auch.“ Er sieht deins lange an. „Noch nicht. Es ist noch nicht fertig.“", "Hinter ihm bewegt eine der Masken den Mund. Er hängt ein Tuch davor.",
  "„Wer hinter der Maske ist? Niemand. Deshalb trägt sie ja einer.“", "„Nimm ruhig. Bezahlt hat jemand anders. Du gibst mir nur den Rest.“", "Seine Finger haben ein Gelenk zu viel. Er zählt deine Zähne, ohne hinzusehen."];
const trading = () => panel === "ask" && !!document.querySelector("#askText .wares");
const teethText = n => n === 1 ? "1 Zahn" : `${n} Zähne`;
function traderLine() {
  const { visits } = trader;
  if (trader.here.warned) return "„Ich merke mir Gesichter“, sagt er. Mehr sagt er nicht.";
  if (vitals.worn.head === "maske" && visits % 2) return "„Steht dir.“ Er rückt deine Maske gerade. „Sie kennt dich schon.“";
  if (story.ending === "gaertner") return "„Herr.“ Die Maske verneigt sich. „Für Euch derselbe Preis. Zähne sind Zähne.“";
  if (story.ending === "frei" && visits % 3 === 0) return "„Er ist weg, sagt man. Schlecht fürs Geschäft.“ Eine der Puppen hinter ihm weint.";
  return visits < 2 ? "„Keine Münzen“, sagt er. „Münzen vergessen, wem sie gehört haben. Zähne nicht.“" : TRADER_LINES[visits % TRADER_LINES.length];
}
function ware(id, name, note, price, label, run, off) { // eine Zeile auf dem Brett
  const row = element("div", undefined, "ware"), icon = new Image(), words = element("div"), button = element("button"), tooth = new Image();
  icon.src = ITEMS[id]?.icon ?? icons[id]; tooth.src = ITEMS.zahn.icon; icon.alt = tooth.alt = ""; words.append(element("b", name), element("p", note));
  button.type = "button"; button.append(tooth, element("span", (label === "Verkaufen" ? "+" : "") + price)); button.setAttribute("aria-label", `${name}: ${label} für ${teethText(price)}`); button.disabled = !!off; button.addEventListener("click", run);
  row.append(icon, words, button); return row;
}
const backpackPrice = own => 3 + Math.min(9, Math.ceil(own.items.length / 2));
function openTrade(way = "buy", line = traderLine()) {
  const { here } = trader; if (!here) return;
  const scroll = trading() && here.way === way ? $("askText").scrollTop : 0, list = element("div", undefined, "wares"), teeth = countItem("zahn"); here.way = way;
  if (way === "buy") {
    for (const own of ghosts) { const price = backpackPrice(own); list.append(ware("kiste", "Dein alter Rucksack", `${own.items.length} Sachen vom letzten Tod`, price, "Kaufen", () => buyBackpack(own, price), teeth < price)); }
    for (const one of here.stock) list.append(ware(one.id, `${one.count > 1 ? one.count + " × " : ""}${ITEMS[one.id].name}`, one.left ? one.left > 1 ? `Noch ${one.left} Mal da` : "Das letzte" : "Ausverkauft", one.price, "Kaufen", () => buyWare(one), !one.left || teeth < one.price));
  } else {
    if (!here.memory) list.append(ware("book", "Eine Erinnerung", "Kostet dich viel Verstand", 3, "Verkaufen", sellMemory, vitals.mind < 45));
    for (const [id, count, price] of BUYS) { const have = countItem(id); if (have >= count) list.append(ware(id, `${count > 1 ? count + " × " : ""}${ITEMS[id].name}`, `Du hast ${have}`, price, "Verkaufen", () => sellWare(id, count, price))); }
    if (!list.children.length) list.append(element("p", "Er sieht in deinen Rucksack und macht ihn wieder zu."));
  }
  ask("Der Maskierte", [portrait("haendler"), line, element("p", `Du hast ${teethText(teeth)}.`, "purse"), list], way === "buy" ? ["Etwas verkaufen", () => openTrade("sell", "„Zeig her.“ Er beugt sich vor. „Puppen, Fische mit Gesicht, Knochen. Ich nehme, was sonst keiner will.“")] : ["Etwas kaufen", () => openTrade("buy")], ["Gehen"]);
  $("askText").scrollTop = scroll;
}
function talkTrader() { sound("mumble"); openTrade(); hint("teeth", "Zähne bekommst du für Aufträge aus der Taverne, von Monstern und aus Truhen.", 5200); }
function pay(price) { if (countItem("zahn") < price) return false; takeItems("zahn", price); sound("teeth"); return true; }
function buyWare(one) {
  if (!one.left || !hasRoom(one.id)) { toast("Inventar ist voll"); return; }
  if (!pay(one.price)) return;
  one.left--; give(one.id, one.count); save(); openTrade("buy", { kartenstueck: "„Drei davon, und du weißt, wo er sie begraben hat.“", stillkerze: "„Zünd sie an, wenn du gehört wirst.“", maske: "„Setz sie auf. Sie halten dich dann für einen von uns.“ Er lacht nicht." }[one.id] ?? "Er schiebt es dir mit einem Finger herüber.");
}
function sellWare(id, count, price) {
  if (countItem(id) < count) return;
  takeItems(id, count); give("zahn", price); sound("teeth"); if (id === "porzellan") { horror.dollRage = 0; horror.nextDoll = clock + MINUTE * 20; } inventoryChanged();
  openTrade("sell", id === "porzellan" ? "Er wickelt sie in ein Tuch. Bevor es zufällt, winkt sie dir." : id === "goldauge" || id === "blutaal" ? "„Frisch“, sagt er. Der Fisch sieht dich dabei an." : "Er steckt es weg, ohne hinzusehen.");
}
function sellMemory() { trader.here.memory = true; shockMind(38); give("zahn", 3); sound("whisper"); openTrade("sell", "Er zieht sie dir aus dem Ohr wie einen Faden. Du weißt nicht mehr, was es war. Es war etwas Schönes."); }
function buyBackpack(own, price) { // dein altes Ich hat ihm alles verkauft
  if (!pay(price)) return;
  ghosts = ghosts.filter(one => one !== own); for (const foe of foes) if (foe.own === own) foe.gone = true;
  for (const { id, count, ...extra } of own.items) if (ITEMS[id]) { const more = Object.keys(extra).length ? extra : undefined, rest = addItem(id, count, more); if (rest) dropItem(id, rest, hero.x + 8, hero.y + 12, { extra: more }); }
  sound("release"); inventoryChanged(); writeSave(); openTrade("buy", "„Er hat ihn mir selbst gegeben“, sagt der Maskierte. „Er sah aus wie du. Nur stiller.“");
}
function strikeTrader() { // wer ihn schlägt, trifft nur Stoff
  const { here } = trader; if (!here || clock - (here.struckAt ?? -99) < 30) return; here.struckAt = clock; here.face = 3; const { x, y } = stallSpot(here);
  if (!here.warned++) { sound("glare", { x, y }); shakeScreen(2); toast("Er hebt einen Finger. „Nicht.“", 2600); return; }
  const lost = Math.min(6, countItem("zahn")); if (lost) { takeItems("zahn", lost); inventoryChanged(); } trader.grudge = 2; shockMind(14); sound("giggle"); if (loudScares()) sound("scare", null, 0.7);
  traderLeaves(lost ? "Die Klinge trifft nur Stoff. Unter der Maske war niemand. Und dein Beutel ist leichter." : "Die Klinge trifft nur Stoff. Unter der Maske war niemand."); blackout = clock + 90;
}

// VERGRABENE KISTEN: Drei Kartenstücke zeigen dir eine
ITEMS.kartenstueck.use = () => {
  const have = countItem("kartenstueck"); if (have < 3) { toast(have === 2 ? "Noch ein Stück fehlt." : "Noch zwei Stücke fehlen.", 2000); return; }
  if (inside) { toast("Hier drinnen ergibt die Karte keinen Sinn.", 2200); return; }
  const spot = digPlace(); if (!spot) { toast("Die Linien bewegen sich noch. Versuch es woanders.", 2400); return; }
  takeItems("kartenstueck", 3); inventoryChanged(); const hole = { x: spot[0], y: spot[1], dug: 0 }; trader.holes.push(hole); if (trader.holes.length > 4) trader.holes.shift();
  story.track = { x: hole.x + 0.5, y: hole.y + 0.5, name: "Vergrabene Kiste" }; sound("page"); toast(`Die Stücke wachsen zusammen. Das Kreuz liegt im ${wayFrom(hole.x, hole.y)}, das goldene Licht zeigt dorthin.`, 5200); save();
};
ITEMS.stillkerze.use = i => {
  useUp(i); (vitals.buffs ??= {}).still = clock + BUFF_TIME; racket = 0; if (stalker) stalkerLeaves(6); horror.nextStalk = Math.max(horror.nextStalk, clock + MINUTE * 5); horror.knockIn = Math.max(horror.knockIn, MINUTE * 5);
  sound("hiss", null, 0.5); toast(BUFFS.still.words, 2600); rings.push({ x: hero.x + 8, y: hero.y + 11, t: 0, size: 120, life: 60, slow: true, tint: "168, 120, 255" }); inventoryChanged();
};
function digPlace() { // eine freie Stelle ein gutes Stück entfernt
  const hx = hero.x / TILE, hy = hero.y / TILE;
  for (let n = 0; n < 240; n++) {
    const a = Math.random() * 6.28, r = 38 + Math.random() * 38, x = Math.round(hx + Math.cos(a) * r), y = Math.round(hy + Math.sin(a) * r); let free = true;
    for (let j = -1; j < 2 && free; j++) for (let i = -1; i < 2 && free; i++) { const tile = tileAt(x + i, y + j); free = !isSolid(x + i, y + j) && !tile.thing && !tile.part && !tile.floor && !tile.item && tile.ground !== "gravel"; }
    if (free && !ruinAt(x, y, 2) && !nearPlace(x, y) && laneDistance(x, y) > 5 && roadDistance(x, y) > 5) return [x, y];
  }
  return null;
}
function digHole(hole) {
  const x = hole.x * TILE + 8, y = hole.y * TILE + 10; hole.dug++; faceTo(x, y); sound("dig"); makeNoise(12); shakeScreen(1); burst(x, y, 3, ["#7c5a3c", "#54392a", "#33222a"], 14, 1.3);
  if (hole.dug < 4) { if (hole.dug === 3) { sound("tock", { x, y }); toast("Holz. Darunter klopft etwas zurück.", 2400); } save(); return; }
  trader.holes = trader.holes.filter(one => one !== hole); if (story.track?.name === "Vergrabene Kiste") story.track = "story";
  const zone = zoneAt(depth(hole.x, hole.y)); for (const [id, count] of [...rollLoot("schatz", zone), ["zahn", 6 + Math.floor(Math.random() * 6)]]) dropItem(id, count, x, y, { vy: 0.5 });
  sound("chest"); burst(x, y, 8, ["#ffd866", "#e89838"], 16, 1.2); save();
  if (Math.random() < 0.55) { const type = ["verlorener", "verlorener", "genaehter", "maskentraeger"][zone]; for (const s of zone ? [-1, 1] : [1]) spawnFoe(type, x + s * 22, y + 4, { level: zone, state: "rise" }); toast("Die Kiste gehörte noch jemandem.", 2800); shockMind(5); } else toast("Unter dem Deckel liegt ein Zettel: „Für später. Du weißt schon.“", 3400);
}

// Was gerade vor dir ist: der Stand oder ein Kreuz im Boden
function standAhead(x = null, y = null) { // ohne Angaben: wohin die Figur schaut. Sonst: angetippte Kachel
  const [fx, fy] = feet(), here = trader?.here;
  if (here) { const left = here.x * TILE, top = (here.y - 1) * TILE, nx = Math.max(left, Math.min(fx, left + 64)), ny = Math.max(top, Math.min(fy, top + 32)), near = Math.hypot(nx - fx, ny - fy); if (near < (x === null ? 15 : 40) && (x === null ? facing({ x: left + 32, y: top + 20 }, 0.1) : x >= here.x && x < here.x + 4 && y <= here.y && y > here.y - 4)) return { x: here.x, y: here.y, left: here.x, top: here.y - 1, wide: 4, high: 2, use: talkTrader, icon: "zahn" }; }
  for (const hole of trader?.holes ?? []) { const px = hole.x * TILE + 8, py = hole.y * TILE + 9; if (Math.hypot(px - fx, py - fy) < (x === null ? 22 : 34) && (x === null || (x === hole.x && y <= hole.y && y >= hole.y - 1))) return { x: hole.x, y: hole.y, left: hole.x, top: hole.y, wide: 1, high: 1, use: () => digHole(hole), icon: "kieselpicke" }; }
  return null;
}
function updateTrader() {
  const { here } = trader;
  if (!here) { if (clock > trader.next && clock % 60 === 0 && !inside && !vitals.dead && !fighting() && !sleeping) traderComes(); return; }
  const { x, y } = stallSpot(here), far = heroFrom({ x, y });
  if (!inside && clock % 380 === 0 && far < 460 && far > 60) sound("schelle", { x, y }, 1.3);
  for (const foe of foes) { // niemand im Wald kommt seiner Laterne zu nahe
    if (foe.gone || foe.boss || foe.phantom) continue; const dx = foe.x - x, dy = foe.y - y + 8, d = Math.hypot(dx, dy) || 1; if (d > TRADER_RING + 50) continue;
    foe.cool = Math.max(foe.cool ?? 0, 30); if (d < TRADER_RING) { if (["wind", "hit"].includes(foe.state)) { foe.move = null; foe.z = foe.kind.flies ?? 0; foe.alpha = 1; foe.cool = 60; setFoe(foe, "chase"); } foe.vx = dx / d * 1.6; foe.vy = dy / d * 1.6; }
  }
  if (clock % 20 === 0 && (offScreen(x, y - 30, 30) || !facing({ x, y }, 0))) { here.unseen = (here.unseen ?? 0) + 1; if (here.unseen > 8) { here.unseen = 0; here.face = here.warned ? 3 : Math.floor(Math.random() * (vitals.mind < 40 ? 4 : 3)); } } // jedes Mal, wenn du wegsiehst, trägt er ein anderes Gesicht
  if (far < 120) { hint("traderNear", "Kein Tier, kein Monster wagt sich in das Licht seiner Laterne.", 4200); if (clock % 30 === 0) calmMind(0.4); }
  if (clock > here.until && !trading()) traderLeaves();
}
function traderMarks() { const { here, holes } = trader; return [...(here ? [{ icon: "mask", x: here.x + 2, y: here.y, name: "Der Maskierte" }] : []), ...holes.map(({ x, y }) => ({ icon: "cross", x: x + 0.5, y: y + 0.5, name: "Vergrabene Kiste" }))]; }
function drawTrader() {
  const { here, holes } = trader;
  for (const hole of holes) { const x = hole.x * TILE + 8, y = (hole.y + 1) * TILE; if (!offScreen(x, y, 20)) inRow(hole.dug > 1 ? y - 14 : y - 4, () => { const image = digImages[Math.min(3, hole.dug)]; ctx.drawImage(image, x - camera.x - (image.width >> 1), y - camera.y - image.height + 3); }); }
  if (!here) return;
  const { x, y } = stallSpot(here); if (offScreen(x, y - 30, 70)) return;
  const lean = hero.x + 8 < x - 14 ? -1 : hero.x + 8 > x + 14 ? 1 : 0, image = stallImage(here.face, lean), behind = hero.y + 14 < y - 30 && hero.y > y - 78 && Math.abs(hero.x + 8 - x) < 38;
  inRow(y - 1, () => { ctx.globalAlpha = behind ? 0.45 : 1; ctx.drawImage(image, x - 32 - camera.x, y - image.height + 1 - camera.y); ctx.globalAlpha = 1; });
  const low = here.until - clock < 60 * 12 && mix(clock >> 2, here.x, 9) < 0.4; if (!low) addLight("stand", x + 29, y - 46); addLight(flares("candle", x, y), x - 15, y - 26);
}
