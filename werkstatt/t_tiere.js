// Tiere: Hühner anlocken, zähmen, Eier, Küken; der Hund folgt, warnt, beißt und gräbt
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone });
  const seeded = await p.evaluate(() => { const out = []; for (const s of [1, 77, 4711, 99999]) { newWorld(s); seedAnimals(); out.push([animals.filter(a => a.type === "huhn").length, animals.filter(a => a.type === "hund").length, animals.some(a => beastBlocked(a, a.x, a.y)), Math.round(Math.hypot(theDog().x / 16 - places[0].doorX, theDog().y / 16 - places[0].doorY))]); } return out; });
  L.ok("Hühner und Hund stehen in jeder Welt frei", seeded.every(([hens, dogs, stuck, far]) => hens === 7 && dogs === 1 && !stuck && far < 22), seeded);
  const spot = await p.evaluate(() => { newWorld(4711); known = new Set([...buildables, ...RECIPES].map(recipeKey)); hinted = new Set(["wall", "fight", "eat", "plant"]); animals = []; slots.fill(null); return bot.plaza(7); });
  const [x, y] = spot;
  const tapPx = async (px, py) => { const [sx, sy] = await p.evaluate(([px, py]) => { draw(); return [(px - camera.x) * camera.zoom, (py - camera.y) * camera.zoom]; }, [px, py]); await p.touchscreen.tap(sx, sy); await p.waitForTimeout(50); };

  const wild = await p.evaluate(([x, y]) => { const hen = addBeast("huhn", x * 16 + 30, y * 16 + 8); let far = 0; hero.moving = false; stick.x = 1; bot.steps(20); far = Math.hypot(hen.x - hero.x - 8, hen.y - hero.y - 11); stick.x = 0; bot.steps(1); return { far, moved: hen.x > x * 16 + 34 }; }, spot);
  L.ok("Wilde Hühner laufen weg", wild.moved, wild);
  const lured = await p.evaluate(([x, y]) => { hero.x = x * 16; hero.y = y * 16; const hen = animals[0]; hen.x = x * 16 + 90; hen.y = y * 16 + 10; bot.give({ samen: 3 }); selected = 0; bot.steps(200); return Math.hypot(hen.x - hero.x - 8, hen.y - hero.y - 11); }, spot);
  L.ok("Mit Futter in der Hand kommen sie her", lured < 30, lured);
  await p.evaluate(() => { const hen = animals[0]; hen.x = hero.x + 28; hen.y = hero.y + 12; }); const [hx, hy] = await p.evaluate(() => [animals[0].x, animals[0].y - 6]); await tapPx(hx, hy);
  const tamed = await p.evaluate(() => ({ tame: animals[0].tame, seeds: countItem("samen"), text: $("toast").textContent })); L.ok("Antippen füttert und zähmt", tamed.tame && tamed.seeds === 2 && /gehört jetzt zu dir/.test(tamed.text), tamed);
  const eggs = await p.evaluate(() => { drops = []; selected = 3; const hen = animals[0]; hen.x = hero.x + 80; hen.hx = hen.x; hen.hy = hen.y; for (let n = 0; n < 9; n++) { clock += EGG_TIME; bot.steps(2); } return drops.filter(d => d.id === "ei").reduce((n, d) => n + d.count, 0); });
  L.ok("Zahme Hühner legen Eier, aber nicht endlos", eggs === 4, eggs);
  const brood = await p.evaluate(() => { drops = []; slots.fill(null); bot.give({ zahnmais: 1 }); selected = 0; touchAnimal(animals[0]); const nest = animals[0].brood > clock; clock += BROOD_TIME; bot.steps(3); const chick = animals[1], small = chick && beastImage(chick).image.width === 9; drops = []; clock += EGG_TIME / 2; bot.steps(2); const early = drops.length; chick.young = clock - GROW_UP - 1; return { nest, count: animals.length, small, early, big: beastImage(chick).image.width === 15 }; });
  L.ok("Zahnmais: ein Küken schlüpft und wird groß", brood.nest && brood.count === 2 && brood.small && brood.big, brood);
  const pen = await p.evaluate(([x, y]) => { // ein Gehege mit Tür hält sie, auch über lange Zeit
    slots.fill(null); animals.length = 1; const hen = animals[0], ring = []; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (Math.max(Math.abs(i), Math.abs(j)) === 2) ring.push([x + 3 + i, y + j]);
    ring.forEach(([i, j], n) => setThing(i, j, { id: n === 3 ? "tuer" : "zaun", wood: "lindrel" })); Object.assign(hen, { x: (x + 3) * 16 + 8, y: y * 16 + 8, hx: (x + 3) * 16 + 8, hy: y * 16 + 8 }); hero.x = (x - 3) * 16; hero.y = y * 16; bot.steps(6000);
    const inside = Math.abs(hen.x - (x + 3) * 16 - 8) < 32 && Math.abs(hen.y - y * 16 - 8) < 32; for (const [i, j] of ring) { placed.delete(i + "," + j); refreshTile(i, j); } return inside;
  }, spot); L.ok("Zaun und Tür halten Hühner fest", pen);

  // Hund
  const hungry = await p.evaluate(([x, y]) => { animals = []; hero.x = x * 16; hero.y = y * 16; const dog = addBeast("hund", x * 16 + 30, y * 16 + 11); bot.steps(20); touchAnimal(dog); const no = $("toast").textContent, tame = dog.tame; slots.fill(null); bot.give({ knochen: 2 }); selected = 0; hero.dir = "right"; bot.steps(1); return { no, tame, icon: target?.icon }; }, spot);
  L.ok("Der Hund will erst Futter", /Taschen/.test(hungry.no) && !hungry.tame && hungry.icon === "knochen", hungry);
  await p.tap("#act"); await p.waitForTimeout(50);
  const mine = await p.evaluate(() => { bot.steps(2); return { tame: animals[0].tame, bones: countItem("knochen"), text: $("toast").textContent }; }); L.ok("Knochen macht ihn zu deinem Hund", mine.tame && mine.bones === 1 && /Asche/.test(mine.text), mine);
  const follow = await p.evaluate(([x, y]) => { slots.fill(null); const dog = animals[0], far = []; stick.x = -1; for (let n = 0; n < 6; n++) { bot.steps(40); far.push(Math.round(Math.hypot(dog.x - hero.x - 8, dog.y - hero.y - 11))); } stick.x = 0; bot.steps(100); const near = Math.hypot(dog.x - hero.x - 8, dog.y - hero.y - 11), pose = dog.pose; hero.x = x * 16; hero.y = y * 16; bot.steps(900); return { far, near, pose, late: dog.pose, close: Math.hypot(dog.x - hero.x - 8, dog.y - hero.y - 11) }; }, spot);
  L.ok("Er folgt und legt sich hin, wenn du wartest", Math.max(...follow.far) < 110 && follow.near < 60 && ["sit", "stand"].includes(follow.pose) && follow.late === "lie" && follow.close < 60, follow);
  const maze = await p.evaluate(([x, y]) => { // um eine Mauer herum auf der Spur des Helden
    for (let j = -4; j <= 3; j++) setThing(x + 2, y + j, { id: "wand", wood: "lindrel" }); findAllRooms(); const dog = animals[0]; Object.assign(dog, { x: x * 16 + 8, y: y * 16 + 11, idle: 1, stuck: 0 }); trail.length = 0; hero.x = x * 16; hero.y = y * 16;
    const go = (sx, sy, n) => { stick.x = sx; stick.y = sy; bot.steps(n); }; go(0, 1, 60); go(1, 0, 60); go(0, -1, 70); stick.x = stick.y = 0; bot.steps(240); const near = Math.hypot(dog.x - hero.x - 8, dog.y - hero.y - 11), side = dog.x > (x + 2) * 16; for (let j = -4; j <= 3; j++) { placed.delete(`${x + 2},${y + j}`); refreshTile(x + 2, y + j); } findAllRooms(); return { near, side, hero: [hero.x / 16 - x, hero.y / 16 - y] };
  }, spot); L.ok("Er findet um Mauern herum", maze.near < 60 && maze.side, maze);
  const far = await p.evaluate(([x, y]) => { const dog = animals[0]; hero.x = x * 16; hero.y = y * 16; trail.length = 0; dog.x += 3000; bot.steps(400); return Math.hypot(dog.x - hero.x, dog.y - hero.y); }, spot); L.ok("Geht er verloren, kommt er wieder", far < 80, far);
  const warns = await p.evaluate(([x, y]) => { clearFoes(); const dog = animals[0]; hero.x = x * 16; hero.y = y * 16; Object.assign(dog, { x: x * 16 + 20, y: y * 16 + 11, warn: 0 }); const foe = spawnFoe("astlaeufer", x * 16 - 120, y * 16 + 40, { state: "still" }); bot.steps(45); const out = { warn: dog.warn > clock, pose: dog.pose, dir: dog.dir, said: hinted.has("dogWarn") }; clearFoes(); bot.steps(120); return out; }, spot);
  L.ok("Er knurrt in Richtung versteckter Monster", warns.warn && warns.pose === "growl" && warns.dir === -1 && warns.said, warns);
  const bites = await p.evaluate(([x, y]) => { const dog = animals[0]; Object.assign(dog, { x: x * 16 - 10, y: y * 16 + 11, warn: 0, cool: 0 }); vitals.safe = clock + 9999; const foe = spawnFoe("moosling", x * 16 + 40, y * 16 + 11, { state: "chase" }); const hp = foe.hp; foe.sniffed = clock + 9999; bot.steps(200); const hurt = hp - foe.hp; clearFoes(); vitals.safe = 0; return hurt; }, spot); L.ok("Er beißt mit", bites > 1, bites);
  const cmd = await p.evaluate(([x, y]) => { const dog = animals[0]; Object.assign(dog, { x: x * 16 + 24, y: y * 16 + 11 }); hero.x = x * 16; hero.y = y * 16; touchAnimal(dog); const labels = [...$("askButtons").children].map(e => e.textContent); $("askButtons").children[1].click(); hero.x += 150; bot.steps(200); const stayed = Math.hypot(dog.x - x * 16 - 24) < 3, pose = dog.pose; hero.x = x * 16; touchAnimal(dog); const again = [...$("askButtons").children].map(e => e.textContent)[1]; $("askButtons").children[1].click(); hero.x += 100; bot.steps(200); return { labels, stayed, pose, again, came: Math.hypot(dog.x - hero.x - 8, dog.y - hero.y - 11) < 60, panel }; }, spot);
  L.ok("Bleib hier und Komm mit", cmd.labels.join() === "Streicheln,Bleib hier" && cmd.stayed && cmd.pose === "lie" && cmd.again === "Komm mit" && cmd.came && cmd.panel === null, cmd);
  const digs = await p.evaluate(() => { drops = []; slots.fill(null); bot.give({ knochen: 1 }); selected = 0; touchAnimal(animals[0]); bot.steps(260); return { found: drops.length + slots.filter(Boolean).length, text: $("toast").textContent }; }); L.ok("Für einen Knochen gräbt er etwas aus", digs.found > 0, digs);
  const saved = await p.evaluate(() => { const hen = addBeast("huhn", hero.x + 40, hero.y, { tame: true, laid: 5 }); animals[0].stay = true; writeSave(); load(); return animals.map(a => [a.type, a.tame, a.stay]); }); L.ok("Tiere übersten das Speichern", JSON.stringify(saved) === '[["hund",true,true],["huhn",true,false]]', saved);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3));
  await b.close(); L.end();
})();
