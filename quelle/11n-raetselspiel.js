// RÄTSEL SPIELEN: Hebel, Platten, Klopfstein, Gewichte, dazu Tafeln und klopfende Treppen
const SEAL_TEXT = {
  hebel: "Ketten und ein Siegel. Die Ketten laufen in die Wand, zu den Hebeln.", platten: "Das Siegel flackert im selben Takt wie die Platten im Boden.",
  klopfstein: "Im Schloss klopft es leise. Es ist derselbe Takt wie im Stein.", gewichte: "Die Ketten hängen an Platten im Boden. Auf jeder muss etwas stehen, alle zur gleichen Zeit.",
};
Object.assign(RUIN_PARTS, {
  hebel: { art: "hebel", solid: true, variants: 1, state: leverDown, tap: pullLever }, tafel: { art: "tafel", solid: true, variants: 1, tap: readPlan },
  platte: { art: "platte", flat: true, variants: 1, state: plateLook, glow: (x, y) => plateLook(x, y) & 1 ? "gleam" : null },
  waage: { art: "waage", flat: true, variants: 1, state: loaded }, klopfstein: { art: "klopfstein", solid: true, variants: 1, state: stoneLit, tap: openStone, glow: (x, y) => stoneLit(x, y) ? "gleam" : null },
});
Object.assign(RUIN_PARTS.C, { skin: (x, y) => sealedAt(x, y) ? "chestSealed" : undefined, glow: (x, y) => sealedAt(x, y) ? "gleam" : null });
Object.assign(RUIN_PARTS.i, { tap: readTablet, use: undefined }); Object.assign(RUIN_PARTS.O, { art: "waage", state: loaded }); Object.assign(RUIN_PARTS.L, { art: "hebel", state: (x, y) => chained(x, y) ? 1 : 0, tap: pullChain, use: undefined });
LOOT.siegel = { rolls: 6, items: [["barren", 2, 4, 5], ["kristall", 2, 3, 4], ["zahn", 6, 12, 4], ["verband", 2, 3, 2], ["erz", 4, 7, 2]] }; // Truhen, die man sich verdient hat
let play = { id: null }, stone = null, chains = new Map(); // laufendes Plattenrätsel, offener Klopfstein, gezogene Ketten
function forgetPuzzle() { play = { id: null }; stone = null; chains = new Map(); }
const spotOf = ([x, y]) => ({ x: x * TILE + 8, y: y * TILE + 8 });

function solvePuzzle(ruin) {
  const { chest: [x, y] } = puzzleOf(ruin); solved.add(ruin.id); stone = null;
  sound("solve", spotOf([x, y])); shakeScreen(5); calmMind(10); refreshTile(x, y);
  burst(x * TILE + 8, y * TILE + 8, 12, ["#fff0c0", "#ffc850", "#8c8c9c"], 26, 1.4); rings.push({ x: x * TILE + 8, y: y * TILE + 8, t: 0, size: 46, life: 30, slow: true, tint: "255, 200, 80" });
  announce("Die Ketten fallen zu Boden. Das Siegel ist gebrochen.", 3200); save();
}
function wakeNests(cell, most) { // aus den nächsten Nestern kommt sofort jemand, gibt die Zahl zurück
  const near = cell.nests.map(([x, y]) => ({ x: x * TILE + 8, y: y * TILE + 9, key: x + "," + y })).filter(nest => heroFrom(nest) > 30 && heroFrom(nest) < 300).sort((a, b) => heroFrom(a) - heroFrom(b)).slice(0, most);
  for (const { x, y, key } of near) { nestRest.delete(key); if (!nestLeft.has(key)) nestLeft.set(key, 1); spawnFoe(pickWeighted(RUIN_FOES[cell.kind]), x, y, { level: RUIN_KINDS[cell.kind].zone, ruin: cell, nest: key, hunt: true }); }
  return near.length;
}

// HEBEL
function leverDown(x, y) { return pulled.has(x + "," + y) ? 1 : 0; }
function pullLever(x, y) {
  const { ruin } = tileAt(x, y), puzzle = puzzleOf(ruin), key = x + "," + y;
  if (isSolved(ruin)) { toast("Der Hebel sitzt fest.", 1600); return; }
  if (pulled.has(key)) pulled.delete(key); else pulled.add(key);
  sound("lever", spotOf([x, y])); shakeScreen(1); makeNoise(6);
  if (puzzle.levers.every(([i, j], n) => leverDown(i, j) === puzzle.code[n])) solvePuzzle(ruin); else save();
}
function readPlan(x, y) { const puzzle = puzzleOf(tileAt(x, y).ruin); sound("page"); ask("Eine Steintafel", [leverSlab(puzzle.code), "Jemand hat Hebel in den Stein geritzt, von links nach rechts."], ["Weiter"]); }

