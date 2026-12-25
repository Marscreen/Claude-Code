// GESCHICHTE: was in diesem Wald geschehen ist und in welcher Reihenfolge du es erfährst. Dazu die Aufträge vom Brett.
const freshStory = () => ({ step: 0, pages: 0, pageRuins: [], jobs: [], offers: [], offersAt: 0, done: 0, said: {}, ledger: false, ending: null, track: "story", reach: 0, news: true });
let story = freshStory();
let cues = [], visionAt = 0; // Dinge, die gleich geschehen: [Zeitpunkt, Funktion]
const cue = (ticks, run) => { cues.push([clock + ticks, run]); cues.sort((a, b) => a[0] - b[0]); };
function bookNews() { story.news = true; $("journal").classList.add("news"); }
const lives = () => 37 + vitals.deaths; // so oft bist du schon nachgewachsen
const inHall = (i, x, y) => [(halls[i].left + x) * TILE + 8, (halls[i].top + y) * TILE + 8];

// Das goldene Licht am Bildschirmrand zeigt auf spot
const zoneKinds = zone => [0, 1, 2, 3, 4, 5, 6, 7].filter(kind => RUIN_KINDS[kind].zone === zone), lockOpen = zone => zoneKinds(zone).some(kind => defeated.has(kind));
let bossSpots = { key: "", spot: null };
function bossSpot(kinds) { // nächster lebender Hüter dieser Bauarten, von der Taverne aus gesehen
  const key = seed + ":" + kinds + ":" + defeated.size;
  if (bossSpots.key !== key) {
    let best = null;
    for (const [id, kind] of guardians) if (kinds.includes(kind) && !defeated.has(kind)) { const { guard: [x, y] } = ruinField(...id.split(",").map(Number)), far = Math.hypot(x - places[1].doorX, y - places[1].doorY); if (!best || far < best.far) best = { far, spot: [x * TILE + 8, y * TILE + 8] }; }
    bossSpots = { key, spot: best?.spot ?? null };
  }
  return bossSpots.spot;
}
const atBram = () => inHall(1, 3, 4);
function altarSpot() { // nächster aufgestellter Ritualaltar, sonst der Topf in der Hütte
  let best = null;
  for (const [key, { id }] of placed) if (id === "ritualaltar") { const [x, y] = key.split(",").map(Number), far = Math.hypot(x * TILE - hero.x, y * TILE - hero.y); if (!best || far < best[0]) best = [far, x * TILE + 8, y * TILE + 8]; }
  return best && cellAt(best[1] / TILE, best[2] / TILE) === inside ? best.slice(1) : inHall(0, 7, 7);
}
const QUESTS = [
  { title: "Licht im Fenster", text: "In der Hütte am Ende des Weges brennt Licht. Sieh nach, wer dort wohnt.", spot: () => inHall(0, 2, 6) },
  { title: "Du schon wieder", text: "Geh zur Taverne und frag den Wirt nach Jona.", spot: atBram },
  { title: "Unter dem Heu", text: "In der alten Scheune gibt es eine Klappe im Boden. Bram hat dir den Schlüssel gegeben. Nimm Licht mit.", spot: () => inside?.hall === 3 ? inHall(3, 5, 18) : inHall(2, 6, 9) },
  { title: "Lenes Laterne", text: "Bring Bram die Laterne. Und frag ihn, was unter der Scheune steht.", spot: atBram },
  { title: "Das erste Schloss", text: "Drei Hüter halten die Wurzeln des Pflanzers. Besiege einen im Lindrelhain.", spot: () => bossSpot(zoneKinds(0)) },
  { title: "Das zweite Schloss", text: "Der nächste Hüter schläft in einer Halle im Grauwald.", spot: () => bossSpot(zoneKinds(1)) },
  { title: "Das dritte Schloss", text: "Der letzte der drei Hüter schläft im Blutwald.", spot: () => bossSpot(zoneKinds(2)) },
  { title: "Der Pflanzer", text: "Er ist wach. Er wartet im Goldenen Kern, zwischen seinen Reihen.", spot: () => bossSpot([6]) },
  { title: "Der goldene Same", text: "Verbrenn ihn an einem Ritualaltar. Oder pflanz ihn in den Topf in deiner Hütte. Du entscheidest.", spot: altarSpot },
  { title: "Ein letztes Glas", text: "Geh noch einmal zu Bram.", spot: atBram },
  { title: "Danach", text: "Die Geschichte ist erzählt. Der Wald steht noch.", spot: () => null },
];
function advance(step) { // nächster Abschnitt der Geschichte
  if (step <= story.step) return;
  story.step = step; story.track = "story"; bookNews(); refreshInside(); save();
  cue(50, () => { announce("Neues Ziel: " + QUESTS[story.step].title, 4200); sound("page"); if (step < 10) hint("ziel", "Das goldene Licht am Bildschirmrand zeigt dir den Weg. Im Buch steht, was zu tun ist.", 5200); });
}
function refreshInside() { for (const key of chunks.keys()) if (parseInt(key) * CHUNK > FAR) chunks.delete(key); } // drinnen hat sich etwas geändert
function trackSpot() { // Ziel des goldenen Lichts
  if (story.track === "story") return QUESTS[story.step].spot();
  if (typeof story.track === "object") return [story.track.x * TILE, story.track.y * TILE]; // Zeichen auf der Karte
  const job = story.jobs[story.track]; if (!job) { story.track = "story"; return trackSpot(); }
  return jobSpot(job);
}
function drawQuestGuide() {
  const spot = trackSpot(); if (!spot || vitals.dead || siege) return;
  const [x, y] = guideTo(...spot), dx = x - hero.x - 8, dy = y - hero.y - 11, sx = Math.round(x - camera.x), sy = Math.round(y - camera.y);
  if (sx > 6 && sx < viewW - 6 && sy > 24 && sy < viewH - 6) { // im Bild: ein Funke tanzt darüber
    if (Math.hypot(dx, dy) < 20) return;
    const lift = Math.round(Math.sin(clock / 14) * 2), top = sy - 30 + lift; ctx.fillStyle = "#15121c"; ctx.fillRect(sx - 2, top - 1, 5, 6); ctx.fillRect(sx - 1, top - 2, 3, 9); ctx.fillStyle = "#ffd866"; ctx.fillRect(sx - 1, top, 3, 3); ctx.fillRect(sx, top - 1, 1, 6); ctx.fillStyle = "#fff4c8"; ctx.fillRect(sx, top, 1, 2);
    return;
  }
  const scale = Math.min((viewW / 2 - 9) / Math.abs(dx || 1), (viewH / 2 - 44) / Math.abs(dy || 1)), px = viewW / 2 + dx * scale, py = viewH / 2 + dy * scale;
  for (let i = 0; i < 5; i++) { const lift = (clock / 5 + i * 3) % 14; ctx.fillStyle = i % 2 ? "#ffd866" : "#c88a34"; ctx.globalAlpha = 1 - lift / 16; ctx.fillRect(Math.round(px + Math.sin(clock / 9 + i * 2) * 2), Math.round(py - lift), 2, 2); }
  ctx.globalAlpha = 1; ctx.fillStyle = "#fff4c8"; ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
  writeText(Math.round(Math.hypot(dx, dy) / TILE) + "", px + 1, py + 4, "#ffd866");
}

