// MUSIK: Das Lied der Spieluhr steckt fast überall drin, mal als Harfe, mal als Walzer, mal rückwärts. Wird es gefährlich, kommen Trommeln dazu.
// Ein Stück besteht aus Takten. Zahlen sind Halbtöne über dem Grundton, "." hält den Ton, "-" ist still.
const MUSIC_LOUD = { aus: 0, leise: 0.5, normal: 1, laut: 1.7 }, MUSIC_GAIN = 0.34;
const pair = (wave, f, off, time, gain, more) => [sing(wave, f * (1 - off), f * (1 - off), time, gain, more), sing(wave, f * (1 + off), f * (1 + off), time, gain, more)];
const ORCHESTRA = { // Tonhöhe, Dauer in Sekunden, Stärke
  harfe: (f, t, g) => [sing("triangle", f, f, 1.9, g), sing("sine", f * 2, f * 2, 0.9, g * 0.35), rush(f * 5, f * 4, 0.03, g * 0.4)],
  spieluhr: (f, t, g) => bell(f * 2, 1.5, g * 0.8),
  glocke: (f, t, g) => bell(f, 4.2, g),
  cello: (f, t, g) => pair("sawtooth", f, 0.0022, t * 1.45, g * 0.5, { attack: Math.min(0.5, t * 0.35), hold: 0.6, cut: Math.min(900, f * 3.2), vib: [5.1, f * 0.005] }),
  glas: (f, t, g) => [sing("sine", f * 2, f * 2, t + 1.6, g * 0.8, { attack: 0.09, trem: [2.7, 0.35] }), sing("sine", f * 5.02, f * 5, t * 0.6 + 0.5, g * 0.12, { attack: 0.02 })],
  chor: (f, t, g) => [...pair("sawtooth", f, 0.006, t * 1.5, g * 0.3, { attack: Math.min(0.9, t * 0.4), hold: 0.55, cut: 760, vib: [4.6, f * 0.008] }), sing("sawtooth", f, f, t * 1.5, g * 0.3, { attack: Math.min(0.9, t * 0.4), hold: 0.55, cut: 640, vib: [5.3, f * 0.007] }), rush(f * 3, f * 3, t, g * 0.14, { attack: Math.min(0.5, t * 0.4), q: 6 })],
  orgel: (f, t, g) => [sing("triangle", f, f, t * 1.05, g * 0.6, { attack: 0.06, hold: 0.88 }), sing("sine", f * 2, f * 2, t * 1.05, g * 0.3, { attack: 0.06, hold: 0.88 }), sing("square", f * 0.5, f * 0.5, t * 1.05, g * 0.12, { attack: 0.08, hold: 0.88, cut: 420 })],
  quetsche: (f, t, g) => [sing("square", f, f, t, g * 0.2, { attack: 0.04, hold: 0.75, cut: 1500, trem: [6.5, 0.25] }), sing("sawtooth", f * 1.009, f * 1.009, t, g * 0.24, { attack: 0.04, hold: 0.75, cut: 1800 })],
  bass: (f, t, g) => [sing("triangle", f, f, Math.min(t + 0.2, 1.4), g, { cut: 420 }), sing("sine", f, f * 0.996, 0.9, g * 0.5), rush(700, 300, 0.03, g * 0.3)],
  streich: (f, t, g) => pair("sawtooth", f, 0.0035, 0.17, g * 0.55, { attack: 0.012, cut: 1250 }),
  blech: (f, t, g) => [...pair("sawtooth", f, 0.0035, t, g * 0.4, { attack: 0.06, hold: 0.7, cut: 1050 }), sing("square", f / 2, f / 2, t, g * 0.22, { attack: 0.07, hold: 0.7, cut: 460 })],
  zittern: (f, t, g) => pair("sawtooth", f, 0.004, t * 1.4, g * 0.4, { attack: t * 0.4, hold: 0.6, cut: 1500, trem: [11, 0.75] }),
  verkehrt: (f, t, g) => [sing("triangle", f, f, t * 1.3, g, { attack: t * 1.04 }), sing("sine", f * 2, f * 2, t * 1.3, g * 0.35, { attack: t * 1.04 })], // schwillt an und bricht ab
  trommel: (f, t, g) => [thump(98, 40, 0.42, g), rush(240, 90, 0.12, g * 0.6, low)],
  fell: (f, t, g) => [thump(176, 112, 0.13, g * 0.5), rush(950, 500, 0.08, g * 0.5, { q: 0.8 })],
  holz: (f, t, g) => [rush(2300, 1700, 0.035, g, { q: 3 })],
  herz: (f, t, g) => [thump(62, 38, 0.18, g), thump(56, 36, 0.2, g * 0.7, 0.24)],
  eisen: (f, t, g) => metal(310, 0.5, g * 0.5),
};
const NOISES = ["trommel", "fell", "holz", "herz", "eisen"];
const THEME = ["0 . 3 . 7 .", "5 . 3 . 2 .", "0 . . . . .", "0 . 3 . 8 .", "7 . 5 . . .", "3 . 2 . 0 .", "- . . . . .", "- . . . . ."], THEME_B = ["12 . 10 . . .", "8 . 7 . . .", "5 . . . 8 .", "7 . . . . .", "8 . 7 . 5 .", "2 . 5 . 3 .", "2 . . . 5 .", "0 . . . . ."];
const UNDER = ["0 3 7", "5 8 12", "0 3 7", "8 12 15", "7 11 14", "0 3 7", "8 12 15", "7 11 14"], UNDER_B = ["0 3 10", "8 12 15", "5 8 12", "0 3 7", "8 12 15", "10 14 17", "7 11 14", "0 3 7"];
// loud = damit alle Stücke gleich laut wirken, beat = Sekunden je Schritt, bar = Schritte je Takt, root = Grundton in Hertz. parts: [Instrument, Oktave, Stärke, Noten, ab welcher Hitze]
// Noten: Liste von Takten = Melodie, "akkord" = ganzer Akkord je Takt, sonst ein Muster: Ziffer = Ton des Akkords, * = ganzer Akkord, x und X = Schlag
const PIECES = {
  wald0: { loud: 0.6, beat: 0.43, bar: 6, root: 110, chords: [...UNDER, ...UNDER_B], parts: [["harfe", 1, 0.5, [...THEME, ...THEME_B]], ["harfe", 0, 0.2, "0 . 1 . 2 ."], ["cello", 0, 0.17, "akkord"]] },
  wald1: { loud: 0.72, beat: 0.54, bar: 8, root: 98, chords: ["0 3 7", "0 3 7", "1 5 8", "0 3 7", "5 8 12", "0 3 7", "1 5 8", "0 7 12"], parts: [["glas", 1, 0.34, ["7 . . . 8 . 7 .", "3 . . . . . . .", "5 . . . 8 . 5 .", "1 . . . 0 . . .", "0 . 3 . 5 . 8 .", "7 . . . . . 3 .", "5 . 3 . 1 . . .", "0 . . . . . . ."]], ["cello", 0, 0.17, "akkord"], ["bass", 0, 0.2, "0 . . . . . . ."]] },
  wald2: { loud: 0.95, beat: 0.38, bar: 6, root: 92.5, chords: ["0 3 7", "0 3 7", "7 11 14", "7 11 14", "8 12 15", "5 8 12", "7 11 14", "0 3 7"], parts: [["cello", 1, 0.32, ["0 . 2 3 . 2", "3 . 5 7 . .", "8 . 7 5 . 3", "2 . . -1 . .", "0 . 3 8 . 7", "5 . 8 12 . 11", "11 . 8 7 . 5", "3 . 2 0 . ."]], ["harfe", 0, 0.2, "0 . 1 . 2 ."], ["herz", 0, 0.24, "X . . . . ."]] },
  wald3: { loud: 1, beat: 0.64, bar: 8, root: 82.4, chords: ["0 3 7", "0 6 9", "8 12 15", "8 11 14", "5 8 12", "5 8 11", "7 11 14", "0 7 12"], parts: [["glas", 2, 0.24, ["- . 7 . . . 3 .", "- . 6 . . . . .", "- . 8 . . . 3 .", "- . 2 . . . . .", "- . 5 . . . 8 .", "- . 11 . . . . .", "- . 7 . 5 . 3 .", "0 . . . . . . ."]], ["chor", 0, 0.21, "akkord"]] },
  zuhause: { loud: 0.72, beat: 0.4, bar: 6, root: 130.8, chords: ["0 4 7", "5 9 12", "0 4 7", "9 12 16", "7 11 14", "5 9 12", "5 8 12", "0 4 7"], parts: [["harfe", 1, 0.42, ["0 . 4 . 7 .", "9 . 7 . 5 .", "4 . . . . .", "4 . 9 . 12 .", "11 . 7 . . .", "9 . 7 . 5 .", "5 . 8 . 7 .", "4 . . . . ."]], ["harfe", 0, 0.2, "0 . 1 . 2 ."], ["cello", 0, 0.1, "akkord"]] },
  taverne: { loud: 0.8, beat: 0.235, bar: 6, root: 110, wobble: 0.02, chords: ["0 3 7", "0 3 7", "7 11 14", "7 11 14", "5 8 12", "0 3 7", "7 11 14", "0 3 7"], parts: [["quetsche", 1, 0.5, ["0 . 3 . 7 .", "12 . 11 . 12 .", "8 . 7 . 5 .", "2 . 5 . 11 .", "8 . 5 . 8 .", "7 . 3 . 0 .", "2 . 3 . 2 .", "0 . . . . ."]], ["bass", 0, 0.42, "0 . . . . ."], ["quetsche", 0, 0.13, "- . * . * ."]] },
  moor: { loud: 0.8, beat: 0.36, bar: 7, root: 87.3, chords: ["0 7", "0 7", "1 8", "0 7"], parts: [["cello", 0, 0.36, ["0 . . 1 . 0 .", "- . . . . 6 .", "5 . . 3 . 1 .", "0 . . . . . ."]], ["glas", 2, 0.12, ["- . . . . . .", "7 . . . . . .", "- . . . . . .", "- . . 8 . . ."]], ["bass", 0, 0.24, "0 . . . . . ."]] },
  friedhof: { loud: 0.55, beat: 0.5, bar: 8, root: 98, chords: ["0 3 7", "10 14 17", "8 12 15", "7 11 14", "0 3 7", "5 8 12", "7 11 14", "0 3 7"], parts: [["orgel", 1, 0.26, ["7 . . . 12 . . .", "10 . . . 5 . . .", "8 . . . 3 . . .", "7 . . . 11 . . .", "12 . . . 15 . . .", "12 . . . 8 . . .", "7 . . . 5 . 2 .", "0 . . . . . . ."]], ["orgel", 0, 0.13, "akkord"], ["glocke", 1, 0.12, ["0 . . . . . . .", "- . . . . . . .", "- . . . . . . .", "- . . . . . . ."]]] },
  asche: { loud: 1.1, beat: 0.48, bar: 8, root: 61.7, chords: ["0 7", "0 7", "1 8", "0 7"], parts: [["cello", 1, 0.3, ["0 . . . . . . .", "- . . . 1 . 0 .", "- . . . . . . .", "3 . 1 . 0 . . ."]], ["trommel", 0, 0.3, "X . . . . . x ."], ["zittern", 2, 0.07, "0 . . . . . . ."]] },
  dorf: { loud: 1.3, beat: 0.46, bar: 6, root: 110, wobble: 0.014, gaps: 0.16, chords: [...UNDER, ...UNDER_B], parts: [["spieluhr", 1, 0.3, [...THEME, ...THEME_B]], ["glas", 0, 0.1, "0 . . . . ."]] },
  see: { loud: 0.8, beat: 0.31, bar: 12, root: 73.4, chords: ["0 7 12 15", "8 15 20 24", "5 12 17 20", "7 14 19 23"], parts: [["harfe", 0, 0.28, "0 . 1 . 2 . 3 . 2 . 1 ."], ["glas", 2, 0.2, ["- . . . . . 7 . . . . .", "8 . . . . . 3 . . . . .", "- . . . . . 5 . . . 8 .", "7 . . . . . . . . . . ."]], ["cello", 0, 0.12, "akkord"]] },
  verlies: { loud: 0.6, beat: 0.58, bar: 8, root: 65.4, chords: ["0 7 12", "-1 6 11", "0 7 12", "6 10 13", "3 8 12", "0 7 12", "1 5 8", "-1 2 8"], parts: [["orgel", 1, 0.15, "akkord"], ["glas", 2, 0.3, ["0 . . . 1 . . .", "-1 . . . . . . .", "0 . . . 6 . . .", "5 . . . . . . .", "3 . . . 1 . . .", "0 . . . . . . .", "- . . . . . . .", "-1 . . . . . . ."]], ["eisen", 0, 0.12, ["- . . . . . . .", "- . . . x . . .", "- . . . . . . .", "- . . . . . . ."]]] },
  hoehle: { loud: 0.9, beat: 0.7, bar: 8, root: 58.3, chords: ["0 7", "1 6", "0 7", "-1 5"], parts: [["cello", 1, 0.16, "akkord"], ["glas", 2, 0.24, ["7 . . . . . . .", "- . . . 6 . . .", "- . . . . . . .", "5 . 1 . . . . ."]]] },
  kehr: { loud: 0.65, beat: 0.52, bar: 6, root: 103.8, chords: [...UNDER].reverse(), parts: [["verkehrt", 1, 0.5, [...THEME].reverse().map(bar => bar.match(/\S+ \S+/g).reverse().join(" "))], ["zittern", 0, 0.12, "akkord"], ["herz", 0, 0.3, "X . . . . ."]] },
  falsch: { loud: 0.85, beat: 0.39, bar: 6, root: 116.5, sour: 5, chords: [...UNDER, ...UNDER_B], parts: [["harfe", 1, 0.44, [...THEME, ...THEME_B]], ["spieluhr", 1, 0.12, [...THEME, ...THEME_B]], ["holz", 0, 0.16, "x . x . x ."], ["cello", 0, 0.1, "akkord"]] },
  traum: { loud: 1.2, beat: 0.6, bar: 6, root: 98, wobble: 0.02, chords: [...UNDER, ...UNDER_B], parts: [["spieluhr", 1, 0.3, [...THEME, ...THEME_B]], ["chor", 0, 0.12, "akkord"]] },
  mond: { loud: 1.1, beat: 0.42, bar: 8, root: 110, chords: ["0 3 7", "0 3 6", "0 2 6", "0 1 6"], parts: [["cello", 1, 0.26, ["12 . 11 . 10 . 9 .", "8 . . . . . . .", "7 . 8 . 6 . . .", "5 . 3 . 1 . 0 ."]], ["zittern", 1, 0.13, "akkord"], ["trommel", 0, 0.42, "X . . . x . . ."]] },
  lauer: { loud: 1.3, beat: 0.42, bar: 8, root: 77.8, chords: ["0 1", "0 1", "0 6", "0 1"], parts: [["herz", 0, 0.5, "X . . . . . . ."], ["zittern", 2, 0.1, "akkord"], ["cello", 0, 0.16, "0 . . . . . . ."]] },
  kampf0: { loud: 0.85, beat: 0.2, bar: 8, root: 110, chords: ["0 3 7", "0 3 7", "5 8 12", "7 11 14", "0 3 7", "8 12 15", "5 8 12", "7 11 14"], parts: [["trommel", 0, 0.62, "X . . x X . x ."], ["streich", 0, 0.32, "0 0 2 0 1 0 2 0"], ["bass", -1, 0.4, "0 . . . 0 . . ."], ["fell", 0, 0.4, "- . x . - . x x", 0.35], ["blech", 0, 0.34, ["0 . . . 3 . . .", "7 . . . . . . .", "5 . . . 3 . . .", "2 . . . . . . .", "0 . . . 3 . . .", "8 . . . . . . .", "7 . . . 5 . 3 .", "2 . . . -1 . . ."], 0.35]] },
  kampf1: { loud: 0.85, beat: 0.205, bar: 8, root: 98, chords: ["0 3 7", "0 3 7", "1 5 8", "0 3 7"], parts: [["trommel", 0, 0.62, "X . x . - x X ."], ["streich", 0, 0.32, "0 - 0 1 0 - 2 1"], ["bass", -1, 0.4, "0 . . 0 . . 0 ."], ["fell", 0, 0.4, "- . x . x . x .", 0.35], ["blech", 0, 0.34, ["0 . . 1 . . 0 .", "- . . . . . . .", "5 . . 3 . . 1 .", "0 . . . . . . ."], 0.35]] },
  kampf2: { loud: 0.85, beat: 0.2, bar: 7, root: 92.5, chords: ["0 3 7", "8 12 15", "5 8 12", "7 11 14"], parts: [["trommel", 0, 0.62, "X . x X . x ."], ["streich", 0, 0.32, "0 1 2 0 1 2 1"], ["bass", -1, 0.4, "0 . . 0 . . ."], ["fell", 0, 0.4, "- . x . . x x", 0.35], ["blech", 0, 0.34, ["0 . . 3 . . .", "8 . . 7 . . .", "5 . . 8 . . .", "11 . . 7 . . ."], 0.35]] },
  kampf3: { loud: 0.85, beat: 0.19, bar: 8, root: 82.4, chords: ["0 3 7", "0 3 6", "8 12 15", "7 11 14"], parts: [["trommel", 0, 0.62, "X X . x - X . x"], ["streich", 0, 0.32, "0 2 1 2 0 2 1 2"], ["bass", -1, 0.4, "0 . . 0 . 0 . ."], ["chor", 1, 0.2, "akkord", 0.35], ["fell", 0, 0.4, "x . x x x . x .", 0.35]] },
  boss: { loud: 0.78, beat: 0.18, bar: 8, root: 73.4, chords: ["0 3 7", "0 3 7", "0 3 7", "6 9 12", "8 12 15", "5 8 12", "1 5 8", "0 3 7"], parts: [["trommel", 0, 0.7, "X . x X . x X x"], ["fell", 0, 0.4, "x x . x x . x ."], ["streich", 1, 0.26, "0 2 1 2 0 2 1 2"], ["bass", 0, 0.42, "0 . . 0 . . 0 ."], ["chor", 1, 0.2, "akkord"], ["blech", 1, 0.32, ["0 . . . . . 1 .", "0 . . . -1 . . .", "0 . . . 3 . . .", "6 . . . 5 . . .", "8 . . . 7 . . .", "5 . . . 3 . . .", "1 . . . . . . .", "0 . . . . . . ."]]] },
  sturm: { loud: 0.9, beat: 0.22, bar: 8, root: 82.4, chords: ["0 3 7", "8 12 15", "5 8 12", "7 11 14"], parts: [["trommel", 0, 0.7, "X . x . X . x x"], ["fell", 0, 0.34, "- x - x - x x x", 0.2], ["bass", 0, 0.4, "0 . . . 0 . . ."], ["blech", 1, 0.32, ["0 . 0 0 7 . . .", "0 . 0 0 8 . 7 .", "5 . 5 5 12 . . .", "11 . . . 7 . . ."]]] },
  sieg: { loud: 0.8, once: true, beat: 0.36, bar: 6, root: 110, chords: ["0 3 7", "8 12 15", "3 7 10", "0 4 7"], parts: [["harfe", 1, 0.5, ["0 . 3 . 7 .", "8 . 7 . 5 .", "7 . . . 10 .", "12 . . . . ."]], ["cello", 0, 0.22, "akkord"], ["trommel", 0, 0.4, ["X . . . . .", "X . . . . .", "X . . . . .", "X . . . . ."]]] },
};
const readBars = bars => { const tokens = bars.join(" ").split(" "), out = []; tokens.forEach((one, i) => { if (one === "." || one === "-") return; let n = 1; while (tokens[i + n] === ".") n++; out[i] = [one, n]; }); return { out, length: tokens.length }; };
const chordAt = (piece, step) => piece.chords[Math.floor(step / piece.bar) % piece.chords.length].split(" ").map(Number);
const pieceLength = piece => piece.bar * Math.max(piece.chords.length, ...piece.parts.map(([, , , notes]) => Array.isArray(notes) ? notes.length : 1));
function notesAt(piece, step, heat = 1, skip = "") { // was in diesem Schritt erklingt: [Instrument, Frequenz, Dauer, Stärke]
  const list = []; piece.parts.forEach(([voice, octave, loud, notes, from = 0], n) => {
    if (heat < from || skip.includes(n)) return; const add = (tone, length, share = 1) => list.push([voice, piece.root * 2 ** (octave + tone / 12), length * piece.beat, loud * share]);
    if (notes === "akkord") { if (step % piece.bar === 0) for (const tone of chordAt(piece, step)) add(tone, piece.bar); return; }
    const { out, length } = (piece.read ??= {})[n] ??= readBars([].concat(notes)), note = out[step % length]; if (!note) return; const [sign, long] = note;
    if (sign === "x" || sign === "X") add(0, long, sign === "X" ? 1 : 0.55); else if (sign === "*") for (const tone of chordAt(piece, step)) add(tone, long); else if (Array.isArray(notes)) { const count = piece.sour && Math.floor(step / 2) % piece.sour === piece.sour - 1; add(+sign + (count ? 1 : 0), long, step % piece.bar ? 0.85 : 1); } else { const chord = chordAt(piece, step); add(chord[+sign % chord.length] + (+sign >= chord.length ? 12 : 0), long, step % piece.bar ? 0.8 : 1); }
  }); return list;
}

