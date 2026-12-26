// Neue Welt nach langem Spiel: Die Uhr springt auf 0. Nichts darf sich noch an die alte Zeit oder die alte Welt halten
const L = require("./lib"), fs = require("fs"), path = require("path");
(async () => {
  const dir = path.join(__dirname, "..", "quelle"), code = fs.readdirSync(dir).filter(name => name.endsWith(".js")).map(name => fs.readFileSync(path.join(dir, name), "utf8")).join("\n");
  const names = [...new Set([...code.matchAll(/^(?:let|const) (.+)$/gm)].flatMap(([, line]) => [...line.matchAll(/(?:^|, )([A-Za-z_$][\w$]*) = /g)].map(([, name]) => name)))]; // alles, was oben in einer Datei steht
  const { b, p, errs } = await L.open({ ...L.iphone, monsters: true });
  const play = () => p.evaluate(() => { startWorld(); closePanel(); hinted.add("trader"); clock = 700000; vitals.safe = 1e12; hero.x = start.x * 16; hero.y = start.y * 16; for (let i = 0; i < 1200; i++) { stick.x = i % 200 < 100 ? 1 : -1; update(); if (i % 30 === 0) { draw(); announce("Meldung " + i); toastGain("stick", 1); } } stick.x = 0; startGust(5); flow.ready = true; flow.at = clock; stepsBehind = { x: 0, y: 0, next: clock + 100, left: 5 }; peeking = clock + 90; fullAt = noWoodAt = clock; omen = { kind: "glut", level: 1, at: clock }; });
  const late = () => p.evaluate(names => { // jede Zahl, die noch nach der alten Uhr aussieht
    const bad = [], look = (name, value, depth) => { if (typeof value === "number") { if (value > 650000 && value < 900000) bad.push(name + "=" + Math.round(value)); } else if (value && typeof value === "object" && depth < 3 && !(value instanceof Node) && !(ArrayBuffer.isView(value))) { const list = value instanceof Map ? [...value].slice(0, 400) : value instanceof Set ? [] : Array.isArray(value) ? value.slice(0, 400).entries() : Object.entries(value).slice(0, 80); for (const [key, one] of list) look(name + "." + key, one, depth + 1); } };
    for (const name of names) { let value; try { value = (0, eval)(name); } catch { continue; } if (typeof value !== "function" && !["seed", "hero", "camera", "images", "chunks", "SAVE_KEY"].includes(name)) look(name, value, 0); } return bad;
  }, names);
  await play(); const old = await late(); await p.evaluate(() => { startWorld(); closePanel(); }); const now = await late();
  L.ok("Vor der neuen Welt stehen überall alte Zeiten", old.length > 5, old.length); L.ok("Danach hält sich nichts mehr an die alte Uhr", !now.length, now);
  const life = await p.evaluate(() => {
    const out = {}; vitals.safe = 1e12; trader.next = 1e9; hero.x = start.x * 16; hero.y = start.y * 16; out.wind = bot.steps(60 * 60, () => gust); slots = slots.map(() => ({ id: "dornstecher", count: 1 })); out.full = give("stick", 1); toastGain("stick", 1); toastGain("stick", 1); out.gain = $("gain").textContent; bot.steps(200); toastGain("stick", 1); out.again = $("gain").textContent;
    updateFlow(); out.flow = flow.at === clock || clock - flow.at < 60; out.way = flowAt(flow.x, flow.y); return out;
  });
  L.ok("Wind, Wege und Meldungen laufen in der neuen Welt sofort", life.wind > 0 && life.wind < 60 * 60 && life.flow && life.way === 0 && life.gain === "+2 Stock" && life.again === "+1 Stock", life);
  await play(); await p.evaluate(() => { writeSave(); const data = JSON.parse(localStorage.getItem(SAVE_KEY)); data.clock = 50; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); load(); closePanel(); }); const loaded = (await late()).filter(one => !/^(vitals|horror|trader|story|nestRest|felled|nextSiege|nextWild|nextPack|moon|gathered|slain|placed|floors|sold)/.test(one));
  L.ok("Auch nach dem Laden fängt alles frisch an", !loaded.length, loaded);
  L.ok("Keine Fehler", !errs.length, errs.slice(0, 3)); await b.close(); L.end();
})();