// TAGEBUCH: 16 Seiten, man findet sie immer in dieser Reihenfolge
const PAGES = [
  "Erster Tag in der Hütte. Das Holz hier ist gut. Es riecht nach Regen, auch wenn keiner fällt. Der Wirt sagt, ich soll beim Fällen nicht mitzählen. Ich habe nicht gefragt, warum.",
  "Heute hat ein Lindrel geklopft. Von innen. Dreimal kurz, dreimal lang, dreimal kurz. Ich habe die Axt weggelegt und bin nach Hause gegangen. Vater war Funker. Ich weiß, was das heißt.",
  "Ich habe den Baum gefällt. Ich musste es wissen. Im Stamm war ein Hohlraum, so groß wie ein Mensch. Er war leer. Und noch warm.",
  "Mein Bruder Jona ist seit neun Tagen fort. Der Wirt hat ihm den Weg beschrieben. Er beschreibt jedem den Weg. Zurück kommt nie einer, und niemand an der Theke wundert sich.",
  "In den großen Hallen schlafen Wesen. Ich nenne sie Hüter. Sie bewachen nichts, was man stehlen kann. Ich glaube, sie halten etwas zu. Wie ein Deckel auf einem Topf, in dem es kocht.",
  "Eldgrey. Die Rinde ist kalt wie Stein. Legt man das Ohr daran, hört man jemanden zählen. Ich habe bis viertausend mitgehört. Dann hat es aufgehört. Dann hat es meinen Namen gesagt.",
  "Ich habe ihn gesehen. Er trägt einen Hut, der kein Hut ist. Er ging zwischen den Bäumen auf und ab wie ein Bauer. Er hat sie gegossen. Er hat mit ihnen geredet. Dann blieb er stehen und roch in meine Richtung.",
  "Sie nennen ihn den Pflanzer. Die Witwe sagt, er nimmt nur, wer sich verirrt. Der Holzfäller sagt, er nimmt nur, wen man ihm bringt. Beide haben dabei zum Wirt geschaut.",
  "Unter der Scheune stehen sie in Reihen. Manche haben schon Blätter. Jona habe ich an den Stiefeln erkannt.",
  "Bram redet von seiner Tochter, als wäre sie gerade oben. Ich habe nachgesehen. Oben ist niemand. Da steht nur ein Bett, und in dem Bett ist Erde.",
  "Gestern bin ich gestorben. Ich schreibe das auf, weil ich es sonst nicht glaube. Es hatte zu lange Arme. Ich weiß noch, wie kalt der Boden war. Heute früh bin ich in meinem Bett aufgewacht. Mein Schal war neu.",
  "Heute stand ich mir gegenüber. Es trug meine Jacke und meine Axt. Ich habe es erschlagen, bevor es etwas sagen konnte. Hinterher dachte ich: Vielleicht wollte es mich nur warnen.",
  "Er muss niemanden fangen. Er braucht nur einen, der nachwächst. Einen, der immer wieder Bäume fällt, Platz schafft, Hüter erschlägt. Ich bin nicht sein Feind. Ich bin sein Werkzeug.",
  "Der Wald lässt sich nicht fällen. Aber alles hier kommt aus einem Samen, aus dem goldenen, den er in der Brust trägt. Der Altar kann ihn verbrennen. Ich war schon einmal so weit. Ich weiß es, weil ich es hier lese.",
  "Kommt dir die Schrift bekannt vor? Schreib ein Wort daneben. Siehst du. Frag Bram, wie oft du schon an seiner Theke gestanden hast. Er zählt mit.",
  "Ich lasse dir die Hütte so, wie wir sie mögen. Das Bett ist gemacht, der Kamin brennt. Diesmal schaffst du es. Das schreibe ich jedes Mal.",
];
const PAGE_LIMIT = [5, 9, 13, 16]; // so weit kommt man in jeder Gegend
const paper = (lines, by) => { const sheet = element("div", undefined, "paper"); sheet.append(...[].concat(lines).map(line => element("p", line))); if (by) sheet.append(element("p", by, "by")); return sheet; };
function findPage(ruin, table) { // beim Durchsuchen: höchstens eine Seite je Ruine
  const zone = RUIN_KINDS[ruin.kind].zone;
  if (story.pages >= PAGE_LIMIT[zone] || story.pageRuins.includes(ruin.id) || !["chest", "shelf", "coffin", "skeleton", "bed"].includes(table) || Math.random() > (story.pages ? 0.42 : 0.8)) return;
  story.pageRuins.push(ruin.id); story.pages++; bookNews(); sound("page"); save();
  const n = story.pages;
  cue(36, () => fighting() || panel ? announce("Du hast eine Tagebuchseite gefunden. Sie steckt jetzt im Buch.", 3400) : showPage(n));
}
function showPage(n) { sound("page"); ask(`Tagebuch, Seite ${n} von ${PAGES.length}`, paper(PAGES[n - 1], n === PAGES.length ? "E., also du" : "E."), ["Einstecken"]); }
const wayTo = place => directionOf(place.doorX - places[0].doorX, place.doorY - places[0].doorY);
const letterText = () => [
  "Wenn du aufwachst und dich an nichts erinnerst, ist das in Ordnung. Das geht hier jedem so.",
  "Der Kamin brennt, in der Kiste liegt etwas für den Anfang. Fäll Holz, aber nicht zu viel auf einmal. Der Wald zählt mit.",
  `Geh zur Taverne, sie liegt im ${wayTo(places[1])}. Frag Bram nach Jona. Und glaub ihm nicht alles.`];
