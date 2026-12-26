// Kommt man von nichts bis zu allem? Jeder Gegenstand braucht eine Quelle und einen Nutzen, jede Welt einen guten Anfang
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone });
  p.setDefaultTimeout(120000);
  // 1. Von nichts, ohne Glück bei Truhen: nur was herumliegt, wächst, gebaut wird oder von Monstern fällt
  const chain = await p.evaluate(() => {
    const have = new Map(), built = new Set(), order = [], add = (id, why) => { if (!have.has(id)) { have.set(id, why); order.push(id); return true; } return false; };
    const got = id => (GROUPS[id] ?? [id]).some(one => have.has(one)), level = tool => Math.max(0, ...[...have.keys()].filter(id => TOOLS[id]?.tool === tool).map(id => TOOLS[id].level));
    for (const id of ["stick", "pebble", "mushroom"]) add(id, "liegt herum");
    add("beere", "Busch"); add("samen", "Busch"); for (const id of ["sonnentau", "feuerlilie", "eibenbeere", "eingemachtes"]) add(id, "Gegend, prüft t_gegenden"); add("perle", "See, prüft t_see"); for (const id of ["frosthand", "totenlicht", "eisenfaust", "grabschaufel", "herzsplitter"]) add(id, "Verlies, prüft t_verliese"); add("heimschluessel", "Kehrseite, prüft t_kehrseite"); add("mondsplitter", "Blutmond, prüft t_blutmond"); add("leuchtpistole", "Funk, prüft t_funk"); add("schlafsand", "Traum, prüft t_traum"); add("klinke", "Falsches Haus, prüft t_haus");
    for (let more = true; more;) {
      more = false; const step = (id, why) => { if (add(id, why)) more = true; };
      for (const [kind, { tool, level: need, gives }] of Object.entries(HARVEST)) if (level(tool) >= need) {
        if (gives) step(gives, kind); else if (kind in TREES) { step(kind + "holz", kind); step("kohle", kind); step("stick", kind); } else if (ITEMS[kind + "erz"]) step(kind + "erz", kind); else step("pebble", kind);
      }
      for (const r of [...buildables, ...RECIPES]) if ((!r.open || order.includes("[wurzeltor]")) && Object.keys(r.needs).every(got) && (!r.at.length || r.at.some(id => built.has(id) || THINGS[id].fixed))) { if (r.build) { if (!built.has(r.id)) { built.add(r.id); more = true; order.push("[" + r.id + "]"); } } else step(r.id, "Rezept"); }
      for (const { crop } of Object.values(PLANTS)) if (have.has("samen")) step(crop, "Feld");
      for (let zone = 0; zone < 4; zone++) for (const [type] of [...WILD_FOES[zone], ...RUIN_KINDS.map((k, n) => k.zone === zone ? RUIN_FOES[n] ?? [] : []).flat()]) for (const [id] of FOES[type].loot ?? []) step(HERE[id]?.[zone] ?? id, "Monster " + type);
      if (have.has("samen")) step("ei", "Huhn"); if (have.has("angel")) for (const id of Object.keys(FISH)) step(id, "Angel");
      for (const boss of BOSSES) if (boss) { step(boss.trophy, "Hüter"); step("hueterherz", "Hüter"); }
      if (level("axe") >= 5) for (const id of Object.values(HEART_OF)) step(id, "Baumriese");
      if (built.has("wurzeltor")) for (const type of LAND_FOES.kehr.looks) for (const [id] of FOES[type].loot) step(HERE[id]?.[3] ?? id, "Kehrseite " + type);
      if (have.has("zahn")) for (const id of ["kartenstueck", "stillkerze", "maske"]) step(id, "Händler");
      step("porzellan", "Grusel"); step("funke", "Monster");
    }
    const at = id => order.indexOf(id), ladder = [["axe", ["zweigbeisser", "kieselzahn", "eldspalter", "rotreisser", "aurbrecher", "seelenfaeller"]], ["pick", ["kieselpicke", "grubenzahn", "greydorn", "blutdorn", "seelendorn"]], ["sword", ["dornstecher", "splitterzunge", "moosklaue", "greybiss", "bluttrinker", "seelenschnitter"]]];
    return { missing: Object.keys(ITEMS).filter(id => !have.has(id)), never: [...buildables, ...RECIPES].filter(r => r.build ? !built.has(r.id) : !have.has(r.id)).map(r => r.id), order, climbs: ladder.every(([tool, ids]) => ids.every((id, n) => TOOLS[id].tool === tool && (!n || at(id) > at(ids[n - 1]) && TOOLS[id].level > TOOLS[ids[n - 1]].level && TOOLS[id].power > TOOLS[ids[n - 1]].power))) };
  });
  L.ok("Von nichts lässt sich alles bekommen und bauen, ohne Glück", !chain.missing.length && !chain.never.length, chain);
  L.ok("Äxte, Spitzhacken und Schwerter werden der Reihe nach möglich und besser", chain.climbs, chain.order);

  // 2. Jeder Gegenstand hat einen Nutzen
  const useless = await p.evaluate(() => {
    const used = new Set(["zahn", "perle", "kartenstueck", "stillkerze", "porzellan", "samen", "hueterherz", "herzsplitter", "funke"]), all = ids => { for (const id of ids) for (const one of GROUPS[id] ?? [id]) used.add(one); };
    for (const r of [...RECIPES, ...buildables]) all(Object.keys(r.needs)); for (const [id, item] of Object.entries(ITEMS)) if (item.eat || item.place || item.wear || item.rod || item.gear || item.boat || item.arrow || TOOLS[id]) used.add(id);
    all(TROPHIES); all(Object.keys(RUNES).map(id => RUNES[id].crystal ?? id + "kristall")); all(["fackel", "laterne"]);
    return { useless: Object.keys(ITEMS).filter(id => !used.has(id)), odd: BUYS.filter(([id, n, price]) => !ITEMS[id] || n < 1 || price < 1).map(one => one[0]) };
  });
  L.ok("Jeder Gegenstand ist für etwas gut", !useless.useless.length && !useless.odd.length, useless);

  // 3. Was wirklich fällt: echte Abläufe, belauscht
  const real = await p.evaluate(() => {
    startWorld(); closePanel(); bot.peace(); updateLife = () => {}; vitals.safe = 1e9; const seen = new Set(), old = dropItem, oldAdd = addItem; dropItem = (id, count, ...rest) => { if (count > 0) seen.add(id); return old(id, count, ...rest); }; addItem = (id, count = 1, ...rest) => { if (count > 0) seen.add(id); return oldAdd(id, count, ...rest); };
    const goto = zone => { for (let d = ZONES[zone].from + 12; d < 700; d += 3) for (let a = 0; a < 40; a++) { const x = Math.round(Math.cos(a / 6.3) * d), y = Math.round(Math.sin(a / 6.3) * d); if (zoneAt(depth(x, y)) === zone && !blocked(x * 16, y * 16)) { hero.x = x * 16; hero.y = y * 16; return; } } };
    const kinds = [["lindrel", "rock0", "rock1", "rock2", "mooskupfer", "log", "deadtree"], ["eldgrey", "greyeisen"], ["greyred", "blutstein"], ["aurgrey", "aurit"]], failed = [];
    kinds.forEach((list, zone) => { goto(zone); for (const kind of list) for (let n = 0; n < (kind in TREES ? 5 : 3); n++) { slots.fill(null); drops = []; oldAdd("seelenfaeller"); oldAdd("seelendorn"); const steps = bot.harvest(kind); if (typeof steps === "string") failed.push(steps); } });
    const x = hero.x, y = hero.y; drops = [];
    for (const type of Object.keys(FOES)) for (let level = 0; level < 4; level++) for (let n = 0; n < 40; n++) { rollFoeLoot({ kind: FOES[type], level, x, y }); drops = []; }
    for (const table of Object.keys(LOOT)) for (let zone = 0; zone < 4; zone++) for (let n = 0; n < 150; n++) for (const [id, count] of rollLoot(table, zone)) if (ITEMS[id] && count > 0) seen.add(id); else failed.push(table + ":" + id);
    for (let n = 0; n < 60; n++) for (const kind of Object.keys(PLANTS)) { setThing(Math.round(x / 16), Math.round(y / 16) + 1, { id: "pflanze", kind, grown: PLANT_TIME }); tendPlant(Math.round(x / 16), Math.round(y / 16) + 1); drops = []; }
    for (let zone = 0; zone < 4; zone++) for (let n = 0; n < 40; n++) { line = { x, y, t: 0, zone, prize: ["fish", "junk", "treasure"][n % 3] }; landCatch(); drops = []; }
    for (let n = 0; n < 30; n++) { trader = { ...freshTrader(), visits: 2 + n % 3 }; for (const one of freshStock()) if (ITEMS[one.id] && one.price > 0 && one.count > 0) seen.add(one.id); else failed.push("Händler:" + one.id); } trader = freshTrader();
    dropItem = old; addItem = oldAdd; drops = []; foes = []; return { failed, seen: [...seen], odd: [...seen].filter(id => !ITEMS[id]) };
  });
  const need = ["stick", "pebble", "mushroom", "samen", "zahn", "knochen", "fetzen", "fleisch", "beere", "kohle", "ei", "lindrelholz", "eldgreyholz", "greyredholz", "aurgreyholz", "mooskupfererz", "greyeisenerz", "blutsteinerz", "auriterz", "mooskupferbarren", "greyeisenbarren", "blutsteinbarren", "auritbarren", "blindling", "greyhecht", "blutaal", "goldauge", "augenruebe", "fingerwurz", "zahnmais", "blutkuerbis", "fluesterkohl", "glutkristall", "frostkristall", "blutkristall", "kartenstueck", "stillkerze", "maske", "verband", "fackel"];
  L.ok("Bäume, Erze, Monster, Truhen, Felder, Angel und Händler geben, was sie sollen", !real.failed.length && !real.odd.length && need.every(id => real.seen.includes(id)), { failed: real.failed.slice(0, 5), odd: real.odd, missing: need.filter(id => !real.seen.includes(id)) });

  // 4. Ein guter Anfang in jeder Welt
  const starts = await p.evaluate(() => {
    const bad = [], far = { sticks: 0, stones: 0, copper: 0, tree: 0, ruin: 0 };
    for (let s = 1; s <= 30; s++) {
      newWorld(s * 7919 + 13); furnish(); const near = (test, r) => { const all = []; for (let d = 0; d <= r; d++) for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i += Math.abs(j) === d ? 1 : 2 * d || 1) if (test(tileAt(start.x + i, start.y + j), start.x + i, start.y + j)) all.push(d); return all; };
      const sticks = near((t, x, y) => itemAt(x, y) === "stick" && !blocked(x * 16, y * 16), 30)[4] ?? 99, stones = near((t, x, y) => itemAt(x, y) === "pebble" && !blocked(x * 16, y * 16), 40)[8] ?? 99, copper = near(t => t.kind === "mooskupfer", 45)[2] ?? 99, tree = near(t => t.kind === "lindrel", 30)[2] ?? 99;
      const ruin = Math.min(...ruinsAround(start.x, start.y, 5).map(one => Math.hypot((one.left + one.right) / 2 - start.x, (one.top + one.bottom) / 2 - start.y)));
      const one = { sticks, stones, copper, tree, ruin: Math.round(ruin) }; for (const key in one) far[key] = Math.max(far[key], one[key]); if (sticks > 16 || stones > 26 || copper > 32 || tree > 20 || ruin > 60) bad.push([seed, one]);
    }
    return { bad, far };
  });
  L.ok("In 30 Welten liegen Stöcke, Steine, Kupfer, Bäume und eine Ruine nah am Start", !starts.bad.length, starts); console.log("weiteste Wege in Kacheln:", JSON.stringify(starts.far));
  L.ok("Keine Fehler", !errs.length, errs.slice(0, 4));
  await b.close(); L.end();
})();
