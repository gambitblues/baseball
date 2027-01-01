# 야구장 모델과 렌더. python3 art/park.py clear|game|rain 가로픽셀 [샘플]
# clear 빈 구장(겨울) · game 관중이 찬 밤 경기 · rain 비 오는 날
# 원본은 art/park-<때>.blend, 그림은 park-<때>.webp, 선수 자리는 art/spots.json. 경기 장면은 art/play.py가 이 파일을 불러 쓴다
import bpy, sys, math, random, json, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import numpy as np
season, W, S = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 64
rain, crowd, here = season == 'rain', season != 'clear', os.path.dirname(os.path.abspath(__file__))
random.seed(7); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene

def mat(name, rgb, rough=.8, wet=0, glow=0, stripes=None, grain=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; n = t.nodes; b = n['Principled BSDF']
    b.inputs['Roughness'].default_value = rough; c = (*rgb, 1); b.inputs['Base Color'].default_value = c
    if glow: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = glow
    src = None
    if stripes:
        co = n.new('ShaderNodeTexCoord'); w = n.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = .055; w.bands_direction = 'DIAGONAL'; w.wave_profile = 'SIN'
        r = n.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'LINEAR'; r.color_ramp.elements[0].position = .44; r.color_ramp.elements[1].position = .56
        r.color_ramp.elements[0].color = c; r.color_ramp.elements[1].color = (*stripes, 1)
        t.links.new(co.outputs['Object'], w.inputs['Vector']); t.links.new(w.outputs['Fac'], r.inputs['Fac']); src = r.outputs['Color']; t.links.new(src, b.inputs['Base Color'])
    if rain and wet:                                                # 젖은 면과 물웅덩이
        b.inputs['Roughness'].default_value = rough * .45; co = n.new('ShaderNodeTexCoord'); z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = .16; z.inputs['Detail'].default_value = 3
        L = t.links.new; L(co.outputs['Object'], z.inputs['Vector']); r = n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .67 - .09 * wet; r.color_ramp.elements[1].position = .76 - .09 * wet
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (*[q * .6 for q in rgb], 1); mx.inputs[7].default_value = (*[q * .22 + w for q, w in zip(rgb, (.04, .055, .065))], 1)
        if src: L(src, mx.inputs[6])
        L(z.outputs['Fac'], r.inputs['Fac']); L(r.outputs['Color'], mx.inputs[0]); L(mx.outputs[2], b.inputs['Base Color'])
        ro = n.new('ShaderNodeMapRange'); ro.inputs['To Min'].default_value = rough * .45; ro.inputs['To Max'].default_value = .03; L(r.outputs['Color'], ro.inputs['Value']); L(ro.outputs[0], b.inputs['Roughness'])
    if grain:
        L = t.links.new; co = n.new('ShaderNodeTexCoord'); big = n.new('ShaderNodeTexNoise'); big.inputs['Scale'].default_value = .09; fine = n.new('ShaderNodeTexNoise'); fine.inputs['Scale'].default_value = grain; fine.inputs['Detail'].default_value = 6
        for q in (big, fine): L(co.outputs['Object'], q.inputs['Vector'])
        ad = n.new('ShaderNodeMath'); ad.operation = 'ADD'; L(big.outputs['Fac'], ad.inputs[0]); L(fine.outputs['Fac'], ad.inputs[1])
        mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .6; mr.inputs['From Max'].default_value = 1.4; mr.inputs['To Min'].default_value = .62; mr.inputs['To Max'].default_value = 1.38; L(ad.outputs[0], mr.inputs['Value'])
        mu = n.new('ShaderNodeVectorMath'); mu.operation = 'MULTIPLY'; old = b.inputs['Base Color'].links
        if old: L(old[0].from_socket, mu.inputs[0])
        else: mu.inputs[0].default_value = rgb
        L(mr.outputs[0], mu.inputs[1]); L(mu.outputs[0], b.inputs['Base Color'])
        if not rain: b.inputs['Specular IOR Level'].default_value = .1
        bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35 if not rain else .12; bu.inputs['Distance'].default_value = .08; L(fine.outputs['Fac'], bu.inputs['Height']); L(bu.outputs[0], b.inputs['Normal'])
    return m
grass = mat('grass', (.085, .17, .062), wet=.25, stripes=(.125, .235, .09), grain=5); clay = mat('clay', (.36, .19, .1), wet=1, grain=3)
white = mat('white', (.9, .9, .88), .6); wall = mat('wall', (.07, .072, .075), .2 if rain else .5); conc = mat('concrete', (.3, .31, .31), .3 if rain else .8)
red = mat('seat', (.62, .53, .36), .2 if rain else .45); pale = mat('seat2', (.1, .102, .105), .2 if rain else .45); steel = mat('steel', (.35, .38, .4), .4); yellow = mat('pole', (.72, .64, .47), .4)
lamp = mat('lamp', (1, .9, .7), glow=30); board = mat('board', (.01, .015, .015), .3); led = mat('led', (1, .62, .2), glow=5); dark = mat('roof', (.06, .062, .065), .15 if rain else .5); sea = mat('sea', (.1, .103, .108), .3); hill = mat('hill', (.1, .105, .108))
town = mat('town', (.085, .088, .09), wet=.5); tree = mat('tree', (.03, .05, .038))

def mesh(name, v, f, m, smooth=False):
    d = bpy.data.meshes.new(name); d.from_pydata(v, [], f); d.update(); o = bpy.data.objects.new(name, d); sc.collection.objects.link(o)
    for x in (m if isinstance(m, list) else [m]): d.materials.append(x)
    if smooth: d.polygons.foreach_set('use_smooth', [True] * len(d.polygons))
    return o
def flat(name, pts, z, m): return mesh(name, [(x, y, z) for x, y in pts], [tuple(range(len(pts)))], m)
def box(name, c, s, m, rz=0, bevel=0):
    x, y, z = [a / 2 for a in s]; v = [(a * x, b * y, e * z) for a in (-1, 1) for b in (-1, 1) for e in (-1, 1)]
    o = mesh(name, v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m); o.location = c; o.rotation_euler.z = rz
    if bevel: q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = 2
    return o
def cyl(name, c, r1, r2, h, m, n=32):
    v = [(r * math.cos(a), r * math.sin(a), z) for r, z in ((r1, 0), (r2, h)) for a in [i * 2 * math.pi / n for i in range(n)]]
    o = mesh(name, v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n, 2 * n))], m); o.location = c; return o
