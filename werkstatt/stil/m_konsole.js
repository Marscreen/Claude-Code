window.MUSTER ??= {};
(() => { const M = Muster, C = ["#0c140e", "#24382a", "#7c9458", "#e4ecb4"];
  function box(x, y, w, h) { M.rect(x, y, w, h, C[0]); M.rect(x + 2, y + 1, w - 4, 1, C[3]); M.rect(x + 2, y + h - 2, w - 4, 1, C[3]); M.rect(x + 1, y + 2, 1, h - 4, C[3]); M.rect(x + w - 2, y + 2, 1, h - 4, C[3]); M.rect(x + 3, y + 3, w - 6, 1, C[1]); M.rect(x + 3, y + h - 4, w - 6, 1, C[1]); M.rect(x + 3, y + 3, 1, h - 6, C[1]); M.rect(x + w - 4, y + 3, 1, h - 6, C[1]); }
  const cursor = (x, y) => { for (let i = 0; i < 4; i++) M.rect(x + i, y - 6 + i, 1, 7 - i * 2, C[3]); };
  MUSTER.konsole_inventar = async () => {
    newWorld(4711); furnish(); closePanel(); hero.x = start.x * 16; hero.y = start.y * 16; slots.fill(null); bot.give({ dornstecher: 1, kieselpicke: 1, lindrelholz: 24, fackel: 4, beere: 9 }); bot.steps(60); draw(); M.sheet("musterE"); RUCK.hide(); M.rect(0, 0, viewW, viewH, C[0]);
    const ids = ["stick", "kohle", "zahn", "fetzen", HERE.erz[0], "pebble", "knochen", "samen", "mushroom", "braten"], counts = [11, 6, 7, 3, 5, 14, 2, 3, 2, 1], belt = ["dornstecher", "kieselpicke", "lindrelholz", "fackel", "beere"], bn = [1, 1, 24, 4, 9];
    M.text("RUCKSACK", 12, 26, C[3]); M.text("Zähne 7", 118, 26, C[2]); for (let x = 12; x < 156; x += 4) M.rect(x, 31, 2, 1, C[2]);
    for (let n = 0; n < 20; n++) { const x = 16 + n % 5 * 29, y = 44 + Math.floor(n / 5) * 32; if (n < 10) { M.image(await M.icon(ids[n]), x, y); if (counts[n] > 1) M.text(String(counts[n]), x + 15, y + 19, C[3]); } else M.rect(x + 7, y + 9, 2, 2, C[1]); if (n === 4) for (const [a, b, w, h] of [[-4, -4, 6, 1], [-4, -4, 1, 6], [16, -4, 6, 1], [21, -4, 1, 6], [-4, 20, 6, 1], [-4, 15, 1, 6], [16, 20, 6, 1], [21, 15, 1, 6]]) M.rect(x + a, y + b, w, h, C[3]); }
    for (let x = 12; x < 156; x += 4) M.rect(x, 176, 2, 1, C[2]); M.text("Mooskupfererz", 14, 194, C[3]); M.text("Kommt in den Schmelzofen.", 14, 208, C[2]);
    M.text("In der Hand", 14, 236, C[2]); for (let n = 0; n < 5; n++) { const x = 14 + n * 29; box(x - 3, 243, 24, 26); M.image(await M.icon(belt[n]), x + 1, 247); if (bn[n] > 1) M.text(String(bn[n]), x + 13, 275, C[3]); } cursor(8, 258);
  };
  MUSTER.konsole_wirt = async () => { await RUCK.bram(); M.sheet("musterF"); RUCK.hide(); box(4, 172, 160, 104); M.rect(12, 167, 32, 11, C[0]); M.text("Bram", 15, 177, C[2]); let y = M.lines(RUCK.SATZ, 13, 193, 142, C[3], { step: 12 }) + 5; RUCK.WAHL.forEach((t, n) => { if (!n) cursor(14, y); M.text(t, 24, y, n ? C[2] : C[3]); y += 12; }); };
})();