const letterRead = () => story.step > 0, trapdoorOpen = () => story.step > 1, cellarDone = () => story.step > 2;
function readDesk() { sound("page"); ask("Ein Brief ohne Absender", paper(letterText(), "E."), ["Zurücklegen", () => { if (!letterRead()) { calmMind(5); advance(1); } }]); }
function tryTrapdoor() { if (trapdoorOpen()) return; toast("Verschlossen. Von unten klopft es: dreimal kurz, dreimal lang, dreimal kurz.", 4200); morse("···–––···", hero, "tock"); }
function morse(rhythm, at, name, strength = 0.9) { // klopft oder läutet ein Zeichen, gibt die Dauer zurück
  let t = 10; const { x, y } = at; for (const beat of rhythm) { cue(t, () => sound(name, { x, y }, strength)); if (beat === "–") cue(t + 7, () => sound(name, { x, y }, strength * 0.45)); t += beat === "–" ? 34 : 17; } return t;
}

// UNTER DER SCHEUNE
function readLedger() {
  const first = !story.ledger; story.ledger = true; bookNews(); sound("page");
  ask("Ein Lieferbuch", paper(["Sauber geführt. Es ist Brams Schrift.", "„Zwei Kartenspieler. Gleich große. Bezahlt.“", "„Jona, 1 Stück. Gut angewachsen. Bezahlt.“", "Auf jeder zweiten Zeile: „E. Schon wieder.“", "Ganz unten: „Dafür bleibt Lene, wie sie ist.“"]), ["Zuschlagen", () => first && shockMind(6)]);
}
function takeLantern() { // jetzt wachen sie auf
  if (cellarDone()) return;
  const hall = halls[3], rows = [];
  sound("breath"); blackout = clock + 100; shockMind(8); advance(3); cues = cues.filter(([at]) => at < clock); // die Meldung kommt erst später
  for (let y = 8; y < 16; y++) for (let x = 1; x < 10; x++) if (tileAt(hall.left + x, hall.top + y).part === "pflanzling") rows.push([hall.left + x, hall.top + y]);
  rows.sort((a, b) => random(...a, 7) - random(...b, 7)); let wait = 70;
  for (const [x, y] of rows.slice(0, 5)) { cue(wait, () => { taken.add(x + "," + y); refreshTile(x, y); burst(x * TILE + 8, y * TILE + 10, 4, ["#5e4636", "#46342a", "#5c7c44"], 16, 1.2); spawnFoe("verlorener", x * TILE + 8, y * TILE + 12, { level: 0, hunt: true }); sound("dig", { x: x * TILE, y: y * TILE }); }); wait += 34; }
  cue(60, () => announce("Etwas atmet ein. Alle auf einmal. Lauf.", 3600)); cue(420, () => announce("Neues Ziel: " + QUESTS[3].title, 4000));
}

