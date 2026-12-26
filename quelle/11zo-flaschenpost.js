// FLASCHENPOST: Am Ufer treibt ab und zu eine Flasche. Zehn Briefe von einem Leuchtturmwärter, dessen Turm mitten im Wald steht.
const LETTERS = [
  [["An den, der das findet.", "Hier spricht der Leuchtturm. Ja, im Wald, das ist mir auch schon aufgefallen. Das Amt hat einen Turm bestellt und einen Turm bekommen, bloß das Meer wurde nie geliefert.", "Ich mache trotzdem jeden Abend Licht."], ["zahn", 3]],
  [["Falls Sie sich wundern, wie die Flasche zu Ihnen kommt: Ich werfe sie in den Brunnen. Bei der ersten hat es geplatscht. Bei der zweiten hat sich jemand bedankt."], ["samen", 2]],
  [["Heute alle 214 Stufen geputzt. Gestern waren es noch 209.", "Ich notiere das nur, damit es außer mir noch einer weiß."], ["kohle", 4]],
  [["Das Amt verlangt ein Schiffstagebuch, also bitte.", "Schiffe: keine. Hirsche: einer, von links nach rechts. Hat nicht gegrüßt."], ["beere", 5]],
  [["Schiffe: eins!", "Erst hielt ich es für Nebel. Es stand zwischen den Eldgreys, kein Fenster hell, und hat zweimal getutet. Ich habe zweimal zurückgeblinkt, so steht es in der Dienstvorschrift, Seite 8."], ["verband", 2]],
  [["Es liegt jetzt näher am Turm, ungefähr da, wo früher mein Gemüse war. Meine Frau hätte gesagt, man winkt nicht jedem. Sie ist damals allerdings auch einfach eingestiegen."], ["blindling", 2]],
  [["Eine Bitte unter Nachbarn: Schauen Sie doch mal nach, ob bei Ihnen auch Wasser im Keller steht. Meins ist seit Dienstag salzig."], ["fackel", 4]],
  [["Stufen: 260.", "Oben muss schon jemand angekommen sein, ich höre ihn beim Husten. Morgen bringe ich ihm einen Tee hinauf. Wenn ich zeitig losgehe, bin ich bis Mittag da."], ["tee", 1]],
  [["Er nimmt Salz in den Tee.", "Der Kapitän sei er, sagt er, und man habe an Bord nur noch auf den Wärter gewartet. Eigentlich ein angenehmer Mann, er hat bloß alles nass gemacht."], ["perle", 1]],
  [["Ich fahre mit. Das Amt schreibt ja doch nie zurück.", "Das Licht lasse ich Ihnen da. Es passt in jede Flasche, wenn man es vorher abkühlen lässt. Machen Sie es bitte abends an, es sind noch mehr Schiffe unterwegs.", "Ole Harms, Leuchtturmwärter außer Dienst"], ["laterne", 2]],
];
const freshPost = () => ({ next: 0, read: 0, at: null }); let bottlePost = freshPost(); // at = Kachel im Wasser, auf der die Flasche treibt
const shoreTile = (x, y) => tileAt(x, y).ground === "water" && !placed.has(x + "," + y) && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([i, j]) => tileAt(x + i, y + j).ground !== "water" && !isSolid(x + i, y + j));
function bottleComes() {
  bottlePost.next ||= clock + MINUTE * 4; if (bottlePost.at || bottlePost.read >= LETTERS.length || clock < bottlePost.next || clock % 90 !== 60 || inside || heroRoom || kehrHere() || fighting() || sailing || story.step < 1) return;
  const [hx, hy] = feet().map(v => Math.floor(v / TILE)), spots = []; for (let y = hy - 13; y <= hy + 13; y++) for (let x = hx - 13; x <= hx + 13; x++) if (Math.hypot(x - hx, y - hy) > 3 && shoreTile(x, y)) spots.push([x, y]); if (!spots.length) return;
  const [x, y] = pickOne(spots); bottlePost.at = { x, y, seen: false }; save();
}
const bottleSpot = () => ({ x: bottlePost.at.x * TILE + 8 + Math.round(Math.sin(clock / 47) * 2), y: bottlePost.at.y * TILE + 9 + Math.round(Math.sin(clock / 23) * 1.4) });
STEPS.push(() => {
  if (dream || telling) return; bottleComes(); const { at } = bottlePost; if (!at || clock % 20 || inside) return; const far = heroFrom(bottleSpot()); if (far > TILE * 45) { bottlePost.at = null; bottlePost.next = clock + 60 * 40; return; }
  if (!at.seen && !offScreen(at.x * TILE, at.y * TILE, -12)) { at.seen = true; sound("chime", { x: at.x * TILE, y: at.y * TILE }, 0.6); hint("flaschenpost", "Da treibt eine Flasche am Ufer, und es steckt ein Zettel drin.", 4600); }
});
function openBottle() {
  const [lines, [id, count]] = LETTERS[bottlePost.read], n = ++bottlePost.read; bottlePost.at = null; bottlePost.next = clock + MINUTE * 9; sound("splash", null, 0.5); cue(10, () => sound("pop")); calmMind(6); give(id, count); save(); ask("Flaschenpost", [paper(lines, `Flasche ${n} von ${LETTERS.length}`)], ["Einstecken", () => hint("flaschenbuch", "Die Briefe kannst du im Tagebuch nachlesen.", 4200)]);
}
NEARBY.push((x, y) => {
  const { at } = bottlePost; if (!at || riding || hopping || inside) return null; const spot = bottleSpot(); if (heroFrom(spot) > (x === undefined ? 27 : 52)) return null; if (x !== undefined ? x !== at.x || y !== at.y : !facing(spot, 0.1)) return null; return { x: at.x, y: at.y, left: at.x, top: at.y, wide: 1, high: 1, icon: "hand", use: openBottle };
});
function paintBottle() { // grünes Glas, Korken, Zettel
  const p = new Painter(16, 13, 5); p.line(2, 6, 4, 7, "t"); p.line(2, 7, 4, 8, "T"); p.poly([[4, 6], [7, 5], [9, 3], [14, 5], [14, 9], [8, 10], [4, 8]], (x, y) => (x + y) % 9 === 0 ? "#c8ecc0" : y > 7 ? "#2c5c40" : "#4c8c60"); p.poly([[9, 5], [13, 6], [12, 8], [8, 7]], "#f4e8c8"); p.put(10, 6, "#8c6844"); p.put(11, 7, "#8c6844"); p.line(9, 3, 12, 4, "#a8dca8"); return p.outline().rows;
}
GROUND_PAINTERS.push(() => {
  const { at } = bottlePost; if (!at || inside || offScreen(at.x * TILE, at.y * TILE, 20)) return; const { x, y } = bottleSpot(), left = Math.round(x - camera.x) - 8, top = Math.round(y - camera.y) - 7; ctx.fillStyle = "rgba(200, 228, 236, 0.35)"; const wide = 9 + Math.round(Math.sin(clock / 23) * 2); ctx.fillRect(left + 8 - (wide >> 1), top + 11, wide, 1); ctx.drawImage(artOf("flaschenpost", paintBottle), left, top);
  if (clock % 90 < 12) { ctx.fillStyle = "#fffbe0"; const s = clock % 90 < 6 ? 2 : 1; ctx.fillRect(left + 11 - s, top + 3, s * 2 + 1, 1); ctx.fillRect(left + 11, top + 3 - s, 1, s * 2 + 1); }
});
const diaryPage = BOOK_PAGES.tagebuch; BOOK_PAGES.tagebuch = () => { const out = diaryPage(), { read } = bottlePost; if (read) { out.push(element("h3", `Flaschenpost, ${read} von ${LETTERS.length}`)); for (let n = read; n > 0; n--) out.push(paper(LETTERS[n - 1][0], `Flasche ${n}`)); } return out; };
HELP["Im dunklen Wald"].push(["Flaschenpost", "Wenn am Ufer etwas glitzert, schau nach. Manchmal treibt dort eine Flasche mit einem Brief, und meistens steckt noch etwas dabei. Nachlesen kannst du alle Briefe im Tagebuch."]);
NOTCHES["Im Wald"].push(["post", "Post vom Leuchtturm", "Alle zehn Flaschen gefunden. Eine Rücksendeadresse stand auf keiner.", "Finde alle Briefe in den Flaschen am Ufer.", () => bottlePost.read, 10]); allNotches.push(NOTCHES["Im Wald"].at(-1));
remember("flaschenpost", () => bottlePost, data => { bottlePost = { ...freshPost(), ...data }; });
