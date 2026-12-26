// BLUTMOND: Ab und zu geht ein Mond auf, der ein Auge hat. Dann bluten die Bäume, alles ist stärker, und wer fällt, lässt Seltenes liegen.
const MOON_TIME = MINUTE * 3.5, MOON_WARN = 60 * 45, freshMoon = () => ({ next: 0, at: 0, end: 0, count: 0, up: false });
let moon = freshMoon(), moonRed = 0, gaze = null, nextGaze = 0, nextMoonFoe = 0, calfDue = 0, shadows = [], rays = [], rayHits = 0;
const moonUp = () => moon.up && clock < moon.end, moonShare = () => inside || kehrHere() ? 0 : moonRed; // wie rot es hier gerade ist
newItem("mondsplitter", { name: "Mondsplitter", text: "Vom Blutmond abgebrochen. Kalt, und er zwinkert.", art: moonShard() }); PLURAL.mondsplitter = ""; BUYS.push(["mondsplitter", 1, 3]);

function warnMoon() { // eine Dreiviertelminute vorher wird es rot hinter den Bäumen
  moon.at = clock + MOON_WARN; moon.end = moon.at + MOON_TIME; moon.count++; nextSiege = Math.max(nextSiege, moon.end + MINUTE * 2); storm = null; horror.nextStorm = Math.max(horror.nextStorm, moon.end + MINUTE);
  sound("crows"); startleHens(); announce(moon.count > 1 ? "Hinter den Bäumen wird es wieder rot." : "Hinter den Bäumen wird es rot. Nach Feuer riecht es aber nicht.", 4200);
  hint("blutmond", "Gleich geht der Blutmond auf. Geh in ein Haus, oder bleib draußen und hol dir Mondsplitter. Alles ist dann stärker.", 7000);
}
function moonRises() { moon.up = true; nextGaze = clock + 60 * 13; nextMoonFoe = clock + 60 * 8; calfDue = clock + 60 * (30 + Math.random() * 40); sound("moonrise"); if (!inside) { shakeScreen(3); shockMind(8); } announce(inside ? "Draußen ist der Blutmond aufgegangen. Durch die Ritzen kommt rotes Licht." : "Der Blutmond ist aufgegangen, und er hat ein Auge.", 4200, { from: inside ? 0 : clock + 460 }); }
function moonSets() {
  moon.up = false; moon.next = clock + MINUTE * (24 + Math.random() * 16); gaze = null; sound("moonset");
  for (const foe of foes) if (foe.moon) { if (foe.type === "mondkalb" || offScreen(foe.x, foe.y, 20)) foe.gone = true; else { foe.moon = false; foe.hp /= 1.5; foe.max /= 1.5; foe.power /= 1.3; } }
  announce("Der Mond macht das Auge zu. Es wird wieder normal dunkel.", 3800); save();
}
function enrage(foe) { foe.moon = true; foe.hp *= 1.5; foe.max *= 1.5; foe.power *= 1.3; }
function updateMoon() {
  if (!moon.next) moon.next = clock + MINUTE * 22;
  if (moon.up && clock >= moon.end) moonSets();
  if (moon.end <= clock) {
    moonRed = Math.max(0, moonRed - 0.004); if (clock % 60 || clock < moon.next || story.step < 2 || vitals.dead || inside || kehrHere() || sailing || siege || wakeful() || sleeping || visit) return;
    warnMoon(); return;
  }
  const t = clock - moon.at; moonRed = t < 0 ? Math.max(moonRed, Math.min(0.75, 1 + t / 1500)) : Math.min(1, moonRed + 0.01);
  if (t >= 0 && !moon.up) moonRises(); if (!moonUp() || inside || kehrHere() || vitals.dead) { gaze = null; return; }
  if (clock % 20 === 0) for (const foe of foes) if (!foe.gone && !foe.moon && !foe.boss && !foe.phantom && !foe.own && foe.type in FOE_NOTES) enrage(foe);
  if (clock % 90 === 0 && Math.random() < 0.5) { const [x, y] = feet(); sound("drip", { x: x + (Math.random() - 0.5) * 120, y: y + (Math.random() - 0.5) * 120 }, 0.7); }
  if (clock > nextMoonFoe) moonFoe(); if (clock > calfDue) calfComes(); updateGaze();
}
function moonFoe() { // es kommen mehr als sonst
  const zone = zoneHere(), [x, y] = feet(); nextMoonFoe = clock + 60 * (heroRoom ? 26 + Math.random() * 14 : 9 + Math.random() * 7);
  if (landHere || foes.filter(foe => !foe.gone && foe.hunt && heroFrom(foe) < 420).length >= (heroRoom ? 2 : 2 + (zone > 0) + (zone > 2))) return;
  const spot = freeSpot(x, y, 180, 270), type = pickWeighted(WILD_FOES[zone].filter(([one]) => !FOES[one].still)); if (spot) enrage(spawnFoe(type, ...spot, { level: zone, state: "chase", hunt: true }));
}
DEATHS.push(foe => { // Beute, und manches bleibt heute nicht liegen
  if (!foe.moon || foe.type === "mondkalb") return false; const { type, x, y, level, max, power, kind } = foe;
  if (foe.again) return false;
  if (Math.random() < 0.34) dropItem("mondsplitter", 1, x, y); if (Math.random() < 0.3) dropItem(HERE.barren[level], 1 + (Math.random() < 0.3), x, y); if (level > 1 && Math.random() < 0.02) dropItem("herzsplitter", 1, x, y);
  if (!moonUp() || inside || foe.siege || foe.nest || foe.chief || kind.mimic || kind.statue || kind.rooted || kind.folk || kind.bursts || Math.random() > 0.24) return false;
  cue(120, () => { if (!moonUp() || inside || vitals.dead) return; const back = spawnFoe(type, x, y, { level, state: "rise", hunt: true }); Object.assign(back, { moon: true, again: true, hp: max * 0.5, max: max * 0.5, power }); sound("growl", back, 0.8); floatText("NOCH MAL", x, y - 26, "#f05060"); });
  return false;
});

