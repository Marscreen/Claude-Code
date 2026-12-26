// KLANG: Alle Geräusche werden beim Spielen berechnet, es gibt keine Tondateien
const LOUDNESS = { aus: 0, leise: 0.35, normal: 0.8, laut: 1.4 }, SETTINGS_KEY = "sandbox-einstellungen";
let settings = { ton: "normal", schreck: true };
try { settings = { ...settings, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) }; } catch { /* Speicher gesperrt */ }
function changeSetting(key, value) {
  settings[key] = value;
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* gilt dann nur bis zum Schließen */ }
  if (key === "ton") { wakeAudio(); if (mixer) mixer.master.gain.setTargetAtTime(LOUDNESS[value] ?? 0.8, audio.currentTime, 0.05); }
}

// Zwei Bausteine. rush = Rauschen durch ein Filter, sing = Ton. Beide gleiten von einer Frequenz zur anderen.
// at = Beginn, attack = Anschwellen, q = Schärfe, cut = dämpft Höhen, vib/trem = [Tempo, Stärke] für Zittern in Höhe oder Lautstärke
const rush = (from, to, time, gain, more) => ({ from, to, time, gain, ...more });
const sing = (wave, from, to, time, gain, more) => ({ wave, from, to, time, gain, ...more });
const low = { filter: "lowpass" }, high = { filter: "highpass" }, chance = (a, b) => a + Math.random() * (b - a);
const thump = (from, to, time, gain, at = 0) => sing("sine", from, to, time, gain, { at });
const series = (count, make) => Array.from({ length: count }, (_, i) => make(i)).flat();
function whisperLayers(length = 5) { // Silben aus gefiltertem Rauschen, klingt wie Flüstern ohne Worte
  let at = 0;
  return series(length + Math.floor(Math.random() * 4), () => {
    const time = chance(0.09, 0.24), a = [420, 560, 720, 880][Math.floor(Math.random() * 4)], b = [1250, 1700, 2150, 2700][Math.floor(Math.random() * 4)], layers = [rush(a, a * 1.12, time, 0.5, { q: 6, at, attack: time * 0.35 }), rush(b, b * 0.9, time, 0.7, { q: 8, at, attack: time * 0.35 })];
    if (Math.random() < 0.5) layers.push(rush(5200, 6600, 0.1, 0.35, { q: 2, at: at + time * 0.8, attack: 0.04 }));
    at += time * chance(0.7, 1.1) + (Math.random() < 0.25 ? 0.14 : 0);
    return layers;
  });
}
const LULLABY = [0, 3, 7, 5, 3, 2, 0, null, 0, 3, 8, 7, 5, null, 3, 2, 0]; // Spieluhr, in Halbtönen
const bell = (from, time, gain, at = 0) => [sing("sine", from, from, time, gain, { at }), sing("sine", from * 2.76, from * 2.75, time * 0.5, gain * 0.35, { at }), sing("sine", from * 5.4, from * 5.38, time * 0.25, gain * 0.16, { at })];
const boxLayers = () => LULLABY.flatMap((step, i) => step === null ? [] : bell(1046 * 2 ** (step / 12) * chance(0.994, 1.004), 0.9, 0.3, i * 0.3 + i * i * 0.006)); // läuft langsam ab
const metal = (from, time, gain, at = 0) => [sing("triangle", from, from * 0.985, time, gain, { at }), sing("triangle", from * 1.51, from * 1.49, time * 0.7, gain * 0.5, { at }), sing("sine", from * 2.33, from * 2.3, time * 0.5, gain * 0.35, { at })];
const caw = (at, gain) => [sing("sawtooth", chance(820, 960), chance(560, 640), 0.2, gain, { at, attack: 0.02, cut: 2200, trem: [46, 0.8] }), rush(1500, 1000, 0.18, gain * 0.7, { at, q: 1.5 })];

