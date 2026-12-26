// Neun Monster: angreifen, sterben, Beute, Nester, Wege, Wände, besondere Fähigkeiten
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone, monsters: true });
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; newWorld(4711); slots.fill(null); hero.x = start.x * 16; hero.y = start.y * 16; hinted.add("fight");
    window.calm = () => { clearFoes(); nextWild = Infinity; nextSiege = Infinity; Object.assign(vitals, freshVitals()); bolts = []; };
    window.spot = bot.plaza(8); window.arena = (type, dx = 50, options = {}) => { calm(); hero.x = spot[0] * 16; hero.y = spot[1] * 16; hero.dir = "right"; return spawnFoe(type, hero.x + 8 + dx, hero.y + 11, { state: "chase", ...options }); };
  });
  const each = await p.evaluate(() => {
    const out = {};
    for (const type of Object.keys(FOES)) { if (type === "altesich") continue;
      const foe = arena(type); vitals.life = 1e6; let hits = 0, last = vitals.life, warned = true, windup = 0; for (let i = 0; i < 1200; i++) { if (foe.kind.hears) { foe.heard = clock; foe.ear = feet(); } update(); if (foe.state === "wind") windup = foe.t; if (vitals.life < last) { hits++; last = vitals.life; if (windup < 15) warned = false; } if (i % 60 === 0) draw(); }
      const loot = new Set(); for (let n = 0; n < 40; n++) { const one = arena(type, 50, { level: 1 }); drops = []; one.hurt(9999, 1, 0, {}); for (const d of drops) loot.add(d.id); } drops = [];
      out[type] = { hits, warned, loot: [...loot] };
    }
    return out;
  });
  const usual = Object.entries(each).filter(([type]) => !["trommler", "blaehling", "marmorwitwe", "aschling", "mondkalb"].includes(type)).map(([type, r]) => ({ type, ...r })); // die prüfen t_meute, t_gegenden und t_blutmond
  L.ok("Alle greifen mit Ankündigung an", usual.length >= 22 && usual.every(r => r.hits > (r.type === "drunter" ? 1 : 3) && r.hits < 26 && (r.warned || ["koehler", "knolle"].includes(r.type))), usual.filter(r => !(r.hits > 3 && r.hits < 26 && r.warned))); L.ok("Alle hinterlassen Beute", usual.every(r => r.loot.length > 1 && !r.loot.includes("erz") && !r.loot.includes("holz")), usual.map(r => [r.type, r.loot]));
  const fight = await p.evaluate(() => { // jedes Schwert gegen das Monster seiner Gegend
    const out = {}; for (const [sword, type, level] of [["dornstecher", "wurzling", 0], ["splitterzunge", "moosling", 0], ["moosklaue", "verlorener", 1], ["greybiss", "nebelfrau", 1], ["bluttrinker", "genaehter", 2], ["seelenschnitter", "maskentraeger", 3]]) { slots.fill(null); addItem(sword); wielded = {}; const foe = arena(type, 26, { level }); let n = 0; vitals.safe = 1e9; for (; n < 60 && !foe.gone; n++) { hero.x = foe.x - 26; hero.y = foe.y - 11; faceTo(foe.x, foe.y); queueStrike("slash"); bot.steps(20); } out[sword] = n; } return out;
  });
  L.ok("Kämpfe dauern 2 bis 14 Hiebe", Object.values(fight).every(n => n >= 2 && n <= 14), fight);
  const traits = await p.evaluate(() => {
    const out = {}; let foe = arena("genaehter", 30); for (let i = 0; i < 20 && !foe.poison; i++) hurtFoe(foe, 0.1, 0, 0, { id: "moosklaue" }); const hp = foe.hp; vitals.safe = 1e9; bot.steps(170); out.gift = foe.hp < hp;
    vitals.life = 5; foe = arena("wurzling", 30); vitals.life = 5; foe.hurt(99, 0, 0, { id: "seelenschnitter" }); out.seele = vitals.life; vitals.life = 5; bot.steps(20); slots.fill(null); addItem("bluttrinker"); wielded = {}; foe = arena("genaehter", 22); vitals.life = 5; hero.dir = "right"; queueStrike("slash"); bot.steps(10); out.blut = vitals.life;
    foe = arena("genaehter", 200); foe.hurt(1, 1, 0, { id: "greybiss", type: "heavy" }); out.taumelt = foe.state; const before = foe.hp; foe.hurt(5, 0, 0, {}); out.mehr = +(before - foe.hp).toFixed(2); return out;
  });
  L.ok("Schwerter wirken: Gift, Blut, Seele, Taumeln", traits.gift && traits.seele === 6 && traits.blut > 5 && traits.taumelt === "stun" && traits.mehr === 6.75, traits);
  const nest = await p.evaluate(() => {
    calm(); let ruin = null; for (let r = 1; r < 8 && !ruin; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const one = ruinField(x, y); if (one && !one.guard && one.nests.length === 1) ruin ??= one; }
    const [x, y] = ruin.nests[0]; hero.x = (x + 3) * 16; hero.y = y * 16; freeHero(); const heroAt = [hero.x, hero.y], hold = () => { hero.x = heroAt[0]; hero.y = heroAt[1]; vitals.life = 12; vitals.dead = 0; };
    const first = bot.steps(900, () => (hold(), foes.length)), riser = foes[0]?.state; let killed = 0; for (let i = 0; i < 4000 && !(nestRest.get(x + "," + y) > clock); i++) { update(); hold(); for (const foe of foes) if (!foe.gone && !foe.popped && foe.state !== "rise") { foe.hurt(999, 0, 0, {}); killed++; } }
    const quiet = bot.words(); bot.steps(1200, () => (hold(), false)); const none = foes.length; clock = nestRest.get(x + "," + y) + 1; const again = bot.steps(1500, () => (hold(), foes.length)); return { first, riser, killed, none, again, quiet, name: ruin.plan.name };
  });
  L.ok("Nest: kommt heraus, wird leer, erholt sich", nest.first > 0 && ["rise", "still"].includes(nest.riser) && nest.killed >= 1 && nest.killed <= 3 && !nest.none && nest.again > 0, nest);
  const way = await p.evaluate(() => { // eine lange Felswand dazwischen: außen herum
    const foe = arena("wurzling", 70), [x, y] = spot, stone = []; for (let j = -4; j <= 4; j++) { const t = tileAt(x + 2, y + j); stone.push([t, t.object]); t.object = "wall"; } vitals.safe = 1e9; flow.ready = false; let far = 0; const n = bot.steps(900, () => { far = Math.max(far, Math.abs(foe.y - hero.y - 11)); return Math.hypot(foe.x - hero.x - 8, foe.y - hero.y - 11) < 30; });
    for (const [t, object] of stone) t.object = object; return { n, far: Math.round(far) };
  });
  L.ok("Findet den Weg um Hindernisse", way.n > 60 && way.far > 60, way);
  const wall = await p.evaluate(() => { // eingemauert: sie reißen ein, Stachelwände wehren sich
    const run = (part, wood) => { calm(); for (const key of [...placed.keys()]) { placed.delete(key); } rooms = []; chunks.clear(); const [x, y] = spot; hero.x = x * 16; hero.y = y * 16; slots.fill(null); addItem(wood + "holz", 30); woodPick = wood; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (i || j) { if (!buildPart(part, x + i, y + j)) return "nicht gebaut"; }
      const foe = spawnFoe("verlorener", hero.x + 78, hero.y + 11, { state: "chase" }); vitals.safe = 1e9; const roof = rooms.length, n = bot.steps(4000, () => placed.size < 8 || foe.gone); draw(); return { n, roof, still: rooms.length, hp: +(foe.hp / foe.max).toFixed(2), gone: foe.gone }; };
    const out = { lindrel: run("wand", "lindrel"), eldgrey: run("wand", "eldgrey"), stachel: run("stachel", "greyred") }; for (const key of [...placed.keys()]) placed.delete(key); rooms = []; chunks.clear(); return out;
  });
  L.ok("Wände halten je nach Holz und brechen dann", wall.lindrel.n > 100 && wall.eldgrey.n > wall.lindrel.n + 100 && wall.lindrel.roof === 1 && wall.lindrel.still === 0, wall); L.ok("Stachelwand sticht zurück", wall.stachel.hp < 0.5 || wall.stachel.gone, wall);
  const special = await p.evaluate(() => {
    const out = {}; let foe = arena("astlaeufer", 90, { state: "still" }); bot.steps(200); out.baum = foe.state; hero.x = foe.x - 40; bot.steps(40); out.wacht = foe.state;
    foe = arena("egelbrut", 120); bot.steps(26); out.wühlt = foe.hidden; foe = arena("nebelfrau", 130); vitals.safe = 1e9; bot.steps(60); out.blass = foe.alpha < 0.7;
    foe = arena("maskentraeger", 90); let shot = false; for (let i = 0; i < 600 && !shot; i++) { update(); shot = bolts.length > 0; } const life = foe.hp; Object.assign(vitals, freshVitals()); let parried = false; for (let i = 0; i < 400 && foe.hp === life; i++) { const near = bolts.find(q => !q.back && Math.hypot(q.x - hero.x - 8, q.y - hero.y - 8) < 22); if (near) { faceTo(near.x, near.y + 3); guard.up = -99; pressGuard(); } update(); guard.held = false; parried ||= bolts.some(q => q.back); vitals.life = 12; } out.zurück = [parried, foe.hp < life];
    calm(); hero.x = spot[0] * 16; hero.y = spot[1] * 16; for (let i = 0; i < 6; i++) { const f = spawnFoe("wurzling", hero.x + 8 + Math.cos(i) * 60, hero.y + 11 + Math.sin(i) * 60, { state: "chase" }); f.cool = 0; } vitals.safe = 1e9; let most = 0; for (let i = 0; i < 700; i++) { update(); most = Math.max(most, foes.filter(f => f.state === "wind" || f.state === "hit").length); } out.höchstens = most;
    foe = arena("wurzling", 60); hero.x += 16 * 40; bot.steps(40); out.vergessen = foe.gone; return out;
  });
  L.ok("Astläufer steht da wie ein Baum, bis man nahe ist", special.baum === "still" && special.wacht !== "still", special); L.ok("Egel wühlt, Nebelfrau verblasst", special.wühlt && special.blass, special); L.ok("Geblockte Geschosse fliegen zurück", special.zurück[0] && special.zurück[1], special); L.ok("Höchstens zwei schlagen gleichzeitig zu", special.höchstens === 2 && special.vergessen, special);
  const wild = await p.evaluate(() => { calm(); newWorld(4711); hero.x = start.x * 16; hero.y = start.y * 16; clock = 0; nextWild = 0; const early = bot.steps(60 * 190, () => foes.length); hero.x = (places[0].doorX + 40) * 16; hero.y = (places[0].doorY + 34) * 16; freeHero(); const n = bot.steps(60 * 60 * 6, () => { vitals.life = 12; return foes.some(f => !f.ruin); }), foe = foes.find(f => !f.ruin); return { early, n, out: foe && (Math.abs(foe.x - hero.x) > viewW / 2 - 10 || Math.abs(foe.y - hero.y) > viewH / 2 - 10) }; });
  L.ok("Streuner erst nach drei Minuten und außerhalb des Bildes", wild.early === -1 && wild.n > 0 && wild.out, wild);
  L.ok("keine Fehlermeldungen", !errs.length, errs); L.end(); await b.close();
})();
