// GEGENDEN ZUM ANFASSEN: was dort wächst und liegt, das Wetter, einsinken im Moor, Feuerlöcher und die Lichter überm Schlamm.
// Wer dort lebt, steht in 11x, die Häuser zum Reingehen in 11y.
newItem("sonnentau", { name: "Sonnentau", text: "Klebt wie Honig. Gut für Moorfüße.", eat: { hunger: 6, buff: "feet" }, art: icon16(p => { for (const [x, y] of [[3, 4], [8, 2], [13, 5], [5, 8], [11, 9]]) { p.line(8, 13, x, y, "l"); ball(p, x, y, 2, 1.8, ["7", "8", "9"], 0); p.put(x - 1, y - 2, "w"); p.put(x + 2, y - 1, "w"); } p.rect(6, 13, 5, 1, "d"); }) });
newItem("feuerlilie", { name: "Feuerlilie", text: "Brennt auf der Zunge und sonst nirgends.", eat: { hunger: 6, buff: "fire" }, art: icon16(p => { p.line(8, 15, 8, 8, "l"); p.line(9, 12, 12, 10, "d"); for (const [x, y] of [[2, 3], [5, 1], [11, 1], [14, 3]]) { p.line(8, 9, x, y, "Z"); p.line(7, 8, x, y + 1, "8"); p.line(9, 8, x, y + 1, "Z"); } p.line(8, 8, 8, 3, "z"); p.put(7, 2, "z"); p.put(9, 2, "z"); }) });
newItem("eibenbeere", { name: "Eibenbeere", text: "Rot, süß, giftig. Nimm sie lieber für Pfeile.", eat: { hunger: 3, life: -3 }, art: icon16(p => { p.line(3, 3, 13, 5, "D"); for (let i = 0; i < 6; i++) p.line(3 + i * 2, 3 + i * 0.4, 4 + i * 2, 7 + i * 0.4, i % 2 ? "d" : "l"); for (const [x, y] of [[4, 11], [9, 12], [12, 9]]) { ball(p, x, y, 2.4, 2.4, ["7", "8", "9"], 0); p.rect(x, y, 2, 2, "k"); } }) });
newItem("eingemachtes", { name: "Eingemachtes", text: "Von 1903. Der Deckel hat noch geploppt.", eat: { hunger: 62, life: 2 }, art: icon16(p => { p.rect(4, 4, 9, 11, (x, y) => x === 0 ? "1" : x > 6 ? "9" : (x * 3 + y * 5) % 7 < 2 ? "7" : "8"); p.rect(3, 2, 11, 3, (x, y) => y === 0 ? "w" : (x + y) % 3 ? "8" : "w"); p.rect(5, 8, 7, 4, (x, y) => y % 2 && x > 0 && x < 6 ? "T" : "w"); }) });
Object.assign(ARROW_LOOKS, { eibenpfeil: { head: ["#c8f078", "#5c8c34"], wing: ["#4f8a44", "#2c5030"], shaft: ["#8a5c38", "#452a20"] } });
ARROWS.eibenpfeil = { name: "Eibenpfeil", text: "In Eibensaft getunkt. Wen er trifft, dem geht es länger schlecht.", mult: 0.9, through: 1, poison: true };
newItem("eibenpfeil", { ...ARROWS.eibenpfeil, arrow: true, art: arrowArt(ARROW_LOOKS.eibenpfeil) });
RECIPES.push({ id: "eibenpfeil", at: [], needs: { stick: 1, eibenbeere: 2 }, count: 4 }); Object.assign(PLURAL, { eibenpfeil: "e" });
Object.assign(BUFFS, { feet: { name: "sinkst im Moor nicht ein", color: "#e86a70", words: "Deine Füße kleben ein bisschen. Im Moor ist das gerade richtig." }, fire: { name: "Feuer tut dir nichts", color: "#ff9840", words: "Dir läuft der Schweiß runter. Feuer kann dir jetzt egal sein." } });

const COAL_CRUMBS = ["#4c4648", "#2c282c", "#ff8a30"];
Object.assign(HARVEST, {
  birke: { tool: "axe", level: 1, hits: 6, crumbs: ["#e8e8ea", "#b8b8c0", "#5c4a3a"], loot: [["stick", 1, 2, 1], ["lindrelholz", 1, 1, 0.6]] },
  kohlbaum: { tool: "axe", level: 1, hits: 5, crumbs: COAL_CRUMBS, loot: [["kohle", 1, 3, 1]] },
  tanne: { tool: "axe", level: 1, hits: 7, crumbs: ["#eef4fa", "#34584e", "#66412a"], loot: [["stick", 1, 3, 1], ["lindrelholz", 1, 2, 0.8]] },
});
Object.assign(SWAY, { birke: 0.9, tanne: 0.7, eibe: 0.5, kohlbaum: 0.25 }); for (const kind of ["birke", "tanne", "eibe", "kohlbaum"]) TALL.add(kind);

