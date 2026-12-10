"""Avatar: original low-poly, flat-shaded figure. Writes icons/avatar.svg (used on the Log tab)
plus tools/preview.html for eyeballing it. Run: python3 tools/avatar.py"""
import os
OUT = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(OUT)
W = 240

SKIN = ['#f2cfae', '#e3b893', '#c99a74']
HAIR = ['#f5de86', '#dcbd57', '#b8952f']
HOOD = ['#6e737b', '#585d65', '#43474e', '#33363c']
SHORT = ['#3b3b40', '#2a2a2e', '#1b1b1e']
SOCK = ['#ffffff', '#ececec', '#cfcfcf']
SHOE = ['#2a2a2a', '#1b1b1b']
INK = '#141414'

parts = []
def poly(pts, fill, extra=''):
    parts.append(f'<polygon points="{" ".join(f"{x},{y}" for x, y in pts)}" fill="{fill}" {extra}/>')
def mirror(pts):
    return [(W - x, y) for x, y in pts]
def side(fn, light, dark):
    """Draw a limb on the lit (viewer-left) side and its mirror in shadow."""
    fn(lambda p: p, light)
    fn(mirror, dark)

# ground shadow
parts.append('<ellipse cx="120" cy="468" rx="62" ry="8" fill="#000" opacity=".28"/>')

# ---- legs ----
def leg(m, pal):
    s, h = pal
    poly(m([(76, 286), (98, 284), (97, 336), (82, 338)]), s[0])           # thigh outer
    poly(m([(98, 284), (116, 281), (112, 335), (97, 336)]), s[1])         # thigh inner
    poly(m([(82, 338), (112, 335), (110, 352), (84, 352)]), s[2])         # knee
    poly(m([(84, 352), (97, 352), (97, 398), (86, 398), (80, 372)]), s[0]) # calf outer
    poly(m([(97, 352), (110, 350), (112, 372), (109, 398), (97, 398)]), s[1])
    poly(m([(86, 396), (97, 396), (97, 442), (88, 442)]), h[0])           # sock
    poly(m([(97, 396), (109, 396), (108, 442), (97, 442)]), h[1])
    poly(m([(86, 396), (109, 396), (109, 401), (86, 401)]), h[2])         # sock cuff
    # checkered slip-on: checker upper, white sole and foxing
    poly(m([(85, 440), (111, 440), (116, 451), (118, 460), (78, 460), (80, 451)]), 'url(#chk)')
    poly(m([(98, 440), (111, 440), (116, 451), (118, 460), (98, 460)]), '#000', 'opacity=".22"')
    poly(m([(85, 440), (111, 440), (112, 443), (84, 443)]), '#f1f1f1')
    poly(m([(76, 459), (120, 459), (120, 467), (76, 467)]), '#f1f1f1')
    poly(m([(76, 464), (120, 464), (120, 467), (76, 467)]), '#cfcfcf')
side(leg, (SKIN, SOCK), ([SKIN[1], SKIN[2], '#b0845f'], [SOCK[1], SOCK[2], '#b9b9b9']))

