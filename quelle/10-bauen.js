// Baumenü: Stationen aufstellen, Werkzeuge herstellen, Erz schmelzen
const THINGS = { // alles, was man in die Welt stellen kann. oven = Tempo beim Schmelzen
  werkbank: { name: "Werkbank", text: "Hier baust du bessere Äxte, Spitzhacken und Schwerter.", needs: { lindrelholz: 6, stick: 2 }, station: true },
  schmelzofen: { name: "Schmelzofen", text: "Macht aus Erz Barren und aus Holz Kohle.", needs: { pebble: 12 }, station: true, oven: 1 },
  harzofen: { name: "Harzofen", text: "Brennt mit dem Harz der Eldgrey-Bäume. Schmilzt doppelt so schnell und schmiedet Greyeisen.", needs: { eldgreyholz: 8, pebble: 10 }, station: true, oven: 2 },
  ritualaltar: { name: "Ritualaltar", text: "Für Waffen aus Blutstein und Aurit. Wenn du etwas opferst, bekommst du hier auch Runen.", needs: { greyredholz: 8, blutsteinbarren: 2, mushroom: 3 }, station: true },
};
// item = lässt sich aus der Hand hinstellen und wieder mitnehmen, walk = man kann darüberlaufen, light = Lichtart, frames = Bilder der Animation
Object.assign(THINGS, {
  fackel: { name: "Fackel", item: true, walk: true, light: "torch", frames: 4, up: 18 },
  laterne: { name: "Laterne", item: true, walk: true, light: "lamp", up: 8 },
  // Zuhause: home = eigener Reiter im Baumenü
  kiste: { name: "Kiste", text: "Was da drin liegt, bleibt dir, auch wenn du stirbst.", needs: { holz: 8 }, home: true },
  bett: { name: "Bett", text: "Schlafen heilt dich. Stirbst du, wachst du hier wieder auf.", needs: { holz: 6, fetzen: 3 }, home: true },
  lagerfeuer: { name: "Lagerfeuer", text: "Macht hell, und du kannst drauf kochen.", needs: { pebble: 5, stick: 4 }, home: true, station: true, oven: 1, light: "fire", frames: 4, up: 8 },
  vogelscheuche: { name: "Vogelscheuche", text: "Rundherum wächst alles schneller.", needs: { holz: 2, stick: 4, fetzen: 2 }, home: true },
  pflanze: { name: "Pflanze", walk: true }, grinser: { name: "Grinskürbis", item: true, gives: "blutkuerbis", walk: true, light: "lamp", up: 8 },
});
const FURNACES = ["schmelzofen", "harzofen"];
// at = Station, an der man stehen muss (leer: überall). seconds = Dauer im Ofen.
const RECIPES = [
  { id: "zweigbeisser", at: [], needs: { stick: 5 } },
  { id: "dornstecher", at: [], needs: { stick: 7 } },
  { id: "fackel", at: [], needs: { stick: 1, kohle: 1 }, count: 4 },
  { id: "verband", at: [], needs: { fetzen: 2 } },
  { id: "laterne", at: ["werkbank"], needs: { mooskupferbarren: 2, mushroom: 1 } },
  { id: "kieselzahn", at: ["werkbank"], needs: { pebble: 4, lindrelholz: 2 } },
  { id: "kieselpicke", at: ["werkbank"], needs: { pebble: 5, lindrelholz: 2 } },
  { id: "splitterzunge", at: ["werkbank"], needs: { pebble: 6, lindrelholz: 1 } },
  { id: "eldspalter", at: ["werkbank"], needs: { mooskupferbarren: 3, lindrelholz: 3 } },
  { id: "grubenzahn", at: ["werkbank"], needs: { mooskupferbarren: 3, lindrelholz: 3 } },
  { id: "moosklaue", at: ["werkbank"], needs: { mooskupferbarren: 4, lindrelholz: 2 } },
  { id: "kohle", at: FURNACES, needs: { holz: 2 }, seconds: 3 },
  { id: "mooskupferbarren", at: FURNACES, needs: { mooskupfererz: 2, kohle: 1 }, seconds: 4 },
  { id: "greyeisenbarren", at: FURNACES, needs: { greyeisenerz: 2, kohle: 1 }, seconds: 6 },
  { id: "blutsteinbarren", at: FURNACES, needs: { blutsteinerz: 2, kohle: 1 }, seconds: 8 },
  { id: "auritbarren", at: FURNACES, needs: { auriterz: 2, kohle: 1 }, seconds: 10 },
  { id: "rotreisser", at: ["harzofen"], needs: { greyeisenbarren: 3, eldgreyholz: 3 } },
  { id: "greydorn", at: ["harzofen"], needs: { greyeisenbarren: 3, eldgreyholz: 3 } },
  { id: "greybiss", at: ["harzofen"], needs: { greyeisenbarren: 4, eldgreyholz: 2 } },
  { id: "aurbrecher", at: ["ritualaltar"], needs: { blutsteinbarren: 4, greyredholz: 3 } },
  { id: "blutdorn", at: ["ritualaltar"], needs: { blutsteinbarren: 4, greyredholz: 3 } },
  { id: "bluttrinker", at: ["ritualaltar"], needs: { blutsteinbarren: 5, greyredholz: 2 } },
  { id: "seelenfaeller", at: ["ritualaltar"], needs: { auritbarren: 5, aurgreyholz: 4 } },
  { id: "seelendorn", at: ["ritualaltar"], needs: { auritbarren: 5, aurgreyholz: 3 } },
  { id: "seelenschnitter", at: ["ritualaltar"], needs: { auritbarren: 6, aurgreyholz: 3 } },
];
for (const [ore, at, extra] of [["mooskupfer", "werkbank", "fetzen"], ["greyeisen", "harzofen", "fetzen"], ["blutstein", "ritualaltar", "knochen"], ["aurit", "ritualaltar", "knochen"]]) // Rüstung
  for (const [place, bars, count] of [["head", 3, 1], ["chest", 5, 2], ["feet", 2, 1]]) RECIPES.push({ id: armorId(place, ore), at: [at], needs: { [ore + "barren"]: bars, [extra]: count } });
