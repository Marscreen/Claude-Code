// LEBEN: Herzen, Hunger, Ausdauer, Rüstung, Ausweichen, Blocken, Tod. Ein Herz sind 2 Punkte Leben.
const ROLL_TIME = 20, ROLL_COST = 24, PARRY_TIME = 12, FULL_STOMACH = 60 * 60 * 20; // satt bis hungrig: 20 Minuten
const freshVitals = () => ({ once: false, best: 0, tally: { trees: 0, stones: 0, foes: 0 }, life: 12, hearts: 6, hunger: 100, mind: 100, stamina: 100, worn: { head: null, chest: null, feet: null }, heal: 0, deaths: 0, runes: { glut: 0, frost: 0, blut: 0 }, rune: null,
  hurtAt: -999, safe: 0, tired: -999, stun: 0, px: 0, py: 0, dead: 0, cause: "" });
let vitals = freshVitals(), roll = null;
let ghosts = []; // "Dein altes Ich": { x, y, items, worn, sword, level }
const guard = { held: false, at: -99, up: -99, flash: -99 };
const maxLife = () => (vitals.hearts + restHearts()) * 2, maxStamina = () => vitals.hunger < 20 ? 50 : 100;
const armorShare = () => 1 - (1 - Object.values(vitals.worn).reduce((sum, id) => sum + (ITEMS[id]?.armor ?? 0), 0)) * (scarred("haut") ? 0.88 : 1);

function healHero(amount) {
  if (vitals.dead || vitals.life >= maxLife()) return;
  vitals.life = Math.min(maxLife(), vitals.life + amount);
  for (let i = 0; i < 3 + amount * 2; i++) particles.push({ x: hero.x + 2 + Math.random() * 12, y: hero.y + 14, z: 2 + Math.random() * 8, vx: 0, vy: 0, vz: 0.35 + Math.random() * 0.3, fall: 0, life: 26, color: i % 2 ? "#f07078" : "#ffc0b0", size: 1, glow: true });
}
function newHeart() { // ein Hüterherz macht dauerhaft stärker
  if (vitals.hearts < 15) vitals.hearts++;
  vitals.life = maxLife(); sound("heart"); announce("Du hast jetzt ein Herz mehr.", 4200); save();
}
// Der Angreifer steht bei (fx, fy). Ergebnis: "safe" (ausgewichen), "parry", "block" oder "hit"
function hurtHero(power, fx, fy, { push = 2.6, pierce = false, cause = "Unklar", stun = 0 } = {}) {
  if (vitals.dead || clock < vitals.safe) return "safe";
  const [x, y] = feet(), dx = x - fx, dy = y - fy, distance = Math.hypot(dx, dy) || 1, [ax, ay] = FACING[hero.dir];
  if (guarding() && !pierce && (-dx * ax - dy * ay) / distance > -0.3) {
    const sx = x + ax * 9, sy = y + ay * 8;
    guard.flash = clock;
    if (clock - guard.at <= PARRY_TIME) { // im richtigen Moment
      for (let i = 0; i < 14; i++) { const a = i * 0.45; particles.push({ x: sx, y: sy, z: 6, vx: Math.cos(a) * 2, vy: Math.sin(a) * 1.4, vz: 0, fall: 0, life: 12, color: i % 2 ? "#ffd866" : "#fffbe8", size: 1, glow: true }); }
      vitals.stamina = Math.min(maxStamina(), vitals.stamina + 15); vitals.safe = clock + 14; freeze = 5; shakeScreen(2); sound("parry");
      return "parry";
    }
    vitals.stamina -= 8 + Math.min(power, 9) * 5; vitals.tired = clock; vitals.px += dx / distance * push * 0.6; vitals.py += dy / distance * push * 0.6;
    for (let i = 0; i < 5; i++) spark(sx, sy, 6);
    sound("block"); vitals.safe = clock + 8;
    if (vitals.stamina > 0) return "block";
    vitals.stamina = 0; vitals.stun = 46; guard.held = false; toast("Deckung gebrochen!", 1100); // zu erschöpft: die Deckung bricht
    return "block";
  }
  vitals.life -= power * (1 - armorShare());
  Object.assign(vitals, { hurtAt: clock, safe: clock + 46, cause, stun: Math.max(vitals.stun, stun), px: vitals.px + dx / distance * push, py: vitals.py + dy / distance * push });
  burst(x, y, 9, ["#c8323f", "#8c1f34", "#f07078"], 8, 1); shakeScreen(4); freeze = Math.max(freeze, 4); sound("hurt"); if (aim) aim.t = Math.min(aim.t, 0); // die Sehne rutscht dir aus den Fingern
  $("pain").classList.remove("show"); void $("pain").offsetWidth; $("pain").classList.add("show");
  if (panel) closePanel();
  if (vitals.life <= 0.01) die();
  return "hit";
}