// WAS HIER HERUMSTEHT
const GRAVE_WORDS = ["Hier ruht Gerd. Endlich.", "Wilhelmine Voss. Hat immer gesagt, dass sie krank ist.", "Otto Brandt, Dachdecker. Es war rutschig.", "Unbekannt. Wer ihn kennt, bitte beim Küster melden.", "Erna und Karl. Er links, sie rechts, so wie im Bett.", "Platz frei. Anfragen an Thiel.",
  "Der Dorfarzt. Seine Patienten liegen gleich daneben.", "Frieda Lütt. Den Pilz hatte sie selbst gesammelt.", "Dieser Stein war im Angebot.", "Hermine Kolk. Geboren 1851, gestorben 1903, zuletzt gesehen 1911.", "Auf dem Stein steht dein Name. Beim Datum hat noch keiner was eingetragen.", "August Penn. Hat sich alles geliehen und nichts zurückgebracht.",
  "Zwei Meter tief, wie bestellt.", "Maria, 84 Jahre. Wollte nie aufs Land.", "Bitte nicht klopfen.", "Josef Harms. Das war nicht die Treppe, das war das Fenster.", "Ruhe sanft, Bernhard. Und bleib diesmal liegen.", "Die Schrift ist weg. Sieht aus wie abgeleckt.", "Familie Kröger. Sieben Personen, ein Abendessen.",
  "Elfriede. Sie war die Einzige, die ihren Kuchen mochte.", "Müller, der Müller. Nicht verwandt.", "Leopold. Blieb zum Essen.", "Anton Reiß, Jäger. Der Hirsch war schneller.", "Hier wird nicht geraucht.", "Paula Thiel. Rechnung noch offen.", "Zum Gedenken an das linke Bein von Heinrich Voss.", "Klara. Hört jedes Wort.",
  "Drei Namen, zwei davon durchgestrichen.", "Hier liegt noch keiner. Wir sind früh dran.", "Fritz. Er wollte nur kurz nachsehen."];
