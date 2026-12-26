// MITBEWOHNER: Leute, die im Wald in Käfigen sitzen. Wer sie rausholt und ihnen ein Zimmer mit Bett baut, wohnt nicht mehr allein.
// Sie arbeiten, erzählen und stehen einem bei, wenn es Ärger gibt. Sterben kann keiner von ihnen: Sie fallen um und humpeln danach eine Weile.
const LODGERS = {
  rieke: {
    name: "Rieke", job: "Köchin", weapon: "Bratpfanne", power: 3, stun: 46, rest: 66, makes: [["eintopf", 1], ["kuchen", 1], ["braten", 1], ["augensuppe", 1]],
    cage: ["Drei Tage sitz ich hier. Das Essen war eine Frechheit.", "Ich bin die Rieke. Ich koch für mein Leben gern, im Moment vor allem für mein Leben. Hast du daheim noch ein Bett frei?"],
    ready: ["Setz dich, iss was. Du siehst aus wie ein Besenstiel.", "Ist noch heiß. Der Topf läuft übrigens weg, wenn man ihn nicht festhält.", "Nimm mit. Ich hab wieder für acht gekocht, das krieg ich nicht mehr raus."],
    words: ["Vierzig Jahre Bahnhofsküche. Seitdem erschreckt mich nichts mehr, was tropft.", "Wer hat eigentlich an die Speisekammer geklopft? Von innen, mein ich.", "Ich würz mit dem, was da ist. Frag lieber nicht, was da ist.", "Bram schuldet mir noch eine Suppenkelle. Seit elf Jahren.", "Früher hab ich beim Kochen gesungen. Dann hat im Keller einer mitgesungen, da hab ich aufgehört.", "Wenn die Milch von allein umrührt, trink sie nicht. Das ist die ganze Küchenweisheit.", "Mein Mann ist Pilze holen gegangen. Das war im Mai. In welchem Mai, weiß ich nicht mehr."],
    alarm: "Rieke steht mit der Bratpfanne bereit.",
  },
  balduin: {
    name: "Balduin", job: "Schmied", weapon: "Hammer", power: 5, stun: 30, rest: 92, makes: [["barren", 2], ["kohle", 5], ["barren", 1]],
    cage: ["Mhm. Schlechtes Schloss. Hätt ich besser gemacht.", "Balduin. Schmied. Ich red nicht viel. Hast du einen Ofen?"],
    ready: ["Hier. Ist noch warm.", "War noch Erz übrig. Jetzt nicht mehr.", "Mhm. Nimm."],
    words: ["Die Wand da hinten ist schief. Ich sag nichts. Aber sie ist schief.", "Greyeisen singt, wenn es kalt wird. Kein schönes Lied.", "Ich hab mal ein Tor geschmiedet, das ging nur nach innen auf. War Absicht.", "Der Bart brennt etwa zweimal die Woche. Man gewöhnt sich dran.", "Mhm.", "Aurit klopft zurück. Man muss dann einfach weiterklopfen.", "Meine Schwester wollte immer ans Meer. Ich hab ihr einen Anker gemacht. War wohl nicht hilfreich."],
    alarm: "Balduin brummt etwas und nimmt den großen Hammer.",
  },
  jette: {
    name: "Jette", job: "Jägerin", weapon: "Bogen", far: 130, power: 4, rest: 80, makes: [["knochenpfeil", 8], ["fleisch", 3], ["brandpfeil", 4]],
    cage: ["Psst. Zwei stehen hinter dir. Nein, warte. Die hast du schon.", "Jette. Ich jage hier, normalerweise. Gestern war es andersrum. Wenn du ein Bett übrig hast, halte ich dir den Rücken frei."],
    ready: ["Hab dir was mitgebracht. Es hat sich gewehrt, das gibt mehr Geschmack.", "Pfeile. Zähl nach, der eine zuckt noch.", "War ruhig heute. Zu ruhig, aber fürs Jagen gut."],
    words: ["Im Eldgreywald gibt es keine Rehe mehr. Nur noch Sachen, die von hinten aussehen wie Rehe.", "Schlaf nie unter einem Baum, der sich zu dir beugt. Klingt einfach, vergisst man aber.", "Die Narbe? Hase. Mehr sag ich dazu nicht.", "Heute Nacht ist einer ums Haus gelaufen. Achtmal. Beim neunten Mal hat er gewunken.", "Wenn du rückwärts durch deine eigene Spur gehst, verlieren sie dich. Meistens.", "Ich zähl abends die Fenster. Gestern war eins zu viel.", "Mein Hund hieß auch Asche. Vielleicht heißen hier alle Hunde so."],
    alarm: "Jette sitzt schon am Fenster und spannt den Bogen.",
  },
  ottilie: {
    name: "Ottilie", job: "Gärtnerin", weapon: "Harke", power: 3, stun: 20, rest: 54, makes: [["samen", 4], ["augenruebe", 3], ["zahnmais", 3], ["fluesterkohl", 2], ["blutkuerbis", 1]],
    cage: ["Oh, wie schön, jemand mit zwei Augen!", "Ich bin Ottilie und kann alles zum Wachsen bringen, sogar Sachen, bei denen man das lieber nicht möchte. Darf ich mit zu dir? Ich brauch nur ein Bett und ein bisschen Erde."],
    ready: ["Guck mal, die ist heute Morgen von allein aus der Erde geklettert!", "Bitte vorsichtig tragen. Sie schlafen gerade erst ein.", "Es ist so viel geworden, ich musste ein paar davon überreden."],
    words: ["Man muss mit ihnen reden. Mit den Rüben, meine ich. Die Rüben reden sonst mit sich selbst.", "Der Kohl hat heute meinen Namen gesagt. Mit Nachnamen. Den hab ich hier niemandem verraten.", "Knochenmehl ist der beste Dünger. Ich frag da nie, von wem.", "Ich hab den Hühnern Geschichten vorgelesen. Sie mögen Krimis.", "Wusstest du, dass Lindrel nachts ein kleines Stück zur Seite rücken? Nur ein kleines, aus Höflichkeit.", "Mein Hut wächst. Der war mal eine Mütze.", "Im Frühling wird es hier bestimmt sehr hübsch. Falls einer kommt."],
    alarm: "Ottilie holt die Harke. Die mit den langen Zinken.",
  },
  quast: {
    name: "Doktor Quast", job: "Arzt", weapon: "Tasche", heals: true, power: 2, stun: 24, rest: 110, makes: [["verband", 2], ["tee", 1], ["verband", 3]],
    cage: ["Guten Abend. Sie kommen zur offenen Sprechstunde, nehme ich an.", "Doktor Quast. Doktor der Medizin, wenn auch nur beinahe. Ich suche eine Praxis. Ein Zimmer mit Bett würde fürs Erste genügen."],
    ready: ["Frisch gekocht. Die Verbände, nicht der Tee.", "Dreimal täglich. Oder einmal, dafür mit Überzeugung.", "Bitte sehr. Die Rechnung schicke ich Ihnen im nächsten Leben."],
    words: ["Husten Sie mal. Nein, in die andere Richtung.", "Ihr Schatten ist etwas blass. Sie sollten mehr schlafen, alle beide.", "Ich hatte einmal einen Patienten ohne Puls. Sehr höflicher Mann. Er kam noch jahrelang zur Nachsorge.", "Moos zwischen den Zehen ist normal. Moos zwischen den Rippen, da reden wir noch mal.", "Man hat mir den Titel aberkannt. Der Patient hat sich nie beschwert, das möchte ich betonen.", "Diese Leute mit den Rindengesichtern haben erstaunlich gute Zähne.", "Mein Einglas ist aus dem Auge einer Eule. Seitdem sehe ich nachts zu viel."],
    alarm: "Doktor Quast krempelt sich die Ärmel hoch und legt Verbände bereit.",
  },
  pim: {
    name: "Pim", job: "Finderkind", weapon: "Zwille", far: 96, power: 1.6, rest: 46, makes: [["zahn", 4], ["perle", 1], ["zahn", 7], ["mondsplitter", 1], ["zahn", 3], ["kohle", 3]],
    cage: ["Ich hab überhaupt nicht geweint! Das war der Käfig, der quietscht so!", "Ich bin Pim und ich find alles. Dich hab ich ja auch gefunden. Kann ich bei dir wohnen? Ich nehm auch das kleine Bett."],
    ready: ["Guck mal, was ich gefunden hab! Das lag einfach so in einem Mund.", "Tauschst du? Ach egal, kannst du haben.", "Das hat geglitzert, und dann hat es Aua gesagt. Hier."],
    words: ["Ich hab einen Freund unterm Bett. Der ist nett, aber er hat ganz kalte Finger.", "Rate mal, wie viele Zähne ich hab! Falsch, ich mein ja alle zusammen, in der Dose.", "Die Bäume spielen Ochs am Berg mit mir. Die schummeln.", "Wenn man ganz leise ist, hört man den Fußboden schlucken.", "Ich bin acht. Schon ganz lange.", "Kann das Pferd mal in mein Zimmer? Nur kurz? Nur über Nacht?", "Ich weiß, wo der Schlüssel liegt. Ich weiß nur nicht, für was."],
    alarm: "Pim klettert aufs Regal und lädt die Zwille.",
  },
};
const LODGER_HP = 14, CARE = MINUTE * 4, WORK_TIME = [11, 9, 7, 6, 5]; // so viele Minuten dauert es je nach Gemütlichkeit
const freshLodgers = () => ({ next: 0, call: null, people: {} });
let lodgers = freshLodgers(), flung = []; // wer da ist, und was gerade durch die Luft fliegt
const oneOf = who => lodgers.people[who], atHome = () => Object.keys(lodgers.people).filter(who => oneOf(who).bed), bedAt = key => key.split(",").map(Number);
SOUNDS.hilferuf = [0.4, 0.8, sing("sawtooth", 330, 520, 0.3, 0.4, { cut: 1300, attack: 0.05, vib: [6, 14] }), sing("sawtooth", 500, 310, 0.55, 0.45, { at: 0.36, cut: 1100, attack: 0.05, vib: [6, 20] })];

