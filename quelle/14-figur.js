// Spielfigur und Ablauf eines Spielschritts
const SPEED = 1.25;                       // Pixel pro Schritt (60 Schritte pro Sekunde)
const BOX = { x: 3, y: 7, w: 10, h: 8 };  // Nur die Füße stoßen an, der Kopf darf überlappen
const hero = { x: 0, y: 0, dir: "down", moving: false, diagonal: false, walk: 0 };
let clock = 0, freeze = 0;
function setClock(ticks) { // die Uhr springt (neue Welt, geladener Stand): Was sich eine Uhrzeit gemerkt hat, fängt neu an
  clock = ticks; freeze = 0; gust = omen = null; nextGust = ticks + 540; music.last = -1e9; hushUntil = 0; nextCall = ticks + 900; nextVoice = nextMurmur = nextShade = nextPhantom = nextBeat = ticks; tune = [];
  fullAt = noWoodAt = jobSpots.at = flow.at = dummy.at = -999; flow.ready = false; peeking = 0; nextShot = ticks; sword.lastCall = -99999; Object.assign(guard, { held: false, at: -99, up: -99, flash: -99 });
}

function blocked(x, y) {
  if (sailing) return afloatBlocked(x, y); // im Boot ist es genau andersherum
  const left = Math.floor((x + BOX.x) / TILE), right = Math.ceil((x + BOX.x + BOX.w) / TILE) - 1;
  const top = Math.floor((y + BOX.y) / TILE), bottom = Math.ceil((y + BOX.y + BOX.h) / TILE) - 1;
  for (let ty = top; ty <= bottom; ty++) for (let tx = left; tx <= right; tx++)
    if (isSolid(tx, ty)) return true;
  return false;
}
// Bewegt auf einer Achse. Bleibt die Figur knapp an einer Ecke hängen, rutscht sie herum.
function moveAxis(axis, amount, canSlide) {
  const other = axis === "x" ? "y" : "x";
  const test = (along, side) => blocked(...(axis === "x"
    ? [hero.x + along, hero.y + side] : [hero.x + side, hero.y + along]));
  if (!test(amount, 0) || blocked(hero.x, hero.y)) { hero[axis] += amount; return; } // wer schon feststeckt, darf heraus
  // Restlichen Abstand bis zum Hindernis auffüllen
  const edge = axis === "x" ? [BOX.x, BOX.w] : [BOX.y, BOX.h];
  const snapped = amount > 0
    ? Math.ceil((hero[axis] + edge[0] + edge[1]) / TILE) * TILE - edge[0] - edge[1]
    : Math.floor((hero[axis] + edge[0]) / TILE) * TILE - edge[0];
  if (Math.abs(snapped - hero[axis]) < Math.abs(amount)) hero[axis] = snapped;
  if (!canSlide) return;
  for (let d = 1; d <= 6; d++) for (const side of [d, -d])
    if (!test(amount, side) && !test(0, Math.sign(side))) { hero[other] += Math.sign(side); return; }
}

function pickUp() { // Fundstücke einsammeln, über die man läuft
  const x = Math.floor((hero.x + 8) / TILE), y = Math.floor((hero.y + BOX.y + BOX.h / 2) / TILE), id = itemAt(x, y);
  if (!id) return;
  if (addItem(id)) { if (clock - fullAt > 120) toast("Rucksack ist voll"); fullAt = clock; return; }
  taken.add(x + "," + y);
  toastGain(id, 1); sound("pick");
  inventoryChanged();
}
function walk(input) {
  const wasDiagonal = hero.diagonal;
  hero.moving = input.x !== 0 || input.y !== 0;
  hero.diagonal = input.x !== 0 && input.y !== 0;
  if (!hero.moving) { hero.walk = 0; return; }

  const facing = { x: input.x < 0 ? "left" : "right", y: input.y < 0 ? "up" : "down" };
  // Bei schrägem Laufen die bisherige Blickrichtung behalten, wenn sie noch passt
  if (!hero.diagonal) hero.dir = input.x ? facing.x : facing.y;
  else if (hero.dir !== facing.x && hero.dir !== facing.y) hero.dir = facing.x;

  // Schräg auf ganzen Pixeln starten, sonst ruckelt das Bild abwechselnd in x und y
  if (hero.diagonal && !wasDiagonal && !blocked(Math.round(hero.x), Math.round(hero.y))) {
    hero.x = Math.round(hero.x); hero.y = Math.round(hero.y);
  }
  const speed = (hero.diagonal ? SPEED * Math.SQRT1_2 : SPEED) * (charging() ? 0.55 : aim ? 0.5 : guarding() ? 0.45 : 1) * (tileAt(Math.floor((hero.x + 8) / TILE), Math.floor((hero.y + 11) / TILE)).thing?.id === "barrikade" ? 0.4 : 1) * PACES.reduce((all, one) => all * one(), 1);
  if (input.x) moveAxis("x", input.x * speed, !hero.diagonal);
  if (input.y) moveAxis("y", input.y * speed, !hero.diagonal);
  hero.walk++;
  pickUp();
}
function update() { // ein Spielschritt, 60 Mal pro Sekunde
  if (freeze > 0) { freeze--; updateParticles(); return; } // kurzer Halt bei harten Treffern
  clock++; updateMessages(); updateSpeech(); updateTitle(); updateMore();
  if (sleeping) { updateSleep(); updateParticles(); updateKlang(); return; }
  if (telling) { updateKlang(); return; } // ein Bild erzählt
  if (travel) { updateTravel(); updateKlang(); return; } // zwischen zwei Orten
  const still = { x: 0, y: 0 }, input = vitals.dead || vitals.stun || hopping || heldFast() ? still : readInput();
  if (!vitals.dead) {
    if (!vitals.stun) holdWorld();
    updateAction(input); updateLife();
    if (hopping) stepHop(); else if (roll) updateRoll(); else if (sailing) { const { dir } = hero; sailOn(input); if (aim || (guarding() && nearFoe(90))) hero.dir = dir; } else { const { dir } = hero; walk(rodeo || (swing && !riding) || hand || aim?.gear === "hook" || vitals.dead ? still : guideNag(input)); if (aim || (guarding() && nearFoe(90))) hero.dir = dir; } // mit Deckung und beim Zielen bleibt der Blick beim Gegner
    updateWays(input);
  } else hero.moving = false;
  updateFoes(); updateAnimals(); updateFishing(input);
  updateDrops(); updateParticles(); updateFloaters(); updateShots(); updateFern(); updateOvens(); updateGrowth(); updateWind(); updateLight(); updateHouse(); updateInside(); updatePuzzles(); updateTrader(); updateGiants(); updateStory(); updateHome(); updateKeepers(); updateGrusel(); for (const step of STEPS) step(input); updateKlang();
}
