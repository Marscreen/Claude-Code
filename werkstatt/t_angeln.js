// Angeln: auswerfen, warten, ziehen, Fänge je Gegend, unheimliche Bisse
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone, monsters: true });
  const shore = await p.evaluate(() => { // Ufer suchen: links Land, rechts mindestens vier Kacheln Wasser
    updateNests = updateWild = updateSiege = () => {}; newWorld(4711); animals = []; hinted = new Set(["wall", "fight"]); known = new Set([...buildables, ...RECIPES].map(recipeKey));
    const s = bot.find((t, x, y) => t.ground === "water" && [1, 2, 3, 4].every(i => openWater(x + i, y)) && !blocked((x - 1) * 16, y * 16) && !blocked((x - 2) * 16, y * 16), 160); hero.x = (s[0] - 1) * 16; hero.y = s[1] * 16; hero.dir = "right"; slots.fill(null); bot.give({ angel: 1 }); selected = 0; draw(); return s; });
  const [x, y] = shore;
  const icon = await p.evaluate(() => { bot.steps(1); draw(); return $("act").querySelector("img").src === ITEMS.angel.icon && !$("act").classList.contains("idle"); }); L.ok("Die Taste zeigt am Wasser die Angel", icon);
  await p.tap("#act"); await p.waitForTimeout(60);
  L.ok("Aktionstaste wirft aus", await p.evaluate(() => line?.state === "fly"));
  await p.evaluate(() => { line = null; }); const [tx, ty] = await p.evaluate(([x, y]) => { draw(); return [((x + 2) * 16 + 8 - camera.x) * camera.zoom, (y * 16 + 8 - camera.y) * camera.zoom]; }, shore); await p.touchscreen.tap(tx, ty); await p.waitForTimeout(60);
  const cast = await p.evaluate(([x, y]) => ({ state: line?.state, near: line && Math.abs(line.x - (x + 2) * 16 - 8) < 9 }), shore); L.ok("Tippen auf Wasser wirft dorthin", cast.state === "fly" && cast.near, cast);
  const early = await p.evaluate(() => { bot.steps(40); const waiting = line.state; pullLine(); return { waiting, line }; }); L.ok("Zu früh gezogen: Schnur eingeholt", early.waiting === "wait" && early.line === null, early);
  const caught = await p.evaluate(() => { pickPrize = () => "fish"; castLine(); let pulls = 0; const n = bot.steps(4000, () => { if (line?.state === "bite") { pullLine(); pulls++; } return !line; }); const flying = drops.length; bot.steps(90); return { n, pulls, flying, fish: countItem("fisch"), kind: slots[1]?.id, casts }; });
  L.ok("Untertauchen, ziehen, der Fisch fliegt ins Inventar", caught.n > 100 && caught.pulls > 0 && caught.pulls < 4 && caught.flying === 1 && caught.fish === 1 && caught.kind === "blindling" && caught.casts === 1, caught);
  const late = await p.evaluate(() => { castLine(); bot.steps(4000, () => line.state === "bite"); bot.steps(60); const out = { state: line?.state, text: bot.words() }; line = null; return out; }); L.ok("Zu spät: der Haken ist leer", late.state === "wait" && /Zu spät/.test(late.text), late);
  const stops = await p.evaluate(() => { const out = []; for (const how of [() => { stick.x = -1; }, () => { selected = 3; }, () => openPanel("inventory"), () => startRoll(-1, 0)]) { castLine(); bot.steps(30); const had = !!line; how(); bot.steps(2); out.push(had && !line); stick.x = 0; selected = 0; closePanel(); bot.steps(40); hero.dir = "right"; } return out; }); await p.evaluate(([x, y]) => { hero.x = (x - 1) * 16; hero.y = y * 16; hero.dir = "right"; roll = null; vitals.stamina = 100; }, shore);
  L.ok("Laufen, Wechseln, Fenster und Rolle holen die Schnur ein", stops.every(Boolean), stops);
  const far = await p.evaluate(([x, y]) => { castLine([x + 12, y]); return { line, text: bot.words() }; }, shore); L.ok("Zu weit geht nicht", far.line === null && /weit/.test(far.text), far);
  const { b: b2, p: p2, errs: errs2 } = await L.open({ ...L.iphone, monsters: true });
  const odds = await p2.evaluate(() => { const count = n => { casts = n; const c = {}; for (let i = 0; i < 6000; i++) { const prize = pickPrize(i % 4); c[prize] = (c[prize] ?? 0) + 1 / 60; } return c; }; return { first: count(0), later: count(9) }; });
  L.ok("Am Anfang nur Harmloses, später beißt auch anderes", !odds.first.hand && !odds.first.foe && odds.later.hand > 4 && odds.later.foe > 4 && odds.later.fish > 50 && odds.later.treasure > 4, odds);
  const zones = await p.evaluate(() => { const got = []; for (let zone = 0; zone < 4; zone++) { const seen = {}; for (let n = 0; n < 60; n++) { drops = []; line = { x: hero.x + 40, y: hero.y + 8, zone, prize: "fish", state: "bite", need: 0, pulls: 0, t: 0 }; pullLine(); seen[drops[0].id] = (seen[drops[0].id] ?? 0) + 1; } got.push(Object.entries(seen).sort((a, b) => b[1] - a[1])[0][0]); } drops = []; line = null; return got; }); L.ok("Jede Gegend hat ihren Fisch", zones.join() === "blindling,greyhecht,blutaal,goldauge", zones);
  const other = await p.evaluate(([x, y]) => { const hook = prize => { clearFoes(); drops = []; vitals.life = 12; vitals.safe = 0; vitals.hurtAt = -999; hero.x = (x - 1) * 16; hero.y = y * 16; line = { x: (x + 2) * 16 + 8, y: y * 16 + 8, zone: 0, prize, state: "bite", need: 0, pulls: 0, t: 0 }; pullLine(); }; const out = {};
    hook("hand"); out.hand = vitals.life < 12 && /zurückgezogen/.test(bot.words()); const before = hero.x; bot.steps(12); out.pulled = hero.x >= before; hook("foe"); out.foe = foes[0]?.type; out.dry = foes[0] && !foeSolid(Math.floor(foes[0].x / 16), Math.floor(foes[0].y / 16)); hook("junk"); out.junk = drops[0]?.id; hook("treasure"); out.treasure = drops[0]?.id; clearFoes(); line = null; return out; }, shore);
  L.ok("Eine Hand zieht, ein Ertrunkener klettert heraus", other.hand && other.pulled && other.foe === "ertrunkener" && other.dry, other); L.ok("Krempel und Schätze", ["stick", "knochen", "fetzen", "pebble"].includes(other.junk) && ["mooskupferbarren", "mooskupfererz", "samen", "ei"].includes(other.treasure), other);
  const draws = await p.evaluate(() => { for (const dir of ["down", "up", "left", "right"]) { hero.dir = dir; for (const state of ["fly", "wait", "bite", "fight"]) { line = { x: hero.x + 40, y: hero.y, zone: 0, prize: "fish", state, need: 0, pulls: 0, t: 5, wait: 99 }; draw(); } } line = null; draw(); return true; }); L.ok("Rute und Schnur in jede Richtung", draws);
  L.ok("keine Fehlermeldungen", !errs.length && !errs2.length, [...errs, ...errs2].slice(0, 3));
  await b.close(); await b2.close(); L.end();
})();