const spill = (x, y, list) => { for (const [id, min, max, odds = 1] of list) if (Math.random() < odds) dropItem(HERE[id]?.[tileAt(x, y).land?.level ?? 0] ?? id, min + Math.floor(Math.random() * (max - min + 1)), x * TILE + 8, y * TILE + 18, { vy: 0.5 }); };
const useOnce = (x, y, text, list, name = "cut") => { taken.add(x + "," + y); refreshTile(x, y); sound(name); toast(text, 2400); spill(x, y, list); villageTheft(x, y); save(); };
const talkOf = (words, x, y, salt = 950) => words[Math.floor(random(x, y, salt) * words.length)];
const thingSaid = new Map(), nextOf = (words, x, y) => { const key = x + "," + y, n = thingSaid.get(key) ?? 0; thingSaid.set(key, n + 1); return words[Math.min(n, words.length - 1)]; };
Object.assign(DEEDS, {
  grab: { minor: true, act(x, y) { toast(talkOf(GRAVE_WORDS, x, y), 3400); sound("cut", null, 0.4); } },
  kannenpflanze: { once: true, act(x, y, tile, used) {
    if (used) { toast("Die hat noch zu tun.", 1500); return; }
    hurtHero(1, x * TILE + 8, y * TILE + 8, { cause: "Eine Kannenpflanze", pierce: true, push: 1.4 }); useOnce(x, y, "Zugeschnappt! Der Finger ist noch dran, und irgendwas war da drin.", [["zahn", 1, 4], ["knochen", 1, 1, 0.5], ["kieselpfeil", 2, 4, 0.4], ["fetzen", 1, 1, 0.4]], "bite");
  } },
  torfstapel: { gone: true, act(x, y) { useOnce(x, y, "Trockener Torf. Der brennt so gut wie Kohle.", [["kohle", 2, 4]]); } },
  holzstapel: { gone: true, act(x, y) { useOnce(x, y, "Die brauchen das bestimmt nicht mehr. Obwohl, es ist frisch gehackt.", [["lindrelholz", 2, 3], ["stick", 1, 2]]); } },
  karren: { once: true, act(x, y, tile, used) { if (used) toast("Leer. Ein Rad fehlt auch.", 1500); else useOnce(x, y, "Unter der Plane hat jemand vorgesorgt.", [["eingemachtes", 1, 1, 0.6], ["samen", 1, 3, 0.6], ["erz", 1, 2, 0.6], ["fackel", 1, 2, 0.5], ["zahn", 1, 4, 0.6]]); } },
  schneemann: { gone: true, act(x, y) { // beim dritten Mal guckt man eben doch rein
    const n = thingSaid.get(x + "," + y) ?? 0; if (n < 2) { toast(nextOf(["Er hat Zähne. Die sind nicht aus Kohle.", "Unter dem Schnee ist es warm."], x, y), 2400); sound("stepSnow"); return; }
    burst(x * TILE + 8, y * TILE + 8, 8, SNOW, 26, 1.3); useOnce(x, y, "Innen steht ein Paar Stiefel. Die Füße sind noch drin.", [["knochen", 2, 3], ["zahn", 3, 6], ["fetzen", 1, 2]], "break"); shockMind(6);
  } },
  waesche: { gone: true, act(x, y) { useOnce(x, y, "Steif gefroren und trotzdem noch feucht. Fünf gleiche Hemden.", [["fetzen", 2, 4]]); } },
  scheuche: { minor: true, act(x, y) { toast(nextOf(["Der Mantel ist gut. Der Kopf eher nicht.", "Sie hat sich doch eben noch andersrum gedreht.", "In der Tasche steckt ein Zettel: Bitte nicht füttern."], x, y), 2400); } },
  brunnen: { act(x, y) { wishWell(x, y); } },
  eibe: { icon: "eibenbeere", minor: true, ready: (x, y) => !(gathered.get(x + "," + y) > clock), act(x, y) { gathered.set(x + "," + y, clock + 60 * 60 * 8); dropItem("eibenbeere", 1 + Math.floor(Math.random() * 3), x * TILE + 8, y * TILE + 14, { vy: 0.4 }); burst(x * TILE + 8, y * TILE + 4, 10, ["#223e3a", "#34584e"], 5, 0.7); sound("cut"); save(); } },
});
let wellAt = 0; // wann der Brunnen wieder antwortet
function wishWell(x, y) { // ein Zahn, ein Wunsch
  if (clock < wellAt) { toast("Unten kaut noch jemand.", 1600); return; }
  if (!countItem("zahn")) { toast(nextOf(["Du rufst rein. Zurück kommt deine Stimme, aber mit einer Frage.", "Unten steht etwas im Wasser und guckt hoch. Hättest du einen Zahn dabei?", "Man wirft hier wohl Zähne rein. Der Rand ist ganz voller Zahnabdrücke."], x, y), 3000); return; }
  takeItems("zahn", 1); inventoryChanged(); wellAt = clock + 60 * 25; sound("plop", null, 0.8); toast("Du wirfst einen Zahn rein und wünschst dir was.", 1800);
  cue(100, () => { const r = Math.random();
    if (r < 0.4) { calmMind(18); sound("mumble"); announce("Von unten sagt jemand höflich danke.", 2400); }
    else if (r < 0.75) { sound("splash"); burst(x * TILE + 8, y * TILE + 6, 12, ["#7c94ac", "#506478"], 12, 1.2); dropItem(...pickOne([["eingemachtes", 1], ["verband", 2], ["fackel", 3], ["knochenpfeil", 5]]), x * TILE + 8, y * TILE + 18, { vy: 0.8 }); announce("Es wirft was zurück.", 1800); }
    else if (r < 0.9) { shockMind(9); sound("giggle"); announce("Unten wird gelacht. Mehrstimmig.", 2400); }
    else { dropItem("zahn", 3, x * TILE + 8, y * TILE + 18, { vy: 0.8 }); sound("plop"); announce("Drei Zähne kommen zurück. Zwei davon sind nicht deiner.", 2600); }
  });
}
const SHUT_DOORS = { moor: "Die Tür steckt im Schlamm fest. Drinnen zählt jemand Glockenschläge.", friedhof: "Verschlossen. Durch den Spalt riecht es nach Blumen und altem Mann.", asche: "Die Luke ist heiß. Dahinter schaufelt einer.", dorf: "Abgeschlossen. Drinnen singen sie sehr leise, und zwar rückwärts.", haus: ["Zugenagelt. Von innen.", "Vernagelt. Auf einem Brett steht: Lieber nicht."] };
function usableBlock(tile, x, y, here) { // Türen, die (noch) nicht aufgehen
  const { block, land } = tile; if (block.deed || !block.door || x !== block.door[0] || y !== block.door[1] || block.home !== undefined) return null;
  return { ...here, icon: "tuer", use: () => { sound("wallhit", null, 0.5); toast(block.gate ? SHUT_DOORS[land.kind] : talkOf(SHUT_DOORS.haus, x, y), 2800); } };
}