// PLATTEN: sie leuchten in einer Reihenfolge auf, in der man darüberlaufen soll
const plateIndex = (puzzle, x, y) => puzzle.plates.findIndex(([i, j]) => i === x && j === y);
const PLATE_TONES = ["ton0", "ton1", "ton2", "ton3"], plateTime = 38; // so lange dauert ein Aufleuchten mit Pause
function plateLook(x, y) {
  const { ruin } = tileAt(x, y), puzzle = puzzleOf(ruin), sign = plateIndex(puzzle, x, y) * 2;
  if (isSolved(ruin)) return sign + 1;
  if (play.id !== ruin.id) return sign;
  if (play.on === x + "," + y || play.done?.includes(sign / 2) && clock - play.touched < 200) return sign + 1;
  const t = showTime(puzzle); return sign + (puzzle.code[Math.floor(t / plateTime)] === sign / 2 && t % plateTime < 27 ? 1 : 0);
}
const showTime = puzzle => clock - play.touched < 200 ? 9999 : loop(clock - play.touched - 200, puzzle.code.length * plateTime + 110);
function updatePlates(ruin, puzzle, x, y) {
  if (play.id !== ruin.id) play = { id: ruin.id, step: 0, touched: clock - 140, on: null, done: [] };
  const t = showTime(puzzle), index = plateIndex(puzzle, x, y), key = x + "," + y;
  if (t % plateTime === 0 && t / plateTime < puzzle.code.length) sound(PLATE_TONES[puzzle.code[t / plateTime]], spotOf(puzzle.plates[puzzle.code[t / plateTime]]), 0.7);
  if (index < 0 || roll) { play.on = null; return; } // wer rollt, kommt darüber hinweg
  if (play.on === key) return;
  play.on = key; if (clock - play.touched > 600) { play.step = 0; play.done = []; } play.touched = clock;
  sound(PLATE_TONES[index]); rings.push({ ...spotOf([x, y]), t: 0, size: 18, life: 18, tint: "136, 216, 240" });
  if (puzzle.code[play.step] === index) { play.step++; play.done = [index]; if (play.step === puzzle.code.length) solvePuzzle(ruin); return; }
  const late = play.step > 0; play.step = puzzle.code[0] === index ? 1 : 0; play.done = play.step ? [index] : [];
  if (!late) return; // der erste falsche Schritt kostet nichts
  sound("wrong"); shakeScreen(4); shockMind(3); toast(wakeNests(ruin, 1) ? "Falsch. Unter dem Boden bewegt sich etwas." : "Falsch. Die Platten werden dunkel.", 2400); makeNoise(20);
}

// GEWICHTE: Figur, Wand, Kiste, Tier oder Monster, Hauptsache schwer
function loaded(x, y) {
  const on = one => Math.floor(one.x / TILE) === x && Math.floor((one.y - 1) / TILE) === y, [hx, hy] = feet();
  return placed.has(x + "," + y) || (!vitals.dead && on({ x: hx, y: hy })) || (chains.get(x + "," + y) ?? 0) > clock || foes.some(foe => !foe.gone && !foe.kind.flies && !foe.kind.ghostly && on(foe)) || animals.some(on) ? 1 : 0;
}
function updateWeights(ruin, puzzle) {
  const down = puzzle.plates.map(([x, y]) => loaded(x, y)).join("");
  if (play.id !== ruin.id) play = { id: ruin.id, down }; else if (play.down !== down) { sound("lever", spotOf(puzzle.plates[0]), 0.7); play.down = down; }
  if (!down.includes("0")) solvePuzzle(ruin);
}
const chained = (x, y) => { const { ruin } = tileAt(x, y), puzzle = puzzleOf(ruin), i = puzzle?.chains?.findIndex(([a, b]) => a === x && b === y) ?? -1; return i >= 0 && (chains.get(puzzle.plates[i].join()) ?? 0) > clock; };
function pullChain(x, y) { // in der Kammer der Waagen: der Hebel drückt eine Platte hinunter, aber nicht lange
  const { ruin } = tileAt(x, y), puzzle = puzzleOf(ruin), i = puzzle?.chains?.findIndex(([a, b]) => a === x && b === y) ?? -1;
  if (i < 0 || isSolved(ruin)) { toast("Der Hebel sitzt fest.", 1600); return; }
  chains.set(puzzle.plates[i].join(), clock + 270); sound("lever", spotOf([x, y])); sound("chain", spotOf([x, y]), 0.7); makeNoise(6); toast("Eine Kette rasselt. Eine Platte senkt sich, aber nicht für lange.", 2600);
}

