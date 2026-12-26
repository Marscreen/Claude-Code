// Besuch: Klopfen an der Tür, wandernde Puppen, der Wald rächt sich
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone, monsters: true });
  const spot = await p.evaluate(() => { // Haus mit Tür unten und Fenster rechts daneben, innen 4 mal 3 Kacheln
    newWorld(4711); animals = []; hinted = new Set(["wall", "fight", "eat", "plant", "roof"]); known = new Set([...buildables, ...RECIPES].map(recipeKey)); updateNests = updateWild = updateSiege = () => {}; slots.fill(null); clock = 60 * 60 * 5;
    window.quiet = () => { if (panel) closePanel(); calmHorror(); clearFoes(); drops = []; animals = []; vitals = { ...freshVitals(), hunger: 90 }; horror = freshHorror(); for (const key of ["nextStalk", "nextStorm", "nextScare", "nextDoll", "nextVisitor"]) horror[key] = 1e12; horror.knockIn = 1e12; nextMurmur = nextShade = nextPhantom = 1e12; wakeForest(); draw(); };
    window.run = (n, until) => { for (let i = 0; i < n; i++) { if (i % 10 === 0) draw(); update(); if (until?.()) return i + 1; } draw(); return until ? -1 : n; };
    const [x, y] = bot.plaza(8);
    window.home = () => { for (const key of [...placed.keys()]) placed.delete(key); for (let i = 0; i < 6; i++) for (const j of [0, 4]) placed.set(`${x + i},${y + j}`, { id: "wand", wood: "lindrel" }); for (const j of [1, 2, 3]) for (const i of [0, 5]) placed.set(`${x + i},${y + j}`, { id: "wand", wood: "lindrel" }); placed.set(`${x + 2},${y + 4}`, { id: "tuer", wood: "lindrel" }); placed.set(`${x + 3},${y + 4}`, { id: "fenster", wood: "lindrel" }); chunks.clear(); findAllRooms(); hero.x = (x + 2) * 16; hero.y = (y + 2) * 16; hero.dir = "down"; run(30); };
    quiet(); home(); return [x, y];
  });
  L.ok("Das Haus steht", await p.evaluate(([x, y]) => rooms.length === 1 && !!heroRoom && doorOf(heroRoom)?.out.join() === `${x + 2},${y + 5}` && windowOf(heroRoom)?.id === "fenster", spot));

  // Klopfen
  await p.evaluate(() => { quiet(); horror.knockIn = 5; run(20); });
  const knock = await p.evaluate(() => ({ guest: visit?.guest, panel, n: run(120, () => panel === "ask"), title: $("askTitle").textContent, buttons: [...$("askButtons").children].map(e => e.textContent).join() }));
  L.ok("Es klopft, beim ersten Mal ist es ein Mensch", knock.guest === "wanderer" && knock.panel === null && knock.n > 0 && knock.title === "Es klopft an der Tür" && knock.buttons === "Öffnen,Durchs Fenster sehen,Warten", knock);
  await p.tap('#askButtons button:has-text("Durchs Fenster sehen")');
  const seen = await p.evaluate(() => ({ picture: document.querySelector("#ask .picture")?.width, buttons: [...$("askButtons").children].map(e => e.textContent).join(), text: $("askText").textContent }));
  L.ok("Durchs Fenster sieht man, wer es ist", seen.picture === 68 && seen.buttons === "Öffnen,Warten" && /Rucksack/.test(seen.text), seen);
  await p.tap('#askButtons button:has-text("Öffnen")');
  const gift = await p.evaluate(() => ({ drops: drops.length, title: $("askTitle").textContent, text: $("askText").textContent, visit, next: horror.knockIn > 60 * 120 }));
  L.ok("Der Wanderer bringt etwas mit", gift.drops > 0 && gift.title === "Der Wanderer" && gift.visit === null && gift.next, gift);
  const all = await p.evaluate(() => {
    const out = {}; for (const id of Object.keys(GUESTS)) for (const how of ["open", "wait"]) { quiet(); home(); if (id === "hund") { addBeast("hund", hero.x + 20, hero.y + 8, { tame: true }); } startVisit(id); run(90, () => panel === "ask"); askVisit(true); const text = $("askText").textContent, before = { mind: vitals.mind }; endVisit(how); run(20); if (face) hideFace(); out[id + "/" + how] = { text: text.length > 20, visit: visit === null, foes: foes.filter(f => !f.gone).length, mind: Math.round(before.mind - vitals.mind), life: vitals.life, drops: drops.length, dolls: horror.dolls.length, out: !heroRoom }; } return out;
  });
  L.ok("Alle Besucher haben zwei Ausgänge", Object.values(all).every(o => o.text && o.visit), all);
  L.ok("Wer böse ist, greift an oder schlägt die Tür", all["maske/open"].foes === 1 && all["hund/open"].foes === 2 && all["pflanzer/open"].life === 8 && all["du/open"].out && all["puppe/open"].dolls === 1 && all["puppe/wait"].dolls === 1, all);
  const door = await p.evaluate(([x, y]) => { quiet(); home(); const part = placed.get(`${x + 2},${y + 4}`), list = []; for (let i = 0; i < 6; i++) { startVisit("maske"); run(5); endVisit("wait"); list.push(Math.round(part.hurt)); } return { list, there: placed.has(`${x + 2},${y + 4}`) }; }, spot);
  L.ok("Schläge gegen die Tür reißen sie nie ganz ein", door.there && door.list[0] > 0, door);
  const ignore = await p.evaluate(() => { quiet(); home(); startVisit("wanderer"); run(90, () => panel === "ask"); closePanel(); const n = run(2400, () => visit === null || panel === "ask" && (closePanel(), false)); return { n, visit, out: horror.knockIn }; });
  L.ok("Wer nicht antwortet, hört es noch ein paarmal", ignore.n > 500 && ignore.visit === null, ignore);
  const outside = await p.evaluate(([x, y]) => { quiet(); home(); startVisit("wanderer"); hero.x = (x + 2) * 16; hero.y = (y + 5) * 16; run(60); const met = $("askTitle").textContent === "Der Wanderer" && panel === "ask"; quiet(); home(); hero.x = (x + 2) * 16; hero.y = (y + 9) * 16; run(10); horror.knockIn = 3; run(200); const calm = visit === null && horror.knockIn === 3; for (const key of [...placed.keys()].filter(k => placed.get(k).id === "tuer")) { placed.get(key).id = "wand"; } findAllRooms(); hero.x = (x + 2) * 16; hero.y = (y + 2) * 16; run(200); return { met, calm, walled: visit }; }, spot);
  L.ok("Draußen und ohne Tür klopft niemand", outside.met && outside.calm && outside.walled === null, outside);

  // Puppen
  const dolls = await p.evaluate(([x, y]) => {
    quiet(); home(); hero.x = (x + 2) * 16; hero.y = (y + 2) * 16; bed = null; horror.nextDoll = clock; run(40); const doll = horror.dolls[0], out = { made: !!doll }; if (!doll) return out; const from = Math.hypot(doll.x - x - 2, doll.y - y - 5); out.from = Math.round(from);
    let seen = 0, moves = 0, last = doll.x + "," + doll.y; for (let i = 0; i < 40; i++) { doll.next = 0; const [px, py] = dollFeet(doll), off = offScreen(px, py, 6); run(30); const now = doll.x + "," + doll.y; if (now !== last) { moves++; if (!off) seen++; last = now; } } out.moves = moves; out.seen = seen; out.inView = !offScreen(...dollFeet(doll), 0);
    hero.x = (x + 2) * 16; hero.y = (y - 40) * 16; freeHero(); for (let i = 0; i < 80 && !doll.inside; i++) { doll.next = 0; run(30); } out.inside = doll.inside; out.room = roomAt(doll.x, doll.y) === rooms[0]; out.smile = doll.smile; return out;
  }, spot);
  L.ok("Die Puppe kommt näher, aber nie, wenn man sie sieht", dolls.made && dolls.from >= 10 && (dolls.moves > 0 || dolls.from < 14) && dolls.seen === 0, dolls);
  L.ok("Am Ende sitzt sie im Haus", dolls.inside && dolls.room && dolls.smile, dolls);
  const pick = await p.evaluate(([x, y]) => {
    quiet(); home(); const doll = addDoll(x + 3, y + 2), out = {}; hero.x = (x + 2) * 16; hero.y = (y + 2) * 16; hero.dir = "right"; run(3); target = findTarget(); out.target = target?.icon; draw(); return out;
  }, spot);
  const at = await p.evaluate(([x, y]) => { closePanel(); draw(); return [((x + 3) * 16 + 8 - camera.x) * camera.zoom, ((y + 2) * 16 + 8 - camera.y) * camera.zoom]; }, spot);
  await p.touchscreen.tap(...at); await p.waitForTimeout(60);
  const asked = await p.evaluate(() => ({ panel, title: $("askTitle").textContent, buttons: [...$("askButtons").children].map(e => e.textContent).join() }));
  L.ok("Antippen fragt, was du mit ihr machst", pick.target === "porzellan" && asked.panel === "ask" && asked.title === "Die Puppe" && asked.buttons === "Mitnehmen,Zerschlagen,Sitzen lassen", [pick, asked]);
  await p.tap('#askButtons button:has-text("Mitnehmen")');
  const burn = await p.evaluate(([x, y]) => { const out = { bag: countItem("porzellan"), left: horror.dolls.length }; const i = slots.findIndex(s => s?.id === "porzellan"); useSlot(i); out.kept = countItem("porzellan"); setThing(x + 1, y + 2, { id: "lagerfeuer" }); vitals.mind = 40; useSlot(slots.findIndex(s => s?.id === "porzellan")); out.gone = countItem("porzellan"); out.mind = vitals.mind; out.rest = horror.nextDoll > clock + 60 * 60 * 20;
    const doll = addDoll(x + 3, y + 2); askDoll(doll); out.fire = $("askButtons").firstChild.textContent; closePanel(); smashDoll(doll); out.smashed = horror.dolls.length === 0 && horror.dollRage === 1; return out; }, spot);
  L.ok("Mitnehmen, verbrennen oder zerschlagen", burn.bag === 1 && burn.left === 0 && burn.kept === 1 && burn.gone === 0 && burn.mind >= 80 && burn.rest && burn.fire === "Ins Feuer werfen" && burn.smashed, burn);
  const dream = await p.evaluate(([x, y]) => { quiet(); home(); hero.x = (x + 2) * 16; hero.y = (y + 2) * 16; setThing(x + 3, y + 1, { id: "bett" }); bed = `${x + 3},${y + 1}`; addDoll(x + 4, y + 3).inside = true; goToSleep(x + 3, y + 1); if (!sleeping) return "schläft nicht"; run(600, () => !sleeping); const doll = horror.dolls[0], out = { mind: vitals.mind, near: Math.hypot(doll.x - x - 3, doll.y - y - 1) }; placed.delete(bed); bed = null; findAllRooms(); return out; }, spot);
  L.ok("Schlafen neben einer Puppe gibt Albträume", dream.mind < 65 && dream.near < 1.6, dream);

  // Der Wald rächt sich
  const forest = await p.evaluate(([x, y]) => {
    quiet(); home(); const out = { calm: walkers.size }; for (let i = 0; i < 13; i++) angerForest(); out.before = walkers.size; angerForest(); out.woken = walkers.size; const first = [...walkers][0]; out.off = [...walkers.keys()].every(key => { const [i, j] = key.split(",").map(Number); return offScreen(i * 16 + 8, j * 16 - 6); });
    const start = [...walkers.keys()].map(key => { const [i, j] = key.split(",").map(Number); return Math.hypot(i - x - 2.5, j - y - 2); }); let jumped = 0, seen = 0; const where = new Map([...walkers].map(([key, one]) => [one.from, key]));
    for (let i = 0; i < 600; i++) { for (const one of walkers.values()) one.next = Math.min(one.next, clock + 5); run(20); for (const [key, one] of walkers) { const was = where.get(one.from); if (was && was !== key) { const [a, b] = was.split(",").map(Number), [c, d] = key.split(",").map(Number); if (Math.max(Math.abs(a - c), Math.abs(b - d)) > 1) jumped++; if (!offScreen(a * 16 + 8, b * 16 - 6, 0) || !offScreen(c * 16 + 8, d * 16 - 6, 0)) seen++; } where.set(one.from, key); } }
    out.jumped = jumped; out.seen = seen; out.start = start.map(Math.round); out.end = [...walkers.keys()].map(key => { const [i, j] = key.split(",").map(Number); return Math.round(Math.hypot(i - x - 2.5, j - y - 2)); });
    hero.x = (x + 2) * 16; hero.y = (y - 28) * 16; freeHero(); for (let i = 0; i < 800; i++) { for (const one of walkers.values()) one.next = Math.min(one.next, clock + 5); vitals.life = 12; vitals.hunger = 90; run(20); }
    out.home = [...walkers.keys()].map(key => { const [i, j] = key.split(",").map(Number); return Math.round(Math.hypot(i - x - 2.5, j - y - 2)); }); out.door = !isSolid(x + 2, y + 5) && tileAt(x + 2, y + 5).object === null; out.roomed = [...walkers.keys()].some(key => { const [i, j] = key.split(",").map(Number); return !!roomAt(i, j); });
    out.solid = [...walkers.keys()].every(key => { const [i, j] = key.split(",").map(Number); return isSolid(i, j) && tileAt(i, j).kind in TREES; }); out.sources = [...walkers.values()].every(one => { const [i, j] = one.from.split(",").map(Number); return walkers.has(one.from) || tileAt(i, j).object === null; });
    return out;
  }, spot);
  L.ok("Nach 14 Bäumen gehen Bäume los", forest.calm === 0 && forest.before === 0 && forest.woken > 0 && forest.woken < 3 && forest.off, forest);
  L.ok("Sie gehen Schritt für Schritt und nie vor deinen Augen", forest.jumped === 0 && forest.seen === 0, forest);
  L.ok("Am Ende stehen sie am Haus, aber nicht vor der Tür", Math.min(...forest.home) < 7 && forest.door && !forest.roomed && forest.solid && forest.sources, forest);
  const saved = await p.evaluate(() => { const before = [...walkers.keys()].join(); writeSave(); load(); return { same: [...walkers.keys()].join() === before, off: walkedOff.size === walkers.size }; });
  L.ok("Wandernde Bäume werden gespeichert", saved.same && saved.off, saved);
  const bleeding = await p.evaluate(() => {
    horror.knockIn = 1e12; clearFoes(); drops = []; const [key, one] = [...walkers][0], [x, y] = key.split(",").map(Number), from = one.from; hero.x = x * 16; hero.y = (y + 2) * 16; freeHero(); draw(); const grudge = horror.grudge, h = harvestAt(x, y); const out = { kind: h?.kind }; fellTree(h, x * 16 + 8, (y + 1) * 16 - 6);
    out.gone = !walkers.has(key) && !walkedOff.has(from); out.free = tileAt(x, y).object === null; out.stump = felled.has(from); out.drops = drops.map(d => d.id).sort().join(); out.grudge = horror.grudge - grudge; return out;
  }).catch(e => ({ fehler: e.message.split("\n")[0] }));
  L.ok("Ein wandernder Baum blutet, sein alter Platz wächst nach", bleeding.gone && bleeding.free && bleeding.stump && /holz/.test(bleeding.drops) && bleeding.grudge === 0, bleeding);
  const calm = await p.evaluate(() => { quiet(); horror.grudge = 12; horror.wrath = 20; run(60 * 75 * 5 + 10); return { grudge: horror.grudge, wrath: horror.wrath }; });
  L.ok("Mit der Zeit beruhigt sich der Wald", calm.grudge === 7 && calm.wrath === 14, calm);
  const late = await p.evaluate(() => { quiet(); home(); startVisit("wanderer"); run(90); const asked = panel === "ask", look = [...$("askButtons").children].find(button => button.textContent.includes("Fenster")); visit = null; look?.click(); [...$("askButtons").children].forEach(button => button.click()); const out = { asked, look: !!look, visit }; closePanel(); return out; });
  L.ok("Ist der Gast schon weg, passiert beim Antippen nichts mehr", late.asked && late.look && late.visit === null, late);
  L.ok("ohne Fehler", !errs.length, errs.slice(0, 3));
  await b.close(); L.end();
})();
