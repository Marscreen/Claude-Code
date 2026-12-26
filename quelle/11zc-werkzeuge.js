// WERKZEUGE AUS DEN VERLIESEN: Frosthand, Totenlicht, Eisenfaust und Grabschaufel. Alle vier liegen auf der großen Taste
const ICE_TIME = 60 * 13, WET_GROUND = new Set(["water", "mire"]);
let iced = new Map(), holes = [], bright = 0, nextGear = 0, fallen = null, safeSpot = null, splinters = 0; // gefrorene Kacheln und bis wann, gegrabene Löcher, letzter Blitz, Fall ins Loch, letzter fester Boden, Splitter
const frozenAt = (x, y) => iced.size > 0 && iced.get(x + "," + y) > clock;
const ghostLight = () => gearOf() === "geist"; // wer das Totenlicht in der Hand hat, sieht, was sonst keiner sieht
function gearRest(time) { if (clock < nextGear) return true; nextGear = clock + time; return false; }
const ahead = (angle, far) => { const [fx, fy] = feet(); return [fx + Math.cos(angle) * far, fy + Math.sin(angle) * far]; };

const GEARS = {
  frost: { range: 96, news: "Halt sie über Wasser, dann kannst du drüberlaufen.", hint: "Leg die Frosthand in den Gürtel. Die große Taste friert alles vor dir ein, auch Wasser und Monster. Das Eis hält aber nicht ewig.", fire: freezeAhead },
  geist: { range: 60, news: "In ihrem Licht siehst du, was sonst keiner sieht.", hint: "Solange das Totenlicht im Gürtel ausgewählt ist, siehst du Unsichtbares. Die große Taste macht einen Blitz, den Geister nicht vertragen.", fire: flashLight },
  faust: { range: 34, news: "Schlacke, Felsen, lose Mauern: Ein Schlag, und sie sind weg.", hint: "Die große Taste schlägt mit der Eisenfaust zu. Das räumt Schlacke und Felsen weg, und glühende Brocken fliegen zurück.", fire: punch },
  schaufel: { range: 24, news: "Damit gräbst du dich durch Erdwälle. Und Monstern eine Grube.", hint: "Die große Taste gräbt. Erdwälle und Grabhügel sind schnell weg. Auf freiem Boden bleibt ein Loch, in das jemand hineinfallen kann.", fire: digAhead },
};
const ICE_TONES = { 5: "#d8f4ff", J: "#8ccce8", 4: "#4c8cb8", 0: "#b4e4f4" };
const gloveArt = (tones, extra) => icon16(p => { p.rect(4, 11, 8, 4, (x, y) => y === 0 ? tones[0] : x > 5 ? tones[2] : tones[1]); ball(p, 8, 7.5, 4.6, 4.2, tones, 0.1); fingers(p, 8, 6, 0, -5, tones[0], 4, 4.4); bone(p, 4, 9, 2, 6, 2, 1.6, tones); extra?.(p); });
newItem("frosthand", { name: "Frosthand", text: "Friert Wasser und Monster ein. Das Eis hält eine Weile.", gear: "frost", stack: 1, tones: ICE_TONES, art: gloveArt(["5", "J", "4"], p => { p.put(3, 2, "5"); p.put(13, 4, "5"); p.rect(6, 12, 4, 1, "5"); }) });
newItem("totenlicht", { name: "Totenlicht", text: "Laterne mit blauer Flamme. Zeigt, was sonst keiner sieht.", gear: "geist", stack: 1, tones: { 5: "#a8c8ff", 4: "#5c80c8" }, art: icon16(p => { p.frame(5, 1, 6, 4, "q"); p.rect(4, 4, 8, 2, (x, y) => y ? "W" : "J"); p.rect(4, 6, 8, 7, (x, y) => x === 0 || x === 7 ? "q" : y > 4 ? "X" : "v"); ball(p, 8, 9.5, 2.4, 3, ["w", "5", "4"], 0); p.rect(3, 13, 10, 2, (x, y) => y ? "W" : "J"); }) });
newItem("eisenfaust", { name: "Eisenfaust", text: "Zerschlägt Schlacke, Felsen und lose Mauern.", gear: "faust", stack: 1, art: icon16(p => { p.rect(4, 11, 8, 4, (x, y) => y === 0 ? "J" : y === 3 ? "W" : x > 5 ? "W" : "q"); ball(p, 8, 6.5, 5.4, 4.8, ["J", "q", "Q"], 0); for (const x of [4, 7, 10]) p.rect(x, 3, 2, 3, (i, j) => j ? "q" : "J"); p.rect(3, 7, 10, 1, "W"); for (const x of [4, 7, 10]) p.put(x, 9, "k"); }) });
newItem("grabschaufel", { name: "Grabschaufel", text: "Gräbt Erdwälle, Grabhügel und Gruben für Monster.", gear: "schaufel", stack: 1, art: icon16(p => { p.line(13, 1, 7, 8, "T"); p.line(14, 1, 8, 8, "U"); p.rect(12, 0, 4, 2, "T"); p.poly([[5, 6], [9, 10], [6, 15], [2, 14], [1, 10]], (x, y) => x + y < 14 ? "J" : x > 5 ? "W" : "q"); }) });
newItem("herzsplitter", { name: "Herzsplitter", text: "", touch: () => findSplinter(), art: icon16(p => { p.poly([[6, 3], [11, 5], [9, 9], [11, 13], [6, 11], [4, 7]], (x, y) => x < 7 ? "7" : y > 8 ? "9" : "8"); p.line(7, 4, 6, 10, "w"); }) });
function findSplinter() { // vier Splitter sind ein Herz
  splinters++; sound("heart", null, 0.7); if (splinters >= 4) { splinters = 0; newHeart(); announce("Der vierte Splitter! Zusammen sind sie ein Herz, und zwar deins.", 4200); return; }
  announce(`Ein Herzsplitter. Dir fehlen noch ${["", "einer", "zwei", "drei"][4 - splinters]}.`, 3000); save();
}
remember("werkzeuge", () => ({ splinters }), data => { splinters = data?.splinters ?? 0; iced = new Map(); holes = []; bright = nextGear = 0; fallen = safeSpot = null; });
const wornGear = () => ["frost", "geist", "faust", "schaufel"].includes(gearOf());

