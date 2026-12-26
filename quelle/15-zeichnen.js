// Ein Bild zeichnen: Boden, Stehendes, Nebel, Dunkelheit, Leuchtendes
const DARKNESS = 0.76; // überall gleich düster
let viewW = 160, viewH = 144;
const shade = newCanvas(1, 1), shadeCtx = shade.getContext("2d");
function heroImage(dir = hero.dir) {
  const view = { down: "down", up: "up", left: "side", right: "side" }[dir];
  const lunge = swing && [].concat(SWINGS[swing.type].hit).some(hit => swing.t >= hit - 2 && swing.t < hit + (swing.sword ? 5 : 8)); // Ausfallschritt beim Schlag
  const phase = lunge ? 1 : hero.moving ? Math.floor(hero.walk / 8) % 4 : 0; // stehen, Schritt, stehen, Schritt
  const mirror = view === "side" ? dir === "left" : phase === 3;
  return images[view + (phase % 2 ? "Walk" : "Stand") + (mirror ? "Mirror" : "")];
}
function fenceImage(tile, x, y) {
  if (!tile.fence) {
    const joins = (dx, dy) => tileAt(x + dx, y + dy).object === "fence";
    const mask = joins(0, -1) * 1 + joins(1, 0) * 2 + joins(0, 1) * 4 + joins(-1, 0) * 8;
    tile.fence = "fence" + mask + Math.max(0, Math.floor(random(x, y, 9) * 8) - 5);
  }
  return images[tile.fence];
}
const treeShift = (x, y) => Math.floor(random(x, y, 13) * 7) - 3; // Bäume nicht starr im Raster

// Alles Bewegliche wird nach Kachelzeilen sortiert, damit es richtig vor oder hinter Bäumen steht
const rows = new Map();
function inRow(y, paint) {
  const row = Math.floor(y / TILE);
  if (!rows.has(row)) rows.set(row, []);
  rows.get(row).push([y, paint]);
}
const overRows = new Map(); // kommt nach der ganzen Zeile, zum Beispiel Dächer
function overRow(row, paint) {
  if (!overRows.has(row)) overRows.set(row, []);
  overRows.get(row).push(paint);
}
const lights = [];
const addLight = (kind, x, y) => { lights.push([kind, x, y]); };

