# 야구공 아이콘과 번개. python3 art/extras.py
import bpy, math, random, os
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFilter
here = os.path.dirname(os.path.abspath(__file__)) + '/../'
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mat(n, c, r): m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; return m
bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=1); o = bpy.context.object; bpy.ops.object.shade_smooth(); lea = mat('leather', (.86, .83, .76), .5); o.data.materials.append(lea)
n = lea.node_tree.nodes; z = n.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 26; bu = n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .12; lea.node_tree.links.new(z.outputs['Fac'], bu.inputs['Height']); lea.node_tree.links.new(bu.outputs[0], n['Principled BSDF'].inputs['Normal'])
a, b = .7, .3; c = 2 * math.sqrt(a * b); seam = lambda t: Vector((a * math.cos(t) + b * math.cos(3 * t), a * math.sin(t) - b * math.sin(3 * t), c * math.sin(2 * t)))
def tube(pts, r, m, cyc=False):
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; s = cu.splines.new('POLY'); s.points.add(len(pts) - 1); s.use_cyclic_u = cyc
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    cu.materials.append(m); sc.collection.objects.link(bpy.data.objects.new('c', cu))
dark, thread = mat('groove', (.4, .37, .31), .8), mat('thread', (.089, .091, .093), .5); tube([seam(i * 2 * math.pi / 300) * 1.0 for i in range(300)], .012, dark, True)
for i in range(108):                                              # 실밥 108땀
    t = i * 2 * math.pi / 108; p, q = seam(t), seam(t + .01); d = (q - p).normalized(); s = p.cross(d).normalized()
    for g in (1, -1): tube([(p + s * .01 * g) * 1.012, ((p + s * .1 * g + d * .055).normalized()) * 1.008], .019, thread)
for e, p, sz in ((420, (-3, -4, 5), 3), (90, (5, -3, 1), 4)): l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = sz; lo = bpy.data.objects.new('l', l); sc.collection.objects.link(lo); lo.location = p; lo.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.5, .5, .5, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; co.location = (1.6, -5.6, 1.9); co.rotation_euler = (-co.location).to_track_quat('-Z', 'Y').to_euler(); cam.lens = 92
x = sc.render; x.engine = 'CYCLES'; sc.cycles.samples = 48; sc.cycles.use_denoising = True; x.film_transparent = True; x.resolution_x = x.resolution_y = 192; x.image_settings.file_format = 'PNG'; x.image_settings.color_mode = 'RGBA'; x.filepath = '/tmp/ball.png'; bpy.ops.render.render(write_still=True)
Image.open('/tmp/ball.png').save(here + 'ball.webp', quality=88)
# 번개: 하늘에서 언덕까지 갈라지며 내려온다
random.seed(11); W, H = 736, 320; im = Image.new('L', (W * 2, H * 2), 0); d = ImageDraw.Draw(im)
def bolt(x, y, y1, wd, dr):
    while y < y1:
        nx, ny = x + random.uniform(-26, 26) + dr, y + random.uniform(14, 34); d.line([x, y, nx, ny], fill=255, width=max(1, round(wd)))
        if wd > 2 and random.random() < .22: bolt(nx, ny, min(y1, ny + random.uniform(80, 220)), wd * .45, random.choice((-16, 16)))
        x, y = nx, ny
bolt(330, -10, 520, 7, 4); im = im.resize((W, H), Image.LANCZOS); g = Image.eval(im.filter(ImageFilter.GaussianBlur(14)), lambda v: min(255, int(v * 2.6))); al = Image.merge('L', [Image.eval(im, lambda v: v)]); al = Image.composite(Image.new('L', (W, H), 255), g, im)
fl = Image.new('RGBA', (W, H), (246, 243, 232, 0)); fl.putalpha(al); fl.save(here + 'bolt.webp', quality=80)