// FROSTHAND
function freezeAhead({ angle }) {
  if (gearRest(34)) return; const [fx, fy] = feet(), across = Math.abs(Math.cos(angle)) > Math.abs(Math.sin(angle)); sound("freeze", null, 1.2); let wet = 0;
  for (let far = 10; far <= 96; far += 6) {
    const [x, y] = ahead(angle, far), tx = Math.floor(x / TILE), ty = Math.floor(y / TILE), tile = tileAt(tx, ty); TOUCHED.frost(tx, ty); if (tile.object && !tile.walk && !tile.blaze && stopsShot(tx, ty)) break;
    for (const [i, j] of [[0, 0], across ? [0, Math.floor((y % TILE + TILE) % TILE / 8) ? 1 : -1] : [Math.floor((x % TILE + TILE) % TILE / 8) ? 1 : -1, 0]]) if (WET_GROUND.has(tileAt(tx + i, ty + j).ground) && !tileAt(tx + i, ty + j).floor) { iced.set(tx + i + "," + (ty + j), clock + ICE_TIME + Math.floor(far * 0.6)); wet++; }
    for (let i = 0; i < 2; i++) particles.push({ x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 8, z: 4 + Math.random() * 8, vx: Math.cos(angle) * 1.2, vy: Math.sin(angle) * 1.2, vz: 0.1, fall: 0.03, life: 18 + far / 6, color: i ? "#f4fbff" : "#98dcf4", size: 1 + i % 2, glow: true });
    for (const flame of groundFires) if (Math.hypot(flame.x - x, flame.y - y) < 14) flame.t = flame.life;
    for (const foe of foes) if (!foe.gone && !foe.hidden && Math.hypot(foe.x - x, foe.y - foe.z / 2 - y) < foe.r + 9 && foe.iceAt !== clock) { foe.iceAt = clock; foe.burn = 0; if (foe.kind.frosted) foe.kind.frosted(foe); else { chill(foe, 2, 9); foe.hurt(4 * LEVEL_HP[foe.level], Math.cos(angle), Math.sin(angle), { type: "frost" }); } }
    for (const foe of foes) if (!foe.gone && foe.hidden && foe.kind.frosted && foe.iceAt !== clock && Math.hypot(foe.x - x, foe.y - y) < 30) { foe.iceAt = clock; foe.kind.frosted(foe); }
  }
  if (wet) sound("ignite", null, 0.4); flow.ready = false; makeNoise(3);
}
const TOUCHED = {}; // was die Werkzeuge mit Dingen in der Landschaft machen: frost, faust, schaufel → (x, y)
const iceImages = [0, 1, 2].map(n => toImage((() => { const p = new Painter(16, 16, 90 + n); p.rect(0, 0, 16, 16, (x, y) => { const v = noise(x / 5 + n * 9, y / 4, 91); return v > 0.64 ? "0" : v > 0.36 ? "5" : "4"; }); for (const [a, b, c, d] of [[2, 3, 6, 5], [6, 5, 9, 12], [6, 5, 13, 4], [9, 12, 14, 13], [9, 12, 5, 15]].map(l => l.map((v, i) => (v + n * (i % 2 ? 5 : 3)) % 16))) if (Math.abs(a - c) + Math.abs(b - d) < 12) p.line(a, b, c, d, "w"); return p.rows; })(), withTones(ICE_TONES)));
GROUND_PAINTERS.push(() => {
  for (const [key, until] of iced) { const [x, y] = key.split(",").map(Number), px = x * TILE - camera.x, py = y * TILE - camera.y, left = until - clock; if (left <= 0 || px < -16 || py < -16 || px > viewW || py > viewH) continue; ctx.globalAlpha = left < 150 ? 0.45 + (clock >> 3) % 2 * 0.3 : 0.92; ctx.drawImage(iceImages[mix(x, y, 92) * 3 | 0], px, py); ctx.globalAlpha = 1; ctx.fillStyle = "rgba(244, 251, 255, 0.55)"; if (!frozenAt(x, y - 1)) ctx.fillRect(px, py, 16, 1); if (!frozenAt(x, y + 1)) { ctx.fillStyle = "#5c80a0"; ctx.fillRect(px, py + 15, 16, 1); } }
  for (const { x, y, t } of holes) { const px = x * TILE - camera.x, py = y * TILE - camera.y, s = Math.min(1, t / 8); if (px < -20 || py < -20 || px > viewW + 4 || py > viewH + 4) continue; ctx.fillStyle = "#6c584a"; ctx.fillRect(px + 8 - 8 * s, py + 9 - 6 * s, 16 * s, 12 * s); ctx.fillStyle = "#988068"; ctx.fillRect(px + 9 - 8 * s, py + 9 - 6 * s, 14 * s, 1); ctx.fillStyle = "#1c1410"; ctx.fillRect(px + 8 - 6 * s, py + 9 - 4 * s, 12 * s, 9 * s); ctx.fillStyle = "#0b080a"; ctx.fillRect(px + 8 - 5 * s, py + 9 - 2 * s, 10 * s, 7 * s); }
  if (inside?.crypt && ghostLight()) { const [fx, fy] = feet(); for (let y = Math.floor((fy - 90) / TILE); y <= (fy + 90) / TILE; y++) for (let x = Math.floor((fx - 80) / TILE); x <= (fx + 80) / TILE; x++) { if (tileAt(x, y).pit !== 2) continue; const far = Math.hypot(x * TILE + 8 - fx, y * TILE + 8 - fy); if (far > 84) continue; const px = x * TILE - camera.x, py = y * TILE - camera.y; ctx.globalAlpha = 0.75 * (1 - far / 110) + Math.sin(clock / 14 + x + y) * 0.06; for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? "#5c80c8" : "#a8c0e4"; ctx.fillRect(px + 1, py + i * 4, 14, 3); ctx.fillStyle = "#f4f9ff"; ctx.fillRect(px + 1 + (i * 5 + x * 3) % 9, py + i * 4, 4, 1); } ctx.globalAlpha = 1; } }
});

