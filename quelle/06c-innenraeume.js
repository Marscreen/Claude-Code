// INNENRÄUME: Grundrisse der Zimmer. # und ^ = Wand (die oberen zwei Reihen sieht man von vorne), @ = Ausgang, . = Boden,
// < = rechte Hälfte des Möbels links daneben. Alle anderen Buchstaben erklärt "parts", sonst gelten die der Ruinen.
RUIN_KINDS.push(...[ // floor = fünf Stufen für den Boden, wie bei den Ruinen
  { id: "huette", name: "Hütte", zone: 0, wooden: true, marks: ["#5c7c44", "#3e5c34"], floor: ["#1c1413", "#3a281f", "#4e3728", "#5f4431", "#7a583c"] },
  { id: "taverne", name: "Taverne", zone: 0, wooden: true, marks: ["#5c7c44", "#3e5c34"], floor: ["#1a1012", "#3c241c", "#523324", "#64402c", "#825436"] },
  { id: "scheune", name: "Scheune", zone: 1, wooden: true, marks: ["#8c1f34", "#581426"], floor: ["#1a1414", "#33291f", "#463826", "#57472e", "#a88444"] },
  { id: "keller", name: "Keller", zone: 1, marks: ["#5c7c44", "#3c5430"], floor: ["#14100f", "#2a1f1a", "#392a21", "#46342a", "#5e4636"] },
].map(finishKind));
const ROOM_KIND = 8; // ab hier sind es keine Ruinen mehr
for (const kind of RUIN_KINDS.slice(ROOM_KIND, ROOM_KIND + 3)) Object.assign(kind.colors, { M: "#a87a50", c: "#835a3a", C: "#62432c", p: "#3a281f" }); // warmes Holz im Licht

RUIN_KINDS.push(...[ // Höhlen unter den Ruinen, eine Art je Gegend. names = so können sie heißen
  { id: "wurzelhoehle", name: "Wurzelhöhle", zone: 0, marks: ["#6a9050", "#44683a"], floor: ["#12171a", "#232b2c", "#2f3937", "#3b4742", "#566258"], names: ["Wurzelkeller", "Moosschlund", "Das nasse Loch", "Tropfkammer", "Dachsgrab", "Lehmgrube", "Flüsterstollen", "Der Hohlweg"] },
  { id: "grauschacht", name: "Grauschacht", zone: 1, marks: ["#c8e4f4", "#6c94b0"], floor: ["#10141e", "#20273a", "#2c3448", "#384258", "#566480"], names: ["Grauschacht", "Kalter Stollen", "Echogrube", "Die taube Mine", "Zinnloch", "Atemkluft", "Nebelschacht", "Der stille Stollen"] },
  { id: "ader", name: "Ader", zone: 2, marks: ["#c8323f", "#8c1f34"], floor: ["#180a10", "#2e161e", "#3c1e28", "#4c2832", "#6c3c46"], names: ["Rote Kehle", "Die Ader", "Egelschlund", "Der warme Schacht", "Das pochende Loch", "Schlachtkluft", "Fleischgrube", "Aderlass"] },
  { id: "goldkehle", name: "Goldkehle", zone: 3, marks: ["#ffd34c", "#a87020"], floor: ["#0e0b15", "#1d1828", "#282236", "#342c44", "#74562c"], names: ["Goldkehle", "Sonnengrab", "Saatkammer", "Die letzte Mine", "Kronengrab", "Der leuchtende Schlund", "Herzwurzelgang", "Unter allem"] },
].map(finishKind));
const CAVE_KIND = 12;

const HALLS = [
  { id: "huette", name: "Deine Hütte", place: 0, kind: 8, lit: true, dark: 0.74, wall: "holz", ground: "boards", rows: [
    "#########",
    "#F^^^^^F#",
    "#...<GS.#",
    "#.......#",
    "#.......#",
    "#D<.y..M#",
    "#h......#",
    "#......p#",
    "####@####"],
  parts: { F: "fenster", G: "garderobe", S: "standuhr", D: "schreibtisch", M: "spiegel", h: "hocker", p: "topf", y: "jona" },
  things: [[1, 2, "bett"], [3, 2, "kamin"], [7, 2, "kiste", { fackel: 4, beere: 6, verband: 1 }]], rugs: [{ x: 45, y: 54, w: 54, h: 38, tones: ["#581426", "#7c1f2e", "#a87020"] }] },

  { id: "taverne", name: "Taverne", place: 1, kind: 9, lit: true, dark: 0.7, wall: "tapete", ground: "boards", rows: [
    "################",
    "#ffg<fn<^^^^^^^#",
    "#..W.s..<V<GU<.#",
    "#aabca.........#",
    "#.h..h.l.......#",
    "#..............#",
    "#..1<.......2<.#",
    "#..A<.......B<.#",
    "#..............#",
    "#......34......#",
    "#......C<......#",
    "#..............#",
    "#..............#",
    "#5<.........6..#",
    "#D<............#",
    "#######@########"],
  parts: { f: "flaschen", g: "geweih", n: "aushang", W: "wirt", s: "theke5", a: "theke0", b: "theke1", c: "theke2", h: "hocker", V: "klavier", G: "standuhr", U: "treppeHoch", 1: "funker", A: "tafel2", 2: "holzfaeller", B: "tafel0", 3: "spielerA", 4: "spielerB", l: "lene", C: "tafel1", 5: "witwe", D: "tafel3", 6: "fremder" },
  things: [[7, 2, "kamin"]], rugs: [{ x: 60, y: 176, w: 136, h: 38, tones: ["#1d2c26", "#2a4038", "#8c7c64"] }], stains: [["blood1", 166, 128], ["blood0", 30, 178]] },

  { id: "scheune", name: "Alte Scheune", place: 2, kind: 10, dark: 0.96, wall: "bretter", ground: "boards", rows: [
    "#############",
    "#^k^^s^^^k^^#",
    "#q.........q#",
    "#...........#",
    "#vvv.....vvv#",
    "#t<q.....qt<#",
    "#...........#",
    "#vvv.....vvv#",
    "#..........d#",
    "#.....X.....#",
    "#...........#",
    "#vvv.....vvv#",
    "#q.........Q#",
    "#oq.......Qo#",
    "######@######"],
  parts: { k: "haken", s: "sense", q: "heuhaufen", v: "verschlag", t: "trog", X: "falltuer", Q: "k" }, stains: [["blood2", 34, 92], ["blood1", 150, 60], ["blood2", 96, 118], ["blood0", 88, 160], ["blood1", 100, 184]] },

  { id: "keller", name: "Unter der Scheune", place: 2, kind: 11, dark: 1.2, wall: "erde", ground: "soil", rows: [
    "###########",
    "#^w^^w^w^w#",
    "#J........#",
    "#.........#",
    "#.P.P.P.P.#",
    "#.........#",
    "#.P.P.P.P.#",
    "#.........#",
    "#.P.P...P.#",
    "#.........#",
    "#.P.P.P.P.#",
    "#.........#",
    "#.P...P.P.#",
    "#.........#",
    "#.P.P.P.P.#",
    "#.........#",
    "#.........#",
    "#..P...P..#",
    "#....L....#",
    "#.........#",
    "#u..T<...u#",
    "###########"],
  parts: { w: "wurzelwerk", J: "leiter", P: "pflanzling", L: "laterneLene", T: "lieferbuch" }, stains: [["blood2", 88, 300]] },
];
