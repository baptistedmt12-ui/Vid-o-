"""Plans 3D de la vidéo 025 « Tes freins lâchent en descente ». Usage : ASSETS=... python3 plans_freins.py <plan> <dossier_sortie> [secondes,...]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import plans_pneu as PP
from plans_pneu import traffic, dark_set, vis, sparks, spin_puffs, pedals, GREY, WHITE, GRAPH, BLUE
V = 25.; W = .36*V/.38
T = dict(p01=0, p02=1.5, p03=4.35, p04=6.0, p05=7.98, p06=9.78, p07=11.2, p08=13.65, p09=16.85, p10=18.62, p11=20.9, p12=22.7, p13=25.95, p14=28.7, p15=30.6, p16=32.95, p17=34.85, p18=37.1, p19=38.55, p20=40.4, p21=43.15, p22=45.4, p23=48.2, p24=50.1, p25=51.85, p26=54.75, p27=56.85, p28=58.15, fin=62.4)   # v2, calé sur la voix v2
DEC = dict(p07=.5, p09=.1)   # secondes sautées au début d'un plan pour garder le geste calé sur le mot
K = list(T); DUR = {a: T[b]-T[a] for a, b in zip(K, K[1:])}
def col(**k): reset(); montagne(**k)
def camion(): tr = truck(); m = mat('feuxr', (1, .02, .01), .4, emit=6); [box((.32, .05, .16), m, tr, (x, 15.84, 1.05), .02) for x in(-1, 1)]; box((2.3, .04, 2.5), mat('porte', (.6, .61, .63), .4), tr, (0, 15.82, 2.7), .02); return tr
def suivre(c, y, x=0., yaw=0.): c.root.location = (x, y, 0); c.root.rotation_euler = (0, 0, R(yaw))
def cockpit(ang, view, lens=22, speed=lambda t: 90, shake=.008, yaw=lambda t: 0, dx=lambda t: 0, seed=1, v=V, extra=None, voie=None, y0=0.):
    col(seed=seed, voie=voie); ck = Cockpit(); cam = Cam(lens); ex = extra() if extra else None
    def up(t, f):
        y = y0-(v(t) if callable(v) else v*t); ck.root.location = (dx(t), y, 0); ck.root.rotation_euler = (0, 0, R(yaw(t))); ck.update(ang(t), speed(t)); ex and ex(t, y)
        p, q = view(t); M = Matrix.Translation((dx(t), y, 0)) @ Matrix.Rotation(R(yaw(t)), 4, 'Z'); s = shake(t) if callable(shake) else shake; cam.at(M @ Vector(p), M @ Vector(q), shake=s, f=f, roll=ang(t)*.03)
    return up

def p01():
    col(seed=1); c = Car(); panneau((-2.35, -22, 0), 'pente'); tf = traffic([(WHITE, 0, 26, V)]); cam = Cam(28)
    def up(t, f):
        y = -V*t; suivre(c, y); c.set_spin(W*t); tf(t); k = ease(t/1.6); cam.at((lerp(4.4, 3.5, k), y+lerp(7.6, 6.4, k), lerp(2.7, 2.1, k)), (-.7, y-3.5, .7), shake=.01, f=f, roll=lerp(3, 0, k))
    return up
def pied_vide(tp, dur, view, cr=False):
    """le pied écrase le frein : résistance, puis la pédale tombe au plancher"""
    P, e, s = pedals(); cam = Cam(33); rd = P
    def up(t, f):
        k = ramp(t, 0, .35); a = ramp(t, .4, .6)*.3; hit = a+.7*ramp(t, tp, tp+.13); b = .5*ramp(t, tp+.5, tp+.62)-.5*ramp(t, tp+.72, tp+.82)+.5*ramp(t, tp+1.0, tp+1.12)-.5*ramp(t, tp+1.2, tp+1.3); hit -= b*(dur > 2)
        P['frein'].rotation_euler = (R(-24*hit), 0, 0); e.location = (.1, lerp(.16, lerp(-.03, -.165, hit), k), lerp(.1, lerp(.1, .035, hit), k)); e.rotation_euler = (R(lerp(4, lerp(-20, -14, hit), k)), 0, 0); s.rotation_euler = (R(lerp(-22, lerp(-12, -24, hit), k)), 0, 0)
        cam.at(*view(t), shake=.0012+.012*math.exp(-abs(t-tp-.1)*7)*(t > tp), f=f, roll=-5)
    return up
def p02(): return pied_vide(1.45, 2.75, lambda t: ((lerp(.66, .46, ease(t/2.75)), lerp(.5, .40, ease(t/2.75)), lerp(.32, .2, ease(t/2.75))), (.07, -.15, .05)))
def p03():
    def ex(): tr = camion(); return lambda t, y: setattr(tr, 'location', (0, -52-9*t, 0))
    return cockpit(lambda t: 6*math.sin(t*13), lambda t: ((.03, .28-.1*t, 1.27), (0, -1, .97)), speed=lambda t: 92+8*t, shake=.012, seed=2, extra=ex)
def bouton(tp):
    """bouton START/STOP rond"""
    b, ic, lamp, h = PP.button('reg'); [setattr(o, 'hide_render', True) for o in b.children]
    F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; al = mat('bague', (.6, .6, .63), .2, 1.); torus(.040, .004, al, None, (0, .013, 0), 'Y'); g = empty('g', b); cyl(.037, .02, mat('bt', (.03, .03, .034), .3, coat=.8), g, (0, .012, 0), 'Y', .004); Z = (R(90), 0, R(180))
    text('START', .0125, ic, g, (0, .0225, .012), Z, .0005, F); text('STOP', .0125, ic, g, (0, .0225, -.003), Z, .0005, F); text('MOTEUR', .0075, ic, g, (0, .0225, -.018), Z, .0005, F); led = mat('led', (.05, 1, .2), .4, emit=2.5); torus(.034, .0009, led, g, (0, .0222, 0), 'Y'); cam = Cam(50)
    def up(t, f):
        k = ramp(t, tp-.45, tp-.05); d = ramp(t, tp-.05, tp+.03)-ramp(t, tp+.12, tp+.22); back = ramp(t, tp+.18, tp+.55); b.location = (0, -.007*d, 0); h.location = Vector((-.010, .026-.007*d, -.012)).lerp(Vector((-.10, .10, -.13)), max(1-k, back)); h.rotation_euler = Vector((0, 1, 0)).rotation_difference(Vector((-.62, .62, -.72))).to_euler()
        on = t < tp; set_emit(ic, (.9, .92, .95), 1.1 if on else .25); set_emit(led, (.04, 1, .18) if on else (1, .02, .01), 2.2 if on else 1.4); lamp.data.energy = .06 if on else .05; lamp.data.color = (.05, 1, .2) if on else (1, .05, .02); q = ease(t/2.6); cam.at((lerp(.075, .04, q), lerp(.36, .27, q), lerp(.075, .05, q)), (0, 0, -.004), shake=.0008+.002*math.exp(-abs(t-tp)*9), f=f, roll=-3)
    return up
def p04(): return bouton(1.35)
def p05():
    d = lambda t: 3.4*ramp(t, .2, 1.9)
    return cockpit(lambda t: 2.2*math.sin(t*38)*(1 if t > .2 else 0), lambda t: ((.02, .2-.05*t, 1.24), (0, -1, .96)), speed=lambda t: 101+6*t, shake=.012, yaw=lambda t: 9*ramp(t, .1, .9), dx=d, seed=3)
def p06():
    col(seed=3); c = Car(); cam = Cam(30); sp = sparks(c, 4, 44); X = lambda t: 4.76-1.5*(1-ramp(t, 0, .38))+.07*math.sin(t*17)*(t > .4)
    def up(t, f):
        y = -V*t; suivre(c, y, X(t), 7*(1-ramp(t, .1, .5))+1.2*math.sin(t*15)); c.body.rotation_euler = (0, R(2.5*math.sin(t*13)), 0); c.set_spin(W*t); sp(t, (5.93, y-1.2, .62), t > .33); cam.at((8.0-.3*t, y+3.9-.5*t, 1.75), (5.1, y-1.5, .7), shake=.01+.05*math.exp(-abs(t-.36)*6), f=f, roll=-4)
    return up

def console():
    dark_set(80, 150); co = noise_mat('console', (.02, .021, .024), (.03, .031, .035), 300, .6, .2); box((.26, .75, .12), co, None, (0, 0, -.06), .03); al = mat('alu', (.6, .6, .63), .28, 1.); rd = mat('ac', (.6, .012, .01), .4, emit=.3)
    for x in(-1, 1): box((.006, .7, .004), al, None, (x*.112, 0, .002), .001); box((.36, .62, .12), noise_mat('siege', (.025, .026, .03), (.035, .036, .04), 200, .8, .3), None, (x*.36, .1, .0), .05); box((.008, .6, .01), rd, None, (x*.21, .1, .062), .003)
    return al, rd
def levier(prog, view, rel=None):
    al, rd = console(); e = empty('fm', None, (0, .17, .035)); lea = mat('cuir', (.018, .018, .02), .5); box((.05, .36, .008), mat('fente', (.004,)*3, .9), None, (0, .02, .001), .002); limb((0, 0, 0), (0, -.12, .012), .013, .013, al, e); limb((0, -.11, .011), (0, -.29, .03), .0165, .0185, lea, e); cyl(.0095, .03, al, e, (0, -.315, .0325), 'Y', .003); ball(.03, lea, e, (0, .0, -.015), (1, 1.3, 1)); h = hand('grip', e, -1, (-.5, .5, .42)); h.location = (0, -.215, .0215); h.rotation_euler = (0, 0, R(-90)); lp = mat('temoin', (1, .02, .01), .4, emit=.2); torus(.016, .0022, lp, None, (.075, -.27, .003)); text('P', .02, lp, None, (.075, -.27, .003), (0, 0, R(180)), .0008, '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'); cam = Cam(36)
    def up(t, f):
        a, sh = prog(t); e.rotation_euler = (R(-a), 0, 0); set_emit(lp, (1, .02, .01), .15+3*clamp(a/8)); cam.at(*view(t), shake=.0008+sh, f=f, roll=4)
    return up
def p07(): return levier(lambda t: (3+37*ramp(t, 2.1, 2.28)+1.5*math.sin(t*60)*(2.28 < t < 2.7), .012*math.exp(-abs(t-2.25)*7)*(t > 2.1)), lambda t: ((lerp(-.34, -.30, ease(t/3.1)), lerp(.50, .38, ease(t/3.1)), lerp(.40, .30, ease(t/3.1))), (.0, -.05, .07)))
def p17(): return levier(lambda t: (3+21*ramp(t, .55, 2.1), 0), lambda t: ((lerp(-.42, -.36, ease(t/2.3)), lerp(.22, .10, ease(t/2.3)), lerp(.30, .24, ease(t/2.3))), (.0, -.08, .07)))
def vitesses(prog, view, bras=(.35, .55, .5)):
    """levier de vitesses et grille en H ; prog(t) → (rapport affiché, x, y) avec x/y dans la grille (-1..1)"""
    al, rd = console(); F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; box((.2, .26, .006), mat('plq', (.012, .012, .014), .25, coat=.8), None, (0, 0, .003), .003); g = mat('rail', (.35, .35, .37), .4); it = [(0, 0, .0075, .104, .005, .002)]+[(x, 0, .0075, .005, .11, .002) for x in(-.05, 0, .05)]; merge_boxes(it, g); lt = {}
    for n, x, y in(('1', 1, -1), ('3', 0, -1), ('5', -1, -1), ('2', 1, 1), ('4', 0, 1), ('R', -1, 1), ('N', 1.62, 0)): m = mat('n'+n, (.8, .85, .9), .5, emit=.5); lt[n] = m; text(n, .034, m, None, (x*.05, y*.079, .008), (0, 0, R(180)), .0006, F)
    p = empty('lev', None, (0, 0, -.10)); limb((0, 0, .08), (0, 0, .235), .008, .007, al, p); cyl(.034, .06, mat('souf', (.02, .02, .022), .7), p, (0, 0, .125), r2=.012, bevel=.004); ball(.027, mat('pom', (.02, .02, .022), .25, coat=.8), p, (0, 0, .25), (1, 1, 1.1)); h = hand('grip', p, -1, bras); h.location = (0, .004, .262); cam = Cam(36)
    def up(t, f):
        n, x, y = prog(t); p.rotation_euler = (R(-y*17), R(x*14), 0)
        for k, m in lt.items(): on = k == n; set_emit(m, ((1, .06, .03) if n == 'N' else (.05, 1, .25)) if on else (.8, .85, .9), 3 if on else .35)
        cam.at(*view(t), shake=.0009, f=f, roll=-3)
    return up
VV = lambda D: lambda t: ((lerp(.27, .22, ease(t/D)), lerp(.33, .25, ease(t/D)), lerp(.47, .38, ease(t/D))), (.02, .0, .045))
def p09():
    def g(t): k = ramp(t, 1.2, 1.42); return ('N' if t > 1.36 else '4', 0, 1-k)
    return vitesses(g, VV(2.2))
def p15():
    def g(t):   # 4 → 3 → 2, calé sur « rétrograde » puis « une vitesse à la fois »
        if t < 1.2: return ('4' if t < .82 else '3', 0, 1-2*ramp(t, .62, .92))
        a, b = ramp(t, 1.55, 1.72), ramp(t, 1.7, 1.95); return ('3' if t < 1.85 else '2', a, -1+a+b)
    return vitesses(g, VV(2.6), (-.25, .9, .02))   # avant-bras bas : sinon il traverse la caméra en 3e

def p08():
    col(seed=4); c = Car(); tf = traffic([(WHITE, 3.5, -52, -12)]); cam = Cam(27); Y = lambda t: -(22*t-2.9*t*t); X = lambda t: 1.6*ramp(t, .3, 2.2)-.2; Z = lambda t: ramp(t, .1, 2.5, 0, 188)
    def wh(t, r): return Matrix.Translation((X(t), Y(t), 0)) @ Matrix.Rotation(R(Z(t)), 4, 'Z') @ Vector((r.choice((-.95, .95)), 1.3, .15))
    pf = spin_puffs(cam, np.arange(.15, 3.1, .04), wh, 2)
    def up(t, f):
        suivre(c, Y(t), X(t), Z(t)); c.body.rotation_euler = (0, R(5*math.sin(t*2.6)), 0)
        for k, o in c.spin.items(): o.rotation_euler = (W*t*.6 if 'Front' in k else 0, 0, 0)
        tf(t); k = ease(t/3.3); cam.at((lerp(-1.9, 1.2, k), Y(t)+lerp(8.6, 7.8, k), lerp(2.6, 4.2, k)), (X(t)*.8, Y(t)-.8, .5), shake=.02, f=f, roll=lerp(-4, 4, k)); pf.update(t)
    return up
def p10():
    col(seed=5); c = Car(); panneau((-2.35, -30, 0), 'pente'); cam = Cam(27)
    def up(t, f):
        y = -(V*t+3.2*t*t); suivre(c, y, .05*math.sin(t*4)); c.set_spin(W*t*(1+.1*t)); k = ease(t/2.1); cam.at((lerp(2.4, 1.5, k), y-lerp(8.2, 4.7, k), lerp(.55, .42, k)), (0, y, .72), shake=.02, f=f, roll=lerp(-5, 3, k))
    return up
def p11():
    col(seed=6); c = Car(); tr = camion(); cam = Cam(29); sp = lambda t: 26*t+4*t*t
    def up(t, f):
        y = -sp(t); suivre(c, y, .1*math.sin(t*5)); c.set_spin(W*t*1.1); c.braking(True); tr.location = (0, -53-12*t, 0); k = ease(t/1.6); cam.at((lerp(3.6, 2.6, k), y+lerp(6.4, 5.2, k), lerp(1.9, 1.5, k)), (-.7, y-5, .95), shake=.018, f=f, roll=lerp(-2, 4, k))
    return up
def p12():
    col(seed=7); c = Car(); tf = traffic([(GREY, 3.5, -95, -16)]); cam = Cam(29)
    def up(t, f):
        y = -V*t; suivre(c, y); c.set_spin(W*t); tf(t); k = ease(t/3.05); a = R(lerp(-28, -78, k)); r = lerp(7.6, 6.0, k); cam.at((r*math.cos(a)*.78, y+r*math.sin(a), lerp(2.5, 1.05, k)), (0, y, .75), shake=.007, f=f)
    return up
def p13():
    P, e, s = pedals(); cam = Cam(33); ts = [.62, .98, 1.30, 1.58, 1.84, 2.16, 2.44, 2.70]
    def up(t, f):
        k = ramp(t, 0, .4); hit = 0
        for i, a in enumerate(ts): am = max(.48, 1-.13*i); hit += am*(ramp(t, a-.1, a)-ramp(t, a+.08, a+.2))
        P['frein'].rotation_euler = (R(-21*hit), 0, 0); e.location = (.1, lerp(.16, lerp(-.02, -.15, hit), k), lerp(.1, lerp(.105, .042, hit), k)); e.rotation_euler = (R(lerp(4, lerp(-20, -15, hit), k)), 0, 0); s.rotation_euler = (R(lerp(-22, lerp(-10, -23, hit), k)), 0, 0); q = ease(t/2); cam.at((lerp(-.42, -.30, q), lerp(.50, .44, q), lerp(.26, .2, q)), (.06, -.13, .06), shake=.0012+.004*hit, f=f, roll=4)
    return up
def p14():
    col(seed=8); c = Car(ghost=True); cam = Cam(30); lq = mat('liquide', (.05, .5, 1), .4, emit=1); hd = mat('maitre', (.5, .5, .53), .35, .8); hot = mat('etr', (1, .05, .02), .4, emit=1); M = Vector((.35, -.95, .72)); box((.16, .24, .14), hd, c.body, M, .02); cyl(.05, .16, lq, c.body, M+Vector((0, 0, .14)), bevel=.01); dots = []
    for x in(-1, 1):
        for y in(-1.485, 1.31):
            pts = [M, Vector((x*.12, -.9, .34)), Vector((x*.12, y*.86, .30)), Vector((x*.74, y, .36))]
            for a, b in zip(pts, pts[1:]): limb(a, b, .017, .017, lq, c.body)
            cyl(.17, .03, hot, c.steer[('Front' if y < 0 else 'Rear')+('L' if x > 0 else 'R')], (-x*.09, 0, 0), 'X', .004)
            for i in range(3): dots.append((ball(.045, lq, c.body), pts, i/3))
    def up(t, f):
        y = -V*t; suivre(c, y); c.set_spin(W*t*.8); pu = max(0, math.sin(t*9.2)); lv = clamp(t/1.8); set_emit(lq, (.04, .45, 1), 1.2+5*pu*(.3+.7*lv)); set_emit(hot, (1, .05, .02), .3+3.5*lv*pu)
        for o, pts, ph in dots:
            u = ((t*1.1+ph) % 1)*3; i = min(2, int(u)); o.location = pts[i].lerp(pts[i+1], u-i)
        k = ease(t/2.1); an = R(lerp(-60, -36, k)); cam.at((6.0*math.cos(an), y+6.2*math.sin(an), 2.3), (0, y-.35, .5), shake=.005, f=f)
    return up
def p16():
    """frein moteur : voiture transparente, moteur qui retient"""
    m0, r0 = PP.road, PP.V; PP.road = lambda **k: col(seed=9); up = PP.s14(); PP.road = m0; return up
def p18():
    col(seed=10); c = Car(); cam = Cam(36); blk = lambda t: ramp(t, .15, .3)-ramp(t, .85, 1.05); acc = [0.]; dt = 1/240
    for i in range(int(3/dt)): acc.append(acc[-1]+W*(1-blk(i*dt))*dt)
    rnd = random.Random(3); pf = Puffs(cam, [(.2+i*.03, (1.0+rnd.uniform(-.1, .2), 1.55, .1), (rnd.uniform(0, .6), rnd.uniform(1, 4), rnd.uniform(.1, .6)), rnd.uniform(.3, .7), rnd.uniform(.4, .8)) for i in range(26)], (.85, .85, .87), .5); par = [o for o, *_ in pf.it]
    def up(t, f):
        y = -V*t; b = blk(t); suivre(c, y, .1*b*math.sin(t*20), 1.5*b*math.sin(t*9)); a = acc[int(clamp(t, 0, 2.9)/dt)]+(W*t if t < 0 else 0)
        for k, o in c.spin.items(): o.rotation_euler = (a if 'Rear' in k else W*t, 0, 0)
        k = ease(t/1.8); cam.at((lerp(3.1, 2.7, k), y+lerp(3.4, 2.9, k), .6), (.9, y+1.2, .46), shake=.008+.012*b, f=f, roll=3); pf.update(t)
        for o in par:
            if o.location.z > -100: o.location.y += y
    return up
def p19(): return PP.press(.86, 'warn', lambda t: ((1, .02, .01), .35, .0), lambda t: ((1, .02, .008), 3.2, .5) if (t*2.6) % 1 < .55 else ((1, .02, .01), .35, .02))
def p20():
    col(seed=11); c = Car(); w = traffic([(GREY, 3.5, 40, -13)]); cam = Cam(29); m = bpy.data.materials.new('onde'); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (1, .75, .1, 1); e.inputs[1].default_value = 1.6; tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); oi = N.new('ShaderNodeObjectInfo'); L.new(oi.outputs['Alpha'], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], o.inputs[0]); rg = []
    for i in range(4): q = torus(1, .035, m, None, axis='Y', n=80); q.visible_shadow = False; rg.append(q)
    def up(t, f):
        y = -V*.9*t; suivre(c, y); c.set_spin(W*t); c.blink((t*2.4) % 1 < .55); w(t); hk = 1 if (.2 < t < .95 or 1.15 < t < 2.5) else 0
        for i, q in enumerate(rg): u = (t*1.5+i/4) % 1; q.location = (0, y-2.4-2.6*u, .6+.35*u); r = .22+.95*u; q.scale = (r, 1, r); q.color = (1, 1, 1, .75*(1-u)*min(1, u*6)*hk)
        k = ease(t/2.8); cam.at((lerp(3.3, 2.5, k), y-lerp(8.4, 7.4, k), lerp(1.7, 1.25, k)), (0, y-1, .8), shake=.008, f=f, roll=2)
    return up

VX = -5.9     # axe du lit de graviers
def gravel(n=170, seed=2):
    rnd = random.Random(seed); m = noise_mat('caillou', (.35, .3, .22), (.62, .55, .43), 30, 1, 0); L = []
    for i in range(n): r = rnd.uniform(.02, .065); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r); o = bpy.context.object; o.data.materials.append(m); L.append((o, rnd.random(), rnd.choice((-1, 1)), rnd.choice((-1.45, 1.35)), Vector((rnd.uniform(.4, 3.2), rnd.uniform(-1., 5.5), rnd.uniform(1.2, 4.6)))))
    def up(t, pos, k):
        """pos(t) → (x, y) de la voiture ; k(t) = intensité (0..1)"""
        for o, ph, sd, wy, v in L:
            P_ = .75; b = math.floor(t/P_-ph)*P_+ph*P_; a = t-b; q = k(b)
            if q <= .02 or b < 0: o.location = (0, 0, -90); continue
            x, y = pos(b); z = .1+v.z*q*a-4.9*a*a; o.location = (x+sd*(.95+v.x*q*a), y+wy+v.y*q*a*.4, z) if z > 0 else (0, 0, -90); o.rotation_euler = (a*9, a*7, 0)
    return up
def poussiere(cam, pos, k, t1, seed=4, t0=0.):
    rnd = random.Random(seed); it = []
    for t in np.arange(t0, t1, .014):
        if k(t) > .05: x, y = pos(t); it.append((t, (x+rnd.choice((-1, 1))*rnd.uniform(.8, 1.2), y+rnd.uniform(-1.2, 1.8), .2), (rnd.uniform(-1.5, 1.5), rnd.uniform(-2, 1.5), rnd.uniform(.8, 2.4)), rnd.uniform(.9, 2.1)*(.4+.6*k(t)), rnd.uniform(1., 1.8)))
    return Puffs(cam, it, (.95, .86, .70), .95)
def p21():
    vy = -78; col(seed=12, voie=vy); c = Car(); panneau((-2.45, vy+39, 0), 'detresse', s=1.5); cam = Cam(29); X = lambda t: VX*ramp(t, 1.35, 3.1)
    def up(t, f):
        y = -24*t; suivre(c, y, X(t), (X(t+.03)-X(t-.03))/.06*2.2); c.set_spin(W*t); c.blink((t*2.4) % 1 < .55); k = ease(t/2.6); cam.at((lerp(2.6, -.5, k), y+lerp(7.6, 7.0, k), lerp(2.2, 2.9, k)), (lerp(-1.2, -4.0, k), y-5, .9), shake=.01, f=f)
    return up
def p22():
    vy = -10; col(seed=12, voie=vy); c = Car(); cam = Cam(27); Y = lambda t: 34-25*min(t, 1.35)-(0 if t < 1.35 else 25*(t-1.35)-4.*(t-1.35)**2); X = lambda t: VX*ramp(t, .0, 1.15); pos = lambda t: (X(t), Y(t)); k_ = lambda t: ramp(t, 2.0, 2.15); g = gravel(); pf = poussiere(cam, pos, k_, 2.6)
    def up(t, f):
        s = k_(t); suivre(c, Y(t), X(t), -5*(ramp(t, 0, .4)-ramp(t, .8, 1.2))); c.body.location = (0, 0, -.06*s+.02*s*math.sin(t*50)); c.set_spin(W*t); c.blink((t*2.4) % 1 < .55); g(t, pos, k_); k = ease(t/2.6); cam.at((lerp(-2.6, -3.4, k), -43+2*t, lerp(3.4, 1.7, k)), (-5.6, lerp(-14, -16, k), .4), shake=.006+.02*s, f=f); pf.update(t)
    return up
def p23():
    vy = 6; k = lambda t: ramp(t, 1.25, 1.5); up = cockpit(lambda t: 1.6*math.sin(t*19)*(1+2*k(t)), lambda t: ((.03, .24-.08*t, 1.26), (0, -1, .97)), speed=lambda t: 88-6*t, shake=lambda t: .006+.018*k(t), dx=lambda t: VX, seed=12, v=21, voie=vy, y0=22.)
    return up
def p24():
    vy = 40; col(seed=13, voie=vy); c = Car(); cam = Cam(30); Y = lambda t: 13*(1-ease(clamp(t/1.5)**.62))-20 if t >= 0 else -7-18*t; pos = lambda t: (VX, Y(t)); k_ = lambda t: clamp(1-t/1.35)**.7 if t > -.5 else 1; g = gravel(230, 5); G = lambda t: g(t+1, lambda b: pos(b-1), lambda b: k_(b-1)); pf = poussiere(cam, pos, k_, 1.4, t0=-1.)
    tr = noise_mat('ornier', (.2, .165, .12), (.36, .31, .24), 14, 1, 1., 4); [mesh('trace', [(VX+x-.16, -21, .115), (VX+x+.16, -21, .115), (VX+x+.16, 25, .115), (VX+x-.16, 25, .115)], [(0, 1, 2, 3)], tr) for x in()]
    def up(t, f):
        q = ease(t/1.4); suivre(c, Y(t), VX); c.root.location.z = -.05-.13*q; c.body.rotation_euler = (R(2.2*math.sin(clamp(t/1.5)*math.pi)), R(.8*math.sin(t*20)*(1-q)), 0); c.set_spin(-Y(t)/.38); c.blink((t*2.4) % 1 < .55); G(t); k = ease(t/1.7); cam.at((lerp(-2.4, -2.7, k), lerp(-26.5, -25.6, k), lerp(.85, 1.15, k)), (VX+.35, Y(t)*.5-10.6, .55), shake=.012*(1-q)+.002, f=f, roll=-3); pf.update(t)
    return up
def p25():
    P, e, s = pedals(); cam = Cam(33); rd = mat('croix', (1, .012, .006), .4, emit=1.3); X = empty('X', None, (.2, -.03, .25)); X.rotation_euler = (0, 0, R(-35))
    for a in(45, -45): box((.19, .016, .03), rd, X, (0, 0, 0), .006, (0, R(a), 0))
    def up(t, f):
        hit = .35+.05*math.sin(t*3); P['frein'].rotation_euler = (R(-12*hit), 0, 0); e.location = (.1, lerp(-.03, -.105, hit), lerp(.1, .065, hit)); e.rotation_euler = (R(lerp(-20, -30, hit)), 0, 0); s.rotation_euler = (R(-10), 0, 0); z = ramp(t, 1.62, 1.77)*(1+.25*math.sin(clamp((t-1.77)/.25)*math.pi)); X.scale = (max(z, .001),)*3; q = ease(t/2.7); cam.at((lerp(.60, .46, q), lerp(.52, .46, q), lerp(.30, .24, q)), (.06, -.12, .10), shake=.001, f=f, roll=-4)
    return up
def p26():
    col(seed=14); c = Car(); cam = Cam(38); hot = mat('disquechaud', (.12, .11, .11), .45, .4); rnd = random.Random(5); c.braking(True)
    for o in c.objs:
        if 'BrakeDisc' in o.name: [setattr(sl, 'material', hot) for sl in o.material_slots]
    gl = bpy.data.lights.new('g', 'POINT'); gl.color = (1, .16, .02); gl.shadow_soft_size = .1; gb = link(bpy.data.objects.new('g', gl)); gb.parent = c.root; gb.location = (.72, -1.485, .38); D = 2.2
    pf = Puffs(cam, [(.45+i*.035, (1.08, -1.4+rnd.uniform(-.2, .2), .45+rnd.uniform(-.2, .25)), (rnd.uniform(.05, .3), rnd.uniform(1.2, 3.4), rnd.uniform(.5, 1.1)), rnd.uniform(.25, .6), rnd.uniform(.6, 1.1)) for i in range(46)], (.8, .8, .8), .5); par = [o for o, *_ in pf.it]
    def up(t, f):
        y = -V*.7*t; h = ramp(t, .1, 1.5); suivre(c, y); c.set_spin(4.2*t); set_emit(hot, (1, lerp(.03, .16, h), .008), 7*h+.02); gl.energy = 26*h; k = ease(t/2.15); cam.at((lerp(2.75, 2.15, k), y+lerp(-2.75, -2.25, k), .52), (.95, y-1.47, .4), shake=.004, f=f, roll=2); pf.update(t)
        for o in par:
            if o.location.z > -100: o.location.y += y
    return up
def p27(): return pied_vide(.86, 1.54, lambda t: ((lerp(.56, .44, ease(t/1.5)), lerp(.28, .20, ease(t/1.5)), lerp(.16, .11, ease(t/1.5))), (.07, -.17, .06)))
def p28():
    PP.calm(5); mo = bpy.data.objects; c = Car(driver=False); c.root.rotation_euler = (0, 0, R(38)); c.root.location = (.5, 1.6, 0); d = Dummy(); d.root.location = (-.55, -1.35, 0); cam = Cam(31); sommets(3)
    def up(t, f):
        w = math.sin(t*9); a = ramp(t, .15, .5)*(1-ramp(t, 1.9, 2.2)); p = ramp(t, 2.2, 2.55)
        d.pose(shR=(-12, lerp(0, 150, a)+16*w*a, 0), elR=(-10-20*a, 12*w*a, 0), shL=(-8-70*p, 0, -10), elL=(-14-8*p, 0, 0), chest=(4*p, 0, 5*w*a), head=(4*p, 8*p, 6*w*a), leL=(-3, 0, 4), leR=(3, 0, -4)); d.root.rotation_euler = (0, 0, R(-6))
        q = ease(t/4.4); cam.at((lerp(-1.6, -.7, q), lerp(-6.9, -5.2, q), lerp(1.15, 1.35, q)), (lerp(-.1, -.4, q), -.6, lerp(.95, 1.08, q)), shake=.004, f=f)
    return up

if __name__ == '__main__':
    n, out = sys.argv[1:3]; u = globals()[n](); d = round(DEC.get(n, 0)*FPS); N = round(T[K[K.index(n)+1]]*FPS)-round(T[n]*FPS)
    only = [min(int(float(x)*FPS), d+N-1) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else range(d, d+N)
    render((d+N)/FPS, u, out, only)   # images numérotées en temps local du plan : seules les manquantes sont rendues