function drawHero(x, y) {
  y -= hopOf(swing); // beim Sprungangriff in der Luft
  if (vitals.dead || roll) { // liegt am Boden oder rollt ab
    const image = images[roll ? "sideStand" : "downStand"], turn = vitals.dead ? 1 : Math.floor(roll.t / ROLL_TIME * 4.99) * (roll.x < 0 || (!roll.x && roll.y < 0) ? -1 : 1);
    ctx.save(); ctx.translate(x + 8, y + (vitals.dead ? 11 : 9)); ctx.rotate(turn * Math.PI / 2); ctx.drawImage(image, -8, -8); ctx.restore();
    return;
  }
  const hurt = clock - vitals.hurtAt;
  if (hurt > 6 && hurt < 46 && (clock >> 2) % 2) return; // blinkt, solange ihn nichts mehr treffen kann
  const now = swing ?? (charging() ? { type: "charge", id: swordFor(), t: 0 } : guarding() ? { type: "guard", id: weaponFor(), t: 0 } : null), spin = now && SWINGS[now.type].spin;
  const pose = now && swingPose(now.type, now.t / SWINGS[now.type].time, hero.dir, now.flip);
  const look = !spin ? hero.dir : Math.abs(pose.along[0]) > Math.abs(pose.along[1]) ? pose.along[0] > 0 ? "right" : "left" : pose.along[1] > 0 ? "down" : "up"; // die Figur dreht sich mit
  const tool = () => {
    if (now.id !== "faust" && scytheOut()) return; // die Sense ist gerade unterwegs
    if (now.sword) drawTrail(now, x, y);
    const image = now.id === "faust" ? null : heldImage(now.id, now.type, hero.dir, now.t, now.flip), hx = Math.round(x + pose.hand[0]), hy = Math.round(y + pose.hand[1]);
    for (let n = 3; n < Math.hypot(hx - x - 8, hy - y - 11); n++) { // Arm
      const share = n / Math.hypot(hx - x - 8, hy - y - 11);
      ctx.fillStyle = heroTone("B"); ctx.fillRect(Math.round(x + 7 + (hx - x - 8) * share), Math.round(y + 10 + (hy - y - 11) * share), 2, 2);
    }
    if (image) ctx.drawImage(image, hx - HELD_SIZE / 2, hy - HELD_SIZE / 2);
    ctx.fillStyle = COLORS.k; ctx.fillRect(hx - 2, hy - 1, 4, 2); ctx.fillRect(hx - 1, hy - 2, 2, 4);
    ctx.fillStyle = heroTone("s"); ctx.fillRect(hx - 1, hy - 1, 2, 2);
  };
  if (pose?.behind) tool();
  if (hero.dir === "up") { drawHeldLight(x, y); drawRod(x, y); drawGear(x, y); }
  ctx.drawImage(hurt <= 6 ? whiteOf(heroImage(look)) : heroImage(look), x, y);
  if (hero.dir !== "up") { drawHeldLight(x, y); drawRod(x, y); drawGear(x, y); }
  if (pose && !pose.behind) tool();
  if (guarding()) { // Bogen der Deckung, hell im perfekten Moment
    const [dx, dy] = FACING[hero.dir], fresh = clock - guard.at <= PARRY_TIME, hit = clock - guard.flash < 8;
    ctx.fillStyle = hit ? "#fffbe8" : fresh ? "#ffd866" : "rgba(180, 180, 198, 0.75)";
    for (let a = -1.05; a <= 1.05; a += 0.12) { const base = Math.atan2(dy, dx) + a; ctx.fillRect(Math.round(x + 7.5 + Math.cos(base) * 12), Math.round(y + 9 + Math.sin(base) * 10), hit || fresh ? 2 : 1, hit || fresh ? 2 : 1); }
  }
}
function drawFaller({ image, x, y, away, t }) { // umfallender Baum
  const fall = Math.min(1, t / FALL_TIME), angle = away * fall * fall * (3 - 2 * fall) * 1.45, gone = Math.max(0, (t - FALL_TIME) / 26);
  ctx.save();
  ctx.globalAlpha = 1 - gone;
  const cut = image.height - 11; // unten bleibt der Stumpf stehen
  ctx.translate(Math.round(x - camera.x), Math.round(y - camera.y - 8)); ctx.rotate(angle);
  ctx.drawImage(image, 0, 0, image.width, cut, -(image.width >> 1), -cut, image.width, cut);
  ctx.restore();
}
function drawThing(thing, x, y) { // Aufgestelltes. true = es verdeckt die Figur
  const { frames, light, up, wide = 1 } = THINGS[thing.id], cx = x * TILE + 8 * wide, bottom = (y + 1) * TILE;
  const image = homeImage(thing, x, y) ?? PROPS[thing.id + (frames ? loop(Math.floor(clock / 6) + x * 3 + y, frames) : thing.queue?.length ? "Lit" : "")] ?? PROPS[thing.id];
  if (light && !roofHides(x, y)) addLight(flares(light, x, y), cx, bottom - up);
  const veil = keeperVeil(thing, x, y); if (veil) ctx.globalAlpha = 0.35;
  ctx.drawImage(image, cx - (image.width >> 1) - camera.x, bottom - image.height + 2 - camera.y); ctx.globalAlpha = 1;
  if (thing.queue?.length) addLight("fire", cx, bottom - 6);
  if (thing.id === "ritualaltar") addLight("altar", cx, bottom - 24);
  drawHomeExtra(thing, x, y);
  return veil;
}
const roofHides = (x, y) => rooms.length > 0 && rooms.some(room => room.alpha > 0.5 && room.tiles.has(x + "," + y)); // Licht unter einem Dach sieht man draußen nicht
function drawBrackets({ left, top, wide, high, weak }, color) { // Klammern um das Ziel
  const x = left * TILE - camera.x - 1, y = top * TILE - camera.y - 1, w = wide * TILE + 2, h = high * TILE + 2;
  ctx.fillStyle = weak ? "#c8323f" : color;
  for (const [cx, sx] of [[x, 1], [x + w - 1, -1]]) for (const [cy, sy] of [[y, 1], [y + h - 1, -1]]) {
    ctx.fillRect(sx > 0 ? cx : cx - 3, cy, 4, 1); ctx.fillRect(cx, sy > 0 ? cy : cy - 3, 1, 4);
  }
}
function drawBar(x, y, width, share, color) {
  ctx.fillStyle = "#0b0a12"; ctx.fillRect(x - 1, y - 1, width + 2, 4);
  ctx.fillStyle = color; ctx.fillRect(x, y, Math.max(1, Math.round(width * share)), 2);
}

