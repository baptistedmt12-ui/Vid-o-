"""Boîte à outils 3D (Blender/bpy) des vidéos « conseils de conduite » : autoroute, voiture, camion, mannequin, cockpit.

Repère : la voiture avance vers -Y, sa droite est -X. Bande d'arrêt d'urgence et glissière à droite (x < -1,75).
Assets libres (à télécharger dans $ASSETS) : CarConcept.glb (Khronos, voiture d'origine CC0), sky.hdr et asphalt_* (Poly Haven, CC0).
"""
import bpy, math, os, random
import numpy as np
from mathutils import Vector, Matrix, Euler
A = os.environ["ASSETS"]
FPS = 30
R = math.radians
YEL, BLK = (1.0, .47, .02), (.012, .012, .014)

def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ease(x): x = clamp(x); return x*x*(3-2*x)
def lerp(a, b, k): return a+(b-a)*k
def ramp(t, a, b, u=0., v=1.): return lerp(u, v, ease((t-a)/(b-a)))

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; c = sc.cycles
    c.samples = int(os.environ.get("SPP", 8)); c.use_adaptive_sampling = False
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    try: c.denoising_quality = os.environ.get("DNQ", 'BALANCED')
    except Exception: pass
    c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transmission_bounces = 3; c.transparent_max_bounces = 12
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3; c.sample_clamp_direct = 12
    c.use_animated_seed = True
    r = sc.render; r.use_persistent_data = True; r.use_motion_blur = not os.environ.get('NOBLUR'); r.motion_blur_shutter = .45
    r.resolution_x, r.resolution_y = 720, 1280; r.resolution_percentage = int(os.environ.get("PCT", 100)); r.fps = FPS
    r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 97
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
    return sc

def link(o): bpy.context.scene.collection.objects.link(o); return o
def empty(name="e", parent=None, loc=(0, 0, 0)):
    o = link(bpy.data.objects.new(name, None)); o.parent = parent; o.location = loc; return o

# ---------- matériaux ----------
def mat(name, col, rough=.5, metal=0., emit=0., coat=0., alpha=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs
    c = (*col, 1); b['Base Color'].default_value = c; b['Roughness'].default_value = rough; b['Metallic'].default_value = metal
    b['Coat Weight'].default_value = coat; b['Alpha'].default_value = alpha
    if emit: b['Emission Color'].default_value = c; b['Emission Strength'].default_value = emit
    return m
def set_emit(m, col, s):
    b = m.node_tree.nodes['Principled BSDF'].inputs; b['Emission Color'].default_value = (*col, 1); b['Emission Strength'].default_value = s
def noise_mat(name, c1, c2, scale, rough=.95, bump=.3, detail=6, haze=0):
    m = mat(name, c1, rough); nt = m.node_tree; N, L = nt.nodes, nt.links; b = N['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = .15
    g = N.new('ShaderNodeNewGeometry'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .35; cr.color_ramp.elements[1].position = .65
    cr.color_ramp.elements[0].color = (*c1, 1); cr.color_ramp.elements[1].color = (*c2, 1)
    L.new(g.outputs['Position'], n.inputs['Vector']); L.new(n.outputs['Fac'], cr.inputs[0]); L.new(cr.outputs[0], b.inputs['Base Color'])
    if bump:
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .1
        L.new(n.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    if haze: add_haze(m, haze)
    return m
def add_haze(m, dist):
    """brume de distance : mélange vers la couleur de l'horizon"""
    nt = m.node_tree; N, L = nt.nodes, nt.links; out = N['Material Output']; src = out.inputs[0].links[0].from_socket
    cd = N.new('ShaderNodeCameraData'); mr = N.new('ShaderNodeMapRange'); mr.inputs[2].default_value = dist; mr.inputs[1].default_value = 40; mr.inputs[4].default_value = .8
    em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (.42, .52, .66, 1); em.inputs[1].default_value = .75
    mx = N.new('ShaderNodeMixShader'); L.new(cd.outputs['View Distance'], mr.inputs[0]); L.new(mr.outputs[0], mx.inputs[0])
    L.new(src, mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])
def glass_mat(tint=(.05, .06, .07), op=.45):
    m = bpy.data.materials.new('verre'); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear()
    o = N.new('ShaderNodeOutputMaterial'); t = N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (*[1-op*(1-x) for x in tint], 1)
    g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .02; f = N.new('ShaderNodeFresnel'); f.inputs[0].default_value = 1.6
    mx = N.new('ShaderNodeMixShader'); L.new(f.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(g.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0])
    return m
def ghost_mat():
    m = bpy.data.materials.new('fantome'); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear()
    o = N.new('ShaderNodeOutputMaterial'); t = N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.93, .97, 1, 1)
    e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (.55, .85, 1, 1); e.inputs[1].default_value = .9
    f = N.new('ShaderNodeLayerWeight'); f.inputs[0].default_value = .22; mx = N.new('ShaderNodeMixShader')
    ma = N.new('ShaderNodeMath'); ma.operation = 'MULTIPLY_ADD'; ma.inputs[1].default_value = .75; ma.inputs[2].default_value = .035
    L.new(f.outputs['Facing'], ma.inputs[0]); L.new(ma.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0])
    return m
def puff_mat(col=(.75, .75, .77), dens=.5):
    """fumée : disque face caméra, opacité radiale bruitée, multipliée par l'alpha de l'objet"""
    m = bpy.data.materials.new('fumee'); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear()
    o = N.new('ShaderNodeOutputMaterial'); t = N.new('ShaderNodeBsdfTransparent'); d = N.new('ShaderNodeEmission'); d.inputs[0].default_value = (*col, 1); d.inputs[1].default_value = .55
    tc = N.new('ShaderNodeTexCoord'); ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; oi = N.new('ShaderNodeObjectInfo')
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 2.2; n.noise_dimensions = '4D'
    mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 1.; mr.inputs[2].default_value = .1; mr.interpolation_type = 'SMOOTHSTEP'
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; b = N.new('ShaderNodeMath'); b.operation = 'MULTIPLY'; b.inputs[1].default_value = dens*1.8
    c = N.new('ShaderNodeMath'); c.operation = 'MULTIPLY'; mx = N.new('ShaderNodeMixShader'); ml = N.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; ml.inputs[1].default_value = 40
    L.new(tc.outputs['Object'], ln.inputs[0]); L.new(ln.outputs['Value'], mr.inputs[0]); L.new(tc.outputs['Object'], n.inputs['Vector']); L.new(oi.outputs['Random'], ml.inputs[0]); L.new(ml.outputs[0], n.inputs['W'])
    L.new(mr.outputs[0], a.inputs[0]); L.new(n.outputs['Fac'], a.inputs[1]); L.new(a.outputs[0], b.inputs[0]); L.new(b.outputs[0], c.inputs[0]); L.new(oi.outputs['Alpha'], c.inputs[1])
    L.new(c.outputs[0], mx.inputs[0]); L.new(t.outputs[0], mx.inputs[1]); L.new(d.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0])
    return m

def halo_mat(col=(1, .33, .02)):
    """halo lumineux additif (clignotants)"""
    m = bpy.data.materials.new('halo'); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); t = N.new('ShaderNodeBsdfTransparent'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); ad = N.new('ShaderNodeAddShader')
    tc = N.new('ShaderNodeTexCoord'); ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 1.; mr.inputs[2].default_value = 0.; pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 3.; k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.name = 'force'; k.inputs[1].default_value = 0
    L.new(tc.outputs['Object'], ln.inputs[0]); L.new(ln.outputs['Value'], mr.inputs[0]); L.new(mr.outputs[0], pw.inputs[0]); L.new(pw.outputs[0], k.inputs[0]); L.new(k.outputs[0], e.inputs[1]); L.new(t.outputs[0], ad.inputs[0]); L.new(e.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], o.inputs[0]); return m

# ---------- maillages ----------
def mesh(name, v, f, m=None, parent=None, loc=(0, 0, 0), smooth=False):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.update()
    if m: me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    o = link(bpy.data.objects.new(name, me)); o.parent = parent; o.location = loc; return o