# ---- Black and gray tattoos, character's right leg (viewer-left) ----
tat = []
G2 = '#6b6560'
# bomb/capsule on the outer thigh
tat.append(f'<rect x="78.5" y="293" width="7" height="16" rx="3.5" fill="#2a2a2a" stroke="{INK}" stroke-width="0.8" transform="rotate(-12 82 301)"/>')
tat.append('<path d="M81 299 q1.5 -1.5 2.5 0" fill="none" stroke="#bdb6ae" stroke-width="0.7"/>')
# running skeleton: skull, spine, ribs, limbs, carrying a coffin
tat.append(f'<circle cx="94" cy="294" r="4.2" fill="#efe6da" stroke="{INK}" stroke-width="0.9"/>')
tat.append(f'<rect x="92" y="297" width="4" height="2.4" fill="#efe6da" stroke="{INK}" stroke-width="0.7"/>')
tat.append(f'<path d="M92 293.5 h1.6 M95 293.5 h1.6" stroke="{INK}" stroke-width="1.6"/>')
tat.append(f'<path d="M95 300 L100 311 M95.5 302.5 l3 -1 M96.5 305 l3.5 -1 M97.5 307.5 l3.5 -1 M96 301 L88 302 L85 300 M99 304 L105 307 M100 311 L94 317 L91 321 M100 311 L106 316 L110 320" fill="none" stroke="{INK}" stroke-width="1"/>')
tat.append(f'<path d="M104 305 l6 -1 l3 3 l-1 6 l-6 1 l-3 -3 z" fill="{G2}" stroke="{INK}" stroke-width="0.9"/>')
tat.append(f'<path d="M110 293 l3 -2 M112 297 l3 -1 M111 301 l3 0" stroke="{G2}" stroke-width="0.7"/>')
# grinning ghost and spiked ball
tat.append(f'<path d="M89 330 q-1 -9 6 -9 q6 0 6 7 l-1 3 l-2 -1 l-2 1 l-2 -1 l-2 1 z" fill="#d9d0c6" stroke="{INK}" stroke-width="0.9"/>')
tat.append(f'<path d="M92 324 l2 1 M97 324 l-2 1" stroke="{INK}" stroke-width="1"/>')
tat.append(f'<path d="M92 327 q3 3 6 0 z" fill="{INK}"/>')
tat.append(f'<path d="M92.8 327.2 v1 M94.5 327.7 v1 M96.2 327.6 v1" stroke="#efe6da" stroke-width="0.6"/>')
tat.append(f'<path d="M108 320 l1 2.5 l2.5 -1 l-1 2.5 l2.5 1 l-2.5 1 l1 2.5 l-2.5 -1 l-1 2.5 l-1 -2.5 l-2.5 1 l1 -2.5 l-2.5 -1 l2.5 -1 l-1 -2.5 l2.5 1 z" fill="{G2}" stroke="{INK}" stroke-width="0.7"/>')
# bone bands above and below the knee
for y0, y1 in ((335, 333), (355, 353)):
    tat.append(f'<path d="M83 {y0} L111 {y1}" stroke="{INK}" stroke-width="3.2" stroke-linecap="round"/>')
    tat.append(f'<path d="M83 {y0} L111 {y1}" stroke="#cfc6bb" stroke-width="1.4" stroke-linecap="round"/>')
    tat.append(f'<circle cx="97" cy="{(y0 + y1) / 2}" r="1.6" fill="#cfc6bb" stroke="{INK}" stroke-width="0.7"/>')
# pocket watch and two bees on the upper calf
tat.append(f'<circle cx="90" cy="366" r="3.6" fill="#d9d0c6" stroke="{INK}" stroke-width="0.9"/>')
tat.append(f'<circle cx="90" cy="366" r="1.6" fill="none" stroke="{G2}" stroke-width="0.8"/>')
for bx, by in ((103, 362), (101, 374)):
    tat.append(f'<ellipse cx="{bx - 2.5}" cy="{by - 2}" rx="2" ry="1.2" fill="#e8e2da" stroke="{INK}" stroke-width="0.6"/>')
    tat.append(f'<ellipse cx="{bx + 2.5}" cy="{by - 2}" rx="2" ry="1.2" fill="#e8e2da" stroke="{INK}" stroke-width="0.6"/>')
    tat.append(f'<ellipse cx="{bx}" cy="{by}" rx="1.6" ry="2.8" fill="#3a3a3a" stroke="{INK}" stroke-width="0.6"/>')
    tat.append(f'<path d="M{bx - 1.4} {by} h2.8 M{bx - 1.2} {by + 1.4} h2.4" stroke="#bdb6ae" stroke-width="0.5"/>')
parts += tat