// WAS GERADE PASST
let music = { id: null, step: 0, at: 0, still: 0, bus: null, heat: 0, last: -1e9, skip: "", foe: null }, hushUntil = 0;
const ANGRY = ["wind", "hit", "rest", "chase", "tear", "hold", "roar"], FIERCE = /^(kampf|boss|sturm|lauer|mond)/;
function dangerNow() { // 0 = ruhig, 1 = da ist was, 2 = Kampf
  let near = 0, state = stalker ? 1 : 0; for (const foe of foes) { if (foe.gone || foe.phantom || ["still", "sleep", "rise"].includes(foe.state)) continue; const far = heroFrom(foe); if (far < 150 && ANGRY.includes(foe.state)) { near += foe.chief ? 2 : 1; state = 2; } else if (far < 105) state = Math.max(state, 1); }
  return [state, near];
}
function pieceNow() {
  if (vitals.dead || telling || tuned || sleeping || tune.length || clock < hushUntil) return null; if (dream) return "traum"; if (wakeful()) return "boss"; if (siege) return "sturm";
  const [state] = dangerNow(), zone = zoneHere(), red = moonUp(); if (state === 2) music.last = clock; if (state === 2 || (clock - music.last < 240 && music.id?.startsWith("kampf"))) return inside?.falsch ? "falsch" : red ? "kampf2" : inside || kehrHere() ? "kampf3" : "kampf" + zone;
  if (red && !inside) return "mond"; if (inside?.falsch) return "falsch"; if (kehrHere()) return "kehr"; if (state === 1 && !inside) return "lauer"; const disc = discNow(); if (disc) return disc;
  if (inside) return inside.hall === 1 ? "taverne" : inside.hall === 0 ? "zuhause" : inside.crypt ? "verlies" : inside.stube ? "dorf" : inside.bunker ? null : "hoehle"; if (heroRoom || (bedSpot() && Math.hypot(hero.x - bedSpot()[0], hero.y - bedSpot()[1]) < 140)) return "zuhause"; return landHere && PIECES[landHere.kind] ? landHere.kind : "wald" + zone;
}
const droneRoot = zone => { let root = PIECES[music.id]?.root ?? ROOTS[zone]; while (root > 62) root /= 2; return root; };
function startPiece(id) {
  const now = audio.currentTime, old = music.bus; if (old) { old.gain.cancelScheduledValues(now); old.gain.setTargetAtTime(0, now, FIERCE.test(id ?? "") ? 0.12 : 0.9); setTimeout(() => old.disconnect(), 6000); }
  const wild = FIERCE.test(id ?? ""), was = FIERCE.test(music.id ?? ""); Object.assign(music, { id, step: 0, bus: null, skip: "", at: now + (wild ? 0.05 : was ? 5 : 2.5), still: 0 }); if (!id) return;
  const bus = music.bus = audio.createGain(), send = audio.createGain(); bus.gain.value = MUSIC_GAIN * MUSIC_LOUD[settings.musik]; send.gain.value = wild ? 0.3 : 0.7; bus.connect(mixer.dry); bus.connect(send); send.connect(mixer.hall);
}
function hushMusic(ticks) { hushUntil = Math.max(hushUntil, clock + ticks); } // Stille macht mehr Angst als jede Trommel
function playMusic() {
  if (!mixer || audio.state !== "running") return; const off = !MUSIC_LOUD[settings.musik] || !LOUDNESS[settings.ton]; if (off) { if (music.id) startPiece(null); return; }
  if (clock % 12 === 0) { const foe = wakeful(); if (music.foe && !foe && music.foe.hp <= 0 && !vitals.dead) startPiece("sieg"); music.foe = foe; const id = pieceNow(); if (id !== music.id && !(music.id === "sieg" && !FIERCE.test(id ?? ""))) startPiece(id); const [, near] = dangerNow(), goal = Math.min(1, Math.max(0, near - 1) * 0.35 + (1 - vitals.life / maxLife()) * 0.7); music.heat += (goal - music.heat) * 0.3; }
  const piece = PIECES[music.id]; if (!piece) return; const now = audio.currentTime; if (music.at < now - 0.3) music.at = now + 0.06; if (music.at > now + 60) music.at = now + 1;
  for (let n = 0; n < 8 && music.at < now + 0.26; n++) {
    for (const [voice, f, time, gain] of notesAt(piece, music.step, music.heat, music.skip)) { if (piece.gaps && Math.random() < piece.gaps) continue; const late = NOISES.includes(voice) ? 0 : Math.random() * 0.014; playLayers(audio, ORCHESTRA[voice](f * (1 + (Math.random() - 0.5) * 2 * (piece.wobble ?? 0)), time, gain * piece.loud * (0.88 + Math.random() * 0.2)), music.bus, music.at + late); }
    music.at += piece.beat; if (++music.step % pieceLength(piece) === 0) { // einmal durch
      if (piece.once) { startPiece(null); return; } if (!FIERCE.test(music.id)) { music.at += discNow() ? 2 : 14 + Math.random() * 24; music.skip = pickOne(["", "", "1", "2"]); } // danach hört man wieder dem Wald zu
    }
  }
}
HELP["Im dunklen Wald"].push(["Musik", "Solange dir nichts passiert, spielt sie nur ab und zu. Hörst du ein Herz klopfen, ist etwas in der Nähe, das dich noch nicht gesehen hat. Bei Trommeln schon.", "Unter Optionen kannst du sie leiser stellen oder ganz ausmachen."]);