RECIPES.push({ id: "angel", at: [], needs: { stick: 4, fetzen: 1 }, home: true }, ...Object.entries(MEALS).map(([id, { needs, seconds }]) => ({ id, at: ["lagerfeuer"], needs, seconds })));
const recipeKey = recipe => recipe.id + "@" + (recipe.at[0] ?? "");
const buildables = Object.entries(THINGS).filter(([, thing]) => thing.needs).map(([id, thing]) => ({ id, at: [], needs: thing.needs, build: true, home: thing.home }));
const TABS = [["bauen", "hammer"], ["zuhause", "kiste"], ...buildables.filter(({ id }) => THINGS[id].station).map(({ id }) => [id, id])], TAB_NAMES = { bauen: "Baumenü", zuhause: "Zuhause" };
const recipesOf = tab => tab in TAB_NAMES ? [...buildables, ...RECIPES.filter(r => !r.at.length)].filter(r => !!r.home === (tab === "zuhause") && (tab !== "zuhause" || shelfOf(r.id) === shelf) && (r.open?.() ?? true)) : RECIPES.filter(r => r.at.includes(tab)); // open = muss man sich erst verdienen
const infoOf = id => ITEMS[id] ?? THINGS[id];
const PLURAL = { verband: "", angel: "" }; // Mehrzahl, wenn sie nicht einfach mit n endet

let craftTab = "bauen", craftPick = 0;
let known = new Set();  // Rezepte, für die man schon einmal alles beisammen hatte
let placing = null;     // Station, die gerade aufgestellt wird

function nearThing(test, reach = 52) { // nächstes aufgestelltes Ding in Reichweite, auf das test zutrifft
  let best = null, bestDistance = reach;
  for (const [key, thing] of placed) {
    if (!test(thing)) continue;
    const [x, y] = key.split(",").map(Number), distance = Math.hypot(x * TILE + 8 - hero.x - 8, y * TILE + 8 - hero.y - 11);
    if (distance < bestDistance) { bestDistance = distance; best = { x, y, key, thing }; }
  }
  return best;
}
const stationFor = recipe => nearThing(thing => recipe.at.includes(thing.id));

