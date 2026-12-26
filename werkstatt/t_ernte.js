// Spielt die ganze Kette vom Stock bis zum Seelenfäller durch
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open(L.iphone);
  const count = id => p.evaluate(id => countItem(id), id);
  await p.evaluate(() => { newWorld(4711); chunks.clear(); hero.x = start.x * 16; hero.y = start.y * 16; slots.fill(null); drops = []; });
  // Stöcke einsammeln
  await p.evaluate(() => { while (countItem("stick") < 5) { const s = bot.find((t, x, y) => itemAt(x, y) === "stick" && !blocked(x * 16, y * 16)); hero.x = s[0] * 16; hero.y = s[1] * 16; pickUp(); } });
  L.ok("5 Stöcke gesammelt", await count("stick") === 5);
  // Zweigbeißer über das echte Menü bauen
  await p.tap("#build"); await p.waitForTimeout(80);
  L.ok("Baumenü offen", await p.isVisible("#craft"));
  await p.tap('#recipes [aria-label="Zweigbeißer"]'); await p.tap("#craftButtons button:last-child"); await p.tap("#craft .close");
  L.ok("Zweigbeißer gebaut", await count("zweigbeisser") === 1 && await count("stick") === 0);
  // Baum fällen mit der echten Taste
  const spot = await p.evaluate(() => { const s = bot.find((t, x, y) => t.kind === "lindrel" && !blocked((x - 1) * 16, y * 16)); bot.beside(...s); return s; });
  const box = await p.locator("#act").boundingBox();
  await p.waitForTimeout(150);
  await p.mouse.move(box.x + 20, box.y + 20); await p.mouse.down(); await p.waitForTimeout(900);
  const mid = await p.evaluate(s => damage.get(s + "")?.hurt, spot);
  await p.waitForFunction(s => felled.has(s + ""), spot, { timeout: 25000 }).catch(() => {}); await p.mouse.up(); await p.waitForFunction(() => countItem("lindrelholz") + drops.filter(d => d.id === "lindrelholz").length > 0, null, { timeout: 15000 }).catch(() => {}); // wartet auf den Baum statt auf die Uhr
  const r = await p.evaluate(s => ({ felled: felled.has(s + ""), wood: countItem("lindrelholz") + drops.filter(d => d.id === "lindrelholz").length, solid: isSolid(...s) }), spot);
  L.ok("Halten fällt den Baum, Stumpf bleibt", mid > 0 && mid < 8 && r.felled && !r.solid, { mid, r });
  L.ok("Holz liegt da", r.wood >= 3, r);
  // Zu schwaches Werkzeug
  const weak = await p.evaluate(() => { const v = []; for (const k of ["rock0", "eldgrey"]) { bot.harvest(k); v.push(bot.words()); } return v; });
  L.ok("Meldung bei falschem Werkzeug", weak[0].includes("Kieselpicke") && weak[1].includes("Eldspalter"), weak);
  // Rest der Kette im Zeitraffer, aber mit echten Abläufen
  const log = await p.evaluate(() => {
    window.made = new Set(["zweigbeisser"]); const out = [], say = (...a) => out.push(a.join(" "));
    const need = (id, n, get) => { let i = 0; while (countItem(id) < n && i++ < 80) { const r = get(); if (typeof r === "string") { say(r); return false; } } if (countItem(id) < n) say("zu wenig", id, countItem(id)); return countItem(id) >= n; };
    const wood = kind => () => bot.harvest(kind), ore = kind => () => bot.harvest(kind, 0);
    const loose = id => () => { const s = bot.find((t, x, y) => itemAt(x, y) === id && !blocked(x * 16, y * 16), 90); if (!s) return "kein " + id; hero.x = s[0] * 16; hero.y = s[1] * 16; pickUp(); };
    const make = id => { const r = [...RECIPES].find(r => r.id === id); if (r.at.length && !stationFor(r)) { say("keine Station für", id); return; } if (!hasAll(r.needs)) { say("Material fehlt für", id, JSON.stringify(r.needs)); return; } craft(r); if (!countItem(id)) say("nicht gebaut", id); else made.add(id); };
    const tidy = () => { for (const tool of ["axe", "pick", "sword"]) { const best = toolFor({ tool, level: 1 }); slots = slots.map(s => TOOLS[s?.id]?.tool === tool && s.id !== best ? null : s); } };
    const build = id => { craft(buildables.find(r => r.id === id)); if (placing !== id) { say("Material fehlt für", id); return; } if (id !== "schmelzofen") bot.clearing(); hero.dir = id === "schmelzofen" ? "right" : "up"; pressAction(); releaseAction(); bot.steps(2); if (![...placed.values()].some(t => t.id === id)) say("nicht aufgestellt", id); };
    const smeltAll = (id, n) => { const r = RECIPES.find(r => r.id === id), had = countItem(id); for (let i = 0; i < n; i++) { if (!hasAll(r.needs)) { say("Erz fehlt", id); return; } craft(r); } const t = bot.steps(60 * 200, () => countItem(id) >= had + n); if (t < 0) say("Ofen liefert nicht", id, countItem(id)); return t; };
    try {
    const goto = zone => { for (let d = ZONES[zone].from + 12; d < 700; d += 3) for (let a = 0; a < 40; a++) { const x = Math.round(Math.cos(a / 6.3) * d), y = Math.round(Math.sin(a / 6.3) * d); if (zoneAt(depth(x, y)) === zone && !blocked(x * 16, y * 16)) { hero.x = x * 16; hero.y = y * 16; return; } } };
    need("lindrelholz", 13, wood("lindrel")); need("stick", 11, wood("lindrel")); need("pebble", 30, loose("pebble")); make("dornstecher");
    build("werkbank"); make("kieselzahn"); make("kieselpicke"); make("splitterzunge");
    build("schmelzofen");
    const base = [hero.x, hero.y];
    need("mooskupfererz", 20, ore("mooskupfer")); need("lindrelholz", 36, wood("lindrel")); need("pebble", 14, ore("rock0"));
    [hero.x, hero.y] = base; if (countItem("kohle") < 10) smeltAll("kohle", 10 - countItem("kohle")); say("Kohle:" + countItem("kohle"));
    const t = smeltAll("mooskupferbarren", 10); say("10 Barren in " + (t / 60).toFixed(0) + " s"); make("eldspalter"); make("grubenzahn"); make("moosklaue");
    tidy(); goto(1); need("eldgreyholz", 36, wood("eldgrey")); need("greyeisenerz", 20, ore("greyeisen")); need("pebble", 12, ore("rock1"));
    build("harzofen"); if (countItem("kohle") < 10) smeltAll("kohle", 10 - countItem("kohle")); smeltAll("greyeisenbarren", 10); make("rotreisser"); make("greydorn"); make("greybiss");
    tidy(); goto(2); need("greyredholz", 30, wood("greyred")); need("blutsteinerz", 30, ore("blutstein")); need("mushroom", 3, loose("mushroom")); need("eldgreyholz", 8, () => { goto(1); return bot.harvest("eldgrey"); });
    build("harzofen"); if (countItem("kohle") < 15) smeltAll("kohle", 15 - countItem("kohle")); smeltAll("blutsteinbarren", 15); build("ritualaltar"); make("aurbrecher"); make("blutdorn"); make("bluttrinker");
    tidy(); goto(3); need("aurgreyholz", 13, wood("aurgrey")); need("auriterz", 32, ore("aurit"));
    need("greyredholz", 8, () => { goto(2); return bot.harvest("greyred"); }); need("blutsteinerz", 4, () => { goto(2); return bot.harvest("blutstein"); }); need("eldgreyholz", 8, () => { goto(1); return bot.harvest("eldgrey"); }); need("pebble", 10, () => bot.harvest("rock1")); need("mushroom", 3, loose("mushroom"));
    build("harzofen"); if (countItem("kohle") < 18) smeltAll("kohle", 18 - countItem("kohle")); smeltAll("blutsteinbarren", 2); smeltAll("auritbarren", 16); build("ritualaltar"); make("seelenfaeller"); make("seelendorn"); make("seelenschnitter");
    say("Werkzeuge: " + slots.filter(s => TOOLS[s?.id]).map(s => s.id).join(" "));
    } catch (e) { say(e.message, e.stack.split("\n")[1], placed.size, [...placed.values()].map(t => t.id)); }
    return out;
  });
  console.log(log);
  const tools = await p.evaluate(() => Object.keys(TOOLS).filter(id => ["axe", "pick", "sword"].includes(TOOLS[id].tool) && !TOOLS[id].style && !TOOLS[id].heart && !made.has(id)));
  L.ok("Alle 17 Werkzeuge und Schwerter hergestellt", !tools.length, tools);
  // Abbauen gibt alles zurück
  const back = await p.evaluate(() => {
    slots.fill(null); drops = []; bot.give({ lindrelholz: 6, stick: 2 }); craft(buildables[0]); bot.clearing(); hero.dir = "up"; placeThing();
    const before = countItem("lindrelholz"), near = nearThing(t => t.id === "werkbank"); dismantle(near); bot.steps(200); return { before, wood: countItem("lindrelholz"), stick: countItem("stick"), left: !!nearThing(t => t.id === "werkbank", 30) };
  });
  L.ok("Abbauen gibt alles zurück", back.before === 0 && back.wood === 6 && back.stick === 2, back);
  // Nachwachsen
  const grow = await p.evaluate(s => {
    drops = []; const key = s + "", [x, y] = s; if (!felled.has(key)) { felled.set(key, clock); refreshTile(x, y); } hero.x = (x - 6) * 16; hero.y = y * 16; const stages = [];
    for (const n of [0, .25, .45, .65, .85]) { clock = felled.get(key) + Math.floor(GROW_TIME * n); refreshTile(x, y); stages.push(growthOf(x, y) + (isSolid(x, y) ? "fest" : "")); }
    clock = Math.ceil((felled.get(key) + GROW_TIME) / 60) * 60 + 59; hero.x = x * 16; hero.y = y * 16; update(); const near = felled.has(key); hero.x = (x - 6) * 16; clock = Math.ceil(clock / 60) * 60 + 59; update(); return { stages, near, full: !felled.has(key) && tileAt(x, y).kind === "lindrel" && isSolid(x, y) };
  }, spot);
  L.ok("Baum wächst in Stufen nach, nicht auf der Figur", grow.stages + "" === "0,1,2,3fest,4fest" && grow.near && grow.full, grow);
  // Speichern und Laden
  const same = await p.evaluate(() => {
    placed.set("3,3", { id: "schmelzofen", queue: ["kohle"], done: 5 }); damage.set("9,9", { hurt: 2, at: 1 }); drops = [{ id: "stick", count: 3, x: hero.x + 200, y: hero.y, z: 0, vx: 0, vy: 0, vz: 0, t: 0 }];
    const pack = () => JSON.stringify([slots, [...taken], [...felled], [...placed], [...damage], [...known], drops.map(d => [d.id, d.count]), clock, seed]); const a = pack(); writeSave(); startWorldBackup = localStorage.getItem(SAVE_KEY); newWorld(1); slots.fill(null); drops = []; clock = 0; load(); return a === pack();
  });
  L.ok("Speichern und Laden ergibt dasselbe", same);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 4)); L.end(); await b.close();
})();