// Blocken: gedrückt halten. Direkt vor dem Treffer gedrückt, taumelt der Gegner.
const guarding = () => guard.held && !swing && !roll && !vitals.stun && !vitals.dead;
function pressGuard() {
  if (vitals.dead || panel) return;
  if (swing?.sword) { swing = null; sword.queue = []; } // die Deckung geht vor
  guard.held = true; guard.at = clock - guard.up > 16 ? clock : -99; // wer nur hämmert, bekommt keinen perfekten Moment
}
function releaseGuard() { if (guard.held) guard.up = clock; guard.held = false; }
const nearFoe = range => { const [x, y] = feet(); return foes.filter(foe => !foe.gone && !foe.hidden && foe.state !== "still" && Math.hypot(foe.x - x, foe.y - y) < range).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; };

// Ausweichen: schnell über den Bildschirm wischen. Während der Rolle trifft nichts.
function startRoll(x, y) {
  if (hopping) return false; if (sailing) return rowHard(x, y); if (riding) return leapNag(x, y);
  if (roll || vitals.dead || vitals.stun || panel || building || (!x && !y) || wriggle()) return false;
  const cost = ROLL_COST * (scarred("rolle") ? 0.7 : 1); if (vitals.stamina < cost) { vitals.tired = clock; toast("Erst mal Luft holen.", 700); return false; }
  const n = Math.hypot(x, y);
  shakeOffWeb(); roll = { t: 0, x: x / n, y: y / n }; swing = null; sword.queue = []; sword.since = 0; action.held = false;
  hero.dir = Math.abs(x) >= Math.abs(y) ? x > 0 ? "right" : "left" : y > 0 ? "down" : "up";
  vitals.stamina -= cost * (buffed("breath") ? 0.5 : 1); vitals.tired = clock; vitals.safe = Math.max(vitals.safe, clock + (scarred("rolle") ? 20 : 15));
  burst(hero.x + 8, hero.y + 14, 1, ["#988068", "#6c584a"], 6, 0.7); sound("roll");
  return true;
}
function updateRoll() {
  const speed = (scarred("rolle") ? 5.3 : 4.3) * (1 - roll.t / ROLL_TIME * 0.75);
  if (roll.x) moveAxis("x", roll.x * speed, !roll.y);
  if (roll.y) moveAxis("y", roll.y * speed, !roll.x);
  pickUp();
  if (++roll.t >= ROLL_TIME) roll = null;
}

