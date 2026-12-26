// Spielstand. Gespeichert wird nur, was sich gegenüber der erzeugten Welt geändert hat.
const SAVE_KEY = "sandbox-save-1";
let unsaved = false;
const save = () => { unsaved = true; }; // geschrieben wird gesammelt, siehe writeSave
function writeSave() {
  unsaved = false;
  const round = n => Math.round(n * 100) / 100;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      version: 2, more: Object.fromEntries(Object.entries(MEMORY).map(([id, { write }]) => [id, write()])), seed, x: hero.x, y: hero.y, dir: hero.dir, clock, slots, selected, taken: [...taken], felled: [...felled], damage: [...damage],
      placed: [...placed], floors: [...floors], woodPick, ruinFree: [...ruinFree], giantFree: [...giantFree], felledGiants: [...felledGiants], known: [...known], hinted: [...hinted], found: [...found], solved: [...solved], pulled: [...pulled], clues: [...clues], trader, wielded, torchLeft, vitals, ghosts, nestRest: [...nestRest], nestLeft: [...nestLeft], slain: [...slain], defeated: [...defeated], gathered: [...gathered], bed, animals: animals.map(packAnimal), story, explored: packMap(), atlas: [...atlas], pin, look, casts, nextSiege, sieges, nextWild, horror: { ...horror, hand: undefined, behind: undefined }, walkers: packForest(), drops: drops.map(({ id, count, x, y, away, extra }) => ({ id, count, x: round(x), y: round(y), away: away || undefined, extra })),
    }));
  } catch { /* Speicher gesperrt, z. B. in einer Dateivorschau: Spiel läuft trotzdem */ }
}
function load() {
  let text = null;
  try {
    text = localStorage.getItem(SAVE_KEY);
    const data = JSON.parse(text);
    if (!data || !Number.isFinite(data.seed + data.x + data.y)) return false;
    hushMessages(); newWorld(data.seed);
    setClock(data.clock ?? 0);
    slots = Array.from({ length: SLOTS }, (_, i) => ITEMS[data.slots[i]?.id] ? data.slots[i] : null);
    selected = data.selected ?? 0;
    taken = new Set(data.taken); felled = new Map(data.felled); damage = new Map(data.damage);
    placed = new Map((data.placed ?? []).filter(([, thing]) => THINGS[thing.id])); furnish();
    known = new Set(data.known); hinted = new Set(data.hinted); found = new Set(data.found); solved = new Set(data.solved); pulled = new Set(data.pulled); clues = new Set(data.clues); forgetPuzzle(); wielded = data.wielded ?? {}; torchLeft = data.torchLeft ?? BURN_TIME.fackel;
    drops = (data.drops ?? []).filter(drop => ITEMS[drop.id]).map(drop => ({ ...drop, z: 0, vx: 0, vy: 0, vz: 0, t: 30 }));
    vitals = { ...freshVitals(), ...data.vitals, worn: { ...freshVitals().worn, ...data.vitals?.worn }, tally: { ...freshVitals().tally, ...data.vitals?.tally } }; ghosts = data.ghosts ?? [];
    nestRest = new Map(data.nestRest); nestLeft = new Map(data.nestLeft); slain = new Map(data.slain); defeated = new Set(data.defeated); gathered = new Map(data.gathered);
    nextSiege = data.nextSiege ?? clock + 60 * 60 * 12; sieges = data.sieges ?? 0; nextWild = data.nextWild ?? 0;
    story = { ...freshStory(), ...data.story }; cues = []; visionAt = 0; $("journal").classList.toggle("news", !!story.news);
    clearFoes(); roll = null; sleeping = line = null; bed = data.bed ?? null; casts = data.casts ?? 0; setLook(data.look);
    Object.assign(hero, { x: data.x, y: data.y, dir: FACING[data.dir] ? data.dir : "down" });
    horror = { ...freshHorror(), ...data.horror }; calmHorror(); trader = { ...freshTrader(), ...data.trader }; wakeForest(data.walkers);
    floors = new Map(data.floors); woodPick = WOODS.includes(data.woodPick) ? data.woodPick : "lindrel";
    ruinFree = new Set(data.ruinFree ?? [...placed.keys(), ...floors.keys()].filter(key => parseInt(key) < FAR).map(key => { const [x, y] = key.split(",").map(Number); return Math.floor(x / RUIN_FIELD) + "," + Math.floor(y / RUIN_FIELD); })); // alte Spielstände: keine Ruine im eigenen Haus
    giantFree = new Set(data.giantFree ?? [...placed.keys(), ...floors.keys()].filter(key => parseInt(key) < FAR).map(key => { const [x, y] = key.split(",").map(Number); return Math.floor(x / GIANT_FIELD) + "," + Math.floor(y / GIANT_FIELD); })); // und kein Baumriese
    felledGiants = new Map(data.felledGiants); giantFields.clear(); topplers = []; keepers = [];
    unpackMap(data.explored); pin = data.pin ?? null; atlas = new Map(data.atlas);
    ruinFields.clear(); caves.clear(); bigRocks.clear(); chunks.clear(); findAllRooms();
    if (Array.isArray(data.animals)) animals = data.animals.filter(({ type }) => type in BEASTS).map(wakeAnimal); else seedAnimals();
    if (!data.atlas) fillAtlas();
    for (const [id, { read }] of Object.entries(MEMORY)) read(data.more?.[id]); // was spätere Teile sich merken
    settle(); freeHero(); if (vitals.dead) vitals.once ? showDeath() : respawn();
    return true;
  } catch (error) {
    if (text) try { localStorage.setItem(SAVE_KEY + "-sicherung", text); } catch { /* kein Platz */ }
    console.warn("Spielstand nicht lesbar", error);
    return false;
  }
}
// Umziehen auf ein neues Symbol oder ein anderes Handy: Der Spielstand geht als Text durch die Zwischenablage
async function copySave() {
  writeSave();
  try { await navigator.clipboard.writeText(localStorage.getItem(SAVE_KEY)); toast("Kopiert. Jetzt drüben einfügen.", 3200); }
  catch { toast("Kopieren hat nicht geklappt.", 2600); }
}
async function pasteSave() {
  let text = "", data = null;
  try { text = await navigator.clipboard.readText(); } catch { toast("Nicht eingefügt. Wenn das Handy fragt, tipp auf „Einsetzen“.", 3600); return; }
  try { data = JSON.parse(text); } catch { /* irgendein anderer Text */ }
  if (!Number.isFinite(data?.seed + data?.x + data?.y)) { toast("Da ist kein Spielstand kopiert.", 2600); return; }
  ask("Einfügen?", [`Der kopierte Spielstand ist ${inWords(data.clock ?? 0)} alt.`, `Deiner hier ist ${inWords(clock)} alt und dann weg.`], ["Lieber nicht"], ["Einfügen", () => takeSave(text)]);
}
function takeSave(text) { // geht etwas schief, bleibt der alte Spielstand
  writeSave(); const before = localStorage.getItem(SAVE_KEY); startWorld(); localStorage.setItem(SAVE_KEY, text);
  const fits = load(); if (!fits) { localStorage.setItem(SAVE_KEY, before); load(); }
  showInventory(); showSword(); showParts(); titleTicks = 0; toast(fits ? "Spielstand eingefügt." : "Der Spielstand ist kaputt. Hier bleibt alles beim Alten.", 3200); return fits;
}
function freeHero() { // steckt die Figur fest, kommt sie auf den nächsten freien Platz
  if (!blocked(hero.x, hero.y)) return;
  const x = Math.round(hero.x / TILE), y = Math.round(hero.y / TILE);
  for (let r = 1; r < 40; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++)
    if (Math.max(Math.abs(i), Math.abs(j)) === r && !blocked((x + i) * TILE, (y + j) * TILE)) { hero.x = (x + i) * TILE; hero.y = (y + j) * TILE; return; }
}