// TOTENLICHT
function flashLight() {
  if (gearRest(80)) return; const [fx, fy] = feet(); bright = clock; sound("glare", null, 0.8); shakeScreen(2); rings.push({ x: fx, y: fy, t: 0, size: 92, life: 20, tint: "168, 200, 255" }); TOUCHED.geist?.(fx, fy);
  for (const foe of foes) { const far = heroFrom(foe); if (foe.gone || far > 92) continue; if (foe.kind.flashed) { foe.kind.flashed(foe); continue; } if (foe.hidden || foe.boss) continue; const pale = foe.kind.ghostly || ["wiedergaenger", "marmorwitwe", "knochenschuetze", "sargtraeger", "altesich"].includes(foe.type); foe.alpha = 1; stunFoe(foe, pale ? 130 : 45); if (pale) foe.hurt(7 * LEVEL_HP[foe.level], (foe.x - fx) / far * 1.5, (foe.y - fy) / far * 1.5, { type: "flash" }); }
}
SKY_PAINTERS.push(() => { const t = clock - bright; if (!bright || t > 16) return; ctx.fillStyle = `rgba(200, 224, 255, ${0.5 * (1 - t / 16)})`; ctx.fillRect(0, 0, viewW, viewH); });
LIGHTS.heldGhost = makeLight(96, [0, 0, 0], 0.92); LIGHTS.heldGhostGlow = makeLight(96, [120, 170, 255], 0.16);

