// Grusel: Verstand, Lärm, Gewitter, Verfolger, Schreckmomente
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open({ ...L.iphone, monsters: true });
  const spot = await p.evaluate(() => { // ein dunkler Platz im Wald, auf dem sonst nichts passiert
    newWorld(4711); animals = []; hinted = new Set(["wall", "fight", "eat", "plant", "roof"]); known = new Set([...buildables, ...RECIPES].map(recipeKey)); updateNests = updateWild = updateSiege = () => {}; clearFoes(); slots.fill(null);
    window.quiet = () => { calmHorror(); clearFoes(); vitals = { ...freshVitals(), hunger: 90 }; horror = freshHorror(); for (const key of ["nextStalk", "nextStorm", "nextScare", "nextDoll", "nextVisitor"]) horror[key] = 1e12; horror.knockIn = 1e12; nextMurmur = nextShade = nextPhantom = 0; showDread(); draw(); };
    window.run = (n, until) => { for (let i = 0; i < n; i++) { if (i % 10 === 0) draw(); update(); if (until?.()) return i + 1; } draw(); return until ? -1 : n; };
    clock = 60 * 60 * 5; const s = bot.plaza(7); quiet(); return s;
  });

  // Verstand
  const mind = await p.evaluate(([x, y]) => {
    const out = {}; vitals.mind = 80; run(1200); out.dark = 80 - vitals.mind;
    bot.give({ fackel: 2 }); selected = 0; run(20); vitals.mind = 80; run(1200); out.torch = vitals.mind - 80; selected = 1;
    setThing(x + 1, y, { id: "fackel" }); run(20); vitals.mind = 50; run(1200); out.placed = vitals.mind - 50; placed.delete(`${x + 1},${y}`); refreshTile(x + 1, y); run(10);
    vitals.mind = 50; slots.fill(null); bot.give({ tee: 1 }); out.tea = useSlot(0) !== false && vitals.mind === 95; vitals.mind = 40; const dog = addBeast("hund", hero.x + 30, hero.y + 8, { tame: true }); petDog(dog); petDog(dog); out.dog = Math.round(vitals.mind); animals = [];
    clock = 100; vitals.mind = 80; run(600); out.start = vitals.mind; clock = 60 * 60 * 5; return out;
  }, spot);
  L.ok("Im Dunkeln sinkt der Verstand langsam", mind.dark > 3 && mind.dark < 8, mind);
  L.ok("Fackel in der Hand hält ihn, ein Licht am Boden hebt ihn", Math.abs(mind.torch) < 0.5 && mind.placed > 25, mind);
  L.ok("Tee und Hund beruhigen, am Anfang ist Ruhe", mind.tea && mind.dog === 55 && mind.start === 80, mind);
  const voices = await p.evaluate(() => {
    quiet(); const seen = { words: 0, shades: 0, lit: 0, phantoms: 0, foes: 0 }; hero.dir = "down";
    for (const [value, time] of [[95, 1500], [60, 2400], [35, 3600], [10, 4200]]) { vitals.mind = value; run(time, () => { vitals.mind = value; vitals.hunger = 90; vitals.life = 12; vitals.safe = 1e12; seen.words = Math.max(seen.words, murmurs.length); if (value === 95) seen.early = murmurs.length + shades.length; if (value > 45) seen.middle = Math.max(seen.middle ?? 0, shades.length); for (const s of shades) { seen.shades++; if (!s.gone && lightAt(s.x, s.y) > 0.3) seen.lit++; } if (foes.some(foe => foe.phantom)) seen.phantoms++; if (foes.some(foe => !foe.phantom)) seen.foes++; return false; }); }
    seen.dread = +$("dread").style.opacity; return seen;
  });
  L.ok("Stimmen und Schatten erst bei niedrigem Verstand", voices.early === 0 && voices.words > 0 && voices.middle === 0 && voices.shades > 100 && voices.lit === 0 && voices.dread > 0.6, voices);
  L.ok("Ganz unten kommen Trugbilder", voices.phantoms > 200 && voices.foes === 0, voices);
  const phantom = await p.evaluate(() => {
    quiet(); vitals.mind = 40; let foe = null; for (let n = 0; n < 40 && !foe; n++) foe = addPhantom(); foe.x = hero.x + 20; foe.y = hero.y + 11; const life = vitals.life; drops = [];
    hitHero(foe, 4); const hit = { life: life - vitals.life, mind: vitals.mind, gone: foe.gone }; const two = spawnFoe("wurzling", hero.x + 20, hero.y + 11, { state: "chase" }); two.phantom = true; hurtFoe(two, 3, 1, 0, { type: "slash" }); return { ...hit, two: two.gone, drops: drops.length };
  });
  L.ok("Trugbilder kosten Verstand statt Leben und lösen sich auf", phantom.life === 0 && phantom.mind === 32 && phantom.gone && phantom.two && phantom.drops === 0, phantom);
  const lost = await p.evaluate(() => { quiet(); vitals.mind = 0; const n = run(1200, () => { vitals.mind = 0; return vitals.life < 11; }); vitals.life = 2; run(1300, () => { vitals.mind = 0; vitals.hunger = 90; return false; }); return { n, life: vitals.life, dead: vitals.dead }; });
  L.ok("Ohne Verstand verliert man Leben, aber stirbt nicht daran", lost.n > 0 && lost.life >= 2 && !lost.dead, lost);

  // Lärm
  const noise = await p.evaluate(() => {
    quiet(); const out = {}; horror.nextVisitor = clock + 600; for (let i = 0; i < 40; i++) makeNoise(7); out.early = foes.length; out.rings = rings.filter(r => r.noise).length;
    horror.nextVisitor = 0; racket = 0; let n = 0; while (!foes.length && n < 200) { makeNoise(7); n++; } out.strikes = n; const foe = foes[0]; out.far = foe ? Math.round(heroFrom(foe)) : 0; out.off = foe ? offScreen(foe.x, foe.y) : null; out.type = foe?.type; for (let i = 0; i < 60; i++) makeNoise(7); out.once = foes.length;
    clearFoes(); racket = 100; run(60 * 60); out.fades = racket; return out;
  });
  L.ok("Lärm lockt jemanden an, der außerhalb des Bildes startet", noise.early === 0 && noise.strikes > 25 && noise.strikes < 45 && noise.off && noise.far > 150 && noise.once <= 2, noise);
  L.ok("Der Lärm legt sich wieder", noise.fades < 40 && noise.rings > 0, noise);

  // Gewitter
  const rain = await p.evaluate(([x, y]) => {
    quiet(); hero.x = x * 16; hero.y = y * 16; slots.fill(null); bot.give({ fackel: 2 }); selected = 0; run(10); const out = { lit: heldLight() }; startStorm(60 * 60 * 2); run(300); out.after = heldLight(); out.rain = rainNow(); const left = torchLeft; run(200); out.kept = torchLeft === left;
    slots[1] = { id: "laterne", count: 1, fuel: 9999 }; selected = 1; out.lamp = heldLight(); selected = 0; storm.count = 5; let watchers = 0; for (let i = 0; i < 8; i++) { strikeSky(); watchers += storm.watchers.length; if (i === 0) out.flash = [flashNow(), nightNow()]; } out.watchers = watchers; out.near = Math.min(...storm.watchers.map(w => heroFrom(w)), 999);
    storm.end = clock; run(30); out.over = storm; run(10); out.again = heldLight(); return out;
  }, spot);
  L.ok("Regen löscht die Fackel in der Hand, die Laterne nicht", rain.lit === "torch" && rain.after === null && rain.kept && rain.lamp === "lamp" && rain.again === "torch", rain);
  L.ok("Im Blitz stehen Gestalten", rain.watchers > 6 && rain.near > 35 && rain.flash[0] === 1 && rain.flash[1] < 0.4 && rain.over === null, rain);
  const bolted = await p.evaluate(() => {
    quiet(); const wood = bot.find((t, x, y) => t.kind === "lindrel" && !blocked(x * 16, (y + 5) * 16), 60); hero.x = wood[0] * 16; hero.y = (wood[1] + 5) * 16; startStorm(9999); draw(); const tree = lightningTree(), before = felled.size; drops = []; horror.grudge = 0; racket = 0;
    strikeTree(...tree); const out = { tree, felled: felled.size - before, coal: drops.filter(d => d.id === "kohle").reduce((n, d) => n + d.count, 0), grudge: horror.grudge, racket }; run(120); out.bolt = bolt; return out;
  });
  L.ok("Ein Blitz fällt einen Baum und hinterlässt Kohle", bolted.felled === 1 && bolted.coal >= 2 && bolted.grudge === 0 && bolted.racket === 0 && bolted.bolt === null, bolted);

  // Der Verfolger
  const stalk = await p.evaluate(([x, y]) => {
    quiet(); hero.x = x * 16; hero.y = y * 16; hero.dir = "up"; slots.fill(null); selected = 0; draw(); const out = {}, put = (dx, dy, mode = "hunt") => { stalker = { x: hero.x + 8 + dx, y: hero.y + 11 + dy, mode, t: 60, alpha: 1, step: 0, lit: 0, dir: 1 }; };
    put(0, -100); run(120); out.seen = Math.round(heroFrom(stalker)); hero.dir = "down"; run(60); out.away = Math.round(heroFrom(stalker)); hero.dir = "up"; run(120); out.frozen = Math.round(heroFrom(stalker)) === out.away;
    hero.dir = "down"; const life = vitals.life, n = run(600, () => !stalker); out.caught = { n, life: life - vitals.life, mind: Math.round(vitals.mind), face: face?.kind }; run(10); out.shown = !$("face").hidden; run(400); out.hidden = $("face").hidden; out.next = horror.nextStalk > clock + 3000;
    quiet(); hero.dir = "down"; bot.give({ fackel: 1 }); run(10); put(0, -150); run(500); out.torch = Math.round(heroFrom(stalker)); out.safe = vitals.life; run(400); out.left = stalker === null || stalker.mode === "leave"; slots.fill(null);
    quiet(); put(0, -90, "watch"); const w = run(900, () => !stalker); out.watch = w; put(40, 0, "watch"); run(4); out.flees = stalker.mode;
    return out;
  }, spot);
  L.ok("Der Verfolger kommt nur, wenn man wegsieht", stalk.seen === 100 && stalk.away < 40 && stalk.frozen, stalk);
  L.ok("Erwischt er dich, tut es weh und er verschwindet", stalk.caught.n > 0 && stalk.caught.life === 4 && stalk.caught.mind < 70 && stalk.caught.face === "pflanzer" && stalk.shown && stalk.hidden && stalk.next, stalk);
  L.ok("Ins Licht folgt er nicht", stalk.torch > 60 && stalk.safe === 12 && stalk.left, stalk);
  L.ok("Am Anfang sieht er nur zu", stalk.watch > 600 && stalk.flees === "leave", stalk);
  const summon = await p.evaluate(() => { quiet(); const out = { modes: [] }; for (let i = 0; i < 4; i++) { horror.nextStalk = clock; run(3, () => stalker); out.modes.push(stalker?.mode); out["far" + i] = stalker && Math.round(heroFrom(stalker)); stalker = null; } defeated.add(6); horror.nextStalk = clock; run(30); out.after = stalker; defeated.delete(6); return out; });
  L.ok("Erst beobachtet er zweimal, dann jagt er. Ist der Pflanzer tot, kommt er nie wieder", summon.modes.join() === "watch,watch,hunt,hunt" && summon.after === null, summon);

  // Schreckmomente
  const scares = await p.evaluate(() => {
    const out = {}; for (const name of Object.keys(SCARES)) { quiet(); vitals.mind = 40; for (let i = 0; i < 3; i++) { SCARES[name](); run(90); if (name === "behind") { hero.dir = { up: "down", down: "left", left: "right", right: "up" }[hero.dir]; run(5); } } out[name] = Math.round(vitals.mind); }
    quiet(); SCARES.dark(); draw(); out.black = lightAt(hero.x, hero.y); run(200); out.back = blackout; quiet(); horror.nextScare = clock; run(5); out.planned = horror.nextScare > clock + 60 * 20;
    settings.schreck = false; quiet(); vitals.mind = 20; showFace("frau"); draw(); out.off = $("face").hidden && !face; settings.schreck = true; return out;
  });
  L.ok("Alle Schreckmomente laufen", ["crows", "dark", "tree", "behind", "steps", "face"].every(name => scares[name] <= 40) && scares.black === 0 && scares.back === 0 && scares.planned, scares);
  L.ok("Schreckmomente aus: kein Gesicht", scares.off, scares);
  const hand = await p.evaluate(() => { quiet(); let n = 0; const life = vitals.life; for (let i = 0; i < 300; i++) { vitals.safe = 0; vitals.life = 12; chestHand(3, 3); if (horror.hand) { n++; horror.hand = null; } } return n; });
  L.ok("Selten greift eine Hand aus der Truhe", hand > 8 && hand < 60, hand);

  // Speichern
  const kept = await p.evaluate(([x, y]) => {
    quiet(); hero.x = x * 16; hero.y = y * 16; Object.assign(horror, { stalks: 5, grudge: 9, nextStalk: clock + 777, hand: { x: 1, y: 1, at: 1 } }); horror.dolls = [{ x: 3, y: 4, turn: 1, smile: true, next: 5, inside: false }]; vitals.mind = 33; startStorm(); writeSave(); load();
    const out = { stalks: horror.stalks, grudge: horror.grudge, doll: horror.dolls[0]?.x, mind: vitals.mind, next: horror.nextStalk - clock, storm, hand: horror.hand };
    const data = JSON.parse(localStorage.getItem(SAVE_KEY)); delete data.horror; delete data.walkers; delete data.vitals.mind; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); load(); out.old = [vitals.mind, horror.stalks, horror.nextStalk > clock]; run(60); return out;
  }, spot);
  L.ok("Wird gespeichert, alte Spielstände laden weiter", kept.stalks === 5 && kept.grudge === 9 && kept.doll === 3 && kept.mind === 33 && kept.next === 777 && !kept.storm && !kept.hand && kept.old.join() === "100,0,true", kept);
  const death = await p.evaluate(() => { vitals.mind = 10; showDread(); stalker = { x: 0, y: 0, mode: "hunt", t: 0, alpha: 1, step: 0, lit: 0, dir: 1 }; vitals.life = 1; vitals.safe = 0; hurtHero(5, 0, 0); run(20); const dead = stalker; respawn(); return { dead, mind: vitals.mind, dread: $("dread").style.opacity }; });
  L.ok("Nach dem Tod ist der Kopf wieder klarer", death.dead === null && death.mind === 70 && +death.dread === 0, death);
  L.ok("ohne Fehler", !errs.length, errs.slice(0, 3));
  await b.close(); L.end();
})();
