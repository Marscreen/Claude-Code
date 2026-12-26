// Bilderbogen aus dem laufenden Spiel: node bild.js ziel.png 'Programm'
// Das Programm läuft im Spiel und ruft shot(Name, halbe Breite, halbe Höhe) auf, wann immer ein Bild entstehen soll.
const L = require("./lib");
(async () => {
  const [, , out, code, cols = "6", scale = "4"] = process.argv;
  const { b, p, errs } = await L.open({ spuk: !!process.env.SPUK, viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  p.on("console", note => note.text().startsWith("> ") && console.log(note.text())); // log("…") im Programm
  const data = await p.evaluate(async ([code, cols, scale]) => {
    const bogen = [], log = (...words) => console.log("> " + words.join(" "));
    window.shot = (name = "", hw = 30, hh = 30, dx = 0, dy = 0) => {
      draw(); const c = newCanvas(hw * 2, hh * 2);
      c.getContext("2d").drawImage(canvas, hero.x + 8 - camera.x - hw + dx, hero.y + 8 - camera.y - hh + dy, hw * 2, hh * 2, 0, 0, hw * 2, hh * 2); bogen.push([name, c]);
    };
    window.picture = (name, c) => bogen.push([name, c]);
    await eval("(async () => {" + code + "})()");
    const w = Math.max(...bogen.map(s => s[1].width)) * scale + 6, h = Math.max(...bogen.map(s => s[1].height)) * scale + 18, sheet = newCanvas(w * Math.min(cols, bogen.length), h * Math.ceil(bogen.length / cols)), g = sheet.getContext("2d");
    g.fillStyle = "#334"; g.fillRect(0, 0, sheet.width, sheet.height); g.imageSmoothingEnabled = false; g.font = "13px monospace"; g.fillStyle = "#fff";
    bogen.forEach(([name, c], i) => { const x = i % cols * w, y = Math.floor(i / cols) * h; g.drawImage(c, x, y + 16, c.width * scale, c.height * scale); g.fillStyle = "#fff"; g.fillText(name, x + 3, y + 12); });
    return sheet.toDataURL();
  }, [code, +cols, +scale]);
  require("fs").writeFileSync(out, Buffer.from(data.split(",")[1], "base64"));
  if (errs.length) console.log(errs.slice(0, 5));
  await b.close();
})();
