// TIERE: schwarze Hühner und der Hund Asche
const BEASTS = { huhn: "Schwarzes Huhn", hund: "Asche" };
const EGG_TIME = 60 * 60 * 5, BROOD_TIME = 60 * 60 * 3, GROW_UP = 60 * 60 * 6, MAX_HENS = 12;
const HEN_FOOD = ["samen", "zahnmais", "beere", "kolben"], DOG_FOOD = ["knochen", "fleisch", "braten", "bratfisch", ...Object.keys(FISH)];
let animals = []; // { type, x, y, hx, hy (Zuhause), tame, stay, laid, brood, young }
const trail = []; // die letzten Schritte der Figur, ihnen folgt der Hund
const packAnimal = ({ type, x, y, hx, hy, tame, stay, laid, brood, young }) => ({ type, x: Math.round(x), y: Math.round(y), hx: Math.round(hx), hy: Math.round(hy), tame, stay, laid, brood, young });
const wakeAnimal = data => ({ ...data, dir: 1, pose: data.type === "hund" ? "sit" : "stand", t: 0, walk: 0, cool: 0, stuck: 0, warn: 0, plan: "stand", wait: 40 });
function addBeast(type, x, y, extra = {}) { const animal = wakeAnimal({ type, x, y, hx: x, hy: y, tame: false, stay: false, laid: clock, ...extra }); animals.push(animal); return animal; }
function openTile(x, y) { // nächste freie Kachel rund um eine Stelle
  for (let r = 0; r < 14; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.max(Math.abs(i), Math.abs(j)) === r && !isSolid(x + i, y + j) && tileAt(x + i, y + j).object === null) return [(x + i) * TILE + 8, (y + j) * TILE + 11];
  return [x * TILE + 8, y * TILE + 11];
}
function seedAnimals() { // drei Hühner bei der Hütte, vier an der Scheune, der Hund wartet am Weg zum Steinbruch
  animals = []; trail.length = 0;
  const [home, , barn] = places, { a, b } = roads.at(-1);
  for (const [dx, dy] of [[-4, 4], [4, 3], [5, 6]]) addBeast("huhn", ...openTile(home.doorX + dx, home.doorY + dy));
  for (const [dx, dy] of [[-5, 3], [-3, 5], [4, 4], [2, 6]]) addBeast("huhn", ...openTile(barn.doorX + dx, barn.doorY + dy));
  addBeast("hund", ...openTile(Math.round((a.x + b.x) / 2) + 2, Math.round((a.y + b.y) / 2)));
}
const theDog = () => animals.find(animal => animal.type === "hund");

function beastSolid(x, y, animal) { // Türen gehen für Hühner nur auf, wenn du davor stehst
  const tile = tileAt(x, y), id = tile.thing?.id;
  if (id === "tuer") return animal.type !== "hund" && !(animal.following && doorOpen(x, y));
  return isSolid(x, y) || id === "barrikade";
}
function beastBlocked(animal, x, y) { for (const dx of [-4, 4]) for (const dy of [-3, 2]) if (beastSolid(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE), animal)) return true; return false; }
function stepBeast(animal, dx, dy) { // true, wenn es voranging
  const inside = beastBlocked(animal, animal.x, animal.y), { x, y } = animal;
  if (inside || !beastBlocked(animal, x + dx, y)) animal.x += dx;
  if (inside || !beastBlocked(animal, animal.x, y + dy)) animal.y += dy;
  if (Math.abs(dx) > 0.12) animal.dir = dx > 0 ? 1 : -1;
  const moved = Math.hypot(animal.x - x, animal.y - y);
  animal.walk += moved; animal.stuck = moved > 0.1 ? 0 : animal.stuck + 1;
  return moved > 0.1;
}
function goTo(animal, x, y, speed) { const dx = x - animal.x, dy = y - animal.y, far = Math.hypot(dx, dy) || 1; return stepBeast(animal, dx / far * Math.min(speed, far), dy / far * Math.min(speed, far)); }
function clearFor(animal, x, y) { // gerade Strecke frei?
  const steps = Math.ceil(Math.hypot(x - animal.x, y - animal.y) / 6);
  for (let n = 1; n <= steps; n++) if (beastBlocked(animal, animal.x + (x - animal.x) * n / steps, animal.y + (y - animal.y) * n / steps)) return false;
  return true;
}
const love = ({ x, y }) => { for (let i = 0; i < 5; i++) particles.push({ x: x - 5 + Math.random() * 10, y, z: 10 + Math.random() * 6, vx: 0, vy: 0, vz: 0.3 + Math.random() * 0.2, fall: 0, life: 30, color: i % 2 ? "#f07078" : "#c8323f", size: 2, glow: true }); };