function checkNews() { // meldet Rezepte, sobald man zum ersten Mal alles dafür hat
  const fresh = [...buildables, ...RECIPES].filter(r => !known.has(recipeKey(r)) && hasAll(r.needs) && (r.open?.() ?? true));
  if (!fresh.length) return;
  for (const r of fresh) known.add(recipeKey(r));
  $("build").classList.add("news");
  const old = unread.find(one => one.news), names = [...new Set([...old?.news ?? [], ...fresh.map(r => infoOf(r.id).name)])], text = `Neu im Baumenü: ${names.slice(0, 4).join(", ")}${names.length > 4 ? ` und ${names.length - 4} mehr` : ""}`;
  if (old) Object.assign(old, { news: names, text, ticks: readTime(text) * 1.2 }); else announce(text, 2600, { news: names, from: clock + 50 });
}
function openCraft(tab = "bauen") {
  craftTab = tab; craftPick = 0;
  $("build").classList.remove("news");
  openPanel("craft"); showCraft(); unread = unread.filter(one => !one.news);
}
function element(tag, text, className) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (className) e.className = className;
  if (tag === "button") e.type = "button";
  return e;
}
function showCraft() {
  $("craftTitle").textContent = TAB_NAMES[craftTab] ?? THINGS[craftTab].name;
  $("tabs").replaceChildren(...TABS.map(([tab, icon]) => {
    const button = element("button", undefined, "tab" + (tab === craftTab ? " selected" : ""));
    fillSlot(button, icon); button.setAttribute("aria-label", TAB_NAMES[tab] ?? THINGS[tab].name);
    button.addEventListener("click", () => { craftTab = tab; craftPick = 0; showCraft(); });
    return button;
  }));
  const recipes = recipesOf(craftTab), recipe = recipes[craftPick];
  $("recipes").replaceChildren(...shelfBoards(), ...recipes.map((r, i) => {
    const button = element("button", undefined, "slot" + (i === craftPick ? " selected" : "") + (hasAll(r.needs) ? "" : " missing"));
    fillSlot(button, r.id); button.setAttribute("aria-label", infoOf(r.id).name); if (THINGS[r.id]?.group) button.firstChild.className = "big";
    button.addEventListener("click", () => { craftPick = i; showCraft(); });
    return button;
  }));
  const station = recipe.at.length ? stationFor(recipe) : null, away = recipe.at.length > 0 && !station;
  const here = craftTab in TAB_NAMES ? null : nearThing(thing => thing.id === craftTab);
  const needs = element("ul");
  for (const [id, count] of Object.entries(recipe.needs)) needs.append(element("li", `${nameOf(id)} ${Math.min(countItem(id), 999)}/${count}`, countItem(id) >= count ? "enough" : "lacking"));
  const note = away ? `Stell dich dafür an: ${recipe.at.map(id => THINGS[id].name).join(" oder ")}.` : recipe.seconds ? `Dauert ${Math.ceil(recipe.seconds / THINGS[station.thing.id].oven)} Sekunden.` : "";
  $("recipe").replaceChildren(element("h3", infoOf(recipe.id).name), element("p", infoOf(recipe.id).text), effectOf(infoOf(recipe.id)), needs, element("p", note, "note"));
  const buttons = [], add = (text, run, disabled) => {
    const button = element("button", text);
    button.disabled = !!disabled; button.addEventListener("click", run); buttons.push(button);
  };
  if (here && !here.thing.fixed) add("Abbauen", () => { dismantle(here); closePanel(); });
  if (here && craftTab === "ritualaltar") { add("Runen", openAltar); buttons.at(-1).classList.toggle("ready", Object.keys(RUNES).some(canBurn)); }
  const short = away || !hasAll(recipe.needs);
  if (recipe.seconds) add("5 ×", () => { for (let i = 0; i < 5 && hasAll(recipe.needs); i++) smelt(recipe, station.thing); inventoryChanged(); }, short);
  add(recipe.build ? "Aufstellen" : recipe.seconds ? cooks(craftTab) ? "Kochen" : "Schmelzen" : "Bauen", () => craft(recipe), short);
  $("craftButtons").replaceChildren(...buttons);
  showOven(); dressPanel();
}
function showOven() { // Fortschritt des Ofens, wird laufend aufgefrischt
  const oven = THINGS[craftTab]?.oven && nearThing(thing => thing.id === craftTab)?.thing, job = oven?.queue?.[0];
  $("oven").hidden = !job;
  if (!job) return;
  $("ovenText").textContent = `${cooks(craftTab) ? "Auf dem Feuer" : "Im Ofen"}: ${ITEMS[job].name}${oven.queue.length > 1 ? ` und ${oven.queue.length - 1} weitere` : ""}`;
  $("ovenBar").style.width = oven.done / ovenTime(oven) * 100 + "%";
}
function craft(recipe) {
  if (!hasAll(recipe.needs)) return;
  if (recipe.build) { startPlacing(recipe.id); return; }
  if (recipe.seconds) smelt(recipe, stationFor(recipe).thing);
  else {
    takeAll(recipe.needs); keepScraps(recipe.needs);
    if (TOOLS[recipe.id]) { const { tool, style } = TOOLS[recipe.id]; if (style) wielded[tool] = recipe.id; else delete wielded[tool]; } // ab jetzt wieder das stärkste, einen neuen Hammer will man gleich ausprobieren
    const rest = addItem(recipe.id, recipe.count ?? 1);
    if (rest) dropItem(recipe.id, rest, hero.x + 8, hero.y + 14);
    const { wear: place, armor } = ITEMS[recipe.id], at = place ? slots.findIndex(slot => slot?.id === recipe.id) : -1;
    if (at >= 0 && armor > (ITEMS[vitals.worn[place]]?.armor ?? 0)) wear(at); // bessere Rüstung gleich anlegen
    toast((recipe.count > 1 ? recipe.count + " " : "") + ITEMS[recipe.id].name + (recipe.count > 1 ? PLURAL[recipe.id] ?? "n" : "") + " hergestellt");
    sound("craft");
  }
  inventoryChanged();
}

