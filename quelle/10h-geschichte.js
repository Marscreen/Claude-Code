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
  { title: "Licht im Fenster", text: "In der Hütte am Ende des Weges brennt Licht. Schau nach, ob jemand da ist.", spot: () => inHall(0, 2, 6) },
  { title: "Frag nach Jona", text: "Im Brief steht, du sollst in die Taverne gehen und den Wirt nach Jona fragen.", spot: atBram },
  { title: "Unter dem Heu", text: "In der alten Scheune ist unter dem Heu eine Klappe. Den Schlüssel hast du. Unten ist es dunkel, nimm Fackeln mit.", spot: () => inside?.hall === 3 ? inHall(3, 5, 18) : inHall(2, 6, 9) },
  { title: "Lenes Laterne", text: "Die Laterne gehört Brams Tochter. Bring sie ihm und frag ihn nach dem Keller.", spot: atBram },
  { title: "Der erste Hüter", text: "Drei Hüter sitzen auf den Wurzeln des Pflanzers. Der erste ist im Lindrelhain, in einer der großen Hallen.", spot: () => bossSpot(zoneKinds(0)) },
  { title: "Der zweite Hüter", text: "Der nächste sitzt in einer Halle im Grauwald. Ohne Rüstung wird das schwer.", spot: () => bossSpot(zoneKinds(1)) },
  { title: "Der dritte Hüter", text: "Der letzte sitzt im Blutwald. Danach wacht der Pflanzer auf.", spot: () => bossSpot(zoneKinds(2)) },
  { title: "Der Pflanzer", text: "Er ist wach und wartet im Goldenen Kern, zwischen seinen Beeten.", spot: () => bossSpot([6]) },
  { title: "Der goldene Same", text: "Du kannst ihn an einem Ritualaltar verbrennen oder in den Topf in deiner Hütte pflanzen. Beides zusammen geht nicht.", spot: altarSpot },
  { title: "Zurück zu Bram", text: "Geh in die Taverne und erzähl Bram, wie es ausgegangen ist.", spot: atBram },
  { title: "Geschafft", text: "Die Geschichte ist zu Ende. Weiterspielen kannst du, so lange du willst.", spot: () => null },
];
function advance(step) { // nächster Abschnitt der Geschichte
  if (step <= story.step) return;
  story.step = step; story.track = "story"; bookNews(); refreshInside(); save();
  cue(50, () => { announce("Neues Ziel: " + QUESTS[story.step].title, 4200); sound("page"); if (step < 10) hint("ziel", "Folge dem goldenen Licht am Bildschirmrand. Worum es geht, steht im Buch.", 5000); });
}
function refreshInside() { for (const key of chunks.keys()) if (parseInt(key) * CHUNK > FAR) chunks.delete(key); } // drinnen hat sich etwas geändert
function trackSpot() { // Ziel des goldenen Lichts
  if (story.track === "story") return QUESTS[story.step].spot();
  if (typeof story.track === "object") return [story.track.x * TILE, story.track.y * TILE]; // Zeichen auf der Karte
  const job = story.jobs[story.track]; if (!job) { story.track = "story"; return trackSpot(); }
  return jobSpot(job);
}
const toolEdge = { at: -99, left: 1e9, bottom: 0 }; // wo die Tasten oben rechts sind. Dahinter würde man die Zahl nicht lesen können
function guideSpot(dx, dy) { // Stelle am Bildrand in dieser Richtung
  if (Math.abs(clock - toolEdge.at) > 60) { const box = $("tools").getBoundingClientRect(), one = canvas.getBoundingClientRect().width / viewW || 1; Object.assign(toolEdge, { at: clock, left: box.width ? box.left / one : 1e9, bottom: box.bottom / one }); }
  const scale = Math.min((viewW / 2 - 9) / Math.abs(dx || 1), (viewH / 2 - 44) / Math.abs(dy || 1)), px = viewW / 2 + dx * scale, py = viewH / 2 + dy * scale; if (px < toolEdge.left - 16 || py > toolEdge.bottom + 12) return [px, py];
  return viewW > viewH ? [px, toolEdge.bottom + 13] : [toolEdge.left - 16, py];
}
function drawQuestGuide() {
  const spot = trackSpot(); if (!spot || vitals.dead || siege) return;
  const [x, y] = guideTo(...spot), dx = x - hero.x - 8, dy = y - hero.y - 11, sx = Math.round(x - camera.x), sy = Math.round(y - camera.y);
  if (sx > 6 && sx < viewW - 6 && sy > 24 && sy < viewH - 6) { // im Bild: ein Funke tanzt darüber
    if (Math.hypot(dx, dy) < 20) return;
    const lift = Math.round(Math.sin(clock / 14) * 2), top = sy - 30 + lift; ctx.fillStyle = "#15121c"; ctx.fillRect(sx - 2, top - 1, 5, 6); ctx.fillRect(sx - 1, top - 2, 3, 9); ctx.fillStyle = "#ffd866"; ctx.fillRect(sx - 1, top, 3, 3); ctx.fillRect(sx, top - 1, 1, 6); ctx.fillStyle = "#fff4c8"; ctx.fillRect(sx, top, 1, 2);
    return;
  }
  const [px, py] = guideSpot(dx, dy);
  for (let i = 0; i < 5; i++) { const lift = (clock / 5 + i * 3) % 14; ctx.fillStyle = i % 2 ? "#ffd866" : "#c88a34"; ctx.globalAlpha = 1 - lift / 16; ctx.fillRect(Math.round(px + Math.sin(clock / 9 + i * 2) * 2), Math.round(py - lift), 2, 2); }
  ctx.globalAlpha = 1; ctx.fillStyle = "#fff4c8"; ctx.fillRect(Math.round(px), Math.round(py), 2, 2);
  writeText(Math.round(Math.hypot(dx, dy) / TILE) + "", px + 1, py + 4, "#ffd866");
}

