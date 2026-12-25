// Karte: Aufdecken beim Laufen, Malen, Zeichen, Ziehen, Vergrößern, eigenes Ziel, Speichern
const L = require("./lib");
(async () => {
  const { b, p, errs } = await L.open(L.iphone);
  await p.evaluate(() => {
    startWorld(); newWorld(4711); hinted.add("fight"); window.go = (x, y) => { hero.x = x * 16; hero.y = y * 16; settle(); };
    window.paintAll = () => { let n = 0; const open = () => [...explored].some(([key, rows]) => { const d = mapPaint.get(key)?.done; return rows.some((r, i) => r & ~(d?.[i] ?? 0)); }); while (open() && n < 3000) { paintMap(5); n++; } return n; };
    window.pixel = (x, y) => { const block = mapPaint.get(Math.floor(x / 64) + "," + Math.floor(y / 64)); return [...block.image.getContext("2d").getImageData(loop(x, 64), loop(y, 64), 1, 1).data]; };
  });
  const seen = await p.evaluate(() => {
    const out = {}; go(start.x, start.y); explored.clear(); bot.steps(16); out.near = seenTile(start.x, start.y) && seenTile(start.x + 9, start.y); out.far = seenTile(start.x + 40, start.y); const before = explored.size; go(start.x + 40, start.y); bot.steps(16); out.after = seenTile(start.x + 40, start.y); out.old = seenTile(start.x, start.y);
    out.wide = 0; for (let x = -40; x < 40; x++) if (seenTile(start.x + 40 + x, start.y)) out.wide++; return out;
  });
  L.ok("Die Karte deckt sich beim Laufen auf und vergisst nichts", seen.near && !seen.far && seen.after && seen.old, seen);
  L.ok("Aufgedeckt wird ungefähr, was man sehen kann", seen.wide >= 24 && seen.wide <= 72, seen.wide);
  const paint = await p.evaluate(() => {
    const out = {}; go(start.x, start.y); for (let a = 0; a < 700; a += 3) { const r = 8 + a / 12; hero.x = Math.cos(a / 50) * r * 16; hero.y = Math.sin(a / 50) * r * 16; explore(); } go(start.x, start.y); openMap(); out.turns = paintAll();
    const water = bot.find(t => t.ground === "water", 40), tree = bot.find(t => t.kind === "lindrel", 30), road = bot.find(t => t.ground === "path", 30); const [, , wb] = pixel(...water), [tr, tg] = pixel(...tree), [r, , pb] = pixel(...road); out.water = wb > pixel(...water)[0]; out.tree = tg > tr; out.road = r > pb;
    const at = bot.find(t => !t.object && !t.thing && !t.ruin && t.ground === "grass", 20), old = pixel(...at).join(); setThing(...at, { id: "wand", wood: "lindrel" }); out.stale = pixel(...at).join() === old; paintAll(); out.fresh = pixel(...at).join() !== old; return out;
  }).catch(e => ({ error: e.message }));
  L.ok("Wasser, Bäume, Wege und eigene Bauteile sind zu erkennen", paint.water && paint.tree && paint.road && paint.stale && paint.fresh, paint);
  const marks = await p.evaluate(() => {
    const out = {}, names = () => mapMarks().map(m => m.name); out.first = names(); out.ruins = mapMarks().filter(m => m.ruin).length; out.unseen = mapMarks().filter(m => m.ruin && !seenTile((m.ruin.left + m.ruin.right) >> 1, (m.ruin.top + m.ruin.bottom) >> 1)).length; out.halls = mapMarks().filter(m => m.icon === "hall").length;
    story.step = 2; out.later = names(); const hall = mapMarks().find(m => m.icon === "hall"); if (hall) { defeated.add(hall.ruin.kind); out.beaten = mapMarks().find(m => m.name === hall.name).icon; defeated.delete(hall.ruin.kind); }
    ghosts.push({ x: hero.x + 50, y: hero.y, slots: [], look: null, stage: 0, state: "idle" }); out.ghost = names().includes("Dein altes Ich"); ghosts.pop(); return out;
  }).catch(e => ({ error: e.message }));
  L.ok("Entdeckte Ruinen und Hallen sind eingezeichnet, unentdeckte nicht", marks.ruins > 3 && !marks.unseen && marks.halls > 0 && marks.beaten === "beaten", marks);
  L.ok("Hütte immer, Scheune erst mit Brams Schlüssel, Grabsteine auch", marks.first?.includes("Deine Hütte") && !marks.first.includes("Alte Scheune") && marks.later.includes("Alte Scheune") && marks.ghost, marks);
  // Echte Finger: ziehen, tippen, Knöpfe
  await p.evaluate(() => { closePanel(); story.step = 0; story.track = "story"; go(start.x, start.y); });
  await p.tap("#chart"); const opened = await p.evaluate(() => [panel, mapView.x, mapView.y, mapView.zoom]);
  const box = await p.evaluate(() => { const r = $("mapView").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  const touch = await L.touch(p); await touch.down(1, box[0], box[1]); for (let i = 1; i < 6; i++) await touch.move(1, box[0] - i * 12, box[1] - i * 6); await touch.up(1);
  const dragged = await p.evaluate(() => [mapView.x, mapView.y, pin]);
  L.ok("Knopf öffnet die Karte, Ziehen verschiebt sie", opened[0] === "map" && dragged[0] > opened[1] + 12 && dragged[1] > opened[2] + 5 && !dragged[2], { opened, dragged });
  await p.tap("#mapIn"); const big = await p.evaluate(() => mapView.zoom); await p.tap("#mapOut"); await p.tap("#mapOut"); const small = await p.evaluate(() => mapView.zoom); await p.tap("#mapIn");
  await touch.down(1, box[0] - 30, box[1]); await touch.down(2, box[0] + 30, box[1]); for (let i = 1; i < 6; i++) { await touch.move(1, box[0] - 30 - i * 8, box[1]); await touch.move(2, box[0] + 30 + i * 8, box[1]); } await touch.up(1); await touch.up(2);
  const pinched = await p.evaluate(() => [mapView.zoom, pin]); L.ok("Vergrößern mit Knöpfen und zwei Fingern", big === 4 && small === 2 && pinched[0] > 3 && !pinched[1], { big, small, pinched });
  await p.evaluate(() => { [mapView.x, mapView.y] = mapHero(); mapView.zoom = 3; }); await p.touchscreen.tap(box[0] + 36, box[1] + 66);
  const mine = await p.evaluate(() => ({ pin, text: $("mapText").textContent, go: !$("mapGo").hidden, drop: !$("mapDrop").hidden })); await p.tap("#mapGo"); const track = await p.evaluate(() => [story.track, $("mapGo").textContent, trackSpot().map(n => n / 16)]);
  L.ok("Tippen setzt dein Zeichen, das goldene Licht führt hin", mine.pin && mine.text.startsWith("Dein Zeichen, ") && mine.go && mine.drop && track[0].x === mine.pin.x && track[1] === "Licht aus" && track[2][0] === mine.pin.x, { mine, track });
  const store = await p.evaluate(() => { writeSave(); const before = [explored.size, JSON.stringify(packMap()), JSON.stringify(pin), JSON.stringify(story.track)]; load(); const after = [explored.size, JSON.stringify(packMap()), JSON.stringify(pin), JSON.stringify(story.track)]; return { same: before.join() === after.join(), size: JSON.stringify(packMap()).length }; });
  L.ok("Karte, Zeichen und Ziel werden gespeichert", store.same, store);
  const there = await p.evaluate(() => { closePanel(); go(Math.round(pin.x), Math.round(pin.y)); let told = ""; bot.steps(40, () => { told ||= $("toast").textContent.includes("Du bist da") ? "ja" : ""; return told; }); return [told, story.track]; }); L.ok("Angekommen: das Licht wechselt zurück zur Geschichte", there[0] === "ja" && there[1] === "story", there);
  await p.evaluate(() => openMap()); await p.evaluate(() => { const m = mapMarks().find(m => m.pin); tapMap(m.x, m.y); }); await p.tap("#mapDrop"); L.ok("Eigenes Zeichen löschen", await p.evaluate(() => pin === null && $("mapDrop").hidden));
  const indoor = await p.evaluate(() => { closePanel(); arrive(halls[1].left + 3, halls[1].top + 5); const count = mapCount; bot.steps(40); const at = mapHero(), door = places[1]; openMap(); return { still: mapCount === count, there: Math.abs(at[0] - door.doorX) < 2 && Math.abs(at[1] - door.doorY) < 2 }; }); L.ok("In der Taverne zeigt die Karte die Tür von draußen", indoor.still && indoor.there, indoor);
  const fresh = await p.evaluate(() => { closePanel(); const data = JSON.parse(localStorage.getItem(SAVE_KEY)); delete data.explored; delete data.pin; localStorage.setItem(SAVE_KEY, JSON.stringify(data)); load(); const alt = explored.size > 0 && pin === null; startWorld(); newWorld(99); return { alt, empty: explored.size === 0 }; }); L.ok("Alte Spielstände kennen ihre Bauplätze, eine neue Welt ist wieder dunkel", fresh.alt && fresh.empty, fresh);
  L.ok("keine Fehlermeldungen", !errs.length, errs.slice(0, 3)); L.end(); await b.close();
})();
