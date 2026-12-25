// Eigene Figur: Fenster zu Beginn, alle Varianten, Rüstung, Speichern
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone });
  await p.evaluate(() => { startWorld(); askFigure(); });
  L.ok("Neue Welt fragt: Wer bist du?", await p.textContent("#figureTitle") === "Wer bist du?" && await p.isVisible("#figureView"));
  await p.tap('[aria-label="Haare weiter"]'); await p.tap('[aria-label="Haare weiter"]'); await p.tap('[aria-label="Farbe zurück"]'); await p.tap('[aria-label="Sachen weiter"]');
  const chosen = await p.evaluate(() => ({ ...look, text: $("looks").textContent, color: heroColors.h }));
  L.ok("Pfeile wechseln Haare, Farbe und Kleidung", chosen.hair === 2 && chosen.hairTone === 8 && chosen.coat === 1 && /Zopf/.test(chosen.text) && /Tinte/.test(chosen.text) && /Mantel/.test(chosen.text) && chosen.color === "#3c4c84", chosen);
  const spins = await p.evaluate(async () => { const seen = new Set(), view = $("figureView"); for (let n = 0; n < 5; n++) { clock += 130; draw(); seen.add(view.toDataURL()); } return seen.size; }); L.ok("Vorschau dreht sich", spins > 3, spins);
  await p.tap("#figureRandom"); await p.tap("#figure .close");
  const kept = await p.evaluate(() => { const before = JSON.stringify(look), image = images.downStand.toDataURL(); writeSave(); setLook(); const plain = images.downStand.toDataURL(); load(); return { same: JSON.stringify(look) === before && images.downStand.toDataURL() === image, plain: plain !== image || before === JSON.stringify(freshLook()) }; });
  L.ok("Aussehen übersteht das Speichern", kept.same && kept.plain, kept);
  const all = await p.evaluate(() => { // jede Auswahl ergibt in jeder Ansicht ein anderes, vollständiges Bild
    const problems = [], shot = () => ["downStand", "upStand", "sideStand", "sideWalk"].map(id => images[id].toDataURL()).join();
    for (const [key, list] of Object.entries(LOOKS)) { const seen = new Set(); for (let n = 0; n < list.length; n++) { setLook({ [key]: n }); seen.add(shot()); } if (seen.size !== list.length) problems.push(key + " " + seen.size); }
    for (let hair = 0; hair < LOOKS.hair.length; hair++) for (let coat = 0; coat < LOOKS.coat.length; coat++) { setLook({ hair, coat }); for (const id of Object.keys(HERO_ART)) for (const worn of [{}, { head: "helmaurit", chest: "panzeraurit", feet: "stiefelaurit" }]) { const rows = heroRows(id, worn), colors = wornColors(worn); if (rows.length !== 16 || rows.some(row => row.length !== 16 || row.some(letter => letter !== "." && !colors[letter]))) problems.push([hair, coat, id].join()); } }
    setLook({ hair: 5 }); const bare = shot(); vitals.worn.head = "helmgreyeisen"; dressHero(); if (shot() === bare) problems.push("Helm"); vitals.worn.head = null; dressHero();
    setLook({ hair: 99, skin: -1, foo: 3 }); if (look.hair !== 99 % LOOKS.hair.length || look.skin !== LOOKS.skin.length - 1 || "foo" in look) problems.push("falsche Werte");
    return problems;
  });
  L.ok("Alle Varianten ergeben gültige Bilder, auch mit Rüstung", !all.length, all);
  const wide = { rows: 0, bad: [] }; for (const [width, height] of [[390, 664], [320, 568], [844, 390], [568, 320]]) { await p.setViewportSize({ width, height }); await p.waitForTimeout(60); const one = await p.evaluate(() => { openPanel("figure"); const bad = new Set(), rows = [...document.querySelectorAll(".look")]; rows.forEach((_, r) => { for (let i = 0; i < 9; i++) { for (const span of document.querySelectorAll(".look span")) if (span.scrollWidth > span.clientWidth + 1 || !span.clientWidth) bad.add(`${span.textContent}: ${span.scrollWidth} von ${span.clientWidth}`); const buttons = document.querySelectorAll(".look")[r].querySelectorAll("button"); buttons[buttons.length - 1].click(); } }); closePanel(); return { rows: rows.length, bad: [...bad] }; }); wide.rows = one.rows; wide.bad.push(...one.bad.map(text => `${width}: ${text}`)); }
  await p.setViewportSize({ width: 390, height: 664 });
  L.ok("Alle Wörter passen in ihre Schilder", wide.rows === 7 && !wide.bad.length, wide);
  const ghost = await p.evaluate(() => { setLook({ hair: 1 }); const a = ghostLook(vitals.worn).downStand.toDataURL(); setLook({ hair: 3 }); return a !== ghostLook(vitals.worn).downStand.toDataURL(); }); L.ok("Das alte Ich sieht aus wie du", ghost);
  await p.tap("#bag"); await p.tap("#figureOpen"); L.ok("Im Inventar änderbar", await p.textContent("#figureTitle") === "Deine Figur"); await p.tap("#figure .close");
  const old = await p.evaluate(() => { writeSave(); const data = JSON.parse(localStorage.getItem(SAVE_KEY)); for (const key of ["look", "animals", "bed", "casts"]) delete data[key]; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); const ok = load(); return { ok, look: JSON.stringify(look) === JSON.stringify(freshLook()), animals: animals.length, panel }; });
  L.ok("Alter Spielstand bekommt Tiere und das alte Aussehen", old.ok && old.look && old.animals === 8 && old.panel === null, old);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3));
  await b.close(); L.end();
})();
