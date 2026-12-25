// Leben, Hunger, Essen, Rüstung, Ausweichen, Blocken, Tod und das alte Ich
const L = require("./lib");
(async () => {
  const { b, c, p, errs } = await L.open(L.iphone);
  const cdp = await c.newCDPSession(p), touch = (type, ...points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y]) => ({ x, y, id: 0 })) });
  await p.evaluate(() => { newWorld(4711); slots.fill(null); hero.x = start.x * 16; hero.y = start.y * 16; bot.plaza(6); });
  const life = await p.evaluate(() => {
    const out = {}, fresh = () => Object.assign(vitals, freshVitals(), { worn: { head: null, chest: null, feet: null } });
    fresh(); bot.steps(3600); out.hunger = vitals.hunger;
    fresh(); vitals.life = 6; vitals.hunger = 90; bot.steps(3000); out.heilt = vitals.life;
    fresh(); vitals.hunger = 0; bot.steps(9000); out.verhungert = vitals.life; fresh();
    return out;
  });
  L.ok("Hunger sinkt in 20 Minuten", life.hunger < 95.2 && life.hunger > 94.8, life); L.ok("Satt heilt langsam", life.heilt > 9 && life.heilt < 12, life); L.ok("Hunger macht schwach, tötet aber nicht", life.verhungert === 2, life);
  // Essen: Platz in der Leiste zweimal antippen
  await p.evaluate(() => { bot.peace(); slots.fill(null); vitals.hunger = 50; bot.give({ stick: 1, beere: 3, fleisch: 2, verband: 2 }); });
  await p.tap('[data-slot="1"]'); const one = await p.evaluate(() => [selected, vitals.hunger > 50]); await p.tap('[data-slot="1"]'); await p.waitForTimeout(60);
  const eaten = await p.evaluate(() => ({ hunger: vitals.hunger, left: countItem("beere") })); L.ok("Zweimal tippen isst eine Beere", one[0] === 1 && !one[1] && eaten.hunger > 58 && eaten.left === 2, [one, eaten]);
  const food = await p.evaluate(() => { const out = {}; vitals.life = 9; useSlot(2); out.roh = vitals.life; vitals.life = 3; useSlot(3); bot.steps(400); out.verband = vitals.life; vitals.life = 12; const n = countItem("verband"); useSlot(3); out.gespart = countItem("verband") === n; vitals.hunger = 99; useSlot(1); out.satt = countItem("beere"); return out; });
  L.ok("Rohes Fleisch tut weh", food.roh === 8, food); L.ok("Verband heilt vier Herzen, aber nur wenn nötig", food.verband >= 11 && food.verband <= 12 && food.gespart, food); L.ok("Satt isst man nicht weiter", food.satt === 2, food);
  await p.tap("#bag"); await p.evaluate(() => { vitals.hunger = 40; }); await p.tap('[data-slot="1"]'); await p.tap('[data-slot="1"]'); L.ok("Essen geht auch im Inventar", await p.evaluate(() => vitals.hunger > 48 && countItem("beere") === 1)); await p.tap("#bag");
  const bush = await p.evaluate(() => {
    const at = bot.find((t, x, y) => berriesAt(x, y) && !blocked((x - 1) * 16, y * 16)); bot.beside(...at); slots.fill(null);
    const found = usableAt(...at); pressAction(at); bot.steps(3); releaseAction(); bot.steps(70);
    const got = countItem("beere"), bare = !berriesAt(...at) && !!PROPS[tileAt(...at).object + "x"]; draw(); clock += 60 * 60 * 8 + 1; return { found: found?.icon, got, bare, back: berriesAt(...at) };
  });
  L.ok("Beeren pflücken, Busch wächst nach", bush.found === "beere" && bush.got > 0 && bush.got < 4 && bush.bare && bush.back, bush);
  // Rüstung
  const armor = await p.evaluate(() => {
    const out = {}; slots.fill(null); bot.plaza(6); Object.assign(vitals, freshVitals()); const [x, y] = [Math.round(hero.x / 16), Math.round(hero.y / 16)]; setThing(x + 1, y - 1, { id: "ritualaltar" });
    bot.give({ auritbarren: 10, knochen: 4 }); for (const place of ["head", "chest", "feet"]) craft(RECIPES.find(r => r.id === armorId(place, "aurit")));
    out.an = Object.values(vitals.worn).join(); out.share = armorShare(); const before = images.downStand; hurtHero(5, hero.x, hero.y); out.life = vitals.life; vitals.safe = 0; out.look = images.downStand === before;
    out.rezepte = RECIPES.filter(r => ITEMS[r.id].wear).length; dismantle(nearThing(t => t.id === "ritualaltar")); return out;
  });
  L.ok("Rüstung wird gleich angelegt und schützt", armor.an === "helmaurit,panzeraurit,stiefelaurit" && Math.abs(armor.share - 0.58) < 0.001 && Math.abs(armor.life - 9.9) < 0.01 && armor.rezepte === 12, armor);
  await p.evaluate(() => { Object.assign(vitals, { hurtAt: -999, px: 0, py: 0, stun: 0 }); }); await p.tap("#bag"); await p.tap('#worn [data-worn="chest"]'); const off = await p.evaluate(() => [vitals.worn.chest, countItem("panzeraurit")]); await p.tap("#bag"); L.ok("Antippen legt die Rüstung ab", !off[0] && off[1] === 1, off);
  // Rolle: schneller Wisch
  let from, mid; for (let n = 0; n < 4 && !mid?.roll; n++) { // auf einem ausgelasteten Rechner ist der Wisch manchmal zu langsam
    await p.evaluate(() => { slots.fill(null); Object.assign(vitals, freshVitals()); bot.plaza(6); draw(); }); from = await p.evaluate(() => hero.x);
    await touch("touchStart", [150, 300]); await touch("touchMove", [190, 300]); await touch("touchMove", [230, 302]); await touch("touchEnd"); await p.waitForTimeout(40); mid = await p.evaluate(() => ({ roll: !!roll, safe: roll ? hurtHero(3, hero.x, hero.y) : null })); await p.waitForTimeout(600);
  }
  const rolled = await p.evaluate(() => ({ way: hero.x, stamina: vitals.stamina, life: vitals.life })); L.ok("Schneller Wisch rollt ab, dabei trifft nichts", mid.roll && mid.safe === "safe" && rolled.way - from > 34 && rolled.way - from < 80 && rolled.life === 12, [from, mid, rolled]);
  const tired = await p.evaluate(() => { vitals.stamina = 10; const no = startRoll(1, 0); vitals.stamina = 100; const out = [no]; for (let i = 0; i < 5; i++) { if (startRoll(i % 2 ? -1 : 1, 0)) out.push(1); bot.steps(21); } return out; }); L.ok("Rollen kostet Ausdauer", tired[0] === false && tired.length === 5, tired);
  // Blocken
  const block = await p.evaluate(() => {
    const out = {}, set = () => { Object.assign(vitals, freshVitals()); clearFoes(); guard.held = false; guard.up = -99; bot.steps(20); hero.dir = "right"; }, [x, y] = feet(); hinted.add("fight");
    set(); pressGuard(); bot.steps(30); out.block = [hurtHero(3, x + 20, y), vitals.life, vitals.stamina]; set(); pressGuard(); bot.steps(30); out.hinten = hurtHero(3, x - 20, y); set(); pressGuard(); bot.steps(4); out.perfekt = hurtHero(3, x + 20, y); set(); pressGuard(); bot.steps(4); out.boden = hurtHero(3, x + 20, y, { pierce: true });
    set(); pressGuard(); bot.steps(30); vitals.stamina = 5; hurtHero(3, x + 20, y); out.bricht = [vitals.stun > 0, vitals.life, guarding()]; releaseGuard(); set(); return out;
  });
  L.ok("Blocken kostet Ausdauer statt Leben", block.block[0] === "block" && block.block[1] === 12 && block.block[2] < 80, block); L.ok("Von hinten hilft kein Block", block.hinten === "hit" && block.boden === "hit", block); L.ok("Im richtigen Moment pariert", block.perfekt === "parry", block); L.ok("Ohne Ausdauer bricht die Deckung", block.bricht[0] && block.bricht[1] === 12 && !block.bricht[2], block);
  const parry = await p.evaluate(() => { clearFoes(); Object.assign(vitals, freshVitals()); const s = bot.plaza(6), foe = spawnFoe("verlorener", hero.x + 34, hero.y + 11, { state: "chase" }); foe.cool = 0; bot.steps(300, () => foe.state === "hit"); faceTo(foe.x, foe.y); pressGuard(); bot.steps(12, () => foe.state === "stun"); releaseGuard(); return { state: foe.state, stun: foe.stun, life: vitals.life }; });
  L.ok("Perfekter Block lässt den Gegner taumeln", parry.state === "stun" && parry.stun > 100 && parry.life === 12, parry);
  await p.evaluate(() => { clearFoes(); hinted.add("fight"); showSword(); }); await p.waitForTimeout(50); const box = await p.locator("#guard").boundingBox(); await touch("touchStart", [box.x + 20, box.y + 20]); await p.waitForTimeout(60); const on = await p.evaluate(() => guarding()); await touch("touchEnd"); await p.waitForTimeout(40); L.ok("Schildtaste hält und lässt los", on && !(await p.evaluate(() => guarding())));
  // Tod und altes Ich
  const dead = await p.evaluate(() => {
    clearFoes(); Object.assign(vitals, freshVitals()); slots.fill(null); bot.give({ greybiss: 1, lindrelholz: 30, laterne: 1 }); slots[2].fuel = 500; vitals.worn.head = "helmgreyeisen"; dressHero(); vitals.life = 1; const at = feet();
    hurtHero(4, hero.x, hero.y, { cause: "Wurzling" }); const out = { dead: !!vitals.dead, empty: slots.every(s => !s) && !vitals.worn.head, ghosts: ghosts.length, items: ghosts[0]?.items.length, near: Math.hypot(ghosts[0].x - at[0], ghosts[0].y - at[1]), text: $("deathCause").textContent, shown: !$("death").hidden };
    const x = hero.x; stick.x = 1; bot.steps(30); stick.x = 0; out.still = hero.x === x; draw(); return out;
  });
  L.ok("Tod: alles weg, Bildschirm erscheint", dead.dead && dead.empty && dead.ghosts === 1 && dead.items === 4 && dead.near < 1 && dead.shown && dead.still && dead.text.includes("Wurzling"), dead);
  await p.waitForTimeout(1600); await p.tap("#wake"); const woke = await p.evaluate(() => ({ home: inside === halls[0], life: vitals.life, hidden: $("death").hidden, blocked: blocked(hero.x, hero.y) })); L.ok("Aufwachen in der Hütte", woke.home && woke.life === 12 && woke.hidden && !woke.blocked, woke);
  const own = await p.evaluate(() => {
    const g = ghosts[0]; hero.x = g.x - 60; hero.y = g.y - 11; freeHero(); draw(); bot.steps(60); const foe = foes.find(f => f.own); if (!foe) return "kein Geist"; const hp = foe.max; vitals.safe = 1e9; bot.steps(200); draw(); const states = foe.state;
    foe.hurt(999, 0, 0, {}); bot.steps(150); return { hp, states, ghosts: ghosts.length, sword: countItem("greybiss"), wood: countItem("lindrelholz"), fuel: slots.find(s => s?.id === "laterne")?.fuel > 0, head: vitals.worn.head, left: foes.length };
  });
  L.ok("Altes Ich besiegt: alles kommt zurück", own.ghosts === 0 && own.sword === 1 && own.wood === 30 && own.fuel && own.head === "helmgreyeisen" && !own.left, own);
  const three = await p.evaluate(() => { for (let i = 0; i < 5; i++) { slots.fill(null); addItem("stick", i + 1); vitals.life = 1; vitals.safe = 0; vitals.hurtAt = -999; hurtHero(4, hero.x, hero.y); if (i < 4) respawn(); } writeSave(); const n = ghosts.length, first = ghosts[0].items[0].count; load(); return { n, first, dead: vitals.dead, life: vitals.life, ghosts: ghosts.length }; });
  L.ok("Höchstens drei Geister, Laden weckt auf", three.n === 3 && three.first === 3 && !three.dead && three.life === 12 && three.ghosts === 3, three);
  const saved = await p.evaluate(() => { Object.assign(vitals, { life: 7.5, hunger: 33, hearts: 8 }); vitals.worn.feet = "stiefelblutstein"; gathered.set("5,5", clock + 100); slain.set("1,2", 5); defeated.add(3); nestRest.set("3,3", clock + 9); const pick = () => JSON.stringify([vitals.life, vitals.hunger, vitals.hearts, vitals.worn, [...gathered], [...slain], [...defeated], [...nestRest], nextSiege, ghosts]); const a = pick(); writeSave(); load(); return a === pick() ? true : [a, pick()]; });
  L.ok("Leben und Monster werden gespeichert", saved === true, saved);
  const old = await p.evaluate(() => { const data = JSON.parse(localStorage.getItem(SAVE_KEY)); for (const key of ["vitals", "ghosts", "nestRest", "nestLeft", "slain", "defeated", "gathered", "nextSiege", "sieges", "nextWild"]) delete data[key]; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); return load() && vitals.life === 12 && nextSiege > clock && !ghosts.length; });
  L.ok("Alter Spielstand bekommt volles Leben", old === true, old);
  L.ok("keine Fehlermeldungen", !errs.length, errs); L.end(); await b.close();
})();
