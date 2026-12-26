// Umziehen: Spielstand kopieren und auf einem anderen Symbol oder Handy einfügen
const L = require("./lib");
(async () => {
  const { b, c, p, errs } = await L.open({ ...L.iphone, permissions: ["clipboard-read", "clipboard-write"] });
  const state = () => p.evaluate(() => JSON.stringify([seed, hero.x, hero.y, slots, story.step, [...floors], look, [...atlas], vitals.worn])), words = () => p.evaluate(() => bot.words());
  const paste = async () => { await p.evaluate(() => { closePanel(); hushMessages(); openBook("optionen"); }); await p.tap("#savePaste"); await p.waitForTimeout(250); return p.evaluate(() => ({ panel, title: $("askTitle").textContent, text: $("askText").textContent, buttons: [...$("askButtons").children].map(one => one.textContent) })); };
  const press = text => p.locator("#askButtons button", { hasText: text }).tap();

  await p.evaluate(() => {
    startWorld(); closePanel(); bot.peace(); give("lindrelholz", 21); give("zahn", 8); give("bluttrinker", 1); story.step = 4; atlas.set(3, [1, 2]); vitals.worn.head = "helmaurit"; setLook({ hair: 2, hairTone: 1, face: 1, skin: 2, coat: 1, cloth: 3, scarf: 2 }); hero.x += 16; floors.set("4,9", "aurgrey"); notches.cut = allNotches.map(([id]) => id); setClock(60 * 60 * 75); openBook("optionen"); // Kerben sind alle drin, sonst gäbe es nach dem Neustart Zähne dazu
  });
  const first = await state(); await p.tap("#saveCopy"); await p.waitForTimeout(250);
  const copied = await p.evaluate(async () => ({ same: await navigator.clipboard.readText() === localStorage.getItem(SAVE_KEY), words: bot.words() })); L.ok("Kopieren legt den Spielstand in die Zwischenablage", copied.same && copied.words.includes("Kopiert"), copied);

  await p.evaluate(() => { closePanel(); startWorld(); bot.peace(); setClock(3600 * 2); }); const second = await state(); // so sieht das neue Symbol aus: eine frische Welt
  const asked = await paste(); L.ok("Vor dem Einfügen wird gefragt, mit Spielzeit", asked.panel === "ask" && asked.text.includes("eine Stunde und 15 Minuten") && asked.text.includes("2 Minuten") && asked.buttons.join() === "Lieber nicht,Einfügen", asked);
  await press("Lieber nicht"); L.ok("Lieber nicht: alles bleibt", await state() === second);
  await paste(); await press("Einfügen"); const moved = await state(), after = await p.evaluate(() => ({ panel, words: bot.words(), saved: JSON.parse(localStorage.getItem(SAVE_KEY)).seed === seed, clock })); L.ok("Einfügen: Welt, Sachen, Geschichte und Figur sind da", moved === first && after.panel === null && after.words.includes("eingefügt") && after.saved && after.clock >= 60 * 60 * 75, [first.slice(0, 200), moved.slice(0, 200), after]);
  await p.reload(); await p.waitForTimeout(300); L.ok("Und bleiben nach dem Neustart", await state() === first);

  await p.evaluate(() => navigator.clipboard.writeText("Milch, Eier, Brot")); const wrong = await paste(); L.ok("Anderer Text wird abgelehnt", wrong.panel === "book" && (await words()).includes("kein Spielstand") && await state() === first, [wrong, await words()]);
  await p.evaluate(() => navigator.clipboard.writeText('{"seed":5,"x":1,"y":1}')); await paste(); await press("Einfügen"); const broken = await words(); L.ok("Kaputter Spielstand: hier bleibt alles beim Alten", broken.includes("kaputt") && await state() === first && await p.evaluate(() => JSON.parse(localStorage.getItem(SAVE_KEY)).seed === seed), broken);
  await c.clearPermissions(); const denied = await paste(); L.ok("Ohne Erlaubnis passiert nichts, und es steht da, warum", denied.panel === "book" && (await words()).includes("Einsetzen") && await state() === first, [denied.panel, await words()]);
  L.ok("keine Fehlermeldungen", !errs.filter(e => !/Spielstand nicht lesbar/.test(e)).length, errs.slice(0, 3)); L.end(); await b.close();
})();
