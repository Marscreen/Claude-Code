// Inventar: die ersten 5 Plätze sind die Schnellleiste
const HOTBAR = 5, SLOTS = 25;
const CHEST = 20; // Plätze einer Kiste, sie zählen hinter dem Inventar weiter
let slots = Array(SLOTS).fill(null), selected = 0, picked = null, drag = null;
let chest = null; // offene Kiste: { thing, items, x, y }
const $ = id => document.getElementById(id);

const GROUPS = { holz: ["lindrelholz", "eldgreyholz", "greyredholz", "aurgreyholz"], fisch: Object.keys(FISH) }; // Rezepte, bei denen die Sorte egal ist
const GROUP_NAMES = { holz: "Holz, egal welches", fisch: "Fisch, egal welcher" };
const nameOf = id => GROUP_NAMES[id] ?? ITEMS[id].name;
const stackSize = id => ITEMS[id].stack ?? 99;

const slotAt = i => (i < SLOTS ? slots[i] : chest?.items[i - SLOTS]) ?? null;
function putSlot(i, slot) { if (i < SLOTS) slots[i] = slot; else if (chest) chest.items[i - SLOTS] = slot; }
function addTo(list, id, count = 1, extra) { // gibt zurück, wie viele nicht mehr hineingepasst haben
  const size = stackSize(id);
  if (size > 1) for (const slot of list) if (slot?.id === id && slot.count < size) {
    const moved = Math.min(count, size - slot.count);
    slot.count += moved; count -= moved;
  }
  for (let i = list.indexOf(null); count > 0 && i >= 0; i = list.indexOf(null)) {
    list[i] = { id, count: Math.min(count, size), ...extra };
    count -= list[i].count;
  }
  return count;
}
function addItem(id, count = 1, extra) { return addTo(slots, id, count, extra); }
const hasRoom = id => slots.some(slot => !slot || (slot.id === id && slot.count < stackSize(id)));
const countItem = id => (GROUPS[id] ?? [id]).reduce((sum, one) => sum + slots.reduce((n, slot) => n + (slot?.id === one ? slot.count : 0), 0), 0);
function takeItems(id, count) {
  for (const one of GROUPS[id] ?? [id]) for (let i = SLOTS - 1; i >= 0 && count > 0; i--) {
    if (slots[i]?.id !== one) continue;
    const moved = Math.min(count, slots[i].count);
    count -= moved;
    if (!(slots[i].count -= moved)) slots[i] = null;
  }
}
const hasAll = needs => Object.entries(needs).every(([id, count]) => countItem(id) >= count);
const takeAll = needs => { for (const [id, count] of Object.entries(needs)) takeItems(id, count); };
function moveItem(from, to) { // stapeln oder tauschen
  const a = slotAt(from), b = slotAt(to);
  if (!a || from === to) return;
  if (b?.id === a.id && stackSize(a.id) > 1) {
    const moved = Math.min(a.count, stackSize(a.id) - b.count);
    b.count += moved; a.count -= moved;
    if (!a.count) putSlot(from, null);
  } else { putSlot(to, a); putSlot(from, b); }
}
function throwAway(from) { // Gegenstand aus dem Inventar auf den Boden werfen
  const slot = slotAt(from);
  if (!slot) return;
  const { id, count, ...extra } = slot, [dx, dy] = FACING[hero.dir];
  putSlot(from, null);
  dropItem(id, count, hero.x + 8, hero.y + 12, { vx: dx * 1.1, vy: dy * 1.1, away: true, extra });
}
const slotButtons = Array.from({ length: SLOTS + CHEST }, (_, i) => {
  const button = document.createElement("button");
  button.type = "button"; button.className = "slot"; button.dataset.slot = i;
  $(i < HOTBAR ? "hotbar" : i < SLOTS ? "grid" : "chestGrid").append(button);
  return button;
});
function useUp(i) { // ein Stück aus einem Platz verbrauchen
  if (slots[i] && !--slots[i].count) slots[i] = null;
}
function fillSlot(button, id, count = 1, left) { // Bild und Anzahl in einen Knopf setzen, dazu ein Balken für den Rest
  const icon = new Image(), number = document.createElement("span");
  icon.src = ITEMS[id]?.icon ?? icons[id]; icon.alt = ""; icon.draggable = false;
  number.textContent = count > 1 ? count : "";
  button.replaceChildren(icon, number);
  if (left !== undefined) { const bar = document.createElement("i"); bar.style.width = Math.round(left * 100) + "%"; button.append(bar); }
}
const slotShown = []; // was jeder Platz gerade zeigt, damit nur Geändertes neu aufgebaut wird
function showInventory() {
  slotButtons.forEach((button, i) => {
    const slot = slotAt(i), share = slot && fuelShare(slot, i), state = slot ? `${slot.id} ${slot.count} ${share === undefined ? "" : Math.round(share * 50)}` : "";
    button.classList.toggle("selected", i === selected); if (chest && i >= SLOTS) button.hidden = i - SLOTS >= chest.items.length;
    button.classList.toggle("picked", i === picked);
    if (slotShown[i] === state) return;
    slotShown[i] = state;
    button.setAttribute("aria-label", slot ? `${slot.count} ${ITEMS[slot.id].name}` : "Leerer Platz");
    if (slot) fillSlot(button, slot.id, slot.count, share); else button.replaceChildren();
  });
  showNote(picked !== null && slots[picked] && ITEMS[slots[picked].id]);
  $("bagTitle").textContent = chest ? chest.thing.name ?? THINGS[chest.thing.id]?.name ?? "Kiste" : "Rucksack";
  showWorn();
}
const verbOf = item => item.verb ?? (item.wear ? item.wear === "head" ? "Aufsetzen" : "Anziehen" : item.eat ? item.eat.hunger ? "Essen" : "Verbinden" : "");
function showNote(item) { // der Zettel unten am Rucksack. Er bleibt immer gleich groß, und wer darauf tippt, benutzt den Gegenstand
  const told = element("p"), verb = item && verbOf(item); told.append(element("b", item ? item.name : "Rucksack"), item ? item.text : "Tipp etwas an. Was du nach draußen ziehst, wirfst du weg.");
  $("hint").replaceChildren(told); if (!verb) return;
  const does = element("div", undefined, "does"), use = element("button", undefined, "use"); use.append(element("span", verb));
  use.addEventListener("click", () => { useSlot(picked); if (!slots[picked]) picked = null; showInventory(); save(); });
  does.append(use, effectOf(item)); $("hint").append(does);
}
const wornButtons = Object.entries(WEAR).map(([place, name]) => { // drei Plätze für die Rüstung
  const button = document.createElement("button");
  button.type = "button"; button.className = "slot"; button.dataset.worn = place; button.title = name;
  button.addEventListener("click", () => { if (picked !== null && ITEMS[slots[picked]?.id]?.wear === place) wear(picked); else takeOff(place); picked = null; showInventory(); });
  $("worn").append(button);
  return button;
});
const runeSlot = document.createElement("button"); // die Rune in deiner Hand, antippen wechselt
runeSlot.type = "button"; runeSlot.className = "slot full"; runeSlot.id = "runeSlot"; runeSlot.addEventListener("click", () => { nextRune(); showInventory(); }); $("worn").append(runeSlot);
let wornShown = "";
function showWorn() {
  const rune = activeRune(), state = Object.values(vitals.worn).join() + rune + runeLevel(rune) + armorShare() + freeScars();
  if (state === wornShown) return;
  wornShown = state;
  for (const button of wornButtons) {
    const place = button.dataset.worn, id = vitals.worn[place];
    fillSlot(button, id ?? armorId(place, "greyeisen")); button.classList.toggle("full", !!id); button.setAttribute("aria-label", `${WEAR[place]}: ${id ? ITEMS[id].name : "nichts"}`);
  }
  runeSlot.hidden = !rune; if (rune) { fillSlot(runeSlot, "rune" + rune + runeLevel(rune)); runeSlot.setAttribute("aria-label", `Rune: ${RUNES[rune].name} ${ROMAN[runeLevel(rune)]}`); }
  $("scarsOpen").textContent = freeScars() || ""; $("scarsOpen").setAttribute("aria-label", freeScars() ? `Narben, ${freeScars()} frei` : "Narben"); // Zahl am Rindenstück
  $("armor").replaceChildren(armorShare() ? effectOf({ armor: armorShare() }) : "Keine Rüstung an");
}
let bagDirty = false;
function inventoryChanged() { bagDirty = true; save(); } // die Anzeige folgt einmal pro Bild, auch wenn sich viel auf einmal ändert
function refreshBag() {
  if (!bagDirty) return;
  bagDirty = false;
  showInventory(); showSword(); showParts(); if (panel === "craft") showCraft(); checkNews();
}

