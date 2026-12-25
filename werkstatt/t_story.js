// Geschichte von vorne bis zum goldenen Samen, Gespräche, Aufträge, Tagebuch, Speichern
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open(L.iphone);
  await p.evaluate(() => {
    startWorld(); newWorld(4711); hinted.add("fight"); hinted.add("raum");
    window.words = () => $("askTitle").textContent + ": " + $("askText").textContent;
    window.press = text => { const button = [...$("askButtons").children].find(b => b.textContent.includes(text)); if (!button) throw new Error("Kein Knopf: " + text + " in " + $("askButtons").textContent); button.click(); };
    window.use = (hall, x, y) => { const at = halls[hall]; if (inside !== at) arrive(at.left + x, at.top + y); const spot = bot.find((t, a, b) => a === at.left + x && b === at.top + y, 30); bot.beside(...spot); const used = usableAt(...spot); if (!used) throw new Error("Nicht benutzbar: " + tileAt(...spot).part); used.use(); };
  });
  const start = await p.evaluate(() => {
    const out = { step: story.step, news: $("journal").classList.contains("news") }; Object.assign(hero, { x: start.x * 16, y: start.y * 16 }); settle(); draw(); const [x, y] = guideTo(...trackSpot()); out.way = Math.abs(x / 16 - places[0].doorX) < 1.5 && Math.abs(y / 16 - places[0].doorY) < 1.5;
    use(0, 1, 5); out.letter = words(); press("Zurück"); out.after = story.step; bot.steps(80); out.toast = $("toast").textContent; const [tx, ty] = guideTo(...trackSpot()); out.door = [tx / 16 - halls[0].door[0], ty / 16 - halls[0].door[1]].join(); return out;
  });
  L.ok("Am Anfang führt das goldene Licht zur Hütte und zum Brief", start.step === 0 && start.news && start.way && start.letter.includes("Taverne") && start.after === 1 && start.toast.includes("Neues Ziel") && start.door === "0.5,0.5", start);
  const locked = await p.evaluate(() => { const hall = halls[2]; arrive(hall.left + 6, hall.top + 10); const before = usableAt(hall.left + 6, hall.top + 9); before.use(); const text = $("toast").textContent; bot.steps(200); hero.y = (hall.top + 9) * 16; hero.dir = "up"; bot.steps(40); return { text, still: inside === hall }; });
  L.ok("Ohne Schlüssel bleibt die Klappe zu, und es klopft SOS", locked.text.includes("dreimal lang") && locked.still, locked);
  const bramTalk = await p.evaluate(() => { const out = {}; use(1, 3, 3); out.first = words(); press("Jona"); out.key = words(); press("Schlüssel"); out.step = story.step; out.torches = countItem("fackel"); bot.steps(60); use(1, 3, 3); out.again = words(); press("Gehen"); return out; });
  L.ok("Bram erkennt dich und gibt dir den Schlüssel", bramTalk.first.includes("Du schon wieder") && bramTalk.key.includes("Lene") && bramTalk.step === 2 && bramTalk.torches === 3 && bramTalk.again.includes("Klappe"), bramTalk);
  const cellar = await p.evaluate(() => {
    const out = {}, barn = halls[2], cell = halls[3]; arrive(barn.left + 6, barn.top + 10); hero.y = (barn.top + 10) * 16; hero.dir = "up"; stick.y = -1; out.down = bot.steps(200, () => inside === cell && !travel); stick.y = 0; bot.steps(5); out.dark = nightNow() > 1;
    out.goal = trackSpot().join() === inHall(3, 5, 18).join(); use(3, 4, 20); out.book = words(); press("Zuschlagen"); bot.steps(5); use(3, 5, 18); out.step = story.step; out.lantern = tileAt(cell.left + 5, cell.top + 18).part; bot.steps(330); out.foes = foes.filter(f => f.type === "verlorener").length; out.gone = [...taken].filter(key => +key.split(",")[0] > 100000).length;
    draw(); vitals.life = 12; vitals.safe = 1e9; hero.x = (cell.left + 1) * 16; hero.y = (cell.top + 3) * 16; hero.dir = "up"; foes[0].x = hero.x + 60; foes[0].y = hero.y + 40; setFoe(foes[0], "chase"); vitals.stun = 0; stick.y = -1; out.up = bot.steps(200, () => inside === barn && !travel); stick.y = 0; out.pound = pound?.at.join() === [barn.left + 6, barn.top + 9].join(); bot.steps(200); out.told = $("toast").textContent; vitals.safe = 0; return out;
  });
  L.ok("Durch die Klappe in den dunklen Keller, Lieferbuch lesen", cellar.down > 0 && cellar.dark && cellar.goal && cellar.book.includes("Jona"), cellar);
  L.ok("Die Laterne weckt fünf Verlorene, die Leiter rettet dich", cellar.step === 3 && !cellar.lantern && cellar.foes === 5 && cellar.gone === 5 && cellar.up > 0 && cellar.pound && cellar.told.includes("Klappe"), cellar);
  const confession = await p.evaluate(() => { const out = {}; clearFoes(); leftBehind.clear(); use(1, 3, 3); out.a = words(); press("Buch gelesen"); out.b = words(); press("Wo finde"); out.c = words(); press("Laterne nehmen"); out.step = story.step; out.lamp = slots.find(s => s?.id === "laterne")?.fuel > 1000; out.spots = [0, 1, 2].map(zone => { const spot = bossSpot(zoneKinds(zone)); return spot && zoneAt(depth(spot[0] / 16, spot[1] / 16)); }); return out; });
  L.ok("Bram gesteht, danach führen drei Ziele zu drei Hütern", confession.b.includes("37 Mal") && confession.c.includes("Goldenen Kern") && confession.step === 4 && confession.lamp && confession.spots.every((zone, i) => zone >= i - 1 && zone <= i + 1), confession);
  const locks = await p.evaluate(() => {
    const out = { titles: [], steps: [] }; arrive(places[1].doorX, places[1].doorY);
    for (const kind of [1, 2, 5]) { defeated.add(kind); visionAt = clock + 100; bot.steps(90); out.early ||= panel === "ask"; bot.steps(60); out.titles.push(words().slice(0, 70)); press("Aufwachen"); out.steps.push(story.step); bot.steps(70); closePanel(); }
    const spot = bossSpot([6]); out.end = spot && zoneAt(depth(spot[0] / 16, spot[1] / 16)); defeated.add(6); visionAt = clock; bot.steps(60); out.seed = words(); press("Einstecken"); out.steps.push(story.step); bot.steps(70); arrive(halls[1].left + 3, halls[1].top + 4); use(1, 3, 3); out.bram = words(); closePanel(); return out;
  });
  L.ok("Nach jedem Hüter eine Erinnerung, am Ende der goldene Same", !locks.early && locks.steps.join() === "5,6,7,8" && locks.end === 3 && locks.seed.includes("goldener Same") && locks.bram.includes("Verbrenn"), locks);
  const late = await p.evaluate(() => { const out = {}; story = { ...freshStory(), step: 4 }; defeated = new Set([0, 3, 4, 6]); visionAt = 0; closePanel(); arrive(places[1].doorX, places[1].doorY); clock += 5000; out.texts = []; for (let i = 0; i < 4; i++) { bot.steps(130); out.texts.push(words().includes(i < 3 ? "längst erschlagen" : "schon tot")); $("askButtons").firstChild.click(); } out.step = story.step; return out; });
  L.ok("Schon besiegte Hüter zählen mit", late.texts.every(Boolean) && late.step === 8, late);
  const guests = await p.evaluate(() => { const out = []; story = freshStory(); slots.fill(null); bot.give({ zahn: 40 }); for (const [who, x, y] of [["funker", 3, 7], ["holzfaeller", 12, 7], ["spieler", 7, 10], ["witwe", 2, 14], ["fremder", 12, 13]]) { use(1, x, y); const seen = new Set(); for (let i = 0; i < TALK[who].lines.length + 1; i++) { seen.add(words()); draw(); press("Weiter"); } out.push([who, seen.size === TALK[who].lines.length]); if (who === "spieler") { for (let i = 0; i < 12; i++) { press(i ? "Noch eine" : "Karte"); } press("Aufhören"); } closePanel(); } out.push(["zahn", countItem("zahn")]); return out; });
  L.ok("Alle Gäste erzählen etwas, Kartenspiel kostet Zähne", guests.every(([who, good]) => who === "zahn" ? good >= 28 && good < 70 : good), guests);
  const jobs = await p.evaluate(() => {
    const out = {}; closePanel(); story = { ...freshStory(), step: 4, reach: 1 }; slots.fill(null); taken = new Set(); out.news = boardNews(); out.kinds = []; use(1, 6, 1); out.cards = $("askText").querySelectorAll(".job").length; out.seen = !boardNews();
    const click = (n, text) => { const button = [...$("askText").querySelectorAll(".job")][n].querySelector("button"); if (!button.textContent.includes(text)) throw new Error(button.textContent); button.click(); };
    click(0, "Annehmen"); click(1, "Annehmen"); click(2, "Annehmen"); out.jobs = story.jobs.map(j => j.kind).join(); out.track = story.track; press("Fertig");
    const [kill, bring, search] = story.jobs; for (let i = 0; i < kill.need; i++) jobKill(kill.id); out.kill = jobReady(kill); bot.give({ [bring.id === "holz" ? "lindrelholz" : bring.id === "fisch" ? "blindling" : bring.id]: bring.need }); out.bring = jobReady(bring);
    const ruin = ruinField(...search.ruin.id.split(",").map(Number)); arrive(...outsideOf(halls[1].left, halls[1].top)); let done = false; for (let y = ruin.top; y <= ruin.bottom; y++) for (let x = ruin.left; x <= ruin.right; x++) { const part = RUIN_PARTS[tileAt(x, y).part]; if (part?.loot && !done) { searchPart(x, y); done = true; } } out.search = jobReady(search); drops = [];
    openBook("tagebuch"); out.book = $("bookText").textContent.includes("besiegt") && $("bookText").querySelectorAll(".job").length === 3; [...$("bookText").querySelectorAll(".track")][2].click(); out.shown = story.track; closePanel(); out.home = trackSpot().join() === atBram().join();
    const pay = story.jobs.reduce((sum, job) => sum + job.pay, 0); use(1, 6, 1); for (let i = 0; i < 3; i++) click(0, "Abgeben"); out.paid = countItem("zahn") === pay; out.left = story.jobs.length; out.done = story.done; out.empty = bring.id && countItem(bring.id); press("Fertig"); draw(); return out;
  });
  L.ok("Aufträge annehmen, erfüllen, abgeben", jobs.news && jobs.cards === 3 && jobs.seen && jobs.jobs === "kill,bring,search" && jobs.kill && jobs.bring && jobs.search && jobs.paid && jobs.left === 0 && jobs.done === 3, jobs); L.ok("Das Buch zeigt die Aufträge und lenkt das goldene Licht", jobs.book && jobs.shown === 1 && jobs.home, jobs);
  const pages = await p.evaluate(() => { // Seiten gibt es der Reihe nach, je Gegend nur bis zu einer Grenze
    const out = []; closePanel(); for (const zone of [0, 1, 2, 3]) { for (let i = 0; i < 400; i++) findPage({ id: zone + ":" + i, kind: zone * 2 }, "chest"); out.push(story.pages); } const once = story.pages; story.pages = 3; story.pageRuins = ["x"]; for (let i = 0; i < 50; i++) findPage({ id: "x", kind: 6 }, "chest"); const same = story.pages; story.pages = 0; story.step = 1; cues = []; Math.seeded = Math.random; Math.random = () => 0; findPage({ id: "y", kind: 0 }, "shelf"); Math.random = Math.seeded; bot.steps(60); const shown = words(); closePanel(); return { out, once, same, shown };
  });
  L.ok("16 Tagebuchseiten, höchstens eine je Ruine", pages.out.join() === "5,9,13,16" && pages.same === 3 && pages.shown.includes("Seite 1 von 16"), pages);
  const store = await p.evaluate(() => { story.jobs = [makeJob("kill")]; story.step = 5; story.said.witwe = 3; writeSave(); const before = JSON.stringify(story); load(); const same = before === JSON.stringify(story); const data = JSON.parse(localStorage.getItem(SAVE_KEY)); delete data.story; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); load(); bot.steps(40); draw(); return { same, old: story.step === 0 && !!trackSpot() }; });
  L.ok("Geschichte wird gespeichert, alte Spielstände fangen vorne an", store.same && store.old, store);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