// EISENFAUST
function punch({ angle }) {
  if (gearRest(30)) return; const [fx, fy] = feet(), dx = Math.cos(angle), dy = Math.sin(angle); punched = { t: 0, angle }; sound("whoosh", null, 1.1); vitals.px += dx * 1.6; vitals.py += dy * 1.6; let hit = false;
  for (const far of [10, 18, 26]) { const [x, y] = ahead(angle, far), tx = Math.floor(x / TILE), ty = Math.floor(y / TILE); if (smash(tx, ty)) { hit = true; break; } }
  for (const rock of boulders) if (!rock.back && Math.hypot(rock.x - fx - dx * 12, rock.y - fy - dy * 12) < 27) { returnBoulder(rock); hit = true; }
  for (const bolt of bolts) if (!bolt.back && Math.hypot(bolt.x - fx - dx * 10, bolt.y - fy - dy * 10) < 20) { const { foe } = bolt, ex = foe.x - bolt.x, ey = foe.y - bolt.y, n = Math.hypot(ex, ey) || 1; Object.assign(bolt, { back: true, vx: ex / n * 3.6, vy: ey / n * 3.6, curve: 0, t: 0 }); hit = true; }
  for (const foe of foes) { const ex = foe.x - fx, ey = foe.y - fy, far = Math.hypot(ex, ey) || 1; if (foe.gone || foe.hidden || far > 30 + foe.r || (ex * dx + ey * dy) / far < 0.45) continue; foe.hurt(9 * LEVEL_HP[foe.level], dx * 5, dy * 5, { type: "heavy", id: "eisenfaust" }); if (!foe.gone && !foe.boss) stunFoe(foe, 50); hit = true; }
  if (hit) { sound("crash", null, 0.8); shakeScreen(5); freeze = 3; makeNoise(14); }
}
let punched = null;
function smash(x, y) { // true = da war etwas zum Zerschlagen
  const tile = tileAt(x, y), at = [x * TILE + 8, y * TILE + 8]; if (TOUCHED.faust?.(x, y)) return true;
  if (tile.part === "schlacke") { const thing = thingOf(x, y); taken.add(x + "," + y); refreshList([[x, y]]); burst(...at, 10, ["#5c5058", "#3c323a", "#ff9840", "#ffd866"], 18, 1.8); sound("crash"); if (thing.stuffed && Math.random() < 0.7) dropItem(pickOne(["kohle", "kohle", "erz", "zahn"]) === "erz" ? HERE.erz[inside.level] : pickOne(["kohle", "zahn"]), 1 + Math.floor(Math.random() * 2), ...at); save(); return true; }
  if (tile.part && inside?.crypt && inside.doorAt.has(x + "," + y)) { blastDoor(x, y); return true; } if (tile.part && RUIN_PARTS[tile.part].blast) { RUIN_PARTS[tile.part].blast(x, y); return true; } if (tile.part && RUIN_PARTS[tile.part].breaks) { breakPart(x, y); return true; }
  if (harvestAt(x, y)?.tool === "pick") { blastTile(x, y, new Set(), 0, 0); return true; }
  return false;
}

// GRABSCHAUFEL
const SOFT_GROUND = new Set(["grass", "soil", "path", "sand", "gravel", "ash", "snow", "bog", "moor"]);
function digAhead({ angle }) {
  if (gearRest(30)) return; const [tx, ty] = ahead(angle, 15).map(v => Math.floor(v / TILE)), tile = tileAt(tx, ty), at = [tx * TILE + 8, ty * TILE + 9]; dug = { t: 0, angle }; sound("dig");
  if (TOUCHED.schaufel?.(tx, ty)) return;
  if (tile.part === "erdwall") { const thing = thingOf(tx, ty); taken.add(tx + "," + ty); refreshList([[tx, ty]]); burst(...at, 8, ["#6c584a", "#45384a", "#988068"], 18, 1.4); if (thing.stuffed && Math.random() < 0.75) dropItem(pickOne(["knochen", "knochen", "zahn", "fingerwurz"]), 1 + Math.floor(Math.random() * 2), ...at); save(); return; }
  const free = !tile.object && !tile.thing && !tile.floor && !tile.pit && !isSolid(tx, ty) && !roomAt(tx, ty) && (inside ? inside.crypt && tile.ground === "flags" && !tile.part : SOFT_GROUND.has(tile.ground)); if (!free) { sound("wallhit", null, 0.4); return; }
  if (inside && inside.theme.deep) { toast("Nur Fels. Die Schaufel verbiegt sich fast.", 1800); return; }
  burst(...at, 6, ["#6c584a", "#988068"], 12, 1.2); if (holes.some(hole => hole.x === tx && hole.y === ty)) return; if (holes.length > 5) holes.shift(); holes.push({ x: tx, y: ty, t: 0 });
  if (!inside && !taken.has("loch" + tx + "," + ty) && random(tx, ty, 971) < 0.16) { taken.add("loch" + tx + "," + ty); dropItem(pickOne(["knochen", "fingerwurz", "zahn", "pebble", "kohle"]), 1, ...at, { vy: 0.7 }); }
}
let dug = null;
function updateHoles() {
  for (const hole of holes) {
    hole.t++; const x = hole.x * TILE + 8, y = hole.y * TILE + 9;
    for (const foe of foes) { if (foe.gone || foe.hidden || foe.kind.flies || foe.kind.ghostly || foe.phantom || ["trapped", "rise", "still", "sleep"].includes(foe.state) || Math.hypot(foe.x - x, foe.y - y) > (foe.boss ? 15 : 9)) continue; if (foe.kind.trips) { if (foe.kind.trips(foe)) { hole.t = 1e6; break; } continue; } if (foe.boss) continue; Object.assign(foe, { x, y: y + 2, vx: 0, vy: 0, move: null, stun: 210 }); setFoe(foe, "trapped"); sound("thud", foe); burst(x, y, 4, ["#6c584a", "#988068"], 10, 1); hole.t = 1e6; break; }
  }
  if (holes.some(hole => hole.t > 60 * 60)) holes = holes.filter(hole => hole.t <= 60 * 60);
}