// DER RUF: irgendwo im Wald sitzt jemand in einem Käfig
function cryComes() {
  lodgers.next ||= clock + MINUTE * (clock > MINUTE * 25 ? 2 : 7); if (lodgers.call || clock < lodgers.next || clock % 90 !== 30 || story.step < 3 || inside || heroRoom || landHere || kehrHere() || siege || moonUp() || wakeful() || sailing || riding || fighting() || nagTrail) return;
  const left = Object.keys(LODGERS).filter(who => !oneOf(who)); if (!left.length) { lodgers.next = Infinity; return; } const spot = cageSpot(); if (!spot) { lodgers.next = clock + 60 * 25; return; }
  lodgers.call = { who: pickOne(left), ...spot, bars: 3 }; layCage(); save(); const [fx, fy] = feet(), where = directionOf(spot.x * TILE - fx, spot.y * TILE - fy); sound("hilferuf", { x: fx + Math.sign(spot.x * TILE - fx) * 90, y: fy + Math.sign(spot.y * TILE - fy) * 60 });
  announce(`Da ruft jemand um Hilfe! Das kam aus dem ${where}.`, 5000); hint("hilferuf", "Die Stelle ist auf der Karte eingezeichnet. Rechne damit, dass jemand aufpasst.", 5200);
}
function cageSpot() {
  const [ox, oy] = feet().map(v => Math.floor(v / TILE)); for (let i = 0; i < 200; i++) {
    const far = 30 + Math.random() * 18, a = Math.random() * 6.28, x = Math.round(ox + Math.cos(a) * far), y = Math.round(oy + Math.sin(a) * far); if (landAt(x, y, 5) || ruinAt(x, y, 6) || giantAt(x, y) || nearHome(x, y) || roomAt(x, y)) continue;
    let bad = 0; for (let j = -2; j <= 3; j++) for (let k = -2; k <= 2; k++) if (isSolid(x + k, y + j) || tileAt(x + k, y + j).ground === "water") bad += Math.abs(k) < 2 && j >= 0 ? 9 : 1; if (bad < 5) return { x, y, level: zoneAt(depth(x, y)) };
  } return null;
}
const layCage = () => { const { x, y } = lodgers.call; placed.set(x + "," + y, { id: "kaefig", fixed: true }); refreshTile(x, y); };
const cageGuards = () => foes.filter(foe => foe.cage && !foe.gone);
const NOT_YET = ["Erst müssen die Viecher weg, sonst hast du gleich zwei Probleme.", "Während du am Schloss fummelst, beißt dir einer ins Bein. Erst kämpfen."], BARS = ["Das Schloss ist verrostet. Noch ein Ruck.", "Es knirscht. Gleich hast du es."];
Object.assign(THINGS, { kaefig: { name: "Käfig", text: "", needs: {}, icon: "kaefig", touch: () => openCage(), picture: () => cageArt(lodgers.call?.who) } });
function openCage() {
  const { call } = lodgers; if (!call) return; if (cageGuards().some(foe => heroFrom(foe) < 150)) { toast(pickOne(NOT_YET), 2400); return; } const px = call.x * TILE + 8, py = call.y * TILE + 6; sound("clack", { x: px, y: py }); shakeScreen(2); burst(px, py, 10, ["#8c6844", "#c8a070"], 5, 0.8);
  if (--call.bars > 0) { toast(BARS[2 - call.bars], 1500); return; } const { who, x, y } = call, { name, cage } = LODGERS[who]; placed.delete(x + "," + y); refreshTile(x, y); sound("break", { x: px, y: py }); burst(px, py, 12, ["#8c6844", "#5a4030", "#c8a070"], 20, 1.5);
  lodgers.people[who] = { bed: null, x: x * TILE, y: y * TILE, dir: "down", hp: LODGER_HP, down: 0, limp: 0, due: 0, made: 0, said: Math.floor(Math.random() * 7), care: 0 }; lodgers.call = null; lodgers.next = clock + MINUTE * 9; calmMind(25); writeSave(); findBeds();
  dialog(who, name, cage, ["Na klar", () => { hint("zimmer", "Bau ein Zimmer mit Tür, Dielen, Licht und einem eigenen Bett. Wenn es ganz ordentlich ist, zieht jemand ein.", 7000, { now: true }); }]);
}

