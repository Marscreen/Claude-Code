// DAS ENDE: Was mit dem goldenen Samen geschieht, entscheidest du. Beide Wege werden in Bildern erzählt.
PEOPLE.jona = { coat: ["m", "m", "D"], // dein Bruder, noch mit Laub im Haar
  body(p, cx, y) { p.rect(cx - 5, y, 10, 1, "e"); p.rect(cx - 1, y + 1, 1, 6, "D"); p.rect(cx - 5, y + 5, 10, 1, "T"); },
  head(p, cx, y) { eyesAt(p, cx, y + 3); p.rect(cx - 4, y - 1, 8, 3, (x, i) => i === 0 && (x < 1 || x > 6) ? "." : x > 5 ? "i" : "h"); p.rect(cx - 5, y + 1, 1, 4, "h"); p.rect(cx + 4, y + 1, 1, 4, "i"); p.put(cx - 2, y - 2, "j"); p.put(cx - 1, y - 2, "l"); p.put(cx + 3, y - 1, "l"); p.put(cx + 2, y - 2, "j"); p.rect(cx - 1, y + 6, 2, 1, "9"); } };
RUIN_ART.jona = frame => paintPerson(PEOPLE.jona, frame);
RUIN_PARTS.jona = person("jona", { pace: 38 });
TALK.jona = { name: "Jona", lines: [
  "„Du hast meinen Schal an“, sagt er und lacht. Dann hustet er ein Blatt aus. „Behalt ihn.“",
  "„Ich habe dich gehört, weißt du? Jedes Mal, wenn du gefällt hast. Ich habe zurückgeklopft.“",
  "„Nachts zähle ich noch. Bis viertausend. Dann bin ich müde genug.“",
  "„Sag Bram, ich bin ihm nicht böse. Sag es ihm morgen. Heute bin ich es noch.“"],
  more: () => clock > (story.said.supper ?? 0) ? ["„Hast du gekocht?“", () => { story.said.supper = clock + MINUTE * 10; give("eintopf", 1); calmMind(20); toast("Jona hat gekocht. Es schmeckt nach früher.", 3000); }] : null };

