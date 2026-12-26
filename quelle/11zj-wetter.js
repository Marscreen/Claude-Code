// WETTER: Regen, Nebel und Blättersturm. Kommt alle paar Minuten, bleibt eine Weile und ändert, wie gut man dich hört und sieht.
const SKY_PLAN = { regen: [2, 2.2, 3.4], niesel: [2.6, 2, 3.6], nebel: [3, 2.4, 3.6], laub: [2.8, 1.3, 2.1] }; // wie oft, kürzeste und längste Dauer in Minuten
const freshSky = () => ({ kind: null, plan: null, at: 0, end: 0, next: 0, dir: 1, n: 0 }); let sky = freshSky(), wetness = 0, heaps = [], parade = null, nextParade = 0, leafWay = 0;
const skyShare = kind => sky.kind !== kind || kehrHere() ? 0 : Math.max(0, Math.min(1, (clock - sky.at) / 400, (sky.end - clock) / 400)) * (1 - Math.max(moods.moor, moods.asche, moods.friedhof, moods.dorf)); // manche Gegenden haben ihr eigenes Wetter
const fogNow = () => inside ? 0 : skyShare("nebel"), leafNow = () => inside ? 0 : skyShare("laub"), drizzle = () => Math.max(skyShare("regen") * 0.75, skyShare("niesel") * 0.26);
const SKY_HINT = { regen: "Es regnet. Fackeln gehen aus, Laternen nicht. Dafür hört man dich schlechter.", niesel: "Ein bisschen Niesel. Davon geht noch keine Fackel aus.", nebel: "Nebel. Monster sehen dich erst, wenn du fast vor ihnen stehst. Du sie leider auch.", laub: "Ein Blättersturm! Gegen den Wind kommst du schlecht voran. Hinterher lohnt es sich, in die Laubhaufen zu gucken." };
const FORECAST = { regen: "Das Wetter: Es kommt Regen. Holt die Wäsche rein, sagt er.", niesel: "Das Wetter: etwas Niesel, nichts für Angeber.", nebel: "Das Wetter: Nebel. Zählt vorher durch, sagt er, und danach noch mal.", laub: "Das Wetter: Wind mit Laub. Mützen festhalten." };
const planSky = () => pickWeighted(Object.entries(SKY_PLAN).filter(([kind]) => kind !== sky.kind).map(([kind, [weight]]) => [kind, weight]));
function startSky(kind, time) { const [, from, to] = SKY_PLAN[kind]; Object.assign(sky, { kind, at: clock, end: clock + (time ?? MINUTE * (from + Math.random() * (to - from))), dir: Math.random() < 0.5 ? 1 : -1, n: sky.n + 1 }); nextParade = clock + MINUTE * 0.6; if (kind === "laub") sound("wind"); hint("wetter_" + kind, SKY_HINT[kind], 5200); save(); }
function endSky() { if (sky.kind === "laub") dropHeaps(); const plan = planSky(); Object.assign(sky, { kind: null, plan, next: clock + MINUTE * (3 + Math.random() * 4.5) }); save(); }
function updateSky() {
  const rain = rainNow(); wetness = Math.max(0, Math.min(1, wetness + (rain ? rain / 1300 : -1 / 5400)));
  if (sky.kind) {
    if (storm || moonUp()) sky.end = Math.min(sky.end, clock + 200); if (clock > sky.end) { endSky(); return; } if (!storm && rain && clock % 60 === 0) growPlants(30 * rain); if (leafNow() > 0.1) blowLeaves(leafNow()); stepParade();
  } else if (clock % 30 === 0) {
    sky.next ||= clock + MINUTE * (clock > MINUTE * 30 ? 2 : 9); sky.plan ??= planSky(); if (clock > sky.next && !storm && !moonUp() && !siege && !wakeful() && !dream && !maze && clock + MINUTE < horror.nextStorm) startSky(sky.plan);
  }
  if (heaps.length && clock > heaps[0].until) heaps.shift(); if (hero.moving && hero.walk % 16 === 8 && wetness > 0.15 && !inside) { const [x, y] = heroTile(); if (puddleAt(x, y)) { sound("splash", null, 0.2); splash(hero.x + 8, hero.y + 13, 5); } }
}
STEPS.push(() => updateSky());

