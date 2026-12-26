// MÖBEL UND TROPHÄEN: Alles, was ein Zimmer gemütlich macht. Aufgestellt wird aus dem Baumenü (Zuhause hat drei Fächer), Teppich legt man im Hausbau.
// Je gemütlicher das Zimmer ist, in dem dein Bett steht, desto besser schläfst du.
const SHELVES = { alltag: "Alltag", moebel: "Möbel", wand: "Wand" }; let shelf = "alltag";
const shelfOf = id => THINGS[id]?.group ?? "alltag";
function shelfBoards() { // die drei Brettchen über den Rezepten
  if (craftTab !== "zuhause") return [];
  return Object.entries(SHELVES).map(([id, name]) => { const board = element("button", name, "shelf" + (id === shelf ? " selected" : "")); board.addEventListener("click", () => { shelf = id; craftPick = 0; showCraft(); }); return board; });
}
const homeArts = new Map(); // Bilder erst malen, wenn man sie braucht
function homeArt(key, make) { let image = homeArts.get(key); if (!image) homeArts.set(key, image = toImage(make(), { colors: RUIN_TONES })); return image; }
const closeUp = (image, top = 0) => { const icon = newCanvas(20, 20); icon.getContext("2d").drawImage(image, 10 - Math.ceil(image.width / 2), image.height - top < 20 ? 10 - ((image.height - top) >> 1) - top : -top); return icon.toDataURL(); }; // Ausschnitt für die Knöpfe

const FISH_TONES = { blindling: ["#e8e0f0", "#8c7c9c"], greyhecht: ["#a8b4c4", "#5c6878"], blutaal: ["#e8606c", "#8c1f34"], goldauge: ["#ffe08c", "#c88828"] };
const away = (x, y) => ["Abbauen", () => { const thing = placed.get(x + "," + y); if (thing) dismantle({ x, y, key: x + "," + y, thing }); }];
const rested = (thing, minutes) => { if (clock < (thing.next ?? 0)) return false; thing.next = clock + MINUTE * minutes; return true; }; // manches wirkt nur ab und zu

Object.assign(THINGS, {
  tisch: { name: "Tisch", text: "Leg etwas drauf, das du in der Hand hast. Wer am Tisch sitzt, wird vom Essen satter.", needs: { holz: 4 }, cozy: 2, touch: (x, y) => useTable(x, y),
    picture: (thing, x, y) => { const mask = (placed.get(`${x - 1},${y}`)?.id === "tisch" ? 1 : 0) + (placed.get(`${x + 1},${y}`)?.id === "tisch" ? 2 : 0); return homeArt("tisch" + mask, () => HOME_ART.tisch(mask)); },
    extra(thing, x, y) { const on = thing.items?.[0]; if (!on) return; ctx.drawImage(images[on.id], x * TILE - camera.x, y * TILE - 8 - camera.y); const light = THINGS[ITEMS[on.id].place]?.light; if (light && !roofHides(x, y)) addLight(flares(light, x, y), x * TILE + 8, y * TILE); } },
  stuhl: { name: "Stuhl", text: "Setz dich hin, dann bist du schneller wieder bei Kräften.", needs: { holz: 2 }, cozy: 1, touch: (x, y) => sitDown(x, y), picture: (thing, x, y) => { const back = facesTable(x, y) ? 1 : 0; return homeArt("stuhl" + back, () => HOME_ART.stuhl(back)); } },
  sessel: { name: "Ohrensessel", text: "Nirgends kommst du so schnell wieder zu dir. Außer im Bett.", needs: { holz: 3, fetzen: 4 }, cozy: 3, touch: (x, y) => sitDown(x, y), art: () => HOME_ART.sessel() },
  regal: { name: "Regal", text: "Hat sechs Fächer, und man sieht, was drinsteht.", needs: { holz: 6 }, cozy: 2, slots: 6, touch: (x, y) => openChest(x, y),
    picture: thing => { const ids = (thing.items ?? []).map(slot => slot?.id ?? ""); return homeArt("regal" + ids, () => HOME_ART.regal(ids.map(id => id && shelfLook(id)))); } },
  buecher: { name: "Bücherregal", text: "Lesen beruhigt. Meistens jedenfalls.", needs: { holz: 6, fetzen: 3 }, cozy: 3, touch: (x, y) => readBook(x, y), art: () => HOME_ART.buecher() },
  leuchter: { name: "Kerzenleuchter", text: "Drei Kerzen aus Talg. Von wem, steht nicht dabei.", needs: { mooskupferbarren: 1, knochen: 2 }, cozy: 2, light: "lantern", up: 22, touch: (x, y) => ask("Kerzenleuchter", "Das Wachs läuft einem immer genau auf den Daumen.", ["Brennen lassen"], away(x, y)), picture: (thing, x, y) => { const n = clock + x * 7 >> 4 & 1; return homeArt("leuchter" + n, () => HOME_ART.leuchter(n)); } },
  blumentopf: { name: "Blumentopf", text: "Was da rauswächst, siehst du erst, wenn er steht.", needs: { pebble: 3, samen: 1 }, cozy: 1.5, fresh: () => ({ look: Math.floor(Math.random() * 5) }), touch: (x, y) => usePot(x, y),
    picture: (thing, x, y) => { const look = thing.look ?? 0, open = look === 0 && Math.hypot(x * TILE - hero.x, y * TILE - hero.y) < 30 && (clock >> 4) % 3 > 0 ? 1 : 0; return homeArt("topf" + look + open, () => HOME_ART.blumentopf(look, open)); },
    extra(thing, x, y) { if (thing.look === 2) addLight("mushroom", x * TILE + 8, y * TILE - 2); if (thing.look === 3) { ctx.fillStyle = COLORS.k; ctx.fillRect(x * TILE + 7 + Math.round(Math.max(-1, Math.min(1, (hero.x - x * TILE) / 20))) - camera.x, y * TILE - 5 + Math.round(Math.max(-1, Math.min(1, (hero.y - y * TILE) / 20))) - camera.y, 2, 2); } } },
  wandspiegel: { name: "Spiegel", text: "Davor kannst du dich umziehen und dir die Haare machen.", needs: { holz: 3, greyeisenbarren: 1 }, cozy: 2, touch: (x, y) => RUIN_PARTS.spiegel.act(x, y), picture: () => { const n = mirrorView(); return homeArt("spiegel" + n, () => RUIN_ART.spiegel(n)); } },
  pendeluhr: { name: "Standuhr", text: "Sie läuft rückwärts, und zwar auf den nächsten Blutmond zu.", needs: { holz: 5, mooskupferbarren: 1 }, cozy: 2, touch: (x, y) => ask("Standuhr", clockWords(), ["Aha"], away(x, y)), picture: () => { const n = Math.floor(clock / 30) & 3; return homeArt("uhr" + n, () => RUIN_ART.standuhr(n)); } },
  fischglas: { name: "Fischglas", text: "Setz einen Fisch rein, den du geangelt hast.", needs: { holz: 2, pebble: 4, kohle: 1 }, cozy: 2, touch: (x, y) => useBowl(x, y), picture: (thing, x, y) => { const id = thing.items?.[0]?.id, n = id ? Math.floor((clock + x * 31) / 34) & 3 : 0; return homeArt("glas" + (id ?? "") + n, () => HOME_ART.fischglas(FISH_TONES[id], n)); } },
  grammofon: { name: "Grammofon", text: "Spielt jede Musik, die du schon einmal gehört hast.", needs: { holz: 4, mooskupferbarren: 2, greyeisenbarren: 1 }, cozy: 3, touch: (x, y) => useDisc(x, y), picture: thing => { const n = thing.on ? clock >> 3 & 1 : 0; return homeArt("grammofon" + n, () => HOME_ART.grammofon(n)); } },
  kanonenofen: { name: "Kanonenofen", text: "Macht warm, und kochen kannst du auch darauf.", needs: { pebble: 6, greyeisenbarren: 2 }, cozy: 3, station: true, oven: 1.5, light: "hearth", up: 12, picture: () => { const n = Math.floor(clock / 7) % 3; return homeArt("ofen" + n, () => HOME_ART.kanonenofen(n)); } },
  knopf: { name: "Herr Knopf", text: "Ein Stofftier. Das rote Auge hast du angenäht, das andere war schon dran.", needs: { fetzen: 4, samen: 2 }, cozy: 2, touch: (x, y) => hugBear(x, y), picture: thing => { bearSeen.set(thing, clock); const n = siege ? 2 : vitals.mind < 35 ? 3 : thing.look ?? 0; return homeArt("knopf" + n, () => HOME_ART.kuschel(n)); } },
});
for (const id of ["tisch", "stuhl", "sessel", "regal", "buecher", "leuchter", "blumentopf", "wandspiegel", "pendeluhr", "fischglas", "grammofon", "kanonenofen"]) THINGS[id].group = "moebel"; THINGS.knopf.group = "alltag";
for (const recipe of RECIPES) if (recipe.at.includes("kamin")) recipe.at.push("kanonenofen");
STATION_SKINS.kanonenofen = "feuerstelle";

