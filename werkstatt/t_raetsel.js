// Rätsel: Verteilung, jede Sorte lösen, falsche Schritte, Morse-Hinweise aus Tafeln und Laternen, Speichern
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open(L.iphone);
  await p.evaluate(() => {
    newWorld(4711); furnish(); for (const key of ["fight", "raetsel", "noise", "mind", "hunger", "hoehle"]) hinted.add(key);
    window.all = (r = 12) => { const list = []; for (let fy = -r; fy <= r; fy++) for (let fx = -r; fx <= r; fx++) { const ruin = ruinField(fx, fy); if (ruin) list.push(ruin); } return list; };
    window.stand = (x, y, dir = "down") => { hero.x = x * 16; hero.y = y * 16; hero.dir = dir; vitals.px = vitals.py = 0; };
    window.quiet = ruin => { for (const [x, y] of ruin.nests) nestRest.set(x + "," + y, clock + 1e6); clearFoes(); };
    window.enter = (type, test = () => true) => { const ruin = all(16).find(one => puzzleOf(one)?.type === type && !isSolved(one) && test(one, puzzleOf(one))); quiet(ruin); vitals.dead = 0; vitals.life = 6; vitals.safe = 1e9; drops = []; const puzzle = puzzleOf(ruin); stand(...stepOff(...puzzle.chest)); play = { id: null }; bot.steps(2); return { ruin, puzzle }; };
    window.openIt = puzzle => { const [x, y] = puzzle.chest; drops = []; usableAt(x, y).use(); return { kinds: drops.length, taken: taken.has(x + "," + y), text: bot.words() }; };
  });
  const plan = await p.evaluate(() => {
    const out = { ruins: 0, puzzles: 0, types: {}, bad: [], guards: 0, same: true };
    for (const ruin of all()) {
      const puzzle = puzzleOf(ruin); if (ruin.guard) { if (puzzle) out.guards++; continue; } out.ruins++; if (!puzzle) continue; out.puzzles++; out.types[puzzle.type] = (out.types[puzzle.type] ?? 0) + 1;
      const seen = new Set(), list = [], add = (x, y) => { const key = x + "," + y; if (x < ruin.left - 1 || y < ruin.top - 1 || x > ruin.right + 1 || y > ruin.bottom + 1 || seen.has(key)) return; const edge = x < ruin.left || y < ruin.top || x > ruin.right || y > ruin.bottom; if (!edge && isSolid(x, y)) return; seen.add(key); list.push([x, y]); };
      add(ruin.left - 1, ruin.top - 1); for (const [x, y] of list) for (const [dx, dy] of NEXT) add(x + dx, y + dy); const touch = ([x, y]) => NEXT.some(([dx, dy]) => seen.has(x + dx + "," + (y + dy)));
      for (const spot of [puzzle.chest, ...(puzzle.levers ?? []), puzzle.sign, puzzle.stone, ...(puzzle.chains ?? [])]) if (spot && !touch(spot)) out.bad.push([ruin.id, ruin.plan.name, puzzle.type, ...spot]);
      for (const spot of puzzle.plates ?? []) if (!seen.has(spot.join())) out.bad.push([ruin.id, ruin.plan.name, "Platte", ...spot]); const mouth = mouthOf(ruin); if (mouth && tileAt(...mouth).part === "stufen" && !seen.has(mouth.join())) out.bad.push([ruin.id, "Treppe"]);
      ruin.plan.rows.forEach((row, j) => [...row].forEach((letter, i) => { const x = ruin.left + i, y = ruin.top + j; if ("CKsbf".includes(letter) && !touch([x, y])) { const free = NEXT.some(([dx, dy]) => !"#%=FT".includes(ruin.plan.rows[j + dy]?.[i + dx] ?? "#") && !RUIN_PARTS[ruin.plan.rows[j + dy]?.[i + dx]]?.solid && puzzle.parts.has(i + dx + "," + (j + dy))); if (free) out.bad.push([ruin.id, letter + " zugestellt", i, j]); } }));
      const before = JSON.stringify({ ...puzzle, parts: [...puzzle.parts] }); ruin.puzzle = undefined; if (JSON.stringify({ ...puzzleOf(ruin), parts: [...puzzleOf(ruin).parts] }) !== before) out.same = false;
    } return out;
  });
  L.ok("Etwa jede vierte Ruine hat ein Rätsel, alle vier Arten kommen vor", plan.puzzles / plan.ruins > 0.15 && plan.puzzles / plan.ruins < 0.32 && Object.values(plan.types).length === 4 && Object.values(plan.types).every(n => n > 8) && !plan.guards, plan);
  L.ok("Alles ist erreichbar und versperrt nichts, die Rätsel bleiben immer gleich", !plan.bad.length && plan.same, plan.bad.slice(0, 8));
  const lever = await p.evaluate(() => {
    const { ruin, puzzle } = enter("hebel"), out = {}; out.shut = openIt(puzzle); draw(); usableAt(...puzzle.sign).use(); out.plan = panel === "ask" && !!document.querySelector("#ask .slab"); closePanel();
    puzzle.levers.forEach(([x, y], i) => { if (!puzzle.code[i]) return; stand(...stepOff(x, y)); usableAt(x, y).use(); }); draw(); out.done = solved.has(ruin.id); usableAt(...puzzle.levers[0]).use(); out.stuck = bot.words().includes("fest"); out.order = puzzle.levers.every(([x], i, list) => !i || x > list[i - 1][0]); out.open = openIt(puzzle); draw(); return out;
  });
  L.ok("Hebel: die Truhe ist zu, die Tafel verrät die Stellung, dann ist sie offen", lever.shut.kinds === 0 && !lever.shut.taken && lever.shut.text.includes("Hebeln") && lever.plan && lever.done && lever.stuck && lever.order && lever.open.kinds >= 5 && lever.open.taken, lever);
  const plates = await p.evaluate(() => {
    const { ruin, puzzle } = enter("platten", ruin => ruin.nests.length), out = { shown: [] }; for (let i = 0; i < 600; i++) { bot.steps(1); const on = puzzle.plates.findIndex(([x, y]) => plateLook(x, y) & 1); if (on >= 0 && out.last !== on) out.shown.push(on); out.last = on; } out.code = puzzle.code.join(""); out.shown = out.shown.join("");
    const away = () => { stand(...stepOff(...puzzle.chest)); bot.steps(4); }, step = i => { stand(...puzzle.plates[i]); hero.y -= 5; bot.steps(6); };
    away(); const wrong = [0, 1, 2, 3].find(i => i !== puzzle.code[0]); step(wrong); away(); out.free = foes.length; step(puzzle.code[0]); out.first = play.step; away(); const bad = [0, 1, 2, 3].find(i => i !== puzzle.code[1] && i !== puzzle.code[0]); step(bad); out.punish = foes.length; out.reset = play.step; clearFoes(); quiet(ruin); away();
    for (const i of puzzle.code) { step(i); draw(); away(); } out.done = solved.has(ruin.id); out.open = openIt(puzzle); return out;
  });
  L.ok("Platten: sie leuchten in der richtigen Reihenfolge vor", plates.shown.includes(plates.code) && plates.shown.length >= plates.code.length * 2 - 1, plates); L.ok("Platten: falscher Schritt weckt jemanden, richtige Reihenfolge öffnet", plates.free === 0 && plates.first === 1 && plates.punish === 1 && plates.reset === 0 && plates.done && plates.open.kinds >= 5, plates);
  const weight = await p.evaluate(() => {
    const { ruin, puzzle } = enter("gewichte", (one, puzzle) => !puzzle.chains && puzzle.plates.length === 2), out = {}, [a, c] = puzzle.plates; bot.give({ lindrelholz: 5 }); stand(...a); hero.y -= 5; bot.steps(3); out.one = loaded(...a) === 1 && loaded(...c) === 0 && !solved.has(ruin.id); stand(...stepOff(...c)); bot.steps(2); hero.dir = "down"; out.built = buildPart("wand", ...c); out.wall = loaded(...c); draw(); stand(...a); hero.y -= 5; bot.steps(3); out.done = solved.has(ruin.id);
    const old = enter("gewichte", (one, puzzle) => !!puzzle.chains); if (old.ruin) { const { puzzle: q } = old; stand(...stepOff(...q.chains[0])); usableAt(...q.chains[0]).use(); out.chain = loaded(...q.plates[0]); draw(); bot.steps(280); out.slack = loaded(...q.plates[0]); usableAt(...q.chains[0]).use(); stand(...q.plates[1]); hero.y -= 5; bot.steps(3); out.old = solved.has(old.ruin.id); } return out;
  });
  L.ok("Gewichte: eine Wand auf die eine Platte, du auf die andere", weight.one && weight.built && weight.wall === 1 && weight.done, weight); L.ok("Kammer der Waagen: der Hebel hält die Platte nur kurz", weight.chain === 1 && weight.slack === 0 && weight.old, weight);
  await p.evaluate(() => { window.asked = enter("klopfstein"); usableAt(...asked.puzzle.stone).use(); }); await p.waitForTimeout(120);
  const finger = await L.touch(p), box = await p.evaluate(() => { const r = document.querySelector("#ask .knock").getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2, asked.puzzle.rhythm]; });
  const knock = async rhythm => { for (const beat of rhythm) { await finger.down(1, box[0], box[1]); await p.waitForTimeout(beat === "·" ? 60 : 380); await finger.up(1); await p.waitForTimeout(110); } };
  await knock("····"); await p.waitForTimeout(80); const wrong = await p.evaluate(() => ({ still: panel === "ask" && !!stone, text: stone?.text.textContent, done: solved.has(asked.ruin.id) }));
  await p.waitForTimeout(800); for (let n = 0; n < 3 && await p.evaluate(() => panel === "ask"); n++) { await knock(box[2]); await p.waitForTimeout(900); } const right = await p.evaluate(() => ({ closed: panel === null, done: solved.has(asked.ruin.id), clue: clues.has(asked.puzzle.rhythm), open: openIt(asked.puzzle) }));
  L.ok("Klopfstein: mit echten Fingern, falscher Takt zählt nicht", wrong.still && wrong.text.includes("Nicht ganz") && !wrong.done, [wrong, box]); L.ok("Klopfstein: richtiger Takt öffnet und bleibt im Gedächtnis", right.closed && right.done && right.clue && right.open.kinds >= 5, [right, box]);
  const light = await p.evaluate(() => {
    const read = (test, rhythm) => { let on = false, since = 0, text = ""; const from = clock; for (let i = 0; i < 900; i++) { clock = from + i; const lit = test(); if (lit !== on) { if (!lit) text += i - since < 18 ? "·" : "–"; else if (i - since > 60 && text) text += " "; since = i; on = lit; } } clock = from; return text.split(" ").includes(rhythm); };
    let signs = 0, plain = 0, right = 0; for (let y = 0; y < 60; y++) for (let x = 0; x < 20; x++) { const sign = lanternSign(x, y); if (!sign) { plain++; continue; } signs++; if (signs < 12 && read(() => lanternLit(x, y), sign)) right++; }
    const { puzzle } = enter("klopfstein"); return { share: signs / (signs + plain), right, stone: read(() => !!stoneLit(...puzzle.stone), puzzle.rhythm) };
  });
  L.ok("Laternen und Klopfsteine blinken einen lesbaren Takt", light.share > 0.25 && light.share < 0.45 && light.right === 11 && light.stone, light);
  const tablet = await p.evaluate(() => { clues.clear(); found.clear(); let spot; for (const ruin of all(16)) { ruin.plan.rows.forEach((row, y) => [...row].forEach((letter, x) => { if (letter === "i" && !ruin.guard) spot ??= [ruin.left + x, ruin.top + y]; })); } stand(...stepOff(...spot)); usableAt(...spot).use(); const out = { open: panel, clue: [...clues].join() }; closePanel(); openBook("kampf"); out.book = $("bookText").textContent.includes("fremder Takt"); closePanel(); found.add([...clues][0]); openBook("kampf"); out.gone = !$("bookText").textContent.includes("fremder Takt"); closePanel(); return out; });
  L.ok("Steintafel zeigt einen geheimen Takt, er steht danach im Buch", tablet.open === "ask" && ["·––·", "––··", "–···", "·–··"].includes(tablet.clue) && tablet.book && tablet.gone, tablet);
  const store = await p.evaluate(() => { const { ruin, puzzle } = enter("hebel"); clues.add("–···"); const [x, y] = puzzle.levers[puzzle.code.indexOf(1)]; if (puzzle.code.filter(Boolean).length > 1) usableAt(x, y).use(); else pulled.add("1,1"); const before = [solved.size, pulled.size, clues.size].join(); writeSave(); load(); const after = [solved.size, pulled.size, clues.size].join(); startWorld(); closePanel(); return { before, after, fresh: solved.size + pulled.size + clues.size }; });
  L.ok("Gelöstes, Hebel und Hinweise werden gespeichert, eine neue Welt beginnt leer", store.before === store.after && store.fresh === 0, store);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
