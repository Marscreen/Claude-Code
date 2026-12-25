// ESSEN, MATERIAL VON MONSTERN, RÜSTUNG UND ANDENKEN DER HÜTER
Object.assign(ITEMS, {
  beere: { name: "Dornbeeren", text: "Süß, mit einem Nachgeschmack von Eisen. Macht ein wenig satt.", eat: { hunger: 9 }, art: [
    "................", "................", ".......kk.......", "......kjk.......", "....kkkljkkk....", "...k78kllk78k...", "..k7888kk7888k..", "..k8889kk8889k..",
    "...k99kkkk99k...", "....kkk78kkk....", ".....k7888k.....", ".....k8889k.....", "......k99k......", ".......kk.......", "................", "................"] },
  fleisch: { name: "Dunkles Fleisch", text: "Es zuckt noch. Roh macht es satt, tut aber weh.", eat: { hunger: 16, life: -1 }, art: [
    "................", "................", ".....kkkkkkk....", "...kk7788889k...", "..k7788888899k..", "..k7888e888899k.", ".k788eeee88899k.", ".k788eeee88899k.",
    ".k8888ee888899k.", ".k98888888899k..", "..k9988889999k..", "...kkR99999kk...", ".....kkkkkkk....", "................", "................", "................"] },
  knochen: { name: "Knochen", text: "Zu lang für einen Menschen.", art: [
    "...........kk...", "..........kwwk..", "..........kwwwkk", ".........kwwwwwk", "........kwwwwek.", ".......kwwekkk..", "......kwwek.....", ".....kwwek......",
    "....kwwek.......", "..kkwwek........", ".kwwwwek........", ".kwwwwwk........", "..kkwwwk........", "....kwek........", ".....kk.........", "................"] },
  fetzen: { name: "Fetzen", text: "Ein Stück von dem, was sie anhatten.", art: [
    "................", "................", "..kkkkkkkkkkk...", "..keeeEeeeeEk...", "..keEeeeeEeek...", "..keeeeEeeeEk...", "..kEeeeeeeeEk...", "..keeeEeekeEk...",
    "..keEeeek.kEk...", "..keeeeeekkEk...", "..kEeEeeeeeEk...", "..kekeekeekEk...", "..kk.kk.kk.kk...", "................", "................", "................"] },
  verband: { name: "Verband", text: "Heilt vier Herzen, wenn du kurz in Ruhe gelassen wirst.", eat: { heal: 8 }, art: [
    "................", "................", "....kkkkkkk.....", "...kwwwwwwwk....", "..kwekkkkeewk...", "..kwkwwwwkeek...", "..kwkw88wkeek...", "..kwk8888keek...",
    "..kwkw88wkeekkk.", "..kwkwwwwkeewwwk", "..kwekkkkeewwewk", "...kwweeeewwwkk.", "....kkkkkkkkk...", "................", "................", "................"] },
  samen: { name: "Unruhiger Same", text: "Er dreht sich in deiner Hand immer nach Norden. Du kannst ihn einpflanzen.", art: [
    "................", "................", "................", ".......kk.......", "......kjlk......", ".....kkllk......", "....ktkkkkk.....", "...kttttTTTk....",
    "...ktttTTTUk....", "...kttkkTTUk....", "...ktkzgkTUk....", "...ktTkkTTUk....", "....kTTTUUk.....", ".....kkkkk......", "................", "................"] },
  funke: { name: "Lebensfunke", text: "", touch: () => healHero(2), art: iconOf([".kk.kk.", "k77k88k", "k78888k", "k88888k", ".k888k.", "..k8k..", "...k..."]) },
  hueterherz: { name: "Hüterherz", text: "", touch: () => newHeart(), art: [
    "................", "...kkk...kkk....", "..kgggk.k888k...", ".kg777gk88888k..", ".kg77788888889k.", ".kg77888888889k.", ".kg78888888899k.", ".kg88888888899k.",
    "..kg888888899k..", "...kg8888899k...", "....kg88899k....", ".....kg899k.....", "......kg9k......", ".......kk.......", "................", "................"] },
});