// AN DER WAND: Bilder, Traumfänger und Köpfe hängen nicht auf einer Kachel, sondern an der Wand darüber
let wallArt = new Map(), rugs = new Map(), heard = new Set(), cozyBest = {}; // "x,y" der Wand → was da hängt, "x,y" → Teppich, gehörte Musik, wie gemütlich es in welchem Zimmer schon war
const HEAD_NAMES = { wurzelvater: "Wurzelvaters Kopf", moosgraf: "Kopf vom Moosgrafen", schweigende: "Kopf der Schweigenden", greyvogt: "Kopf vom Greyvogt", schlaechter: "Kopf vom Schlächter", blutaebtissin: "Kopf der Blutäbtissin", pflanzer: "Kopf vom Pflanzer", letztesonne: "Die letzte Sonne, klein", schlick: "Kopf von Mutter Schlick", hausherr: "Kopf vom Hausherrn", ofenkopf: "Der Ofenkopf selbst", gelaeut: "Das Geläut, klein", heimweh: "Dein Zuhause, klein" };
const HEAD_WORDS = {
  wurzelvater: "Aus dem linken Ohr wächst schon wieder ein Zweig. Den musst du jeden Sonntag schneiden.", moosgraf: "Bei Regenwetter wird er grün. Auf der Rückseite klebt noch das Preisschild vom Helm.", schweigende: "Sie sagt immer noch nichts. Eigentlich ganz angenehmer Besuch.",
  greyvogt: "Das Auge ist aus Stein und guckt trotzdem, ob du die Schuhe ausziehst.", schlaechter: "An warmen Tagen riecht es hier nach Räucherkammer.", blutaebtissin: "Zum Abstauben brauchst du Handschuhe, wegen der Dornen.",
  pflanzer: "Im Hutband stecken noch Samen. Du hast sie gezählt, gestern waren es weniger.", letztesonne: "Ein bisschen warm ist sie noch. Man kann gut Socken darüber trocknen.", schlick: "Tropft. Deshalb steht der Eimer drunter.",
  hausherr: "Er hängt schief. Du könntest schwören, dass ihn das ärgert.", ofenkopf: "Hinter der Klappe liegt ein verkohlter Fäustling, Größe neun.", gelaeut: "Wenn die Tür zufällt, macht er ganz leise ding.", heimweh: "Ein Haus an der Wand von deinem Haus. Im kleinen Fenster brennt manchmal Licht.",
};
const headOf = id => id.startsWith("kopf_") ? id.slice(5) : null;
function headWon(id) { // welche Hüter und Hausherren sind schon besiegt? Zählt auch, was vor den Trophäen war
  if (id === "heimweh") return kehr.beaten; const kind = BOSSES.findIndex(one => one.id === id); if (kind >= 0) return defeated.has(kind);
  for (const [key, log] of cryptLog) if (log.boss) { const land = landField(...key.replace("verlies", "").split(",").map(Number)); if (land && CRYPTS[land.kind]?.boss === id) return true; } return false;
}
Object.assign(THINGS, {
  bild: { name: "Bild", text: "Kommt an eine Wand. Es gibt acht Motive, und jedes hat einen kleinen Haken.", needs: { holz: 2, fetzen: 1 }, hang: "nur" },
  traumfaenger: { name: "Traumfänger", text: "Häng ihn neben dein Bett. Dann bestimmst du, was du träumst.", needs: { stick: 3, fetzen: 2, zahn: 1 }, hang: "nur", cozy: 1.5 },
});
for (const id of Object.keys(HEADS)) THINGS["kopf_" + id] = { name: HEAD_NAMES[id], text: "Für die Wand. Auf einem Pfahl im Freien hält er wilde Monster ab.", needs: { holz: 2, knochen: 1 }, hang: "auch", cozy: 2, open: () => headWon(id), touch: (x, y) => ask(HEAD_NAMES[id], HEAD_WORDS[id], ["Stehen lassen"], away(x, y)),
  fits: () => [...wallArt.values(), ...placed.values()].some(one => one.id === "kopf_" + id) ? "Den hast du schon. Zwei davon glaubt dir keiner." : true, picture: () => homeArt("pfahl_" + id, () => paintHead(id, true)), extra: id === "letztesonne" ? (thing, x, y) => addLight("gleam", x * TILE + 8, y * TILE - 6) : null };