// GESPRÄCHE
const dialog = (who, name, lines, ...choices) => ask(name, [portrait(who), ...[].concat(lines)], ...choices);
const TALK = {
  witwe: { name: "Die Witwe", lines: [
    "„Setz dich. Der Platz ist frei.“ Vor ihr stehen zwei Teller. „Mein Mann ist nur kurz Holz holen.“",
    "„Welcher Herbst ist jetzt? Er wollte vor dem Frost zurück sein.“",
    "„Nachts zählt jemand meine Finger. Bisher stimmt es jedes Mal.“",
    "„Steht eine Puppe vor deiner Tür, dreh ihr nicht den Rücken zu. Und wenn doch: Feuer mögen sie nicht.“",
    "„Du hast seine Hände“, sagt sie und hält deine fest. „Wo hast du seine Hände her?“"] },
  holzfaeller: { name: "Der Holzfäller", lines: [
    "„Suchst du den Arm? Der steht draußen. Er hat Wurzeln geschlagen.“ Aus dem Stumpf treiben Knospen.",
    "„Fäll langsam. Der Wald zählt mit. Und bei vierzehn hört er auf zu zählen.“",
    "„Es gibt Bäume, so breit wie ein Haus. Ich habe einen angeschlagen. Er hat zurückgeschlagen.“",
    "„Klopft es von innen, dann klopf nicht zurück. Sonst weiß es, dass jemand da ist.“",
    "„Nachts wächst er nach. Der Arm, meine ich. Morgens schneide ich ihn wieder ab.“"] },
  spieler: { name: "Zwei Kartenspieler", lines: [
    "„Wir spielen um Erinnerungen“, sagen beide gleichzeitig. „Letztes Mal hast du verloren.“",
    "„Er betrügt“, sagt der Linke. „Er betrügt“, sagt der Rechte. Beide zeigen auf dich.",
    "„Wir sind keine Brüder“, sagt der eine. „Wir sind nur oft gestorben“, sagt der andere.",
    "Auf allen Karten ist dasselbe Gesicht. Du kennst es aus dem Spiegel."], more: () => countItem("zahn") ? ["Eine Karte ziehen (1 Zahn)", () => drawCard()] : null },
  funker: { name: "Der Funker", lines: [
    "„Ruhe. Ich höre gerade jemanden.“ Aus dem Gerät kommt nur Rauschen. Dann klopft es.",
    () => { morse("···–––···", hero, "tock", 0.7); const row = element("p"); row.append(beats("···–––···")); return ["„Kurz, kurz, kurz. Lang, lang, lang. Kurz, kurz, kurz. Das höre ich seit elf Jahren. Es kommt von unten.“", row]; },
    "„Achte auf die Laternen in den Ruinen. Manche flackern nicht. Sie senden.“",
    "„Vier Zeichen hat mir der Wald beigebracht. Wer sie mit der Klinge schlägt, dem gehorcht etwas. Frag nicht, was.“",
    "„Gestern kam mein eigener Ruf zurück, mit meiner Stimme. Ich hatte gar nichts gesendet.“"] },
  fremder: { name: "Ein Fremder", lines: [
    "Er sieht nicht auf. Unter der Kapuze ist es dunkler als im Raum.",
    "„Du sitzt auf meinem Platz“, sagt er. Du stehst.",
    "„Kauf bei dem mit der Maske nichts, was noch warm ist.“",
    "„Ich warte auf jemanden. Er kommt jedes Mal. Er weiß es nur nie.“",
    "Unter seinem Stuhl sind die Dielen aufgebrochen. Etwas Dünnes, Weißes wächst aus seinen Stiefeln in die Erde."] },
  lene: { name: "Lene", lines: [
    "„Papa sagt, du hast mich ausgegraben. Danke. Es war gar nicht dunkel. Ich konnte alle hören.“",
    "„Dein Bruder ist auch wach. Er wollte dich nicht stören. Er sagt, er muss erst wieder gehen lernen.“",
    "„Manchmal wachsen mir noch Blätter. Papa schneidet sie ab und sagt nichts.“"] },
};
function talkTo(who) {
  if (who === "wirt") { talkBram(); return; }
  const { name, lines, more } = TALK[who], n = story.said[who] ?? 0, line = lines[n % lines.length];
  if (gone(who)) { toast("Der Stuhl ist leer. Er ist noch warm.", 2600); return; }
  story.said[who] = n + 1; save(); sound("mumble");
  dialog(who, name, typeof line === "function" ? line() : line, ["Weiter zuhören", () => talkTo(who)], more?.(), ["Gehen"]);
}
const gone = who => story.ending === "gaertner" ? who !== "wirt" && who !== "fremder" : (who === "lene" || who === "jona") && story.ending !== "frei"; // wer nicht mehr da ist
function drawCard() {
  if (!countItem("zahn")) return; takeItems("zahn", 1); inventoryChanged(); sound("page");
  const win = Math.random() < 0.46;
  if (win) { give("zahn", 3); dialog("spieler", "Drei Zähne für dich", "Beide starren auf die Karte. Sie zeigt eine Tür. „Das hatten wir noch nie“, sagen sie."); }
  else { shockMind(12); dialog("spieler", "Verloren", ["Die Karte zeigt dich. Du schläfst.", ["Du weißt nicht mehr, wie deine Mutter hieß.", "Du weißt nicht mehr, welche Farbe das Meer hat.", "Du weißt nicht mehr, wie viele Finger du gestern hattest."][Math.floor(Math.random() * 3)]]); }
  const add = ([text, run]) => { const button = element("button", text); button.addEventListener("click", () => { closePanel(); run?.(); }); $("askButtons").append(button); };
  if (countItem("zahn")) add(["Noch eine (1 Zahn)", drawCard]); add(["Aufhören"]);
}
function give(id, count, extra) { const rest = addItem(id, count, extra); if (rest < count) toastGain(id, count - rest); if (rest) dropItem(id, rest, hero.x + 8, hero.y + 12); inventoryChanged(); }
const bramMenu = () => [ // was man bei Bram immer tun kann
  ["„Hast du Arbeit?“", () => openBoard()],
  ["„Was hört man so?“", () => { const tale = rumour(); dialog("wirt", "Bram", tale ? `„${tale} Sagt man. Der es gesagt hat, ist nicht mehr hier.“` : "„Nichts. Und das ist schlimmer.“", ["Danke"]); }],
  countItem("zahn") > 1 && ["Eintopf (2 Zähne)", () => { takeItems("zahn", 2); vitals.hunger = Math.min(100, vitals.hunger + 60); calmMind(12); healHero(3); inventoryChanged(); sound("eat"); toast("Warm und dick. Etwas darin hat noch einen Knopf.", 3200); }],
  ["Gehen"]];