let voiceNow = ["sawtooth", 98, 560]; // wer gerade redet: Klangfarbe, Tonhöhe, Dämpfung. "hauch" = ohne Stimme
// Jede Zeile: Lautstärke, Hall, dann die Bausteine (oder eine Funktion, die sie jedes Mal neu würfelt)
const SOUNDS = {
  // Sammeln, Fällen, Bauen
  pick: [0.3, 0.05, sing("triangle", 520, 660, 0.07, 0.7), sing("triangle", 780, 930, 0.1, 0.5, { at: 0.05 })],
  slot: [0.25, 0, sing("triangle", 330, 270, 0.05, 0.6)],
  chop: [0.8, 0.22, rush(950, 320, 0.1, 1.6, { q: 0.8 }), thump(175, 78, 0.11, 0.75), rush(2700, 1500, 0.04, 0.5)],
  mine: [0.7, 0.28, ...metal(1850, 0.16, 0.26), rush(3400, 1100, 0.06, 0.8), thump(150, 70, 0.08, 0.6)],
  fall: [0.8, 0.35, sing("sawtooth", 120, 52, 0.55, 0.32, { cut: 700, trem: [17, 0.9], attack: 0.05 }), rush(260, 1100, 0.62, 0.7, { attack: 0.42, q: 0.6 })],
  timber: [1, 0.55, ...series(9, i => [rush(chance(1700, 2600), 700, 0.05, 0.8 + i * 0.08, { at: i * i * 0.022 + chance(0, 0.05) }), thump(chance(130, 190), 70, 0.08, 0.5, i * i * 0.022)]), sing("sawtooth", 74, 31, 2.7, 0.5, { cut: 520, trem: [11, 0.9], attack: 0.5 }), rush(180, 1300, 2.4, 0.9, { at: 0.5, attack: 1.9, q: 0.5 })], // ein Riese stürzt
  groan: [0.9, 0.55, sing("sawtooth", 58, 41, 1.9, 0.5, { cut: 480, trem: [7, 0.8], attack: 0.35 }), sing("sawtooth", 87, 62, 1.7, 0.3, { cut: 640, trem: [9, 0.9], attack: 0.4 }), rush(420, 170, 1.8, 0.7, { attack: 0.4, q: 0.8 }), rush(1500, 700, 0.06, 0.5, { at: 0.9 })],
  bloom: [0.35, 0.4, sing("sine", 392, 523, 0.7, 0.4, { attack: 0.12 }), sing("sine", 587, 784, 0.9, 0.26, { at: 0.16, attack: 0.14 })],
  thud: [0.95, 0.35, thump(92, 32, 0.42, 1), rush(420, 90, 0.32, 1.1, low)],
  break: [0.8, 0.22, rush(1500, 520, 0.08, 1.4), rush(900, 300, 0.12, 1.1, { at: 0.05 }), rush(2300, 900, 0.05, 0.7, { at: 0.12 }), thump(150, 66, 0.13, 0.6)],
  shatter: [0.55, 0.3, rush(4800, 3600, 0.22, 0.6, high), ...metal(2500, 0.14, 0.2), ...metal(3300, 0.18, 0.14, 0.05), ...metal(2050, 0.2, 0.12, 0.1)],
  cut: [0.4, 0.06, rush(3200, 1800, 0.09, 0.7, { q: 0.7 }), rush(1800, 2600, 0.08, 0.5, { at: 0.07 })],
  harvest: [0.45, 0.08, rush(1500, 700, 0.14, 1), rush(3000, 2000, 0.1, 0.5, { at: 0.06 }), thump(210, 130, 0.08, 0.4)],
  plant: [0.5, 0.05, rush(700, 260, 0.13, 1.2, low), rush(800, 300, 0.12, 0.9, { at: 0.16, ...low })],
  place: [0.6, 0.12, rush(720, 420, 0.07, 1.2), thump(190, 105, 0.1, 0.7)],
  build: [0.5, 0.1, rush(1100, 620, 0.05, 1.2, { q: 2 }), thump(240, 150, 0.07, 0.6)],
  unbuild: [0.5, 0.1, rush(620, 1150, 0.08, 1.1, { q: 1.5 }), thump(140, 210, 0.08, 0.5)],
  craft: [0.5, 0.2, ...metal(1320, 0.14, 0.34), ...metal(1390, 0.14, 0.3, 0.16), ...metal(1480, 0.24, 0.36, 0.34)],
  chest: [0.5, 0.15, sing("sawtooth", 150, 235, 0.3, 0.3, { cut: 1000, trem: [31, 0.7], attack: 0.06 }), thump(140, 80, 0.12, 0.7, 0.28)],
  door: [0.4, 0.2, sing("sawtooth", 175, 250, 0.34, 0.34, { cut: 1300, trem: [27, 0.85], attack: 0.08 }), rush(700, 400, 0.05, 0.7, { at: 0.32 })],
  wear: [0.45, 0.08, rush(2400, 1400, 0.14, 0.6), ...metal(1700, 0.12, 0.18, 0.09)],
  bandage: [0.4, 0, rush(2600, 3800, 0.2, 0.6, { attack: 0.08 }), rush(1500, 900, 0.1, 0.5, { at: 0.2 })],
  eat: [0.45, 0, ...[0, 0.13, 0.27].flatMap(at => [rush(chance(1200, 1700), 700, 0.07, 1, { at, q: 1.6 }), thump(170, 110, 0.05, 0.3, at)])],
  fire: [0.55, 0.12, rush(300, 1000, 0.4, 1, { attack: 0.12, q: 0.6 }), rush(2600, 1500, 0.05, 0.6, { at: 0.2 }), rush(3100, 1700, 0.04, 0.5, { at: 0.31 })],
  hiss: [0.4, 0.1, rush(5200, 2600, 0.7, 0.6, { attack: 0.02, q: 0.5 })],
  crackle: [0.3, 0.05, () => [rush(chance(1500, 3800), 900, chance(0.015, 0.05), 1, { q: 2 })]],
  // Schritte je nach Boden
  stepGrass: [0.2, 0, rush(2400, 1500, 0.08, 0.5, { q: 0.6 }), rush(520, 300, 0.06, 0.6)],
  stepPath: [0.22, 0, rush(760, 380, 0.07, 0.9, { q: 0.7 }), thump(110, 70, 0.05, 0.4)],
  stepGravel: [0.2, 0.03, rush(2900, 1700, 0.05, 0.8), rush(1700, 1000, 0.05, 0.7, { at: 0.03 })],
  stepWood: [0.26, 0.12, thump(150, 88, 0.08, 0.7), rush(640, 330, 0.05, 0.7)],
  stepStone: [0.24, 0.3, rush(1300, 700, 0.05, 0.8), thump(215, 150, 0.04, 0.4)],
  // Kampf
  whoosh: [0.4, 0.05, rush(500, 1900, 0.18, 0.9, { attack: 0.08, q: 0.9 })],
  stab: [0.42, 0.08, rush(2600, 900, 0.09, 1, { attack: 0.02, q: 1.1 }), sing("triangle", 2300, 1700, 0.08, 0.12)],
  slash: [0.46, 0.08, rush(700, 2700, 0.17, 1, { attack: 0.09, q: 1 }), sing("triangle", 1900, 2500, 0.16, 0.1, { attack: 0.08 })],
  hit: [0.7, 0.1, rush(1700, 420, 0.09, 1.3), thump(165, 62, 0.13, 0.8)],
  charged: [0.35, 0.3, sing("triangle", 660, 1320, 0.2, 0.5, { attack: 0.1 }), ...metal(1980, 0.4, 0.2, 0.14)],
  combo: [0.5, 0.35, ...metal(880, 0.4, 0.34), ...metal(1320, 0.5, 0.26, 0.07), rush(900, 2600, 0.2, 0.5, { attack: 0.08 })],
  kill: [0.75, 0.25, rush(900, 180, 0.28, 1.3), thump(120, 38, 0.3, 0.8), rush(2400, 700, 0.12, 0.6, { at: 0.06 })],
  attack: [0.4, 0.05, rush(380, 1200, 0.2, 0.9, { attack: 0.1, q: 0.8 })],
  bite: [0.5, 0.05, rush(1900, 700, 0.06, 1.2, { q: 2 }), thump(260, 120, 0.07, 0.6), rush(1400, 500, 0.05, 0.9, { at: 0.07, q: 2 })],
  hurt: [0.7, 0.1, sing("sawtooth", 235, 118, 0.2, 0.42, { cut: 900 }), rush(800, 300, 0.12, 1), thump(110, 50, 0.16, 0.6)],
  block: [0.65, 0.15, thump(230, 110, 0.1, 0.7), rush(1100, 600, 0.06, 1.1), ...metal(900, 0.1, 0.2)],
  parry: [0.6, 0.45, ...metal(1980, 0.55, 0.36), ...metal(2640, 0.7, 0.24, 0.02), rush(4200, 2600, 0.05, 0.7)],
  roll: [0.4, 0, rush(420, 820, 0.22, 1, { attack: 0.08, q: 0.7 }), rush(900, 400, 0.1, 0.6, { at: 0.16 })],
  bolt: [0.4, 0.25, sing("triangle", 760, 300, 0.24, 0.5), rush(1800, 700, 0.18, 0.5)],
  pop: [0.4, 0.15, sing("triangle", 520, 180, 0.09, 0.6), rush(1400, 500, 0.07, 0.8)],
  trap: [0.7, 0.2, ...metal(760, 0.16, 0.4), rush(1500, 400, 0.08, 1.2), thump(130, 50, 0.2, 0.7, 0.05)],
  wallhit: [0.7, 0.2, thump(130, 62, 0.14, 0.9), rush(760, 320, 0.09, 1.3)],
  erupt: [0.7, 0.2, rush(200, 620, 0.3, 1.2, { attack: 0.05, ...low }), thump(70, 42, 0.32, 0.7), rush(1800, 700, 0.1, 0.6, { at: 0.08 })],
  // Monster
  rise: [0.65, 0.3, rush(170, 90, 0.8, 1.3, { attack: 0.3, ...low }), rush(1200, 500, 0.1, 0.4, { at: 0.35 }), rush(1500, 600, 0.12, 0.45, { at: 0.55 })],
  growl: [0.6, 0.25, sing("sawtooth", 86, 58, 0.7, 0.5, { cut: 520, trem: [27, 0.85], attack: 0.12 }), rush(340, 210, 0.7, 0.6, { attack: 0.15, trem: [27, 0.7] })],
  roar: [1, 0.55, sing("sawtooth", 118, 44, 1.5, 0.6, { cut: 760, trem: [21, 0.7], attack: 0.16 }), sing("sawtooth", 121, 47, 1.5, 0.4, { cut: 600, attack: 0.16 }), rush(700, 160, 1.4, 0.9, { attack: 0.18 }), thump(52, 30, 1.4, 0.7)],
  creak: [0.6, 0.35, sing("sawtooth", 88, 142, 0.62, 0.4, { cut: 900, trem: [13, 0.95], attack: 0.1 }), rush(1500, 700, 0.05, 0.7, { at: 0.5 })],
  scream: [0.55, 0.6, sing("sawtooth", 640, 330, 0.95, 0.34, { cut: 2600, vib: [13, 40], attack: 0.05 }), sing("sawtooth", 690, 350, 0.95, 0.26, { cut: 2400, vib: [11, 46], attack: 0.05 }), rush(2700, 1500, 0.8, 0.5, { attack: 0.06, q: 1.6 })],
  howl: [0.75, 0.75, sing("sawtooth", 250, 430, 0.7, 0.3, { cut: 900, attack: 0.3, vib: [5, 6] }), sing("sawtooth", 430, 235, 1.3, 0.3, { cut: 800, at: 0.62, attack: 0.1, vib: [5.5, 9] })],
  glare: [0.5, 0.6, sing("sine", 2090, 2110, 0.9, 0.24, { trem: [31, 0.6] }), sing("sine", 2217, 2200, 0.9, 0.2), rush(6000, 3000, 0.5, 0.4, high)],
  ghost: [0.5, 0.7, sing("sine", 415, 392, 1.5, 0.34, { vib: [4.5, 7], attack: 0.4 }), sing("sine", 494, 466, 1.5, 0.24, { vib: [4, 7], attack: 0.5 }), rush(1200, 700, 1.4, 0.4, { attack: 0.5, q: 2 })],
  release: [0.5, 0.8, sing("sine", 330, 660, 1.4, 0.3, { attack: 0.3 }), sing("sine", 495, 988, 1.5, 0.2, { attack: 0.5 }), rush(900, 3200, 1.3, 0.4, { attack: 0.5 })],
  bossfall: [1, 0.7, thump(66, 26, 2, 1), rush(480, 60, 2, 1.2, low), ...bell(146, 2.6, 0.4, 0.5), ...bell(110, 3, 0.4, 1.2)],
  horn: [0.75, 0.75, sing("sawtooth", 98, 97, 2.4, 0.4, { cut: 520, attack: 0.35, vib: [4, 1.2] }), sing("sawtooth", 146, 145, 2.2, 0.26, { cut: 560, attack: 0.5 }), rush(220, 180, 2.2, 0.3, { attack: 0.5, ...low })],
  quiet: [0.45, 0.8, ...bell(220, 2.2, 0.34), ...bell(329, 2.4, 0.24, 0.35), ...bell(262, 2.6, 0.2, 0.8)],
  death: [0.85, 0.8, ...bell(110, 3, 0.5), ...bell(104, 3.2, 0.4, 0.9), thump(58, 30, 1.6, 0.6), rush(600, 90, 1.5, 0.6, low)],
  heart: [0.7, 0.4, thump(64, 40, 0.18, 1), thump(56, 36, 0.2, 0.8, 0.24), ...bell(440, 1.4, 0.24, 0.5), ...bell(660, 1.6, 0.18, 0.7)],
  heartbeat: [0.8, 0, ...[[0, 1], [0.23, 0.7]].flatMap(([at, g]) => [thump(64, 38, 0.18, 0.8 * g, at), thump(142, 84, 0.12, 0.6 * g, at), rush(300, 150, 0.1, 1.2 * g, { at, ...low })])], // auch aus kleinen Lautsprechern hörbar
  stomach: [0.5, 0, sing("sine", 82, 126, 0.5, 0.7, { vib: [9, 22], attack: 0.1 }), sing("sine", 118, 70, 0.5, 0.6, { at: 0.42, vib: [12, 18], attack: 0.1 })],
  // Zuhause, Tiere, Angeln
  sleep: [0.4, 0.8, sing("sine", 330, 220, 1.8, 0.3, { attack: 0.5 }), sing("sine", 262, 174, 2, 0.26, { attack: 0.7 }), sing("sine", 220, 147, 2.4, 0.24, { attack: 0.9 })],
  cluck: [0.35, 0.05, ...[0, 0.16, 0.3].flatMap((at, i) => [sing("square", 470 + i * 60, 690 - i * 90, 0.07, 0.24, { at, cut: 1700 }), rush(1500, 900, 0.05, 0.4, { at })])],
  dogGrowl: [0.55, 0.15, sing("sawtooth", 104, 88, 0.9, 0.44, { cut: 640, trem: [33, 0.9], attack: 0.16 }), rush(460, 330, 0.9, 0.6, { attack: 0.16, trem: [33, 0.8] })],
  pant: [0.35, 0, ...series(5, i => [rush(i % 2 ? 1500 : 1000, i % 2 ? 1100 : 1400, 0.13, 0.8, { at: i * 0.17, attack: 0.05, q: 1.6 })])],
  whine: [0.4, 0.2, sing("triangle", 760, 1040, 0.32, 0.34, { attack: 0.08, vib: [7, 16] }), sing("triangle", 1020, 700, 0.42, 0.3, { at: 0.34, attack: 0.05, vib: [8, 18] })],
  cast: [0.4, 0, rush(900, 3200, 0.16, 0.8, { attack: 0.08 })],
  plop: [0.45, 0.2, sing("sine", 620, 190, 0.1, 0.8), rush(1300, 700, 0.1, 0.5, { at: 0.03 })],
  splash: [0.55, 0.2, rush(1200, 420, 0.34, 1.2, { q: 0.6 }), rush(3000, 1700, 0.2, 0.5, { at: 0.04 }), sing("sine", 420, 160, 0.12, 0.4)],
  reel: [0.3, 0, ...series(6, i => [rush(2600, 2200, 0.018, 1, { at: i * 0.045, q: 3 })])],
  // Grusel
  scare: [0.8, 0.5, ...[233, 247, 466, 494, 523, 740, 988].flatMap(f => [sing("sawtooth", f, f * 1.07, 0.95, 0.17, { cut: 5200, attack: 0.012, vib: [17, f * 0.02] })]), rush(3600, 900, 0.5, 1, { q: 0.5 }), thump(90, 34, 0.6, 1)],
  whisper: [0.62, 0.45, () => whisperLayers()],
  breath: [0.7, 0.15, rush(700, 1150, 0.75, 0.9, { attack: 0.5, q: 1.5 }), rush(1000, 520, 0.95, 0.9, { at: 0.95, attack: 0.18, q: 1.5 })],
  page: [0.42, 0.12, rush(2600, 4200, 0.13, 0.8, { attack: 0.03, q: 0.8 }), rush(4200, 2100, 0.16, 0.6, { at: 0.12, attack: 0.02, q: 0.9 })],
  silbe: [0.34, 0.1, () => { const [wave, tone, cut] = voiceNow, from = tone * chance(0.9, 1.16); return wave === "hauch" ? [rush(tone * 5, tone * 6, 0.09, 0.9, { q: 5, attack: 0.03 })] : [sing(wave, from, from * chance(0.86, 1.05), 0.08, 0.5, { cut, attack: 0.012 })]; }],
  mumble: [0.3, 0.12, () => series(4 + Math.floor(Math.random() * 4), i => [sing("sawtooth", 118 + Math.random() * 46, 96 + Math.random() * 40, 0.1, 0.5, { at: i * 0.115, cut: 620, attack: 0.02 })])],
  teeth: [0.5, 0.18, ...[0, 0.05, 0.12, 0.17, 0.26].flatMap((at, i) => [rush(2300 + i * 260, 1500, 0.03, 1.1, { at, q: 6 }), sing("triangle", 1500 + i * 170, 900, 0.03, 0.35, { at })])],
  knock: [0.95, 0.4, ...[0, 0.3, 0.6].flatMap(at => [rush(560, 240, 0.08, 1.5, { at, q: 1.2 }), thump(185, 105, 0.11, 0.9, at)])],
  scratch: [0.75, 0.25, ...series(4, i => [rush(2100 + i * 120, 1300, 0.2, 0.8, { at: i * 0.26, attack: 0.06, q: 2.4, trem: [70, 0.6] })])],
  thunder: [1, 0.5, () => [rush(3800, 260, 0.3, 1), rush(1300, 340, chance(1.6, 2.4), 0.9, { attack: 0.04, q: 0.5, trem: [chance(5, 9), 0.7] }), rush(520, 190, 3, 0.8, { at: 0.25, attack: 0.3, q: 0.6, trem: [chance(2, 4), 0.7] }), rush(190, 60, chance(2.2, 3.4), 2.2, { attack: 0.05, trem: [chance(3, 7), 0.6], ...low }), rush(110, 45, 3.6, 1.8, { at: 0.45, attack: 0.5, ...low })]],
  rumble: [0.7, 0.5, () => [rush(480, 220, chance(2.4, 3.4), 0.7, { attack: 0.9, q: 0.6, trem: [chance(2, 5), 0.7] }), rush(140, 55, chance(2.6, 3.8), 2, { attack: 0.8, trem: [chance(2, 5), 0.6], ...low })]],
  musicbox: [0.32, 0.55, boxLayers],
  giggle: [0.45, 0.6, () => series(6, i => [sing("triangle", chance(900, 1050) * (1 - i * 0.05), 760 * (1 - i * 0.05), 0.09, 0.4, { at: i * 0.13, attack: 0.02 }), rush(2400, 1800, 0.07, 0.4, { at: i * 0.13, q: 3 })])],
  sob: [0.48, 0.6, sing("triangle", 520, 420, 0.4, 0.34, { attack: 0.1, vib: [8, 14] }), sing("triangle", 470, 350, 0.55, 0.32, { at: 0.55, attack: 0.08, vib: [9, 16] }), rush(1800, 1200, 0.3, 0.3, { at: 1.1, attack: 0.1 })],
  crows: [0.6, 0.5, () => series(7, i => caw(i * chance(0.09, 0.2), chance(0.3, 0.6)))],
  crow: [0.5, 0.7, () => [...caw(0, 0.5), ...caw(0.32, 0.45), ...(Math.random() < 0.5 ? caw(0.66, 0.4) : [])]],
  owl: [0.32, 0.85, sing("sine", 380, 360, 0.24, 0.5, { attack: 0.06 }), sing("sine", 372, 350, 0.16, 0.36, { at: 0.42, attack: 0.05 }), sing("sine", 392, 345, 0.7, 0.55, { at: 0.64, attack: 0.09, vib: [6, 6] })],
  twig: [0.5, 0.4, rush(2500, 1300, 0.03, 1.4, { q: 2 }), rush(1500, 700, 0.05, 1, { at: 0.03 })],
  tock: [0.9, 0.45, rush(620, 250, 0.07, 1.5, { q: 1.2 }), thump(190, 105, 0.11, 0.95)],
  lever: [0.7, 0.35, rush(1500, 500, 0.05, 1.3, { q: 2 }), thump(140, 70, 0.12, 0.9, 0.04), ...metal(640, 0.16, 0.12, 0.05), rush(900, 300, 0.07, 1, { at: 0.13 })],
  chain: [0.5, 0.4, ...series(7, i => [rush(3000 - i * 130, 1700, 0.03, 0.8, { at: i * 0.05, q: 3 }), ...metal(1300 + i % 3 * 210, 0.09, 0.07, i * 0.05)])],
  solve: [0.65, 0.6, ...series(6, i => [rush(2600 - i * 200, 1200, 0.04, 0.8, { at: i * 0.045, q: 3 })]), thump(110, 45, 0.3, 1, 0.28), ...metal(523, 1.4, 0.24, 0.34), ...metal(784, 1.5, 0.2, 0.46), ...metal(1047, 1.6, 0.16, 0.58)],
  wrong: [0.6, 0.5, sing("sawtooth", 82, 58, 0.55, 0.8, { cut: 420, trem: [22, 0.6] }), sing("square", 87, 61, 0.55, 0.4, { cut: 360 }), thump(90, 40, 0.2, 0.7)],
  ...Object.fromEntries([392, 466, 587, 698].map((f, i) => ["ton" + i, [0.42, 0.75, ...metal(f, 0.9, 0.42), sing("sine", f / 2, f / 2, 0.5, 0.4)]])),
  drip: [0.4, 0.95, () => [sing("sine", chance(1100, 1500), chance(620, 760), 0.05, 0.7), sing("sine", chance(1700, 2100), 1200, 0.04, 0.3, { at: 0.05 })]],
  klick: [0.45, 0.5, ...series(5, i => [rush(3400 - i * 160, 2300, 0.016, 1.3, { at: i * 0.075, q: 5 })])],
  crack: [0.6, 0.4, rush(1900, 700, 0.05, 1.3), rush(900, 300, 0.12, 0.9, { at: 0.05 }), ...series(6, i => [rush(2400 - i * 180, 900, 0.03, 0.4, { at: 0.16 + i * 0.06 })])],
  rite: [0.8, 0.8, thump(58, 30, 0.9, 1), sing("sine", 110, 104, 2.2, 0.4, { attack: 0.5, vib: [5, 4] }), sing("sine", 165, 155, 2.2, 0.28, { attack: 0.7, vib: [4, 5] }), rush(420, 5200, 0.8, 0.6, { attack: 0.6 }), rush(5600, 2400, 1.1, 0.5, { at: 0.75, attack: 0.03, q: 0.6 }), thump(64, 40, 0.18, 0.9, 1.1), thump(56, 36, 0.2, 0.7, 1.34)],
  runeturn: [0.4, 0.6, ...metal(740, 0.5, 0.26), ...metal(988, 0.6, 0.2, 0.09), rush(3200, 5200, 0.2, 0.3, { attack: 0.08 })],
  ignite: [0.55, 0.15, rush(380, 1900, 0.16, 1, { attack: 0.03, q: 0.6 }), rush(1700, 620, 0.42, 0.8, { at: 0.12, attack: 0.04, q: 0.6, trem: [21, 0.6] }), thump(96, 60, 0.14, 0.5)],
  freeze: [0.5, 0.5, ...series(7, i => [sing("triangle", 2300 + i * 310, 2200 + i * 300, 0.09, 0.2, { at: i * 0.028 })]), rush(4200, 7600, 0.24, 0.5, { attack: 0.05, ...high }), ...metal(3136, 0.7, 0.14, 0.2)],
  chime: [0.5, 0.8, ...metal(1568, 1.2, 0.3), ...metal(2093, 1.4, 0.24, 0.06), ...metal(2637, 1.1, 0.16, 0.13), rush(5200, 2600, 0.12, 0.6, { q: 1.5 })],
  schelle: [0.36, 0.85, () => series(6, i => metal([3136, 2637, 3520, 2794, 3136, 2349][i], 0.5, 0.2 - i * 0.02, i * 0.12 + chance(0, 0.05)))],
  glocke: [0.55, 0.85, ...[0, 0.13, 0.27, 0.42].flatMap((at, i) => metal(i % 2 ? 2093 : 2349, 0.7, 0.3 - i * 0.04, at))],
  dig: [0.8, 0.3, rush(340, 120, 0.4, 1.2, { attack: 0.05, ...low }), ...series(5, i => [rush(700 - i * 60, 260, 0.07, 0.5, { at: 0.08 + i * 0.09, ...low })])],
  root: [0.7, 0.4, sing("sawtooth", 62, 104, 0.9, 0.4, { cut: 760, trem: [9, 0.95], attack: 0.2 }), rush(300, 160, 0.9, 0.9, { attack: 0.3, ...low })],
  gulp: [0.5, 0.2, sing("sine", 140, 62, 0.3, 0.9, { vib: [14, 16] }), rush(500, 200, 0.25, 0.7, low)],
  wind: [0.55, 0.2, rush(300, 620, 2.4, 0.8, { attack: 1.4, q: 1.2 }), rush(560, 260, 2.4, 0.6, { at: 1.6, attack: 0.6, q: 1.2 })],
};

