#!/usr/bin/env python3
"""Compose img/road.png (the winding road behind 'The road so far') from the sprite sheet.

Run from documents/visual:  python3 -I compose_road.py
Inputs : img/sprites/road-sheet.png + img/sprites/road-sheet-boxes.json
         per style (toy, dirt, city, track): straights A/B, vertical straight V, four 90-degree corners C1-C4
         (orientation detected automatically), a transition into the next style; plus loop, car and props.
Output : img/road.png at 3x the CSS size (738x664 CSS px), on the lane geometry used by resume-visual.html
         (lanes at y=96/300/504; the last lane ends at R-70 where the bike stands).

Calibration
  * road width = median opaque height (or width, for vertical pieces) across the sprite, so tufts/clips don't skew it
  * corners are scaled so their open ends match the measured road width of their style
  * dark outlines on the open ends of straights/transitions are trimmed so joins don't show a line
  * straights A/B are sequenced to minimise the pixel difference at each join, with a bonus for alternating
"""
import json, statistics
from PIL import Image

sheet = Image.open('img/sprites/road-sheet.png').convert('RGBA')
boxes = json.load(open('img/sprites/road-sheet-boxes.json'))

def spr(name):
    im = sheet.crop(tuple(boxes[name])); px = im.load()
    for y in range(im.height):                    # drop the generator's semi-transparent red fringe
        for x in range(im.width):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255) if a >= 200 else (0, 0, 0, 0)
    return im.crop(im.getbbox())

def lum_col(im, x):
    px = im.load(); v = [0.3 * px[x, y][0] + 0.6 * px[x, y][1] + 0.1 * px[x, y][2] for y in range(im.height) if px[x, y][3]]
    return sum(v) / len(v) if v else 0

