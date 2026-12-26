// Tastatur, Steuerstick und Knöpfe
const KEYS = {
  ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
  ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
};
const held = new Set();
addEventListener("keydown", e => {
  if (telling) { if ((e.code === "Space" || e.code === "Enter") && !e.repeat) { e.preventDefault(); nextScene(); } return; } // ein Bild erzählt
  if (KEYS[e.code]) { held.add(e.code); e.preventDefault(); }
  else if (e.repeat) { if (e.code === "Space") e.preventDefault(); }
  else if (e.code === "Space") { e.preventDefault(); if (!panel) pressAction(); }
  else if (e.code === "KeyJ" || e.code === "KeyX") { if (!panel) pressSword(e); }
  else if (e.code === "KeyQ") pressWall();
  else if (e.code === "KeyL") pressGuard();
  else if (e.code.startsWith("Shift") || e.code === "KeyK") { const { x, y } = readInput(), [dx, dy] = FACING[hero.dir]; x || y ? startRoll(x, y) : startRoll(dx, dy); }
  else if (e.code === "KeyH") toggleBuilding();
  else if (e.code === "KeyE" || e.code === "KeyI") openPanel(inventoryOpen() ? null : "inventory");
  else if (e.code === "KeyB") toggleBuildMenu();
  else if (e.code === "KeyM") { if (!vitals.dead) panel === "map" ? closePanel() : openMap(); }
  else if (e.code === "Escape") { closePanel(); stopPlacing(); stopBuilding(); }
  else if (/^Digit[1-5]$/.test(e.code)) { select(e.code[5] - 1); showInventory(); }
});
addEventListener("keyup", e => { held.delete(e.code); if (e.code === "Space") releaseAction(); if (e.code === "KeyJ" || e.code === "KeyX") releaseSword(e); if (e.code === "KeyQ") releaseWall(); if (e.code === "KeyL") releaseGuard(); });