// ZEICHNEN: Häuser und Türme, Zaun, Feuerlöcher
function gitterImage(tile, x, y) { if (tile.mask === undefined) { const joins = (dx, dy) => tileAt(x + dx, y + dy).object === "gitter"; tile.mask = joins(0, -1) * 1 + joins(1, 0) * 2 + joins(0, 1) * 4 + joins(-1, 0) * 8; } return images["gitter" + tile.mask]; }
function landsInView(more = 90) { // Gegenden, die ins Bild ragen
  if (camera.x > FAR * TILE) return []; const list = [];
  for (const x of [camera.x - more, camera.x + viewW + more]) for (const y of [camera.y - more, camera.y + viewH + more]) { const land = landField(Math.floor(x / TILE / LAND_FIELD), Math.floor(y / TILE / LAND_FIELD)); if (land && !list.includes(land)) list.push(land); }
  return list;
}
const BLOCK_SHIFT = { turm: 7, meiler: 4, kirche: 5, mausoleum: 5, leuchtturm: 8, wrack: 5 }; // eine leuchtende Fassung heißt wie die dunkle, nur mit 1 am Ende
ROW_PAINTERS.push(() => {
  for (const land of landsInView()) for (const block of land.blocks) {
    const image = images[block.art === "leuchtturm" ? "leuchtturm" + (beaconLit(land) ? 1 : 0) : block.art], left = block.left * TILE - (BLOCK_SHIFT[block.art] ?? 4), top = (block.bottom + 1) * TILE - image.height + 1;
    if (left > camera.x + viewW || top > camera.y + viewH || left + image.width < camera.x || top + image.height < camera.y) continue;
    const behind = hero.x + 13 > left && hero.x + 3 < left + image.width && hero.y + 4 > top && hero.y + 14 < block.top * TILE + 4; // die Figur steht dahinter
    inRow((block.bottom + 1) * TILE - 1, () => { if (behind) ctx.globalAlpha = 0.45; ctx.drawImage(image, left - camera.x, top - camera.y); ctx.globalAlpha = 1; });
    if (block.light) addLight("lantern", left + 4 + block.windows[0] * TILE + 8, (block.bottom + 1) * TILE - 13);
    if (block.gate === "asche") addLight("fire", block.door[0] * TILE + 8, block.bottom * TILE + 4);
    if (block.gate === "dorf") for (const at of [18, 32, 86, 100]) addLight("candle", left + at, (block.bottom + 1) * TILE - 24);
  }
});
const VENT_ROUND = 420, ventClock = (x, y) => loop(clock + Math.floor(random(x, y, 944) * VENT_ROUND), VENT_ROUND); // unter 300 ruhig, bis 360 glüht es, bis 402 kommt Feuer
function* ventsNear(land, x0, y0, x1, y1) { for (let cy = Math.floor(y0 / 5); cy <= Math.floor(y1 / 5); cy++) for (let cx = Math.floor(x0 / 5); cx <= Math.floor(x1 / 5); cx++) { const x = cx * 5 + 1 + Math.floor(random(cx, cy, 941) * 3), y = cy * 5 + 1 + Math.floor(random(cx, cy, 942) * 3); if (tileAt(x, y).vent) yield [x, y]; } }
const viewTiles = (more = 1) => [Math.floor(camera.x / TILE) - more, Math.floor(camera.y / TILE) - more, Math.floor((camera.x + viewW) / TILE) + more, Math.floor((camera.y + viewH) / TILE) + more];
ROW_PAINTERS.push(() => {
  for (const land of landsInView(0)) if (land.kind === "asche") for (const [x, y] of ventsNear(land, ...viewTiles(2))) {
    const t = ventClock(x, y), px = x * TILE + 8 - camera.x, py = y * TILE + 9 - camera.y;
    if (t < 300) { if (t % 90 < 50) addLight("ember", x * TILE + 8, y * TILE + 9); continue; }
    inRow(y * TILE + 9, () => {
      ctx.drawImage(images.glutloch1, px - 7, py - 7);
      if (t < 360) { const n = (t - 300) / 60; for (let i = 0; i < 3 + n * 6; i++) { ctx.fillStyle = i % 2 ? "#ffd866" : "#ff8a30"; ctx.fillRect(px - 5 + Math.floor(mix(i, clock >> 2, 7) * 10), py - Math.floor(mix(i, clock >> 1, 8) * 9 * n), 1, 2); } return; }
      const high = Math.min(1, (t - 360) / 5, (402 - t) / 8); if (high <= 0) return;
      for (let j = 0; j < 34 * high; j++) { const w = (6.5 - j * 0.12 + Math.sin(j * 0.7 - clock * 0.6) * 1.6) * high; ctx.fillStyle = "#c8401c"; ctx.fillRect(Math.round(px - w), py - j, Math.round(w * 2), 1); ctx.fillStyle = "#ff8a30"; ctx.fillRect(Math.round(px - w * 0.66), py - j, Math.round(w * 1.32), 1); if (j < 24) { ctx.fillStyle = "#ffe088"; ctx.fillRect(Math.round(px - w * 0.3), py - j, Math.max(1, Math.round(w * 0.6)), 1); } }
    }); addLight(t < 360 ? "candle" : "fire", x * TILE + 8, y * TILE + 2);
  }
});
function updateVents() {
  if (landHere?.kind !== "asche") return; const [hx, hy] = feet();
  for (const [x, y] of ventsNear(landHere, ...viewTiles(4))) {
    const t = ventClock(x, y), at = { x: x * TILE + 8, y: y * TILE + 8 }; if (t < 300 || t > 402) continue;
    if (t === 300) sound("ventwarn", at); else if (t === 360) { sound("vent", at); shakeScreen(heroFrom(at) < 60 ? 3 : 0); } if (t < 362 || t > 394) continue;
    if (Math.hypot(hx - at.x, hy - at.y) < 13 && !vitals.dead) { if (buffed("fire")) hint("fireproof", "Das kitzelt nur. Die Feuerlilie wirkt.", 2600); else hurtHero(1.5 + landHere.level * 0.4, at.x, at.y, { cause: "Feuer aus dem Boden", pierce: true, push: 3.4 }); }
    if (t % 10 === 2) for (const foe of foes) if (!foe.gone && !foe.hidden && foe.type !== "koehler" && foe.type !== "aschling" && Math.hypot(foe.x - at.x, foe.y - at.y) < foe.r + 9) { foe.hurt(5 * LEVEL_HP[foe.level], (foe.x - at.x) / 8, (foe.y - at.y) / 8, {}); if (!foe.gone) ignite(foe, 1, 6); }
  }
}