// Es ist immer höchstens ein Fenster offen
const PANELS = ["inventory", "craft", "book", "ask", "figure", "map", "scars"];
let panel = null;
const STATION_SKINS = { schmelzofen: "steinofen", harzofen: "harzstein", ritualaltar: "altarstein", lagerfeuer: "feuerstelle" };
const skinOf = { inventory: () => chest ? "truhe" : "rucksack", craft: () => STATION_SKINS[craftTab] ?? "werkbank", book: () => "buch", ask: () => askSkin, figure: () => "spiegel", map: () => "karte", scars: () => "borke" };
function dressPanel() { if (panel) { dress($(panel), skinOf[panel]()); paintDress($(panel)); } } // das offene Fenster sieht aus wie das Ding, das es ist
function openPanel(id, box = null) { // box = offene Kiste
  if (panel === id && box === chest) { dressPanel(); return; }
  if (id) parkMessage();
  panel = id; chest = id === "inventory" ? box : null;
  document.body.classList.toggle("chest", !!chest);
  for (const name of PANELS) $(name).hidden = name !== id;
  document.body.classList.toggle("menu", id !== null); document.body.classList.toggle("bag", id === "inventory");
  picked = null; endDrag(); releaseAction();
  if (id === "inventory") { fitWindows(); showMirror(); } showInventory();
  if (id === "craft") showCraft();
  if (id === "book") showBook();
  if (id === "figure") showFigure();
  if (id === "map") showMap();
  if (id === "scars") showScars();
  dressPanel();
}
const mirrorFace = new Image(); mirrorFace.alt = ""; $("figureOpen").append(mirrorFace);
function showMirror() { // im Handspiegel an der Rucksackklappe siehst du dich selbst
  const face = newCanvas(14, 14), c = face.getContext("2d"); for (let y = 0; y < 14; y++) { const half = Math.floor(Math.sqrt(49 - (y - 6.5) ** 2) + 0.5); c.drawImage(images.downStand, 8 - half, y, half * 2, 1, 7 - half, y, half * 2, 1); } mirrorFace.src = face.toDataURL();
}
const closePanel = () => openPanel(null);
function select(i) { // Platz in der Schnellleiste wählen
  selected = i;
  const id = slots[i]?.id;
  if (TOOLS[id]) { wielded[TOOLS[id].tool] = id; toast(ITEMS[id].name, 900); }
  showSword();
  if (ITEMS[id]?.place && id !== "samen") hint("place" + id, "Zum Aufstellen tippst du auf den Boden.");
  if (ITEMS[id]?.eat) hint("eat", "Tipp noch mal drauf, um es zu benutzen.");
  if (ITEMS[id]?.rod) hint("rod", "Stell dich ans Wasser und tipp drauf.");
  if (ITEMS[id]?.gear) hint("gear" + ITEMS[id].gear, { bow: "Die große Taste gedrückt halten spannt den Bogen, loslassen schießt. Oder tipp einfach auf dein Ziel.", bomb: "Je länger du die große Taste hältst, desto weiter fliegt er. Und dann renn!", hook: "Zeig mit dem Steuerkreis auf einen Baum oder Felsen und drück die große Taste. Die Hand zieht dich hin." }[ITEMS[id].gear] ?? GEARS[ITEMS[id].gear].hint, 5200);
  if (ITEMS[id]?.arrow) hint("arrow", "Pfeile bleiben im Rucksack. In den Gürtel gehört der Bogen.", 3600);
  if (id === "samen") hint("plant", "Tipp auf Gras oder Erde, dann pflanzt du ihn ein.");
  if (ITEMS[id]?.wear) hint("wear", "Tipp noch mal drauf, dann ziehst du es an.");
}
let hinted = new Set(); // Tipps, die schon einmal gezeigt wurden
function hint(key, text, time = 3200, more) { if (hinted.has(key)) return; hinted.add(key); announce(text, time, { keep: true, ...more }); bagDirty = true; save(); }
const inventoryOpen = () => panel === "inventory";
function endDrag() { drag = null; $("ghost").hidden = true; }
function tapSlot(i) {
  if (chest) sendOver(i);
  else if (!inventoryOpen()) { if (i !== selected || !useSlot(i)) select(i); }
  else if (picked === null) picked = slots[i] ? i : null;
  else if (picked === i) { picked = null; useSlot(i); } // zweimal antippen: essen, verbinden, anlegen
  else { moveItem(picked, i); picked = null; }
  showInventory(); save();
}
addEventListener("pointerdown", e => {
  const button = e.target.closest?.(".slot[data-slot]");
  if (!button || drag) return;
  drag = { id: e.pointerId, from: +button.dataset.slot, x: e.clientX, y: e.clientY, moved: false };
});
addEventListener("pointermove", e => {
  if (!drag || e.pointerId !== drag.id) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8 && inventoryOpen() && slotAt(drag.from)) {
    drag.moved = true;
    $("ghost").src = ITEMS[slotAt(drag.from).id].icon; $("ghost").hidden = false;
  }
  if (drag.moved) { $("ghost").style.left = e.clientX + "px"; $("ghost").style.top = e.clientY + "px"; }
});
addEventListener("pointerup", e => {
  if (!drag || e.pointerId !== drag.id) return;
  const { from, moved } = drag, element = document.elementFromPoint(e.clientX, e.clientY), target = element?.closest(".slot[data-slot]");
  endDrag();
  if (moved) {
    if (target) moveItem(from, +target.dataset.slot);
    else if (ITEMS[slots[from]?.id]?.wear && element?.closest("[data-worn]")) wear(from);
    else if (!element?.closest("#inventory, .bar")) throwAway(from); // auch wenn der Finger über den Bildschirmrand rutscht
    picked = null; inventoryChanged();
  } else if (target && +target.dataset.slot === from) tapSlot(from);
});
addEventListener("pointercancel", e => { if (e.pointerId === drag?.id) endDrag(); });
$("bag").addEventListener("click", () => { openPanel(inventoryOpen() ? null : "inventory"); $("bag").blur(); });
for (const button of document.querySelectorAll(".close")) button.addEventListener("click", closePanel);
{ // Taschen-Symbol
  const icon = new Image();
  icon.src = toImage([
    "................", ".....kkkkkk.....", "....kTkkkkTk....", "....kTk..kTk....", "...kkkkkkkkkk...", "..kttttttttTTk..",
    ".kttttttttttTTk.", ".kttttttttttTTk.", ".kUUUUUzzUUUUUk.", ".kttttkZZkttTTk.", ".kttttkkkkttTTk.", ".ktttttttttTTTk.",
    ".kttttttttTTTTk.", ".kTttttttTTTTUk.", "..kkkkkkkkkkkk..", "................"]).toDataURL();
  icon.alt = ""; $("bag").append(icon);
}