// TAGEBUCH: 16 Seiten, man findet sie immer in dieser Reihenfolge
const PAGES = [
  "Angekommen. Die Hütte ist besser als gedacht, nur tropft es genau über dem Bett. Hab einen Topf druntergestellt. Der Wirt drüben heißt Bram und redet gern. Er sagt, beim Fällen soll man nicht mitzählen. Zum Abendessen Brot.",
  "Drei Lindrel gefällt, Blasen an beiden Händen. Im vierten hat es geklopft. Dreimal kurz, dreimal lang, dreimal kurz. Vater war Funker, das erkenne ich im Schlaf. Hab den Baum stehen lassen und bin heim.",
  "Konnte nicht schlafen, also bin ich doch noch mal hin und hab ihn gefällt. Innen ist er hohl, da hätte ich bequem reingepasst. War aber keiner drin. Das Holz ist feucht und taugt nichts.",
  "Neun Tage, und Jona ist immer noch nicht zurück. Er wollte bloß Nägel holen. Bram hat ihm den Weg erklärt. Hab in der Taverne herumgefragt. Alle waren sehr nett, und keiner hat mir geantwortet.",
  "In jeder von den großen Hallen sitzt einer. Ich sag mal Hüter dazu. Erst dachte ich, die passen auf Gold auf, aber da ist kein Gold. Die sitzen da wie jemand, der sich auf einen Koffer setzt, damit er zubleibt.",
  "Eldgrey ist eine Plage. Hart wie Stein, die Axt ist hin. Wenn man das Ohr dranhält, zählt drinnen einer. Ich hab bis viertausend mitgehört, dann war mein Bein eingeschlafen.",
  "Heute hab ich einen gesehen, von dem hier keiner redet. Groß, mit Hut, nur ist der Hut angewachsen. Er ist die Bäume abgegangen, Reihe für Reihe, und hat gegossen. Mit einer ganz normalen Gießkanne. Das geht mir nicht aus dem Kopf.",
  "In der Taverne sagen sie Pflanzer zu ihm. Die Witwe meint, er nimmt nur Leute, die sich verlaufen. Der Holzfäller meint, er nimmt, wen man ihm schickt. Dann haben beide Bram angeguckt, und Bram hat Gläser poliert. Eine halbe Stunde lang.",
  "War unter der Scheune. Da stehen sie in Reihen wie Kohlköpfe, manche haben schon Blätter. Jona ist in der dritten, ganz links. Ich hab ihn an den Stiefeln erkannt. Es sind meine, die hat er sich geliehen.",
  "Bram sagt immer, Lene schläft oben. Heute war ich oben. Da ist kein Kind. Das Bett ist gemacht, aber statt der Matratze ist Erde drin, bis zum Rand. Bin wieder runter und hab meine Suppe bezahlt. Was soll man da sagen.",
  "Gestern bin ich gestorben. Klingt blöd, ist aber so. Da war was mit langen Armen, hinten beim Steinbruch, und dann war Schluss. Heute früh lag ich in meinem Bett. Sogar der Schal ist wieder ganz, den hatte ich mir am Zaun zerrissen.",
  "Bin mir selbst begegnet. Meine Jacke, meine Axt, sogar mein Proviant. Es wollte was sagen, da hab ich schon zugeschlagen. War nicht schwer, ich weiß ja, dass ich links nicht aufpasse. Den Proviant hab ich gegessen.",
  "Hab mir das mal ausgerechnet. Er muss gar keinen fangen. Er braucht einen, der Platz macht für neue Bäume, der ihm die Hüter vom Hals schafft und der wiederkommt, wenn es schiefgeht. Und wer fällt hier seit Wochen Bäume wie blöd? Eben.",
  "Fällen bringt nichts, es wächst alles nach. Aber alles hier kommt aus einem einzigen Samen, dem goldenen, und den trägt er in der Brust. Auf einem Altar müsste der brennen. Das stand hinten auf meinem Kalender, in meiner Schrift. Ich weiß nichts davon.",
  "Kommt dir die Schrift bekannt vor? Dann schreib mal ein Wort daneben. Ja, so hab ich auch geguckt. Frag Bram, wie oft du schon bei ihm am Tresen warst. Der führt über alles Buch.",
  "Für dich. Das Bett ist frisch bezogen, Holz liegt am Kamin, in der Kiste ist was für den Anfang. Das Dach hab ich auch endlich dicht. Wenn du das hier liest, bist du weiter gekommen als ich. Und pass links besser auf.",
];
const PAGE_LIMIT = [5, 9, 13, 16]; // so weit kommt man in jeder Gegend
const paper = (lines, by) => { const sheet = element("div", undefined, "paper"); sheet.append(...[].concat(lines).map(line => element("p", line))); if (by) sheet.append(element("p", by, "by")); return sheet; };
function findPage(ruin, table) { // beim Durchsuchen: höchstens eine Seite je Ruine
  const zone = RUIN_KINDS[ruin.kind].zone;
  if (story.pages >= PAGE_LIMIT[zone] || story.pageRuins.includes(ruin.id) || !["chest", "shelf", "coffin", "skeleton", "bed"].includes(table) || Math.random() > (story.pages ? 0.42 : 0.8)) return;
  story.pageRuins.push(ruin.id); story.pages++; bookNews(); sound("page"); save();
  const n = story.pages;
  cue(36, () => fighting() || panel ? announce("Eine Seite aus einem Tagebuch. Sie steckt jetzt im Buch.", 3200) : showPage(n));
}
function showPage(n) { sound("page"); ask(`Tagebuch, Seite ${n} von ${PAGES.length}`, paper(PAGES[n - 1], n === PAGES.length ? "E. (also du)" : "E."), ["Einstecken"]); }
const wayTo = place => directionOf(place.doorX - places[0].doorX, place.doorY - places[0].doorY);
const letterText = () => [
  "Guten Morgen. Falls du dich an nichts erinnerst: Das gibt sich. So halb.",
  "In der Kiste ist was für den Anfang. Hol dir Holz, aber nicht zu viel auf einmal, sonst werden die Bäume komisch.",
  `Dann geh in die Taverne, im ${wayTo(places[1])}, und frag Bram nach Jona. Er weiß mehr, als er sagt, und er sagt schon ziemlich viel.`];