// EINSINKEN: Wer im Schlamm stehen bleibt, geht unter. Laufen hilft, Sonnentau auch
let sunk = 0, firmSpot = null, landHere = null, landFor = 0; // wie tief du steckst (0 bis 1), letzter fester Platz, Gegend unter dir und seit wann
const softAt = (x, y) => { const tile = tileAt(x, y); return tile.ground === "mire" && !tile.floor && !tile.thing && !tile.object; };
PACES.push(() => sunk > 0.02 && !buffed("feet") ? 0.72 - sunk * 0.3 : 1);
function updateSinking() {
  const [fx, fy] = feet(), x = Math.floor(fx / TILE), y = Math.floor(fy / TILE), soft = !inside && softAt(x, y) && !roll && !riding && !buffed("feet"); // Klapper wiegt fast nichts
  if (!soft) { sunk = Math.max(0, sunk - 0.05); if (!inside && !isSolid(x, y)) firmSpot = [hero.x, hero.y]; return; }
  if (vitals.dead) return; const held = grabbed?.foe.kind.swamp; sunk = Math.max(0.06, sunk + (held ? 1 / 170 : hero.moving ? -1 / 110 : 1 / 250));
  if (clock % 26 === 0) { sound("bubble", null, 0.3 + sunk * 0.6); burst(fx, fy + 3, 1, ["#645c3c", "#2d261c"], 2, 0.5); }
  if (sunk > 0.34) hint("sink", "Du sinkst ein! Nicht stehen bleiben. Auf den Stämmen und im Gras ist der Boden fest.", 4600, { now: true });
  if (sunk < 1) return;
  sunk = 0; vitals.safe = 0; const back = firmSpot; hurtHero(2, fx, fy, { cause: "Das Moor", pierce: true, push: 0 }); sound("gulp", null, 1.4); burst(fx, fy, 2, ["#645c3c", "#3a3224", "#221d16"], 22, 1.3);
  if (!vitals.dead && back) { [hero.x, hero.y] = back; vitals.stun = 30; announce("Im letzten Moment ziehst du dich raus. Ein Schuh voll Moor kommt mit.", 3000); }
}
function drawSunk(x, y) { // steckt die Figur im Schlamm, sieht man nur, was noch rausguckt
  if (sailing) { drawSailor(x, y); return; } if (riding) { drawRider(x, y); return; } if (seat) { drawSeated(x, y); return; } y -= hopLift(); const deep = hopping?.swim ? 8 : Math.round(sunk * 10); if (!deep || roll || vitals.dead) { drawHero(x, y); return; }
  ctx.save(); ctx.beginPath(); ctx.rect(x - 28, y - 34, 72, 49); ctx.clip(); drawHero(x, y + deep); ctx.restore(); if (hopping) return;
  ctx.fillStyle = "#645c3c"; ctx.fillRect(x + 2, y + 15, 12, 1); ctx.fillStyle = "#15120e"; ctx.fillRect(x + 1, y + 14, 2, 1); ctx.fillRect(x + 13, y + 14, 2, 1);
}

