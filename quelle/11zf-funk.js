// FUNKGERÄT: ein Kasten für zu Hause. Ab und zu piept er. Wer dasselbe mit der Schwerttaste zurückmorst, erfährt, wo etwas liegt:
// eine Kiste am Fallschirm, die Klappe zu einem alten Funkposten, oder jemand, der nur so tut.
const MORSE = { A: "·–", B: "–···", C: "–·–·", D: "–··", E: "·", F: "··–·", G: "––·", H: "····", I: "··", J: "·–––", K: "–·–", L: "·–··", M: "––", N: "–·", O: "–––", P: "·––·", Q: "––·–", R: "·–·", S: "···", T: "–", U: "··–", V: "···–", W: "·––", X: "–··–", Y: "–·––", Z: "––··" };
const SEND = { "·": 8, "–": 24, gap: 9, letter: 20 }, FUNK_RED = "#c8323f"; // Takte beim Abspielen
const CALL_PLAN = [["abwurf", "TEE"], ["posten", "NOT"], ["falle", "MAMA"], ["posten", "TIEF"], ["abwurf", "BROT"], ["posten", "NASS"], ["abwurf", "WARM"], ["posten", "WACH"], ["falle", "KOMM"], ["posten", "LEER"], ["posten", "HEIM"]]; // danach wird gewürfelt
const MORE_WORDS = { abwurf: ["SALZ", "MEHL", "DOSE", "BROT", "SEIFE", "TEE", "WARM"], falle: ["HILF", "KOMM", "LIEB", "MAMA"] };
const freshRadio = () => ({ next: 0, n: 0, call: null, spots: [] }); let radio = freshRadio(), tuned = null, keyer = null, plane = null;

// DIE POSTEN: sechs Löcher im Wald, in jedem saß einer am Funk
const STATIONS = [
  { name: "Posten Kiefer", answer: ["HIER POSTEN KIEFER. ENDLICH.", "KLAPPE LIEGT UNTERM MOOS. RIEGEL KLEMMT, ZWEIMAL TRETEN."], man: 0, title: "Dienstbuch, W. Ohle", log: ["Tag 1. Dienst angetreten. Kaffee ist da, Zucker nicht. Posten Null will jede Stunde das Wetter.", "Tag 40. Wetter wie gestern.", "Tag 212. Wetter wie gestern. Hab gefragt, ob überhaupt noch einer mitschreibt. Antwort: ja.", "Tag 213. Mir fällt ein, dass Posten Null seit Ostern unbesetzt ist."] },
  { name: "Posten Fuchs", answer: ["POSTEN FUCHS. SIND ZU ZWEIT.", "KOLLEGE HERBERT REDET NICHT VIEL. BITTE LEISE KOMMEN, ER HAT FRUEHSCHICHT."], man: 3, title: "Dienstbuch Fuchs", log: ["Ablösung kommt Montag, heißt es.", "Montag. Keine Ablösung. Hab mir aus dem Strohsack einen Kollegen gebaut, damit es nicht so still ist. Er heißt Herbert.", "Herbert hat heute die Frühschicht gemacht. Ganz ordentlich. Er drückt nur ein bisschen fest auf die Taste.", "Geh jetzt mal hoch und such die Ablösung selber. Herbert passt solange auf."] },
  { name: "Posten Dachs", answer: ["POSTEN DACHS. DU SCHON WIEDER.", "WEG KENNST DU JA."], man: 1, title: "Ein Heft in deiner Schrift", log: ["Klappe stand offen, da bin ich rein. Eine Nacht, dachte ich. Sind jetzt elf.", "Der Kasten antwortet in meinem Tempo. Beim D mach ich immer eine zu lange Pause. Er auch.", "Oben war es laut heute Nacht. Ich bleib noch bis morgen, sicher ist sicher.", "Hab eben zurückgeblättert. Der Satz mit dem Bleiben steht da schon neunmal."] },
  { name: "Posten Eule", answer: ["POSTEN EULE. ALLES RUHIG.", "MOMENT. ES HAT GEKLOPFT."], man: 5, title: "Dienstbuch Eule", log: ["Vier Uhr zehn. Klopfen an der Klappe. Mach nicht auf.", "Vier Uhr dreißig. Klopfen. Sagt, er ist die Ablösung. Ich hab gar keine bestellt.", "Fünf Uhr. Er kennt meinen Spitznamen.", "Bin gleich zurück. Kaffee nicht wegschütten."] },
  { name: "Posten Hirsch", answer: ["POSTEN HIRSCH. HIER WAECHST WAS.", "BRING EINE SAEGE MIT. ODER EIN SCHWERT."], man: 0, title: "Dienstbuch Hirsch", log: ["Eine Wurzel kommt durch die Wand. Abgesägt.", "Sind jetzt drei. Abgesägt. Die eine hatte das Dienstbuch umgeblättert.", "Sie haben die Taste gefunden. Es klopft jetzt die ganze Nacht. Ist sogar richtig buchstabiert.", "Meine Füße sind eingeschlafen. Aufstehen geht irgendwie nicht."] },
  { name: "Posten Null", answer: ["POSTEN NULL. WER IST DA.", "DIESE HANDSCHRIFT KENN ICH DOCH. KOMM REIN, IST OFFEN."], man: 2, title: "Dienstbuch, Posten Null", log: ["Jeden Abend um sieben geb ich dasselbe durch: BLEIB ZU HAUSE. Ob es einer hört, weiß ich nicht.", "E. war heute mit unten und durfte mal drücken. Sechs Jahre alt und schon flotter als der Ohle.", "Hab gesagt, ich geh nur kurz in den Wald und bin zum Essen wieder da.", "Eben kam HEIM rein, mit der langen Pause zwischen E und I. So morst nur einer. Ich lass dir die Pistole da und mach den Kasten aus. Papa"] },
];
const BUNKER_ROOMS = [ // zwei Grundrisse und einer für den Vater
  ["##########", "#^W<^^^G^#", "#b..T<..s#", "#....P...#", "#k.......#", "#........#", "#o.....C.#", "####@#####"],
  ["#########", "#^^^W<G^#", "#sT<...b#", "#..P....#", "#.......#", "#C.....k#", "#o....kQ#", "###@#####"],
  ["###########", "#^^W<^^GW<#", "#b...T<..s#", "#y....P...#", "#.........#", "#k.......C#", "#.........#", "#####@#####"],
];
for (const rows of BUNKER_ROOMS) for (const row of rows) if (row.length !== rows[0].length) throw new Error("Schiefer Posten");
const BUNKER_ROW = 7, BUNKER_FROM = 14400, bunkers = new Map();
function bunkerAt(cx, cy) {
  if (cy !== BUNKER_ROW || cx < BUNKER_FROM || cx >= BUNKER_FROM + STATIONS.length) return null; const n = cx - BUNKER_FROM; if (bunkers.has(n)) return bunkers.get(n);
  const spot = radio.spots.find(one => one.kind === "posten" && one.n === n); if (!spot) return null;
  const def = { id: "posten" + n, name: STATIONS[n].name, kind: 11, dark: n === 5 ? 0.7 : 0.95, lit: true, wall: n === 4 ? "erde" : "bretter", ground: n === 4 ? "soil" : "boards", rows: BUNKER_ROOMS[n === 5 ? 2 : n % 2], parts: { W: "funkkarte", T: "funktisch", P: "funkmann", G: "gluehbirne", C: "funkkiste", y: "candles" } };
  const hall = Object.assign(makeHall(def, cx, cy), { id: "posten" + n, hall: 200 + n, level: spot.level, out: [spot.x, spot.y + 1], bunker: spot }); bunkers.set(n, hall); return hall;
}
ROOMS_FAR.push(bunkerAt);
WAYS.push((x, y) => { if (placed.get(x + "," + y)?.id !== "funkluke") return null; const spot = spotAt(x, y); if (!spot) return null; return { solid: true, dir: "up", sound: "creak", to: () => { const { door } = bunkerAt(BUNKER_FROM + spot.n, BUNKER_ROW); return [door[0], door[1] - 1, "up"]; }, then: () => { spot.open = true; } }; });
const spotAt = (x, y) => radio.spots.find(one => one.x === x && one.y === y), spotName = spot => spot.kind === "posten" ? STATIONS[spot.n].name : spot.kind === "abwurf" ? "Kiste am Fallschirm" : `Funkspruch ${spot.word}`;
const SPOT_THING = { posten: "funkluke", abwurf: "abwurf", falle: "koeder" };
function layOut(spot) { placed.set(spot.x + "," + spot.y, { id: SPOT_THING[spot.kind], fixed: true }); refreshTile(spot.x, spot.y); }

