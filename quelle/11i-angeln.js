// ANGELN: auf Wasser tippen, warten, bis der Schwimmer untertaucht, dann ziehen. Manchmal zieht etwas zurück.
const BITE_TIME = 44, LINE_REACH = 108;
let line = null, casts = 0; // ausgeworfene Schnur, Zahl der Fänge
const openWater = (x, y) => { const tile = tileAt(x, y); return tile.ground === "water" && !tile.floor && !tile.object; };
function waterAhead() { // Wasser in Blickrichtung, am liebsten drei Kacheln weit draußen
  const [dx, dy] = FACING[hero.dir], [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE);
  for (const n of [3, 4, 2, 1]) if (openWater(x + dx * n, y + dy * n)) return [x + dx * n, y + dy * n];
  return null;
}
function castLine(tile = waterAhead()) { // true, wenn die Schnur fliegt
  if (!tile || line || swing) return false;
  const [x, y] = tile, [hx, hy] = feet(), px = x * TILE + 5 + Math.random() * 6, py = y * TILE + 6 + Math.random() * 6;
  if (Math.hypot(px - hx, py - hy) > LINE_REACH) { toast("So weit reicht die Schnur nicht.", 1200); return true; }
  faceTo(px, py);
  line = { x: px, y: py, t: 0, state: "fly", wait: 0, pulls: 0, need: 0, zone: tileAt(x, y).zone, prize: "" };
  action.held = false; sound("cast"); return true;
}
function waitForBite() { Object.assign(line, { state: "wait", t: 0, wait: 120 + Math.random() * 290, pulls: 0 }); }
function pickPrize(zone) { // erst nach ein paar Fängen beißt auch etwas anderes
  const roll = Math.random(), other = casts < 2 ? 0 : 0.11 + zone * 0.035;
  return roll < other ? Math.random() < 0.5 ? "hand" : "foe" : roll < other + 0.07 ? "treasure" : roll < other + 0.22 ? "junk" : "fish";
}
const splash = (x, y, count = 6) => { burst(x, y, 1, ["#a8c0e4", "#5c80a0", "#e4f0ff"], count, 0.8); rings.push({ x, y: y + 1, t: 0, size: 9, life: 18, slow: true, tint: "200, 220, 240" }); };
function pullLine() {
  if (!line || line.state === "fly") return;
  if (line.state === "bite") {
    line.pulls++; splash(line.x, line.y);
    if (line.pulls > line.need) landCatch();
    else { Object.assign(line, { state: "fight", t: 0, wait: 26 + Math.random() * 40 }); sound("splash"); hint("fishFight", "Er zappelt! Tipp wieder, sobald der Schwimmer untertaucht.", 2600, { now: true }); }
    return;
  }
  if (line.state === "fight") toast("Zu früh gezogen, weg ist er.", 1300); else sound("reel");
  line = null;
}
function landCatch() {
  const { x, y, zone, prize } = line, [hx, hy] = feet(), toHero = id => { dropItem(id, 1, hx, hy); const drop = drops.at(-1); Object.assign(drop, { x, y, vx: (hx - x) / 24, vy: (hy - y) / 24, vz: 1.95, fly: 24 }); };
  line = null; casts++; sound("splash"); splash(x, y, 14);
  if (prize === "fish") toHero(HERE.fisch[zone > 0 && Math.random() < 0.25 ? zone - 1 : zone]);
  else if (prize === "junk") { toHero(pickWeighted([["stick", 3], ["knochen", 3], ["fetzen", 3], ["pebble", 1]])); toast("Kein Fisch, aber immerhin.", 1200); }
  else if (prize === "treasure") { toHero(pickWeighted([[HERE.barren[zone], 3], [HERE.erz[zone], 3], ["samen", 2], ["ei", 1]])); toast("Da hing was Schweres am Grund.", 1500); }
  else {
    const shore = prize === "foe" && shoreSpot(x, y);
    shakeScreen(7); sound(loudScares() ? "scare" : "bite");
    if (shore) { spawnFoe("ertrunkener", ...shore, { level: zone, hunt: true }); splash(...shore, 16); toast("Am Haken hängt eine Hand, und der Rest kommt gleich mit.", 3200); }
    else { hurtHero(1.2, hx * 2 - x, hy * 2 - y, { cause: "Etwas im Wasser", push: 5, pierce: true }); toast("Da hat was zurückgezogen!", 2600); }
  }
  save();
}
function shoreSpot(x, y) { // erste trockene Stelle auf dem Weg vom Wasser zur Figur
  const [hx, hy] = feet(), far = Math.hypot(hx - x, hy - y), steps = Math.ceil(far / 5);
  for (let n = 1; n < steps; n++) { const px = x + (hx - x) * n / steps, py = y + (hy - y) * n / steps; if (!foeSolid(Math.floor(px / TILE), Math.floor(py / TILE))) return [px, py]; }
  return null;
}
function updateFishing(input) {
  if (!line) return;
  if (!ITEMS[slots[selected]?.id]?.rod || input.x || input.y || vitals.dead || roll || panel || clock - vitals.hurtAt < 5) { line = null; return; }
  const { state } = line; line.t++;
  if (state === "fly") { if (line.t > 20) { waitForBite(); splash(line.x, line.y); sound("plop"); hint("fishing", "Warte, bis der Schwimmer untertaucht. Dann sofort tippen!", 4200); } }
  else if (state === "bite") { if (line.t > BITE_TIME) { toast(line.pulls ? "Losgerissen." : "Zu spät, der Haken ist leer.", 1400); waitForBite(); } }
  else {
    if (state === "fight") { line.x += Math.sin(clock / 5) * 0.5; if (line.t % 9 === 0) burst(line.x, line.y, 0, ["#a8c0e4", "#e4f0ff"], 2, 0.4); }
    else if (line.t % 53 === 0 && Math.random() < 0.5) line.nibble = clock; // nur ein Zupfen
    if (line.t < line.wait) return;
    if (!line.pulls) { line.prize = pickPrize(line.zone); line.need = line.prize === "junk" ? 0 : (Math.random() < 0.6 ? 1 : 0) + (line.zone > 1 ? 1 : 0); }
    Object.assign(line, { state: "bite", t: 0 }); splash(line.x, line.y, 4); sound("bite");
  }
}
function rodTip() { // Spitze der Angel, gemessen von der linken oberen Ecke der Figur
  const [x, y] = LIGHT_HAND[hero.dir], [dx, dy] = FACING[hero.dir], bend = line?.state === "bite" || line?.state === "fight" ? 4 : 0, back = line?.state === "fly" && line.t < 8 ? -1 : 1;
  return [x + (dx || 0.3) * 13 * back, y - 13 + dy * 4 + bend];
}
function drawRod(x, y) {
  if (!ITEMS[slots[selected]?.id]?.rod || vitals.dead || roll) return;
  const [hx, hy] = LIGHT_HAND[hero.dir], [tx, ty] = rodTip(), steps = 16;
  for (let n = 0; n <= steps; n++) { const s = n / steps, sag = Math.sin(s * Math.PI) * -2, px = Math.round(x + hx + (tx - hx) * s), py = Math.round(y + hy + (ty - hy) * s + sag); ctx.fillStyle = COLORS.k; ctx.fillRect(px - 1, py - 1, n < 9 ? 4 : 3, 3); }
  for (let n = 0; n <= steps; n++) { const s = n / steps, sag = Math.sin(s * Math.PI) * -2, px = Math.round(x + hx + (tx - hx) * s), py = Math.round(y + hy + (ty - hy) * s + sag); ctx.fillStyle = n < 9 ? COLORS.t : COLORS.y; ctx.fillRect(px, py, n < 9 ? 2 : 1, 1); }
  ctx.fillStyle = COLORS.k; ctx.fillRect(x + hx - 2, y + hy - 1, 4, 3); ctx.fillStyle = heroTone("s"); ctx.fillRect(x + hx - 1, y + hy - 1, 2, 2);
}
function drawLine() { // Schnur und Schwimmer
  if (!line) return;
  const [tx, ty] = rodTip(), x0 = Math.round(hero.x) + tx - camera.x, y0 = Math.round(hero.y) + ty - camera.y, { state, t } = line, share = state === "fly" ? t / 20 : 1;
  const down = state === "bite" ? 3 + (t >> 2) % 2 : clock - line.nibble < 9 ? 1 : Math.sin(clock / 16) > 0.4 ? 1 : 0, x1 = x0 + (line.x - camera.x - x0) * share, y1 = y0 + (line.y - camera.y - y0) * share - Math.sin(share * Math.PI) * (state === "fly" ? 26 : 0) + down;
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), tight = state === "bite" || state === "fight";
  ctx.fillStyle = "rgba(228, 236, 245, 0.7)";
  for (let n = 0; n <= steps; n++) { const s = n / steps; ctx.fillRect(Math.round(x0 + (x1 - x0) * s), Math.round(y0 + (y1 - y0) * s + (tight ? 0 : Math.sin(s * Math.PI) * 7)), 1, 1); }
  const px = Math.round(x1), py = Math.round(y1);
  line.shown = [px, py];
  if (state === "bite") { ctx.fillStyle = "#c8323f"; ctx.fillRect(px - 1, py - 1, 3, 1); }
  else { ctx.fillStyle = COLORS.k; ctx.fillRect(px - 2, py - 4, 5, 5); ctx.fillStyle = "#c8323f"; ctx.fillRect(px - 1, py - 3, 3, 2); ctx.fillStyle = "#f0ece0"; ctx.fillRect(px - 1, py - 1, 3, 1); }
}
function drawBite() { // Schwimmer und "!" leuchten auch im Dunkeln
  if (!line?.shown) return;
  const [x, y] = line.shown;
  if (line.state === "bite") writeText("!", x + 1, y - 15 - (line.t >> 2) % 2, "#ffd866");
  else { ctx.fillStyle = "#e0505c"; ctx.fillRect(x - 1, y - 3, 3, 1); ctx.fillStyle = "#f0ece0"; ctx.fillRect(x - 1, y - 1, 1, 1); }
}
// Wer im dunklen Wasser gewartet hat
Object.assign(FOE_TONES, { ertrunkener: { M: "#a8c8c0", c: "#7ca49c", C: "#527c78", p: "#2c4c50", e: "#c8dcd4", E: "#90b0a8", f: "#3c6470", F: "#244450", "*": "#a8ffe8" } });
FOE_ART.ertrunkener = (...pose) => FOE_ART.verlorener(...pose);
FOES.ertrunkener = { name: "Ertrunkener", hp: 13, power: 2.1, speed: 0.55, r: 7, tall: 34, weight: 1.8, sight: 160, colors: ["#7ca49c", "#527c78", "#5c80a0"],
  moves: [{ type: "swipe", from: 0, to: 28, wind: 28, time: 16, rest: 44, range: 32, angle: 78 }, { type: "leap", from: 34, to: 74, wind: 32, time: 17, speed: 3, rest: 54, reach: 12 }], loot: [["fisch", 1, 2, 0.7], ["fetzen", 1, 2, 0.6], ["knochen", 1, 1, 0.4], ["erz", 1, 1, 0.3]] };
