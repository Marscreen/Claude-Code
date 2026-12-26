// Klang: jedes Geräusch ist hörbar, übersteuert nicht, und alle Namen im Spiel gibt es wirklich
const L = require("./lib"), fs = require("fs"), path = require("path");
(async () => {
  const source = path.join(__dirname, "..", "quelle"), used = new Set();
  for (const file of fs.readdirSync(source).filter(name => name.endsWith(".js"))) {
    const text = fs.readFileSync(path.join(source, file), "utf8");
    for (const start of text.matchAll(/\bsound\(/g)) { // erstes Argument herausschneiden
      let depth = 0, end = start.index + 6;
      for (; end < text.length; end++) { const c = text[end]; if (c === "(" || c === "[") depth++; else if ((c === ")" || c === "]") && --depth < 0) break; else if (c === "," && !depth) break; }
      for (const [, name] of text.slice(start.index + 6, end).matchAll(/(?<![=!]== )"([A-Za-z]+)"/g)) used.add(name);
    }
  }
  const { b, p, errs } = await L.open({ ...L.iphone });
  const missing = await p.evaluate(names => names.filter(name => !(name in SOUNDS) && !(name + 0 in SOUNDS)), [...used]);
  L.ok("Alle benutzten Geräusche gibt es", !missing.length && used.size > 60, [missing, used.size]);

  const dumb = await p.evaluate(() => [...Object.keys(FOES).filter(type => !(type in VOICES)), ...Object.values(VOICES).map(([name]) => name).filter(name => !(name in SOUNDS))]);
  L.ok("Jedes Monster hat eine Stimme", !dumb.length, dumb);

  const report = await p.evaluate(async () => {
    const out = {};
    for (const [name, [gain, echo, ...layers]] of Object.entries(SOUNDS)) {
      const context = new OfflineAudioContext(1, 44100 * 5, 44100), bus = context.createGain(); bus.gain.value = gain; bus.connect(context.destination);
      playLayers(context, typeof layers[0] === "function" ? layers[0]() : layers, bus, 0);
      const data = (await context.startRendering()).getChannelData(0); let peak = 0, sum = 0, last = 0, broken = false;
      for (let i = 0; i < data.length; i++) { const v = Math.abs(data[i]); if (!(v < 99)) broken = true; if (v > peak) peak = v; if (v > 0.004) last = i; sum += v * v; }
      out[name] = { peak, loud: Math.sqrt(sum / Math.max(1, last)), time: last / 44100, broken };
    }
    return out;
  });
  const names = Object.keys(report), silent = names.filter(name => report[name].peak < 0.02), harsh = names.filter(name => report[name].peak > 1.7 || report[name].broken), endless = names.filter(name => report[name].time > 4.95 && name !== "musicbox");
  if (process.argv[2]) for (const name of names) console.log(name.padEnd(12), report[name].peak.toFixed(2), report[name].loud.toFixed(3), report[name].time.toFixed(2) + "s");
  L.ok(`${names.length} Geräusche sind hörbar`, !silent.length, silent.map(name => [name, report[name].peak]));
  L.ok("Keines übersteuert", !harsh.length, harsh.map(name => [name, report[name].peak]));
  L.ok("Keines hört nie auf", !endless.length, endless);

  // Nach der ersten Berührung läuft der Ton
  const before = await p.evaluate(() => { sound("chop"); return audio; });
  await p.touchscreen.tap(200, 200); await p.waitForTimeout(250);
  const awake = await p.evaluate(() => { const state = audio?.state; bot.steps(300); for (const name of Object.keys(SOUNDS)) sound(name, { x: hero.x + 60, y: hero.y }, 0.4); startStorm(); bot.steps(1200); updateGrusel(); for (let i = 0; i < 400; i++) { update(); updateKlang(); } return { state, spoken: spoken.size, rain: rainNow() }; });
  L.ok("Erst nach dem Antippen gibt es Ton", before === null && awake.state === "running" && awake.spoken > 80, [before, awake]);
  const far = await p.evaluate(() => { spoken.clear(); sound("chop", { x: hero.x + 900, y: hero.y }); const away = spoken.has("chop"); sound("chop", { x: hero.x + 30, y: hero.y }); return { away, near: spoken.has("chop") }; });
  L.ok("Weit weg hört man nichts", !far.away && far.near, far);

  // Einstellungen im Buch
  await p.tap("#journal"); await p.tap('#bookTabs [aria-label="Optionen"]'); await p.tap('.choice button:has-text("Leise")');
  const quiet = await p.evaluate(() => ({ ton: settings.ton, marked: document.querySelector(".choice .selected").textContent, saved: JSON.parse(localStorage.getItem(SETTINGS_KEY)).ton }));
  L.ok("Lautstärke umstellen", quiet.ton === "leise" && quiet.marked === "Leise" && quiet.saved === "leise", quiet);
  await p.tap('.choice >> nth=1 >> button:has-text("Aus")'); await p.tap('.choice >> nth=2 >> button:has-text("Aus")'); // Musik, Schreckmomente
  await p.tap('.choice >> nth=0 >> button:has-text("Aus")');
  await p.reload(); await p.waitForTimeout(400);
  const kept = await p.evaluate(() => { spoken.clear(); sound("chop"); showFace("frau"); draw(); return { settings: JSON.stringify(settings), mute: spoken.size, face: !$("face").hidden }; });
  L.ok("Einstellungen bleiben, ohne Schreckmomente kein Gesicht", kept.settings === '{"ton":"aus","musik":"aus","schreck":false}' && kept.mute === 0 && !kept.face, kept);
  L.ok("ohne Fehler", !errs.length, errs.slice(0, 3)); await b.close();

  // Browser ganz ohne Ton
  const { b: b2, p: p2, errs: e2 } = await L.open({ ...L.iphone }, undefined, "delete window.AudioContext; delete window.webkitAudioContext;");
  await p2.touchscreen.tap(200, 200); const mute = await p2.evaluate(() => { bot.steps(300); sound("chop"); return audio; });
  L.ok("Ohne Tonausgabe läuft das Spiel trotzdem", mute === null && !e2.length, e2.slice(0, 2)); await b2.close();
  L.end();
})();