// FALLEN UND EINBRECHEN: Wer auf unsichtbaren Brettern das Licht weglegt, fällt. Wem das Eis wegtaut, der schwimmt
STEPS.push(() => {
  if (iced.size && clock % 20 === 0) for (const [key, until] of iced) if (until <= clock) { iced.delete(key); flow.ready = false; } if (holes.length) updateHoles(); if (punched && ++punched.t > 14) punched = null; if (dug && ++dug.t > 16) dug = null;
  if (fallen) { if (++fallen.t === 26) { [hero.x, hero.y] = fallen.back; fallen.done = true; vitals.safe = 0; hurtHero(1.6 * LEVEL_POWER[inside?.level ?? 0], hero.x + 8, hero.y + 8, { pierce: true, push: 0, cause: "Kein Boden" }); vitals.stun = 24; } if (fallen.t > 34) fallen = null; return; }
  if (vitals.dead || hopping || travel || hand?.state === "pull") return; const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE), tile = tileAt(x, y);
  if (inside?.crypt && tile.pit && !(tile.pit === 2 && ghostLight())) { fallen = { t: 0, back: safeSpot ?? [inside.exit[0] * TILE, (inside.exit[1] + 1) * TILE] }; vitals.stun = 30; hero.moving = false; sound("scare", null, 0.4); toast(tile.pit === 2 ? "Ohne das Totenlicht ist da kein Brett." : "Da war kein Boden.", 2200); return; }
  if (tile.ground === "water" && !tile.floor && !sailing && !frozenAt(x, y) && !roll) { const [sx, sy] = dryLand(); splash(fx, fy, 16); sound("splash"); hopTo(sx, sy, null, true); toast("Das Eis ist weg. Und jetzt schwimmst du.", 1800); if (inside?.crypt) hurtHero(1, fx, fy, { pierce: true, push: 0, cause: "Eiskaltes Wasser" }); return; }
  if (clock % 6 === 0 && !tile.pit && !isSolid(x, y) && tile.ground !== "water" && tile.ground !== "mire") safeSpot = [hero.x, hero.y];
});

