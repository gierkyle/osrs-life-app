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

# 3D bars: (left x, top y, top face, front face, side face) on the 32-grid.
# Front face is 4 wide, a 2-wide side face recedes up and to the right, ground at y=24.
BARS = [
    (6, 12, (255, 130, 110), (226, 44, 38), (140, 18, 14)),     # red, middle
    (13, 7, (170, 240, 150), (74, 192, 60), (30, 116, 24)),     # green, tall
    (20, 17, (140, 190, 255), (48, 104, 216), (20, 50, 130)),   # blue, short
]


def grid():
    g = [[BG] * 32 for _ in range(32)]
    for y in range(32):
        for x in range(32):
            if min(x, y, 31 - x, 31 - y) < 2:
                g[y][x] = DARK
            elif min(x, y, 31 - x, 31 - y) < 4:
                g[y][x] = BEVEL_HI if (x < 4 or y < 4) and x + y < 31 else BEVEL_LO
    bar = set()
    for x0, t, top, front, side in BARS:
        cells = {}
        for x in range(x0 + 2, x0 + 6): cells[(x, t)] = top
        for x in range(x0 + 1, x0 + 5): cells[(x, t + 1)] = top
        cells[(x0 + 5, t + 1)] = side
        for y in range(t + 2, 25):
            for x in range(x0, x0 + 4): cells[(x, y)] = front
            cells[(x0 + 4, y)] = side
            if y < 24: cells[(x0 + 5, y)] = side
        for (x, y), c in cells.items():
            g[y][x] = c; bar.add((x, y))
    for (x, y) in list(bar):
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                n = (x + dx, y + dy)
                if n not in bar and g[n[1]][n[0]] == BG: g[n[1]][n[0]] = INK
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