for (const id of ["bild", "traumfaenger", ...Object.keys(HEADS).map(id => "kopf_" + id)]) THINGS[id].group = "wand";
const PICTURE_WORDS = ["Die Hütte sieht aus wie deine. Nur die Tür ist auf der anderen Seite.", "Öl auf Leinwand. Einen Onkel Friedhelm hattest du nie.", "Wenn der Mond auf dem Bild rot wird, dauert es draußen auch nicht mehr lange.", "Linsensuppe mit Würstchen. Der Maler hatte offenbar Hunger.", "Er dreht den Kopf dahin, wo du gerade stehst. So sind Hirsche eben.", "Unten rechts steht der Titel: Montag.", null, "Ein Zimmer mit offener Tür. Mehr ist da nicht drauf."];
const SHIP_WORDS = ["Ein Schiff, so weit weg, dass man die Segel kaum sieht.", "Das Schiff ist größer als gestern. Vielleicht liegt es am Licht.", "An der Reling steht einer und winkt.", "Nur noch Wasser. Der Rahmen ist unten ganz nass."];
function pictureLook(entry) { // was auf dem Bild gerade anders ist
  const { look, far = 0 } = entry; return look === 2 ? moon.up || moon.next - clock < MINUTE * 4 && moon.next > 0 ? 1 : 0 : look === 4 ? hero.x < entry.x * TILE ? 1 : 0 : look === 6 ? far : look === 7 ? entry.guest ? 1 : 0 : 0;
}
function artImage(entry) {
  if (entry.id === "traumfaenger") { const full = entry.full ? 1 : 0; return homeArt("faenger" + full, () => HOME_ART.traumfaenger(full)); }
  const head = headOf(entry.id); if (head) return homeArt("kopf_" + head, () => paintHead(head)); const more = pictureLook(entry); return homeArt("bild" + entry.look + more, () => paintPicture(entry.look, more));
}
const hangWall = (x, y) => { // hat diese Wand vorne Platz?
  if (x >= FAR) { const cell = cellAt(x, y), front = tileAt(x, y + 1); return cell?.hall === 0 && y === cell.top + 1 && !tileAt(x, y).part && !front.part && !front.thing?.fixed && front.object !== "wall" && front.ground !== "void" && !!roomAt(x, y + 1); }
  return placed.get(x + "," + y)?.id === "wand" && !joinsAt(x, y + 1);
};
const canHang = (x, y) => hangWall(x, y) && !wallArt.has(x + "," + y), hangLift = x => x >= FAR ? 8 : 0;
function hangUp(x, y, id) {
  const used = [...wallArt.values()].filter(one => one.id === "bild").map(one => one.look), free = PICTURES.map((_, i) => i).filter(i => !used.includes(i));
  wallArt.set(x + "," + y, { id, x, y, ...(id === "bild" && { look: free.length ? pickOne(free) : Math.floor(Math.random() * PICTURES.length) }), ...(id === "traumfaenger" && { mode: "keine" }) });
  if (id === "traumfaenger") hint("faenger", "Tipp ihn an, dann kannst du einstellen, was er durchlässt.", 4600, { now: true });
}
function takeDown(x, y, fell = false) { // abnehmen, oder die Wand ist weg
  const key = x + "," + y, entry = wallArt.get(key); if (!entry) return; wallArt.delete(key);
  for (const [id, count] of Object.entries(THINGS[entry.id].needs)) dropItem(GROUPS[id]?.[0] ?? id, count, x * TILE + 8, (y + 1) * TILE + 9); sound(fell ? "break" : "unbuild", { x: x * TILE + 8, y: y * TILE + 8 }); inventoryChanged();
}
function loosen(x, y) { if (wallArt.size) for (const [i, j] of [[x, y], [x, y - 1]]) if (wallArt.has(i + "," + j) && !hangWall(i, j)) takeDown(i, j, true); } // Wand abgerissen oder zugebaut
function placeView(x, y) { // Vorschau beim Aufstellen
  const id = placing, { hang, art, picture } = THINGS[id]; if (!hang) return { image: PROPS[id] ?? (art ? homeArt(id, art) : picture?.({}, x, y)), lift: 0 };
  const wall = hang === "nur" || canHang(x, y); return { image: wall ? artImage({ id, look: 0 }) : picture({}, x, y), lift: wall && canHang(x, y) ? hangLift(x) : 0 };
}
ROW_PAINTERS.push(() => {
  for (const entry of wallArt.values()) {
    const { x, y } = entry, left = x * TILE - camera.x, bottom = (y + 1) * TILE - camera.y; if (left < -30 || left > viewW + 20 || bottom < -10 || bottom > viewH + 40) { entry.unseen = true; continue; }
    if (entry.unseen) { entry.unseen = false; if (entry.look === 7) entry.guest = Math.random() < 0.22; } const image = artImage(entry);
    overRow(y, () => {
      const at = Math.round(left + 8 - image.width / 2), top = bottom - image.height - hangLift(x) + (entry.id === "bild" ? -1 : 1); ctx.drawImage(image, at, top);
      if (entry.id === "bild" && entry.look === 1) { const see = Math.max(-1, Math.min(1, Math.round((hero.x - x * TILE) / 26))); ctx.fillStyle = "#f0ece0"; ctx.fillRect(at + 7, top + 6, 3, 1); ctx.fillRect(at + 11, top + 6, 3, 1); ctx.fillStyle = COLORS.k; ctx.fillRect(at + 8 + see, top + 6, 1, 1); ctx.fillRect(at + 12 + see, top + 6, 1, 1); }
      if (entry.id === "kopf_letztesonne") addLight("gleam", x * TILE + 8, y * TILE + 4);
    });
  }
});
NEARBY.push((x, y) => {
  if (!wallArt.size || x === undefined && hero.dir !== "up") return null; const [fx, fy] = frontTile();
  for (const [i, j] of x === undefined ? [[fx, fy]] : [[x, y], [x, y + 1]]) if (wallArt.has(i + "," + j) && Math.hypot(i * TILE - hero.x, (j + 1) * TILE - hero.y) < 46) return { x: i, y: j, left: i, top: j, wide: 1, high: 1, use: () => touchArt(i, j), icon: "hand", minor: true };
  return null;
});
function touchArt(x, y) {
  const entry = wallArt.get(x + "," + y), head = headOf(entry.id), down = ["Abnehmen", () => takeDown(x, y)];
  if (head) { ask(HEAD_NAMES[head], HEAD_WORDS[head], ["Hängen lassen"], down); return; } if (entry.id === "traumfaenger") { askCatcher(entry, down); return; }
  const { look, far = 0 } = entry; ask(PICTURES[look].name, look === 6 ? SHIP_WORDS[far] : look === 7 && entry.guest ? "In der Tür auf dem Bild steht jemand. Der war vorhin nicht da." : PICTURE_WORDS[look], ["Hängen lassen"], ["Anderes Motiv", () => { entry.look = (look + 1) % PICTURES.length; delete entry.far; entry.guest = false; sound("page"); save(); touchArt(x, y); }], down);
}
// Traumfänger: keine Albträume, jede Nacht einer, oder ein bestimmter, wenn man alle kennt
const catcherNear = () => { if (!bed) return null; const [bx, by] = bed.split(",").map(Number); return [...wallArt.values()].find(one => one.id === "traumfaenger" && Math.abs(one.x - bx) < 5 && Math.abs(one.y - by) < 5) ?? null; };
function askCatcher(entry, down) {
  const all = Object.keys(NIGHTMARES), know = all.every(id => dreams.won[id]), set = mode => () => { entry.mode = mode; entry.full = false; sound("chime", null, 0.5); toast(mode === "keine" ? "Heute Nacht bleibt er zu." : mode === "alle" ? "Die Federn stehen auf einmal ganz still." : `Heute Nacht: ${NIGHTMARES[mode].name}.`, 2400); save(); };
  ask("Traumfänger", [entry.full ? "Im Netz hängt etwas und zappelt noch. Lass es lieber drin." : "In den Fäden hängen drei Haare. Deine sind es nicht.", entry.mode === "keine" ? "Zurzeit lässt er keinen Albtraum durch." : entry.mode === "alle" ? "Zurzeit lässt er jede Nacht einen durch." : `Heute Nacht kommt: ${NIGHTMARES[entry.mode].name}.`],
    ["Keine Albträume", set("keine")], ["Jede Nacht einer", set("alle")], know && ["Aussuchen", () => ask("Welcher Traum?", "Du kennst sie ja inzwischen alle.", ...all.map(id => [NIGHTMARES[id].name, set(id)]))], down);
}
function dreamWish() { const one = catcherNear(); if (!one) return null; if (one.mode === "keine") one.full = true; return one.mode; } // wird kurz vor dem Aufwachen gefragt

