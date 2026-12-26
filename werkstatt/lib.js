// Hilfen für die Tests. SPIEL=Pfad wählt eine andere Datei als index.html.
const { chromium, devices } = require("playwright"), path = require("path");
const url = process.env.SPIEL || path.join(__dirname, "..", "index.html");
exports.open = async ({ monsters = false, smooth = false, spuk = false, ...options } = {}, address = "file://" + url, before) => { // ohne monsters: true bleibt es im Test friedlich
  const b = await chromium.launch(), c = await b.newContext(options), p = await c.newPage(), errs = [];
  p.on("pageerror", e => errs.push(e.message + " " + (e.stack || "").split("\n").slice(1, 3).join(" ")));
  p.on("console", m => m.type() === "error" && !/manifest|ERR_INTERNET|Failed to load/.test(m.text()) && errs.push(m.text()));
  p.setDefaultTimeout(4000); p.setDefaultNavigationTimeout(20000);
  if (before) await c.addInitScript(before);
  if (!smooth) await c.addInitScript(() => { const real = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = run => setTimeout(() => real(run), 34); }); // rund 20 statt 60 Bilder pro Sekunde, das schont den Rechner. Das Spiel selbst läuft gleich schnell
  await c.addInitScript(() => { // kleine Helfer im Spiel
    window.bot = {
      peace() { updateNests = updateWild = updatePacks = updateBoxes = updateSiege = updateGrusel = makeNoise = angerForest = () => {}; clearFoes(); calmHorror(); }, // niemand taucht auf, nichts spukt
      face(foe) { faceTo(foe.x, foe.y); },
      words: () => [...Object.values(shown).filter(Boolean), ...unread].map(one => one.text).join(" | "), // alle Meldungen, auch die noch warten
      hush() { hushMessages(); },
      steps(n, until) { for (let i = 0; i < n; i++) { update(); if (until?.()) return i + 1; } return until ? -1 : n; },
      find(test, r = 60, cx = Math.round(hero.x / 16), cy = Math.round(hero.y / 16)) { // nächste Kachel, auf die test zutrifft
        for (let d = 0; d <= r; d++) for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i += Math.abs(j) === d ? 1 : 2 * d || 1) if (test(tileAt(cx + i, cy + j), cx + i, cy + j)) return [cx + i, cy + j];
        return null;
      },
      beside(x, y) { // stellt die Figur auf einen freien Platz neben der Kachel
        for (const [dx, dy, dir] of [[-1, 0, "right"], [1, 0, "left"], [0, 1, "up"], [0, -1, "down"]])
          if (!blocked((x + dx) * 16, (y + dy) * 16)) { Object.assign(hero, { x: (x + dx) * 16, y: (y + dy) * 16, dir }); return true; }
        return false;
      },
      clearing(r = 1) { // freier Platz, auch rundherum
        const free = (x, y) => !isSolid(x, y) && !tileAt(x, y).item;
        const s = bot.find((t, x, y) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (!free(x + i, y + j)) return false; return true; }, 60);
        hero.x = s[0] * 16; hero.y = s[1] * 16; return s;
      },
      plaza(r = 6) { // räumt einen großen Platz frei, auf dem nur Natur stand
        const natural = (x, y) => { const t = tileAt(x, y); return t.ground !== "water" && !t.thing && (!t.object || t.kind || t.object.startsWith("bush")); };
        const s = bot.find((t, x, y) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (!natural(x + i, y + j)) return false; return true; }, 90);
        for (let j = -r - 1; j <= r + 1; j++) for (let i = -r; i <= r; i++) { const x = s[0] + i, y = s[1] + j, t = tileAt(x, y); if (t.item || t.kind || t.object?.startsWith("bush")) { taken.add("" + (t.root ?? [x, y])); refreshTile(x, y); } }
        hero.x = s[0] * 16; hero.y = s[1] * 16; return s;
      },
      give(items) { for (const [id, n] of Object.entries(items)) addItem(id, n); inventoryChanged(); refreshBag(); },
      harvest(kind, minStage = 0) { // sucht, stellt sich daneben und baut ab
        const spot = bot.find((t, x, y) => t.kind === kind && !t.thing && (t.stage ?? 9) >= minStage && [[-1, 0], [1, 0], [0, 1], [0, -1]].some(([a, b]) => !blocked((x + a) * 16, (y + b) * 16)), 90);
        if (!spot || !bot.beside(...spot)) return "nichts gefunden: " + kind;
        const key = harvestAt(...spot).key; pressAction(spot);
        const n = bot.steps(4000, () => !action.held || harvestAt(...spot)?.key !== key);
        releaseAction(); bot.steps(90); return n;
      },
    };
  });
  await p.goto(address, { timeout: 30000 }); await p.waitForTimeout(300);
  await p.evaluate(() => { if (panel === "figure") closePanel(); }).catch(() => {}); // "Wer bist du?" zu Beginn einer neuen Welt
  if (!monsters) await p.evaluate(() => window.bot?.peace?.()).catch(() => {});
  if (!spuk) await p.evaluate(() => { updateMoon = () => {}; updateFalseHouse = () => {}; updateSky = () => {}; trailComes = () => {}; cryComes = () => {}; cutNotches = bottleComes = () => {}; }).catch(() => {}); // Blutmond, falsches Haus, Wetter und Hufspuren kommen von selbst, das stört andere Tests. spuk: true lässt sie an
  return { b, c, p, errs };
};
exports.iphone = devices["iPhone 13"];
exports.touch = async p => { // echte Finger: down(id, x, y), move(id, x, y), up(id)
  const cdp = await p.context().newCDPSession(p), points = new Map(), send = type => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: [...points].map(([id, [x, y]]) => ({ id, x, y })) });
  return { down: (id, x, y) => { points.set(id, [x, y]); return send("touchStart"); }, move: (id, x, y) => { points.set(id, [x, y]); return send("touchMove"); }, up: id => { points.delete(id); return send(points.size ? "touchMove" : "touchEnd"); } };
};
let bad = 0;
exports.ok = (name, cond, info = "") => { if (!cond) bad++; console.log((cond ? "ok     " : "FEHLER ") + name, cond ? "" : JSON.stringify(info)); };
exports.end = () => { console.log(bad ? bad + " FEHLER" : "alles ok"); process.exitCode = bad ? 1 : 0; };
