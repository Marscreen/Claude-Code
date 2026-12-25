// Kampfbauteile und Belagerung des eigenen Hauses
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone, monsters: true });
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; newWorld(4711); hinted.add("fight"); hero.x = start.x * 16; hero.y = start.y * 16; updateNests = updateWild = () => {}; nextSiege = Infinity; window.spot = bot.plaza(9); slots.fill(null); addItem("lindrelholz", 99); addItem("greybiss"); });
  const parts = await p.evaluate(() => {
    const [x, y] = spot, out = {}; hero.x = x * 16; hero.y = y * 16; out.built = ["stachel", "barrikade", "grube"].map((part, i) => buildPart(part, x + 2, y - 2 + i * 2)); out.solid = [isSolid(x + 2, y - 2), isSolid(x + 2, y), isSolid(x + 2, y + 2)]; out.foe = [foeSolid(x + 2, y - 2), foeSolid(x + 2, y), foeSolid(x + 2, y + 2)];
    hero.x = (x + 2) * 16 - 14; hero.y = y * 16; stick.x = 1; const slow = bot.steps(200, () => hero.x > (x + 3) * 16); hero.x = (x + 2) * 16 - 14; hero.y = (y + 4) * 16; const fast = bot.steps(200, () => hero.x > (x + 3) * 16); stick.x = 0; out.speed = [slow, fast];
    hero.x = (x - 3) * 16; hero.y = (y + 2) * 16; vitals.safe = 1e9; const foe = spawnFoe("verlorener", (x + 4) * 16 + 8, (y + 2) * 16 + 11, { state: "chase" }); const n = bot.steps(400, () => foe.state === "trapped"); draw(); const hp = foe.hp < foe.max; bot.steps(300); out.trap = [n > 0, hp, foe.state !== "trapped"]; clearFoes(); clock += 500;
    const again = spawnFoe("wurzling", (x + 4) * 16 + 8, (y + 2) * 16 + 11, { state: "chase" }); out.again = bot.steps(400, () => again.state === "trapped") > 0; const crow = (clearFoes(), clock += 500, spawnFoe("aaskraehe", (x + 4) * 16 + 8, (y + 2) * 16 + 11, { state: "chase" })); out.crow = bot.steps(200, () => crow.state === "trapped"); clearFoes();
    const wood = countItem("lindrelholz"); out.back = [removePart(x + 2, y), countItem("lindrelholz") - wood]; for (const key of [...placed.keys()]) { placed.delete(key); } chunks.clear(); return out;
  });
  L.ok("Stachelwand, Barrikade und Fallgrube stehen", parts.built.every(Boolean) && parts.solid.join() === "true,false,false" && parts.foe.join() === "true,true,false", parts); L.ok("Barrikade bremst dich nur", parts.speed[0] > parts.speed[1] * 1.3 && parts.speed[0] < 120, parts); L.ok("Fallgrube fängt immer wieder, Fliegende nicht", parts.trap.every(Boolean) && parts.again && parts.crow === -1, parts); L.ok("Abreißen gibt Holz zurück", parts.back[0] && parts.back[1] === 1, parts);
  const siege1 = await p.evaluate(() => {
    const [x, y] = spot, out = {}; hero.x = x * 16; hero.y = y * 16; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.max(Math.abs(i), Math.abs(j)) === 2) buildPart(i === 0 && j === 2 ? "tuer" : "wand", x + i, y + j);
    out.rooms = rooms.length; bot.steps(200); out.early = !siege; nextSiege = clock; vitals.life = 12; out.begins = bot.steps(120, () => siege) > 0; out.text = $("toast").textContent; let most = 0, seen = new Set(), torn = false, before = placed.size; drops = [];
    vitals.safe = 1e12; out.first = bot.steps(500, () => foes.length > 0); const inside = foes.filter(f => f.x > camera.x && f.x < camera.x + viewW && f.y > camera.y && f.y < camera.y + viewH).length; out.outside = inside;
    for (let i = 0; i < 1400; i++) { update(); vitals.safe = 1e12; for (const f of foes) seen.add(f); torn ||= placed.size < before || [...placed.values()].some(t => t.hurt); if (i % 40 === 0) draw(); } out.torn = torn; out.count = seen.size;
    for (let i = 0; i < 1200 && siege; i++) { for (const f of foes) if (!f.gone) { seen.add(f); f.hurt(999, 0, 0, { type: "heavy" }); } update(); } out.count = seen.size; out.over = !siege; out.loot = drops.length + slots.filter(Boolean).length; out.next = nextSiege > clock + 60 * 60 * 10; out.sieges = sieges; out.toast = $("toast").textContent; return out;
  });
  L.ok("Belagerung beginnt mit Vorwarnung, nicht zu früh", siege1.rooms === 1 && siege1.early && siege1.begins && siege1.text.includes("still"), siege1); L.ok("Sie kommen von außerhalb und rütteln an den Wänden", siege1.first > 300 && !siege1.outside && siege1.torn && siege1.count >= 4, siege1); L.ok("Danach Belohnung und lange Pause", siege1.over && siege1.next && siege1.sieges === 1 && siege1.toast.includes("ziehen ab"), siege1);
  const flee = await p.evaluate(() => { const [x, y] = spot; hero.x = x * 16; hero.y = y * 16; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.max(Math.abs(i), Math.abs(j)) === 2) buildPart("wand", x + i, y + j); vitals.safe = 1e12; nextSiege = clock; bot.steps(120, () => siege); bot.steps(470); const n = foes.length; hero.x += 60 * 16; freeHero(); bot.steps(5); return [n, !!siege, foes.length, sieges]; });
  L.ok("Wer weit weg flieht, beendet sie ohne Beute", flee[0] > 0 && !flee[1] && !flee[2] && flee[3] === 1, flee);
  L.ok("keine Fehlermeldungen", !errs.length, errs); L.end(); await b.close();
})();
