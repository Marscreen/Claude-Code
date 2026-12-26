// Wind: Jeder Baum wiegt sich in seinem eigenen Takt. Ab und zu fährt eine Böe durch, dann lehnen sich alle in eine Richtung.
const MAX_BEND = 9;
const SWAY = { lindrel: 1, eldgrey: 1.25, greyred: 0.75, aurgrey: 0.6, deadtree: 0.4, bush: 0.55 }; // wie biegsam
const bendSheets = new Map(); // je Bild ein Streifen mit allen Neigungen, wird nach und nach gefüllt
function drawBent(image, x, y, bend) {
  if (!bend) { ctx.drawImage(image, x, y); return; }
  bend = Math.max(-MAX_BEND, Math.min(MAX_BEND, bend));
  const { width, height } = image, wide = width + 2 * MAX_BEND, frame = bend + MAX_BEND;
  let sheet = bendSheets.get(image);
  if (!sheet) bendSheets.set(image, sheet = { strip: newCanvas(wide * (2 * MAX_BEND + 1), height), ready: new Set() });
  if (!sheet.ready.has(bend)) { // Zeile für Zeile versetzen: unten fest, zur Krone hin immer stärker
    const c = sheet.strip.getContext("2d");
    for (let row = 0; row < height; row++) {
      const up = Math.max(0, height - 12 - row) / (height - 12), wave = Math.sin(row * 0.55) * Math.abs(bend) * 0.09;
      c.drawImage(image, 0, row, width, 1, frame * wide + MAX_BEND + Math.round(bend * up ** 1.5 + wave * up), row, width, 1);
    }
    sheet.ready.add(bend);
  }
  ctx.drawImage(sheet.strip, frame * wide, 0, wide, height, x - MAX_BEND, y, wide, height);
}

let gust = null, nextGust = 60 * 9, fogDrift = 0;
function gustAt(x) { // Stärke der Böe an dieser Stelle, 0 bis 1. Die Front läuft schnell quer durchs Bild.
  if (!gust) return 0;
  const t = clock - gust.at - ((x - gust.x) * gust.dir + 160) / 10;
  if (t < 0 || t > gust.hold + 100) return 0;
  const rise = Math.min(1, t / 30), fall = Math.min(1, (gust.hold + 100 - t) / 100);
  return rise * rise * (3 - 2 * rise) * fall * fall * (3 - 2 * fall);
}
function bendOf(tile, x, y, size) {
  const [a, b, c] = tile.sway ??= [70, 71, 72].map(salt => random(x, y, salt)), t = clock / 60, wind = gustAt(x * TILE);
  const calm = Math.sin(t * (0.6 + a * 0.8) + a * 40) * 0.8 + Math.sin(t * (1.3 + b * 1.4) + b * 40) * 0.55 + Math.sin(t * (0.21 + c * 0.35) + c * 40) * 0.75;
  const flutter = Math.sin(t * (5 + b * 5) + a * 40) * 1.1 + Math.sin(t * (2 + c * 2) + c * 9) * 0.8;
  return Math.round(size * (calm * (1 - wind) + (gust ? wind * gust.dir * (gust.power + flutter) : 0)));
}
function startGust(power = 4.5 + Math.random() * 3) {
  gust = { at: clock, x: hero.x, dir: Math.random() < 0.5 ? 1 : -1, power, hold: 130 + Math.random() * 170 };
  sound("wind");
}
function updateWind() {
  const wind = gustAt(hero.x);
  fogDrift += 1 / 6 + (gust ? wind * gust.dir * 1.1 : 0);
  if (!gust) { if (clock >= nextGust) startGust(); return; }
  if (clock - gust.at > gust.hold + 160) { gust = null; nextGust = clock + 60 * (16 + Math.random() * 40); return; }
  if (Math.random() < wind * 0.7) { // Blätter fliegen durchs Bild
    const from = hero.x + 8 - gust.dir * (viewW / 2 + 12) + (Math.random() < 0.5 ? 0 : gust.dir * Math.random() * viewW), leaves = kehrHere() ? ["7", "9", "o"] : TREES[ZONES[zoneAt(depth(hero.x / TILE, hero.y / TILE))].tree].leaves;
    particles.push({ x: from, y: hero.y + (Math.random() - 0.5) * viewH + 20, z: 14 + Math.random() * 26, vx: gust.dir * (1.6 + Math.random() * 1.7), vy: 0, vz: 0, fall: 0, float: 1 + Math.random() * 6,
      life: 80 + Math.random() * 80, color: COLORS[leaves[Math.floor(Math.random() * 3)]], size: Math.random() < 0.5 ? 2 : 1 });
  }
}
function drawWind() { // feine Luftstriche
  const wind = gustAt(hero.x);
  if (wind < 0.25) return;
  ctx.fillStyle = `rgba(200, 214, 230, ${wind * 0.16})`;
  for (let i = 0; i < 9; i++) {
    const length = 26 + i % 4 * 12, span = viewW + 120, x = ((clock * (5 + i % 3) + i * 97) % span) - 60, y = (i * 61 + Math.floor((clock * (5 + i % 3) + i * 97) / span) * 47) % viewH;
    for (let n = 0; n < length; n += 2) ctx.fillRect(gust.dir > 0 ? x + n : viewW - x - n, y + Math.round(Math.sin((n + i * 9) * 0.09) * 3), 2, 1);
  }
}