// Steuerstick: irgendwo auf die Welt tippen und ziehen, er erscheint unter dem Finger.
// Ohne Ziehen gilt der Finger der Kachel darunter: kurz tippen = einmal, halten = weitermachen.
const STICK_REACH = 44, STICK_DEAD = 10, HOLD_TIME = 220, FLICK_TIME = 190, FLICK_WAY = 38; // schneller Wisch = Rolle
const stick = { id: null, x: 0, y: 0, baseX: 0, baseY: 0, startX: 0, startY: 0, since: 0, moved: false, tile: null };
const canvas = $("game"), ctx = canvas.getContext("2d");
const camera = { x: 0, y: 0, zoom: 1 }; // zoom = Bildschirmpunkte pro Spielpixel
function placeStick() { $("stick").style.left = stick.baseX + "px"; $("stick").style.top = stick.baseY + "px"; }
const tileUnder = e => [Math.floor((camera.x + e.clientX / camera.zoom) / TILE), Math.floor((camera.y + e.clientY / camera.zoom) / TILE)];
function reachable([x, y]) { // Kachel unter dem Finger; bei Bäumen zählt auch die Krone
  const [fx, fy] = feet();
  let behind = null;
  for (let down = 0; down < 3; down++) {
    const nx = Math.max(x * TILE, Math.min(fx, (x + 1) * TILE)) - fx, ny = Math.max((y + down) * TILE, Math.min(fy, (y + down + 1) * TILE)) - fy;
    const { kind, thing } = tileAt(x, y + down), tall = kind in TREES || (down === 1 && ((thing && !THINGS[thing.id].part) || RUIN_PARTS[tileAt(x, y + down).part]?.inner));
    const found = Math.hypot(nx, ny) <= 15 && (!down || tall) && usableAt(x, y + down);
    if (found?.bush) behind ??= [x, y + down]; else if (found) return [x, y + down]; // ein Busch hinter der Krone zählt erst zuletzt
  }
  return behind;
}
canvas.addEventListener("pointerdown", e => {
  if (panel) { closePanel(); return; }
  if (building && !onStick(e)) { if (!brush) { canvas.setPointerCapture(e.pointerId); startBrush(e); } return; }
  if (stick.id !== null) return;
  Object.assign(stick, { id: e.pointerId, baseX: e.clientX, baseY: e.clientY, startX: e.clientX, startY: e.clientY, since: timeOf(e), moved: false, tile: tileUnder(e) });
  canvas.setPointerCapture(e.pointerId);
  $("stick").classList.add("active");
  placeStick();
});
function onStick(e) { // im Baumodus läuft man nur mit dem Kreis links, der Rest des Bildschirms malt
  if (e.pointerType === "mouse" || stick.id !== null) return false;
  const { left, top, width } = $("stick").getBoundingClientRect();
  return Math.hypot(e.clientX - left - width / 2, e.clientY - top - width / 2) < width * 0.66;
}
canvas.addEventListener("pointermove", e => {
  if (brush && e.pointerId === brush.id) { moveBrush(e); return; }
  if (e.pointerId !== stick.id) return;
  let dx = e.clientX - stick.baseX, dy = e.clientY - stick.baseY;
  const distance = Math.hypot(dx, dy);
  if (distance > STICK_REACH) { // der Stick wandert mit dem Finger mit
    const extra = 1 - STICK_REACH / distance;
    stick.baseX += dx * extra; stick.baseY += dy * extra;
    dx -= dx * extra; dy -= dy * extra;
    placeStick();
  }
  if (distance < STICK_DEAD) stick.x = stick.y = 0;
  else { // auf 8 Richtungen einrasten
    if (!stick.moved && action.tile) releaseAction();
    stick.moved = true;
    const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
    stick.x = Math.round(Math.cos(angle)); stick.y = Math.round(Math.sin(angle));
  }
  $("knob").style.transform = `translate(${dx}px, ${dy}px)`;
});
function holdWorld() { // Finger liegt still auf einem Baum oder Felsen
  if (building || stick.id === null || stick.moved || action.held || performance.now() - stick.since < HOLD_TIME) return;
  const tile = !placing && reachable(stick.tile);
  if (tile) pressAction(tile);
}
function tapWorld(tile) {
  const [x, y] = tile;
  if (building) return;
  if (line) { pullLine(); return; }
  if (placing) {
    if (Math.hypot(x * TILE - hero.x, y * TILE - hero.y) < 72) { faceTo(x * TILE + 8, y * TILE + 8); placeThing(tile); }
    return;
  }
  const near = reachable(tile), item = ITEMS[slots[selected]?.id], animal = animalAt(x, y), doll = dollAt(x, y), stand = standAhead(x, y) ?? nearbyThing(x, y);
  if (doll) askDoll(doll);
  else if (stand) { faceTo((stand.left + stand.wide / 2) * TILE, stand.y * TILE + 8); stand.use(); }
  else if (animal) { faceTo(animal.x, animal.y); touchAnimal(animal); }
  else if (near && !(item?.place && near[1] > y && tileAt(...near).thing && canPlace(x, y, item.place))) { pressAction(near); action.held = false; }
  else if (item?.rod) { if (openWater(x, y)) castLine(tile); }
  else if (item?.boat) launchBoat(tile);
  else if (item?.gear) tapGear(tile);
  else if (item?.place && Math.hypot(x * TILE - hero.x, y * TILE - hero.y) < 60) { faceTo(x * TILE + 8, y * TILE + 8); placeSelected(tile); }
}
function releaseStick() {
  if (action.tile && !stick.moved) releaseAction();
  stick.id = null; stick.x = stick.y = 0;
  $("knob").style.transform = ""; $("stick").classList.remove("active");
}
canvas.addEventListener("pointerup", e => {
  if (e.pointerId !== stick.id) return;
  const time = timeOf(e) - stick.since, dx = e.clientX - stick.startX, dy = e.clientY - stick.startY;
  if (!stick.moved && time < HOLD_TIME) { const { tile } = stick; releaseStick(); tapWorld(tile); }
  else if (stick.moved && time < FLICK_TIME && Math.hypot(dx, dy) > FLICK_WAY) { const angle = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4); releaseStick(); startRoll(Math.round(Math.cos(angle)), Math.round(Math.sin(angle))); }
});
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  canvas.addEventListener(type, e => { if (e.pointerId === stick.id) releaseStick(); if (e.pointerId === brush?.id) brush = null; });