for (let i = 0; i < 2; i++) { later(PROPS, "funkgeraet" + i, () => toImage(paintRadio(i), { colors: RUIN_TONES })); later(PROPS, "funkluke" + i, () => toImage(paintHatch(i), { colors: RUIN_TONES })); later(PROPS, "abwurf" + i, () => toImage(paintDrop(i), { colors: RUIN_TONES })); }
later(PROPS, "funkgeraet", () => toImage(paintRadio(0), { colors: RUIN_TONES })); later(PROPS, "funkluke", () => toImage(paintHatch(0), { colors: RUIN_TONES })); later(PROPS, "abwurf", () => toImage(paintDrop(0), { colors: RUIN_TONES })); later(PROPS, "koeder", () => toImage(paintBait(), { colors: RUIN_TONES }));
Object.assign(LIGHTS, { funk: makeLight(24, [0, 0, 0], 0.6), funkGlow: makeLight(24, [255, 60, 40], 0.15), birne: makeLight(104, [0, 0, 0], 0.94), birneGlow: makeLight(104, [255, 190, 100], 0.12), leucht: makeLight(178, [0, 0, 0], 0.96), leuchtGlow: makeLight(178, [255, 90, 60], 0.24) });
const callBlinks = () => !!tuned || !!radio.call && loop(clock >> 4, 3) === 0;
Object.assign(THINGS, {
  funkgeraet: { name: "Funkgerät", text: "Die Antenne war mal eine Harke. Ab und zu piept es.", needs: { eldgreyholz: 4, greyeisenbarren: 3, mooskupferbarren: 2 }, home: true, touch: (x, y) => useRadio(x, y), icon: "funk", fits: (x, y) => y > KEHR_FROM ? "Hier drüben empfängst du nichts, was du hören willst." : true,
    picture(thing, x, y) { const on = callBlinks(); if (on && Math.abs(x * TILE - hero.x) < 200) addLight("funk", x * TILE + 14, y * TILE - 2); return PROPS["funkgeraet" + (on ? 1 : 0)]; } },
  funkluke: { name: "Klappe", text: "", needs: {}, icon: "tuer", touch: (x, y) => { const way = wayAt(x, y); if (way) { wayRest = false; takeWay(way); } }, picture: (thing, x, y) => PROPS["funkluke" + (spotAt(x, y)?.open ? 1 : 0)] },
  abwurf: { name: "Kiste am Fallschirm", text: "", needs: {}, touch: (x, y) => openDrop(x, y), picture: (thing, x, y) => { const spot = spotAt(x, y); if (spot) smokeAt(x * TILE + 26, y * TILE + 2); return PROPS["abwurf" + (spot ? 0 : 1)]; } },
  koeder: { name: "Funkgerät im Wald", text: "", needs: {}, touch: (x, y) => touchBait(x, y), picture: (thing, x, y) => { addLight("funk", x * TILE + 14, y * TILE - 4); return PROPS.koeder; } },
});
buildables.push({ id: "funkgeraet", at: [], needs: THINGS.funkgeraet.needs, build: true, home: true });
icons.funkgeraet = icons.funk;
function smokeAt(x, y) { if (clock % 5 === 0) particles.push({ x: x + (Math.random() - 0.5) * 3, y, z: 2, vx: 0.12 + Math.random() * 0.1, vy: 0, vz: 0.5 + Math.random() * 0.2, fall: -0.002, life: 90, color: clock % 10 ? "#c8323f" : "#8c1f34", size: 2 + clock % 3 }); } // rote Rauchfahne

