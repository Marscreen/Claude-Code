// Muster für neue Fenster, im echten Spiel gezeichnet: O=Zielordner node werkstatt/stil/muster.js rucksack_inventar rucksack_wirt papier_inventar … → x_<name>.png
const L = require("../lib.js"), fs = require("fs"), path = require("path"), load = require("./lade.js");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone });
  await p.evaluate(glyphs => { window.RINDE = glyphs; }, load(path.join(__dirname, "text.txt")));
  await p.addScriptTag({ path: path.join(__dirname, "pinsel.js") });
  for (const name of process.argv.slice(2)) {
    await p.evaluate(() => { document.querySelectorAll(".muster").forEach(c => c.remove()); document.querySelectorAll("body > *").forEach(e => { e.style.visibility = ""; }); });
    for (const one of ["rucksack", name.split("_")[0]]) await p.addScriptTag({ path: path.join(__dirname, "m_" + one + ".js") });
    await p.evaluate(async name => { window.requestAnimationFrame = () => 0; await window.MUSTER[name](); }, name); await p.waitForTimeout(60);
    await p.screenshot({ path: `${process.env.O || "."}/x_${name}.png` });
  }
  console.log(errs.slice(0, 4)); await b.close();
})();