let audio = null, mixer = null, tape = null;
const spoken = new Map(); // wann ein Geräusch zuletzt kam
function playLayers(context, layers, goal, start, pitch = 1) { // baut die Bausteine auf und verbindet sie
  if (tape?.sampleRate !== context.sampleRate) { // zwei Sekunden Rauschen, daraus entsteht fast alles
    tape = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = tape.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const glide = (param, a, b, t, time) => { param.setValueAtTime(a, t); if (a !== b) param.exponentialRampToValueAtTime(b, t + time); };
  for (const { wave, from, to, time, gain, at = 0, attack = 0.004, q = 1, filter = "bandpass", cut, vib, trem } of layers) {
    const t = start + at, end = t + time, volume = context.createGain(), source = wave ? context.createOscillator() : context.createBufferSource(), chain = [source];
    const shake = ([rate, depth], param) => { const wobble = context.createOscillator(), size = context.createGain(); wobble.frequency.value = rate; size.gain.value = depth; wobble.connect(size); size.connect(param); wobble.start(t); wobble.stop(end + 0.03); };
    volume.gain.setValueAtTime(0.0001, t); volume.gain.linearRampToValueAtTime(gain, t + Math.min(attack, time * 0.8)); volume.gain.exponentialRampToValueAtTime(0.0001, end);
    if (wave) { source.type = wave; glide(source.frequency, from * pitch, to * pitch, t, time); if (vib) shake(vib, source.frequency); } else { source.buffer = tape; source.loop = true; }
    if (!wave || cut) { const f = context.createBiquadFilter(); f.type = wave ? "lowpass" : filter; f.Q.value = wave ? 0.7 : q; if (wave) f.frequency.value = cut; else glide(f.frequency, from * pitch, to * pitch, t, time); chain.push(f); }
    if (trem) { const pulse = context.createGain(); pulse.gain.value = 1 - trem[1] / 2; shake([trem[0], trem[1] / 2], pulse.gain); chain.push(pulse); }
    chain.push(volume, goal);
    for (let i = 1; i < chain.length; i++) chain[i - 1].connect(chain[i]);
    if (wave) source.start(t); else source.start(t, Math.random() * 1.9);
    source.stop(end + 0.03);
  }
}
function sound(name, from = null, strength = 1) { // from = { x, y } in der Welt: weit weg ist leiser und kommt von der Seite
  if (!mixer || audio.state !== "running" || !LOUDNESS[settings.ton] || !SOUNDS[name]) return;
  const now = audio.currentTime, [gain, echo, ...layers] = SOUNDS[name];
  if (now - (spoken.get(name) ?? -1) < 0.05) return;
  let loud = gain * strength, side = 0;
  if (from) {
    const dx = from.x - hero.x - 8, far = Math.hypot(dx, from.y - hero.y - 11);
    loud *= Math.max(0, 1 - far / 330) ** 1.3; side = Math.max(-0.85, Math.min(0.85, dx / 110));
    if (loud < 0.012) return;
  }
  spoken.set(name, now);
  const bus = audio.createGain(); let end = bus; bus.gain.value = loud;
  if (side && audio.createStereoPanner) { end = audio.createStereoPanner(); end.pan.value = side; bus.connect(end); }
  end.connect(mixer.dry);
  if (echo) { const send = audio.createGain(); send.gain.value = echo; end.connect(send); send.connect(mixer.hall); }
  playLayers(audio, typeof layers[0] === "function" ? layers[0]() : layers, bus, now + 0.005, ["musicbox", "quiet", "sleep"].includes(name) ? 1 : 1 + (Math.random() - 0.5) * 0.14);
}

// Browser erlauben Ton erst nach der ersten Berührung
function wakeAudio() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context || !LOUDNESS[settings.ton]) return;
  try {
    if (!audio) { audio = new Context({ latencyHint: "interactive" }); mixer = buildMixer(audio); }
    if (audio.state !== "running" && !document.hidden) audio.resume()?.catch?.(() => {});
  } catch { audio = mixer = null; /* ohne Ton weiterspielen */ }
}
for (const type of ["touchend", "pointerup", "click", "keydown"]) addEventListener(type, () => { if (!audio || audio.state !== "running") wakeAudio(); }, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => { if (!audio) return; if (document.hidden) audio.suspend()?.catch?.(() => {}); else audio.resume()?.catch?.(() => {}); });
function buildMixer(context) {
  const node = (kind, set = {}) => { const one = context["create" + kind](); for (const [key, value] of Object.entries(set)) if (one[key]?.setValueAtTime) one[key].value = value; else one[key] = value; return one; };
  const master = node("Gain", { gain: LOUDNESS[settings.ton] }), limit = node("DynamicsCompressor", { threshold: -14, ratio: 6, attack: 0.004, release: 0.2 }), dry = node("Gain", { gain: 0.9 }), hall = node("Gain", { gain: 1 }), room = node("Convolver"), wet = node("Gain", { gain: 0.85 });
  const length = Math.floor(context.sampleRate * 2.4), space = context.createBuffer(2, length, context.sampleRate); // Hall wie zwischen hohen Bäumen
  for (let c = 0; c < 2; c++) { const data = space.getChannelData(c); let soft = 0; for (let i = 0; i < length; i++) { soft += ((Math.random() * 2 - 1) - soft) * (0.55 - 0.4 * i / length); data[i] = soft * (1 - i / length) ** 3.2; } }
  room.buffer = space;
  dry.connect(limit); hall.connect(room); room.connect(wet); wet.connect(limit); limit.connect(master); master.connect(context.destination);
  // Dauerklänge: tiefes Dröhnen, Unbehagen, Wind, Regen, Regen auf dem Dach
  const noiseLoop = node("BufferSource", { loop: true }); playLayers(context, [], dry, 0); noiseLoop.buffer = tape;
  const bed = (sources, ...chain) => { const volume = node("Gain", { gain: 0 }); chain.push(volume); for (const one of sources) one.connect(chain[0]); for (let i = 1; i < chain.length; i++) chain[i - 1].connect(chain[i]); volume.connect(limit); return volume.gain; };
  const osc = (type, frequency) => { const one = node("Oscillator", { type, frequency }); one.start(); return one; };
  const deep = [osc("sawtooth", 55), osc("sawtooth", 55.35)], sour = [osc("triangle", 116.5), osc("triangle", 123.5), osc("sine", 174.6)], breeze = node("BiquadFilter", { type: "bandpass", frequency: 360, Q: 0.8 });
  noiseLoop.start();
  return { master, dry, hall, deep, sour, breeze, drone: bed(deep, node("BiquadFilter", { type: "lowpass", frequency: 260, Q: 0.6 })), fear: bed(sour, node("BiquadFilter", { type: "lowpass", frequency: 420, Q: 0.6 })), wind: bed([noiseLoop], breeze),
    rain: bed([noiseLoop], node("BiquadFilter", { type: "highpass", frequency: 1500 }), node("BiquadFilter", { type: "lowpass", frequency: 6800 })), roof: bed([noiseLoop], node("BiquadFilter", { type: "bandpass", frequency: 480, Q: 0.7 })) };
}

