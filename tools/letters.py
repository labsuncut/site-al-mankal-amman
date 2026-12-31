#!/usr/bin/env python3
"""Cuts the site's letters down to what the pages really use, so that they arrive at once and look the same in every browser.

Gulzar, the hand of the Arabic titles, hangs every letter on its neighbour, higher or lower, by 816 shapes and
730 KB of rules, and not every browser follows all of them. So HarfBuzz sets each word of the titles here, once,
by the full rules; the finished word goes into the font as one shape, made of the letters where they stand.
In the page it stays text that can be read aloud, searched and copied: the font only answers "these letters in
this order" with "that word". Afterwards every line is set with the new font and compared with the full one,
letter by letter and place by place.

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
TITLES = OUT / 'gulzar-titles-400.woff2'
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
    return out, x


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
            for g, (g2, gx, gy) in zip(flat, got):
                if (g, x, 0) != (g2, gx, gy): sys.exit(f'{p}: the figures are not set one after the other')
                x += hmtx[g][0]
            continue
        pen = TTGlyphPen(font.getGlyphSet())
        for g, x, y in got: pen.addComponent(g, (1, 0, 0, 1, round(x), round(y)))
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
    for g, x, y in got:
        xy, ends, _ = glyf[g].getCoordinates(glyf); a = 0
        for e in ends: out.append(tuple((round(px + x), round(py + y)) for px, py in xy[a:e + 1])); a = e + 1
    return sorted(out)


def compare(face, names):
    full, small = whole(), TTFont(TITLES); snames = small.getGlyphOrder(); sface = hb.Face(raw(small)); n = 0
    for line in lines():
        for w in line.split():
            for p, way in pieces(w):
                a, wa = shape(face, names, p, way); b, wb = shape(sface, snames, p, way)
                if abs(wa - wb) > 1 or outline(full, a) != outline(small, b): sys.exit(f'"{p}" in "{line}" is set differently by the small font: run tools/letters.py')
        n += 1
    return n


def plain(src, out, text):
    o = opts(); o.flavor = 'woff2'; f = subset.load_font(str(SRC / src), o); s = subset.Subsetter(o); s.populate(text=text); s.subset(f); subset.save_font(f, str(OUT / out), o)
    print(f'{out}: {len(f.getGlyphOrder())} shapes, {(OUT / out).stat().st_size // 1024} KB')


if __name__ == '__main__':
    if '--check' in sys.argv:
        font = whole(); print(f'{compare(hb.Face(raw(font)), font.getGlyphOrder())} title lines are set exactly as by the full letters'); sys.exit()
    titles()
    ar = ' ' + ''.join(chr(c) for c in list(range(0x621, 0x63b)) + list(range(0x640, 0x653)) + list(range(0x660, 0x66a))) + '،؛؟٪٫٬.,:;!()«»-–+/٠١٢٣٤٥٦٧٨٩\u200f\u2066\u2069'
    plain('noto-naskh-arabic-400.woff2', 'noto-naskh-400.woff2', ar)
    la = ''.join(chr(c) for c in range(0x20, 0x7f)) + '’‘“”–—·©…½éèûıİ•'
    plain('gloock-latin-400.woff2', 'gloock-titles-400.woff2', la)
    plain('newsreader-latin-400.woff2', 'newsreader-400.woff2', la)