// EIN SPRUCH KOMMT HEREIN
const radioNear = (reach = 1e9) => nearThing(thing => thing.id === "funkgeraet", reach);
function startCall() {
  const { n } = radio, [kind, word] = CALL_PLAN[n] ?? (roll => [roll, pickOne(MORE_WORDS[roll])])(Math.random() < 0.62 ? "abwurf" : "falle"), total = [...word].reduce((sum, letter) => sum + MORSE[letter].length, 0), stains = [];
  while (stains.length < Math.min(3, Math.floor(n / 3))) { const at = Math.floor(Math.random() * total); if (!stains.includes(at)) stains.push(at); }
  radio.call = { kind, word, stains, until: clock + MINUTE * 5 }; save();
}
function updateRadio() {
  if (tuned) stepTuned(); if (plane && ++plane.t > 130) plane = null; if (flare && ++flare.t > FLARE_TIME) flare = null;
  if (clock % 20) return; updateSpots(); const box = radioNear(); if (!box || box.y > KEHR_FROM) return; const far = Math.hypot(box.x * TILE + 8 - hero.x - 8, box.y * TILE + 8 - hero.y - 11), near = far < 26 * TILE;
  if (!radio.next) { radio.next = clock + 60 * 25; hint("funkgebaut", "Es rauscht. Lass das Gerät ruhig an, irgendwer sendet immer. Wenn es piept, tipp es an.", 5200); }
  if (radio.call && clock > radio.call.until && !tuned) { radio.call = null; radio.next = clock + MINUTE * (2 + Math.random() * 2); if (near) toast("Das Funkgerät hat aufgegeben.", 2000); }
  if (!radio.call && clock > radio.next && near && !vitals.dead && !siege && !wakeful() && !travel && !sleeping) { startCall(); hint("funkruf", "Das Funkgerät piept! Geh hin und tipp es an.", 4600); }
  if (radio.call && !tuned && near && clock % 180 === 0) sound("funkruf", { x: box.x * TILE + 8, y: box.y * TILE }, 1);
}
const STATIC = ["Es rauscht. Ganz hinten redet jemand über Kartoffeln.", "Nur Rauschen. Wenn du den Kopf schief hältst, klingt es wie eine Zugansage.", "Ein Lied, rückwärts. Du kennst den Text trotzdem.", "Jemand atmet. Du sagst Hallo, da legt er auf.", "Der Wetterbericht: dunkel, später dunkel."];
function useRadio(x, y) {
  if (tuned) { if (tuned.mode === "senden") hearCall(); return; }
  if (!radio.call) { sound("funkrauschen"); const wait = radio.next - clock; ask("Funkgerät", [staticLine(pickOne(STATIC)), wait > 0 && wait < MINUTE * 2 ? "Der Zeiger zittert schon. Da kommt gleich was." : null], ["Weghören"], ["Abbauen", () => dismantle({ x, y, key: x + "," + y, thing: placed.get(x + "," + y) })]); return; }
  if (nearFoe(110)) { toast("Erst das Viech, dann der Funk.", 1600); return; }
  tuned = { x, y, typed: "", wrong: 0, shake: 0, good: 0 }; hero.dir = "up"; sword.since = 0; sword.queue = []; sound("klick"); hearCall(); showSword();
  if (radio.call.kind === "falle") cue(70, () => toast("Der Ton ist tiefer als sonst.", 2200));
}
const letters = () => [...radio.call.word], signs = () => letters().map(letter => MORSE[letter]).join("");
function hearCall() { Object.assign(tuned, { mode: "hoeren", t: -24, heard: 0 }); }
function endTuned(text) { tuned = null; keyTone(false); showSword(); if (text) toast(text, 2200); }
function stepTuned() {
  const { x, y } = tuned; if (tuned.shake) tuned.shake--; if (tuned.good) tuned.good--; if (tuned.mode === "fertig") { if (++tuned.t > 70) endTuned(); return; }
  if (!radio.call || vitals.dead) { endTuned(); return; } if (Math.hypot(x * TILE + 8 - hero.x - 8, y * TILE + 8 - hero.y - 11) > 44) { endTuned("Du legst den Kopfhörer weg."); return; } if (nearFoe(70)) { endTuned("Du reißt dir den Kopfhörer runter."); return; }
  if (tuned.mode !== "hoeren") return; const deep = radio.call.kind === "falle", slow = deep ? 1.25 : radio.n ? 1 : 1.2; let at = 0, i = 0;
  tuned.t++; for (const letter of letters()) { for (const sign of MORSE[letter]) { if (tuned.t === Math.round(at * slow)) { sound(deep ? sign === "–" ? "funktieflang" : "funktiefkurz" : sign === "–" ? "funktonlang" : "funktonkurz"); tuned.heard = i + 1; } at += SEND[sign] + SEND.gap; i++; } at += SEND.letter - SEND.gap; }
  if (tuned.t > at * slow) { tuned.mode = "senden"; hint("funken", "Jetzt du! Die Schwerttaste ist deine Morsetaste. Kurz tippen für einen Punkt, halten für einen Strich.", 6000); }
}
function keyTone(on) { // der Ton klingt, solange der Finger auf der Taste liegt
  if (!on) { if (keyer) { const now = audio.currentTime; keyer.level.gain.setTargetAtTime(0, now, 0.012); keyer.wave.stop(now + 0.12); keyer = null; } return; }
  if (keyer || !mixer || audio.state !== "running" || !LOUDNESS[settings.ton]) return; const wave = audio.createOscillator(), level = audio.createGain();
  wave.frequency.value = 640; level.gain.value = 0; level.gain.setTargetAtTime(0.09, audio.currentTime, 0.008); wave.connect(level); level.connect(mixer.dry); wave.start(); keyer = { wave, level };
}
function pressKey(e) { if (tuned.mode === "hoeren" && tuned.t > 0) { tuned.mode = "senden"; } if (tuned.mode !== "senden") return; tuned.since = timeOf(e); keyTone(true); }
function releaseKey(e) {
  keyTone(false); if (!tuned?.since) return; const sign = timeOf(e) - tuned.since < TAP_TIME ? "·" : "–"; tuned.since = 0; if (tuned.mode === "senden" && radio.call) sendSign(sign);
}
function sendSign(sign) {
  const all = signs(), { typed } = tuned; let from = 0; for (const letter of letters()) { if (from + MORSE[letter].length > typed.length) break; from += MORSE[letter].length; } // hier fing der Buchstabe an
  if (all[typed.length] !== sign) { tuned.typed = typed.slice(0, from); tuned.shake = 14; sound("funkfalsch"); if (++tuned.wrong >= 6) { radio.call = null; radio.next = clock + MINUTE * 3; save(); endTuned("Zu oft verhauen. Da hat einer den Stecker gezogen."); } else if (tuned.wrong === 1) toast("Falsch. Den Buchstaben noch mal.", 1800); return; }
  tuned.typed += sign; tuned.good = 8; if (tuned.typed.length === all.length) received();
}
function received() {
  const { kind, word } = radio.call, box = tuned, n = kind === "posten" ? radio.spots.filter(one => one.kind === "posten").length : 0, spot = findSpot(kind, word, n); tuned.mode = "fertig"; tuned.t = 0; tuned.word = word; tuned.stains = []; radio.n++; radio.call = null; radio.next = clock + MINUTE * (6 + Math.random() * 5);
  sound("funkok"); if (spot) { radio.spots.push(spot); layOut(spot); } writeSave(); if (!spot) { toast("Rauschen. Da war wohl keiner mehr.", 2200); return; }
  cue(66, () => { if (tuned === box) endTuned(); tellSpot(spot); });
}
const DROP_WORDS = [["VERSTANDEN. KISTE KOMMT.", "BITTE DEN SCHIRM ZURUECKSCHICKEN, WIR HABEN NUR DIE ZWEI."], ["ACH, DA LEBT JA NOCH EINER.", "VERPFLEGUNG NACH LISTE. DIE ERBSEN SIND WIEDER NICHT DABEI."], ["KISTE IST RAUS. BITTE QUITTIEREN.", "LETZTES MAL HAT EIN BAER QUITTIERT."]];
const TRAP_WORDS = [["JA. HIER. KOMM HER.", "BRING WAS ZU ESSEN MIT. ICH BIN GANZ ALLEIN, EHRENWORT."], ["ICH BIN ES DOCH.", "NICHT ERSCHRECKEN, ICH SEH ANDERS AUS ALS FRUEHER."], ["SETZ DICH EINFACH ZU MIR.", "HIER IST SCHON FUER DICH GEDECKT."]];
function tellSpot(spot) {
  const box = radioNear(), [ox, oy] = box ? box.x > FAR ? outsideOf(box.x, box.y) : [box.x, box.y] : [Math.floor(hero.x / TILE), Math.floor(hero.y / TILE)], way = directionOf(spot.x - ox, spot.y - oy), steps = Math.round(Math.hypot(spot.x - ox, spot.y - oy) / 10) * 10;
  sound("page"); if (spot.kind === "abwurf") { plane = { t: 0 }; sound("flieger"); }
  const more = { abwurf: `Über den Bäumen brummt etwas und wird leiser. Es geht nach ${way}.`, posten: `Dazu eine Peilung: ${way}, ungefähr ${steps} Schritte.`, falle: `Die Nadel zeigt nach ${way}, ungefähr ${steps} Schritte. Sie zittert.` }[spot.kind];
  ask("Antwort", [paper(spot.kind === "posten" ? STATIONS[spot.n].answer : spot.words), element("p", more)], ["Hingehen", () => { story.track = { x: spot.x + 0.5, y: spot.y + 0.5, name: spotName(spot) }; save(); }], ["Später"]);
}
function findSpot(kind, word, n) { // freier Platz im Wald. Je öfter du antwortest, desto weiter weg
  const box = radioNear(), [ox, oy] = !box ? [Math.floor(hero.x / TILE), Math.floor(hero.y / TILE)] : box.x > FAR ? outsideOf(box.x, box.y) : [box.x, box.y], from = Math.min(230, 34 + radio.n * 13);
  for (let i = 0; i < 260; i++) {
    const far = from + Math.random() * 26 + i * 0.25, angle = Math.random() * Math.PI * 2, x = Math.round(ox + Math.cos(angle) * far), y = Math.round(oy + Math.sin(angle) * far); if (y > KEHR_FROM || x > FAR || landAt(x, y, 5) || ruinAt(x, y, 7) || giantAt(x, y)) continue;
    let free = true; for (let j = 0; j < 3 && free; j++) for (let k = -1; k <= 1; k++) if (isSolid(x + k, y + j) || ["water", "mire"].includes(tileAt(x + k, y + j).ground) || placed.has(x + k + "," + (y + j))) { free = false; break; }
    if (free) return { kind, word, n, x, y, level: Math.max(zoneAt(depth(x, y)), Math.min(3, Math.floor(radio.n / 4))), words: kind === "abwurf" ? pickOne(DROP_WORDS) : kind === "falle" ? pickOne(TRAP_WORDS) : null };
  }
  return null;
}