const BRAM_LATER = ["„Das Glas da ist deins. Es war immer deins.“", "Er wischt um dich herum, als wärst du ein Fleck.", "„Schreib nicht alles auf“, sagt er. „Man liest es sonst.“", "„Oben ist es heute ruhig“, sagt er und sieht zur Treppe. Zu lange."];
function talkBram() {
  const name = "Bram, der Wirt", say = (lines, ...choices) => dialog("wirt", name, lines, ...choices), { step } = story, reborn = vitals.deaths > (story.said.deaths ?? 0);
  sound("mumble"); story.said.deaths = vitals.deaths;
  if (step === 0) say(["„Du schon wieder.“ Er poliert ein Glas, das längst sauber ist.", "„Geh nach Hause und lies, was auf deinem Tisch liegt. Dann reden wir.“"], ...bramMenu());
  else if (step === 1) say("„Du schon wieder.“ Er mustert dich mit dem guten Auge. „Nein. Vergiss es. Das tust du ja sowieso.“", ["„Ich suche Jona.“", () => say([
    "„Den suchst du immer.“ Er stellt dir ein Glas hin, als hättest du bestellt.",
    "„Meine Lene ist auch weg. Zuletzt hat sie in der alten Scheune gespielt. Unter dem Heu ist eine Klappe. Hier ist der Schlüssel. Ich gehe da nicht mehr runter. Das Knie.“"], ["Schlüssel nehmen", () => { give("fackel", 3); advance(2); }])], ["Gehen"]);
  else if (step === 2) say(`„Die alte Scheune, im ${directionOf(places[2].doorX - places[1].doorX, places[2].doorY - places[1].doorY)}. Unter dem Heu ist die Klappe. Nimm Licht mit. Und zähl nicht mit, wenn da unten jemand zählt.“`, ...bramMenu());
  else if (step === 3) say(["Du stellst die Laterne auf die Theke. Bram sagt lange nichts.", "Sein gutes Auge ist nass. Das andere auch."], [story.ledger ? "„Ich habe dein Buch gelesen.“" : "„Da unten stehen Menschen.“", () => say([
    "„Er hat sie mir genommen. Er sagt, sie schläft nur, solange ich ihm andere bringe.“ Er schiebt dir die Laterne zurück.",
    `„Dich habe ich am öftesten geschickt. ${lives()} Mal. Du wächst ja nach.“`], ["„Wo finde ich ihn?“", () => say([
      "„Tief im Goldenen Kern. Aber an ihn kommst du nicht heran, solange seine Hüter schlafen. Drei halten seine Wurzeln. Einer im Lindrelhain, einer im Grauwald, einer im Blutwald.“",
      "„Fallen die drei, steht er auf. Dann kann er bluten.“"], ["Laterne nehmen", () => { give("laterne", 1, { fuel: BURN_TIME.laterne }); advance(4); }])])]);
  else if (step < 7) say(`„Noch ${["drei", "zwei", "einer"][step - 4]}“, sagt er leise. „Die Gläser zittern schon, wenn man genau hinhört.“`, ...bramMenu());
  else if (step === 7) say("„Er ist wach.“ Hinter ihm klirren die Flaschen im Takt. „Alle Bäume haben sich gedreht. Zu dir.“", ...bramMenu());
  else if (step === 8) say(["„Du hast ihn bei dir. Ich kann ihn riechen.“ Er hält sich an der Theke fest.", "„Verbrenn ihn. Bitte.“ Dann, nach einer Weile: „Oder pflanz ihn. Dann gehört der Wald dir. Und ich auch.“"], ...bramMenu());
  else if (step === 9) bramEnd(say);
  else if (story.ending === "gaertner") say(["Er sieht nicht auf. „Die Lieferung ist fertig, Herr.“", "Alle Stühle sind leer. Sie sind noch warm."], ...bramMenu());
  else say(reborn ? `„Nummer ${lives() + 1}“, sagt er und macht einen Strich an die Wand.` : BRAM_LATER[(story.said.wirt = (story.said.wirt ?? 0) + 1) % BRAM_LATER.length], ...bramMenu());
}
function bramEnd(say) {
  if (story.ending === "frei") say(["Bram steht nicht hinter der Theke. Er kniet davor und hält ein Mädchen fest, dem Blätter im Haar stecken.", "„Heute geht alles aufs Haus“, sagt er. Seine Stimme bricht. „Und morgen auch.“"], ["Setz dich dazu", () => { give("kuchen", 2); give("zahn", 20); advance(10); }]);
  else say(["Bram stellt dir ein Glas hin. Seine Hand zittert nicht mehr.", "„Alle Stühle sind leer, Herr. Wie bestellt.“ Er schiebt dir einen Beutel hin. „Wen soll ich als Nächstes schicken?“"], ["Den Beutel nehmen", () => { give("zahn", 30); advance(10); }]);
}