// DER BLICK: ein roter Fleck wandert über den Boden und sucht dich. Unter Bäumen und Dächern bist du sicher.
function underTree() { // steht eine Krone zwischen dir und dem Himmel?
  const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE); if (heroRoom) return true;
  for (let j = 0; j < 3; j++) for (let i = -1; i < 2; i++) { const tile = tileAt(x + i, y + j); if (tile.kind in TREES && tile.object) return true; } return visibleGiants().some(giant => !giantDown(giant) && Math.abs(fx - giant.cx) < 44 && fy < giant.base + 6 && fy > giant.base - 78);
}
function updateGaze() {
  const [x, y] = feet();
  if (!gaze) { if (clock > nextGaze && !heroRoom) { const a = Math.random() * 6.28; gaze = { x: x + Math.cos(a) * 130, y: y + Math.sin(a) * 130, t: 0, seen: 0, hide: false }; sound("gazehum"); hint("blick", "Der rote Fleck am Boden ist sein Blick. Unter Bäumen und Dächern findet er dich nicht.", 6500); } return; }
  gaze.t++; gaze.hide = underTree(); const dx = x - gaze.x, dy = y - gaze.y, far = Math.hypot(dx, dy) || 1;
  if (gaze.hide) { const a = gaze.t / 46; gaze.x += Math.cos(a) * 0.8; gaze.y += Math.sin(a * 1.3) * 0.7; } else { const speed = Math.min(far, 0.9 + Math.min(0.2, gaze.t / 3000)); gaze.x += dx / far * speed; gaze.y += dy / far * speed; }
  gaze.seen = !gaze.hide && far < 24 ? gaze.seen + 1 : Math.max(0, gaze.seen - 1); if (gaze.seen % 14 === 1) sound("tick", null, 0.8 + gaze.seen / 40);
  if (gaze.seen > 46) seenByMoon(); else if (gaze.t > 60 * 12) { gaze = null; nextGaze = clock + 60 * (14 + Math.random() * 14); }
}
function closeSpot(from, to) { // freier Platz in deiner Nähe, auch mitten im Bild
  const [x, y] = feet(); for (let n = 0; n < 40; n++) { const a = Math.random() * 6.28, r = from + Math.random() * (to - from), px = x + Math.cos(a) * r, py = y + Math.sin(a) * r, tx = Math.floor(px / TILE), ty = Math.floor(py / TILE); if (!foeSolid(tx, ty) && !isSolid(tx, ty) && tileAt(tx, ty).ground !== "water" && !roomAt(tx, ty)) return [tx * TILE + 8, ty * TILE + 10]; }
  return null;
}
function seenByMoon() {
  const [x, y] = feet(), zone = zoneHere(); gaze = null; nextGaze = clock + 60 * (24 + Math.random() * 14); sound("glare"); shakeScreen(6); shockMind(12); for (let i = 0; i < 3; i++) rings.push({ x, y, t: -i * 6, size: 40 + i * 26, life: 30, slow: true, tint: "240, 80, 60" });
  announce(["Er hat dich gesehen und sagt es weiter.", "Er hat gezwinkert. Hinter dir knackt es.", "Schon wieder erwischt."][Math.min(2, moon.caught = (moon.caught ?? 0) + 1) - 1] ?? "Schon wieder erwischt.", 3200);
  for (let i = 0; i < 2 + (zone > 1); i++) { const spot = closeSpot(54, 96); if (spot) enrage(spawnFoe(pickWeighted(WILD_FOES[zone].filter(([one]) => !FOES[one].still)), ...spot, { level: zone, state: "rise", hunt: true })); }
}