// REGEN: Pfützen, die langsam größer werden und nachher wieder trocknen
const PUDDLE_GROUND = ["grass", "path", "gravel"], puddleAt = (x, y) => { if (mix(x, y, 88) > 0.1) return 0; const size = wetness * 1.5 - 0.2 - mix(x, y, 89) * 0.6; if (size <= 0) return 0; const tile = tileAt(x, y); return PUDDLE_GROUND.includes(tile.ground) && !tile.object && !tile.floor && !tile.thing && !tile.land ? Math.min(3, 1 + Math.floor(size * 3)) : 0; };
const paintPuddle = (size, look, red) => { // zwei bis drei Mulden, die ineinanderlaufen. Oben ein dunkler Rand, unten spiegelt sich der Himmel
  const p = new Painter(20, 12, 240 + look), [edge, deep, mid, shine] = red ? ["#241014", "#4c2228", "#6c343a", "#b88482"] : ["#121a28", "#28384e", "#3e546e", "#90a8c0"], pits = [[9, 6, 1], [6 + look, 7, 0.62], [13 - look, 5 + look % 2, 0.7]].map(([x, y, share]) => [x, y, (2.2 + size * 1.7) * share, (1.3 + size * 0.85) * share]);
  const wet = (i, j) => pits.some(([x, y, rx, ry]) => Math.hypot((i - x) / rx, (j - y) / ry) <= 1); for (let j = 0; j < 12; j++) for (let i = 0; i < 20; i++) if (wet(i, j)) p.put(i, j, !wet(i, j - 1) ? edge : !wet(i, j + 1) ? mid : (i + j * 3 + look) % 11 < 3 && j > 4 ? mid : deep); if (size > 1) { p.rect(7 + look, 6, 4, 1, shine); p.rect(9 + look, 7, 2, 1, shine); } return p.rows;
};
GROUND_PAINTERS.push(() => {
  if (inside || wetness < 0.15) return; const left = Math.floor(camera.x / TILE) - 1, top = Math.floor(camera.y / TILE) - 1, rain = rainNow(); for (let y = top; y <= top + viewH / TILE + 2; y++) for (let x = left; x <= left + viewW / TILE + 2; x++) {
    const size = puddleAt(x, y); if (!size) continue; const look = Math.floor(mix(x, y, 90) * 3), red = zoneAt(depth(x, y)) === 2, px = x * TILE - 2 - camera.x, py = y * TILE + 3 - camera.y; ctx.globalAlpha = 0.85; ctx.drawImage(artOf("pfuetze" + size + look + red, () => paintPuddle(size, look, red)), px, py); ctx.globalAlpha = 1;
    if (rain) { const t = loop(clock + Math.floor(mix(x, y, 91) * 90), Math.round(50 - rain * 26)); if (t < 14) { const r = Math.round(t / 4), cx = px + 7 + Math.floor(mix(x, y + (clock >> 6), 92) * 6), cy = py + 6; ctx.fillStyle = `rgba(200, 216, 236, ${0.6 - t * 0.04})`; ctx.fillRect(cx - r, cy, 1, 1); ctx.fillRect(cx + r, cy, 1, 1); if (r) { ctx.fillRect(cx - r + 1, cy - 1, r * 2 - 1, 1); ctx.fillRect(cx - r + 1, cy + 1, r * 2 - 1, 1); } } }
  }
});

// NEBEL: Nur rund um dich und um Lichter ist er dünner
const mist = newCanvas(8, 8), mistCtx = mist.getContext("2d"), mistHole = makeLight(66, [0, 0, 0], 1);
SKY_PAINTERS.push(() => {
  const thick = fogNow(); if (thick < 0.02) return; if (mist.width !== viewW || mist.height !== viewH) { mist.width = viewW; mist.height = viewH; }
  mistCtx.globalCompositeOperation = "copy"; mistCtx.fillStyle = `rgba(128, 142, 160, ${0.86 * thick})`; mistCtx.fillRect(0, 0, viewW, viewH); mistCtx.globalCompositeOperation = "destination-out"; const breath = Math.sin(clock / 90) * 3, hole = (image, x, y) => mistCtx.drawImage(image, Math.round(x - camera.x - image.width / 2), Math.round(y - camera.y - image.height / 2));
  hole(mistHole, hero.x + 8 + breath, hero.y + 6); mistCtx.globalAlpha = 0.55; for (const [kind, x, y] of lights) if (kind !== "hero") hole(LIGHTS[kind], x, y); mistCtx.globalAlpha = 1; ctx.drawImage(mist, 0, 0); fogLayer(thick, clock / 8, clock / 34); fogLayer(thick, 60 - clock / 15, 40 - clock / 27); fogLayer(thick * 0.8, 20 + clock / 5, 90); drawParade(thick);
});

