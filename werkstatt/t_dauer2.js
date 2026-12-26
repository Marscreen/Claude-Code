// Zweiter Dauerlauf: dieselbe wilde Hand, aber an allen neueren Orten. Mitbewohner mit Belagerung, Klapper, Verliese, Kehrseite, Blutmond, falsches Haus, Albträume, See, Gegenden mit Wetter, Käfige
const L = require("./lib");
(async () => {
  await Promise.all([[4711, 0], [77, 4], [2026, 7]].map(async ([seedling, from]) => {
    const { b, p, errs } = await L.open({ ...L.iphone, monsters: true, spuk: true }); p.setDefaultTimeout(240000);
    const r = await p.evaluate(async ([seedling, from]) => {
      let s = seedling; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648, pick = list => list[Math.floor(rnd() * list.length)], out = { wohnen: [], scenes: {}, deaths: 0, foes: 0, particles: 0, asks: 0, slow: 0, left: 0 }, t0 = performance.now(); let scene = "", i = 0;
      startWorld(); closePanel(); newWorld(seedling); seedAnimals(); furnish(); closePanel(); hero.x = start.x * 16; hero.y = start.y * 16; settle(); clock = MINUTE * 30; story.step = 9; const ids = Object.keys(ITEMS).filter(id => !["funke", "hueterherz"].includes(id));
      const [cx, cy] = bot.plaza(9), x0 = cx - 5, y0 = cy - 4, W = 11, H = 8; woodPick = "lindrel"; for (let x = x0; x < x0 + W; x++) for (let y = y0; y < y0 + H; y++) { const rim = x === x0 || y === y0 || x === x0 + W - 1 || y === y0 + H - 1; if (rim) placed.set(x + "," + y, { id: y === y0 + H - 1 && x === x0 + 5 ? "tuer" : y === y0 + H - 1 && x % 3 === 0 ? "fenster" : "wand", wood: "lindrel" }); else floors.set(x + "," + y, "lindrel"); } chunks.clear(); findAllRooms();
      for (let n = 0; n < 4; n++) setThing(x0 + 1 + n * 2, y0 + 1, { id: "bett" }); for (const [id, u, v] of [["tisch", 5, 5], ["stuhl", 4, 5], ["leuchter", 9, 5], ["regal", 9, 3], ["kanonenofen", 9, 1]]) setThing(x0 + u, y0 + v, { ...THINGS[id].fresh?.(), id, wood: "lindrel" }); bed = (x0 + 1) + "," + (y0 + 1);
      for (const who of pick([["rieke", "balduin", "jette"], ["ottilie", "quast", "pim"], ["jette", "quast", "rieke"]])) lodgers.people[who] = { bed: null, x: 0, y: 0, dir: "down", hp: LODGER_HP, down: 0, limp: 0, due: 0, made: 0, said: 0, care: 0 }; findAllRooms(); findBeds();
      const kinds = {}; for (let r = 0; r < 16; r++) for (let fx = -r; fx <= r; fx++) for (let fy = -r; fy <= r; fy++) { const land = landField(fx, fy); if (land && !kinds[land.kind]) kinds[land.kind] = land; }
      const home = () => { closePanel(); if (vitals.dead) respawn(); travel = telling = null; if (dream) endDream(false); if (maze) closeMaze(); if (riding) getOff(true); sailing = false; sail = hopping = null; if (sleeping) sleeping = null; if (inside || kehrHere()) arrive(start.x, start.y + 2); travel = null; hero.x = cx * 16; hero.y = (y0 + H + 1) * 16; settle(); freeHero(); stick.x = stick.y = 0; vitals.life = maxLife(); vitals.hunger = 90; vitals.mind = 100; };
      const SCENES = {
        belagerung: () => { startSiege({ x: hero.x, y: hero.y }); for (const who of atHome()) oneOf(who).due = clock + 300; }, klapper: () => { Object.assign(nag, { tame: true, trust: 3, mode: "stay", x: hero.x, y: hero.y, bones: 7 }); mountNag(); }, verlies: () => { const crypt = cryptOf(kinds[pick(["moor", "friedhof", "asche", "dorf"])]), room = pick(crypt.rooms), [x, y] = room.entries[0]; arrive(crypt.left + x, crypt.top + y); },
        kehrseite: () => arrive(start.x + 4, start.y + 6 + KEHR, "down"), blutmond: () => { moon.next = clock; }, haus: () => { for (let n = 0; n < 200 && !falseHouse.at; n++) { hero.x = (40 + (n * 7) % 90) * 16; hero.y = ((n * 13) % 80 - 40) * 16; settle(); if (!inside && !heroRoom) { freeHero(); buildHouse(); } } if (falseHouse.at) arrive(...openMaze()); },
        traum: () => startDream(pick(Object.keys(NIGHTMARES))), see: () => { const lake = kinds.see; hero.x = lake.x * 16; hero.y = (lake.y + 14) * 16; settle(); if (tileAt(lake.x, lake.y + 14).ground === "water") { boat = { x: hero.x, y: hero.y, dir: "up", hp: 3, path: null }; sailing = true; sail = freshSail(); } else freeHero(); },
        gegend: () => { const land = kinds[pick(["moor", "friedhof", "asche", "dorf"])]; hero.x = land.x * 16; hero.y = land.y * 16; settle(); freeHero(); startSky(pick(Object.keys(SKY_PLAN)), 2000); }, kaefig: () => { const spot = cageSpot(), who = Object.keys(LODGERS).find(one => !oneOf(one)); if (!spot || !who || lodgers.call) return; lodgers.call = { who, ...spot, bars: 3 }; layCage(); hero.x = spot.x * 16; hero.y = (spot.y + 2) * 16; settle(); freeHero(); },
      }, names = Object.keys(SCENES), LONG = 2300;
      try {
        for (; i < LONG * names.length; i++) {
          if (i % LONG === 0) { home(); scene = names[(i / LONG + from) % names.length]; out.wohnen.push(scene + atHome().length); SCENES[scene](); out.scenes[scene] = 0; } out.scenes[scene]++;
          if (i % 40 === 0) [stick.x, stick.y] = pick([[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [0, 1], [0, -1]]);
          if (i % 61 === 0) { const what = pick(["act", "act", "act", "sword", "sword", "guard", "roll", "roll", "item", "use", "give", "wall", "ask", "ask", "panel", "talk", "horse", "near"]);
            if (what === "act") pressAction(); else releaseAction(); if (what === "sword") pressSword(); else releaseSword(); if (what === "guard") pressGuard(); else releaseGuard(); if (what === "roll") startRoll(pick([1, 0, -1]), pick([1, 0, -1]) || 1); if (what === "item") selected = Math.floor(rnd() * 5); if (what === "use") useSlot(Math.floor(rnd() * SLOTS)); if (what === "give") bot.give({ [pick(ids)]: 1 + Math.floor(rnd() * 3), braten: 1 });
            if (what === "wall") { pressWall(); releaseWall(); } if (what === "panel") panel ? closePanel() : openPanel(pick(["inventory", "craft", "book", "scars"])); if (what === "talk" && scene === "belagerung" && !panel && atHome().length && !vitals.dead) talkLodger(pick(atHome())); if (what === "horse" && nag.tame && !inside && !panel && !vitals.dead) riding ? getOff() : whistle(); if (what === "near" && !panel && !vitals.dead && !travel) nearbyThing()?.use(); }
          if (panel === "ask" && i % 50 === 25) { out.asks++; pick([...$("askButtons").children])?.click(); } if (scene === "kaefig" && i % LONG === 1200) for (const foe of cageGuards()) foe.gone = true; if (scene === "kaefig" && i % LONG > 1300 && i % 90 === 0 && lodgers.call && !panel && !vitals.dead) openCage(); if (scene === "klapper" && i % LONG === 1500 && riding) fallApart(); if (i % LONG === 1800) { bottlePost.next = nag.next = falseHouse.next = clock; notches.cut.length = 0; nextNotch = 0; }
          const t = i % 100 === 0 ? performance.now() : 0; update(); if (t) out.slow = Math.max(out.slow, Math.round(performance.now() - t)); if (i % 45 === 0) draw(); if (i % 1150 === 0) { writeSave(); await new Promise(done => setTimeout(done)); }
          if (vitals.dead && clock - vitals.dead > 200) { out.deaths++; respawn(); } if (i % 200 === 0 && !vitals.dead) vitals.life = maxLife(); out.foes = Math.max(out.foes, foes.length); out.particles = Math.max(out.particles, particles.length + rings.length);
          if (!Number.isFinite(hero.x + hero.y + vitals.life + vitals.mind + vitals.hunger)) throw Error("Zahl kaputt " + [hero.x, hero.y, vitals.life, vitals.mind, vitals.hunger]);
        }
        const last = atHome().join(); home(); const mid = atHome().join(); writeSave(); const people = atHome().join(); out.ende = [last, mid, people]; out.loads = load(); closePanel(); out.same = atHome().join() === people; out.people = people;
      } catch (e) { out.kaputt = [scene, i, String(e.stack ?? e).slice(0, 500)]; }
      out.time = Math.round(performance.now() - t0); return out;
    }, [seedling, from]);
    if (process.argv[2]) console.log(JSON.stringify({ welt: seedling, wohnen: r.wohnen, ende: r.ende, kaputt: r.kaputt, loads: r.loads, same: r.same, errs: errs.slice(0, 2) }));
    L.ok(`Welt ${seedling}: zehn Schauplätze ohne Absturz`, !errs.length && !r.kaputt && r.loads && Object.keys(r.scenes).length === 10, [errs.slice(0, 3), r]);
    L.ok(`Welt ${seedling}: nichts läuft über, Mitbewohner bleiben nach dem Laden`, r.foes < 70 && r.particles < 1200 && r.same, r); await b.close();
  }));
  L.end();
})();
