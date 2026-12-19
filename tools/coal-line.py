#!/usr/bin/env python3
"""Draws the coal line: one row of charcoal lumps with fire in the gaps between them, as a strip that repeats sideways without a seam.

It writes two pictures into assets/img/s/ (both 2400 x 60 px, shown at half that size or smaller):
  coal-line.webp   the lumps, with the dim fire behind them
  coal-glow.webp   only the bright fire of the gaps; the page lays it over the first and lets it breathe

Run it from the repository root:  python3 tools/coal-line.py
The drawing is seeded (1985, the year Al Mankal opened), so every run gives the same picture. Needs Pillow.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

W, H = 2400, 60          # the finished strip
SS = 3                   # drawn three times larger, then reduced, so the edges are smooth
BASE = H - 1             # the flat side: this edge meets the photo band
rnd = random.Random(1985)


def lumps():
    """One row of lumps of uneven width and height, then smaller ones tucked in front. Positions are fitted so the row closes on itself."""
    row, x = [], 0.0
    while x < W:
        w = rnd.uniform(44, 98)
        row.append([x + w / 2, w, rnd.uniform(.5, 1.0) * (H - 7)])
        x += w * rnd.uniform(.8, .95)
    k = W / x
    for l in row:
        l[0] *= k
        l[1] *= k
    small, x = [], rnd.uniform(0, 40)
    while x < W:
        w = rnd.uniform(22, 40)
        if rnd.random() < .62:
            small.append([x, w, rnd.uniform(.26, .5) * (H - 7)])
        x += rnd.uniform(70, 170)
    return row, small


def shape(cx, w, h):
    """An angular chunk: a ring of corners around an ellipse, flat where it rests."""
    n = rnd.randint(6, 8)
    turn = rnd.uniform(0, math.tau)
    pts = []
    for i in range(n):
        a = turn + math.tau * (i + rnd.uniform(-.28, .28)) / n
        rx = w / 2 * rnd.uniform(.86, 1.1)
        ry = h / 2 * rnd.uniform(.86, 1.08)
        pts.append((cx + math.cos(a) * rx, min(BASE + 2, BASE - h / 2 + math.sin(a) * ry)))
    return pts


def scaled(pts, dx=0.0):
    return [((x + dx) * SS, y * SS) for x, y in pts]


def grow(pts, f, ox=0.0, oy=0.0):
    cx = sum(p[0] for p in pts) / len(pts)
    cy = sum(p[1] for p in pts) / len(pts)
    return [(cx + (x - cx) * f + ox, cy + (y - cy) * f + oy) for x, y in pts]


def main():
    row, small = lumps()
    big = (W * SS, H * SS)
    # The fire behind the lumps: deep red at the resting edge, orange above, bright where it shows between the tops.
    fire = Image.new('RGBA', big, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fire)
    top = int((BASE - (H - 7) * .62) * SS)
    for y in range(top, big[1]):
        t = (y - top) / (big[1] - top)
        fd.line([(0, y), (big[0], y)], fill=(255, int(150 - 96 * t), int(46 - 30 * t), int(255 * min(1, t * 3.2))))
    lit = Image.new('RGBA', big, (0, 0, 0, 0))
    ld = ImageDraw.Draw(lit)
    for y in range(top, big[1]):
        t = (y - top) / (big[1] - top)
        ld.line([(0, y), (big[0], y)], fill=(255, int(214 - 70 * t), int(110 - 60 * t), int(255 * min(1, t * 3.2))))

    body = Image.new('RGBA', big, (0, 0, 0, 0))
    bd = ImageDraw.Draw(body)
    cover = Image.new('L', big, 0)       # where a lump hides the fire
    cd = ImageDraw.Draw(cover)
    for group in (row, small):
        for cx, w, h in group:
            pts = shape(cx, w, h)
            shade = rnd.randint(18, 40)
            col = (shade + 6, shade, shade - 4, 255)
            hi = (shade + 34, shade + 26, shade + 20, 255)
            crack = rnd.random() < .3
            speck = [(rnd.uniform(-.3, .3) * w, rnd.uniform(-.3, .2) * h, rnd.uniform(.5, 1.1)) for _ in range(rnd.randint(0, 2))]
            for dx in (-W, 0, W):        # drawn three times, so a lump that crosses the end returns at the start
                p = scaled(pts, dx)
                bd.polygon(p, fill=col)
                cd.polygon(grow(p, .93), fill=255)
                # the facet that catches the light, upper left
                bd.polygon(grow(p, .56, -w * .1 * SS, -h * .13 * SS), fill=hi)
                bd.polygon(grow(p, .3, w * .16 * SS, h * .16 * SS), fill=(shade - 6, shade - 9, shade - 11, 255))
                mx = (cx + dx) * SS
                my = (BASE - h / 2) * SS
                for sx, sy, r in speck:  # ash
                    bd.ellipse([mx + sx * SS - r * SS, my + sy * SS - r * SS, mx + sx * SS + r * SS, my + sy * SS + r * SS], fill=(150, 142, 134, 120))
                if crack:                # a hot crack across the lump
                    x0, y0 = mx - w * .22 * SS, my + h * .1 * SS
                    x1, y1 = mx + w * .18 * SS, my - h * .08 * SS
                    bd.line([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 + h * .1 * SS), (x1, y1)], fill=(255, 132, 40, 230), width=max(2, int(SS * 1.2)))
    hide = cover.filter(ImageFilter.GaussianBlur(SS * .6))

    line = Image.alpha_composite(fire, body)
    line = line.resize((W, H), Image.LANCZOS)

    glow = lit.copy()
    a = ImageChops.multiply(glow.getchannel('A'), ImageChops.invert(hide))
    glow.putalpha(a)
    glow = glow.filter(ImageFilter.GaussianBlur(SS * .9)).resize((W, H), Image.LANCZOS)

    out = Path(__file__).resolve().parent.parent / 'assets' / 'img' / 's'
    line.save(out / 'coal-line.webp', quality=88, method=6)
    glow.save(out / 'coal-glow.webp', quality=84, method=6)
    print('coal-line.webp', (out / 'coal-line.webp').stat().st_size, 'bytes;', 'coal-glow.webp', (out / 'coal-glow.webp').stat().st_size, 'bytes')


if __name__ == '__main__':
    main()