// VOR ORT
LOOT.abwurf = { rolls: 6, items: [["barren", 2, 5, 4], ["verband", 2, 4, 4], ["knallschaedel", 1, 3, 3], ["knochenpfeil", 6, 12, 3], ["tee", 1, 2, 3], ["kuchen", 1, 2, 2], ["eintopf", 1, 2, 2], ["zahn", 5, 11, 4], ["fackel", 3, 6, 2], ["kohle", 3, 7, 2], ["kristall", 1, 2, 1.6], ["herzsplitter", 1, 1, 0.5]] };
LOOT.funkkiste = { rolls: 7, items: [["barren", 3, 6, 5], ["verband", 2, 4, 3], ["knallschaedel", 2, 4, 2], ["brandpfeil", 4, 9, 2], ["zahn", 7, 15, 4], ["kristall", 1, 2, 2.4], ["erz", 3, 7, 2], ["funke", 1, 2, 1.6], ["perle", 1, 1, 0.6]] };
const spillLoot = (table, level, x, y) => { for (const [id, count] of rollLoot(table, level)) dropItem(id, count, x * TILE + 8, y * TILE + 20, { vx: (Math.random() - 0.5) * 1.4, vy: 0.4 }); };
const forgetSpot = spot => { radio.spots = radio.spots.filter(one => one !== spot); if (story.track?.x === spot.x + 0.5 && story.track.y === spot.y + 0.5) story.track = "story"; save(); };
function hunters(level, count, from = 90, to = 150) { for (let n = 0; n < count; n++) { const spot = closeSpot(from, to); if (spot) spawnFoe(pickWeighted(WILD_FOES[level]), ...spot, { level, hunt: true }).alert = clock; } }
function openDrop(x, y) {
  const spot = spotAt(x, y); if (!spot) { toast("Leer bis auf die Holzwolle. Und eine Quittung.", 2000); return; }
  forgetSpot(spot); sound("chest"); sound("break", { x: x * TILE, y: y * TILE }, 0.7); burst(x * TILE + 12, y * TILE + 4, 8, ["#c8a070", "#8c6844"], 14, 1.2); spillLoot("abwurf", spot.level, x, y); if (spot.word === "TEE") dropItem("tee", 2, x * TILE + 8, y * TILE + 20, { vy: 0.5 });
  cue(40, () => { if (inside) return; hunters(spot.level, 2 + Math.floor(Math.random() * 2)); sound("rise"); announce("So ein Schirm ist weit zu sehen. Du bekommst Gesellschaft.", 3000, { now: true }); });
}
function updateSpots() { // Köder: wer nah genug ist, sitzt drin
  if (inside || vitals.dead) return; const [hx, hy] = feet(); for (const spot of radio.spots) { if (spot.kind !== "falle") continue; const x = spot.x * TILE + 8, y = spot.y * TILE + 8, far = Math.hypot(x - hx, y - hy);
    if (!spot.sprung && far < 220 && clock % 100 === 0) sound(clock % 200 ? "funktieflang" : "funktiefkurz", { x, y }, 0.8);
    if (!spot.sprung && far < 62) { spot.sprung = true; const at = closeSpot(70, 120) ?? [x, y - 20], pack = startPack(Math.max(1, spot.level), at, { hunt: true }); spot.pack = true; sound("funkrauschen"); sound("cast", { x, y }, 1.2); shakeScreen(6); shockMind(6); announce("Das Kabel führt ins Nichts. Hinter dir macht jemand dein Piepen nach.", 3400, { now: true }); save(); baitPack = pack; }
  }
}
let baitPack = null;
function touchBait(x, y) {
  const spot = spotAt(x, y); if (!spot) { toast("Es piept noch. Frag nicht, womit.", 1800); return; }
  if (!spot.sprung) { spot.sprung = true; baitPack = startPack(Math.max(1, spot.level), closeSpot(60, 110) ?? [x * TILE + 8, y * TILE - 20], { hunt: true }); sound("cast"); return; }
  if (baitPack && baitPack.members.some(foe => !foe.gone) && foes.some(foe => baitPack.members.includes(foe))) { toast("Erst die, die dich eingeladen haben.", 1800); return; }
  forgetSpot(spot); sound("chest"); toast("Unterm Stumpf liegt, was sie den anderen abgenommen haben.", 2800); spillLoot("abwurf", spot.level, x, y); spillLoot("funkkiste", spot.level, x, y); burst(x * TILE + 8, y * TILE + 4, 8, ["#ffd866", "#e89838"], 12, 1);
}

