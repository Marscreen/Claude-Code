// NARBEN: Wer durchhält, bekommt Narben. Dafür ritzt du dir Fähigkeiten in ein Stück Rinde.
const SCARS = {
  hand: { name: "Schwere Hand", text: "Du haust 15 % fester zu, egal womit.", art: ["..###.###....", ".#...#...##..", ".#...#...#.#.", ".#...#...#.#.", ".###########.", ".#.........#.", ".#..####...#.", ".#..#......#.", "..#.......#..", "..#########.."] },
  haut: { name: "Dicke Haut", text: "Treffer tun 12 % weniger weh, auch ohne Rüstung.", art: [".###########.", ".#....#....#.", ".#....#....#.", ".###########.", ".#..#...#..#.", ".#..#...#..#.", "..#########..", "..#...#...#..", "...#..#..#...", "....#.#.#....", ".....###....."] },
  blut: { name: "Blutgeruch", text: "Wer schon halb tot ist, bekommt von dir noch mal 40 % mehr ab.", art: ["......#......", ".....#.#.....", ".....#.#.....", "....#...#....", "...#.....#...", "...#.....#...", "..#..#....#..", "..#..#....#..", "..#...##..#..", "...#.....#...", "....#####...."] },
  noch: { name: "Noch nicht", text: "Ein tödlicher Treffer lässt dir ein halbes Herz. Klappt alle fünf Minuten.", art: ["..###...###..", ".#...#.#...#.", "#.....#.....#", "#....#......#", "#.....##....#", ".#......#..#.", "..#....#..#..", "...#...#.#...", "....#...#....", ".....#.#.....", "......#......"] },
  sohlen: { name: "Leise Sohlen", text: "Du machst nur halb so viel Lärm, und Monster merken dich später.", art: [".....#.#.....", "...#.#.#.#...", "...#.#.#.##..", ".........##..", "..######.....", ".########....", ".#########...", "..########...", "...######....", "....#####....", ".....###....."] },
  atem: { name: "Langer Atem", text: "Deine Ausdauer kommt um die Hälfte schneller wieder.", art: [".......###...", "......#...#..", "..........#..", "..########...", ".............", "###########..", "...........#.", "...........#.", ".######...#..", ".......#.....", ".....##......"] },
  rolle: { name: "Krummer Rücken", text: "Du rollst weiter, und es kostet dich weniger Puste.", art: ["...#####.....", "..#.....#..#.", ".#.......#.#.", "#.........##.", "#.......####.", "#............", "#...........#", ".#.........#.", "..#.......#..", "...##...##...", ".....###....."] },
  rempeln: { name: "Aus dem Weg", text: "Rollst du in ein Monster rein, fällt es um. Nur die ganz Dicken nicht.", art: ["#.....#.....#", ".#....#....#.", "..#...#...#..", "...#.....#...", ".....###.....", "###..###..###", ".....###.....", "...#.....#...", "..#...#...#..", ".#....#....#.", "#.....#.....#"] },
  katze: { name: "Katzenaugen", text: "Du siehst im Dunkeln weiter, auch ohne Fackel.", art: ["....#####....", "..##..#..##..", ".#...###...#.", "#....###....#", "#....###....#", "#....###....#", ".#...###...#.", "..##..#..##..", "....#####...."] },
  kopf: { name: "Kalter Kopf", text: "Der Wald geht dir nur noch halb so schnell an die Nerven.", art: [".....#.....", "...#.#.#...", "....###....", ".#...#...#.", "..#..#..#..", "###########", "..#..#..#..", ".#...#...#.", "....###....", "...#.#.#...", ".....#....."] },
  blick: { name: "Zweiter Blick", text: "Falsche Truhen und Bäume verraten sich an den Augen. Rissige Wände glitzern.", art: ["..#...#...#..", "...#..#..#...", ".............", "...#######...", "..#..###..#..", ".#...#.#...#.", "..#..###..#..", "...#######...", ".............", "...#..#..#...", "..#...#...#.."] },
  nase: { name: "Spürnase", text: "Volle Truhen in der Nähe funkeln am Bildrand.", art: ["......#......", ".....#.......", ".....#.......", "....#........", "....#........", "...#.........", "..#..........", ".#......##...", ".#...#....#..", "..###.####..."] },
  ruhig: { name: "Ruhige Hand", text: "Bäume und Felsen gehen mit weniger Schlägen kaputt.", art: ["...####......", "..######.....", ".########....", ".#####.##....", ".####...##...", "..##.....##..", "..........##.", "...........##", "............#"] },
  daumen: { name: "Grüner Daumen", text: "Im Beet wächst alles schneller, und jede Ernte bringt ein Stück mehr.", art: [".###.....###.", "#...##.##...#", "#.....#.....#", ".##...#...##.", "...##.#.##...", "......#......", "......#......", "......#......", "...#######...", ".##.......##."] },
  reste: { name: "Restekiste", text: "Jedes dritte Mal bleibt beim Bauen etwas übrig.", art: ["......#......", "......#......", "....#####....", "......#......", "......#......", ".###########.", ".#.........#.", ".#...###...#.", ".#.........#.", ".###########."] },
  naht: { name: "Festgenäht", text: "Stirbst du, bleibt alles im Gürtel bei dir.", art: ["...........##", "..........#.#", ".........#.#.", "........#.#..", ".......#.#...", "..#...#.#....", ".#.#.#.#.....", ".#..##.......", "..#..........", "...##..##..##", ".....##..##.."] },
};
const BRANCHES = [["Kampf", ["hand", "haut", "blut", "noch"]], ["Füße", ["sohlen", "atem", "rolle", "rempeln"]], ["Kopf", ["katze", "kopf", "blick", "nase"]], ["Hände", ["ruhig", "daumen", "reste", "naht"]]], SCAR_COST = [1, 2, 2, 3];
let scars = new Set(), grit = 0, earned = 0, deedsSeen = 0, scarPick = "hand", scarNews = false; // earned = alle Narben bisher, grit = Fortschritt bis zur nächsten
const scarred = id => scars.has(id), branchOf = id => BRANCHES.find(([, ids]) => ids.includes(id))[1], scarCost = id => SCAR_COST[branchOf(id).indexOf(id)];
const spentScars = () => [...scars].reduce((sum, id) => sum + scarCost(id), 0), freeScars = () => earned - spentScars(), ALL_SCARS = Object.keys(SCARS).reduce((sum, id) => sum + scarCost(id), 0);
const scarNeeds = id => { const ids = branchOf(id), i = ids.indexOf(id); return i && !scarred(ids[i - 1]) ? ids[i - 1] : null; }; // erst die Kerbe darüber
const gritNeed = n => 40 + n * 10; // so viel braucht die nächste Narbe