// TEPPICH: 1 Fetzen je Kachel, liegt unter den Möbeln
let rugPick = "lindrel"; const RUG_NAMES = { lindrel: "Moosgrün", eldgrey: "Graublau", greyred: "Rot", aurgrey: "Gold" };
const RUG_SIDES = [[0, -1], [1, 0], [0, 1], [-1, 0], [1, -1], [1, 1], [-1, 1], [-1, -1]];
const freeRugs = (x, y) => { for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const near = rugs.get(`${x + i},${y + j}`); if (near) near.mask = undefined; } };
const rugFits = (x, y) => { const { thing, ground, floor } = tileAt(x, y); return mayPlace(x, y) && !wayAt(x, y) && !rugs.has(x + "," + y) && !(ground === "water" && !floor) && (thing ? !THINGS[thing.id].part || THINGS[thing.id].walk && thing.id !== "grube" : !isSolid(x, y)); };
function layRug(x, y) {
  if (!rugFits(x, y)) return false; if (!countItem("fetzen")) { if (clock - noWoodAt > 90) toast("Dir fehlen Fetzen.", 1000); noWoodAt = clock; return false; }
  takeItems("fetzen", 1); rugs.set(x + "," + y, { wood: rugPick }); freeRugs(x, y); burst(x * TILE + 8, y * TILE + 12, 1, [RUGS[rugPick][1], RUGS[rugPick][2]], 4, 0.6); sound("build", null, 0.6); inventoryChanged(); return true;
}
function liftRug(x, y) {
  const key = x + "," + y, rug = rugs.get(key); if (!rug) return false; rugs.delete(key); freeRugs(x, y); if (addItem("fetzen")) dropItem("fetzen", 1, x * TILE + 8, y * TILE + 10);
  burst(x * TILE + 8, y * TILE + 10, 2, RUGS[rug.wood], 5, 0.8); sound("unbuild", null, 0.7); inventoryChanged(); return true;
}
function drawRugs(x0, y0, x1, y1) {
  if (rugs.size) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const rug = rugs.get(x + "," + y); if (!rug) continue; const mask = rug.mask ??= RUG_SIDES.reduce((sum, [dx, dy], bit) => sum + (rugs.get(`${x + dx},${y + dy}`)?.wood === rug.wood ? 1 << bit : 0), 0);
    ctx.drawImage(homeArt("teppich" + rug.wood + mask, () => paintRug(RUGS[rug.wood], mask)), x * TILE - camera.x, y * TILE - camera.y);
  }
}
const rugIcon = () => { const icon = newCanvas(20, 20); icon.getContext("2d").drawImage(homeArt("teppich" + rugPick + 0, () => paintRug(RUGS[rugPick], 0)), 2, 2); return icon.toDataURL(); };