// EINE REIHE LEUTE: gehen im Nebel vorbei, alle an der Hand. In der Reihe ist ein Platz frei.
const LINK = 17, paradeAt = i => [parade.x - parade.dir * i * LINK, parade.y + Math.sin(i * 1.9 + clock / 40) * 1.2];
function startParade() { const [x, y] = feet(), dir = Math.random() < 0.5 ? 1 : -1, up = Math.random() < 0.6 ? -1 : 1; parade = { x: x - dir * (viewW / 2 + 16), y: y + up * (44 + Math.random() * 12) + 6, dir, free: 2 + Math.floor(Math.random() * 2), gone: 0, look: false, kinds: Array.from({ length: 6 }, () => Math.floor(Math.random() * SHADES)) }; sound("whisper", { x: parade.x, y: parade.y }, 1.4); hint("parade", "Da gehen welche, alle an der Hand. In der Reihe ist ein Platz frei.", 4600); }
function stepParade() {
  if (!parade) { if (fogNow() > 0.8 && clock > nextParade && !fighting() && !vitals.dead && !heroRoom) { nextParade = clock + MINUTE * (1.1 + Math.random() * 1.2); startParade(); } return; }
  const walk = parade; if (walk.gone) { if (++walk.gone > 34) parade = null; return; } walk.x += walk.dir * 0.42; if (clock % 26 === 0) sound("stepGrass", { x: walk.x, y: walk.y }, 1.3); const [hx, hy] = feet(); if (fogNow() < 0.2 || vitals.dead) { walk.gone = 1; return; }
  const [fx, fy] = paradeAt(walk.free); if (Math.abs(fx - hx) < 9 && Math.abs(fy - hy) < 9) { joinParade(); return; } if (walk.kinds.some((kind, i) => { const [x, y] = paradeAt(i); return i !== walk.free && Math.hypot(x - hx, y - hy) < 17; })) { walk.look = true; walk.gone = 1; sound("gasp"); shockMind(7); toast("Sie gucken dich alle an. Dann ist da nur noch Nebel.", 2600); }
  if ((walk.x - walk.dir * 6 * LINK - hx) * walk.dir > viewW / 2 + 20) parade = null;
}
function paradeGoal() { // sie gehen gern dahin, wo du noch nie warst
  const [x, y] = heroTile(); let best = null, near = 190; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const land = landField(Math.floor(x / LAND_FIELD) + i, Math.floor(y / LAND_FIELD) + j); if (!land || seenLands.has(land.id)) continue; const far = Math.hypot(land.x - x, land.y - y) - land.reach; if (far > 24 && far < near) { near = far; const a = Math.atan2(y - land.y, x - land.x); best = [land.x + Math.cos(a) * (land.reach + 7), land.y + Math.sin(a) * (land.reach + 7)]; } }
  if (!best) { const a = Math.random() * 6.28; best = [x + Math.cos(a) * 70, y + Math.sin(a) * 70]; } const [px, py] = openTile(Math.round(best[0]), Math.round(best[1])); return [Math.floor(px / TILE), Math.floor(py / TILE)];
}
function joinParade() { const goal = paradeGoal(); parade = null; nextParade = Infinity; takeWay({ free: true, sound: "breath", to: () => [...goal, hero.dir], then: () => { give("zahn", 5); announce("Links eine kalte Hand, rechts eine warme. Als sie loslassen, bist du ganz woanders und hast fünf Zähne in der Tasche.", 6000, { now: true }); save(); } }); }
function drawParade(thick) {
  if (!parade) return; const show = thick * (parade.gone ? 1 - parade.gone / 34 : 1); parade.kinds.forEach((kind, i) => {
    const [x, y] = paradeAt(i); if (i < 5) { const [nx, ny] = paradeAt(i + 1), broken = i === parade.free || i + 1 === parade.free; ctx.globalAlpha = show * 0.62; ctx.fillStyle = "#16131f"; for (let n = 3; n < LINK - 3; n++) { if (broken && (i === parade.free ? n < 9 : n > LINK - 9)) continue; const px = x + (nx - x) * n / LINK, py = y + (ny - y) * n / LINK - 17 + Math.sin(n / LINK * Math.PI) * 4; ctx.fillRect(Math.round(px - camera.x), Math.round(py - camera.y), 1, 2); } }
    if (i === parade.free) return; const { image, eyes } = shadeImage(kind, parade.dir < 0), bob = Math.abs(Math.sin(clock / 13 + i)) * 1.6, left = Math.round(x - camera.x) - (image.width >> 1), top = Math.round(y - bob - camera.y) + 2 - image.height; ctx.globalAlpha = show * 0.6; ctx.drawImage(image, left, top); if (parade.look) { ctx.globalAlpha = show; ctx.fillStyle = "#fff4d8"; for (const [ex, ey] of eyes) ctx.fillRect(left + ex, top + ey, 1, 1); }
  }); ctx.globalAlpha = 1;
}