// IN DER HAND
const gloveImages = { frost: toImage((() => { const p = new Painter(12, 12, 100); p.rect(4, 7, 5, 3, (x, y) => y ? "4" : "5"); ball(p, 6.5, 5, 3.4, 3, ["5", "J", "4"], 0); for (const x of [4, 6, 8]) p.rect(x, 1, 1, 3, "5"); return p.outline().rows; })(), withTones(ICE_TONES)), faust: toImage((() => { const p = new Painter(12, 12, 101); ball(p, 6, 6, 4.6, 4.2, ["J", "q", "W"], 0); p.rect(3, 6, 7, 1, "W"); for (const x of [4, 7]) p.rect(x, 3, 2, 1, "w"); return p.outline().rows; })()) };
const shovelTurned = angle => turned("schaufel", angle, (p, m, dx, dy) => { p.line(m - dx * 7, m - dy * 7, m + dx * 4, m + dy * 4, "T"); p.line(m - dx * 7 + 1, m - dy * 7, m + dx * 4 + 1, m + dy * 4, "U"); for (let s = 3; s < 10; s += 0.5) for (let w = -2.6 + Math.max(0, s - 7); w <= 2.6 - Math.max(0, s - 7); w += 0.5) p.put(m + dx * s - dy * w, m + dy * s + dx * w, w < -1 ? "J" : w > 1.4 ? "W" : "q"); });
function drawToolInHand(gear, x, y, hx, hy, bob) {
  const cx = x + hx, cy = y + hy + bob;
  if (gear === "geist") { const lit = clock - bright < 20 || (clock >> 3) % 2; ctx.fillStyle = COLORS.k; ctx.fillRect(cx - 4, cy - 1, 8, 10); ctx.fillStyle = COLORS.q; ctx.fillRect(cx - 3, cy, 6, 1); ctx.fillRect(cx - 3, cy + 7, 6, 1); ctx.fillStyle = lit ? "#a8c0e4" : "#5c80c8"; ctx.fillRect(cx - 2, cy + 2, 4, 5); ctx.fillStyle = "#f4f9ff"; ctx.fillRect(cx - 1, cy + 3 + (clock >> 4) % 2, 2, 3); fistAt(cx, cy - 1); return; }
  if (gear === "schaufel") { const angle = dug ? dug.angle + Math.sin(dug.t / 16 * Math.PI) * 0.7 : { right: 0.9, left: 2.24, down: 1.2, up: -1.9 }[hero.dir], out = dug ? Math.sin(dug.t / 16 * Math.PI) * 6 : 0; ctx.drawImage(shovelTurned(angle), Math.round(cx - 13 + Math.cos(angle) * out), Math.round(cy - 12 + Math.sin(angle) * out)); fistAt(cx, cy); return; }
  if (!gloveImages[gear]) { ctx.drawImage(images[slots[selected].id], Math.round(cx - 8), Math.round(cy - 6)); return; } // Schlüssel, Pistole, Beutel: einfach das Ding selbst
  const hit = gear === "faust" && punched ? Math.sin(Math.min(1, punched.t / 12) * Math.PI) * 13 : 0, angle = punched?.angle ?? aim?.angle ?? FACE_ANGLE[hero.dir], px = Math.round(cx + Math.cos(angle) * hit), py = Math.round(cy + Math.sin(angle) * hit); ctx.drawImage(gloveImages[gear], px - 6, py - 6);
  if (gear === "frost" && clock % 9 === 0) particles.push({ x: hero.x + hx + 3 + Math.random() * 6, y: hero.y + 14, z: 6, vx: 0, vy: 0, vz: -0.1, fall: 0, life: 22, color: "#a8e4f4", size: 1, glow: true });
}