// SITZEN
let seat = null; // { x, y, up, t, back }
const facesTable = (x, y) => placed.get(`${x},${y - 1}`)?.id === "tisch";
const atTable = () => !!seat && [[0, -1], [1, 0], [0, 1], [-1, 0]].some(([dx, dy]) => placed.get(`${seat.x + dx},${seat.y + dy}`)?.id === "tisch");
const SEAT_WORDS = ["Der Stuhl knarzt. Kurz, lang, kurz. Zufall, oder?", "Eigentlich wolltest du noch Holz holen.", "Du merkst erst jetzt, wie weh dir die Füße tun.", "Unterm Sitz klebt ein alter Kaugummi. Von dir ist der nicht.", "Von hier aus sieht man, dass die Wand schief ist."];
function sitDown(x, y) {
  if (seat || vitals.dead || roll) return; if (fighting()) { toast("Zum Hinsetzen ist gerade ein schlechter Moment.", 1800); return; } const up = facesTable(x, y), soft = placed.get(x + "," + y)?.id === "sessel";
  seat = { x, y, up, soft, t: 0, back: [hero.x, hero.y] }; swing = null; action.held = false; Object.assign(hero, { x: x * TILE, y: y * TILE + (up ? -3 : 2), dir: up ? "up" : "down", moving: false, walk: 0 }); sound(soft ? "heave" : "creak", null, 0.5);
  hint("sitzen", "Zum Aufstehen lauf einfach los. Möbel räumst du im Hausbau mit Abriss wieder weg.", 4600, { now: true });
}
function standUp() {
  if (!seat) return; const { x, y, back } = seat; seat = null; const [bx, by] = blocked(...back) ? (([px, py]) => [px - 8, py - 11])(openTile(x, y + 1)) : back; Object.assign(hero, { x: bx, y: by });
}
STEPS.push(() => {
  if (!seat) return; const input = readInput(), { x, y } = seat, id = placed.get(x + "," + y)?.id;
  if (input.x || input.y || roll || swing || vitals.dead || travel || sleeping || building || placing || clock - vitals.hurtAt < 4 || !["stuhl", "sessel"].includes(id)) { standUp(); return; }
  seat.t++; if (seat.t % 3 === 0) vitals.stamina = Math.min(maxStamina(), vitals.stamina + 1); if (seat.t % (seat.soft ? 14 : 26) === 0) calmMind(1);
  if (seat.t === 60 * 9 && !panel && Math.random() < 0.6) toast(pickOne(SEAT_WORDS), 3200); if (seat.soft && seat.t > 60 * 24 && seat.t % 110 === 0) floatText("z", hero.x + 12, hero.y - 4, "#a8c0e4"); // eingenickt
});
function drawSeated(x, y) { const lift = seat.up ? 10 : seat.soft ? 6 : 4; ctx.save(); ctx.beginPath(); ctx.rect(x - 28, y - 44, 72, 58 - lift); ctx.clip(); drawHero(x, y - lift); ctx.restore(); }

// TISCH, REGAL, FISCHGLAS, TOPF
function useTable(x, y) {
  const thing = placed.get(x + "," + y), on = thing.items?.[0], slot = slots[selected];
  if (on) { const { id, count, ...extra } = on; if (addItem(id, count, Object.keys(extra).length ? extra : undefined)) { toast("Rucksack ist voll"); return; } thing.items = null; toastGain(id, count); sound("pick"); inventoryChanged(); return; }
  if (!slot) { ask("Tisch", "Nichts drauf außer ein paar Krümeln. Nimm etwas in die Hand und tipp den Tisch an, dann legst du es hin.", ["Stehen lassen"], away(x, y)); return; }
  const { id, count, ...extra } = slot; thing.items = [{ id, count: 1, ...extra }]; useUp(selected); sound("place", null, 0.6); inventoryChanged();
}
const itemTones = new Map(); // die zwei häufigsten Farben eines Gegenstands
function shelfLook(id) {
  if (!itemTones.has(id)) {
    const image = images[id], data = image.getContext("2d").getImageData(0, 0, image.width, image.height).data, count = new Map();
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && data[i] + data[i + 1] + data[i + 2] > 120) { const key = "#" + [0, 1, 2].map(n => data[i + n].toString(16).padStart(2, "0")).join(""); count.set(key, (count.get(key) ?? 0) + 1); }
    const [a = "#a8987c", b = a] = [...count].sort((p, q) => q[1] - p[1]).map(([key]) => key), sum = hex => [1, 3, 5].reduce((all, at) => all + parseInt(hex.slice(at, at + 2), 16), 0), { eat, tool, gear, wear: worn } = ITEMS[id], form = eat ? 0 : tool || gear ? 2 : worn ? 3 : /holz|barren|erz|stick/.test(id) ? 1 : 3;
    itemTones.set(id, sum(a) > sum(b) ? [a, b, form] : [b, a, form]);
  } return itemTones.get(id);
}
const FISH_WORDS = { blindling: "Er schwimmt immer rechtsherum und stößt trotzdem jedes Mal an.", greyhecht: "Er guckt dich an, als hättest du Schulden bei ihm.", blutaal: "Das Wasser musst du öfter wechseln, es wird immer so rosa.", goldauge: "Nachts leuchtet das eine Auge. Das andere spart er sich." };
function useBowl(x, y) {
  const thing = placed.get(x + "," + y), fish = thing.items?.[0]?.id;
  if (fish) { ask("Fischglas", FISH_WORDS[fish], ["Zugucken", () => { if (rested(thing, 2)) { calmMind(10); toast("Er dreht ein paar Runden. Das tut dir gut.", 2200); } else toast("Er schläft gerade. Mit offenen Augen.", 2000); sound("bubble", null, 0.6); }], ["Rausholen", () => { if (addItem(fish)) { toast("Rucksack ist voll"); return; } thing.items = null; toastGain(fish, 1); sound("splash", null, 0.5); inventoryChanged(); }], away(x, y)); return; }
  const own = Object.keys(FISH_TONES).filter(id => countItem(id));
  ask("Fischglas", own.length ? "Wer soll einziehen?" : "Nur Wasser drin. Ein Fisch würde sich gut machen.", ...own.map(id => [ITEMS[id].name, () => { takeItems(id, 1); thing.items = [{ id, count: 1 }]; sound("splash", null, 0.6); toast(`${ITEMS[id].name} ist eingezogen.`, 2000); inventoryChanged(); }]), !own.length && ["Später mal"], away(x, y));
}
const POTS = ["Schnapper", "Fingerling", "Nixenhaar", "Guckblume", "Klingelkraut"];
function usePot(x, y) {
  const thing = placed.get(x + "," + y), look = thing.look ?? 0, keep = ["Stehen lassen"];
  if (look === 0 && countItem("fleisch") && clock >= (thing.next ?? 0)) { ask(POTS[0], "Sie schnappt nach deinem Ärmel. Fleisch wäre ihr lieber.", keep, ["Füttern", () => { if (!countItem("fleisch")) return; takeItems("fleisch", 1); thing.next = clock + MINUTE * 5; sound("bite"); const [id, n] = pickOne([["zahn", 2], ["samen", 2], ["knochen", 2], ["mooskupfererz", 1]]); cue(40, () => { dropItem(id, n, x * TILE + 8, y * TILE + 6, { vy: 0.8 }); sound("pop"); toast("Sie spuckt etwas aus.", 1800); }); inventoryChanged(); }], away(x, y)); return; }
  const [ghost] = ghosts, spot = ghost ?? (bed ? { x: +bed.split(",")[0] * TILE, y: +bed.split(",")[1] * TILE } : null);
  ask(POTS[look], [clock < (thing.next ?? 0) ? "Sie kaut noch." : "Sie schnappt nach deinem Ärmel. Fleisch wäre ihr lieber.", ghost ? `Die Finger zeigen nach ${directionOf(spot.x - hero.x, spot.y - hero.y)}. Da liegen deine Sachen.` : "Die Finger trommeln auf den Topfrand. Ihnen ist langweilig.", "Es leuchtet von selbst. Am besten steht es da, wo sonst keine Kerze hinkommt.", "Sie guckt, wo du hingehst. Beim Umziehen drehst du den Topf lieber zur Wand.", "Schleicht draußen etwas herum, bimmelt es. Meistens früher als der Hund."][look], keep, away(x, y));
}
STEPS.push(() => { // das Klingelkraut hört Schritte, die Standuhr tickt
  if (clock % 60 || panel || vitals.dead) return; if (clock % 120 === 0) { const watch = nearThing(thing => thing.id === "pendeluhr", 90); if (watch) sound(clock % 240 ? "tick" : "tock", { x: watch.x * TILE + 8, y: watch.y * TILE }, 0.35); }
  const herb = nearThing(thing => thing.id === "blumentopf" && thing.look === 4, 150); if (!herb || clock < (herb.thing.rang ?? 0)) return; if (herb.thing.rang > clock + MINUTE) herb.thing.rang = 0;
  if (foes.some(foe => !foe.gone && !foe.phantom && foe.state !== "sleep" && heroFrom(foe) < 330 && offScreen(foe.x, foe.y, 0))) { herb.thing.rang = clock + 60 * 25; sound("schelle", { x: herb.x * TILE + 8, y: herb.y * TILE }, 0.8); hint("klingelkraut", "Das Klingelkraut bimmelt. Da draußen ist jemand.", 3600, { now: true }); }
});

