// ANSCHLÜSSE: Spätere Teile des Spiels hängen sich hier ein, ohne dass die älteren Dateien sie kennen müssen.
const STEPS = [];          // läuft in jedem Spielschritt, bekommt die Eingabe
const PACES = [];          // Faktoren für das Tempo der Figur
const GROUND_PAINTERS = [], ROW_PAINTERS = [], OVER_PAINTERS = []; // malen flach am Boden, zwischen den stehenden Dingen (inRow) und über der Dunkelheit
const SKY_PAINTERS = [];   // Wetter: über dem Nebel, aber noch unter der Dunkelheit
const SPECIALS = [], SHIELDS = [], DEATHS = []; // Eigenheiten einzelner Monster: in jedem Schritt, bei einem Treffer, beim Sterben. true = mehr passiert nicht
const BOLT_PAINTERS = {};  // eigene Bilder für Geschosse
const DEEDS = {};          // was man mit Dingen in der Landschaft macht: { act(x, y, tile), icon, minor, gone }
const WORLD_MARKS = [], WAYS = [], ROOMS_FAR = [], SEARCHED = []; // Zeichen auf der Karte, Türen und Treppen, ferne Räume, etwas wurde durchsucht
const NEARBY = [];         // was man noch anfassen kann: ohne Angaben vor der Figur, mit (x, y) unter dem Finger. Gibt ein Ziel zurück oder null
const nearbyThing = (x, y) => { for (const run of NEARBY) { const found = run(x, y); if (found) return found; } return null; };
const TALL = new Set();    // hohe Gewächse, die durchsichtig werden, wenn die Figur dahinter steht
const MEMORY = {};         // was in den Spielstand gehört
const remember = (id, write, read) => { MEMORY[id] = { write, read }; }; // read(undefined) heißt: neue Welt oder alter Spielstand