function updateLife() {
  if (vitals.dead) return;
  if (vitals.px || vitals.py) { // Rückstoß
    if (vitals.px) moveAxis("x", Math.max(-6, Math.min(6, vitals.px)), false);
    if (vitals.py) moveAxis("y", Math.max(-6, Math.min(6, vitals.py)), false);
    vitals.px *= 0.78; vitals.py *= 0.78;
    if (Math.hypot(vitals.px, vitals.py) < 0.15) vitals.px = vitals.py = 0;
  }
  if (vitals.stun > 0) vitals.stun--;
  if (clock - vitals.tired > 34) vitals.stamina = Math.min(maxStamina(), vitals.stamina + (guarding() ? 0.18 : 0.62) * (buffed("breath") ? 1.5 : 1) * (buffed("rested") ? 1.3 : 1) * (scarred("atem") ? 1.5 : 1));
  vitals.hunger = Math.max(0, vitals.hunger - 100 / FULL_STOMACH);
  const calm = clock - vitals.hurtAt;
  if (vitals.heal > 0 && calm > 90 && clock % 22 === 0) { vitals.heal--; healHero(1); if (vitals.life >= maxLife()) vitals.heal = 0; }
  if (vitals.hunger > 30 && calm > 480 && clock % (vitals.hunger > 75 ? 300 : 480) === 0 && vitals.life < maxLife()) { vitals.life = Math.min(maxLife(), vitals.life + 0.5); vitals.hunger -= 0.7; }
  if (vitals.hunger <= 0 && clock % 540 === 0 && vitals.life > 2) { vitals.life = Math.max(2, vitals.life - 1); vitals.hurtAt = clock; sound("stomach"); announce("Du hast solchen Hunger, dass es wehtut. Iss was!", 2400); }
  if (vitals.hunger < 40) hint("hunger", "Du kriegst Hunger. Beeren pflückst du von den Büschen, und Pilze stehen auch überall.", 5000);
  if (guarding()) { const foe = nearFoe(90); if (foe) faceTo(foe.x, foe.y); }
}

// Essen, Verbände, Rüstung: gewählten Platz noch einmal antippen
function useSlot(i) { // true, wenn der Gegenstand etwas bewirkt
  const slot = slots[i], item = ITEMS[slot?.id];
  if (!item || vitals.dead) return false;
  if (item.use) { item.use(i); return true; }
  if (item.wear) { wear(i); return true; }
  if (item.tool && inventoryOpen()) { wielded[item.tool] = slot.id; toast(`In der Hand: ${item.name}`, 1100); sound("slot"); showSword(); save(); return true; } // Waffe oder Werkzeug auswählen
  if (!item.eat) return false;
  const { hunger = 0, life = 0, heal = 0, buff, mind = 0, food = !heal } = item.eat;
  if (!food && vitals.life >= maxLife()) { toast("Dir fehlt doch gar nichts.", 900); return true; }
  if (food && vitals.hunger > 97 && !buff && !(heal && vitals.life < maxLife()) && !(mind && vitals.mind < 90)) { toast("Du bist pappsatt.", 900); return true; }
  const table = food && hunger > 0 && atTable(); useUp(i); vitals.hunger = Math.min(100, vitals.hunger + hunger * (table ? 1.25 : 1)); if (table) hint("tischessen", "Am Tisch gegessen wird man satter.", 2800); vitals.heal = Math.max(vitals.heal, heal); calmMind(mind);
  if (life > 0) healHero(life); else if (life < 0 && vitals.life > 1.5) { vitals.life = Math.max(1, vitals.life + life); $("pain").classList.remove("show"); void $("pain").offsetWidth; $("pain").classList.add("show"); }
  item.eat.then?.();
  if (buff) (vitals.buffs ??= {})[buff] = clock + BUFF_TIME;
  toast(!food ? "Verband sitzt." : buff ? BUFFS[buff].words : life < 0 ? `${item.name}. Davon wird dir schlecht.` : `${item.name} gegessen.`, 1100);
  burst(hero.x + 8, hero.y + 11, 3, !food ? ["#f0ece0", "#c8323f"] : ["#8c1f34", "#c8323f", "#b8a888"], 5, 0.5); sound(food ? "eat" : "bandage"); inventoryChanged();
  return true;
}
function wear(i) { // Rüstung anlegen, die alte kommt an ihren Platz
  const { id } = slots[i], { wear: place, name } = ITEMS[id], old = vitals.worn[place];
  vitals.worn[place] = id; slots[i] = old ? { id: old, count: 1 } : null;
  toast(name + " angelegt", 1100); sound("wear"); dressHero(); inventoryChanged();
}
function takeOff(place) {
  const id = vitals.worn[place];
  if (!id || !hasRoom(id)) { if (id) toast("Rucksack ist voll"); return; }
  vitals.worn[place] = null; addItem(id); dressHero(); sound("wear"); inventoryChanged();
}