def trim_caps(im):
    """Cut the dark outline drawn on a horizontal piece's open ends."""
    w, h = im.size; inner = statistics.median(lum_col(im, x) for x in range(w // 4, 3 * w // 4))
    l, r = 0, w - 1
    while l < w * 0.08 and lum_col(im, l) < 0.8 * inner: l += 1
    while r > w * 0.92 and lum_col(im, r) < 0.8 * inner: r -= 1
    return im.crop((l + 1, 0, r, h))

S = {k: spr(k) for k in boxes}
STY = ('toy', 'dirt', 'city', 'track')
for st in STY:
    S[st + 'A'], S[st + 'B'] = trim_caps(S[st + 'A']), trim_caps(S[st + 'B'])
    S[st + 'V'] = trim_caps(S[st + 'V'].rotate(90, expand=True)).rotate(-90, expand=True)
for k in ('toy2dirt', 'dirt2city', 'city2track', 'track2next'): S[k] = trim_caps(S[k])

K = 3
W, H = 738, 664; Y = [96, 300, 504]; END = W - 40 - 70; T = 96
canvas = Image.new('RGBA', (W * K, H * K), (0, 0, 0, 0))
sc = lambda im, f: im.resize((max(1, round(im.width * f)), max(1, round(im.height * f))), Image.LANCZOS)

def band(im, vertical=False):
    if vertical: im = im.rotate(90, expand=True)
    A = im.getchannel('A').load(); hs = []
    for x in range(im.width):
        ys = [y for y in range(im.height) if A[x, y]]
        if ys: hs.append(ys[-1] - ys[0] + 1)
    return statistics.median(hs)

def edge_runs(im):
    """Longest opaque run along each edge (1px in) -> {'L':(start,end), ...}; the two longest are the open ends."""
    A = im.getchannel('A').load(); w, h = im.size
    def longest(vals):
        best, s = (0, 0), None
        for i, v in enumerate(vals + [False]):
            if v and s is None: s = i
            if not v and s is not None:
                if i - s > best[1] - best[0]: best = (s, i)
                s = None
        return best
    return {'L': longest([A[1, y] > 0 for y in range(h)]), 'R': longest([A[w - 2, y] > 0 for y in range(h)]),
            'T': longest([A[x, 1] > 0 for x in range(w)]), 'B': longest([A[x, h - 2] > 0 for x in range(w)])}

target = {'toy': 20, 'dirt': 25, 'city': 29, 'track': 33}       # the road widens as I grow up (CSS px)
F, CORN = {}, {}
for st in STY:
    b = statistics.mean([band(S[st + 'A']), band(S[st + 'B'])]); F[st] = target[st] * K / b
    CORN[st] = {}
    for i in range(1, 5):
        c = S[f'{st}C{i}']; runs = edge_runs(c)
        open2 = sorted(runs, key=lambda e: runs[e][1] - runs[e][0], reverse=True)[:2]
        width = statistics.mean(runs[e][1] - runs[e][0] for e in open2)
        cs = sc(c, target[st] * K / width); r2 = edge_runs(cs)
        CORN[st][''.join(sorted(open2))] = (cs, {e: (r2[e][0] + r2[e][1]) / 2 for e in open2})
    # the sheet doesn't always contain all four turns, so mirror the left+bottom corner into the other three
    base, br = CORN[st]['BL']
    flipLR = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT); flipTB = lambda im: im.transpose(Image.FLIP_TOP_BOTTOM)
    w, h = base.size
    CORN[st] = {'BL': (base, br),
                'BR': (flipLR(base), {'R': br['L'], 'B': w - br['B']}),
                'LT': (flipTB(base), {'L': h - br['L'], 'T': br['B']}),
                'RT': (flipLR(flipTB(base)), {'R': h - br['L'], 'T': w - br['B']})}
    print(f'{st:5s} straight band {b:5.1f}px  corner base {base.size}')

def seam(a, b):
    pa, pb = a.load(), b.load(); h = min(a.height, b.height); oa, ob = (a.height - h) // 2, (b.height - h) // 2
    tot = n = 0
    for y in range(h):
        for k in range(2):
            ca, cb = pa[a.width - 1 - k, oa + y], pb[k, ob + y]
            if ca[3] and cb[3]: tot += sum(abs(ca[i] - cb[i]) for i in range(3)); n += 1
            elif ca[3] != cb[3]: tot += 120; n += 1
    return tot / max(n, 1)

def tile_lane(style, x0, x1, y, mirror=False):
    """Fill [x0, x1) (canvas px) along lane y with A/B straights in the lowest-seam order."""
    tiles = [sc(S[style + 'A'], F[style]), sc(S[style + 'B'], F[style])]
    if mirror: tiles = [t.transpose(Image.FLIP_LEFT_RIGHT) for t in tiles]
    n = int((x1 - x0) // (tiles[0].width - 1)) + 2
    cost = {(i, j): seam(tiles[i], tiles[j]) for i in (0, 1) for j in (0, 1)}
    best = [(0.0, [0]), (0.0, [1])]
    for _ in range(n - 1):
        best = [min(((c + cost[(sq[-1], j)] - (25 if sq[-1] != j else 0), sq + [j]) for c, sq in best), key=lambda t: t[0]) for j in (0, 1)]
    seq = min(best, key=lambda t: t[0])[1]
    x = x0
    for i in seq:
        if x >= x1: break
        t = tiles[i]; piece = t if x + t.width <= x1 else t.crop((0, 0, round(x1 - x), t.height))
        canvas.alpha_composite(piece, (round(x), round(y * K - t.height / 2))); x += t.width - 1
    return ''.join('AB'[i] for i in seq)

def vstrip(style, xc, y0, y1):
    v = S[style + 'V']; v = sc(v, target[style] * K / band(v, vertical=True)); y = y0
    while y < y1:
        piece = v if y + v.height <= y1 else v.crop((0, 0, v.width, round(y1 - y)))
        canvas.alpha_composite(piece, (round(xc - v.width / 2), round(y))); y += v.height - 1

def bend(style, side, ya, yb):
    """180-degree bend from lane ya to lane yb: corner, vertical straight, corner. Returns the x of both lane joins."""
    C = CORN[style]
    if side == 'right':   # heading right on ya, then left on yb
        (ci, ri), (co, ro) = C['BL'], C['LT']
        xj = W * K - 2 - max(ci.width, ri['B'] - ro['T'] + co.width)
        xi, yi = xj, ya * K - ri['L']; xc = xi + ri['B']
        xo, yo = xc - ro['T'], yb * K - ro['L']
        canvas.alpha_composite(ci, (round(xi), round(yi))); canvas.alpha_composite(co, (round(xo), round(yo)))
        vstrip(style, xc, yi + ci.height - 2, yo + 2)
        return xj, xo
    else:                 # heading left on ya, then right on yb
        (ci, ri), (co, ro) = C['BR'], C['RT']
        xj = 2 + max(ci.width, ri['B'] - ro['T'] + co.width) if ri['B'] - ro['T'] >= 0 else 2 + ci.width
        xi, yi = xj - ci.width, ya * K - ri['R']; xc = xi + ri['B']
        xo, yo = xc - ro['T'], yb * K - ro['R']
        canvas.alpha_composite(ci, (round(xi), round(yi))); canvas.alpha_composite(co, (round(xo), round(yo)))
        vstrip(style, xc, yi + ci.height - 2, yo + 2)
        return xj, xo + co.width

put = lambda im, cx, cy: canvas.alpha_composite(im, (round(cx * K - im.width / 2), round(cy * K - im.height / 2)))

def trans(name, a, b):
    return sc(S[name], (target[a] + target[b]) / 2 * K / band(S[name]))

t2d, d2c = trans('toy2dirt', 'toy', 'dirt'), trans('dirt2city', 'dirt', 'city')
c2t = trans('city2track', 'city', 'track').transpose(Image.FLIP_LEFT_RIGHT)
t2n = trans('track2next', 'track', 'track')
at = lambda im, x, y: canvas.alpha_composite(im, (round(x), round(y * K - im.height / 2)))

# ---------- scenery, per era, in the gaps around the stop cards (drawn first, so the road sits on top) ----------
def scene(name, cx, cy, hgt):
    im = Image.open(f'img/scenery/{name}.png').convert('RGBA'); put(sc(im, hgt * K / im.height), cx, cy)
for name, cx, cy, hgt in [
    ('desk', 62, 152, 34), ('toycars', 20, 150, 20),                                         # childhood
    ('house', 108, 198, 30), ('bicycle', 160, 207, 17),
    ('tree', 236, 199, 32), ('bush', 286, 210, 15), ('fence', 345, 210, 15), ('pond', 418, 207, 19),   # countryside
    ('blossom', 478, 199, 30), ('signpost', 538, 204, 24), ('tree', 596, 199, 30),
    ('college', 664, 226, 36),                                                                # campus & city
    ('teastall', 238, 336, 26), ('lamp', 410, 324, 30), ('lamp', 543, 324, 30), ('scooter', 62, 438, 18),
    ('tyres', 212, 480, 18), ('marshal', 396, 472, 30), ('grandstand', 552, 470, 34),        # racetrack
    ('garage', 86, 552, 28),
    ('hospital', 680, 628, 26),                                                              # road ahead
]: scene(name, cx, cy, hgt)

# road ahead: a dotted purple trail off the end of the track, past a caduceus signpost, to the hospital
from PIL import ImageDraw
dr = ImageDraw.Draw(canvas)
p0, p1, p2 = (END + 6, Y[2] + 14), (690, 556), (681, 610)             # quadratic bezier, CSS px: road end -> hospital roof
for i in range(0, 19):
    t = i / 18; bx = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0]; by = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
    r = 2.1 * K; dr.ellipse((bx * K - r, by * K - r, bx * K + r, by * K + r), fill=(137, 87, 229, 255 - i * 6))
scene('caduceus', 657, 566, 22)

rj0, rj1 = bend('city', 'right', Y[0], Y[1])           # draw bends first so lanes overlap their joins
lj1, lj2 = bend('track', 'left', Y[1], Y[2])
seqs = {}
seqs['toy'] = tile_lane('toy', 0, T * K, Y[0]); at(t2d, T * K - t2d.width * 0.12, Y[0])
d0 = T * K + t2d.width * 0.88; d1 = rj0 - d2c.width
seqs['dirt'] = tile_lane('dirt', d0, d1, Y[0]); at(d2c, d1, Y[0])
seqs['city'] = tile_lane('city', lj1 + c2t.width, rj1, Y[1], mirror=True); at(c2t, lj1, Y[1])
seqs['track'] = tile_lane('track', lj2, END * K - t2n.width, Y[2]); at(t2n, END * K - t2n.width, Y[2])

put(sc(S['loop'], 34 * K / S['loop'].height), 26, Y[0] - 26)
put(sc(S['car'], 9 * K / S['car'].height), T - 30, Y[0])
put(S['chequer'].resize((6 * K, 20 * K), Image.LANCZOS), 4, Y[0])
cone = sc(S['cone'], 15 * K / S['cone'].height)
for cx, cy in [(rj0 / K - 4, 262), (rj0 / K - 18, 278), (lj1 / K - 4, (Y[1] + Y[2]) / 2 + 24)]: put(cone, cx, cy)
grass = sc(S['grass'], 8 * K / S['grass'].height); peb = sc(S['pebbles'], 6 * K / S['pebbles'].height)
for cx in [175, 262, 352, 468, 560]: put(grass, cx, Y[0] - 15)
for cx in [218, 410, 515, 600]: put(peb, cx, Y[0] + 15)
put(sc(S['oil'], 8 * K / S['oil'].height), 270, Y[2] + 2)

canvas.save('img/road.png')
print('joins (css px): right bend', round(rj0 / K), round(rj1 / K), ' left bend', round(lj1 / K), round(lj2 / K))
print('tile sequences', seqs); print('wrote img/road.png', canvas.size)
