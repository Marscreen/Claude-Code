// Pinsel für die Muster: alles in Spielpixeln
window.Muster = (() => {
  let ctx, seedling = 7;
  const rnd = () => (seedling = (seedling * 1103515245 + 12345) % 2147483648) / 2147483648;
  const hash = (x, y, s = 0) => { let n = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2246822519); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  const smooth = (x, s) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i, 0, s) * (1 - u) + hash(i + 1, 0, s) * u; };
  const field = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v; };
  const M = { rnd, hash, smooth, field,
    seed(n) { seedling = n; },
    sheet(name) { const c = document.createElement("canvas"); c.width = viewW; c.height = viewH; c.id = name; c.className = "muster"; c.style.cssText = `position:fixed;left:0;top:0;width:${getComputedStyle($("game")).width};height:${getComputedStyle($("game")).height};z-index:50;image-rendering:pixelated;pointer-events:none`; document.body.append(c); ctx = c.getContext("2d"); ctx.imageSmoothingEnabled = false; M.ctx = ctx; return c; },
    use(c) { ctx = c; M.ctx = c; },
    put(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); },
    rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); },
    // Fläche mit Form: shape(x, y) → true = innen; ramp = Farben dunkel → hell; light(x, y) → 0..1
    area(x0, y0, w, h, shape, ramp, light, s = 1) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (shape(x, y)) { const v = light(x, y) * (ramp.length - 1), i = Math.floor(v), f = v - i, d = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]][y & 3][x & 3] / 16; M.put(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, i + (f > d ? 1 : 0)))]); } },
    // dunkler Rand um alles, was in shape liegt
    edge(x0, y0, w, h, shape, c, inner) { for (let y = y0 - 1; y <= y0 + h; y++) for (let x = x0 - 1; x <= x0 + w; x++) if (!shape(x, y) && (shape(x + 1, y) || shape(x - 1, y) || shape(x, y + 1) || shape(x, y - 1))) M.put(x, y, c); else if (inner && shape(x, y)) { if (!shape(x, y - 1) || !shape(x - 1, y)) M.put(x, y, inner[0]); else if (!shape(x, y + 1) || !shape(x + 1, y)) M.put(x, y, inner[1]); } },
    stitch(points, thread, hole, on = 3, off = 2) { let k = 0; for (let n = 1; n < points.length; n++) { const [ax, ay] = points[n - 1], [bx, by] = points[n], len = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1; for (let i = 0; i < len; i++) { const x = Math.round(ax + (bx - ax) * i / len), y = Math.round(ay + (by - ay) * i / len), at = k++ % (on + off); if (at < on) M.put(x, y, thread); else if (hole) M.put(x, y, hole); } } },
    line(ax, ay, bx, by, c) { const len = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1; for (let i = 0; i <= len; i++) M.put(Math.round(ax + (bx - ax) * i / len), Math.round(ay + (by - ay) * i / len), c); },
    width(text, font = RINDE) { let w = 0; for (const ch of text) w += ch === " " ? 3 : (font[ch]?.w ?? 4) + 1; return w - 1; },
    text(text, x, y, c, { font = RINDE, shade, wobble = 0 } = {}) { // y = Grundlinie
      for (const ch of text) { if (ch === " ") { x += 3; continue; } const g = font[ch]; if (!g) { x += 5; continue; } const up = wobble ? Math.round((hash(x, y, 5) - 0.5) * wobble) : 0; for (const [i, j] of g.dots) { if (shade) M.put(x + i, y + j + up + 1, shade); } for (const [i, j] of g.dots) M.put(x + i, y + j + up, c); x += g.w + 1; } return x; },
    wrap(text, width) { const lines = [""]; for (const word of text.split(" ")) { const next = lines.at(-1) ? lines.at(-1) + " " + word : word; if (M.width(next) <= width) lines[lines.length - 1] = next; else lines.push(word); } return lines; },
    lines(text, x, y, width, c, opt = {}) { for (const line of M.wrap(text, width)) { M.text(line, x, y, c, opt); y += opt.step ?? 12; } return y; },
    async icon(id) { const image = new Image(); image.src = ITEMS[id]?.icon ?? icons[id]; await image.decode(); return image; },
    image(image, x, y, tint) { ctx.drawImage(image, x | 0, y | 0); },
  };
  return M;
})();