// BLÄTTERSTURM: der Wind bläst die ganze Zeit in eine Richtung
const WILTED = [["#b8a840", "#8c9c3c", "#c07830", "#6c7c30"], ["#c4c8d4", "#989eb0", "#e4e8f0", "#7c8296"], ["#d84450", "#a02834", "#f07868", "#701c28"], ["#f0c850", "#c09030", "#fff0a0", "#8c6420"]], leafTones = () => WILTED[zoneHere()]; // welkes Laub je Holzart
function blowLeaves(share) {
  if (!gust || clock - gust.at > gust.hold) { startGust(4.5 + Math.random() * 3); gust.dir = sky.dir; } if (Math.random() > share * 0.85) return; const tones = leafTones(), sway = sky.dir * (1.5 + Math.random() * 2.1);
  particles.push({ x: hero.x + 8 - sky.dir * (viewW / 2 + 14) + (Math.random() < 0.6 ? 0 : sky.dir * Math.random() * viewW), y: hero.y + (Math.random() - 0.5) * (viewH + 40) + 16, z: 4 + Math.random() * 30, vx: sway, vy: (Math.random() - 0.5) * 0.5, vz: 0, fall: 0, float: 1 + Math.random() * 6, life: 90 + Math.random() * 80, color: tones[Math.floor(Math.random() * 3)], size: Math.random() < 0.65 ? 2 : 1 });
}
OVER_PAINTERS.push(() => { // Blätter trudeln quer durchs Bild und zeigen dabei mal die Fläche, mal nur die Kante
  const share = leafNow(); if (share < 0.02) return; const tones = leafTones(), wind = 0.55 + gustAt(hero.x) * 0.6, count = Math.round(viewW * viewH / 620 * share); leafWay += wind * sky.dir; ctx.globalAlpha = 0.8;
  for (let i = 0; i < count; i++) { const speed = 1.6 + mix(i, 3, 260) * 1.6, run = leafWay * speed + mix(i, 1, 260) * 900, span = viewW + 24, round = Math.floor(run / span), x = Math.round(loop(run - camera.x, span)) - 12, y = Math.round(loop(mix(i, round, 261) * viewH + Math.sin(clock / 19 + i) * 7 + clock * 0.22 - camera.y, viewH + 12)) - 6, turn = (clock + i * 7 >> 3) % 4; ctx.fillStyle = tones[i % 3]; if (turn === 0) { ctx.fillRect(x, y, 3, 1); ctx.fillRect(x + 1, y + 1, 3, 1); } else if (turn === 2) { ctx.fillRect(x + 1, y - 1, 1, 3); ctx.fillRect(x + 2, y, 1, 2); } else { ctx.fillRect(x, y, 2, 2); if (i % 2) ctx.fillRect(x + 2, y + 1, 1, 1); } }
  ctx.globalAlpha = 1;
});
PACES.push(() => { const wind = leafNow() && gustAt(hero.x) * leafNow(); return !wind || !["left", "right"].includes(hero.dir) ? 1 : (hero.dir === "right") === sky.dir > 0 ? 1 + wind * 0.1 : 1 - wind * 0.2; });
function dropHeaps() { const zone = zoneHere(); if (inside) return; for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) { const spot = closeSpot(26, 120); if (!spot || heaps.some(one => Math.hypot(one.x - spot[0], one.y - spot[1]) < 30)) continue; heaps.push({ x: spot[0], y: spot[1], zone, look: i % 3, until: clock + MINUTE * 7 }); } if (heaps.length) toast("Der Wind hat das Laub zusammengekehrt.", 2400); }
const paintHeap = (zone, look) => { const p = new Painter(22, 13, 250 + look), tones = WILTED[zone]; for (let j = 0; j < 12; j++) for (let i = 0; i < 22; i++) { const top = 11 - Math.sin(i / 21 * Math.PI) * (8 + look) - (mix(i, look, 251) - 0.5) * 3; if (j < top) continue; const n = mix(i >> 1, j, 252 + look); p.put(i, j, j - top < 1.5 && n < 0.6 ? tones[2] : n < 0.24 ? tones[3] : n < 0.6 ? tones[1] : n < 0.9 ? tones[0] : tones[2]); } return p.outline().rows; };
ROW_PAINTERS.push(() => { if (inside) return; for (const heap of heaps) { if (offScreen(heap.x, heap.y, 20)) continue; const image = artOf("laub" + heap.zone + heap.look, () => paintHeap(heap.zone, heap.look)); inRow(heap.y + 3, () => ctx.drawImage(image, Math.round(heap.x - camera.x) - (image.width >> 1), Math.round(heap.y - camera.y) + 4 - image.height)); } });
NEARBY.push((x, y) => { if (inside || !heaps.length) return null; const heap = heaps.find(one => x === undefined ? heroFrom(one) < 22 && facing(one, -0.2) : heroFrom(one) < 40 && Math.abs(one.x - x * TILE - 8) < 13 && Math.abs(one.y - y * TILE - 8) < 13); return heap ? { x: Math.floor(heap.x / TILE), y: Math.floor(heap.y / TILE), left: heap.x / TILE - 0.65, top: heap.y / TILE - 0.6, wide: 1.3, high: 0.9, use: () => digHeap(heap), icon: "hand" } : null; });
const IN_HEAP = [["stick", 4, 2, 4], ["mushroom", 4, 1, 3], ["samen", 3, 1, 3], ["zahn", 4, 2, 5], ["beere", 3, 1, 3], ["knochen", 2, 1, 2], ["kohle", 2, 1, 3], ["verband", 1.4, 1, 1], ["ei", 1, 1, 2], ["wer", 2.4], ["hand", 1.6]];
function digHeap(heap) {
  heaps = heaps.filter(one => one !== heap); const tones = WILTED[heap.zone]; sound("harvest"); burst(heap.x, heap.y, 5, tones, 26, 1.7); swing = null; const what = pickWeighted(IN_HEAP.map(([id, weight]) => [id, weight])), [, , from, to] = IN_HEAP.find(([id]) => id === what);
  if (what === "wer") { spawnFoe(pickWeighted(WILD_FOES[heap.zone].filter(([type]) => !FOES[type].still)), heap.x, heap.y, { level: heap.zone, state: "rise", hunt: true }); sound("growl", heap); toast("Da hat jemand geschlafen.", 2200); } else if (what === "hand") { horror.hand = { x: Math.floor(heap.x / TILE), y: Math.floor(heap.y / TILE), at: clock }; sound("gasp"); shockMind(6); toast("Eine Hand. Sie nimmt sich einen Stock und geht wieder.", 2800); } else dropItem(what, dice([from, to]), heap.x, heap.y);
}
STATIC.push("$wetter"); const staticLine = line => line === "$wetter" ? sky.kind ? "Das Wetter: Er sagt, du sollst einfach mal rausgucken." : FORECAST[sky.plan] ?? STATIC[0] : line;
HELP["Unterwegs"].push(["Wetter", "Im Regen hört man dich schlechter, und alles wächst schneller. Im Nebel sieht man dich kaum. Nach einem Blättersturm liegen Laubhaufen herum, in denen oft etwas steckt."]);
remember("himmel", () => ({ ...sky, wetness }), data => { const { wetness: wet = 0, ...rest } = data ?? {}; sky = Object.assign(freshSky(), rest); wetness = wet; heaps = []; parade = null; nextParade = 0; });
