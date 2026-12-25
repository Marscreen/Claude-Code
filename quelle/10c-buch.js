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
    const button = element("button", undefined, tab === bookTab ? "selected" : "");
    fillSlot(button, BOOK_ICONS[tab]); button.setAttribute("aria-label", name); button.addEventListener("click", () => { bookTab = tab; showBook(); });
    return button;
  }));
  $("bookText").replaceChildren(element("h2", BOOK[bookTab]), ...BOOK_PAGES[bookTab]().flat());
  $("bookText").scrollTop = 0;
}
function choice(key, names) { // Reihe von Knöpfen für eine Einstellung
  const row = element("div", undefined, names.length > 3 ? "choice four" : "choice");
  for (const [value, name] of names) { const button = element("button", name, settings[key] === value ? "selected" : ""); button.type = "button"; button.addEventListener("click", () => { changeSetting(key, value); const at = $("bookText").scrollTop; showBook(); $("bookText").scrollTop = at; if (key === "ton") sound("knock", null, 0.6); }); row.append(button); }
  return row;
}
const openChapter = { hilfe: "Erste Schritte" }; // aufgeklapptes Kapitel je Seite
function chapter(name, note, content) { // Kapitel zum Aufklappen
  const open = openChapter[bookTab] === name, button = element("button", undefined, "chapter" + (open ? " open" : ""));
  button.type = "button"; button.setAttribute("aria-expanded", open); button.append(element("span", name), element("small", note));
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
    ["Laufen", "Zieh irgendwo auf dem Bildschirm."],
    ["Die Geschichte", "Ein goldenes Licht am Bildschirmrand führt dich zum nächsten Ziel. Die Zahl daneben sagt, wie viele Schritte es noch sind. Was zu tun ist, steht vorne im Buch unter Tagebuch. Dort sammelst du auch die Seiten, die du beim Durchsuchen der Ruinen findest."],
    ["Fällen und Abbauen", "Stell dich an einen Baum oder Felsen und halte die große Taste. Du kannst auch den Finger auf den Baum legen. Das passende Werkzeug wird von selbst genommen."],
    ["Baumenü", "Der Hammer oben rechts. Dort stellst du Werkbank und Öfen auf und baust Werkzeuge."],
    ["Licht", "Wähle eine Fackel in der Leiste unten, dann trägst du sie. Tippe auf den Boden, um sie aufzustellen, und auf die Fackel, um sie mitzunehmen."],
    ["Leben und Hunger", "Oben links siehst du Herzen, Hunger und Ausdauer. Bist du satt, heilen die Herzen langsam von selbst. Hast du lange nichts gegessen, verlierst du Leben. Beeren wachsen an Büschen. Essen, Verband und Rüstung: Gegenstand wählen und noch einmal antippen."],
    ["Karte", "Die Karte oben rechts deckt sich beim Laufen auf. Zieh sie mit dem Finger, mit zwei Fingern wird sie größer oder kleiner. Tippe ein Zeichen an, dann führt dich das goldene Licht dorthin. Tippst du auf eine freie Stelle, setzt du dir selbst ein Ziel."],
    ["Tod", "Du verlierst alles, was du bei dir hast. Dein altes Ich steht dort wieder auf und trägt deine Sachen. Das blaue Licht am Bildschirmrand zeigt dir den Weg. Besiege es, dann gehört alles wieder dir.", "Willst du es härter: Im Inventar unter Neue Welt kannst du mit nur einem Leben spielen."],
    ["Deine Figur", "Haare, Gesicht und Kleidung änderst du im Inventar mit dem Knopf Figur."],
    ["Tastatur am Computer", "Laufen: Pfeile oder WASD. Leertaste: Aktion. J: Schwert. L: Blocken. Umschalt: Rollen. Q: Wand. H: Hausbau. E: Inventar. B: Baumenü. M: Karte. 1 bis 5: Leiste."],
  ],
  "Bauen und Zuhause": [
    ["Hausbau", "Das Haus oben rechts öffnet den Baumodus. Zieh mit dem Finger über den Boden, schon stehen Wände, Fenster oder Türen. Laufen kannst du dabei mit dem Kreis links. Jedes Teil kostet 1 Holz und gibt es beim Abreißen zurück. Tippst du ein gewähltes Teil noch einmal an, wechselt die Holzart.", "Ist ein Raum rundherum zu, bekommt er von selbst ein Dach. Boden kannst du auch auf Wasser legen."],
    ["Kiste und Bett", "Beides baust du im Baumenü unter Zuhause. Was in der Kiste liegt, bleibt dir auch nach dem Tod. Ein Tipp schiebt einen Stapel hinein oder heraus. Schläfst du im Bett, wachst du nach dem Tod dort auf. Schlaf heilt und lässt Zeit vergehen. Schlafe besser unter einem Dach."],
    ["Kochen", "Stell ein Lagerfeuer auf und wähle ein Gericht. Manche Gerichte wirken noch eine Weile nach, dann siehst du unter der Ausdauer einen bunten Balken."],
    ["Felder", "Wähle Samen und tippe auf Gras oder Erde. Was daraus wird, siehst du erst, wenn es groß ist. Das dauert etwa acht Minuten. Eine Vogelscheuche in der Nähe hilft, Knochen sind Dünger. Tippe auf die reife Pflanze, um zu ernten."],
    ["Tiere", "Hühner laufen dir nach, wenn du Samen, Beeren oder Zahnmais in der Hand hast. Füttere sie, dann legen sie Eier. Frisst ein Huhn Zahnmais, schlüpft ein Küken. Ein Zaun hält sie zusammen.", "Auf dem Weg zum Steinbruch sitzt ein Hund. Gib ihm Fleisch, Fisch oder einen Knochen. Knurrt er, ist etwas in der Nähe."],
    ["Angeln", "Die Angel baust du unter Zuhause. Wähle sie und tippe auf das Wasser. Warte, bis der Schwimmer untergeht, und tippe sofort. Große Fische musst du mehrmals ziehen. Nicht alles, was anbeißt, ist ein Fisch."],
    ["Belagerung", "Hast du ein Haus mit Dach, kommen sie ab und zu, um es einzureißen. Stachelwände stechen zurück, Barrikaden halten sie auf, in Fallgruben bleiben sie stecken. Dickeres Holz hält länger."],
  ],
  "Kämpfen": [
    ["Kämpfen", "Mit dem ersten Schwert oder dem ersten Monster erscheinen zwei Tasten: Schlagen und Blocken. Übe an der Strohpuppe neben deiner Hütte. Ohne Schwert schlägst du mit der Axt oder der Faust zu."],
    ["Ausweichen", "Wische kurz und schnell über den Bildschirm. Du rollst dich ab, und in dem Moment trifft dich nichts. Das kostet Ausdauer."],
    ["Blocken", "Halte die Taste mit dem Schild. Der Treffer kostet dann nur Ausdauer. Drückst du sie genau, kurz bevor es einschlägt, taumelt der Gegner und du triffst ihn härter. Vor jedem Schlag blitzt es kurz auf. Rote Kreise am Boden kannst du nicht blocken, geh heraus."],
    ["Schnelle Wand", "Die Taste mit der Wand stellt sofort eine Wand vor dich. Noch einmal drücken nimmt sie wieder weg. Halten baut drei nebeneinander."],
    ["Rüstung", "Helm, Panzer und Stiefel baust du aus Barren an denselben Stationen wie die Waffen. Im Inventar siehst du, was du trägst. Antippen legt es wieder ab."],
    ["Runen", "Stell einen Ritualaltar auf und tippe auf Runen. Für Kristalle, Trophäen der Hüter und dein eigenes Blut brennt er dir Zeichen in die Hand. Glut setzt in Brand, Frost macht langsam, Blut gibt dir Leben. Jede hat drei Stufen und wirkt in jeder Waffe, auch nach deinem Tod.", "Hast du mehrere, tippe im Inventar auf das Zeichen neben deiner Rüstung, um sie zu wechseln. Ab der zweiten Stufe entlädt sich die Rune, wenn du den Rundumschlag machst. Der Altar nimmt auch kleine Opfer: Holz besänftigt den Wald, Zähne rufen den Maskierten."],
    ["Monster", "Sie kriechen aus den dunklen Löchern in den Ruinen und streifen manchmal durch den Wald. Hast du ein Nest geleert, ist dort für eine Weile Ruhe."],
    ["Hüter", "In den acht größten Hallen steht jemand auf dem Zeichen im Boden. Er wacht auf, wenn du zu nahe kommst. Wer ihn besiegt, bekommt ein Herz mehr."],
  ],
  "Unterwegs": [
    ["Türen", "Deine Hütte, die Taverne und die Scheune kannst du betreten. Geh einfach in die Tür hinein. Was dich verfolgt, bleibt draußen und wartet."],
    ["Aufträge und Zähne", "In der Taverne hängt ein Brett mit Aufträgen. Drei davon kannst du gleichzeitig annehmen. Bezahlt wird mit Zähnen. Bram verkauft dir dafür Eintopf, der Maskierte fast alles andere. Gerüchte gibt es umsonst."],
    ["Der Maskierte", "Ab und zu bimmelt irgendwo ein Glöckchen. Dann steht für ein paar Minuten ein Karren am Weg, auf der Karte siehst du ihn als weiße Maske. Er verkauft für Zähne und kauft Puppen, Fische, Knochen, Barren und Herzen. In sein Licht traut sich kein Monster. Schlag ihn lieber nicht."],
    ["Ruinen", "Überall im Wald stehen verlassene Bauten. Truhen, Regale, Särge und Kamine kannst du einmal durchsuchen. Kisten, Fässer, Urnen und Stühle zerschlägst du, manchmal steckt etwas darin. In den größten Hallen ist ein Zeichen in den Boden geritzt.", "Gehst du in eine Ruine hinein, kommt ihr Grundriss ins Buch. Fünf Ruinen einer Bauart verraten dir, wo die Halle ihres Hüters steht."],
    ["Versiegelte Truhen", "Manche Truhen sind mit Ketten verschlossen. Sieh dich in der Ruine um: Hebel gehören zu einer Tafel, leuchtende Platten wollen in ihrer Reihenfolge betreten werden, ein Stein klopft einen Takt vor. Eiserne Platten brauchen Gewicht, auch eine schnelle Wand zählt. Der Inhalt lohnt sich."],
    ["Vergrabene Kisten", "Kartenstücke gibt es beim Maskierten und in Truhen. Hast du drei davon, tippe sie im Inventar zweimal an. Dann erscheint auf der Karte ein Kreuz. Grab dort mit der großen Taste, bis die Kiste offen ist."],
    ["Baumriesen", "In jeder Gegend stehen ein paar uralte Riesen mit einem Gesicht im Holz. Du fällst sie wie andere Bäume, nur dauert es viel länger. Sie wehren sich mit Wurzeln: Zieht sich ein Kreis um dich, roll weg. Liegt der Riese, klettert jemand aus dem Stumpf. Fliehst du, wartet er dort auf dich."],
    ["Wächterbäume", "Wer aus einem Riesen kam, hinterlässt ein Herz. Pflanz es draußen in Erde oder Gras, dann wächst in sechs Minuten ein Wächterbaum. Das Moosherz heilt dich, das Stillherz beruhigt dich und hält den Verfolger fern, das Blutherz schlägt nach Monstern, und in das Licht des Goldherzens wagt sich keins."],
  ],
  "Unter der Erde": [
    ["Höhlen", "Unter manchen Ruinen führt eine Treppe nach unten. Dort liegen reines Erz, leuchtende Kristalle und die besten Truhen. Nimm Fackeln mit, unten ist es stockdunkel. Es gibt immer zwei Leitern nach oben."],
    ["Fallen", "Löcher im Boden heißen Stacheln: Warte, bis sie einmal hochgekommen sind, und geh dann schnell. Tippe gespannte Fäden an, um sie zu lösen, sonst weckt das Glöckchen alles auf. Wo der Boden Risse hat, bröckelt die Decke. Alle Fallen treffen auch Monster."],
    ["Der Horcher", "Er lebt tief unter der Erde und hat keine Augen. Er hört dich laufen und zuschlagen. Halte beim Gehen die Taste mit dem Schild, dann schleichst du lautlos."],
  ],
  "Was im Wald umgeht": [
    ["Verstand", "Der violette Balken mit dem Auge. Im Dunkeln sinkt er langsam. An jedem Licht, das irgendwo steht, und in deinem beleuchteten Haus steigt er wieder. Eine Fackel in der Hand hält ihn nur auf. Ruhe geben auch Schlaf, Beruhigungstee und der Hund.", "Ist er niedrig, hörst und siehst du Dinge, die nicht da sind. Ganz unten verlierst du Leben."],
    ["Lärm", "Fällen und Abbauen hört man weit. Orangefarbene Kreise um dich heißen: Du bist laut. Machst du weiter, kommt jemand nachsehen. Regen übertönt viel."],
    ["Der Verfolger", "Manchmal geht etwas hinter dir. Es bewegt sich nur, solange du wegsiehst. Klingen gehen hindurch, aber ins Licht folgt es dir nicht."],
    ["Gewitter", "Regen löscht Fackeln in der Hand, die Laterne nicht. Pflanzen wachsen schneller. Schau dich im Blitz lieber nicht zu genau um."],
    ["Es klopft", "Bist du in deinem Haus, klopft manchmal jemand. Durch ein Fenster siehst du, wer es ist. Nicht jeder, der wie ein Mensch aussieht, ist einer."],
    ["Puppen", "Sie bewegen sich nur, wenn niemand hinsieht, und immer in Richtung deines Hauses. Verbrenne sie an einem Lagerfeuer oder verkaufe sie dem Maskierten."],
    ["Der Wald", "Er zählt mit, wie viele Bäume du fällst. Lass dir Zeit oder pflanze Samen, sonst rücken andere Bäume nach. Sie gehen nur, wenn du nicht hinsiehst."],
  ],
};
const BOOK_PAGES = {
  kampf: () => {
    const head = (title, rhythm) => { const row = element("h3", undefined, "rhythm"); row.append(element("span", title)); if (rhythm) row.append(beats(rhythm)); return row; };
    const known = Object.entries(COMBOS).filter(([rhythm, combo]) => !combo.secret || found.has(rhythm)), hidden = Object.keys(COMBOS).length - known.length;
    return [
      page("Ein Knopf, drei Angriffe"),
      head("Stoß", "·"), element("p", "Kurz tippen. Schnell und weit nach vorne."),
      head("Wisch", "–"), element("p", "Etwas länger drücken. Trifft alles vor dir."),
      head("Rundumschlag"), element("p", "Halten, bis die Klinge aufblitzt, dann loslassen."),
      page("Kombos", "Drücke im Rhythmus wie beim Morsen, ohne lange Pause. Je schneller der Rhythmus, desto härter die Kombo."),
      known.map(([rhythm, combo]) => [head(combo.name, rhythm), element("p", combo.text)]),
      Object.entries(COMBOS).filter(([rhythm, combo]) => combo.secret && clues.has(rhythm) && !found.has(rhythm)).map(([rhythm]) => [head("Ein fremder Takt", rhythm), element("p", "Du hast ihn irgendwo gesehen. Was geschieht, wenn du so zuschlägst?")]),
      hidden ? page("???", hidden === 1 ? "Eine geheime Kombo fehlt dir noch. Achte auf alles, was flackert oder klopft." : `${hidden} geheime Kombos fehlen dir noch. Achte auf alles, was flackert oder klopft.`) : [],
    ].flat();
  },
  hilfe: () => Object.entries(HELP).flatMap(([name, themes]) => chapter(name, themes.length === 1 ? "" : `${themes.length} Themen`, () => themes.flatMap(theme => page(...theme)))),
  optionen: () => {
    const all = element("div", undefined, "options"), add = (...parts) => { const box = element("div"); box.append(...parts); all.append(box); };
    add(element("h3", "Ton"), choice("ton", [["aus", "Aus"], ["leise", "Leise"], ["normal", "Normal"], ["laut", "Laut"]]), element("p", "Hörst du nichts, prüfe den Stummschalter an der Seite deines iPhones. Am besten spielst du mit Kopfhörern."));
    add(element("h3", "Schreckmomente"), choice("schreck", [[true, "An"], [false, "Aus"]]), element("p", "Aus heißt: keine Gesichter, die plötzlich den Bildschirm füllen, kein lautes Kreischen und schwächere Blitze. Unheimlich bleibt es trotzdem."));
    const fresh = element("button", "Neue Welt anfangen"); fresh.id = "newWorld"; fresh.addEventListener("click", () => askNewWorld()); add(element("h3", "Neue Welt"), fresh);
    return [all];
  },
};