// UNTER DER KLAPPE
const stationHere = () => inside?.bunker ? STATIONS[inside.bunker.n] : null;
Object.assign(RUIN_PARTS, {
  funktisch: piece("funktisch", { frames: 2, pace: 22, wide: 2, light: "funk", act: () => readLog(), icon: "book" }), funkkarte: piece("funkkarte", { wide: 2, lift: 7, act: () => studyMap() }),
  funkmann: piece("funkmann", { pick: () => { const n = inside?.bunker?.n; return n === 1 && inside.bunker.turned ? 4 : STATIONS[n]?.man ?? 0; }, act: () => greetMan() }), gluehbirne: piece("gluehbirne", { frames: 4, pace: 9, lift: 18, light: () => blackout > clock ? null : "birne", solid: true }),
  funkkiste: piece("funkkiste", { pick: () => inside?.bunker?.done ? 1 : 0, act: (x, y) => openField(x, y) }),
});
const MAN_WORDS = [["Er hat die Hand noch auf der Taste. Die Taste ist warm."], ["Herbert. Der Strohsack hat eine Brille auf und eine Dienstmarke dran."], ["Deine Jacke, dein Schal, deine Mütze. Nur der drin ist schon länger fertig."], ["Der Stuhl ist noch warm. Und der Kaffee dampft."], ["Durch die Stiefel wachsen Wurzeln bis in den Boden. Die Kopfhörer auch."], ["Er sitzt da wie früher in der Küche. Auf dem Tisch steht ein zweiter Becher, und da ist dein Name drauf."]];
function greetMan() { const { bunker } = inside; toast(bunker.n === 1 && bunker.turned ? "Er hat vorhin andersrum gesessen." : MAN_WORDS[bunker.n][0], 3000); if (bunker.n === 5) calmMind(4); }
function readLog() {
  const { bunker } = inside, { title, log } = stationHere(), first = !bunker.read; bunker.read = true; sound("page"); ask(title, paper(log), ["Zuklappen", () => { if (!first) return; save(); afterLog(bunker.n); }]);
}
function afterLog(n) {
  if (n === 0) { cue(30, () => { if (!inside?.bunker) return; morse("·–––·–", hero, "funktonkurz", 0.8); toast("Die Taste bewegt sich. Er sitzt still, die Hand liegt nur drauf.", 3000); shockMind(4); }); }
  if (n === 2) { shockMind(5); toast("Beim D machst du wirklich immer eine zu lange Pause.", 2600); }
  if (n === 3) { cue(50, () => { if (!inside?.bunker) return; for (let i = 0; i < 3; i++) cue(1 + i * 16, () => sound("knock", null, 1.2)); toast("Es klopft an der Klappe.", 2200); shockMind(5); inside.bunker.guest = true; }); }
  if (n === 5) { sound("musicbox"); calmMind(25); }
}
function openField(x, y) {
  const { bunker } = inside; if (bunker.done) { toast("Leer. Unten klebt ein Bonbon.", 1600); return; } bunker.done = true; save(); sound("chest"); spillLoot("funkkiste", bunker.level, x, y); burst(x * TILE + 8, y * TILE + 6, 8, ["#ffd866", "#e89838"], 10, 0.8); if (bunker.n > 1) dropItem("herzsplitter", 1, x * TILE + 8, y * TILE + 20, { vy: 0.5 });
  if (bunker.n === 1) cue(50, () => { if (!inside?.bunker) return; blackout = clock + 46; sound("klick"); sound("whisper"); cue(44, () => { if (!inside?.bunker) return; bunker.turned = true; sound("scare", null, 0.7); shockMind(8); toast("Herbert hat sich umgedreht.", 2400); }); });
  if (bunker.n === 5) { dropItem("leuchtpistole", 1, x * TILE + 8, y * TILE + 20, { vy: 0.6 }); cue(50, () => announce("Eine Leuchtpistole, gut geölt. Am Griff hängt ein Zettel: Für E.", 4200)); }
}
function studyMap() {
  const { bunker } = inside, cx = Math.floor(bunker.x / CHUNK), cy = Math.floor(bunker.y / CHUNK); if (bunker.map) { toast("Eine Nadel steckt da, wo du wohnst. Drumherum ist das Papier ganz abgegriffen.", 2800); return; }
  bunker.map = true; for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (Math.hypot(i, j) < 7.5) uncover(cx + i, cy + j); sound("page"); toast("Du malst die Gegend auf deine Karte ab. Die Fäden lässt du lieber weg.", 3000); save();
}
let bunkerNow = null; STEPS.push(updateRadio, () => {
  const now = inside?.bunker ?? null; if (now === bunkerNow) return; const last = bunkerNow; bunkerNow = now;
  if (now && !now.been) { now.been = true; save(); announce(STATIONS[now.n].name, 2200); if (now.n === 4) { const { left, top } = inside, room = [[2, 5], [7, 5], [6, 4]]; for (const [x, y] of room) spawnFoe(now.level > 1 ? "egelbrut" : "wurzling", (left + x) * TILE + 8, (top + y) * TILE + 8, { level: now.level, hunt: true }); } }
  if (!now && last?.guest && !inside) { last.guest = false; hunters(last.level, 3, 50, 90); sound("mumble"); announce("„Ablösung“, sagt einer.", 2600, { now: true }); }
});

