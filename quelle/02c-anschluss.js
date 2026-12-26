// ANSCHLÜSSE: Spätere Teile des Spiels hängen sich hier ein, ohne dass die älteren Dateien sie kennen müssen.
const STEPS = [];          // läuft in jedem Spielschritt, bekommt die Eingabe
const PACES = [];          // Faktoren für das Tempo der Figur
const GROUND_PAINTERS = [], ROW_PAINTERS = [], OVER_PAINTERS = []; // malen flach am Boden, zwischen den stehenden Dingen (inRow) und über der Dunkelheit
const MEMORY = {};         // was in den Spielstand gehört
const remember = (id, write, read) => { MEMORY[id] = { write, read }; }; // read(undefined) heißt: neue Welt oder alter Spielstand
