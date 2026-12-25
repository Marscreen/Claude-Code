// Die acht Hüter: schlafen, aufwachen, alle Angriffe, zweite Phase, Flucht, Beute
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone, monsters: true });
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; newWorld(4711); hinted.add("fight"); nextWild = nextSiege = Infinity;
    window.vaults = [...guardians].map(([id, kind]) => ({ kind, ruin: ruinField(...id.split(",").map(Number)) })).sort((a, b) => a.kind - b.kind);
    window.enter = ({ ruin }, steps = 40) => { clearFoes(); Object.assign(vitals, freshVitals()); for (const [x, y] of ruin.nests) nestRest.set(x + "," + y, Infinity); hero.x = ruin.guard[0] * 16; hero.y = (ruin.guard[1] + 7) * 16; freeHero(); bot.steps(steps); return foes.find(foe => foe.boss); };
    window.near = (foe, r = 40) => { hero.x = foe.x - 8 - r; hero.y = foe.y - 5; freeHero(); faceTo(foe.x, foe.y); };
  });
  const all = await p.evaluate(() => vaults.map(hall => {
    const boss = enter(hall), out = { name: BOSSES[hall.kind].name, sleeps: boss?.state, y: hall.ruin.plan.name }; if (!boss) return out;
    vitals.life = 1e6; near(boss, 50); bot.steps(4); out.wakes = boss.state; out.shown = (draw(), $("place").textContent === boss.kind.name && !$("boss").hidden); bot.steps(70);
    out.missed = [];
    for (const move of boss.kind.moves) { // jeden Angriff einmal auslösen, der Held bleibt in passender Entfernung stehen
      let hit = false; for (let attempt = 0; attempt < 24 && !hit; attempt++) { foes = foes.filter(f => f === boss); marks = []; bolts = []; boss.phase = move.phase ?? 1; boss.hp = boss.max * (boss.phase === 2 ? 0.4 : 0.9); Object.assign(vitals, { life: 1e6, safe: 0, dead: 0, stun: 0 }); near(boss, Math.min(move.to - 6, Math.max(move.from + 8, 34)) * (attempt % 2 ? -1 : 1)); boss.cool = 999; const life = vitals.life; beginMove(boss, move); for (let i = 0; i < move.wind + move.time + 70; i++) { update(); if (i % 9 === 0) draw(); } hit = vitals.life < life || (move.type === "summon" && foes.length > 1) || move.type === "blink"; }
      if (!hit) out.missed.push(move.type + (move.kind ?? ""));
    }
    foes = foes.filter(f => f === boss); boss.phase = 1; boss.hp = boss.max * 0.45; boss.cool = 0; setFoe(boss, "chase"); near(boss, 60); vitals.life = 1e6; freeze = 0; bot.steps(3); out.second = boss.phase;
    hero.x = boss.x + 16 * 19; freeHero(); setFoe(boss, "chase"); freeze = 0; bot.steps(3); out.flee = [boss.state, boss.hp === boss.max, !!boss.gone];
    return out;
  }));
  L.ok("Acht Hüter schlafen in ihren Hallen", all.length === 8 && all.every(r => r.sleeps === "sleep"), all.map(r => [r.name, r.sleeps])); L.ok("Sie wachen auf und zeigen ihr Leben", all.every(r => r.wakes === "roar" && r.shown), all.map(r => [r.name, r.wakes, r.shown]));
  L.ok("Jeder Angriff trifft den, der stehen bleibt", all.every(r => !r.missed?.length), all.map(r => [r.name, r.missed])); L.ok("Zweite Phase ab der Hälfte", all.every(r => r.second === 2), all); L.ok("Wer flieht, findet ihn später ausgeruht vor", all.every(r => r.flee?.[0] === "sleep" || r.flee?.[2]), all.map(r => [r.name, r.flee]));
  const dodge = await p.evaluate(() => { // wer wegläuft, weicht den Kreisen aus
    const boss = enter(vaults[0]); near(boss, 90); bot.steps(80); vitals.life = 12; marks = []; boss.cool = 9999; setFoe(boss, "rest"); boss.move = { rest: 9999 }; addMark(boss, hero.x + 8, hero.y + 11, { kind: "root" }); for (let i = 0; i < 70; i++) { hero.y += i < 30 ? 1.2 : 0; update(); } const safe = vitals.life; addMark(boss, hero.x + 8, hero.y + 11, { kind: "root" }); bot.steps(70); return [safe, vitals.life]; });
  L.ok("Kreisen am Boden kann man ausweichen", dodge[0] === 12 && dodge[1] < 12, dodge);
  const gaze = await p.evaluate(() => { const out = {}; let boss = enter(vaults[3]); near(boss, 90); bot.steps(75); boss.cool = 9999; setFoe(boss, "chase"); faceTo(boss.x, boss.y); let x = boss.x; bot.steps(40); out.seen = Math.abs(boss.x - x); hero.dir = "left"; x = boss.x; bot.steps(40); out.unseen = Math.abs(boss.x - x);
    boss = enter(vaults[7]); const glare = boss.kind.moves.find(m => m.type === "glare"); near(boss, 60); bot.steps(75); boss.cool = 9999; vitals.life = 12; hero.dir = "left"; beginMove(boss, glare); bot.steps(glare.wind + 12); out.away = vitals.life; vitals.safe = 0; setFoe(boss, "chase"); boss.cool = 9999; vitals.life = 12; beginMove(boss, glare); faceTo(boss.x, boss.y); bot.steps(glare.wind + 12); out.look = vitals.life; return out; });
  L.ok("Greyvogt steht still, solange man ihn ansieht", gaze.seen < 1 && gaze.unseen > 15, gaze); L.ok("Wegsehen schützt vor der letzten Sonne", gaze.away === 12 && gaze.look < 12, gaze);
  const win = await p.evaluate(() => { const hall = vaults[1], boss = enter(hall); near(boss, 50); bot.steps(80); const n = drops.length; vitals.life = 3; boss.hurt(1e6, 1, 0, {}); const ids = drops.slice(n).map(d => d.id); hero.x = boss.x - 8; hero.y = boss.y - 4; slots.fill(null); bot.steps(200); const out = { ids, hearts: vitals.hearts, life: vitals.life, crown: countItem("mooskrone"), ore: countItem("mooskupferbarren") }; writeSave(); load(); hinted.add("fight"); nextWild = nextSiege = Infinity; out.back = !!enter(hall); return out; });
  L.ok("Sieg gibt Andenken, Barren und ein Herz, er bleibt tot", win.ids.includes("hueterherz") && win.crown === 1 && win.ore >= 5 && win.hearts === 7 && win.life === 14 && !win.back, win);
  L.ok("keine Fehlermeldungen", !errs.length, errs); L.end(); await b.close();
})();