# ---- shorts (5 inch) ----
poly([(76, 230), (120, 230), (120, 262), (116, 283), (73, 290)], SHORT[0])
poly([(120, 230), (164, 230), (167, 290), (124, 283), (120, 262)], SHORT[1])
poly([(73, 284), (116, 278), (116, 283), (73, 290)], SHORT[2])    # hem shade
poly([(124, 278), (167, 284), (167, 290), (124, 283)], '#121214')
poly([(74, 276), (78, 290), (73, 290)], '#55555c')                 # side split
poly(mirror([(74, 276), (78, 290), (73, 290)]), '#3a3a40')

# ---- arms ----
def arm(m, pal):
    h, s = pal
    poly(m([(64, 118), (78, 122), (72, 160), (50, 158), (52, 128)]), h[0])   # shoulder/upper outer
    poly(m([(78, 122), (82, 160), (72, 182), (72, 160)]), h[1])
    poly(m([(50, 158), (72, 160), (72, 182), (62, 186), (44, 182)]), h[1])   # elbow
    poly(m([(44, 182), (62, 186), (58, 230), (38, 228)]), h[0])              # forearm
    poly(m([(62, 186), (72, 182), (66, 228), (58, 230)]), h[2])
    poly(m([(37, 226), (66, 226), (64, 238), (39, 238)]), h[3])              # cuff
    poly(m([(39, 238), (52, 238), (54, 258), (46, 262), (37, 252)]), s[0])   # hand
    poly(m([(52, 238), (63, 238), (60, 254), (54, 258)]), s[1])
side(arm, (HOOD, SKIN), ([HOOD[1], HOOD[2], HOOD[3], '#2a2c31'], [SKIN[1], SKIN[2]]))

# ---- hoodie torso ----
poly([(64, 118), (92, 108), (120, 118), (120, 182), (76, 192), (70, 150)], HOOD[0])
poly([(120, 118), (148, 108), (176, 118), (170, 150), (164, 192), (120, 182)], HOOD[1])
poly([(76, 192), (120, 182), (164, 192), (166, 226), (74, 226)], HOOD[1])
poly([(76, 192), (120, 182), (120, 226), (74, 226)], '#62676f')
poly([(90, 184), (150, 184), (157, 222), (83, 222)], HOOD[2])               # kangaroo pocket
poly([(90, 184), (150, 184), (147, 189), (93, 189)], HOOD[3])
poly([(72, 224), (168, 224), (166, 236), (74, 236)], HOOD[3])               # hem rib
# hood bunched behind the neck
poly([(92, 108), (106, 100), (134, 100), (148, 108), (140, 118), (100, 118)], HOOD[2])
poly([(100, 118), (140, 118), (132, 124), (108, 124)], HOOD[3])
# drawstrings
for x0, x1 in ((112, 109), (128, 131)):
    parts.append(f'<line x1="{x0}" y1="120" x2="{x1}" y2="160" stroke="#e9e9e9" stroke-width="2"/>')
    parts.append(f'<rect x="{x1 - 1.5}" y="160" width="3" height="6" fill="#bfbfbf"/>')

# ---- neck + head ----
poly([(110, 96), (130, 96), (132, 110), (108, 110)], SKIN[2])
poly([(94, 72), (95, 50), (120, 44), (120, 104), (109, 99), (99, 88)], SKIN[0])
poly([(120, 44), (145, 50), (146, 72), (141, 88), (131, 99), (120, 104)], SKIN[1])
poly([(146, 72), (141, 88), (131, 99), (137, 84)], SKIN[2])
poly([(93, 64), (88, 68), (90, 80), (96, 81)], SKIN[1])                     # ears
poly([(147, 64), (152, 68), (150, 80), (144, 81)], SKIN[2])
poly([(120, 66), (116, 79), (121, 80)], SKIN[2])                            # nose
# blonde hair, side part
poly([(91, 64), (90, 44), (100, 30), (118, 24), (136, 25), (148, 35), (151, 50), (149, 64),
      (146, 52), (140, 43), (134, 40), (120, 46), (104, 50), (97, 56), (94, 64)], HAIR[1])