function updateAnimals() {
  const [hx, hy] = feet();
  if (clock % 8 === 0 && (!trail.length || Math.hypot(trail.at(-1)[0] - hx, trail.at(-1)[1] - hy) > 7)) { trail.push([hx, hy]); if (trail.length > 70) trail.shift(); }
  for (const animal of animals) {
    animal.t++; if (animal.cool > 0) animal.cool--;
    const far = Math.hypot(hx - animal.x, hy - animal.y);
    if (animal.type === "hund") updateDog(animal, hx, hy, far);
    else if (far < 420) updateHen(animal, hx, hy, far);
  }
}
function updateHen(hen, hx, hy, far) {
  const small = hen.young && clock - hen.young < GROW_UP;
  hen.following = HEN_FOOD.includes(slots[selected]?.id) && far < 116 && !vitals.dead;
  if (hen.following) {
    hen.hx = hen.x; hen.hy = hen.y;
    if (far > 26) { goTo(hen, hx, hy, 0.86); hen.pose = Math.floor(hen.walk / 5) % 2 ? "walk" : "stand"; } else { hen.pose = Math.floor((clock + hen.hx) / 16) % 3 ? "stand" : "peck"; hen.dir = hx > hen.x ? 1 : -1; }
    return;
  }
  if (!hen.tame && far < 36 && hero.moving) { stepBeast(hen, (hen.x - hx) / far * 1.3, (hen.y - hy) / far * 1.3); hen.pose = Math.floor(hen.walk / 5) % 2 ? "walk" : "stand"; hen.plan = "stand"; hen.t = 0; return; }
  if (hen.stare > clock) { hen.pose = "stare"; return; } // etwas hat sie erschreckt
  if (hen.t > hen.wait) {
    const back = Math.hypot(hen.hx - hen.x, hen.hy - hen.y) > (hen.tame ? 46 : 70), roll = Math.random();
    hen.t = 0; hen.wait = 50 + Math.random() * 130; hen.plan = back || roll < 0.36 ? "walk" : roll < 0.66 ? "peck" : roll < 0.9 ? "stand" : roll < 0.96 ? "sit" : "stare";
    const angle = back ? Math.atan2(hen.hy - hen.y, hen.hx - hen.x) : Math.random() * 6.28; hen.wx = Math.cos(angle) * 0.42; hen.wy = Math.sin(angle) * 0.42;
  }
  if (hen.plan === "walk") { if (!stepBeast(hen, hen.wx, hen.wy)) hen.t = hen.wait; hen.pose = Math.floor(hen.walk / 4) % 2 ? "walk" : "stand"; }
  else if (hen.plan === "peck") hen.pose = Math.floor(hen.t / 9) % 3 ? "peck" : "stand"; else hen.pose = hen.plan;
  if (hen.brood && clock > hen.brood) { // aus dem Zahnmais ist etwas geschlüpft
    hen.brood = 0;
    if (animals.filter(one => one.type === "huhn").length < MAX_HENS) { const chick = addBeast("huhn", hen.x + 6, hen.y + 1, { tame: true, young: clock }); love(chick); announce("Ein Küken ist geschlüpft. Zähne hat es auch schon.", 2600); save(); }
  }
  if (hen.tame && !small && clock - hen.laid > EGG_TIME) {
    hen.laid = clock;
    if (drops.filter(drop => drop.id === "ei" && Math.hypot(drop.x - hen.x, drop.y - hen.y) < 90).reduce((sum, drop) => sum + drop.count, 0) < 4) { dropItem("ei", 1, hen.x, hen.y + 2); sound("cluck", hen, 1.3); }
  }
}