function draw() {
  const shake = screenShake > 0 ? Math.round(Math.sin(clock * 2.1) * Math.min(2, screenShake / 2)) : 0;
  const heroX = Math.round(hero.x), heroY = Math.round(hero.y);
  const [roomX, roomY] = roomView(heroX + 8 - (viewW >> 1) + Math.round(lookOut.x), heroY + 8 - (viewH >> 1) + Math.round(lookOut.y)), camX = camera.x = roomX + shake, camY = camera.y = roomY;
  lights.length = 0; rows.clear(); overRows.clear();
  const torch = heldLight(), [tipX, tipY] = torchTip();
  if (torch) addLight(torch === "lamp" ? "heldLamp" : torch === "ghost" ? "heldGhost" : flares("heldTorch", 0, 0), Math.round(tipX + heroX + 8) >> 1, Math.round(tipY + heroY + 8) >> 1);
  if (!torch || scarred("katze")) addLight(scarred("katze") ? "heroWide" : "hero", heroX + 8, heroY + 8);
  if (buffed("glow")) addLight("torch", heroX + 8, heroY + 8);
  runeLights();

  // Boden
  const size = CHUNK * TILE;
  for (let cy = Math.floor(camY / size); cy * size < camY + viewH; cy++) for (let cx = Math.floor(camX / size); cx * size < camX + viewW; cx++) {
    const chunk = chunkAt(cx, cy);
    if (!chunk.image) paintGround(chunk);
    ctx.drawImage(chunk.image, cx * size - camX, cy * size - camY);
  }

  for (const room of rooms) { // Dächer
    const left = room.left * TILE - camX, top = room.top * TILE - WALL_HIGH - camY;
    if (room.alpha > 0.02 && left < viewW && top < viewH && left + room.image.width > 0 && top + room.image.height > 0) overRow(room.bottom, () => { ctx.globalAlpha = room.alpha; ctx.drawImage(room.image, left, top); ctx.globalAlpha = 1; });
  }
  if (!sleeping) inRow(heroY + BOX.y + BOX.h - 1, () => {
    if (!seat && !riding) { ctx.fillStyle = COLORS._; ctx.fillRect(heroX - camX + 3, heroY - camY + 14, 10, 2); }
    drawSunk(heroX - camX, heroY - camY); drawWeb(heroX - camX, heroY - camY);
  });
  for (const drop of drops) inRow(drop.y, () => {
    const x = Math.round(drop.x) - camX, y = Math.round(drop.y) - camY, bob = drop.z ? 0 : Math.floor((clock + drop.t) / 24) % 2;
    if (x < -16 || y < -16 || x > viewW + 16 || y > viewH + 16) return;
    ctx.fillStyle = COLORS._; ctx.fillRect(x - 4, y - 1, 8, 2);
    ctx.drawImage(images[drop.id], x - 8, Math.round(y - 14 - bob - drop.z));
  });
  for (const animal of animals) inRow(animal.y, () => drawAnimal(animal));
  for (const shot of shots) inRow(shot.y, () => drawShot(shot));
  for (const foe of foes) if (!foe.gone && Math.abs(foe.x - heroX) < viewW / 2 + 60 && foe.y > camY - 10 && foe.y < camY + viewH + 100) inRow(foe.y + 2, () => drawFoe(foe));
  drawHorrorRows(); drawFernRows(); for (const paint of ROW_PAINTERS) paint();
  for (const bolt of bolts) inRow(bolt.y + 12, () => drawBolt(bolt));
  for (const mark of marks) inRow(mark.y + 4, () => drawEruption(mark));
  for (const fade of fades) inRow(fade.y, () => drawFade(fade));
  for (const faller of fallers) inRow(faller.y - 1, () => drawFaller(faller));

  // Alles Stehende von hinten nach vorne, Bewegliches dazwischen
  const x0 = Math.floor(camX / TILE) - 3, x1 = Math.floor((camX + viewW) / TILE) + 3;
  const y0 = Math.floor(camY / TILE) - 3, y1 = Math.floor((camY + viewH) / TILE) + 4;
  const heroRow = Math.floor((heroY + BOX.y + BOX.h - 1) / TILE), eyes = [], glints = [];
  let covered = false;
  const ruins = visibleRuins(), underCrown = drawGiants(y1);
  for (const ruin of ruins) if (ruin.guard) { const image = ruinImage("sigil", ruin.kind); ctx.drawImage(image, ruin.guard[0] * TILE + 8 - (image.width >> 1) - camX, ruin.guard[1] * TILE + 8 - (image.height >> 1) - camY); }
  if (ruins.length) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const tile = tileAt(x, y); if (tile.part && RUIN_PARTS[tile.part].flat) drawPartFlat(tile, x, y, x * TILE - camX, (y + 1) * TILE - camY); }
  if (floors.size) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { // Dielen
    const { floor, ground } = tileAt(x, y);
    if (!floor) continue;
    ctx.drawImage(partImage("boden", floor, (x * 7 + y * 3) & 3), x * TILE - camX, y * TILE - camY);
    if (ground === "water" && !tileAt(x, y + 1).floor) { ctx.fillStyle = "rgba(8, 6, 16, 0.6)"; ctx.fillRect(x * TILE - camX, (y + 1) * TILE - camY, 16, 2); } // Steg
  }
  drawRugs(x0, y0, x1, y1); if (placed.size) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const { thing } = tileAt(x, y); if (thing?.id === "grube") ctx.drawImage(partImage("grube", thing.wood, 0, thing.full > clock ? "open" : ""), x * TILE - camX, y * TILE - camY); }
  drawScorches(); drawMarks(); for (const paint of GROUND_PAINTERS) paint();
  for (let y = y0; y <= y1; y++) {
    const row = rows.get(y);
    if (row) { if (row.length > 1) row.sort((a, b) => a[0] - b[0]); for (const [, paint] of row) paint(); }
    for (const p of places) if (p.building && p.doorY - 1 === y) {
      const image = images["building" + p.id], left = (p.left + p.plan[0].indexOf("X")) * TILE - 4, top = p.doorY * TILE - image.height + 1;
      ctx.drawImage(image, left - camX, top - camY);
      for (const at of p.building.windows) addLight("lantern", left + 4 + at * TILE + 8, p.doorY * TILE - 12);
    }
    for (const ruin of ruins) if (y >= ruin.top && y <= ruin.bottom) drawRuinRow(ruin, y);
    for (let x = x0; x <= x1; x++) {
      const tile = tileAt(x, y), left = x * TILE - camX, bottom = (y + 1) * TILE - camY;
      if (tile.ground === "water" && !tile.floor) { if (moonRed > 0.1) mirrorMoon(x, y, left, bottom - 16); // wandernde Lichtreflexe
        const t = (clock + Math.floor(random(x, y, 11) * 240)) % 240;
        if (t < 70) { ctx.fillStyle = ZONES[tile.zone].ground.water[4]; ctx.fillRect(left + 3 + (t >> 4), bottom - 4 - Math.floor(random(x, y, 12) * 9), t < 12 || t > 58 ? 2 : 5, 1); }
      }
      const item = tile.item && itemAt(x, y);
      if (item) {
        const bob = Math.floor((clock + x * 13) / 24) % 2;
        ctx.fillStyle = COLORS._; ctx.fillRect(left + 4, bottom - 3, 8, 2);
        const looks = ITEMS[item].lying;
        ctx.drawImage(looks ? looks[Math.floor(random(x, y, 19) * looks.length)] : images[item], left, bottom - 17 - bob);
        if (item === "mushroom") addLight("mushroom", x * TILE + 8, y * TILE + 7);
      }
      const growth = tile.growing ? growthOf(x, y) : -1, hurt = tile.kind || growth > 2 ? damage.get(tile.root ? "" + tile.root : x + "," + y) : null;
      const jolt = hurt && clock - hurt.at < 9 ? (clock >> 1) % 2 ? 1 : -1 : 0; // wackelt nach einem Treffer
      if (growth >= 0) {
        const image = images["growing" + tile.growing][growth];
        drawBent(image, left + 8 - (image.width >> 1) + jolt + (growth > 2 ? treeShift(x, y) : 0), bottom - image.height + 1, growth > 1 ? bendOf(tile, x, y, SWAY[tile.growing] * growth / 6) : 0);
      }
      if (tile.part && !RUIN_PARTS[tile.part].flat) drawPartUp(tile, x, y, left, bottom);
      if (!tile.object || tile.object === "building" || tile.object === "wall" || tile.object === "part" || tile.giant) continue;
      if (tile.thing) { if (THINGS[tile.thing.id].part) drawPart(tile, x, y, left, bottom); else if (drawThing(tile.thing, x, y)) covered = true; continue; }
      if (tile.object === "puppe") { drawDummy(x, y, left, bottom); continue; }
      if (tile.object === "fence") {
        ctx.drawImage(fenceImage(tile, x, y), left, bottom - 23);
        if (!tile.lamp) continue;
      }
      if (tile.object === "gitter") { ctx.drawImage(gitterImage(tile, x, y), left, bottom - 26); continue; }
      if (tile.glow) addLight(tile.glow, x * TILE + 8, y * TILE + 8);
      if (tile.blaze) { const flame = PROPS["ewigfeuer" + loop((clock >> 3) + x * 2 + y, 3)]; ctx.drawImage(flame, left - 2, bottom - 29); continue; }
      if (tile.lamp || tile.object === "lantern") addLight("lantern", x * TILE + 8, y * TILE - 6);
      if (tile.root) { // großer Fels: hängt an der Kachel unten links
        if (tile.root[0] !== x || tile.root[1] !== y) continue;
        const image = PROPS[tile.object], wide = ROCK_SIZE[+tile.kind[4]][0];
        ctx.drawImage(image, left + wide * 8 - (image.width >> 1) + jolt, bottom - image.height + 2);
        continue;
      }
      const isTree = tile.kind in TREES || TALL.has(tile.kind), isOre = tile.stage !== undefined;
      const stage = isOre ? Math.max(tile.stage, Math.floor((hurt?.hurt ?? 0) / HARVEST[tile.kind].hits * 4)) : 0; // Schlag für Schlag fällt der Stein ab
      const bare = gathered.size && gathered.get(x + "," + y) > clock ? PROPS[tile.object + "x"] : null; // abgepflückte Beeren
      const image = bare ?? PROPS[tile.lamp ? "lantern" : isOre ? tile.kind + Math.min(3, stage) + tile.variant : tile.object];
      const shift = (isTree ? treeShift(x, y) : 0) + jolt;
      // Bäume, die die Figur verdecken, werden durchsichtig
      const hides = isTree && y >= heroRow && Math.abs(x * TILE - heroX) < 24 && (y + 1) * TILE - image.height < heroY + 12;
      covered ||= hides;
      ctx.globalAlpha = hides ? 0.35 : 1;
      const sway = SWAY[tile.kind] ?? (tile.object.startsWith("bush") ? SWAY.bush : 0), bend = sway ? bendOf(tile, x, y, sway) : 0;
      drawBent(image, left + 8 - (image.width >> 1) + shift, bottom - image.height + (isOre || tile.kind === "rock0" ? 2 : 1), bend);
      ctx.globalAlpha = 1;
      if (isTree && moonRed > 0.1) bleedTree(x, y, left + shift, bottom, hides);
      if (isOre) glints.push([x, y, tile.kind, stage]); else if (KIND_LIGHT[tile.kind]) addLight(KIND_LIGHT[tile.kind], x * TILE + 8, y * TILE + 5);
      if (tile.kind === "aurgrey" && !tileAt(x, y + 1).object) eyes.push([x, y, shift + Math.round(bend * 0.12), +tile.object[7]]);
    }
    const over = overRows.get(y);
    if (over) for (const paint of over) paint();
  }
  if ((covered || underCrown()) && !sleeping) { // Figur schimmert durch die Baumkronen
    ctx.globalAlpha = 0.6; (riding ? drawRider : drawHero)(heroX - camX, heroY - camY, true); ctx.globalAlpha = 1;
  }
  drawRings(); drawLine();
  for (const p of particles) if (p.ghost) { ctx.globalAlpha = p.life / 34; ctx.drawImage(p.ghost, Math.round(p.x) - 8 - camX, Math.round(p.y) - 14 - camY); ctx.globalAlpha = 1; } // Nachbild
    else if (!p.glow) { ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x) - camX, Math.round(p.y - p.z) - camY, p.size, p.size); }

  if (!inside) { drawWind(); drawRain(); }

  // Nebel zieht langsam über die Welt
  const wrap = v => ((v % FOG) + FOG) % FOG;
  if (heroRoom) ctx.globalAlpha = 0.25 + heroRoom.alpha * 0.75; // drinnen kaum Nebel
  if (!inside || inside.cave) for (let y = -wrap(camY + Math.floor(clock / 14)); y < viewH; y += FOG) for (let x = -wrap(camX - Math.floor(fogDrift)); x < viewW; x += FOG) ctx.drawImage(fog, x, y);
  ctx.globalAlpha = 1; for (const paint of SKY_PAINTERS) paint();

  // Dunkelheit, aus der jede Lichtquelle ein Stück herausnimmt
  shadeCtx.globalCompositeOperation = "copy";
  const red = Math.max(moods.kehr, moonShare()); shadeCtx.fillStyle = `rgba(${9 + 22 * red | 0}, ${9 - 6 * red | 0}, ${24 - 12 * red | 0}, ${Math.min(1, DARKNESS * (1 - moonShare() * 0.2) * (buffed("sight") ? 0.74 : 1) * nightNow())})`;
  shadeCtx.fillRect(0, 0, viewW, viewH);
  shadeCtx.globalCompositeOperation = "destination-out";
  const flicker = Math.sin(clock / 7) + Math.sin(clock / 11) > 1.2 ? 1 : 0;
  const stamp = (surface, image, x, y) => surface.drawImage(image, x - camX - (image.width >> 1), y - camY - (image.width >> 1) + flicker);
  const dark = blackout > clock; // alle Lichter sind aus
  if (!dark) for (const [kind, x, y] of lights) stamp(shadeCtx, LIGHTS[kind], x, y);
  ctx.drawImage(shade, 0, 0);
  ctx.globalCompositeOperation = "lighter";
  if (!dark) for (const [kind, x, y] of lights) if (LIGHTS[kind + "Glow"]) stamp(ctx, LIGHTS[kind + "Glow"], x, y);
  ctx.globalCompositeOperation = "source-over";

  for (const p of particles) if (p.glow) { ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x) - camX, Math.round(p.y - p.z) - camY, p.size, p.size); }

  drawFoeLights(); drawBolts(); drawAnimalLights(); drawBite(); drawGiantEyes(); drawHorrorLights(); drawAim(); for (const paint of OVER_PAINTERS) paint();

  // Augen der Aurgrey-Bäume leuchten durch die Dunkelheit und blinzeln
  ctx.fillStyle = COLORS.g;
  for (const [x, y, shift, variant] of eyes) {
    if ((clock + Math.floor(random(x, y, 9) * 400)) % 400 < 150) continue;
    for (const [ex, up] of AUR_EYES[variant]) ctx.fillRect(x * TILE - camX + 8 + shift + ex, y * TILE - camY + 14 - up, 2, 1);
  }
  for (const [x, y, kind, stage] of glints) { // Erz funkelt im Dunkeln, reines Erz öfter
    const t = (clock + Math.floor(random(x, y, 16) * 200)) % (200 - stage * 35);
    if (t > 22) continue;
    const gx = x * TILE - camX + 3 + Math.floor(random(x, Math.floor(clock / 200), 17) * 10), gy = y * TILE - camY + 1 + Math.floor(random(x, y, 18) * 8), r = t < 6 || t > 16 ? 0 : 1;
    ctx.fillStyle = TONES[kind].M; ctx.fillRect(gx - r, gy, 1 + 2 * r, 1); ctx.fillRect(gx, gy - r, 1, 1 + 2 * r);
  }

  drawDummyText(); drawFloaters(); drawOmen(); drawGuides();

  // Hinweise über der Dunkelheit: Ziel, Fortschritt, Platz zum Aufstellen
  if (building) drawBuildGrid(camX, camY);
  if (placing) {
    const [x, y] = placeSpot(), { image, lift } = placeView(x, y), free = canPlace(x, y);
    ctx.globalAlpha = 0.55 + Math.sin(clock / 9) * 0.15;
    ctx.drawImage(image, x * TILE + 8 - (image.width >> 1) - camX, (y + 1) * TILE - image.height + 2 - lift - camY);
    ctx.globalAlpha = 1;
    drawBrackets({ left: x, top: y, wide: 1, high: 1, weak: !free }, "#7fb458");
  } else if (target && !panel) {
    const state = target.harvest && damage.get(target.key), blink = target.harvest || clock % 60 < 45;
    if (blink) drawBrackets(target, "#ffd866");
    if (state) drawBar(Math.round((target.left + target.wide / 2) * TILE - camX - 9), hero.dir === "up" ? target.top * TILE - camY - 7 : (target.top + target.high) * TILE - camY + 3, 18, 1 - state.hurt / target.hits, "#ffd866");
  }

  const tx = hero.x / TILE, ty = hero.y / TILE;
  const boss = wakeful();
  document.body.classList.toggle("boss", !!boss); $("boss").hidden = !boss;
  if (boss) $("bossBar").style.width = Math.max(0, boss.hp / boss.max * 100) + "%";
  const text = boss?.kind.name ?? placeName(places.find(p => Math.hypot(tx - p.doorX, ty - p.doorY) < 9)?.name ?? ruinAt(Math.round(tx), Math.round(ty), 1)?.plan.name ?? giantLabel(tx, ty) ?? nameHere(tx, ty) ?? ZONES[zoneAt(depth(tx, ty))].name);
  if ($("place").textContent !== text) $("place").textContent = text;
  refreshBag(); showAction(); showStatus();
  if (panel === "figure") drawFigure();
  if (panel === "map") drawMap();
  const away = Math.max(sleepShade(), travelShade()); // schlafen oder durch eine Tür gehen
  if (away) { ctx.fillStyle = `rgba(5, 4, 11, ${away})`; ctx.fillRect(0, 0, viewW, viewH); }
  drawFace();
}

// Füllt den ganzen Bildschirm. Ganzzahlig vergrößert, damit alle Pixel gleich groß und scharf bleiben.
function resize() {
  const dpr = devicePixelRatio || 1, page = document.documentElement;
  const width = Math.max(innerWidth, page.clientWidth) * dpr, height = Math.max(innerHeight, page.clientHeight) * dpr;
  const scale = Math.max(1, Math.round(Math.min(width, height) / 180));
  viewW = Math.ceil(width / scale); viewH = Math.ceil(height / scale);
  canvas.width = shade.width = viewW; canvas.height = shade.height = viewH;
  canvas.style.width = viewW * scale / dpr + "px";
  canvas.style.height = viewH * scale / dpr + "px";
  camera.zoom = scale / dpr; fitWindows(width, height, scale, dpr);
  ctx.imageSmoothingEnabled = false;
  draw();
}
