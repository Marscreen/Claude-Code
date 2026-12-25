// Baut aus den Dateien in quelle/ die eine index.html, die gespielt wird.
// Aufruf: node werkstatt/bauen.js [Zieldatei]   Ohne Angabe wird index.html überschrieben.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), source = path.join(root, "quelle");
const files = fs.readdirSync(source).filter(name => name.endsWith(".js")).sort();
const game = files.map(name => `// ===== ${name.replace(/^\d+-|\.js$/g, "").toUpperCase()} =====\n` + fs.readFileSync(path.join(source, name), "utf8").trimEnd()).join("\n\n");
const names = game.match(/^(?:async )?function \w+/gm), double = names.filter((name, i) => names.indexOf(name) !== i); // zwei Funktionen mit gleichem Namen: die spätere würde die frühere heimlich ersetzen
if (double.length) throw new Error("Doppelt: " + double.join(", "));
new (require("vm").Script)(game, { filename: "spiel.js" }); // bricht bei Schreibfehlern ab, bevor etwas überschrieben wird
// In der Gestaltung heißt 4u: 4 Fensterpixel. Die Schriftdatei kommt mit in die Seite.
const inPixels = css => css.replace(/(?<![\w#.-])(-?\d*\.?\d+)u\b/g, "calc(var(--u) * $1)");
const page = fs.readFileSync(path.join(source, "seite.html"), "utf8").replace(/<style>[^]*?<\/style>/, inPixels).replace("SCHRIFTDATEI", fs.readFileSync(path.join(source, "rinde.woff2")).toString("base64")).replace("<!--SPIEL-->", () => '"use strict";\n\n' + game);
fs.writeFileSync(process.argv[2] || path.join(root, "index.html"), page);
console.log(files.length + " Dateien, " + Math.round(page.length / 1024) + " KB");