// Tod: Alles, was du bei dir hattest, trägt jetzt dein altes Ich
function homeSpot() { return bedSpot() ?? [(halls[0].left + 1) * TILE, (halls[0].top + 3) * TILE]; } // hier wacht man auf: neben dem eigenen Bett, sonst in der Hütte
function die() {
  if (lastGasp()) return;
  const [x, y] = inside && !inside.cave ? outsideOf(inside.left, inside.top).map((n, i) => n * TILE + (i ? 14 : 8)) : sailing || hopping ? dryLand().map((n, i) => n + (i ? 14 : 8)) : feet(), belt = scarred("naht") ? slots.slice(0, HOTBAR) : [], items = [...slots.slice(belt.length), ...Object.values(vitals.worn).map(id => id && { id, count: 1 })].filter(Boolean), blade = swordFor();
  Object.assign(vitals, { life: 0, dead: clock, heal: 0, stun: 0, px: 0, py: 0, buffs: {} }); vitals.deaths++;
  if (items.length) ghosts.push({ x, y, items, worn: { ...vitals.worn }, sword: blade, level: TOOLS[blade]?.level ?? 0 });
  if (ghosts.length > 3) ghosts.shift(); // das älteste verblasst
  slots = Array.from({ length: SLOTS }, (_, i) => belt[i] ?? null); vitals.worn = { head: null, chest: null, feet: null }; wielded = {}; torchLeft = BURN_TIME.fackel;
  releaseStick(); releaseAction(); sword.since = 0; sword.queue = []; swing = roll = aim = hand = null; guard.held = false;
  stopPlacing(); stopBuilding(); closePanel(); dressHero(); inventoryChanged(); unread = unread.filter(one => one.keep); shakeScreen(9); sound("death");
  showDeath(items.length > 0); writeSave();
}
const inWords = ticks => { const minutes = Math.max(1, Math.round(ticks / MINUTE)), hours = Math.floor(minutes / 60), rest = minutes % 60, one = (n, single, more) => n === 1 ? `eine ${single}` : `${n} ${more}`; return [hours && one(hours, "Stunde", "Stunden"), rest && one(rest, "Minute", "Minuten")].filter(Boolean).join(" und "); };
function showDeath(lost) { // lost = du hattest etwas dabei
  const { once, cause, dead, tally: { trees, stones, foes: slainFoes } } = vitals, longest = vitals.best; if (once) vitals.best = Math.max(longest, dead);
  const did = [`${inWords(dead)} durchgehalten`, trees && `${trees} ${trees > 1 ? "Bäume" : "Baum"} gefällt`, stones && `${stones} Felsen zerschlagen`, slainFoes && `${slainFoes} Monster erschlagen`].filter(Boolean);
  $("deathTitle").textContent = once ? "Das war's" : "Du bist gestorben"; $("deathCause").textContent = `Todesursache: ${cause}`;
  $("deathText").textContent = once ? `Du hattest nur ein Leben, und das ist jetzt vorbei. Du hast ${did.length > 1 ? did.slice(0, -1).join(", ") + " und " + did.at(-1) : did[0]}.${longest > dead ? ` Dein längstes Leben: ${inWords(longest)}.` : longest ? " Das ist dein Rekord." : ""}` : lost ? "Dein altes Ich läuft jetzt da draußen mit deinen Sachen herum. Hol sie dir zurück!" : "Du hattest nichts dabei, also ist auch nichts weg.";
  $("wake").textContent = once ? "Noch ein Leben" : "Aufwachen"; $("wakeEasy").hidden = !once; $("death").hidden = false; $("wake").disabled = $("wakeEasy").disabled = true;
  setTimeout(() => { $("wake").disabled = $("wakeEasy").disabled = false; }, 1500);
}
function respawn() {
  if (!vitals.dead) return; leaveBoat(); getOff(true); hopping = null;
  [hero.x, hero.y] = homeSpot(); hero.dir = "down"; hero.walk = 0;
  Object.assign(vitals, { life: maxLife(), hunger: Math.max(60, vitals.hunger), mind: Math.max(70, vitals.mind), stamina: 100, dead: 0, safe: clock + 120, hurtAt: -999, tired: -999 });
  settle(); clearFoes(); leftBehind.clear(); travel = pound = null; calmHorror(); showDread(); horror.nextStalk = Math.max(horror.nextStalk, clock + MINUTE * 2.5); freeHero(); $("death").hidden = true; writeSave();
  announce(ghosts.length ? "Das blaue Licht am Bildschirmrand zeigt dir, wo dein altes Ich mit deinen Sachen ist." : bed ? "Du wachst in deinem Bett auf." : "Du wachst in deiner Hütte auf. Jemand hat dich hergetragen und zugedeckt.", 5200);
}
$("wake").addEventListener("click", () => vitals.once ? freshStart(true) : respawn()); $("wakeEasy").addEventListener("click", () => freshStart());

