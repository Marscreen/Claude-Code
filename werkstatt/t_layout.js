// Prüft auf vielen Bildschirmen, dass alle Knöpfe sichtbar, groß genug und frei erreichbar sind
const L = require("./lib");
const SCREENS = { se1: [320, 568], se: [375, 667], mini: [375, 812], iphone: [390, 844], max: [430, 932], ipad: [820, 1180], quer: [844, 390], querklein: [667, 375], querse1: [568, 320], pc: [1440, 900] };
const out = process.argv[2];
(async () => {
  await Promise.all(Object.entries(SCREENS).map(async ([name, [width, height]]) => { try {
    const { b, p, errs } = await L.open({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: width < 900 });
    await p.evaluate(() => { newWorld(4711); bot.give({ stick: 12, lindrelholz: 40, pebble: 99, mooskupfererz: 20, kohle: 9, zweigbeisser: 1, dornstecher: 1, greyeisenbarren: 3, helmmooskupfer: 1, beere: 4 }); wear(slots.findIndex(s => s?.id === "helmmooskupfer")); refreshBag(); hero.x = start.x * 16; hero.y = start.y * 16; bot.clearing(2); const x = Math.round(hero.x / 16), y = Math.round(hero.y / 16); setThing(x, y - 1, { id: "schmelzofen" }); hero.dir = "up"; });
    await p.waitForTimeout(120);
    const check = async (where, selectors) => {
      const problems = await p.evaluate(selectors => {
        const list = [], boxes = [];
        for (const e of selectors.flatMap(s => [...document.querySelectorAll(s)])) {
          const r = e.getBoundingClientRect(), id = e.id || e.getAttribute("aria-label") || e.textContent.slice(0, 12);
          if (!r.width) continue;
          if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) list.push(id + " ragt heraus");
          if (r.width < 40 || r.height < 40) list.push(id + " zu klein " + Math.round(r.width) + "x" + Math.round(r.height));
          const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          if (hit !== e && !e.contains(hit) && getComputedStyle(e).pointerEvents !== "none") list.push(id + " verdeckt");
          for (const [o, oid] of boxes) if (r.left < o.right - 1 && r.right > o.left + 1 && r.top < o.bottom - 1 && r.bottom > o.top + 1) list.push(id + " über " + oid);
          boxes.push([r, id]);
        }
        return list.slice(0, 6);
      }, selectors);
      L.ok(`${name} ${where}`, !problems.length, problems);
      if (out) await p.screenshot({ path: `${out}/l_${name}_${where}.png` });
    };
    await check("Spiel", ["#hotbar .slot", "#bag", "#pad button", "#tools button", "#stick", "#status"]);
    await p.tap("#house"); await check("Hausbau", ["#parts .slot", "#pad button", "#tools button", "#stick", "#status"]); L.ok(`${name} Leiste gewechselt`, await p.isHidden("#hotbar")); await p.tap("#house");
    await p.tap("#bag"); await check("Inventar", ["#hotbar .slot", "#bag", "#grid .slot", "#worn .slot", "#inventory button.close", "#newWorld"]); await p.tap("#bag");
    await p.tap("#build"); await check("Baumenü", ["#tabs button", "#recipes button", "#craftButtons button", "#craft .close"]);
    await p.tap('#tabs [aria-label="Schmelzofen"]'); await p.tap('#recipes [aria-label="Mooskupferbarren"]'); await p.tap("#craftButtons button:nth-child(2)"); await p.waitForTimeout(700);
    await check("Ofen", ["#tabs button", "#recipes button", "#craftButtons button", "#craft .close"]);
    await p.tap("#craft .close"); await p.tap("#journal"); await check("Buch", ["#bookTabs button", "#book .close"]); await p.tap('#bookTabs button:nth-child(1)');
    L.ok(`${name} Buch lässt sich lesen`, await p.evaluate(() => $("bookText").clientHeight > 90 && $("bookText").scrollWidth <= $("bookText").clientWidth + 1)); if (out) await p.screenshot({ path: `${out}/l_${name}_Buch.png` });
    await p.tap("#bookTabs button:last-child"); await check("Optionen", ["#bookTabs button", ".choice button", "#book .close"]);
    await p.tap("#book .close"); await p.tap("#build"); await p.tap('#tabs [aria-label="Schmelzofen"]');
    const inside = await p.evaluate(() => { const c = $("craft").getBoundingClientRect(); return [...$("craft").querySelectorAll("*")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > c.right + 1 || r.bottom > c.bottom + 1 || r.left < c.left - 1); }).map(e => e.id || e.textContent.slice(0, 20)); });
    L.ok(`${name} nichts läuft aus dem Fenster`, !inside.length, inside.slice(0, 4));
    await p.tap("#craft .close"); await p.evaluate(() => { const x = Math.round(hero.x / 16), y = Math.round(hero.y / 16); setThing(x + 1, y, { id: "kiste" }); openChest(x + 1, y); }); await check("Kiste", ["#hotbar .slot", "#bag", "#chestGrid .slot", "#grid .slot", "#chestButtons button", "#inventory button.close"]);
    await p.evaluate(() => { closePanel(); askFigure(); }); await check("Figur", ["#looks button", "#figureRandom", "#figure .close"]); L.ok(`${name} Figur ist zu sehen`, await p.evaluate(() => { const f = $("figureView").getBoundingClientRect(), t = $("figureTitle").getBoundingClientRect(); return f.width > 90 && f.top >= t.bottom - 1 && [...document.querySelectorAll(".look span")].every(e => e.scrollWidth <= e.clientWidth + 1); }));
    await p.tap("#figure .close"); await p.evaluate(() => askBed(0, 0)); await check("Frage", ["#askButtons button"]);
    await p.evaluate(() => { const view = guestImage("wanderer"); view.className = "picture"; ask("Durch das Fenster", [view, GUESTS.wanderer.look], ["Öffnen"], ["Warten"]); }); await check("Fensterblick", ["#askButtons button"]);
    await p.evaluate(() => ask("Die Puppe", DOLL_WORDS[2], ["Ins Feuer werfen"], ["Mitnehmen"], ["Zerschlagen"], ["Sitzen lassen"])); await check("Puppe", ["#askButtons button"]);
    await p.evaluate(() => { closePanel(); bot.give({ fleisch: 3, augenruebe: 2, mushroom: 2 }); const x = Math.round(hero.x / 16), y = Math.round(hero.y / 16); setThing(x - 1, y, { id: "lagerfeuer" }); openCraft("lagerfeuer"); craftPick = 9; showCraft(); craft(recipesOf("lagerfeuer")[9]); }); await p.waitForTimeout(80); await check("Kochen", ["#tabs button", "#recipes button", "#craftButtons button", "#craft .close"]);
    const readable = where => p.evaluate(() => { const t = $("askText"), a = $("ask").getBoundingClientRect(); return t.clientHeight > 70 && t.scrollWidth <= t.clientWidth + 1 && a.top >= 0 && a.bottom <= innerHeight + 0.5; }).then(good => L.ok(`${name} ${where} lässt sich lesen`, good));
    await p.evaluate(() => { closePanel(); bot.give({ zahn: 9 }); Object.assign(story, { step: 4, reach: 2 }); talkBram(); }); await check("Bram", ["#askButtons button"]); await readable("Bram");
    await p.evaluate(() => { closePanel(); story.step = 0; readDesk(); }); await check("Brief", ["#askButtons button"]); await readable("Brief");
    await p.evaluate(() => { closePanel(); let spot = null; for (let r = 0; r < 14 && !spot; r++) for (let fy = -r; fy <= r && !spot; fy++) for (let fx = -r; fx <= r && !spot; fx++) { const ruin = ruinField(fx, fy); if (ruin && puzzleOf(ruin)?.stone) spot = puzzleOf(ruin).stone; } openStone(...spot); bot.steps(45); stone.beats = "·––"; stone.row.replaceChildren(beats("·––")); }); await p.waitForTimeout(60); await check("Klopfstein", ["#ask .knock", "#askButtons button"]); await readable("Klopfstein");
    await p.evaluate(() => { closePanel(); trader = freshTrader(); let here; for (let n = 0; n < 40 && !here; n++) here = traderComes(); bot.give({ zahn: 6, knochen: 9, goldauge: 2 }); openTrade("buy"); }); await p.waitForTimeout(60); await check("Händler", ["#askButtons button"]); await readable("Händler"); await p.evaluate(() => { closePanel(); trader = freshTrader(); });
    await p.evaluate(() => { const [x, y] = [Math.round(hero.x / 16), Math.round(hero.y / 16)]; placed.set(`${x},${y - 1}`, { id: "ritualaltar" }); refreshTile(x, y - 1); const before = { ...vitals.runes }; Object.assign(vitals.runes, { glut: 2, frost: 1 }); vitals.rune = "glut"; bot.give({ glutkristall: 12 }); openCraft("ritualaltar"); window.unrune = () => { Object.assign(vitals.runes, before); vitals.rune = null; placed.delete(`${x},${y - 1}`); refreshTile(x, y - 1); inventoryChanged(); }; }); await p.waitForTimeout(60); await check("Altar", ["#craftButtons button"]);
    await p.evaluate(() => { openAltar(); }); await p.waitForTimeout(60); await check("Runen", ["#askButtons button"]); await readable("Runen"); await p.evaluate(() => { inventoryChanged(); refreshBag(); openPanel("inventory"); }); await p.waitForTimeout(60); await check("Runenplatz", ["#runeSlot"]); await p.evaluate(() => { closePanel(); unrune(); });
    await p.evaluate(() => { closePanel(); story.jobs = [makeJob("kill"), makeJob("bring")]; openBoard(); }); await check("Brett", ["#askButtons button"]); await readable("Brett");
    await p.evaluate(() => { closePanel(); story.pages = 4; openBook("tagebuch"); }); await check("Tagebuch", ["#bookTabs button", "#book .close"]); L.ok(`${name} Tagebuch lässt sich lesen`, await p.evaluate(() => $("bookText").scrollWidth <= $("bookText").clientWidth + 1));
    await p.evaluate(() => { closePanel(); atlas = new Map(); for (let n = 0; n < 120; n += n % 5 ? 1 : 2) atlas.set(n, [n, 20 - n]); openChapter.ruinen = "Aus Aurstein"; planPicked = 7 * 15 + 1; openBook("ruinen"); turnPage(() => $("bookText").querySelector(".about")); }); await p.waitForTimeout(60); await check("Ruinenbuch", ["#bookTabs button", "#book .close"]); L.ok(`${name} Ruinenbuch passt`, await p.evaluate(() => { const box = $("bookText"), note = box.querySelector(".about").getBoundingClientRect(), b = box.getBoundingClientRect(); return box.scrollWidth <= box.clientWidth + 1 && note.bottom <= b.bottom + 1 && [...box.querySelectorAll(".plan")].every(card => card.scrollWidth <= card.clientWidth + 1 && [...card.children].every(one => one.getBoundingClientRect().width <= card.getBoundingClientRect().width - 3)); }));
    await p.evaluate(() => { closePanel(); openPanel("inventory"); $("newWorld").click(); }); await check("Neue Welt", ["#askButtons button"]); L.ok(`${name} Neue Welt ist ganz zu sehen`, await p.evaluate(() => $("askText").scrollHeight <= $("askText").clientHeight + 1));
    await p.evaluate(() => { closePanel(); explore(); openMap(); tapMap(mapView.x + 14, mapView.y + 9); }); await p.waitForTimeout(80); await check("Karte", ["#mapOut", "#mapIn", "#map .close", "#mapDrop", "#mapGo"]); L.ok(`${name} Karte ist groß genug`, await p.evaluate(() => { const v = $("mapView").getBoundingClientRect(), t = $("mapText").getBoundingClientRect(), m = $("map").getBoundingClientRect(); return v.width > 250 && v.height > 130 && t.width > 60 && m.bottom <= innerHeight + 0.5 && t.bottom <= m.bottom; }));
    await p.evaluate(() => { closePanel(); pin = null; story.track = "story"; story.step = 8; story.ending = null; burnSeed(); nextScene(); nextScene(); $("tale").getAnimations({ subtree: true }).forEach(a => a.finish()); }); await p.waitForTimeout(60); await check("Ende", ["#taleNext"]); L.ok(`${name} Bild und Text passen zusammen`, await p.evaluate(() => { const v = $("taleView").getBoundingClientRect(), t = $("taleText").getBoundingClientRect(), n = $("taleNext").getBoundingClientRect(); return v.top >= 0 && v.width > 180 && n.bottom <= innerHeight && t.right <= innerWidth && (t.left >= v.right || t.top >= v.bottom) && n.top >= t.bottom; })); await p.tap("#taleNext"); await p.tap("#taleNext");
    await p.evaluate(() => { closePanel(); vitals.life = 1; hurtHero(3, hero.x, hero.y, { cause: "Wurzling" }); }); await p.waitForTimeout(1700); await check("Tod", ["#wake"]); await p.tap("#wake"); L.ok(`${name} Aufwachen`, await p.evaluate(() => !vitals.dead && $("death").hidden));
    await p.evaluate(() => { vitals.once = true; vitals.best = 60 * 60 * 300; vitals.tally = { trees: 214, stones: 120, foes: 95 }; clock = 60 * 60 * 205; hurtHero(99, hero.x, hero.y, { cause: "Der Schlächter" }); vitals.life = 0; if (!vitals.dead) die(); }); await p.waitForTimeout(1700); await check("Letzter Tod", ["#wake", "#wakeEasy"]); L.ok(`${name} letzter Tod passt`, await p.evaluate(() => $("deathTitle").getBoundingClientRect().top >= 0 && $("wakeEasy").getBoundingClientRect().bottom <= innerHeight));
    L.ok(`${name} ohne Fehler`, !errs.length, errs.slice(0, 2));
    await b.close();
  } catch (e) { L.ok(name, false, e.message.split("\n")[0]); } }));
  L.end(); process.exit();
})();