// Der Hund folgt dir, warnt vor allem, was sich versteckt, und beißt ein wenig zu
function updateDog(dog, hx, hy, far) {
  if (!dog.tame) { dog.pose = "sit"; if (far < 170) { dog.dir = hx > dog.x ? 1 : -1; if (far < 60) hint("dog", "Da sitzt ein schwarzer Hund und wartet. Vielleicht hast du was zu fressen für ihn.", 4200); } return; }
  if (vitals.dead) { dog.pose = "lie"; return; }
  if (clock % 20 === 0 && far < 260) sniff(dog, hx, hy);
  if (dog.warn > clock) { dog.pose = "growl"; dog.dir = dog.look > dog.x ? 1 : -1; dog.idle = 0; return; }
  if (dog.digging) { // hat etwas gewittert und gräbt es aus
    dog.pose = Math.floor(clock / 7) % 2 ? "growl" : "stand"; if (clock % 9 === 0) burst(dog.x + dog.dir * 9, dog.y, 1, ["#6c584a", "#45384a", "#988068"], 3, 0.8);
    if (clock > dog.digging) { dog.digging = 0; const zone = zoneAt(depth(dog.x / TILE, dog.y / TILE)), id = pickWeighted([["samen", 4], ["erz", 4], ["kohle", 3], ["fetzen", 3], ["barren", 1]]); dropItem(HERE[id]?.[zone] ?? id, id === "barren" ? 1 : 1 + Math.round(Math.random()), dog.x + dog.dir * 8, dog.y); announce("Asche hat was ausgebuddelt.", 1800); }
    return;
  }
  const prey = dog.stay ? null : foes.find(foe => !foe.gone && !foe.phantom && !foe.hidden && !["still", "sleep", "rise"].includes(foe.state) && Math.hypot(foe.x - dog.x, foe.y - dog.y) < 96 && heroFrom(foe) < 120);
  if (prey) {
    dog.idle = 0;
    const near = Math.hypot(prey.x - dog.x, prey.y - dog.y);
    if (dog.cool <= 0 && near < 17) { const { x, y } = dog; dog.cool = 80; dog.dir = prey.x > x ? 1 : -1; prey.hurt(Math.max(1.5, TOOLS[weaponFor()].power * 0.45), (prey.x - x) / near, (prey.y - y) / near); sound("bite", dog, 1.2); }
    else if (dog.cool > 45) stepBeast(dog, (dog.x - prey.x) / (near || 1) * 1.1, (dog.y - prey.y) / (near || 1) * 1.1);
    else if (dog.cool <= 0) goTo(dog, prey.x, prey.y, 1.8);
    dog.pose = dog.cool > 60 ? "growl" : Math.floor(dog.walk / 7) % 2 ? "walkA" : "walkB";
    return;
  }
  if (!dog.stay && (far > 330 || dog.stuck > 130)) { // verloren gegangen: taucht außerhalb des Bildes wieder auf
    dog.stuck = 0;
    const spot = trail.find(([x, y]) => (Math.abs(x - hx) > viewW / 2 + 16 || Math.abs(y - hy) > viewH / 2 + 16) && !beastBlocked(dog, x, y)) ?? freeSpot(hx, hy, 150, 230);
    if (spot) { dog.x = spot[0]; dog.y = spot[1]; }
    return;
  }
  if (!dog.stay && far > (dog.idle > 0 ? 52 : 28)) {
    dog.idle = 0;
    if (!dog.goal || clock % 12 === 0) dog.goal = clearFor(dog, hx, hy) ? [hx, hy] : trail.findLast(([x, y]) => clearFor(dog, x, y)) ?? trail.reduce((best, crumb) => Math.hypot(crumb[0] - dog.x, crumb[1] - dog.y) < Math.hypot(best[0] - dog.x, best[1] - dog.y) ? crumb : best, [hx, hy]);
    goTo(dog, ...dog.goal, Math.min(1.75, 0.55 + far / 85));
    dog.pose = ["walkA", "stand", "walkB", "stand"][Math.floor(dog.walk / 7) % 4];
  } else {
    dog.idle = (dog.idle ?? 0) + 1; dog.stuck = 0;
    dog.pose = dog.stay || dog.idle > 700 ? "lie" : dog.idle > 80 ? "sit" : "stand";
    if (dog.idle === 1) dog.dir = hx > dog.x ? 1 : -1;
    if (!dog.stay && dog.idle % 5400 === 5399) dog.digging = clock + 150; // ihm wird langweilig
  }
}
function sniff(dog, hx, hy) { // warnt vor allem, was du noch nicht siehst
  const scent = foes.filter(foe => !foe.gone && !foe.phantom && !(foe.sniffed > clock) && foe.state !== "sleep" && (foe.state === "still" || foe.hidden || Math.abs(foe.x - hx) > viewW / 2 - 6 || Math.abs(foe.y - hy) > viewH / 2 - 6) && Math.hypot(foe.x - hx, foe.y - hy) < 210)[0];
  if (scent) { scent.sniffed = clock + 900; warnDog(dog, scent.x, scent.y); }
}
function warnDog(dog, x, y, text = "Asche knurrt. Da vorn ist irgendwas.") { dog.warn = clock + 110; dog.look = x; sound("dogGrowl", dog, 1.5); hint("dogWarn", text, 3600); }