// Anzeige oben links: Herzen, Hunger, Ausdauer. Wird nur neu gemalt, wenn sich etwas ändert.
const HEART_ART = [".kk.kk.", "k77k88k", "k78888k", "k88888k", ".k888k.", "..k8k..", "...k..."], LAST_HEART = [".kk.kk.", "k77k88k", "k78888k", "k8k8k8k", ".k888k.", "..k8k..", "...k..."], NO_HEART = [".kk.kk.", "kWWkWWk", "kWWWWWk", "kWWWWWk", ".kWWWk.", "..kWk..", "...k..."];
const MEAT_ART = ["...kkk.", "..kttTk", "..ktTTk", "..kkTk.", ".kek...", "kek....", ".k....."], EYE_ART = [".......", "..kkk..", ".kwwwk.", "kwuuuwk", "kwukuwk", ".kwwwk.", "..kkk.."], BOLT_ART = ["...kk..", "..kjk..", ".kjlk..", "kjjjjk.", ".kkjlk.", "..kjk..", "..kk..."];
const statusArt = Object.fromEntries(Object.entries({ heart: HEART_ART, last: LAST_HEART, none: NO_HEART, meat: MEAT_ART, bolt: BOLT_ART, eye: EYE_ART }).map(([id, rows]) => [id, toImage(rows)])); statusArt.spare = toImage(HEART_ART, { colors: { ...COLORS, 7: "#ffe8b8", 8: "#e8a040" } });
const SHIELD_ART = ["kkkkkkk", "kJJkqqk", "kJJkqqk", "kkkkkkk", "kqqkQQk", ".kqkQk.", "..kkk.."], SAND_ART = [".kkkkk.", ".kwwwk.", "..k*k..", "...k...", "..k*k..", ".k***k.", ".kkkkk."]; // Sanduhr, der Sand hat die Farbe der Wirkung
const statusIcons = new Map();
function statusIcon(id) { if (!statusIcons.has(id)) statusIcons.set(id, (statusArt[id] ?? (id === "shield" ? toImage(SHIELD_ART) : toImage(SAND_ART, { colors: { ...COLORS, "*": BUFFS[id].color } }))).toDataURL()); return statusIcons.get(id); }
let statusShown = "";
function showStatus() {
  const { life, hunger, stamina, mind } = vitals, hearts = vitals.hearts + restHearts(), low = clock - vitals.tired < 12 && stamina < ROLL_COST;
  const found = cryptStatus(), key = [found?.keys, found?.big, vitals.once, Math.round(life * 3.5), hearts, Math.round(hunger / 3), Math.round(stamina / 3), Math.round(mind / 3), mind < 25 && clock % 40 < 20, low, camera.zoom, ...Object.keys(BUFFS).map(id => buffed(id) ? Math.min(9, Math.ceil((vitals.buffs[id] - clock) / BUFF_TIME * 9)) : 0)].join();
  if (key === statusShown) return;
  statusShown = key;
  const sheet = $("status"), rows = Math.ceil(hearts / 6), c = sheet.getContext("2d");
  sheet.width = 43; sheet.height = rows * 8 + 32 + (found ? 14 : 0); sheet.style.width = 43 * camera.zoom + "px"; sheet.style.height = sheet.height * camera.zoom + "px"; document.body.style.setProperty("--status", (sheet.height - 8) * camera.zoom + "px");
  for (let i = 0; i < hearts; i++) {
    const x = i % 6 * 7, y = (i / 6 | 0) * 8, share = Math.max(0, Math.min(1, life / 2 - i)), wide = share >= 1 ? 7 : share > 0 ? Math.max(2, Math.round(1 + share * 5)) : 0;
    c.drawImage(statusArt.none, x, y); if (wide) c.drawImage(i >= vitals.hearts ? statusArt.spare : vitals.once ? statusArt.last : statusArt.heart, 0, 0, wide, 7, x, y, wide, 7); // geliehene Herzen sind heller
  }
  const bar = (y, art, share, color, back = "#2a2534") => { c.drawImage(statusArt[art], 1, y - 2); c.fillStyle = "#0b0a12"; c.fillRect(9, y - 1, 34, 5); c.fillStyle = back; c.fillRect(10, y, 32, 3); c.fillStyle = color; c.fillRect(10, y, Math.round(32 * share), 3); };
  bar(rows * 8 + 2, "meat", hunger / 100, hunger < 20 ? "#c8323f" : "#d8944c");
  bar(rows * 8 + 10, "bolt", stamina / 100, "#7fb458", low ? "#8c1f34" : "#2a2534");
  bar(rows * 8 + 18, "eye", mind / 100, "#a884d8", mind < 25 && clock % 40 < 20 ? "#5a2a6c" : "#2a2534");
  Object.entries(BUFFS).filter(([id]) => buffed(id)).forEach(([id, { color }], i) => { // was gerade noch wirkt
    const share = Math.min(9, Math.ceil((vitals.buffs[id] - clock) / BUFF_TIME * 9));
    c.fillStyle = "#0b0a12"; c.fillRect(i * 14, rows * 8 + 25, 13, 5); c.fillStyle = color; c.fillRect(i * 14 + 1, rows * 8 + 26, 1 + share, 3);
  });
  if (found) { let x = 0; if (found.big) { c.drawImage(cryptIcon("kopf"), 0, rows * 8 + 30); x = 17; } if (found.keys) { c.drawImage(cryptIcon("klein"), x, rows * 8 + 30); for (let i = 1; i < found.keys; i++) c.drawImage(cryptIcon("klein"), x + i * 9, rows * 8 + 30); } } // Schlüssel gelten nur im Verlies
  $("pain").classList.toggle("low", life > 0 && life <= 3);
}
function drawGuides() { // blaues Licht am Rand zeigt zum alten Ich, goldenes zum Ziel
  if (dream) return; // im Traum führt kein Weg nach Hause
  drawQuestGuide();
  for (const ghost of ghosts) {
    const [x, y] = guideTo(ghost.x, ghost.y);
    const dx = x - hero.x - 8, dy = y - hero.y - 11, far = Math.hypot(dx, dy);
    if (Math.abs(dx) < viewW / 2 && Math.abs(dy) < viewH / 2) continue;
    const scale = Math.min((viewW / 2 - 9) / Math.abs(dx || 1), (viewH / 2 - 44) / Math.abs(dy || 1)), px = viewW / 2 + dx * scale, py = viewH / 2 + dy * scale;
    for (let i = 0; i < 5; i++) { const lift = (clock / 5 + i * 3) % 14; ctx.fillStyle = i % 2 ? "#a8c0e4" : "#5c80c8"; ctx.globalAlpha = 1 - lift / 16; ctx.fillRect(Math.round(px + Math.sin(clock / 9 + i * 2) * 2), Math.round(py - lift), 2, 2); }
    ctx.globalAlpha = 1; ctx.fillStyle = "#f4f9ff"; ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
    writeText(Math.round(far / TILE) + "", px + 1, py + 4, "#a8c0e4");
  }
}
