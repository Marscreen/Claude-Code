// Ruinen: 120 verschiedene, begehbare Grundrisse, sauberer Platz in der Welt, Beute nur einmal
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open(L.iphone);
  const plans = await p.evaluate(() => {
    const bad = [], names = new Set(), shapes = new Set(), known = " #%:DFTmnX.,~=" + Object.keys(RUIN_PARTS).filter(key => key.length === 1).join("");
    let count = 0, chests = 0;
    RUIN_PLANS.forEach((list, kind) => list.forEach((plan, index) => {
      const at = (x, y) => plan.rows[y]?.[x] ?? " ", text = plan.rows.join("/"), who = RUIN_KINDS[kind].name + " " + (index + 1) + " " + plan.name;
      count++; names.add(plan.name); shapes.add(text);
      if (plan.width > 21 || plan.height > 20) bad.push([who, "zu groß", plan.width, plan.height]);
      for (const letter of text) if (letter !== "/" && !known.includes(letter)) bad.push([who, "Buchstabe", letter]);
      const nests = [...text].filter(l => l === "n").length, guard = [...text].filter(l => l === "X").length;
      if (nests < 1 || (index === GUARDIAN) !== (guard === 1)) bad.push([who, "Nester", nests, guard]);
      if (index === GUARDIAN && (nests < 4 || !text.includes("C") || !text.includes("i"))) bad.push([who, "Hüter"]);
      if (text.includes("C")) chests++;
      // Von außen muss man zu jedem Nest, zum Hüter und neben jede Truhe kommen
      const solid = (x, y) => { const l = at(x, y); return "#%FT=".includes(l) || !!RUIN_PARTS[l]?.solid && !RUIN_PARTS[l].breaks; };
      const seen = new Set(["-1,-1"]), queue = [[-1, -1]];
      while (queue.length) { const [x, y] = queue.pop(); for (const [a, b2] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b2, k = X + "," + Y; if (X < -1 || Y < -1 || X > plan.width || Y > plan.height || seen.has(k) || solid(X, Y)) continue; seen.add(k); queue.push([X, Y]); } }
      plan.rows.forEach((row, y) => [...row].forEach((letter, x) => {
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b2]) => seen.has((x + a) + "," + (y + b2)));
        if ("nX".includes(letter) && !seen.has(x + "," + y)) bad.push([who, "Nest unerreichbar", x, y]);
        if ("CiaLE".includes(letter) && !near) bad.push([who, "unerreichbar", letter, x, y]);
      }));
    }));
    return { bad: bad.slice(0, 12), count, names: names.size, shapes: shapes.size, chests };
  });
  console.log(plans);
  L.ok("120 verschiedene Grundrisse mit eigenem Namen", plans.count === 120 && plans.names === 120 && plans.shapes === 120, plans);
  L.ok("alle Grundrisse sind begehbar, Nester und Truhen erreichbar", !plans.bad.length, plans.bad);

  const art = await p.evaluate(() => {
    const bad = [];
    RUIN_KINDS.forEach((kind, k) => {
      const check = (name, rows) => rows.forEach((row, y) => { if (row.length !== rows[0].length) bad.push([kind.id, name, y, "Länge"]); for (const key of row) if (key !== "." && key[0] !== "#" && !kind.colors[key]) bad.push([kind.id, name, y, key]); });
      for (const [name, paint] of [...Object.entries(RUIN_ART), ...Object.entries(RUIN_FLAT)]) for (let v = 0; v < 6; v++) check(name, paint(v, kind.wooden));
      check("sigil", paintSigil());
      RUIN_PLANS[k]?.forEach((plan, i) => { for (let row = 0; row < plan.height; row += 2) check(plan.name, paintRuinRow(plan.rows, row, k, i)); });
      for (const part of Object.values(RUIN_PARTS)) if (part.art !== "lantern" && !RUIN_ART[partArt(part, k)] && !RUIN_FLAT[part.art]) bad.push([part.art, "fehlt"]);
    });
    for (const table of Object.values(LOOT)) for (const [id] of table.items) for (const zone of [0, 1, 2, 3]) if (!ITEMS[HERE[id]?.[zone] ?? id]) bad.push([id, zone, "Beute"]);
    return bad.slice(0, 9);
  });
  L.ok("alle Bilder und Beutestücke gibt es", !art.length, art);

  const world = await p.evaluate(() => {
    const out = { fail: [], count: 0, near: [], kinds: new Map(), guards: 0, twins: 0 };
    for (let s = 1; s <= 24; s++) {
      newWorld(s * 7919);
      if (guardians.size !== 8) out.fail.push([s, "Hüter", guardians.size]);
      let near = Infinity; const seen = [];
      for (const [id, kind] of guardians) { const ruin = ruinField(...id.split(",").map(Number)); if (ruin?.kind !== kind || ruin.index !== GUARDIAN) out.fail.push([s, "Halle fehlt", id]); else out.kinds.set(kind * 15 + GUARDIAN, 1); }
      for (let fy = -9; fy <= 9; fy++) for (let fx = -9; fx <= 9; fx++) {
        const ruin = ruinField(fx, fy); if (!ruin) continue;
        out.count++; if (ruin.guard) out.guards++; out.kinds.set(ruin.kind * 15 + ruin.index, 1);
        near = Math.min(near, Math.hypot((ruin.left + ruin.right) / 2 - places[0].doorX, (ruin.top + ruin.bottom) / 2 - places[0].doorY));
        for (const [a, b2, what] of seen) if (Math.abs(a - fx) < 3 && Math.abs(b2 - fy) < 3 && what === ruin.kind * 15 + ruin.index) out.twins++;
        seen.push([fx, fy, ruin.kind * 15 + ruin.index]);
        if (ruin.left < fx * RUIN_FIELD || ruin.right >= (fx + 1) * RUIN_FIELD || ruin.top < fy * RUIN_FIELD || ruin.bottom >= (fy + 1) * RUIN_FIELD) out.fail.push([s, "ragt heraus", fx, fy]);
        for (let y = ruin.top; y <= ruin.bottom; y++) for (let x = ruin.left; x <= ruin.right; x++) {
          const letter = ruin.plan.rows[y - ruin.top][x - ruin.left];
          if (letter !== " " && (laneDistance(x, y) < 5 || roadDistance(x, y) < 2 || nearPlace(x, y))) out.fail.push([s, "auf dem Weg", ruin.plan.name, x, y]);
        }
        if (s <= 6 && Math.abs(fx) < 5 && Math.abs(fy) < 5) for (let y = ruin.top; y <= ruin.bottom; y++) for (let x = ruin.left; x <= ruin.right; x++) { // steht alles so da wie geplant?
          const letter = ruin.plan.rows[y - ruin.top][x - ruin.left], tile = tileAt(x, y);
          if (letter !== " " && (tile.ruin !== ruin || ("#%".includes(letter)) !== (tile.object === "wall") || (letter === "D" && isSolid(x, y)))) out.fail.push([s, ruin.plan.name, letter, x, y, tile.object]);
        }
      }
      out.near.push(Math.round(near));
    }
    return { ...out, fail: out.fail.slice(0, 6), kinds: out.kinds.size, jeWelt: Math.round(out.count / 24) };
  });
  console.log(world);
  L.ok("24 Welten: Ruinen vollständig und nie auf Wegen oder Orten", !world.fail.length, world.fail);
  L.ok("alle 120 Ruinen kommen vor, gleiche nie dicht beieinander", world.kinds === 120 && world.twins < world.count * 0.01, world);
  L.ok("die erste Ruine liegt in der Nähe der Hütte", Math.max(...world.near) < 60, world.near);

  const play = await p.evaluate(() => {
    newWorld(4711); const out = {};
    const go = (test) => { for (let r = 0; r < 14; r++) for (let fy = -r; fy <= r; fy++) for (let fx = -r; fx <= r; fx++) { if (Math.max(Math.abs(fx), Math.abs(fy)) !== r) continue; const ruin = ruinField(fx, fy); if (!ruin) continue; for (let y = ruin.top; y <= ruin.bottom; y++) for (let x = ruin.left; x <= ruin.right; x++) if (test(tileAt(x, y), x, y) && bot.beside(x, y)) return [x, y, ruin]; } };
    const [cx, cy, ruin] = go(tile => tile.part === "C"); update(); draw();
    out.name = document.getElementById("place").textContent === ruin.plan.name; out.target = target && target.left === cx && target.top === cy; out.icon = target?.icon;
    pressAction(); bot.steps(20); releaseAction(); out.loot = drops.length; out.open = taken.has(cx + "," + cy);
    writeSave(); const n = drops.length; searchPart(cx, cy); out.again = drops.length === n;
    newWorld(4711); load(); out.saved = taken.has(cx + "," + cy); refreshTile(cx, cy);
    const [ux, uy] = go(tile => "ku".includes(tile.part ?? " ")); const letter = tileAt(ux, uy).part; update();
    pressAction(); bot.steps(4000, () => !isSolid(ux, uy)); releaseAction(); out.broken = [letter, isSolid(ux, uy)]; bot.steps(30); draw();
    const [sx, sy] = go(tile => "abtw+".includes(tile.part ?? " ")) ; bot.steps(5); draw(); document.getElementById("toast").textContent = ""; searchPart(sx, sy); out.text = document.getElementById("toast").textContent.length > 5;
    // Schwerthieb zerschlägt Urnen
    bot.give({ dornstecher: 1 }); const [wx, wy] = go(tile => tile.part === "u"); bot.steps(5); pressSword(); bot.steps(4); releaseSword(); bot.steps(60); out.sword = !isSolid(wx, wy);
    // Alte Spielstände: wo schon ein Haus steht, erscheint keine Ruine
    const spot = go(tile => tile.part === "C"), key = spot[0] + "," + spot[1]; placed.set(key, { id: "wand", wood: "lindrel" }); refreshTile(spot[0], spot[1]); writeSave();
    const data = JSON.parse(localStorage.getItem(SAVE_KEY)); delete data.ruinFree; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); load();
    out.old = ruinAt(spot[0], spot[1]) === null && tileAt(spot[0], spot[1]).thing?.id === "wand";
    return out;
  }).catch(e => ({ error: e.message }));
  console.log(play);
  L.ok("Name der Ruine steht oben", play.name, play); L.ok("Truhe öffnen gibt Beute, nur einmal, und wird gespeichert", play.target && play.loot > 0 && play.open && play.again && play.saved, play);
  L.ok("Kisten und Urnen zerbrechen, auch mit dem Schwert", play.broken && !play.broken[1] && play.sword, play); L.ok("Dinge ansehen zeigt einen Text", play.text, play); L.ok("alte Spielstände: keine Ruine im eigenen Haus", play.old, play);
  const time = await p.evaluate(() => { // Kosten: eine neue Ruine zeichnen
    newWorld(99); let worst = 0, all = 0, n = 0; ruinRows.clear();
    for (let fy = -5; fy < 5; fy++) for (let fx = -5; fx < 5; fx++) { const ruin = ruinField(fx, fy); if (!ruin) continue; for (let y = ruin.top; y <= ruin.bottom; y++) { const t = performance.now(); ruinRow(ruin, y); const d = performance.now() - t; worst = Math.max(worst, d); all += d; n++; } }
    return { worst: +worst.toFixed(1), mean: +(all / n).toFixed(2) };
  });
  console.log(time); L.ok("eine Mauerreihe zu malen dauert nur kurz", time.mean < 4, time);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
