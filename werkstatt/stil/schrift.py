# Baut aus den gezeichneten Buchstaben eine echte Schriftdatei: python3 schrift.py quelle.txt Name ziel [Einheit]
import sys, base64
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
def read(path):
    glyphs = {}; name = None
    for raw in open(path, encoding="utf8"):
        line = raw.rstrip("\n")
        if name is None and line.startswith("#") and " " in line and not set(line) <= set("#."): continue
        if line and set(line) <= set("#.") and name is not None and not (len(line) == 1 and False): glyphs[name][1].append(line); continue
        parts = line.rsplit(" ", 1)
        if len(parts) == 2 and parts[1].isdigit() and len(parts[0]) == 1: name = parts[0]; glyphs[name] = [int(parts[1]), []]
    return glyphs
def build(path, family, target, base, space=3, kern=None, px=100):
    glyphs = read(path); pens = {}; widths = {}; cmap = {}
    order = [".notdef", "space"]
    def draw(rows, top):
        pen = TTGlyphPen(None)
        for r, row in enumerate(rows):
            y = (base - (top + r)) * px; x = 0
            while x < len(row):
                if row[x] != "#": x += 1; continue
                e = x
                while e < len(row) and row[e] == "#": e += 1
                pen.moveTo((x * px, y)); pen.lineTo((x * px, y + px)); pen.lineTo((e * px, y + px)); pen.lineTo((e * px, y)); pen.closePath(); x = e
        return pen.glyph()
    pens[".notdef"] = draw(["###", "#.#", "#.#", "###"], base - 4); widths[".notdef"] = (400, 0); pens["space"] = draw([], 0); widths["space"] = (space * px, 0); cmap[32] = cmap[160] = "space"
    for char, (top, rows) in glyphs.items():
        name = "u%04X" % ord(char); order.append(name); cmap[ord(char)] = name; pens[name] = draw(rows, top); widths[name] = ((max(map(len, rows)) + 1) * px, 0)
    top = 1 + base; em = (base + 3) * px
    fb = FontBuilder(em, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(pens); fb.setupHorizontalMetrics(widths)
    fb.setupHorizontalHeader(ascent=base * px + px, descent=-2 * px); fb.setupNameTable({"familyName": family, "styleName": "Regular"}); fb.setupOS2(sTypoAscender=base * px + px, sTypoDescender=-2 * px, sTypoLineGap=0, usWinAscent=base * px + px, usWinDescent=2 * px); fb.setupPost()
    fb.save(target + ".ttf"); fb.font.flavor = "woff2"; fb.save(target + ".woff2"); data = open(target + ".woff2", "rb").read()
    print(family, len(glyphs), "Zeichen", len(data), "Bytes, Schriftgröße je Pixel:", em // px); return em // px
if __name__ == "__main__": build(sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]) if len(sys.argv) > 5 else 3)