// BÜCHER
const BOOKS = [
  ["Das große Buch der Knoten", "Kapitel vier ist herausgerissen. Dafür liegt eine Quittung vom Bäcker drin: zwei Brote, ein Rosinenzopf."], ["Kochen für eine Person", "Auf Seite zwölf hat jemand mit Bleistift „für zwei“ danebengeschrieben und es später wieder ausradiert."],
  ["Vögel unserer Wälder", "Bei fast jedem Vogel steht „früher häufig“. Neben den Eichelhäher hat ein Kind ein Fragezeichen gemalt."], ["Was knackt denn da?", "Vierzig Seiten über Holz, das sich bei Kälte zusammenzieht. Das beruhigt tatsächlich ein bisschen."],
  ["Morsen in zehn Tagen", "Die Seiten für Tag eins bis neun sind ganz abgegriffen. Tag zehn klebt noch zusammen."], ["Die Försterstochter von Grauenfels", "Auf den ersten zweihundert Seiten regnet es. Dann kommt endlich ein Graf vor, aber der hat auch schlechte Laune."],
  ["Handbuch für Äxte", "Merke: Erst gucken, wer hinter dir steht, dann ausholen. Die Zeichnung dazu ist sehr genau."], ["Mein erstes Pilzbuch", "Alle Bilder sind bunt ausgemalt. Den giftigen hat das Kind Hüte aufgesetzt."],
  ["Winterfahrplan", "Abfahrt 7:12 Uhr, Ankunft siehe Rückseite. Auf der Rückseite ist Werbung für Hosenträger."], ["Hunde verstehen", "Wenn er bellt, ist jemand da. Hört er mitten im Bellen auf, soll man Kapitel neun lesen. Es hat acht Kapitel."],
  ["Fischsuppe, 99 Rezepte", "Das erste heißt Fischsuppe, das zweite Fischsuppe mit Zwiebel. Ab Nummer sechzig wird die Zwiebel wieder weggelassen."], ["Briefmarken 1890 bis 1914", "Das Album ist leer. Nur auf der letzten Seite klebt ein Stück Rinde, sauber beschriftet mit Datum."],
  ["Gutes Benehmen im Walde", "Man grüßt immer den Älteren zuerst. Wie man bei Bäumen das Alter feststellt, ohne unhöflich zu sein, steht nicht drin."], ["Bauernkalender", "Für heute steht da: Holz machen, Dach flicken, früh ins Bett. Für morgen auch."],
  ["Lexikon, Band M bis N", "Mond, Moor, Mops, Mörtel. Beim Mops hat sich jemand richtig Mühe gegeben."], ["Rechnen für die dritte Klasse", "Wenn drei Männer in den Wald gehen und zwei zurückkommen, wie viele Jacken hängen dann im Flur?"],
];
let bookAt = -1;
function readBook(x, y) {
  const thing = placed.get(x + "," + y); if (!thing) return; bookAt = bookAt < 0 ? Math.floor(Math.random() * BOOKS.length) : (bookAt + 1) % BOOKS.length; sound("page"); if (rested(thing, 2)) calmMind(8);
  ask("Bücherregal", [`„${BOOKS[bookAt][0]}“`, BOOKS[bookAt][1]], ["Zurückstellen"], ["Nächstes Buch", () => readBook(x, y)], away(x, y));
}
function clockWords() { return [`Du bist jetzt seit ${inWords(clock)} hier.`, moon.up ? "Die Zeiger stehen gerade still." : kehrHere() || !(moon.next > clock) || moon.next > clock + MINUTE * 60 ? "Der kleine Zeiger ist unterwegs verloren gegangen." : `Bis zum nächsten Blutmond sind es ungefähr ${inWords(moon.next - clock)}.`]; }