// DAS MONDKALB: kommt nur bei Blutmond. Es läuft vor dir weg, aber wer stehen bleibt und ihm etwas hinhält, wird belohnt.
const CALF_FOOD = ["mushroom", "beere", "samen", "sonnentau", "fingerwurz", "zahnmais", "fluesterkohl", "augenruebe"];
FOES.mondkalb = { name: "Mondkalb", hp: 14, power: 0, speed: 1.5, r: 10, tall: 32, weight: 2, sight: 0, colors: ["#ffffff", "#d8dcec", "#9ca4c4"], moves: [], loot: [["mondsplitter", 1, 2, 1], ["fleisch", 1, 2, 1]] };
FOE_TONES.mondkalb = { "*": "#ff5040" }; FOE_NOTES.mondkalb = "Kommt nur bei Blutmond und hat sechs Beine. Rennt weg, wenn du hinterherläufst. Bleib stehen und halte ihm einen Pilz hin.";
VOICES.mondkalb = ["calf", 1];
function calfComes() { calfDue = Infinity; const spot = freeSpot(...feet(), 90, 150); if (!spot) { calfDue = clock + 400; return; } const calf = spawnFoe("mondkalb", ...spot, { level: 0, state: "idle" }); calf.moon = true; sound("calf", calf); hint("mondkalb", "Da steht ein Kalb und leuchtet. Lauf ihm nicht hinterher, sonst rennt es weg.", 5600); }
let lastMoved = 0; STEPS.push(input => { if (input.x || input.y) lastMoved = clock; });
SPECIALS.push((foe, far) => {
  if (foe.type !== "mondkalb") return false; const [hx, hy] = feet(), dx = foe.x - hx, dy = foe.y - hy, long = far || 1, food = CALF_FOOD.find(countItem);
  if (foe.state !== "idle") { foe.state = "idle"; foe.scared = clock + 200; } if (!moonUp()) { foe.alpha -= 0.02; if (foe.alpha <= 0) foe.gone = true; return true; }
  if (foe.fed) { foe.alpha -= foe.fed < clock - 160 ? 0.012 : 0; if (foe.alpha <= 0.05) foe.gone = true; return true; }
  if (clock - lastMoved < 12 && far < 72 && !(foe.scared > clock)) { foe.scared = clock + 80 + Math.random() * 60; sound("calf", foe); }
  if (foe.scared > clock) { const a = Math.atan2(dy, dx) + Math.sin(foe.t / 24 + foe.walk * 0.01) * 0.6; walkFoe(foe, Math.cos(a) * 1.55, Math.sin(a) * 1.4); foe.z = Math.abs(Math.sin(foe.t / 7)) * 5; foe.gallop = true; if (foe.t % 9 === 0) spark(foe.x, foe.y); return true; }
  foe.z = 0; foe.gallop = false; if (clock - lastMoved > 70 && food && far < 190 && far > 20) { walkFoe(foe, -dx / long * 0.55, -dy / long * 0.55); return true; } // neugierig
  if (foe.t % 170 < 46) walkFoe(foe, Math.cos(foe.walk) * 0.35, Math.sin(foe.t / 170 | 0) * 0.35); turnTo(foe, hx); return true;
});
function feedCalf(calf) {
  const food = CALF_FOOD.find(id => slots[selected]?.id === id) ?? CALF_FOOD.find(countItem); if (!food) { toast("Es schnuppert an deiner leeren Hand. Pilze oder Beeren würden helfen.", 2600); return; }
  takeItems(food, 1); calf.fed = clock; sound("eat"); sound("calf", calf); calmMind(100); for (let i = 0; i < 12; i++) spark(calf.x + (Math.random() - 0.5) * 20, calf.y); met.mondkalb = (met.mondkalb ?? 0);
  for (let i = 0; i < 4; i++) cue(20 + i * 12, () => { sound("pop", calf); dropItem("mondsplitter", 1, calf.x + calf.dir * 12, calf.y, { vx: calf.dir * (0.6 + Math.random()), vy: (Math.random() - 0.5) * 1.4 }); });
  announce("Es kaut, hustet vier Splitter aus und sieht dabei recht zufrieden aus.", 4000); inventoryChanged(); save();
}
NEARBY.push((x, y) => {
  const calf = foes.find(foe => foe.type === "mondkalb" && !foe.gone && !foe.fed && !(foe.scared > clock)); if (!calf || heroFrom(calf) > (x === undefined ? 32 : 46) || x !== undefined && (Math.abs(calf.x - x * TILE - 8) > 18 || y * TILE + 8 > calf.y + 10 || y * TILE + 8 < calf.y - 34)) return null;
  return { x: Math.floor(calf.x / TILE), y: Math.floor(calf.y / TILE), left: calf.x / TILE - 1, top: calf.y / TILE - 1.6, wide: 2, high: 1.8, use: () => feedCalf(calf), icon: CALF_FOOD.find(countItem) ?? "hand" };
});

