// Fenster: jedes nach jedem anderen, der Zettel im Rucksack, laufende Texte, Gesichter und der Schriftzug am Anfang
const L = require("./lib");
const within = (time, job) => Promise.race([job, new Promise((_, no) => setTimeout(() => no(new Error("hängt")), time))]);
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone });
  await p.evaluate(() => {
    startWorld(); newWorld(4711); closePanel(); bot.peace(); bot.clearing(2); slots.fill(null); bot.give({ lindrelholz: 20, beere: 4, zahn: 9, glutkristall: 12, helmgreyeisen: 1 });
    const [x, y] = [Math.round(hero.x / 16), Math.round(hero.y / 16)]; setThing(x + 1, y, { id: "kiste" }); story.step = 4; story.reach = 2; story.pages = 3; story.jobs = [makeJob("kill")]; vitals.runes.glut = 1; vitals.rune = "glut";
    window.OPEN = { rucksack: () => openPanel("inventory"), kiste: () => openChest(x + 1, y), bauen: () => openCraft("zuhause"), werkbank: () => openCraft("werkbank"), schmelzofen: () => openCraft("schmelzofen"), harzofen: () => openCraft("harzofen"), altar: () => openCraft("ritualaltar"), feuer: () => openCraft("lagerfeuer"),
      bram: () => talkBram(), brett: () => openBoard(), brief: () => readDesk(), frage: () => ask("Das Bett", "Schlafen?", ["Ja"], ["Nein"]), runen: () => openAltar(), tagebuch: () => openBook("tagebuch"), ruinen: () => openBook("ruinen"), optionen: () => openBook("optionen"), figur: () => openPanel("figure"), karte: () => openMap() };
    window.dressedRight = () => { const node = $(panel), one = dressed.get(node), box = node.getBoundingClientRect(), skin = one.back.getBoundingClientRect(); return one.kind === skinOf[panel]() && one.back.width > 40 && one.back.width < 900 && one.back.height > 40 && one.back.height < 900 && skin.left <= box.left + unit * 3 && skin.right >= box.right - unit * 3 && skin.height > box.height * 0.8 ? "" : `${one.kind} statt ${skinOf[panel]()} ${one.back.width}x${one.back.height}`; };
  });
  for (const [width, height] of [[390, 664], [844, 390]]) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(80); const names = await p.evaluate(() => Object.keys(OPEN)), bad = [];
    for (const first of names) { const out = await within(12000, p.evaluate(([first, names]) => { const list = []; for (const close of [true, false]) for (const then of names) { OPEN[first](); if (close) closePanel(); OPEN[then](); const wrong = dressedRight(); if (wrong) list.push(`${first} > ${then}: ${wrong}`); closePanel(); } return list; }, [first, names])).catch(e => [first + ": " + e.message]); bad.push(...out); if (out.at(-1)?.endsWith("hängt")) break; }
    L.ok(`${names.length} Fenster in jeder Reihenfolge, ${width > height ? "quer" : "hochkant"}`, !bad.length, bad.slice(0, 6)); if (bad.some(one => one.endsWith("hängt"))) { L.end(); process.exit(1); }
  }

  // Zettel im Rucksack: Jeder Text passt, das Fenster bleibt stehen
  for (const [width, height] of [[390, 664], [320, 568], [568, 320]]) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(80);
    const note = await p.evaluate(() => {
      const before = JSON.stringify(slots), out = [], sizes = new Set(); openPanel("inventory");
      for (const id of Object.keys(ITEMS)) {
        slots.fill(null); slots[8] = { id, count: 1 }; picked = 8; showInventory(); const h = $("hint"), told = h.querySelector("p"), does = h.querySelector(".does"), r = h.getBoundingClientRect(), t = told.getBoundingClientRect(), d = does?.getBoundingClientRect(), css = getComputedStyle(h), wide = innerWidth > innerHeight;
        const left = r.left + parseFloat(css.paddingLeft) - 1, right = r.right - parseFloat(css.paddingRight) + 1, bottom = r.bottom - parseFloat(css.paddingBottom) + 1; sizes.add([r.top, r.height, $("inventory").getBoundingClientRect().top].map(Math.round).join());
        if (t.bottom > (d && !wide ? d.top + 1 : bottom) || (d && (d.right > right || d.left < left || d.bottom > bottom || (wide && t.right > d.left)))) out.push(id);
      }
      const top = $("inventory").getBoundingClientRect().top; slots = JSON.parse(before); picked = null; closePanel(); return { out, sizes: [...sizes], top, count: Object.keys(ITEMS).length };
    });
    L.ok(`${note.count} Beschreibungen passen auf den Zettel, Breite ${width}`, !note.out.length && note.sizes.length === 1 && note.top >= 0 && note.count > 90, note);
  }
  await p.setViewportSize({ width: 390, height: 664 }); await p.waitForTimeout(80);
  await p.evaluate(() => { slots.fill(null); slots[6] = { id: "beere", count: 3 }; slots[7] = { id: "stick", count: 2 }; slots[8] = { id: "helmgreyeisen", count: 1 }; vitals.hunger = 40; vitals.worn.head = null; openPanel("inventory"); });
  const quiet = await p.evaluate(() => [!!document.querySelector("#hint .use"), $("hint").textContent]); await p.tap('[data-slot="7"]'); const stick = await p.evaluate(() => [!!document.querySelector("#hint .use"), $("hint").textContent]); await p.tap('[data-slot="7"]');
  L.ok("Ohne Auswahl steht dort eine Hilfe, Stöcke lassen sich nur ansehen", !quiet[0] && quiet[1].includes("Tipp etwas an") && !stick[0] && stick[1].startsWith("Stock"), [quiet, stick]);
  await p.tap('[data-slot="6"]'); const box = await p.locator("#hint").boundingBox(); await p.touchscreen.tap(box.x + box.width / 2, box.y + 8); const ate = await p.evaluate(() => ({ left: slots[6]?.count, hunger: vitals.hunger, open: panel, picked, told: $("hint").textContent }));
  L.ok("Auf den Zettel tippen: essen, und der Rucksack bleibt offen", ate.left === 2 && ate.hunger > 41 && ate.open === "inventory" && ate.picked === 6 && ate.told.includes("Essen"), ate);
  await p.tap('[data-slot="6"]'); await p.tap('[data-slot="8"]'); await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height - 8); const worn = await p.evaluate(() => ({ head: vitals.worn.head, slot: slots[8], armor: $("armor").textContent, picked })); L.ok("Genauso zieht man Rüstung an", worn.head === "helmgreyeisen" && worn.slot === null && /\d/.test(worn.armor) && worn.picked === null, worn);
  await p.tap("#inventory .close");

  // Laufender Text: Die Knöpfe sind sofort da, das Fenster springt nicht, Antippen zeigt alles
  const run = await p.evaluate(() => {
    story = { ...freshStory(), step: 1 }; talkBram(); const text = $("askText"), full = text.textContent, places = new Set(), said = () => speech.lines.reduce((n, one) => n + one.said.textContent.length, 0), out = { start: said(), buttons: $("askButtons").children.length, all: full.length }; let ticks = 0, last = 0; out.grows = true;
    while (speech.line < speech.lines.length && ticks < 3000) { update(); ticks++; const now = said(); if (now < last) out.grows = false; last = now; const a = $("ask").getBoundingClientRect(); places.add([a.top, a.height, text.scrollHeight].map(Math.round).join()); }
    out.ticks = ticks; out.end = last; out.places = places.size; out.same = text.textContent === full; return out;
  });
  L.ok("Der Text läuft mit, ohne dass etwas springt", run.start < 3 && run.buttons === 2 && run.grows && run.end >= run.all && run.places === 1 && run.same && run.ticks > 90 && run.ticks < 500, run);
  await p.evaluate(() => { closePanel(); talkBram(); }); await p.waitForTimeout(120); const early = await p.evaluate(() => speech.line < speech.lines.length); await p.tap("#askText"); const done = await p.evaluate(() => [speech.line >= speech.lines.length, panel]); await p.evaluate(() => { closePanel(); talkBram(); }); await p.tap("#askButtons button"); const quick = await p.evaluate(() => $("askText").textContent.includes("Den suchst du ja immer"));
  L.ok("Antippen zeigt alles, antworten geht auch vorher", early && done[0] && done[1] === "ask" && quick, [early, done, quick]);

  // Pfeil: zeigt, dass es weiter unten noch etwas gibt
  const arrow = await p.evaluate(async () => {
    const out = {}, seen = async () => { for (let i = 0; i < 9; i++) update(); await new Promise(done => setTimeout(done, 60)); for (let i = 0; i < 9; i++) update(); return !$("more").hidden; }, box = $("bookText"); closePanel(); out.shut = !await seen();
    openBook("hilfe"); out.there = await seen(); const a = $("more").getBoundingClientRect(), b = $("book").getBoundingClientRect(), t = box.getBoundingClientRect(); out.inside = a.top > b.top + b.height / 2 && a.bottom < b.bottom && a.width > 10 && Math.abs(a.left + a.width / 2 - t.left - t.width / 2) < 4; out.through = !document.elementFromPoint(a.left + a.width / 2, a.top + 2).closest("#more");
    box.scrollTop = 1e6; out.bottom = !await seen(); box.scrollTop = 0; out.again = await seen(); closePanel(); out.closed = !await seen(); return out;
  });
  L.ok("Ein Pfeil zeigt, dass unten noch etwas steht", Object.values(arrow).every(Boolean), arrow);

  // Gesichter: jeder, der redet, blinzelt und bewegt den Mund
  const faces = await p.evaluate(() => {
    closePanel(); const bad = [], who = new Set(["wirt", ...Object.keys(TALK)]); for (const id of who) {
      const picture = portrait(id), shot = () => picture.toDataURL(); if (!FACES[id]) { bad.push(id + " ohne Gesicht"); continue; } startSpeech(picture); Object.assign(speech, { blink: 99, open: 0, dim: 0 }); drawSpeaker(); const calm = shot(); Object.assign(speech, { blink: 3 }); drawSpeaker(); const shut = shot(); Object.assign(speech, { blink: 99, open: 2 }); drawSpeaker(); const talks = shot();
      if (FACES[id].eyes && calm === shut) bad.push(id + " blinzelt nicht"); if (FACES[id].mouth && calm === talks) bad.push(id + " redet stumm"); } speech = null; return { bad, count: who.size };
  });
  L.ok(`${faces.count} Gesichter leben`, !faces.bad.length && faces.count > 7, faces);

  // Schriftzug
  const title = await p.evaluate(() => {
    const out = {}; closePanel(); $("title")?.remove(); document.body.classList.remove("titled"); titleTicks = 0; for (let i = 0; i < 40; i++) update(); const node = $("title"), r = node.getBoundingClientRect(); out.there = r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom < innerHeight; out.through = getComputedStyle(node).pointerEvents === "none"; const at = hero.y; out.hidden = getComputedStyle($("tools")).opacity === "0";
    for (let i = 0; i < 260; i++) update(); out.gone = !$("title") && !document.body.classList.contains("titled"); titleTicks = 0; for (let i = 0; i < 40; i++) update(); openPanel("inventory"); update(); out.away = !$("title") && !document.body.classList.contains("titled"); closePanel(); for (let i = 0; i < 40; i++) update(); out.once = !$("title"); return out;
  });
  L.ok("Der Schriftzug steht kurz da, stört nicht und geht von allein", Object.values(title).every(Boolean), title); L.ok("Das Spiel heißt Rindenblut", await p.title() === "Rindenblut");
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
