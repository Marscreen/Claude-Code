// Start und Spielschleife
function startWorld() {
  newWorld(Math.floor(Math.random() * 1e9));
  Object.assign(hero, { x: start.x * TILE, y: start.y * TILE, dir: "up", walk: 0 });
  slots = Array(SLOTS).fill(null); selected = 0; clock = 0;
  topplers = []; keepers = []; drops = []; shots = []; floaters = []; fallers = []; particles = []; swing = target = null; known = new Set(); hinted = new Set(); found = new Set(); solved = new Set(); pulled = new Set(); clues = new Set(); forgetPuzzle(); wielded = {}; torchLeft = BURN_TIME.fackel;
  vitals = freshVitals(); ghosts = []; nestRest = new Map(); nestLeft = new Map(); slain = new Map(); defeated = new Set(); gathered = new Map(); nextSiege = 60 * 60 * 12; sieges = 0; nextWild = 0; roll = null;
  horror = freshHorror(); calmHorror(); trader = freshTrader(); showDread(); story = freshStory(); cues = []; visionAt = 0; bookNews(); unpackMap({}); pin = null;
  clearFoes(); sleeping = line = null; bed = null; casts = 0; setLook(); seedAnimals(); $("death").hidden = true;
  stopPlacing(); stopBuilding(); $("build").classList.remove("news");
  writeSave();
}
// "Neue Welt" löscht den Spielstand, deshalb muss man zweimal tippen
let confirmNewWorld = false;
function resetNewWorldButton() { confirmNewWorld = false; $("newWorld").textContent = "Neue Welt"; }
$("newWorld").addEventListener("click", () => {
  if (!confirmNewWorld) { confirmNewWorld = true; $("newWorld").textContent = "Alles löschen?"; return; }
  startWorld(); askFigure();
});
function askFigure() { figureNew = true; closePanel(); openPanel("figure"); }
if (!load()) { startWorld(); askFigure(); }
showInventory(); showSword(); showParts();
addEventListener("resize", resize);
resize();
setInterval(writeSave, 5000);
setInterval(() => { if (unsaved) writeSave(); }, 1000);
try { // Offline-Betrieb, sobald das Spiel über einen Link läuft
  if (location.protocol.startsWith("http")) navigator.serviceWorker?.register("sw.js").catch(() => {});
} catch { /* in Vorschaufenstern gesperrt */ }

const STEP = 1000 / 60;
let last = performance.now(), pending = 0;
function frame(now) {
  pending = Math.min(pending + Math.max(0, now - last), 100);
  last = now;
  while (pending >= STEP) { update(); pending -= STEP; }
  draw();
  prepareAhead();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
