// ALBTRÄUME: Manchmal wacht man nach dem Schlafen nicht auf, sondern träumt. Sechs Träume, jeder hat eine eigene Regel.
// Wer seinen schafft, findet etwas unterm Kopfkissen. Verlieren kann man dabei nichts.
const DREAM_ROW = 9, DREAM_FROM = 14600, freshDreams = () => ({ rest: 1, won: {}, last: "", n: 0 }); let dreams = freshDreams(), dream = null;
ROOMS_FAR.push((cx, cy) => cy === DREAM_ROW && dream?.cx === cx ? dream.hall : null);
const dreamPx = (i, j) => [(dream.hall.left + i) * TILE + 8, (dream.hall.top + j) * TILE + 8], heroTile = () => { const [x, y] = feet(); return [Math.floor(x / TILE), Math.floor(y / TILE)]; };
const shuffled = list => { const all = [...list]; for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return all; };

function dreamComes() { // wird kurz vor dem Aufwachen gefragt
  if (dream || inside?.dream || horror.dolls.some(one => one.inside)) return false; const wish = dreamWish(); if (wish === "keine") return false; if (NIGHTMARES[wish]) { startDream(wish); return true; } if (!wish && dreams.rest-- > 0) return false; // der Traumfänger bestimmt mit
  dreams.rest = 2 + Math.floor(Math.random() * 2);
  const ids = Object.keys(NIGHTMARES), fresh = ids.filter(id => !dreams.won[id] && id !== dreams.last), others = ids.filter(id => id !== dreams.last); startDream(pickOne(fresh.length ? fresh : others)); return true;
}
function startDream(id) {
  const plan = NIGHTMARES[id], cx = DREAM_FROM + dreams.n++ % 300, room = plan.room(), back = heroTile(); dreams.last = id; sleeping = null;
  dream = { id, cx, plan, back, t: 0, over: false, ...room.state }; dream.hall = Object.assign(makeHall({ id: "traum", name: plan.name, kind: 8, dark: 0.66, lit: true, wall: "tapete", ground: "boards", ...room }, cx, DREAM_ROW), { id: "traum" + cx, hall: 400, out: back, dream: id });
  const dog = theDog(), stay = dog?.stay; if (dog) dog.stay = true; arrive(dream.hall.left + room.start[0], dream.hall.top + room.start[1], "up"); if (dog) dog.stay = stay; // der Hund träumt was Eigenes
  const later = clock + MINUTE * 5; for (const key of ["nextStorm", "nextStalk", "nextScare", "nextVisitor", "nextDoll"]) horror[key] = Math.max(horror[key] ?? 0, later); nextSiege = Math.max(nextSiege, later); nextPack = Math.max(nextPack, later);
  travel = { t: FADE + 2, way: {} }; stopBuilding(); stopPlacing(); plan.start?.(dream); sound("musicbox"); const mine = dream; cue(16, () => { if (dream !== mine) return; dream.ready = true; ask(plan.name, [plan.goal, dreams.n < 3 && "Du träumst das nur. Wird es dir zu viel, leg dich wieder ins Bett."], ["Los geht’s"]); }); // erst die Regel lesen, dann geht es los
}
function endDream(won, text) {
  if (!dream || dream.over) return; dream.over = true; dream.won = won; dream.text = text; sound(won ? "chime" : "scream", null, won ? 1 : 0.7); if (!won) shakeScreen(9); for (const key of dream.keys ?? []) taken.delete(key);
  travel = null; takeWay({ free: true, sound: "breath", to: () => [...dream.back, "down"], then: wakeFromDream });
}
function wakeFromDream() {
  const { id, won, text, plan } = dream, first = won && !dreams.won[id]; dream = null; if (!won) { shockMind(text === undefined ? 0 : 12); cue(20, () => announce(text ?? "Du bist wach. Das Kissen ist nass geschwitzt.", 4200, { now: true })); save(); return; }
  dreams.won[id] = (dreams.won[id] ?? 0) + 1; const sand = first ? 3 : 1 + Math.floor(Math.random() * 2); give("schlafsand", sand); calmMind(30); (vitals.buffs ??= {}).breath = clock + BUFF_TIME; if (first) findSplinter(); writeSave();
  cue(24, () => ask("Aufgewacht", [plan.done, first ? `Unterm Kopfkissen liegen ein Herzsplitter und ${sand} Beutel Schlafsand. Das war Traum ${Object.keys(dreams.won).length} von ${Object.keys(NIGHTMARES).length}.` : `Unterm Kopfkissen liegt wieder Schlafsand. ${sand > 1 ? "Zwei Beutel sogar." : "Ein Beutel."}`], ["Aufstehen"]));
}
STEPS.push(input => {
  if (!dream) return; if (!inside?.dream) { dream = null; return; } if (building) stopBuilding(); if (placing) stopPlacing();
  vitals.safe = Math.max(vitals.safe, clock + 3); if (dream.over || !dream.ready || panel) return; dream.t++; dream.plan.step(dream, input);
  if (dream && !dream.over && dream.t > MINUTE * 3) endDream(false, "Irgendwo klingelt ein Wecker. Du besitzt keinen Wecker.");
});
PACES.push(() => dream ? dream.plan.pace ?? 1 : 1);
const paintDream = part => () => { if (dream && inside?.dream) dream.plan[part]?.(dream); };
GROUND_PAINTERS.push(paintDream("ground")); ROW_PAINTERS.push(paintDream("rows")); OVER_PAINTERS.push(paintDream("paint"));
SKY_PAINTERS.push(() => { // alles ein bisschen lila, und die Ränder schwimmen
  if (!dream || !inside?.dream) return; ctx.fillStyle = "rgba(86, 48, 150, 0.17)"; ctx.fillRect(0, 0, viewW, viewH); ctx.fillStyle = "rgba(12, 6, 30, 0.42)";
  for (let y = 0; y < viewH; y += 4) { const a = 5 + Math.sin(y / 17 + clock / 34) * 3 + Math.sin(y / 7 - clock / 21) * 2, b = 5 + Math.sin(y / 15 - clock / 30) * 3 + Math.sin(y / 9 + clock / 25) * 2; ctx.fillRect(0, y, Math.round(a), 4); ctx.fillRect(viewW - Math.round(b), y, Math.round(b), 4); }
  if (clock % 9 === 0) particles.push({ x: camera.x + Math.random() * viewW, y: camera.y + viewH * (0.4 + Math.random() * 0.6), z: 0, vx: Math.sin(clock) * 0.1, vy: -0.25, vz: 0, fall: 0, life: 90, color: clock % 2 ? "#b8a0f4" : "#e8dcff", size: 1, glow: true });
});
RUIN_PARTS.traumbett = piece("traumbett", { act: () => ask("Dein Bett", "Legst du dich wieder hin, wachst du auf. Unterm Kissen liegt dann aber nichts.", ["Weiterträumen"], ["Aufwachen", () => endDream(false)]) });
Object.assign(RUIN_PARTS, {
  schultafel: piece("schultafel", { wide: 3, lift: 5, use: ["Da steht immer derselbe Satz: Ich soll nicht schlafen."] }), schulbank: piece("schulbank", { variants: 2, use: ["In die Bank ist dein Name geritzt. Dreimal, in drei Schriften."] }), lehrerpult: piece("schreibtisch", { wide: 2 }),
  flurtuer: piece("flurtuer", { frames: 4, pace: 20, light: "lantern" }), quertuer: piece("quertuer", { gone: (x, y) => taken.has(x + "," + y) }), lattenzaun: piece("lattenzaun", {}),
});
const BED_PART = { B: "traumbett", c: "traumstuhl", k: "traumkiste", o: "traumfass", Q: "traumsack" };
for (const [id, art, use] of [["traumstuhl", "chair", "Der Stuhl ist festgenagelt. Von unten, durch den Boden."], ["traumkiste", "crate", "In der Kiste schläft jemand. Man hört ihn atmen."], ["traumfass", "barrel", "Das Fass ist von innen zugemacht."], ["traumsack", "sack", "Der Sack sagt, du sollst leise sein."]]) RUIN_PARTS[id] = piece(art, { use: [use] }); // im Traum geht nichts kaputt
function dreamView(camX, camY) { // im Traum steht die Kamera so, dass man das Wichtige sieht
  const { left, top, right, bottom } = inside, wide = (right - left + 1) * TILE, high = (bottom - top + 1) * TILE, y = dream.plan.view?.(dream, camY) ?? Math.max(top * TILE - viewH * 0.12, Math.min((bottom + 1) * TILE - viewH * 0.66, camY));
  return [Math.round(wide <= viewW + 24 ? left * TILE + (wide - viewW) / 2 : Math.max(left * TILE - 8, Math.min((right + 1) * TILE + 8 - viewW, camX))), Math.round(high <= viewH * 0.6 ? top * TILE - (viewH * 0.62 - high) / 2 - viewH * 0.05 : y)];
}

