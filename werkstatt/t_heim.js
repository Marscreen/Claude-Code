// Zuhause: Kiste, Bett, Kochen, Felder, Vogelscheuche
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone });
  const at = async (x, y) => p.evaluate(([x, y]) => { draw(); return [(x * 16 + 8 - camera.x) * camera.zoom, (y * 16 + 8 - camera.y) * camera.zoom]; }, [x, y]);
  const tapTile = async (x, y) => { const [px, py] = await at(x, y); await p.touchscreen.tap(px, py); await p.waitForTimeout(60); await p.evaluate(() => { bot.steps(3); draw(); }); };
  const spot = await p.evaluate(() => { newWorld(4711); animals = []; known = new Set([...buildables, ...RECIPES].map(recipeKey)); hinted = new Set(["wall", "fight", "eat", "plant", "roof"]); slots.fill(null); return bot.plaza(6); });
  const [x, y] = spot;

  // Bauen aus dem Reiter "Zuhause"
  await p.evaluate(() => { bot.give({ lindrelholz: 9, eldgreyholz: 9, fetzen: 6, pebble: 9, stick: 12 }); hero.dir = "right"; });
  await p.tap("#build"); await p.tap('#tabs [aria-label="Zuhause"]');
  const names = await p.$$eval("#recipes .slot", list => list.map(e => e.getAttribute("aria-label")));
  L.ok("Reiter Zuhause zeigt alles", names.join() === "Kiste,Bett,Lagerfeuer,Vogelscheuche,Wurzeltor,Funkgerät,Herr Knopf,Angel" && await p.textContent("#craftTitle") === "Zuhause", names);
  await p.tap('#recipes [aria-label="Kiste"]'); await p.tap("#craftButtons button"); await tapTile(x + 2, y);
  const built = await p.evaluate(([x, y]) => ({ thing: placed.get(`${x + 2},${y}`)?.id, wood: countItem("holz") }), spot);
  L.ok("Kiste aufstellen kostet 8 Holz, egal welches", built.thing === "kiste" && built.wood === 10, built);

  // Kiste benutzen
  await p.evaluate(([x, y]) => { slots.fill(null); bot.give({ beere: 5, knochen: 3, dornstecher: 1, fackel: 9 }); hero.x = (x + 1) * 16; hero.y = y * 16; hero.dir = "right"; }, spot);
  await tapTile(x + 2, y);
  L.ok("Antippen öffnet die Kiste", await p.isVisible("#chestGrid") && await p.textContent("#bagTitle") === "Kiste" && await p.isHidden("#newWorld"));
  await p.tap('[data-slot="0"]'); await p.tap('[data-slot="2"]');
  const inside = await p.evaluate(() => ({ chest: chest.items.filter(Boolean).map(s => s.id + s.count).join(), bag: slots.filter(Boolean).map(s => s.id + s.count).join() }));
  L.ok("Ein Tipp legt den Stapel hinein", inside.chest === "beere5,dornstecher1" && inside.bag === "knochen3,fackel9", inside);
  await p.evaluate(() => bot.give({ beere: 4 })); await p.tap("#sortIn");
  L.ok("Gleiches hinein", await p.evaluate(() => chest.items[0].count === 9 && countItem("beere") === 0));
  await p.tap('[data-slot="25"]'); L.ok("Ein Tipp nimmt es wieder heraus", await p.evaluate(() => chest.items[0] === null && countItem("beere") === 9));
  const box = async n => { const r = await (await p.$(`[data-slot="${n}"]`)).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const drag = async (from, to) => { const c = await p.context().newCDPSession(p), [a, z] = [await box(from), await box(to)], touch = (type, q) => c.send("Input.dispatchTouchEvent", { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] }); await touch("touchStart", a); for (let i = 1; i < 6; i++) await touch("touchMove", [a[0] + (z[0] - a[0]) * i / 5, a[1] + (z[1] - a[1]) * i / 5]); await touch("touchEnd"); };
  await drag(1, 38); L.ok("Ziehen in die Kiste", await p.evaluate(() => chest.items[13]?.id === "knochen" && !slots[1]));
  const kept = await p.evaluate(([x, y]) => { closePanel(); writeSave(); load(); const items = placed.get(`${x + 2},${y}`).items; return { items: items.filter(Boolean).map(s => s.id), length: items.length }; }, spot);
  L.ok("Inhalt übersteht das Speichern", kept.items.join() === "dornstecher,knochen" && kept.length === 20, kept);
  const safe = await p.evaluate(([x, y]) => { bot.peace(); slots.fill(null); bot.give({ stick: 3 }); vitals.life = 1; hurtHero(5, 0, 0); respawn(); const items = placed.get(`${x + 2},${y}`).items.filter(Boolean).length; ghosts = []; return { items, bag: slots.filter(Boolean).length }; }, spot);
  L.ok("Beim Tod bleibt die Kiste voll", safe.items === 2 && safe.bag === 0, safe);
  const gone = await p.evaluate(([x, y]) => { drops = []; hero.x = (x - 4) * 16; hero.y = (y + 4) * 16; openChest(x + 2, y); $("chestAway").click(); return { drops: drops.map(d => d.id).sort().join(), thing: placed.has(`${x + 2},${y}`) }; }, spot);
  L.ok("Abbauen gibt alles heraus", gone.drops === "dornstecher,knochen,lindrelholz" && !gone.thing, gone);

  // Bett
  const night = await p.evaluate(([x, y]) => {
    drops = []; slots.fill(null); hero.x = (x + 1) * 16; hero.y = y * 16; bot.give({ lindrelholz: 6, fetzen: 3 }); placing = "bett"; placeThing([x + 2, y]);
    for (const [i, j] of [[0, -2], [1, -2], [2, -2], [3, -2], [0, -1], [3, -1], [0, 0], [3, 0], [0, 1], [3, 1], [0, 2], [1, 2], [2, 2], [3, 2]]) if (!placed.has(`${x + i},${y + j}`)) setThing(x + i, y + j, { id: "wand", wood: "lindrel" });
    findAllRooms(); setThing(x + 5, y, { id: "pflanze", kind: "auge", grown: 0 }); setThing(x + 6, y, { id: "schmelzofen", queue: ["kohle", "kohle"], done: 0 });
    vitals.life = 3; vitals.hunger = 80; clock = 1000; vitals.hurtAt = -999; askBed(x + 2, y); const title = $("askTitle").textContent, first = bed; $("askButtons").firstChild.click();
    const before = clock; let dark = 0; bot.steps(400, () => { dark = Math.max(dark, sleepShade()); return !sleeping; });
    return { title, first, bed, dark, life: vitals.life, hunger: vitals.hunger, clock: clock - before, grown: placed.get(`${x + 5},${y}`).grown, coal: drops.filter(d => d.id === "kohle").reduce((n, d) => n + d.count, 0), queue: placed.get(`${x + 6},${y}`).queue.length };
  }, spot);
  L.ok("Schlafen heilt und lässt Zeit vergehen", night.title === "Bett" && night.bed === `${x + 2},${y}` && night.dark === 1 && night.life === 12 && night.hunger < 67 && night.clock > 14400 && night.grown >= 14400 && night.coal === 2 && night.queue === 0, night);
  const wake = await p.evaluate(([x, y]) => { bot.peace(); hero.x = (x - 6) * 16; hero.y = (y + 5) * 16; vitals.life = 1; vitals.safe = 0; hurtHero(5, 0, 0); respawn(); const near = Math.hypot(hero.x / 16 - x - 2, hero.y / 16 - y); return { near, blocked: blocked(hero.x, hero.y) }; }, spot);
  L.ok("Nach dem Tod wacht man am Bett auf", wake.near < 2 && !wake.blocked, wake);
  const uneasy = await p.evaluate(([x, y]) => { clock += 999; spawnFoe("wurzling", hero.x + 60, hero.y, { state: "chase" }); goToSleep(x + 2, y); const awake = !sleeping; clearFoes(); dismantle({ x: x + 2, y, key: `${x + 2},${y}`, thing: placed.get(`${x + 2},${y}`) }); return { awake, bed, spot: cellAt(...homeSpot().map(n => n / 16)) === halls[0] }; }, spot);
  L.ok("Kein Schlaf bei Gefahr, ohne Bett wieder die Hütte", uneasy.awake && uneasy.bed === null && uneasy.spot, uneasy);
  const outside = await p.evaluate(([x, y]) => { bot.peace(); for (const key of [...placed.keys()]) placed.delete(key); chunks.clear(); findAllRooms(); hero.x = x * 16; hero.y = y * 16; setThing(x + 2, y, { id: "bett" }); vitals.hunger = 90; clock += 999; let woken = 0; for (let n = 0; n < 30; n++) { goToSleep(x + 2, y); if (!sleeping) return "schläft nicht"; if (sleeping.visit) { bot.steps(80); woken += !sleeping && foes.length > 0; } sleeping = null; clearFoes(); vitals.hurtAt = -999; } placed.delete(`${x + 2},${y}`); refreshTile(x + 2, y); return woken; }, spot);
  L.ok("Unter freiem Himmel kommt manchmal Besuch", outside > 2 && outside < 20, outside);

  // Kochen
  await p.evaluate(([x, y]) => { drops = []; slots.fill(null); setThing(x + 1, y, { id: "lagerfeuer" }); hero.x = x * 16; hero.y = y * 16; hero.dir = "right"; bot.give({ fleisch: 2, augenruebe: 1, mushroom: 1, blindling: 1, goldauge: 1 }); }, spot);
  await tapTile(x + 1, y); await p.tap('#recipes [aria-label="Totengräbereintopf"]');
  const recipe = await p.textContent("#recipe"); L.ok("Rezept zeigt Wirkung und Zutaten", /\+75/.test(recipe) && /\+3/.test(recipe) && /Augenrübe 1\/1/.test(recipe), recipe);
  await p.tap("#craftButtons button:last-child"); await p.waitForTimeout(80); L.ok("Kochen heißt Kochen", (await p.textContent("#craftButtons button:last-child")) === "Kochen" && /Auf dem Feuer: Totengräbereintopf/.test(await p.textContent("#ovenText")));
  await p.tap('#recipes [aria-label="Gebratener Fisch"]'); await p.tap("#craftButtons button:nth-last-child(2)"); await p.tap("#craft .close");
  const cooked = await p.evaluate(() => { bot.steps(1200); return { stew: countItem("eintopf"), fish: countItem("bratfisch"), raw: countItem("fisch") }; });
  L.ok("Eintopf und zwei Fische sind gar", cooked.stew === 1 && cooked.fish === 2 && cooked.raw === 0, cooked);
  const eaten = await p.evaluate(() => {
    const eat = id => { slots.fill(null); bot.give({ [id]: 1 }); useSlot(0); return !slots[0]; }, out = {};
    vitals.hunger = 10; vitals.life = 4; out.stew = eat("eintopf") && vitals.hunger === 85 && vitals.heal === 6; bot.steps(200); out.healed = vitals.life > 9;
    vitals.hunger = 50; for (const [id, buff] of [["spiess", "glow"], ["augensuppe", "sight"], ["fingerfood", "breath"]]) out[id] = eat(id) && buffed(buff);
    vitals.stamina = 100; startRoll(1, 0); out.breath = vitals.stamina === 88; bot.steps(30); lights.length = 0; draw(); out.glow = lights.some(([kind]) => kind === "torch"); clock += BUFF_TIME + 1; out.over = !buffed("glow");
    for (const id of Object.keys(MEALS)) { vitals.hunger = 5; vitals.life = 6; if (!eat(id) || (ITEMS[id].eat.hunger ? vitals.hunger < 14 : !vitals.heal)) out.bad = id; }
    vitals.hunger = 100; vitals.life = maxLife(); vitals.mind = 20; clock += 300; out.tea = eat("tee") && vitals.mind > 60; clock += 300; vitals.mind = 100; out.full = !eat("eintopf");
    out.words = Object.keys(MEALS).every(id => effectOf(ITEMS[id]).querySelectorAll("canvas, img, i").length > 0 && /\d|½/.test(effectOf(ITEMS[id]).textContent));
    return out;
  });
  L.ok("Essen sättigt, heilt und wirkt nach", Object.entries(eaten).every(([key, value]) => value === true), eaten);

  // Felder
  await p.evaluate(([x, y]) => { drops = []; placed.clear(); chunks.clear(); slots.fill(null); hero.x = x * 16; hero.y = y * 16; hero.dir = "right"; bot.give({ samen: 9, knochen: 4 }); select(0); vitals.hunger = 90; const t = tileAt(x + 1, y); t.ground = "grass"; tileAt(x + 1, y + 1).ground = "grass"; tileAt(x + 2, y).ground = "gravel"; }, spot);
  await tapTile(x + 1, y); await tapTile(x + 1, y + 1); await tapTile(x + 2, y);
  const sown = await p.evaluate(([x, y]) => ({ a: placed.get(`${x + 1},${y}`), b: placed.get(`${x + 1},${y + 1}`), c: placed.get(`${x + 2},${y}`), left: countItem("samen") }), spot);
  L.ok("Samen einpflanzen, nur auf Gras und Erde", sown.a?.id === "pflanze" && sown.b?.kind in { auge: 1, zahn: 1, kohl: 1, finger: 1, kuerbis: 1 } && !sown.c && sown.left === 7, sown);
  const grow = await p.evaluate(([x, y]) => {
    const plant = placed.get(`${x + 1},${y}`), stages = [plantStage(plant)]; for (let n = 0; n < 5; n++) { growPlants(PLANT_TIME / 5 + 1); stages.push(plantStage(plant)); }
    const kinds = {}; for (let n = 0; n < 400; n++) { const { kind } = THINGS.pflanze.fresh(); kinds[kind] = (kinds[kind] ?? 0) + 1; }
    const other = placed.get(`${x + 1},${y + 1}`); other.grown = 0; select(1); tendPlant(x + 1, y + 1); const bone = plantStage(other) === 1 && countItem("knochen") === 3;
    other.grown = 0; setThing(x + 3, y + 3, { id: "vogelscheuche" }); growPlants(1000); const watched = other.grown; other.grown = 0;
    return { stages, kinds, bone, watched };
  }, spot);
  L.ok("Pflanzen wachsen in fünf Stufen", grow.stages.join() === "0,0,1,2,3,4" && Object.keys(grow.kinds).length === 5, grow); L.ok("Knochen düngt, Vogelscheuche beschleunigt", grow.bone && grow.watched === 1600, grow);
  await tapTile(x + 1, y); const reaped = await p.evaluate(([x, y]) => { bot.steps(90); return { gone: !placed.has(`${x + 1},${y}`), crop: Object.values(PLANTS).some(({ crop }) => countItem(crop) > 0), seeds: countItem("samen") }; }, spot);
  L.ok("Ernte gibt Frucht und Samen", reaped.gone && reaped.crop && reaped.seeds > 7, reaped);
  const scare = await p.evaluate(([x, y]) => { const thing = placed.get(`${x + 3},${y + 3}`), seen = new Set(); let moved = 0; draw(); const still = thing.look ?? 0; bot.steps(200, () => { draw(); return false; }); const watched = (thing.look ?? 0) === still; for (let n = 0; n < 6; n++) { const old = thing.look ?? 0; hero.x += 9000; bot.steps(180); hero.x -= 9000; draw(); moved += (thing.look ?? 0) !== old; seen.add(thing.look); } return { watched, moved, seen: seen.size }; }, spot);
  L.ok("Die Vogelscheuche bewegt sich nur ungesehen", scare.watched && scare.moved === 6 && scare.seen > 1, scare);
  const pumpkin = await p.evaluate(([x, y]) => { slots.fill(null); hero.x = x * 16; hero.y = y * 16; bot.give({ blutkuerbis: 1 }); selected = 0; placeSelected([x, y + 1]); draw(); const lit = placed.get(`${x},${y + 1}`)?.id === "grinser" && lights.some(([kind]) => kind.startsWith("lamp")); pickThing(x, y + 1); return { lit, back: countItem("blutkuerbis") }; }, spot);
  L.ok("Grinskürbis lässt sich aufstellen und leuchtet", pumpkin.lit && pumpkin.back === 1, pumpkin);
  const loot = await p.evaluate(() => { const got = new Set(); for (const table of ["chest", "bed", "coffin", "skeleton", "crate", "urn"]) for (let n = 0; n < 300; n++) for (const [id] of rollLoot(table, 0)) got.add(id); return ["samen", "fetzen", "knochen"].filter(id => !got.has(id)); });
  L.ok("Samen, Stoff und Knochen liegen schon in den ersten Ruinen", !loot.length, loot);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3));
  await b.close(); L.end();
})();
