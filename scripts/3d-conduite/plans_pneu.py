"""Plans 3D de la vidéo 024 « Ton pneu éclate ». Usage : ASSETS=... python3 plans_pneu.py <plan> <dossier_sortie> [images,séparées]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
V = 33.; W = .33*V/.38   # vitesse (m/s), rotation des roues (réduite : évite l'effet stroboscopique)
# début de chaque plan, calé sur les mots de la voix
T = dict(s01=0, s02=1.95, s03=3.93, s04=4.66, s05=6.6, s06=9.55, s07=12.3, s08=14.5, s09=17.05, s10=19.6, s11=22.5, s12=25.35, s13=27.4, s14=30.5, s15=32.35, s16=35.25, s17=36.9, s18=38.55, s19=41.45, s20=43.4, s21=45.35, s22=47.65, s23=49.3, s24=52.4, s25=55.3, s26=58.25, fin=62.4)
K = list(T); DUR = {a: T[b]-T[a] for a, b in zip(K, K[1:])}
DARK = mat
GREY, WHITE, GRAPH, BLUE = (.32, .34, .36), (.75, .75, .74), (.03, .032, .036), (.02, .09, .35)

def road(**k): reset(); sky(1.); return highway(**k)
def traffic(items):
    """voitures secondaires : (couleur, voie x, y0, vitesse)"""
    L = []
    for col, x, y, v in items: c = Car(col, driver=False, metal=.5); L.append((c, x, y, v))
    def up(t):
        for c, x, y, v in L: c.root.location = (x, y-v*t, 0); c.set_spin(W*t)
    return up
def dark_set(key=60, rim=90, col=(1, .95, .88), rc=(.45, .65, 1)):
    reset(); studio(); area((-.9, -.1, 1.1), (0, 0, 0), key*.35, .6, col); area((1.0, .5, .9), (0, 0, 0), rim*.35, .4, rc); area((.2, 1.3, .8), (0, 0, .1), key*.16, .8, (1, 1, 1))
def vis(o, on):
    if 's0' not in o: o['s0'] = list(o.scale)
    o.scale = [v*(1 if on else 1e-4) for v in o['s0']]; o.hide_render = not on
def chunks(n, o, seed, g=9.8):
    rnd = random.Random(seed); m = noise_mat('eclats', (.012, .012, .013), (.03, .03, .03), 30, .9, .4); L = []
    for i in range(n):
        s = rnd.uniform(.035, .1); q = box((s*rnd.uniform(1, 2.4), s, s*.3), m, None, (0, 0, -90), .004)
        for v in q.data.vertices: v.co += Vector([rnd.uniform(-.3, .3)*s for _ in range(3)])
        L.append((q, Vector((rnd.uniform(.5, 4), rnd.uniform(-3, 7), rnd.uniform(1, 6))), Vector([rnd.uniform(-14, 14) for _ in range(3)])))
    def up(t, base):
        for q, v, w in L:
            if t <= 0: q.location = (0, 0, -90); continue
            p = Vector(o)+v*t; p.z = max(.03, p.z-g*t*t/2); q.location = p+Vector(base); q.rotation_euler = tuple(w*min(t, 1.4))
    return up

def s01():
    road(); c = Car(); tr = truck(); tf = traffic([(WHITE, 7, -19, V+4), (GRAPH, 3.5, 24, V+2)]); cam = Cam(30)
    def up(t, f):
        y = -V*t; c.root.location = (.04*math.sin(t*3), y, 0); c.set_spin(W*t); tr.location = (0, y+15-1.2*t, 0); tf(t)
        k = ease(t/2.1); cam.at((lerp(3.9, 2.9, k), y+lerp(-6.4, -4.7, k), lerp(.7, 1.1, k)), (.1, y-.2, .72), shake=.012, f=f, roll=lerp(-3, 1, k))
    return up
def s02():
    road(seed=2); c = Car(); tf = traffic([(GREY, 7, 14, V+5)]); fl = c.blow('FrontL'); cam = Cam(34); tb = .55; rnd = random.Random(1)
    ch = chunks(26, (1.05, -1.5, .4), 4); pf = Puffs(cam, [(tb+i*.018, (1.05+rnd.uniform(-.1, .3), -1.5+rnd.uniform(-.3, .3), rnd.uniform(.1, .7)), (rnd.uniform(.5, 3), rnd.uniform(0, 4), rnd.uniform(0, 1.4)), rnd.uniform(.4, 1.0), rnd.uniform(.35, .9)) for i in range(34)], (.8, .8, .82), .6)
    par = [o for o, *_ in pf.it]
    def up(t, f):
        y = -V*t; b = t >= tb; vis(c.tyre['FrontL'], not b)
        for o in fl.children: vis(o, b)
        q = clamp((t-tb)/.12); c.tilt_flat(q); c.root.location = (.12*q*math.sin((t-tb)*11), y, 0); c.body.location.z += .02*q*math.sin(t*50); c.set_spin(W*t); tf(t)
        ch(t-tb, (0, y, 0)); sh = .012+.09*math.exp(-max(0, t-tb)*3.2)*b
        k = ease(t/2); cam.at((lerp(3.1, 2.75, k), y+lerp(-3.7, -3.1, k), .62), (.85, y-1.35, .47), shake=sh, f=f, roll=-4)
        pf.update(t)
        for o in par:
            if o.location.z > -100: o.location.y += y
    return up
def cockpit_shot(ang, view, lens=22, speed=lambda t: 130, shake=.01, yaw=lambda t: 0, dx=lambda t: 0, seed=1, v=V, fl=True):
    road(seed=seed); ck = Cockpit(); cam = Cam(lens); tf = traffic([(WHITE, 3.5, -34, V-3), (GRAPH, 0, -75, V-4)])
    def up(t, f):
        y = -v*t; ck.root.location = (dx(t), y, 0); ck.root.rotation_euler = (0, 0, R(yaw(t))); ck.update(ang(t), speed(t)); tf(t)
        p, q = view(t); M = Matrix.Translation((dx(t), y, 0)) @ Matrix.Rotation(R(yaw(t)), 4, 'Z'); s = shake(t) if callable(shake) else shake
        cam.at(M @ Vector(p), M @ Vector(q), shake=s, f=f, roll=ang(t)*.04)
    return up
def s03(): return cockpit_shot(lambda t: 13*math.sin(t*24)+5*math.sin(t*41), lambda t: ((.03, .28-.12*t, 1.27), (0, -1, .98)), shake=.02, seed=3)
def s06():
    a = lambda t: 4*math.sin(t*15)*(t < .9)+ramp(t, .95, 1.35, 0, -118)
    return cockpit_shot(a, lambda t: ((.05, .26, 1.27), (0, -1, .99)), shake=lambda t: .006+.02*(t > 1), yaw=lambda t: -ramp(t, 1.15, 2.7, 0, 40), dx=lambda t: -ramp(t, 1.2, 2.9, 0, 3.), seed=4)
def s11():
    a = lambda t: 7*math.sin(t*17)*math.exp(-t*1.6)+1.2*math.sin(t*21)
    return cockpit_shot(a, lambda t: ((.1-.08*ease(t/2.6), lerp(.16, .02, ease(t/2.6)), 1.2), (0, -.62, .9)), lens=25, speed=lambda t: 128-2*t, shake=.007, seed=5)

def pedals():
    dark_set(75, 150); fl = mat('sol', (.02, .021, .024), .8); al = mat('alu', (.6, .6, .63), .28, 1.); rb = mat('caout', (.018, .018, .02), .7); box((1.4, 1.2, .04), fl, None, (0, -.1, -.13), .01); q = box((1.4, .9, .04), fl, None, (0, -.47, .1), .01); q.rotation_euler = (R(62), 0, 0)
    for i in range(12): box((1.3, .008, .008), rb, None, (0, .35-i*.05, -.108), .003)
    P = {}
    for n, x, w, h in(('frein', .1, .12, .075), ('acc', -.12, .062, .17)):
        e = empty(n, None, (x, -.34, .33)); limb((0, 0, 0), (0, .10, -.27), .011, .011, al, e); g = empty('pad', e, (0, .115, -.3)); g.rotation_euler = (R(-28), 0, 0); box((w, .014, h), al, g, (0, 0, 0), .006)
        for i in range(5): box((w*.86, .012, h*.1), rb, g, (0, .009, h*(-.36+.18*i)), .003)
        P[n] = e
    e, s = shoe(); e.rotation_mode = 'XYZ'; return P, e, s
def s04():
    P, e, s = pedals(); cam = Cam(33)
    def up(t, f):
        k = ramp(t, .12, .5)*(1-0*t); hit = ramp(t, .82, .95); wob = .004*math.sin(t*46)*(t > .95)
        P['frein'].rotation_euler = (R(-12*hit)+wob, 0, 0); e.location = (.1, lerp(.16, lerp(-.03, -.105, hit), k)+wob, lerp(.1, lerp(.1, .065, hit), k)); e.rotation_euler = (R(lerp(4, lerp(-20, -30, hit), k)), 0, 0); s.rotation_euler = (R(lerp(-22, lerp(-12, -8, hit), k)), 0, 0)
        q = ease(t/2); cam.at((lerp(.62, .5, q), lerp(.5, .42, q), lerp(.30, .22, q)), (.07, -.13, .06), shake=.0015+.012*math.exp(-abs(t-.95)*7)*(t > .9), f=f, roll=-5)
    return up
def s13():
    P, e, s = pedals(); cam = Cam(33); rd = mat('croix', (1, .012, .006), .4, emit=1.3); X = empty('X', None, (.1, -.11, .2))
    for a in(45, -45): box((.17, .016, .028), rd, X, (0, 0, 0), .006, (0, R(a), 0))
    X.rotation_euler = (0, 0, R(-50))
    def up(t, f):
        k = ramp(t, .85, 2.1); P['acc'].rotation_euler = (R(-11*(1-k)), 0, 0); e.location = (-.12, lerp(-.10, .0, k), lerp(.065, .105, k)); e.rotation_euler = (R(lerp(-29, -17, k)), 0, 0); s.rotation_euler = (R(lerp(-8, -16, k)), 0, 0)
        z = ramp(t, 2.05, 2.2)*(1+.25*math.sin(clamp((t-2.2)/.25)*math.pi)); X.scale = (max(z, .001),)*3; q = ease(t/3.1); cam.at((lerp(-.52, .34, q*.75), lerp(.5, .55, q), lerp(.28, .3, q)), (-.02, -.13, .07), shake=.001, f=f, roll=3)
    return up

def spin_puffs(cam, times, wh, seed, sz=(.6, 1.3)):
    rnd = random.Random(seed); return Puffs(cam, [(t+rnd.random()*.02, wh(t, rnd), (rnd.uniform(-1, 1), rnd.uniform(-5, 0), rnd.uniform(.2, .9)), rnd.uniform(*sz), rnd.uniform(.6, 1.2)) for t in times], (.82, .82, .84), .42)
def s05():
    road(seed=6); c = Car(); c.blow('FrontL'); tf = traffic([(WHITE, 7, -10, 20)]); cam = Cam(27); c.braking(True)
    Y = lambda t: -(24*t-3.3*t*t); X = lambda t: 1.9*ease(t/2.6); Z = lambda t: ramp(t, .1, 2.9, 0, 560)
    def wh(t, r): a = R(Z(t)); p = Vector((r.choice((-.95, .95)), r.choice((-1.4, 1.3)), .15)); return Matrix.Translation((X(t), Y(t), 0)) @ Matrix.Rotation(a, 4, 'Z') @ p
    pf = spin_puffs(cam, np.arange(.25, 2.8, .035), wh, 2)
    def up(t, f):
        c.root.location = (X(t), Y(t), 0); c.root.rotation_euler = (0, 0, R(Z(t))); c.body.rotation_euler = (0, R(5*math.sin(t*2.4)), 0); c.set_spin(1.2*t); tf(t)
        k = ease(t/3); cam.at((lerp(-3.8, 1., k), Y(t)*.96+lerp(9.5, 8.5, k), lerp(3.1, 5.2, k)), (X(t), Y(t)-.6, .5), shake=.03, f=f, roll=lerp(-5, 5, k)); pf.update(t)
    return up
def s07():
    road(seed=7); c = Car(); c.blow('FrontL'); cam = Cam(26)
    def up(t, f):
        y = -21*t; a = 640*ease(t/2.5)*.9; h = 1.55*abs(math.sin(clamp(t/2.3)*math.pi*1.5))+.1; r = R(a); M = Matrix.Translation((-.6*t, y, h+.55)) @ Matrix.Rotation(R(18*t), 4, 'Z') @ Matrix.Rotation(r, 4, 'Y') @ Matrix.Translation((0, 0, -.6)); c.root.matrix_basis = M; c.set_spin(9*t)
        k = ease(t/2.2); cam.at((lerp(-2.6, 1.2, k), y+lerp(-9.5, -8, k), lerp(.7, 1.5, k)), (-.3, y, 1.25), shake=.03, f=f, roll=lerp(6, -4, k))
    return up

def parked(seed=8, flat=True, door=0, x=-3.35, blink=True):
    c = Car(driver=False); c.root.location = (x, 0, 0)
    if flat: c.blow('FrontL'); c.tilt_flat(1.)
    if door: c.door('R', door)
    return c
def s08():
    road(seed=8); c = parked(); d = Dummy(vest=False); al = mat('cle', (.6, .6, .62), .25, 1.); cam = Cam(33); tr = truck(); tf = traffic([(GREY, 3.5, 30, 34)])
    d.root.location = (-1.72, -1.5, -.42); d.root.rotation_euler = (0, 0, R(-90)); key = empty('cle', None, (-2.2, -1.485, .38))
    for a in(0, 90): q = box((.05, .5, .035), al, key, (0, 0, 0), .008, (R(a), 0, 0))
    sp = wheel(.36, .22, None, (-1.35, -.1, .14), mat('g', (.02,)*3, .8), mat('j', (.6, .6, .62), .3, 1)); sp.rotation_euler = (0, R(86), 0)
    def up(t, f):
        w = math.sin(t*7); key.rotation_euler = (R(24*w), 0, 0); d.pose(leL=(-88, 0, 10), knL=(92, 0, 0), leR=(-5, 0, -6), knR=(92, 0, 0), foR=(40, 0, 0), chest=(18+3*w, 0, 0), head=(6, 0, 0), shL=(-62-9*w, 0, -6), shR=(-58+9*w, 0, 6), elL=(-22, 0, 0), elR=(-24, 0, 0)); c.blink(t*1.5 % 1 < .5); tf(t); tr.location = (3.5, 90-22*t, 0)
        k = ease(t/2.5); cam.at((lerp(1.9, 1.3, k), lerp(-4.6, -4.3, k), lerp(1.25, 1.05, k)), (-1.75, -1.1, .62), shake=.004, f=f, roll=2)
    return up
def s09():
    road(seed=8); c = parked(); d = Dummy(vest=False); tr = truck(); cam = Cam(26); tf = traffic([(WHITE, 3.5, 40, 38)]); d.root.location = (-1.85, -1.6, 0)
    def up(t, f):
        y = 30-33*(t-.05); tr.location = (.02, y, 0); tf(t); hit = ramp(t, .85, 1.05); back = ramp(t, .9, 1.6); w = math.sin(t*30)*hit*(1-ramp(t, 1.6, 2.4))
        d.root.rotation_euler = (R(8*back), R(-20*back+3*w), R(150-50*hit)); d.root.location = (-1.85-.42*back, -1.6-.12*back, 0); d.pose(shL=(-40-50*hit+12*w, 0, -20-40*hit), shR=(-40-60*hit-12*w, 0, 20+45*hit), elL=(-50, 0, 0), elR=(-50, 0, 0), chest=(-12*back, 0, 0), head=(-14*back, 0, 20*w), leL=(-14*back, 0, 6), leR=(10*back, 0, -8), knL=(16*back, 0, 0), knR=(20*back, 0, 0)); c.blink(t*1.5 % 1 < .5)
        c.body.rotation_euler.y = R(-2.6-1.5*w); cam.at((-2.55+.25*t, -6.4+.35*t, .95), (-1.15, -1.2, 1.2), shake=.004+.05*math.exp(-abs(t-1.0)*3), f=f, roll=-2)
    return up
def s10():
    road(seed=9); c = Car(); tf = traffic([(GREY, 3.5, 22, V+3), (BLUE, 7, -30, V+1)]); cam = Cam(30)
    def up(t, f):
        y = -V*t; c.root.location = (0, y, 0); c.set_spin(W*t); tf(t); k = ease(t/2.9); a = R(lerp(-122, -58, k)); r = lerp(8.2, 5.7, k); cam.at((r*math.cos(a), y+r*math.sin(a), lerp(1.9, .95, k)), (0, y, .75), shake=.008, f=f)
    return up
def sparks(c, seed=1, n=26):
    rnd = random.Random(seed); m = mat('etincelle', (1, .42, .06), .5, emit=45); L = [(limb((0, 0, 0), (0, rnd.uniform(.05, .16), 0), .005, .003, m), rnd.random(), Vector((rnd.uniform(-.8, 1.8), rnd.uniform(4, 11), rnd.uniform(.5, 2.6)))) for _ in range(n)]
    def up(t, p, on=True):
        for o, ph, v in L:
            u = (t*2.6+ph) % 1; a = u*.42; q = Vector(p)+v*a; q.z = max(.02, q.z-4.9*a*a)
            o.location = q if on else (0, 0, -90); o.rotation_euler = (math.atan2(v.z-9.8*a, v.y), 0, -math.atan2(v.x, v.y)); o.scale = (1-u*.6,)*3
    return up
def s12():
    road(seed=10); c = Car(); c.blow('FrontL'); tf = traffic([(GREY, 7, -14, V-1), (WHITE, 0, -48, V)]); cam = Cam(31); sp = sparks(c)
    dx = lambda t: 1.25*ramp(t, .25, .95)-1.2*ramp(t, 1.1, 1.95)
    def up(t, f):
        y = -V*t; c.root.location = (dx(t), y, 0); yaw = (dx(t+.03)-dx(t-.03))/.06; c.root.rotation_euler = (0, 0, R(5.5*yaw)); c.tilt_flat(1.2); c.body.location.z += .012*math.sin(t*47); c.set_spin(W*t); tf(t); sp(t, (dx(t)+1, y-1.45, .06))
        cam.at((2.9-.4*t, y+6.4-.3*t, 1.55), (.35, y-.8, .62), shake=.015, f=f, roll=-2*yaw)
    return up
def s14():
    road(seed=11); c = Car(ghost=True); cam = Cam(31); hot = mat('moteur', (.35, .02, .015), .35, .4, emit=.5, coat=1); hd = mat('culasse', (.05, .05, .055), .35, .8); gl = mat('chaud', (1, .16, .03), .4, emit=5)
    e = empty('bloc', c.body, (0, -1.62, .5)); box((.62, .52, .34), hot, e, (0, 0, 0), .03); box((.66, .44, .1), hd, e, (0, 0, .2), .02)
    for i in range(4): cyl(.045, .12, gl, e, (-.225+.15*i, 0, .29), bevel=.012)
    for i in range(5): torus(.09-.0*i, .012, hd, e, (-.2+.1*i, -.29, -.02), axis='X')
    cyl(.05, 2.5, hd, c.body, (0, .1, .3), 'Y', .01); box((.34, .45, .28), hd, c.body, (0, -1.1, .42), .05); ar = []
    for i in range(3):
        a = mesh('fl', [(-.2, 0, 0), (0, -.26, 0), (.2, 0, 0), (.2, .13, 0), (0, -.13, 0), (-.2, .13, 0)], [(0, 1, 4, 5), (1, 2, 3, 4)], mat('fleche', (.1, 1, .25), .5, emit=4), c.root); ar.append(a)
    def up(t, f):
        v = V*(1-.25*t/1.8); y = -(V*t-.5*V*.14*t*t); c.root.location = (0, y, 0); c.set_spin(W*t*.8); e.scale = (1+.012*math.sin(t*60),)*3
        for i, a in enumerate(ar): u = (t*1.2+i/3) % 1; a.location = (0, -2.6-1.9*(1-u), .55); a.rotation_euler = (0, 0, R(180)); s = math.sin(u*math.pi); a.scale = (s*1.5,)*3
        k = ease(t/1.9); an = R(lerp(-64, -46, k)); cam.at((5.7*math.cos(an), y+5.7*math.sin(an), 2.05), (0, y-.55, .55), shake=.006, f=f)
    return up

def button(kind):
    reset(); studio((.01, .011, .015)); area((-.12, .3, .32), (0, 0, 0), 2.2, .16, (1, .95, .9)); area((.3, .1, .12), (0, 0, 0), 2.6, .1, (.45, .65, 1)); area((0, .2, -.3), (0, 0, 0), .5, .3)
    dash = noise_mat('grain', (.017, .018, .021), (.024, .025, .029), 700, .6, .25); box((1.2, .1, .6), dash, None, (0, -.05, 0), .01); al = mat('alu', (.6, .6, .63), .25, 1.); box((1.2, .012, .008), al, None, (0, .004, .068), .003); box((1.2, .012, .006), mat('ac', (.6, .012, .01), .4, emit=.4), None, (0, .004, -.07), .002)
    bk = mat('touche', (.02, .021, .024), .35, coat=.6); box((.094, .012, .078), mat('cadre', (.35, .35, .37), .3, 1.), None, (0, .003, 0), .01); b = empty('b'); box((.084, .024, .068), bk, b, (0, .008, 0), .009, None); ic = mat('icone', (1, .02, .01), .5, emit=1.5)
    if kind == 'warn':
        for s_, w in((.023, .0032), (.0125, .0026)):
            p = [Vector((s_*math.sin(R(a)), .0206, s_*math.cos(R(a))-.003)) for a in(0, 120, 240)]
            for i in range(3): limb(p[i], p[(i+1) % 3], w*.62, w*.62, ic, b)
    else:
        q = torus(.0185, .0016, ic, b, (0, .0206, .007), 'Y'); limb((0, .0206, .005), (-.011, .0206, .015), .0014, .0014, ic, b); ball(.003, ic, b, (0, .0206, .005)); text('RÉGULATEUR', .0085, ic, b, (0, .0202, -.021), (R(90), 0, R(180)), .0006, '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    lamp = area((0, .06, 0), (0, 0, 0), 0., .05, (1, .05, .02)); lamp.rotation_euler = (R(90), 0, 0); h = hand('point', None, 1, (.45, .8, -.45)); return b, ic, lamp, h
def press(tp, kind, before, after):
    b, ic, lamp, h = button(kind); cam = Cam(50)
    def up(t, f):
        k = ramp(t, tp-.45, tp-.05); d = ramp(t, tp-.05, tp+.03)-ramp(t, tp+.12, tp+.22); back = ramp(t, tp+.18, tp+.55); b.location = (0, -.007*d, 0)
        h.location = Vector((-.008, .024-.007*d, -.006)).lerp(Vector((-.10, .10, -.13)), max(1-k, back)); h.rotation_euler = Vector((0, 1, 0)).rotation_difference(Vector((-.62, .62, -.72))).to_euler(); on = t >= tp; col, e, p = (after if on else before)(t-tp); set_emit(ic, col, e); lamp.data.energy = p; lamp.data.color = col
        q = ease(t/2.6); cam.at((lerp(.075, .04, q), lerp(.36, .27, q), lerp(.075, .05, q)), (0, 0, -.004), shake=.0008+.002*math.exp(-abs(t-tp)*9), f=f, roll=-3)
    return up
def s15(): return press(1.82, 'reg', lambda t: ((.02, .9, .12), 1.7, .09), lambda t: ((.7, .7, .75), .25, .0))
def s16(): bl = lambda t: ((1, .02, .008), 3.2, .5) if (t*2.6) % 1 < .55 else ((1, .02, .01), .35, .02); return press(.66, 'warn', lambda t: ((1, .02, .01), .35, .0), bl)
def s17():
    road(seed=12); c = Car(); c.blow('FrontL'); w = Car(WHITE, metal=.2); cam = Cam(30); tf = traffic([(GREY, 7, 6, V)])
    def up(t, f):
        y = -V*.8*t; on = (t*2.4) % 1 < .55; c.root.location = (0, y-7+1.2*t, 0); c.tilt_flat(1); c.set_spin(W*t); c.blink(on); w.root.location = (3.5, y+1.2+.7*t, 0); w.set_spin(W*t); w.braking(True); tf(t); cam.at((1.3, y+5.6, 2.1), (1.0, y-7, .75), shake=.01, f=f)
    return up
def s18():
    road(seed=13); c = Car(); c.blow('FrontL'); w = Car(WHITE, metal=.2, driver=False); tr = truck(); cam = Cam(29); dx = lambda t: -3.35*ramp(t, 1.0, 2.75)
    def up(t, f):
        y = -(15*t-1.2*t*t); c.root.location = (dx(t), y, 0); yaw = (dx(t+.03)-dx(t-.03))/.06; c.root.rotation_euler = (0, 0, R(4.2*yaw)); c.tilt_flat(1); c.set_spin(11*t); c.blink((t*2.4) % 1 < .55); w.root.location = (3.5, y+7-9*t, 0); w.set_spin(W*t); tr.location = (3.5, y+24-4*t, 0)
        k = ease(t/2.9); cam.at((lerp(3.0, .3, k), y+lerp(7.6, 7.2, k), lerp(2.0, 3.0, k)), (lerp(.2, -2.9, k), y-1.5, .55), shake=.008, f=f)
    return up
def s19():
    road(seed=13); c = Car(); c.blow('FrontL'); tf = traffic([(GREY, 0, 30, 30), (WHITE, 3.5, 12, 34)]); cam = Cam(28); Y = lambda t: 5.5*(1-ease(clamp(t/1.6)**.7)); c.braking(True)
    def up(t, f):
        y = Y(t); c.root.location = (-3.35-.25*ramp(t, 0, 1.4), y, 0); c.tilt_flat(1); c.body.rotation_euler.x += R(1.3*math.sin(clamp(t/1.9)*math.pi)); c.set_spin(-y/.38); c.blink((t*2.4) % 1 < .55); tf(t); k = ease(t/2); cam.at((lerp(-5.0, -4.8, k), lerp(-5.6, -5.0, k), lerp(.45, .85, k)), (-3.1, y*.5-.5, .72), shake=.005, f=f, roll=3)
    return up
def s20():
    reset(); studio((.02, .024, .035)); area((-1.4, -1.9, 1.9), (0, 0, .9), 75, 1., (1, .95, .88)); area((1.5, .9, 1.7), (0, 0, 1), 130, .6, (.5, .7, 1)); area((-1.3, 1.1, 1.2), (0, 0, 1), 50, .5, (1, .6, .3)); area((0, -2.4, .4), (0, 0, .8), 14, 1.5)
    d = Dummy(vest=True); st = mat('siege', (.03, .031, .036), .6); r = mat('surp', (.5, .012, .01), .5); d.root.location = (0, 0, -.36)
    box((.52, .16, .78), st, None, (0, .22, .92), .07, (R(-6), 0, 0)); box((.3, .1, .2), st, None, (0, .27, 1.45), .05); box((.55, .55, .18), st, None, (0, -.12, .43), .07)
    for x in(-1, 1): box((.09, .24, .7), r, None, (x*.28, .16, .9), .045, (R(-6), 0, 0)); box((.1, .5, .22), r, None, (x*.28, -.14, .46), .05)
    vv = [(o, o.location.copy(), o.scale.copy()) for o in d.vest]; cam = Cam(38)
    def up(t, f):
        k = ramp(t, .35, .95); z = (1-k); up_ = ramp(t, .05, .4)*(1-ramp(t, .75, 1.25)); s = 1+.09*math.sin(clamp((t-.95)/.3)*math.pi)
        for o, l, sc_ in vv: o.location = l*s+Vector((0, 0, .8*z)); o.scale = sc_*(s*(1+.25*z)); o.scale = [v*(1 if t > .3 else 1e-4) for v in o.scale]
        pt = ramp(t, 1.15, 1.45); d.pose(leL=(-84, 0, 6), leR=(-84, 0, -6), knL=(75, 0, 0), knR=(75, 0, 0), shL=(lerp(-25, -165, up_)-35*pt, 0, -10+20*pt), shR=(lerp(-25, -165, up_)-35*pt, 0, 10-20*pt), elL=(-30*(1-up_)-70*pt, 0, 0), elR=(-30*(1-up_)-70*pt, 0, 0), chest=(-3, 0, 0), head=(12*up_*0+10*pt, 0, 12*math.sin(t*2)))
        q = ease(t/2); cam.at((lerp(-.75, -.35, q), lerp(-2.35, -1.95, q), 1.15), (0, 0, .98), shake=.002, f=f)
    return up
def walk(p, a=1.): s = math.sin(p); c = math.cos(p); return dict(leL=(-24*s*a, 0, 0), leR=(24*s*a, 0, 0), knL=(max(0, 30*c)*a+4, 0, 0), knR=(max(0, -30*c)*a+4, 0, 0), shL=(22*s*a, 0, -6), shR=(-22*s*a, 0, 6), elL=(-22, 0, 0), elR=(-22, 0, 0), chest=(3, 0, 4*s))
def s21():
    road(seed=14); c = parked(door=0, x=-3.0); d = Dummy(vest=True, scale=.93); tf = traffic([(GREY, 0, 34, 30), (BLUE, 3.5, 14, 33)]); tr = truck(); cam = Cam(29)
    def up(t, f):
        c.door('R', ramp(t, -.2, .45, 15, 62)); k = ramp(t, .1, 1.5); d.root.location = (lerp(-3.75, -4.95, k), lerp(-.35, -1.0, k), lerp(-.22, 0, ramp(t, .1, .6))); d.root.rotation_euler = (0, 0, R(lerp(-80, -28, ramp(t, .7, 1.7)))); p = walk(t*7.5, 1-ramp(t, 1.5, 1.9)); q = 1-ramp(t, .1, .55); p['chest'] = (3+32*q, 0, 0); p['leL'] = (p['leL'][0]-55*q, 0, 0); p['knL'] = (p['knL'][0]+50*q, 0, 0)
        g = ramp(t, 1.5, 1.8); p['shL'] = (p['shL'][0]*(1-g)-88*g+4*g*math.sin(t*14), 0, lerp(-6, -45, g)); p['elL'] = (lerp(-22, -5, g), 0, 0); d.pose(**p); c.blink((t*1.7) % 1 < .5); tf(t); tr.location = (0, 62-27*t, 0)
        w = ease(t/2.3); cam.at((lerp(-5.3, -5.15, w), lerp(-6.1, -5.4, w), lerp(1.2, 1.35, w)), (-3.75, -.4, .88), shake=.004, f=f)
    return up
def s22():
    road(seed=15); c = parked(); a, b = Dummy(vest=True), Dummy(vest=True, scale=.9); tr = truck(); tf = traffic([(WHITE, 3.5, 22, 34)]); cam = Cam(29)
    def up(t, f):
        for d, y0, ph in((a, 1.3, 0), (b, 2.6, 2)): d.root.location = (-6.35, y0-1.5*t, -.05); d.pose(**walk(t*7+ph)); d.root.rotation_euler = (0, 0, R(0))
        c.blink((t*1.7) % 1 < .5); tr.location = (.1, 18-31*t, 0); tf(t); cam.at((-7.6+.2*t, -5.6-.2*t, 1.75), (-5.2, .1, .85), shake=.005+.02*math.exp(-abs(t-.7)*3), f=f)
    return up
def s23():
    road(seed=16); p = sos_post((-6.5, -2, 0)); p.rotation_euler = (0, 0, R(28)); c = Car(driver=False); c.root.location = (-3.35, 9, 0); c.blow('FrontL'); c.tilt_flat(1); d = Dummy(vest=True); d.root.location = (-6.55, -2.66, 0); d.root.rotation_euler = (0, 0, R(-165)); tf = traffic([(GREY, 0, 25, 30), (WHITE, 3.5, 40, 34)]); cam = Cam(31); p.location = (-6.75, -2.0, 0)
    d.root.location = (-7.35, -2.75, 0); d.root.rotation_euler = (0, 0, R(145))
    def up(t, f):
        k = ramp(t, .3, .95); n = ramp(t, 1.3, 1.6); d.pose(shR=(-78*k, 0, 14), elR=(-22*k, 0, 0), shL=(-14, 0, -8), elL=(-30, 0, 0), chest=(5*k, 0, 0), head=(6*k+5*n*math.sin(t*9), 0, 0), knL=(5, 0, 0), leL=(-5, 0, 0)); c.blink((t*1.7) % 1 < .5); tf(t)
        q = ease(t/3.1); cam.at((lerp(-4.6, -5.0, q), lerp(-6.2, -5.4, q), lerp(1.5, 1.45, q)), (-6.85, -2.2, 1.12), shake=.004, f=f)
    return up
def calm(seed=3):
    """parking tranquille, hors autoroute"""
    reset(); sky(1.); rnd = random.Random(seed); m = noise_mat('sol', (.12, .12, .122), (.19, .19, .19), 1.4, .9, .15, 12); mesh('sol', [(-14, -14, 0), (14, -14, 0), (14, 14, 0), (-14, 14, 0)], [(0, 1, 2, 3)], m); g = noise_mat('herbe', (.075, .115, .025), (.17, .19, .055), .35, 1, .6, 9, haze=500); xs = np.linspace(-150, 150, 61); H = lambda x, y: -.03 if max(abs(x), abs(y)) < 15 else -.03+(max(abs(x), abs(y))-15)*.11*(1+.6*math.sin(x*.05+seed)*math.cos(y*.043)); v = [(x, y, H(x, y)) for x in xs for y in xs]; mesh('pre', v, [(i*61+j, i*61+61+j, i*61+62+j, i*61+1+j) for i in range(60) for j in range(60)], g, smooth=True)
    w = mat('peint', (.75, .75, .73), .6); merge_boxes([(x, 0, .004, .1, 5, .004) for x in(-4.5, -1.6, 1.6, 4.5)], w); tm = [mat('tronc', (.09, .055, .03), .9), noise_mat('s1', (.018, .05, .012), (.05, .1, .025), 2, .9, 0, haze=500), noise_mat('s2', (.03, .075, .015), (.075, .13, .03), 2, .9, 0, haze=500)]; ms = [tree_mesh(i, tm) for i in range(4)]
    for i in range(130):
        a = rnd.random()*6.28; r = rnd.uniform(19, 90); x, y = r*math.cos(a), r*math.sin(a); o = link(bpy.data.objects.new('arbre', rnd.choice(ms))); s = rnd.uniform(.6, 1.2); o.scale = (s,)*3; o.location = (x, y, H(x, y)-.2); o.rotation_euler = (0, 0, a*7)
def s24():
    calm(); c = Car(driver=False); cam = Cam(36); al = mat('alu', (.6, .6, .62), .25, 1.); bk = mat('noirg', (.02, .02, .022), .45, coat=.5); wh = mat('cadran', (.85, .85, .84), .4); gn = mat('vert', (.02, .75, .12), .5, emit=1.2); rd = mat('rouge', (.9, .03, .02), .5, emit=1.); G = empty('mano', None, (1.62, -1.72, .62)); G.rotation_euler = (0, 0, R(48))
    cyl(.1, .05, bk, G, axis='Y', bevel=.012); cyl(.088, .052, wh, G, axis='Y'); torus(.092, .007, al, G, (0, -.026, 0), 'Y')
    def arc(a0, a1, m):
        v = []; n = 20
        for i in range(n+1): a = R(lerp(a0, a1, i/n)); v += [(.06*math.cos(a), -.0275, .06*math.sin(a)), (.08*math.cos(a), -.0275, .08*math.sin(a))]
        mesh('arc', v, [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(n)], m, G)
    arc(225, 130, rd); arc(128, 40, gn); arc(38, -45, rd); nd = empty('aig', G, (0, -.031, 0)); box((.075, .004, .007), mat('ai', (.02, .02, .02), .4), nd, (.03, 0, 0), .001); cyl(.012, .012, bk, nd, axis='Y', bevel=.002); limb((0, 0, -.1), (0, 0, -.2), .02, .017, bk, G)
    pts = [Vector((1.62, -1.72, .43)), Vector((1.6, -1.72, .2)), Vector((1.35, -1.62, .1)), Vector((1.16, -1.55, .22)), Vector((1.1, -1.49, .24))]; cu = bpy.data.curves.new('tuyau', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .011; sp = cu.splines.new('NURBS'); sp.points.add(len(pts)-1); [setattr(sp.points[i], 'co', (*p, 1)) for i, p in enumerate(pts)]; sp.use_endpoint_u = True; sp.order_u = 4; cu.materials.append(bk); link(bpy.data.objects.new('tuyau', cu))
    h = hand('grip', None, 1, (.6, .5, -.4)); h.location = (1.62, -1.72, .47); h.rotation_euler = (0, R(90), R(48)); 
    def up(t, f):
        k = ramp(t, .5, 1.9)+.02*math.sin(t*20)*(t < 2.1); nd.rotation_euler = (0, R(-lerp(205, 82, k)), 0); q = ease(t/2.9); cam.at((lerp(3.35, 2.75, q), lerp(-3.35, -3.05, q), lerp(.95, .82, q)), (1.32, -1.6, .5), shake=.003, f=f)
    return up
def s25():
    road(seed=17); c = Car(); fl = c.blow('FrontL'); cam = Cam(36); tb = 2.36; tf = traffic([(GREY, 7, 10, V+4)]); rnd = random.Random(5); old = c.tyre['FrontL']; st = c.steer['FrontL']; m = mat('pneuchaud', (.02, .018, .018), .7)
    vis(old, False); ty = torus(.29, .1, m, st, axis='X', n=72); ty.data.transform(Matrix.Diagonal((1.32, 1, 1, 1))); base = [v.co.copy() for v in ty.data.vertices]
    for v in ty.data.vertices:
        if v.co.z < -.3: v.co.x *= 1+(-.3-v.co.z)*4.2; v.co.z = max(v.co.z, -.345)
    for i in range(9): torus(.386, .0035, mat('rain', (.005,)*3, .9), st, (-.08+.02*i, 0, .0), 'X').scale = (1, .99, .99)
    pf = Puffs(cam, [(tb+i*.012, (1.05+rnd.uniform(-.1, .3), -1.5+rnd.uniform(-.3, .3), rnd.uniform(.1, .7)), (rnd.uniform(.5, 3), rnd.uniform(0, 4), rnd.uniform(0, 1.4)), rnd.uniform(.4, 1.0), rnd.uniform(.35, .9)) for i in range(34)]+[(.7+i*.05, (1.1, -1.35, .12), (.25, 2.6, .5), rnd.uniform(.25, .5), .6) for i in range(30)], (.8, .8, .82), .5); ch = chunks(24, (1.05, -1.5, .4), 9); par = [o for o, *_ in pf.it]; rn = [o for o in st.children if o != ty and o.type == 'MESH' and o.name.startswith('Torus')]
    def up(t, f):
        y = -V*t; b = t >= tb; vis(ty, not b)
        for o in rn: vis(o, not b)
        for o in fl.children: vis(o, b)
        h = ramp(t, .5, tb); set_emit(m, (1, lerp(.012, .07, h), .003), 1.5*h*h+.15*h*math.sin(t*22)); q = clamp((t-tb)/.1); c.tilt_flat(.4+.6*q); c.root.location = (0, y, 0); c.set_spin(W*t); tf(t); ch(t-tb, (0, y, 0)); k = ease(t/2.9)
        cam.at((lerp(3.0, 2.45, k), y+lerp(-3.2, -2.7, k), .5), (.9, y-1.42, .42), shake=.006+.008*h+.08*math.exp(-max(0, t-tb)*3.5)*b, f=f, roll=3); pf.update(t)
        for o in par:
            if o.location.z > -100: o.location.y += y
    return up
def s26():
    calm(5); c = Car(driver=False); c.root.rotation_euler = (0, 0, R(38)); c.root.location = (.5, 1.6, 0); d = Dummy(); d.root.location = (-.55, -1.35, 0); cam = Cam(31)
    def up(t, f):
        w = math.sin(t*9); a = ramp(t, .15, .5)*(1-ramp(t, 1.75, 2.1)); p = ramp(t, 2.1, 2.45)
        d.pose(shR=(-12, lerp(0, 150, a)+16*w*a, 0), elR=(-10-20*a, 12*w*a, 0), shL=(-8-70*p, 0, -10), elL=(-14-8*p, 0, 0), chest=(4*p, 0, 5*w*a), head=(4*p, 8*p, 6*w*a), leL=(-3, 0, 4), leR=(3, 0, -4)); d.root.rotation_euler = (0, 0, R(-6))
        q = ease(t/4.2); cam.at((lerp(-1.6, -.7, q), lerp(-6.9, -5.2, q), lerp(1.15, 1.35, q)), (lerp(-.1, -.4, q), -.6, lerp(.95, 1.08, q)), shake=.004, f=f)
    return up

if __name__ == '__main__':
    n, out = sys.argv[1:3]; u = globals()[n](); only = [min(int(float(x)*FPS), round(DUR[n]*FPS)-1) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
    # nombre d'images calculé sur la grille globale pour rester calé sur la voix
    N = round(T[K[K.index(n)+1]]*FPS)-round(T[n]*FPS); render(N/FPS, u, out, only)
