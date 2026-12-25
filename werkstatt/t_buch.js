// Buch: Ruinen-Kompendium, Hilfe in Kapiteln. Dazu der Modus mit nur einem Leben
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone });
  const tap = (sel, text) => p.evaluate(([sel, text]) => { const one = [...document.querySelectorAll(sel)].find(e => !text || e.textContent.includes(text)); one?.click(); return !!one; }, [sel, text]);
  const texts = await p.evaluate(() => {
    const all = Object.values(RUIN_TALES).flat(), names = RUIN_PLANS.flat().map(plan => plan.name), bad = [];
    RUIN_KINDS.slice(0, 8).forEach(({ id }) => { if (RUIN_TALES[id]?.length !== 15) bad.push(id); });
    for (const text of all) if (text.length < 15 || text.length > 95 || !/[.?!]$/.test(text) || /[—–]|  /.test(text)) bad.push(text);
    let painted = 0; for (let kind = 0; kind < 8; kind++) for (let index = 0; index < 15; index++) for (const known of [true, false]) { const sheet = ruinSketch(kind, index, known), data = sheet.getContext("2d").getImageData(0, 0, sheet.width, sheet.height).data; let colors = new Set(), full = 0; for (let i = 0; i < data.length; i += 4) if (data[i + 3]) { full++; colors.add(data[i] << 16 | data[i + 1] << 8 | data[i + 2]); } if (full > 200 && (known ? colors.size > 6 : colors.size < 3)) painted++; else bad.push([kind, index, known, full, colors.size]); }
    return { count: all.length, unique: new Set(all).size, names: new Set(names).size, bad, painted };
  });
  L.ok("120 Ruinen, jede mit eigenem Namen, Satz und Grundriss", texts.count === 120 && texts.unique === 120 && texts.names === 120 && !texts.bad.length && texts.painted === 240, texts);

  const visit = await p.evaluate(() => {
    startWorld(); closePanel(); bot.peace(); hinted.add("trader"); trader.next = 1e9; vitals.safe = 1e9; updateLife = () => {}; const out = {}; window.enter = ruin => { const [x, y] = [ruin.nests[0]?.[0] ?? ruin.left + 1, ruin.nests[0]?.[1] ?? ruin.top + 1]; hero.x = x * 16; hero.y = y * 16; bot.steps(16); };
    window.ruins = kind => { const list = [], seen = new Set(); for (let r = 0; r < 22; r++) for (let fy = -r; fy <= r; fy++) for (let fx = -r; fx <= r; fx++) if (Math.max(Math.abs(fx), Math.abs(fy)) === r) { const ruin = ruinField(fx, fy); if (ruin && ruin.kind === kind && ruin.nests.length && !seen.has(ruin.index)) { seen.add(ruin.index); list.push(ruin); } } return list; };
    bot.steps(30); out.none = atlas.size; const list = ruins(0).filter(ruin => ruin.index !== GUARDIAN); out.kinds = list.length; enter(list[0]); out.one = atlas.has(list[0].index); out.text = $("toast").textContent; out.name = list[0].plan.name; bot.steps(40); out.same = atlas.size;
    out.hidden = hallMarks().length; for (let i = 1; i < 5; i++) { enter(list[i]); bot.steps(20); } out.five = plansFound(0); out.hall = hallMarks().map(mark => mark.name); out.onMap = mapMarks().some(mark => mark.icon === "hall" && mark.name === "Halle der Wurzeln");
    const spot = hallOf(0), ruin = ruinAt(...spot.map(Math.floor)); out.right = ruin?.kind === 0 && ruin.index === GUARDIAN; bot.steps(500, () => { $("toast").classList.remove("show"); return $("toast").textContent.includes("Muster"); }); out.hint = $("toast").textContent;
    writeSave(); const before = atlas.size; load(); bot.peace(); out.kept = atlas.size === before; const data = JSON.parse(localStorage.getItem(SAVE_KEY)); delete data.atlas; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); load(); bot.peace(); out.old = atlas.size; out.has = atlas.has(list[0].index); return out;
  });
  L.ok("Wer eine Ruine betritt, hat sie im Buch, jede nur einmal", visit.none === 0 && visit.one && visit.text.includes(visit.name) && visit.same === 1, visit);
  L.ok("Fünf Ruinen einer Bauart zeigen die Halle ihres Hüters auf der Karte", visit.hidden === 0 && visit.five === 5 && visit.hall.join() === "Halle der Wurzeln" && visit.onMap && visit.right && visit.hint.includes("Halle der Wurzeln steht jetzt auf der Karte"), visit);
  L.ok("Das Buch bleibt gespeichert, alte Spielstände bekommen die Ruinen von der Karte", visit.kept && visit.old >= 5 && visit.has, visit);
  const full = await p.evaluate(() => { slots.fill(null); atlas = new Map(); const ruin = ruins(0)[0]; for (let i = 0; i < 15; i++) if (i !== ruin.index) atlas.set(i, [1, 1]); enter(ruin); bot.steps(300); return { teeth: countItem("zahn"), found: plansFound(0) }; });
  L.ok("Alle fünfzehn einer Bauart bringen fünfzehn Zähne", full.found === 15 && full.teeth === 15, full);

  const page = await p.evaluate(() => {
    atlas = new Map([[0, [40, 10]], [2, [-30, 5]]]); planPicked = null; openChapter.ruinen = null; openBook("ruinen"); const out = {}, text = () => $("bookText").textContent, cards = () => [...document.querySelectorAll(".plan")]; out.note = text().includes("2 von 120"); out.groups = document.querySelectorAll(".chapter").length; out.closed = cards().length;
    document.querySelector(".chapter").click(); out.open = cards().length; out.known = document.querySelectorAll(".plan:not(.unknown)").length; out.secret = !text().includes("Köhlerhütte"); cards()[0].click(); out.tale = text().includes("Das Beil im Klotz"); document.querySelector(".about .track").click(); out.track = story.track.name; out.lit = document.querySelector(".about .track").classList.contains("selected");
    document.querySelector(".about .track").click(); out.off = story.track; cards()[1].click(); out.where = text().includes("Lindrelhain"); out.single = document.querySelectorAll(".about").length; cards()[14].click(); out.hall = text().includes("Finde fünf Ruinen"); cards()[14].click(); out.none = document.querySelectorAll(".about").length; document.querySelectorAll(".chapter")[1].click(); out.next = [document.querySelectorAll(".chapter.open").length, cards().length]; document.querySelectorAll(".chapter")[1].click(); out.shut = cards().length; closePanel(); return out;
  });
  L.ok("Karten lassen sich aufklappen, antippen und als Ziel setzen", page.note && page.groups === 8 && page.closed === 0 && page.open === 15 && page.known === 2 && page.secret && page.tale && page.track === "Holzfällerhütte" && page.lit && page.off === "story" && page.where && page.single === 1 && page.hall && page.none === 0 && page.next.join() === "1,15" && page.shut === 0, page);
  const help = await p.evaluate(() => { openBook("hilfe"); const seen = []; for (let i = 0; i < document.querySelectorAll(".chapter").length; i++) { if (!document.querySelectorAll(".chapter")[i].classList.contains("open")) document.querySelectorAll(".chapter")[i].click(); seen.push([...$("bookText").querySelectorAll("h3")].map(one => one.textContent)); } closePanel(); return { seen: seen.map(list => list.length), all: seen.flat().length, unique: new Set(seen.flat()).size, bad: Object.values(HELP).flat(2).filter(text => /[—–]|  /.test(text)) }; });
  L.ok("Hilfe in sechs Kapiteln, jedes Thema genau einmal", help.seen.length === 6 && help.seen.every(n => n > 2 && n < 12) && help.all === 43 && help.unique === 43 && !help.bad.length, help);

  // Nur ein Leben
  await p.tap("#bag"); await p.tap("#newWorld"); const asked = await p.evaluate(() => ({ title: $("askTitle").textContent, seed, buttons: [...$("askButtons").children].map(one => one.textContent) })); await tap("#askButtons button", "Hierbleiben"); const stay = await p.evaluate(() => [seed, panel]);
  L.ok("Neue Welt fragt erst nach", asked.title === "Neue Welt?" && asked.buttons.length === 3 && stay[0] === asked.seed && stay[1] === null, [asked, stay]);
  await p.tap("#bag"); await p.tap("#newWorld"); await tap("#askButtons button", "nur einem Leben"); const once = await p.evaluate(() => { const out = { once: vitals.once, figure: panel === "figure", fresh: atlas.size === 0 && slots.every(slot => !slot) }; closePanel(); bot.peace(); $("toast").classList.remove("show"); out.hint = bot.steps(200, () => $("toast").textContent.includes("Nur ein Leben")) > 0; return out; });
  L.ok("Ein neues Leben fragt nach der Figur und warnt", once.once && once.figure && once.fresh && once.hint, once);
  const count = await p.evaluate(() => { trader.next = 1e9; bot.give({ aurbrecher: 1, seelendorn: 1 }); bot.harvest("lindrel"); bot.harvest("rock0"); const foe = spawnFoe("moosling", hero.x + 40, hero.y, { level: 0 }); foe.hurt(999, 0, 0, {}); return vitals.tally; });
  L.ok("Bäume, Felsen und Monster werden gezählt", count.trees === 1 && count.stones === 1 && count.foes === 1, count);
  await p.evaluate(() => { clock = 60 * 60 * 61; vitals.cause = "Moosling"; vitals.life = 0; die(); }); const end = await p.evaluate(() => ({ title: $("deathTitle").textContent, text: $("deathText").textContent, easy: !$("wakeEasy").hidden, wait: $("wake").disabled, best: vitals.best }));
  L.ok("Nach dem Tod ist Schluss, mit Bilanz", end.title === "Das war dein Leben" && end.text.includes("eine Stunde und eine Minute durchgehalten, 1 Baum gefällt, 1 Felsen zerschlagen und 1 Monster erschlagen") && end.easy && end.wait && end.best === 60 * 60 * 61, end);
  await p.reload(); await p.waitForTimeout(2000); const again = await p.evaluate(() => ({ dead: !!vitals.dead, title: $("deathTitle").textContent, shown: !$("death").hidden, text: $("deathText").textContent })); L.ok("Auch nach dem Neuladen", again.dead && again.shown && again.title === "Das war dein Leben" && !again.text.includes("längstes"), again);
  await p.tap("#wake"); const second = await p.evaluate(() => { const out = { once: vitals.once, dead: vitals.dead, shown: !$("death").hidden, best: vitals.best, trees: vitals.tally.trees, figure: panel === "figure" }; closePanel(); clock = 60 * 60 * 5; vitals.life = 0; die(); out.text = $("deathText").textContent; return out; });
  L.ok("Noch ein Leben: neue Welt, das längste Leben bleibt stehen", second.once && !second.dead && !second.shown && second.best === 60 * 60 * 61 && second.trees === 0 && second.figure && second.text.includes("Dein längstes Leben: eine Stunde und eine Minute."), second);
  await p.waitForTimeout(1700); await p.tap("#wakeEasy"); const easy = await p.evaluate(() => { const out = { once: vitals.once }; closePanel(); vitals.life = 0; die(); out.title = $("deathTitle").textContent; out.button = $("wake").textContent; out.easy = $("wakeEasy").hidden; return out; }); await p.waitForTimeout(1700); await p.tap("#wake"); const awake = await p.evaluate(() => [vitals.dead, vitals.life]);
  L.ok("In der normalen Welt wacht man wieder auf", !easy.once && easy.title === "Du bist gestorben" && easy.button === "Aufwachen" && easy.easy && awake[0] === 0 && awake[1] === 12, [easy, awake]);
  L.ok("Keine Fehler", !errs.length, errs.slice(0, 4));
  await b.close(); L.end();
})();
