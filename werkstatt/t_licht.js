// Fackeln und Laterne: herstellen, tragen, abbrennen, aufstellen, mitnehmen, speichern
const L = require("./lib");
(async () => {
  const { b, c, p, errs } = await L.open(L.iphone), cdp = await c.newCDPSession(p), wait = ms => p.waitForTimeout(ms);
  const T = (type, ...pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y]) => ({ x, y })) });
  const tap = async at => { await T("touchStart", at); await wait(40); await T("touchEnd"); await wait(90); };
  await p.evaluate(() => { newWorld(4711); hero.x = start.x * 16; hero.y = start.y * 16; slots.fill(null); drops = []; bot.clearing(2); bot.give({ stick: 1, kohle: 1 }); craft(RECIPES.find(r => r.id === "fackel")); });
  L.ok("1 Stock und 1 Kohle geben 4 Fackeln", await p.evaluate(() => countItem("fackel") === 4 && !countItem("stick") && !countItem("kohle")));
  await wait(60);
  const seen = await p.evaluate(() => { selected = 4; draw(); const dark = lights[0][0]; select(0); draw(); return { dark, held: lights[0][0], toast: $("toast").textContent }; });
  L.ok("Fackel in der Hand macht heller", seen.dark === "hero" && seen.held.startsWith("heldTorch") && seen.toast.includes("Aufstellen"), seen);
  const floor = await p.evaluate(() => [(hero.x + 24 - camera.x) * camera.zoom, (hero.y + 8 - camera.y) * camera.zoom]);
  await tap(floor);
  const put = await p.evaluate(() => ({ n: countItem("fackel"), key: [...placed].find(([, thing]) => !thing.fixed)?.[0], solid: isSolid(Math.round(hero.x / 16) + 1, Math.round(hero.y / 16)) }));
  L.ok("Tippen auf den Boden stellt eine Fackel auf, man kann durchlaufen", put.n === 3 && put.key && !put.solid, put);
  await tap(floor);
  L.ok("Nochmal tippen nimmt sie wieder mit", await p.evaluate(() => countItem("fackel") === 4 && ![...placed.values()].some(thing => !thing.fixed)));
  await p.evaluate(() => { hero.dir = "right"; }); await wait(60);
  const act = await p.locator("#act").boundingBox(); await tap([act.x + 30, act.y + 30]);
  L.ok("Aktionstaste stellt sie vor die Figur", await p.evaluate(() => [...placed.values()].filter(thing => !thing.fixed).length === 1 && countItem("fackel") === 3));
  const r = await p.evaluate(() => {
    const out = {}; // abbrennen
    torchLeft = 3; bot.steps(3); out.nach = countItem("fackel"); out.neu = torchLeft;
    slots.fill(null); addItem("laterne"); addItem("kohle", 2); selected = 0; bot.steps(2); out.licht = heldLight(); out.kohle = countItem("kohle"); out.fuel = slots[0].fuel;
    slots[0].fuel = 1; bot.steps(3); out.kohle2 = countItem("kohle"); slots[0].fuel = 1; bot.steps(3); out.aus = heldLight(); out.toast = $("toast").textContent;
    // Laterne hinstellen, Rest bleibt gespeichert
    addItem("kohle"); bot.steps(700); hero.dir = "left"; const spot = placeSpot(); placeSelected(spot); out.steht = placed.get(spot + "")?.fuel > 0 && !countItem("laterne");
    writeSave(); const before = JSON.stringify([...placed]); load(); out.gleich = before === JSON.stringify([...placed]); pickThing(...spot); out.zurueck = slots.find(s => s?.id === "laterne")?.fuel > 0;
    // Fackel direkt neben einem Baum stört das Fällen nicht
    const t = bot.find((t, x, y) => t.kind === "lindrel" && !blocked((x - 1) * 16, y * 16)); bot.beside(...t); const [dx, dy] = FACING[hero.dir], hx = Math.round(hero.x / 16), hy = Math.round(hero.y / 16); setThing(hx, hy, { id: "fackel" }); out.ziel = findTarget()?.kind; pickThing(hx, hy);
    return out;
  });
  L.ok("Fackel brennt ab, nächste wird genommen", r.nach === 2 && r.neu > 10000, r);
  L.ok("Laterne nimmt sich Kohle und geht ohne aus", r.licht === "lamp" && r.kohle === 1 && r.kohle2 === 0 && r.aus === null && r.toast.includes("Kohle"), r);
  L.ok("Laterne hinstellen, speichern, mitnehmen", r.steht && r.gleich && r.zurueck, r);
  L.ok("Fackel stört beim Fällen nicht", r.ziel === "lindrel", r);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