// DRAUSSEN: vier Arten von Verstecken, an die man nur mit dem passenden Werkzeug kommt
const HIDE_FIELD = 46, HIDES = ["feuerring", "geistertruhe", "handstein", "grabhuegel"];
LOOT.verborgen = { rolls: 4, items: [["barren", 1, 3, 5], ["kristall", 1, 2, 4], ["zahn", 4, 9, 4], ["verband", 1, 2, 2], ["erz", 3, 6, 2], ["knallschaedel", 1, 2, 1.5]] };
let hideFields = new Map();
function hideAt(x, y) { // Versteck, dessen Mitte höchstens eine Kachel weg ist
  for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const one = hideIn(Math.floor((x + i) / HIDE_FIELD), Math.floor((y + j) / HIDE_FIELD)); if (one && Math.abs(one.x - x) < 2 && Math.abs(one.y - y) < 2) return one; } return null;
}
function hideIn(fx, fy) {
  if (fy * HIDE_FIELD > KEHR_FROM) return null;
  const key = fx + "," + fy; if (hideFields.has(key)) return hideFields.get(key); if (hideFields.size > 900) hideFields.clear(); let one = null;
  for (let n = 0; n < 7 && !one; n++) { const x = fx * HIDE_FIELD + 3 + Math.floor(random(fx, fy, 972 + n * 3) * (HIDE_FIELD - 6)), y = fy * HIDE_FIELD + 3 + Math.floor(random(fx, fy, 973 + n * 3) * (HIDE_FIELD - 6)); if (Math.hypot(x, y) > 40 && hideFits(x, y)) one = { x, y, type: HIDES[Math.floor(random(fx, fy, 974) * 4)] }; }
  hideFields.set(key, one); return one;
}
function hideFits(x, y) { // nur im freien Wald, nicht an Wegen, Ruinen, Riesen, Gegenden oder am Wasser
  if (Math.min(laneDistance(x, y), roadDistance(x, y)) < 7 || nearPlace(x, y) || landAt(x, y, 3) || giantAt(x, y)) return false;
  for (let j = -2; j <= 2; j += 2) for (let i = -2; i <= 2; i += 2) if (groundHeight(x + i, y + j) < 0.36 || isRocky(x + i, y + j) || ruinAt(x + i, y + j, 2) || giantAt(x + i, y + j)) return false; return Math.hypot(x - pit.x, y - pit.y) > pit.rx + 5;
}
function hideTile(tile, x, y, hide) { // legt das Versteck in die Kachel
  const dx = x - hide.x, dy = y - hide.y, middle = !dx && !dy, key = hide.x + "," + hide.y, done = taken.has(key), rim = Math.max(Math.abs(dx), Math.abs(dy)) === 1; tile.object = tile.kind = tile.item = null; tile.decor = []; tile.root = undefined; tile.hide = hide;
  if (hide.type === "feuerring") { if (middle) { tile.object = done ? "ringtruhe1" : "ringtruhe0"; tile.deed = "ringtruhe"; tile.ground = "soil"; } else if (rim) { tile.ground = "soil"; if (!taken.has(key + "feuer")) { tile.object = "ewigfeuer0"; tile.blaze = true; if (!dx) tile.glow = dy > 0 ? "torch" : "candle"; } } }
  else if (hide.type === "geistertruhe") { if (middle) tile.deed = "geistertruhe"; else if (rim && random(x, y, 975) < 0.5) tile.decor.push({ image: "bone" + tile.zone, x: 4, y: 6 }); }
  else if (hide.type === "handstein") { if (middle && !done) { tile.object = "handstein0"; tile.deed = "handstein"; } else if (rim) tile.decor.push({ image: "pebbles" + tile.zone, x: 3, y: 5 }); }
  else if (middle && !done) { tile.object = "grabhuegel0"; tile.deed = "grabhuegel"; tile.ground = "soil"; } else if (rim) tile.ground = "soil";
}
const hideLoot = (x, y, tool) => { // was darin liegt. Ein halber Splitter wäre gemein, also ganz oder gar nicht
  const zone = Math.min(3, zoneAt(depth(x, y)) + (random(x, y, 976) < 0.3 ? 1 : 0)); for (const [id, count] of rollLoot("verborgen", zone)) dropItem(id, count, x * TILE + 8, y * TILE + 16, { vx: (Math.random() - 0.5) * 1.4, vy: 0.7 }); if (random(x, y, 977) < 0.6) dropItem("herzsplitter", 1, x * TILE + 8, y * TILE + 18, { vy: 0.9 }); save();
};
Object.assign(DEEDS, {
  ringtruhe: { act: (x, y) => { const key = x + "," + y; if (taken.has(key)) { toast("Leer. Aber immer noch warm.", 1500); return; } taken.add(key); refreshTile(x, y); sound("chest"); hideLoot(x, y); }, icon: "hand" },
  geistertruhe: { ready: () => ghostLight(), act: (x, y) => { const key = x + "," + y; if (taken.has(key)) { toast("Die Truhe seufzt. Sie ist leer.", 1600); return; } taken.add(key); refreshTile(x, y); sound("chest"); sound("ghost", null, 0.6); hideLoot(x, y); }, icon: "hand" },
  handstein: { act: () => toast("In den Felsen ist eine Hand gedrückt, tief wie in Teig. Größer als deine.", 3000), icon: "hand", minor: true }, grabhuegel: { act: () => toast(pickOne(["Ein frischer Hügel. Kein Name, kein Kreuz, aber eine Schaufel hat jemand gebraucht.", "Die Erde ist locker. Mit den Händen gräbst du hier bis morgen."]), 3000), icon: "hand", minor: true },
});
TOUCHED.frost = (x, y) => { const { hide, blaze } = tileAt(x, y); if (!blaze) return; taken.add(hide.x + "," + hide.y + "feuer"); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { refreshTile(hide.x + i, hide.y + j); burst((hide.x + i) * TILE + 8, (hide.y + j) * TILE + 8, 6, ["#f4fbff", "#b8c0c8", "#8c8c9c"], 5, 0.9); } sound("hiss", null, 1.4); sound("solve"); save(); };
TOUCHED.faust = (x, y) => { const { deed } = tileAt(x, y); if (deed !== "handstein" || taken.has(x + "," + y)) return false; taken.add(x + "," + y); refreshTile(x, y); burst(x * TILE + 8, y * TILE + 8, 12, ["#b4b4c6", "#8c8c9c", "#64647a"], 30, 2); sound("break"); sound("solve"); hideLoot(x, y); return true; };
TOUCHED.schaufel = (x, y) => { const { deed } = tileAt(x, y); if (deed !== "grabhuegel" || taken.has(x + "," + y)) return false; taken.add(x + "," + y); refreshTile(x, y); burst(x * TILE + 8, y * TILE + 8, 8, ["#6c584a", "#45384a", "#988068"], 24, 1.4); sound("solve"); hideLoot(x, y); if (random(x, y, 978) < 0.4) { spawnFoe("wiedergaenger", x * TILE + 8, y * TILE + 10, { level: zoneAt(depth(x, y)), hunt: true }); announce("Das Grab war nicht leer. Es ist immer noch nicht leer.", 2800); } return true; };
const RUIN_TONES = { ...COLORS, ...RUIN_KINDS[1].colors };
for (const v of [0, 1]) { later(PROPS, "ringtruhe" + v, () => toImage(RUIN_ART.gruftkiste(v), { colors: RUIN_TONES })); later(PROPS, "geistertruhe" + v, () => toImage(RUIN_ART.gruftkiste(v), { colors: Object.fromEntries(Object.keys(RUIN_TONES).map(key => [key, { z: "#f4f9ff", J: "#f4f9ff", M: "#a8c0e4", q: "#a8c0e4", k: "#1c2440", _: "rgba(8,8,24,0.2)" }[key] ?? "#5c80c8"])) })); }
later(PROPS, "ewigfeuer0", () => toImage(fireArt(0))); later(PROPS, "ewigfeuer1", () => toImage(fireArt(1))); later(PROPS, "ewigfeuer2", () => toImage(fireArt(2)));
const fireArt = v => { const p = new Painter(20, 30, 97 + v); for (const [key, share] of [["9", 1], ["8", 0.8], ["g", 0.55], ["w", 0.28]]) for (let j = 0; j < 22 * share; j++) { const t = j / (22 * share), half = 7 * share * (1 - t) ** 0.7, x = 10 + Math.sin(t * 3 + v * 2.1) * t * 3; for (let i = -half; i <= half; i++) p.put(x + i, 27 - j, key); } return p.rows; };
later(PROPS, "handstein0", () => { const p = new Painter(34, 34, 98), at = [17, 17]; ball(p, 17, 18, 15, 14, ["J", "q", "Q"], 0.5); ball(p, 12, 11, 7, 5, ["w", "J", "q"], 0.4); p.rect(12, 16, 9, 9, "W"); for (const [x, y, h] of [[11, 10, 7], [14, 8, 8], [17, 8, 8], [20, 10, 7]]) p.rect(x, y, 2, h, "W"); p.line(22, 21, 25, 17, "W"); p.line(23, 21, 26, 17, "W"); p.rect(13, 24, 7, 1, "J"); return toImage(p.outline().shadow(17, 31, 14, 2).rows); });
later(PROPS, "grabhuegel0", () => { const p = new Painter(30, 24, 99); ball(p, 15, 17, 12.5, 7, ["Y", "f", "n"], 0.9); ball(p, 11, 13, 6, 4, ["Y", "f", "f"], 0.8); for (let i = 0; i < 8; i++) p.put(5 + mix(i, 1, 99) * 20, 13 + mix(i, 2, 99) * 8, i % 2 ? "E" : "i"); bone(p, 21, 4, 19, 14, 2, 2, ["T", "U", "U"]); p.rect(18, 3, 6, 2, "T"); return toImage(p.outline().shadow(15, 22, 12, 1).rows); });
ROW_PAINTERS.push(() => { // Geistertruhen: im Totenlicht ganz da, sonst nur ein kaltes Glitzern
  if (inside) return; const [fx, fy] = feet(), cx = Math.floor(fx / TILE / HIDE_FIELD), cy = Math.floor(fy / TILE / HIDE_FIELD);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const hide = hideIn(cx + i, cy + j); if (hide?.type !== "geistertruhe") continue; const x = hide.x * TILE + 8, y = hide.y * TILE + 15, far = Math.hypot(x - fx, y - fy); if (far > 200) continue; if (!ghostLight()) { if (far < 130 && (clock + hide.x * 7) % 90 < 2 && !taken.has(hide.x + "," + hide.y)) particles.push({ x: x + (Math.random() - 0.5) * 14, y, z: 4 + Math.random() * 10, vx: 0, vy: 0, vz: 0.12, fall: 0, life: 40, color: "#a8c0e4", size: 1, glow: true }); continue; } inRow(y, () => { const image = PROPS["geistertruhe" + (taken.has(hide.x + "," + hide.y) ? 1 : 0)]; ctx.globalAlpha = Math.max(0.15, 0.9 - far / 200) + Math.sin(clock / 15) * 0.07; ctx.drawImage(image, Math.round(x) - 13 - camera.x, Math.round(y) - 26 - camera.y); ctx.globalAlpha = 1; }); addLight("blut" in LIGHTS ? "gleam" : "candle", x, y - 8); }
});