// DIE LEUCHTPISTOLE: macht den Wald hell, und alles, was Augen hat, macht sie zu
const FLARE_TIME = 60 * 17; let flare = null, flareRest = 0;
GEARS.leucht = { range: 0, news: "Einmal nach oben, und der halbe Wald ist hell.", hint: "Große Taste, und die Leuchtkugel steht eine Weile über dir. Monster sind erst mal blind, und auf der Karte siehst du, was drumherum ist.", fire() {
  if (inside) { toast("Hier drin? Dann brauchst du kein Bett mehr.", 1800); return; } if (clock < flareRest) { toast(`Der Lauf ist noch heiß. Noch ${inWords(flareRest - clock)}.`, 1800); return; }
  const [x, y] = feet(); flareRest = clock + 60 * 75; flare = { x, y, t: 0 }; sound("leuchtkugel"); makeNoise(20); shakeScreen(3); const cx = Math.floor(x / TILE / CHUNK), cy = Math.floor(y / TILE / CHUNK); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) uncover(cx + i, cy + j);
  cue(34, () => { for (const foe of foes) if (!foe.gone && !foe.boss && !foe.phantom && heroFrom(foe) < 190 && !["still", "sleep", "rise"].includes(foe.state)) { stunFoe(foe, 150); foe.hidden = false; } });
} };
newItem("leuchtpistole", { name: "Leuchtpistole", text: "Von Papa. Macht den Wald hell und Monster blind.", gear: "leucht", stack: 1, art: icon16(p => { p.poly([[1, 4], [12, 4], [12, 8], [6, 8], [6, 14], [2, 14]], (x, y) => x < 6 && y > 8 ? (y % 3 ? "c" : "p") : y < 6 ? METAL[0] : METAL[1]); p.rect(12, 3, 3, 6, (x, y) => y === 0 ? METAL[0] : x === 2 ? "k" : METAL[2]); p.rect(7, 9, 3, 1, "Q"); p.put(9, 8, "Q"); p.rect(3, 5, 4, 1, FUNK_RED); }) });
const flareAt = () => { const { t, x, y } = flare, up = Math.min(1, t / 34); return [x + Math.sin(t / 60) * 6 * up, y - 92 * up + Math.max(0, t - 34) * 0.045]; };
OVER_PAINTERS.push(() => {
  if (!flare || inside) return; const [x, y] = flareAt(), left = FLARE_TIME - flare.t, px = Math.round(x - camera.x), py = Math.round(y - camera.y); if (left < 120 && clock % 7 < 3) return;
  if (clock % 3 === 0) particles.push({ x, y: y + 2, z: 0, vx: -0.1, vy: -0.05, vz: 0, fall: 0, life: 40, color: "#6c5c5c", size: 2 }); ctx.fillStyle = "#ff5a3c"; ctx.fillRect(px - 2, py - 2, 5, 5); ctx.fillStyle = "#ffe8c8"; ctx.fillRect(px - 1, py - 1, 3, 3);
});
ROW_PAINTERS.push(() => { if (flare && !inside) addLight("leucht", flare.x, flare.y - (flare.t < 34 ? flare.t : 34)); });
GROUND_PAINTERS.push(() => { // der Schatten vom Flieger
  if (!plane || inside) return; const s = plane.t / 130, x = Math.round(viewW * (1.4 - s * 1.8)), y = Math.round(viewH * (0.1 + s * 0.7)); ctx.fillStyle = "rgba(4, 4, 12, 0.42)"; ctx.fillRect(x - 34, y - 5, 74, 9); ctx.fillRect(x - 6, y - 32, 13, 64); ctx.fillRect(x + 32, y - 13, 7, 26); ctx.fillRect(x - 38, y - 3, 6, 5);
});