// EINZIEHEN: Wer frei ist, sucht sich ein Bett, in dem noch keiner schläft
const bedRoomOf = key => { const [x, y] = bedAt(key), room = roomAt(x, y); return room && !room.hall ? room : null; }, bedOk = key => { if (placed.get(key)?.id !== "bett") return false; const room = bedRoomOf(key); return !!room && cozyRoom(room).level > 0; };
function findBeds() { // fehlt nur eine Wand, bleiben sie gut sechs Minuten und meckern. Fehlt das Bett, sind sie nach ein paar Sekunden weg
  const used = new Set(atHome().map(who => oneOf(who).bed)); used.add(bed);
  for (const [who, one] of Object.entries(lodgers.people)) {
    if (one.bed) { if (bedOk(one.bed)) one.lost = 0; else if (!siege && (one.lost = (one.lost ?? 0) + (placed.get(one.bed)?.id === "bett" ? 1 : 40)) > 150) { one.bed = null; toast(`${LODGERS[who].name} hat kein Bett mehr und wohnt erst mal bei Bram.`, 3400); } continue; }
    for (const [key, thing] of placed) if (thing.id === "bett" && !used.has(key) && bedOk(key)) {
      const [x, y] = bedAt(key), [px, py] = lodgerFloor(roomAt(x, y), x, y); used.add(key); Object.assign(one, { bed: key, x: px * TILE, y: py * TILE, path: null, due: clock + MINUTE * 3, lost: 0 }); sound("door", { x: px * TILE, y: py * TILE }); announce(`${LODGERS[who].name} ist bei dir eingezogen.`, 4200); hint("mitbewohner", "Schau ab und zu vorbei. Wer etwas für dich hat, zeigt es dir über dem Kopf.", 5200); save(); break;
    }
  }
}
const lodgerWalks = (x, y) => !isSolid(x, y) || placed.get(x + "," + y)?.id === "tuer";
function lodgerFloor(room, x, y) { const free = [...room.tiles].map(bedAt).filter(([i, j]) => !isSolid(i, j)); return free.length ? free.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[Math.floor(Math.random() * Math.min(3, free.length))] : [x, y]; }

