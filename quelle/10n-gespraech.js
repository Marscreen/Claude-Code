// GESPRÄCHE: Der Text läuft Buchstabe für Buchstabe über das Holz, eine Stimme brummt dazu, das Gesicht blinzelt und bewegt den Mund.
// eyes = Rechtecke, die sich schließen, lid = Farbe von Lid und Wimpern, mouth = [x, y, breit], glow = Licht, das flackert, voice = [Klangfarbe, Tonhöhe, Dämpfung]
const FACES = {
  wirt: { eyes: [[28, 23, 3, 2], [38, 23, 3, 2]], lid: ["s", "S"], mouth: [[32, 34, 5]], glow: [4, 31, 5, 6], voice: ["sawtooth", 98, 560] },
  witwe: { eyes: [[29, 24, 3, 2], [37, 24, 3, 2]], lid: ["0", "1"], veil: true, mouth: [[32, 32, 4]], voice: ["triangle", 214, 1400] },
  holzfaeller: { eyes: [[29, 23, 3, 2], [37, 23, 3, 2]], lid: ["s", "S"], mouth: [[31, 33, 7]], voice: ["sawtooth", 82, 470] },
  spieler: { eyes: [[15, 26, 2, 3], [21, 26, 2, 3], [45, 26, 2, 3], [51, 26, 2, 3]], lid: ["e", "E"], mouth: [[14, 33, 10], [44, 33, 10]], voice: ["square", 128, 520] },
  funker: { mouth: [[32, 33, 5]], glow: [50, 41, 7, 7], voice: ["square", 146, 880] },
  fremder: { eyes: [[25, 24, 9, 6], [35, 24, 9, 6]], lid: ["k", "k"], voice: ["sawtooth", 58, 320] },
  lene: { eyes: [[29, 28, 3, 2], [37, 28, 3, 2]], lid: ["s", "S"], mouth: [[33, 35, 4]], voice: ["triangle", 330, 1900] },
  jona: { eyes: [[29, 24, 3, 2], [37, 24, 3, 2]], lid: ["s", "S"], mouth: [[32, 32, 5]], voice: ["triangle", 168, 1100] },
  haendler: { eyes: [[29, 23, 1, 1], [39, 23, 1, 1]], lid: ["k", "k"], glow: [53, 22, 7, 10], voice: ["hauch", 230, 0] },
  lenePflanze: { mouth: [[33, 34, 3]], voice: ["triangle", 300, 900] },
  rieke: { eyes: [[29, 26, 3, 2], [37, 26, 3, 2]], lid: ["#ecc8ac", "#c89c80"], mouth: [[32, 34, 5]], glow: [6, 38, 6, 8], voice: ["triangle", 196, 1300] },
  balduin: { eyes: [[28, 23, 3, 2], [38, 23, 3, 2]], lid: ["#c89868", "#94683e"], mouth: [[32, 34, 5]], voice: ["sawtooth", 76, 420] },
  jette: { eyes: [[29, 26, 3, 2], [37, 26, 3, 2]], lid: ["#b87c50", "#8f5c3a"], mouth: [[32, 34, 5]], voice: ["triangle", 236, 1500] },
  ottilie: { eyes: [[29, 28, 3, 2], [37, 28, 3, 2]], lid: ["#eab98c", "#c48c68"], mouth: [[32, 35, 5]], voice: ["triangle", 288, 1800] },
  quast: { eyes: [[29, 25, 3, 2], [37, 25, 3, 2]], lid: ["#8a583a", "#683f2a"], mouth: [[33, 36, 4]], voice: ["square", 118, 640] },
  pim: { eyes: [[29, 29, 3, 3], [37, 29, 3, 3]], lid: ["#eab98c", "#c48c68"], mouth: [[31, 37, 7]], voice: ["triangle", 392, 2200] },
};
let speech = null; // was gerade gesagt wird: { face, picture, lines: [{ text, said, rest, aside }], line, at, wait, blink, … }
const startSpeech = picture => speech = { picture, who: picture.dataset.who, face: FACES[picture.dataset.who] ?? {}, lines: [], line: 0, at: 0, wait: 10, blink: 90, open: 0, dim: 0, state: "" };
function sentence(text) { // ein Absatz, der erst nach und nach zu lesen ist. Ein * am Anfang heißt: Das sagt niemand, das siehst du.
  const aside = text.startsWith("*"), one = { text: aside ? text.slice(1) : text, aside, said: element("span"), rest: element("span", undefined, "unsaid") }, row = element("p", undefined, aside ? "aside" : "");
  one.rest.textContent = one.text; row.append(one.said, one.rest); speech.lines.push(one); return row;
}
function finishTalk() { // alles auf einmal zeigen
  if (!speech) return;
  for (const one of speech.lines) { one.said.textContent = one.text; one.rest.textContent = ""; }
  speech.line = speech.lines.length; speech.open = 0;
}
$("ask").addEventListener("pointerdown", e => { if (!e.target.closest("button")) finishTalk(); });
function updateSpeech() {
  if (!speech) return;
  if (panel !== "ask") { speech = null; return; }
  const one = speech.lines[speech.line];
  if (one && --speech.wait <= 0) {
    const letter = one.text[speech.at++]; one.said.textContent = one.text.slice(0, speech.at); one.rest.textContent = one.text.slice(speech.at);
    speech.wait += /[.!?…]/.test(letter) && one.text[speech.at] === " " ? 15 : /[,:;–]/.test(letter) ? 8 : one.aside ? 0.8 : 1.5;
    if (!one.aside && speech.at % 4 === 1 && /[a-zäöüß]/i.test(letter)) { voiceNow = speech.face.voice ?? voiceNow; sound("silbe"); }
    if (speech.at % 10 === 0) { const box = $("askText"), a = one.rest.getClientRects()[0], b = box.getBoundingClientRect(); if (a && a.bottom > b.bottom) box.scrollTop += a.bottom - b.bottom + 2 * unit; }
    if (clock % 5 === 0 || !letter.trim()) speech.open = one.aside || !/[a-zäöüß]/i.test(letter) ? 0 : /[aeiouäöü]/i.test(letter) ? 2 : 1;
    if (speech.at >= one.text.length) { speech.line++; speech.at = 0; speech.wait = 18; speech.open = 0; }
  }
  if (--speech.blink < 0) speech.blink = Math.random() < 0.2 ? 14 : 100 + Math.random() * 240;
  if (clock % 7 === 0 && speech.face.glow) speech.dim = Math.random() < 0.4 ? Math.random() * 0.3 : 0;
  drawSpeaker();
}
function drawSpeaker() { // Lider, Mund und Licht über dem fertigen Bild
  const { picture, who, face, blink, open, dim } = speech, shut = blink < 7, state = `${shut} ${open} ${dim}`; if (state === speech.state) return; speech.state = state;
  const c = picture.getContext("2d"), dot = (x, y, w, h, key) => { c.fillStyle = COLORS[key] ?? key; if (!face.veil) c.fillRect(x, y, w, h); else for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if ((i + j) % 2) c.fillRect(i, j, 1, 1); };
  c.drawImage(portraits.get(who), 0, 0);
  if (shut) for (const [x, y, w, h] of face.eyes ?? []) { dot(x, y, w, h, face.lid[0]); dot(x, y + h - 1, w, 1, face.lid[1]); }
  if (open) for (const [x, y, w] of face.mouth ?? []) { dot(x + 1, y - (open > 1), w - 2, open + 1, "k"); dot(x, y, w, open, "k"); if (open > 1) dot(x + 1, y + 1, w - 2, 1, "9"); }
  if (dim && face.glow) { const [x, y, w, h] = face.glow; c.fillStyle = `rgba(20, 10, 16, ${dim})`; c.fillRect(x, y, w, h); }
}