// Rüstung: Helm, Panzer und Stiefel aus jedem Erz. armor = Anteil des Schadens, den sie abhält
const ARMOR_ART = {
  head: ["................", ".....kkkkkk.....", "....kMMcccCk....", "...kMMcccccCk...", "...kMccccccCk...", "..kMcccccccCCk..", "..kcccccccccCk..", "..kpppppppppCk..",
    "..kckkkckkkkCk..", "..kckkkckkkkCk..", "..kcccccccccCk..", "..kcCkcCkcCCCk..", "...kCkcCkcCCk...", "....kkkkkkkk....", "................", "................"],
  chest: ["................", "..kkkk....kkkk..", ".kMcck....kcCCk.", ".kcccckkkkccCCk.", ".kcccMcccccCCCk.", ".kkccccccccCCkk.", "...kMcccccCCk...", "...kcccMccCCk...",
    "...kcccMccCCk...", "...kpcccccCpk...", "...kcppppppCk...", "...kccccccCCk...", "...kcCcCcCCCk...", "....kkkkkkkk....", "................", "................"],
  feet: ["................", "................", "..kkkkk.kkkkk...", "..kMcCk.kMcCk...", "..kccCk.kccCk...", "..kppCk.kppCk...", "..kccCk.kccCk...", "..kccCk.kccCk...",
    "..kccCkkkccCkk..", "..kcccCCkcccCCk.", "..kMcccCkMcccCk.", "..kpppppkpppppk.", "...kkkkk.kkkkk..", "................", "................", "................"],
};
const ARMOR = { // je Erz: Namen für Kopf, Brust, Füße und wie viel das ganze Stück abhält
  mooskupfer: { names: ["Moosschädel", "Mooskorsett", "Moostreter"], share: 0.16 },
  greyeisen: { names: ["Greyhaube", "Greykorsett", "Greytreter"], share: 0.3 },
  blutstein: { names: ["Dornenhaube", "Blutkorsett", "Bluttreter"], share: 0.44 },
  aurit: { names: ["Seelenkrone", "Seelenkorsett", "Seelentreter"], share: 0.58 },
};
const WEAR = { head: "Kopf", chest: "Brust", feet: "Füße" }, WEAR_SHARE = { head: 0.3, chest: 0.45, feet: 0.25 };
const armorId = (place, ore) => ({ head: "helm", chest: "panzer", feet: "stiefel" })[place] + ore;
Object.entries(ARMOR).forEach(([ore, { names, share }], level) => Object.keys(WEAR).forEach((place, i) => {
  ITEMS[armorId(place, ore)] = { name: names[i], wear: place, ore, armor: share * WEAR_SHARE[place], stack: 1, art: ARMOR_ART[place], tones: TONES[ore],
    text: `Rüstung für ${place === "feet" ? "die Füße" : place === "head" ? "den Kopf" : "die Brust"}. Hält ${Math.round(share * WEAR_SHARE[place] * 100)} % vom Schaden ab.` };
}));

