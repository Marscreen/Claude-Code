// Bogen, Knallschädel, Totengriff, Risse in Felsen und Höhlenwänden
const L = require("./lib");
(async () => {
  const { b, c, p, errs } = await L.open({ ...L.iphone, monsters: true });
  await p.evaluate(() => {
    newWorld(4711); furnish(); bot.steps(260); bot.hush(); Math.random = () => 0.5; // ohne Glückstreffer
    window.hold = id => { selected = slots.findIndex(s => s?.id === id); showInventory(); return selected; };
    window.doll = (type, dx, dy, state = "chase") => { const foe = spawnFoe(type, hero.x + 8 + dx, hero.y + 12 + dy, { level: 0, state }); foe.hp = foe.max = 5000; foe.stun = 9999; if (state === "chase") foe.state = "stun"; return foe; };
    window.fresh = () => { bot.plaza(9); clearFoes(); vitals.life = 6; vitals.dead = 0; vitals.stun = 0; vitals.safe = clock + 1e6; roll = swing = null; action.held = action.pressed = false; bot.steps(20); drops = []; draw(); };
    window.shootFor = n => { draw(); pressAction(); bot.steps(n); releaseAction(); bot.steps(1); };
    window.lost = foe => 5000 - foe.hp;
  });
  const bow = await p.evaluate(() => {
    const out = {}; fresh(); bot.give({ krummast: 1, kieselpfeil: 30 }); refreshBag(); hold("krummast"); hero.dir = "right";
    const near = doll("verlorener", 60, 0); shootFor(9); bot.steps(40); out.weak = lost(near); out.used = countItem("kieselpfeil");
    near.hp = 5000; shootFor(70); bot.steps(40); out.full = lost(near); near.hp = 5000; shootFor(36); bot.steps(40); out.snap = lost(near);
    near.hp = 5000; near.state = "idle"; near.stun = 0; near.wait = 9999; near.kind = { ...near.kind, sight: 0, speed: 0 }; shootFor(70); bot.steps(30); out.idle = lost(near);
    clearFoes(); hero.dir = "up"; const side = doll("verlorener", 40, 40); draw(); pressAction(); bot.steps(20); out.faces = hero.dir !== "up" && aim.foe === side; const x = hero.x; stick.x = -1; bot.steps(20); out.slow = x - hero.x; stick.x = 0; releaseAction(); bot.steps(2);
    const y0 = hero.x; stick.x = -1; bot.steps(20); out.fast = y0 - hero.x; stick.x = 0; return out;
  });
  L.ok("Der Bogen trifft und verbraucht einen Pfeil", bow.weak > 0 && bow.used === 29, bow); L.ok("Voll gespannt mehr, im richtigen Moment noch mehr", bow.full > bow.weak * 1.5 && bow.snap > bow.full * 1.2, bow);
  L.ok("Wer dich nicht bemerkt hat, den trifft es härter", bow.idle > bow.full / 1.35 * 1.3, bow); L.ok("Er visiert den Gegner an, und beim Zielen läuft man halb so schnell", bow.faces && bow.slow > 4 && bow.slow < bow.fast * 0.65, bow);
  const stop = await p.evaluate(() => {
    const out = {}, n = () => arrowCount(); fresh(); hold("krummast"); let had = n();
    pressAction(); bot.steps(20); openPanel("inventory"); bot.steps(2); closePanel(); releaseAction(); bot.steps(4); out.panel = aim === null && n() === had && !shots.length;
    pressAction(); bot.steps(20); startRoll(1, 0); bot.steps(2); releaseAction(); bot.steps(40); out.roll = aim === null && n() === had;
    pressAction(); bot.steps(20); pressSword(); bot.steps(1); releaseSword(); bot.steps(3); releaseAction(); bot.steps(60); out.sword = aim === null && n() === had;
    pressAction(); bot.steps(20); selected = (selected + 1) % 5; bot.steps(2); releaseAction(); bot.steps(4); out.slot = aim === null && n() === had; hold("krummast");
    vitals.safe = 0; pressAction(); bot.steps(30); hurtHero(0.5, hero.x + 40, hero.y); out.hurt = aim.t; bot.steps(2); aim = null; releaseAction(); vitals.safe = clock + 1e6; bot.steps(30);
    const words = []; const real = toast; slots.forEach((s, i) => { if (ITEMS[s?.id]?.arrow) slots[i] = null; }); shootFor(20); out.empty = aim === null && !shots.length && /Pfeile/.test(bot.words()); return out;
  });
  L.ok("Fenster, Rolle, Schwert und anderes Fach brechen das Zielen ab, ohne zu schießen", stop.panel && stop.roll && stop.sword && stop.slot, stop); L.ok("Ein Treffer lässt die Sehne zurückschnellen", stop.hurt <= 0, stop); L.ok("Ohne Pfeile kommt ein Hinweis", stop.empty, stop);
  const ways = await p.evaluate(() => {
    const out = {}; fresh(); bot.give({ kieselpfeil: 30 }); refreshBag(); hold("krummast"); hero.dir = "right"; const cx = Math.floor((hero.x + 8) / 16), cy = Math.floor((hero.y + 12) / 16), put = (n, tile) => { const key = (cx + n) + "," + cy, chunk = chunkAt(Math.floor((cx + n) / CHUNK), Math.floor(cy / CHUNK)); const at = loop(cy, CHUNK) * CHUNK + loop(cx + n, CHUNK); chunk.tiles[at] = tile; };
    const fly = tile => { shots = []; put(2, { ground: "grass", zone: 0, ...tile }); pressAction(); bot.steps(40); releaseAction(); bot.steps(2); let far = 0; for (let i = 0; i < 60 && shots.length; i++) { far = Math.max(far, shots[0]?.x - hero.x - 8 || 0); bot.steps(1); } refreshTile(cx + 2, cy); return Math.round(far); };
    out.free = fly({}); out.water = fly({ ground: "water" }); out.fence = fly({ object: "fence" }); out.wall = fly({ object: "lindrel0", kind: "lindrel" }); out.lies = drops.some(d => d.id === "kieselpfeil"); return out;
  });
  L.ok("Pfeile fliegen über Wasser und Zäune, aber nicht durch Bäume", ways.free > 90 && ways.water > 90 && ways.fence > 90 && ways.wall < 40, ways); L.ok("Pfeile bleiben liegen und man kann sie wieder aufheben", ways.lies, ways);
  const kinds = await p.evaluate(() => {
    const out = {}, only = id => { slots.forEach((s, i) => { if (ITEMS[s?.id]?.arrow) slots[i] = null; }); bot.give({ [id]: 20 }); refreshBag(); };
    fresh(); only("knochenpfeil"); hold("krummast"); hero.dir = "right"; let one = doll("verlorener", 50, 0), two = doll("verlorener", 80, 0); shootFor(50); bot.steps(40); out.pierce = lost(one) > 0 && lost(two) > 0;
    fresh(); only("brandpfeil"); storm = null; one = doll("verlorener", 50, 0); shootFor(50); bot.steps(20); out.fire = one.burn > 0; clearFoes(); hero.dir = "up"; shootFor(50); bot.steps(50); out.ember = groundFires.length; one = doll("wurzling", 0, 0); one.x = groundFires[0]?.x ?? 0; one.y = groundFires[0]?.y ?? 0; bot.steps(14); out.floor = one.burn > 0;
    fresh(); only("kieselpfeil"); bot.give({ seelenrufer: 1, blutpfeifer: 1, greyheuler: 1 }); refreshBag(); hold("seelenrufer"); const had = arrowCount(); shootFor(50); out.three = shots.length; out.cost = had - arrowCount(); bot.steps(60);
    hold("blutpfeifer"); vitals.life = 3; one = doll("verlorener", 50, 0); shootFor(50); bot.steps(30); out.heal = vitals.life; clearFoes(); hold("greyheuler"); one = doll("verlorener", 60, 0); one.state = "chase"; one.stun = 0; one.kind = { ...one.kind, speed: 0 }; shootFor(50); let shaken = false; for (let i = 0; i < 25; i++) { bot.steps(1); if (one.state === "stun") shaken = true; } out.howl = shaken; return out;
  });
  L.ok("Der Knochenpfeil geht durch den Ersten durch", kinds.pierce, kinds); L.ok("Der Brandpfeil zündet an, auch am Boden", kinds.fire && kinds.ember > 0 && kinds.floor, kinds);
  L.ok("Seelenrufer schießt drei Pfeile für einen, Blutpfeifer heilt, Greyheuler erschreckt", kinds.three === 3 && kinds.cost === 1 && kinds.heal > 3 && kinds.howl, kinds);
  const bomb = await p.evaluate(() => {
    const out = {}; fresh(); bot.give({ knallschaedel: 12 }); refreshBag(); hold("knallschaedel"); hero.dir = "right"; const had = countItem("knallschaedel"), foe = doll("verlorener", 60, 0); shootFor(12); out.used = had - countItem("knallschaedel"); out.flies = bombs.length;
    let n = 0; while (bombs.length && n < 200) { bot.steps(1); n++; } out.fuse = n; out.foe = lost(foe); vitals.safe = 0; vitals.life = 6; explode(hero.x + 8, hero.y + 12); out.self = 6 - vitals.life; out.alive = !vitals.dead; bot.steps(40);
    fresh(); const [cx, cy] = [Math.floor((hero.x + 8) / 16), Math.floor((hero.y + 12) / 16)]; bot.give({ lindrelholz: 9 }); buildPart("wand", cx + 4, cy); out.wall = !!tileAt(cx + 4, cy).thing; explode((cx + 4) * 16 + 8, cy * 16 + 24); bot.steps(3); out.wallGone = !tileAt(cx + 4, cy).thing;
    const s = bot.find(t => t.kind === "rock1" || t.kind === "rock2" && !t.crack, 90); vitals.safe = clock + 1e6; explode(s[0] * 16 + 8, s[1] * 16 + 20); bot.steps(3); out.rock = !tileAt(s[0], s[1]).object; const bush = bot.find(t => t.object?.startsWith("bush"), 90); explode(bush[0] * 16 + 8, bush[1] * 16 + 20); bot.steps(3); out.bush = !tileAt(bush[0], bush[1]).object;
    bombs = []; bombs.push({ x: hero.x + 90, y: hero.y, z: 0, vx: 0, vy: 0, fly: 0, time: 1, t: 77, fuse: 78 }, { x: hero.x + 110, y: hero.y, z: 0, vx: 0, vy: 0, fly: 0, time: 1, t: 0, fuse: 78 }); bot.steps(12); out.chain = bombs.length; return out;
  });
  L.ok("Der Knallschädel fliegt, zündet nach gut einer Sekunde und trifft", bomb.used === 1 && bomb.flies === 1 && bomb.fuse > 60 && bomb.fuse < 100 && bomb.foe > 10, bomb); L.ok("Er tut dir selbst weh, aber bringt dich mit vollem Leben nicht um", bomb.self >= 2 && bomb.self < 5 && bomb.alive, bomb);
  L.ok("Er zerlegt Felsen, Büsche und eigene Wände, und ein Schädel zündet den nächsten", bomb.wall && bomb.wallGone && bomb.rock && bomb.bush && bomb.chain === 0, bomb);
  const crack = await p.evaluate(() => {
    const out = { n: 0, all: 0 }; for (let y = -90; y < 90; y++) for (let x = -90; x < 90; x++) { const t = tileAt(x, y); if (t.kind === "rock2" && t.root?.[0] === x && t.root[1] === y) { out.all++; if (t.crack) out.n++; } }
    const s = bot.find((t, x, y) => t.crack && t.root[0] === x && t.root[1] === y, 120, start.x, start.y); fresh(); hero.x = s[0] * 16 + 16; hero.y = s[1] * 16 + 18; for (let j = 1; j < 4; j++) for (let i = -1; i < 4; i++) { taken.add((s[0] + i) + "," + (s[1] + j)); refreshTile(s[0] + i, s[1] + j); } clearFoes(); hero.dir = "up"; selected = 0; bot.give({ grubenzahn: 1 }); refreshBag(); bot.steps(4);
    out.target = !!target?.crack; pressAction(); bot.steps(80); releaseAction(); out.holds = !!tileAt(s[0], s[1]).crack; out.words = /sprengen|Knallschädel/.test(bot.words()); drops = []; hold("knallschaedel"); bot.steps(2); out.first = gearFirst(); const before = Object.fromEntries(slots.filter(Boolean).map(x => [x.id, 1]));
    explode(s[0] * 16 + 24, s[1] * 16 + 20); out.loot = drops.map(d => d.id); bot.steps(4); out.open = !tileAt(s[0], s[1]).object; return out;
  });
  L.ok("Etwa jeder sechste große Felsen ist hohl, mit der Hacke geht er nicht auf", crack.n / crack.all > 0.09 && crack.n / crack.all < 0.24 && crack.target && crack.holds && crack.words, crack); L.ok("Gesprengt gibt er Beute", crack.open && crack.loot.length > 4 && crack.first, crack);
  const cave = await p.evaluate(() => {
    const out = { n: 0, all: 0, bad: 0 }; let cave = null, home = null;
    for (let fy = -9; fy <= 9; fy++) for (let fx = -9; fx <= 9; fx++) { const ruin = ruinField(fx, fy); if (!ruin || !mouthOf(ruin)) continue; const one = caveOf(ruin); out.all++; if (one.niche) { out.n++; cave ??= one; const { x, y } = one.niche; if (one.plan.rows[y - one.top][x - one.left] !== "X" || "#=012GIRtHhX".includes(one.plan.rows[y - one.top + 1][x - one.left])) out.bad++; } }
    const { x, y, chest } = cave.niche; clearFoes(); arrive(cave.exit[0], cave.exit[1] + 1); hero.x = x * 16; hero.y = (y + 1) * 16; hero.dir = "up"; for (const [nx, ny] of cave.nests) nestRest.set(nx + "," + ny, clock + 1e6); clearFoes(); bot.steps(3);
    out.shut = isSolid(x, y); out.chests = inside.chests.length; out.icon = !!target; explode(x * 16 + 8, y * 16 + 22); bot.steps(4); out.open = !isSolid(x, y) && !isSolid(x, y - 1) && !isSolid(x, y - 2); out.chest = !!usableAt(chest[0], chest[1]); out.more = inside.chests.length - out.chests;
    writeSave(); const text = localStorage.getItem("sandbox-save-1"); load(); const again = inside?.niche; out.kept = !!again && !isSolid(again.x, again.y) && inside.chests.length === out.chests + 1; clearFoes(); const [ax, ay] = inside.above ?? []; arrive(start.x, start.y); return out;
  });
  L.ok("Hinter mancher Höhlenwand ist eine Kammer, der Riss ist immer erreichbar", cave.n / cave.all > 0.2 && cave.n / cave.all < 0.65 && !cave.bad && cave.shut, cave); L.ok("Gesprengt geht sie auf, mit Truhe, und bleibt nach dem Laden offen", cave.open && cave.chest && cave.more === 1 && cave.kept, cave);
  const hook = await p.evaluate(() => {
    const out = {}; fresh(); bot.give({ totengriff: 1 }); refreshBag(); hold("totengriff");
    const free = (x, y) => !isSolid(x, y), spot = bot.find((t, x, y) => { if (!free(x, y) || !free(x, y - 1) || !openWater(x + 1, y) || !openWater(x + 2, y)) return false; for (let n = 3; n < 5; n++) { if (openWater(x + n, y)) continue; for (let k = n; k < 6; k++) if (isSolid(x + k, y) && !openWater(x + k, y)) return k > n; return false; } return false; }, 190, start.x, start.y);
    hero.x = spot[0] * 16; hero.y = spot[1] * 16 + 2; hero.dir = "right"; clearFoes(); bot.steps(4); const x0 = hero.x; shootFor(6); bot.steps(60); out.pulled = hero.x - x0; out.stands = !blocked(hero.x, hero.y) && !hand; hero.dir = "left"; bot.steps(3); out.back = gearFirst();
    fresh(); hero.dir = "right"; const foe = doll("verlorener", 70, 6); shootFor(4); bot.steps(40); out.drag = Math.hypot(foe.x - hero.x - 8, foe.y - hero.y - 12); out.stun = foe.state; clearFoes(); const heavy = doll("moosling", 70, 6); shootFor(4); bot.steps(40); out.heavy = Math.hypot(heavy.x - hero.x - 8, heavy.y - hero.y - 12); clearFoes();
    hero.dir = "right"; dropItem("kohle", 3, hero.x, hero.y); const drop = drops.at(-1); Object.assign(drop, { x: hero.x + 66, y: hero.y + 12, vx: 0, vy: 0, z: 0, fly: 0 }); const had = countItem("kohle"); hero.dir = "right"; aim = null; startAim(); aim.angle = 0; aim.t = 9; letGo(); bot.steps(90); out.fetched = countItem("kohle") - had; return out;
  });
  L.ok("Der Totengriff zieht dich übers Wasser, und du stehst danach auf festem Boden", hook.pulled > 40 && hook.stands && hook.back, hook); L.ok("Leichte Monster zieht er heran, schwere bleiben stehen", hook.drag < 30 && hook.stun === "stun" && hook.heavy > 55, hook); L.ok("Er holt Sachen vom Boden", hook.fetched === 3, hook);
  const look = await p.evaluate(() => { fresh(); hold("krummast"); bot.give({ kieselpfeil: 7 }); slots.forEach((s, i) => { if (ITEMS[s?.id]?.arrow) slots[i] = null; }); bot.give({ kieselpfeil: 7 }); refreshBag(); bot.steps(2); showAction(); const a = $("act"), out = { count: a.querySelector("span").textContent, idle: a.classList.contains("idle") }; bot.give({ krummast: 0 }); slots.forEach((s, i) => { if (ITEMS[s?.id]?.arrow) slots[i] = null; }); refreshBag(); showAction(); out.zero = a.querySelector("span").textContent + a.classList.contains("weak"); bot.give({ kieselpfeil: 9 }); refreshBag(); bot.steps(2); return out; });
  L.ok("Auf der großen Taste steht, wie viele Pfeile noch da sind", look.count === "7" && !look.idle && look.zero === "0true", look);
  const at = await p.evaluate(() => { fresh(); hold("krummast"); hero.dir = "left"; draw(); const box = canvas.getBoundingClientRect(), s = box.width / viewW; return [(hero.x + 8 + 44 - camera.x) * s, (hero.y + 8 - 20 - camera.y) * s]; });
  const finger = await L.touch(p); await finger.down(1, ...at); await p.waitForTimeout(40); await finger.up(1); await p.waitForTimeout(900);
  const tapped = await p.evaluate(() => ({ dir: hero.dir, left: arrowCount() })); L.ok("Auf die Welt getippt schießt er von selbst dorthin", tapped.dir === "right" && tapped.left === 8, tapped);
  const old = await p.evaluate(() => { writeSave(); const save = JSON.parse(localStorage.getItem("sandbox-save-1")); load(); return { ok: slots.some(s => s?.id === "krummast"), recipes: ["krummast", "greyheuler", "blutpfeifer", "seelenrufer", "kieselpfeil", "knochenpfeil", "brandpfeil", "knallschaedel", "totengriff"].filter(id => !RECIPES.some(r => r.id === id)), help: ["Bogen", "Knallschädel", "Totengriff"].filter(t => !HELP["Kämpfen"].some(([title]) => title === t)), sounds: ["bowdraw", "bowshot", "bowhowl", "arrowhit", "toss", "fuse", "boom", "hookout", "hookhit", "hookpull"].filter(id => { try { sound(id); return !SOUNDS[id]; } catch { return true; } }) }; });
  L.ok("Laden, Rezepte, Hilfe und Geräusche sind da", old.ok && !old.recipes.length && !old.help.length && !old.sounds.length, old); L.ok("Keine Fehler", !errs.length, errs.slice(0, 5)); L.end(); await b.close();
})();
