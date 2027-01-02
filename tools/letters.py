#!/usr/bin/env python3
"""Draws the Arabic titles of the site, each word as one piece, so that they arrive at once and look the same in every browser.

Gulzar, the hand of the Arabic titles, hangs every letter on its neighbour, higher or lower, by 816 shapes and
730 KB of rules, and not every browser follows all of them. So HarfBuzz sets each word of the titles here, once,
by the full rules; the finished word goes into the font as one shape, made of the letters where they stand.
In the page it stays text that can be read aloud, searched and copied: the font only answers "these letters in
this order" with "that word". Afterwards every line is set with the new font and compared with the full one,
letter by letter and place by place.

Gulzar comes from the Urdu hand, and in four things an Arabic reader expects something else (own_hand below): its
hamza is the wavy Urdu sign, over لا it stands on the lam instead of the alef, two doubling signs lie on their
neighbours, and in جبـ the dot of the ب hangs far below the word. The hamza is therefore drawn with the same font's
own ء, smaller, over its own seat, and that dot stands beside the one of the ج.

The words come from content/titles.json, which tools/write.cjs writes. A title that is not in that list would come
out in loose letters, so run this again whenever that file has changed (--check says whether it is needed).
Sources (SIL Open Font License, assets/fonts/licences): content/letters/. Needs fonttools, brotli, uharfbuzz.
usage: python3 tools/letters.py [--check]
"""
import io, json, re, sys
from pathlib import Path
import uharfbuzz as hb
from fontTools import subset
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / 'content/letters', ROOT / 'assets/fonts'
TITLES = OUT / 'gulzar-words-400.woff2'
DIGITS = re.compile('([٠-٩0-9]+)')


def raw(font):
    f, font.flavor = font.flavor, None; b = io.BytesIO(); font.save(b); font.flavor = f; return b.getvalue()


def pieces(word):
    """A browser sets the figures of a line on their own, from left to right, and the letters beside them from right to left."""
    return [(p, 'ltr' if DIGITS.fullmatch(p) else 'rtl') for p in DIGITS.split(word) if p]


def shape(face, names, text, direction='rtl'):
    buf = hb.Buffer(); buf.add_str(text); buf.direction, buf.script, buf.language = direction, 'Arab', 'ar'
    hb.shape(hb.Font(face), buf); x, out = 0, []
    for i, p in zip(buf.glyph_infos, buf.glyph_positions): out.append((names[i.codepoint], x + p.x_offset, p.y_offset)); x += p.x_advance
    return own_hand(text, out), x


def own_hand(text, got):
    """The Arabic hamza instead of the Urdu one, over (or under) its own letter, the doubling signs clear of their neighbours, and no dot far under its word."""
    out = []
    for i, (g, x, y) in enumerate(got):
        k = 1
        if g in ('uni0654', 'uni0655'):          # the ink of both signs: 50 to 308 across, 165 to 380 up (0654); -111 to 147, -178 to 37 (0655)
            k, mid = .72, x + (179 if g == 'uni0654' else 18); seat = got[i + 1][0] if i + 1 < len(got) else ''
            if seat in ('uniFEFB', 'uniFEFC'): mid = got[i + 1][1] + 160          # لا: the left stroke is the alef
            y = round(y + 160 + 14 * k) if g == 'uni0654' else round(y + 37 - 324 * k); x = round(mid - 220 * k); g = 'uni0621'          # its ink: 57 to 383, -14 to 324
        elif g == 'uni0651' and (text, i) in SHADDA: k, dx, dy = SHADDA[text, i]; x, y = round(x + dx), round(y + dy)
        elif (text, i) in DOT: x, y = x + DOT[text, i][0], y + DOT[text, i][1]
        out.append((g, x, y, k))
    return out


SHADDA = {('سرّ', 0): (1, 130, 80), ('عمّان', 3): (.85, -27, 243)}          # word and place in it: size, across, up
DOT = {('الوجبات', 3): (-98, 388), ('وجبة', 2): (-98, 388)}          # word and place in it: across, up


def opts():
    o = subset.Options(); o.layout_features = ['*']; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]; o.hinting = False; o.notdef_outline = True; o.glyph_names = False; return o