// ALLTAG
const WORK_PLACE = { rieke: ["lagerfeuer", "kanonenofen", "tisch"], balduin: ["schmelzofen", "werkbank", "harzofen", "tuer"], jette: ["fenster", "tuer"], ottilie: ["pflanze", "blumentopf"], quast: ["tisch", "regal", "buecher"], pim: ["kiste", "knopf", "fischglas"] };
function lodgerGoal(who, one) { // wohin als Nächstes
  const [bx, by] = bedAt(one.bed), room = bedRoomOf(one.bed); if (!room) return null; const [x, y] = [Math.floor((one.x + 8) / TILE), Math.floor((one.y + 11) / TILE)]; let goal = null;
  if (Math.random() < 0.5) { const spots = []; for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) if (WORK_PLACE[who].includes(placed.get((bx + i) + "," + (by + j))?.id)) spots.push([bx + i, by + j]); const at = spots.length && pickOne(spots); if (at) goal = [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 0]].map(([i, j]) => [at[0] + i, at[1] + j]).find(([i, j]) => lodgerWalks(i, j)); }
  goal ??= lodgerFloor(room, bx + Math.floor(Math.random() * 7) - 3, by + Math.floor(Math.random() * 7) - 3); const path = hoofWay(x, y, ...goal, 260, lodgerWalks); return path.length > 1 ? path.slice(1) : null;
}
function walkLodger(one, speed) {
  const next = one.path?.[0]; if (!next) { one.path = null; one.moving = false; return; } const dx = next[0] * TILE - one.x, dy = next[1] * TILE - one.y, d = Math.hypot(dx, dy); one.moving = true; one.step = (one.step ?? 0) + speed;
  if (d <= speed) { one.x = next[0] * TILE; one.y = next[1] * TILE; one.path.shift(); return; } if (!lodgerWalks(...next)) { one.path = null; return; } one.x += dx / d * speed; one.y += dy / d * speed; one.dir = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? "left" : "right" : dy < 0 ? "up" : "down";
}
const lodgerPrize = (who, one) => LODGERS[who].makes[one.made % LODGERS[who].makes.length], prizeItem = (id, one) => id === "barren" ? ["mooskupferbarren", "greyeisenbarren", "blutsteinbarren", "auritbarren"][Math.min(3, Math.max(0, mostDug()))] : id;
const mostDug = () => ["greyeisenbarren", "blutsteinbarren", "auritbarren"].filter(id => known.has(id)).length; // Balduin schmilzt, was du schon kennst
function stepLodger(who, one) {
  const kind = LODGERS[who], [fx, fy] = feet(), far = Math.hypot(one.x + 8 - fx, one.y + 11 - fy); if (!one.due) one.due = clock + MINUTE * 5; if (far > 620) return;
  if (one.down) { if (clock < one.down) return; Object.assign(one, { down: 0, hp: LODGER_HP, limp: clock + MINUTE * 3 }); if (far < 200) toast(`${kind.name} steht wieder. Humpelt noch ein bisschen.`, 2400); }
  const slow = clock < one.limp, foe = slow ? null : nearestFoe(one, kind.far ?? 74); one.wait = (one.wait ?? 0) - 1; one.hit = Math.max(0, (one.hit ?? 0) - 1);
  for (const enemy of foes) if (!enemy.gone && !enemy.hidden && !enemy.phantom && !["still", "sleep", "stun"].includes(enemy.state) && clock > (one.sore ?? 0) && Math.hypot(enemy.x - one.x - 8, enemy.y - one.y - 11) < enemy.r + 10) { // wer zu nah kommt, bekommt etwas ab
    one.sore = clock + 50; one.hp -= enemy.power * 0.6; burst(one.x + 8, one.y + 8, 8, ["#c8323f", "#8c1f34"], 6, 0.9); sound("hurt", { x: one.x, y: one.y }, 0.5); if (one.hp <= 0) { Object.assign(one, { down: clock + 60 * 45, path: null, moving: false }); sound("thud", { x: one.x, y: one.y }); toast(`${kind.name} ist umgefallen. Das wird schon wieder.`, 2600); } return;
  }
  if (kind.heals && far < 110 && !slow && vitals.life < maxLife() * 0.6 && !vitals.dead && clock > one.care && (foes.length || siege)) { one.care = clock + 60 * 16; flung.push({ x: one.x + 8, y: one.y + 4, to: "hero", t: 0, look: "verband" }); sound("toss", { x: one.x, y: one.y }); }
  if (foe) { fightLodger(one, kind, foe); return; }
  if (one.path) walkLodger(one, slow ? 0.32 : 0.62); else { one.moving = false; if (one.wait <= 0) { one.wait = 150 + Math.random() * 260; one.path = lodgerGoal(who, one); } else if (far < 40 && !one.path && clock % 30 === 0) one.dir = Math.abs(fx - one.x - 8) > Math.abs(fy - one.y - 11) ? fx < one.x + 8 ? "left" : "right" : fy < one.y + 11 ? "up" : "down"; }
  if (clock % 600 === 0) careFor(who, one);
}
function careFor(who, one) { // Balduin flickt, was bei dir kaputt ist, und Ottilie gießt
  const [bx, by] = bedAt(one.bed); if (who !== "balduin" && who !== "ottilie") return; for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) { const thing = placed.get((bx + i) + "," + (by + j)); if (!thing) continue; if (who === "balduin" && thing.hurt && !siege) { delete thing.hurt; sound("build", { x: (bx + i) * TILE, y: (by + j) * TILE }, 0.7); save(); return; } if (who === "ottilie" && thing.id === "pflanze") thing.grown = Math.min(PLANT_TIME, (thing.grown ?? 0) + 60 * 5); }
}
function nearestFoe(one, range) { let best = null, least = range; for (const foe of foes) { if (foe.gone || foe.hidden || foe.phantom || ["still", "sleep", "rise"].includes(foe.state)) continue; const d = Math.hypot(foe.x - one.x - 8, foe.y - one.y - 11); if (d < least) { best = foe; least = d; } } return best; }
function fightLodger(one, kind, foe) {
  const dx = foe.x - one.x - 8, dy = foe.y - one.y - 11, d = Math.hypot(dx, dy) || 1; one.path = null; one.moving = false; one.dir = Math.abs(dx) > Math.abs(dy) ? dx < 0 ? "left" : "right" : dy < 0 ? "up" : "down"; one.load = (one.load ?? 20) - 1; const power = kind.power * LEVEL_HP[Math.min(3, foe.level)] * 0.7;
  if (kind.far) { if (one.load <= 0) { one.load = kind.rest; one.hit = 14; flung.push({ x: one.x + 8, y: one.y + 5, to: foe, t: 0, look: kind.name === "Pim" ? "stein" : "pfeil", power }); sound(kind.name === "Pim" ? "toss" : "bowshot", { x: one.x, y: one.y }, 0.8); } return; }
  if (d > foe.r + 13) { const x = one.x + dx / d * 0.95, y = one.y + dy / d * 0.95; if (lodgerWalks(Math.floor((x + 8) / TILE), Math.floor((y + 11) / TILE))) { one.x = x; one.y = y; one.moving = true; one.step = (one.step ?? 0) + 0.95; } return; }
  if (one.load <= 0) { one.load = kind.rest; one.hit = 14; sound(kind.name === "Rieke" ? "clack" : "hit", { x: one.x, y: one.y }); hurtFoe(foe, power, dx / d * 3, dy / d * 3, { type: "stab" }); if (!foe.gone && !foe.boss) stunFoe(foe, kind.stun); }
}
function updateFlung() {
  if (!flung.length) return; for (const one of flung) { const [hx, hy] = feet(), [x, y] = one.to === "hero" ? [hx, hy - 6] : [one.to.x, one.to.y - 7], dx = x - one.x, dy = y - one.y, d = Math.hypot(dx, dy) || 1, speed = one.look === "verband" ? 2.4 : 4.4; one.x += dx / d * speed; one.y += dy / d * speed; one.turn = Math.atan2(dy, dx); if (++one.t > 90 || one.to.gone) { one.over = true; continue; } if (d > 7) continue; one.over = true; if (one.to === "hero") { healHero(3); sound("heart"); floatText("+", hx, hy - 20, "#f07078"); } else { hurtFoe(one.to, one.power, dx / d * 1.5, dy / d * 1.5, { type: "shot" }); sound("arrowhit", one.to, 0.7); } }
  flung = flung.filter(one => !one.over);
}
STEPS.push(() => {
  const { call } = lodgers; if (dream || telling) return; if (!call) cryComes(); else if (!inside && !kehrHere()) {
    const d = heroFrom({ x: call.x * TILE + 8, y: call.y * TILE + 8 }); if (d < 560 && clock % 720 === 0) sound("hilferuf", { x: call.x * TILE, y: call.y * TILE }, 0.8);
    if (d < 150 && !call.awake) { call.awake = true; const list = WILD_FOES[call.level].filter(([type]) => !FOES[type].still && !FOES[type].flies); for (let i = 0, a = Math.random() * 6; i < 3 + (call.level > 1 ? 1 : 0); i++, a += 1.8) { const [px, py] = openTile(call.x + Math.round(Math.cos(a) * 3), call.y + 1 + Math.round(Math.sin(a) * 2)); spawnFoe(pickWeighted(list), px, py, { level: call.level, state: "rise" }).cage = true; } sound("growl", { x: call.x * TILE, y: call.y * TILE }); }
  }
  if (clock % 150 === 75 && !inside && Object.keys(lodgers.people).length) findBeds(); if (!inside && !kehrHere()) for (const who of atHome()) stepLodger(who, oneOf(who)); updateFlung();
  if (siege && siege.t === 200) { const near = atHome().filter(who => Math.hypot(oneOf(who).x - siege.x, oneOf(who).y - siege.y) < 400); if (near.length) announce(LODGERS[pickOne(near)].alarm, 3000); }
});