// MONDRUNE: Strahlen vom Himmel, und auf der letzten Stufe Schatten, die für dich kämpfen
function moonHit(foe, level, info) { if (info.type === "moon" || ++rayHits % 5) return; const power = TOOLS[info.id].power * 1.4; moonRay(foe, power, 0); if (level > 1) foes.filter(one => one !== foe && touchable(one) && Math.hypot(one.x - foe.x, one.y - foe.y) < 95).slice(0, 2).forEach((one, i) => moonRay(one, power * 0.7, 6 + i * 6)); }
function moonRay(foe, power, late) { rays.push({ foe, x: foe.x, y: foe.y, t: -late, power }); }
function raiseShadow(foe) { if (shadows.length > 2) shadows.shift(); shadows.push({ type: foe.look ?? foe.type, x: foe.x, y: foe.y, t: 0, walk: 0, dir: foe.dir, cool: 30, power: TOOLS[weaponFor()].power * 0.55 }); sound("ghost", foe); }
STEPS.push(() => {
  updateMoon(); for (const ray of rays) {
    if (++ray.t < 0) continue; if (ray.t < 12 && !ray.foe.gone) { ray.x = ray.foe.x; ray.y = ray.foe.y; } if (ray.t !== 12) continue;
    sound("moonray", ray); rings.push({ x: ray.x, y: ray.y, t: 0, size: 24, life: 14, tint: "255, 176, 128" }); burst(ray.x, ray.y, 4, ["#fff0d8", "#f0906c", "#c8323f"], 9, 1.2);
    for (const foe of foes) if (touchable(foe) && Math.hypot(foe.x - ray.x, foe.y - ray.y) < 14 + foe.r) { const { gone } = foe; hurtFoe(foe, ray.power, 0, 0, { id: weaponFor(), type: "moon" }); if (!gone && foe.gone && runeLevel("mond") > 2 && !foe.boss && !foe.kind.rooted && !foe.own) raiseShadow(foe); }
  } rays = rays.filter(ray => ray.t < 22);
  for (const one of shadows) {
    one.t++; if (one.cool > 0) one.cool--; const prey = foes.filter(foe => touchable(foe) && !foe.fed && foe.type !== "mondkalb" && Math.hypot(foe.x - one.x, foe.y - one.y) < 170).sort((a, b) => Math.hypot(a.x - one.x, a.y - one.y) - Math.hypot(b.x - one.x, b.y - one.y))[0], [hx, hy] = feet();
    const goal = prey ?? { x: hx - 18, y: hy + 6, r: 6 }, dx = goal.x - one.x, dy = goal.y - one.y, far = Math.hypot(dx, dy) || 1; if (far > goal.r + 10) { one.x += dx / far * Math.min(far, 1.5); one.y += dy / far * Math.min(far, 1.5); one.walk++; if (Math.abs(dx) > 2) one.dir = dx > 0 ? 1 : -1; }
    else if (prey && !one.cool) { one.cool = 34; one.bite = clock; sound("bite", one, 0.7); hurtFoe(prey, one.power, dx / far, dy / far, { id: weaponFor(), type: "shadow" }); }
  } if (shadows.length) shadows = shadows.filter(one => one.t < 60 * 14);
});