// PUNKTE FÜRS ÜBERLEBEN: jede Minute zählt, dazu Kämpfe, Ruinen, Rätsel und überstandene Belagerungen
const deedsNow = () => found.size * 8 + solved.size * 10 + sieges * 25;
function toughen(amount) {
  if (earned >= ALL_SCARS || vitals.dead) return; grit += amount; let fresh = 0; while (grit >= gritNeed(earned) && earned < ALL_SCARS) { grit -= gritNeed(earned); earned++; fresh++; }
  if (!fresh) return; scarNews = true; $("bag").classList.add("news"); sound("scratch"); announce(fresh > 1 ? `${fresh} Narben mehr.` : "Wieder eine Narbe mehr.", 2200); hint("scars", "Für Narben kannst du dir was in die Rinde ritzen. Der Knopf dafür ist oben im Rucksack.", 5600);
  for (let i = 0; i < 14; i++) particles.push({ x: hero.x + 2 + Math.random() * 12, y: hero.y + 14, z: 2 + Math.random() * 12, vx: 0, vy: 0, vz: 0.3 + Math.random() * 0.4, fall: 0, life: 30, color: i % 2 ? "#c8323f" : "#8c1f34", size: 1, glow: true }); save();
}
const foeGrit = ({ level = 0, chief, boss, own }) => boss ? 90 : own ? 20 : 2 + level * 2 + (chief ? 28 : 0);
STEPS.push(() => {
  if (clock % 30 === 0) { const now = deedsNow(); if (now > deedsSeen) toughen(now - deedsSeen); deedsSeen = now; }
  if (clock % MINUTE === 0) toughen(5);
});