// Antippen: füttern, streicheln, Befehle geben
function touchAnimal(animal) {
  const food = slots[selected]?.id, [hx] = feet();
  animal.dir = hx > animal.x ? 1 : -1;
  if (animal.type === "huhn") {
    if (!HEN_FOOD.includes(food)) { toast(animal.tame ? ["Es ist warm und riecht nach Stall.", "Es zupft an deinem Ärmel.", "Es guckt dich erst mit dem linken Auge an, dann mit dem rechten."][clock % 3] : "Es lässt dich nicht ran. Mit Futter ginge das besser.", 1800); return; }
    const tamed = !animal.tame; useUp(selected); inventoryChanged();
    Object.assign(animal, { tame: true, hx: animal.x, hy: animal.y, plan: "peck", t: 0, wait: 90 }); love(animal); sound("cluck");
    if (tamed) { animal.laid = clock - EGG_TIME * 0.7; toast("Das Huhn bleibt jetzt bei dir und legt Eier.", 2400); }
    else if (food === "zahnmais" && !animal.brood && !(animal.young && clock - animal.young < GROW_UP)) { animal.brood = clock + BROOD_TIME; toast("Es baut sich ein Nest. Bald gibt es ein Küken.", 2200); }
    return;
  }
  if (DOG_FOOD.includes(food)) {
    useUp(selected); inventoryChanged(); love(animal); sound("eat");
    if (!animal.tame) { animal.tame = true; animal.idle = 1; toast("Auf dem Halsband steht „Asche“. Er kommt ab jetzt mit dir mit.", 4200); }
    else { animal.digging = clock + 190; toast("Asche schnüffelt am Boden.", 1500); }
    save(); return;
  }
  if (!animal.tame) { toast("Er schnuppert an deinen Taschen. Der hat Hunger.", 2200); return; }
  ask("Asche", animal.stay ? "Er liegt gemütlich da, ein Ohr steht hoch." : "Er wedelt. An der Nase klebt schon wieder Dreck.",
    ["Streicheln", () => petDog(animal)],
    animal.stay ? ["Komm mit", () => { animal.stay = false; animal.idle = 1; save(); }] : ["Bleib hier", () => { animal.stay = true; animal.hx = animal.x; animal.hy = animal.y; toast("Asche passt hier auf.", 1500); save(); }]);
}
function petDog(dog) { love(dog); dog.warn = 0; sound("pant"); if (!(dog.petted > clock)) { calmMind(15); dog.petted = clock + 60 * 45; } toast(["Er macht die Augen zu und lehnt sich an dein Bein.", "Sein Fell riecht nach Rauch und nassem Hund.", "Hinter dem linken Ohr mag er es am liebsten."][clock % 3], 2200); }

