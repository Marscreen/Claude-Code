// DIE VIER HAUSHERREN. Jeder hat eine dicke Haut, und nur das Werkzeug aus seinem eigenen Verlies bringt ihn aus dem Gleichgewicht
Object.assign(BOSS_TONES, { schlick: { M: "#8a9a68", c: "#5c6c44", C: "#3e4c34", p: "#263024", "*": "#ffe88c" }, hausherr: { "*": "#d8f0ff" }, ofenkopf: { "*": "#ffd866", "<": "#fffbe8", ">": "#ff9840", "^": "#b8401c" }, gelaeut: { M: "#a87840", c: "#7c5228", C: "#5a3a1c", p: "#38220e", "*": "#ff5050" } });
const CRYPT_HP = [1, 1, 2.1, 3.9], CRYPT_POWER = [1, 1, 1.42, 1.86], OPEN_TIME = 60 * 5.5; // je nach Stufe der Gegend
let boulders = []; // glühende Brocken in der Luft
const CRYPT_BOSSES = {
  schlick: { name: "Mutter Schlick", words: "Mutter Schlick hat Hunger. Und achthundert Kinder, die auch Hunger haben.", hp: 330, power: 3.3, speed: 0.42, r: 26, tall: 70, pause: 46, colors: ["#8a9a68", "#5c6c44", "#263024"], dull: "Im Trockenen schluckt der Schlamm fast jeden Schlag. Erwisch sie mit der Frosthand, solange sie nass ist.", moves: [
    { type: "slam", from: 0, to: 74, wind: 44, time: 20, rest: 44, radius: 40, ahead: 26 }, { type: "cast", from: 50, to: 400, wind: 30, time: 40, rest: 34, count: 4, spread: 0.32, speed: 2, kind: "mud" }, { type: "summon", from: 0, to: 400, wind: 34, time: 20, rest: 24, foe: "egelbrut", count: 2, most: 3 },
    { type: "dive", from: 0, to: 400, wind: 26, time: 260, rest: 20 }, { type: "marks", phase: 2, from: 0, to: 400, wind: 34, time: 80, rest: 36, kind: "root", count: 12, every: 6, delay: 46, pattern: "rain" }],
    frosted(foe) { if (foe.gone || foe.open > clock) return; if (!(foe.wet > clock)) { if (clock > (foe.said ?? 0)) { foe.said = clock + 400; toast("Zu trocken, das rieselt nur ab. Warte, bis sie im Wasser war.", 2600); } return; } foe.hidden = false; foe.dive = null; laidOpen(foe, "Sie ist steifgefroren!"); foe.frozen = clock + 200; sound("freeze", foe, 1.4); burst(foe.x, foe.y, 30, ["#f4fbff", "#98dcf4"], 30, 2); } },
  hausherr: { name: "Der Hausherr", words: "„Sie haben hoffentlich einen Termin.“ Einen Kopf dazu siehst du nicht.", hp: 300, power: 3.5, speed: 0.72, r: 12, tall: 82, pause: 34, colors: ["#3a3850", "#24222f", "#f0ece0"], dull: "Du triffst fast nur Stoff. Ein Blitz aus dem Totenlicht macht ihn für ein paar Augenblicke fest.", moves: [
    { type: "swipe", from: 0, to: 48, wind: 30, time: 18, rest: 30, range: 54, angle: 84, push: 4 }, { type: "blink", from: 40, to: 400, wind: 24, time: 20, rest: 6 }, { type: "marks", from: 40, to: 400, wind: 30, time: 70, rest: 30, kind: "stone", count: 6, every: 9, delay: 42, pattern: "line" },
    { type: "summon", from: 0, to: 400, wind: 34, time: 20, rest: 20, foe: "wiedergaenger", count: 1, most: 2 }, { type: "rays", phase: 2, from: 0, to: 400, wind: 34, time: 80, rest: 34, arms: 3, every: 12, turn: 0.2, speed: 1.6, kind: "mist" }],
    flashed(foe) { if (foe.open > clock) return; foe.alpha = 1; laidOpen(foe, "Jetzt sieht man ihn. Er schämt sich."); burst(foe.x, foe.y, 40, ["#f4f9ff", "#a8c0e4"], 26, 1.8); } },
  ofenkopf: { name: "Ofenkopf", words: "Ofenkopf macht die Klappe auf. „Reinlegen“, sagt er. „Mit den Füßen zuerst.“", hp: 360, power: 3.6, speed: 0.5, r: 18, tall: 82, pause: 40, colors: ["#5c5058", "#3c323a", "#ff9840"], dull: "Gusseisen. Da kratzt du nur den Lack ab. Schlag ihm mit der Eisenfaust einen Brocken zurück ins Maul.", moves: [
    { type: "hurl", from: 50, to: 400, wind: 36, time: 24, rest: 30 }, { type: "hurl", from: 50, to: 400, wind: 30, time: 24, rest: 44 }, { type: "swipe", from: 0, to: 50, wind: 32, time: 20, rest: 36, range: 56, angle: 90, push: 5 }, { type: "charge", from: 80, to: 260, wind: 36, time: 56, speed: 3.1, rest: 50, reach: 22 },
    { type: "marks", phase: 2, from: 0, to: 400, wind: 34, time: 84, rest: 36, kind: "sun", count: 12, every: 6, delay: 46, pattern: "rain" }] },
  gelaeut: { name: "Das Geläut", words: "Die Glocke vom Kirchturm. Sie hat auf dich gewartet und dabei Beine bekommen.", hp: 380, power: 3.4, speed: 0.6, r: 22, tall: 78, pause: 40, colors: ["#c8a858", "#7c6434", "#4a3c28"], dull: "Bronze, eine Handbreit dick. Es dröhnt bloß. Grab ihr eine Grube, dann fällt sie um und du kommst an den Klöppel.", moves: [
    { type: "charge", from: 56, to: 400, wind: 40, time: 70, speed: 3, rest: 40, reach: 24 }, { type: "toll", from: 0, to: 400, wind: 40, time: 64, rest: 34 }, { type: "charge", from: 56, to: 400, wind: 32, time: 70, speed: 3.4, rest: 50, reach: 24 }, { type: "slam", from: 0, to: 70, wind: 40, time: 20, rest: 40, radius: 42, ahead: 20 },
    { type: "summon", phase: 2, from: 0, to: 400, wind: 34, time: 20, rest: 20, foe: "verlorener", count: 2, most: 3 }],
    trips(foe) { if (foe.open > clock || !["chase", "hit", "rest", "wind"].includes(foe.state) || foe.z > 2) return false; foe.vx = foe.vy = 0; laidOpen(foe, "Umgekippt! Der Klöppel liegt frei."); sound("glocke", foe, 1.4); shakeScreen(12); burst(foe.x, foe.y, 4, ["#6c584a", "#988068"], 30, 2); return true; } },
};
for (const [id, boss] of Object.entries(CRYPT_BOSSES)) Object.assign(boss, { id, weight: 9, cause: boss.name, sight: 74, tough: true, falls: cryptBossFalls });
Object.assign(BOLT_COLORS, { mud: ["#a0a868", "#5c6c44", "#263024"], glow: ["#fffbe8", "#ff9840", "#b8401c"] });
function startCryptBoss(crypt, room) { // die Tür ist zu, und am anderen Ende steht jemand
  const boss = CRYPT_BOSSES[crypt.theme.boss], [mx, my] = room.mid, [hx, hy] = feet(), far = hx / TILE > mx ? room.x0 + 4 : room.x1 - 4, x = (crypt.left + far) * TILE + 8, y = my * TILE + 28; boulders = [];
  const ruin = { id: crypt.id + "boss", kind: crypt.kind, crypt, guard: [Math.floor(x / TILE), Math.floor(y / TILE)], nests: [], plan: crypt.plan }, foe = spawnFoe(boss.id, x, y, { boss, level: crypt.level, state: "roar", ruin }); foe.den = room.n;
  Object.assign(foe, { hp: boss.hp * CRYPT_HP[crypt.level], power: boss.power * CRYPT_POWER[crypt.level], phase: 1, open: 0, dulled: 0 }); foe.max = foe.hp; wakeBoss(foe); return foe;
}
function laidOpen(foe, text) { // jetzt zählt jeder Schlag
  foe.open = clock + OPEN_TIME; foe.move = null; foe.z = 0; foe.stun = 190; setFoe(foe, "stun"); announce(text, 2600); shakeScreen(6); sound("release", foe); rings.push({ x: foe.x, y: foe.y - 10, t: 0, size: 60, life: 24, tint: "255, 216, 102" });
}
SHIELDS.push((foe, damage, dx, dy, info) => {
  if (!foe.kind.tough || info.soft || foe.open > clock) return false; if (["mud", "glow"].includes(info.kind)) return true;
  foe.dulled++; if (foe.dulled % 6 === 4) { toast(foe.kind.dull, 4200); } sound("wallhit", foe, 0.35); hurtFoe(foe, damage * 0.28, dx * 0.2, dy * 0.2, { ...info, soft: true }); return true;
});
SPECIALS.push(foe => { // was die vier nebenbei tun
  if (!foe.kind.tough) return false; const open = foe.open > clock;
  if (foe.type === "hausherr") foe.alpha += ((open ? 1 : foe.state === "wind" || foe.state === "hit" ? 0.42 : ghostLight() ? 0.3 : 0.07) - foe.alpha) * 0.12; if (foe.type === "hausherr" && !open && foe.state === "chase" && foe.t % 26 === 0) sound("stepStone", foe, 0.8);
  if (foe.type === "schlick" && foe.wet > clock && clock % 7 === 0) burst(foe.x + (Math.random() - 0.5) * 50, foe.y - 10 - Math.random() * 40, 4, ["#98c8d8", "#5c80a0"], 1, 0.3); if (open && clock % 9 === 0) spark(foe.x + (Math.random() - 0.5) * 30, foe.y - foe.kind.tall * 0.6); return false;
});
const poolsOf = room => { const { crypt } = den, list = []; for (const u of [4, 17]) list.push([(crypt.left + room.x0 + u) * TILE + 8, (crypt.top + room.y0 + 5) * TILE + 14]); return list; };
Object.assign(MOVES, {
  dive(foe, move, t) { // taucht weg und kommt aus einem der beiden Becken wieder
    if (!den || den.crypt !== foe.ruin.crypt) { foe.hidden = false; setFoe(foe, "chase"); return; }
    if (t === 1) { foe.dive = [foe.x, foe.y]; foe.pool = poolsOf(den.room)[Math.random() < 0.5 ? 0 : 1]; sound("gulp", foe, 1.4); burst(foe.x, foe.y, 6, ["#8a9a68", "#5c6c44", "#263024"], 30, 1.8); }
    if (t === 12) { foe.hidden = true; [foe.x, foe.y] = foe.pool; } if (t > 12 && t < 150) { foe.hidden = true; if (t > 40) foe.wet = clock + 4; if (t % 9 === 0) { burst(foe.x + (Math.random() - 0.5) * 30, foe.y + (Math.random() - 0.5) * 20, 1, ["#98c8d8", "#5c80a0", "#8a9a68"], 3, 0.7); if (t % 27 === 0) sound("bubble", foe, 1.2); } if (t === 60) foe.pool = poolsOf(den.room)[Math.random() < 0.5 ? 0 : 1]; if (t === 61) [foe.x, foe.y] = foe.pool; }
    if (t === 150) { foe.hidden = false; foe.wet = clock + 60 * 6; foe.z = 0; splash(foe.x, foe.y, 30); sound("splash", foe, 1.6); shakeScreen(8); const [hx, hy] = feet(); if (Math.hypot(hx - foe.x, hy - foe.y) < 46) hitHero(foe, foe.power, { push: 5 }); }
    if (t > 150 && t < 172) { const [mx, my] = [(den.room.mid[0] + 1) * TILE, den.room.mid[1] * TILE + 40], n = Math.hypot(mx - foe.x, my - foe.y) || 1; foe.x += (mx - foe.x) / n * 2.4; foe.y += (my - foe.y) / n * 2.4; foe.z = Math.sin((t - 150) / 22 * Math.PI) * 16; } if (t === 172) { foe.z = 0; shakeScreen(5); sound("thud", foe); foe.t = 259; }
  },
  hurl(foe, move, t) { if (t !== 4) return; const [hx, hy] = feet(), n = Math.hypot(hx - foe.x, hy - foe.y) || 1; boulders.push({ x: foe.x, y: foe.y - 6, dx: (hx - foe.x) / n * 2.05, dy: (hy - foe.y) / n * 2.05, t: 0, back: false, foe }); sound("toss", foe, 1.3); if (foe.phase === 2) for (const side of [-0.4, 0.4]) castBolt(foe, foe.x, foe.y - 20, Math.atan2(hy - foe.y, hx - foe.x) + side, { speed: 1.8, kind: "glow", power: foe.power * 0.6 }); },
  toll(foe, move, t) { // schlägt sich selbst, und der Ton rollt durchs Zimmer. Wegrollen oder blocken
    if (t === 4) { sound("glocke", foe, 1.5); shakeScreen(8); foe.wave = 0; } if (t < 4) return; foe.wave += 3.4; const far = heroFrom(foe); if (t % 6 === 0) rings.push({ x: foe.x, y: foe.y, t: 0, size: foe.wave + 20, life: 9, slow: true, tint: "200, 168, 88" });
    if (Math.abs(far - foe.wave) < 6 && !foe.done && !roll) { const result = hitHero(foe, foe.power * 0.7, { stun: 26, push: 3 }); foe.done = struck(result); }
  },
});
function returnBoulder(rock) { const { foe } = rock, dx = foe.x - rock.x, dy = foe.y - 24 - rock.y, n = Math.hypot(dx, dy) || 1; Object.assign(rock, { back: true, dx: dx / n * 4.4, dy: dy / n * 4.4, t: 0 }); sound("crash", null, 0.9); }
STEPS.push(() => { // glühende Brocken rollen
  if (!boulders.length) return;
  for (const rock of boulders) {
    rock.x += rock.dx; rock.y += rock.dy; rock.t++; const tx = Math.floor(rock.x / TILE), ty = Math.floor((rock.y + 6) / TILE), pop = () => { rock.t = 999; burst(rock.x, rock.y, 8, ["#5c5058", "#ff9840", "#ffd866"], 22, 2); sound("break", rock); }; if (rock.t % 3 === 0) particles.push({ x: rock.x, y: rock.y, z: 4, vx: 0, vy: 0, vz: 0.3, fall: 0, life: 20, color: rock.t % 2 ? "#ff9840" : "#ffd866", size: 2, glow: true });
    if (rock.back) { const { foe } = rock; if (!foe.gone && Math.hypot(foe.x - rock.x, foe.y - 24 - rock.y) < 22) { pop(); hurtFoe(foe, foe.max * 0.05, rock.dx, rock.dy, { type: "heavy", soft: true }); if (!foe.gone) laidOpen(foe, "Volltreffer! Die Ofenklappe hängt schief."); } }
    else if (Math.hypot(hero.x + 8 - rock.x, hero.y + 8 - rock.y) < 14) { const result = hurtHero(rock.foe.power * 1.1, rock.x, rock.y, { cause: "Ofenkopf", push: 5 }); if (result === "parry") returnBoulder(rock); else if (result !== "safe") pop(); }
    if (rock.t < 900 && (isSolid(tx, ty) && !tileAt(tx, ty).pit || rock.t > 260)) pop();
  }
  boulders = boulders.filter(rock => rock.t < 900);
});
const boulderImages = []; ROW_PAINTERS.push(() => { for (const foe of foes) if (foe.kind.tough && !foe.gone && !foe.hidden && foe.alpha > 0.5) addLight("wand" + foe.ruin.crypt.land.kind, foe.x, foe.y - 34); for (const rock of boulders) { const image = boulderImages[rock.t >> 3 & 3] ??= (n => { const p = new Painter(26, 26, 95); ball(p, 13, 13, 10, 10, ["Q", "W", "X"], 0.5); for (let i = 0; i < 5; i++) { const a = i * 1.26 + n * 0.4; p.line(13, 13, 13 + Math.cos(a) * 9, 13 + Math.sin(a) * 9, i % 2 ? "#" : "g"); } ball(p, 13 + Math.cos(n) * 3, 13 + Math.sin(n) * 3, 3, 3, ["w", "g", "G"], 0.3); return toImage(p.outline().rows, { colors: { ...COLORS, "#": "#ff9840" } }); })(rock.t >> 3 & 3); inRow(rock.y + 8, () => { ctx.fillStyle = COLORS._; ctx.fillRect(Math.round(rock.x - camera.x) - 9, Math.round(rock.y - camera.y) + 6, 18, 5); ctx.drawImage(image, Math.round(rock.x - camera.x) - 13, Math.round(rock.y - camera.y) - 15); }); addLight("fire", rock.x, rock.y); } });
function cryptBossFalls(foe) { // der Hausherr ist weg, das Verlies gehört dir
  const { crypt } = foe.ruin, log = logOf(crypt), { x, y, level, kind } = foe, room = crypt.rooms[foe.den], drop = (id, count) => { if (count) dropItem(HERE[id]?.[level] ?? id, count, x, y, { vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2 }); };
  boulders = []; marks = []; bolts = []; freeze = 14; shakeScreen(14); sound("bossfall"); for (const one of foes) if (one.den === foe.den && one !== foe && !one.gone || one.ruin === foe.ruin && one !== foe) { one.gone = true; fades.push({ image: foePose(one).image, x: one.x, y: one.y, t: 0 }); }
  for (let i = 0; i < 6; i++) burst(x + (Math.random() - 0.5) * 40, y - Math.random() * kind.tall * 0.8, 6, kind.colors, 14, 1.9); drop("herzsplitter", 1); drop("barren", 4 + level); drop("kristall", 2 + level); drop("zahn", 10 + level * 6); drop("funke", 4);
  log.boss = true; toughen(60 * level); den.shut = false; if (!log.clear.includes(room.n)) log.clear.push(room.n); refreshList(room.doors.flatMap(door => door.tiles)); for (const door of room.doors) forgetMap(...door.tiles[0]); sound("chain"); announce(`${kind.name} ist besiegt. Hinten geht eine Tür auf.`, 5000); writeSave();
}
STEPS.push(() => { // wer flieht oder stirbt, fängt beim nächsten Mal von vorn an
  if (clock % 30 || !foes.some(foe => foe.kind.tough && !foe.gone)) return; for (const foe of foes) if (foe.kind.tough && !foe.gone && (inside !== foe.ruin.crypt || vitals.dead && clock % 120 === 0 || den?.room.n !== foe.den)) { foe.gone = true; boulders = []; for (const one of foes) if (one.ruin === foe.ruin) one.gone = true; }
});
