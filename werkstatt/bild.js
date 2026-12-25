// Bilderbogen aus dem laufenden Spiel: node bild.js ziel.png 'Programm'
// Das Programm läuft im Spiel und ruft shot(Name, halbe Breite, halbe Höhe) auf, wann immer ein Bild entstehen soll.
const L = require("./lib");
(async () => {
  const [, , out, code, cols = "6", scale = "4"] = process.argv;
  const { b, p, errs } = await L.open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const data = await p.evaluate(async ([code, cols, scale]) => {
    const shots = [];
    window.shot = (name = "", hw = 30, hh = 30, dx = 0, dy = 0) => {
      draw(); const c = newCanvas(hw * 2, hh * 2);
      c.getContext("2d").drawImage(canvas, hero.x + 8 - camera.x - hw + dx, hero.y + 8 - camera.y - hh + dy, hw * 2, hh * 2, 0, 0, hw * 2, hh * 2); shots.push([name, c]);
    };
    window.picture = (name, c) => shots.push([name, c]);
    await eval("(async () => {" + code + "})()");
    const w = Math.max(...shots.map(s => s[1].width)) * scale + 6, h = Math.max(...shots.map(s => s[1].height)) * scale + 18, sheet = newCanvas(w * Math.min(cols, shots.length), h * Math.ceil(shots.length / cols)), g = sheet.getContext("2d");
    g.fillStyle = "#334"; g.fillRect(0, 0, sheet.width, sheet.height); g.imageSmoothingEnabled = false; g.font = "13px monospace"; g.fillStyle = "#fff";
    shots.forEach(([name, c], i) => { const x = i % cols * w, y = Math.floor(i / cols) * h; g.drawImage(c, x, y + 16, c.width * scale, c.height * scale); g.fillStyle = "#fff"; g.fillText(name, x + 3, y + 12); });
    return sheet.toDataURL();
  }, [code, +cols, +scale]);
  require("fs").writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
  if (errs.length) console.log(errs.slice(0, 5));
  await b.close();
})();