// ERINNERUNGEN: nach jedem Hüter eine
const VISIONS = [
  "Für einen Atemzug bist du woanders. Ein Tisch, zwei Teller, Kaminfeuer. Jona lacht. Er sagt deinen Namen, aber an der Stelle, wo der Name war, rauscht nur Laub.",
  "Du hast schon einmal hier gestanden, mit derselben Klinge. Damals hast du geweint. Er auch.",
  "Jetzt verstehst du es. Sie haben ihn nicht beschützt. Sie haben ihn eingesperrt. Und du hast gerade das letzte Schloss geöffnet."];
function vision(n, late) {
  sound("musicbox"); shockMind(3);
  ask("Eine Erinnerung", [late ? "Diesen Hüter musst du nicht mehr suchen. Es fällt dir wieder ein: Du hast ihn längst erschlagen." : "Als er fällt, wird es still.", VISIONS[n]], ["Aufwachen", () => { advance(5 + n); if (n === 2) { shakeScreen(16); sound("horn"); blackout = clock + 50; } }]);
}
function seedFound(late) {
  sound("musicbox"); ask("Der goldene Same", [late ? "Der Pflanzer ist schon tot. Das warst du. Du weißt nur nicht mehr, wann." : "Er zerfällt zu Erde. Darin liegt ein goldener Same, warm wie eine Hand.", "Viele Stimmen sprechen daraus. Eine gehört Jona. Eine gehört dir."], ["Einstecken", () => advance(8)]);
}
function updateStory() {
  while (cues.length && cues[0][0] <= clock) cues.shift()[1]();
  if (clock % 15 === 0) { explore(); visitRuin(); }
  if (clock % 30) return;
  if (typeof story.track === "object" && Math.hypot(story.track.x * TILE - hero.x - 8, story.track.y * TILE - hero.y - 11) < 52) { announce("Du bist da: " + story.track.name, 2600); story.track = "story"; }
  const zone = inside ? 0 : zoneHere(); if (zone > story.reach) { story.reach = zone; story.offersAt = 0; }
  if (panel || vitals.dead || travel || sleeping || clock < visionAt || fighting()) return;
  const { step } = story, late = clock - visionAt > 1200;
  if (step > 3 && step < 7 && lockOpen(step - 4)) vision(step - 4, late); else if (step === 7 && defeated.has(6)) seedFound(late);
}

