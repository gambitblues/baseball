# 야구 플레이 영상. python3 art/play.py <장면> [샘플] [한 장만 볼 시각]
# 장면 = 종류-수비팀: k 삼진 · hr 홈런 · out 유격수 땅볼 · err 송구 실책 · steal 도루 저지 · safe 도루 성공 · dp 4-6-3 병살타 · block 만루 블로킹,  h 우리 수비(흰 유니폼) · a 상대 수비
# 배경은 관중이 움직이는 네 장을 한 번만 그리고, 선수와 공이 있는 곳만 장면마다 다시 그린다
import sys, os, math, random, subprocess, shutil
clip, SAMP, ONE = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 20, [float(q) for q in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
sys.argv = ['park', 'game', '736', str(SAMP)]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from park import *
from PIL import Image, ImageDraw, ImageFilter, ImageChops
kind, side_ = clip.split('-'); FPS, TMP = 20, '/tmp/play-' + clip; shutil.rmtree(TMP, ignore_errors=True); os.makedirs(TMP)
W_, H_ = 736, 544
# 중계처럼 카메라를 바꾼다: (시작 시각, 위치, 보는 곳, 화각, 조리개)
HOME = (0, (2.9, -11.5, 5.2), (.2, 24, 1.2), 50, 1.1)
SHOTS = dict(k=[HOME, (1.95, (3.6, 7.5, 2.6), (0, 18.4, 1.9), 30, .35)], hr=[HOME, (1.85, (-2, 26, 3.5), (-11, 82, 11), 44, 3)],
    out=[HOME, (1.7, (-4.5, 21, 3.6), (-12, 35, 1), 46, .6), (2.95, (9, 9.5, 3.4), (19, 21.5, 1.5), 48, .6)], err=[HOME, (1.7, (-4.5, 21, 3.6), (-12, 35, 1), 46, .6), (2.95, (9, 9.5, 3.4), (19.5, 20.5, 1.5), 54, .6)],
    dp=[HOME, (1.7, (1.5, 24, 3.4), (2.6, 37.4, 1), 44, .6), (3.15, (9, 9.5, 3.4), (19, 21.5, 1.5), 48, .6)], block=[HOME, (1.15, (5.2, 6.4, 2.5), (-.3, -1, .9), 36, .5)],
    steal=[HOME, (2.0, (6.5, 26, 3.2), (.6, 38.6, 1), 42, .6)], safe=[HOME, (2.0, (6.5, 26, 3.2), (.6, 38.6, 1), 42, .6)])[kind]
def aim(sh):
    _, a, b_, fov, f = sh; co.location = a; co.rotation_euler = (Vector(b_) - Vector(a)).to_track_quat('-Z', 'Y').to_euler(); cam.angle = math.radians(fov); cam.dof.use_dof = True; cam.dof.focus_distance = (Vector(b_) - Vector(a)).length if sh is not HOME else 17; cam.dof.aperture_fstop = f; bpy.context.view_layer.update()
def which(t): return max(i for i, q in enumerate(SHOTS) if t >= q[0])
aim(HOME)
x.resolution_x, x.resolution_y = W_, H_; x.image_settings.file_format = 'PNG'; x.use_persistent_data = True; sc.view_settings.exposure = .2; w.node_tree.nodes['Background'].inputs[1].default_value = .55

# 카메라 앞 잔디는 잎을 한 올씩
rs = np.random.RandomState(5); n_ = 150000; px, py = rs.uniform(-15, 15, n_), rs.uniform(-13, 17, n_) ; keep = (np.hypot(px, py) > 4.7) & ~((np.abs(py - np.abs(px)) < 4.1) & (py > 0) & (py < 30)) & ((np.abs(px) * .9 < py + 14)) & ~((py > np.abs(px) * .545 - 1.7) & (py < np.abs(px)) & (py > -1))
px, py = px[keep], py[keep]; n_ = len(px); an, hh = rs.uniform(0, 6.3, n_), rs.uniform(.05, .13, n_); dx, dy = np.cos(an) * .014, np.sin(an) * .014; lx_, ly_ = rs.normal(0, .035, n_), rs.normal(0, .035, n_)
V = np.stack([np.stack([px - dx, py - dy, np.full(n_, .03)], 1), np.stack([px + dx, py + dy, np.full(n_, .03)], 1), np.stack([px + lx_, py + ly_, hh], 1)], 1).reshape(-1, 3)
d = bpy.data.meshes.new('blades'); d.from_pydata(V.tolist(), [], np.arange(n_ * 3).reshape(-1, 3).tolist()); d.materials.append(grass); sc.collection.objects.link(bpy.data.objects.new('blades', d))

# 사람
cream, gray = (.8, .78, .72), (.13, .133, .138)
def kit(name, home): c = cream if home else gray; return dict(top=mat(name + 't', c, .8), leg=mat(name + 'l', (.84, .83, .8) if home else (.36, .365, .37), .8), cap=mat(name + 'c', gray if home else (.72, .64, .47), .6))
FLD, BAT = kit('f', side_ == 'h'), kit('b', side_ != 'h')
skin, shoe, wood, hide, gear = mat('sk', (.55, .33, .21), .55), mat('shoe', (.02, .02, .022), .5), mat('wood', (.62, .4, .2), .35), mat('mitt', (.3, .13, .05), .7), mat('gear', (.06, .062, .066), .4)
def ball_mesh(r, name='ball'):                                     # 실밥이 있는 야구공
    o = mesh(name, *uv(r, 32, 20), mat(name, (.95, .93, .88), .5, glow=.35 if r < .5 else 0), True); return o
def uv(r, a, b):
    v = [(r * math.sin(math.pi * j / b) * math.cos(2 * math.pi * i / a), r * math.sin(math.pi * j / b) * math.sin(2 * math.pi * i / a), r * math.cos(math.pi * j / b)) for j in range(b + 1) for i in range(a)]
    return v, [(j * a + i, (j + 1) * a + i, (j + 1) * a + (i + 1) % a, j * a + (i + 1) % a) for j in range(b) for i in range(a)]
BIG = 1.35                                                         # 휴대폰에서도 보이게 사람을 키운다
class Man:
    def __init__(s, k, glove=True, bat=False, mask=False):
        s.parts = {}; s.o = []
        def limb(n, r1, r2, m):
            v = [(r * math.cos(a), r * math.sin(a), z) for r, z in ((r1, 0), (r2, 1)) for a in [i * math.pi / 6 for i in range(12)]]; s.parts[n] = (mesh(n, v, [(i, (i + 1) % 12, 12 + (i + 1) % 12, 12 + i) for i in range(12)], m, True), 'L')
        def knob(n, r, m, sc_=(1, 1, 1)): o = mesh(n, *uv(r, 14, 10), m, True); o.scale = [q * BIG for q in sc_]; s.parts[n] = (o, 'K')
        limb('torso', .17, .215, gear if mask else k['top']); knob('hipb', .175, k['leg'], (1, .85, .8)); knob('shl', .21, k['top'], (1.12, .78, .8)); knob('headb', .125, skin, (.9, 1, 1.12)); knob('capb', .135, gear if mask else k['cap'], (.95, 1.05, .8)); [knob('ey' + h, .016, shoe) for h in 'RL']; knob('bill', .1, gear if mask else k['cap'], (.9, 1, .18)); limb('neck', .06, .06, skin)
        for h in 'RL':
            limb('ua' + h, .068, .055, k['top']); limb('fa' + h, .05, .036, skin); knob('el' + h, .055, k['top']); knob('ha' + h, .055, skin); limb('th' + h, .105, .078, k['leg']); limb('sh' + h, .078, .05, gear if mask else k['leg']); knob('kn' + h, .08, gear if mask else k['leg']); knob('ft' + h, .075, shoe, (.8, 1.75, .6))
        if glove: knob('glove', .15, hide, (.95, .55, 1.15))
        if bat: limb('batb', .017, .036, wood)
    def set(s, p, pos, yaw):
        c, n = math.cos(yaw), math.sin(yaw); w = lambda q: Vector((pos[0] + (q[0] * c - q[1] * n) * BIG, pos[1] + (q[0] * n + q[1] * c) * BIG, (pos[2] if len(pos) > 2 else 0) + q[2] * BIG)); J = {a: w(b) for a, b in p.items() if a != 'tw'}
        tw = p.get('tw', 0); rt = Vector((math.cos(tw + yaw), math.sin(tw + yaw), 0)); J['sR'], J['sL'] = J['ch'] + rt * .2 * BIG, J['ch'] - rt * .2 * BIG; r2 = Vector((math.cos(tw * .4 + yaw), math.sin(tw * .4 + yaw), 0)); J['hR'], J['hL'] = J['pe'] + r2 * .1 * BIG, J['pe'] - r2 * .1 * BIG
        def L_(n_, a, b): o = s.parts[n_][0]; d_ = b - a; o.location = a; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = d_.to_track_quat('Z', 'Y'); o.scale = (BIG, BIG, max(d_.length, .01))
        def K_(n_, a, rz=None, rx=0): o = s.parts[n_][0]; o.location = a; o.rotation_euler = (rx, 0, yaw + (tw if rz is None else rz))
        L_('torso', J['pe'], J['ch']); K_('hipb', J['pe']); K_('shl', J['ch']); K_('headb', J['he'], 0); K_('capb', J['he'] + Vector((0, 0, .055 * BIG)), 0); K_('bill', J['he'] + Vector((-n * .15, c * .15, .045)) * BIG, 0); L_('neck', J['ch'], J['he']); [K_('ey' + h, J['he'] + Vector((g * .042 * c - n * .112, g * .042 * n + c * .112, .012)) * BIG) for h, g in (('R', 1), ('L', -1))]
        for h in 'RL':
            L_('ua' + h, J['s' + h], J['e' + h]); L_('fa' + h, J['e' + h], J['a' + h]); K_('el' + h, J['e' + h]); K_('ha' + h, J['a' + h]); L_('th' + h, J['h' + h], J['k' + h]); L_('sh' + h, J['k' + h], J['f' + h] + Vector((0, 0, .05 * BIG))); K_('kn' + h, J['k' + h]); K_('ft' + h, J['f' + h] + Vector((-n * .05, c * .05, .05)) * BIG, 0)
        if 'glove' in s.parts: K_('glove', J['aL'] + Vector((-n * .05, c * .05, .02)) * BIG)
        if 'batb' in s.parts: L_('batb', J['aR'], J['bt'] if 'bt' in J else J['aR'] + Vector((0, 0, -.8)))
        s.J = J
def P(pe, ch, he, eR, aR, eL, aL, kR, fR, kL, fL, tw=0, bt=None): d_ = dict(pe=pe, ch=ch, he=he, eR=eR, aR=aR, eL=eL, aL=aL, kR=kR, fR=fR, kL=kL, fL=fL, tw=tw); return {**d_, 'bt': bt} if bt else d_
# 몸 기준: x 오른쪽, y 앞, z 위
STAND = P((0, 0, .95), (0, .02, 1.42), (0, .05, 1.72), (.3, 0, 1.16), (.27, .12, .92), (-.3, 0, 1.16), (-.27, .12, .92), (.13, .03, .5), (.15, 0, 0), (-.13, .03, .5), (-.15, 0, 0))
READY = P((0, -.15, .72), (0, .18, 1.1), (0, .32, 1.36), (.26, .36, .86), (.2, .5, .62), (-.26, .36, .86), (-.18, .55, .58), (.3, .12, .42), (.36, -.05, 0), (-.3, .12, .42), (-.36, -.05, 0))
KICK = P((0, 0, .97), (0, -.04, 1.45), (-.02, 0, 1.75), (.24, .08, 1.2), (.03, .2, 1.3), (-.24, .1, 1.2), (-.02, .22, 1.3), (.06, .05, .5), (.06, 0, 0), (-.04, .42, 1.12), (-.08, .3, .68), 1.35)
STRIDE = P((0, .5, .82), (0, .45, 1.28), (0, .55, 1.58), (.28, .1, 1.42), (.26, -.12, 1.72), (-.1, .8, 1.35), (-.05, 1.05, 1.3), (.1, .12, .42), (.1, -.1, .02), (-.08, 1.05, .5), (-.08, 1.25, 0), 1.0)
REL = P((0, .85, .78), (-.02, 1.1, 1.2), (-.04, 1.26, 1.47), (.28, 1.14, 1.5), (.24, 1.5, 1.7), (-.28, 1.0, 1.05), (-.16, 1.16, .92), (.12, .55, .4), (.14, .15, .08), (-.08, 1.3, .46), (-.08, 1.25, 0), -.15)
FOLL = P((0, .95, .78), (-.05, 1.28, 1.08), (-.08, 1.48, 1.28), (.05, 1.6, .85), (-.22, 1.6, .58), (-.34, 1.1, 1.05), (-.28, 1.2, .85), (.2, .9, .6), (.3, .5, .35), (-.08, 1.3, .46), (-.08, 1.25, 0), -.9)
FIST = P((0, 1, .95), (0, 1, 1.42), (0, 1.03, 1.72), (.34, 1.12, 1.3), (.3, 1.25, 1.62), (-.3, 1, 1.16), (-.2, 1.2, 1.0), (.14, 1.05, .5), (.17, 1, 0), (-.14, 1.05, .5), (-.17, 1, 0))
CATCH = P((0, -.1, .42), (0, .05, .86), (0, .12, 1.14), (.3, .15, .62), (.2, .2, .42), (-.25, .3, .72), (-.06, .52, .78), (.34, .25, .48), (.3, -.02, 0), (-.34, .25, .48), (-.3, -.02, 0))
POP = P((0, .2, .88), (0, .28, 1.34), (0, .36, 1.62), (.3, .0, 1.42), (.26, -.14, 1.74), (-.12, .6, 1.36), (-.08, .82, 1.32), (.12, .1, .46), (.12, -.15, 0), (-.1, .5, .48), (-.1, .6, 0), .9)
CTHR = P((0, .45, .85), (0, .68, 1.26), (0, .8, 1.52), (.27, .74, 1.45), (.2, 1.08, 1.55), (-.28, .6, 1.08), (-.2, .74, .95), (.12, .25, .45), (.13, -.1, .05), (-.1, .8, .46), (-.1, .8, 0), -.35)
# 타자는 플레이트를 보고 선다: 앞(y)이 플레이트, 왼쪽(-x)이 투수 쪽
BAT0 = P((.03, -.05, .88), (.05, .06, 1.33), (.0, .12, 1.62), (.36, .1, 1.22), (.24, .2, 1.46), (.02, .36, 1.24), (.2, .24, 1.42), (.24, .1, .46), (.33, -.02, 0), (-.2, .1, .46), (-.3, -.02, 0), .15, (.52, -.12, 2.16))
BATC = P((-.1, 0, .86), (-.06, .08, 1.3), (.0, .18, 1.57), (.1, .42, 1.08), (-.08, .66, 1.0), (-.3, .42, 1.12), (-.16, .68, 1.02), (.14, .16, .44), (.3, 0, .05), (-.3, .05, .46), (-.44, 0, 0), .95, (-.36, 1.42, .92))
BATF = P((-.14, 0, .88), (-.12, .0, 1.34), (-.08, .1, 1.63), (-.34, .25, 1.36), (-.42, .0, 1.5), (-.42, .12, 1.3), (-.45, -.04, 1.48), (.06, .2, .46), (.24, .05, .08), (-.3, .05, .46), (-.44, 0, 0), 1.9, (.05, -.55, 1.72))
SLUMP = P((0, 0, .93), (0, .1, 1.36), (.0, .24, 1.6), (.28, .08, 1.08), (.24, .2, .84), (-.28, .08, 1.08), (-.24, .2, .84), (.13, .05, .48), (.16, 0, 0), (-.13, .05, .48), (-.16, 0, 0), 0, (.34, .3, .05))
RUNA = P((0, 0, .9), (0, .14, 1.34), (0, .24, 1.63), (.28, -.16, 1.2), (.24, .02, .98), (-.28, .32, 1.16), (-.2, .5, 1.34), (.12, .42, .72), (.12, .3, .3), (-.12, -.08, .5), (-.12, -.5, .42))
RUNB = {**{k: v for k, v in RUNA.items()}, 'eR': (.28, .32, 1.16), 'aR': (.2, .5, 1.34), 'eL': (-.28, -.16, 1.2), 'aL': (-.24, .02, .98), 'kR': (.12, -.08, .5), 'fR': (.12, -.5, .42), 'kL': (-.12, .42, .72), 'fL': (-.12, .3, .3)}
SLIDE = P((0, 0, .24), (0, -.38, .52), (0, -.46, .82), (.3, -.55, .32), (.36, -.7, .1), (-.3, -.3, .7), (-.42, -.1, .9), (.12, .42, .32), (.1, .85, .1), (-.14, .25, .2), (.1, .12, .08))
LUNGE = P((-.2, .2, .48), (-.5, .45, .72), (-.66, .56, .9), (-.2, .5, .5), (-.1, .6, .4), (-.85, .62, .4), (-1.05, .72, .16), (.25, .1, .3), (.7, -.1, .05), (-.4, .3, .28), (-.3, -.1, .05))
BACKH = P((.2, .2, .48), (.5, .45, .74), (.6, .56, 1.0), (.85, .5, .5), (.6, .72, .4), (.55, .62, .4), (1.0, .72, .16), (.4, .3, .28), (.3, -.1, .05), (-.25, .1, .3), (-.7, -.1, .05), .5)
TAG = P((-.05, -.1, .6), (-.25, .2, .95), (-.32, .34, 1.2), (.1, .4, .8), (.05, .5, .6), (-.55, .35, .6), (-.8, .4, .22), (.3, .12, .36), (.36, -.1, 0), (-.34, .12, .36), (-.36, -.05, 0))
BLOCK = P((0, -.05, .38), (0, .28, .78), (0, .4, 1.02), (.28, .35, .5), (.12, .5, .2), (-.28, .35, .5), (-.06, .55, .16), (.3, .25, .1), (.34, -.3, .05), (-.3, .25, .1), (-.34, -.3, .05))
REACH = P((0, .35, .62), (0, .6, 1.0), (0, .72, 1.28), (.26, .5, .8), (.24, .62, .6), (-.16, .95, 1.1), (-.1, 1.25, 1.12), (.1, -.05, .36), (.1, -.5, .02), (-.1, .85, .42), (-.1, 1.05, 0))
UMP = P((0, -.1, .72), (0, .12, 1.14), (0, .22, 1.42), (.28, .22, .86), (.22, .34, .66), (-.28, .22, .86), (-.22, .34, .66), (.22, .12, .42), (.26, -.05, 0), (-.22, .12, .42), (-.26, -.05, 0))
OUTC = {**STAND, 'eR': (.36, .1, 1.42), 'aR': (.3, .22, 1.72)}
def mix(a, b, t): t = t * t * (3 - 2 * t); return {k: (a[k] + (b[k] - a[k]) * t if k == 'tw' else tuple(p + (q - p) * t for p, q in zip(a[k], b[k]))) for k in a if k in b}
def track(keys, t):                                                # [(시각, 자세)]
    if t <= keys[0][0]: return keys[0][1]
    for (t0, a), (t1, b_) in zip(keys, keys[1:]):
        if t < t1: return mix(a, b_, (t - t0) / (t1 - t0))
    return keys[-1][1]
def way(keys, t):                                                  # [(시각, 점)] 곧은 길
    if t <= keys[0][0]: return Vector(keys[0][1])
    for (t0, a), (t1, b_) in zip(keys, keys[1:]):
        if t < t1: return Vector(a).lerp(Vector(b_), (t - t0) / (t1 - t0))
    return Vector(keys[-1][1])
def run(t): u = (t * 2.7) % 1; return mix(RUNA, RUNB, u * 2) if u < .5 else mix(RUNB, RUNA, u * 2 - 1)
def face(a, b): d_ = Vector(b) - Vector(a); return math.atan2(-d_.x, d_.y)
def lob(a, b, h, u): p = Vector(a).lerp(Vector(b), u); p.z += 4 * h * u * (1 - u); return p

pit, cat, ump, bat = Man(FLD), Man(FLD, mask=True), Man(dict(top=mat('u1', (.03, .032, .036)), leg=mat('u2', (.2, .2, .21)), cap=mat('u3', (.02, .02, .02))), glove=False), Man(BAT, glove=False, bat=True)
b1, b2, ss, b3, lf, cf, rf = [Man(FLD) for _ in range(7)]; runner = Man(BAT, glove=False) if kind in ('steal', 'safe', 'dp', 'block') else None; more = [Man(BAT, glove=False) for _ in range(2)] if kind == 'block' else []
ball = ball_mesh(.12); END = dict(k=3.1, hr=4.0, out=3.9, err=3.9, steal=3.7, safe=3.7, dp=4.2, block=3.4)[kind]; PLATE, GLV = (.05, .45, 1.24), (-.08, -1.02, 1.08)
SSH, B1, B2 = (-10.5, 34.5), (19.4, 19.4), (0, 38.8)
def scene(t):
    """한 순간의 자세와 공 위치"""
    pit.set(track([(0, KICK), (.35, KICK), (.75, STRIDE), (.95, REL), (1.2, FOLL), (1.9, FOLL), (2.3, FIST if kind == 'k' else STAND)], t), (0, 18.4, .4 - min(1, max(0, (t - .5) * 2)) * .2), math.pi)
    hand = pit.J['aR']; swing = kind in ('k', 'hr', 'out', 'err', 'dp'); hit = kind in ('hr', 'out', 'err', 'dp')
    bk = [(0, BAT0), (1.24, BAT0), (1.42, BATC), (1.62, BATF)] + ([(2.2, BATF), (2.8, SLUMP)] if kind == 'k' else [(9, BATF)]) if swing else [(0, BAT0), (9, BAT0)]
    bpos, by, bp = Vector((-1.5, .05)), -math.pi / 2, track(bk, t)
    if hit and t > 1.95: q = [(1.95, (-1.2, .4)), (5.6 if kind != 'hr' else 7.5, (19, 19))]; bpos = way(q, t); by = face((0, 0), (1, 1)); bp = {**run(t), 'bt': (.3, -.6, .1)}
    bat.set(bp, bpos, by); bat.parts['batb'][0].hide_render = hit and t > 1.95
    thr = kind in ('steal', 'safe'); cat.set(track([(0, CATCH), (1.42, CATCH), (1.62, POP), (1.8, POP), (1.92, CTHR), (2.5, CTHR), (2.9, STAND)], t) if thr else track([(0, CATCH), (1.12, CATCH), (1.32, BLOCK), (1.95, BLOCK), (2.35, {**READY, 'aR': (-.1, .9, .15), 'eR': (.15, .6, .5)}), (2.8, POP)], t) if kind == 'block' else CATCH, (0, -1.75) if kind != 'block' or t < 1.9 else (-.1, -1.75 + min(1, (t - 1.9) / .4) * .9), 0); ump.set(track([(0, UMP), (1.7, UMP), (2.0, OUTC), (2.5, OUTC), (2.8, STAND)], t) if kind == 'k' else UMP, (.55, -3.0), 0)
    for m, p in ((b3, (-17, 24.5)), (lf, (-25, 52)), (cf, (1, 61)), (rf, (25, 52))): m.set(track([(0, STAND), (.5, READY), (2.2, READY), (2.8, STAND)], t), p, face(p, (0, 0)))
    # 공: 투수 손 → 포수 미트
    if t < .95: bp_ = hand
    elif t < 1.4: bp_ = Vector((-.32, 16.4, 2.55)).lerp(Vector(PLATE), (t - .95) / .45); bp_.z += .35 * 4 * .25 * math.sin(math.pi * (t - .95) / .45)
    else: bp_ = Vector(PLATE).lerp(Vector(GLV), min(1, (t - 1.4) / .05))
    sp, sy, sq, op, oq = Vector(SSH), face(SSH, (0, 0)), READY, Vector((16.5, 23.5)), READY
    if kind == 'block':                                            # 낮게 떨어진 공이 몸에 맞고 앞에 선다
        if 1.0 < t: bp_ = way([(.95, (-.32, 16.4, 2.55)), (1.3, (-.1, -.35, .14)), (1.42, (0, -1.0, .9)), (1.62, (-.3, -.1, .55)), (1.8, (-.45, .35, .13)), (2.0, (-.5, .6, .13)), (9, (-.5, .6, .13))], t)
        if t > 2.35: bp_ = cat.J['aR']
        for m, a, b_ in ((runner, (-19.4, 19.4), (-15.5, 15.5)), (more[0], (16.8, 22.6), (14.4, 25)), (more[1], (-2, 37.2), (-5, 34.4))):
            u = min(1, max(0, (t - .7) / .55)) * (1 - min(1, max(0, (t - 1.7) / .6))); p = Vector(a).lerp(Vector(b_), .35 + .65 * u); m.set(run(t) if .7 < t < 1.25 or 1.7 < t < 2.3 else READY, p, face(a, b_) if t < 1.7 else face(b_, a))
    b2p, b2y, b2q = Vector((9, 36.5)), face((9, 36.5), (0, 0)), READY if t < 2.4 else STAND
    if kind == 'dp':                                                 # 4-6-3
        G = (4.5, 34.2, .2); u = (t - 1.4) / .8
        b2p = way([(1.55, (9, 36.5)), (2.15, (5.6, 35.5))], t); b2q = track([(0, READY), (1.85, READY), (2.15, BACKH), (2.35, BACKH), (2.6, {**READY, 'aR': (.75, .5, .95), 'eR': (.55, .4, .8)})], t) if not 1.6 < t < 1.9 else mix(READY, run(t), .7)
        sp = way([(1.5, SSH), (2.45, (-.8, 39.2))], t); sy = face(SSH, B2) if 1.5 < t < 2.4 else face((-.8, 39.2), (5, 35)) if t < 2.8 else face((-.8, 39.2), B1)
        sq = run(t) if 1.5 < t < 2.4 else track([(0, READY), (2.45, READY), (2.66, {**STAND, 'aL': (-.1, .8, 1.15), 'eL': (-.25, .45, 1.1)}), (2.85, POP), (3.02, CTHR), (9, CTHR)], t)
        runner.set(SLIDE if t > 2.75 else READY if t < 1.45 else run(t), way([(1.45, (16.5, 22.6)), (3.15, (1.4, 37.5))], t), face((16.5, 22.6), B2))
        op = way([(1.5, (16.5, 23.5)), (2.3, (19.2, 20))], t); oq = run(t) if 1.5 < t < 2.3 else track([(2.3, READY), (3.1, REACH), (9, REACH)], t) if t >= 2.3 else READY
        if t >= 1.4: bp_ = Vector(PLATE).lerp(Vector(G), min(1, u)); bp_.z = .1 + abs(math.sin(u * 3.3 * math.pi)) * 1.1 * (1 - .75 * min(u, 1)) if u < 1 else .2
        if 2.2 <= t < 2.45: bp_ = 'b2'
        elif 2.45 <= t < 2.68: bp_ = lob((5.9, 35.4, 1.2), (-.3, 38.4, 1.5), .3, (t - 2.45) / .23)
        elif 2.68 <= t < 3.02: bp_ = 'aL' if t < 2.84 else 'aR'
        elif t >= 3.02: bp_ = lob((-.2, 38.6, 1.9), (18.1, 20.9, 1.2), .9, min(1, (t - 3.02) / .62))
    b2.set(b2q, b2p, b2y); 0 and b2.set(READY if t < 2.4 else STAND, (9, 36.5), face((9, 36.5), (0, 0)))
    if kind == 'hr' and t >= 1.4: u = min(1, (t - 1.4) / 2.0); bp_ = lob(PLATE, (-13, 80, 8.6), 4.2, u)
    if kind in ('out', 'err'):
        G = (-13.6, 32.7, .2); u = (t - 1.4) / .95
        if t >= 1.4: bp_ = Vector(PLATE).lerp(Vector(G), min(1, u)); bp_.z = .1 + abs(math.sin(u * 3.6 * math.pi)) * 1.15 * (1 - .75 * min(u, 1)) * (1 if u > .08 else 1) if u < 1 else .15
        sp = way([(1.55, SSH), (2.3, (-12.6, 34.0))], t); sq = track([(0, READY), (1.9, READY), (2.3, BACKH), (2.5, BACKH), (2.78, POP), (2.92, CTHR), (9, CTHR)], t); sy = sy if t < 2.5 else face(sp, B1)
        if 1.6 < t < 2.0: sq = mix(READY, run(t), .7)
        op = way([(1.5, (16.5, 23.5)), (2.3, (19.2, 20))], t); oq = run(t) if 1.5 < t < 2.3 else track([(2.3, READY), (2.8, REACH), (9, REACH)], t) if t >= 2.3 else READY
        if 2.35 <= t < 2.9: bp_ = 'aL' if t < 2.6 else 'aR'
        elif t >= 2.9:
            a = (-11.9, 33.6, 1.7)
            if kind == 'out': bp_ = lob(a, (18.1, 20.9, 1.2), .9, min(1, (t - 2.9) / .62))
            else: bp_ = lob(a, (26, 13.5, .3), 1.9, min(1, (t - 2.9) / .85)); oq = {**REACH, 'aL': (-.35, .9, 1.9), 'eL': (-.3, .75, 1.5), 'ch': (-.1, .4, 1.25), 'he': (-.12, .45, 1.55)} if t > 3.3 else oq
    if thr:
        r_arr = 2.95 if kind == 'steal' else 2.55; path = [(.55, (15, 23.8)), (r_arr, (.9, 37.9))]; rp_ = way(path, t); sl = t > r_arr - .42
        runner.set(SLIDE if sl else (READY if t < .55 else run(t)), rp_, face((15, 23.8), (0, 38.8)) if t > .55 else face((15, 23.8), (0, 18)))
        sp = way([(1.2, SSH), (2.3, (-.9, 39.3))], t); sy = face(SSH, B2) if 1.2 < t < 2.3 else face((0, 39), (.6, 0)); sq = run(t) if 1.2 < t < 2.3 else READY if t < 2.3 else track([(2.3, READY), (2.58, {**READY, 'aL': (-.1, .7, 1.0), 'eL': (-.25, .45, .85)}), (2.76, TAG), (3.3, TAG), (3.6, STAND)], t)
        if 1.5 <= t < 1.88: bp_ = cat.J['aR']
        elif t >= 1.88: bp_ = lob((.2, -.6, 1.6), (-.2, 38.2, 1.0), 2.1, min(1, (t - 1.88) / .72)) if t < 2.6 else None
    ss.set(sq, sp, sy); b1.set(oq, op, face(op, (0, 0)) if t < 2.6 or kind not in ('out', 'err', 'dp') else face(op, sp))
    if bp_ is None: bp_ = 'aL'
    if isinstance(bp_, str): bp_ = b2.J['aL'] if bp_ == 'b2' else ss.J[bp_]
    ball.location = bp_; ball.scale = [1 + .5 * min(4, max(0, (Vector(bp_) - co.location).length - 14) / 12)] * 3; ball.rotation_euler = (t * 30, 0, t * 9); return Vector(bp_)
men = [m for m in (pit, cat, ump, bat, b1, b2, ss, b3, lf, cf, rf, runner, *more) if m]
def hide(v, who=None):
    for m in who or men:
        for o, _ in m.parts.values(): o.hide_render = v
    ball.hide_render = v
def shot(path): x.filepath = path; bpy.ops.render.render(write_still=True); return Image.open(path).convert('RGB')
def proj(p): v = world_to_camera_view(sc, co, Vector(p)); return v.x * W_, (1 - v.y) * H_
if ONE is not None:                                               # 동작 확인용: 시각마다 한 장씩 이어 붙인다
    sh = Image.new('RGB', (W_ // 2 * len(ONE), H_ // 2)); CROWD.hide_render = False
    for i, t in enumerate(ONE): aim(SHOTS[which(t)]); scene(0); scene(t); sh.paste(post(shot(TMP + '/one.png'), co).resize((W_ // 2, H_ // 2)), (i * W_ // 2, 0))
    sh.save('/tmp/one-%s.png' % clip); sys.exit()
# 배경 네 장: 관중과 물이 움직인다
N = 4; hop = .28 if kind == 'hr' else .1; plates = []; bpy.data.objects.remove(CROWD); hide(True); sc.cycles.samples = SAMP + 12
crowds = [fans('c%d' % i, .5 if kind == 'hr' else .16, hop, i / N) for i in range(N)]
def backs(t):
    global MOVE                                                    # 멀리 서 있는 야수는 배경에 함께 그린다
    scene(t + .35); MOVE = [m for m in men if (m in (pit, cat, ump, bat, runner) if now == 0 else (m.J['ch'] - co.location).length < 21)]
    hide(False); hide(True, MOVE or [men[0]]); x.use_border = False; sc.cycles.samples = 20; plates.clear()
    for i in range(N):
        for j, c in enumerate(crowds): c.hide_render = i != j
        WATER.inputs['Location'].default_value = (0, 0, i * 1.7); plates.append(shot(f'{TMP}/bg{i}.png'))
    hide(False); sc.cycles.samples = SAMP
now = -1; trail = []; total = int(END * FPS)
for f in range(total):
    t = f / FPS
    if which(t) != now: now = which(t); aim(SHOTS[now]); backs(t); trail = []
    bpos_ = scene(t); trail.append(bpos_.copy()); ph = (f // 3) % N if kind != 'hr' or t > 2.6 else (f // 6) % N
    for j, c in enumerate(crowds): c.hide_render = j != ph
    WATER.inputs['Location'].default_value = (0, 0, ph * 1.7); bg = plates[ph].copy(); bpy.context.view_layer.update()
    boxes = []
    for m in MOVE:
        if (co.matrix_world.inverted() @ m.J['ch']).z > -.5: continue      # 카메라 뒤
        q = [proj(v) for v in m.J.values()]; h = max(6, (max(a[1] for a in q) - min(a[1] for a in q)) * .3); boxes.append([min(a[0] for a in q) - h * 1.5, min(a[1] for a in q) - h, max(a[0] for a in q) + h * 1.5, max(a[1] for a in q) + h * .9])
    bx = proj(bpos_); boxes.append([bx[0] - 9, bx[1] - 9, bx[0] + 9, bx[1] + 9])
    x.use_border = True; x.use_crop_to_border = False
    a = [max(0, min(b[0] for b in boxes)), max(0, min(b[1] for b in boxes)), min(W_, max(b[2] for b in boxes)), min(H_, max(b[3] for b in boxes))]
    x.border_min_x, x.border_max_x, x.border_min_y, x.border_max_y = a[0] / W_, a[2] / W_, 1 - a[3] / H_, 1 - a[1] / H_
    fr = shot(f'{TMP}/r.png'); m = Image.new('L', (W_, H_), 0); dr = ImageDraw.Draw(m)
    for b in boxes: dr.rounded_rectangle([b[0], b[1], b[2], b[3]], 6, 255)
    inner = Image.new('L', (W_, H_), 0); ImageDraw.Draw(inner).rectangle([a[0] + 2, a[1] + 2, a[2] - 3, a[3] - 3], fill=255); m = ImageChops.darker(m.filter(ImageFilter.GaussianBlur(3)), inner); bg.paste(fr, (0, 0), m)
    tr = Image.new('L', (W_, H_), 0); d2 = ImageDraw.Draw(tr); q = [proj(v) for v in trail[-7:]]      # 공이 지나온 길
    for i, (p0, p1) in enumerate(zip(q, q[1:])):
        if 4 < math.dist(p0, p1) < 260: d2.line([p0, p1], fill=int(22 * (i + 1)), width=2 + i // 3)
    bg.paste((240, 236, 222), (0, 0), tr.filter(ImageFilter.GaussianBlur(.8))); post(bg, co, seed=ph).save(f'{TMP}/f{f:03d}.png')
here_ = os.path.dirname(os.path.abspath(__file__)) + '/../play'; os.makedirs(here_, exist_ok=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{TMP}/f%03d.png', '-c:v', 'libx264', '-crf', '25', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{here_}/{clip}.mp4'], check=True)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', f'{TMP}/f%03d.png', '-c:v', 'libvpx-vp9', '-crf', '36', '-b:v', '0', '-pix_fmt', 'yuv420p', f'{here_}/{clip}.webm'], check=True)
Image.open(f'{TMP}/f{total - 1:03d}.png').save(f'{here_}/{clip}.webp', quality=78); print(clip, total, '장', os.path.getsize(f'{here_}/{clip}.mp4') // 1024, 'KB')
