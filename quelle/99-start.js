// Start und Spielschleife
function startWorld(once = false) { // once = nur ein Leben
  const { best } = vitals; hushMessages(); newWorld(Math.floor(Math.random() * 1e9));
  Object.assign(hero, { x: start.x * TILE, y: start.y * TILE, dir: "up", walk: 0 });
  slots = Array(SLOTS).fill(null); selected = 0; setClock(0);
  topplers = []; keepers = []; drops = []; shots = []; floaters = []; fallers = []; particles = []; swing = target = null; known = new Set(); hinted = new Set(); found = new Set(); solved = new Set(); pulled = new Set(); clues = new Set(); forgetPuzzle(); wielded = {}; torchLeft = BURN_TIME.fackel;
  vitals = { ...freshVitals(), once, best }; ghosts = []; atlas = new Map(); planPicked = null; nestRest = new Map(); nestLeft = new Map(); slain = new Map(); defeated = new Set(); gathered = new Map(); nextSiege = 60 * 60 * 12; sieges = 0; nextWild = 0; roll = null;
  horror = freshHorror(); calmHorror(); trader = freshTrader(); showDread(); story = freshStory(); cues = []; visionAt = 0; bookNews(); unpackMap({}); pin = null;
  clearFoes(); sleeping = line = null; bed = null; casts = 0; setLook(); seedAnimals(); $("death").hidden = true;
  for (const { read } of Object.values(MEMORY)) read();
  stopPlacing(); stopBuilding(); $("build").classList.remove("news");
  writeSave();
}
function freshStart(once) { startWorld(once); titleTicks = 0; askFigure(); if (once) cue(90, () => announce("Nur ein Leben. Pass auf dich auf!", 4200)); }
const askNewWorld = () => ask("Neue Welt?", ["Dein Haus und alle Sachen sind dann weg.", "Mit nur einem Leben ist nach dem ersten Tod alles vorbei."], ["Hierbleiben"], ["Neue Welt", () => freshStart()], ["Neue Welt mit nur einem Leben", () => freshStart(true)]);
function askFigure() { figureNew = true; closePanel(); openPanel("figure"); }
if (!load()) { startWorld(); askFigure(); }
showInventory(); showSword(); showParts();
addEventListener("resize", resize);
dress($("itemBar"), "guertel"); dress($("partsBar"), "rolle"); resize();
setInterval(writeSave, 5000);
setInterval(() => { if (unsaved) writeSave(); }, 1000);
try { // Offline-Betrieb, sobald das Spiel über einen Link läuft
  if (location.protocol.startsWith("http")) navigator.serviceWorker?.register("sw.js").catch(() => {});
} catch { /* in Vorschaufenstern gesperrt */ }

const STEP = 1000 / 60;
let last = performance.now(), pending = 0;
let faults = 0;
function frame(now) {
  requestAnimationFrame(frame); // zuerst: Geht unten etwas schief, läuft das Spiel trotzdem weiter
  pending = Math.min(pending + Math.max(0, now - last), 100);
  last = now;
  try { while (pending >= STEP) { pending -= STEP; update(); } draw(); prepareAhead(); }
  catch (error) { ctx.globalAlpha = 1; if (faults++ < 40) setTimeout(() => { throw error; }); } // nur melden
}
requestAnimationFrame(frame);