function animalAt(x, y) { // Tier unter dem Finger, nah genug zum Anfassen
  const px = x * TILE + 8, py = y * TILE + 8, [hx, hy] = feet();
  return animals.find(animal => Math.abs(animal.x - px) < 15 && py > animal.y - 24 && py < animal.y + 12 && Math.hypot(animal.x - hx, animal.y - hy) < 44) ?? null;
}
function animalAhead() { // Ziel der Aktionstaste
  if (foes.some(foe => !foe.gone && foe.state === "chase" && heroFrom(foe) < 90)) return null; // im Kampf nicht streicheln
  const [hx, hy] = feet(), [dx, dy] = FACING[hero.dir];
  const animal = animals.find(({ x, y }) => { const ax = x - hx, ay = y - hy, far = Math.hypot(ax, ay); return far < 27 && (far < 8 || (ax * dx + ay * dy) / far > 0.5); });
  if (!animal) return null;
  const food = slots[selected]?.id, likes = (animal.type === "hund" ? DOG_FOOD : HEN_FOOD).includes(food), wide = animal.type === "hund" ? 1.3 : 0.9;
  return { x: Math.floor(animal.x / TILE), y: Math.floor(animal.y / TILE), left: animal.x / TILE - wide / 2, top: animal.y / TILE - 0.85, wide, high: 1, use: () => touchAnimal(animal), icon: likes ? food : "hand", minor: !likes };
}

const beastImage = ({ type, pose, dir, young }) => beasts[(type === "huhn" && young && clock - young < GROW_UP ? "kueken" + (pose === "walk" || pose === "peck" ? pose : "stand") : type + pose) + (dir < 0 ? "Mirror" : "")];
function beastPlace(animal) { const { image } = beastImage(animal); return [Math.round(animal.x) - camera.x - (image.width >> 1), Math.round(animal.y) - camera.y + 2 - image.height]; }
function drawAnimal(animal) {
  if (Math.abs(animal.x - hero.x) > viewW / 2 + 30 || Math.abs(animal.y - hero.y) > viewH / 2 + 40) return;
  const { image } = beastImage(animal), [x, y] = beastPlace(animal), wide = Math.round(image.width * 0.7);
  ctx.fillStyle = "rgba(8, 6, 16, 0.4)"; ctx.fillRect(x + (image.width - wide >> 1), y + image.height - 2, wide, 3);
  ctx.drawImage(image, x, y);
  if (animal.brood) { ctx.fillStyle = COLORS.y; ctx.fillRect(x + 2, y + image.height - 2, image.width - 5, 2); ctx.fillStyle = COLORS.Y; ctx.fillRect(x + 3, y + image.height - 1, image.width - 7, 1); }
}
function drawAnimalLights() { // Augen im Dunkeln
  for (const animal of animals) {
    if (Math.abs(animal.x - hero.x) > viewW / 2 + 20 || Math.abs(animal.y - hero.y) > viewH / 2 + 20) continue;
    const [x, y] = beastPlace(animal);
    if ((clock + Math.round(animal.hx) * 7) % 210 > 7) { ctx.fillStyle = BEAST_TONES[animal.type]["*"]; for (const [ex, ey] of beastImage(animal).eyes) ctx.fillRect(x + ex, y + ey, 1, 1); }
    if (animal.warn > clock) writeText("!", x + 12, y - 9 - (clock >> 3) % 2, "#ffd866");
  }
}