def _op(o, m, parent, loc, smooth=True, bevel=0, seg=3):
    if m: o.data.materials.append(m)
    if smooth: o.data.polygons.foreach_set('use_smooth', [True]*len(o.data.polygons))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; o.modifiers.new('w', 'WEIGHTED_NORMAL')
    o.parent = parent; o.location = loc; return o
def box(size, m, parent=None, loc=(0, 0, 0), bevel=.01, rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.data.transform(Matrix.Diagonal((*size, 1))); _op(o, m, parent, loc, True, bevel)
    if rot: o.rotation_euler = rot
    return o
def cyl(r, h, m, parent=None, loc=(0, 0, 0), axis='Z', bevel=0., r2=None, n=32, rot=None):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h); o = bpy.context.object
    if axis == 'X': o.data.transform(Matrix.Rotation(R(90), 4, 'Y'))
    if axis == 'Y': o.data.transform(Matrix.Rotation(R(-90), 4, 'X'))
    _op(o, m, parent, loc, True, bevel or .0001, 2 if bevel else 1)
    if rot: o.rotation_euler = rot
    return o
def ball(r, m, parent=None, loc=(0, 0, 0), sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, radius=r); o = bpy.context.object; o.data.transform(Matrix.Diagonal((*sc, 1))); return _op(o, m, parent, loc)
def torus(R1, r, m, parent=None, loc=(0, 0, 0), axis='Z', n=64):
    bpy.ops.mesh.primitive_torus_add(major_radius=R1, minor_radius=r, major_segments=n, minor_segments=16); o = bpy.context.object
    if axis == 'X': o.data.transform(Matrix.Rotation(R(90), 4, 'Y'))
    if axis == 'Y': o.data.transform(Matrix.Rotation(R(90), 4, 'X'))
    return _op(o, m, parent, loc)
def limb(p, q, r1, r2, m, parent=None):
    """capsule conique de p à q (coordonnées locales)"""
    p, q = Vector(p), Vector(q); L = (q-p).length; v, f = [], []; n = 24; rings = []
    for i in range(7): a = R(-90+i*15); rings.append((r1*math.cos(a), r1*math.sin(a)))
    for i in range(7): a = R(i*15); rings.append((r2*math.cos(a), L+r2*math.sin(a)))
    for rr, z in rings:
        for k in range(n): v.append((max(rr, 1e-4)*math.cos(2*math.pi*k/n), max(rr, 1e-4)*math.sin(2*math.pi*k/n), z))
    for i in range(len(rings)-1):
        for k in range(n): f.append((i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k))
    M = Matrix.Translation(p) @ (q-p).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    return mesh('membre', [M@Vector(x) for x in v], f, m, parent, smooth=True)
def text(s, size, m, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), extrude=.002, font=None):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = extrude
    if font: c.font = bpy.data.fonts.load(font)
    c.materials.append(m); o = link(bpy.data.objects.new('t', c)); o.parent = parent; o.location = loc; o.rotation_euler = rot; return o
def extrude_profile(pts, y0, y1, m, parent=None, loc=(0, 0, 0), closed=False, smooth=False):
    n = len(pts); v = [(x, y0, z) for x, z in pts]+[(x, y1, z) for x, z in pts]; k = n if closed else n-1
    return mesh('profil', v, [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(k)], m, parent, loc, smooth)