// Bilder: fertige Sprites auf gemaltem Hintergrund
const SCENE_W = 128, SCENE_H = 88;
function scene(sky, ground, paint) { // sky = Farben von oben nach unten, ground = Höhe und Farbe des Bodens
  const image = newCanvas(SCENE_W, SCENE_H), c = image.getContext("2d"), [level, soil, soil2] = ground;
  for (let y = 0; y < SCENE_H; y += 2) for (let x = 0; x < SCENE_W; x += 2) { const at = Math.min(0.999, y / level) * (sky.length - 1) + (mix(x, y, 51) - 0.5) * 0.7; c.fillStyle = y < level ? sky[Math.max(0, Math.min(sky.length - 1, Math.round(at)))] : mix(x >> 1, y, 52) < 0.3 ? soil2 : soil; c.fillRect(x, y, 2, 2); }
  const put = (sprite, cx, bottom, shade = null, zoom = 1, mirror = false) => { // shade = Farbe mit Deckkraft, die darüberliegt
    const copy = newCanvas(sprite.width, sprite.height), d = copy.getContext("2d"); d.drawImage(sprite, 0, 0); if (shade) { d.globalCompositeOperation = "source-atop"; d.fillStyle = shade; d.fillRect(0, 0, copy.width, copy.height); }
    c.imageSmoothingEnabled = false; c.save(); c.translate(Math.round(cx), Math.round(bottom)); if (mirror) c.scale(-1, 1); c.drawImage(copy, -Math.round(sprite.width * zoom / 2), -sprite.height * zoom, sprite.width * zoom, sprite.height * zoom); c.restore();
  };
  const glow = (x, y, r, color, strength = 0.5) => { for (let i = 4; i > 0; i--) { c.globalAlpha = strength / 4; c.fillStyle = color; c.beginPath(); c.arc(x, y, r * i / 4, 0, 7); c.fill(); } c.globalAlpha = 1; };
  paint(c, put, glow); return image;
}
const folk = (id, frame = 0) => ruinImage(id, ROOM_KIND + 1, frame), dot = (c, x, y, color, w = 1, h = 1) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
const SCENES = {
  feuer: () => scene(["#0b0a14", "#17121f", "#2c1a24", "#5a2c22", "#8c4a24"], [62, "#1c1418", "#2a1c1c"], (c, put, glow) => {
    for (let i = 0; i < 9; i++) put(PROPS["aurgrey" + i % 8], i * 17 - 4, 64 + i % 3 * 2, "rgba(12, 8, 18, 0.86)"); glow(64, 46, 56, "#ffb040", 0.55); put(PROPS.ritualaltar, 64, 74);
    for (let i = 0; i < 260; i++) { const h = mix(i, 1, 53) ** 1.7, x = 64 + (mix(i, 2, 53) - 0.5) * 24 * (1 - h) + Math.sin(h * 9) * 3; dot(c, x, 50 - h * 46, h < 0.25 ? "#fff8d0" : h < 0.5 ? "#ffe070" : h < 0.75 ? "#f0a030" : "#c05020", 2, 2); }
    for (let i = 0; i < 26; i++) dot(c, mix(i, 3, 54) * 128, mix(i, 4, 54) * 56, i % 2 ? "#ffd866" : "#f0a030"); put(images.upStand, 64, 87, "rgba(30, 12, 10, 0.35)"); }),
  befreit: () => scene(["#0e0c18", "#1a1526", "#2a2034", "#4a3440"], [58, "#241c22", "#30262a"], (c, put, glow) => {
    for (let i = 0; i < 8; i++) put(PROPS[["lindrel", "eldgrey", "greyred"][i % 3] + i % 8], i * 18, 58, "rgba(14, 10, 22, 0.8)");
    for (const [x, id, look] of [[22, "holzfaeller", 1], [64, "lene", 4], [106, "witwe", 6]]) { put(PROPS["aurgrey" + look], x, 76); glow(x, 62, 16, "#ffc850", 0.75); c.fillStyle = "#fff0b0"; c.beginPath(); c.ellipse(x, 62, 5, 12, 0, 0, 7); c.fill(); put(folk(id), x + (x === 64 ? 6 : x < 64 ? 12 : -12), 84); }
    for (let i = 0; i < 40; i++) dot(c, mix(i, 5, 55) * 128, mix(i, 6, 55) * 80, "#ffd866"); }),
  morgen: () => scene(["#3a3a64", "#6a4a70", "#a85c68", "#dc8c60", "#f8c878"], [56, "#3c4438", "#4a5440"], (c, put, glow) => {
    glow(96, 54, 34, "#fff0b0", 0.7); c.fillStyle = "#fff4c8"; c.beginPath(); c.arc(96, 56, 9, 3.14, 6.29); c.fill(); for (let y = 56; y < 66; y += 2) for (let x = 84; x < 108; x += 2) if (mix(x, y, 56) < 0.5) dot(c, x, y, y < 58 ? "#5a5a48" : "#4a5440", 2, 2);
    for (let i = 0; i < 8; i++) put(PROPS["lindrel" + i], i * 20 - 6, 60, "rgba(50, 36, 60, 0.72)"); put(images.building0, 40, 80, "rgba(90, 50, 50, 0.16)"); put(folk("jona"), 78, 86); put(images.sideStand, 96, 86, null, 1, true); for (let i = 0; i < 12; i++) dot(c, 30 + i * 8, 80 + i % 3 * 2, ["#e8c040", "#e07070", "#f0f0e0"][i % 3], 2, 2); }),
  topf: () => scene(["#1a1014", "#2a1a18", "#3a241c"], [66, "#2c1c18", "#3a2820"], (c, put, glow) => {
    for (let x = 0; x < 128; x += 14) { c.fillStyle = "#17100f"; c.fillRect(x, 0, 2, 66); } glow(64, 34, 44, "#ffc040", 0.5); put(folk("topf"), 64, 84, null, 2);
    for (const [ax, ay, bx, by] of [[64, 34, 52, 14], [64, 34, 78, 10], [64, 34, 62, 4], [64, 34, 40, 26], [64, 34, 90, 24]]) for (let t = 0; t < 1; t += 0.04) dot(c, ax + (bx - ax) * t + Math.sin(t * 6) * 3, ay + (by - ay) * t, t > 0.7 ? "#fff0a0" : "#e8a834", 3 - Math.round(t * 1.6), 2);
    c.fillStyle = "#15121c"; c.beginPath(); c.ellipse(64, 34, 12, 8, 0, 0, 7); c.fill(); c.fillStyle = "#f8f0d8"; c.beginPath(); c.ellipse(64, 34, 10, 6, 0, 0, 7); c.fill(); c.fillStyle = "#e8a834"; c.beginPath(); c.arc(64, 34, 5, 0, 7); c.fill(); dot(c, 63, 30, "#15121c", 3, 9); }),
  hut: () => scene(["#0b0a12", "#120e1a", "#1c1424"], [88, "#000", "#000"], (c, put, glow) => {
    for (let i = 0; i < 9; i++) put(PROPS["aurgrey" + i % 8], i * 16, 80, "rgba(10, 8, 18, 0.7)"); glow(64, 44, 40, "#8a5a20", 0.4);
    c.fillStyle = "#0b0a10"; c.beginPath(); c.moveTo(24, 88); c.lineTo(40, 66); c.lineTo(88, 66); c.lineTo(104, 88); c.fill(); c.fillRect(50, 36, 28, 32); // Schultern und Kopf
    c.fillStyle = "#1a1210"; c.beginPath(); c.ellipse(64, 36, 40, 6, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(46, 34); c.lineTo(52, 10); c.lineTo(76, 8); c.lineTo(82, 34); c.fill(); // Hut
    for (const [x, y, dx] of [[50, 12, -1], [58, 9, -0.4], [68, 8, 0.3], [76, 10, 1], [30, 34, -1], [98, 34, 1]]) for (let t = 0; t < 14; t++) dot(c, x + dx * t + Math.sin(t) * 0.8, y - t * 0.8, t > 9 ? "#c88a34" : "#4a3020", 2, 1);
    dot(c, 54, 47, "#ffd866", 5, 3); dot(c, 69, 47, "#ffd866", 5, 3); dot(c, 56, 47, "#fff8d8", 1, 3); dot(c, 71, 47, "#fff8d8", 1, 3); c.fillStyle = "#c8323f"; c.fillRect(50, 62, 28, 5); }),
  reihen: () => scene(["#120e1a", "#2a1c28", "#5a3a28", "#a8702c", "#e8b048"], [44, "#2a1f18", "#382a1e"], (c, put, glow) => {
    glow(64, 44, 50, "#ffd060", 0.45); for (let i = 0; i < 9; i++) put(PROPS["aurgrey" + i % 8], i * 17 - 4, 46, "rgba(24, 14, 20, 0.88)");
    for (const [y, step, count] of [[52, 13, 10], [62, 18, 8], [74, 25, 6]]) for (let i = 0; i < count; i++) { const x = 64 + (i - (count - 1) / 2) * step; if (Math.abs(x - 64) < 10) continue; put(ruinImage("pflanzling", ROOM_KIND + 3, [1, 4, 2, 1][(i + y) % 4]), x, y + 8, `rgba(24, 14, 10, ${0.5 - (y - 52) / 60})`); }
    put(images.upStand, 64, 87); dot(c, 57, 73, "#1a1210", 15, 2); dot(c, 60, 70, "#1a1210", 9, 4); }),
};
let telling = null; // { list, at, done } solange erzählt wird, steht die Welt still
function tell(list, done) { closePanel(); telling = { list, at: -1, done }; $("tale").hidden = false; nextScene(); }
function nextScene() {
  const now = telling.list[++telling.at]; sound("page");
  if (!now) { const { done } = telling; telling = null; $("tale").hidden = true; done?.(); return; }
  const [art, text, button = "Weiter"] = now, view = $("taleView"), c = view.getContext("2d"); view.hidden = !art; if (art) { c.clearRect(0, 0, SCENE_W, SCENE_H); c.drawImage(SCENES[art](), 0, 0); }
  $("taleText").replaceChildren(...[].concat(text).map(line => element("p", line))); $("taleNext").textContent = button; $("tale").classList.remove("fresh"); void $("tale").offsetWidth; $("tale").classList.add("fresh");
}
$("taleNext").addEventListener("click", nextScene);

function askSeed(x, y) { // vor dem Ritualaltar, mit dem Samen in der Tasche
  ask("Der goldene Same", ["Er wird heiß in deiner Tasche. Die Bäume ringsum beugen sich vor.", "Verbrennst du ihn, ist es vorbei. Für ihn, für die Bäume, für das, was in dir nachwächst."], ["Verbrennen", burnSeed], ["Noch nicht", () => openCraft("ritualaltar")]);
}
function askPot() { // der Topf in deiner Hütte
  if (story.step !== 8) { say({ use: story.ending === "gaertner" ? ["Er ist schon wieder gewachsen.", "Das Auge ist jetzt offen. Es ist deins."] : RUIN_PARTS.topf.use }, 3, 3); return; }
  ask("Der Topf", ["Die Erde ist schon aufgelockert. Als hätte jemand gewusst, dass du kommst.", "Pflanzt du den Samen, gehört der Wald dir. Aber du gehörst dann auch dem Wald."], ["Einpflanzen", plantSeed], ["Lieber nicht"]);
}
function burnSeed() {
  if (story.step !== 8) return; takeItems("goldsame", 1); sound("scream"); shakeScreen(10);
  tell([["feuer", "Der Same schreit, als er brennt. Dann schreien die Bäume. Dann ist es so still, dass du dein eigenes Blut hörst."],
    ["befreit", "Überall im Wald platzt Rinde auf. Menschen fallen heraus und holen Luft, als wäre es das erste Mal."],
    ["morgen", ["Vor deiner Hütte steht jemand und blinzelt. „Du hast meinen Schal an“, sagt Jona.", "Für einen Augenblick wird es hell."]],
    [null, ["Dann zieht der Nebel wieder zu. Was hier schon immer gehaust hat, bleibt. Aber der Wald zählt nicht mehr mit.", "Er rächt keinen Baum mehr, und das Dunkel zehrt nur noch halb so stark an dir. Jona wohnt jetzt in deiner Hütte."], "Weitergehen"]], () => finale("frei"));
}
function plantSeed() {
  if (story.step !== 8) return; takeItems("goldsame", 1); sound("root"); shakeScreen(8);
  tell([["topf", "Die Erde ist warm. Der Same dreht sich einmal um sich selbst und schlägt Wurzeln. Bis in deine Hand."],
    ["hut", "Am Haken neben der Tür hängt ein Hut, der kein Hut ist. Er passt dir. Er hat dir immer gepasst."],
    ["reihen", "Draußen haben sich alle Bäume zu dir gedreht. Sie warten, dass du etwas sagst. Zähl sie. Sie zählen dich ja auch."],
    [null, ["Du bist jetzt der Gärtner. Was aus Holz und Wurzeln ist, greift dich nicht mehr an.", "Jeder Baum gibt dir doppelt so viel. Und in der Taverne sind auf einmal viele Stühle frei."], "Weitergehen"]], () => finale("gaertner"));
}
function finale(ending) {
  story.ending = ending; calmMind(100); vitals.life = maxLife(); wakeForest(); horror.grudge = 0; horror.wrath = 14;
  if (ending === "gaertner") { setLook({ ...look, hair: 6, coat: 1, cloth: 4, scarf: 0 }); for (const foe of foes) if (woodKin(foe)) { foe.hunt = false; setFoe(foe, "idle"); } }
  advance(9); refreshInside(); inventoryChanged(); writeSave();
}
const woodKin = foe => story.ending === "gaertner" && !foe.provoked && !foe.siege && !foe.boss && ["wurzling", "moosling", "astlaeufer"].includes(foe.type); // gehorcht dem Gärtner