const letterRead = () => story.step > 0, trapdoorOpen = () => story.step > 1, cellarDone = () => story.step > 2;
function readDesk() { sound("page"); ask("Ein Brief", paper(letterText(), "E."), ["Zurücklegen", () => { if (!letterRead()) { calmMind(5); advance(1); } }]); }
function tryTrapdoor() { if (trapdoorOpen()) return; toast("Abgeschlossen. Unten klopft jemand: dreimal kurz, dreimal lang, dreimal kurz.", 4200); morse("···–––···", hero, "tock"); }
function morse(rhythm, at, name, strength = 0.9) { // klopft oder läutet ein Zeichen, gibt die Dauer zurück
  let t = 10; const { x, y } = at; for (const beat of rhythm) { cue(t, () => sound(name, { x, y }, strength)); if (beat === "–") cue(t + 7, () => sound(name, { x, y }, strength * 0.45)); t += beat === "–" ? 34 : 17; } return t;
}

// UNTER DER SCHEUNE
const LEDGER = ["2 Kartenspieler, gleiche Größe. Bez.", "1 Schäfer, ohne Schafe. Bez.", "E.", "1 Jona. Gut angewachsen. Bez.", "E.", "E., schon wieder.", "Vereinbart: Lene bleibt, wie sie ist."];
function readLedger() {
  const first = !story.ledger; story.ledger = true; bookNews(); sound("page");
  ask("Lieferbuch", paper(LEDGER, "Bram"), ["Zuschlagen", () => first && shockMind(6)]);
}
function takeLantern() { // jetzt wachen sie auf
  if (cellarDone()) return;
  const hall = halls[3], rows = [];
  sound("breath"); blackout = clock + 100; shockMind(8); advance(3); cues = cues.filter(([at]) => at < clock); // die Meldung kommt erst später
  for (let y = 8; y < 16; y++) for (let x = 1; x < 10; x++) if (tileAt(hall.left + x, hall.top + y).part === "pflanzling") rows.push([hall.left + x, hall.top + y]);
  rows.sort((a, b) => random(...a, 7) - random(...b, 7)); let wait = 70;
  for (const [x, y] of rows.slice(0, 5)) { cue(wait, () => { taken.add(x + "," + y); refreshTile(x, y); burst(x * TILE + 8, y * TILE + 10, 4, ["#5e4636", "#46342a", "#5c7c44"], 16, 1.2); spawnFoe("verlorener", x * TILE + 8, y * TILE + 12, { level: 0, hunt: true }); sound("dig", { x: x * TILE, y: y * TILE }); }); wait += 34; }
  cue(60, () => announce("Die Reihen bewegen sich. Lauf!", 3000)); cue(420, () => announce("Neues Ziel: " + QUESTS[3].title, 4000));
}

