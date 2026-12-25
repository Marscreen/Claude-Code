// Runen: Opfer am Altar, Wirkung von Glut, Frost und Blut im Kampf, kleine Gaben, Anzeige und Speichern
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone });
  const altar = await p.evaluate(() => {
    startWorld(); closePanel(); newWorld(4711); hinted.add("runes"); const [x, y] = bot.plaza(6); placed.set(`${x},${y - 1}`, { id: "ritualaltar" }); refreshTile(x, y - 1); hero.x = x * 16; hero.y = y * 16 + 4; hero.dir = "up"; freeHero(); window.spot = [x, y];
    window.press = label => { const button = [...document.querySelectorAll("#askText button, #craftButtons button, #askButtons button")].find(one => (one.getAttribute("aria-label") ?? one.textContent) === label); if (!button || button.disabled) return false; button.click(); return true; };
    const out = {}; pressAction([x, y - 1]); bot.steps(3); releaseAction(); out.opens = panel === "craft" && craftTab === "ritualaltar"; out.runes = press("Runen"); out.window = panel === "ask" && document.querySelectorAll("#askText .rune").length; out.poor = press("Glutrune Stufe I: Opfern"); out.levels = { ...vitals.runes };
    bot.give({ glutkristall: 4 }); vitals.life = 2; openAltar(); out.weak = press("Glutrune Stufe I: Opfern"); // zu wenig Blut
    vitals.life = 9; openAltar(); out.burnt = press("Glutrune Stufe I: Opfern"); out.after = [vitals.runes.glut, vitals.rune, countItem("glutkristall"), vitals.life, panel]; bot.steps(320); out.rings = cues.length; return out;
  });
  L.ok("Der Altar öffnet das Runenfenster", altar.opens && altar.runes && altar.window === 3, altar);
  L.ok("Ohne Kristalle oder mit zu wenig Blut geht nichts", !altar.poor && !altar.weak && altar.levels.glut === 0, altar);
  L.ok("Das Opfer kostet 3 Kristalle und ein Herz", altar.burnt && altar.after.join() === "1,glut,1,7,", altar);

  const steps = await p.evaluate(() => {
    const out = {}; vitals.hearts = 10; vitals.life = 20; story.step = 8; bot.give({ glutkristall: 20, goldsame: 1, wurzelherz: 1 }); openAltar(); out.two = press("Glutrune Stufe II: Opfern"); out.trophy = [countItem("wurzelherz"), countItem("goldsame"), vitals.life];
    openAltar(); out.seed = press("Glutrune Stufe III: Opfern"); bot.give({ mooskrone: 1 }); openAltar(); out.one = press("Glutrune Stufe III: Opfern"); story.step = 9; openAltar(); out.three = press("Glutrune Stufe III: Opfern"); out.end = [vitals.runes.glut, countItem("goldsame"), countItem("mooskrone"), vitals.life];
    openAltar(); out.more = [...document.querySelectorAll("#askText button")].some(one => one.getAttribute("aria-label")?.startsWith("Glutrune Stufe")); closePanel(); story.step = 0; return out;
  });
  L.ok("Stufe zwei und drei verlangen Trophäen, der goldene Same zählt erst nach der Geschichte", steps.two && steps.trophy.join() === "0,1,16" && !steps.seed && !steps.one && steps.three && steps.end.join() === "3,0,0,10" && !steps.more, steps);

  await p.evaluate(() => {
    window.ring = (level, kind, sword = "greybiss") => { closePanel(); clearFoes(); shots = []; vitals = { ...freshVitals(), hearts: 10, life: 20, runes: { glut: 0, frost: 0, blut: 0 }, rune: kind }; if (kind) vitals.runes[kind] = level; slots.fill(null); wielded = {}; bot.give({ [sword]: 1 }); swing = null; sword_reset(); const [x, y] = spot; hero.x = x * 16; hero.y = (y + 3) * 16; hero.dir = "right"; freeHero(); };
    window.sword_reset = () => { Object.assign(window.eval("sword"), { since: 0, last: 0, beats: "", history: "", gaps: [], queue: [] }); };
    window.foeAt = (type, dx, dy = 0, more = {}) => { const foe = spawnFoe(type, hero.x + 8 + dx, hero.y + 11 + dy, { level: 3, state: "chase" }); foe.cool = 1e6; foe.hp = foe.max = 1e5; Object.assign(foe, more); return foe; };
    window.hit = (foe, type = "stab") => { const chance = Math.random; Math.random = () => 0.5; hurtVictim(foe, 10, hero.x + 8, hero.y + 11, 1, { id: "greybiss", type, sword: true, bonus: 1 }); Math.random = chance; }; // ohne Glückstreffer
  });
  const fire = await p.evaluate(() => {
    const out = {}, lose = (type, level) => { ring(level, "glut"); const foe = foeAt(type, 60); hit(foe); const after = foe.hp; bot.steps(260); return Math.round(after - foe.hp); };
    out.none = (() => { ring(0, null); const foe = foeAt("verlorener", 60); hit(foe); const after = foe.hp; bot.steps(200); return after - foe.hp; })(); out.one = lose("verlorener", 1); out.three = lose("verlorener", 3); out.wood = lose("wurzling", 1);
    ring(3, "glut"); const a = foeAt("verlorener", 50, 0, { hp: 15, max: 100 }), near = foeAt("verlorener", 74), far = foeAt("verlorener", 160); hit(a); bot.steps(90); out.spread = [a.gone, near.burn > 0, far.burn > 0];
    ring(1, "glut"); const dying = foeAt("wurzling", 50, 0, { hp: 12, max: 100 }); hit(dying); out.alive = !dying.gone; bot.steps(120); out.burnt = dying.gone; return out;
  });
  L.ok("Glut brennt nach, höhere Stufen stärker, Holz doppelt", fire.none === 0 && fire.one > 10 && fire.three > fire.one * 2.5 && Math.abs(fire.wood / fire.one - 2) < 0.2, fire);
  L.ok("Gegner können verbrennen, Stufe drei springt auf andere über", fire.alive && fire.burnt && fire.spread.join() === "true,true,false", fire);

  const frost = await p.evaluate(() => {
    const out = {}, walk = level => { ring(level, level ? "frost" : null); const foe = foeAt("moosling", 150); foe.hunt = true; if (level) { chill(foe, level, 0); } const from = foe.x; bot.steps(120); return from - foe.x; };
    out.walk = [0, 1, 2, 3].map(walk); ring(1, "frost"); const foe = foeAt("moosling", 40); out.hits = 0; while (!(foe.frozen > clock) && out.hits < 9) { hit(foe); out.hits++; } const x = foe.x; bot.steps(40); out.still = foe.x === x; bot.steps(60); out.thaw = !(foe.frozen > clock) && foe.state !== "gone";
    const worm = foeAt("egelbrut", 40, 20); let n = 0; while (!(worm.frozen > clock) && n < 9) { hit(worm); n++; } out.worm = n; const pit = foeAt("moosling", 30, 30, { state: "trapped", stun: 900 }); for (let i = 0; i < 8; i++) hit(pit); out.pit = pit.state;
    const ruin = ruinsAround(0, 0, 12).find(one => one.guard), boss = spawnFoe(BOSSES[ruin.kind].id, hero.x + 60, hero.y, { boss: BOSSES[ruin.kind], ruin, level: 3, state: "chase" }); for (let i = 0; i < 12; i++) hit(boss); out.boss = [boss.frozen > clock, boss.chill > 0];
    ring(3, "frost"); const a = foeAt("verlorener", 40, 0, { hp: 5, max: 100, chill: 50, chillLevel: 3 }), near = foeAt("verlorener", 66); hit(a); out.shards = [a.gone, near.hp < near.max, near.chill > 0]; return out;
  });
  L.ok("Frost macht mit jeder Stufe langsamer", frost.walk[0] > frost.walk[1] * 1.3 && frost.walk[1] > frost.walk[2] * 1.15 && frost.walk[2] > frost.walk[3] * 1.05 && frost.walk[3] > 5, frost);
  L.ok("Beim vierten Treffer friert es fest, Kaltblüter beim zweiten, dann taut es", frost.hits === 4 && frost.still && frost.thaw && frost.worm === 2, frost);
  L.ok("Hüter werden nur langsamer, wer in der Grube steckt, bleibt darin", !frost.boss[0] && frost.boss[1] && frost.pit === "trapped", frost);
  L.ok("Gefrorenes zerspringt auf Stufe drei und trifft andere", frost.shards.join() === "true,true,true", frost);

  const blood = await p.evaluate(() => {
    const out = {}, gain = (type, level) => { ring(level, "blut"); vitals.life = 8; const foe = foeAt(type, 40); for (let i = 0; i < 10; i++) hit(foe); return vitals.life - 8; };
    out.one = gain("verlorener", 1); out.three = gain("verlorener", 3); out.stone = gain("moosling", 1); ring(3, "blut"); vitals.life = 8; const foe = foeAt("verlorener", 40, 0, { hp: 3, max: 100 }); hit(foe); out.kill = vitals.life - 8; vitals.life = 20; hit(foeAt("verlorener", 40)); out.full = vitals.life;
    const now = { id: "greybiss", type: "stab", bonus: 1 }; vitals.life = 10; const calm = strikePower(now); vitals.life = 4; out.might = strikePower(now) / calm; vitals.buffs = { rage: clock + 100 }; out.rage = strikePower(now) / calm / out.might; return out;
  });
  L.ok("Blut heilt bei jedem Treffer, aus Stein kommt kaum etwas", blood.one > 1.4 && blood.three > blood.one * 2 && blood.stone < blood.one * 0.5 && blood.full === 20, blood);
  L.ok("Blut: ein Herz für jeden Toten auf Stufe drei, mehr Kraft bei wenig Leben", blood.kill > 2 && Math.abs(blood.might - 1.4) < 0.01 && Math.abs(blood.rage - 1.3) < 0.01, blood);

  const wave = await p.evaluate(() => {
    const out = {}, spin = (kind, level) => { ring(level, kind); vitals.life = 10; const foe = foeAt("verlorener", 58), away = foeAt("verlorener", 130); window.eval("sword").queue = [{ type: "spin", bonus: 1 }]; bot.steps(24); return { burn: foe.burn > 0, frozen: foe.frozen > clock - 30, hurt: foe.hp < foe.max, life: vitals.life > 10, far: away.burn > 0 || away.chill > 0 || away.hp < away.max }; };
    out.first = spin("glut", 1); out.fire = spin("glut", 2); out.ice = spin("frost", 2); out.blood = spin("blut", 3); return out;
  });
  L.ok("Ab Stufe zwei entlädt sich die Rune beim Rundumschlag", !wave.first.burn && wave.fire.burn && wave.ice.frozen && wave.blood.hurt && wave.blood.life && ![wave.fire, wave.ice, wave.blood].some(one => one.far), wave);

  const hand = await p.evaluate(() => {
    const out = {}; ring(2, "glut"); vitals.runes.blut = 1; inventoryChanged(); refreshBag(); out.mark = !!document.querySelector("#sword .mark"); openPanel("inventory"); out.slot = !$("runeSlot").hidden; $("runeSlot").click(); out.next = vitals.rune; refreshBag(); out.label = $("runeSlot").getAttribute("aria-label"); $("runeSlot").click(); out.back = vitals.rune; closePanel();
    ring(3, "glut", "faust" in ITEMS ? "faust" : "stick"); const foe = foeAt("verlorener", 14); window.eval("sword").queue = [{ type: "punch", bonus: 1 }]; bot.steps(12); out.fist = foe.burn > 0;
    ring(2, "frost"); writeSave(); vitals.runes.frost = 0; vitals.rune = null; load(); out.saved = [vitals.runes.frost, vitals.rune]; vitals.life = 0.5; hurtHero(5, hero.x, hero.y + 20, {}); out.dead = !!vitals.dead; respawn(); out.kept = [vitals.runes.frost, vitals.rune];
    const old = JSON.parse(localStorage.getItem(SAVE_KEY)); delete old.vitals.runes; delete old.vitals.rune; localStorage.setItem(SAVE_KEY, JSON.stringify(old)); load(); inventoryChanged(); refreshBag(); draw(); out.old = [activeRune(), Object.keys(vitals.runes).length, $("runeSlot").hidden, !$("sword").hidden && !!document.querySelector("#sword .mark")]; return out;
  });
  L.ok("Zeichen auf der Schwerttaste, im Inventar wechselst du die Rune", hand.mark && hand.slot && hand.next === "blut" && hand.label === "Rune: Blutrune I" && hand.back === "glut", hand);
  L.ok("Auch die Faust trägt sie", hand.fist, hand);
  L.ok("Runen werden gespeichert und bleiben nach dem Tod, alte Spielstände laden", hand.saved.join() === "2,frost" && hand.dead && hand.kept.join() === "2,frost" && hand.old[0] === null && hand.old[1] === 3 && hand.old[2] && !hand.old[3], hand);

  const gifts = await p.evaluate(() => {
    const out = {}, [x, y] = spot; closePanel(); clearFoes(); newWorld(4711); placed.set(`${x},${y - 1}`, { id: "ritualaltar" }); refreshTile(x, y - 1); hero.x = x * 16; hero.y = y * 16 + 4; freeHero(); vitals.hearts = 8; vitals.life = 16; vitals.buffs = {}; draw(); bot.give({ lindrelholz: 30, zahn: 9 }); trader = freshTrader(); trader.next = 1e12;
    openAltar(); out.calm = press("Holz zurückgeben: Opfern"); horror.grudge = 11; openAltar(); out.wood = press("Holz zurückgeben: Opfern"); out.grudge = [horror.grudge, countItem("holz")];
    openAltar(); out.call = press("Händler rufen: Opfern"); out.trader = [!!trader.here, countItem("zahn")]; openAltar(); out.again = press("Händler rufen: Opfern"); out.rage = press("Blutrausch: Opfern"); out.blood = [buffed("rage"), vitals.life]; openAltar(); out.twice = press("Blutrausch: Opfern"); bot.steps(30); draw(); return out;
  });
  L.ok("Kleine Gaben: Wald besänftigen, Händler rufen, Blutrausch", !gifts.calm && gifts.wood && gifts.grudge.join() === "0,18" && gifts.call && gifts.trader.join() === "true,5" && !gifts.again && gifts.rage && gifts.blood.join() === "true,12" && !gifts.twice, gifts);
  L.ok("ohne Fehler", !errs.length, errs.slice(0, 3));
  await b.close(); L.end();
})();