const NIGHTMARES = {
  // Das Dunkel kommt von hinten. Zwei Türen klemmen, und wer sich umdreht, wird langsamer eingeholt als gedacht: gar nicht langsam
  flur: { name: "Der lange Flur", goal: "Hinter dir geht das Licht aus. Lauf nach oben zur Tür und dreh dich nicht um!", done: "Du hast die Tür zugeschlagen. Dahinter kratzt es noch eine Weile, dann hat jemand „schade“ gesagt.", pace: 0.74,
    room() {
      const rows = ["#######", "#^^E^^#"]; for (let y = 2; y < 29; y++) { const row = [..."#.....#"]; if (y === 10 || y === 19) { rows.push("#^^T^^#"); continue; } if (y % 3 === 0 && y < 27 && ![9, 11, 18, 20].includes(y)) for (const x of shuffled([1, 2, 3, 4, 5]).slice(0, 2 + (Math.random() < 0.5))) row[x] = pickOne(["c", "k", "o", "Q", "c"]); rows.push(row.join("")); }
      rows[28] = "#B....#"; rows.push("#######"); return { rows, parts: { E: "flurtuer", T: "quertuer", ...BED_PART }, start: [3, 27], state: { push: 0, keys: [] } };
    },
    start(d) { d.dark = (d.hall.top + 31) * TILE; },
    step(d, input) {
      const [tx, ty] = heroTile(), ahead = tileAt(tx, ty - 1).part, back = hero.dir === "down" && hero.moving, foot = hero.y + 15; d.dark -= Math.min(0.72, 0.53 + d.t * 0.00016) + (back ? 0.7 : 0); if (back && !d.told) { d.told = true; toast("Nicht umdrehen!", 1500); }
      const gap = d.dark - foot; if (d.t % (gap < 60 ? 32 : 60) === 0) sound("heartbeat", null, gap < 60 ? 0.9 : 0.5); if (d.t % 130 === 0) sound(gap < 70 ? "breath" : "whisper");
      if (ahead === "quertuer" && input.y < 0) { if (d.push % 14 === 0) { sound("bump"); shakeScreen(1); } if (++d.push > 46) { const key = tx + "," + (ty - 1); taken.add(key); d.keys.push(key); refreshTile(tx, ty - 1); sound("creak"); d.push = 0; } } else d.push = Math.max(0, d.push - 1);
      if (ahead === "flurtuer" && input.y < 0) endDream(true); else if (gap < 0) endDream(false, "Etwas hat dich am Fuß gehabt. Du bist wach, aber der Socken ist weg.");
    },
    paint(d) { // schwarzer Rand mit Händen und Augen
      const top = d.dark - camera.y; if (top > viewH + 30) return; ctx.fillStyle = "#07040f"; for (let x = 0; x < viewW; x += 3) { const y = Math.round(top + Math.sin(x / 9 + clock / 11) * 4 + mix(x, clock >> 3, 5) * 5 - 4); ctx.fillRect(x, y, 3, Math.max(0, viewH - y)); }
      const wall = d.hall.left * TILE - camera.x; for (let i = 0; i < 5; i++) { const x = Math.round(wall + 22 + i * 17), reach = 12 + Math.sin(clock / 14 + i * 2) * 9, y = Math.round(top + 3 - reach); ctx.fillStyle = "#07040f"; ctx.fillRect(x, y, 4, Math.round(reach) + 6); for (const s of [-3, 0, 3]) ctx.fillRect(x + 1 + s, y - 5 - (s ? 0 : 2), 2, 7); ctx.fillStyle = "#3c2c5c"; ctx.fillRect(x, y, 1, Math.round(reach)); }
      for (let i = 0; i < 6; i++) if ((clock + i * 47) % 150 > 9) { const x = Math.round(wall + 18 + (i * 37) % 84), y = Math.round(top + 16 + (i * 23) % 40); ctx.fillStyle = "#ffe08c"; ctx.fillRect(x, y, 2, 2); ctx.fillRect(x + 5, y, 2, 2); }
    } },

  // Schafe springen übers Bett. Ein paar sind keine
  schafe: { name: "Schäfchen", goal: "Zähl die Schafe. Aber nur die Schafe!", done: "Richtig gezählt. Das letzte Schaf hat sich noch einmal umgedreht und genickt.",
    room: () => ({ rows: ["#########", "#^G^^^F^#", "#s.....k#", "#.......#", "#.......#", "#...Z...#", "#...Z...#", "#.......#", "#B.....y#", "#########"], parts: { G: "gemaelde", F: "fenster", Z: "lattenzaun", ...BED_PART }, start: [4, 8], state: { flock: [] } }),
    start(d) { let at = 150; const kinds = shuffled([1, 2, Math.random() < 0.5 ? 1 : 2, ...Math.random() < 0.5 ? [1] : [], ...Array(8 + Math.floor(Math.random() * 5)).fill(0)]); for (const kind of kinds) { d.flock.push({ kind, at, v: 1.2 + Math.random() * 0.8 }); at += 24 + Math.random() * 48; } d.right = kinds.filter(kind => !kind).length; d.all = kinds.length; d.end = at + 110; },
    step(d) {
      for (const one of d.flock) if (d.t === Math.round(one.at)) sound(one.kind === 2 ? "dogGrowl" : one.kind ? "maehfalsch" : "maeh", null, one.kind === 2 ? 0.6 : 0.8);
      if (d.t < d.end || (d.asked && d.t < d.asked + 40)) return; d.asked = d.t; const near = [d.right - 1, d.right + 1, d.all, d.right + 2, d.right - 2].filter((n, i, list) => n !== d.right && list.indexOf(n) === i).slice(0, 3), choices = [d.right, ...near].sort((a, b) => a - b);
      ask("Wie viele waren es?", "Schafe. Nicht das andere.", ...choices.map(n => [`${n} Schafe`, () => n === d.right ? endDream(true) : endDream(false, `Es waren ${d.right}. Der Rest waren keine Schafe, und die wissen jetzt, wo du schläfst.`)]));
    },
    rows(d) { const { left, top } = d.hall, y = (top + 6) * TILE + 10, mid = (left + 4.5) * TILE; for (const one of d.flock) { const run = (d.t - one.at) * one.v; if (run < 0 || run > 7 * TILE) continue; const x = (left + 1) * TILE + run, far = Math.abs(x - mid), hop = far < 26 ? Math.cos(far / 26 * 1.57) * 24 : 0, image = sheepArt(one.kind, hop > 2 ? 2 : clock >> 3 & 1); inRow(y, () => { ctx.globalAlpha = Math.min(1, run / 10, (7 * TILE - run) / 10); ctx.fillStyle = "rgba(8, 6, 16, 0.35)"; ctx.fillRect(Math.round(x - 9 - camera.x), y - camera.y - 1, 19, 3); ctx.drawImage(image, Math.round(x - image.width / 2 - camera.x), Math.round(y - image.height + 2 - hop - camera.y)); ctx.globalAlpha = 1; }); } } },

  // Ochs am Berg, nur mit Fräulein Stock
  stock: { name: "Fräulein Stock", goal: "Hol dir dein Heft vom Pult. Guckt sie, bleib stehen!", done: "Im Heft steht eine Eins, dazu in Rot: „Beim nächsten Mal erwische ich dich.“", pace: 0.86,
    room: () => ({ rows: ["#########", "#^^A<^^^#", "#.......#", "#.......#", "#..P<...#", "#.......#", "#n.n.n.n#", "#.......#", "#.n...n.#", "#.......#", "#n.n.n.n#", "#.......#", "#B.....y#", "#########"], parts: { A: "schultafel", P: "lehrerpult", n: "schulbank", ...BED_PART }, start: [4, 12], state: { mode: "schreibt", until: 130, strikes: 0 } }),
    step(d, input) {
      const [tx, ty] = heroTile(); if (d.mode === "schreibt" && d.t % 17 === 0) sound("kreide", null, 0.8);
      if (d.t >= d.until) { if (d.mode === "schreibt") { d.mode = "dreht"; d.until = d.t + 26; sound("creak", null, 0.8); } else if (d.mode === "dreht") { d.mode = "guckt"; d.until = d.t + 55 + Math.random() * 60; d.spot = null; sound("glare", null, 0.6); } else { d.mode = "schreibt"; d.until = d.t + 60 + Math.random() * 120; } }
      if (d.mode === "guckt") { d.grace = (d.grace ?? 0) + 1; if (d.grace > 9) { d.spot ??= [hero.x, hero.y]; if (Math.hypot(hero.x - d.spot[0], hero.y - d.spot[1]) > 1) { d.mode = "schreibt"; d.until = d.t + 90; d.strikes++; shakeScreen(7); sound("scare", null, 0.8); burst(hero.x + 8, hero.y + 8, 8, ["#e8dcff", "#8c7cb4"], 14, 1.4);
        if (d.strikes >= 3) { endDream(false, "„Setzen, sechs.“ Du bist wach und sitzt kerzengerade im Bett."); return; } hero.x = (d.hall.left + 4) * TILE; hero.y = (d.hall.top + 12) * TILE; roll = null; toast(["„Zurück auf deinen Platz!“", "„Schon wieder du. Noch einmal, und es gibt was.“"][d.strikes - 1], 2600); } } } else d.grace = 0;
      if (input.y < 0 && tileAt(tx, ty - 1).part === "lehrerpult" || input.y < 0 && tileAt(tx, ty - 1).half && ty - d.hall.top === 5) endDream(true);
    },
    view: (d, camY) => Math.max(hero.y + 16 - viewH * 0.64, Math.min(camY, d.hall.top * TILE - 22)),
    rows(d) { const x = (d.hall.left + 4.5) * TILE, y = (d.hall.top + 3) * TILE + 12, image = teacherArt(d.mode === "schreibt" ? 0 : d.mode === "dreht" ? 1 : 2); inRow(y, () => { ctx.fillStyle = "rgba(8, 6, 16, 0.4)"; ctx.fillRect(Math.round(x - 13 - camera.x), y - camera.y - 2, 27, 4); ctx.drawImage(image, Math.round(x - image.width / 2 - camera.x), y - image.height + 2 - camera.y); }); addLight("lantern", x, y - 34); },
    paint(d) {
      const ex = Math.round(hero.x + 8 - camera.x), ey = Math.round(hero.y - 11 - camera.y), open = d.mode === "schreibt" ? 0 : d.mode === "dreht" ? 1 : 2; ctx.fillStyle = "#0b0716"; ctx.fillRect(ex - 7, ey - 1 - open, 14, 3 + open * 2); ctx.fillRect(ex - 5, ey - 2 - open, 10, 5 + open * 2); // ein Auge über dir sagt, ob sie guckt
      if (!open) { ctx.fillStyle = "#8c7cb4"; ctx.fillRect(ex - 6, ey, 12, 1); for (const lash of [-5, -2, 1, 4]) ctx.fillRect(ex + lash, ey + 1, 1, 1); } else { ctx.fillStyle = open > 1 ? "#fff0d8" : "#d8c8e8"; ctx.fillRect(ex - 6, ey - open + 1, 12, open * 2 - 1); ctx.fillRect(ex - 4, ey - open, 8, open * 2 + 1); ctx.fillStyle = open > 1 ? "#c8323f" : "#5c4c8c"; ctx.fillRect(ex - 2, ey - open, 4, open * 2 + 1); ctx.fillStyle = "#0b0716"; ctx.fillRect(ex - 1, ey - open + 1, 2, open * 2 - 1); }
      if (d.mode !== "guckt") return; ctx.fillStyle = "rgba(200, 50, 63, 0.13)"; ctx.fillRect(0, 0, viewW, viewH); const x = Math.round((d.hall.left + 4.5) * TILE - camera.x), y = Math.round((d.hall.top + 3) * TILE + 12 - 61 - camera.y); ctx.fillStyle = "#ffe0a0"; for (const s of [-4, 2]) ctx.fillRect(x + s, y, 2, 2); } },

  // Das Huhn ist heute groß
  huhn: { name: "Das Huhn", goal: "Hol dir die sechs Körner, bevor das Huhn dich für eins hält!", done: "Das Huhn hat sich hingesetzt und dich unter den Flügel geschoben. Da war es warm. Du riechst immer noch danach.",
    room: () => ({ kind: 10, wall: "bretter", rows: ["###########", "#^^^F^^^^^#", "#Q.......o#", "#.........#", "#.........#", "#.........#", "#.........#", "#.........#", "#.........#", "#.........#", "#B.......k#", "###########"], parts: { F: "fenster", ...BED_PART }, start: [3, 9], state: { hits: 0, mode: "geht", aim: 0 } }),
    start(d) { [d.x, d.y] = dreamPx(6, 5); d.dir = -1; const spots = shuffled([[1, 3], [9, 3], [3, 4], [5, 7], [8, 8], [9, 9], [1, 6], [6, 3], [3, 7], [7, 9]]).slice(0, 6); d.corn = spots.map(([i, j]) => dreamPx(i, j)); },
    step(d) {
      const [hx, hy] = feet(), dx = hx - d.x, dy = hy - d.y, far = Math.hypot(dx, dy) || 1; if (d.mode === "geht") { const v = 0.5 + d.hits * 0.05 + (6 - d.corn.length) * 0.05; d.x += dx / far * v; d.y += dy / far * v; if (Math.abs(dx) > 4) d.dir = Math.sign(dx); if (d.t % 26 === 0) { sound("thud", { x: d.x, y: d.y }, 0.5); shakeScreen(1); } if (d.t % 170 === 0) sound("cluck", { x: d.x, y: d.y }, 1.4); d.aim = Math.max(0, d.aim - 1); if (far < 62 && !d.aim && d.t > 90) { d.mode = "zielt"; d.at = d.t; d.mark = [hx, hy]; sound("cluck", { x: d.x, y: d.y }, 1.8); } }
      else if (d.mode === "zielt") { if (d.t - d.at < 26) d.mark = [d.mark[0] + (hx - d.mark[0]) * 0.12, d.mark[1] + (hy - d.mark[1]) * 0.12]; if (d.t - d.at === 46) { d.mode = "pickt"; sound("crash", null, 0.7); shakeScreen(6); burst(...d.mark, 2, ["#a88444", "#57472e"], 14, 1.6); if (Math.hypot(hx - d.mark[0], hy - d.mark[1]) < 15) { d.hits++; sound("bite"); vitals.hurtAt = clock; if (d.hits >= 3) { endDream(false, "Gefressen. Du bist wach, und draußen gackert es sehr zufrieden."); return; } toast(["Es hat dich für Mais gehalten!", "Noch so ein Schnabel, und du bist Futter."][d.hits - 1], 2000); } } }
      else if (d.t - d.at > 74) { d.mode = "geht"; d.aim = 50 + Math.random() * 50; }
      const got = d.corn.findIndex(([x, y]) => Math.hypot(x - hx, y - hy) < 12); if (got >= 0) { burst(...d.corn[got], 4, ["#ffe08c", "#e0a840"], 10, 1); d.corn.splice(got, 1); sound("pick", null, 1.4); if (d.corn.length) floatText(`noch ${d.corn.length}`, hero.x + 8, hero.y - 6, "#ffe08c"); else endDream(true); }
    },
    ground(d) { for (const [x, y] of d.corn) { const px = Math.round(x - camera.x), py = Math.round(y - camera.y); ctx.fillStyle = "#6c4414"; ctx.fillRect(px - 5, py - 4, 10, 8); ctx.fillRect(px - 4, py - 5, 8, 10); ctx.fillStyle = "#f0b838"; ctx.fillRect(px - 4, py - 4, 8, 7); ctx.fillStyle = "#ffe8a0"; ctx.fillRect(px - 3, py - 4, 3, 3); addLight("gleam", x, y); } if (d.mode === "zielt") { const r = 6 + (d.t - d.at) * 0.22; ctx.fillStyle = "rgba(8, 4, 16, 0.5)"; ctx.beginPath(); ctx.ellipse(d.mark[0] - camera.x, d.mark[1] - camera.y, r, r * 0.6, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#c8323f"; ctx.lineWidth = 1; ctx.stroke(); } },
    rows(d) { const { image } = beastImage({ type: "huhn", pose: d.mode === "pickt" ? "peck" : d.mode === "geht" ? "walk" : "stand", dir: d.dir }), s = 5, w = image.width * s, h = image.height * s, hop = d.mode === "geht" ? Math.abs(Math.sin(d.t / 8)) * 5 : 0, dive = d.mode === "pickt" && d.t - d.at < 60 ? 0.65 : 0, x = d.x + (dive ? (d.mark[0] - d.x) * dive : 0), y = d.y + (dive ? (d.mark[1] - d.y) * dive : 0); inRow(y + 4, () => { const smooth = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.fillStyle = "rgba(8, 6, 16, 0.4)"; ctx.fillRect(Math.round(x - w * 0.34 - camera.x), Math.round(y - camera.y - 3), Math.round(w * 0.68), 8); const covers = hero.y + 11 < y && Math.abs(hero.x + 8 - x) < w / 2 && y - hero.y < h; if (covers) ctx.globalAlpha = 0.7; ctx.drawImage(image, Math.round(x - w / 2 - camera.x), Math.round(y - h + 6 - hop - camera.y), w, h); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = smooth; }); addLight("lantern", x, y - 40); } },

  // Der im Spiegel macht alles andersherum. Beide müssen auf ihre Platte
  spiegel: { name: "Der Andere", goal: "Er macht alles andersherum. Stellt euch beide zugleich auf die Platten!", done: "Ihr habt euch die Hand gegeben, durchs Glas. Seine war wärmer.",
    room() {
      for (let tries = 0; ; tries++) { const rows = ["#########", "#^^^^^^^#"], stones = Math.max(4, 9 - Math.floor(tries / 40)); for (let y = 2; y < 11; y++) rows.push("#...#...#"); const grid = rows.map(row => [...row]); for (const [x, y] of shuffled([1, 2, 3, 5, 6, 7].flatMap(x => [3, 4, 5, 6, 7, 8].map(y => [x, y]))).slice(0, stones)) grid[y][x] = "k"; grid[10][1] = "B"; grid[10][7] = "B"; grid.push([..."#########"]);
        const goal = [1 + Math.floor(Math.random() * 3), 2], twin = [5 + Math.floor(Math.random() * 3), 2], steps = mirrorSteps(grid, [2, 9], [6, 9], goal, twin); if (goal[0] + twin[0] === 8 && tries < 300) continue; if (steps < 13 && tries < 400 || steps < 0) continue; return { rows: grid.map(row => row.join("")), parts: { ...BED_PART }, start: [2, 9], state: { goal, twin, both: 0, steps } }; }
    },
    start(d) { const { left, top } = d.hall; d.mx = (left + 6) * TILE; d.my = (top + 9) * TILE; },
    step(d, input) {
      roll = null; const v = (input.x && input.y ? SPEED * Math.SQRT1_2 : SPEED) * PACES.reduce((all, one) => all * one(), 1) * (guarding() ? 0.45 : charging() ? 0.55 : 1), stuck = (x, y) => { for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (isSolid(Math.floor((x + BOX.x + i * (BOX.w - 0.01)) / TILE), Math.floor((y + BOX.y + j * (BOX.h - 0.01)) / TILE))) return true; return false; };
      if (!swing && !hand) { const slide = (axis, by) => { const nx = axis ? d.mx : d.mx + by, ny = axis ? d.my + by : d.my; if (!stuck(nx, ny)) { d.mx = nx; d.my = ny; return; } for (let k = 1; k <= 6; k++) for (const s of [k, -k]) if (!input[axis ? "x" : "y"] && !stuck(axis ? nx + s : nx, axis ? ny : ny + s) && !stuck(axis ? d.mx + Math.sign(s) : d.mx, axis ? d.my : d.my + Math.sign(s))) { if (axis) d.mx += Math.sign(s); else d.my += Math.sign(s); return; } }; if (input.x) slide(0, -input.x * v); if (input.y) slide(1, input.y * v); }
      const [gx, gy] = dreamPx(...d.goal), [tx, ty] = dreamPx(...d.twin); d.mine = Math.hypot(hero.x + 8 - gx, hero.y + 11 - gy) < 10; d.his = Math.hypot(d.mx + 8 - tx, d.my + 11 - ty) < 10; if (d.mine && !d.was) sound("klick"); if (d.his && !d.wasHis) sound("klick", null, 0.7); d.was = d.mine; d.wasHis = d.his;
      if (d.mine && d.his) { if (++d.both > 16) endDream(true); } else d.both = 0; if (d.t % 260 === 0) sound("whisper"); if (d.t === 60 * 110) toast("Er guckt schon zur Tür.", 2200); if (d.t > 60 * 140) endDream(false, "Er war zuerst draußen. Du bist wach und zählst sicherheitshalber deine Finger.");
    },
    ground(d) { for (const [[i, j], on, color] of [[d.goal, d.mine, "255, 210, 110"], [d.twin, d.his, "130, 190, 255"]]) { const [x, y] = dreamPx(i, j); ctx.fillStyle = `rgba(${color}, ${on ? 0.95 : 0.55 + Math.sin(clock / 16) * 0.12})`; ctx.fillRect(x - 7 - camera.x, y - 6 - camera.y, 14, 13); ctx.fillStyle = "rgba(20, 12, 34, 0.75)"; ctx.fillRect(x - 5 - camera.x, y - 4 - camera.y, 10, 9); ctx.fillStyle = `rgba(${color}, 0.9)`; ctx.fillRect(x - 2 - camera.x, y - 2 - camera.y, 4, 5); addLight(i < 4 ? "gleam" : "frost", x, y); } },
    rows(d) { inRow(d.my + 14, () => { const { dir } = hero; hero.dir = dir === "left" ? "right" : dir === "right" ? "left" : dir; ctx.globalAlpha = 0.72; drawHero(Math.round(d.mx - camera.x), Math.round(d.my - camera.y)); ctx.globalAlpha = 1; hero.dir = dir; ctx.fillStyle = "rgba(130, 190, 255, 0.2)"; ctx.fillRect(Math.round(d.mx + 2 - camera.x), Math.round(d.my - camera.y), 12, 16); }); addLight("lantern", d.mx + 8, d.my + 6); } },

  // Die Dielen halten jeden genau einmal
  boden: { name: "Dünne Dielen", goal: "Jede Diele hält nur einmal. Sammel die Lichter ein und geh nie zurück!", done: "Unter dir war nichts mehr, nur noch die eine Diele. Sie hat gehalten, bis du wach warst. Das war knapp.",
    room: () => ({ rows: ["#########", "#^G^^^F^#", ...Array(8).fill("#.......#"), "#B......#", "#########"], parts: { G: "gemaelde", F: "fenster", ...BED_PART }, start: [2, 10], state: { gone: new Map(), last: null, stay: 0 } }),
    start(d) { d.lights = shuffled([1, 2, 3, 4, 5, 6, 7].flatMap(x => [2, 3, 4, 5, 6, 7, 8].map(y => [x, y]))).reduce((list, one) => list.length < 6 && list.every(([x, y]) => Math.abs(x - one[0]) + Math.abs(y - one[1]) > 2) ? [...list, one] : list, []).map(([x, y]) => dreamPx(x, y)); },
    step(d) {
      const [tx, ty] = heroTile(), key = tx + "," + ty; if (key !== d.last) { if (d.last && !d.gone.has(d.last)) { d.gone.set(d.last, d.t + 16); sound("crack", null, 0.5); } d.last = key; d.stay = 0; } else if (++d.stay === 170) { d.gone.set(key, d.t + 60); sound("crack"); toast("Nicht stehen bleiben!", 1500); }
      for (const [at, when] of d.gone) if (when === d.t) { const [x, y] = at.split(",").map(Number); sound("break", { x: x * TILE, y: y * TILE }, 0.5); burst(x * TILE + 8, y * TILE + 8, 0, ["#7a583c", "#3a281f"], 7, 0.7); }
      const got = d.lights.findIndex(([x, y]) => Math.hypot(x - hero.x - 8, y - hero.y - 11) < 11); if (got >= 0) { burst(...d.lights[got], 6, ["#ffe08c", "#fff8d8"], 10, 1); d.lights.splice(got, 1); sound(["ton3", "ton2", "ton1", "ton0"][d.lights.length % 4]); if (!d.lights.length) { endDream(true); return; } floatText(`noch ${d.lights.length}`, hero.x + 8, hero.y - 6, "#ffe08c"); }
      if ((d.gone.get(key) ?? 1e9) <= d.t) endDream(false, "Du bist gefallen und gefallen und dann im Bett gelandet. Der Lattenrost ist durch.");
    },
    ground(d) { for (const [at, when] of d.gone) { const [x, y] = at.split(",").map(Number), px = x * TILE - camera.x, py = y * TILE - camera.y; if (when > d.t) { ctx.fillStyle = "rgba(10, 5, 16, 0.7)"; for (const [a, b, w, h] of [[3, 5, 7, 1], [9, 6, 1, 5], [5, 10, 6, 1], [4, 2, 1, 4]]) ctx.fillRect(px + a, py + b, w, h); continue; } ctx.fillStyle = "#05030c"; ctx.fillRect(px, py, TILE, TILE); ctx.fillStyle = "#3a281f"; if (!((d.gone.get(x + "," + (y - 1)) ?? 1e9) <= d.t)) { ctx.fillRect(px, py, TILE, 2); ctx.fillStyle = "#1c1218"; ctx.fillRect(px, py + 2, TILE, 3); } }
      for (const [x, y] of d.lights) { const px = Math.round(x - camera.x), py = Math.round(y - 3 + Math.sin((clock + x) / 14) * 2 - camera.y); ctx.fillStyle = "#e0a840"; ctx.fillRect(px - 2, py - 3, 5, 7); ctx.fillStyle = "#fff4c8"; ctx.fillRect(px - 1, py - 2, 3, 4); addLight("candle", x, y); } } },
};
function mirrorSteps(grid, me, him, goal, twin) { // wie viele Schritte man mindestens braucht, –1 = geht nicht
  const free = (x, y) => grid[y]?.[x] === ".", seen = new Set([[...me, ...him].join()]); let list = [[...me, ...him]], n = 0;
  while (list.length) { const next = []; for (const [x, y, a, b] of list) { if (x === goal[0] && y === goal[1] && a === twin[0] && b === twin[1]) return n; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const one = [...(free(x + i, y + j) ? [x + i, y + j] : [x, y]), ...(free(a - i, b + j) ? [a - i, b + j] : [a, b])], key = one.join(); if (!seen.has(key)) { seen.add(key); next.push(one); } } } list = next; n++; } return -1;
}
const dreamArt = new Map(), artOf = (key, make) => { let image = dreamArt.get(key); if (!image) dreamArt.set(key, image = toImage(make())); return image; }, teacherArt = pose => artOf("stock" + pose, () => paintTeacher(pose)), sheepArt = (kind, frame) => artOf("schaf" + kind + frame, () => paintSheep(kind, frame));

// SCHLAFSAND: eine Handvoll, und alles ringsum schläft im Stehen ein
GEARS.sand = { range: 0, news: "Einmal pusten, und alle schlafen im Stehen.", hint: "Große Taste, und jedes Monster in deiner Nähe schläft ein paar Sekunden im Stehen. Im Schlaf tut ihnen jeder Treffer mehr weh.", fire() {
  if (gearRest(50)) return; const [x, y] = feet(), near = foes.filter(foe => !foe.gone && !foe.boss && !foe.hidden && !foe.phantom && heroFrom(foe) < 118 && !["still", "rise", "sleep"].includes(foe.state)); if (!near.length) { toast("Hier ist keiner, der schlafen müsste.", 1600); return; } takeItems("schlafsand", 1); inventoryChanged(); sound("sleep"); sound("whoosh"); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.28; particles.push({ x, y, z: 8, vx: Math.cos(a) * (1 + Math.random() * 1.6), vy: Math.sin(a) * (0.8 + Math.random() * 1.1), vz: 0.4, fall: 0.03, life: 40 + Math.random() * 20, color: i % 3 ? "#ffe08c" : "#b8a0f4", size: 1 + i % 2, glow: true }); }
  for (const foe of near) { stunFoe(foe, foe.chief ? 200 : 420); floatText("Zzz", foe.x, foe.y - foe.kind.tall - 4, "#b8a0f4"); }
} };
newItem("schlafsand", { name: "Schlafsand", text: "Aus einem Traum. Monster schlafen davon im Stehen.", gear: "sand", stack: 10, art: ICONS.schlafsand });
Object.assign(SOUNDS, {
  maeh: [0.35, 0.25, sing("sawtooth", 330, 290, 0.5, 0.5, { cut: 1300, trem: [15, 0.7], attack: 0.03 })], maehfalsch: [0.35, 0.3, sing("sawtooth", 172, 150, 0.7, 0.5, { cut: 800, trem: [6, 0.4], attack: 0.05 }), rush(900, 700, 0.5, 0.2, { q: 2 })],
  kreide: [0.22, 0.12, rush(3400, 2700, 0.12, 0.8, { q: 2.4 }), rush(2500, 3300, 0.1, 0.6, { at: 0.13, q: 2.4 })],
});
HELP["Bauen und Zuhause"].push(["Albträume", "Manchmal träumst du nach dem Schlafen weiter. In jedem Traum gilt eine andere Regel, die steht am Anfang dabei. Schaffst du ihn, liegt etwas unterm Kopfkissen. Schaffst du ihn nicht, wachst du bloß schlecht gelaunt auf."]);
remember("albtraum", () => ({ ...dreams, back: dream?.back ?? null }), data => { dreams = Object.assign(freshDreams(), data); const { back } = dreams; delete dreams.back; dream = null; if (back) { hero.x = back[0] * TILE; hero.y = back[1] * TILE; } }); // wer mitten im Traum ausmacht, wacht im Bett auf
