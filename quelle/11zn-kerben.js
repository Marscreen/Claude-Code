// KERBEN: Im Türrahmen wird eingeritzt, was man geschafft hat. Jede Kerbe ist ein paar Zähne wert.
const NOTCH_PAY = 5, freshNotches = () => ({ cut: [], flags: {}, foes: 0, lands: [] }), freshWatch = () => ({ siege: null, moon: false });
let notches = freshNotches(), notchWatch = freshWatch(), nextNotch = 0;
const beatenCrypts = () => [...cryptLog.values()].filter(one => one.boss).length, foundRuins = () => atlas.size;
const NOTCHES = { // Kapitel → [Kennung, Name, Satz danach, Hinweis davor, wie weit, wie viel nötig]
  "Im Wald": [
    ["lindrel", "Holz vor der Hütte", "Der erste Lindrel liegt. Beim Umfallen hat er geseufzt, das machen die wohl immer.", "Fäll einen Lindrel.", () => countItem("lindrelholz")],
    ["eldgrey", "Grau in Grau", "Eldgrey färbt ab. Du hattest drei Tage lang graue Hände.", "Fäll einen Eldgrey.", () => countItem("eldgreyholz")],
    ["greyred", "Frisch gestrichen", "Das Rote am Greyred war noch feucht. Gerochen hast du lieber nicht daran.", "Fäll einen Greyred.", () => countItem("greyredholz")],
    ["aurgrey", "Das gute Holz", "Aurgrey im Rucksack. Bram würde weinen, wenn er wüsste, dass du Zäune daraus baust.", "Fäll einen Aurgrey.", () => countItem("aurgreyholz")],
    ["riese", "Großer Zahnstocher", "Dreihundert Ringe hatte der Baumriese. Beim Zählen bist du zweimal rausgekommen.", "Leg dich mit einem sehr, sehr großen Baum an.", () => felledGiants.size],
    ["fisch", "Petri Heil", "Dein erster Fisch hat geblinzelt. Eigentlich haben Fische gar keine Lider.", "Fang einen Fisch.", () => ["blindling", "greyhecht", "blutaal", "goldauge"].filter(id => countItem(id)).length],
    ["boot", "Kapitän auf kleiner Fahrt", "Ein eigenes Boot. Es ist fast dicht.", "Bau ein Boot und setz es ins Wasser.", () => boat ? 1 : 0],
    ["ruinen", "Trümmertourist", "Zehn Ruinen besichtigt, geöffnet war keine.", "Finde zehn Ruinen.", foundRuins, 10],
    ["ruinen40", "Baugutachter", "Vierzig Ruinen. Tragende Wände erkennst du inzwischen am Geräusch.", "Finde vierzig Ruinen.", foundRuins, 40],
    ["gegenden", "Einmal alles, bitte", "Moor, Friedhof, Dorf, Asche und See. Die Schuhe kannst du wegwerfen.", "Sieh dir alle fünf Gegenden im Wald an.", () => notches.lands.length, 5],
  ],
  "Mit Zähnen": [
    ["erstes", "Angefangen haben die", "Das erste Monster. Du hast dich hinterher entschuldigt.", "Besieg ein Monster.", () => notches.foes],
    ["hundert", "Hundert Stück", "Nummer hundert hatte eine Schleife im Haar. Damit konnte keiner rechnen.", "Besieg hundert Monster.", () => notches.foes, 100],
    ["anfuehrer", "Den Chef, bitte", "Ein Anführer mit eigenem Namen. Der Rest der Meute hat sofort gekündigt.", "Besieg den Anführer einer Meute.", () => notches.flags.chef],
    ["hueter", "Hausrecht", "Ein Hüter weniger. Seine Ruine steht jetzt zur Miete.", "Besieg einen Hüter in seiner Ruine.", () => defeated.size],
    ["kombos", "Takt gehalten", "Drei geheime Kombos. Rückwärts getanzt ergibt das einen Walzer.", "Finde drei geheime Kombos.", () => found.size, 3],
    ["belagerung", "Keine Besuchszeit", "Sie wollten rein, und du warst dagegen.", "Halte eine Belagerung durch.", () => notches.flags.siege],
    ["verlies", "Ganz unten", "Ein Verlies geschafft. Auf dem Rückweg waren es doppelt so viele Stufen.", "Besieg den Boss in einem Verlies.", beatenCrypts],
    ["verliese", "Viermal Keller", "Vier Verliese. Langsam solltest du mal wieder ans Fenster.", "Schaff vier Verliese.", beatenCrypts, 4],
  ],
  "Nichts für Feiglinge": [
    ["tot", "Kommt vor", "Zum ersten Mal gestorben. Der Kaffee danach war trotzdem gut.", "Das passiert irgendwann von allein.", () => notches.flags.tot],
    ["verstand", "Alles in Ordnung", "Du hast eine Weile mit einer Tanne gestritten. Sie hatte die besseren Argumente.", "Verlier beinahe den Verstand.", () => vitals.mind < 12 && !dream],
    ["funk", "Hört mich wer?", "Drei Funksprüche entziffert. Bei einem ging es nur ums Mittagessen.", "Entziffere drei Funksprüche.", () => radio.n, 3],
    ["traum", "Ausgeschlafen", "Einen Albtraum zu Ende geträumt. Das Kissen musst du trotzdem waschen.", "Besteh einen Albtraum.", () => Object.values(dreams.won).filter(Boolean).length],
    ["traeume", "Schlafexperte", "Alle Albträume geschafft. Das Huhn lässt dich grüßen.", "Besteh alle Albträume.", () => Object.values(dreams.won).filter(Boolean).length, Object.keys(NIGHTMARES).length],
    ["haus", "Falsche Adresse", "Wieder rausgefunden. Seitdem zählst du daheim die Fenster, bevor du reingehst.", "Finde aus dem falschen Haus heraus.", () => falseHouse.visits],
    ["mond", "Rot gesehen", "Einen ganzen Blutmond überstanden. Die Wäsche auf der Leine war nicht zu retten.", "Überleb einen Blutmond.", () => notches.flags.mond],
    ["kehrseite", "Verkehrt herum", "Du warst auf der Kehrseite. Dort trägt jemand deine Jacke.", "Betritt die Kehrseite.", () => kehr.seen || kehrHere()],
    ["auszug", "Auszug", "Gekündigt, mit Schwert statt Brief.", "Besieg, was am Ende der Kehrseite auf dich wartet.", () => kehr.beaten],
  ],
  "Daheim": [
    ["waende", "Vier Wände", "Selbst gebaut, und es steht beinahe gerade.", "Bau ein Haus mit Tür und stell dich hinein.", () => heroRoom && !heroRoom.hall],
    ["schoen", "Richtig schön", "Sogar die Spinnen putzen sich jetzt die Füße ab.", "Mach ein Zimmer richtig schön.", () => heroRoom && !heroRoom.hall && cozyRoom(heroRoom).level >= COZY_LEVELS.length - 1],
    ["klapper", "Hohes Ross", "Klapper gehört jetzt zu dir. Beim Bürsten klingt er wie ein Xylofon.", "Zähm das knochige Pferd.", () => nag.tame],
    ["einzug", "Nicht mehr allein", "Der erste Mitbewohner. Ab jetzt wird angeklopft.", "Lass jemanden bei dir einziehen.", () => atHome().length],
    ["voll", "Volles Haus", "Alle sechs wohnen bei dir. Das Bad ist ständig besetzt, dabei hast du gar keins.", "Lass alle sechs Geretteten einziehen.", () => atHome().length, 6],
    ["schluss", "Bis zum Schluss", "Die Geschichte ist zu Ende. Dem Wald hat es noch keiner gesagt.", "Folge dem goldenen Licht bis ganz zum Ende.", () => story.step >= 10],
  ],
};
const allNotches = Object.values(NOTCHES).flat(), notchAt = ([, , , , have, need = 1]) => Math.min(need, Number(have()) || 0), notchDone = one => notchAt(one) >= (one[5] ?? 1), isCut = ([id]) => notches.cut.includes(id);
DEATHS.push(foe => { if (!foe.phantom && !foe.dummy && !dream) { notches.foes++; if (foe.chief) notches.flags.chef = 1; } });
STEPS.push(() => {
  if (vitals.dead) { notches.flags.tot = 1; notchWatch = freshWatch(); return; } if (siege) notchWatch.siege = siege; else if (notchWatch.siege) { if (notchWatch.siege.t > 900) notches.flags.siege = 1; notchWatch.siege = null; }
  if (moonUp()) notchWatch.moon = true; else if (notchWatch.moon) { notchWatch.moon = false; notches.flags.mond = 1; }
  if (clock % 60 !== 40) return; if (landHere && !notches.lands.includes(landHere.kind)) notches.lands.push(landHere.kind); if (clock < nextNotch || panel || telling || dream || maze || fighting() || siege) return; cutNotches();
});
function cutNotches() {
  const due = allNotches.filter(one => !isCut(one) && notchDone(one)); if (!due.length) return; nextNotch = clock + 60 * 6; const some = due.length > 2 ? due : due.slice(0, 1); notches.cut.push(...some.map(([id]) => id)); sound("chop"); give("zahn", NOTCH_PAY * some.length); save();
  announce(some.length > 1 ? `Im Türrahmen sind auf einmal ${some.length} neue Kerben.` : `Neue Kerbe im Türrahmen: ${some[0][1]}`, 3600); hint("kerben", `Alle Kerben findest du im Buch unter Tagebuch. Jede ist ${NOTCH_PAY} Zähne wert.`, 5200);
}
Object.assign(BOOK_PAGES, { kerben: () => [
  element("p", `${notches.cut.length} von ${allNotches.length} sind schon eingeritzt. Für jede bekommst du ${NOTCH_PAY} Zähne.`, "note"),
  ...Object.entries(NOTCHES).flatMap(([name, list]) => chapter(name, `${list.filter(isCut).length}/${list.length}`, () => list.map(one => {
    const [, title, text, clue, , need = 1] = one, cut = isCut(one), row = element("div", undefined, "notch" + (cut ? " cut" : "")); row.append(element("b", title), element("p", cut ? text : need > 1 ? `${clue} ${notchAt(one)} von ${need}` : clue)); return row;
  }))),
] });
openChapter.kerben = "Im Wald";
const leaf = (name, note, tab) => { const button = element("button", undefined, "chapter leaf"); button.type = "button"; button.append(element("span", name), element("small", note)); button.addEventListener("click", () => { sound("page"); openBook(tab); }); return button; }; // Zeile, die eine andere Seite aufschlägt
const dayPage = BOOK_PAGES.tagebuch; BOOK_PAGES.tagebuch = () => { const out = dayPage(), at = out.findIndex(one => one.tagName === "H3" && /^Tagebuch/.test(one.textContent)); out.splice(at < 0 ? out.length : at, 0, leaf("Kerben im Türrahmen", `${notches.cut.length}/${allNotches.length}`, "kerben")); return out; };
remember("kerben", () => notches, data => { notches = { ...freshNotches(), ...data }; notchWatch = freshWatch(); nextNotch = 0; });