def disc(cx, cy, r, n=64, a=0, b=2 * math.pi): return [(cx + r * math.cos(a + (b - a) * i / n), cy + r * math.sin(a + (b - a) * i / n)) for i in range(n + (b - a < 6.28))]

# 그라운드. 외야는 실제보다 짧게 잡아 휴대폰에서도 내야가 크게 보이게 한다
R = lambda t: 62 + 12 * math.cos(2 * t)                         # t: 가운데에서 벌어진 각
arc = [(R(t) * math.sin(t), R(t) * math.cos(t)) for t in [math.radians(-46 + 92 * i / 80) for i in range(81)]]
def smooth(p, n=14):
    out = []
    for i in range(len(p) - 1):
        a, b, c, d = [Vector(p[max(0, min(len(p) - 1, k))]) for k in (i - 1, i, i + 1, i + 2)]
        for j in range(n): t = j / n; out.append(tuple(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [p[-1]]
side = smooth([arc[0], (-44, 30), (-34, 11), (-20, -6), (-9, -14), (0, -16), (9, -14), (20, -6), (34, 11), (44, 30), arc[-1]])
flat('grass', arc[::-1] + side, 0, grass)
warn = [(x * .94, y * .94) for x, y in arc]; mesh('track', [(x, y, .02) for x, y in arc + warn], [(i, i + 1, 82 + i, 81 + i) for i in range(80)], clay)
dirt = [(29 * math.sin(a), 18.4 + 29 * math.cos(a)) for a in [math.radians(-98 + 196 * i / 90) for i in range(91)]] + [(3.4, .6), (-3.4, .6)]
mesh('infield', [(0, 20, .03)] + [(x, y, .03) for x, y in dirt], [(0, 2 + i if i < len(dirt) - 1 else 1, 1 + i) for i in range(len(dirt))], clay)
flat('home', disc(0, 0, 4.6), .035, clay); b = 19.4; flat('inner', [(0, 4), (b - 3.2, b), (0, 2 * b - 4), (-b + 3.2, b)], .05, grass); flat('homecut', disc(0, 0, 4.6), .06, clay)
o = cyl('mound', (0, 18.4, .05), 2.9, 1.2, .35, clay, 48)
for x, y in ((b, b), (0, 2 * b), (-b, b)): box('base', (x, y, .16), (1.1, 1.1, .22), white, math.pi / 4, .05)
flat('plate', [(-.6, .6), (.6, .6), (.6, 0), (0, -.6), (-.6, 0)], .09, white); box('rubber', (0, 18.4, .45), (1.1, .3, .1), white)
for s in (1, -1):
    d = 61.5 / math.sqrt(2); flat('line', [(.6 * s, .5), (.6 * s + .28, .5), (d + .14, d) if s > 0 else (-d + .14, d), (d - .14, d) if s > 0 else (-d - .14, d)], .075, white)
    flat('box', [(s * 1, -1.6), (s * 2.5, -1.6), (s * 2.5, 1.8), (s * 1, 1.8)], .065, white); flat('boxin', [(s * 1.15, -1.45), (s * 2.35, -1.45), (s * 2.35, 1.65), (s * 1.15, 1.65)], .07, clay)
    box('bullpen', (s * 31, 14, .05), (4, 13, .1), clay, s * -.55); box('dugout', (s * 17, -5.5, 1.1), (11, 2.6, 2.2), dark, s * .72, .1); cyl('foulpole', (s * 44.6, 43.5, 0), .22, .22, 13, yellow, 12)

# 담장과 관중석: 길을 따라 계단과 의자를 놓는다
def along(path, step):
    out, rest = [], 0
    for a, c in zip(path, path[1:]):
        a, c = Vector(a), Vector(c); l = (c - a).length; d = (c - a) / l if l else Vector((1, 0)); q = rest
        while q < l: out.append((a + d * q, d)); q += step
        rest = q - l
    return out
cloth = [(.72, .64, .47), (.82, .82, .8), (.09, .092, .095), (.3, .31, .32), (.5, .42, .28), (.16, .17, .19), (.62, .63, .64), (.34, .24, .16)]
people, SPOTS = [mat('cloth%d' % i, c, .8) for i, c in enumerate(cloth)] + [mat('skin', (.58, .36, .24), .6), mat('hair', (.03, .025, .022), .7)], []
B = np.array([(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]) / 2
BF = np.array([(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
def fans(name, cheer=.12, hop=0, phase=0):                        # 사람 하나는 상자 몇 개. 수천 명이라 가볍게
    rr = random.Random(3); V, F, M = [], [], []
    for (x, y, z, dx, dy) in SPOTS:
        if rr.random() > .84: rr.random(); continue
        col, h, ph, up = rr.randrange(8), rr.uniform(.9, 1.08), rr.random(), rr.random() < cheer; z = z + hop * max(0, math.sin(2 * math.pi * (phase + ph)))
        lift = up or (hop and rr.random() < .7); sway = rr.uniform(-.12, .12); off = rr.uniform(-.24, .24); x, y = x + dx * off, y + dy * off; R2 = np.array([[dx, -dy, 0], [dy, dx, 0], [0, 0, 1]])
        parts = [((0, 0, .72 * h), (.48, .3, .72), col), ((sway * .4, .02, 1.25 * h), (.25, .26, .3), 8), ((sway * .4, .05, 1.38 * h), (.28, .29, .14), 9 if ph < .6 else col), ((0, -.28, .42), (.44, .5, .2), 5)]
        if lift: parts += [((.3, 0, 1.35 * h), (.11, .11, .6), col), ((-.3, 0, 1.35 * h), (.11, .11, .6), col)]
        for c, sz, m in parts: F.append(BF + 8 * len(V)); V.append((B * sz + c) @ R2.T + (x, y, z)); M += [m] * 6
    return setm(mesh(name, np.concatenate(V).tolist(), np.concatenate(F).tolist(), people), M)
def setm(o, M): o.data.polygons.foreach_set('material_index', M); o.data.update(); return o
def stand(path, rows, z0, gap, out):
    P = along(path, 1.0); N = len(P); v, f = [], []
    nrm = [Vector((d.y, -d.x)) * out for _, d in P]
    for i, (p, d) in enumerate(P):
        v += [(*p, 0), (*p, z0)]
        for r in range(rows): a = p + nrm[i] * (r * gap); c = p + nrm[i] * ((r + 1) * gap); v += [(*a, z0 + r * .62), (*c, z0 + r * .62)]
        e = p + nrm[i] * (rows * gap); v += [(*e, 0)]
    k = 2 + rows * 2 + 1
    f = [(i * k + j, i * k + j + 1, (i + 1) * k + j + 1, (i + 1) * k + j) for i in range(N - 1) for j in range(k - 1)]
    o = mesh('stand', v, f, [conc, wall]); [setattr(q, 'material_index', 1) for n, q in enumerate(o.data.polygons) if n % (k - 1) == 0]
    sv, sf, sm = [], [], []
    for r in range(rows):
        for i, (p, d) in enumerate(P):
            if i % 13 in (0,): continue                          # 통로
            c = p + nrm[i] * (r * gap + gap * .55); z = z0 + r * .62; n = nrm[i]; SPOTS.append((*(c + n * .05), z + .05, n.y, -n.x))
            for (w, t, h, off, zz) in ((.8, .55, .12, 0, .38), (.8, .12, .6, .3, .68)):
                q = len(sv); m = c + n * off
                sv += [(*(m + d * (a * w / 2) + n * (e * t / 2)), z + zz + g * h / 2) for a in (-1, 1) for e in (-1, 1) for g in (-1, 1)]
                sf += [tuple(q + x for x in y) for y in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]; sm += [1 if (i // 13) % 4 == 2 else 0] * 6
    o = mesh('seats', sv, sf, [red, pale]); o.data.polygons.foreach_set('material_index', sm)
far = [(R(t) * 1.0 * math.sin(t), R(t) * math.cos(t)) for t in [math.radians(a) for a in range(-46, 47, 2)]]
stand(far, 9, 3.2, 1.05, -1); stand(side, 15, 2.0, 1.05, 1)
if crowd: CROWD = fans('crowd')
# 담장 위 노란 선
mesh('cap', [(x * q, y * q, 3.24) for q in (.997, 1.006) for x, y in arc], [(i, i + 1, 82 + i, 81 + i) for i in range(80)], yellow)

# 전광판. 글자 대신 켜진 칸으로
box('board', (0, 91, 15), (30, 1.6, 12), board, 0, .15); [box('leg', (x, 92, 5), (1, 1, 12), steel) for x in (-11, 11)]; box('hood', (0, 90.6, 21.4), (31, 2.6, .7), dark)
for r in range(2):
    for c in range(12):
        box('led', (-12.2 + c * 2.2, 90.1, 17.6 - r * 3.4), (1.1, .1, 1.7), led)
# 폭포. 전광판 양옆에서 두 단으로 떨어진다
water = mat('water', (.75, .8, .82), .08); q = water.node_tree; nn = q.nodes; L = q.links.new
co_ = nn.new('ShaderNodeTexCoord'); WATER = nn.new('ShaderNodeMapping'); WATER.inputs['Scale'].default_value = (2.6, 1, .16); ns = nn.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.6; ns.inputs['Detail'].default_value = 5
L(co_.outputs['Object'], WATER.inputs['Vector']); L(WATER.outputs[0], ns.inputs['Vector']); rp = nn.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .4; rp.color_ramp.elements[1].position = .62; rp.color_ramp.elements[0].color = (.1, .13, .14, 1); rp.color_ramp.elements[1].color = (.95, .97, .97, 1)
L(ns.outputs['Fac'], rp.inputs[0]); bb = nn['Principled BSDF']; L(rp.outputs[0], bb.inputs['Base Color']); L(rp.outputs[0], bb.inputs['Emission Color']); bb.inputs['Emission Strength'].default_value = .55
rock = mat('rock', (.16, .165, .17), .9, grain=.8); pool = mat('pool', (.05, .07, .075), .05)
for s in (1, -1):
    for (x0, x1, top, low, y) in ((18, 33, 17.5, 13, 90), (16.5, 34.5, 12.6, 8.4, 87)):
        box('ledge', (s * (x0 + x1) / 2, y + 2.2, top / 2), (x1 - x0 + 1.6, 3.6, top), rock, 0, .25); box('lip', (s * (x0 + x1) / 2, y + .3, top + .05), (x1 - x0, 1, .12), pool)
        N = 24; v = [(s * (x0 + (x1 - x0) * i / N), y - .35 - .9 * (j / 6) ** 2, top + .1 - (top - low) * j / 6) for j in range(7) for i in range(N + 1)]
        mesh('fall', v, [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(6) for i in range(N)], water, True)
    l = bpy.data.lights.new('pool', 'AREA'); l.energy = 2600; l.size = 12; l.color = (.95, .97, 1); o = bpy.data.objects.new('pool', l); sc.collection.objects.link(o); o.location = (s * 25.5, 80, 15); o.rotation_euler = (Vector((s * 25.5, 90, 12)) - o.location).to_track_quat('-Z', 'Y').to_euler()
MIST = [(s * (17 + k * 4.2), 85, z) for s in (1, -1) for k in range(5) for z in (8.6, 13.2)]
# 조명탑
for x, y in ((-41, 84), (41, 84), (-66, -26), (66, -26)):
    cyl('tower', (x, y, 0), 1.1, .6, 31, steel, 16); a = math.atan2(-x, 25 - y) * -1
    e = bpy.data.objects.new('rig', None); sc.collection.objects.link(e); e.location = (x, y, 33); e.rotation_euler = (Vector((0, 24, 0)) - Vector((x, y, 33))).to_track_quat('-Z', 'Y').to_euler()
    fr = box('frame', (0, 0, .5), (13, 7, .6), steel); fr.parent = e
    for i in range(5):
        for j in range(3): q = cyl('bulb', (-5 + i * 2.5, -2.2 + j * 2.2, .2), .85, .85, -.3, lamp, 16); q.parent = e
    l = bpy.data.lights.new('flood', 'SPOT'); l.energy = 110000 if rain else 150000; l.spot_size = 1.5; l.spot_blend = .7; l.shadow_soft_size = 2.5; l.color = (1, .93, .82); lo = bpy.data.objects.new('flood', l); sc.collection.objects.link(lo); lo.parent = e; lo.location = (0, 0, -1)
# 바깥: 바다, 언덕, 등대
flat('sea', [(-900, 105), (900, 105), (900, 1500), (-900, 1500)], -3, sea); flat('town', [(-900, -300), (900, -300), (900, 112), (-900, 112)], -.3, town)
for _ in range(420):
    x, y = random.uniform(-150, 150), random.uniform(-110, 108); h = random.uniform(3.5, 7)
    if y < 84 and math.hypot(x / 74, (y - 20) / 72) < 1: continue
    if y > 78 and abs(x) < 22: continue
    cyl('tree', (x, y, -.3), h * .32, .05, h, tree, 9)
for x, y, r, h in ((-330, 620, 210, 46), (-120, 760, 190, 30), (300, 680, 260, 52), (560, 600, 200, 40)):
    v, f = [(x, y, h)], []; [v.append((x + r * k / 8 * math.cos(i * math.pi / 16), y + r * k / 8 * math.sin(i * math.pi / 16), h * math.cos(k / 8 * math.pi / 2) ** 1.4 * (1 + .12 * math.sin(i * 1.7 + k)) - 3)) for k in range(1, 9) for i in range(32)]
    f += [(0, 1 + i, 1 + (i + 1) % 32) for i in range(32)] + [(1 + k * 32 + i, 33 + k * 32 + i, 33 + k * 32 + (i + 1) % 32, 1 + k * 32 + (i + 1) % 32) for k in range(7) for i in range(32)]; mesh('hill', v, f, hill, True)
lx, ly = 30, 150; [cyl('tower%d' % i, (lx, ly, -2 + i * 8), 4.6 - i * .5, 4.1 - i * .5, 8, mat('lh%d' % i, (.09, .092, .095) if i % 2 else (.85, .85, .82), .5), 48) for i in range(5)]
cyl('deck', (lx, ly, 38), 3.6, 3.6, .8, steel); cyl('glass', (lx, ly, 38.8), 1.9, 1.9, 3.4, mat('beacon', (1, .8, .45), glow=40)); cyl('top', (lx, ly, 42.2), 2.7, .1, 2.6, mat('lhtop', (.09, .092, .095), .5))
if rain:                                                        # 관중석의 우산
    cols = [mat('umb%d' % i, c, .25) for i, c in enumerate([(.72, .64, .47), (.9, .9, .88), (.09, .092, .095), (.3, .31, .32), (.55, .44, .26)])]
    P = along(side, 1.0); Q = along(far, 1.0)
    for path, rows, z0, sgn, cnt in ((P, 15, 2, 1, 190), (Q, 9, 3.2, -1, 60)):
        for _ in range(cnt):
            p, d = random.choice(path[3:-3]); r = random.randrange(rows); nn = Vector((d.y, -d.x)) * sgn; c = p + nn * (r * 1.05 + .5); cyl('umb', (*c, z0 + r * .62 + 1.1), 1.0, .05, .55, random.choice(cols), 8)
# 하늘
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; n = t.nodes; co = n.new('ShaderNodeTexCoord'); sp = n.new('ShaderNodeSeparateXYZ'); r = n.new('ShaderNodeValToRGB')
c = [(.0, (.2, .2, .2)), (.12, (.09, .093, .097)), (.5, (.03, .032, .035))] if rain else [(.0, (.45, .4, .31)), (.12, (.15, .15, .15)), (.5, (.035, .038, .043))]
e = r.color_ramp.elements; e[0].position, e[0].color = c[0][0], (*c[0][1], 1); e[1].position, e[1].color = c[2][0], (*c[2][1], 1); q = e.new(c[1][0]); q.color = (*c[1][1], 1)
L = t.links.new; L(co.outputs['Generated'], sp.inputs[0]); L(sp.outputs['Z'], r.inputs[0]); L(r.outputs[0], n['Background'].inputs[0]); n['Background'].inputs[1].default_value = 2
l = bpy.data.lights.new('moon', 'SUN'); l.energy = 0.3 if rain else .5; l.angle = .05; l.color = (.7, .82, 1); o = bpy.data.objects.new('moon', l); sc.collection.objects.link(o); o.rotation_euler = (math.radians(48), 0, math.radians(-38))
# 카메라
cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; co.location = (0, -74, 82); co.rotation_euler = (Vector((0, 32, 0)) - co.location).to_track_quat('-Z', 'Y').to_euler(); cam.sensor_fit = 'HORIZONTAL'; cam.angle = math.radians(47); cam.clip_end = 3000
x = sc.render; x.resolution_x, x.resolution_y = W, int(W * 1.3); x.engine = 'CYCLES'; sc.cycles.samples = S; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; x.image_settings.file_format = 'WEBP'; x.image_settings.quality = 84; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .1 if rain else 0
bpy.context.view_layer.update()
at = dict(so=(0, 57), dh=(-15, 35), jh=(0, 18.4), dg=(0, -3), mj=(-31, 14), mg=(31, 14))
json.dump({k: [round((v := world_to_camera_view(sc, co, Vector((*p, 1)))).x * 100, 1), round((1 - v.y) * 100, 1)] for k, p in at.items()}, open(here + '/spots.json', 'w'))
def post(img, cam_, mist=1, seed=0, bloom=.5):                     # 후처리: 물안개, 빛 번짐, 가장자리 어둡게, 필름 입자
    from PIL import Image, ImageFilter
    a = np.asarray(img.convert('RGB')).astype(np.float32) / 255; h_, w_ = a.shape[:2]; rr = np.random.RandomState(seed)
    if mist:
        lay = np.zeros((h_, w_), np.float32); yy, xx = np.mgrid[0:h_, 0:w_]
        for p in MIST:
            v = world_to_camera_view(sc, cam_, Vector(p))
            if v.z <= 0: continue
            k = w_ / (2 * v.z * math.tan(cam_.data.angle / 2)); cx, cy = v.x * w_ + rr.uniform(-1, 1) * k, (1 - v.y) * h_ + rr.uniform(-.5, .5) * k
            lay += .2 * np.exp(-((xx - cx) / (3.4 * k)) ** 2 - ((yy - cy) / (1.7 * k)) ** 2)
        a = 1 - (1 - a) * (1 - np.clip(lay, 0, .5)[..., None] * np.array([.93, .95, .96]))
    lum = a.max(2, keepdims=True); hi = Image.fromarray((np.clip((lum - .82) / .18, 0, 1) * a * 255).astype(np.uint8))
    for rad, amt in ((w_ / 150, .5), (w_ / 40, .45)): a = 1 - (1 - a) * (1 - np.asarray(hi.filter(ImageFilter.GaussianBlur(rad))).astype(np.float32) / 255 * amt * bloom * 2)
    yy, xx = np.mgrid[-1:1:h_ * 1j, -1:1:w_ * 1j]; a *= (1 - .2 * np.clip(xx ** 2 * .6 + yy ** 2 * .6 - .25, 0, 1))[..., None]
    a += rr.normal(0, .008, (h_, w_, 1)); return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
if __name__ == '__main__':
    from PIL import Image
    out = f'{here}/../park-{season}.webp' if W > 700 else f'/tmp/park-{season}-test.webp'
    if W > 700: bpy.ops.wm.save_as_mainfile(filepath=f'{here}/park-{season}.blend', compress=True)
    x.image_settings.file_format = 'PNG'; x.filepath = f'/tmp/raw-{season}.png'; bpy.ops.render.render(write_still=True)
    post(Image.open(x.filepath), co).save(out, quality=82, method=6); print(open(here + '/spots.json').read())