// GRAMMOFON
const DISCS = { wald0: "Lindrel im Regen", wald1: "Grauer Vormittag", wald2: "Rote Blätter", wald3: "Unter den Goldenen", zuhause: "Bratkartoffeln", taverne: "Brams Walzer", moor: "Nasse Socken", friedhof: "Blumen für Hedwig", asche: "Der Köhler hat Schicht", dorf: "Spieluhr, leicht kaputt", see: "Kein Grund", verlies: "Treppab", hoehle: "Tropfsteinpolka", kehr: "Bratkartoffeln rückwärts", falsch: "Zimmer frei", traum: "Kissen zu warm", mond: "Rot überm Dach", lauer: "Wer läuft da", kampf0: "Ärger am Waldrand", kampf1: "Ärger mit Zähnen", kampf2: "Ärger mit Schürze", kampf3: "Ärger im Keller", boss: "Hier wohnt schon einer", sturm: "Alle gegen die Tür", sieg: "Immer noch da" };
let discAt = 0, discSpot = null;
function discNow() { if (clock >= discAt || discAt > clock + 60) { discAt = clock + 24; discSpot = nearThing(thing => thing.id === "grammofon" && thing.on, 180); } return discSpot?.thing.on ? discSpot.thing.disc ?? "zuhause" : null; } // welche Platte man gerade hört, siehe 11zi
function useDisc(x, y) {
  const thing = placed.get(x + "," + y), list = Object.keys(DISCS).filter(id => heard.has(id)); if (!list.includes("zuhause")) list.unshift("zuhause"); thing.disc ??= "zuhause"; const at = Math.max(0, list.indexOf(thing.disc)), turn = n => () => { thing.disc = list[loop(at + n, list.length)]; thing.on = true; discAt = 0; sound("scratch", null, 0.25); save(); useDisc(x, y); };
  ask("Grammofon", [`${thing.on ? "Es läuft" : "Auf dem Teller liegt"}: ${DISCS[thing.disc]}.`, settings.musik === "aus" ? "Zu hören ist nichts. In den Optionen ist die Musik aus." : `${list.length} von ${Object.keys(DISCS).length} Platten hast du schon. Neue bekommst du, indem du irgendwo Musik hörst.`],
    [thing.on ? "Ausmachen" : "Auflegen", () => { thing.on = !thing.on; discAt = 0; sound("lever", null, 0.5); save(); }], ["Nächste", turn(1)], ["Vorige", turn(-1)], away(x, y));
}
STEPS.push(() => { if (clock % 40 === 0 && music.id && DISCS[music.id] && !heard.has(music.id)) { heard.add(music.id); save(); } });

// HERR KNOPF: Solange man hinsieht, sitzt er brav da
const bearSeen = new WeakMap(), BEAR_WORDS = ["Er riecht nach Heu und ein bisschen nach dir.", "Sein linker Arm ist frisch genäht. Du warst das nicht.", "Er war doch vorhin auf der anderen Seite.", "Unter ihm liegt ein Krümel von deinem Abendbrot.", "Er guckt zur Tür. Du guckst jetzt auch zur Tür."];
function hugBear(x, y) {
  const thing = placed.get(x + "," + y); thing.told = ((thing.told ?? -1) + 1) % BEAR_WORDS.length;
  ask("Herr Knopf", vitals.mind < 35 ? "Er sitzt verkehrt herum. Du drehst ihn um, und er sitzt wieder verkehrt herum." : BEAR_WORDS[thing.told], ["Drücken", () => { sound("heartbeat", null, 0.7); if (rested(thing, 3)) { calmMind(16); toast("Er drückt zurück. Bestimmt nur die Füllung.", 2600); } else toast("Er hat für heute genug.", 1800); }], ["Sitzen lassen"], away(x, y));
}
function stirBears() { // wenn keiner guckt, rutscht er ein Stück
  for (const [key, thing] of [...placed]) if (thing.id === "knopf" && bearSeen.has(thing) && clock - bearSeen.get(thing) > 100) {
    bearSeen.delete(thing); thing.look = Math.random() < 0.5 ? 1 : 0; if (Math.random() > 0.45) continue; const [x, y] = key.split(",").map(Number), room = roomAt(x, y);
    const free = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x + dx, y + dy]).filter(([i, j]) => canPlace(i, j, "knopf") && roomAt(i, j) === room && !AROUND.some(([dx, dy]) => placed.get(`${i + dx},${j + dy}`)?.id === "tuer")); if (!free.length) continue;
    const [i, j] = pickOne(free); placed.delete(key); refreshTile(x, y); placed.set(i + "," + j, thing); refreshTile(i, j); save();
  }
}
STEPS.push(() => { if (clock % 60 === 0) stirBears(); });

// KÖPFE AUF PFÄHLEN halten wilde Monster fern
const scaredOff = (px, py) => { for (const [key, thing] of placed) if (thing.id.startsWith("kopf_")) { const [x, y] = key.split(",").map(Number); if (Math.hypot(x * TILE + 8 - px, y * TILE + 8 - py) < 20 * TILE) return true; } return false; };