// GESPRÄCHE
const dialog = (who, name, lines, ...choices) => ask(name, [portrait(who), ...[].concat(lines)], ...choices);
const TALK = {
  witwe: { name: "Die Witwe", lines: [
    "Setz dich ruhig, der Platz ist frei. Alwin ist nur Holz holen. Sein Essen wird schon wieder kalt.",
    "Haben wir schon November? Er hat nämlich nur die dünne Jacke an.",
    "Ich hab ihm Strümpfe gestrickt, das vierte Paar jetzt. Welche Größe hast du denn?",
    "Wenn so eine Puppe bei dir am Haus sitzt, wirf sie ins Feuer. Meine Schwester hat ihre behalten. Na ja. Hatte.",
    "Zeig mal deine Hände. Nee. Alwin hat eine Narbe am Daumen, vom Brotmesser."] },
  holzfaeller: { name: "Der Holzfäller", lines: [
    "Was guckst du? Der Arm ist ab, fertig. Ich konnt eh besser mit links.",
    "Nach zwölf, dreizehn Bäumen mach ich Pause und setz neue. Wer mehr fällt, dem laufen sie hinterher. Kein Witz.",
    "Es gibt so Riesen, dick wie ein Haus. Kann man fällen, dauert halt. Aber wenn da ein Kreis am Boden ist, spring weg. Ich hab zu spät geguckt.",
    "Manchmal klopft's im Stamm. Specht, sag ich dann. Bloß nicht zurückklopfen.",
    "Bau mit Eldgrey, nicht mit Lindrel. Durch Lindrel kommen die durch wie durch Butter.",
    "Der wächst übrigens nach, der Arm. Morgens säg ich ihn wieder ab, sonst passt das Hemd nicht."] },
  spieler: { name: "Zwei Spieler", lines: [
    ["Du bist dran.", "Nee, du.", "Ich hab doch eben gelegt! Frag den da."],
    ["Einsatz ist ein Zahn. Wer verliert, gibt noch eine Erinnerung drauf.", "Du hast letztes Mal ganz schön viel draufgegeben."],
    ["Wir sind übrigens keine Brüder.", "Werden wir dauernd gefragt."],
    ["Der schummelt.", "Ich? Du schummelst!", "*Beide zeigen auf dich."],
    "*Auf jeder Karte ist dein Gesicht. Auf der Sieben hast du einen Bart."], more: () => countItem("zahn") ? ["Karte ziehen (1 Zahn)", () => drawCard()] : null },
  funker: { name: "Der Funker", lines: [
    "Psst. Moment. Nee, war nur der Regen. Setz dich, aber leise.",
    () => { morse("···–––···", hero, "tock", 0.7); const row = element("p"); row.append(beats("···–––···")); return ["Hier, hör selbst. Das geht seit elf Jahren so, und die Batterie wird nicht leer. Peilung sagt: von unten.", row]; },
    "Die Laternen in den Ruinen, hast du dir die mal angeguckt? Ein paar haben keinen Wackelkontakt. Die morsen. Schreib mit.",
    "Vier Zeichen hab ich mitgeschrieben. Schlag die mal mit dem Schwert statt mit der Taste. Kurz ist kurz, lang ist lang. Da passiert was, ehrlich.",
    "Gestern hab ich mich selber empfangen. Von nächster Woche. Wetter soll gut werden."] },
  fremder: { name: "Ein Fremder", lines: [
    "*Er sagt nichts. Unter der Kapuze riecht es nach Blumenerde.",
    ["Du sitzt auf meinem Platz.", "*Du stehst."],
    "Der mit der Maske verkauft auch Rucksäcke. Wenn dir einer bekannt vorkommt: Das ist deiner.",
    "Ich bin hier verabredet. Schon länger. Du kommst zwar immer zu spät, aber du kommst.",
    "*Aus seinen Stiefeln wachsen weiße Wurzeln zwischen die Dielen. Er zieht den Mantel drüber."] },
  lene: { name: "Lene", lines: [
    "Papa sagt, du hast mich ausgegraben. Hattest du eine Schaufel? Ich hab alles gehört da unten, auch wie du geflucht hast.",
    "Jona fällt noch dauernd um beim Laufen. Ich hab das viel schneller gekonnt. Aber sag ihm das nicht.",
    "Guck, da wächst noch eins. Papa schneidet die immer ab, aber das hier ist hinterm Ohr, das weiß er nicht."] },
};
function talkTo(who) {
  if (who === "wirt") { talkBram(); return; }
  const { name, lines, more } = TALK[who], n = story.said[who] ?? 0, line = lines[n % lines.length];
  if (gone(who)) { toast("Hier sitzt keiner mehr. Der Stuhl ist noch warm.", 2600); return; }
  story.said[who] = n + 1; save(); sound("mumble");
  dialog(who, name, typeof line === "function" ? line() : line, ["Und sonst?", () => talkTo(who)], more?.(), ["Gehen"]);
}
const gone = who => story.ending === "gaertner" ? who !== "wirt" && who !== "fremder" : (who === "lene" || who === "jona") && story.ending !== "frei"; // wer nicht mehr da ist
function drawCard() {
  if (!countItem("zahn")) return; takeItems("zahn", 1); inventoryChanged(); sound("page");
  const win = Math.random() < 0.46;
  if (win) { give("zahn", 3); dialog("spieler", TALK.spieler.name, ["Eine Tür? Wir haben doch gar keine Tür im Spiel.", "Jetzt schon. Drei Zähne für dich."]); }
  else { shockMind(12); dialog("spieler", TALK.spieler.name, ["Das bist du, im Bett. Das ist die Niete.", "Pech. Eine Erinnerung, bitte.", ["*Dir fällt der Vorname deiner Mutter nicht mehr ein.", "*Du warst mal am Meer. Oder hat das bloß jemand erzählt?", "*Du hattest ein Lieblingslied. Die Melodie ist weg."][Math.floor(Math.random() * 3)]]); }
  const add = ([text, run]) => { const button = element("button", text); button.addEventListener("click", () => { closePanel(); run?.(); }); $("askButtons").append(button); };
  if (countItem("zahn")) add(["Noch eine (1 Zahn)", drawCard]); add(["Aufhören"]);
}
function give(id, count, extra) { const rest = addItem(id, count, extra); if (rest < count) toastGain(id, count - rest); if (rest) dropItem(id, rest, hero.x + 8, hero.y + 12); inventoryChanged(); }
const bramMenu = () => [ // was man bei Bram immer tun kann
  ["Arbeit?", () => openBoard()],
  ["Neues?", () => { const tale = rumour(); dialog("wirt", "Bram", tale ? pickOne(RETOLD)(tale) : "Nix. Das Bier ist alle, aber das ist ja auch nicht neu.", ["Danke"]); }],
  countItem("zahn") > 1 && ["Eintopf, 2\u00a0Zähne", () => { takeItems("zahn", 2); vitals.hunger = Math.min(100, vitals.hunger + 60); calmMind(12); healHero(3); inventoryChanged(); sound("eat"); toast("Kohl, Speck und ein Hemdknopf. Macht satt.", 2800); }],
  ["Gehen"]];
