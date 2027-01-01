# 도시마다 다른 구장. python3 art/city.py <도시> clear|game [가로픽셀] [샘플]
# park.py의 잔디, 관중석, 조명을 그대로 쓰고 담장 거리, 지붕, 바깥 풍경만 바꾼다. 값은 parks.json
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__)); city, season = sys.argv[1], sys.argv[2]; W = sys.argv[3] if len(sys.argv) > 3 else '900'; S = sys.argv[4] if len(sys.argv) > 4 else '28'
K = json.load(open(here + '/parks.json'))[city]; src = open(here + '/park.py').read(); sys.argv = ['park.py', season, W, S]
def cut(a, b, new):
    global src
    i = src.index(a); j = src.index(b, i); src = src[:i] + new + src[j:]
# 담장까지의 거리. 그림에서는 .607배로 줄인다
cut("R = lambda t:", "arc = [", """D5 = K['d']
def R(t):
    u = max(-1, min(1, math.degrees(t) / 45)) * 2 + 2; i = min(3, int(u)); f = u - i; f = f * f * (3 - 2 * f); return (D5[i] * (1 - f) + D5[i + 1] * f) * .607 + (1.2 if abs(u - 2) > 1.9 else 0)
""")
src = src.replace("stand(far, 9, 3.2, 1.05, -1)", "WH = 1.6 + K['w'] * .6; stand(far, 9, WH, 1.05, -1)").replace("for path, rows, z0, sgn, cnt in ((P, 15, 2, 1, 190), (Q, 9, 3.2, -1, 60))", "for path, rows, z0, sgn, cnt in ()").replace("(x * q, y * q, 3.24)", "(x * q, y * q, WH + .04)")
BOARD = """
box('board', (0, 92, 14), (26, 1.6, 9), board, 0, .15); [box('leg', (x, 93, 5), (1, 1, 12), steel) for x in (-9, 9)]; box('hood', (0, 91.6, 19), (27, 2.6, .7), dark)
for r in range(2):
    for c in range(10): box('led', (-10 + c * 2.2, 91.1, 16 - r * 3.2), (1.1, .1, 1.5), led)
MIST = []
"""
cut("# 전광판. 글자 대신", "# 조명탑", BOARD)
OUT = r'''
rn = random.Random(len(K['n']) * 7 + int(D5[0] * 3 + D5[2])); night = mat('night', (.1, .11, .13), .5); glassm = mat('win', (.95, .78, .46), glow=2.2); cool = mat('cool', (.55, .68, .8), glow=1.3); stone = mat('stone', (.34, .32, .28), .9); cream = mat('cream', (.72, .68, .58), .8); tile = mat('tile', (.15, .155, .175), .55); wood = mat('wood', (.3, .17, .1), .8); green = mat('green', (.1, .17, .09), .9); far_ = mat('farhill', (.2, .235, .27), 1); redm = mat('redm', (.5, .14, .1), .5); cable = mat('cable', (.62, .64, .66), .4); blossom = mat('blossom', (.85, .84, .8), .9, glow=.08)
flat('town', [(-900, -300), (900, -300), (900, 1500), (-900, 1500)], -.3, town)
def sea_(y0=118): flat('sea', [(-900, y0), (900, y0), (900, 1500), (-900, 1500)], .1, mat('sea2', (.05, .09, .12), .12))
def hill_(x, y, r, h, m=far_, p=1.4):
    v, f = [(x, y, h)], []; [v.append((x + r * k / 10 * math.cos(i * math.pi / 20), y + r * k / 10 * math.sin(i * math.pi / 20), h * (math.cos(k / 10 * math.pi / 2) ** p) * (1 + .1 * math.sin(i * 1.7 + k)) - 1)) for k in range(1, 11) for i in range(40)]
    f += [(0, 1 + i, 1 + (i + 1) % 40) for i in range(40)] + [(1 + k * 40 + i, 41 + k * 40 + i, 41 + k * 40 + (i + 1) % 40, 1 + k * 40 + (i + 1) % 40) for k in range(9) for i in range(40)]; mesh('hill', v, f, m, True)
def tower_(x, y, w, d, h, lit=.5, m=night, g=None):
    box('bd', (x, y, h / 2), (w, d, h), m, 0, .2); g = g or glassm
    for a in range(int(h / 2.6)):
        for c in range(int(w / 1.7)):
            if rn.random() < lit: box('w', (x - w / 2 + 1 + c * 1.7, y - d / 2 - .05, 2 + a * 2.6), (.9, .1, 1.1), g)
def city_(n, y0, y1, h0, h1, lit=.4, gap=0):
    for _ in range(n):
        x = rn.uniform(-120, 120)
        if abs(x) < gap: continue
        tower_(x, rn.uniform(y0, y1), rn.uniform(7, 14), rn.uniform(7, 12), rn.uniform(h0, h1), lit)
def trees_(n, y0=106, y1=124, m=tree, h0=4, h1=8, round_=0):
    for _ in range(n):
        x, y, h = rn.uniform(-120, 120), rn.uniform(y0, y1), rn.uniform(h0, h1)
        if round_: cyl('trunk', (x, y, 0), .3, .25, h * .5, wood, 6); q = cyl('crown', (x, y, h * .35), h * .42, h * .2, h * .55, m, 10)
        else: cyl('tree', (x, y, 0), h * .32, .05, h, m, 9)
def roof_(x, y, w, d, z, m=tile, lift=1.6, rot=0):                      # 한옥 지붕: 처마가 들린다
    N = 12; v, f = [], []
    for j, (yy, zz) in enumerate(((-d / 2, 0), (-d / 4, 1.5), (0, 3.4), (d / 4, 1.5), (d / 2, 0))):
        for i in range(N + 1): t = i / N * 2 - 1; v.append((x + t * (w / 2) * (1 - .1 * (j == 2)), y + yy, z + zz + lift * abs(t) ** 3 * (1 if j in (0, 4) else .55)))
    f = [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(4) for i in range(N)]; mesh('roof', v, f, m, True); box('ridge', (x, y, z + 3.9), (w * .86, .6, .7), m)
def house_(x, y, w=12, h=4.5): box('hs', (x, y, h / 2), (w * .8, 6, h), cream); [box('post', (x - w * .4 + i * w * .8 / 4, y - 3.1, h / 2), (.35, .3, h), wood) for i in range(5)]; [box('door', (x - w * .3 + i * w * .2, y - 3.15, h * .42), (1.5, .1, h * .6), glassm) for i in range(4) if rn.random() < .7]; roof_(x, y, w, 10, h)
def line_(a, b, r=.25, m=cable):
    a, b = Vector(a), Vector(b); o = cyl('ln', a, r, r, (b - a).length, m, 6); o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler()
def sus_(x0, x1, y, z, tx, th, m=cream):                            # 다리
    box('deck', ((x0 + x1) / 2, y, z), (x1 - x0, 3, 1.1), steel); [box('lampd', (x, y - 1.6, z + .9), (.5, .2, .5), glassm) for x in np.arange(x0, x1, 6)]
    for t in tx: [box('pyl', (t + s * 1.2, y, th / 2), (1.2, 1.6, th), m) for s in (1, -1)]; box('pylc', (t, y, th * .86), (3.4, 1.6, 1.2), m)
    pts = [x0] + list(tx) + [x1]
    for a, b in zip(pts, pts[1:]):
        za, zb = (th if a in tx else z + 1), (th if b in tx else z + 1); n = 16; L_ = [(a + (b - a) * i / n, y, za + (zb - za) * i / n - (4 * (i / n) * (1 - i / n)) * (min(za, zb) - z - 2 if a in tx and b in tx else 2)) for i in range(n + 1)]
        for p, q in zip(L_, L_[1:]): line_(p, q, .28)
        for p in L_[1:-1]: line_(p, (p[0], y, z), .1)
def theme(k):
    if k == 'tower': city_(34, 124, 190, 24, 58, .55); [tower_(x, y, 13, 11, h, .65, night, cool) for x, y, h in ((-46, 140, 78), (-14, 150, 96), (30, 138, 84), (58, 150, 70))]
    if k == 'river':
        sea_(120); sus_(-130, 130, 150, 9, (-44, 44), 30, steel); city_(30, 190, 240, 18, 46, .5); box('lt', (38, 210, 62), (15, 15, 124), night, 0, .3); [box('ltw', (38, 202.3, 6 + i * 3.4), (11 - i * .12, .2, .9), cool) for i in range(34)]; cyl('ltt', (38, 210, 124), 6, 1.5, 16, steel, 4)
    if k == 'rail':
        hill_(-30, 220, 95, 46, far_); cyl('ns', (-30, 200, 44), 1.3, .8, 34, cream, 16); cyl('nsd', (-30, 200, 58), 4.2, 3.4, 4, cream, 24); cyl('nsa', (-30, 200, 78), .5, .1, 14, redm, 8); city_(22, 150, 185, 16, 40, .5)
        box('viad', (0, 126, 6), (260, 7, 1.4), conc); [box('vp', (x, 126, 3), (2, 4, 6), conc) for x in range(-120, 121, 20)]
        for i in range(7): box('car', (-52 + i * 15, 125, 9), (14, 3.4, 3.6), cream, 0, .5); [box('cw', (-57 + i * 15 + q * 2.6, 123.2, 9.5), (1.7, .1, 1.3), glassm) for q in range(5)]
    if k == 'gate':
        box('gb', (-28, 136, 7), (46, 12, 14), stone, 0, .3); box('gh', (-28, 129.6, 4.5), (8, .6, 9), night); [box('bt', (-50 + i * 4, 130.5, 15), (2.4, 1, 2), stone) for i in range(12)]; box('gf', (-28, 136, 17.5), (30, 8, 5), wood); roof_(-28, 136, 42, 15, 19.5); box('gf2', (-28, 136, 25), (22, 6, 4), wood); roof_(-28, 136, 32, 12, 27)
        v, f = [], []; N, M_ = 30, 12
        for j in range(M_ + 1):
            for i in range(N + 1): a, b_ = i / N * 2 - 1, j / M_ * math.pi; v.append((44 + a * 40, 142 + 15 * math.cos(b_), (11 + 6 * math.sin(a * 2.4)) * math.sin(b_) * (1 - a * a * .55)))
        mesh('wave', v, [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(M_) for i in range(N)], mat('silver', (.5, .52, .55), .25), True); city_(26, 170, 215, 20, 46, .5)
    if k == 'harbor':
        sea_(116); [(box('cl', (x + s * 7, 150, 16), (1.2, 8, 32), redm), ) for x in (-62, -28, 52) for s in (1, -1)]; [(box('cb', (x, 138, 32), (4, 46, 2), redm), box('ca', (x, 150, 40), (1.2, 1.2, 16), redm), line_((x, 150, 47), (x, 118, 33), .2)) for x in (-62, -28, 52)]
        box('ship', (12, 156, 5), (58, 13, 9), night, 0, .8); [box('ct', (-10 + i * 6.3, 155, 11 + j * 2.8), (5.9, 9, 2.6), rn.choice([redm, cream, cool, stone, steel])) for i in range(8) for j in range(rn.randint(1, 3))]; box('br', (36, 156, 16), (6, 11, 13), cream); cyl('lh', (78, 138, 0), 3, 2, 26, cream, 24); cyl('lhr', (78, 138, 9), 2.75, 2.5, 5, redm, 24); cyl('lhg', (78, 138, 26), 1.6, 1.6, 3, glassm, 16); cyl('lht', (78, 138, 29), 2.3, .1, 2.4, redm, 16); hill_(-120, 420, 170, 34)
    if k == 'castle':
        hill_(0, 230, 150, 30, green, 1); pts = [(-120, 158), (-80, 148), (-40, 142), (0, 140), (40, 142), (80, 148), (120, 158)]
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = 10
            for i in range(n): t = i / n; x, y = x0 + (x1 - x0) * t + 2, y0 + (y1 - y0) * t; box('wl', (x, y, 6), (4.1, 3, 12), stone); box('mr', (x - 1, y - 1, 12.9), (1.9, .9, 1.8), stone)
        box('mg', (0, 138, 8), (30, 9, 16), stone, 0, .3); box('mgh', (0, 133.3, 5), (7, .5, 10), night); box('mgf', (0, 138, 19), (20, 7, 5), wood); roof_(0, 138, 30, 13, 21.5); box('mg2', (0, 138, 27), (15, 5, 4), wood); roof_(0, 138, 22, 10, 29); [(box('pv', (x, 146, 14), (8, 7, 5), wood), roof_(x, 146, 13, 11, 16.5)) for x in (-72, 72)]; trees_(70, 112, 134)
    if k == 'peak': [hill_(x, y, r, h, m, p) for x, y, r, h, m, p in ((-70, 330, 150, 100, far_, 2), (20, 300, 130, 126, far_, 2.2), (95, 340, 140, 88, far_, 1.9), (-120, 230, 90, 44, green, 1.4), (60, 220, 90, 38, green, 1.4))]; trees_(150, 108, 160); city_(8, 130, 150, 6, 14, .6)
    if k == 'science':
        cyl('hb', (-40, 150, 0), 4, 2.2, 52, cream, 20); cyl('hb2', (-40, 150, 40), 9, 9, 3, steel, 32); cyl('hbt', (-40, 150, 52), 1, .1, 20, steel, 8)
        N = 40; arc_ = [(26 + 34 * math.cos(math.pi * i / N), 146, 4 + 30 * math.sin(math.pi * i / N)) for i in range(N + 1)]
        for dy in (-4, 4):
            for p, q in zip(arc_, arc_[1:]): line_((p[0], p[1] + dy, p[2]), (q[0], q[1] + dy, q[2]), .8, cream)
            for p in arc_[3:-3:3]: line_((p[0], p[1] + dy, p[2]), (p[0], p[1] + dy, 5), .12)
        box('exd', (26, 146, 4.5), (100, 9, 1), steel); o = mesh('gl', [(r_ * math.cos(a) * math.cos(b_) + 74, 140 + r_ * math.sin(a) * math.cos(b_), r_ * math.sin(b_) + 3) for r_ in (13,) for b_ in [i * math.pi / 2 / 8 for i in range(9)] for a in [i * 2 * math.pi / 24 for i in range(24)]], [(j * 24 + i, j * 24 + (i + 1) % 24, (j + 1) * 24 + (i + 1) % 24, (j + 1) * 24 + i) for j in range(8) for i in range(24)], cool, True); city_(22, 170, 210, 14, 34, .5); hill_(-90, 420, 200, 60)
    if k == 'ridge':
        hill_(30, 430, 260, 62, far_, .9); hill_(-150, 400, 190, 44, far_, 1); [cyl('js', (30 + rn.uniform(-34, 34), 425, 50 + rn.uniform(-3, 3)), 2.6, 2, rn.uniform(16, 30), cream, 6) for _ in range(30)]; city_(34, 130, 185, 14, 36, .55); trees_(70, 106, 126)
    if k == 'hanok':
        [house_(x + rn.uniform(-2, 2), y, rn.uniform(13, 18), rn.uniform(4.5, 6)) for y in (120, 134, 150, 168) for x in range(-108, 109, 24)]; box('pf', (0, 186, 9), (26, 8, 18), wood); roof_(0, 186, 40, 14, 18, tile, 2.4); hill_(-60, 300, 130, 40, green, 1.2); hill_(80, 320, 150, 34, green, 1.2); trees_(30, 112, 170, green, 6, 10, 1)
    if k == 'sun': hill_(-60, 380, 190, 92, far_, 1.5); hill_(60, 400, 230, 110, far_, 1.6); hill_(150, 360, 130, 70, far_, 1.5); city_(26, 128, 180, 10, 30, .5); cyl('dt', (-46, 168, 0), 3, 1.6, 54, cream, 20); cyl('dtd', (-46, 168, 38), 6, 7.5, 5, cool, 28); cyl('dta', (-46, 168, 54), .8, .1, 18, redm, 8); q = cyl('sun', (70, 620, 92), 30, 30, .5, mat('sunm', (1, .5, .2), glow=5), 48); q.rotation_euler = (math.pi / 2, 0, 0)
    if k == 'bridge': sea_(116); sus_(-170, 170, 172, 14, (-56, 56), 54, cream); sus_(-170, 170, 173, 9, (), 9); [tower_(x, 150, 12, 10, h, .6, night, cool) for x, h in ((74, 74), (90, 88), (106, 66))]; hill_(-110, 330, 90, 44, green); hill_(-20, 520, 120, 30)
    if k == 'whale':
        sea_(124); v, f = [], []; N, M_ = 26, 14
        for i in range(N + 1):
            t = i / N; r_ = 9 * (math.sin(math.pi * min(1, t * 1.02)) ** .55) * (1 - .55 * t); cx = -52 + 62 * t; cz = 13 + 15 * max(0, t - .55) ** 1.6 * 3
            for j in range(M_): a = j * 2 * math.pi / M_; v.append((cx, 140 + r_ * math.cos(a), cz + r_ * .92 * math.sin(a)))
        setm(mesh('wh', v, [(i * M_ + j, i * M_ + (j + 1) % M_, (i + 1) * M_ + (j + 1) % M_, (i + 1) * M_ + j) for i in range(N) for j in range(M_)], [night, cream], True), [1 if 7 <= j <= 13 else 0 for i in range(N) for j in range(M_)]); mesh('fl', [(8, 140, 26), (20, 131, 34), (15, 140, 30), (20, 149, 34)], [(0, 1, 2), (0, 2, 3)], night); box('pd', (-26, 140, 3), (12, 8, 6), stone); [line_((-46, 140, 21), (-46 + a, 140, 31), .3, cool) for a in (-4, 0, 4)]
        for x in (46, 60, 76, 92): cyl('ch', (x, 190, 0), 2.6, 1.8, rn.uniform(34, 52), cream, 16); cyl('chr', (x, 190, 26), 2.35, 2.2, 4, redm, 16)
        [cyl('tk', (x, 168, 0), 8, 8, 11, steel, 32) for x in (40, 62, 84)]; city_(10, 185, 215, 8, 18, .6, 20)
    if k == 'crane':
        sea_(140); [(box('gl', (x0, 165, 24), (2.4, 5, 48), redm), box('gr', (x1, 165, 24), (2.4, 5, 48), redm), box('gt', ((x0 + x1) / 2, 165, 49), (x1 - x0 + 10, 5, 5), cream), box('gh', ((x0 * 2 + x1) / 3, 165, 44), (4, 4, 5), night)) for x0, x1 in ((-70, -14), (22, 82))]
        box('hull', (52, 176, 9), (66, 15, 17), redm, 0, 1.2); [(cyl('wt', (x, y, 0), .9, .5, h, cream, 12), [line_((x, y - 1, h), (x + 15 * math.cos(a), y - 1, h + 15 * math.sin(a)), .35, cream) for a in (.5, 2.6, 4.7)]) for x, y, h in ((-100, 210, 40), (-44, 240, 46), (6, 230, 42))]; trees_(60, 106, 128, green, 4, 8, 1); hill_(-150, 420, 200, 46, green)
    if k == 'pear':
        flat('rv', [(-900, 168), (900, 160), (900, 184), (-900, 196)], .1, mat('river', (.07, .1, .12), .1)); [(cyl('tk', (x + rn.uniform(-1.5, 1.5), y, 0), .35, .3, 2.6, wood, 6), cyl('cr', (x, y, 2), 3.1, 1.6, 2.6, blossom, 10)) for y in range(108, 164, 9) for x in range(-117, 118, 9)]; [house_(x, 206, 15, 5) for x in (-60, -36, 50)]; [hill_(x, y, r, h, green, 1) for x, y, r, h in ((-90, 380, 190, 36), (70, 400, 220, 44))]
    if k == 'islands':
        sea_(116); [hill_(x, y, r, h, m, p) for x, y, r, h, m, p in ((-80, 260, 46, 24, green, 1.2), (-24, 330, 54, 20, green, 1.2), (40, 300, 40, 18, green, 1.2), (96, 250, 44, 28, green, 1.2), (0, 520, 120, 24, far_, 1))]; hill_(-104, 176, 46, 54, stone, 2.4); line_((-96, 176, 50), (96, 210, 30), .22); [box('cc', (-60 + i * 38, 182 + i * 7, 41 - i * 4), (4, 3, 3.6), redm, 0, .5) for i in range(4)]; box('cp', (96, 210, 15), (1.6, 1.6, 30), steel)
        [(box('bt', (x, y, 1), (9, 3, 2), cream, .2), line_((x, y, 2), (x, y, 11), .2)) for x, y in ((-20, 138), (16, 150), (52, 134))]; q = cyl('sun', (14, 760, 34), 34, 34, .5, mat('sunm', (1, .42, .16), glow=7), 48); q.rotation_euler = (math.pi / 2, 0, 0)
theme(K['look'])
if rain: [bpy.data.objects.remove(o) for o in [o for o in sc.objects if o.name.startswith('sun')]]
if K['dome']:                                                       # 지붕: 살과 반투명 천, 외야 쪽은 유리라 도시가 보인다
    for o in [o for o in sc.objects if o.name.startswith(('tower', 'rig', 'frame', 'bulb', 'flood'))]: bpy.data.objects.remove(o)
    skin = mat('dome', (.5, .5, .48), .7, glow=.035); rib = mat('rib', (.62, .63, .64), .4); CX, CY, RX, RY, HT = 0, 14, 118, 112, 66
    P_ = lambda a, b: (CX + RX * math.sin(a) * math.cos(b), CY + RY * math.cos(a) * math.cos(b), 9 + HT * math.sin(b))
    A = [math.radians(-100 + i * 10) for i in range(21)]; Bn = [math.radians(8 * i) for i in range(12)]
    for a in A: [line_(P_(a, p), P_(a, q), .6, rib) for p, q in zip(Bn, Bn[1:])]
    for b_ in Bn[::2]: [line_(P_(p, b_), P_(q, b_), .38, rib) for p, q in zip(A, A[1:])]
    g0 = 4; v = [P_(a, b_) for b_ in Bn[g0:] for a in A]; n_ = len(A); mesh('skin', v, [(j * n_ + i, j * n_ + i + 1, (j + 1) * n_ + i + 1, (j + 1) * n_ + i) for j in range(len(Bn) - g0 - 1) for i in range(n_ - 1)], skin)
    for a in range(-80, 81, 20):
        p = P_(math.radians(a), math.radians(40)); e_ = box('lt', (p[0] * .95, p[1] * .95, p[2] - 2), (9, 1, 2.2), lamp, -math.radians(a)); l = bpy.data.lights.new('fl', 'SPOT'); l.energy = 60000; l.spot_size = 1.7; l.spot_blend = .8; l.shadow_soft_size = 3; l.color = (1, .95, .87); o = bpy.data.objects.new('fl', l); sc.collection.objects.link(o); o.location = (p[0] * .9, p[1] * .9, p[2] - 3); o.rotation_euler = (Vector((0, 24, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler()
'''
cut("# 바깥: 바다, 언덕, 등대", "if rain:                                                        # 관중석의 우산", OUT)
SKY = {'sun': ((.95, .42, .16), (.34, .17, .14), (.05, .05, .08)), 'islands': ((1, .46, .2), (.42, .2, .2), (.06, .05, .1)), 'pear': ((.62, .5, .42), (.2, .22, .28), (.05, .06, .09)), 'bridge': ((.3, .36, .46), (.1, .13, .2), (.03, .035, .06)), 'hanok': ((.66, .42, .28), (.24, .17, .18), (.045, .045, .07)), 'peak': ((.4, .46, .52), (.16, .2, .26), (.04, .05, .07)), 'whale': ((.36, .44, .5), (.12, .17, .22), (.03, .04, .06))}.get(K['look'])
if SKY: src = src.replace("[(.0, (.45, .4, .31)), (.12, (.15, .15, .15)), (.5, (.035, .038, .043))]", repr([(.0, SKY[0]), (.12, SKY[1]), (.5, SKY[2])]))
src = src.replace('110000 if rain', '60000 if rain').replace('l.energy = 0.3 if rain else .5', 'l.energy = .9 if rain else 2.2')
src = src.replace("co.location = (0, -74, 82)", "co.location = (0, -86, 62)").replace("(Vector((0, 32, 0)) - co.location)", "(Vector((0, 40, 4)) - co.location)").replace("o.location = (0, -74", "o.location = (0, -74")
i = src.index("if __name__ == '__main__':"); src = src[:i].replace("here + '/spots.json'", "here + '/spots-city.json'")
src += '''
from PIL import Image
import subprocess
tag = here + '/../parks/' + K['look'] + '-' + season + '.webp'; raw = '/tmp/raw-' + K['look'] + season + '.png'; x.image_settings.file_format = 'PNG'; x.filepath = raw; bpy.ops.render.render(write_still=True); os.makedirs(here + '/../parks', exist_ok=True)
im = post(Image.open(raw), co, 0); im.save(tag if W > 700 else '/tmp/t-' + K['look'] + '-' + season + '.webp', quality=78, method=6)
'''
exec(compile(src, here + '/park.py', 'exec'), {'__file__': here + '/park.py', '__name__': 'city', 'K': K})