// IRRLICHTER: Ein blaues führt zu etwas, das jemand vergraben hat. Ein grünes führt dich dahin, wo es dich haben will
let wisp = null, nextWisp = 0;
function updateWisp() {
  if (wisp) {
    const { goal, blue } = wisp, far = heroFrom(wisp), [gx, gy] = goal; wisp.t++;
    if (landHere?.kind !== "moor" || far > 230 || vitals.dead) { wisp = null; nextWisp = clock + 60 * 50; return; }
    const left = Math.hypot(gx - wisp.x, gy - wisp.y); wisp.bob = Math.sin(clock / 13) * 3;
    if (left > 5) { if (far < 62) { const speed = far < 34 ? 1.5 : 0.95; wisp.x += (gx - wisp.x) / left * speed; wisp.y += (gy - wisp.y) / left * speed; } }
    else if (far < 26) { // angekommen
      sound("release", wisp, 0.7); burst(wisp.x, wisp.y, 8, blue ? ["#a8d8ff", "#5c80c8"] : ["#c8f078", "#5c8c34"], 16, 1); const { x, y } = wisp, level = landHere.level; wisp = null; nextWisp = clock + 60 * (130 + Math.random() * 90);
      if (blue) { announce("Das Licht geht aus. Darunter hat jemand etwas vergraben.", 2800); for (const [id, count] of [...rollLoot("chest", level), ["zahn", 4 + level * 2]]) dropItem(id, count, x, y, { vy: 0.4 }); sound("chest"); }
      else { announce("Das Licht geht aus. Es wollte dich nur hierhaben.", 2600, { now: true }); for (const side of [-1, 1]) riseHere("moorleiche", x + side * 26, y + 6, level); shockMind(5); }
    }
    if (clock % 5 === 0) particles.push({ x: wisp?.x ?? 0, y: wisp?.y ?? 0, z: 12 + (wisp?.bob ?? 0), vx: 0, vy: 0, vz: 0.12, fall: 0, life: wisp ? 24 : 0, color: blue ? "#a8d8ff" : "#c8f078", size: 1, glow: true }); return;
  }
  if (landHere?.kind !== "moor" || clock < nextWisp || landFor < 500 || fighting()) return; if (!nextWisp) { nextWisp = clock + 400; return; }
  const [hx, hy] = feet(), blue = Math.random() < 0.6, test = (a, r) => [hx + Math.cos(a) * r, hy + Math.sin(a) * r]; nextWisp = clock + 200;
  for (let n = 0; n < 30; n++) { // Anfang in Sichtweite, Ziel ein Stück weiter in dieselbe Richtung
    const a = Math.random() * 6.28, goal = test(a, 170 + Math.random() * 60), start = test(a + 0.2, 66), [gx, gy] = goal.map(v => Math.floor(v / TILE)), land = landAt(gx, gy); if (land !== landHere || isSolid(gx, gy) || (blue ? softAt(gx, gy) : !softAt(gx, gy)) || noWay(gx, gy)) continue;
    wisp = { x: start[0], y: start[1], goal: [gx * TILE + 8, gy * TILE + 8], blue, t: 0, bob: 0 }; sound("wisp", wisp); hint("wisp", "Da schwebt ein Licht überm Schlamm und wartet auf dich. Blau heißt was anderes als grün.", 4600); return;
  }
}
OVER_PAINTERS.push(() => { if (!wisp || (vitals.dead)) return; const px = Math.round(wisp.x - camera.x), py = Math.round(wisp.y - camera.y - 12 - wisp.bob), [mid, out] = wisp.blue ? ["#a8d8ff", "90, 140, 230"] : ["#c8f078", "110, 190, 60"], r = 5 + Math.round(Math.sin(clock / 9)); ctx.fillStyle = `rgba(${out}, 0.22)`; ctx.fillRect(px - r - 3, py - r, r * 2 + 6, r * 2); ctx.fillRect(px - r, py - r - 3, r * 2, r * 2 + 6); ctx.fillStyle = `rgba(${out}, 0.6)`; ctx.fillRect(px - 3, py - 2, 6, 4); ctx.fillRect(px - 2, py - 3, 4, 6); ctx.fillStyle = mid; ctx.fillRect(px - 1, py - 2, 2, 4); ctx.fillRect(px - 2, py - 1, 4, 2); });
Object.assign(LIGHTS, { wispA: makeLight(34, [0, 0, 0], 0.8), wispAGlow: makeLight(34, [110, 160, 255], 0.17), wispB: makeLight(34, [0, 0, 0], 0.8), wispBGlow: makeLight(34, [150, 230, 80], 0.15) });
ROW_PAINTERS.push(() => { if (wisp) addLight(wisp.blue ? "wispA" : "wispB", wisp.x, wisp.y - 12); });

