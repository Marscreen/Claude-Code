// Wind: ruhig wiegt sich alles unregelmäßig, bei einer Böe lehnen sich alle in dieselbe Richtung. Dazu Vielfalt.
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open();
  const r = await p.evaluate(() => {
    newWorld(4711); hero.x = start.x * 16; hero.y = start.y * 16; nextGust = 1e9;
    const trees = []; for (let y = -14; y < 14; y++) for (let x = -14; x < 14; x++) { const X = start.x + x, Y = start.y + y, t = tileAt(X, Y); if (t.kind in TREES) trees.push([t, X, Y]); }
    const bends = () => trees.map(([t, x, y]) => bendOf(t, x, y, 1));
    const calm = []; for (let i = 0; i < 40; i++) { bot.steps(15); calm.push(bends()); }
    const both = calm.filter(row => row.some(b => b > 0) && row.some(b => b < 0)).length;
    const moving = trees.filter((_, i) => new Set(calm.map(row => row[i])).size > 1).length;
    const max = Math.max(...calm.flat().map(Math.abs));
    startGust(6); const dir = gust.dir; let best = 0, power = 0; for (let i = 0; i < 300; i++) { bot.steps(1); const row = bends(), same = row.filter(b => Math.sign(b) === dir).length / row.length; if (same > best) { best = same; power = row.reduce((a, b) => a + Math.abs(b), 0) / row.length; } }
    const leaves = particles.filter(q => q.float).length;
    let end = 0; while (gust && end++ < 900) bot.steps(1);
    const planned = (nextGust - clock) / 60; nextGust = clock + 5; bot.steps(6); const auto = !!gust;
    const seen = {}; for (let y = -60; y < 60; y++) for (let x = -60; x < 60; x++) { const t = tileAt(start.x + x, start.y + y); if (t.object) seen[t.object] = 1; for (const d of t.decor) seen[d.image] = 1; }
    const kinds = Object.keys(seen), n = s => kinds.filter(k => k.startsWith(s)).length;
    // umgestürzter Stamm und toter Baum lassen sich zerlegen
    slots.fill(null); drops = []; addItem("eldspalter"); const a = bot.harvest("log"), s1 = countItem("stick"), b2 = bot.harvest("deadtree"), s2 = countItem("stick");
    return { baeume: trees.length, both, moving, max, best, power, leaves, ende: !gust || auto, planned, auto, formen: { lindrel: n("lindrel"), busch: n("bush"), fels: n("rock"), blumen: n("flower"), klein: kinds.length }, a, b2, s1, s2 };
  });
  console.log(r);
  L.ok("ruhig: jeder Baum bewegt sich, mal nach links, mal nach rechts", r.both > 25 && r.moving > r.baeume * 0.9 && r.max <= 3, r);
  L.ok("Böe: alle Bäume lehnen sich gemeinsam", r.best === 1 && r.power > 3.5, r);
  L.ok("Blätter fliegen, Böe endet und kommt wieder", r.leaves > 5 && r.planned >= 15 && r.planned <= 57 && r.auto, r);
  L.ok("viele Formen im Startwald", r.formen.lindrel === 8 && r.formen.busch >= 8 && r.formen.fels >= 12 && r.formen.blumen > 60, r.formen);
  L.ok("Stamm und toter Baum geben Stöcke", r.a > 0 && r.b2 > 0 && r.s1 >= 1 && r.s2 >= r.s1 + 2, r);
  const bare = await p.evaluate(() => Object.keys(ITEMS).filter(id => !images[id]?.width || !ITEMS[id].icon)); L.ok("Jeder Gegenstand hat ein Bild", !bare.length, bare);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