// KLOPFSTEIN: er klopft einen Takt, man klopft ihn nach
function stoneLit(x, y) {
  const { ruin } = tileAt(x, y), puzzle = puzzleOf(ruin); if (!puzzle?.rhythm || isSolved(ruin)) return 0;
  return rhythmLit(puzzle.rhythm, stone ? clock - stone.from : loop(clock, rhythmTime(puzzle.rhythm) + 300)) ? 1 : 0;
}
function openStone(x, y) {
  const { ruin } = tileAt(x, y), puzzle = puzzleOf(ruin);
  if (isSolved(ruin)) { toast("Der Stein ist still.", 1600); return; }
  const dark = knockSlab(false), lit = knockSlab(true), row = element("p", undefined, "knocks"), button = element("button", "Klopfen", "knock"), text = element("p", "Der Stein klopft. Klopf es genauso nach: kurz tippen oder etwas länger drücken.");
  lit.hidden = true; button.type = "button"; ask("Der Klopfstein", [dark, lit, text, row, button], ["Weggehen"]);
  stone = { ruin, puzzle, x, y, from: clock + 40, beats: "", since: 0, last: 0, show() { const on = !!stoneLit(x, y) || this.since > 0; if (lit.hidden === on) { lit.hidden = !on; dark.hidden = on; } }, row, text };
  const up = e => { if (!stone?.since) return; const now = timeOf(e), held = now - stone.since; stone.since = 0; button.classList.remove("on"); knockBeat(held < 230 ? "·" : "–", now); };
  button.addEventListener("pointerdown", e => { e.preventDefault(); if (!stone) return; button.setPointerCapture?.(e.pointerId); stone.since = timeOf(e); button.classList.add("on"); sound("tock"); });
  button.addEventListener("pointerup", up); button.addEventListener("pointercancel", up);
}
function knockBeat(beat, now) {
  const { puzzle, ruin } = stone;
  if (stone.beats && now - stone.last > 2200) stone.beats = ""; // zu lange gewartet: von vorne
  stone.beats += beat; stone.last = now; stone.from = clock + 130; stone.row.replaceChildren(beats(stone.beats)); makeNoise(2);
  if (stone.beats.length < puzzle.rhythm.length) return;
  if (stone.beats === puzzle.rhythm) { const fresh = !clues.has(puzzle.rhythm) && !found.has(puzzle.rhythm); clues.add(puzzle.rhythm); solvePuzzle(ruin); closePanel(); if (fresh) cue(200, () => announce("Den Takt vergisst du nicht. Vielleicht versteht ihn auch eine Klinge.", 4200)); return; }
  stone.beats = ""; stone.from = clock + 70; stone.text.textContent = "Das war es nicht. Hör noch einmal hin."; const { row } = stone; setTimeout(() => { if (stone && !stone.beats) row.replaceChildren(); }, 700); sound("wrong"); shakeScreen(3); makeNoise(12);
}

// TAFELN mit geheimen Rhythmen
function readTablet(x, y) {
  const rhythm = SECRETS[Math.floor(random(x, y, 887) * 4)], fresh = !clues.has(rhythm) && !found.has(rhythm);
  clues.add(rhythm); save(); sound("page"); ask("Eine Steintafel", [rhythmSlab(rhythm), "Die Zeichen sind tief und oft nachgefahren. Darunter steht: „Nicht mit der Hand. Mit der Klinge.“", fresh ? "Du findest sie jetzt im Buch unter Kampf." : null], ["Weiter"]);
}
function knockFrom(x, y, rhythm, strength) { // es klopft, und bei jedem Schlag rieselt Staub
  morse(rhythm, spotOf([x, y]), "tock", strength); let t = 10;
  for (const beat of rhythm) { const count = beat === "–" ? 7 : 3; cue(t, () => burst(x * TILE + 8, y * TILE + 9, 8, ["#8c8c9c", "#64647a", "#b8a888"], count, 0.6)); t += beat === "–" ? 34 : 17; }
}

function updatePuzzles() {
  if (stone && panel !== "ask") stone = null;
  if (stone) { const t = clock - stone.from; let at = 0; for (const beat of stone.puzzle.rhythm) { if (t === at) sound("tock", null, beat === "–" ? 1 : 0.8); if (beat === "–" && t === at + 12) sound("tock", null, 0.4); at += BEAT_ON[beat] + BEAT_OFF; } if (t > at + 110) stone.from = clock; stone.show(); }
  const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE), ruin = inside ? null : ruinAt(x, y, 3);
  if (!ruin || vitals.dead) return;
  const puzzle = puzzleOf(ruin), mouth = ruin.mouth;
  if (puzzle && !isSolved(ruin, puzzle)) {
    if (puzzle.type === "platten") updatePlates(ruin, puzzle, x, y); else if (puzzle.type === "gewichte") updateWeights(ruin, puzzle);
    if (puzzle.rhythm && !stone && !panel) { let at = 0; const t = loop(clock, rhythmTime(puzzle.rhythm) + 300); for (const beat of puzzle.rhythm) { if (t === at) sound("tock", spotOf(puzzle.stone), 0.5); at += BEAT_ON[beat] + BEAT_OFF; } }
    if (heroFrom(spotOf(puzzle.chest)) < 70) hint("raetsel", "Diese Truhe ist versiegelt. Sieh dich um, irgendetwas hier öffnet sie.", 5200);
  }
  if (mouth && clock % 720 === 300 && heroFrom(spotOf(mouth)) < 110 && (tileAt(...mouth).part === "E" || random(...mouth, 888) < 0.3)) knockFrom(...mouth, "···–––···", 0.7); // jemand ist da unten
}
