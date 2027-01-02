#!/usr/bin/env python3
"""Draws every word of the Arabic titles as one piece, inside the title font.

The titles are set in Aref Ruqaa. Its letters climb and hang from one another, and browsers do not
all place them alike: WebKit on Linux drops a hamza under its letter and a dot into a bowl. So each
word that the site sets in this face is also kept in the font as a single glyph, put together once
from the font's own letters at the font's own places, and the letters of the word call it. The text
of the page stays text. A word that is not on the list still shows, letter by letter.

Run through tools/title-words.cjs, which lists the words first. Needs: fonttools, brotli, uharfbuzz.
usage: python3 tools/title-words.py content/title-words.json
"""
import io, json, sys
from pathlib import Path
import uharfbuzz as hb
from fontTools.otlLib.builder import buildLigatureSubstSubtable, buildLookup
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphComponent, OVERLAP_COMPOUND, ROUND_XY_TO_GRID

FONTS = Path(__file__).resolve().parent.parent / 'assets/fonts'
SOURCE, OUT = FONTS / 'aref-ruqaa-arabic-700.woff2', FONTS / 'aref-ruqaa-words-700.woff2'


def move(node, by):
    """Every lookup number inside a table, moved on by `by` places."""
    if isinstance(node, list):
        for n in node: move(n, by)
    elif hasattr(node, '__dict__'):
        if isinstance(node, otTables.SubstLookupRecord): node.LookupListIndex += by
        else:
            for n in vars(node).values(): move(n, by)


def main(words):
    font = TTFont(SOURCE); font.flavor = None
    raw = io.BytesIO(); font.save(raw)
    shaper = hb.Font(hb.Face(raw.getvalue())); names = font.getGlyphOrder(); cmap = font.getBestCmap()
    glyf, hmtx, classes, calls = font['glyf'], font['hmtx'], font['GDEF'].table.GlyphClassDef.classDefs, {}
    for n, word in enumerate(sorted(words)):
        lost = [c for c in word if ord(c) not in cmap]
        if lost: sys.exit(f'the title font has no letter for {lost} in {word}')
        buf = hb.Buffer(); buf.add_str(word); buf.direction, buf.script, buf.language = 'rtl', 'Arab', 'ar'
        hb.shape(shaper, buf)
        piece, x = Glyph(), 0
        piece.numberOfContours, piece.components = -1, []
        for info, at in zip(buf.glyph_infos, buf.glyph_positions):
            name = names[info.codepoint]
            if glyf[name].numberOfContours:
                part = GlyphComponent()
                part.glyphName, part.x, part.y, part.flags = name, x + at.x_offset, at.y_offset, ROUND_XY_TO_GRID
                piece.components.append(part)
            x += at.x_advance
        piece.components[0].flags |= OVERLAP_COMPOUND
        name = f'word{n:03d}'
        font.setGlyphOrder(font.getGlyphOrder() + [name]); glyf.glyphs[name] = piece; glyf.glyphOrder = font.getGlyphOrder()
        piece.recalcBounds(glyf); hmtx[name] = (x, piece.xMin); classes[name] = 2
        calls[tuple(cmap[ord(c)] for c in word)] = name
    # The words come first, before the font takes its letters apart into bodies and dots.
    gsub = font['GSUB'].table
    move(gsub.LookupList.Lookup, 1)
    gsub.LookupList.Lookup.insert(0, buildLookup([buildLigatureSubstSubtable(calls)])); gsub.LookupList.LookupCount += 1
    for f in gsub.FeatureList.FeatureRecord:
        i = [k + 1 for k in f.Feature.LookupListIndex]
        f.Feature.LookupListIndex = [0] + i if f.FeatureTag == 'ccmp' else i; f.Feature.LookupCount = len(f.Feature.LookupListIndex)
    for r in font['name'].names:
        if r.nameID in (1, 4, 16): r.string = 'Aref Ruqaa, words for Al Mankal'
        if r.nameID == 6: r.string = 'ArefRuqaaMankal-Bold'
        if r.nameID == 3: r.string = 'Aref Ruqaa 1.003 Bold, with whole words for Al Mankal'
    font['head'].modified = font['head'].created
    font.recalcTimestamp = False; font.flavor = 'woff2'; font.save(OUT)
    print(f'{len(words)} words drawn into {OUT.name}, {OUT.stat().st_size // 1024} KB (the font alone: {SOURCE.stat().st_size // 1024} KB)')


main(json.loads(Path(sys.argv[1]).read_text(encoding='utf8')))
