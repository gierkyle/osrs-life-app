"""Home Screen app icon: an original rising-bars "levels" emblem in a stone frame.
Drawn on a 32x32 grid, then rendered crisp at each size.
Run:  python3 tools/appicon.py   -> writes icons/icon-180.png, icon-192.png, icon-512.png
"""
import os
from PIL import Image, ImageDraw

DARK = (20, 16, 10)
BEVEL_HI = (110, 98, 78)
BEVEL_LO = (40, 34, 24)
BG = (74, 65, 50)
INK = (18, 12, 4)

# (left x, top y, highlight, fill, shade) on the 32-grid. Bars sit on the base line at y=25.
BARS = [
    (6, 17, (255, 122, 102), (232, 49, 42), (156, 20, 16)),   # red, short
    (13, 12, (255, 249, 176), (255, 226, 58), (214, 161, 10)),  # yellow, middle
    (20, 6, (168, 240, 144), (90, 208, 74), (35, 134, 28)),    # green, tall
]


def grid():
    g = [[BG] * 32 for _ in range(32)]
    for y in range(32):
        for x in range(32):
            if min(x, y, 31 - x, 31 - y) < 2:
                g[y][x] = DARK
            elif min(x, y, 31 - x, 31 - y) < 4:
                g[y][x] = BEVEL_HI if (x < 4 or y < 4) and x + y < 31 else BEVEL_LO
    for x0, top, hi, mid, lo in BARS:
        for y in range(top, 26):
            for x in range(x0, x0 + 7):
                edge = x in (x0, x0 + 6) or y == top
                g[y][x] = INK if edge else hi if x == x0 + 1 else lo if x == x0 + 5 else mid
    for x in range(5, 28):
        g[25][x] = INK
        g[26][x] = INK
    return g


def render(size, path):
    g = grid()
    im = Image.new('RGB', (size, size))
    d = ImageDraw.Draw(im)
    edge = lambda i: round(i * size / 32)
    for y in range(32):
        for x in range(32):
            d.rectangle([edge(x), edge(y), edge(x + 1) - 1, edge(y + 1) - 1], fill=g[y][x])
    im.save(path)


if __name__ == '__main__':
    out = os.path.join(os.path.dirname(__file__), '..', 'icons')
    for s in (180, 192, 512):
        render(s, os.path.join(out, f'icon-{s}.png'))
    print('wrote icons')
