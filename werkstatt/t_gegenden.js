// Moor, Aschewald, Friedhof und Dorf: Lage, Dinge, Gefahren, Bewohner, Stuben, Spielstand
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone, monsters: true });
  await p.evaluate(() => {
    newWorld(4711); furnish(); bot.steps(120); bot.hush(); updateWild = updateNests = updatePacks = updateGrusel = updateSiege = () => {}; nextPack = 1e9; clock = 60 * 60 * 30; story.step = 9;
    window.lands = {}; for (const id of sureLands.keys()) { const land = landField(...id.split(",").map(Number)); if (land.kind !== "see") lands[land.kind] ??= land; } // den See prüft t_see
    window.fresh = (kind, u = 0, v = 2) => { const land = lands[kind]; clearFoes(); stirs = []; wisp = null; nextWisp = 1e12; nextToll = 1e12; nextLandFoe = 1e12; alarm = { until: 0, land: null, warned: 0 }; lostFolk.clear(); drops = []; shots = []; slots.fill(null); grabbed = null; webbed = 0; roll = null; swing = null; storm = null; stick.x = stick.y = 0; Object.assign(vitals, { life: 12, dead: 0, stun: 0, safe: 0, stamina: 100, mind: 100, hunger: 80, buffs: {} }); sunk = 0; if (inside) arrive(land.x + u, land.y + v); travel = null; Object.assign(hero, { x: (land.x + u) * TILE, y: (land.y + v) * TILE, dir: "down", moving: false }); settle(); landHere = null; bot.steps(12); bot.hush(); nextLandFoe = 1e12; return land; };
    window.put = (type, dx, dy, more = {}) => spawnFoe(type, hero.x + 8 + dx, hero.y + 12 + dy, { level: 0, state: "chase", ...more });
    window.fresh("moor");
  });
  const place = await p.evaluate(() => {
    const out = { kinds: Object.keys(lands).sort().join(), bad: [] };
    for (const land of Object.values(lands)) {
      const free = (x, y) => !isSolid(x, y), start = [land.x, land.y + (land.kind === "moor" ? 1 : land.kind === "friedhof" ? 0 : 2)], seen = new Set([start.join()]), todo = [start]; let out2 = false;
      while (todo.length && !out2) { const [x, y] = todo.shift(); if (Math.hypot(x - land.x, y - land.y) > land.reach + 5) out2 = true; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const key = (x + i) + "," + (y + j); if (!seen.has(key) && free(x + i, y + j) && tileAt(x + i, y + j).ground !== "water") { seen.add(key); todo.push([x + i, y + j]); } } }
      if (!out2) out.bad.push(land.kind + " eingesperrt"); for (const { door, art } of land.blocks) if (door && !seen.has(door[0] + "," + (door[1] + 1)) && isSolid(door[0], door[1] + 1)) out.bad.push(art + " verbaut");
      for (const spot of places) if (landAt(spot.doorX, spot.doorY, 4)) out.bad.push(land.kind + " auf " + spot.id);
      for (const ruin of ruinsAround(land.x, land.y, 1)) for (let y = ruin.top; y <= ruin.bottom; y += 2) for (let x = ruin.left; x <= ruin.right; x += 2) if (landAt(x, y) === land) { out.bad.push("Ruine in " + land.kind); x = y = 1e9; }
    } out.near = Object.values(lands).map(land => Math.round(Math.hypot(land.x, land.y))); return out;
  });
  L.ok("Alle vier Gegenden liegen in Reichweite, und man kommt überall hin und wieder raus", place.kinds === "asche,dorf,friedhof,moor" && !place.bad.length && place.near.every(n => n < 340), place);
  const grow = await p.evaluate(() => {
    const out = {}; for (const [land, kind] of [["moor", "birke"], ["asche", "kohlbaum"], ["dorf", "tanne"]]) { fresh(land); bot.give({ zweigbeisser: 1 }); const n = bot.harvest(kind); out[kind] = [n, [...new Set([...drops.map(d => d.id), ...slots.filter(Boolean).map(s => s.id)])].filter(id => id !== "zweigbeisser").sort().join()]; }
    fresh("friedhof"); const spot = bot.find(t => t.kind === "eibe", 30); out.yew = [harvestAt(...spot), usableAt(...spot)?.icon]; usableAt(...spot).use(); out.berries = drops.map(d => d.id).join(); out.again = usableAt(...spot); return out;
  });
  L.ok("Birke, Kohlbaum und Tanne lassen sich fällen, die Eibe gibt Beeren", grow.birke[0] > 0 && /stick/.test(grow.birke[1]) && /kohle/.test(grow.kohlbaum[1]) && /stick/.test(grow.tanne[1]) && grow.yew[0] === null && grow.yew[1] === "eibenbeere" && grow.berries === "eibenbeere", grow);
  const deeds = await p.evaluate(() => {
    const out = {}, seen = new Set(), all = {}; for (const land of Object.values(lands)) for (let y = land.y - land.reach; y <= land.y + land.reach; y++) for (let x = land.x - land.reach; x <= land.x + land.reach; x++) { const { deed } = tileAt(x, y); if (deed && !all[deed]) all[deed] = [land.kind, x, y]; }
    for (const [deed, [kind, x, y]] of Object.entries(all)) { fresh(kind); hero.x = x * 16; hero.y = (y + 1) * 16; settle(); const use = usableAt(x, y); if (!use) { out[deed] = "geht nicht"; continue; } let words = ""; for (let i = 0; i < 4; i++) { bot.hush(); usableAt(x, y)?.use(); bot.steps(3); words += bot.words() + " / "; } out[deed] = [words.length > 20, drops.length, !tileAt(x, y).deed]; }
    fresh(all.brunnen[0]); bot.give({ zahn: 5 }); wellAt = 0; const [, x, y] = all.brunnen; hero.x = x * 16; hero.y = (y + 1) * 16; usableAt(x, y).use(); out.wish = countItem("zahn"); bot.steps(120); out.said = bot.words(); return out;
  });
  const gone = ["torfstapel", "holzstapel", "schneemann", "waesche"]; L.ok("Alles, was herumsteht, macht etwas", ["grab", "kannenpflanze", "karren", "scheuche", "brunnen", ...gone].every(id => deeds[id]?.[0] === true) && gone.every(id => deeds[id][1] > 0 && deeds[id][2]) && deeds.kannenpflanze[1] > 0 && deeds.wish === 4 && deeds.said.length > 10, deeds);
  const mud = await p.evaluate(() => {
    const out = {}; fresh("moor"); const [x, y] = bot.find((t, i, j) => softAt(i, j) && softAt(i + 1, j) && softAt(i - 1, j), 26); const stand = buff => { Object.assign(vitals, { life: 12, safe: 0, dead: 0, stun: 0 }); sunk = 0; vitals.buffs = buff ? { [buff]: clock + 9999 } : {}; const [fx, fy] = bot.find((t, i, j) => !isSolid(i, j) && !softAt(i, j) && t.ground !== "water", 20, x, y); hero.x = fx * 16; hero.y = fy * 16; bot.steps(2); hero.x = x * 16; hero.y = y * 16 - 4; const n = bot.steps(500, () => vitals.life < 12); return [n, vitals.life, Math.floor((hero.x + 8) / 16) === fx]; };
    out.sink = stand(); out.safe = stand("feet"); out.pace = PACES.at(-1); vitals.buffs = {}; sunk = 0.6; hero.x = x * 16; hero.y = y * 16 - 4; hero.moving = true; const before = sunk; for (let i = 0; i < 20; i++) { hero.moving = true; updateSinking(); } out.walk = sunk < before; draw(); return out;
  }).catch(e => ({ error: e.message }));
  L.ok("Wer im Schlamm stehen bleibt, geht unter. Sonnentau und Weiterlaufen helfen", mud.sink?.[0] > 150 && mud.sink[1] < 11 && mud.sink[2] && mud.safe[0] === -1 && mud.walk, mud);
  const vent = await p.evaluate(() => {
    const out = {}, land = fresh("asche"), [x, y] = bot.find(t => t.vent, 40); const at = when => { let n = 0; while (ventClock(x, y) !== when && n++ < 900) clock++; };
    const stand = buff => { Object.assign(vitals, { life: 12, safe: 0, stun: 0, buffs: buff ? { fire: clock + 9999 } : {} }); hero.x = x * 16; hero.y = y * 16 - 4; settle(); updateLandMood(); landHere = land; draw(); }; at(310); stand(); bot.steps(40); out.warn = vitals.life; at(355); stand(); bot.steps(20); out.fire = vitals.life; at(355); stand(true); bot.steps(20); out.lily = vitals.life;
    hero.x += 60; const foe = put("verlorener", -60, -4); foe.kind = { ...foe.kind, speed: 0 }; foe.cool = 1e9; foe.x = x * 16 + 8; foe.y = y * 16 + 8; const hp = foe.hp; at(358); landHere = land; bot.steps(24); out.foe = hp - foe.hp; draw(); return out;
  });
  L.ok("Feuerlöcher warnen erst und spucken dann, auch Monster bekommen etwas ab", vent.warn === 12 && vent.fire < 11 && vent.lily === 12 && vent.foe > 0, vent);
  const light = await p.evaluate(() => {
    const out = {}; for (const blue of [true, false]) { const land = fresh("moor"); landFor = 900; const real = Math.random; nextWisp = 1; Math.random = () => real() * 0.59 + (blue ? 0 : 0.4); let n = 0; while (n++ < 40 && !wisp) { nextWisp = 1; Math.random = (k => () => k++ ? real() : blue ? 0.1 : 0.9)(0); updateWisp(); } Math.random = real; out["da" + blue] = [!!wisp, wisp?.blue]; if (!wisp) continue; draw(); const [gx, gy] = wisp.goal; wisp.x = gx; wisp.y = gy; hero.x = gx - 12; hero.y = gy - 12; drops = []; bot.steps(3); out["weg" + blue] = [!wisp, drops.length, crowd("moorleiche")]; }
    return out;
  });
  L.ok("Ein blaues Licht führt zu Beute, ein grünes zu zwei Moorleichen", light.datrue[1] === true && light.wegtrue[0] && light.wegtrue[1] > 2 && light.wegtrue[2] === 0 && light.dafalse[1] === false && light.wegfalse[2] === 2, light);
  const fight = await p.evaluate(() => {
    const out = {}, tune = foe => { foe.kind = { ...foe.kind, speed: 0 }; return foe; }; for (const [type, kind, gap] of [["moorleiche", "moor", 24], ["koehler", "asche", 34], ["aschling", "asche", 30], ["wiedergaenger", "friedhof", 26], ["nachbar", "dorf", 24], ["nachtwaechter", "dorf", 40]]) { fresh(kind); bot.plaza?.(0); const foe = put(type, gap, 0); if (foe.kind.folk) alarm.until = 1e12; let wind = 0, hits = 0, last = 12; for (let i = 0; i < 900; i++) { const before = foe.state; update(); if (foe.state === "wind" && before !== "wind") wind++; if (vitals.life < last) hits++; vitals.life = last = 12; vitals.safe = 0; if (i % 60 === 0) { hero.x = foe.x - 8 - gap; hero.y = foe.y - 12; hero.dir = "right"; draw(); } } out[type] = [wind, hits]; }
    return out;
  });
  L.ok("Alle Bewohner holen erst aus und treffen dann auch", Object.values(fight).every(([a, b]) => a > 0 && b > 0), fight);
  const ash = await p.evaluate(() => {
    const out = {}; fresh("asche"); let foe = put("aschling", 60, 0); foe.kind = { ...foe.kind, speed: 0 }; foe.cool = 1e9; foe.hurt(99, 1, 0, {}); out.heap = [foe.gone, foe.state]; draw(); out.back = bot.steps(400, () => foe.state !== "still"); out.hp = foe.hp > 2; foe.hurt(99, 1, 0, {}); bot.steps(20); foe.hurt(99, 1, 0, {}); out.dead = !!foe.gone; return out;
  });
  L.ok("Der Aschling steht nach vier Sekunden wieder auf, außer man haut noch mal drauf", !ash.heap[0] && ash.heap[1] === "still" && ash.back > 200 && ash.back < 260 && ash.hp && ash.dead, ash);
  const statue = await p.evaluate(() => {
    const out = {}; fresh("friedhof", 0, 3); hero.dir = "right"; draw(); let foe = put("marmorwitwe", 80, 0); foe.cool = 1e9; const way = n => { const x = foe.x, y = foe.y; for (let i = 0; i < n; i++) { bot.steps(1); draw(); } return Math.hypot(foe.x - x, foe.y - y); }; out.seen = way(40); const hp = foe.hp; foe.hurt(5, 1, 0, { id: "greybiss", type: "slash" }); out.stone = hp - foe.hp; foe.hurt(5, 1, 0, { id: "greybrecher", type: "hammerslam", blast: true }); out.hammer = hp - foe.hp; hero.dir = "left"; out.free = way(40); hero.dir = "left"; foe.cool = 0; out.near = bot.steps(300, () => foe.state === "wind"); hero.dir = "right"; draw(); bot.steps(2); const h2 = foe.hp; foe.hurt(5, 1, 0, { id: "greybiss", type: "slash" }); out.open = h2 - foe.hp; return out;
  });
  L.ok("Die Marmorwitwe steht still, solange man sie ansieht, und ist dann aus Stein", statue.seen < 1 && statue.stone === 0 && statue.hammer > 0 && statue.free > 12 && statue.near > 0 && statue.open > 0, statue);
  const grave = await p.evaluate(() => {
    const out = {}; fresh("friedhof", 0, 4); nextToll = clock + 2; bot.steps(20); out.toll = nextToll > clock + 3000; bot.steps(460); out.up = crowd("wiedergaenger"); fresh("friedhof", 0, 9); const foe = put("wiedergaenger", 0, -84); foe.kind = { ...foe.kind, speed: 0 }; foe.cool = 0; vitals.life = 12; out.cast = bot.steps(500, () => bolts.some(bolt => bolt.kind === "kreuz")); draw(); return out;
  });
  L.ok("Nach dem Läuten gehen Gräber auf, und die Leute werfen mit Kreuzen", grave.toll && grave.up >= 2 && grave.cast > 0, grave);
  const town = await p.evaluate(() => {
    const out = {}, land = fresh("dorf", 0, 6); for (let i = 0; i < 40; i++) { updateVillage(); } const folk = folkOf(land); out.count = [folk.length, folk.filter(foe => foe.type === "nachtwaechter").length]; const watch = folk.find(foe => foe.type === "nachtwaechter"); foes = foes.filter(foe => foe !== watch); bot.steps(400); out.calm = [vitals.life, folk.every(foe => foe.calm), folk.some(foe => foe.walk > 20)]; foes.push(watch);
    for (const foe of folk) if (foe !== watch) foe.gone = true; hero.x = watch.x + 40; hero.y = watch.y - 12; watch.ax = -1; watch.ay = 0; watch.wait = 0; watch.base = undefined; goThere = () => false; hero.dir = "left"; bot.steps(80); out.behind = [watch.notice, alarmed()]; watch.ax = 1; draw(); out.lit = bot.steps(200, () => alarmed()); bot.steps(10); out.hunts = !watch.calm; out.angry = watch.state; hero.x = land.x * 16; hero.y = (land.y + 6) * 16; alarm.until = clock + 2; bot.steps(8); out.over = [alarmed(), watch.calm, watch.state]; return out;
  });
  L.ok("Im Dorf gehen alle ihren Sachen nach und tun nichts", town.count[0] >= 4 && town.count[1] === 1 && town.calm[0] === 12 && town.calm[1] && town.calm[2], town); L.ok("Der Nachtwächter sieht nur, was vor ihm steht, dann gibt es Alarm, und der hört wieder auf", town.behind[0] === 0 && !town.behind[1] && town.lit > 20 && town.hunts && !town.over[0] && town.over[1], town);
  const house = await p.evaluate(async () => {
    const out = { rooms: {}, bad: [] }, land = fresh("dorf", 0, 6); for (const block of land.blocks) { if (block.home === undefined) continue; const [x, y] = block.door, way = wayAt(x, y); if (!way) { out.bad.push("keine Tür " + block.art); continue; } fresh("dorf", 0, 6); hero.x = x * 16; hero.y = (y + 1) * 16; hero.dir = "up"; stick.x = 0; stick.y = -1; const n = bot.steps(80, () => inside); stick.x = stick.y = 0; bot.steps(40); if (n < 0 || !inside?.stube) { out.bad.push("komme nicht rein " + block.art); continue; } const cell = inside; out.rooms[cell.def.id] = (out.rooms[cell.def.id] ?? 0) + 1; draw();
      for (let j = cell.top; j <= cell.bottom; j++) for (let i = cell.left; i <= cell.right; i++) { const { part } = tileAt(i, j); if (part && RUIN_PARTS[part].inner && !ruinImage(RUIN_PARTS[part].art, cell.kind, 0).width) out.bad.push(part); } if (!foes.some(foe => foe.stand && foe.back)) out.bad.push("keiner da " + cell.def.id); if (nameHere(hero.x / 16, hero.y / 16) !== cell.stube.name) out.bad.push("Name"); stick.y = 1; bot.steps(120, () => !inside); stick.y = 0; bot.steps(40); if (inside || Math.hypot(hero.x / 16 - x, hero.y / 16 - y - 1) > 1.6) out.bad.push("falsch wieder raus " + block.art); }
    const kitchen = land.blocks.filter(one => one.home !== undefined).map(one => stubeAt(...stubeSpot(land, one.home))).find(one => one.def.id === "kueche"); arrive(kitchen.left + 1, kitchen.top + 4, "up"); travel = null; bot.steps(5); const jar = [kitchen.left + 1, kitchen.top + 2]; vitals.life = 12; alarm = { until: 0, land: null, warned: 0 }; const real = Math.random; Math.random = () => 0.5; drops = []; usableAt(...jar).use(); bot.steps(3); out.jar = [drops[0]?.id, alarmed(), bot.words()]; usableAt(...jar).use(); bot.steps(40); Math.random = real; out.alarm = alarmed(); out.turn = foes.some(foe => !foe.calm && !foe.back); usableAt(...jar).use(); out.empty = taken.has(jar.join()); writeSave(); load(); out.saved = [inside?.stube?.name, inside?.def.id]; return out;
  }).catch(e => ({ bad: [e.message.slice(0, 300)], rooms: {} }));
  L.ok("Alle offenen Häuser kann man betreten und wieder verlassen, jemand steht an der Wand", !house.bad.length && Object.keys(house.rooms).length >= 4, house); L.ok("Beim ersten Einmachglas wird gemurmelt, beim zweiten gibt es Alarm", house.jar?.[0] === "eingemachtes" && !house.jar[1] && house.alarm && house.turn && house.empty, house); L.ok("Laden mitten in einer Stube klappt", house.saved?.[1] === "kueche", house.saved);
  const save = await p.evaluate(() => {
    const out = {}; fresh("moor"); landFor = 40; bot.steps(20); out.seen = seenLands.size; out.marks = WORLD_MARKS.flatMap(list => list()).length; writeSave(); const before = JSON.stringify([...sureLands]), data = JSON.parse(localStorage.getItem(SAVE_KEY)); load(); out.same = JSON.stringify([...sureLands]) === before && seenLands.size === out.seen; out.name = nameHere(lands.moor.x, lands.moor.y) === lands.moor.name;
    delete data.more.gegenden; delete data.more.gegendlaune; delete data.more.bewohner; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); load(); out.old = [sureLands.size, [...explored.keys()].filter(key => { const [x, y] = key.split(",").map(Number); return x * BLOCK < FAR && landAt(x * BLOCK + 4, y * BLOCK + 4); }).length]; return out;
  });
  L.ok("Der Spielstand merkt sich die Gegenden, alte Spielstände bekommen welche dazu, wo noch keiner war", save.seen > 0 && save.marks === save.seen && save.same && save.name && save.old[0] >= 3 && save.old[1] === 0, save);
  L.ok("Keine Fehler", !errs.length, errs.slice(0, 5)); L.end(); await b.close();
})();
