// Höhlen: Bauplan, Treppen und Leitern, Kristalle, Fallen, Horcher, Wächter, Karte, Tod und Speichern
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone, smooth: true });
  await p.evaluate(() => {
    newWorld(4711); furnish(); for (const key of ["fight", "hoehle", "horcher", "noise", "mind", "hunger"]) hinted.add(key);
    window.go = (x, y, n, until) => { stick.x = x; stick.y = y; const steps = bot.steps(n, until); stick.x = stick.y = 0; return steps; };
    window.all = (r = 9) => { const list = []; for (let fy = -r; fy <= r; fy++) for (let fx = -r; fx <= r; fx++) { const ruin = ruinField(fx, fy); if (ruin) list.push(ruin); } return list; };
    window.solidAt = letter => "#=012GIRtHh".includes(letter) || !!RUIN_PARTS[CAVE_THINGS[letter]]?.solid;
    window.goDown = cave => { travel = null; wayRest = false; clearFoes(); vitals.dead = 0; vitals.life = 6; vitals.safe = 0; arrive(cave.exit[0], cave.exit[1] + 1); return cave; };
    window.withLetter = (letter, test = () => true) => { for (const ruin of all(16)) { if (!mouthOf(ruin)) continue; const cave = caveOf(ruin), y = cave.plan.rows.findIndex(row => row.includes(letter)); if (y >= 0 && test(cave)) return [cave, cave.left + cave.plan.rows[y].indexOf(letter), cave.top + y]; } };
    window.stand = (x, y, dir = "down") => { hero.x = x * 16; hero.y = y * 16; hero.dir = dir; vitals.px = vitals.py = 0; };
    window.clear = (x, y) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (nestRest) nestRest.set(`${x + i},${y + j}`, clock + 1e6); for (const [nx, ny] of inside?.nests ?? []) nestRest.set(nx + "," + ny, clock + 1e6); };
  });
  const plans = await p.evaluate(() => {
    const out = { ruins: 0, caves: 0, red: 0, redCaves: 0, guards: 0, bad: [], same: true, ends: new Set(), names: new Set() };
    for (const ruin of all()) {
      const mouth = mouthOf(ruin); if (ruin.guard) { if (mouth) out.guards++; continue; }
      out.ruins++; if (ruin.plan.name === "Rote Treppe") { out.red++; if (mouth) out.redCaves++; } if (!mouth) continue;
      const cave = caveOf(ruin), { rows } = cave.plan, at = (x, y) => rows[y]?.[x] ?? "#"; out.caves++; out.ends.add(cave.end); out.names.add(cave.plan.name);
      const sx = cave.exit[0] - cave.left, sy = cave.exit[1] - cave.top + 1, seen = new Set([sx + "," + sy]), list = [[sx, sy]];
      for (const [x, y] of list) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const key = (x + dx) + "," + (y + dy); if (!seen.has(key) && !solidAt(at(x + dx, y + dy))) { seen.add(key); list.push([x + dx, y + dy]); } }
      rows.forEach((row, y) => [...row].forEach((letter, x) => {
        if (!solidAt(letter) && !seen.has(x + "," + y)) out.bad.push([cave.id, "abgeschnitten", x, y]);
        if ("CKLA".includes(letter) && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(x + dx + "," + (y + dy)))) out.bad.push([cave.id, letter + " unerreichbar", x, y]);
        if (letter === "#" && at(x, y - 1) !== "#" && at(x, y + 1) !== "#" && y && y < 39) out.bad.push([cave.id, "Wand zu dünn", x, y]);
      }));
      if (seen.size < 120 || !cave.back || !seen.has(cave.back[0] - cave.left + "," + (cave.back[1] - cave.top + 1))) out.bad.push([cave.id, "zu klein oder ohne zweite Leiter", seen.size]);
      if (!cave.nests.length || !cave.chests.length || !/[GIR]/.test(rows.join("")) || !rows.join("").includes("1")) out.bad.push([cave.id, "etwas fehlt", cave.nests.length, cave.chests.length]);
      if (out.caves < 12) { const before = rows.join(); caves.clear(); ruin.mouth = undefined; if (caveOf(ruin).plan.rows.join() !== before) out.same = false; }
    }
    return { ...out, ends: [...out.ends].sort().join(), names: out.names.size };
  });
  L.ok("Etwa vier von zehn Ruinen haben eine Höhle, die Rote Treppe immer, Hallen der Hüter nie", plans.caves / plans.ruins > 0.28 && plans.caves / plans.ruins < 0.52 && plans.red > 0 && plans.red === plans.redCaves && !plans.guards, plans);
  L.ok("In jeder Höhle kommt man überall hin, auch an jede Truhe", !plans.bad.length && plans.caves > 60, plans.bad.slice(0, 6)); L.ok("Dieselbe Ruine hat immer dieselbe Höhle, vier Arten von Endkammern", plans.same && plans.ends === "altar,brut,gruft,schatz" && plans.names > 15, plans);
  const stairs = await p.evaluate(() => { // die Treppe darf in der Ruine nichts abschneiden
    const bad = []; let n = 0;
    for (const ruin of all(7)) {
      const mouth = mouthOf(ruin); if (!mouth) continue; n++;
      const flood = skip => { const seen = new Set(), list = []; const add = (x, y) => { const key = x + "," + y; if (x < ruin.left - 1 || y < ruin.top - 1 || x > ruin.right + 1 || y > ruin.bottom + 1 || seen.has(key) || key === skip) return; const edge = x < ruin.left || y < ruin.top || x > ruin.right || y > ruin.bottom; if (!edge && isSolid(x, y)) return; seen.add(key); list.push([x, y]); }; add(ruin.left - 1, ruin.top - 1); for (const [x, y] of list) { add(x + 1, y); add(x - 1, y); add(x, y + 1); add(x, y - 1); } return seen; };
      const whole = flood(), rest = flood(mouth + ""), solid = isSolid(...mouth); if (rest.size !== whole.size - (solid ? 0 : 1) || (!solid && !whole.has(mouth + ""))) bad.push([ruin.id, ruin.plan.name, whole.size, rest.size]);
      if (!["stufen", "E"].includes(tileAt(...mouth).part)) bad.push([ruin.id, tileAt(...mouth).part]);
    }
    return { n, bad };
  });
  L.ok("Die Treppe versperrt in keiner Ruine den Weg", stairs.n > 30 && !stairs.bad.length, stairs);
  const walk = await p.evaluate(() => {
    const tries = [], normal = all(6).filter(ruin => mouthOf(ruin) && tileAt(...mouthOf(ruin)).part === "stufen").slice(0, 6), red = all(16).find(ruin => ruin.plan.name === "Rote Treppe" && !ruin.guard);
    for (const ruin of [...normal, red]) {
      const [mx, my] = mouthOf(ruin), [sx, sy] = stepOff(mx, my), cave = caveOf(ruin), out = { name: ruin.plan.name }; if (inside) arrive(sx, sy);
      travel = null; wayRest = false; clearFoes(); stand(sx, sy); const dx = Math.sign(mx - sx), dy = Math.sign(my - sy); if (dx && dy) { tries.push({ ...out, skip: true }); continue; } hero.dir = dx ? dx > 0 ? "right" : "left" : dy > 0 ? "down" : "up"; settle();
      out.down = go(dx, dy, 90, () => inside === cave && !travel); out.free = !blocked(hero.x, hero.y); draw(); out.label = $("place").textContent === cave.plan.name; bot.steps(20); out.stays = inside === cave;
      out.up = go(0, -1, 90, () => !inside && !travel); out.near = Math.hypot(hero.x / 16 - mx, hero.y / 16 - my) < 2.2; out.out = !blocked(hero.x, hero.y); bot.steps(30); out.rest = !inside && !travel;
      goDown(cave); stand(cave.back[0], cave.back[1] + 1, "up"); out.back = go(0, -1, 90, () => !inside && !travel); out.nearToo = Math.hypot(hero.x / 16 - mx, hero.y / 16 - my) < 2.2; tries.push(out);
    }
    return tries;
  });
  const real = walk.filter(w => !w.skip); L.ok("Hinunter über die Treppe, hinauf über beide Leitern", real.length > 4 && real.at(-1).name === "Rote Treppe" && real.every(w => w.down > 0 && w.free && w.label && w.stays && w.up > 0 && w.near && w.out && w.rest && w.back > 0 && w.nearToo), walk);
  const mine = await p.evaluate(() => {
    const out = {}; for (const [letter, kind] of [["G", "glutkristall"], ["I", "frostkristall"], ["R", "blutkristall"], ["t", "tropfstein"], ["1", null]]) {
      const [cave, x, y] = withLetter(letter, one => letter !== "1" || one.zone === 0); goDown(cave); clear(x, y); slots.fill(null); drops = []; stand(...stepOff(x, y)); bot.beside(x, y); draw();
      const glow = lights.some(([name, lx, ly]) => ["glut", "frost", "blut"].includes(name) && Math.hypot(lx - x * 16 - 8, ly - y * 16 - 5) < 2), bare = (bot.steps(2), pressAction([x, y]), bot.steps(3), releaseAction(), !taken.has(x + "," + y));
      bot.give({ kieselpicke: 1 }); pressAction([x, y]); const steps = bot.steps(900, () => taken.has(x + "," + y)); releaseAction(); bot.steps(60); const id = kind === "tropfstein" ? "pebble" : kind ?? "mooskupfererz", got = countItem(id) + drops.filter(d => d.id === id).reduce((n, d) => n + d.count, 0);
      out[letter] = { glow, bare, steps, got, free: !isSolid(x, y), stage: letter === "1" ? tileAt(x, y).stage ?? "weg" : undefined };
    } return out;
  });
  L.ok("Kristalle leuchten und lassen sich nur mit der Spitzhacke brechen", ["G", "I", "R"].every(l => mine[l].glow && mine[l].bare && mine[l].steps > 0 && mine[l].got > 0 && mine[l].free), mine); L.ok("Tropfsteine geben Steine, reines Erz gibt fünf Brocken", mine.t.got >= 3 && mine.t.free && mine[1].got === 5, mine);
  const spikes = await p.evaluate(() => {
    const [cave, x, y] = withLetter("x"), out = { states: "" }; goDown(cave); clear(x, y); stand(x, y); const life = vitals.life; let safeTime = 0, hurtAt = null;
    while (spikeBeat(x, y) !== 0) { clock++; } vitals.safe = 0; for (let i = 0; i < 160; i++) { const s = spikesUp(x, y); if (!out.states.endsWith(s)) out.states += s; if (hurtAt === null && vitals.life < life) hurtAt = i; if (hurtAt === null) { stand(x, y); safeTime++; } update(); }
    out.safeTime = safeTime; out.hurt = life - vitals.life; draw();
    stand(...stepOff(cave.exit[0], cave.exit[1] + 1)); vitals.life = 6; while (spikeBeat(x, y) < SPIKE_UP - 3 || spikeBeat(x, y) > SPIKE_UP) clock++; const foe = spawnFoe("moosling", x * 16 + 8, y * 16 + 9, { state: "stun" }); foe.stun = 999; const hp = foe.hp; bot.steps(12); out.foe = hp - foe.hp; clearFoes();
    while (spikeBeat(x, y) !== SPIKE_UP + 4) clock++; stand(x, y); vitals.safe = 0; roll = { t: 0, x: 1, y: 0 }; const before = vitals.life; updateCave(); out.roll = vitals.life === before; roll = null; return out;
  });
  L.ok("Stacheln: erst Ruhe, dann Warnung, dann tut es weh", spikes.states.startsWith("012") && spikes.safeTime > 100 && spikes.hurt > 0, spikes); L.ok("Stacheln treffen auch Monster, Abrollen hilft", spikes.foe > 0 && spikes.roll, spikes);
  const thread = await p.evaluate(() => {
    const [cave, x, y] = withLetter("f"), out = {}, key = `${x},${y}`; goDown(cave); clear(x, y); stand(x, y - 1); bot.steps(1); out.see = usableAt(x, y)?.icon; cutThread(x, y); out.cut = !foes.length && tileAt(x, y).part === undefined && drops.some(d => d.id === "fetzen"); out.whole = !cave.plan.rows[y - cave.top].split("").some((l, i) => l === "f" && tileAt(cave.left + i, y).part === "faden");
    for (const one of [...taken]) if (one.endsWith("," + y)) { taken.delete(one); } chunks.clear(); stand(x, y); vitals.safe = 0; bot.steps(2); out.ring = foes.length; out.hunt = foes.every(foe => foe.hunt); out.gone = taken.has(key); return out;
  });
  L.ok("Der Faden: vorsichtig lösen oder alle wecken", thread.see === "hand" && thread.cut && thread.whole && thread.ring >= 1 && thread.hunt && thread.gone, thread);
  const roof = await p.evaluate(() => {
    const [cave, x, y] = withLetter("z"), out = {}; goDown(cave); clear(x, y); stand(x, y); vitals.safe = 0; bot.steps(2); out.mark = marks.some(m => m.kind === "zapfen"); draw(); bot.steps(60); out.hit = vitals.life < 6; draw(); clearFoes();
    taken.delete(x + "," + y); refreshTile(x, y); vitals.life = 6; vitals.safe = 0; stand(x, y); vitals.hurtAt = -999; bot.steps(2); stand(...stepOff(cave.exit[0], cave.exit[1] + 1)); bot.steps(60); out.away = vitals.life === 6; return out;
  });
  L.ok("Wo die Decke bröckelt, fällt gleich etwas herunter. Wer weggeht, dem passiert nichts", roof.mark && roof.hit && roof.away, roof);
  const ears = await p.evaluate(() => {
    const out = {}, [cave, x, y] = withLetter("n", one => one.zone < 2), room = () => { goDown(cave); clear(x, y); cave.lairs = []; stand(x, y); }; room(); const foe = () => { clearFoes(); const one = spawnFoe("horcher", hero.x + 60, hero.y + 11, { state: "idle" }); one.homeX = one.x; one.homeY = one.y; return one; };
    vitals.safe = 1e9; let one = foe(); one.wx = one.wy = 0; walkFoe = (old => (f, a, b2) => f.frozen ? undefined : old(f, a, b2))(walkFoe); one.frozen = true; bot.steps(200); out.still = one.state;
    const spin = (n, until) => { for (let i = 0; i < n; i++) { stick.x = i % 20 < 10 ? 1 : -1; update(); if (until?.()) break; } stick.x = 0; }; guard.held = true; spin(80); out.sneak = one.state; guard.held = false; spin(30, () => one.state !== "idle"); out.heard = one.state;
    setFoe(one, "chase"); one.x = hero.x + 74; one.y = hero.y + 11; one.ear = [hero.x + 110, hero.y + 11]; one.heard = clock - 20; bot.steps(300); out.lost = one.state; one = foe(); one.frozen = true; draw(); one.x = hero.x + 14; one.y = hero.y + 11; one.state = "idle"; bot.steps(2); out.touch = one.state !== "idle"; clearFoes(); return out;
  });
  L.ok("Der Horcher hört dich beim Laufen, aber nicht beim Stehen oder Schleichen", ears.still === "idle" && ears.sneak === "idle" && ears.heard !== "idle" && ears.lost === "idle" && ears.touch, ears);
  const lair = await p.evaluate(() => {
    const [cave] = withLetter("C", one => one.lairs.some(l => l.elite) && Math.hypot(one.back[0] - one.exit[0], one.back[1] - one.exit[1]) < 22), out = {}; goDown(cave); for (const [x, y] of cave.nests) nestRest.set(x + "," + y, clock + 1e6); vitals.safe = 1e9; bot.steps(130); const foe = foes.find(f => f.elite); out.there = !!foe; out.strong = foe && foe.max > FOES[foe.type].hp * LEVEL_HP[cave.zone] * 2; out.count = foes.length;
    drops = []; foe.hurt(1e6, 0, 0, {}); out.loot = drops.filter(d => /kristall|zahn/.test(d.id)).length; bot.steps(200); out.again = foes.some(f => f.elite); out.rest = nestRest.get(cave.id + ":elite") > clock; return out;
  });
  L.ok("In der letzten Kammer wacht jemand Starkes und kommt nicht gleich wieder", lair.there && lair.strong && lair.loot >= 2 && !lair.again && lair.rest, lair);
  const altar = await p.evaluate(() => { const [cave, x, y] = withLetter("A"), out = {}; goDown(cave); clear(x, y); stand(...stepOff(x, y)); bot.steps(2); draw(); out.glow = lights.some(([name, lx, ly]) => ["glut", "frost", "blut"].includes(name) && Math.hypot(lx - x * 16 - 8, ly - y * 16 - 6) < 2); drops = []; usableAt(x, y).use(); out.got = drops.find(d => /kristall/.test(d.id))?.count; out.dark = blackout > clock; out.foes = foes.length; draw(); drops = []; clearFoes(); usableAt(x, y).use(); out.once = !drops.length && !foes.length; blackout = 0; return out; });
  L.ok("Kristallaltar: vier Kristalle auf einmal, dafür geht das Licht aus", altar.glow && altar.got === 4 && altar.dark && altar.foes > 0 && altar.once, altar);
  const loot = await p.evaluate(() => { const out = {}, [cave, x, y] = withLetter("C"); goDown(cave); clear(x, y); drops = []; vitals.safe = 1e9; stand(...stepOff(x, y)); usableAt(x, y).use(); out.kinds = drops.length; out.crystals = Array.from({ length: 80 }, () => rollLoot("hort", cave.zone)).flat().filter(([id]) => /kristall/.test(id)).length; const [c2, kx, ky] = withLetter("c"); goDown(c2); clear(kx, ky); let woke = 0; for (let i = 0; i < 40; i++) { taken.delete(kx + "," + ky); refreshTile(kx, ky); clearFoes(); breakPart(kx, ky); woke += foes.length; } out.cocoon = woke; clearFoes(); return out; });
  L.ok("Truhen unten sind besser, in manchem Kokon lebt etwas", loot.kinds >= 4 && loot.crystals > 20 && loot.cocoon > 5 && loot.cocoon < 32, loot);
  const map = await p.evaluate(() => { const [cave, x, y] = withLetter("C"), out = {}; goDown(cave); stand(...stepOff(x, y)); taken.delete(x + "," + y); refreshTile(x, y); bot.steps(40); out.marks = caveMarks(cave).map(m => m.icon).sort().join(); openMap(); draw(); out.open = panel; const c = document.querySelector("#map canvas") ?? $("mapView"); out.canvas = !!c; closePanel(); arrive(...stepOff(...cave.above)); travel = null; bot.steps(40); mapCount++; out.world = mapMarks().filter(m => m.icon === "cave").map(m => m.name).join(); return out; });
  L.ok("Auf der Karte: Truhe und Leiter unten, die Ruine mit Höhle oben", map.marks.includes("chest") && map.open === "map" && map.world.includes("mit Höhle"), map);
  const dead = await p.evaluate(() => { const [cave] = withLetter("C"), out = {}; goDown(cave); ghosts = []; slots.fill(null); bot.give({ knochen: 3 }); const at = feet(); vitals.life = 1; vitals.safe = 0; vitals.hurtAt = -999; hurtHero(9, hero.x, hero.y); out.there = Math.hypot(ghosts[0].x - at[0], ghosts[0].y - at[1]) < 30; respawn(); out.home = inside === halls[0]; arrive(places[0].doorX, places[0].doorY); travel = null; const [gx, gy] = guideTo(ghosts[0].x, ghosts[0].y); out.guide = Math.hypot(gx / 16 - cave.above[0], gy / 16 - cave.above[1]) < 2; mapCount++; out.mark = mapMarks().some(m => m.icon === "ghost"); goDown(cave); bot.steps(200); out.own = foes.some(f => f.own); clearFoes(); return out; });
  L.ok("Wer unten stirbt, dessen altes Ich wartet unten, das blaue Licht führt zur Treppe", dead.there && dead.home && dead.guide && dead.mark && dead.own, dead);
  const store = await p.evaluate(() => { const [cave, x, y] = withLetter("1"), out = {}; ghosts = []; goDown(cave); bot.give({ fackel: 2 }); const [tx, ty] = stepOff(cave.exit[0], cave.exit[1] + 2); selected = slots.findIndex(s => s?.id === "fackel"); placeSelected([tx, ty]); out.torch = placed.get(tx + "," + ty)?.id; taken.add(x + "," + y); const id = cave.id, at = [hero.x, hero.y].join(); writeSave(); load(); out.same = inside?.id === id && at === [hero.x, hero.y].join(); out.room = heroRoom === inside.room; out.ore = tileAt(x, y).kind ?? "weg"; out.kept = placed.get(tx + "," + ty)?.id; vitals.dead = 0; vitals.safe = 1e9; stand(inside.exit[0], inside.exit[1] + 1, "up"); out.out = go(0, -1, 90, () => !inside && !travel); return out; });
  L.ok("Speichern in der Höhle", store.torch === "fackel" && store.kept === "fackel" && store.same && store.room && store.ore === "weg" && store.out > 0, store);
  const apart = await p.evaluate(() => { const list = all(12).filter(mouthOf).map(caveOf); let bad = 0; for (const a of list) for (const b2 of list) if (a !== b2 && a.left <= b2.right + 30 && b2.left <= a.right + 30 && a.top <= b2.bottom + 30 && b2.top <= a.bottom + 30) bad++; return { n: list.length, bad }; });
  L.ok("Keine Höhle sieht man von einer anderen aus", apart.n > 60 && !apart.bad, apart);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
