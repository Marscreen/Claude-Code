// Hausbau mit echten Berührungen: ziehen, abreißen, Wandtaste, Räume mit Dach, Tür, Fenster, Steg, Speichern
const L = require("./lib");
(async () => {
  const { b, c, p, errs } = await L.open(L.iphone), cdp = await c.newCDPSession(p), wait = ms => p.waitForTimeout(ms);
  const T = (type, ...pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id: id ?? 0 })) });
  await p.evaluate(() => { newWorld(4711); slots.fill(null); drops = []; foes = []; placed.clear(); known = new Set([...buildables, ...RECIPES].map(recipeKey)); window.plaza = bot.plaza(6); hero.y += 32; });
  await wait(60);
  L.ok("ohne Holz keine Wandtaste", !await p.isVisible("#wall"));
  await p.tap("#house"); await wait(40);
  L.ok("Baumodus zeigt neun Teile", await p.locator("#parts .slot").count() === 9 && await p.isHidden("#hotbar"));
  // Punkt auf dem Bildschirm für eine Kachel relativ zum Platz
  const at = (dx, dy) => p.evaluate(([dx, dy]) => [((plaza[0] + dx) * 16 + 8 - camera.x) * camera.zoom, ((plaza[1] + dy) * 16 + 8 - camera.y) * camera.zoom], [dx, dy]);
  const drag = async (...tiles) => { const pts = []; for (const [x, y] of tiles) pts.push(await at(x, y)); await T("touchStart", pts[0]); for (const q of pts.slice(1)) await T("touchMove", q); await T("touchEnd"); await wait(40); };
  const thing = (dx, dy) => p.evaluate(([dx, dy]) => placed.get(`${plaza[0] + dx},${plaza[1] + dy}`)?.id ?? null, [dx, dy]);
  const wood = () => p.evaluate(() => countItem("holz"));
  await drag([-2, -3]); L.ok("ohne Holz entsteht nichts", await thing(-2, -3) === null && /Holz/.test(await p.textContent("#toast")));
  await p.evaluate(() => bot.give({ lindrelholz: 60 })); await wait(30);
  L.ok("mit Holz erscheint die Wandtaste", await p.isVisible("#wall"));
  await drag([-3, -4], [2, -4]); // ein einziger schneller Wisch
  L.ok("ein schneller Strich baut sechs Wände", await wood() === 54 && await thing(-3, -4) === "wand" && await thing(2, -4) === "wand", await wood());
  await drag([-3, -3], [-3, 0]); await drag([2, -3], [2, 0], [-2, 0]);
  L.ok("geschlossener Raum bekommt ein Dach", await p.evaluate(() => rooms.length === 1 && rooms[0].tiles.size === 12 && rooms[0].walls.size === 18), await p.evaluate(() => rooms.map(r => [r.tiles.size, r.walls.size])));
  L.ok("jedes Teil kostet 1 Holz", await wood() === 60 - 18, await wood());
  await drag([0, 0]); L.ok("Strich auf einer Wand reißt sie ab, Holz zurück, Dach weg", await thing(0, 0) === null && await wood() === 43 && await p.evaluate(() => rooms.length === 0));
  await p.tap('#parts [aria-label="Tür"]'); await drag([0, 0]);
  L.ok("Tür schließt den Raum", await thing(0, 0) === "tuer" && await p.evaluate(() => rooms.length === 1));
  await p.tap('#parts [aria-label="Fenster"]'); await drag([-1, -4]); L.ok("Fenster geht nicht in eine Wand hinein", await thing(-1, -4) === "wand");
  await p.tap('#parts [aria-label="Abriss"]'); await drag([-1, -4]); await p.tap('#parts [aria-label="Fenster"]'); await drag([-1, -4]); L.ok("nach dem Abriss passt das Fenster", await thing(-1, -4) === "fenster" && await p.evaluate(() => rooms.length === 1));
  await p.tap('#parts [aria-label="Boden"]'); await drag([-2, -3], [1, -3], [1, -2], [-2, -2], [-2, -1], [1, -1]);
  L.ok("Boden im ganzen Raum", await p.evaluate(() => floors.size) === 12, await p.evaluate(() => floors.size));
  await drag([0, -6]); L.ok("zu weit weg geht nicht", /weit/.test(await p.textContent("#toast")));
  // Laufen mit dem Kreis links, während ein zweiter Finger baut
  const s = await p.locator("#stick").boundingBox(), sx = s.x + s.width / 2, sy = s.y + s.height / 2, x0 = await p.evaluate(() => hero.x);
  await p.tap('#parts [aria-label="Zaun"]');
  await T("touchStart", [sx, sy, 0]); await T("touchMove", [sx + 40, sy, 0]); await wait(120); const q = await at(3, -3); await T("touchStart", [sx + 40, sy, 0], [...q, 1]); await wait(200); await T("touchEnd");
  L.ok("laufen und bauen gleichzeitig", await p.evaluate(x0 => hero.x > x0 + 10, x0) && await p.evaluate(() => [...placed.values()].some(t => t.id === "zaun")), await p.evaluate(x0 => [hero.x - x0, [...placed.values()].length], x0));
  await p.tap("#house"); L.ok("Baumodus lässt sich schließen", await p.isVisible("#hotbar"));
  // Tür: hinein, das Dach verschwindet
  const door = await p.evaluate(() => { hero.x = plaza[0] * 16; hero.y = (plaza[1] + 2) * 16; hero.dir = "up"; bot.steps(60); const outside = [heroRoom, rooms[0].alpha]; held.add("ArrowUp"); bot.steps(48); held.clear(); bot.steps(60); return { outside: outside[0] === null && outside[1] > 0.9, inside: heroRoom === rooms[0], alpha: rooms[0].alpha, y: hero.y / 16 - plaza[1] }; });
  L.ok("durch die Tür ins Haus, Dach wird durchsichtig", door.outside && door.inside && door.alpha < 0.05, door);
  const wall = await p.evaluate(() => { held.add("ArrowLeft"); bot.steps(200); held.clear(); return hero.x / 16 - plaza[0]; }); L.ok("Wände halten auf", wall > -2.5 && wall < -1.5, wall);
  // Wandtaste
  await p.evaluate(() => { hero.x = plaza[0] * 16; hero.y = (plaza[1] + 4) * 16; hero.dir = "down"; bot.steps(2); });
  const box = await p.locator("#wall").boundingBox(), W = [box.x + box.width / 2, box.y + box.height / 2], count = () => p.evaluate(() => [...placed.values()].filter(t => t.id === "wand").length), n = await count();
  await T("touchStart", W); await wait(50); await T("touchEnd"); await wait(30); L.ok("Wandtaste stellt eine Wand vor die Figur", await count() === n + 1 && await thing(0, 5) === "wand", await count() - n);
  await T("touchStart", W); await wait(50); await T("touchEnd"); await wait(30); L.ok("noch einmal drücken nimmt sie weg", await count() === n);
  await T("touchStart", W); await wait(420); await T("touchEnd"); await wait(30); L.ok("halten baut drei Wände", await count() === n + 3, await count() - n);
  // Speichern, anderes Holz, Steg
  const x = await p.evaluate(() => {
    const out = {}, pack = () => JSON.stringify([[...placed].filter(([, t]) => !t.fixed).map(([k, t]) => [k, t.id, t.wood]), [...floors], rooms.map(r => [r.tiles.size, r.walls.size, r.left, r.top])]), a = pack(); writeSave(); load(); out.same = a === pack();
    out.queue = rooms.length; slots.fill(null); bot.give({ eldgreyholz: 5 }); const s = bot.find((t, x, y) => t.ground === "water" && tileAt(x + 1, y).ground === "water" && !isSolid(x - 1, y), 160);
    hero.x = (s[0] - 1) * 16; hero.y = s[1] * 16; const before = isSolid(...s); out.steg = buildPart("boden", ...s) && before && !isSolid(...s); out.holz = floors.get(s + ""); hero.x = s[0] * 16; out.trocken = !removePart(...s); return out;
  });
  L.ok("Speichern und Laden behält Haus und Dach", x.same && x.queue === 1, x); L.ok("Steg auf dem Wasser mit Eldgrey-Holz, unter den Füßen bleibt er", x.steg && x.holz === "eldgrey" && x.trocken, x);
  const speed = await p.evaluate(() => { newWorld(4711); plaza = bot.plaza(6); bot.give({ lindrelholz: 99 }); const t = performance.now(); hero.x = plaza[0] * 16; hero.y = plaza[1] * 16; for (let i = 0; i < 20; i++) { buildPart("wand", plaza[0] + 4, plaza[1] - 3 + i % 6); removePart(plaza[0] + 4, plaza[1] - 3 + i % 6); } return (performance.now() - t) / 40; });
  L.ok("ein Teil braucht weniger als 3 ms", speed < 3, speed);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
