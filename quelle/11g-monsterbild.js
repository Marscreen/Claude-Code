// MONSTER ZEICHNEN
const foeImages = new Map(), whites = new WeakMap(), darks = new WeakMap();
function foeImage(type, pose, frame, back = false, mirror = false) { // Bild und Lage der leuchtenden Augen
  const key = type + pose + frame + back + mirror;
  let entry = foeImages.get(key);
  if (!entry) {
    if (mirror) { // gespiegelt aus dem fertigen Bild
      const { image, eyes } = foeImage(type, pose, frame, back), copy = newCanvas(image.width, image.height), c = copy.getContext("2d");
      c.translate(image.width, 0); c.scale(-1, 1); c.drawImage(image, 0, 0);
      entry = { image: copy, eyes: eyes.map(([x, y]) => [image.width - 1 - x, y]) };
    } else {
      const rows = (FOE_ART[type] ?? BOSS_ART[type])(pose, frame, back), eyes = [], tones = FOE_TONES[type] ?? BOSS_TONES[type];
      rows.forEach((row, y) => row.forEach((letter, x) => { if (letter === "*") eyes.push([x, y]); }));
      entry = { image: toImage(rows, { colors: { ...COLORS, ...tones } }), eyes };
    }
    foeImages.set(key, entry);
  }
  return entry;
}
function tinted(cache, image, color, mode) { // eingefärbte Kopie eines Bildes, einmal gemalt und dann gemerkt
  let copy = cache.get(image);
  if (!copy) { copy = newCanvas(image.width, image.height); const c = copy.getContext("2d"); c.drawImage(image, 0, 0); c.globalCompositeOperation = mode; c.fillStyle = color; c.fillRect(0, 0, copy.width, copy.height); cache.set(image, copy); }
  return copy;
}
const whiteOf = image => tinted(whites, image, "#fffbe8", "source-in"), darkOf = image => tinted(darks, image, "rgba(11, 10, 18, 0.5)", "source-atop"); // Treffer und Schlaf
function ownPose(foe) { // das alte Ich sieht aus wie du
  const look = ghostLook(foe.own.worn), side = Math.abs(foe.ax ?? 0) > Math.abs(foe.ay ?? 1) || foe.state === "chase", view = side ? "side" : foe.back ? "up" : "down";
  const phase = foe.state === "hit" ? 1 : Math.floor(foe.walk / 9) % 4, mirror = view === "side" ? foe.dir < 0 : phase === 3;
  return { image: look[view + (phase % 2 ? "Walk" : "Stand") + (mirror ? "Mirror" : "")], eyes: [] };
}
function foePose(foe) {
  if (foe.own) return ownPose(foe);
  if (foe.kind.mimic && foe.state === "still") return { image: ruinImage("chest", foe.skin ?? 0), eyes: [] };
  const { state, move, t, kind } = foe, special = move && ["blink"].includes(move.type);
  let pose = "walk", frame = kind.flies ? Math.floor((clock + foe.walk) / 7) % 4 : kind.ghostly || foe.boss?.id === "blutaebtissin" ? Math.floor(clock / 13) % 4 : Math.floor(foe.walk / 9) % 4;
  if (foe.stone) pose = "still"; else if (state === "wind" && !special) pose = "wind"; else if ((state === "hit" && !special) || (state === "rest" && t < 9 && !special)) pose = "hit"; else if (state === "stun" || state === "trapped") pose = "stun";
  else if (state === "still" || (state === "wake" && t < 8)) pose = "still"; else if (state === "roar") pose = t < 24 ? "walk" : "wind";
  if (pose !== "walk") frame = 0;
  if (state === "sleep") { frame = 0; if (kind.house) pose = "still"; }
  if (state === "hold") { pose = "hit"; frame = 0; }
  return foeImage(foe.look ?? foe.type, pose, frame, !foe.boss && (foe.kind.shield && foe.face !== undefined && !foe.bare ? Math.sin(foe.face) < -0.55 : foe.back) && pose === "walk", foe.dir < 0 && state !== "sleep");
}
function prepareFoes() { // malt im Voraus, was in der Nähe wohnt, damit es beim Auftauchen nicht ruckelt
  const wanted = new Set();
  for (const ruin of visibleRuins(170)) { if (ruin.guard && !slain.has(ruin.id)) wanted.add(BOSSES[ruin.kind].id); for (const [type] of RUIN_FOES[ruin.kind] ?? []) wanted.add(type); }
  if (landHere) for (const type of LAND_FOES[landHere.kind].looks) wanted.add(type);
  if (!wanted.size || siege) for (const [type] of WILD_FOES[zoneAt(depth(hero.x / TILE, hero.y / TILE))]) wanted.add(type);
  for (const foe of foes) wanted.add(foe.look ?? foe.type);
  for (const giant of giantsAround(hero.x, hero.y, 300)) if (giantState(giant) !== 2) wanted.add(GROWN[giant.kind]);
  for (const type of wanted) for (const [pose, frame] of [["walk", 0], ["walk", 1], ["walk", 2], ["walk", 3], ["wind", 0], ["hit", 0], ["stun", 0], ...(FOES[type]?.still ? [["still", 0]] : [])]) for (const back of FOE_ART[type] && pose === "walk" ? [false, true] : [false]) for (const mirror of [false, true])
    if (!foeImages.has(type + pose + frame + back + mirror)) { foeImage(type, pose, frame, back, mirror); return true; }
  return false;
}
const shownPart = ({ state, t }) => state === "rise" ? Math.min(1, t / 40) : state === "trapped" ? 0.55 : 1; // wie viel über dem Boden zu sehen ist
function drawFoe(foe) {
  const cx = Math.round(foe.x) - camera.x, bottom = Math.round(foe.y) - camera.y + 3;
  if (foe.hidden) { ctx.fillStyle = "#2a2028"; ctx.fillRect(cx - 5, bottom - 5, 10, 4); ctx.fillStyle = "#6c584a"; ctx.fillRect(cx - 4, bottom - 7 - (clock >> 2) % 2, 8, 3); ctx.fillStyle = "#988068"; ctx.fillRect(cx - 2, bottom - 7 - (clock >> 2) % 2, 3, 1); return; } // Erdhügel wandert
  const { image } = foePose(foe), wide = image.width, high = image.height, { state, t, kind } = foe;
  const shiver = state === "wind" && t > foe.move.wind - 16 ? (clock >> 1) % 2 : 0, left = cx - (wide >> 1) + shiver;
  const top = bottom - high - Math.round(foe.z + (kind.ghostly || kind.flies && foe.boss ? Math.sin(clock / 17) * 1.5 + 2 : 0)), part = shownPart(foe);
  const w = Math.min(wide * 0.6, foe.r * 2.4); ctx.fillStyle = "rgba(8, 6, 16, 0.4)"; if (state !== "trapped" && !foe.phantom && !(kind.mimic && state === "still")) { // Trugbilder werfen keinen Schatten
    ctx.fillRect(cx - (w >> 1), bottom - 4, w, 4); ctx.fillRect(cx - (w >> 1) + 2, bottom - 5, w - 4, 6); }
  const alpha = foe.own ? 0.72 + Math.sin(clock / 11) * 0.1 : foe.phantom ? 0.8 - mix(clock >> 3, foe.x | 0, 3) * 0.3 : foe.alpha, show = Math.max(1, Math.round(high * part));
  ctx.globalAlpha = alpha;
  if (foe.own) drawOwnBlade(foe, left, top, true); if (foe.chief && state !== "rise") drawBanner(foe, cx, bottom, top);
  ctx.drawImage(state === "sleep" && !kind.house ? darkOf(image) : foe.chief ? chiefOf(image) : image, 0, 0, wide, show, left, top + high - show, wide, show);
  if (foe.flash > 3) { ctx.globalAlpha = 0.8; ctx.drawImage(whiteOf(image), 0, 0, wide, show, left, top + high - show, wide, show); }
  ctx.globalAlpha = 1; if (foe.burn > 0 || foe.chill > 0 || foe.frozen > clock) drawRuneMarks(foe, image, left, top, show);
  if (foe.own) drawOwnBlade(foe, left, top, false);
  if (foe.hook) { const hx = foe.hook.x - camera.x, hy = foe.hook.y - camera.y, sx = cx - 28 * foe.dir * -1, sy = bottom - 22, n = Math.ceil(Math.hypot(hx - sx, hy - sy) / 4); for (let i = 0; i <= n; i++) { ctx.fillStyle = i % 2 ? "#64647a" : "#b4b4c6"; ctx.fillRect(Math.round(sx + (hx - sx) * i / n), Math.round(sy + (hy - sy) * i / n), 2, 2); } ctx.drawImage(images.fleischhaken, Math.round(hx) - 8, Math.round(hy) - 8); }
  if (state === "stun" && foe.stun > 30) for (let i = 0; i < 3; i++) { const a = clock / 9 + i * 2.1; ctx.fillStyle = "#ffd866"; ctx.fillRect(Math.round(cx + Math.cos(a) * 8), Math.round(top - 2 + Math.sin(a) * 3), 2, 2); }
  if (!foe.boss && foe.hp < foe.max && state !== "rise") drawBar(cx - 8, top + high - show - 5, 16, foe.hp / foe.max, barColor(foe));
  if (foe.alert && clock - foe.alert < 34) writeText("!", cx, top - 11, "#c8323f");
}
function drawOwnBlade(foe, left, top, behind) { // Schwert des alten Ichs
  const id = foe.own.sword;
  if (!id) return;
  const dir = Math.abs(foe.ax ?? 0) > Math.abs(foe.ay ?? 0) || foe.state === "chase" ? foe.dir > 0 ? "right" : "left" : foe.ay > 0 ? "down" : "up";
  const [type, at] = foe.state === "hit" ? foe.move.type === "leap" ? ["stab", 5] : ["slash", Math.min(18, foe.t + 3)] : foe.state === "wind" ? ["slash", 3] : ["charge", 0], pose = swingPose(type, at / SWINGS[type].time, dir);
  if (!!pose.behind !== behind) return;
  ctx.drawImage(heldImage(id, type, dir, at), Math.round(left + pose.hand[0]) - HELD_SIZE / 2, Math.round(top + pose.hand[1]) - HELD_SIZE / 2);
}
function drawFoeLights() { // leuchtende Augen und das Blitzen kurz vor dem Schlag, über der Dunkelheit
  for (const foe of foes) {
    if (foe.gone || foe.hidden || ["sleep", "still", "rise"].includes(foe.state)) continue;
    const { image, eyes } = foePose(foe), left = Math.round(foe.x) - camera.x - (image.width >> 1), show = Math.round(image.height * shownPart(foe)), top = Math.round(foe.y) - camera.y + 3 - show - Math.round(foe.z + (foe.kind.ghostly || foe.kind.flies && foe.boss ? Math.sin(clock / 17) * 1.5 + 2 : 0));
    if (left > viewW || top > viewH || left < -110 || top < -110) continue;
    ctx.globalAlpha = Math.min(1, foe.alpha * 1.2); ctx.fillStyle = foe.chief ? "#ff5050" : (FOE_TONES[foe.type] ?? BOSS_TONES[foe.type])?.["*"] ?? "#fffbe8";
    for (const [x, y] of eyes) if (y < show) ctx.fillRect(left + x, top + y, 1, 1);
    ctx.globalAlpha = 1;
    if (foe.state === "wind" && foe.move.type !== "blink") { const n = foe.t - foe.move.wind + 15; if (n >= 0 && n < 9) { const r = n < 3 ? 2 : n < 6 ? 5 : 3, x = left + (image.width >> 1) + foe.dir * Math.min(12, foe.r), y = top + 5; ctx.fillStyle = "#fffbe8"; ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillRect(x, y - r, 1, r * 2 + 1); ctx.fillStyle = "#ffd866"; ctx.fillRect(x - 1, y - 1, 3, 3); } }
    if (foe.state === "wind" && foe.move.type === "glare") { ctx.globalAlpha = foe.t / foe.move.wind * 0.5; const g = LIGHTS.torchGlow; ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 3; i++) ctx.drawImage(g, left + (image.width >> 1) - (g.width >> 1), top + (image.height >> 1) - (g.height >> 1)); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; writeText("Sieh weg!", viewW / 2, viewH * 0.3, "#fffbe8"); }
    if (foe.glare && clock - foe.glare < 26) { ctx.fillStyle = `rgba(255, 248, 214, ${0.85 * (1 - (clock - foe.glare) / 26)})`; ctx.fillRect(0, 0, viewW, viewH); }
  }
}
const MARK_TONES = { ally: "130, 200, 90", warn: "200, 50, 63", root: "168, 112, 60", stone: "150, 150, 170", blood: "200, 50, 63", sun: "255, 216, 102", zapfen: "150, 150, 170" };
function drawMarks() { // Kreise am Boden: Hier trifft gleich etwas
  for (const { x, y, r, t, delay, kind } of marks) {
    const px = Math.round(x - camera.x), py = Math.round(y - camera.y), share = Math.min(1, t / delay), tone = MARK_TONES[kind];
    if (t < delay) {
      for (let j = -r; j <= r; j += 1) { const wide = Math.round(Math.sqrt(Math.max(0, r * r - j * j))), at = py + Math.round(j * 0.8); if (Math.round(j * 0.8) === Math.round((j - 1) * 0.8) && j > -r) continue; ctx.fillStyle = `rgba(${tone}, ${0.1 + 0.22 * share})`; ctx.fillRect(px - wide, at, wide * 2, 1); ctx.fillStyle = `rgba(${tone}, ${0.5 + share * 0.4})`; ctx.fillRect(px - wide, at, 2, 1); ctx.fillRect(px + wide - 2, at, 2, 1); }
      const inner = Math.round(r * share); ctx.fillStyle = `rgba(${tone}, 0.4)`; ctx.fillRect(px - inner, py, inner * 2, 1); ctx.fillRect(px, py - Math.round(inner * 0.8), 1, Math.round(inner * 1.6));
    }
  }
}
function drawEruption({ x, y, r, t, delay, kind }) { // Wurzeln, Steine, Blutdornen, Licht
  const px = Math.round(x - camera.x), py = Math.round(y - camera.y), age = t - delay;
  if (kind === "stone" && age < 0 && age > -16) { ctx.drawImage(PROPS.rock00, px - (PROPS.rock00.width >> 1), py - PROPS.rock00.height + 4 + age * 9); return; }
  if (kind === "zapfen") { if (age < -13 || age > 14) return; const image = ruinImage("zapfen", inside?.kind ?? CAVE_KIND); ctx.globalAlpha = age > 4 ? 1 - (age - 4) / 10 : 1; ctx.drawImage(image, px - 6, py - 22 + Math.min(0, age) * 11); ctx.globalAlpha = 1; return; }
  if (age < 0 || kind === "warn") return;
  const high = Math.sin(Math.min(1, (age + 3) / 22) * Math.PI);
  if (kind === "stone") { if (age < 12) { ctx.globalAlpha = 1 - age / 12; ctx.drawImage(PROPS.rock00, px - (PROPS.rock00.width >> 1), py - PROPS.rock00.height + 4); ctx.globalAlpha = 1; } return; }
  if (kind === "sun") { ctx.fillStyle = `rgba(255, 232, 140, ${0.75 * high})`; ctx.fillRect(px - r * 0.7, 0, r * 1.4, py + 3); ctx.fillStyle = `rgba(255, 251, 232, ${0.9 * high})`; ctx.fillRect(px - r * 0.3, 0, r * 0.6, py + 3); addLight("torch", x, y); return; }
  const [dark, mid, light] = kind === "blood" || kind === "ally" ? ["#581426", "#c8323f", "#f07078"] : ["#452a20", "#8a5c38", "#b88858"];
  for (let i = 0; i < 5; i++) { const sx = px + [-8, 7, 0, -4, 4][i], sy = py + [-1, 0, 4, 3, -4][i], h = Math.round(high * [15, 13, 20, 11, 16][i]); ctx.fillStyle = "#15121c"; ctx.fillRect(sx - 2, sy - h - 1, 5, h + 2); ctx.fillStyle = dark; ctx.fillRect(sx - 1, sy - h, 3, h); ctx.fillStyle = mid; ctx.fillRect(sx - 1, sy - h, 2, h); ctx.fillStyle = light; ctx.fillRect(sx, sy - h - 3, 1, 4); }
}
function drawBolt(bolt) {
  if (drawFlying(bolt)) return; const { kind, x, y, t, size } = bolt; if (BOLT_PAINTERS[kind]) { BOLT_PAINTERS[kind](bolt, Math.round(x - camera.x), Math.round(y - camera.y)); return; }
  const px = Math.round(x - camera.x), py = Math.round(y - camera.y), [light, mid, dark] = BOLT_COLORS[kind], r = size + (t >> 2) % 2;
  ctx.fillStyle = dark; ctx.fillRect(px - r, py - r + 1, r * 2, r * 2 - 2); ctx.fillRect(px - r + 1, py - r, r * 2 - 2, r * 2); ctx.fillStyle = mid; ctx.fillRect(px - r + 1, py - r + 1, r * 2 - 2, r * 2 - 2); ctx.fillStyle = light; ctx.fillRect(px - 1, py - 1, 2, 2);
  addLight(kind === "sun" ? "candle" : "mushroom", x, y);
}
function drawBolts() { for (const bolt of bolts) { if (bolt.kind === "arrow" || bolt.kind === "web" || BOLT_PAINTERS[bolt.kind]) continue; const px = Math.round(bolt.x - camera.x), py = Math.round(bolt.y - camera.y); ctx.fillStyle = BOLT_COLORS[bolt.kind][0]; ctx.fillRect(px - 2, py - 1, 4, 2); ctx.fillRect(px - 1, py - 2, 2, 4); } } // Kern leuchtet über der Dunkelheit
function drawFade({ image, x, y, t }) {
  const left = Math.round(x - camera.x) - (image.width >> 1), top = Math.round(y - camera.y) + 3 - image.height;
  ctx.globalAlpha = 1 - t / 26;
  for (let row = 0; row < image.height; row += 2) { const drift = Math.round(Math.sin(row * 0.8) * t * 0.35); ctx.drawImage(t < 5 ? whiteOf(image) : image, 0, row, image.width, 1, left + drift, top + row - Math.round(t * 0.3), image.width, 1); }
  ctx.globalAlpha = 1;
}