// Jedes Monster klingt anders. Oft hört man es, bevor man es sieht.
const VOICES = { wurzling: ["root", 1.5], moosling: ["thud", 0.8], verlorener: ["breath", 1.3], aaskraehe: ["crow", 1.4], nebelfrau: ["ghost", 1.4], genaehter: ["scratch", 1.3], egelbrut: ["gulp", 1.3], maskentraeger: ["giggle", 1.3], astlaeufer: ["creak", 1.3], horcher: ["klick", 1.6], altesich: ["whisper", 1.5], ertrunkener: ["gulp", 1.6], eingewachsene: ["sob", 1.5], zaehler: ["mumble", 1.6], blutender: ["heartbeat", 1.8], erster: ["whisper", 1.8] };
const foeVoice = (foe, strength = 1) => { const [name, loud] = VOICES[foe.type] ?? ["growl", 1]; sound(name, foe, loud * strength); };

// Stimmung: Dauerklänge folgen Wind, Regen und Angst. Dazwischen ruft etwas im Wald oder es klingen ein paar Töne.
const ROOTS = [55, 49, 46.2, 41.2], MOLL = [0, 3, 5, 7, 8, 12, 15];
let nextCall = 900, nextTune = 600, nextVoice = 0, tune = [];
function stepSound(x, y) {
  const { floor, ground, land } = tileAt(x, y);
  return floor || ground === "boards" || ground === "logs" || ground === "logs2" ? "stepWood" : land?.look.step && !["path", "gravel", "ice"].includes(ground) && !(land.kind === "moor" && ground !== "mire") ? land.look.step : ground === "flags" ? "stepStone" : ground === "gravel" ? "stepGravel" : ground === "grass" ? "stepGrass" : "stepPath";
}
function updateKlang() {
  if (!mixer || audio.state !== "running") return;
  if (hero.moving && hero.walk % 16 === 8 && !vitals.dead) { const [x, y] = feet(); sound(stepSound(Math.floor(x / TILE), Math.floor(y / TILE)), null, 0.85 + Math.random() * 0.3); }
  if (clock % 5 === 0 && Math.random() < 0.3) { const fire = lights.find(([kind, x, y]) => /^(torch|fire|heldTorch)/.test(kind) && heroFrom({ x, y }) < 110); if (fire) sound("crackle", { x: fire[1], y: fire[2] }, 0.6 + Math.random()); }
  if (tune.length && clock >= tune[0][0]) { const [, from, loud] = tune.shift(), bus = audio.createGain(); bus.gain.value = loud; bus.connect(mixer.hall); playLayers(audio, bell(from, 2.6, 0.5), bus, audio.currentTime + 0.01); }
  if (clock % 20) return;
  const now = audio.currentTime, zone = zoneAt(depth(hero.x / TILE, hero.y / TILE)), wind = gustAt(hero.x), deep = !!heroRoom?.cave, inside = deep ? 0.22 : heroRoom ? 0.4 : 1, fear = dread(), rain = deep ? 0 : rainNow(), set = (param, value, time = 0.7) => param.setTargetAtTime(value, now, time);
  set(mixer.drone, 0.075 + fear * 0.05); set(mixer.fear, fear * fear * 0.1); set(mixer.wind, (0.05 + wind * 0.3 + rain * 0.08) * inside); set(mixer.breeze.frequency, 330 + wind * 420 + Math.sin(clock / 400) * 60); set(mixer.rain, rain * (heroRoom ? 0.02 : 0.085)); set(mixer.roof, heroRoom ? rain * 0.22 : 0);
  mixer.deep.forEach((one, i) => set(one.frequency, ROOTS[zone] * (i ? 1.0065 : 1), 2)); mixer.sour.forEach((one, i) => set(one.frequency, ROOTS[zone] * [2.12, 2.245, 3.18][i], 2));
  if (clock >= nextVoice) { nextVoice = clock + 60 * (3 + Math.random() * 6); const near = foes.filter(foe => !foe.gone && !["still", "sleep", "rise"].includes(foe.state) && heroFrom(foe) < 240); if (near.length) foeVoice(near[Math.floor(Math.random() * near.length)], 0.9); }
  if (clock >= nextCall) { // Tiere und Geräusche irgendwo da draußen
    nextCall = clock + 60 * (deep ? 2 + Math.random() * 7 : 9 + Math.random() * 24);
    const angle = Math.random() * 6.28, far = 90 + Math.random() * 130, name = pickWeighted(deep ? [["drip", 9], ["creak", 0.5], ["crack", 0.7], ["rumble", 0.5], ["knock", 0.35], ["whisper", fear > 0.3 ? 2 : 0.3]] : [["owl", 3], ["crow", 2.4], ["twig", 3], ["creak", 1.6], ["rumble", rain ? 1 : 0.2], ["howl", 0.35], ["whisper", fear > 0.3 ? 2.4 : 0.2]]);
    if (!vitals.dead) sound(name, { x: hero.x + Math.cos(angle) * far, y: hero.y + Math.sin(angle) * far }, name === "howl" ? 0.8 : name === "knock" ? 0.7 : 1.3);
  }
  if (clock >= nextTune && !wakeful() && !siege) { // drei bis sechs einsame Töne
    nextTune = clock + 60 * (16 + Math.random() * 26);
    let step = Math.floor(Math.random() * 4), at = clock;
    tune = series(3 + Math.floor(Math.random() * 4), () => { step = Math.max(0, Math.min(MOLL.length - 1, step + Math.floor(Math.random() * 5) - 2)); at += 26 + Math.floor(Math.random() * 40); return [[at, ROOTS[zone] * 8 * 2 ** (MOLL[step] / 12), 0.11]]; });
  }
}
