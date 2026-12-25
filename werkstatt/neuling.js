// Ein Neuling spielt die ersten Minuten: läuft auf echten Wegen, sammelt, baut, folgt dem goldenen Licht, kämpft. node neuling.js [Startzahl] [Minuten] [bilder]
const L = require("./lib.js");
(async () => {
  const [seedArg = "0", minutes = "12", pics = ""] = process.argv.slice(2);
  const { b, p, errs } = await L.open({ ...L.iphone, monsters: true }); p.setDefaultTimeout(600000);
  await p.evaluate(seedArg => {
    const base = performance.now(); let ticks = 0; performance.now = () => base + ticks * 1000 / 60;
    const timers = new Map(); let timer = 1; window.setTimeout = (run, ms = 0) => { timers.set(++timer, [ticks + ms * 0.06, run]); return timer; }; window.clearTimeout = id => timers.delete(id);
    if (+seedArg) { const old = Math.random; let first = true; Math.random = () => { if (first) { first = false; return (+seedArg * 0.6180339) % 1; } return old(); }; startWorld(); Math.random = old; } else startWorld();
    closePanel(); for (const [id, [, run]] of timers) { timers.delete(id); }
    const me = window.me = { log: [], toasts: [], table: [], goal: "", path: null, stuck: 0, wait: 0, deaths: 0, hits: 0, tick: 0, made: {}, talk: 0, blockedGoals: new Map(), strikes: 0 };
    const stamp = () => { const s = Math.floor(ticks / 60); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }; me.stamp = stamp; const say = me.say = text => me.log.push(stamp() + " " + text);
    const oldLine = showLine; showLine = (name, text, ticksLong, one) => { const last = me.now?.[name]; (me.now ??= {}); if (last && last.text !== text && last.until > clock) last.cut = Math.round((clock - last.at) / 0.06); oldLine(name, text, ticksLong, one); me.now[name] = { name, text, at: clock, until: shown[name].until, stamp: stamp(), waited: one?.at !== undefined ? Math.round((clock - one.at) / 60 * 10) / 10 : 0 }; me.toasts.push(me.now[name]); };
    const oldHurt = hurtHero; hurtHero = (...a) => { const before = vitals.life; const r = oldHurt(...a); if (vitals.life < before) { me.hits++; me.lastCause = a[3]?.cause ?? "?"; } return r; };
    const tileOf = () => [Math.floor((hero.x + 8) / 16), Math.floor((hero.y + 11) / 16)];
    const open = (x, y) => !blocked(x * 16, y * 16);
    function route(tx, ty, near) { // Breitensuche von der Figur zum Ziel, near = daneben reicht
      const [sx, sy] = tileOf(), key = (x, y) => x + "," + y, from = new Map([[key(sx, sy), null]]), queue = [[sx, sy]]; let best = null, bestFar = 1e9;
      for (let i = 0; i < queue.length && i < 9000; i++) {
        const [x, y] = queue[i], far = Math.abs(x - tx) + Math.abs(y - ty); if (far < bestFar) { bestFar = far; best = [x, y]; } if (near ? far <= 1 : far === 0) break;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = key(nx, ny); if (from.has(k) || Math.abs(nx - sx) > 60 || Math.abs(ny - sy) > 60 || !open(nx, ny)) continue; from.set(k, [x, y]); queue.push([nx, ny]); }
      }
      const list = []; for (let at = best; at; at = from.get(key(...at))) list.unshift(at); return { list: list.slice(1), arrives: near ? bestFar <= 1 : bestFar === 0 };
    }
    me.go = (tx, ty, near = false) => { // true = da, false = unterwegs, null = kein Weg
      const [x, y] = tileOf(), far = Math.abs(x - tx) + Math.abs(y - ty); if (near ? far <= 1 : far === 0) { stick.x = stick.y = 0; me.path = null; return true; }
      if (!me.path || me.path.key !== tx + "," + ty || !me.path.list.length) { const r = route(tx, ty, near); if (!r.list.length) { me.path = null; stick.x = stick.y = 0; return null; } me.path = { key: tx + "," + ty, ...r, t: 0 }; }
      const [nx, ny] = me.path.list[0], dx = nx * 16 - hero.x, dy = ny * 16 - hero.y; if (Math.hypot(dx, dy) < 3) { me.path.list.shift(); me.path.t = 0; } else { stick.x = Math.abs(dx) > 1.6 ? Math.sign(dx) : 0; stick.y = Math.abs(dy) > 1.6 ? Math.sign(dy) : 0; if (++me.path.t > 80) { me.path = null; me.stuck++; } } return false;
    };
    const skip = me.blockedGoals; const nearest = (test, r = 45) => bot.find((t, x, y) => !(skip.get(x + "," + y) > ticks) && test(t, x, y), r);
    const have = id => countItem(id), harvest = (kind, name) => {
      const loot = drops.find(d => !(skip.get(d) > ticks) && Math.hypot(d.x - hero.x - 8, d.y - hero.y - 11) < 90 && d.t > 40); if (loot) { const tx = Math.floor(loot.x / 16), ty = Math.floor(loot.y / 16); if (me.go(tx, ty) !== false) skip.set(loot, ticks + 1200); return true; }
      const spot = nearest((t, x, y) => t.kind === kind && !t.thing); if (!spot) return false; const there = me.go(...spot, true);
      if (there === null) skip.set(spot + "", ticks + 3600); if (there) { faceTo(spot[0] * 16 + 8, spot[1] * 16 + 8); if (!action.held) { pressAction(spot); me.harvestAt = ticks; if ((me.tries = me.last === spot + "" ? me.tries + 1 : 0) > 3) skip.set(spot + "", ticks + 3600); me.last = spot + ""; } } return true; };
    const loose = id => { const spot = nearest((t, x, y) => itemAt(x, y) === id && open(x, y)); if (!spot) return false; if (me.go(...spot) === null) skip.set(spot + "", ticks + 3600); return true; };
    const make = id => { const r = RECIPES.find(one => one.id === id); if (!hasAll(r.needs)) return false; if (r.at.length) { const st = nearThing(t => r.at.includes(t.id), 600); if (!st) return false; if (!stationFor(r)) { me.go(st.x, st.y, true); return true; } } craft(r); me.made[id] = stamp(); say("HERGESTELLT " + ITEMS[id].name); me.wait = 90; return true; };
    const build = id => { const r = buildables.find(one => one.id === id); if (!hasAll(r.needs)) return false; craft(r); for (const dir of ["down", "right", "left", "up"]) { hero.dir = dir; pressAction(); releaseAction(); step(); if ([...placed.values()].some(t => t.id === id)) break; } if (placing) { placing = null; document.body.classList.remove("placing"); const [x, y] = tileOf(); me.go(x + (ticks % 3) - 1, y + 2); return true; } me.made[id] = stamp(); say("AUFGESTELLT " + THINGS[id].name); me.wait = 90; return true; };
    const has = id => have(id) > 0 || better(id), better = id => TOOLS[id] && slots.some(one => TOOLS[one?.id]?.tool === TOOLS[id].tool && TOOLS[one.id].level > TOOLS[id].level), station = id => [...placed.values()].some(t => t.id === id);
    const plan = [ // der Reihe nach: [Name, fertig?, tun]
      ["Hütte ansehen", () => story.step >= 1 || ticks > 60 * 150, () => follow1()],
      ["Stöcke", () => has("zweigbeisser") || have("stick") >= 5, () => loose("stick")], ["Zweigbeißer", () => has("zweigbeisser"), () => make("zweigbeisser")],
      ["Holz", () => station("werkbank") || have("lindrelholz") >= 6, () => harvest("lindrel")], ["Stöcke", () => station("werkbank") || have("stick") >= 2, () => loose("stick")], ["Werkbank", () => station("werkbank"), () => build("werkbank")],
      ["Steine", () => has("kieselpicke") || have("pebble") >= 9, () => loose("pebble")], ["Holz", () => has("kieselpicke") || have("lindrelholz") >= 4, () => harvest("lindrel")], ["Kieselpicke", () => has("kieselpicke"), () => make("kieselpicke")], ["Kieselzahn", () => has("kieselzahn"), () => make("kieselzahn") || harvest("lindrel")],
      ["Taverne", () => story.step >= 2 || ticks > 60 * 60 * 9, () => follow1()],
      ["Stöcke", () => has("dornstecher") || have("stick") >= 7, () => loose("stick")], ["Dornstecher", () => has("dornstecher"), () => make("dornstecher")],
      ["Steine", () => station("schmelzofen") || have("pebble") >= 12, () => harvest("rock1") || loose("pebble")], ["Schmelzofen", () => station("schmelzofen"), () => build("schmelzofen")],
      ["Kupfer", () => has("eldspalter") || have("mooskupfererz") + have("mooskupferbarren") * 2 + queued() * 2 >= 6, () => harvest("mooskupfer")], ["Kohle", () => has("eldspalter") || have("kohle") + have("mooskupferbarren") + queued() >= 3, () => harvest("lindrel")], ["Holz", () => has("eldspalter") || have("lindrelholz") >= 3, () => harvest("lindrel")],
      ["Schmelzen", () => has("eldspalter") || have("mooskupferbarren") >= 3, () => melt()], ["Eldspalter", () => has("eldspalter"), () => make("eldspalter")],
      ["Scheune", () => story.step >= 3 || ticks > 60 * 60 * 25, () => follow1()], ["Weiter der Geschichte nach", () => story.step >= 4, () => follow1()], ["Fertig", () => false, () => { stick.x = stick.y = 0; me.done ??= stamp(); return true; }],
    ];
    const queued = () => [...placed.values()].reduce((sum, t) => sum + (t.queue?.length ?? 0), 0) + drops.filter(d => d.id === "mooskupferbarren").length;
    const melt = () => { const st = nearThing(t => t.id === "schmelzofen", 700), r = RECIPES.find(one => one.id === "mooskupferbarren"); if (!st) return false; if (!stationFor(r)) { me.go(st.x, st.y, true); return true; } if (hasAll(r.needs)) craft(r); stick.x = stick.y = 0; const bar = drops.find(d => d.id === "mooskupferbarren"); if (bar && Math.hypot(bar.x - hero.x - 8, bar.y - hero.y - 11) > 14) me.go(Math.floor(bar.x / 16), Math.floor(bar.y / 16)); return true; };
    function follow1() { const spot = trackSpot(); if (!spot) return false; const [gx, gy] = guideTo(...spot), tx = Math.floor(gx / 16), ty = Math.floor(gy / 16), there = me.go(tx, ty, true); if (there) { faceTo(gx, gy); if (ticks % 50 === 0) { pressAction(); releaseAction(); } else if (!inside && Math.abs(gx - hero.x - 8) < 7 && ticks % 50 > 12) { stick.x = 0; stick.y = -1; } else if (ticks % 50 > 25) { stick.x = Math.sign(Math.round((gx - hero.x - 8) / 6)); stick.y = Math.sign(Math.round((gy - hero.y - 11) / 6)); } } return true; }
    function step() { ticks++; for (const [id, [at, run]] of timers) if (ticks >= at) { timers.delete(id); run(); } update(); }
    me.play = n => { for (let i = 0; i < n; i++) {
      if (ticks % 5 === 0) draw();
      if (vitals.dead) { stick.x = stick.y = 0; releaseAction(); if (!me.deadAt) { me.deadAt = ticks; me.deaths++; say("TOT: " + vitals.cause); } if (ticks - me.deadAt > 240) { me.deadAt = 0; me.path = null; $("wake").click(); } step(); continue; }
      if (panel === "ask" || panel === "figure") { if (me.panelAt === undefined || me.panelAt < 0) { me.panelAt = ticks; } if (ticks - me.panelAt > 150) { me.panelAt = -1; if (panel === "figure") closePanel(); else { const all = [...$("askButtons").children], one = all.find(x => /nehmen|weiter|lesen|fragen|öffnen|hinunter|Jona|Lene|was/i.test(x.textContent)) ?? all[0]; say(`FENSTER ${$("askTitle").textContent}: ${$("askText").textContent.slice(0, 90)} → ${one?.textContent}`); if (++me.talk > 60) closePanel(); else one?.click(); } } step(); continue; } else me.panelAt = -1;
      if (panel) { closePanel(); }
      if (telling) { if (ticks % 200 === 0) $("taleNext").click(); step(); continue; }
      const foe = foes.filter(f => !f.gone && !f.phantom && !f.hidden && f.state !== "still" && f.state !== "sleep").sort((a, c) => heroFrom(a) - heroFrom(c))[0], far = foe ? heroFrom(foe) : 999;
      if (!me.met && far < 90) { me.met = 1; say("Erstes Monster: " + foe.kind.name); }
      if (me.flee && (vitals.life > maxLife() * 0.72 || ticks - me.flee > 60 * 45)) { me.flee = 0; me.path = null; }
      if (!me.flee && foe && far < 120 && vitals.life < maxLife() * 0.42) { me.flee = ticks; me.flees = (me.flees ?? 0) + 1; me.path = null; releaseAction(); say("läuft weg vor " + foe.kind.name); }
      if (me.flee) { releaseAction(); const { doorX, doorY } = places[0]; if (inside) { stick.x = stick.y = 0; } else if (me.go(doorX, doorY + 1, true) !== false) { stick.x = Math.sign(Math.round((doorX * 16 - hero.x) / 5)); stick.y = -1; } step(); continue; }
      if (foe && foe.state === "wind" && foe.t > 18 && far < 62) { const dx = hero.x + 8 - foe.x, dy = hero.y + 11 - foe.y; stick.x = Math.abs(dx) > 5 ? Math.sign(dx) : 0; stick.y = Math.abs(dy) > 5 ? Math.sign(dy) : 0; if (!stick.x && !stick.y) stick.x = 1; releaseAction(); step(); continue; }
      if (far < 40 + (foe?.r ?? 0)) { stick.x = stick.y = 0; releaseAction(); if (!swing && !sword.queue.length && ticks % 9 === 0) { faceTo(foe.x, foe.y); queueStrike(swordFor() ? me.strikes++ % 3 === 2 ? "slash" : "stab" : weaponFor() === "faust" ? "punch" : "hack"); } step(); continue; }
      if (vitals.hunger < 55 || vitals.life < maxLife() * 0.5) { const i = slots.findIndex(s => s && ITEMS[s.id].eat && (vitals.life < maxLife() * 0.5 ? ITEMS[s.id].eat.heal || (ITEMS[s.id].eat.life ?? 0) > 0 : (ITEMS[s.id].eat.hunger ?? 0) > 5)); if (i >= 0 && ticks % 60 === 0) { say("ISST " + ITEMS[slots[i].id].name); useSlot(i); } }
      if (me.wait > 0) { me.wait--; stick.x = stick.y = 0; step(); continue; }
      if (action.held && ticks - me.harvestAt === 890) say("HÄNGT: Ziel " + JSON.stringify(target && { kind: target.kind, key: target.key, harvest: !!target.harvest }) + " Taste " + JSON.stringify(action.tile) + " Figur " + [hero.x, hero.y, hero.dir] + " Kachel " + tileOf() + " swing " + !!swing + " Schaden " + JSON.stringify(damage.get(action.tile + "")) + " Boden " + JSON.stringify((({ kind, object, ground, thing, giant, young, growing }) => ({ kind, object, ground, thing, giant: !!giant, young, growing }))(tileAt(...(action.tile ?? [0, 0])))));
      if (action.held && (!target?.harvest || ticks - me.harvestAt > 900)) releaseAction();
      if (action.held) { stick.x = stick.y = 0; step(); continue; }
      const outdoors = !["Hütte ansehen", "Taverne", "Scheune", "Weiter der Geschichte nach", "Fertig"].includes(plan.find(([, done]) => !done())[0]);
      if (inside && outdoors) { const [gx, gy] = guideTo(start.x * 16, start.y * 16); if (me.go(Math.floor(gx / 16), Math.floor(gy / 16), true) !== false) { stick.x = Math.sign(Math.round((gx - hero.x - 8) / 5)); stick.y = Math.sign(Math.round((gy - hero.y - 11) / 5)); } step(); continue; }
      if (Math.hypot(hero.x - (me.px ?? 0), hero.y - (me.py ?? 0)) > 20) { me.px = hero.x; me.py = hero.y; me.since = ticks; } else if (ticks - me.since === 1500 && me.goal !== "Fertig") say("STEHT: " + me.goal + " Figur " + [hero.x, hero.y, hero.dir] + " Kachel " + tileOf() + " Weg " + JSON.stringify(me.path && { key: me.path.key, n: me.path.list.length, next: me.path.list[0], t: me.path.t }) + " Stick " + [stick.x, stick.y] + " letzter Baum " + me.last + " " + me.tries + " held " + action.held + " drops " + JSON.stringify(drops.filter(d => Math.hypot(d.x - hero.x, d.y - hero.y) < 90).map(d => [d.id, d.count, Math.round(d.x / 16 * 10) / 10, Math.round(d.y / 16 * 10) / 10, d.t]).slice(0, 4)) + " frei " + slots.filter(x => !x).length);
      const job = plan.find(([, done]) => !done()); if (job[0] !== me.goal) { me.goal = job[0]; say("ZIEL " + job[0]); me.path = null; me.wait = 40; me.goalAt = ticks; }
      if (!job[2]()) { stick.x = Math.round(Math.cos(ticks / 300)); stick.y = Math.round(Math.sin(ticks / 300)); }
      step();
    } me.table.push(`${stamp()} Leben ${vitals.life}/${maxLife()} Hunger ${Math.round(vitals.hunger)} Verstand ${Math.round(vitals.mind)} Monster ${foes.length} Treffer ${me.hits} Ziel ${me.goal} bei ${tileOf()}`); draw(); };
  }, seedArg);
  for (let m = 0; m < +minutes; m++) { await p.evaluate(() => me.play(3600)); if (pics) await p.screenshot({ path: `${process.env.O || "."}/n_${String(m + 1).padStart(2, "0")}.png` }); if (await p.evaluate(() => me.done)) await p.evaluate(() => { me.done = null; }); if (await p.evaluate(() => !!me.done)) break; }
  const out = await p.evaluate(() => ({ log: me.log, table: me.table, deaths: me.deaths, hits: me.hits, stuck: me.stuck, flees: me.flees ?? 0, done: me.done, seed, toasts: me.toasts.length, short: me.toasts.filter(t => t.name === "tell" && (t.cut !== undefined && t.cut < 500 + t.text.length * 40 || t.waited > 6)).map(t => `${t.stamp} ${t.cut === undefined ? "" : t.cut + " ms zu sehen, "}${t.waited} s gewartet: „${t.text}“`), all: me.toasts.filter(t => t.name !== "gain").map(t => t.stamp + " " + t.name + " " + t.text) }));
  console.log("Welt", out.seed, "| Tode", out.deaths, "| Treffer", out.hits, "| fertig", out.done, "| hängen", out.stuck, "| Meldungen", out.toasts, "| geflohen", out.flees); console.log(out.log.join("\n")); console.log("--- je Minute"); console.log(out.table.join("\n")); console.log("--- zu kurz zu sehen"); console.log(out.short.join("\n")); if (process.env.ALLES) { console.log("--- alle Meldungen"); console.log(out.all.join("\n")); }
  console.log(errs.slice(0, 5)); await b.close();
})();
