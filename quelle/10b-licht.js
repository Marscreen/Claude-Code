// Licht in der Hand: Eine Fackel brennt langsam ab, die Laterne braucht Kohle
const BURN_TIME = { fackel: 60 * 60 * 4, laterne: 60 * 60 * 5 };
let torchLeft = BURN_TIME.fackel; // Rest der Fackel, die gerade in der Hand brennt
const fuelShare = (slot, i) => slot.id === "laterne" ? (slot.fuel ?? 0) / BURN_TIME.laterne : slot.id === "fackel" && (i === selected || torchLeft < BURN_TIME.fackel) && i === slots.findIndex(s => s?.id === "fackel") ? torchLeft / BURN_TIME.fackel : undefined;
function heldLight() { // "torch", "lamp" oder null
  const slot = slots[selected];
  return slot?.id === "fackel" ? wet ? null : "torch" : slot?.id === "laterne" && slot.fuel > 0 ? "lamp" : slot?.id === "totenlicht" ? "ghost" : null;
}
function updateLight() {
  const slot = slots[selected], soaked = slot?.id === "fackel" && inRain();
  if (soaked !== wet) { wet = soaked; if (wet) { sound("hiss"); announce("Der Regen hat deine Fackel gelöscht.", 1800); } else if (slot?.id === "fackel") sound("fire"); }
  if (wet) return;
  if (slot?.id === "fackel") {
    if (--torchLeft <= 0) {
      torchLeft = BURN_TIME.fackel; useUp(selected); sound("hiss");
      if (!slots[selected]) announce("Deine letzte Fackel ist abgebrannt.", 2400);
      inventoryChanged();
    }
    if (clock % 9 === 0) { const [x, y] = torchTip(); spark(x, y); }
  } else if (slot?.id === "laterne") {
    if (!(slot.fuel > 0)) {
      if (countItem("kohle")) { takeItems("kohle", 1); slot.fuel = BURN_TIME.laterne; inventoryChanged(); }
      else if (clock % 600 === 1 || slot.fuel === 0) { announce("Deine Laterne braucht Kohle.", 2200); delete slot.fuel; }
    } else slot.fuel--;
  }
  if (clock % 60 === 0 && slot && fuelShare(slot, selected) !== undefined) showInventory();
}
function spark(x, y, z = 0) {
  particles.push({ x: x + (Math.random() - 0.5) * 3, y, z, vx: (Math.random() - 0.5) * 0.25, vy: 0, vz: 0.35 + Math.random() * 0.4, fall: 0, life: 16 + Math.random() * 18, color: Math.random() < 0.5 ? "#ffd866" : "#e89838", size: 1, glow: true });
}
// Die Lichthand ist immer die ohne Werkzeug: [seitlich, Höhe der Hand]
const LIGHT_HAND = { down: [13, 11], up: [2, 11], right: [12, 11], left: [3, 11] };
function torchTip() { const [x, y] = LIGHT_HAND[hero.dir]; return [hero.x + x, hero.y + y - 10]; }
function drawHeldLight(x, y) {
  const slot = slots[selected];
  if (slot?.id !== "fackel" && slot?.id !== "laterne") return;
  const [hx, hy] = LIGHT_HAND[hero.dir], bob = hero.moving && Math.floor(hero.walk / 8) % 2 ? 1 : 0;
  if (slot.id === "fackel") ctx.drawImage(wet ? images.handTorchOut : images["handTorch" + Math.floor(clock / 6) % 4], x + hx - 4, y + hy - 12 + bob);
  else ctx.drawImage(slot.fuel > 0 ? images.handLamp : images.handLampOut, x + hx - 5 + Math.round(Math.sin(clock / 13) * (hero.moving ? 1 : 0.4)), y + hy - 2 + bob);
  ctx.fillStyle = COLORS.k; ctx.fillRect(x + hx - 2, y + hy - 1 + bob, 4, 3); ctx.fillStyle = heroTone("s"); ctx.fillRect(x + hx - 1, y + hy - 1 + bob, 2, 2);
}
// Feuer flackert: jede Flamme in ihrem eigenen Takt
const flares = (kind, x, y) => LIGHTS[kind + "Low"] && mix(clock >> 3, Math.round(x), Math.round(y)) < 0.35 ? kind + "Low" : kind;
