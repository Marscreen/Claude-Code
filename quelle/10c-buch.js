// Buch: Kampflehre, Hilfe und Einstellungen
const BOOK = { tagebuch: "Tagebuch", ruinen: "Ruinen", kampf: "Kampf", hilfe: "Hilfe", optionen: "Optionen" }, BOOK_ICONS = { tagebuch: "feder", ruinen: "ruine", kampf: "klingen", hilfe: "kerze", optionen: "zahnrad" };
let bookTab = "tagebuch";
function openBook(tab = story.news ? "tagebuch" : bookTab) { bookTab = tab; if (panel === "book") showBook(); else openPanel("book"); }
function beats(rhythm) { // Rhythmus als Punkte und Striche
  const row = element("span");
  for (const beat of rhythm) row.append(element("i", undefined, "beat" + (beat === "–" ? " long" : "")));
  return row;
}
function showBook() {
  $("bookTabs").replaceChildren(...Object.entries(BOOK).map(([tab, name]) => {
    const button = element("button", undefined, tab === (bookTab === "kerben" ? "tagebuch" : bookTab) ? "selected" : "");
    fillSlot(button, BOOK_ICONS[tab]); button.setAttribute("aria-label", name); button.addEventListener("click", () => { bookTab = tab; showBook(); });
    return button;
  }));
  $("bookText").replaceChildren(element("h2", BOOK[bookTab] ?? "Kerben"), ...BOOK_PAGES[bookTab]().flat());
  $("bookText").scrollTop = 0;
}
function choice(key, names) { // Reihe von Knöpfen für eine Einstellung
  const row = element("div", undefined, "choice");
  for (const [value, name] of names) { const button = element("button", name, settings[key] === value ? "selected" : ""); button.type = "button"; button.addEventListener("click", () => { changeSetting(key, value); const at = $("bookText").scrollTop; showBook(); $("bookText").scrollTop = at; if (key === "ton") sound("knock", null, 0.6); }); row.append(button); }
  return row;
}
const LEVELS = [["aus", "Aus"], ["leise", "Leise"], ["normal", "Normal"], ["laut", "Laut"]];
function dial(key, name) { // Lautstärke in einer Zeile: weniger und mehr
  const row = element("div", undefined, "choice dial"), at = LEVELS.findIndex(([value]) => value === settings[key]);
  const turn = (sign, by, label) => { const button = element("button", sign); button.disabled = !LEVELS[at + by]; button.setAttribute("aria-label", `${name} ${label}`); button.addEventListener("click", () => { changeSetting(key, LEVELS[at + by][0]); const top = $("bookText").scrollTop; showBook(); $("bookText").scrollTop = top; if (key === "ton") sound("knock", null, 0.6); }); return button; };
  row.append(element("h3", name), turn("–", -1, "leiser"), element("output", LEVELS[at][1]), turn("+", 1, "lauter")); return row;
}
const openChapter = { hilfe: "Erste Schritte" }; // aufgeklapptes Kapitel je Seite
function chapter(name, note, content) { // Kapitel zum Aufklappen
  const open = openChapter[bookTab] === name, button = element("button", undefined, "chapter" + (open ? " open" : ""));
  button.type = "button"; button.setAttribute("aria-expanded", open); button.append(element("span", name)); if (note) button.append(element("small", note));
  button.addEventListener("click", () => { openChapter[bookTab] = open ? null : name; sound("page"); turnPage(() => [...$("bookText").querySelectorAll(".chapter")].find(one => one.firstChild.textContent === name), true); });
  return open ? [button, ...[].concat(content())] : [button];
}
function turnPage(find, first) { // baut die Seite neu auf, ohne dass sie springt. find = was danach zu sehen sein soll, first = ganz oben
  const box = $("bookText"), at = box.scrollTop; showBook(); box.scrollTop = at;
  const part = find?.(); if (!part) return;
  const a = part.getBoundingClientRect(), b = box.getBoundingClientRect(), head = first ? 0 : (box.querySelector(".chapter.open")?.offsetHeight ?? 0) + 3 * unit; // die Kapitelzeile bleibt oben stehen
  if (first || a.top < b.top + head) box.scrollTop += a.top - b.top - head; else if (a.bottom > b.bottom) box.scrollTop += Math.min(a.bottom - b.bottom, a.top - b.top - head);
}
const page = (title, ...lines) => [element("h3", title), ...lines.map(line => element("p", line))];
// Hilfe, nach Kapiteln geordnet: [Thema, Text, Text …]
const HELP = {
  "Erste Schritte": [
    ["Laufen", "Zieh mit dem Finger irgendwo auf dem Bildschirm."],
    ["Die Geschichte", "Das goldene Licht am Bildschirmrand zeigt zum nächsten Ziel, die Zahl daneben sind die Schritte bis dahin. Was gerade dran ist, steht vorne im Buch unter Tagebuch. Da landen auch die Seiten, die du in den Ruinen findest."],
    ["Fällen und Abbauen", "Stell dich vor einen Baum oder Felsen und halte die große Taste. Den Finger auf den Baum legen geht auch. Das passende Werkzeug nimmst du von allein in die Hand."],
    ["Baumenü", "Der Hammer oben rechts. Hier baust du Werkzeug und stellst Werkbank und Öfen auf."],
    ["Licht", "Wähl unten in der Leiste eine Fackel, dann hältst du sie in der Hand. Tipp auf den Boden, um sie hinzustellen, und auf die Fackel, um sie wieder mitzunehmen."],
    ["Leben und Hunger", "Oben links siehst du Herzen, Hunger und Ausdauer. Wer satt ist, heilt langsam von allein. Wer lange nichts isst, verliert Leben. Beeren wachsen an Büschen.", "Zum Essen tippst du im Rucksack erst etwas an und dann auf den Zettel darunter. Bei Verbänden und Rüstung geht das genauso."],
    ["Karte", "Sie deckt sich beim Laufen auf. Mit einem Finger verschiebst du sie, mit zwei Fingern wird sie größer oder kleiner. Tipp ein Zeichen an, dann zeigt dir das goldene Licht den Weg dorthin. Auf einer freien Stelle setzt du dein eigenes Zeichen."],
    ["Tod", "Was du bei dir hast, ist erst mal weg. Dein altes Ich läuft damit herum, und das blaue Licht am Bildschirmrand zeigt dir, wo. Besieg es, dann hast du alles wieder.", "Wem das zu leicht ist: Unter Optionen kannst du eine neue Welt mit nur einem Leben anfangen."],
    ["Deine Figur", "Haare, Gesicht und Kleidung änderst du im Rucksack mit dem kleinen Spiegel an der Klappe."],
    ["Tastatur am Computer", "Laufen mit den Pfeilen oder WASD. Leertaste: Aktion. J: Schwert. L: Blocken. Umschalt: Rollen. Q: Wand. H: Hausbau. E: Rucksack. B: Baumenü. M: Karte. 1 bis 5: Leiste."],
  ],
  "Bauen und Zuhause": [
    ["Hausbau", "Tipp oben rechts auf das Haus und zieh mit dem Finger über den Boden, schon stehen Wände. Laufen kannst du dabei mit dem Kreis links. Jedes Teil kostet 1 Holz, und beim Abreißen kriegst du es zurück. Tipp ein gewähltes Teil noch einmal an, um die Holzart zu wechseln.", "Sobald ein Raum rundherum zu ist, hat er ein Dach. Boden hält auch auf Wasser."],
    ["Kiste und Bett", "Beides gibt es im Baumenü unter Zuhause. Was in der Kiste liegt, behältst du auch nach dem Tod. Ein Tipp schiebt einen Stapel rein oder raus.", "Im Bett heilst du, und draußen vergeht die Zeit schneller. Nach dem Tod wachst du dort wieder auf. Stell es lieber unter ein Dach."],
    ["Kochen", "Lagerfeuer aufstellen, antippen, Gericht aussuchen. Manches wirkt noch eine Weile nach, das zeigt dir ein bunter Balken unter der Ausdauer."],
    ["Felder", "Wähl einen Samen und tipp auf Gras oder Erde. Nach etwa acht Minuten siehst du, was es geworden ist. Mit einer Vogelscheuche und mit Knochen geht es schneller. Zum Ernten einfach antippen."],
    ["Tiere", "Hühner laufen dir nach, wenn du Samen, Beeren oder Zahnmais in der Hand hast. Einmal gefüttert, legen sie Eier. Von Zahnmais gibt es Küken. Mit einem Zaun drumherum bleiben alle da.", "Auf dem Weg zum Steinbruch sitzt ein Hund. Er mag Fleisch, Fisch und Knochen. Wenn er knurrt, ist etwas in der Nähe."],
    ["Angeln", "Die Angel gibt es im Baumenü unter Zuhause. Wähl sie und tipp aufs Wasser. Taucht der Schwimmer unter, tipp sofort noch mal. Bei großen Fischen musst du das ein paarmal machen."],
    ["Belagerung", "Wer ein Haus mit Dach hat, bekommt ab und zu Besuch von einer ganzen Horde. Stachelwände stechen, Barrikaden halten auf, in Fallgruben bleiben sie stecken. Gutes Holz hält länger."],
  ],
  "Kämpfen": [
    ["Schlagen", "Mit dem ersten Schwert oder dem ersten Monster kommen zwei neue Tasten dazu: Schlagen und Blocken. Üben kannst du an der Strohpuppe neben deiner Hütte. Ohne Schwert nimmst du die Axt oder die Faust."],
    ["Ausweichen", "Wisch kurz und schnell über den Bildschirm, dann rollst du dich weg. Dabei trifft dich nichts, es kostet aber Ausdauer."],
    ["Blocken", "Halte die Taste mit dem Schild, dann kostet ein Treffer nur Ausdauer. Drückst du genau im richtigen Moment, taumelt der Gegner, und du triffst ihn härter. Vor jedem Schlag blitzt es kurz auf. Rote Kreise am Boden kann man nicht blocken, da musst du raus."],
    ["Schnelle Wand", "Die Taste mit der Wand stellt sofort eine vor dich hin, noch mal drücken nimmt sie weg. Halten stellt drei nebeneinander."],
    ["Rüstung", "Helm, Panzer und Stiefel baust du aus Barren, und zwar da, wo du auch die Waffen baust. Was du anhast, siehst du im Rucksack. Antippen zieht es wieder aus."],
    ["Runen", "Die gibt es am Ritualaltar, für Kristalle, Trophäen der Hüter und ein bisschen Blut von dir. Glut setzt in Brand, Frost macht langsam, Blut heilt dich. Jede hat drei Stufen und wirkt in jeder Waffe, auch nach dem Tod.", "Hast du mehrere, wechselst du sie im Rucksack neben deiner Rüstung. Ab Stufe zwei macht der Rundumschlag noch mehr. Der Altar nimmt auch kleine Opfer: Holz beruhigt den Wald, Zähne rufen den Händler."],
    ["Monster", "Sie kommen aus den dunklen Löchern in den Ruinen, manche laufen auch einfach so im Wald herum. Ist ein Nest leer, hast du dort eine Weile Ruhe."],
    ["Hüter", "In den acht größten Hallen steht einer auf dem Zeichen im Boden und wacht auf, wenn du zu nahe kommst. Für jeden besiegten Hüter bekommst du ein Herz mehr."],
  ],
  "Unterwegs": [
    ["Türen", "In deine Hütte, die Taverne und die Scheune kannst du rein, lauf einfach in die Tür. Wer hinter dir her ist, muss draußen warten."],
    ["Aufträge und Zähne", "In der Taverne hängt ein Brett mit Aufträgen, drei gehen gleichzeitig. Bezahlt wird mit Zähnen. Dafür gibt es bei Bram Eintopf und beim Händler fast alles andere. Gerüchte sind umsonst."],
    ["Der Händler", "Wenn es irgendwo bimmelt, steht für ein paar Minuten ein Karren am Weg. Auf der Karte ist das die weiße Maske. Er kauft auch Puppen, Fische, Knochen, Barren und Herzen. An seinem Karren lassen dich die Monster in Ruhe. Hau ihn lieber nicht, das nimmt er übel."],
    ["Ruinen", "Truhen, Regale, Särge und Kamine kannst du einmal durchsuchen. Kisten, Fässer, Urnen und Stühle schlägst du kaputt, manchmal ist etwas drin.", "Jede Ruine, in der du warst, steht danach im Buch. Hast du fünf aus demselben Holz oder Stein, siehst du auf der Karte, wo ihr Hüter wohnt."],
    ["Versiegelte Truhen", "Das sind die mit den Ketten. Schau dich in der Ruine um: Für die Hebel gibt es irgendwo eine Tafel, leuchtende Platten betrittst du in der richtigen Reihenfolge, und ein Stein klopft dir einen Takt vor. Eiserne Platten brauchen Gewicht, da reicht auch eine schnelle Wand."],
    ["Vergrabene Kisten", "Kartenstücke gibt es beim Händler und in Truhen. Hast du drei, tipp sie im Rucksack zweimal an. Auf der Karte erscheint dann ein Kreuz. Dort gräbst du mit der großen Taste."],
    ["Baumriesen", "In jeder Gegend stehen ein paar Riesen mit einem Gesicht im Holz. Fällen geht wie bei anderen Bäumen, dauert nur ewig. Sie schlagen mit den Wurzeln: Siehst du einen Kreis um dich, roll weg. Liegt der Riese, kommt jemand aus dem Stumpf. Läufst du weg, wartet er dort auf dich."],
    ["Wächterbäume", "Wer aus dem Riesen kam, lässt ein Herz fallen. Pflanz es draußen ein, nach sechs Minuten ist der Baum groß.", "Das Moosherz heilt dich. Das Stillherz beruhigt dich und hält den Verfolger fern. Das Blutherz schlägt nach Monstern. Und an den Baum aus dem Goldherz traut sich keins heran."],
  ],
  "Unter der Erde": [
    ["Höhlen", "Unter manchen Ruinen geht eine Treppe nach unten. Da gibt es reines Erz, Kristalle und die besten Truhen. Nimm Fackeln mit, es ist stockdunkel. Raus kommst du über zwei Leitern."],
    ["Fallen", "Löcher im Boden heißen Stacheln. Warte, bis sie einmal oben waren, und lauf dann schnell drüber. Gespannte Fäden tippst du an, um sie zu lösen, sonst klingelt es, und alle sind wach. Wo der Boden Risse hat, fallen Steine von der Decke. Monster tappen in dieselben Fallen."],
    ["Der Horcher", "Er wohnt ganz unten, ist blind und hört dafür alles. Halte beim Laufen die Taste mit dem Schild, dann schleichst du, und er merkt nichts."],
  ],
  "Im dunklen Wald": [
    ["Verstand", "Der violette Balken mit dem Auge. Im Dunkeln geht er langsam runter. An jedem Licht, das irgendwo steht, und in deinem beleuchteten Haus geht er wieder hoch. Eine Fackel in der Hand hält ihn nur auf. Schlaf, Flüstertee und der Hund helfen auch.", "Ist er niedrig, siehst und hörst du Sachen, die es nicht gibt. Ganz unten kostet es dich Leben."],
    ["Lärm", "Fällen und Abbauen hört man weit. Die orangen Kreise zeigen dir, wie weit. Machst du ohne Pause weiter, kommt jemand nachsehen. Bei Regen hört man dich schlechter."],
    ["Der Verfolger", "Manchmal läuft dir ein ziemlich Großer nach. Er bewegt sich nur, wenn du nicht hinguckst. Das Schwert hilft nicht gegen ihn, Licht schon."],
    ["Gewitter", "Regen löscht die Fackel in deiner Hand, die Laterne nicht. Dafür wachsen die Pflanzen schneller."],
    ["Es klopft", "Bist du in deinem Haus, klopft manchmal jemand. Guck erst durchs Fenster, bevor du aufmachst. Nicht jeder ist der, für den er sich ausgibt."],
    ["Puppen", "Sie laufen nur, wenn keiner hinguckt, und zwar immer in Richtung deines Hauses. Verbrenn sie an einem Lagerfeuer oder verkauf sie dem Händler."],
    ["Der Wald", "Fällst du zu viele Bäume auf einmal, wird er sauer, und andere Bäume rücken nach. Auch die laufen nur, wenn du nicht hinguckst. Mach Pausen oder pflanz Samen, dann beruhigt er sich."],
  ],
};
const BOOK_PAGES = {
  kampf: () => {
    const head = (title, rhythm) => { const row = element("h3", undefined, "rhythm"); row.append(element("span", title)); if (rhythm) row.append(beats(rhythm)); return row; };
    const known = Object.entries(COMBOS).filter(([rhythm, combo]) => !combo.secret || found.has(rhythm)), hidden = Object.keys(COMBOS).length - known.length;
    return [
      page("Ein Knopf, drei Angriffe", ...(TOOLS[swordFor()]?.style ? ["So geht es mit dem Schwert. Hammer, Sense und Speer stehen weiter unten."] : [])),
      head("Stoß", "·"), element("p", "Kurz tippen. Schnell und weit nach vorne."),
      head("Wisch", "–"), element("p", "Etwas länger drücken. Trifft alles vor dir."),
      head("Rundumschlag"), element("p", "Halten, bis die Klinge aufblitzt, dann loslassen."),
      page("Kombos", "Drück im Takt wie beim Morsen, ohne lange Pause. Je schneller du bist, desto härter wird die Kombo."),
      known.map(([rhythm, combo]) => [head(combo.name, rhythm), element("p", combo.text)]),
      Object.entries(COMBOS).filter(([rhythm, combo]) => combo.secret && clues.has(rhythm) && !found.has(rhythm)).map(([rhythm]) => [head("Ein fremder Takt", rhythm), element("p", "Den hast du irgendwo gesehen oder gehört. Probier ihn mal mit deiner Waffe aus.")]),
      page("Andere Waffen", "Sie liegen auf derselben Taste. Der Takt bleibt gleich, nur kommt etwas anderes dabei heraus. Geheime Kombos gehen mit jeder Waffe."),
      Object.values(STYLES).slice(1).map(({ name, text, moves, combos }) => chapter(name, "", () => [element("p", text), ...moves.flatMap(([title, words], i) => [head(title, ["·", "–", null][i]), element("p", i === 2 ? "Halten und loslassen. " + words : words)]), ...Object.entries(combos).flatMap(([rhythm, combo]) => [head(combo.name, rhythm), element("p", combo.text)])])),
      foePages(),
      hidden ? page("???", hidden === 1 ? "Eine geheime Kombo fehlt dir noch. Achte auf alles, was flackert oder klopft." : `${hidden} geheime Kombos fehlen dir noch. Achte auf alles, was flackert oder klopft.`) : [],
    ].flat();
  },
  hilfe: () => Object.entries(HELP).flatMap(([name, themes]) => chapter(name, "", () => themes.flatMap(theme => page(...theme)))),
  optionen: () => {
    const all = element("div", undefined, "options"), add = (...parts) => { const box = element("div"); box.append(...parts); all.append(box); };
    add(dial("ton", "Ton"), dial("musik", "Musik"), element("p", "Kein Ton? Schau nach dem Stummschalter an der Seite vom iPhone. Mit Kopfhörern klingt es am besten."));
    add(element("h3", "Schreckmomente"), choice("schreck", [[true, "An"], [false, "Aus"]]), element("p", "Aus heißt: keine Gesichter, die plötzlich auftauchen, kein Kreischen und schwächere Blitze."));
    const move = element("div", undefined, "choice"); for (const [id, name, run] of [["saveCopy", "Kopieren", copySave], ["savePaste", "Einfügen", pasteSave]]) { const button = element("button", name); button.id = id; button.type = "button"; button.addEventListener("click", run); move.append(button); }
    add(element("h3", "Spielstand"), move, element("p", "Zum Umziehen auf ein neues Symbol oder ein anderes Handy: hier kopieren, drüben einfügen."));
    const fresh = element("button", "Neue Welt anfangen"); fresh.id = "newWorld"; fresh.addEventListener("click", () => askNewWorld()); add(element("h3", "Neue Welt"), fresh);
    return [all];
  },
};