// REDEN
NEARBY.push((x, y) => {
  if (riding || hopping || inside) return null; const [fx, fy] = feet(); for (const who of atHome()) { const one = oneOf(who), i = Math.floor((one.x + 8) / TILE), j = Math.floor((one.y + 11) / TILE), d = Math.hypot(one.x + 8 - fx, one.y + 11 - fy); if (d > (x === undefined ? 23 : 52)) continue; if (x !== undefined ? x !== i || y !== j && y !== j - 1 : !facing({ x: one.x + 8, y: one.y + 11 }, 0.3)) continue; return { x: i, y: j, left: i, top: j, wide: 1, high: 1, icon: "reden", use: () => talkLodger(who) }; } return null;
});
function lodgerLine(who) { // was gerade los ist, sonst das Nächste von der eigenen Liste
  const one = oneOf(who), { words } = LODGERS[who], room = bedRoomOf(one.bed), mates = atHome().filter(other => other !== who && room?.tiles.has(oneOf(other).bed)); one.said++; if (!room) return pickOne(["Hier fehlt ein Stück Wand. Schön luftig, aber so bleibe ich nicht lange.", "Eben stand da draußen einer und hat mir beim Schlafen zugeguckt. Mach bitte die Wand wieder zu."]); if (one.said % 3 === 0) {
    const now = [clock < one.limp && "Geht schon. Ich hab ja noch ein zweites Bein.", mates.length && `${LODGERS[mates[0]].name} schnarcht. Ich sage nur, wie es ist.`, rainNow() > 0.4 && "Hör mal, wie das aufs Dach trommelt. Ich zähl immer mit, und es sind immer zu viele.", fogNow() > 0.4 && "Bei dem Nebel mach ich keinem auf. Auch dir nicht, wenn du klopfst. Nimm es nicht persönlich.", nag.tame && one.said % 2 && "Dein Pferd hat heute Nacht durchs Fenster geguckt. Es hat doch gar keine Augen.", cozyRoom(room).wish].filter(Boolean); return pickOne(now);
  } return words[one.said % words.length];
}
function talkLodger(who) {
  const one = oneOf(who), kind = LODGERS[who], { name } = kind; if (one.down) { toast(`${name} liegt da und winkt ab. Geht gleich wieder.`, 2200); return; } one.path = null; one.wait = 200;
  if (clock >= one.due) { const [raw, count] = lodgerPrize(who, one), id = prizeItem(raw, one), room = bedRoomOf(one.bed), level = room ? cozyRoom(room).level : 0; one.made++; one.due = clock + MINUTE * WORK_TIME[level]; give(id, count); sound("pick"); save(); dialog(who, name, pickOne(kind.ready), ["Danke"], ["Und sonst?", () => chatLodger(who)]); return; }
  chatLodger(who);
}
function chatLodger(who) {
  const one = oneOf(who), { name, heals } = LODGERS[who]; dialog(who, name, lodgerLine(who), heals && vitals.life < maxLife() && [clock > (one.cure ?? 0) ? "Verbinden, bitte" : "Noch mal verbinden?", () => { if (clock <= (one.cure ?? 0)) { dialog(who, name, "Der Verband von vorhin ist noch gut. Kommen Sie in ein paar Minuten wieder.", ["Na gut"]); return; } one.cure = clock + CARE; sound("bandage"); healHero(99); closePanel(); toast("Doktor Quast wickelt sehr gründlich. Du kannst dich kaum bewegen, aber es tut nichts mehr weh.", 3200); }], ["Und sonst?", () => chatLodger(who)], ["Bis später"]);
}

