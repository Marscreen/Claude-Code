// Buch: Kampflehre und Hilfe
const BOOK = { kampf: "Kampf", hilfe: "Hilfe" };
let bookTab = "hilfe";
function openBook(tab = bookTab) { bookTab = tab; if (panel === "book") showBook(); else openPanel("book"); }
function beats(rhythm) { // Rhythmus als Punkte und Striche
  const row = element("span");
  for (const beat of rhythm) row.append(element("i", undefined, "beat" + (beat === "–" ? " long" : "")));
  return row;
}
function showBook() {
  $("bookTabs").replaceChildren(...Object.entries(BOOK).map(([tab, name]) => {
    const button = element("button", name, tab === bookTab ? "selected" : "");
    button.addEventListener("click", () => { bookTab = tab; showBook(); });
    return button;
  }));
  $("bookText").replaceChildren(...BOOK_PAGES[bookTab]().flat());
  $("bookText").scrollTop = 0;
}
const page = (title, ...lines) => [element("h3", title), ...lines.map(line => element("p", line))];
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
      hidden ? page("???", hidden === 1 ? "Eine geheime Kombo fehlt dir noch. Achte auf alles, was flackert oder klopft." : `${hidden} geheime Kombos fehlen dir noch. Achte auf alles, was flackert oder klopft.`) : [],
    ].flat();
  },
  hilfe: () => [
    page("Laufen", "Zieh irgendwo auf dem Bildschirm."),
    page("Fällen und Abbauen", "Stell dich an einen Baum oder Felsen und halte die große Taste. Du kannst auch den Finger auf den Baum legen. Das passende Werkzeug wird von selbst genommen."),
    page("Baumenü", "Der Hammer oben rechts. Dort stellst du Werkbank und Öfen auf und baust Werkzeuge."),
    page("Hausbau", "Das Haus oben rechts öffnet den Baumodus. Zieh mit dem Finger über den Boden, schon stehen Wände, Fenster oder Türen. Laufen kannst du dabei mit dem Kreis links. Jedes Teil kostet 1 Holz und gibt es beim Abreißen zurück. Tippst du ein gewähltes Teil noch einmal an, wechselt die Holzart.", "Ist ein Raum rundherum zu, bekommt er von selbst ein Dach. Boden kannst du auch auf Wasser legen."),
    page("Schnelle Wand", "Die Taste mit der Wand stellt sofort eine Wand vor dich. Noch einmal drücken nimmt sie wieder weg. Halten baut drei nebeneinander."),
    page("Licht", "Wähle eine Fackel in der Leiste unten, dann trägst du sie. Tippe auf den Boden, um sie aufzustellen, und auf die Fackel, um sie mitzunehmen."),
    page("Ruinen", "Überall im Wald stehen verlassene Bauten. Truhen, Regale, Särge und Kamine kannst du einmal durchsuchen. Kisten, Fässer, Urnen und Stühle zerschlägst du, manchmal steckt etwas darin. In den größten Hallen ist ein Zeichen in den Boden geritzt."),
    page("Kämpfen", "Sobald du ein Schwert hast, erscheint die Schwerttaste. Übe an der Strohpuppe neben deiner Hütte."),
    page("Tastatur am Computer", "Laufen: Pfeile oder WASD. Leertaste: Aktion. J: Schwert. Q: Wand. H: Hausbau. E: Inventar. B: Baumenü. 1 bis 5: Leiste."),
  ].flat(),
};
