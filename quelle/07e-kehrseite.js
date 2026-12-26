// DIE KEHRSEITE: Derselbe Wald liegt noch einmal da, nur 240000 Kacheln weiter unten. Jede Kachel fragt drüben nach, was bei uns steht, und macht daraus die tote Fassung
const KEHR = 240000, KEHR_FROM = KEHR / 2, kehrseitig = (x, y) => y > KEHR_FROM && x < FAR;
const KEHR_LOOK = { title: "Kehrseite", reach: 1e9, step: "stepMire", ground: {
  grass: ["#260e16", "#381720", "#471d27", "#57262f", "#7c3a3c"], soil: ["#1a0b11", "#2a131a", "#361920", "#452127", "#643434"], path: ["#2a1a20", "#42292e", "#513438", "#614044", "#80585a"], gravel: ["#221820", "#382932", "#463540", "#56434e", "#74606c"],
  sand: ["#381e24", "#553235", "#643e40", "#744c4c", "#94685f"], water: ["#1c030b", "#330714", "#470b1b", "#5e1224", "#b4343c"] } };
KEHR_LOOK.pixels = Object.fromEntries(Object.entries(KEHR_LOOK.ground).map(([name, tones]) => [name, tones.map(hex => { const v = parseInt(hex.slice(1), 16); return (255 << 24 | (v & 255) << 16 | (v >> 8 & 255) << 8 | v >> 16) >>> 0; })]));
const KEHRLAND = { id: "kehr", fx: 0, fy: 0, kind: "kehr", look: KEHR_LOOK, x: 0, y: KEHR, reach: 1e9, level: 3, blocks: [], ways: [], isles: [], name: "Die Kehrseite" };
const kehrHere = () => hero.x < FAR * TILE && hero.y > KEHR_FROM * TILE; // bist du gerade drüben?
const KEHR_DECOR = ["wurzelchen0", "wurzelchen1", "wurzelchen2", "wurzelchen3", "wurzelchen4", "wurzelchen0", "wurzelchen2", "bodenauge0", "bodenauge1", "milchzahn0", "milchzahn1", "skull2", "skullB2", "pebbles2", "blutpfuetze0", "blutpfuetze1"];
function nestOf(ruin) { // wo bei uns eine Ruine steht, wächst drüben ein Wurzelnest
  const x = Math.round((ruin.left + ruin.right) / 2), y = Math.round((ruin.top + ruin.bottom) / 2) + KEHR; return { x, y, key: x + "," + y, rx: Math.max(4, (ruin.right - ruin.left) / 2), ry: Math.max(3.6, (ruin.bottom - ruin.top) / 2) };
}
const nestTorn = nest => taken.has(nest.key);
const bloody = name => { // dieselben Steine und Stämme, nur mit einem roten Schleier darüber
  const id = "kehr" + name; if (!(id in PROPS)) later(PROPS, id, () => { const image = PROPS[name], copy = newCanvas(image.width, image.height), c = copy.getContext("2d"); c.drawImage(image, 0, 0); c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(78, 20, 36, 0.56)"; c.fillRect(0, 0, copy.width, copy.height); return copy; }); return id;
};
function rootAt(tile, x, y) { tile.kind = "wurzel"; tile.object = "wurzel" + Math.floor(random(x, y, 963) * 8); }
let hutUp = false; // steht deine Hütte gerade auf eigenen Beinen?
const gateNear = (x, y) => { for (let j = 0; j < 4; j++) for (let i = -1; i <= 1; i++) if (placed.get(x + i + "," + (y - j))?.id === "wurzeltor") return true; return false; }; // vor dem Tor bleibt immer frei
function deadTile(x, y) {
  const up = y - KEHR, base = generateTile(x, up), roll = random(x, up, 961), pick = random(x, up, 964), tile = { zone: base.zone, ground: base.ground in KEHR_LOOK.ground ? base.ground : "soil", object: null, item: null, decor: [], land: KEHRLAND };
  if (gateNear(x, y)) { tile.ground = "soil"; return tile; }
  const house = nearPlace(x, up); if (house) { // Häuser: deine Hütte steht hier als etwas anderes, die übrigen stehen auf dem Kopf
    if (base.object === "building") { tile.object = house.id === 0 && hutUp ? null : "building"; if (house.id === 0 && x === house.doorX && up === house.doorY - 1) tile.deed = "heimtuer"; } else if (base.object === "grave" || (base.object === "fence" && house.id)) tile.object = base.object; if (house.id === 0) tile.ground = "soil"; return tile;
  }
  if (base.ground === "water") return tile;
  if (base.object === "fence") { tile.object = "fence"; return tile; }
  if (base.ruin && !base.ruin.crypt) {
    const nest = nestOf(base.ruin), d = Math.hypot((x - nest.x) / nest.rx, (y - nest.y) / nest.ry); if (d < 1.1) tile.ground = "soil";
    if (d > 0.74 && d < 1.08 && !(Math.abs(x - nest.x) < 1.6 && y > nest.y) && !nestTorn(nest)) rootAt(tile, x, y); else if (x === nest.x && y === nest.y && !nestTorn(nest)) tile.object = "building"; else if (d < 0.7 && roll < 0.3) tile.decor.push({ image: KEHR_DECOR[Math.floor(pick * KEHR_DECOR.length)], x: Math.floor(roll * 12), y: 5 }); return tile;
  }
  if (base.giant) { tile.ground = "soil"; if ((x + up) % 2 === 0) Object.assign(tile, { kind: "herzstein", stage: 3, variant: Math.floor(pick * ORE_VARIANTS), object: "herzstein" }); return tile; }
  if (base.stage !== undefined) { Object.assign(tile, { kind: "herzstein", stage: base.stage, variant: base.variant, object: "herzstein" }); return tile; }
  if (base.root || base.kind === "rock0") { Object.assign(tile, { kind: base.kind, object: base.object && bloody(base.object), root: base.root && [base.root[0], base.root[1] + KEHR] }); return tile; }
  const onPath = base.ground === "path", ridge = !onPath && Math.abs(noise(x / 13, up / 13, 971) - 0.5) < 0.026 && noise(x / 3.5, up / 3.5, 972) < 0.6; // Wurzeln ziehen sich in Bögen durch den Wald, auf den Wegen wächst nichts
  if (base.kind === "log" || base.kind === "deadtree" || base.object === "grave") { tile.object = base.object && base.object !== "grave" ? bloody(base.object) : base.object; tile.kind = base.kind; return tile; }
  if (base.kind && (base.kind in TREES || HARVEST[base.kind]?.tool === "axe")) { if (pick < 0.045 && !taken.has(x + "," + y)) { tile.mouth = true; tile.object = "building"; } else { tile.kind = "gravered"; tile.object = "gravered" + Math.floor(random(x, up, 8) * TREE_VARIANTS); } return tile; }
  if (ridge || (base.object?.startsWith("bush") && roll < 0.5) || (base.land && base.object && roll < 0.4)) { rootAt(tile, x, y); return tile; }
  if (base.item === "pebble" || (base.item === "stick" && roll < 0.35)) { tile.item = base.item === "stick" ? "knochen" : "pebble"; return tile; }
  if (roll < (onPath ? 0.05 : 0.17)) tile.decor.push({ image: KEHR_DECOR[Math.floor(pick * KEHR_DECOR.length)], x: Math.floor(random(x, up, 965) * 5), y: 3 + Math.floor(random(x, up, 966) * 4) });
  return tile;
}