// ZEICHNEN
const lodgerArts = new Map();
function lodgerArt(who, id, mirror) { // gezeichnet wie die eigene Figur, nur mit anderen Sachen an
  const key = who + id + mirror; if (lodgerArts.has(key)) return lodgerArts.get(key); const mine = look, { small, ...one } = LODGER_LOOKS[who]; look = { ...freshLook(), ...one };
  const [, h, H, i] = HAIR_TONES[look.hairTone], [, s, S] = SKIN_TONES[look.skin], [, b, B] = CLOTH_TONES[look.cloth], [, r, R] = SCARF_TONES[look.scarf]; let rows = heroRows(id, { head: null, chest: null, feet: null }); look = mine; if (small) rows = rows.filter((_, y) => y !== 11 && y !== 13);
  const image = toImage(rows, { colors: { ...COLORS, h, H, i, s, S, b, B, r, R }, mirror }); lodgerArts.set(key, image); return image;
}
function cageArt(who) {
  const key = "kaefig" + who + (clock >> 5 & 1); if (lodgerArts.has(key)) return lodgerArts.get(key); const image = newCanvas(26, 36), c = image.getContext("2d"); c.drawImage(toImage(paintCage(false), { colors: RUIN_TONES }), 0, 0); if (who) { const body = lodgerArt(who, "downStand", false); c.drawImage(body, 5, 30 - body.height + (clock >> 5 & 1)); } c.drawImage(toImage(paintCage(true), { colors: RUIN_TONES }), 0, 0); lodgerArts.set(key, image); return image;
}
const WEAPON_LOOK = { rieke: ["#4a4a56", "#6c6c7a"], balduin: ["#8c8c9a", "#c4c4cc"], ottilie: ["#a0683c", "#c89058"], quast: ["#5a3c2a", "#7c5438"], jette: ["#a0683c", "#c89058"], pim: ["#a0683c", "#c89058"] };
function drawLodger(who, one) {
  const x = Math.round(one.x) - camera.x, y = Math.round(one.y) - camera.y, side = one.dir === "left" || one.dir === "right", step = one.moving && Math.floor((one.step ?? 0) / 6) % 2, image = lodgerArt(who, (side ? "side" : one.dir) + (step ? "Walk" : "Stand"), one.dir === "left" || !side && step && Math.floor((one.step ?? 0) / 12) % 2), low = 16 - image.height; ctx.fillStyle = COLORS._; ctx.fillRect(x + 3, y + 14, 10, 2);
  if (one.down) { ctx.save(); ctx.translate(x + 8, y + 11); ctx.rotate(Math.PI / 2); ctx.drawImage(lodgerArt(who, "downStand", false), -8, -8); ctx.restore(); for (let i = 0; i < 3; i++) { const a = clock / 14 + i * 2.1; ctx.fillStyle = "#ffd866"; ctx.fillRect(Math.round(x + 8 + Math.cos(a) * 8), Math.round(y - 1 + Math.sin(a) * 3), 2, 2); } return; }
  if (one.sore > clock && clock >> 2 & 1) return; const limp = clock < one.limp && step ? 1 : 0; ctx.drawImage(image, x, y + low + limp);
  if (one.hit) { const [dark, light] = WEAPON_LOOK[who], a = { right: 0, down: 1.57, left: 3.14, up: -1.57 }[one.dir] + (LODGERS[who].far ? 0 : (one.hit - 7) / 6), far = LODGERS[who].far ? 8 : 13; for (let n = 5; n < far; n++) { ctx.fillStyle = dark; ctx.fillRect(Math.round(x + 7 + Math.cos(a) * n), Math.round(y + 9 + Math.sin(a) * n), 2, 2); } ctx.fillStyle = light; ctx.fillRect(Math.round(x + 5 + Math.cos(a) * far), Math.round(y + 7 + Math.sin(a) * far), 5, 5); }
}
ROW_PAINTERS.push(() => { if (inside) return; for (const who of atHome()) { const one = oneOf(who), x = one.x - camera.x, y = one.y - camera.y; if (x > -20 && y > -20 && x < viewW + 20 && y < viewH + 30) inRow(one.y + 14, () => drawLodger(who, one)); } });
OVER_PAINTERS.push(() => {
  for (const one of flung) { const x = Math.round(one.x - camera.x), y = Math.round(one.y - camera.y); if (one.look === "verband") ctx.drawImage(images.verband, x - 8, y - 8); else if (one.look === "stein") { ctx.fillStyle = COLORS.k; ctx.fillRect(x - 2, y - 2, 4, 4); ctx.fillStyle = "#a8a8b4"; ctx.fillRect(x - 1, y - 1, 2, 2); } else for (let i = 0; i < 9; i++) { ctx.fillStyle = i < 2 ? "#f4f9ff" : i > 6 ? "#c8323f" : "#c89058"; ctx.fillRect(Math.round(x - Math.cos(one.turn) * i), Math.round(y - Math.sin(one.turn) * i), 1, 1); } }
  if (inside || vitals.dead) return; for (const who of atHome()) { // eine Blase mit dem, was es zu holen gibt
    const one = oneOf(who); if (clock < one.due || one.down) continue; const x = Math.round(one.x) - camera.x, y = Math.round(one.y) - camera.y, [tx, ty] = [Math.floor((one.x + 8) / TILE), Math.floor((one.y + 11) / TILE)]; if (x < -20 || y < -10 || x > viewW || y > viewH + 20 || roofHides(tx, ty)) continue;
    const top = y - 21 + Math.round(Math.sin(clock / 18) * 1.4), icon = images[prizeItem(lodgerPrize(who, one)[0], one)]; ctx.fillStyle = COLORS.k; ctx.fillRect(x - 1, top - 1, 18, 18); ctx.fillRect(x + 6, top + 17, 4, 3); ctx.fillStyle = "#efe4c8"; ctx.fillRect(x, top, 16, 16); ctx.fillRect(x + 7, top + 16, 2, 3); if (icon) ctx.drawImage(icon, x, top, 16, 16);
  }
});