// Zeichnen
const duskRed = new WeakMap(); let moonFaces = null;
const moonFace = open => { moonFaces ??= [0, 0.25, 0.6, 1].map(one => toImage(paintMoon(one))); return moonFaces[Math.max(0, Math.min(3, Math.round(open * 3)))]; };
const gazeImage = (() => { let image = null; return () => image ??= toImage((() => { const p = new Painter(76, 40, 98); for (let y = 0; y < 40; y++) for (let x = 0; x < 76; x++) { const dx = (x - 37.5) / 37, bow = Math.sqrt(Math.max(0, 1 - dx * dx)) ** 1.5 * 18, dy = y - 19.5, iris = Math.hypot(x - 37.5, dy * 1.35); if (Math.abs(dy) > bow) continue; const edge = bow - Math.abs(dy); p.put(x, y, edge < 1.6 ? "#ff8a68" : iris < 5 ? "#3c0a14" : iris < 15 ? (Math.floor(Math.atan2(dy, x - 37.5) * 7) % 2 ? "#ffb060" : "#e8603c") : iris < 16.6 ? "#64121e" : (x + y) % 2 ? "#c8323f" : "."); } return p.rows; })()); })();
Object.assign(LIGHTS, { blick: makeLight(46, [0, 0, 0], 0.7), blickGlow: makeLight(46, [255, 70, 40], 0.24), strahl: makeLight(40, [0, 0, 0], 0.9), strahlGlow: makeLight(40, [255, 170, 110], 0.3), kalb: makeLight(44, [0, 0, 0], 0.85), kalbGlow: makeLight(44, [200, 215, 255], 0.2) });
SKY_PAINTERS.push(() => { const red = moonShare(); if (red < 0.02) return; ctx.globalCompositeOperation = "multiply"; ctx.fillStyle = `rgb(255, ${255 - 96 * red | 0}, ${255 - 104 * red | 0})`; ctx.fillRect(0, 0, viewW, viewH); ctx.globalCompositeOperation = "source-over"; }); // alles wird rot
function bleedTree(x, y, left, bottom, thin) { // rote Fäden laufen den Stamm hinunter in eine Pfütze
  ctx.globalAlpha = moonRed * (thin ? 0.4 : 1); const big = 3 + Math.floor(random(x, y, 61) * 4); ctx.fillStyle = "#4c0c18"; ctx.fillRect(left + 8 - big, bottom - 2, big * 2 + 1, 2); ctx.fillStyle = "#8c1f2c"; ctx.fillRect(left + 9 - big, bottom - 1, big * 2 - 2, 1);
  for (let i = 0; i < 3; i++) { const at = left + 5 + i * 3 + Math.floor(random(x, y, 62 + i) * 2), top = bottom - 9 - Math.floor(random(x, y, 65 + i) * 10), long = bottom - 2 - top, run = (clock * (0.1 + random(x, y, 68 + i) * 0.12) + random(x, y, 71 + i) * 60) % (long + 14);
    ctx.fillStyle = "#8c1f34"; ctx.fillRect(at, top, 1, Math.min(long, Math.max(2, Math.floor(long * Math.min(1, moonRed * 1.2))))); ctx.fillStyle = "#e8485a"; if (run < long) ctx.fillRect(at, top + Math.floor(run), 1, 2); if (i === 1) { ctx.fillStyle = "#c8323f"; ctx.fillRect(at, top, 1, 2); } }
  ctx.globalAlpha = 1;
}
function mirrorMoon(x, y, left, top) { // der Mond spiegelt sich in jedem Wasser an derselben Stelle des Bildes
  const image = moonFace(moonUp() ? clock % 700 < 14 ? 0 : 1 : 0), mx = Math.round(viewW * 0.5 - MOON_SIZE / 2), my = Math.round(viewH * 0.3 - MOON_SIZE / 2); if (left + 16 < mx || top + 16 < my || left > mx + MOON_SIZE || top > my + MOON_SIZE) return;
  ctx.globalAlpha = moonRed * 0.62; for (let j = 0; j < 16; j += 2) { const wave = Math.round(Math.sin(clock / 22 + (top + j) * 0.35) * 1.6), sy = top + j - my; if (sy < 0 || sy >= MOON_SIZE) continue; const sx = Math.max(0, left - mx + wave), cut = sx - (left - mx + wave), wide = Math.min(16 - cut, MOON_SIZE - sx); if (wide > 0) ctx.drawImage(image, sx, sy, wide, 2, left + cut, top + j, wide, 2); } ctx.globalAlpha = 1;
}
GROUND_PAINTERS.push(() => { if (!gaze || inside) return; const image = gazeImage(), x = Math.round(gaze.x - camera.x), y = Math.round(gaze.y - camera.y), show = Math.min(1, gaze.t / 40, (60 * 12 - gaze.t) / 40), lid = clock % 170 < 8 ? 0.15 : 1; ctx.globalAlpha = show * (gaze.hide ? 0.32 : 0.55 + gaze.seen / 110); const high = Math.max(2, Math.round(image.height * lid)); ctx.drawImage(image, x - (image.width >> 1), y - (high >> 1), image.width, high); ctx.globalAlpha = 1; });
ROW_PAINTERS.push(() => {
  if (gaze && !inside) addLight("blick", gaze.x, gaze.y); for (const foe of foes) if (foe.type === "mondkalb" && !foe.gone) addLight("kalb", foe.x, foe.y - 12);
  for (const ray of rays) if (ray.t > 4) addLight("strahl", ray.x, ray.y);
  for (const one of shadows) inRow(one.y, () => { const { image } = foeImage(one.type, clock - (one.bite ?? -99) < 10 ? "hit" : "walk", Math.floor(one.walk / 8) % 4, false, one.dir < 0), dark = tinted(duskRed, image, "#401830", "source-in"); ctx.globalAlpha = Math.min(0.75, one.t / 40, (60 * 14 - one.t) / 60); ctx.drawImage(dark, Math.round(one.x) - camera.x - (image.width >> 1), Math.round(one.y) - camera.y + 3 - image.height - Math.round(Math.sin(clock / 13) * 1.5 + 2)); ctx.globalAlpha = 1; });
});
OVER_PAINTERS.push(() => {
  if (inside) return;
  if (gaze) { const x = gaze.x - camera.x, y = gaze.y - camera.y, top = viewW / 2 + (x - viewW / 2) * 0.3; ctx.fillStyle = `rgba(255, 90, 60, ${0.05 + gaze.seen / 900})`; ctx.beginPath(); ctx.moveTo(top - 5, 0); ctx.lineTo(top + 5, 0); ctx.lineTo(x + 34, y); ctx.lineTo(x - 34, y); ctx.fill(); }
  for (const { x, y, t } of rays) if (t >= 0) { const px = Math.round(x - camera.x), py = Math.round(y - camera.y), wide = t < 12 ? 1 : t < 16 ? 9 : 5 - (t - 16 >> 1), alpha = t < 12 ? 0.25 + t / 40 : 1 - (t - 12) / 11; ctx.fillStyle = `rgba(240, 110, 90, ${alpha * 0.55})`; ctx.fillRect(px - (wide >> 1) - 1, 0, wide + 2, py); ctx.fillStyle = `rgba(255, 240, 216, ${alpha})`; ctx.fillRect(px - (wide >> 2), 0, Math.max(1, wide >> 1), py); }
  for (const one of shadows) { const px = Math.round(one.x) - camera.x, py = Math.round(one.y) - camera.y; if (clock % 160 > 8) { ctx.fillStyle = "#f0906c"; ctx.fillRect(px + one.dir * 3 - 1, py - 22, 1, 1); ctx.fillRect(px + one.dir * 3 + 2, py - 22, 1, 1); } }
  const t = clock - moon.at; if (!moon.up || t > 470) return; // er geht auf, schaut sich um und zieht sich hinter die Wolken zurück
  const ease = t < 130 ? 1 - (1 - t / 130) ** 3 : t > 380 ? 1 - ((t - 380) / 90) ** 2 : 1, y = Math.round(-MOON_SIZE + ease * (MOON_SIZE + viewH * 0.1)), image = moonFace(t < 150 ? 0 : t < 162 ? 0.3 : t < 174 ? 0.6 : t > 350 ? 0 : t % 90 < 6 ? 0.3 : 1), x = Math.round(viewW / 2 - MOON_SIZE / 2 + (t > 200 && t < 330 ? Math.sin((t - 200) / 21) * 3 : 0));
  ctx.fillStyle = `rgba(255, 60, 40, ${0.1 * ease})`; for (const r of [70, 60, 52]) { ctx.beginPath(); ctx.arc(viewW / 2, y + MOON_SIZE / 2, r, 0, 6.29); ctx.fill(); } ctx.drawImage(image, x, y);
});
Object.assign(SOUNDS, {
  moonrise: [0.8, 0.9, sing("sawtooth", 55, 54, 4.2, 0.4, { cut: 260, attack: 1.4 }), sing("sawtooth", 82, 78, 4, 0.26, { cut: 340, attack: 1.8 }), sing("sine", 220, 208, 3.4, 0.16, { attack: 1.6, vib: [4, 6] }), thump(60, 34, 1.2, 0.7, 2.4)],
  moonset: [0.5, 0.9, sing("sine", 208, 104, 2.4, 0.4, { attack: 0.4 }), sing("triangle", 156, 78, 2.6, 0.3, { attack: 0.5 })],
  gazehum: [0.5, 0.8, sing("sawtooth", 98, 104, 2.2, 0.35, { cut: 420, attack: 0.7, trem: [6, 0.6] }), sing("sine", 523, 554, 2, 0.1, { attack: 0.8, vib: [5, 9] })],
  tick: [0.35, 0.3, sing("triangle", 1480, 1400, 0.05, 0.5), rush(3000, 2600, 0.02, 0.4)],
  moonray: [0.6, 0.5, rush(6200, 900, 0.22, 0.8, { q: 0.8 }), sing("triangle", 1244, 311, 0.3, 0.4), thump(130, 48, 0.24, 0.8)],
  calf: [0.5, 0.45, () => { const base = chance(330, 380); return [sing("sawtooth", base, base * 0.86, 0.55, 0.32, { cut: 1300, attack: 0.05, vib: [9, 14] }), sing("sine", base * 2, base * 1.8, 0.4, 0.14, { attack: 0.06, vib: [9, 20] })]; }],
});
HELP["Unterwegs"].push(["Blutmond", "Wird es hinter den Bäumen rot, hast du noch eine Dreiviertelminute. Dann geht der Blutmond auf und bleibt dreieinhalb Minuten. Alles ist stärker, und manches steht wieder auf. Dafür bekommst du öfter Barren und Mondsplitter. Der rote Fleck am Boden ist sein Blick: Unter Bäumen und in Häusern bist du sicher. Aus Mondsplittern macht der Ritualaltar die Mondrune."],
  ["Mondkalb", "Es hat sechs Beine und kommt nur bei Blutmond. Wer hinterherrennt, sieht es nur von hinten. Bleib mit einem Pilz oder ein paar Beeren in der Tasche stehen, dann kommt es von allein. Tipp es an, wenn es vor dir steht."]);
remember("blutmond", () => ({ ...moon }), data => { moon = Object.assign(freshMoon(), data); moonRed = moon.up ? 1 : 0; gaze = null; shadows = []; rays = []; rayHits = 0; nextGaze = clock + 60 * 12; nextMoonFoe = clock + 60 * 6; calfDue = Infinity; lastMoved = 0; });