// AUFTRÄGE vom Brett. Bezahlt wird mit Zähnen.
const JOB_KILL = { wurzling: "Sie graben mir den Garten um. Von unten.", moosling: "Der Stein vor meiner Tür hat Augen. Gestern hatte er keine.", verlorener: "Sie sehen aus wie unsere Nachbarn. Sie sind es nicht. Nicht mehr.", aaskraehe: "Sie wissen, wer als Nächstes stirbt. Sie setzen sich schon mal hin.", nebelfrau: "Nachts singt sie meinen Kindern vor. Ich habe keine Kinder.", genaehter: "Da läuft etwas herum, das hat den Arm von meinem Bruder.", egelbrut: "Das Wasser im Brunnen bewegt sich, wenn niemand hinsieht.", maskentraeger: "Sie tragen Gesichter. Eins davon ist meins.", astlaeufer: "Der Baum vor meinem Fenster steht jeden Morgen näher." };
const JOB_BRING = { beere: "Für den Eintopf. Frag nicht, was sonst noch darin ist.", mushroom: "Ich brauche ein Licht, das nicht ausgeht. Nie mehr.", knochen: "Mein Hund hat nichts mehr zu tun. Ich habe keinen Hund.", fetzen: "Ich nähe mir jemanden.", kohle: "Das Feuer darf nicht ausgehen. Auf keinen Fall.", holz: "Für Särge. Einer ist für mich. Nur für alle Fälle.", fleisch: "Nicht fragen. Einfach bringen.", samen: "Die unruhigen. Sie müssen fort von hier, bevor sie Wurzeln schlagen.", fisch: "Lebend, wenn es geht. Sie kommen ins Bett.", erz: "Für Nägel. Viele Nägel. Die Tür muss halten." };
const BRING_COUNT = { beere: [8, 14], mushroom: [3, 6], knochen: [3, 6], fetzen: [4, 8], kohle: [6, 12], holz: [15, 30], fleisch: [3, 5], samen: [3, 6], fisch: [2, 3], erz: [8, 14] };
const JOB_SEARCH = ["Dort ist jemand hineingegangen. Such nach seinem Ring.", "Da drin brennt seit Wochen Licht. Sieh nach, wer es anlässt.", "Mein Vater ist dort begraben. Er schreibt mir noch. Sieh bitte nach.", "Dort steht etwas in der Ecke. Ich will nur wissen, ob es noch da ist."];
const dice = ([from, to]) => from + Math.floor(Math.random() * (to - from + 1)), pickOne = list => list[Math.floor(Math.random() * list.length)];
function makeJob(kind) {
  const zone = Math.max(0, story.reach - (Math.random() < 0.35 ? 1 : 0)), text = {};
  if (kind === "kill") { const id = pickWeighted([...WILD_FOES[zone], ...RUIN_FOES[zoneKinds(zone)[0]], ...RUIN_FOES[zoneKinds(zone)[1]]]), need = dice(["wurzling", "aaskraehe"].includes(id) ? [4, 7] : [3, 5]); return { kind, id, need, have: 0, zone, pay: need + zone * 3 + dice([1, 3]) }; }
  if (kind === "bring") { const id = pickOne(Object.keys(JOB_BRING)), need = dice(BRING_COUNT[id]); return { kind, id: id === "erz" ? HERE.erz[zone] : id, need, zone, pay: 3 + zone * 2 + dice([1, 4]) }; }
  const [cx, cy] = [places[1].doorX, places[1].doorY], ruins = ruinsAround(cx, cy, 2 + zone * 2).filter(ruin => !ruin.guard && RUIN_KINDS[ruin.kind].zone <= story.reach && !story.jobs.some(job => job.ruin?.id === ruin.id) && unsearched(ruin));
  if (!ruins.length) return null;
  const ruin = pickOne(ruins); return { kind: "search", id: ruin.id, zone, ruin: { id: ruin.id, name: ruin.plan.name, x: (ruin.left + ruin.right) >> 1, y: (ruin.top + ruin.bottom) >> 1 }, text: Math.floor(Math.random() * JOB_SEARCH.length), pay: 5 + zone * 3 + dice([1, 4]) };
}
function unsearched(ruin) { for (let y = ruin.top; y <= ruin.bottom; y++) for (let x = ruin.left; x <= ruin.right; x++) { const { part } = tileAt(x, y); if (part && RUIN_PARTS[part].loot && !taken.has(x + "," + y)) return true; } return false; }
function newOffers() { // das Brett wird alle zwölf Minuten neu behängt
  if (story.offers.length && clock < story.offersAt) return;
  story.offers = ["kill", "bring", "search"].map(makeJob).filter(Boolean); story.offersAt = clock + MINUTE * 12; story.boardSeen = false;
}
const jobReady = job => job.kind === "bring" ? countItem(job.id) >= job.need : job.kind === "kill" ? job.have >= job.need : !!job.have;
const boardNews = () => { if (story.step > 1) newOffers(); return story.jobs.some(jobReady) || (!story.boardSeen && story.offers.length > 0); };
const groupName = id => ({ holz: "Holz", fisch: "Fische" })[id] ?? ITEMS[id].name;
const jobTitle = job => job.kind === "kill" ? `${job.need} × ${FOES[job.id].name}` : job.kind === "bring" ? `${job.need} × ${groupName(job.id)}` : `Durchsuche: ${job.ruin.name}`;
const jobText = job => job.kind === "kill" ? JOB_KILL[job.id] : job.kind === "bring" ? JOB_BRING[job.id] ?? JOB_BRING.erz : JOB_SEARCH[job.text];
const jobState = job => job.kind === "kill" ? `${Math.min(job.have, job.need)} von ${job.need} besiegt` : job.kind === "bring" ? `${Math.min(countItem(job.id), job.need)} von ${job.need} dabei` : job.have ? "Erledigt" : `Liegt im ${directionOf(job.ruin.x - places[1].doorX, job.ruin.y - places[1].doorY)} der Taverne`;
let jobSpots = { at: -999, job: null, spot: null };
function jobSpot(job) { // wohin das goldene Licht für diesen Auftrag zeigt
  if (jobReady(job)) return atBram();
  if (job.kind === "search") return [job.ruin.x * TILE + 8, job.ruin.y * TILE + 8];
  if (job.kind !== "kill" || inside) return null;
  if (jobSpots.job !== job || clock - jobSpots.at > 240) {
    const tx = hero.x / TILE, ty = hero.y / TILE, near = ruinsAround(tx, ty, 3).filter(ruin => !ruin.guard && RUIN_FOES[ruin.kind].some(([type]) => type === job.id) && ruin.nests.some(([x, y]) => !(nestRest.get(x + "," + y) > clock))).map(ruin => ({ ruin, far: Math.hypot(ruin.left - tx, ruin.top - ty) })).sort((a, b) => a.far - b.far)[0]?.ruin;
    jobSpots = { at: clock, job, spot: near ? [(near.left + near.right + 1) * 8, (near.top + near.bottom + 1) * 8] : null };
  }
  return jobSpots.spot;
}
function jobCard(job, ...buttons) {
  const card = element("div", undefined, "job"), info = element("div"), row = element("div", undefined, "jobButtons"); card.jobOf = job;
  info.append(element("b", jobTitle(job)), element("p", jobText(job))); card.append(info, row);
  row.append(element("span", `${job.pay} Zähne`));
  for (const [text, run] of buttons.filter(Boolean)) { const button = element("button", text); button.type = "button"; button.addEventListener("click", run); row.append(button); }
  return card;
}
function openBoard() {
  newOffers(); story.boardSeen = true; sound("page");
  const box = element("div", undefined, "jobs"), title = text => box.append(element("h3", text));
  if (story.jobs.length) { title("Angenommen"); for (const job of story.jobs) { const card = jobCard(job, jobReady(job) ? ["Abgeben", () => { handIn(job); openBoard(); }] : ["Aufgeben", () => { dropJob(job); openBoard(); }]); card.firstChild.append(element("p", jobState(job), "state")); box.append(card); } }
  title(story.offers.length ? "Neu am Brett" : "Am Brett hängt gerade nichts Neues."); for (const job of story.offers) box.append(jobCard(job, story.jobs.length < 3 && ["Annehmen", () => { takeJob(job); openBoard(); }]));
  ask("Aufträge", box, ["Fertig"]);
}
function takeJob(job) { story.offers = story.offers.filter(one => one !== job); story.jobs.push(job); if (story.step > 3 || story.jobs.length > 1) story.track = story.jobs.length - 1; bookNews(); hint("auftrag", "Der Auftrag steht im Buch. Dort wählst du auch, wohin das goldene Licht zeigt.", 4600); save(); }
function dropJob(job) { const shown = story.jobs[story.track]; story.jobs = story.jobs.filter(one => one !== job); story.track = shown && shown !== job ? story.jobs.indexOf(shown) : "story"; save(); }
function handIn(job) {
  if (!jobReady(job)) return;
  if (job.kind === "bring") takeItems(job.id, job.need);
  dropJob(job); story.done++; give("zahn", job.pay); if (story.done % 3 === 0) give(pickOne(["verband", "tee", "kuchen"]), 1); sound("teeth"); writeSave();
}
function jobKill(type) { for (const job of story.jobs) if (job.kind === "kill" && job.id === type && ++job.have === job.need) jobDone(job); }
function jobSearch(ruin) { for (const job of story.jobs) if (job.kind === "search" && job.ruin.id === ruin.id && !job.have) { job.have = 1; jobDone(job); } }
function jobDone(job) { announce(`Auftrag erledigt: ${jobTitle(job)}. Bram zahlt.`, 4200); sound("teeth"); bookNews(); save(); }