poly([(134, 40), (118, 28), (101, 33), (93, 50), (104, 50), (120, 46)], HAIR[0])   # swept fringe
poly([(136, 25), (148, 35), (151, 50), (149, 64), (146, 52), (140, 43), (134, 40)], HAIR[2])
parts.append(f'<line x1="134" y1="40" x2="139" y2="26" stroke="{HAIR[2]}" stroke-width="1.6"/>')
# brows
poly([(101, 57), (115, 56), (115, 58.5), (101, 59.5)], HAIR[2])
poly([(125, 56), (139, 57), (139, 59.5), (125, 58.5)], HAIR[2])
# eyes + glasses
parts.append(f'<line x1="104" y1="66" x2="113" y2="66" stroke="{INK}" stroke-width="2"/>')
parts.append(f'<line x1="127" y1="66" x2="136" y2="66" stroke="{INK}" stroke-width="2"/>')
# gold wire aviators: teardrop lenses, double bridge, top bar
GOLD, GOLD_D = '#e2c25a', '#a8862a'
lens = 'fill="#d6ecf2" fill-opacity=".18" stroke="{c}" stroke-width="1.5" stroke-linejoin="round"'
for d in ('M117.5 61 L101 60 Q97 60 97.5 65 Q99 75 107.5 75 Q116 75 117.5 66 Z',
          'M122.5 61 L139 60 Q143 60 142.5 65 Q141 75 132.5 75 Q124 75 122.5 66 Z'):
    parts.append(f'<path d="{d}" {lens.format(c=GOLD)}/>')
parts.append(f'<line x1="104" y1="59.6" x2="136" y2="59.6" stroke="{GOLD}" stroke-width="1.3"/>')
parts.append(f'<line x1="117.5" y1="63.5" x2="122.5" y2="63.5" stroke="{GOLD_D}" stroke-width="1.3"/>')
parts.append(f'<line x1="97.5" y1="62" x2="94" y2="65" stroke="{GOLD_D}" stroke-width="1.4"/>')
parts.append(f'<line x1="142.5" y1="62" x2="146" y2="65" stroke="{GOLD_D}" stroke-width="1.4"/>')
parts.append('<path d="M100 63 l3 -1.5" stroke="#fff" stroke-width="0.8" opacity=".7"/>')
parts.append('<path d="M126 63 l3 -1.5" stroke="#fff" stroke-width="0.8" opacity=".7"/>')
# mustache (blonde, a shade darker than hair)
poly([(107, 87), (113, 82), (120, 83.5), (127, 82), (133, 87), (127, 89), (120, 87), (113, 89)], '#c9a23e')
poly([(113, 89), (120, 87), (127, 89), (120, 90)], '#a88326')
parts.append('<line x1="115" y1="93.5" x2="125" y2="93.5" stroke="#b07f5f" stroke-width="1.4"/>')

DEFS = '<defs><pattern id="chk" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="#f1f1f1"/><rect width="3.5" height="3.5" fill="#1a1a1a"/><rect x="3.5" y="3.5" width="3.5" height="3.5" fill="#1a1a1a"/></pattern></defs>'
svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 480" shape-rendering="geometricPrecision">\n' + DEFS + '\n'.join(parts) + '\n</svg>\n'
open(os.path.join(ROOT, 'icons', 'avatar.svg'), 'w').write(svg)
html = f'''<!doctype html><html><body style="margin:0;background:#3e3529;display:flex;gap:40px;align-items:flex-end;justify-content:center;padding:20px">
<div style="width:360px">{svg}</div><div style="width:120px">{svg}</div></body></html>'''
open(os.path.join(OUT, 'preview.html'), 'w').write(html)
print('ok')