const RETOLD = [ // so erzählt Bram Gerüchte weiter
  tale => `Also. ${tale} Von mir hast du das nicht.`,
  tale => `${tale} Hat der Funker erzählt. Der hört alles, nur nicht, wenn ich kassieren will.`,
  tale => `Wart mal, wie war das. ${tale} Genau. Oder war das letztes Jahr? Nee, das stimmt schon.`];
const BRAM_AGAIN = ["Ach, auch wieder wach? Du hast noch Erde am Ohr.", "Da bist du ja. Ich hab dein Glas gar nicht erst weggeräumt.", "Schon wieder? Das ging ja fix."]; // wenn du gestorben bist
const BRAM_LATER = [
  "Der Stuhl wackelt immer noch. Lene sagt, ich soll ihn verheizen. Das war der von meinem Vater.",
  "Jona war hier und hat seinen Deckel bezahlt. Vier Bier und eine Suppe. Nach der ganzen Zeit! Anständiger Kerl.",
  "Wenn es regnet, spür ich das Knie. Wenn es nicht regnet, auch. Aber anders.",
  "Dein Glas steht hinten links, das mit dem Sprung. Das nimmt sonst keiner."];
const BRAM_WAITS = [ // solange noch Hüter leben, dann der Pflanzer, dann der Same
  "Drei noch. Fang im Lindrelhain an, das ist am nächsten. Und iss vorher was, du siehst aus wie ein Handtuch.",
  "Zwei noch, der nächste sitzt im Grauwald. Die Gläser klirren übrigens schon, hörst du das? Ich hab sie jetzt nach hinten gestellt.",
  "Einer noch, im Blutwald. Mir ist heute schon das dritte Glas runtergefallen. Dabei hab ich's nicht mal angefasst.",
  "Er ist auf. Hab ich am Fass gemerkt, das wackelt seit heute früh. Geh zum Goldenen Kern. Oder lass es. Ich schick keinen mehr, hab ich mir vorgenommen.",
  ["Du hast den Samen dabei, oder? Riecht man. Wie nasser Keller.", "Verbrenn das Ding, am Altar. Einpflanzen geht auch, dann gehört einem der Wald, sagt er. Hat er mir damals angeboten. Ich hatte bloß keinen Topf."]];
function talkBram() {
  const name = "Bram", say = (lines, ...choices) => dialog("wirt", name, lines, ...choices), { step } = story, reborn = vitals.deaths > (story.said.deaths ?? 0), again = reborn && BRAM_AGAIN[vitals.deaths % BRAM_AGAIN.length];
  sound("mumble"); story.said.deaths = vitals.deaths;
  if (step === 0) say(["Na, auch wieder wach? Setz dich. Nee, nicht da, der Stuhl wackelt.", "Oder warte. Auf deinem Tisch zu Hause liegt doch Post. Lies die mal, dann reden wir. Ich lauf nicht weg, nicht mit dem Knie."], ...bramMenu());
  else if (step === 1) say("Na, auch wieder wach? Setz dich. Nee, nicht da, der Stuhl wackelt. Den mach ich morgen.", ["Ich suche Jona.", () => say([
    "Den suchst du ja immer. Also, heute. Heute suchst du den, mein ich.",
    "Der wollte rüber zur alten Scheune. Meine Lene auch, die spielt da im Heu. Ich hab's ihr verboten, aber erklär das mal einer Zehnjährigen."], ["Und dann?", () => say(
    "Nix und dann. Unterm Heu ist eine Klappe, da geht's runter. Hier, der Schlüssel, und drei Fackeln. Ich käm ja mit, aber das Knie mag keine Leitern.", ["Schlüssel nehmen", () => { give("fackel", 3); advance(2); }])])], ["Gehen"]);
  else if (step === 2) say([again, `Die alte Scheune ist im ${directionOf(places[2].doorX - places[1].doorX, places[2].doorY - places[1].doorY)}, die verfehlst du nicht. Doch, letztes Mal … Ach, egal. Unterm Heu ist die Klappe. Und nimm Licht mit, da sieht man nix.`], ...bramMenu());
  else if (step === 3) say(["*Du stellst die Laterne auf die Theke.", "Das ist Lenes. Die hat sie zum Geburtstag gekriegt. Zweimal hab ich das Glas neu machen lassen. Zweimal."], [story.ledger ? "Ich hab dein Buch gelesen." : "Da unten stehen Leute.", () => say([
    `${story.ledger ? "Dann weißt du's ja." : "Ja. Weiß ich."} Er sagt, sie schläft bloß. Solange ich ihm wen schicke, lässt er sie schlafen. Was hättest du denn gemacht?`,
    `Und dich halt am meisten. ${lives()} Mal. Du kommst ja immer wieder, da hab ich mir gedacht … Weiß auch nicht, was ich mir gedacht hab.`], ["Wo find ich ihn?", () => say(
      "Im Goldenen Kern, ganz hinten. Aber den kriegst du nicht wach, dem sitzen drei von den großen Hütern auf den Wurzeln. Einer im Lindrelhain, einer im Grauwald, einer im Blutwald.", ["Und ohne die drei?", () => say(
        "Dann steht er auf. Und was steht, kann man umhauen. Die Laterne nimmst du mit, Kohle ist drin. Aber bring sie heil wieder!", ["Laterne nehmen", () => { give("laterne", 1, { fuel: BURN_TIME.laterne }); advance(4); }])])])]);
  else if (step < 9) say([step < 8 && again, ...[].concat(BRAM_WAITS[step - 4])], ...bramMenu());
  else if (step === 9) bramEnd(say);
  else if (story.ending === "gaertner") say(["Die Nächsten sind bestellt, Herr. Kommen Donnerstag, wenn das Wetter hält.", "*Alle Stühle sind leer. Einer wackelt noch."], ...bramMenu());
  else say(reborn ? `Na, da ist ja Nummer ${lives() + 1}. Ich führ kein Buch mehr, ehrlich. Ich merk mir das bloß noch.` : BRAM_LATER[(story.said.wirt = (story.said.wirt ?? 0) + 1) % BRAM_LATER.length], ...bramMenu());
}
function bramEnd(say) {
  if (story.ending === "frei") say(["*Bram kniet vor der Theke und hält ein Mädchen fest, das Blätter im Haar hat.", "Das ist sie. Das ist meine Lene! Lene, sag guten Tag. Heute zahlt hier keiner was. Morgen auch nicht. Übermorgen müssen wir mal sehen."], ["Dazusetzen", () => { give("kuchen", 2); give("zahn", 20); advance(10); }]);
  else say(["*Bram wischt den Tisch ab, bevor du dich setzt.", "Alles leer, Herr, wie Ihr wolltet. Gefegt hab ich auch. Das hier ist von letzter Woche, ich hab nachgezählt. Und, äh. Wen soll ich als Nächstes schicken?"], ["Beutel nehmen", () => { give("zahn", 30); advance(10); }]);
}