// WAS DIE NARBEN KÖNNEN. Zahlen, die andere Dateien abfragen
const lastGasp = () => { // Noch nicht: ein tödlicher Treffer lässt dich stehen
  if (!scarred("noch") || clock < (vitals.gasp ?? 0)) return false;
  Object.assign(vitals, { gasp: clock + MINUTE * 5, life: 1, safe: clock + 100, hurtAt: clock, stun: 0 }); const [x, y] = feet(); grabbed = null; freeze = Math.max(freeze, 14); shakeScreen(9); sound("gasp"); announce("Noch nicht!", 1700);
  rings.push({ x, y: y - 6, t: 0, size: 78, life: 24, slow: true, tint: "200, 50, 63" }); burst(x, y, 9, ["#c8323f", "#8c1f34", "#f07078"], 30, 2);
  for (const foe of foes) { const far = heroFrom(foe); if (foe.gone || foe.hidden || foe.boss || far > 74 || ["still", "rise", "trapped"].includes(foe.state)) continue; stunFoe(foe, 80); foe.vx += (foe.x - x) / (far || 1) * 5; foe.vy += (foe.y - y) / (far || 1) * 5; }
  return true;
};
STEPS.push(() => { // Aus dem Weg: in der Rolle rempelst du alles um
  if (!roll || !scarred("rempeln")) return; const [x, y] = feet();
  for (const foe of foes) { if (foe.gone || foe.hidden || foe.boss || foe.popped || foe.kind.weight > 3.5 || (foe.kind.flies && foe.z > 8) || roll.hit?.has(foe) || ["still", "rise", "trapped"].includes(foe.state) || Math.hypot(foe.x - x, foe.y - y) > foe.r + 9) continue; (roll.hit ??= new Set()).add(foe); stunFoe(foe, 55); foe.vx += roll.x * 4; foe.vy += roll.y * 4; burst(foe.x, foe.y, 8, ["#988068", "#6c584a", "#f0ece0"], 9, 1.1); sound("bump", foe); shakeScreen(3); }
});
LIGHTS.heroWide = makeLight(104, [0, 0, 0], 0.88);
let chestTrail = []; // Spürnase: volle Truhen in der Nähe
STEPS.push(() => {
  if (clock % 40 || !scarred("nase")) return; const [hx, hy] = feet(), list = [];
  if (inside?.cave) for (const [x, y] of inside.chests ?? []) { if (!taken.has(x + "," + y)) list.push([x, y]); }
  else if (!inside) for (const ruin of ruinsNear()) for (let y = ruin.top; y <= ruin.bottom; y++) for (let x = ruin.left; x <= ruin.right; x++) { const { part } = tileAt(x, y); if (part && RUIN_PARTS[part].loot === "chest" && !taken.has(x + "," + y)) list.push([x, y]); }
  chestTrail = list.map(([x, y]) => [x, y, Math.hypot(x * TILE + 8 - hx, y * TILE + 8 - hy)]).filter(one => one[2] < 26 * TILE).sort((a, b) => a[2] - b[2]).slice(0, 3);
});
const twinkle = (x, y, t, color) => { const r = t < 5 || t > 19 ? 0 : t < 9 || t > 15 ? 1 : 2; ctx.fillStyle = color; ctx.fillRect(x - r, y, 1 + 2 * r, 1); ctx.fillRect(x, y - r, 1, 1 + 2 * r); };
OVER_PAINTERS.push(() => {
  if (scarred("nase")) for (const [x, y] of chestTrail) {
    if (taken.has(x + "," + y)) continue; const px = x * TILE + 8 - camera.x, py = y * TILE + 2 - camera.y, cx = viewW / 2, cy = viewH / 2, over = Math.max(Math.abs(px - cx) / (cx - 9), Math.abs(py - cy) / (cy - 34)), t = (clock + x * 17 + y * 5) % 70; if (t > 24) continue;
    if (over <= 1) twinkle(px + 3, py, t, "#ffe9a0"); else { const ex = Math.round(cx + (px - cx) / over), ey = Math.round(cy + (py - cy) / over); twinkle(ex, ey, t, "#ffd866"); }
  }
  if (!scarred("blick")) return;
  for (const foe of foes) if (!foe.gone && foe.state === "still" && (foe.kind.mimic || foe.type === "astlaeufer") && (clock + Math.round(foe.x)) % 90 < 60) { const x = Math.round(foe.x) - camera.x, y = Math.round(foe.y) - camera.y - (foe.kind.mimic ? 10 : 24); ctx.fillStyle = "#ff5050"; ctx.fillRect(x - 4, y, 2, 1); ctx.fillRect(x + 3, y, 2, 1); }
  if (inside?.niche && !taken.has(inside.niche.x + "," + inside.niche.y)) { const t = clock % 60; if (t < 24) twinkle(inside.niche.x * TILE + 5 + (clock / 60 | 0) % 3 * 4 - camera.x, inside.niche.y * TILE + 3 + (clock / 60 | 0) % 2 * 6 - camera.y, t, "#b8e0ff"); }
});
function keepScraps(needs) { // Restekiste
  if (!scarred("reste") || Math.random() > 1 / 3) return; const ids = Object.keys(needs), id = ids[Math.floor(Math.random() * ids.length)], count = Math.max(1, Math.floor(needs[id] / 2)); give(id, count); toastGain(id, count);
}

