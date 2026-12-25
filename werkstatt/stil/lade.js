// liest die Buchstabenbögen als Punkte
const fs = require("fs");
module.exports = file => { const glyphs = {}; let name = null; for (const line of fs.readFileSync(file, "utf8").split("\n")) { if (line && /^[#.]+$/.test(line) && name) { glyphs[name].rows.push(line); continue; } const m = /^(.) (\d+)$/u.exec(line); if (m) { name = m[1]; glyphs[name] = { top: +m[2], rows: [] }; } }
  const out = {}; for (const [ch, { top, rows }] of Object.entries(glyphs)) { const dots = []; rows.forEach((row, r) => [...row].forEach((c, i) => { if (c === "#") dots.push([i, top + r - 8]); })); out[ch] = { w: Math.max(...rows.map(r => r.length)), dots }; } return out; };