// Öfen arbeiten eine Warteschlange ab, Fertiges fällt vorne heraus
const ovenTime = oven => RECIPES.find(r => r.id === oven.queue[0] && r.seconds).seconds * 60 / THINGS[oven.id].oven;
function smelt(recipe, oven) {
  takeAll(recipe.needs);
  (oven.queue ??= []).push(recipe.id); oven.done ??= 0;
  sound("fire");
}
function finishJob(key, thing) {
  const [x, y] = key.split(",").map(Number);
  dropItem(thing.queue.shift(), 1, x * TILE + 8, y * TILE + 19, { vy: 0.4 });
  thing.done = 0; save();
}
function updateOvens() {
  for (const [key, thing] of placed) {
    if (!thing.queue?.length || ++thing.done < ovenTime(thing)) continue;
    finishJob(key, thing); sound("pop");
    if (panel === "craft") showCraft();
  }
  if (panel === "craft" && clock % 10 === 0) showOven();
}

// Aufstellen: Vorschau vor der Figur, ein Tipp auf den Hammer oder auf eine Kachel stellt es hin
function startPlacing(id) {
  closePanel(); placing = id;
  document.body.classList.add("placing");
  toast("Such dir einen freien Platz und tippe auf den Hammer.", 3000);
}
function stopPlacing() { placing = null; document.body.classList.remove("placing"); }
function placeSpot() { // Kachel vor der Figur
  const [dx, dy] = FACING[hero.dir];
  return [Math.floor((hero.x + 8 + dx * 17) / TILE), Math.floor((hero.y + 11 + dy * 17) / TILE)];
}
function heroOn(x, y) { // steht die Figur (auch nur teilweise) auf dieser Kachel?
  return hero.x + BOX.x < (x + 1) * TILE && hero.x + BOX.x + BOX.w > x * TILE && hero.y + BOX.y < (y + 1) * TILE && hero.y + BOX.y + BOX.h > y * TILE;
}
const cooks = id => id === "lagerfeuer" || id === "kamin" || id === "kanonenofen";
const mayPlace = (x, y) => { const cell = cellAt(x, y); return x < FAR || !!cell?.cave || (cell?.hall === 0 && !(cell.door[0] === x && cell.door[1] - y < 2)); }; // drinnen nur in der eigenen Hütte und nicht vor der Tür
const canPlace = (x, y, id = placing) => !!THINGS[id]?.hang && canHang(x, y) || THINGS[id]?.hang !== "nur" && mayPlace(x, y) && !wayAt(x, y) && !isSolid(x, y) && !tileAt(x, y).thing && !itemAt(x, y) && (!heroOn(x, y) || !!THINGS[id]?.walk);
function setThing(x, y, thing) {
  const key = x + "," + y;
  placed.set(key, thing);
  if (felled.delete(key)) taken.add(key); // wo etwas steht, wächst kein Baum mehr nach
  refreshTile(x, y);
}
function placeThing([x, y] = placeSpot()) {
  const { needs, name } = THINGS[placing];
  if (!canPlace(x, y)) { toast(THINGS[placing].hang === "nur" ? "Dafür brauchst du eine Wand, vor der noch Platz ist." : "Hier ist kein Platz."); return; }
  const fits = THINGS[placing].fits?.(x, y) ?? true; if (fits !== true) { toast(fits, 1900); return; }
  if (!hasAll(needs)) { stopPlacing(); return; }
  takeAll(needs);
  const wall = !!THINGS[placing].hang && canHang(x, y); if (wall) hangUp(x, y, placing); else setThing(x, y, { ...(THINGS[placing].group && THINGS[placing].fresh?.()), id: placing });
  if (placing === "bett") bed = x + "," + y;
  burst(x * TILE + 8, y * TILE + 14, 2, ["#b8a888", "#7c6c5c"], 10);
  toast(name + (wall ? " aufgehängt" : " aufgestellt")); sound("place");
  stopPlacing(); inventoryChanged();
}
function placeSelected([x, y] = placeSpot()) { // Fackel oder Laterne aus der Hand hinstellen
  const slot = slots[selected], id = ITEMS[slot?.id]?.place;
  if (!id) return false;
  if (!canPlace(x, y, id)) { toast("Hier ist kein Platz.", 900); return true; }
  const fits = THINGS[id].fits?.(x, y) ?? true;
  if (fits !== true) { toast(fits, 1500); return true; }
  const { count, id: item, ...extra } = slot;
  useUp(selected); setThing(x, y, { ...extra, ...THINGS[id].fresh?.(), id });
  burst(x * TILE + 8, y * TILE + 12, 2, ["#b8a888", "#7c6c5c"], 5, 0.7);
  sound("place"); inventoryChanged();
  return true;
}
function pickThing(x, y) { // Aufgestelltes wieder mitnehmen
  const key = x + "," + y, { id: thing, ...extra } = placed.get(key), id = THINGS[thing].gives ?? thing;
  placed.delete(key); refreshTile(x, y);
  if (addItem(id, 1, extra)) dropItem(id, 1, x * TILE + 8, y * TILE + 10, { extra });
  else toastGain(id, 1);
  sound("pick"); inventoryChanged();
}
function dismantle({ x, y, key, thing }) { // alles kommt zurück, auch was noch im Ofen liegt
  const back = { ...THINGS[thing.id].needs };
  for (const job of thing.queue ?? []) for (const [id, count] of Object.entries(RECIPES.find(r => r.id === job && r.seconds).needs)) back[id] = (back[id] ?? 0) + count;
  placed.delete(key); refreshTile(x, y); THINGS[thing.id].gone?.(x, y);
  for (const [id, count] of Object.entries(back)) dropItem(GROUPS[id]?.[0] ?? id, count, x * TILE + 8, y * TILE + 10);
  for (const slot of thing.items ?? []) if (slot) { const { id, count, ...extra } = slot; dropItem(id, count, x * TILE + 8, y * TILE + 10, { extra: Object.keys(extra).length ? extra : undefined }); } // Inhalt einer Kiste
  if (key === bed) bed = null;
  burst(x * TILE + 8, y * TILE + 10, 6, ["#b8a888", "#7c6c5c"], 12);
  sound("break"); inventoryChanged();
}