def whole():
    """The Arabic half of Gulzar, with the full stop and the plus from its Latin half."""
    font, other = TTFont(SRC / 'gulzar-arabic-400.woff2'), TTFont(SRC / 'gulzar-latin-400.woff2'); far = other.getBestCmap()
    for c in '.+':
        name = 'al-' + format(ord(c), 'x'); font['glyf'].glyphs[name] = other['glyf'][far[ord(c)]]; font['hmtx'][name] = other['hmtx'][far[ord(c)]]
        font.setGlyphOrder(font.getGlyphOrder() + [name]); font['glyf'].glyphOrder = font.getGlyphOrder()
        for t in font['cmap'].tables:
            if t.isUnicode(): t.cmap[ord(c)] = name
    return font


def lines(): return json.loads((ROOT / 'content/titles.json').read_text(encoding='utf8'))


def parts(text): return sorted({p for line in text for w in line.split() for p in pieces(w)})


def titles():
    font = whole(); names = font.getGlyphOrder(); cmap = font.getBestCmap(); face = hb.Face(raw(font)); text = lines()
    lost = sorted({c for line in text for c in line if ord(c) not in cmap})
    if lost: sys.exit(f'Gulzar has no letter for {lost}')
    glyf, hmtx = font['glyf'], font['hmtx']; made, rules = {}, []
    for n, (p, way) in enumerate(parts(text)):
        got, wide = shape(face, names, p, way); flat = [(cmap[ord(c)]) for c in p]
        if way == 'ltr' or len(p) == 1:          # figures, or one sign alone: nothing hangs on anything
            x = 0
            for g, (g2, gx, gy, _) in zip(flat, got):
                if (g, x, 0) != (g2, gx, gy): sys.exit(f'{p}: the figures are not set one after the other')
                x += hmtx[g][0]
            continue
        pen = TTGlyphPen(font.getGlyphSet())
        for g, x, y, k in got: pen.addComponent(g, (k, 0, 0, k, round(x), round(y)))
        name = f'word{n:03d}'; made[p] = name; glyph = pen.glyph(); glyph.components[0].flags |= 0x0400          # says that the letters overlap
        font.setGlyphOrder(font.getGlyphOrder() + [name]); glyf.glyphs[name] = glyph; glyf.glyphOrder = font.getGlyphOrder(); glyph.recalcBounds(glyf); hmtx[name] = (round(wide), glyph.xMin)
        rules.append('sub ' + ' '.join(flat) + f' by {name};')
    for t in ('GSUB', 'GPOS', 'GDEF', 'kern', 'morx', 'BASE'):
        if t in font: del font[t]
    fea = 'languagesystem DFLT dflt; languagesystem arab dflt;\nlookup words {\n' + '\n'.join(rules) + '\n} words;\n' + ''.join(f'feature {f} {{ lookup words; }} {f};\n' for f in ('ccmp', 'rlig', 'liga'))
    addOpenTypeFeaturesFromString(font, fea)
    s = subset.Subsetter(opts()); s.populate(glyphs=['.notdef', *made.values()], unicodes={ord(c) for line in text for c in line} | {0x20}); s.subset(font)
    font.flavor = 'woff2'; font.save(TITLES)
    print(f'{TITLES.name}: {len(made)} finished words of {len(font.getGlyphOrder())} shapes, {TITLES.stat().st_size // 1024} KB, {compare(face, names)} lines set exactly as by the full letters')


def outline(font, got):
    """What stands on the paper: every contour with its place."""
    glyf, out = font['glyf'], []
    for g, x, y, k in got:
        xy, ends, _ = glyf[g].getCoordinates(glyf); a = 0
        for e in ends: out.append([(px * k + x, py * k + y) for px, py in xy[a:e + 1]]); a = e + 1
    return out


def same(a, b):
    """Contour by contour, point by point, to within a thousandth of the letter size."""
    return [len(c) for c in a] == [len(c) for c in b] and all(abs(p - q) <= 1 for c, d in zip(a, b) for m, n in zip(c, d) for p, q in zip(m, n))


def compare(face, names):
    full, small = whole(), TTFont(TITLES); snames = small.getGlyphOrder(); sface = hb.Face(raw(small)); n = 0
    for line in lines():
        for w in line.split():
            for p, way in pieces(w):
                a, wa = shape(face, names, p, way); b, wb = shape(sface, snames, p, way)
                if abs(wa - wb) > 1 or not same(outline(full, a), outline(small, b)): sys.exit(f'"{p}" in "{line}" is set differently by the small font: run tools/letters.py')
        n += 1
    return n


if __name__ == '__main__':
    if '--check' in sys.argv:
        font = whole(); print(f'{compare(hb.Face(raw(font)), font.getGlyphOrder())} title lines are set exactly as by the full letters'); sys.exit()
    titles()
