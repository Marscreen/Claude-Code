// Meldungen: drei Zeilen, die sich nicht gegenseitig verdrängen
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone });
  await p.evaluate(() => {
    startWorld(); closePanel(); bot.peace(); updateStory = updateGrusel = () => {}; hinted.add("trader"); trader.next = 1e9; vitals.safe = 1e9; slots.fill(null); bot.steps(30); hushMessages(); checkNews = () => {};
    window.lineOf = name => $(name).className === "show" ? $(name).textContent : null; window.LONG = "Du bist laut. Die Kreise zeigen, wie weit man dich hört. Mach Pausen, sonst kommt jemand nachsehen.";
    window.watch = steps => { const seen = []; for (let i = 0; i < steps; i++) { update(); const text = lineOf("tell"), last = seen.at(-1); if (text) { if (last?.text === text && last.end === i - 1) last.end = i; else seen.push({ text, start: i, end: i }); } } return seen.map(one => ({ ...one, time: one.end - one.start + 1 })); };
  });

  const apart = await p.evaluate(() => { announce(LONG, 3000); toastGain("stick", 1); toastGain("stick", 1); toastGain("kohle", 1); toast("Hier ist kein Platz."); const all = ["tell", "note", "gain"].map(lineOf); let kept = 0; for (let i = 0; i < 200; i++) { if (i % 10 === 0) toastGain("pebble", 1); update(); if (lineOf("tell") === LONG) kept++; } const out = { all, kept }; bot.steps(200); out.after = ["tell", "note", "gain"].map(lineOf); return out; });
  L.ok("Hinweis, Antwort und Beute stehen untereinander", apart.all.join("|") === [await p.evaluate(() => LONG), "Hier ist kein Platz.", "+2 Stock, +1 Kohle"].join("|"), apart);
  L.ok("Beute verdrängt keinen Hinweis, und am Ende ist alles weg", apart.kept === 200 && apart.after.every(text => text === null), apart);

  const queue = await p.evaluate(() => { hushMessages(); announce("Erstens: Hier steht ein ganzer Satz."); announce("Zweitens: Hier steht noch einer."); announce(LONG); announce(LONG); return { seen: watch(1400), need: readTime(LONG) }; });
  L.ok("Hinweise warten aufeinander, jeder nur einmal und lange genug", queue.seen.length === 3 && queue.seen[0].text.startsWith("Erstens") && queue.seen[1].text.startsWith("Zweitens") && queue.seen.every(one => one.time >= 28 + one.text.length * 3), queue);
  const urgent = await p.evaluate(() => { hushMessages(); announce(LONG); bot.steps(20); announce("Lauf!", 1000, { now: true }); const first = lineOf("tell"); return { first, seen: watch(900).map(one => one.text) }; });
  L.ok("Dringendes drängelt sich vor, das Unterbrochene kommt danach wieder", urgent.first === "Lauf!" && urgent.seen.length === 2 && urgent.seen[1].startsWith("Du bist laut"), urgent);

  const windowed = await p.evaluate(() => {
    hushMessages(); const out = {}; announce(LONG); announce("Das hat Zeit."); bot.steps(20); openBook("hilfe"); out.gone = lineOf("tell"); out.quiet = watch(300).length; announce("Dein Magen krampft."); out.fresh = lineOf("tell"); bot.steps(300); closePanel(); out.back = watch(900).map(one => one.text);
    announce(LONG); bot.steps(readTime(LONG) + 2); openBook("hilfe"); closePanel(); out.read = watch(300).length; return out;
  });
  L.ok("Offene Fenster bleiben frei, danach geht es weiter", windowed.gone === null && windowed.quiet === 0 && windowed.fresh === "Dein Magen krampft." && windowed.back.length === 2 && windowed.back[0].startsWith("Du bist laut") && windowed.back[1] === "Das hat Zeit." && windowed.read === 0, windowed);

  const reset = await p.evaluate(() => {
    const out = {}; hushMessages(); announce(LONG); announce("Unwichtig nach dem Tod."); announce("Das blaue Licht zeigt dir den Weg.", 3000, { keep: true }); vitals.safe = 0; die("Test"); out.dead = unread.map(one => one.text); $("wake").click(); bot.peace();
    announce("Aus der alten Welt."); toast("Alt."); startWorld(); closePanel(); out.fresh = [...unread, ...Object.values(shown).filter(Boolean)].map(one => one.text).filter(text => /alten Welt|Alt\./.test(text)); writeSave(); announce("Vor dem Laden."); load(); out.load = [...unread, ...Object.values(shown).filter(Boolean)].filter(one => one.text === "Vor dem Laden.").length; return out;
  });
  L.ok("Nach dem Tod bleibt nur, was wichtig ist. Neue Welt und Laden fangen leer an", reset.dead.join() === "Das blaue Licht zeigt dir den Weg." && !reset.fresh.length && !reset.load, reset);
  L.ok("Keine Fehler", !errs.length, errs.slice(0, 3));
  await b.close();

  { // „Neu im Baumenü" sammelt, und wer das Baumenü öffnet, braucht die Meldung nicht mehr
    const { b, p, errs } = await L.open({ ...L.iphone });
    const news = await p.evaluate(() => {
      startWorld(); closePanel(); bot.peace(); updateStory = updateGrusel = () => {}; trader.next = 1e9; hushMessages(); known = new Set(); const out = {}, names = () => unread.filter(one => one.news).map(one => one.text);
      announce("Etwas anderes, das gerade gelesen wird."); give("stick", 6); checkNews(); out.first = names(); give("pebble", 6); give("lindrelholz", 12); checkNews(); out.both = names(); out.dot = $("build").classList.contains("news"); openCraft(); out.opened = names(); out.off = !$("build").classList.contains("news"); closePanel(); return out;
    });
    L.ok("Neues im Baumenü wird gesammelt und verschwindet beim Öffnen", news.first.length === 1 && news.first[0].includes("Zweigbeißer") && news.both.length === 1 && news.both[0].includes("Zweigbeißer") && news.both[0].includes("Werkbank") && news.dot && !news.opened.length && news.off && !errs.length, news);
    await b.close();
  }

  for (const [width, height] of [[320, 568], [375, 667], [568, 320], [844, 390]]) {
    const { b, p } = await L.open({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    const fit = await p.evaluate(() => {
      startWorld(); closePanel(); bot.give({ dornstecher: 1 }); hinted.add("fight"); showSword(); bot.steps(10); hushMessages(); announce("Du bist laut. Die Kreise zeigen, wie weit man dich hört. Mach Pausen, sonst kommt jemand nachsehen."); toast("Dafür brauchst du eine Spitzhacke, zum Beispiel: Kieselpicke", 4000); toastGain("stick", 2); toastGain("kohle", 1); toastGain("lindrelholz", 3); draw();
      const boxes = ["tell", "note", "gain"].map(id => $(id).getBoundingClientRect()), others = [...document.querySelectorAll("button, #hotbar, #vitals")].map(e => [e.id || e.className, e.getBoundingClientRect()]).filter(([, r]) => r.width > 0 && r.height > 0), hits = [];
      for (const [name, r] of others) for (const box of boxes) if (box.left < r.right - 1 && box.right > r.left + 1 && box.top < r.bottom - 1 && box.bottom > r.top + 1) hits.push(name);
      return { hits, inside: boxes.every(r => r.width > 20 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight), apart: boxes[0].bottom <= boxes[1].top && boxes[1].bottom <= boxes[2].top };
    });
    L.ok(`${width}×${height}: alle drei Zeilen passen und verdecken keine Taste`, fit.inside && fit.apart && !fit.hits.length, fit);
    await b.close();
  }
  L.end();
})();