// Seite im Buch: Ziel, Aufträge und alles, was du gelesen hast
Object.assign(BOOK_PAGES, { tagebuch: () => {
  story.news = false; $("journal").classList.remove("news");
  const show = (key, spot) => ["Zeigen", () => { story.track = key; save(); showBook(); }], quest = QUESTS[story.step], out = [];
  const track = key => { const button = element("button", story.track === key ? "Das goldene Licht zeigt dorthin" : "Dorthin zeigen", "track" + (story.track === key ? " selected" : "")); button.type = "button"; button.addEventListener("click", () => { const [, run] = show(key); run(); }); return button; };
  out.push(element("h3", quest.title), element("p", quest.text)); if (story.step < 10) out.push(track("story"));
  if (story.jobs.length) out.push(element("h3", "Aufträge"));
  story.jobs.forEach((job, i) => { const card = element("div", undefined, "job"); card.append(element("b", jobTitle(job)), element("p", jobText(job)), element("p", `${jobState(job)}. Lohn: ${job.pay} Zähne.`, "state"), track(i)); out.push(card); });
  out.push(element("h3", `Tagebuch (${story.pages} von ${PAGES.length} Seiten)`));
  if (!story.pages) out.push(element("p", "Jemand hat hier sein Tagebuch verloren, Seite für Seite. Such in Regalen, Truhen und Särgen."));
  for (let n = story.pages; n > 0; n--) out.push(paper(PAGES[n - 1], `Seite ${n}`));
  if (letterRead()) out.push(element("h3", "Der Brief"), paper(letterText(), "E."));
  if (story.ledger) out.push(element("h3", "Aus dem Lieferbuch"), paper(["„Jona, 1 Stück. Gut angewachsen. Bezahlt.“", "„E. Schon wieder.“"], "Bram"));
  return out;
} });

// ZÄHNE: das Geld dieser Gegend
newItem("zahn", { name: "Zähne", text: "Hier bezahlt man damit. Niemand fragt, von wem sie sind.", art: icon16(p => {
  for (const [x, y, s] of [[2, 3, 1], [8, 7, 0]]) { p.poly([[x, y], [x + 6, y], [x + 6.4, y + 3], [x + 5.2, y + 7], [x + 3.9, y + 7], [x + 3.2, y + 4.4], [x + 2.4, y + 7], [x + 1, y + 7], [x - 0.2, y + 3]], (i, j) => i < x + 2 ? "w" : i > x + 4 ? "E" : "e"); p.put(x + 2, y + 1, "w"); if (s) { p.put(x + 4, y + 2, "9"); p.put(x + 4, y + 3, "x"); } else p.put(x + 1, y + 7, "9"); }
}) });
