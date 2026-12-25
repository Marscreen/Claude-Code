// Räume: Türen, Möbel, Verfolger vor der Tür, Tod drinnen, Klopfen, Speichern
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open(L.iphone);
  await p.evaluate(() => {
    newWorld(4711); furnish(); hinted.add("fight");
    window.go = (x, y, n, until) => { stick.x = x; stick.y = y; const steps = bot.steps(n, until); stick.x = stick.y = 0; return steps; };
    window.atDoor = i => { const place = places[halls[i].def.place]; if (inside) { arrive(place.doorX, place.doorY); } hero.x = place.doorX * 16; hero.y = place.doorY * 16 + 6; hero.dir = "up"; travel = null; wayRest = false; };
    window.enter = i => { atDoor(i); const n = go(0, -1, 200, () => inside === halls[i] && !travel); return n; };
  });
  const doors = await p.evaluate(() => [0, 1, 2].map(i => { const into = enter(i), hall = inside?.hall, dir = hero.dir, free = !blocked(hero.x, hero.y); bot.steps(3); const out = go(0, 1, 200, () => !inside && !travel); const place = places[halls[i].def.place]; return { into, hall, dir, free, out, near: Math.abs(hero.x / 16 - place.doorX) + Math.abs(hero.y / 16 - place.doorY), stays: (bot.steps(60), !inside) }; }));
  L.ok("Durch jede Tür hinein und wieder hinaus", doors.every((d, i) => d.into > 0 && d.into < 90 && d.hall === i && d.dir === "up" && d.free && d.out > 0 && d.near < 1.5 && d.stays), doors);
  const reach = await p.evaluate(() => halls.map(hall => { // alles, was man benutzen kann, ist erreichbar, und man kommt überall wieder hinaus
    const from = hall.door ? [hall.door[0], hall.door[1] - 1] : [hall.left + 1, hall.top + 3], seen = new Set([from.join()]), queue = [from], miss = [];
    while (queue.length) { const [x, y] = queue.pop(); for (const [a, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b2, k = X + "," + Y; if (seen.has(k) || isSolid(X, Y)) continue; seen.add(k); queue.push([X, Y]); } }
    for (let y = hall.top; y <= hall.bottom; y++) for (let x = hall.left; x <= hall.right; x++) {
      const tile = tileAt(x, y), part = tile.part && RUIN_PARTS[tile.part]; if (!tile.half && !(part?.act && !tile.half) && !tile.thing) continue; if (tile.half && !part) continue;
      const close = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1]].some(([a, b2]) => seen.has(x + a + "," + (y + b2))) || (part.wide === 2 && [1, 2].some(a => seen.has(x + a + "," + y) || seen.has(x + a + "," + (y + 1))));
      if (!close && !["wirt", "funker", "holzfaeller", "witwe", "spielerA", "spielerB"].includes(tile.part)) miss.push(tile.part ?? tile.thing.id);
    }
    return { name: hall.plan.name, floor: seen.size, miss };
  }));
  L.ok("Alle Möbel sind erreichbar", reach.every(r => !r.miss.length && r.floor > 25), reach);
  const hut = await p.evaluate(() => {
    enter(0); const out = {}, { left, top } = halls[0], key = (x, y) => `${left + x},${top + y}`;
    out.gift = placed.get(key(7, 2)).items.filter(Boolean).map(s => s.id + s.count).join(); openChest(left + 7, top + 2); out.away = $("chestAway").hidden; closePanel();
    askBed(left + 1, top + 2); out.bed = [...$("askButtons").children].map(b => b.textContent).join(); $("askButtons").firstChild.click(); vitals.hunger = 90; bot.steps(500, () => !sleeping); out.slept = bed === key(1, 2);
    slots.fill(null); bot.give({ fleisch: 2, fackel: 3, lindrelholz: 10 }); hero.x = (left + 4) * 16; hero.y = (top + 3) * 16; hero.dir = "up"; bot.steps(2); out.target = target && findTarget()?.icon; openCraft("kamin"); recipe = RECIPES.find(r => r.id === "braten"); showCraft(); out.cook = $("craftButtons").textContent; craft(RECIPES.find(r => r.id === "braten")); closePanel(); bot.steps(60 * 12); out.meat = countItem("braten");
    selected = slots.findIndex(s => s?.id === "fackel"); placeSelected([left + 4, top + 5]); out.torch = placed.get(key(4, 5))?.id; buildPart("wand", left + 5, top + 6); out.wall = !!placed.get(key(5, 6)); out.toast = bot.words(); draw();
    out.door = canPlace(left + 4, top + 7, "fackel"); pressWall(); releaseWall(); out.quick = [...placed.values()].some(t => t.id === "wand"); return out;
  });
  L.ok("Hütte: Kiste, Bett und Kamin sind fest und benutzbar", hut.gift === "fackel4,beere6,verband1" && hut.away && hut.bed === "Schlafen" && hut.slept && hut.meat === 1, hut);
  L.ok("Hütte: Licht aufstellen ja, Wände nein, Tür bleibt frei", hut.torch === "fackel" && !hut.wall && !hut.quick && !hut.door && hut.toast.includes("drinnen"), hut);
  const chase = await p.evaluate(() => {
    const out = {}; atDoor(1); bot.steps(2); const foe = spawnFoe("verlorener", hero.x + 60, hero.y + 60, { state: "chase" }), x = foe.x; out.in = go(0, -1, 200, () => inside === halls[1] && !travel); out.gone = foes.length; out.pound = !!pound; out.told = ""; bot.steps(300, () => { out.told += bot.words(); }); draw();
    out.out = go(0, 1, 200, () => !inside && !travel); out.back = foes.includes(foe) && Math.abs(foe.x - x) < 80; clearFoes(); atDoor(1); siege = { t: 0, foes: [] }; go(0, -1, 60); out.held = !inside; siege = null; bot.steps(5); return out;
  });
  L.ok("Verfolger bleiben draußen, hämmern an die Tür und sind später noch da", chase.in > 0 && chase.gone === 0 && chase.pound && chase.told.includes("Tür") && chase.back, chase); L.ok("Bei einer Belagerung ist die Tür zu", chase.held, chase);
  const dead = await p.evaluate(() => {
    clearFoes(); enter(1); slots.fill(null); bot.give({ knochen: 3 }); vitals.life = 1; vitals.safe = 0; vitals.hurtAt = -999; hurtHero(9, hero.x, hero.y); const ghost = ghosts.at(-1), { doorX, doorY } = places[1]; respawn(); draw();
    return { ghost: Math.hypot(ghost.x / 16 - doorX, ghost.y / 16 - doorY), home: inside === halls[0], free: !blocked(hero.x, hero.y), life: vitals.life };
  });
  L.ok("Wer drinnen stirbt, findet seine Sachen vor der Tür", dead.ghost < 1.5 && dead.home && dead.free && dead.life > 0, dead);
  const dog = await p.evaluate(() => { const place = places[0]; arrive(place.doorX, place.doorY); travel = null; const pet = theDog(); Object.assign(pet, { tame: true, stay: false, x: hero.x + 20, y: hero.y + 20 }); enter(0); bot.steps(30); const near = heroFrom(pet) < 60; pet.stay = true; go(0, 1, 200, () => !inside && !travel); bot.steps(30); return { near, stays: heroFrom(pet) > 9999, tame: pet.tame }; });
  L.ok("Der Hund kommt mit hinein, wenn er nicht warten soll", dog.near && dog.stays, dog);
  const guests = await p.evaluate(() => { const out = {}; enter(0); for (const id of Object.keys(GUESTS)) { visit = null; travel = null; vitals.dead = 0; clearFoes(); arrive(halls[0].left + 4, halls[0].top + 5); bot.steps(2); startVisit(id); bot.steps(300, () => visit?.asked); if (!visit) { out[id] = "Besuch weg"; continue; } askVisit(); const buttons = [...$("askButtons").children]; out[id] = buttons.map(b => b.textContent).join("|"); buttons[1]?.click(); const look = $("askText").textContent.length; closePanel(); askVisit(true); $("askButtons").firstChild.click(); bot.steps(200); draw(); closePanel(); out[id] += look > 10 ? "" : " ohne Blick"; vitals.life = 12; } visit = null; clearFoes(); return out; });
  L.ok("An der Hütte klopft es, Fenster und Tür funktionieren", Object.values(guests).every(text => text.includes("Fenster") && !text.includes("ohne")), guests);
  const store = await p.evaluate(() => { travel = null; closePanel(); vitals.dead = 0; if (inside) go(0, 1, 200, () => !inside && !travel); enter(1); bot.steps(5); writeSave(); const at = [hero.x, hero.y].join(); const pack = () => JSON.stringify([...placed].sort()), before = pack(); load(); const out = { same: at === [hero.x, hero.y].join(), inside: inside === halls[1], room: heroRoom === halls[1].room, placed: before === pack() }; const data = JSON.parse(localStorage.getItem(SAVE_KEY)); data.placed = data.placed.filter(([, t]) => !t.fixed); data.x = 0; data.y = 640; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); load(); out.old = [...placed.values()].filter(t => t.fixed).map(t => t.id).join(); out.out = !inside; return out; });
  L.ok("Speichern drinnen, alte Spielstände bekommen die Möbel", store.same && store.inside && store.room && store.placed && store.old === "bett,kamin,kiste,kamin" && store.out, store);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