// WETTER: blendet langsam über, wenn man in eine Gegend kommt
const moods = { moor: 0, asche: 0, friedhof: 0, dorf: 0, see: 0 }; let prints = []; // wie sehr man gerade drin ist, Fußspuren im Schnee
const fogLayer = (alpha, dx, dy) => { const wrap = v => ((v % FOG) + FOG) % FOG; ctx.globalAlpha = alpha; for (let y = -wrap(camera.y + dy); y < viewH; y += FOG) for (let x = -wrap(camera.x + dx); x < viewW; x += FOG) ctx.drawImage(fog, x, y); ctx.globalAlpha = 1; };
SKY_PAINTERS.push(() => {
  if (inside) return; const { moor, asche, friedhof, dorf, see } = moods, fall = (count, speed, paint) => { for (let i = 0; i < count; i++) { const span = viewH + 30, at = clock * (speed + i % 5 * speed * 0.16) + i * 97, round = Math.floor(at / span), y = at % span - 14; paint(i, loop(mix(i, round, 75) * (viewW + 40) + Math.sin(at / 26 + i) * 7 - camera.x, viewW + 16) - 8, y); } };
  if (moor > 0.02) { fogLayer(moor * 0.75, clock / 9, clock / 31); fogLayer(moor * 0.6, 60 - clock / 17, 40 - clock / 23); }
  if (see > 0.02) { fogLayer(see * 0.5, clock / 13, clock / 41); fogLayer(see * 0.32, 80 - clock / 25, 10); }
  if (friedhof > 0.02) { fogLayer(friedhof * 0.55, 20 + clock / 21, 0); ctx.globalAlpha = friedhof; fall(viewW * viewH / 1500, 5, (i, x, y) => { ctx.fillStyle = "rgba(168, 188, 208, 0.34)"; ctx.fillRect(Math.round(x), Math.round(y), 1, 4); }); ctx.globalAlpha = 1; }
  if (asche > 0.02) { ctx.globalAlpha = asche; fall(viewW * viewH / 900, 0.55, (i, x, y) => { ctx.fillStyle = i % 4 ? "#7c767c" : "#a8a2a8"; ctx.fillRect(Math.round(x), Math.round(y), i % 3 ? 1 : 2, 1); }); ctx.globalAlpha = 1; }
  if (dorf > 0.02) { ctx.globalAlpha = dorf; fall(viewW * viewH / 620, 0.75, (i, x, y) => { ctx.fillStyle = i % 3 ? "#c8d6e6" : "#f4f9ff"; ctx.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2); }); ctx.globalAlpha = 1; }
});
GROUND_PAINTERS.push(() => { for (const { x, y, t, side } of prints) { const px = Math.round(x - camera.x), py = Math.round(y - camera.y); if (px < -4 || py < -4 || px > viewW + 4 || py > viewH + 4) continue; ctx.fillStyle = `rgba(64, 80, 108, ${0.5 * Math.min(1, (1500 - t) / 400)})`; ctx.fillRect(px + (side ? 1 : -3), py, 2, 3); } });
function footprint(who, x, y) { if (tileAt(Math.floor(x / TILE), Math.floor(y / TILE)).ground !== "snow") return; who.side = !who.side; prints.push({ x, y, t: 0, side: who.side }); if (prints.length > 260) prints.shift(); }
const DISTANT = { moor: "Im $ blubbert etwas, und zwar im Takt.", asche: "Aus dem $ riecht es verbrannt.", friedhof: "Im $ läutet eine Glocke. Es ist weder Sonntag noch sonst was.", dorf: "Im $ steigt Rauch aus ein paar Schornsteinen.", see: "Im $ riecht es nach Fisch. Nach sehr großem Fisch." };
const ARRIVAL = { moor: "Der Boden gibt nach. Auf den Baumstämmen bist du sicher. Im Schlamm bleib bloß nicht stehen.", asche: "Hier hat es gebrannt, und so richtig aufgehört hat es nie. Wo der Boden glüht, geh weg.", friedhof: "Ein Friedhof. Wenn die Glocke läutet, solltest du nicht zwischen den Gräbern stehen.", dorf: "Hier wohnt noch jemand. Sie tun so, als wärst du nicht da. Lass sie ruhig dabei.", see: "Ein See. In der Mitte steht ein Leuchtturm. Ohne Boot kommst du da nicht hin." };
let hinted2 = new Set(); // Gegenden, die sich schon von Weitem gemeldet haben
function updateLandMood() {
  if (clock % 6 === 0) { const [fx, fy] = feet(), now = inside ? null : landAt(Math.floor(fx / TILE), Math.floor(fy / TILE)); if (now !== landHere) { landHere = now; landFor = 0; } }
  if (landHere) landFor++; for (const kind in moods) moods[kind] = Math.max(0, Math.min(1, moods[kind] + (landHere?.kind === kind ? 1 : -1) / 100));
  for (const one of prints) one.t++; if (prints.length && prints[0].t > 1500) prints.shift();
  if (landHere?.kind === "dorf") { if (hero.moving && hero.walk % 11 === 5) footprint(hero, hero.x + 8, hero.y + 12); for (const foe of foes) if (!foe.gone && foe.walk > (foe.printAt ?? 0)) { foe.printAt = foe.walk + 16; if (!foe.kind.flies) footprint(foe, foe.x, foe.y); } }
  if (landHere?.kind === "asche" && clock % 9 === 0) particles.push({ x: camera.x + Math.random() * viewW, y: camera.y + Math.random() * viewH, z: 0, vx: (Math.random() - 0.5) * 0.4, vy: 0, vz: 0.35 + Math.random() * 0.4, fall: 0, life: 60, color: Math.random() < 0.5 ? "#ff8a30" : "#ffd866", size: 1, glow: true });
  if (landHere && landFor === 50 && !seenLands.has(landHere.id)) { seenLands.add(landHere.id); hint("land_" + landHere.kind, ARRIVAL[landHere.kind], 5600); announce(landHere.name, 1800); sound(landHere.kind === "friedhof" ? "toll" : "quiet", null, 0.6); save(); }
  if (clock % 240 === 0 && !inside && !landHere && clock > MINUTE * 4) { const tx = hero.x / TILE, ty = hero.y / TILE; // riecht oder hört man schon von Weitem
    for (const dx of [-60, 0, 60]) for (const dy of [-60, 0, 60]) { const land = landField(Math.floor((tx + dx) / LAND_FIELD), Math.floor((ty + dy) / LAND_FIELD)); if (!land || hinted2.has(land.id) || seenLands.has(land.id) || Math.hypot(land.x - tx, land.y - ty) > land.reach + 46) continue; hinted2.add(land.id); announce(DISTANT[land.kind].replace("$", directionOf(land.x - tx, land.y - ty)), 3600); return; } }
}
const nameHere = (tx, ty) => { if (tx > FAR) return inside?.stube?.name; return landAt(Math.round(tx), Math.round(ty))?.name; };
Object.assign(MAP_ICONS, {
  moor: mapIcon(p => { ball(p, 6.5, 8, 5.4, 3, ["#5c7058", "#3c4c3c", "#26301f"], 0.2); for (const x of [3, 6, 9]) { p.line(x, 8, x + (x - 6) * 0.3, 2, "l"); p.rect(x, 2, 1, 3, "t"); } }), asche: mapIcon(p => { p.line(6, 11, 6, 3, "k"); p.line(7, 11, 7, 3, "W"); p.line(6, 6, 2, 2, "W"); p.line(7, 5, 11, 2, "W"); for (const [x, y] of [[2, 10], [10, 9], [4, 7], [9, 5]]) p.put(x, y, "Z"); p.rect(3, 11, 7, 1, "Z"); }),
  friedhof: mapIcon(p => { p.rect(5, 1, 3, 10, "q"); p.rect(2, 3, 9, 3, "q"); p.rect(7, 1, 1, 10, "W"); p.rect(2, 5, 9, 1, "W"); p.rect(2, 11, 9, 1, "l"); }), dorf: mapIcon(p => { p.poly([[4, 3], [8, 7], [0.5, 7]], "1"); p.rect(2, 7, 5, 4, "T"); p.poly([[9, 1], [12.5, 5], [6, 5]], "w"); p.rect(7, 5, 5, 6, "t"); p.rect(9, 7, 2, 2, "z"); }),
});
WORLD_MARKS.push(() => { const list = []; for (const id of seenLands) { const land = landField(...id.split(",").map(Number)); if (land) list.push({ icon: land.kind, x: land.x + 0.5, y: land.y + 0.5, name: land.name }); } return list; });
Object.assign(SOUNDS, {
  stepMire: [0.3, 0, () => [rush(chance(420, 560), 240, 0.12, 1, { q: 1.4, attack: 0.03 }), sing("sine", chance(170, 230), 95, 0.1, 0.4, { at: 0.03 })]], stepSnow: [0.26, 0, () => [rush(chance(3000, 3900), 1700, 0.07, 0.7, { q: 1.6 }), rush(chance(1500, 2100), 1000, 0.09, 0.6, { at: 0.035, q: 1.2 })]], stepAsh: [0.2, 0, () => [rush(chance(1300, 1700), 600, 0.1, 0.8, { q: 0.6, attack: 0.02 })]],
  toll: [0.85, 0.85, ...bell(98, 3.6, 0.5), ...bell(147, 2.8, 0.22, 0.01), thump(92, 60, 0.2, 0.5)], ventwarn: [0.4, 0.15, rush(180, 420, 0.9, 1, { attack: 0.5, trem: [14, 0.6], ...low }), rush(3600, 5200, 0.8, 0.3, { attack: 0.4 })], vent: [0.6, 0.25, rush(260, 900, 0.5, 1.2, { attack: 0.03, q: 0.6 }), rush(2400, 1100, 0.4, 0.5, { attack: 0.02 }), thump(84, 40, 0.3, 0.8)],
  wisp: [0.32, 0.8, sing("sine", 660, 880, 0.9, 0.4, { attack: 0.3, vib: [6, 14] }), sing("sine", 990, 1320, 0.8, 0.2, { attack: 0.35, vib: [7, 18] })], stone: [0.5, 0.2, rush(340, 210, 0.42, 1.1, { attack: 0.06, trem: [31, 0.8] }), rush(1500, 900, 0.3, 0.3, { attack: 0.05, trem: [43, 0.9] })],
});
STEPS.push(() => { updateLandMood(); updateSinking(); updateVents(); updateWisp(); });
remember("gegendlaune", () => ({ sprach: [...hinted2], wellAt }), data => { hinted2 = new Set(data?.sprach); wellAt = data?.wellAt ?? 0; sunk = 0; firmSpot = null; landHere = null; landFor = 0; wisp = null; nextWisp = 0; prints = []; thingSaid.clear(); for (const kind in moods) moods[kind] = 0; });
