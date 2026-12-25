// Ein Spielstand der ersten Version muss weiterhin laden
const L = require("./lib");
(async () => {
  const old = { seed: 4711, x: 100, y: 100, dir: "up", slots: [{ id: "stick", count: 7 }, null, { id: "gibtsnicht", count: 1 }, ...Array(21).fill(null), { id: "mushroom", count: 2 }], selected: 2, taken: ["3,4", "5,6"] };
  const { b, p, errs } = await L.open({}, undefined, `if (!localStorage.getItem("sandbox-save-1")) localStorage.setItem("sandbox-save-1", ${JSON.stringify(JSON.stringify(old))});`);
  const r = await p.evaluate(() => ({ seed, stick: countItem("stick"), pilz: countItem("mushroom"), fremd: slots[2], taken: taken.size, frei: !blocked(hero.x, hero.y), nah: Math.hypot(hero.x - 100, hero.y - 100) < 80 }));
  L.ok("Alter Spielstand lädt", r.seed === 4711 && r.stick === 7 && r.pilz === 2 && r.fremd === null && r.taken === 2 && r.frei && r.nah, r);
  await b.close();
  const { b: b2, p: p2 } = await L.open({}, undefined, 'localStorage.setItem("sandbox-save-1", "{kaputt")');
  const k = await p2.evaluate(() => ({ sicherung: localStorage.getItem("sandbox-save-1-sicherung"), ok: !blocked(hero.x, hero.y) })); await b2.close();
  L.ok("Kaputter Spielstand wird aufgehoben, neue Welt startet", k.sicherung === "{kaputt" && k.ok, k);
  L.ok("keine Fehlermeldungen", !errs.length, errs); L.end();
})();