// DER PAPIERSTREIFEN
OVER_PAINTERS.push(() => {
  if (!tuned) return; const word = tuned.word ?? radio.call?.word; if (!word) return; const done = tuned.mode === "fertig", typed = done ? 1e9 : tuned.typed.length, stains = done ? [] : radio.call.stains, all = [...word];
  const size = tight => { const [dot, dash, gap, letter] = tight ? [2, 6, 2, 4] : [3, 8, 2, 6]; return { dot, dash, gap, letter, width: all.reduce((sum, one) => sum + [...MORSE[one]].reduce((part, sign) => part + (sign === "–" ? dash : dot) + gap, 0) + letter, 0) - gap - letter }; };
  let fit = size(false); if (fit.width > viewW - 24) fit = size(true); const wide = Math.max(74, fit.width + 16), left = Math.round((viewW - wide) / 2) + (tuned.shake ? (tuned.shake % 4 < 2 ? 1 : -1) : 0), top = Math.round(Math.max(viewH * 0.54, viewH / 2 + 13));
  ctx.fillStyle = "rgba(6, 5, 12, 0.5)"; ctx.fillRect(left + 2, top + 26, wide - 2, 2); ctx.fillStyle = tuned.shake ? "#e8c0a8" : "#e4d8b4"; ctx.fillRect(left, top, wide, 26); ctx.fillStyle = "#c4b48c"; ctx.fillRect(left, top + 25, wide, 1); ctx.fillStyle = "#2c2430"; for (let x = left + 3; x < left + wide - 2; x += 6) { ctx.fillRect(x, top + 2, 1, 1); ctx.fillRect(x, top + 23, 1, 1); }
  let x = left + Math.round((wide - fit.width) / 2), i = 0;
  for (const letter of all) { const from = x, first = i; for (const sign of MORSE[letter]) { const w = sign === "–" ? fit.dash : fit.dot, sent = i < typed, now = i === typed && tuned.mode === "senden";
      if (sent || tuned.mode === "senden" || i < tuned.heard) { const spoiled = !sent && stains.includes(i); if (spoiled) { ctx.fillStyle = "#a07848"; ctx.fillRect(x - 1, top + 6, w + 3, 7); ctx.fillRect(x, top + 5, w, 9); ctx.fillStyle = "#846038"; ctx.fillRect(x, top + 7, w + 1, 4); } else { ctx.fillStyle = sent ? tuned.good && i === typed - 1 ? "#4c8c3c" : "#241c28" : "#a89878"; ctx.fillRect(x, top + 7, w, 4); } }
      if (now) { const held = tuned.since ? performance.now() - tuned.since : 0; ctx.fillStyle = FUNK_RED; if (held) ctx.fillRect(x, top + 7, Math.min(fit.dash, held < TAP_TIME ? fit.dot : fit.dot + Math.round((held - TAP_TIME) / 25)), 4); if (held || clock % 30 < 20) ctx.fillRect(x, top + 13, w, 1); }
      x += w + fit.gap; i++; }
    if (typed >= first + MORSE[letter].length) writeText(letter, (from + x - fit.gap) / 2, top + 12, "#fff4c8"); x += fit.letter; }
  writeText(done ? "Verstanden" : tuned.mode === "hoeren" ? "Hör zu" : "Jetzt du", viewW / 2, top + 30, done ? "#a8c88c" : "#e8dcc0");
});