// MELDUNGEN in drei Zeilen: tell = was geschieht und Hinweise, sie warten aufeinander. note = Antwort auf das, was du gerade tust, sofort.
// gain = was du aufhebst, wird zusammengefasst, sonst flackert der Text.
const shown = { tell: null, note: null, gain: null }; // was gerade zu sehen ist: { text, ready, until }
let panelSince = 0, unread = [], gained = new Map(), gainedAt = 0; // unread = Meldungen, die noch warten
const readTime = text => 30 + text.length * 3; // so viele Schritte braucht man zum Lesen, 60 je Sekunde
function showLine(name, text, ticks, one) {
  shown[name] = { ...one, text, ready: clock + readTime(text), until: clock + Math.max(ticks, readTime(text)) };
  $(name).textContent = text; $(name).className = "show";
}
function toast(text, time = 1600) { showLine("note", text, time * 0.06); }
function announce(text, time = 3000, more) { // more: now = drängelt sich vor, from = frühestens dann, news = wird ergänzt statt noch einmal gemeldet
  if (shown.tell?.text === text || unread.some(one => one.text === text)) return;
  const one = { text, ticks: Math.max(time * 0.06, readTime(text) * 1.2), at: clock, ...more };
  if (one.now) { const cut = shown.tell; if (cut && clock < cut.ready && !cut.now) unread.unshift(cut); unread.unshift(one); shown.tell = null; } else unread.push(one);
  nextLine();
}
function nextLine() {
  if (shown.tell && clock < shown.tell.ready) return;
  const at = unread.findIndex(one => !(one.from > clock) && (!panel || one.at >= panelSince)); if (at < 0) return; // vor einem offenen Fenster steht nur, was dazugehört
  const [one] = unread.splice(at, 1); showLine("tell", one.text, one.ticks, one);
}
function updateMessages() {
  if (unread.length) nextLine();
  for (const name in shown) { const one = shown[name]; if (one && clock > one.until) { $(name).className = clock > one.until + 24 ? "" : "fade"; if (clock > one.until + 24) shown[name] = null; } }
}
function parkMessage() { // ein Fenster geht auf: Was noch nicht gelesen ist, kommt danach wieder
  const one = shown.tell; panelSince = clock; if (!one) return;
  if (clock < one.ready) unread.unshift(one); shown.tell = null; $("tell").className = "";
}
function hushMessages() { unread = []; gained.clear(); gainedAt = panelSince = 0; for (const name in shown) { shown[name] = null; $(name).className = ""; } }
function toastGain(id, count) {
  if (clock - gainedAt > 90) gained.clear();
  gainedAt = clock; gained.set(id, (gained.get(id) ?? 0) + count);
  showLine("gain", [...gained].slice(-3).map(([one, n]) => `+${n} ${ITEMS[one].name}`).join(", "), 100);
}
