"""Pixel-art sprite source. Each sprite is 16x16; '.' is transparent.
Run:  python3 tools/sprites.py          -> writes sprites.js
      python3 tools/sprites.py preview  -> writes a preview PNG to the path given next
"""
import json, sys, os

PAL = {
 'k':'#120c04','Y':'#ffe23a','h':'#fff9b0','y':'#d6a10a','o':'#8c6100',
 'W':'#ffffff','L':'#d0d0d0','g':'#8f8f8f','G':'#575757','s':'#303030',
 'B':'#b07434','b':'#7c4b1c','n':'#4a2a0e','R':'#e8312a','r':'#9c1410','P':'#ff9a8a',
 'C':'#c8f4ff','c':'#63c3ef','d':'#2a76b8','D':'#164a7a','E':'#5ad04a','e':'#23861c',
 'p':'#f4e6bc','q':'#c9ad72','t':'#f0b58a','T':'#c4835a','F':'#ff8a1f','f':'#ffd23a',
}
_ = '.' * 16

S = {}
S['coins'] = [
 _,
 "..kkkk..........",
 ".kYhYYk.........",
 ".kyYYyk.........",
 ".koyyok..kkkk...",
 ".kYhYYk.kYhYYk..",
 ".koyyok.kyYYyk..",
 ".kYhYYk.koyyok..",
 ".koyykkkkYhYYk..",
 ".kYhkYhYYkyyok..",
 ".kookyYYykYhYYk.",
 ".kYhkoyyokoyyokk",
 ".kookYhYYkYhYYk.",
 "..kkkoyyokoyyok.",
 "....kYhYYkkkkk..",
 ".....kkkkk......",
]
S['heart'] = [
 _,
 "..kkkk....kkkk..",
 ".kRRRRk..kRRRRk.",
 "kRPPRRRkkRRRRRRk",
 "kRPRRRRRRRRRRRRk",
 "kRRRRRRRRRRRRRrk",
 "kRRRRRRRRRRRRRrk",
 ".kRRRRRRRRRRRrk.",
 "..kRRRRRRRRRrk..",
 "...kRRRRRRRrk...",
 "....kRRRRRrk....",
 ".....kRRRrk.....",
 "......kRrk......",
 ".......kk.......",
 _, _,
]
S['ice'] = [
 _,
 ".......kk.......",
 ".....kkCCkk.....",
 "...kkCCWWCCkk...",
 ".kkCCCCWCCCCCkk.",
 "kcCCCCCCCCCCCCdk",
 "kcccCCCCCCCCdddk",
 "kcccccCCCCdddddk",
 "kcWcccccdddddDdk",
 "kcWcccccdddddDdk",
 "kcccccccdddddDdk",
 "kcccccccdddddddk",
 ".kkcccccdddddkk.",
 "...kkcccdddkk...",
 ".....kkcdkk.....",
 ".......kk.......",
]
S['scroll'] = [
 _,
 ".kkkkkkkkkkkkkk.",
 "kqppppppppppppqk",
 "kqqqqqqqqqqqqqqk",
 "..kpppppppppppk.",
 "..kpgggggggpppk.",
 "..kpppppppppppk.",
 "..kpgggggggggpk.",
 "..kpppppppppppk.",
 "..kpggggggppppk.",
 "..kpppppppppppk.",
 "..kpgggggggpppk.",
 "..kpppppppppppk.",
 "kqqqqqqqqqqqqqqk",
 "kqppppppppppppqk",
 ".kkkkkkkkkkkkkk.",
]
S['contract'] = [
 _,
 ".kkkkkkkkkkkkkk.",
 "kqppppppppppppqk",
 "kqqqqqqqqqqqqqqk",
 "..kpppppppppppk.",
 "..kpgggggggpppk.",
 "..kpppppppppppk.",
 "..kpgggggggggpk.",
 "..kpppppppppppk.",
 "..kpggggppkkkpk.",
 "..kppppppkRRRkk.",
 "..kpggggkRPRRrk.",
 "..kpppppkRRRrrk.",
 "kqqqqqqqqkrrrk.k",
 "kqppppppppkkkpqk",
 ".kkkkkkkkkkkkkk.",
]
S['bag'] = [
 _,
 "......kkkk......",
 ".....kBBBbk.....",
 "......kbbk......",
 ".....kYyYyk.....",
 "....kkBBBbkk....",
 "...kBBBBBBBbk...",
 "..kBBBBBBBBBbk..",
 ".kBBBBkkkBBBBbk.",
 ".kBBBkYhYkBBBbk.",
 ".kBBBkYYykBBbbk.",
 ".kBBBBkkkBBBbbk.",
 ".kbBBBBBBBBbbbk.",
 "..kbbbbbbbbbbk..",
 "...kkkkkkkkkk...",
 _,
]
S['arm'] = [
 _, _,
 "..kk.kk.kk.kk...",
 ".kttkttkttkttk..",
 ".kWtkWtkWtkWtk..",
 ".kttkttkttkttk..",
 ".kTTkTTkTTkTTk..",
 ".kkkkkkkkkkkkkk.",
 ".kWtttttttkTTtk.",
 ".kttttttttkTTTk.",
 "..kTTTTTTTkkTk..",
 "...ktttttttTk...",
 "...kRRRRRRRrk...",
 "...kRRRRRRRrk...",
 "...kkkkkkkkkk...",
 _,
]
S['dumbbell'] = [
 _, _, _,
 ".kkk........kkk.",
 "kgLgk......kgLgk",
 "kgLgk......kgLgk",
 "kgLgkkkkkkkkgLgk",
 "kgLggLLLLLLggLgk",
 "kgLgkkkkkkkkgLgk",
 "kgLgk......kgLgk",
 "kgLgk......kgLgk",
 ".kkk........kkk.",
 _, _, _, _,
]
S['boot'] = [
 _, _,
 "....kkkkk.......",
 "....knnnk.......",
 "....kbBBk.......",
 "....kbBBk.......",
 "....kbBBk.......",
 "....kbBBk.......",
 "....kbBBBkk.....",
 "....kbBBBBBkk...",
 "...kbBBBBBBBBk..",
 "...kbBBBBBBBBBk.",
 "...knnnnnnnnnnk.",
 "....kkkkkkkkkk..",
 _, _,
]
S['tub'] = [
 _, _, _,
 "....kkk..kkk....",
 "...kCWCk.kWCk...",
 "kkkkCCckkkCckkkk",
 "kBcccccccccccccBk"[:16],
 "kBdcccccccccddBk",
 "kbBBbBBbBBbBBbnk",
 "kGGGGGGGGGGGGGGk",
 "kbBBbBBbBBbBBbnk",
 ".kBBbBBbBBbBBbk.",
 ".kGGGGGGGGGGGGk.",
 ".kbBbBBbBBbBbnk.",
 "..kkkkkkkkkkkk..",
 _,
]
S['brush'] = [
 _,
 "..........kkkk..",
 ".........kWLWLk.",
 "........kWLWLk..",
 ".......kcckkk...",
 "......kcck......",
 ".....kcck.......",
 "....kcck........",
 "...kcck.........",
 "..kcck..........",
 ".kcck...........",
 "kcck............",
 "kkk.............",
 _, _, _,
]
S['tooth'] = [
 _,
 "...kkk...kkk....",
 "..kWWWkkkWWWk...",
 ".kWWWWWWWWWLLk..",
 ".kWWWWWWWWWWLk..",
 ".kWWWWWWWWWWLk..",
 ".kWWWWWWWWWLLk..",
 "..kWWWWWWWWLk...",
 "..kWWWWWWWWLk...",
 "..kWWWkkWWWLk...",
 "..kWWk..kWWLk...",
 "..kWWk..kWLLk...",
 "...kk....kkk....",
 _, _, _,
]
S['sparkle_tooth'] = [
 "............k...",
 "...kkk...kkkYk..",
 "..kWWWkkkWWkYYYk",
 ".kWWWWWWWWWLkYk.",
 ".kWWWWWWWWWWLk..",
 ".kWWWWWWWWWWLk..",
 ".kWWWWWWWWWLLk..",
 "..kWWWWWWWWLk...",
 "..kWWWWWWWWLk...",
 "..kWWWkkWWWLk...",
 "..kWWk..kWWLk...",
 "..kWWk..kWLLk.k.",
 "...kk....kkk.kYk",
 "..............k.",
 _, _,
]
S['bottle'] = [
 _,
 "......kkkk......",
 "......kBbk......",
 "......kkkk......",
 "......kWLk......",
 "......kWLk......",
 ".....kWLLLk.....",
 "....kWLLLLLk....",
 "...kWccccccck...",
 "...kCccccccdk...",
 "...kCccccccdk...",
 "...kcccccccdk...",
 "...kcccccdddk...",
 "....kdddddddk...",
 ".....kkkkkkk....",
 _,
]
S['book_open'] = [
 _, _, _,
 ".kkkkkk..kkkkkk.",
 "kppppppkkppppppk",
 "kpggggpkkpggggpk",
 "kppppppkkppppppk",
 "kpgggppkkpggggpk",
 "kppppppkkppppppk",
 "kpggggpkkpgggppk",
 "kppppppkkppppppk",
 "kqqqqqqkkqqqqqqk",
 "krrrrrrrrrrrrrrk",
 ".kkkkkkkkkkkkkk.",
 _, _,
]
S['letter'] = [
 _, _, _,
 "kkkkkkkkkkkkkkkk",
 "kkWWWWWWWWWWWWkk",
 "kpkkWWWWWWWWkkpk",
 "kpppkkWWWWkkpppk",
 "kpppppkRRkpppppk",
 "kppppppkrpppppqk",
 "kpppppppppppppqk",
 "kpppppppppppppqk",
 "kqqqqqqqqqqqqqqk",
 "kkkkkkkkkkkkkkkk",
 _, _, _,
]
S['monitor'] = [
 _,
 ".kkkkkkkkkkkkkk.",
 ".kGGGGGGGGGGGGk.",
 ".kGddddddddddGk.",
 ".kGdEEEEdddddGk.",
 ".kGddddddddddGk.",
 ".kGdWWWWWWdddGk.",
 ".kGdWWWWdddddGk.",
 ".kGddddddddddGk.",
 ".kGGGGGGGGGGGGk.",
 ".kkkkkkkkkkkkkk.",
 "......kGGk......",
 "....kkGGGGkk....",
 "....kkkkkkkk....",
 _, _,
]
S['horn'] = [
 _, _, _,
 "............kk..",
 "...........kYk..",
 "..........kkYYk.",
 "kk......kkYYYYk.",
 "kYkkkkkkYYYYhYk.",
 "kYYYYYYYYYYhYYk.",
 "kyyyyyyyyyYYYYk.",
 "kkkkkkkkyyyyyYk.",
 "........kkyyyyk.",
 "..........kkyyk.",
 "............kk..",
 _, _,
]
S['quill'] = [
 _,
 "............kk..",
 "..........kkWWk.",
 ".........kWWWLk.",
 "........kWWWLk..",
 ".......kWWWLk...",
 "......kWWWLk....",
 ".....kWWLLk.....",
 "....kWLLkk......",
 "...kLLkk........",
 "...kbk..........",
 "..kbk...........",
 ".kbk............",
 ".kk.............",
 _, _,
]
S['stats'] = [
 _, _, _,
 "..........kkk...",
 "..........kEk...",
 "......kkk.kEk...",
 "......kYk.kEk...",
 "......kYk.kEk...",
 "..kkk.kYk.kEk...",
 "..kRk.kYk.kEk...",
 "..kRk.kYk.kEk...",
 "..kRk.kYk.kEk...",
 ".kkkkkkkkkkkkkk.",
 _, _, _,
]
S['map'] = [
 _, _,
 ".kkkkkkkkkkkkkk.",
 ".kppppqpppppppk.",
 ".kpEEpqpppRpRpk.",
 ".kpEEEqppppRppk.",
 ".kppEpqppgRpRpk.",
 ".kpppgqgppppppk.",
 ".kpgppqppppppqk."[:16],
 ".kgpppqdddpppqk."[:16],
 ".kppppqddddppqk."[:16],
 ".kppppqppppppqk."[:16],
 ".kkkkkkkkkkkkkk.",
 _, _, _,
]
S['gear'] = [
 _,
 "......kkkk......",
 "..kk..kLLk..kk..",
 ".kLLkkLLLLkkLgk.",
 ".kLLLLLLLLLLLgk.",
 "..kLLLkkkkLLgk..",
 "kkLLLk....kLggkk",
 "kLLLk......kLggk",
 "kLLLk......kLggk",
 "kkLLLk....kLggkk",
 "..kLLLkkkkLggk..",
 ".kLLLLLLLLLLggk.",
 ".kLgkkLLLgkkggk.",
 "..kk..kLgk..kk..",
 "......kkkk......",
 _,
]
S['chest'] = [
 _, _,
 "...kkkkkkkkkk...",
 "..kBBBBBBBBBBk..",
 ".kBBbBBBBBBbBBk.",
 ".kYYYYYYYYYYYYk.",
 ".kBbBBBkkBBBbBk.",
 ".kkkkkkYYkkkkkk.",
 ".kBbBBkYYkBBbBk.",
 ".kBbBBBkkBBBbBk.",
 ".kYYYYYYYYYYYYk.",
 ".kbbbbbbbbbbbbk.",
 ".kkkkkkkkkkkkkk.",
 _, _, _,
]
S['fire'] = [
 _,
 ".......k........",
 "......kFk.......",
 "......kFk..k....",
 ".....kFFk.kFk...",
 "....kFFFkkFFk...",
 "...kFFFFFFFFk...",
 "...kFFfFFFFFFk..",
 "..kFFffFFfFFFk..",
 "..kFfffFffFFFk..",
 "..kFffWfffffFk..",
 "..kFffWWffffFk..",
 "...kFfWWWffFk...",
 "....kFFffFFk....",
 ".....kkkkkk.....",
 _,
]
S['check'] = [
 _, _, _,
 "............kkk.",
 "...........kEEk.",
 "..........kEEk..",
 ".kk......kEEk...",
 "kEEk....kEEk....",
 ".kEEk..kEEk.....",
 "..kEEkkEEk......",
 "...kEEEEk.......",
 "....kEEk........",
 ".....kk.........",
 _, _, _,
]
S['star'] = [
 _, _,
 ".......kk.......",
 "......kYYk......",
 "......kYYk......",
 ".kkkkkkYYkkkkkk.",
 ".kYYYYYhYYYYYyk.",
 "..kyYYYhYYYYyk..",
 "...kyYYYYYYyk...",
 "....kYYYYYYk....",
 "...kYYYkkYYYk...",
 "..kYYk....kYYk..",
 ".kYk........kYk.",
 ".kk..........kk.",
 _, _,
]
S['popcorn'] = [
 _,
 "...kk.kkk.kk....",
 "..kWWkWWWkWWk...",
 ".kWfWWWWfWWWfWk.",
 ".kWWWWfWWWWWWWk.",
 ".kkkkkkkkkkkkkk.",
 ".kRRWWRRWWRRWWk.",
 "..kRWWRRWWRRWk..",
 "..kRWWRRWWRRWk..",
 "..kRWWRRWWRRWk..",
 "...kWRRWWRRWk...",
 "...kWRRWWRRWk...",
 "...kkkkkkkkkk...",
 _, _, _,
]
S['burger'] = [
 _, _,
 "....kkkkkkkk....",
 "..kkBBBBBBBBkk..",
 ".kBBWBBBBBWBBBk.",
 ".kBBBBBBWBBBBBk.",
 ".kkkkkkkkkkkkkk.",
 ".kEEEEEEEEEEEEk.",
 ".knnnnnnnnnnnnk.",
 ".knnnnnnnnnnnnk.",
 ".kYYYYYYYYYYYYk.",
 ".kBBBBBBBBBBBBk.",
 "..kkkkkkkkkkkk..",
 _, _, _,
]
S['book'] = [
 _,
 "..kkkkkkkkkkkk..",
 "..krRRRRRRRRRk..",
 "..krRYYYYYYRRk..",
 "..krRRRRRRRRRk..",
 "..krRRRRRRRRRk..",
 "..krRRRRRRRRRk..",
 "..krRRRRRRRRRk..",
 "..krRRRRRRRRRk..",
 "..krRRRRRRRRRk..",
 "..krRRRRRRRRRk..",
 "..krpppppppppk..",
 "..kkkkkkkkkkkk..",
 _, _, _,
]
S['bed'] = [
 _, _, _,
 ".kk.............",
 ".kbk............",
 ".kbk.kkkk.......",
 ".kbkkWWWWkkkkkk.",
 ".kbkRRRRRRRRRRk.",
 ".kbkRrRRrRRrRRk.",
 ".kbbbbbbbbbbbbk.",
 ".knnnnnnnnnnnnk.",
 ".kk..........kk.",
 _, _, _, _,
]
S['gift'] = [
 _,
 "....kkk..kkk....",
 "...kRRRkkRRRk...",
 "....kkkRRkkk....",
 ".kkkkkkRRkkkkkk.",
 ".kEEEEERREEEEEk.",
 ".kEEEEERREEEEEk.",
 ".kkkkkkRRkkkkkk.",
 "..kEEEERREEEEk..",
 "..kEEEERREEEEk..",
 "..keEEERREEEek..",
 "..kkkkkkkkkkkk..",
 _, _, _, _,
]