// KARTE, HILFE, SPIELSTAND
MAP_ICONS.kaefig = mapIcon(p => { for (const x of [2, 5, 8]) p.rect(x, 4, 1, 7, "t"); p.rect(1, 3, 10, 2, "T"); p.rect(1, 11, 10, 1, "T"); p.line(2, 3, 5, 0, "T"); p.line(9, 3, 6, 0, "T"); p.rect(5, 6, 3, 3, "Q"); });
WORLD_MARKS.push(() => lodgers.call ? [{ icon: "kaefig", x: lodgers.call.x + 0.5, y: lodgers.call.y + 0.5, name: "Hilferuf" }] : []);
HELP.Mitbewohner = [
  ["Der Käfig", "Manchmal ruft im Wald jemand um Hilfe. Die Stelle steht dann auf der Karte. Um den Käfig herum treiben sich Monster herum, erst danach bekommst du das Schloss auf. Sechs Leute kannst du auf diese Weise finden."],
  ["Ein Zimmer für jeden", "Wer frei ist, sucht sich ein Bett, in dem noch niemand schläft. Das Zimmer braucht Wände und eine Tür und muss mindestens ganz ordentlich sein, also zum Beispiel Dielen, ein Licht und ein paar Möbel haben. In deiner alten Hütte ist kein Platz."],
  ["Arbeit", "Jeder arbeitet an etwas anderem: Essen, Barren, Pfeile, Samen, Verbände oder Fundsachen. Siehst du eine Sprechblase, dann hol es dir ab. Je gemütlicher das Zimmer, desto schneller geht es. Balduin repariert außerdem deine Wände, und Ottilie kümmert sich um die Beete."],
  ["Wenn es Ärger gibt", "Greift jemand das Haus an, kämpfen alle mit. Wer zu viel abbekommt, fällt um, steht nach einer Weile wieder auf und humpelt noch etwas. Sterben kann keiner."],
];
remember("mitbewohner", () => ({ ...lodgers, next: lodgers.next === Infinity ? 1e15 : lodgers.next, call: lodgers.call && { ...lodgers.call, awake: false }, people: Object.fromEntries(Object.entries(lodgers.people).map(([who, { path, hit, sore, moving, step, load, wait, ...one }]) => [who, one])) }), data => {
  lodgers = { ...freshLodgers(), ...data, people: Object.fromEntries(Object.entries(data?.people ?? {}).filter(([who]) => LODGERS[who])) }; flung = []; if (lodgers.call) layCage();
});