// Sonst klickt der Browser nach dem Antippen noch einmal, und zwar auf das Fenster, das gerade aufgegangen ist
const noGhostClick = node => node.addEventListener("touchend", e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
noGhostClick(canvas);

// Große Aktionstaste: gedrückt halten zum Fällen und Abbauen
function holdButton(id, press, release) {
  const button = $(id);
  noGhostClick(button);
  button.addEventListener("pointerdown", e => { e.preventDefault(); button.setPointerCapture(e.pointerId); button.classList.add("down"); press(e); });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    button.addEventListener(type, e => { if (button.classList.contains("down")) { button.classList.remove("down"); release(e); } });
}
holdButton("act", () => pressAction(), releaseAction);
holdButton("sword", pressSword, releaseSword);
holdButton("wall", pressWall, releaseWall);
holdButton("guard", pressGuard, releaseGuard);
fillSlot($("guard"), "guard");
$("house").addEventListener("click", () => { toggleBuilding(); $("house").blur(); });
$("journal").addEventListener("click", () => { panel === "book" ? closePanel() : openBook(); $("journal").blur(); });
fillSlot($("journal"), "book");
$("chart").addEventListener("click", () => { panel === "map" ? closePanel() : openMap(); $("chart").blur(); });
fillSlot($("chart"), "map");
function toggleBuildMenu() {
  if (building) stopBuilding();
  if (placing) stopPlacing();
  else if (panel === "craft") closePanel();
  else openCraft();
}
$("build").addEventListener("click", () => { toggleBuildMenu(); $("build").blur(); });

let shownAction = ""; // Bild auf der Aktionstaste passt sich dem Ziel an
function showAction() {
  if (riding) { if (shownAction !== "ritt") { shownAction = "ritt"; fillSlot($("act"), "absteigen", 1); $("act").classList.remove("idle", "weak"); } return; }
  const held = ITEMS[slots[selected]?.id], inHand = (held?.place || held?.eat) && slots[selected].id;
  const rod = held?.rod && (line || ((!target || target.minor) && waterAhead())) || (held?.boat && boatReady() && (!target || target.minor)), ranged = held?.gear && !placing && (aim || gearFirst()), left = !ranged ? 1 : held.gear === "bow" ? arrowCount() : slots[selected].count, icon = placing ? "hammer" : rod || ranged ? slots[selected].id : target?.icon ?? (inHand || "hand"), weak = ranged ? !left : !!target?.weak, state = icon + !!(target || placing || inHand || rod || ranged) + weak + !!placing + left;
  if (state === shownAction) return;
  shownAction = state;
  fillSlot($("act"), icon, left); if (ranged && held.gear === "bow") $("act").querySelector("span").textContent = left; // beim Bogen zählt die Zahl die Pfeile
  $("act").classList.toggle("idle", !target && !placing && !inHand && !rod && !ranged); $("act").classList.toggle("weak", weak);
  fillSlot($("build"), placing ? "cancel" : "hammer");
}

function releaseAll() { aim = null; held.clear(); releaseStick(); releaseAction(); releaseGuard(); sword.since = 0; endDrag(); writeSave(); }
addEventListener("blur", releaseAll);
addEventListener("pagehide", releaseAll);
document.addEventListener("visibilitychange", () => { if (document.hidden) releaseAll(); });
for (const type of ["contextmenu", "gesturestart"]) document.addEventListener(type, e => e.preventDefault());
document.addEventListener("touchmove", e => { if (!e.target.closest?.(".scroll")) e.preventDefault(); }, { passive: false });

function readInput() {
  if (panel) return { x: 0, y: 0 };
  const on = dir => [...held].some(code => KEYS[code] === dir) ? 1 : 0;
  return {
    x: Math.sign(on("right") - on("left") + stick.x),
    y: Math.sign(on("down") - on("up") + stick.y),
  };
}