def check():
    bad = []
    for n, rows in S.items():
        if len(rows) != 16: bad.append(f'{n}: {len(rows)} rows')
        for i, r in enumerate(rows):
            if len(r) != 16: bad.append(f'{n} row {i}: len {len(r)} {r!r}')
            for ch in r:
                if ch != '.' and ch not in PAL: bad.append(f'{n} row {i}: bad char {ch}')
    return bad

def write_js(path):
    with open(path, 'w') as f:
        f.write('// Generated by tools/sprites.py. Edit sprites there, then rerun it.\n')
        f.write('const SPRITE_PAL = ' + json.dumps(PAL) + ';\n')
        f.write('const SPRITES = ' + json.dumps(S, indent=0) + ';\n')

def preview(path):
    from PIL import Image
    names = list(S)
    cols = 8; sc = 6; cell = 16 * sc + 12
    img = Image.new('RGB', (cols * cell, ((len(names) + cols - 1) // cols) * cell), (74, 64, 52))
    for idx, n in enumerate(names):
        ox, oy = (idx % cols) * cell + 6, (idx // cols) * cell + 6
        for y, r in enumerate(S[n]):
            for x, ch in enumerate(r):
                if ch == '.': continue
                c = PAL[ch]; rgb = tuple(int(c[i:i+2], 16) for i in (1, 3, 5))
                for dy in range(sc):
                    for dx in range(sc): img.putpixel((ox + x*sc + dx, oy + y*sc + dy), rgb)
    img.save(path)
    print('order:', names)

if __name__ == '__main__':
    b = check()
    if b: print('\n'.join(b)); sys.exit(1)
    if len(sys.argv) > 2 and sys.argv[1] == 'preview': preview(sys.argv[2])
    else:
        write_js(os.path.join(os.path.dirname(__file__), '..', 'sprites.js')); print('wrote sprites.js')
