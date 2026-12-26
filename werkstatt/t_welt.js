// Grafiken fehlerfrei, viele Welten begehbar, Startweg dicht und spielbar
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open();
  const art = await p.evaluate(() => {
    const bad = [], extra = "McCpeE", check = (name, rows) => rows.forEach((row, y) => { if (row.length !== rows[0].length) bad.push([name, y, row.length]); for (const k of row) if (k !== "." && k[0] !== "#" && !(k in COLORS) && !extra.includes(k)) bad.push([name, y, k]); });
    for (const [n, a] of Object.entries(HERO_ART)) { check(n, a); check(n, shadeHero(a)); }
    for (const [n, i] of Object.entries(ITEMS)) { check(n, i.art); if (i.art.length !== 16 || i.art[0].length !== 16) bad.push([n, "Größe"]); if (!i.name || (!i.text && !i.touch)) bad.push([n, "Text"]); }
    for (const [n, a] of Object.entries(ICONS)) { check(n, a); if (a.length !== 16 || a[0].length !== 16) bad.push([n, "Größe"]); }
    for (const [n, a] of Object.entries(CLUTTER)) check(n, a); FLOWERS.forEach((a, i) => check("flower" + i, a));
    for (const { tree, ore } of ZONES) { for (let v = 0; v < TREE_VARIANTS; v++) check(tree, paintTree(tree, v)); for (const a of [paintStump(tree), paintSprout(tree), paintSapling(tree), paintYoung(tree, .55), paintYoung(tree, .78)]) check(tree, a); for (let s = 0; s < 4; s++) check(ore, paintOre(ore, s, 1)); }
    for (let v = 0; v < 3; v++) check("bush", paintBush(v)); for (let m = 0; m < 16; m++) for (let v = 0; v < 3; v++) check("fence", paintFence(m & 1, m & 2, m & 4, m & 8, v));
    for (const q of PLACES) { if (q.building) check(q.name, paintBuilding(q.building)); if (new Set(q.plan.map(l => l.length)).size > 1) bad.push(q.name + " Plan"); }
    for (const a of [paintGrave(), paintBarrel(), paintHay(), paintRock(1, 1), paintRock(2, 2), paintLantern(), paintWorkbench(), paintFurnace(1), paintResinKiln(0), paintAltar()]) check("Ding", a);
    for (const [n, i] of Object.entries(PROPS)) if (!i.width) bad.push(n);
    for (const art of [FOE_ART, BOSS_ART]) for (const [n, paint] of Object.entries(art)) for (const pose of ["walk", "wind", "hit", "stun"]) for (let f = 0; f < (pose === "walk" ? 4 : 1); f++) for (const back of [false, true]) { const rows = paint(pose, f, back); rows.forEach((row, y) => { if (row.length !== rows[0].length) bad.push([n, pose, y]); for (const k of row) if (k !== "." && k[0] !== "#" && !(k in COLORS) && !(extra + "*^<>").includes(k)) bad.push([n, pose, k]); }); }
    for (const kind of Object.keys(GROWN)) { for (const awake of [false, true]) check("Riese " + kind, paintGiant(kind, awake).map(row => row.map(k => k === "*" ? "k" : k))); check("Stumpf " + kind, paintGiantStump(kind)); for (const stage of [0, 1, 2]) check("Wächter " + kind, paintKeeper(kind, stage)); }
    for (const mask of [0, 5, 10, 15]) check("Stachelwand", paintWall("stachel", mask, "")); check("Barrikade", paintBarricade()); check("Grube", paintPit(true)); check("Grube", paintPit(false));
    for (let f = 0; f < MASK_FACES; f++) for (const lean of [-1, 0, 1]) check("Stand", paintStall(f, lean)); for (let dug = 0; dug < 4; dug++) check("Grab", paintDigSite(dug));
    return bad.slice(0, 9);
  });
  L.ok("Grafiken", !art.length, art);
  const r = await p.evaluate(() => {
    const t0 = performance.now();
    const reach = (from, score, done, limit = 80000) => { const B = [], seen = new Set(); let min = 0, n = 0; const push = (x, y) => { const k = x + "," + y; if (seen.has(k)) return; seen.add(k); if (isSolid(x, y)) return; const s = Math.max(0, Math.round(score(x, y))); (B[s] ||= []).push([x, y]); if (s < min) min = s; }; push(from[0], from[1]);
      while (n < limit) { while (min < B.length && !B[min]?.length) min++; if (min >= B.length) return 0; const [x, y] = B[min].pop(); n++; if (done(x, y)) return n; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); } return -1; };
    const out = { fail: [], kinds: {}, water: 0, total: 0, flowers: [] };
    for (let s = 1; s <= 40; s++) {
      newWorld(s * 104729); const st = [start.x, start.y]; if (isSolid(...st)) out.fail.push([s, "Start fest"]);
      for (const q of places) if (!(reach(st, (x, y) => Math.abs(x - q.doorX) + Math.abs(y - q.doorY), (x, y) => x === q.doorX && y === q.doorY) > 0)) out.fail.push([s, q.name]);
      if (s <= 12 && !(reach([places[0].doorX, places[0].gateY], (x, y) => 500 - Math.hypot(x, y), (x, y) => tileAt(x, y).zone === 3) > 0)) out.fail.push([s, "Kern"]);
      const seen = new Set([st + ""]), q = [st]; let leak = 0, f = 0; // Zaun dicht?
      while (q.length && q.length < 5000) { const [x, y] = q.pop(); if (laneDistance(x, y) >= 3) leak++; for (const [X, Y] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = X + "," + Y; if (seen.has(k) || Math.hypot(X - places[0].doorX, Y - places[0].gateY) < 7 || isSolid(X, Y)) continue; seen.add(k); q.push([X, Y]); } }
      if (leak) out.fail.push([s, "Zaun offen", leak]);
      for (const k of seen) for (const d of tileAt(...k.split(",").map(Number)).decor) if (d.image.startsWith("flower")) f++; out.flowers.push(f);
      for (let i = 0; i < 1500; i++) { const x = Math.floor(mix(i, s, 1) * 800 - 400), y = Math.floor(mix(i, s, 2) * 800 - 400), t = generateTile(x, y); out.total++; if (t.ground === "water") out.water++; const k = t.kind ?? t.item; if (k) out.kinds[k] = (out.kinds[k] ?? 0) + 1;
        if (t.root) { const size = +t.kind[4], [w, h] = ROCK_SIZE[size]; for (let j = 0; j < h; j++) for (let e = 0; e < w; e++) if (tileAt(t.root[0] + e, t.root[1] - j).root + "" !== t.root + "") out.fail.push([s, "Fels unvollständig", x, y]); } }
    }
    return { fail: out.fail.slice(0, 8), wasser: (out.water / out.total * 100).toFixed(1) + "%", je1000: Object.fromEntries(Object.entries(out.kinds).map(([k, n]) => [k, +(n / out.total * 1000).toFixed(1)])), blumen: Math.min(...out.flowers) + "-" + Math.max(...out.flowers), sek: ((performance.now() - t0) / 1000).toFixed(1) };
  });
  console.log(r);
  L.ok("40 Welten: alle Orte erreichbar, Zaun dicht, Felsen vollständig", !r.fail.length, r.fail);
  L.ok("alle Rohstoffe kommen vor", ["lindrel", "eldgrey", "greyred", "aurgrey", "mooskupfer", "greyeisen", "blutstein", "aurit", "rock0", "rock1", "rock2", "stick", "pebble", "mushroom"].every(k => r.je1000[k] > 0), r.je1000);
  const w = await p.evaluate(() => {
    newWorld(4711); hopping = null; hero.x = start.x * 16; hero.y = start.y * 16; let n = 0; // zwischen zwei Aufrufen läuft das Spiel weiter und hüpft vielleicht gerade aus dem Wasser
    for (const [x, y] of lane.slice().reverse()) while ((Math.abs(hero.x - x * 16) > 2 || Math.abs(hero.y - y * 16) > 2) && n < 5000) { stick.x = Math.abs(hero.x - x * 16) > 1.5 ? Math.sign(x * 16 - hero.x) : 0; stick.y = Math.abs(hero.y - y * 16) > 1.5 ? Math.sign(y * 16 - hero.y) : 0; update(); n++; }
    stick.x = stick.y = 0; const atHome = Math.hypot(hero.x / 16 - places[0].doorX, hero.y / 16 - places[0].gateY) < 1;
    let stuck = 0, jump = 0, sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 40000; i++) { if (i % 50 === 0) { stick.x = Math.floor(R() * 3 - .7); stick.y = Math.floor(R() * 3) - 1; } const ox = hero.x, oy = hero.y; update(); if (blocked(hero.x, hero.y)) stuck++; if (Math.hypot(hero.x - ox, hero.y - oy) > 2.6) jump++; }
    stick.x = stick.y = 0; return { atHome, sek: n / 60, stuck, jump };
  });
  L.ok("Startweg führt zur Hütte", w.atHome, w); L.ok("nie in Hindernissen, keine Sprünge", !w.stuck && !w.jump, w);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
