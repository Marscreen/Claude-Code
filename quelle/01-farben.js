// FARBEN
// Jeder Buchstabe in den Grafiken steht für eine Farbe. "." ist durchsichtig.
const COLORS = {
  k: "#15121c", _: "rgba(8,6,16,0.35)",                 // Umriss, Schatten
  h: "#6b3f28", H: "#8c5836", i: "#4a2a1e",             // Haare: normal, hell, dunkel
  s: "#eab98c", S: "#c48c68",                           // Haut
  r: "#c8323f", R: "#8c1f30",                           // Schal
  b: "#40589c", B: "#2c3c74", n: "#4a3228",             // Kleidung, Stiefel
  j: "#7fb458", l: "#4f8a44", d: "#336638", D: "#1d4430", // Blätter: vier Stufen
  t: "#8a5c38", T: "#66412a", U: "#452a20",             // Holz
  y: "#d8b868", Y: "#a88444",                           // Stroh
  e: "#b8a888", E: "#8c7c64",                           // Putz
  J: "#b4b4c6", q: "#8c8c9c", Q: "#64647a", W: "#45455a", // Stein
  o: "#7c4048", O: "#5c2e3a", P: "#40202c",             // Dach
  a: "#84403a", A: "#602c2c", V: "#441f24",             // Scheunenholz
  z: "#ffd866", Z: "#e89838", w: "#f0ece0",             // Licht, Weiß
  m: "#5c7c44",                                         // Moos
  0: "#f0f2ee", 1: "#c8d0d8", 2: "#97a2b0", 3: "#626c7c", // Eldgrey: Blätter
  4: "#9a96a0", 5: "#706c7a", 6: "#4a4656",             // Eldgrey und Greyred: Rinde
  7: "#f07078", 8: "#c8323f", 9: "#8c1f34", x: "#581426", // Greyred: Blätter
  g: "#ffe88c", G: "#e0a834", f: "#a87020", F: "#684218", // Aurgrey: Blätter
  u: "#4a4254", v: "#332d3c", X: "#221d2a",             // Aurgrey: Rinde
};
// Töne für Rohstoffe und Werkzeuge. M (Glanz), c (hell), C (mittel) und p (dunkel) sind Platzhalter
// in den Grafiken, so entstehen aus einer Vorlage alle Hölzer, Erze und Barren. e und E: Schnittfläche.
const TONES = {
  wood: { M: "#f0d890", c: "#d8b868", C: "#a88444", p: "#66412a" },
  stone: { M: "#e0e0ea", c: "#a4a4b4", C: "#74748a", p: "#45455a" },
  coal: { M: "#7c84a0", c: "#4a4c60", C: "#2c2c3a", p: "#1c1a26" },
  lindrel: { M: "#a87448", c: "#8a5c38", C: "#66412a", p: "#452a20", e: "#e0bc84", E: "#b08850" },
  eldgrey: { M: "#c4c0ca", c: "#9a96a0", C: "#706c7a", p: "#4a4656", e: "#dcdce4", E: "#a4a4b4" },
  greyred: { M: "#a89ca0", c: "#84767e", C: "#8c1f34", p: "#443844", e: "#e88880", E: "#b03c48" },
  aurgrey: { M: "#6c627c", c: "#4a4254", C: "#332d3c", p: "#221d2a", e: "#ffd866", E: "#c08428" },
  mooskupfer: { M: "#ffd9a8", c: "#e08a50", C: "#a4583a", p: "#4c6e4a" },
  greyeisen: { M: "#f4f9ff", c: "#a8c0e4", C: "#647cac", p: "#38466c" },
  blutstein: { M: "#ffc0b0", c: "#f04058", C: "#a01838", p: "#4c0c24" },
  aurit: { M: "#fffcd8", c: "#ffd34c", C: "#dc9220", p: "#80500c" },
};
// Der Boden hat pro Zone eigene Farbtöne, aber überall dieselbe düstere Helligkeit.
// Je fünf Stufen: Schatten, dunkel, normal, hell, Akzent. "plants" färbt Gras, Büsche und Stängel um.
// "ore" ist das Erz, das in dieser Zone neu dazukommt.
const ZONES = [
  { name: "Lindrelhain", from: 0, tree: "lindrel", ore: "mooskupfer", ground: {
    soil: ["#2a2c26", "#3a3c30", "#464636", "#54523e", "#6c6448"], gravel: ["#2e3036", "#454850", "#535660", "#62656e", "#80838a"],
    grass: ["#22382f", "#2e4a38", "#385740", "#446648", "#5f8252"], path: ["#3a2e30", "#5a4840", "#6c584a", "#7e6856", "#988068"],
    sand: ["#5a5048", "#7c6e5c", "#8c7e68", "#9a8c74", "#b0a284"], water: ["#141e34", "#1c2c48", "#243858", "#30486c", "#5c80a0"] } },
  { name: "Grauwald", from: 70, tree: "eldgrey", ore: "greyeisen", plants: { j: "#8c9c88", l: "#6a7a6a", d: "#4c5a52", D: "#323e3e" }, ground: {
    soil: ["#2c2e32", "#3e4044", "#4a4a4e", "#58565a", "#706a68"], gravel: ["#2c2e36", "#43464f", "#51545e", "#60636d", "#7e828c"],
    grass: ["#2c3438", "#3c474a", "#485456", "#566362", "#728078"], path: ["#322e34", "#4e484c", "#5e585a", "#706868", "#88807c"],
    sand: ["#4c4a4e", "#6c6866", "#7a7672", "#888480", "#a09c94"], water: ["#181e2a", "#222c3a", "#2c3848", "#3a485a", "#6c8090"] } },
  { name: "Blutwald", from: 160, tree: "greyred", ore: "blutstein", plants: { j: "#a06a50", l: "#7c4a42", d: "#5a3036", D: "#3c1e2a" }, ground: {
    soil: ["#2c1e22", "#402c2e", "#4e3636", "#5c4240", "#7c5048"], gravel: ["#2c2026", "#45353b", "#534147", "#625056", "#806a6e"],
    grass: ["#34262e", "#48343a", "#563e42", "#644a4c", "#84605c"], path: ["#2c2226", "#443438", "#544044", "#644e50", "#7c6462"],
    sand: ["#483838", "#685250", "#765e5a", "#846c66", "#9c847a"], water: ["#280c1a", "#3c1222", "#50182a", "#681f34", "#a03c4c"] } },
  { name: "Goldener Kern", from: 280, tree: "aurgrey", ore: "aurit", plants: { j: "#b89a50", l: "#8a7048", d: "#5c4a44", D: "#3a2e38" }, ground: {
    soil: ["#221c28", "#332a3a", "#3e3244", "#4c3e4e", "#80643c"], gravel: ["#221d2a", "#383142", "#453d50", "#544b5e", "#7a6c58"],
    grass: ["#2a2434", "#383044", "#443a50", "#52465c", "#7c6848"], path: ["#28222c", "#3e3642", "#4c4450", "#5c525c", "#7c7060"],
    sand: ["#403a44", "#5c5458", "#6a6262", "#787070", "#988c74"], water: ["#0e0c16", "#161222", "#1e1a2c", "#2a243a", "#a08038"] } },
];