def merge_boxes(items, m, name='boites'):
    """items : (cx,cy,cz,sx,sy,sz) → un seul maillage"""
    v, f = [], []
    for cx, cy, cz, sx, sy, sz in items:
        b = len(v); v += [(cx+a*sx/2, cy+c*sy/2, cz+d*sz/2) for a in(-1, 1) for c in(-1, 1) for d in(-1, 1)]
        f += [tuple(b+i for i in q) for q in((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    return mesh(name, v, f, m)

# ---------- monde ----------
UP = Vector((0, 0, 1))     # verticale réelle : inclinée quand la route est en pente (voir montagne)
PENTE = 0.
def sky(strength=1., rot=0., pente=0.):
    global UP, PENTE; PENTE = pente; UP = Vector((0, math.sin(R(pente)), math.cos(R(pente))))
    sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links
    e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(A+'/sky.hdr'); mp = N.new('ShaderNodeMapping'); tc = N.new('ShaderNodeTexCoord')
    mp.inputs['Rotation'].default_value = (R(pente), 0, rot); L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); L.new(e.outputs[0], N['Background'].inputs[0]); N['Background'].inputs[1].default_value = strength
def studio(col=(.012, .013, .018), s=1.):
    sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (*col, 1); w.node_tree.nodes['Background'].inputs[1].default_value = s
def area(loc, target, power, size=1., col=(1, 1, 1), sy=None):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.size = size; l.color = col
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = link(bpy.data.objects.new('a', l)); o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o

def tree_mesh(seed, mats):
    """conifère : couronnes de branches en éventail, irrégulières"""
    rnd = random.Random(seed); v, f, mi = [], [], []
    for k in range(8): a = k*math.pi/4; v += [(.16*math.cos(a), .16*math.sin(a), -1), (.03*math.cos(a), .03*math.sin(a), 8)]
    for k in range(8): f.append((2*k, 2*((k+1) % 8), 2*((k+1) % 8)+1, 2*k+1)); mi.append(0)
    z = 1.
    while z < 8.6:
        r0 = 1.9*(1-(z/9.2))**.85*rnd.uniform(.85, 1.1); n = rnd.randint(11, 15); off = rnd.random()*6
        for k in range(n):
            a = off+2*math.pi*k/n+rnd.uniform(-.15, .15); r = r0*rnd.uniform(.7, 1.12); w = .55*r0*rnd.uniform(.5, .8); dz = -.35*r-rnd.uniform(0, .2)
            c, s = math.cos(a), math.sin(a); b = len(v)
            v += [(0, 0, z+.35), (.55*r*c-w*s, .55*r*s+w*c, z+dz*.45), (r*c, r*s, z+dz), (.55*r*c+w*s, .55*r*s-w*c, z+dz*.45), (.5*r*c, .5*r*s, z+.12+dz*.2)]
            f += [(b, b+1, b+4), (b+1, b+2, b+4), (b+2, b+3, b+4), (b+3, b, b+4)]; mi += [rnd.choice((1, 1, 2))]*4
        z += .3+.12*r0
    me = bpy.data.meshes.new('arbre'); me.from_pydata(v, [], f); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index', mi); me.update(); return me

def asphalt(hz=900):
    m = mat('asphalte', (.1, .1, .1), .85); nt = m.node_tree; N, L = nt.nodes, nt.links; b = N['Principled BSDF']; b.inputs['Specular IOR Level'].default_value = .3
    g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.33,)*3; L.new(g.outputs['Position'], mp.inputs[0])
    im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(A+'/asphalt_diff.jpg'); L.new(mp.outputs[0], im.inputs[0]); L.new(im.outputs[0], b.inputs['Base Color'])
    bi = N.new('ShaderNodeTexImage'); bi.image = bpy.data.images.load(A+'/asphalt_disp.jpg'); bi.image.colorspace_settings.name = 'Non-Color'; L.new(mp.outputs[0], bi.inputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .02; L.new(bi.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    add_haze(m, hz); return m
def panneau(loc, kind, parent=None, s=1.):
    """panneau face à +Y (lu par la voiture qui descend) : 'pente' ou 'detresse'"""
    e = empty('panneau', parent, loc); e.scale = (s,)*3; al = mat('mat', (.5, .5, .52), .4, .8); wh = mat('blanc', (.85, .85, .85), .4); rd = mat('rougep', (.75, .01, .01), .4); bk = mat('noirp', (.01, .01, .01), .5); bl = mat('bleu', (.01, .09, .5), .4); F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; Z = (R(90), 0, R(180))
    limb((0, 0, 0), (0, 0, 2.6 if kind == 'pente' else 1.6), .04, .04, al, e)
    if kind == 'pente':
        for k, (q, m, y) in enumerate(((.62, rd, .05), (.47, wh, .06))):
            v = [(q*math.sin(R(a)), y, 2.45+q*math.cos(R(a))) for a in(0, 120, 240)]; mesh('tri', v+[(x, y-.012, z) for x, _, z in v], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], m, e)
        text('10%', .25, bk, e, (0, .068, 2.38), Z, .002, F)
    else:
        box((1.75, .05, 2.05), wh, e, (0, 0, 2.6), .02); box((1.65, .05, 1.95), bl, e, (0, .012, 2.6), .02)
        text('VOIE DE', .27, wh, e, (0, .045, 3.33), Z, .003, F); text('DÉTRESSE', .27, wh, e, (0, .045, 3.02), Z, .003, F)
        box((.17, .02, 1.05), wh, e, (.35, .045, 2.25), .002); box((.17, .02, .62), wh, e, (.13, .045, 2.33), .002, (0, R(-48), 0))
        merge_boxes([(0, 0, 0, .001, .001, .001)], wh); it = [[], []]
        for i in range(3):
            for j in range(4): it[(i+j) % 2].append((-.18-i*.17, .05, 2.75-j*.17+.02, .17, .02, .17))
        for a, m in zip(it, (rd, wh)): merge_boxes(a, m).parent = e
    return e
def sommets(seed=1, mo=None):
    """chaînes de sommets enneigés à l'horizon"""
    ro = noise_mat('mont', (.1, .1, .09), (.26, .25, .23), .03, 1, 0, 8); add_haze(ro, 4200); sn = mat('neige', (.86, .89, .94), .8); set_emit(sn, (.8, .88, 1), .42); add_haze(sn, 6500); me_v, fr, fs = [], [], []
    def chaine(p, d, n_, L, H, sd):
        """chaîne de sommets enneigés le long de p + d"""
        rr = random.Random(sd); b = len(me_v); R_ = 7; nx, ny = -d[1], d[0]
        for i in range(n_):
            h = H*(.55+.3*abs(math.sin(i*.9+sd))+.3*abs(math.sin(i*2.1+sd))+rr.uniform(-.08, .12))
            for j in range(R_): k = j/(R_-1); q = (k-1)*L*.9; me_v.append((p[0]+d[0]*i*L/3+nx*q+rr.uniform(-.05, .05)*L, p[1]+d[1]*i*L/3+ny*q+rr.uniform(-.05, .05)*L, -95+h*k**1.25*(1+rr.uniform(-.13, .13)*(0 < j < R_-1))))
        for i in range(n_-1):
            for j in range(R_-1):
                f = (b+i*R_+j, b+i*R_+R_+j, b+i*R_+R_+j+1, b+i*R_+j+1); z = sum(me_v[a][2] for a in f)/4; (fs if z > 62+rr.uniform(-22, 22) else fr).append(f)
    chaine((-900, -1050), (1, 0), 26, 230, 330, seed+1); chaine((620, -1100), (0, 1), 22, 210, 300, seed+7) if mo else chaine((1000, 620), (-1, 0), 28, 230, 420, seed+7)
    me = bpy.data.meshes.new('monts'); me.from_pydata(me_v, [], fr+fs); me.materials.append(ro); me.materials.append(sn); me.polygons.foreach_set('material_index', [0]*len(fr)+[1]*len(fs)); me.update(); q = link(bpy.data.objects.new('monts', me)); q.parent = mo; return q
def montagne(y0=-620, y1=130, seed=1, voie=None, pente=8., trees=True):
    """route de col en descente vers -Y : paroi rocheuse à droite, glissière et vide à gauche. Le repère reste celui de la route ;
    c'est le reste du monde (ciel, arbres, sommets) qui est incliné. voie = y d'entrée de la voie de détresse (lit de graviers à droite)"""
    rnd = random.Random(seed); hz = 900; sky(1., 0., pente); m = asphalt(hz); tilt = R(-pente)
    mesh('route', [(-2.7, y0, 0), (6.3, y0, 0), (6.3, y1, 0), (-2.7, y1, 0)], [(0, 1, 2, 3)], m); w = noise_mat('peinture', (.82, .82, .8), (.6, .6, .58), 9, .6, 0); add_haze(w, hz)
    it = [(1.75, y, .004, .13, 3, .004) for y in np.arange(y0, y1, 6)]+[(5.35, (y0+y1)/2, .004, .15, y1-y0, .004)]
    it += [(-1.85, y, .004, .15, 3, .004) for y in np.arange(y0, y1, 6)] if voie is not None else [(-1.85, (y0+y1)/2, .004, .15, y1-y0, .004)]; merge_boxes(it, w, 'marquage')
    st = noise_mat('acier', (.42, .44, .46), (.6, .62, .64), 3, .42, 0); st.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .75; add_haze(st, hz)
    prof = [(0, .84), (.03, .83), (.085, .77), (.085, .72), (.02, .66), (.02, .62), (.085, .56), (.085, .51), (.03, .45), (0, .44)]
    extrude_profile([(6.05-a, c) for a, c in prof], y0, y1, st, smooth=True); extrude_profile([(6.056-a, c) for a, c in prof], y0, y1, st, smooth=True); merge_boxes([(6.14, y, .4, .1, .06, .84) for y in np.arange(y0, y1, 4)], st, 'poteaux')
    rk = noise_mat('roche', (.10, .088, .075), (.29, .25, .205), .55, 1, 1, 10, haze=hz); gr = noise_mat('herbe', (.075, .115, .025), (.17, .19, .055), .35, 1, .6, 9, haze=hz)
    def ouv(y):   # recul de la paroi au droit de la voie de détresse
        return 0. if voie is None else 8.2*ease((voie+34-y)/26)*(1-ease((voie-150-y)/30))
    ys = np.arange(y0, y1+1, 2.5); prf = [(-2.6, -.02), (-3.0, -.1), (-3.5, .5), (-4.1, 2.2), (-4.6, 4.2), (-5.6, 6.2), (-6.0, 8.6), (-7.4, 10.8), (-9.5, 12.5)]; v = []
    N_ = lambda a, b, k: math.sin(a*.31+k)+.6*math.sin(a*.83+b*1.3+k*2)+.5*math.sin(a*.17-b)
    for y in ys:
        o = ouv(y)
        for i, (x, z) in enumerate(prf):
            k = 0 if i < 2 else 1; v.append((x-o+k*(.55*N_(y, i, seed)-.3+rnd.uniform(-.35, .35))*min(1, i/4), float(y)+k*rnd.uniform(-.7, .7), z*(1+k*.18*N_(y*.6, i, seed+3))))
    n = len(prf); mesh('paroi', v, [(j*n+i, j*n+i+1, j*n+n+i+1, j*n+n+i) for j in range(len(ys)-1) for i in range(n-1)], rk, smooth=False)
    Hh = lambda x, y: 12+(-9.5-x)*.55+2*math.sin(y*.05+x*.1)
    ya = np.arange(y0, y1+1, 10)
    def grid(xs, H, m_, fl=False): v = [(x-(ouv(y) if x < -5 else 0), float(y), H(x, y)+rnd.uniform(-.2, .2)) for x in xs for y in ya]; q = len(ya); return mesh('terrain', v, [(i*q+j, (i+1)*q+j, (i+1)*q+j+1, i*q+j+1) for i in range(len(xs)-1) for j in range(q-1)], m_, smooth=True)
    grid([-9.2, -13, -20, -32, -50, -80], Hh, gr); Hb = lambda x, y: -.05-max(0, x-6.6)*1.05*(1+.15*math.sin(y*.03+x*.05))
    grid([6.25, 6.7, 8, 11, 16, 24, 36, 55, 80], Hb, gr)
    mo = empty('monde'); mo.rotation_euler = (tilt, 0, 0); far = noise_mat('fond', (.05, .085, .025), (.12, .14, .05), .02, 1, 0, 8, haze=2600)
    mesh('vallee', [(-1500, -2200, -95), (1500, -2200, -95), (1500, 400, -95), (-1500, 400, -95)], [(0, 1, 2, 3)], far, mo)
    sommets(seed, mo)
    # balises de virage blanches et rouges
    wp = mat('balise', (.85, .85, .85), .5); rp = mat('baliser', (.75, .02, .01), .4, emit=.2); merge_boxes([(5.72, y, .5, .1, .1, 1.) for y in np.arange(y0, y1, 24)], wp); merge_boxes([(5.72, y, .82, .108, .108, .16) for y in np.arange(y0, y1, 24)], rp)
    if trees:
        tm = [mat('tronc', (.09, .055, .03), .9), noise_mat('sapin1', (.018, .05, .012), (.05, .1, .025), 2, .9, 0, haze=hz), noise_mat('sapin2', (.03, .075, .015), (.075, .13, .03), 2, .9, 0, haze=hz)]; ms_ = [tree_mesh(k, tm) for k in range(5)]
        for i in range(330):
            y = rnd.uniform(y0, y1); g = rnd.random() < .45; x = -(10.5+rnd.random()**1.5*40) if g else 9.5+rnd.random()**1.3*60
            o = link(bpy.data.objects.new('arbre', rnd.choice(ms_))); k = rnd.uniform(.6, 1.2); o.location = (x-(ouv(y) if g else 0), y, (Hh if g else Hb)(x, y)-.3); o.scale = (k,)*3; o.rotation_euler = (tilt, 0, rnd.random()*6)
    if voie is not None:
        gv = noise_mat('gravier', (.3, .25, .18), (.62, .55, .43), 14, 1, 1., 4); a, b = voie-14, voie-135; xa, xb = -9.3, -2.75; X = np.arange(xa, xb+.01, .25); Y = np.arange(b, a+.01, .4); H = lambda x, y: .10+.05*math.sin(x*7+math.sin(y*.7))+rnd.uniform(-.035, .035); v = [(float(x), float(y), H(x, y)) for x in X for y in Y]; q = len(Y)
        mesh('gravier', v, [(i*q+j, i*q+q+j, i*q+q+j+1, i*q+j+1) for i in range(len(X)-1) for j in range(q-1)], gv, smooth=True); mesh('entree', [(-10.6, voie-150, -.02), (-2.6, voie-150, -.02), (-2.6, voie+32, -.02), (-10.6, voie+32, -.02)], [(0, 1, 2, 3)], m)
        it = [[], []]
        for i in range(6):
            for j in range(12): it[(i+j) % 2].append((-3.35-i*1.08, voie-13+j*1.1, .006, 1.08, 1.1, .006))
        dr = mat('damierr', (.72, .015, .01), .6); dw = mat('damierb', (.82, .82, .8), .6); merge_boxes(it[0], dr); merge_boxes(it[1], dw); pr, pw = [], []
        for y in np.arange(voie-130, voie-13, 6):
            for x in(-9.6, -2.72): pr += [(x, y, .2, .13, .13, .4), (x, y, .8, .13, .13, .2)]; pw += [(x, y, .55, .13, .13, .3), (x, y, 1., .13, .13, .2)]
        merge_boxes(pr, dr); merge_boxes(pw, dw)

LANES = (0., 3.5, 7.)
def highway(y0=-700, y1=160, sos_y=None, seed=1, trees=True):
    rnd = random.Random(seed); hz = 900
    # route : texture d'asphalte + bruit large
    m = mat('asphalte', (.1, .1, .1), .85); nt = m.node_tree; N, L = nt.nodes, nt.links; b = N['Principled BSDF']; b.inputs['Specular IOR Level'].default_value = .3
    g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.33,)*3; L.new(g.outputs['Position'], mp.inputs[0])
    im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(A+'/asphalt_diff.jpg'); L.new(mp.outputs[0], im.inputs[0])
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = 5; ms = N.new('ShaderNodeMapping'); ms.inputs['Scale'].default_value = (1.2, .06, 1); L.new(g.outputs['Position'], ms.inputs[0]); L.new(ms.outputs[0], n.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = .62; mr.inputs[4].default_value = 1.05; L.new(n.outputs['Fac'], mr.inputs[0])
    mu = N.new('ShaderNodeVectorMath'); mu.operation = 'SCALE'; L.new(im.outputs[0], mu.inputs[0]); L.new(mr.outputs[0], mu.inputs['Scale']); L.new(mu.outputs[0], b.inputs['Base Color'])
    bi = N.new('ShaderNodeTexImage'); bi.image = bpy.data.images.load(A+'/asphalt_disp.jpg'); bi.image.colorspace_settings.name = 'Non-Color'; L.new(mp.outputs[0], bi.inputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .02; L.new(bi.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    add_haze(m, hz)
    mesh('route', [(-5.4, y0, 0), (9.7, y0, 0), (9.7, y1, 0), (-5.4, y1, 0)], [(0, 1, 2, 3)], m)
    w = noise_mat('peinture', (.82, .82, .8), (.6, .6, .58), 9, .6, 0); add_haze(w, hz); z = .004; it = []
    y = y0
    while y < y1: it.append((-1.85, y, z, .22, 39, .004)); y += 52          # ligne de rive (39 m / 13 m), comme sur autoroute
    y = y0
    while y < y1: it += [(1.75, y, z, .15, 3, .004), (5.25, y, z, .15, 3, .004)]; y += 13
    it.append((8.85, (y0+y1)/2, z, .22, y1-y0, .004)); merge_boxes(it, w, 'marquage')
    # glissières
    st = noise_mat('acier', (.42, .44, .46), (.6, .62, .64), 3, .42, 0); st.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = .75; add_haze(st, hz)
    prof = [(0, .84), (.03, .83), (.085, .77), (.085, .72), (.02, .66), (.02, .62), (.085, .56), (.085, .51), (.03, .45), (0, .44)]
    for x, s in((-5.55, 1), (9.85, -1)):
        extrude_profile([(x+s*a, c) for a, c in prof], y0, y1, st, smooth=True)
        extrude_profile([(x+s*a-s*.006, c) for a, c in prof], y0, y1, st, smooth=True)
        merge_boxes([(x-s*.09, y, .4, .1, .06, .84) for y in np.arange(y0, y1, 4)], st, 'poteaux')
    # contre-allée et chaussée opposée
    mesh('route2', [(11.4, y0, .0), (23, y0, .0), (23, y1, .0), (11.4, y1, .0)], [(0, 1, 2, 3)], m)
    merge_boxes([(14.8, y, z, .15, 3, .004) for y in np.arange(y0, y1, 13)]+[(18.3, y, z, .15, 3, .004) for y in np.arange(y0, y1, 13)], w, 'marquage2')
    # terrain
    gr = noise_mat('herbe', (.075, .115, .025), (.17, .19, .055), .35, 1, .6, 9, haze=hz); rk = noise_mat('roche', (.3, .25, .18), (.5, .43, .33), .25, 1, 1, 10, haze=hz)
    def H(x, y):
        d = (-6.2-x) if x < 0 else (x-24)
        if 9 < x < 12: return -.02
        if d <= 0: return -.05
        k = 1-math.exp(-d/26); return -.05+k*(5+4*math.sin(y*.021+x*.03)+3*math.sin(y*.047+1.3)+2.2*math.sin(x*.11+y*.013))*min(1, d/9)+max(0, d-45)*.33*(1+.4*math.sin(y*.013))
    def terrain(xs):
        ys = np.arange(y0, y1+1, 6); v = [(x, float(y), H(x, y)+rnd.uniform(-.12, .12)*(abs(x+6.2) > 3)) for x in xs for y in ys]; ny = len(ys)
        f = [(i*ny+j, (i+1)*ny+j, (i+1)*ny+j+1, i*ny+j+1) for i in range(len(xs)-1) for j in range(ny-1)]
        return mesh('terrain', v, f, gr, smooth=True)
    terrain([-5.4, -6.2, -8, -10, -13, -17, -22, -28, -35, -45, -60, -80, -110]); terrain([9.7, 10.5, 11.4]); terrain([23, 24, 26, 29, 33, 39, 47, 58, 75, 110])
    # montagnes au loin
    v, f = [], []; nx = 60
    for i in range(nx):
        x = -520+i*17.5; h = 55+60*abs(math.sin(i*.41))+38*abs(math.sin(i*1.13+1)); v += [(x, y0+30, -5), (x+rnd.uniform(-5, 5), y0-60, h*.55), (x, y0-130, h)]
    for i in range(nx-1):
        for j in range(2): f.append((i*3+j, i*3+3+j, i*3+4+j, i*3+1+j))
    mn = noise_mat('montagne', (.12, .15, .1), (.32, .3, .26), .03, 1, 0, 8); add_haze(mn, 1000); mesh('monts', v, f, mn, smooth=False)
    if trees:
        tm = [mat('tronc', (.09, .055, .03), .9), noise_mat('sapin1', (.018, .05, .012), (.05, .1, .025), 2, .9, 0, haze=hz), noise_mat('sapin2', (.03, .075, .015), (.075, .13, .03), 2, .9, 0, haze=hz)]
        ms_ = [tree_mesh(s, tm) for s in range(5)]
        for i in range(420):
            y = rnd.uniform(y0, y1); x = -(9.5+rnd.random()**1.5*45) if rnd.random() < .62 else 28+rnd.random()**1.4*40
            o = link(bpy.data.objects.new('arbre', rnd.choice(ms_))); s = rnd.uniform(.6, 1.35); o.location = (x, y, H(x, y)-.2); o.scale = (s*rnd.uniform(.9, 1.2),)*2+(s,); o.rotation_euler = (0, 0, rnd.random()*6)
    if sos_y is not None: return sos_post((-5.0, sos_y, 0))
def sos_post(loc, parent=None):
    e = empty('sos', parent, loc); o = mat('orange', (1, .19, .005), .4, coat=.3); wh = mat('blanc', (.85, .85, .85), .4); dk = mat('noir', (.02, .02, .02), .4)
    box((.42, .34, 1.75), o, e, (0, 0, .875), .05); box((.5, .42, .08), dk, e, (0, 0, .04), .01)
    text('SOS', .19, wh, e, (0, -.175, 1.55), (R(90), 0, 0)); text('SOS', .16, wh, e, (.215, 0, 1.55), (R(90), 0, R(90))); text('SOS', .19, wh, e, (0, .175, 1.55), (R(90), 0, R(180)))
    for s, r in((-1, 0), (1, 180)):
        p = empty('face', e, (0, 0, 0)); p.rotation_euler = (0, 0, R(r))
        box((.3, .02, .42), wh, p, (0, -.175, 1.14), .008); cyl(.055, .03, mat('rouge', (.8, .02, .01), .3, coat=1), p, (0, -.19, 1.02), 'Y', .006)
        for k in range(5): box((.18, .01, .012), dk, p, (0, -.187, 1.16+k*.03), .002)
    return e

# ---------- voiture ----------
class Car:
    def __init__(s, paint=(.72, .012, .008), driver=True, ghost=False, metal=.35):
        old = set(bpy.data.objects); oldm = set(bpy.data.materials); bpy.ops.import_scene.gltf(filepath=A+'/CarConcept.glb')
        s.objs = [o for o in bpy.data.objects if o not in old]; s.mats = {m.name.split('.')[0]: m for m in bpy.data.materials if m not in oldm}; s.root = empty('voiture'); s.body = empty('caisse', s.root)
        def get(n): return next(o for o in s.objs if o.name.split('.')[0] == n)
        top = get('BodyUnderside'); top.parent = s.body
        s.spin = {}; s.steer = {}; s.tyre = {}; s.rim = {}
        for k, x in(('FrontL', 1), ('FrontR', -1), ('RearL', 1), ('RearR', -1)):
            w = get('Wheel'+k); q = get('WheelRear'+k[-1]).rotation_quaternion.copy() if 'Front' in k else w.rotation_quaternion.copy()
            c = Vector((.98*x, -1.485 if 'Front' in k else 1.31, .38)); st = empty('st'+k, s.root, c); sp = empty('sp'+k, st)
            for ch in list(w.children):
                ch.parent = st if 'Pad' in ch.name else sp; ch.matrix_parent_inverse = Matrix(); ch.location -= Vector() if False else Vector((0, 0, 0))
                ch.matrix_basis = q.to_matrix().to_4x4() @ ch.matrix_basis
                if 'Pad' in ch.name: ch.matrix_basis = Matrix.Rotation(-(2.79 if x > 0 else -2.53), 4, 'X') @ ch.matrix_basis
                if ch.name.startswith('Mesh'): s.tyre[k] = ch
                if 'Rim' in ch.name: s.rim[k] = ch
            s.spin[k] = sp; s.steer[k] = st
        for n in('InteriorCage',): bpy.data.objects.remove(get(n)); s.objs = [o for o in bpy.data.objects if o not in old]
        for n, m in s.mats.items():
            nt = m.node_tree; b = next((x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'), None)
            if not b: continue
            if n.startswith('Paint 1'):
                b.inputs['Base Color'].default_value = (*paint, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = .32; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .03
                [nt.links.remove(l) for l in list(nt.links) if l.to_node == b and l.to_socket.name == 'Normal']
            if n == 'Tireside':
                [nt.links.remove(l) for l in list(nt.links) if l.to_node == b and l.to_socket.name == 'Base Color']; b.inputs['Base Color'].default_value = (.018, .018, .02, 1); b.inputs['Roughness'].default_value = .75
            if n == 'License': [nt.links.remove(l) for l in list(nt.links) if l.to_node == b]; b.inputs['Base Color'].default_value = (.8, .8, .8, 1)
            if n == 'Rim1': b.inputs['Base Color'].default_value = (.7, .7, .72, 1)
        g = glass_mat(); gh = ghost_mat() if ghost else None
        for o in s.objs:
            if o.type != 'MESH': continue
            for sl in o.material_slots:
                n = sl.material.name.split('.')[0] if sl.material else ''
                if n == 'Glass': sl.material = gh or g
                elif ghost and not any(o is x for x in list(s.tyre.values())+list(s.rim.values())) and 'Wheel' not in o.name: sl.material = gh
            if ghost and o.name.startswith(('Interior', 'BodyUnderside')) and 'Seat' not in o.name and 'Steering' not in o.name: o.hide_render = True
        if not ghost: text('PN-130-EU', .1, mat('txt', (.01, .01, .02)), s.body, (0, 1.925, .315), (R(90), 0, R(180)))
        s.brake = s.mats['Brakelight']; s.sig = s.mats['Signallight']; s.lamps = []
        if not ghost:   # clignotants avant (le modèle n'en a pas)
            s.lampm = mat('cligno', (.9, .3, .02), .3)
            for x in(-1, 1): s.lamps.append(box((.16, .02, .035), s.lampm, s.body, (x*.86, -2.2, .50), .008, (0, 0, x*R(38))))
            s.halo = halo_mat()
            for x in(-1, 1):
                s.lamps.append(box((.24, .03, .07), s.lampm, s.body, (x*.70, 1.93, .60), .012, (0, 0, -x*R(14))))
                for y, z, w in((2.06, .60, .34), (-2.34, .50, .26)):
                    h = mesh('halo', [(-1, 0, -1), (1, 0, -1), (1, 0, 1), (-1, 0, 1)], [(0, 1, 2, 3)], s.halo, s.body); h.location = (x*(.70 if y > 0 else .88), y, z); h.scale = (w,)*3; h.visible_shadow = False
        s.doorR = get('BodyDoorRColor1'); s.doorL = get('BodyDoorLColor1'); s.dq = {d: d.matrix_basis.copy() for d in(s.doorR, s.doorL)}
        s.flat = None
        s.driver = Dummy(s.body, .78) if driver and not ghost else None
        if s.driver: s.driver.root.location = (0, -.06, -.40); s.driver.root.rotation_euler = (0, 0, 0); s.driver.pose(sit=True)
    def door(s, side, ang):
        d = s.doorR if side == 'R' else s.doorL; M = s.dq[d]; p = M.translation
        d.matrix_basis = Matrix.Translation(p) @ Matrix.Rotation(R(ang)*(1 if side == 'R' else -1), 4, 'Z') @ Matrix.Translation(-p) @ M
    def set_spin(s, a, skip=()):
        for k, o in s.spin.items():
            if k not in skip: o.rotation_euler = (a, 0, 0)
    def blink(s, on): c = (1, .33, .01); set_emit(s.sig, c, 26 if on else .4); set_emit(s.lampm, c, 9 if on else .1); s.halo.node_tree.nodes['force'].inputs[1].default_value = 2.2 if on else 0
    def braking(s, on): set_emit(s.brake, (1, .02, .01), 16 if on else 1.6)
    def blow(s, k='FrontR', seed=3):
        """pneu déchiqueté : lambeaux autour de la jante"""
        s.tyre[k].hide_render = True; rub = noise_mat('gomme', (.012, .012, .013), (.035, .035, .036), 25, .9, .5); rnd = random.Random(seed); sp = s.spin[k]; sgn = 1 if k.endswith('L') else -1
        s.flat = empty('lambeaux', sp)
        for a0, a1, lift in((0, 62, .16), (150, 196, .24)):
            v, f = [], []; n = 16
            for i in range(n+1):
                u = i/n; a = R(lerp(a0, a1, u)); r = .285+lift*3*max(0, u-.6)**1.5+.02*rnd.random()
                for x, dr in((-.13, 0), (-.12+rnd.uniform(-.02, .03), .055), (.12+rnd.uniform(-.03, .02), .055), (.13, 0), (.11, -.02), (-.11, -.02)): v.append((x, (r+dr)*math.cos(a), (r+dr)*math.sin(a)))
            for i in range(n):
                for j in range(6): f.append((i*6+j, i*6+(j+1) % 6, i*6+6+(j+1) % 6, i*6+6+j))
            f += [tuple(range(5, -1, -1)), tuple(n*6+j for j in range(6))]; mesh('lambeau', v, f, rub, s.flat)
        return s.flat
    def tilt_flat(s, k=1.): s.body.rotation_euler = (R(1.4)*k, R(-2.6)*k, 0); s.body.location = (0, 0, -.035*k)

def wheel(r, w, parent, loc, rub, rimm):
    e = empty('roue', parent, loc); cyl(r, w, rub, e, axis='X', bevel=.05); cyl(r*.58, w+.02, rimm, e, axis='X', bevel=.02); cyl(r*.22, w+.05, rub, e, axis='X', bevel=.02)
    for i in range(8): cyl(.025, w+.05, rub, e, (0, r*.4*math.cos(i*math.pi/4), r*.4*math.sin(i*math.pi/4)), 'X', n=10)
    return e
def truck(cab=(.03, .16, .5), box_col=(.86, .87, .88)):
    """semi-remorque générique, avance vers -Y ; origine sous l'avant de la cabine"""
    e = empty('camion'); p = mat('cabine', cab, .35, .2, coat=1); w = mat('caisse', box_col, .45); d = mat('chassis', (.02, .02, .022), .6); ch = mat('chrome', (.6, .6, .62), .25, 1.); rb = mat('gomme2', (.02, .02, .02), .8); gl = mat('vitre', (.015, .02, .03), .04, coat=1)
    box((2.45, 2.2, 2.35), p, e, (0, 1.1, 2.0), .14); box((2.35, 1.6, .75), p, e, (0, 1.35, 3.45), .25); box((2.2, .05, .95), gl, e, (0, .0, 2.55), .02); box((2.47, .8, .7), gl, e, (0, .65, 2.5), .02)
    box((2.45, .3, .62), p, e, (0, .02, .72), .08); box((1.7, .06, .75), d, e, (0, -.02, 1.55), .02)
    for k in range(5): box((1.6, .05, .04), ch, e, (0, -.06, 1.28+k*.14), .01)
    hl = mat('phare', (1, .97, .9), .2, emit=7)
    for x in(-.95, .95): box((.38, .05, .2), hl, e, (x, -.14, .82), .03); box((.12, .25, .55), d, e, (x*1.42, .15, 2.6), .03)
    box((2.55, 13.2, 2.85), w, e, (0, 9.2, 2.65), .05); box((1.1, 14.5, .3), d, e, (0, 8.4, 1.0), .03); s = mat('bande', cab, .4); box((2.56, 13.0, .3), s, e, (0, 9.2, 1.75), .01)
    for y in(.95, 4.1, 11.2, 12.5, 13.8):
        for x in(-1.06, 1.06): wheel(.52, .32, e, (x, y, .52), rb, ch)
    return e

# ---------- mannequin ----------
class Dummy:
    """mannequin de crash-test articulé, regarde vers -Y, debout, pieds à z = 0, 1,75 m"""
    def __init__(s, parent=None, scale=1., vest=False, col=YEL):
        y = mat('jaune', col, .38, coat=.25); k = mat('joint', BLK, .55); wh = mat('blanc', (.85, .85, .85), .4); s.root = empty('mannequin', parent); s.root.scale = (scale,)*3; s.j = {}
        J = lambda n, p, l: s.j.setdefault(n, empty(n, s.j[p] if p else s.root, l))
        J('hip', None, (0, 0, .92)); ball(.135, k, s.j['hip'], (0, 0, 0), (1.12, .85, .8))
        J('chest', 'hip', (0, 0, .1)); c = s.j['chest']; limb((0, 0, 0), (0, 0, .14), .085, .1, k, c)
        o = ball(.19, y, c, (0, 0, .3), (1.05, .72, 1.05)); o2 = limb((-.12, 0, .4), (.12, 0, .4), .085, .085, y, c); ball(.14, y, c, (0, 0, .16), (1.05, .8, .9))
        def disc(par, loc, r, rot, dep=.012):   # repère damier
            q = empty('repere', par, loc); q.rotation_euler = rot; cyl(r, dep, wh, q, axis='Y', n=40)
            for a in(0, 180):
                v = [(0, -dep*.62, 0)]+[(r*.94*math.cos(R(a+i*10)), -dep*.62, r*.94*math.sin(R(a+i*10))) for i in range(10)]; mesh('q', v, [tuple(range(10, -1, -1))], k, q)
        s.disc = disc
        if not vest: disc(c, (0, -.139, .3), .055, (0, 0, 0))
        J('neck', 'chest', (0, 0, .47)); limb((0, 0, 0), (0, 0, .09), .045, .045, k, s.j['neck'])
        J('head', 'neck', (0, 0, .1)); h = s.j['head']; ball(.105, y, h, (0, -.005, .115), (.88, 1.05, 1.25)); ball(.055, y, h, (0, -.075, .045), (1, .8, .8)); torus(.0925, .006, k, h, (0, -.004, .16), n=48).scale = (1, 1.2, 1)
        for x in(-1, 1): disc(h, (x*.092, .0, .115), .032, (0, 0, x*R(90))); ball(.013, k, h, (x*.036, -.105, .125))
        for sd, x in(('L', 1), ('R', -1)):
            J('sh'+sd, 'chest', (x*.225, 0, .4)); ball(.066, k, s.j['sh'+sd]); limb((0, 0, -.05), (0, 0, -.235), .054, .046, y, s.j['sh'+sd])
            J('el'+sd, 'sh'+sd, (0, 0, -.28)); ball(.05, k, s.j['el'+sd]); limb((0, 0, -.045), (0, 0, -.2), .045, .036, y, s.j['el'+sd])
            J('ha'+sd, 'el'+sd, (0, 0, -.245)); q = s.j['ha'+sd]; ball(.036, k, q); ball(.05, y, q, (0, 0, -.06), (.55, .85, 1.1))
            for i in range(4): limb((0, -.03+i*.02, -.09), (x*-.012, -.032+i*.021, -.155-(.012 if i in(1, 2) else 0)), .0115, .01, y, q)
            limb((0, -.035, -.045), (x*-.01, -.07, -.09), .013, .011, y, q)
            J('le'+sd, 'hip', (x*.095, 0, -.04)); ball(.08, k, s.j['le'+sd]); limb((0, 0, -.07), (0, 0, -.35), .078, .058, y, s.j['le'+sd])
            J('kn'+sd, 'le'+sd, (0, 0, -.41)); ball(.06, k, s.j['kn'+sd]); limb((0, 0, -.055), (0, 0, -.33), .055, .04, y, s.j['kn'+sd])
            J('fo'+sd, 'kn'+sd, (0, 0, -.39)); q = s.j['fo'+sd]; ball(.045, k, q); limb((0, .035, -.045), (0, -.15, -.052), .042, .036, k, q)
        s.vest = []
        if vest:
            v = mat('gilet', (.62, 1., .03), .7, emit=.22); rf = mat('bande', (.8, .82, .85), .25, .6, emit=.12)
            s.vest = [ball(.2, v, c, (0, 0, .27), (1.13, .83, 1.2)), limb((-.13, 0, .41), (.13, 0, .41), .097, .097, v, c)]
            for z, rx in((.14, .198), (.26, .2275)):
                t = torus(1, .1, rf, c, (0, 0, z)); t.data.transform(Matrix.Diagonal((rx, rx*.735, .22, 1))); s.vest.append(t)
            for x in(-1, 1): s.vest.append(box((.035, .012, .26), rf, c, (x*.085, -.158, .36), .003, (R(-14), 0, 0))); s.vest.append(box((.035, .012, .26), rf, c, (x*.085, .158, .36), .003, (R(14), 0, 0)))
    def pose(s, sit=False, **kw):
        """angles en degrés (x, y, z) par articulation ; x négatif = vers l'avant (-Y) pour les membres qui pendent"""
        if sit: base = dict(leL=(-82, 0, 8), leR=(-82, 0, -8), knL=(62, 0, 0), knR=(62, 0, 0), shL=(-62, 0, -12), shR=(-62, 0, 12), elL=(-38, 0, 0), elR=(-38, 0, 0), chest=(-16, 0, 0), head=(14, 0, 0))
        else: base = {}
        base.update(kw)
        for n, o in s.j.items(): o.rotation_euler = tuple(R(a) for a in base.get(n, (0, 0, 0)))

# ---------- mains, chaussure, cockpit ----------
def fuse(objs, m, vox=.0035, it=8):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in objs]; bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); o = bpy.context.object
    a = o.modifiers.new('r', 'REMESH'); a.mode = 'VOXEL'; a.voxel_size = vox; a.use_smooth_shade = True; b = o.modifiers.new('s', 'SMOOTH'); b.iterations = it; b.factor = .5
    bpy.ops.object.modifier_apply(modifier='r'); bpy.ops.object.modifier_apply(modifier='s'); o.data.materials.clear(); o.data.materials.append(m); return o
def hand(kind='grip', parent=None, side=1, fore=(0, .5, -.35)):
    """grip : poing fermé sur une barre d'axe X passant par l'origine ; point : index tendu vers -Y (bout à l'origine)"""
    y = mat('main', YEL, .4, coat=.25); k = mat('jointm', BLK, .55); e = empty('main', parent); L = []; chain = lambda pts, r: [L.append(limb(a, b, r, r*.97, y)) for a, b in zip(pts, pts[1:])]
    if kind == 'grip':
        for i, x in enumerate((-.037, -.0125, .012, .036)): q = 1-(.12 if i in(0, 3) else 0); chain([(x, .05, .012), (x, .022, .045*q), (x, -.026, .04*q), (x, -.043*q, .002), (x, -.024, -.03)], .0125)
        chain([(side*.045, .055, -.012), (side*.054, .02, -.036), (side*.035, -.018, -.038)], .0145); L += [limb((-.028, .058, -.004), (.028, .058, -.004), .031, .031, y), limb((0, .06, -.005), (0, .1, -.03), .036, .03, y)]; w = Vector((0, .115, -.04))
    else:
        chain([(0, .1, 0), (0, .05, .004), (0, 0.011, 0)], .0115)
        for x in(.024, .047, .069): chain([(x, .1, .003), (x, .058, .008), (x, .062, -.024), (x, .092, -.028)], .0122)
        chain([(-.012, .14, -.012), (-.02, .095, -.03), (.012, .07, -.034)], .0135); L += [limb((.008, .13, 0), (.062, .13, 0), .03, .028, y), limb((.034, .14, 0), (.034, .19, -.004), .036, .031, y)]; w = Vector((.034, .205, -.005))
    h = fuse(L, y); h.parent = e; d = Vector(fore).normalized(); ball(.034, k, e, w); limb(w+d*.03, w+d*.42, .036, .055, y, e); limb(w+d*.06, w+d*.085, .0415, .0425, k, e); limb(w+d*.11, w+d*.12, .0435, .044, k, e); return e
def shoe(parent=None):
    """basket, cheville à l'origine, pointe vers -Y, semelle à z = -0,10"""
    e = empty('pied', parent); wh = mat('cuir', (.72, .72, .7), .55); so = mat('semelle', (.86, .85, .8), .6); rd = mat('deco', (.03, .2, .75), .5); gr = mat('dessous', (.03, .03, .03), .8); y = mat('jambe', YEL, .4, coat=.25); k = mat('jointp', BLK, .55)
    def loft(secs, m, sub=2):
        v, f = [], []; n = 16
        for yy, w, z0, z1, c in secs:
            for i in range(n):
                a = 2*math.pi*i/n; cx, cz = math.cos(a), math.sin(a); p = .62; v.append((c+w*math.copysign(abs(cx)**p, cx), yy, (z0+z1)/2+(z1-z0)/2*math.copysign(abs(cz)**p, cz)))
        for s_ in range(len(secs)-1):
            for i in range(n): f.append((s_*n+i, s_*n+(i+1) % n, s_*n+n+(i+1) % n, s_*n+n+i))
        f += [tuple(range(n-1, -1, -1)), tuple((len(secs)-1)*n+i for i in range(n))]; o = mesh('l', v, f, m, e, smooth=True); q = o.modifiers.new('s', 'SUBSURF'); q.levels = q.render_levels = sub; return o
    loft([(.075, .026, -.075, -.02, 0), (.06, .037, -.08, .035, 0), (.02, .042, -.08, .05, 0), (-.03, .042, -.08, .025, 0), (-.08, .045, -.08, -.012, .002), (-.13, .046, -.08, -.03, .004), (-.17, .04, -.08, -.042, .006), (-.19, .025, -.08, -.058, .008)], wh)
    loft([(.088, .026, -.1, -.062, 0), (.07, .042, -.102, -.06, 0), (0, .046, -.1, -.066, 0), (-.08, .05, -.1, -.066, .002), (-.15, .049, -.1, -.064, .005), (-.195, .036, -.096, -.058, .008), (-.207, .02, -.09, -.06, .008)], so); loft([(.08, .03, -.108, -.096, 0), (0, .042, -.108, -.096, 0), (-.1, .046, -.108, -.096, .003), (-.19, .03, -.104, -.092, .008)], gr)
    for i in range(5): limb((-.022, -.045-i*.019, .022-i*.0105), (.024, -.05-i*.019, .021-i*.0105), .0042, .0042, so, e)
    for sx in(-1, 1): limb((sx*.0425, -.0, -.055), (sx*.0425, -.045, .0), .006, .006, rd, e); limb((sx*.0425, .02, -.055), (sx*.043, -.025, .005), .006, .006, rd, e)
    s = empty('tibia', e, (0, .015, .03)); limb((0, 0, .0), (0, 0, .06), .036, .036, k, s); limb((0, 0, .07), (0, 0, .5), .042, .06, y, s); limb((0, 0, .1), (0, 0, .115), .046, .047, k, s); limb((0, 0, .135), (0, 0, .14), .0475, .048, k, s); e['s'] = 1; return e, s
class Cockpit:
    """poste de conduite vu du siège ; œil vers (0, .15, 1.2), regarde vers -Y"""
    def __init__(s, hands=True):
        s.root = empty('cockpit'); r = s.root; d = mat('planche', (.025, .026, .03), .6); d2 = mat('planche2', (.05, .052, .058), .5); a = mat('alu', (.55, .56, .58), .3, 1.); red = mat('accent', (.6, .01, .008), .4)
        box((1.9, .55, .16), d, r, (0, -.98, .8), .06); box((1.9, .3, .4), d2, r, (0, -.82, .56), .05); box((1.86, .012, .018), red, r, (0, -.697, .70), .004); box((.46, .2, .06), d, r, (0, -.76, 1.0), .03); box((1.9, .5, .07), d, r, (0, -.62, 1.70), .03)
        for x in(-1, 1): limb((x*.98, -1.25, .85), (x*.8, -.45, 1.70), .045, .045, d, r); box((.05, 1.4, .3), d, r, (x*1.0, -.3, .72), .02)
        scr = mat('ecran', (.004, .006, .01), .15, coat=1); box((.42, .02, .17), scr, r, (0, -.705, .915), .008, (R(-14), 0, 0)); s.sc = empty('ec', r, (0, -.692, .915)); s.sc.rotation_euler = (R(76), 0, R(180)); wt = mat('chiffres', (.95, .97, 1), .5, emit=2.2); cy = mat('cyan', (.05, .55, 1), .5, emit=2.5); s.redm = mat('alerte', (1, .03, .02), .5, emit=3)
        F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; F = F if os.path.exists(F) else None
        s.spd = text('130', .056, wt, s.sc, (0, -.022, .003), font=F); text('km/h', .016, wt, s.sc, (0, -.062, .003), font=F)
        for x, m_ in((-.135, cy), (.135, cy)):
            v, f = [], []; n = 40
            for i in range(n+1): an = R(225-i*270/n); v += [(x+.058*math.cos(an), .058*math.sin(an), .003), (x+.066*math.cos(an), .066*math.sin(an), .003)]
            mesh('arc', v, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)], m_, s.sc)
        s.ned = [empty('aig', s.sc, (x, 0, .004)) for x in(-.135, .135)]; [box((.05, .005, .002), s.redm, q, (.027, 0, 0), .001) for q in s.ned]; s.warn = text('!', .04, s.redm, s.sc, (.135, -.045, .004), font=F)
        s.col = empty('col', r, (0, -.47, .87)); s.col.rotation_euler = (R(-24), 0, 0); s.w = empty('volant', s.col); lea = mat('cuirv', (.02, .02, .022), .55); torus(.18, .0165, lea, s.w, axis='Y'); cyl(.056, .05, d2, s.w, (0, -.015, 0), 'Y', .014); torus(.05, .0022, a, s.w, (0, .012, 0), 'Y')
        for an in(0, 180, 270): q = empty('br', s.w); q.rotation_euler = (0, R(-an), 0); box((.135, .016, .036), a if an != 270 else d2, q, (.105, -.008, 0), .007)
        box((.03, .035, .012), red, s.w, (0, 0, .181), .004)   # repère midi
        box((2, 2.2, .04), d, r, (0, -.1, .3), .0)
        for x in(-1, 1): limb((x*.16, -.72, .52), (x*.12, .1, .56), .062, .085, mat('cuisse', YEL, .4, coat=.25), r)
        s.h = {}
        if hands:
            for n, an, sd in(('L', 172, 1), ('R', 8, -1)):
                q = empty('hh'+n, s.w); q.rotation_euler = (0, R(-an), 0); g = hand('grip', q, sd, (.0, .5, 0) if 0 else ((-.42 if n == 'L' else .42), .5, (.3 if n == 'L' else -.3)*(-1 if n == 'L' else 1)))
                g.location = (.18, 0, 0); g.rotation_euler = (0, R(90 if n == 'L' else 90), 0); s.h[n] = q
    def update(s, ang=0., speed=130):
        s.w.rotation_euler = (0, R(ang), 0); s.spd.data.body = str(int(speed)); s.ned[0].rotation_euler = (0, 0, R(225-speed*1.5)); s.ned[1].rotation_euler = (0, 0, R(225-speed*1.1))
# ---------- caméra, particules, rendu ----------
def vise(d):
    d = d.normalized(); x = d.cross(UP).normalized(); y = x.cross(d); return Matrix((x, y, -d)).transposed().to_4x4()
class Cam:
    def __init__(s, lens=32):
        c = bpy.data.cameras.new('c'); c.lens = lens; c.clip_start = .01; c.clip_end = 3000; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; s.o = link(bpy.data.objects.new('c', c)); bpy.context.scene.camera = s.o; s.d = c
    def at(s, p, t, roll=0, shake=0., f=0, lens=None):
        p, t = Vector(p), Vector(t)
        if shake: p = p+Vector([shake*(math.sin(f*a+b)+.6*math.sin(f*a*2.3+b)) for a, b in((1.1, 0), (1.37, 2), (1.73, 4))])
        s.o.matrix_world = Matrix.Translation(p) @ vise(t-p) @ Matrix.Rotation(R(roll), 4, 'Z')
        if lens: s.d.lens = lens
    def dof(s, dist, f=2.8): s.d.dof.use_dof = True; s.d.dof.focus_distance = dist; s.d.dof.aperture_fstop = f
class Puffs:
    """bouffées de fumée : liste de naissances (t0, pos, vitesse, taille finale, durée)"""
    def __init__(s, cam, items, col=(.75, .75, .77), dens=.5):
        s.cam = cam; m = puff_mat(col, dens); s.it = []
        bpy.ops.mesh.primitive_circle_add(vertices=24, radius=1, fill_type='NGON'); b = bpy.context.object; b.data.materials.append(m); me = b.data; bpy.data.objects.remove(b)
        for it in items:
            o = link(bpy.data.objects.new('p', me)); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; s.it.append((o, *it))
    def update(s, t, origin=(0, 0, 0)):
        q = s.cam.o.matrix_world.to_quaternion()
        for i, (o, t0, p, v, sz, life) in enumerate(s.it):
            u = (t-t0)/life
            if u <= 0 or u >= 1: o.location = (0, 0, -500); o.color = (1, 1, 1, 0); continue
            a = (t-t0); o.location = Vector(p)+Vector(v)*a*(1-.35*u)+Vector((0, 0, .25*a)); r = sz*(.25+.75*u**.5); o.scale = (r, r, r); o.rotation_euler = (q @ Euler((0, 0, i*1.7+a)).to_quaternion()).to_euler(); o.color = (1, 1, 1, min(1, u*8)*(1-u)**1.3)

def render(dur, update, out, only=None):
    """update(t, f) place toute la scène ; les transformations sont cuites en images-clés pour un vrai flou de mouvement"""
    sc = bpy.context.scene; n = round(dur*FPS); os.makedirs(out, exist_ok=True); sc.frame_start = -1; sc.frame_end = n+1
    todo = [f for f in(only if only is not None else range(n)) if not os.path.exists(f'{out}/{f:04d}.jpg')]
    if not todo: return
    objs = [o for o in bpy.data.objects]; keys = {o.name: {} for o in objs}
    fr = range(min(todo)-1, max(todo)+2) if only is None else sorted({g for f in todo for g in(f-1, f, f+1)})
    prev = {}
    for f in fr:
        update(f/FPS, f)
        for o in objs:
            m = o.matrix_basis.copy(); keys[o.name][f] = m
    for o in objs:
        ks = keys[o.name]; ms = list(ks.values())
        if all(max(abs(a-b) for r1, r2 in zip(m, ms[0]) for a, b in zip(r1, r2)) < 1e-7 for m in ms[1:]): continue
        o.rotation_mode = 'QUATERNION'; lq = None; act = bpy.data.actions.new('a'); ad = o.animation_data_create(); ad.action = act; data = []
        for f, m in ks.items():
            l, q, s = m.decompose()
            if lq is not None and q.dot(lq) < 0: q.negate()
            lq = q; data.append((f, l, q, s))
        for path, idx, nn in(('location', 1, 3), ('rotation_quaternion', 2, 4), ('scale', 3, 3)):
            for i in range(nn):
                fc = act.fcurve_ensure_for_datablock(o, path, index=i); fc.keyframe_points.add(len(data)); co = []
                for d in data: co += [d[0], d[idx][i]]
                fc.keyframe_points.foreach_set('co', co); fc.keyframe_points.foreach_set('interpolation', [1]*len(data)); fc.update()
    import time
    for f in todo:
        t0 = time.time(); update(f/FPS, f); sc.frame_set(f); sc.cycles.seed = f; sc.render.filepath = f'{out}/{f:04d}.jpg'; bpy.ops.render.render(write_still=True); print('IMG', out.split('/')[-1], f, round(time.time()-t0, 1), flush=True)