// DAS STÜCK RINDE: Fenster zum Einritzen
const CORK = ["#0e0908", "#1c1411", "#2a1f19", "#392b22", "#4a3a2d", "#5e4b3a"], PEELED = ["#6e5234", "#8a6a44", "#a88656", "#c4a270"], WELT = ["#2e2119", "#3c2c21", "#4a382a"];
const scarState = id => scarred(id) ? "learned" : scarNeeds(id) ? "locked" : freeScars() >= scarCost(id) ? "open" : "dear";
SKINS.borke = { pad: [6, 6, 9, 6], parts: "#scarTree .scar, #scarInfo", state: () => Object.keys(SCARS).map(scarState).join(), paint(p, w, h, spots) {
  const cut = (n, s, amp) => Array.from({ length: n + 14 }, (_, i) => (soft(i / 7, s) - 0.5) * amp + (soft(i / 1.9, s + 5) - 0.5) * amp * 0.5), l = cut(h, 13, 8), e = cut(h, 14, 8), t = cut(w, 15, 6), u = cut(w, 16, 8), inside = (x, y) => x >= (l[y + 6] ?? 0) && x < w + (e[y + 6] ?? 0) && y >= (t[x + 6] ?? 0) && y < h + (u[x + 6] ?? 0);
  for (let i = 0; i < 6; i++) p.dim(3 + i, h + 2 + i, w - 6 - 2 * i, 1, 0.45 - i * 0.06);
  const groove = (x, y) => { const bend = (cloudy(x / 34, y / 50, 8) - 0.5) * 12, v = cloudy((x + bend) / 6, y / 30, 9), c = Math.abs(v - 0.5), cross = cloudy(x / 13, y / 3.2, 21); return (c < 0.05 ? 0.7 : c < 0.1 ? 0.36 : 0) + (cross > 0.86 ? 0.3 : 0); };
  p.fill(-6, -6, w + 12, h + 14, inside, CORK, (x, y) => 0.66 - groove(x, y) + (cloudy(x / 3.4, y / 6, 4) - 0.5) * 0.42 + (mix(x, y, 6) - 0.5) * 0.12 - (Math.min(x, w - x) < 6 ? 0.16 : 0) - y / h * 0.1);
  p.edge(-6, -6, w + 12, h + 14, inside, "#080504", "#8a6e52", CORK[0]);
  for (let n = 0; n < 60; n++) { const y = mix(n, 1, 31) * h, side = mix(n, 2, 31) < 0.55, x = side ? mix(n, 3, 31) ** 2 * 12 : w - mix(n, 3, 31) ** 2 * 12; for (let i = 0; i < 7; i++) { const px = Math.round(x + (mix(n, i, 32) - 0.5) * 6), py = Math.round(y + (mix(n, i, 33) - 0.5) * 4); if (inside(px, py)) p.put(px, py, ["#2e4426", "#3e5a30", "#54763c", "#22341e"][Math.floor(mix(n, i, 34) * 4)]); } } // Moos an den Rändern
  const discs = spots.filter(({ part }) => part.classList.contains("scar")), info = spots.find(({ part }) => part.id === "scarInfo");
  for (const [, ids] of BRANCHES) for (let i = 1; i < ids.length; i++) { // Kerbe von einem Zeichen zum nächsten
    const a = discs.find(({ part }) => part.dataset.scar === ids[i - 1]), b = discs.find(({ part }) => part.dataset.scar === ids[i]); if (!a || !b) continue; const x = a.x + (a.w >> 1), wet = scarred(ids[i]), way = scarred(ids[i - 1]);
    for (let y = a.y + (a.h >> 1); y < b.y + (b.h >> 1); y++) { const o = Math.round((soft(y / 5, x) - 0.5) * 2); p.put(x + o - 1, y, "#0a0605"); p.put(x + o, y, wet ? "#a01c30" : way ? "#8a6a44" : "#150e0b"); p.put(x + o + 1, y, wet ? "#5c101c" : way ? "#5e452c" : "#0a0605"); p.put(x + o + 2, y, "#6a5442"); }
  }
  discs.forEach(({ part, x, y, w: a, h: b }, n) => {
    const id = part.dataset.scar, state = scarState(id), cx = x + a / 2 - 0.5, cy = y + b / 2 - 0.5, round = (px, py) => { const turn = Math.atan2(py - cy, px - cx); return Math.hypot((px - cx) / (a / 2 - 1), (py - cy) / (b / 2 - 1)) < 1 - soft((turn + 3.2) * 3, n + 50) * 0.16; };
    p.fill(x, y, a, b, round, state === "locked" ? WELT : PEELED, (px, py) => (state === "locked" ? 0.5 : state === "dear" ? 0.24 : 0.62) + (cloudy(px / 2.6, py / 11, n) - 0.5) * 0.7 - (py - y) / b * 0.24); p.edge(x, y, a, b, round, "#0a0605", null, null); for (let py = y; py < y + b; py++) for (let px = x; px < x + a; px++) if (round(px, py) && !round(px, py - 1)) p.put(px, py, state === "locked" ? "#1a120e" : "#4a3420"); // Rinde wirft Schatten
    const { art } = SCARS[id], left = Math.round(cx - art[0].length / 2 + 0.5), top = Math.round(cy - art.length / 2 + 0.5), dark = { learned: "#b01c30", open: "#241309", dear: "#241309", locked: "#17100c" }[state], light = { learned: "#f0787c", open: "#ecd0a0", dear: "#a88656", locked: "#5a4636" }[state];
    art.forEach((row, j) => [...row].forEach((key, i) => { if (key === "#" && row[i + 1] !== "#" && round(left + i + 1, top + j + 1)) p.put(left + i + 1, top + j + 1, light); })); art.forEach((row, j) => [...row].forEach((key, i) => { if (key === "#") p.put(left + i, top + j, dark); }));
    if (state !== "learned") return; for (let k = 0; k < 3; k++) { const dx = Math.round(cx + (mix(n, k, 61) - 0.5) * (a - 10)), from = Math.round(cy + b * 0.28), long = 5 + Math.floor(mix(n, k, 62) * 11); for (let i = 0; i < long; i++) p.put(dx, from + i, i > long - 3 ? "#d83848" : i % 4 ? "#a01c30" : "#7c1626"); p.put(dx + 1, from + long - 2, "#7c1626"); p.put(dx, from + long, "#5c101c"); } // blutet nach
  });
  if (info) { const { x, y, w: a, h: b } = info; p.dim(x + 2, y + b, a - 2, 3, 0.35); layLeather(p, x, y, a, b, { tones: LEATHER_DARK, r: 3, s: 24, lit: 0.62, wob: 1.2, folds: 0.6 }); p.stitch([[x + 2, y + 2], [x + a - 3, y + 2], [x + a - 3, y + b - 3], [x + 2, y + b - 3], [x + 2, y + 2]]); for (const [px, py] of [[x + 3, y + 3], [x + a - 5, y + 3], [x + 3, y + b - 5], [x + a - 5, y + b - 5]]) layStud(p, px, py); }
} };
TRIMS.scarbit = [24, 22, p => { // Knopf an der Rucksackklappe: ein Stück Rinde mit drei blutigen Kratzern
  const inside = (x, y) => x >= 1 + (soft(y / 3, 4) - 0.5) * 2 && x < 22 + (soft(y / 3, 5) - 0.5) * 2 && y >= 2 + (soft(x / 3, 6) - 0.5) * 2 && y < 20 + (soft(x / 3, 7) - 0.5) * 2; p.fill(0, 0, 24, 22, inside, CORK, (x, y) => { const c = Math.abs(cloudy(x / 4, y / 13, 9) - 0.5); return 0.8 - (c < 0.08 ? 0.5 : 0) + (mix(x, y, 3) - 0.5) * 0.3; }); p.edge(0, 0, 24, 22, inside, "#0a0605", "#8a6e52", CORK[0]);
  for (const x of [7, 11, 15]) for (let y = 5; y < 17; y++) { const px = Math.round(x + (16 - y) * 0.25), thin = y < 7 || y > 15; if (!thin) { p.put(px, y, "#c8323f"); p.put(px + 1, y, "#7c1626"); } else p.put(px, y, "#7c1626"); p.put(px - 1, y, "#120a08"); }
}];
function showScars() {
  scarNews = false; $("bag").classList.remove("news"); const free = freeScars(), { name, text } = SCARS[scarPick], cost = scarCost(scarPick), needs = scarNeeds(scarPick), learned = scarred(scarPick);
  $("scarCount").textContent = earned >= ALL_SCARS && !free ? "Alles drin" : `${free} frei`; $("scarBar").style.width = (earned >= ALL_SCARS ? 100 : Math.round(grit / gritNeed(earned) * 100)) + "%";
  $("scarTree").replaceChildren(...BRANCHES.map(([title, ids]) => { const branch = element("div", undefined, "branch"); branch.append(element("small", title), ...ids.map(id => { const button = element("button", undefined, "scar" + (id === scarPick ? " selected" : "")); button.dataset.scar = id; button.setAttribute("aria-label", SCARS[id].name + (scarred(id) ? ", eingeritzt" : "")); button.addEventListener("click", () => { scarPick = id; showScars(); }); return button; })); return branch; }));
  $("scarInfo").replaceChildren(element("h3", name), element("p", text));
  const button = element("button", learned ? "Schon drin" : needs ? "Erst die drüber" : free < cost ? `Kostet ${cost}` : `Einritzen für ${cost}`, "selected"); button.disabled = learned || !!needs || free < cost; button.addEventListener("click", () => carveScar(scarPick)); $("scarButtons").replaceChildren(button); dressPanel();
}
function carveScar(id) {
  if (scarred(id) || scarNeeds(id) || freeScars() < scarCost(id)) return false; scars.add(id); sound("scratch"); sound("cut", null, 0.6); toast(`${SCARS[id].name} eingeritzt.`, 1500); wornShown = ""; writeSave(); if (panel === "scars") showScars(); return true;
}
$("scarsOpen").addEventListener("click", () => openPanel("scars"));
remember("narben", () => ({ scars: [...scars], grit, earned }), data => {
  scars = new Set((data?.scars ?? []).filter(id => id in SCARS)); grit = data?.grit ?? 0; earned = data?.earned ?? 0; scarPick = "hand"; scarNews = false; deedsSeen = deedsNow(); chestTrail = [];
  if (!data && clock > MINUTE) { let sum = clock / MINUTE * 5 + deedsNow() + vitals.tally.foes * 3; while (sum >= gritNeed(earned) && earned < 12) { sum -= gritNeed(earned); earned++; } if (earned) { scarNews = true; cue(200, () => hint("scars", `Du hast schon ${earned === 1 ? "eine Narbe" : earned + " Narben"}. Damit kannst du dir was in die Rinde ritzen, der Knopf ist oben im Rucksack.`, 6400)); } } // für alte Spielstände zählt, was du schon überstanden hast
  $("bag").classList.toggle("news", scarNews); wornShown = "";
});
Object.assign(SOUNDS, {
  scratch: [0.5, 0.2, ...series(3, i => [rush(1500 + i * 300, 700 + i * 150, 0.13, 0.9, { q: 1.6, attack: 0.02, at: i * 0.12 })]), sing("sine", 220, 146, 0.8, 0.28, { at: 0.3, attack: 0.05 })],
  gasp: [0.6, 0.4, rush(500, 1900, 0.4, 0.8, { q: 1, attack: 0.25 }), thump(84, 40, 0.3, 1, 0.4), sing("sine", 98, 147, 0.7, 0.4, { at: 0.38, attack: 0.05 })],
  bump: [0.5, 0, thump(120, 58, 0.12, 1), rush(700, 300, 0.07, 0.7, low)],
});
HELP["Kämpfen"].splice(10, 0, ["Narben", "Fürs Durchhalten bekommst du Narben, dazu für Kämpfe, neue Ruinen und gelöste Rätsel. Oben im Rucksack hängt ein Stück Rinde. Da ritzt du dir dafür Sachen rein, die du ab dann kannst.", "Was einmal drin ist, bleibt drin, auch wenn du stirbst."]);