// DER FUNKER IN DER TAVERNE weiß, wie man eins baut, und horcht gegen Geld für dich mit
TALK.funker.lines.push("Bau dir doch selber eins! Vier Eldgreybretter, ein paar Barren, und als Antenne geht eine Harke. Dann piept es wenigstens mal bei dir.", "Wenn der Ton tief ist und stolpert, würd ich nicht hingehen. Hab ich einmal gemacht. Einmal.");
TALK.funker.more = () => radioNear() && !radio.call && radio.next > clock + MINUTE && countItem("zahn") > 2 ? ["Horch mal für mich (3\u00a0Zähne)", () => { takeItems("zahn", 3); inventoryChanged(); radio.next = clock + 60; save(); dialog("funker", "Der Funker", ["Moment. Da. Den hab ich zu dir rübergeschoben.", "Beeil dich, die warten nicht ewig."], ["Danke"]); }] : null;

Object.assign(SOUNDS, {
  funktonkurz: [0.24, 0.08, sing("sine", 640, 640, 0.13, 0.7, { attack: 0.006 })], funktonlang: [0.24, 0.08, sing("sine", 640, 640, 0.42, 0.7, { attack: 0.006 })],
  funktiefkurz: [0.3, 0.2, sing("sine", 372, 366, 0.17, 0.7, { attack: 0.01 }), sing("triangle", 186, 183, 0.2, 0.3)], funktieflang: [0.3, 0.2, sing("sine", 372, 352, 0.5, 0.7, { attack: 0.01, trem: [9, 0.3] }), sing("triangle", 186, 178, 0.5, 0.3)],
  funkruf: [0.3, 0.15, ...[0, 0.16, 0.32].map(at => sing("sine", 720, 720, 0.09, 0.7, { at })), rush(3200, 2600, 0.5, 0.16, { q: 0.6 })], funkfalsch: [0.4, 0.1, sing("sawtooth", 132, 118, 0.22, 0.4, { cut: 700 }), rush(1800, 900, 0.18, 0.5)],
  funkok: [0.32, 0.25, ...[0, 0.12, 0.24, 0.42].map((at, i) => sing("sine", 640, 640, i === 3 ? 0.3 : 0.07, 0.6, { at })), rush(2600, 3400, 0.7, 0.14, { at: 0.1, q: 0.6 })], funkrauschen: [0.3, 0.1, rush(2400, 3200, 0.9, 0.5, { attack: 0.1, q: 0.5 }), sing("sine", 900, 420, 0.7, 0.12, { at: 0.1, trem: [13, 0.8] })],
  flieger: [0.5, 0.4, sing("sawtooth", 96, 74, 3, 0.4, { cut: 420, attack: 1, trem: [21, 0.5] }), rush(300, 180, 3, 0.7, { attack: 1.1, q: 0.8 })], leuchtkugel: [0.8, 0.5, thump(170, 60, 0.18, 0.9), rush(900, 3200, 0.55, 0.9, { attack: 0.04 }), rush(3600, 1400, 0.9, 0.5, { at: 0.55, attack: 0.02 }), thump(120, 50, 0.3, 0.6, 0.55)],
});
Object.assign(MAP_ICONS, { funk: mapIcon(p => { p.rect(2, 6, 9, 6, (x, y) => y === 0 || x === 0 ? "#8c9484" : "#5c6458"); p.line(9, 6, 9, 1, "#d8d0b4"); p.rect(3, 8, 3, 2, "z"); p.put(9, 10, "8"); p.put(7, 1, "8"); p.put(11, 1, "8"); }) });
WORLD_MARKS.push(() => radio.spots.map(spot => ({ icon: "funk", x: spot.x + 0.5, y: spot.y + 0.5, name: spotName(spot) })));
HELP["Der Funk"] = [
  ["Funkgerät", "Du baust es im Baumenü unter Zuhause, aus Eldgreyholz und Barren. Es muss nur herumstehen. Wenn du in der Nähe bist und es piept, tipp es an und hör zu."],
  ["Zurückmorsen", "Die Schwerttaste wird zur Morsetaste. Kurz tippen ist ein Punkt, halten ist ein Strich. Auf dem Papier siehst du, was dran ist. Unter einem Kaffeefleck hilft nur Hinhören, tipp dafür einfach noch mal auf das Gerät."],
  ["Was man davon hat", "Manchmal kommt eine Kiste am Fallschirm. Manchmal verrät dir einer, wo sein Posten liegt. Und manchmal will dich nur jemand herlocken, der klingt aber tiefer."],
];
remember("funk", () => ({ ...radio, spots: radio.spots.map(({ pack, ...spot }) => spot), flareRest }), data => {
  radio = Object.assign(freshRadio(), data); flareRest = data?.flareRest ?? 0; delete radio.flareRest; radio.spots = (data?.spots ?? []).map(spot => ({ ...spot })); tuned = plane = flare = baitPack = bunkerNow = null; keyTone(false); bunkers.clear(); for (const spot of radio.spots) layOut(spot);
});