// Andenken: was die acht Hüter hinterlassen, in der Reihenfolge von RUIN_KINDS
function trophyArt(n) {
  const p = new Painter(16, 16, n + 50);
  if (n === 0) { ball2(p, 8, 8, 5, 5, ["t", "T", "U"]); p.line(4, 5, 2, 2, "T"); p.line(11, 4, 13, 1, "T"); p.line(5, 12, 3, 14, "U"); p.line(11, 12, 13, 14, "U"); p.rect(6, 6, 4, 4, "8"); p.put(7, 7, "7"); p.put(12, 2, "j"); p.put(13, 2, "l"); p.put(2, 3, "j"); }
  if (n === 1) { p.rect(2, 8, 12, 5, (x, y) => y === 0 ? "J" : (x + y) % 5 ? x < 7 ? "q" : "Q" : "W"); for (const x of [2, 6, 10, 13]) p.rect(x, 4, x === 13 ? 1 : 3, 4, i => i ? "Q" : "J"); p.rect(3, 9, 3, 2, "l"); p.rect(9, 11, 4, 1, "m"); p.rect(7, 9, 2, 2, "j"); }
  if (n === 2) { p.rect(4, 2, 8, 2, "t"); p.rect(4, 11, 8, 2, "T"); p.rect(5, 4, 6, 7, (x, y) => y % 2 ? "X" : "3"); p.line(11, 6, 14, 9, "3"); p.line(14, 9, 13, 14, "3"); p.line(2, 14, 13, 14, "J"); p.put(13, 13, "w"); }
  if (n === 3) { p.frame(2, 2, 6, 6, "1"); p.frame(3, 3, 4, 4, "2"); p.line(7, 7, 13, 13, "2"); p.line(8, 7, 14, 13, "3"); p.line(11, 13, 13, 11, "2"); p.line(9, 11, 11, 9, "2"); p.put(3, 2, "w"); }
  if (n === 4) { p.line(8, 1, 8, 8, "J"); p.line(9, 1, 9, 8, "Q"); for (let a = -0.2; a < 3.5; a += 0.1) { p.put(6 + Math.cos(a) * 3.6, 9 + Math.sin(a) * 4, "J"); p.put(6 + Math.cos(a) * 4.5, 9 + Math.sin(a) * 5, "Q"); } p.put(2, 7, "w"); p.put(2, 8, "8"); p.put(3, 10, "8"); p.put(3, 11, "9"); }
  if (n === 5) for (let a = 0; a < 6.28; a += 0.12) { p.put(8 + Math.cos(a) * 5, 8 + Math.sin(a) * 4.6, a % 1 < 0.5 ? "9" : "x"); p.put(8 + Math.cos(a) * 4.2, 8 + Math.sin(a) * 3.8, "8"); if (Math.floor(a * 8.3) % 6 === 0) p.put(8 + Math.cos(a) * 6.6, 8 + Math.sin(a) * 6.2, "7"); }
  if (n === 6) { ball2(p, 8, 9, 4, 5, ["g", "G", "f"]); p.line(8, 3, 10, 1, "l"); p.put(11, 1, "j"); p.line(6, 6, 6, 11, "w"); p.put(9, 9, "k"); p.put(10, 9, "k"); }
  if (n === 7) { p.poly([[3, 3], [9, 1], [14, 6], [11, 9], [12, 14], [6, 13], [2, 9]], (x, y) => x + y < 11 ? "g" : x + y > 19 ? "f" : "G"); p.rect(6, 6, 3, 2, "k"); p.put(7, 6, "w"); p.line(8, 9, 7, 12, "9"); }
  return p.outline().rows;
}
function ball2(p, cx, cy, rx, ry, tones) { p.poly(Array.from({ length: 12 }, (_, i) => [cx + Math.cos(i * 0.5236) * rx + 0.5, cy + Math.sin(i * 0.5236) * ry + 0.5]), (x, y) => (x - cx) * 0.6 + (y - cy) * 0.8 < -1.6 ? tones[0] : (x - cx) * 0.6 + (y - cy) * 0.8 < 1.6 ? tones[1] : tones[2]); }
const TROPHIES = [
  ["wurzelherz", "Wurzelherz", "Es schlägt. Langsamer als deins, aber im gleichen Takt."], ["mooskrone", "Mooskrone", "Zu schwer für einen lebenden Kopf."],
  ["stummerfaden", "Stummer Faden", "Damit war ihr Mund zugenäht. Er lässt sich nicht zerreißen."], ["greyschluessel", "Greyer Schlüssel", "Er passt in kein Schloss, das du kennst."],
  ["fleischhaken", "Haken des Schlächters", "Egal wie oft du ihn abwischst, er wird nicht sauber."], ["dornenkranz", "Dornenkranz", "Er blüht, wenn du blutest."],
  ["goldsame", "Goldener Same", "Daraus wächst ein Baum. Oder jemand, den du kanntest."], ["sonnenscherbe", "Sonnenscherbe", "Das eine Auge sieht dich noch an."],
].map(([id, name, text], n) => { ITEMS[id] = { name, text: text + " Der Ritualaltar will so etwas haben.", art: trophyArt(n) }; return id; });
Object.assign(ITEMS.mushroom, { eat: { hunger: 8, life: -1 }, text: "Er leuchtet schwach. Besser nicht roh essen." });
ITEMS.mooskupferbarren.text = "Für Eldspalter, Grubenzahn, Moosklaue und Moosrüstung."; ITEMS.greyeisenbarren.text = "Für Rotreißer, Greydorn, Greybiss und Greyrüstung.";
ITEMS.blutsteinbarren.text = "Für den Ritualaltar und alles, was dort aus Blutstein entsteht."; ITEMS.auritbarren.text = "Für Waffen, Werkzeug und Rüstung aus Aurit.";

ICONS.guard = ["................", "..kkkkkkkkkkkk..", ".kJJJJJkkQQQQQk.", ".kJqqqqzZQQQQWk.", ".kJqqqqzZQQQQWk.", ".kJqzzzzZZZZQWk.", ".kJqzzzzZZZZQWk.", ".kJqqqqzZQQQQWk.",
  ".kJqqqqzZQQQQWk.", "..kqqqqzZQQQWk..", "..kqqqqzZQQQWk..", "...kqqqzZQQWk...", "....kqqzZQWk....", ".....kkzZkk.....", ".......kk.......", "................"];
ICONS.faust = ["................", "................", "....kkkkkkkk....", "...ksskssksSk...", "..kssksskssSSk..", "..kssksskssSSk..", ".kkkkkkkkksSSk..", ".kssssssskSSSk..",
  ".kssssssskSSSk..", "..kkkkkkksSSSk..", "...kssssssSSk...", "....kssssSSk....", "....krrrrRRk....", "....krrrrRRk....", ".....kkkkkk.....", "................"];