// ERINNERUNGEN: nach jedem Hüter eine
const VISIONS = [
  "Du sitzt zu Hause am Tisch. Es gibt Bratkartoffeln. Jona hat den Mund voll und erzählt, dass er morgen Nägel holen geht. Dann stehst du wieder in der Halle.",
  "Du warst schon mal hier. In der Säule da hinten ist eine Kerbe von deiner Axt, genau auf deiner Höhe. Sie ist ganz grün vom Moos.",
  "Die Hüter haben den Pflanzer gar nicht beschützt. Sie haben ihn festgehalten, alle drei. Und du hast gerade den letzten erschlagen. Weit weg steht jemand auf, das spürst du bis in die Füße."];
function vision(n, late) {
  sound("musicbox"); shockMind(3);
  ask("Erinnerung", [late ? "Den Hüter hier musst du nicht mehr suchen, den hast du schon erledigt. Dabei fällt dir etwas ein." : "Der Hüter fällt um, und dir wird kurz schwarz vor Augen.", VISIONS[n]], ["Weiter", () => { advance(5 + n); if (n === 2) { shakeScreen(16); sound("horn"); blackout = clock + 50; } }]);
}
function seedFound(late) {
  sound("musicbox"); ask("Der goldene Same", [late ? "Den Pflanzer hast du längst besiegt. Den Samen hattest du die ganze Zeit in der Tasche." : "Vom Pflanzer bleibt ein Haufen Erde übrig. Darin liegt ein goldener Same, groß wie ein Hühnerei und warm.", "Hältst du ihn ans Ohr, reden viele Leute durcheinander. Einer klingt wie Jona."], ["Einstecken", () => advance(8)]);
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
// Die Zettel schreibt das Dorf selbst. ~so~ = durchgestrichen
const JOB_KILL = {
  wurzling: ["Die Biester fressen mir den Garten von unten weg. Der Kohlrabi ist schon hin. Gruß, Ilse", "Wurzlinge im ~Keler~ Keller!! Ich zahl gut. Bitte Stiefel ausziehen. Hannes"],
  moosling: ["Hab mich auf einen Stein gesetzt. War keiner. K.", "Die sitzen auf dem Weg und tun, als wären sie Steine. Karren kaputt, Achse auch. Jupp"],
  verlorener: ["Stehen jede Nacht am Zaun und gucken. Meine Kinder haben Angst und ich ehrlich gesagt auch.", "Einer davon war mal mein ~Freund~ Schwager. Er schuldet mir noch was. Berta"],
  aaskraehe: ["Töpfe schlagen hilft nicht. Die haben mir die Wäsche von der Leine geholt, sogar die gute.", "Seit Sonntag sitzen sie auf unserm Dach. Opa ist kerngesund, aber langsam wird er nervös."],
  nebelfrau: ["Sie singt nachts. Und zwar falsch. Wir müssen hier um fünf raus!", "Wenn mein Mann ihr noch einmal hinterherläuft, kann er gleich da bleiben. Trude"],
  genaehter: ["Da läuft einer rum, der hat die Jacke von meinem Bruder an. Und seinen Arm.", "Der Schneider sagt, er war es nicht. Ich glaub ihm kein Wort."],
  egelbrut: ["Im Brunnen sind Egel. Wir trinken seit drei Tagen nur Bier. Es eilt nicht.", "Die sind so groß wie Brote. Einer hing heute früh am Melkschemel. Mutter Harms"],
  maskentraeger: ["Die klopfen an, sagen nichts und gehen wieder. Kann man das bitte abstellen?", "Einer hat genau mein Gesicht auf. Meine Frau hat ihn reingelassen. Hermann ~und Gerda~"],
  astlaeufer: ["Der Baum vor dem Haus steht jetzt hinter dem Haus. Bitte mal nachsehen. Fam. Kröger", "Hab drei Raummeter Holz gestapelt, über Nacht ist es weggelaufen. Kein Witz."],
};
const JOB_BRING = {
  beere: ["Für Marmelade. Keine matschigen! Der Eimer steht im Schuppen. Ilse", "Unsere Kleine isst nichts anderes mehr. Sie ist schon ganz lila."],
  mushroom: ["Die Kerzen sind alle. Pilze gehen auch und tropfen nicht aufs Buch.", "Brauch Licht im Stall. Die Kuh fürchtet sich. ~Ich auch.~"],
  knochen: ["Für den Hund. Er ist groß.", "Klein gemahlen für den Acker. Woher die sind, will ich nicht wissen. Bauer Thiel"],
  fetzen: ["Flicken für Decken. Waschen tu ich sie selber, danke.", "Ich nähe mir was Neues, man will ja mal wieder unter Leute. Trude"],
  kohle: ["Der Winter kommt. Oder er ist schon da, man sieht ja nichts bei dem Nebel.", "Ohne Kohle steht die Schmiede still. Der Lehrling auch, aber das ist normal."],
  holz: ["Der Zaun ist hin. Welches Holz, ist mir egal. Hannes", "Für zwei Särge und ein Regal. Reste können Sie behalten."],
  fleisch: ["Sonntag kommt Besuch. Frag nicht, was für Fleisch, die fragen auch nicht.", "Für die Falle hinterm Haus. Das Huhn hat nicht gereicht."],
  samen: ["Für den Garten. Der Kürbis vom letzten Jahr hat mich beschimpft, ich will wieder so einen.", "Meine sind aus der Schublade gehüpft. Diesmal nehm ich einen Topf mit Deckel."],
  fisch: ["Freitags gibt es Fisch, das war immer so. Mutter Harms", "Mein Mann sagt, er angelt selber. Das sagt er seit ~März~ April."],
  erz: ["Für Nägel. Die Haustür soll zu bleiben, auch wenn einer dran zieht.", "Der Pflug ist an einem Stein zerbrochen, der gestern noch nicht da war. Thiel"],
};
const BRING_COUNT = { beere: [8, 14], mushroom: [3, 6], knochen: [3, 6], fetzen: [4, 8], kohle: [6, 12], holz: [15, 30], fleisch: [3, 5], samen: [3, 6], fisch: [2, 3], erz: [8, 14] };
const JOB_SEARCH = ["Mein Ring liegt da noch. In der Truhe, nicht im Regal. Glaub ich. Trude", "Da drin brennt seit Wochen Licht. Kann das bitte einer ausmachen? Kerzen sind teuer.", "Opa sagt, er hat da was versteckt. Er weiß bloß nicht mehr, was.", "Unser Kater ist da rein. Grau, heißt Herr Lehmann. Bitte überall gucken, auch in den Särgen.", "Wir haben gewettet, dass sich da keiner reintraut. Hannes und Jupp", "Ich will das Haus kaufen. Bitte einmal alles durchsehen und ehrlich sein."];
const dice = ([from, to]) => from + Math.floor(Math.random() * (to - from + 1)), pickOne = list => list[Math.floor(Math.random() * list.length)];
function makeJob(kind) {
  const zone = Math.max(0, story.reach - (Math.random() < 0.35 ? 1 : 0));
  if (kind === "kill") { const id = pickWeighted([...WILD_FOES[zone], ...RUIN_FOES[zoneKinds(zone)[0]], ...RUIN_FOES[zoneKinds(zone)[1]]]), need = dice(["wurzling", "aaskraehe"].includes(id) ? [4, 7] : [3, 5]); return { kind, id, need, have: 0, zone, text: dice([0, 1]), pay: need + zone * 3 + dice([1, 3]) }; }
  if (kind === "bring") { const id = pickOne(Object.keys(JOB_BRING)), need = dice(BRING_COUNT[id]); return { kind, id: id === "erz" ? HERE.erz[zone] : id, need, zone, text: dice([0, 1]), pay: 3 + zone * 2 + dice([1, 4]) }; }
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
const jobText = job => job.kind === "search" ? JOB_SEARCH[job.text] : (job.kind === "kill" ? JOB_KILL[job.id] : JOB_BRING[job.id] ?? JOB_BRING.erz)[job.text ?? 0];
const scrawl = text => { const row = element("p"); text.split("~").forEach((part, i) => part && row.append(i % 2 ? element("s", part) : part)); return row; }; // ~so~ = durchgestrichen
const jobState = job => job.kind === "kill" ? `${Math.min(job.have, job.need)} von ${job.need} besiegt` : job.kind === "bring" ? `${Math.min(countItem(job.id), job.need)} von ${job.need} dabei` : job.have ? "Alles durchsucht" : `Liegt im ${directionOf(job.ruin.x - places[1].doorX, job.ruin.y - places[1].doorY)} der Taverne`;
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
  info.append(element("b", jobTitle(job)), scrawl(jobText(job))); card.append(info, row);
  row.append(element("span", `${job.pay} Zähne`));
  for (const [text, run] of buttons.filter(Boolean)) { const button = element("button", text); button.type = "button"; button.addEventListener("click", run); row.append(button); }
  return card;
}
function openBoard() {
  newOffers(); story.boardSeen = true; sound("page");
  const box = element("div", undefined, "jobs"), title = text => box.append(element("h3", text));
  if (story.jobs.length) { title("Angenommen"); for (const job of story.jobs) { const card = jobCard(job, jobReady(job) ? ["Abgeben", () => { handIn(job); openBoard(); }] : ["Aufgeben", () => { dropJob(job); openBoard(); }]); card.firstChild.append(element("p", jobState(job), "state")); box.append(card); } }
  title(story.offers.length ? "Neu am Brett" : "Heute hängt nichts Neues da"); for (const job of story.offers) box.append(jobCard(job, story.jobs.length < 3 && ["Annehmen", () => { takeJob(job); openBoard(); }]));
  ask("Aufträge", box, ["Fertig"]);
}
function takeJob(job) { story.offers = story.offers.filter(one => one !== job); story.jobs.push(job); if (story.step > 3 || story.jobs.length > 1) story.track = story.jobs.length - 1; bookNews(); hint("auftrag", "Steht jetzt im Buch. Da kannst du dir auch den Weg zeigen lassen.", 4200); save(); }
function dropJob(job) { const shown = story.jobs[story.track]; story.jobs = story.jobs.filter(one => one !== job); story.track = shown && shown !== job ? story.jobs.indexOf(shown) : "story"; save(); }
function handIn(job) {
  if (!jobReady(job)) return;
  if (job.kind === "bring") takeItems(job.id, job.need);
  dropJob(job); story.done++; give("zahn", job.pay); if (story.done % 3 === 0) give(pickOne(["verband", "tee", "kuchen"]), 1); sound("teeth"); writeSave();
}
function jobKill(type) { for (const job of story.jobs) if (job.kind === "kill" && job.id === type && ++job.have === job.need) jobDone(job); }
function jobSearch(ruin) { for (const job of story.jobs) if (job.kind === "search" && job.ruin.id === ruin.id && !job.have) { job.have = 1; jobDone(job); } }
function jobDone(job) { announce(`Geschafft: ${jobTitle(job)}. Hol dir bei Bram deinen Lohn ab.`, 4000); sound("teeth"); bookNews(); save(); }

// Seite im Buch: Ziel, Aufträge und alles, was du gelesen hast
Object.assign(BOOK_PAGES, { tagebuch: () => {
  story.news = false; $("journal").classList.remove("news");
  const show = (key, spot) => ["Zeigen", () => { story.track = key; save(); showBook(); }], quest = QUESTS[story.step], out = [];
  const track = key => { const button = element("button", story.track === key ? "Weg wird gezeigt" : "Weg zeigen", "track" + (story.track === key ? " selected" : "")); button.type = "button"; button.addEventListener("click", () => { const [, run] = show(key); run(); }); return button; };
  out.push(element("h3", quest.title), element("p", quest.text)); if (story.step < 10) out.push(track("story"));
  if (story.jobs.length) out.push(element("h3", "Aufträge"));
  story.jobs.forEach((job, i) => { const card = element("div", undefined, "job"); card.append(element("b", jobTitle(job)), scrawl(jobText(job)), element("p", `${jobState(job)}. Lohn: ${job.pay} Zähne.`, "state"), track(i)); out.push(card); });
  out.push(element("h3", `Tagebuch, ${story.pages} von ${PAGES.length} Seiten`));
  if (!story.pages) out.push(element("p", "Noch keine Seite. Schau in den Ruinen in Regale, Truhen und Särge."));
  for (let n = story.pages; n > 0; n--) out.push(paper(PAGES[n - 1], `Seite ${n}`));
  if (letterRead()) out.push(element("h3", "Der Brief"), paper(letterText(), "E."));
  if (story.ledger) out.push(element("h3", "Aus dem Lieferbuch"), paper(LEDGER, "Bram"));
  return out;
} });

// ZÄHNE: das Geld dieser Gegend
newItem("zahn", { name: "Zähne", text: "Das Geld in dieser Gegend. Münzen nimmt keiner.", art: icon16(p => {
  for (const [x, y, s] of [[2, 3, 1], [8, 7, 0]]) { p.poly([[x, y], [x + 6, y], [x + 6.4, y + 3], [x + 5.2, y + 7], [x + 3.9, y + 7], [x + 3.2, y + 4.4], [x + 2.4, y + 7], [x + 1, y + 7], [x - 0.2, y + 3]], (i, j) => i < x + 2 ? "w" : i > x + 4 ? "E" : "e"); p.put(x + 2, y + 1, "w"); if (s) { p.put(x + 4, y + 2, "9"); p.put(x + 4, y + 3, "x"); } else p.put(x + 1, y + 7, "9"); }
}) });