// GEMÜTLICHKEIT: Jedes Möbel zählt, das zweite der gleichen Sorte nur noch halb, das dritte ein Viertel
const COZY_LEVELS = [{ name: "kahl wie ein Stall", from: 0, minutes: 0, hearts: 0, save: 0 }, { name: "ganz ordentlich", from: 6, minutes: 3, hearts: 0, save: 3 }, { name: "wohnlich", from: 12, minutes: 5, hearts: 1, save: 6 }, { name: "gemütlich", from: 19, minutes: 7, hearts: 2, save: 9 }, { name: "richtig schön", from: 27, minutes: 10, hearts: 3, save: 12 }];
const COZY = { bett: 2, kiste: 1, lagerfeuer: 1, laterne: 1, fackel: 0.5, grinser: 1, funkgeraet: 1, kamin: 0 }, HUT_COZY = 6; // Kamin, Uhr, Spiegel und Teppich in der Hütte
function cozyRoom(room) { // { points, level, wish }
  if (!room) return { points: 0, level: 0, wish: "Ein Dach über dem Kopf wäre schon mal ein Anfang." }; const count = {}, hut = room.hall?.hall === 0; let points = hut ? HUT_COZY : 0, floor = 0, rug = 0, light = hut, warm = hut;
  for (const key of room.tiles) { const thing = placed.get(key), kind = thing && THINGS[thing.id]; if (floors.has(key)) floor++; if (rugs.has(key)) rug++; if (!kind || kind.part) continue; count[thing.id] = (count[thing.id] ?? 0) + 1; if (kind.light) light = true; if (["kanonenofen", "lagerfeuer"].includes(thing.id)) warm = true; points += (kind.cozy ?? COZY[thing.id] ?? 0) * [1, 0.5, 0.25][Math.min(2, count[thing.id] - 1)] * (count[thing.id] > 4 ? 0 : 1); }
  let panes = 0, hung = 0; for (const key of room.walls) { if (placed.get(key)?.id === "fenster") panes++; const entry = wallArt.get(key); if (entry && room.tiles.has(`${entry.x},${entry.y + 1}`)) hung += entry.id === "bild" ? 1.5 : THINGS[entry.id].cozy; }
  const share = hut ? 1 : floor / room.tiles.size, has = (...ids) => ids.some(id => count[id]); points += (hut ? 0 : share * 3 + Math.min(2, panes)) + Math.min(3, rug / 3) + (light && !hut ? 1.5 : 0) + Math.min(9, hung);
  const wish = share < 0.8 ? "Dielen auf dem Boden wären schön. Barfuß auf Erde schläft niemand gern ein." : !light ? "Es fehlt ein Licht." : !has("stuhl", "sessel") ? "Zum Sitzen gibt es noch nichts." : !has("tisch") ? "Ein Tisch würde gut passen." : rug < 6 && !hut ? "Ein Teppich in der Mitte, das wäre was." : !hung ? "Die Wände sind noch ganz leer." : !warm ? "Mit einem Ofen wäre es wärmer." : !has("buecher", "regal") ? "Ein Regal fehlt noch." : !has("blumentopf", "fischglas") ? "Etwas Lebendiges wäre nett. Eine Pflanze zum Beispiel." : !has("grammofon") ? "Fehlt nur noch Musik." : hung < 6 ? "Ein paar Trophäen an der Wand könnten nicht schaden." : "";
  return { points, level: COZY_LEVELS.findLastIndex(({ from }) => points >= from), wish };
}
const bedRoom = key => { if (!key) return null; const [x, y] = key.split(",").map(Number); return roomAt(x, y); };
const restHearts = () => buffed("rested") ? COZY_LEVELS[vitals.rest ?? 0].hearts : 0;
function bedWords(key) { // was im Fenster vom Bett steht
  const { level, wish } = cozyRoom(bedRoom(key)), { name, minutes, hearts } = COZY_LEVELS[level], more = !level ? "" : ` Nach dem Schlafen bist du ${minutes} Minuten lang ausgeruht${hearts ? ` und hast ${hearts === 1 ? "ein Herz" : hearts + " Herzen"} mehr` : ""}.`;
  return bedRoom(key) ? [`Dein Zimmer ist ${name}.${more}`, wish] : [wish];
}
function restUp(key) { // mitten in der Nacht. Gibt zurück, wie viel Hunger man sich spart
  const { level } = cozyRoom(bedRoom(key)), { minutes, save: spare } = COZY_LEVELS[level]; vitals.rest = level; if (minutes) (vitals.buffs ??= {}).rested = clock + MINUTE * minutes;
  for (const entry of wallArt.values()) if (entry.look === 6 && entry.id === "bild") { entry.far = Math.min(3, (entry.far ?? 0) + 1); if (entry.far === 3 && !entry.paid) { entry.paid = true; dropItem("perle", 1, entry.x * TILE + 8, (entry.y + 1) * TILE + 9); } } return spare; // das Schiff kommt jede Nacht näher
}
BUFFS.rested = { name: "ausgeruht", color: "#f0a0b0", words: "Du bist richtig ausgeschlafen." };
const cozySpot = room => room.hall?.hall === 0 ? "huette" : room.left + "," + room.top;
STEPS.push(() => {
  if (vitals.rest && !buffed("rested") && !vitals.dead) { vitals.rest = 0; vitals.life = Math.min(vitals.life, maxLife()); } // die geliehenen Herzen sind wieder weg
  if (clock % 90 !== 45 || !heroRoom || inside && inside.hall !== 0 || vitals.dead || ![...heroRoom.tiles].some(key => placed.get(key)?.id === "bett")) return;
  const { level } = cozyRoom(heroRoom), key = cozySpot(heroRoom), before = cozyBest[key] ?? (key === "huette" ? 1 : 0); if (level <= before) return; cozyBest[key] = level; sound("chime", null, 0.6);
  announce(`${key === "huette" ? "Deine Hütte" : "Dein Zimmer"} ist jetzt ${COZY_LEVELS[level].name}. ${level === 4 ? "Hier schläfst du wie ein König." : "Da schläfst du gleich besser."}`, 4600); save();
});

for (const [id, thing] of Object.entries(THINGS)) if (thing.group) {
  if (thing.art) { later(PROPS, id, () => homeArt(id, thing.art)); thing.picture = () => homeArt(id, thing.art); } buildables.push({ id, at: [], needs: thing.needs, build: true, home: true, open: thing.open });
  later(icons, id, () => closeUp(thing.hang ? artImage({ id, look: 0 }) : thing.picture({ look: 0 }, 0, 0), { regal: 1, buecher: 1, pendeluhr: 1, kanonenofen: 14, wandspiegel: 2 }[id] ?? 0));
}
HELP["Bauen und Zuhause"].push(
  ["Möbel", "Im Baumenü unter Zuhause gibt es drei Fächer: Alltag, Möbel und Wand. Bilder und Köpfe brauchen eine Wand, vor der noch Platz ist. Teppich legst du im Hausbau, eine Kachel kostet einen Fetzen.", "Wegräumen kannst du alles mit Abriss im Hausbau. Dabei bekommst du zurück, was es gekostet hat."],
  ["Gemütlichkeit", "Je schöner das Zimmer ist, in dem dein Bett steht, desto besser schläfst du. Dann hast du morgens weniger Hunger und eine Weile sogar mehr Herzen. Von jeder Sorte zählt das erste Stück am meisten. Was noch fehlt, steht im Fenster, wenn du das Bett antippst."],
  ["Trophäen", "Von jedem Hüter und jedem Hausherrn, den du besiegt hast, gibt es im Baumenü den Kopf. An der Wand macht er was her. Draußen auf einem Pfahl traut sich kein wildes Monster mehr in die Nähe."]);
remember("moebel", () => ({ art: [...wallArt].map(([key, { unseen, ...entry }]) => [key, entry]), rugs: [...rugs].map(([key, { wood }]) => [key, wood]), heard: [...heard], best: cozyBest, rugPick }), data => {
  wallArt = new Map((data?.art ?? []).filter(([, entry]) => THINGS[entry.id])); rugs = new Map((data?.rugs ?? []).map(([key, wood]) => [key, { wood }])); heard = new Set(data?.heard); cozyBest = data?.best ?? {}; rugPick = RUGS[data?.rugPick] ? data.rugPick : "lindrel"; seat = null; discAt = 0; discSpot = null; shelf = "alltag";
});
