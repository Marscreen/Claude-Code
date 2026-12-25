// Dauerlauf: Eine Figur irrt lange durch die Welt und drückt alles Mögliche. Nichts darf abstürzen oder überlaufen.
const L = require("./lib");
(async () => {
  await Promise.all([[4711, 0], [77, 1], [123456, 2]].map(async ([seedling, round]) => {
    const { b, p, errs } = await L.open({ ...L.iphone, monsters: true });
    const r = await p.evaluate(async ([seedling, round]) => {
      let s = seedling; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, pick = list => list[Math.floor(rnd() * list.length)];
      startWorld(); closePanel(); newWorld(seedling); seedAnimals(); hero.x = start.x * 16; hero.y = start.y * 16; clock = 60 * 60 * 8;
      const out = { deaths: 0, foes: 0, visits: 0, storms: 0, stalks: 0, dolls: 0, walkers: 0, asks: 0, faces: 0, particles: 0, slow: 0, causes: {} }, ids = Object.keys(ITEMS), t0 = performance.now(); let wasStorm = false, wasVisit = false;
      const far = [[0, 0], [-120, 90], [260, 180]][round]; hero.x += far[0] * 16; hero.y += far[1] * 16; freeHero();
      for (const key of ["nextStalk", "nextScare", "nextStorm", "nextVisitor", "nextDoll"]) horror[key] = clock + 1200 * (1 + rnd() * 4); nextSiege = clock + 6000;
      const [hx, hy] = bot.plaza(5); for (let i = 0; i < 5; i++) for (const j of [0, 4]) placed.set(`${hx + i},${hy + j}`, { id: "wand", wood: "lindrel" }); for (const j of [1, 2, 3]) for (const i of [0, 4]) placed.set(`${hx + i},${hy + j}`, { id: "wand", wood: "eldgrey" }); placed.set(`${hx + 2},${hy + 4}`, { id: "tuer", wood: "lindrel" }); placed.set(`${hx + 1},${hy + 4}`, { id: "fenster", wood: "lindrel" }); chunks.clear(); findAllRooms(); setThing(hx + 1, hy + 1, { id: "bett" }); bed = `${hx + 1},${hy + 1}`;
      const end = 60 * 60 * 22;
      for (let i = 0; i < end; i++) {
        if (i % 40 === 0) { [stick.x, stick.y] = pick([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [0, 1]]); }
        if (i % 97 === 0) { const what = pick(["act", "act", "act", "sword", "guard", "roll", "item", "use", "give", "wall", "ask", "ask", "panel", "build"]);
          if (what === "act") { pressAction(); setTimeout(() => {}, 0); } else releaseAction(); if (what === "sword") pressSword(); else releaseSword(); if (what === "guard") pressGuard(); else releaseGuard();
          if (what === "roll") startRoll(pick([1, 0, -1]), pick([1, 0, -1]) || 1); if (what === "item") { selected = Math.floor(rnd() * 5); } if (what === "use") useSlot(Math.floor(rnd() * SLOTS)); if (what === "give") bot.give({ [pick(ids.filter(id => !["funke", "hueterherz"].includes(id)))]: 1 + Math.floor(rnd() * 3), fackel: 1, braten: 1 });
          if (what === "wall") { pressWall(); releaseWall(); } if (what === "ask" && panel === "ask") { out.asks++; pick([...$("askButtons").children]).click(); } if (what === "panel") panel ? closePanel() : openPanel(pick(["inventory", "craft", "book"])); if (what === "build") building ? stopBuilding() : null; }
        if (i % 13000 === 6500 && !vitals.dead && !sleeping && !travel) { const [cx, cy] = inside ? inside.above ?? [0, 0] : [Math.floor(hero.x / 16), Math.floor(hero.y / 16)], near = ruinsAround(cx, cy, 3).filter(ruin => mouthOf(ruin)); if (near.length) { const cave = caveOf(pick(near)), [x, y] = pick([cave.exit, cave.back, cave.lairs[0].at]); arrive(...stepOff(x, y)); out.caves = (out.caves ?? 0) + 1; } } // hinunter
        if (i % 11000 === 3000) trader.next = clock; if (trader.here && i % 1500 === 700 && !inside && !vitals.dead && !sleeping && !travel) { out.trades = (out.trades ?? 0) + 1; hero.x = trader.here.x * 16 + 24; hero.y = trader.here.y * 16 + 20; freeHero(); draw(); bot.give({ zahn: 6 }); openTrade(pick(["buy", "sell"])); for (let n = 0; n < 4; n++) pick([...document.querySelectorAll(".ware button")])?.click(); if (rnd() < 0.3) strikeTrader(); for (const hole of trader.holes) if (rnd() < 0.5) { hero.x = hole.x * 16; hero.y = hole.y * 16; for (let n = 0; n < 4; n++) digHole(hole); } }
        if (i % 4000 === 1999 && !vitals.dead) { const kind = pick(Object.keys(RUNES)); vitals.runes[kind] = 1 + Math.floor(rnd() * 3); vitals.rune = kind; if (!panel && !travel) { openAltar(); pick([...document.querySelectorAll("#askText button")])?.click(); if (panel === "ask") closePanel(); } }
        if (i % 7000 === 4200 && !inside && !vitals.dead && !sleeping && !travel) { // Baumriesen: mal nur anschlagen, mal fällen. Herzen einpflanzen und ausgraben
          const giant = pick(giantsAround(hero.x, hero.y, 170 * 16).filter(one => giantState(one) !== 2)); if (giant) { out.giants = (out.giants ?? 0) + 1; hero.x = (giant.x - 1) * 16 - 2; hero.y = giant.y * 16; hero.dir = "right"; freeHero(); draw(); const state = giantState(giant); if (!state) { const whole = giantHarvest(giant).hits, before = pick([0, 0.24, 0.49, 0.74, 0.99, 0.99, 0.99]); damage.set(giant.key, { hurt: whole * before, at: clock }); bot.give({ seelenfaeller: 1 }); pressAction([giant.x, giant.y]); } } }
        if (i % 7000 === 5800) for (const foe of foes) if (foe.boss && foe.kind.id in BOSS_ART && Object.values(GROWN).includes(foe.type)) { foe.state = "chase"; foe.hurt(99999, 0, 0, {}); out.grown = (out.grown ?? 0) + 1; }
        if (i % 5000 === 2600 && !inside && !vitals.dead && !travel) { const id = pick(Object.keys(KEEPERS)), x = Math.floor(hero.x / 16) + pick([2, -2]), y = Math.floor(hero.y / 16) + pick([1, -1]); if (canPlace(x, y, id) && THINGS[id].fits(x, y) === true) { setThing(x, y, { id, grown: pick([0, KEEPER_TIME / 3 - 200, KEEPER_TIME]) }); out.keepers = (out.keepers ?? 0) + 1; } }
        if (i % 5000 === 4300) { const one = [...placed].find(([, thing]) => KEEPERS[thing.id]); if (one && !panel && !inside && !vitals.dead) { askKeeper(...one[0].split(",").map(Number)); pick([...$("askButtons").children]).click(); } }
        if (inside?.cave && !vitals.dead) out.below = (out.below ?? 0) + 1;
        if (i % 6000 === 5999) { stick.x = stick.y = 0; if (inside && !vitals.dead) arrive(hx + 2, hy + 2); hero.x = (hx + 2) * 16; hero.y = (hy + 2) * 16; freeHero(); horror.knockIn = Math.min(horror.knockIn, 200); } // nach Hause
        if (i % 9000 === 8999 && !sleeping && !vitals.dead) goToSleep(hx + 1, hy + 1);
        const t = i % 500 === 0 ? performance.now() : 0; update(); if (t) out.slow = Math.max(out.slow, performance.now() - t);
        if (i % 45 === 0) draw(); if (i % 2000 === 0) { writeSave(); await new Promise(done => setTimeout(done)); }
        if (vitals.dead && clock - vitals.dead > 200) { out.deaths++; const why = $("deathCause").textContent; out.causes[why] = (out.causes[why] ?? 0) + 1; respawn(); }
        if (i % 240 === 0 && !vitals.dead && i % 20000 < 17000) vitals.life = maxLife();
        out.foes = Math.max(out.foes, foes.length); out.particles = Math.max(out.particles, particles.length + rings.length + flock.length + murmurs.length); out.dolls = Math.max(out.dolls, horror.dolls.length); out.walkers = Math.max(out.walkers, walkers.size); if (storm && !wasStorm) out.storms++; wasStorm = !!storm; if (visit && !wasVisit) out.visits++; wasVisit = !!visit; if (face) out.faces++;
        if (!Number.isFinite(hero.x + hero.y + vitals.life + vitals.mind + vitals.hunger)) return { ...out, kaputt: [hero.x, vitals] };
      }
      out.stalks = horror.stalks; out.sieges = sieges; out.time = Math.round(performance.now() - t0); out.save = localStorage.getItem(SAVE_KEY).length; writeSave(); out.loads = load(); return out;
    }, [seedling, round]);
    if (process.argv[2]) console.log(r);
    L.ok(`Welt ${seedling}: 22 Minuten ohne Absturz`, !errs.length && !r.kaputt && r.loads, [errs.slice(0, 3), r]);
    L.ok(`Welt ${seedling}: war auch unter der Erde und beim Händler`, r.caves > 2 && r.below > 1200 && r.trades > 3, r);
    L.ok(`Welt ${seedling}: Baumriesen gefällt und Herzen gepflanzt`, r.giants > 3 && r.keepers > 3, r);
    L.ok(`Welt ${seedling}: nichts läuft über`, r.foes < 40 && r.particles < 700 && r.dolls <= 3 && r.walkers <= 9 && r.save < 900000, r);
    await b.close();
  }));
  L.end();
})();
