"""Imágenes del retablo: Asunción, cuatro ángeles, Coronación por la Trinidad, ángeles y querubines, expositor."""
import math
import numpy as np
from mathutils import Matrix, Vector
import lib as L
from lib import MB, cr, tube, hoja, esfera, flor, lathe, concha
from fig import *
CAST, NEG, RUB, GRIS = (.27, .15, .08), (.10, .07, .055), (.42, .27, .13), (.42, .38, .34)
NUB = (.50, .67, .69); O1 = (1, .92, .74)
isr = lambda *r: (lambda rg, V: np.isin(rg, r))

def mover(o, loc, rz=0, rx=0, ry=0): o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rz), 4, "Z") @ Matrix.Rotation(math.radians(rx), 4, "X") @ Matrix.Rotation(math.radians(ry), 4, "Y"); o.data.transform(o.matrix_world); o.matrix_world = Matrix(); return o

_c = {}
def _nino(kind):
    if kind in _c: return _c[kind]
    s = Fig("n", .30, gender=.45, age=.12, weight=.75, prop=.5); 
    if kind != "cabeza":
        P = {"a": ((.20, -.16, .16), (.22, -.12, .06), (.05, -.20, -.18), (.04, -.02, -.33)), "b": ((.22, -.10, -.06), (.15, -.20, .02), (.06, -.18, -.24), (.05, .08, -.30)), "c": ((.12, -.10, .26), (.20, -.14, -.05), (.05, -.05, -.34), (.06, -.22, -.14)), "d": ((.24, -.08, .10), (.10, -.22, .12), (.03, -.02, -.35), (.05, .10, -.28))}[kind]
        s.brazo("R", P[0]); s.brazo("L", P[1]); s.pierna("L", P[2]); s.pierna("R", P[3]); s.gira("spine03", (1, 0, 0), 8); s.gira("head", (0, 1, 0), {"a": 12, "b": -14, "c": -10, "d": 8}[kind]); s.gira("head", (0, 0, 1), {"a": 20, "b": -20, "c": 15, "d": -25}[kind])
    s.cerrar(); _c[kind] = (s, pintar(s, tono=(.88, .69, .58), mej=.6, labio=(.74, .40, .36), cej=-.06)); return _c[kind]

def querubin(M, name, loc, s=1.0, rz=0, rx=0, ry=0, alas=((.80, .62, .28), (.34, .40, .42)), pelo_=CAST, coll=None, wr=.13, oro=True):
    """Cabeza alada."""
    f, C = _nino("cabeza"); mb = MB(name); c = f.em - f.f * f.ed * 1.2 - f.u * f.ed * .3; V0 = f.V; f2 = f; m = lambda r, V: (r == "head") | ((r == "neck"))
    carnes(mb, f, M, C, m); rizos(mb, f, M["poli"], pelo_); k = f.ed
    for sg in (-1, 1): ala(mb, f.hd((sg * .25, -.9, -2.05)), (sg, -.15, .1), (0, -.2, 1), k * 3.9, M["estofado"] if oro else M["poli"], [alas[0], alas[1], alas[0]], n=7)
    for i in range(3): hoja(mb, cr([f.hd((0, -.4, -1.75)) + A([(i - 1) * k * .7, 0, 0]), f.hd((0, .25, -2.3)) + A([(i - 1) * k * 1.0, 0, 0]), f.hd((0, -.1, -3.1)) + A([(i - 1) * k * 1.3, 0, 0])], 5), k * 1.0, k * .3, M["estofado"] if oro else M["poli"], lob=3, col=alas[i % 2])
    o = mb.build(coll); o.data.transform(Matrix.Translation(-Vector(c))); o.data.transform(Matrix.Scale(s * .062 / f.ed * .42, 4)); return mover(o, loc, rz, rx, ry)

def angelote(M, name, loc, h, kind="a", rz=0, rx=0, ry=0, pelo_=CAST, coll=None, alas=True, pano=(1, .9, .7), mir=False):
    f, C = _nino(kind); mb = MB(name); carnes(mb, f, M, C, lambda r, V: r == r); rizos(mb, f, M["poli"], pelo_)
    hp = (f.J["upperleg01.L"][0] + f.J["upperleg01.R"][0]) / 2
    ropa(mb, f, lambda r, V: (np.abs(V[:, 2] - hp[2] - .008) < .030) & np.isin(r, ("thigh", "torso")), .0035, M["estofado"], pano, fold=.006, fr=16, dirv=(.5, 0, 1), seed=len(name))
    panio(mb, [[hp + A([.03, -.045, .02]), hp + A([.05, -.05, -.02]), hp + A([.04, -.045, -.07])], [hp + A([.055, -.02, .02]), hp + A([.08, -.02, -.02]), hp + A([.075, -.015, -.08])]], M["estofado"], pano, 14, 10, 2, .006)
    if alas:
        for sg in (-1, 1): ala(mb, f.J["spine01"][1] + A([sg * .012, .022, 0]), (sg, .35, .1), (0, 0, 1), .085, M["estofado"], [O1, (.72, .30, .2), O1], n=6)
    o = mb.build(coll); k = h / .30; o.data.transform(Matrix.Diagonal((-k if mir else k, k, k, 1))); 
    if mir: o.data.flip_normals()
    return mover(o, loc, rz, rx, ry)

def lirio(mb, M, p, d, s, col=(.94, .93, .88), hoja_=(.28, .42, .22)):
    p, d = A(p, float), A(d, float); d /= np.linalg.norm(d); P = cr([p - d * s * .35, p, p + d * s * .8 + A([0, -.1 * s, 0])], 6); tube(mb, P, s * .035, M["poli"], 6, hoja_); flor(mb, P[-1], s * .42, M["poli"], n=(d[0], -1, d[2] * .6), pet=6, rows=1, col=col, ccol=(.85, .66, .2))
    for q in (.3, .55): hoja(mb, cr([p + d * s * q, p + d * s * (q + .15) + A([.18 * s, -.03 * s, .03 * s]), p + d * s * (q + .12) + A([.32 * s, 0, .0])], 4), s * .14, s * .02, M["poli"], m=5, col=hoja_)

def palma(mb, M, p, d, l, cv=(0, 0, 0), col=(.24, .42, .24)):
    p, d = A(p, float), A(d, float); d /= np.linalg.norm(d); P = cr([p - d * l * .12, p + d * l * .3, p + d * l * .7 + A(cv) * .4, p + d * l + A(cv)], 8); tube(mb, P, np.linspace(l * .02, l * .008, len(P)), M["poli"], 6, col); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    for i in range(5, len(P) - 1):
        for sg in (-1, 1): sd = np.cross(T[i], [0, -1, 0]) * sg; ln = l * .30 * math.sin(math.pi * min(1, (i - 3) / (len(P) - 3) * .85 + .1)); hoja(mb, A([P[i], P[i] + (sd * .6 + T[i] * .7) * ln * .5 + A([0, -.03 * l, 0]), P[i] + (sd * .55 + T[i] * .95) * ln]), l * .035, l * .008, M["poli"], m=5, col=A(col) * (1 + .15 * (i % 2)))

def angel(M, name, loc, h, der, izq, tun=(.52, .64, .60), sash=(.42, .58, .60), fal=O1, rz=0, cab=0, coll=None, pelo_=CAST, paso="L", obj=()):
    """Ángel de las calles: túnica corta ceñida, faldellín estofado de dos órdenes, banda cruzada y borceguíes dorados."""
    s = Fig(name, h, gender=.62, age=.34, weight=.52, prop=.6); s.brazo("R", der, mano=(.6, -.5, .4)); s.brazo("L", izq, mano=(.6, -.5, .4)); s.dedos("R", .45, .3); s.dedos("L", .45, .3); s.pierna(paso, (.045, -.07, -.465)); s.gira("spine03", (0, 1, 0), 3 if paso == "L" else -3); s.gira("head", (0, 0, 1), cab); s.gira("head", (0, 1, 0), cab * .3); s.cerrar(); mb = MB(name)
    C = pintar(s, tono=(.88, .70, .60), mej=.55); carnes(mb, s, M, C, lambda r, V: np.isin(r, ("head", "neck", "hand", "fore")) | ((r == "shin") | (r == "thigh")) & (V[:, 2] > .10 * h))
    w = s.J["spine04"][0]; ropa(mb, s, lambda r, V: (np.isin(r, ("torso", "upper"))) & (V[:, 2] > w[2] - .02 * h), .010 * h / .7, M["poli"], tun, fold=.016 * h / .7, fr=9, dirv=(.35, 0, 1), seed=3, borde=(.0045, M["oro"]))
    ropa(mb, s, lambda r, V: np.isin(r, ("fore",)) , .005, M["poli"], A(tun) * 1.12, fold=.008, fr=16, dirv=(1, 0, 0), borde=(.004, M["oro"]))
    falda(mb, s, w[2] + .035 * h, .285 * h, M["estofado"], fal, off=.02, vuelo=.075, n=13, amp=.034, galon=(.0045, M["oro"]), seed=5, barr=(0, .02), hem=.008); falda(mb, s, w[2] + .045 * h, .39 * h, M["estofado"], A([.80, .66, .46]), off=.030, vuelo=.075, n=11, amp=.03, galon=(.0045, M["oro"]), seed=9, hem=.012)
    ropa(mb, s, lambda r, V: (np.abs(V[:, 2] - w[2] - .035 * h) < .02 * h) & (r == "torso"), .034 * h, M["oro"], (1, 1, 1))
    ropa(mb, s, lambda r, V: np.isin(r, ("foot", "shin")) & (V[:, 2] < .185 * h), .006 * h, M["estofado"], O1, borde=(.006 * h, M["oro"]))
    a = s.J["upperarm01.L"][0]; b = w + A([-.075 * h, -.02 * h, .0]); f = -.095 * h
    panio(mb, [[a + A([-.015 * h, .03 * h, .035 * h]), a + A([-.03 * h, f * .6, .005 * h]), (a + b) / 2 + A([.0, f * 1.25, .02 * h]), b + A([0, f * .75, .0]), b + A([-.03 * h, .02 * h, -.02 * h])], [a + A([-.06 * h, .03 * h, .045 * h]), a + A([-.075 * h, f * .75, .01 * h]), (a + b) / 2 + A([-.03 * h, f * 1.3, .06 * h]), b + A([-.01 * h, f * .75, .06 * h]), b + A([-.045 * h, .02 * h, .04 * h])]], M["poli"], sash, 40, 12, 2.5, .010 * h, galon=(.003, M["oro"]))
    q = b + A([-.02 * h, f * .3, 0]); panio(mb, [[q, q + A([-.05 * h, -.02 * h, -.10 * h]), q + A([-.04 * h, 0, -.22 * h])], [q + A([.03 * h, -.03 * h, 0]), q + A([.0, -.05 * h, -.10 * h]), q + A([.03 * h, -.03 * h, -.20 * h])]], M["poli"], sash, 22, 12, 2, .010 * h, galon=(.003, M["oro"]))
    pelo(mb, s, M["poli"], pelo_, largo=1.0, n=12, w=.21, onda=.12, off=.13, orejas=True); g = s.J["spine01"][1]
    for sg in (-1, 1): ala(mb, g + A([sg * .02 * h, .075 * h, -.01 * h]), (sg, .22, 0), (0, 0, 1), .33 * h, M["estofado"], [O1, (.62, .22, .14), (.85, .70, .45)])
    for k, side, a_ in obj:
        t = s.J[f"finger3-1.{side}"][1]; sx = 1 if side == "L" else -1
        if k == "lirio": lirio(mb, M, t, (sx * .15, -.1, 1), .10)
        if k == "rosa": tube(mb, [t - A([0, 0, .05]), t + A([0, -.01, .07])], .004, M["poli"], 6, (.3, .45, .25)); flor(mb, t + A([0, -.012, .085]), .034, M["poli"], pet=6, rows=3, col=a_)
        if k == "palma": palma(mb, M, t, (sx * .55, -.1, 1), .26, (sx * .07, 0, -.01), col=a_ or (.20, .36, .24))
    o = mb.build(coll); return mover(o, loc, rz)

def rayos(mb, M, c, r0, r1, n, w, alt=.7, y=0, arco=(0, 360), haz=1):
    c = A(c, float)
    for i in range(n):
        a = math.radians(arco[0] + (arco[1] - arco[0]) * (i + .5) / n); L1 = r1 * (1 if i % 2 == 0 else alt); d = A([math.cos(a), 0, math.sin(a)]); e = A([-d[2], 0, d[0]])
        for k in range(haz):
            of = (k - (haz - 1) / 2) * w * 1.15; l_ = L1 * (1 - .12 * abs(k - (haz - 1) / 2)); v = [c + d * r0 + e * (of - w / 2), c + d * r0 + e * (of + w / 2), c + d * l_ + e * (of * 1.5 + w * .32), c + d * l_ + e * (of * 1.5 - w * .32)]; m = [(v[0] + v[1]) / 2 + A([0, -w * .5, 0]), (v[2] + v[3]) / 2 + A([0, -w * .3, 0])]; mb.add([*v, *m], [(0, 4, 5, 3), (4, 1, 2, 5), (3, 5, 2), (0, 1, 4), (0, 3, 2, 1)], M["oro"], smooth=False)

def asuncion(M, coll):
    h = 1.02; s = Fig("Asuncion", h, gender=0., age=.5, weight=.47, prop=.75); s.brazo("R", (.23, -.13, .085), mano=(.8, -.35, .35)); s.brazo("L", (.29, -.16, -.045), mano=(.9, -.45, .05)); s.pierna("L", (.035, -.075, -.475)); s.gira("spine03", (0, 1, 0), 4); s.gira("head", (1, 0, 0), -20); s.gira("head", (0, 1, 0), -7); s.gira("head", (0, 0, 1), 6); s.dedos("L", .12); s.dedos("R", .12); s.cerrar()
    mb = MB("Asuncion_Imagen"); C = pintar(s, tono=(.88, .72, .63), mej=.5, cej=.16); carnes(mb, s, M, C, isr("head", "neck", "hand")); w = s.J["spine04"][0]; E = M["estofado"]
    ropa(mb, s, lambda r, V: (r == "torso") & (V[:, 2] > w[2] - .03), .013, E, O1, fold=.016, fr=11, dirv=(1, 0, .25), seed=4, borde=(.005, M["oro"])); ropa(mb, s, isr("upper", "fore"), .018, E, O1, fold=.024, fr=15, dirv=(1, .3, .2), seed=6, borde=(.006, M["oro"]))
    falda(mb, s, w[2] + .045, .0, E, O1, off=.014, vuelo=.022, n=13, amp=.042, rows=40, seg=144, seed=12, galon=(.006, M["oro"]), barr=(-.03, .02), hem=.012); ropa(mb, s, lambda r, V: (np.abs(V[:, 2] - w[2] - .045) < .014) & (r == "torso"), .026, M["oro"], (1, 1, 1))
    ce = A([.55, .74, .80]); a, b = s.J["upperarm01.L"][0], s.J["upperarm01.R"][0]; gl = (.005, M["oro"]); hl = s.J["wrist.L"][0]
    # manto: cae por la espalda, vuela a la izquierda del espectador y se recoge por delante; forro celeste
    panio(mb, [[b + A([-.02, .06, .03]), b + A([-.06, .10, -.16]), [-.17, .11, .40], [-.24, .09, .24], [-.30, .06, .17], [-.36, .0, .22]], [b + A([.02, .09, .035]), b + A([-.02, .15, -.16]), [-.10, .16, .38], [-.16, .15, .18], [-.24, .12, .07], [-.33, .06, .10]], [[0, .13, h * .80], [0, .18, .55], [-.03, .18, .32], [-.08, .17, .10], [-.16, .14, .02], [-.24, .09, .04]]], E, O1, 60, 28, 5, .022, galon=gl, seed=1)
    panio(mb, [[a + A([-.01, .09, .035]), a + A([.05, .13, -.12]), [.13, .13, .42], [.17, .11, .25], [.20, .08, .14], [.22, .02, .10]], [a + A([.03, .05, .035]), a + A([.11, .06, -.09]), hl + A([.0, .06, -.12]), [.26, .05, .30], [.28, .03, .20], [.31, -.02, .17]], [a + A([.05, -.02, .02]), a + A([.12, -.05, -.05]), hl + A([-.02, -.01, -.03]), hl + A([.02, -.01, -.14]), [.30, -.02, .33], [.35, -.05, .29]]], M["poli"], ce * .96, 60, 28, 5, .020, forro=(.72, .52, .24), galon=gl, seed=2)
    panio(mb, [[[-.15, .07, .47], [-.13, -.05, .455], [-.05, -.135, .42], [.03, -.165, .37], [.085, -.15, .31]], [[-.17, .07, .37], [-.15, -.07, .355], [-.07, -.16, .33], [.01, -.19, .29], [.07, -.18, .235]], [[-.20, .06, .24], [-.18, -.06, .215], [-.11, -.15, .205], [-.03, -.195, .20], [.045, -.195, .19]]], E, A([1, .84, .62]), 46, 24, 5, .024, galon=gl, seed=5)
    panio(mb, [[b + A([-.01, .0, .045]), b + A([.03, -.055, .03]), [0, -.085, h * .795], a + A([-.03, -.055, .03]), a + A([.01, .0, .045])], [b + A([.01, .03, .055]), b + A([.05, -.02, .05]), [0, -.045, h * .835], a + A([-.05, -.02, .05]), a + A([-.01, .03, .055])]], E, A([.86, .82, .74]), 36, 10, 2, .008)
    pelo(mb, s, M["poli"], CAST, largo=2.2, n=14, w=.2, onda=.16, off=.12); c = s.hc + A([0, .05, .0]); rayos(mb, M, c, .085, .155, 40, .006, .8); th = np.linspace(0, 6.283, 40, endpoint=False); tube(mb, np.stack([c[0] + .088 * np.cos(th), 0 * th + c[1], c[2] + .088 * np.sin(th)], 1), .006, M["oro"], 6, closed=True)
    mover(mb.build(coll), (0, -.33, 2.80))
    # trono de nubes y angelotes
    nb = MB("Asuncion_Nubes"); g = A([.70, .72, .71]); r = np.random.default_rng(8); y = -.36
    nb.add(*_domo((0, -.26, 2.48), (.44, .20, .33)), M["poli"], g * .62)
    for i in range(17):
        a = math.radians(-35 + 250 * i / 16); X = .40 * math.cos(a); Z = 2.49 + .27 * math.sin(a); nube(nb, (X, -.36, max(2.24, Z)), .085 + .03 * r.random(), M["poli"], g, 1.2, .9, sg=1 if X < 0 else -1, rot=a, n=(X * .9, -1, .1), fase=r.random(), v=1.6)
    for X, Z, R in ((-.17, 2.40, .13), (.13, 2.36, .13), (-.02, 2.56, .14), (.22, 2.55, .12), (-.27, 2.55, .11), (.30, 2.36, .12), (-.33, 2.36, .11), (0, 2.27, .13), (.0, 2.74, .11), (-.13, 2.72, .1), (.14, 2.72, .1)): nube(nb, (X, -.43 + abs(X) * .2, Z), R, M["poli"], g, 1.15, .9, sg=1 if X < 0 else -1, rot=r.random() * 3, fase=r.random(), v=1.7)
    nb.build(coll)
    for i, (k, x, yy, z, hh, rz, ry, mi) in enumerate((("a", -.30, -.43, 2.45, .33, 25, -12, False), ("b", -.13, -.55, 2.27, .36, 18, 10, True), ("c", .01, -.53, 2.40, .37, -14, 18, False), ("d", .21, -.52, 2.36, .38, -22, -12, True), ("a", .06, -.58, 2.21, .29, -30, 30, True))): angelote(M, f"Asuncion_Angelote_{i+1}", (x, yy, z), hh, k, rz, 0, ry, coll=coll, mir=mi, pelo_=(CAST, RUB, NEG)[i % 3])
    for i, (x, z, rz, ry) in enumerate(((-.12, 2.71, 20, -10), (.14, 2.49, -20, 15), (-.24, 2.38, 25, 14))): querubin(M, f"Asuncion_Querubin_{i+1}", (x, -.55, z), 1.0, rz, 0, ry, coll=coll)

def _domo(c, r, nu=36, nv=14):
    a = np.linspace(math.pi, 2 * math.pi, nu); p = np.linspace(-math.pi / 2, math.pi / 2, nv); G = np.stack([c[0] + r[0] * np.cos(p)[:, None] * np.cos(a), c[1] + r[1] * np.cos(p)[:, None] * np.sin(a), c[2] + r[2] * np.sin(p)[:, None] + 0 * a], -1); F = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nv - 1) for i in range(nu - 1)]; return G.reshape(-1, 3), F

def _sentado(s, sep=.07):
    s.pierna("L", (sep, -.20, -.25), (.10, -1, .15)); s.pierna("R", (sep, -.17, -.27), (.10, -1, .15))
def _caps(s, extra=(), r=1.0, asiento=True):
    c = []; 
    for q in "LR": c += [(s.J[f"upperleg01.{q}"][0], s.J[f"lowerleg01.{q}"][0], .088 * r, .068 * r), (s.J[f"lowerleg01.{q}"][0], s.J[f"lowerleg02.{q}"][1], .068 * r, .062 * r)]
    m = lambda n: (s.J[n + ".L"][0] + s.J[n + ".R"][0]) / 2
    c += [(m("upperleg01"), m("lowerleg01"), .085 * r, .075 * r), (m("lowerleg01"), (s.J["lowerleg02.L"][1] + s.J["lowerleg02.R"][1]) / 2, .075 * r, .07 * r)]; return c + list(extra)

def corona(mb, M, c, r, h, mat=None):
    mat = mat or M["oro"]; c = A(c, float); lathe(mb, [(r, 0), (r * 1.08, .004), (r * 1.08, h * .22), (r, h * .24)], mat, c, 24, cap=False)
    for i in range(8):
        a = i * math.pi / 4; d = A([math.cos(a), math.sin(a), 0]); hoja(mb, cr([c + d * r * 1.05 + [0, 0, h * .2], c + d * r * 1.25 + [0, 0, h * .6], c + d * r * 1.1 + [0, 0, h * .95]], 5), r * .7, r * .12, mat, up=d, lob=3)
        P = cr([c + d * r * 1.12 + [0, 0, h * .6], c + d * r * .95 + [0, 0, h * 1.25], c + [0, 0, h * 1.45]], 5); tube(mb, P, r * .06, mat, 5)
    esfera(mb, c + [0, 0, h * 1.52], r * .17, mat, nu=10, nv=8); tube(mb, [c + [0, 0, h * 1.55], c + [0, 0, h * 1.9]], r * .05, mat, 5); tube(mb, [c + [-r * .2, 0, h * 1.75], c + [r * .2, 0, h * 1.75]], r * .05, mat, 5)

def atico(M, coll):
    E, PL = M["estofado"], M["poli"]; r = np.random.default_rng(31); nb = MB("Atico_Nubes")
    # masa de nubes de voluta: siembra en la corona semielíptica, siguiendo el borde
    for ring, (rx, rz, n, R, y) in enumerate(((1.66, 1.22, 25, .15, -.30), (1.42, 1.02, 21, .165, -.36), (1.14, .84, 13, .165, -.40))):
        for i in range(n):
            a = math.pi * (i + .5) / n; X = rx * math.cos(a) + .03 * r.normal(); Z = 4.90 + rz * math.sin(a) + .02 * r.normal()
            if ring == 2 and abs(X) < .30: continue
            nube(nb, (X, y, Z), R * (.85 + .4 * r.random()), PL, NUB, 1.35, .85, sg=1 if X < 0 else -1, rot=a - math.pi / 2 + (.5 if X < 0 else -.5), n=(X * .12, -1, .1), fase=r.random(), v=1.45 + .6 * r.random())
    for X, Z, R, sx in ((-1.03, 5.17, .19, 1.5), (-.90, 5.13, .13, 1.2), (-1.18, 5.13, .13, 1.2), (1.14, 5.20, .20, 1.45), (1.02, 5.14, .13, 1.2), (1.30, 5.15, .13, 1.2), (-.68, 4.93, .12, 1.1), (-.56, 4.90, .09, 1), (-.80, 4.90, .09, 1), (.74, 4.94, .12, 1.1), (.86, 4.90, .09, 1), (.62, 4.90, .09, 1), (-.62, 5.42, .13, 1.2), (-.45, 5.36, .12, 1.2), (-.30, 5.30, .11, 1), (.58, 5.40, .14, 1.2), (.42, 5.32, .11, 1.1), (.80, 5.36, .10, 1.2), (-.36, 5.10, .13, .8), (-.30, 4.95, .11, .9), (.40, 5.10, .13, .8), (.36, 4.95, .11, .9), (-.14, 4.92, .10, 1), (.10, 4.90, .10, 1), (.20, 4.94, .09, 1), (-.17, 6.02, .09, 1.2), (.0, 6.05, .1, 1.2), (.17, 6.02, .09, 1.2)): nube(nb, (X, -.52, Z), R, PL, NUB, sx, .9, sg=1 if X < 0 else -1, rot=r.normal() * .4, fase=r.random(), v=1.5 + .6 * r.random(), prof=.8)
    nb.add([(.36 * math.cos(t) - .02, -.42, 5.55 + .46 * math.sin(t)) for t in np.linspace(0, 6.283, 40, endpoint=False)], [tuple(range(40))], PL, (.36, .58, .70)); nb.build(coll)
    # Virgen coronada
    s = Fig("Virgen", 1.02, gender=0, age=.5, weight=.47); _sentado(s); s.brazo("R", (.22, -.17, -.22), mano=(.9, -.3, .1)); s.brazo("L", (.23, -.17, -.23), mano=(.9, -.3, .0)); s.gira("head", (1, 0, 0), -8); s.cerrar(asiento=None); mb = MB("Atico_Virgen_Coronada"); C = pintar(s, tono=(.87, .69, .58), cej=.14); carnes(mb, s, M, C, isr("head", "neck", "hand", "foot")); w = s.J["spine04"][0]
    ropa(mb, s, lambda q, V: (q == "torso"), .012, E, O1, fold=.016, fr=13, dirv=(1, 0, .1), borde=(.005, M["oro"])); ropa(mb, s, isr("upper"), .018, E, O1, fold=.018, fr=14, dirv=(1, 0, .3)); ropa(mb, s, isr("fore"), .022, PL, (.44, .09, .12), fold=.02, fr=15, dirv=(1, 0, .4), borde=(.006, M["oro"]))
    az = (.20, .36, .48); sdf_ropa(mb, s, _caps(s, r=1.05), E, az, pl=.024, fr=13, dirv=(1, .1, .22), k=.06, mat2=PL, sel2=lambda W: ~((W[:, 2] < w[2] - .36) | (np.abs(np.sin(W[:, 0] * 38 + W[:, 2] * 9)) > .80))); a, b = s.J["upperarm01.L"][0], s.J["upperarm01.R"][0]
    for q, sg in ((a, 1), (b, -1)): panio(mb, [[q + A([-sg * .02, .08, .04]), q + A([sg * .08, .10, -.18]), q + A([sg * .14, .06, -.36]), q + A([sg * .18, .0, -.52])], [q + A([sg * .03, .03, .035]), q + A([sg * .14, .03, -.14]), q + A([sg * .22, -.02, -.30]), q + A([sg * .22, -.10, -.50])], [q + A([sg * .04, -.03, .02]), q + A([sg * .14, -.06, -.12]), q + A([sg * .20, -.12, -.30]), q + A([sg * .14, -.20, -.52])]], PL, (.10, .20, .33) if sg < 0 else (.42, .58, .66), 42, 26, 4, .022, forro=(.42, .58, .66) if sg < 0 else (.10, .20, .33), galon=(.006, M["oro"]), seed=sg)
    pelo(mb, s, PL, CAST, largo=1.8, n=13, w=.2, onda=.14, off=.12); corona(mb, M, s.hc + s.u * s.ed * 1.75, s.ed * 1.05, s.ed * 1.1); o = mb.build(coll); hz = s.em[2]; mover(o, (-.01, -.50 + .0, 5.60 - hz))
    # Cristo con la cruz
    s = Fig("Cristo", .98, gender=1, age=.56, weight=.36, muscle=.62); _sentado(s, .06); s.brazo("L", (.24, -.17, -.02), mano=(.9, -.3, .0)); s.brazo("R", (.04, -.17, -.12), (.7, .3, -.7)); s.gira("spine03", (0, 1, 0), 9); s.gira("head", (0, 0, 1), 32); s.gira("head", (1, 0, 0), 8); s.cerrar(); mb = MB("Atico_Cristo"); C = pintar(s, tono=(.80, .59, .47), ceja=NEG); carnes(mb, s, M, C, lambda q, V: ~np.isin(q, ("thigh",)))
    rj = (.56, .07, .05); sdf_ropa(mb, s, _caps(s, r=1.05)[:-3] + [_caps(s, r=1.0)[-2]], PL, rj, pl=.024, fr=13, dirv=(.8, .1, .6), k=.06, seed=3); hp = s.hip_() if hasattr(s, "hip_") else (s.J["upperleg01.L"][0] + s.J["upperleg01.R"][0]) / 2
    0 and panio(mb, [[hp + A([-.14, .03, .04]), hp + A([-.06, -.12, .06]), hp + A([.06, -.14, .04]), hp + A([.15, -.04, .02])], [hp + A([-.16, .02, -.02]), hp + A([-.06, -.16, .0]), hp + A([.07, -.18, -.02]), hp + A([.17, -.06, -.04])]], E, (1, .5, .4), 36, 14, 3, .012, galon=(.005, M["oro"])); pelo(mb, s, PL, NEG, largo=1.6, n=12, w=.21, onda=.12, off=.10); barba(mb, s, PL, NEG, .55)
    ma = s.J["finger3-1.R"][0]; d = A([-.55, .10, 1.0]); d /= np.linalg.norm(d); p0 = ma - d * .30; p1 = ma + d * .50; 
    tube(mb, [p0, p1], .024, PL, 4, (.13, .08, .05), up=(0, -1, 0)); e = np.cross(d, [0, 1, 0]); e /= np.linalg.norm(e); q = p0 + (p1 - p0) * .80; tube(mb, [q - e * .19, q + e * .19], .022, PL, 4, (.13, .08, .05), up=(0, -1, 0)); L.box(mb, p1[0] - .035, p1[0] + .035, p1[1] - .035, p1[1] - .024, p1[2] - .05, p1[2] - .01, PL, (.85, .80, .66)); o = mb.build(coll); mover(o, (-.37, -.46, 5.98 - s.em[2]))
    # Dios Padre
    s = Fig("Padre", 1.0, gender=1, age=.72, weight=.5); _sentado(s, .08); s.brazo("R", (.22, -.16, -.04), mano=(.9, -.3, .1)); s.brazo("L", (.17, -.19, -.02), (.7, .3, -.7), mano=(.3, -.7, .5)); s.gira("spine03", (0, 1, 0), -6); s.gira("head", (0, 0, 1), -30); s.gira("head", (1, 0, 0), 10); s.cerrar(); mb = MB("Atico_Dios_Padre"); C = pintar(s, tono=(.80, .59, .48), ceja=GRIS); carnes(mb, s, M, C, isr("head", "neck", "hand")); 
    ropa(mb, s, isr("torso"), .016, E, O1, fold=.022, fr=13, dirv=(1, 0, .15), seed=8, borde=(.005, M["oro"])); ropa(mb, s, isr("upper", "fore"), .022, PL, (.24, .17, .13), fold=.022, fr=13, dirv=(1, 0, .4), borde=(.006, M["oro"])); sdf_ropa(mb, s, _caps(s, r=1.08), E, (.42, .05, .08), pl=.024, fr=13, dirv=(1, .1, .3), k=.06, seed=6, mat2=PL, sel2=lambda W: W[:, 2] > s.J["lowerleg01.L"][0][2] - .05 + .05 * np.sin(W[:, 0] * 14)); a, b = s.J["upperarm01.L"][0], s.J["upperarm01.R"][0]
    for q, sg in ((a, 1), (b, -1)): panio(mb, [[q + A([-sg * .06, .08, .06]), q + A([sg * .05, .13, -.15]), q + A([sg * .11, .12, -.36]), q + A([sg * .14, .08, -.58])], [q + A([sg * .03, .02, .05]), q + A([sg * .12, .04, -.12]), q + A([sg * .19, .02, -.32]), q + A([sg * .20, -.04, -.56])], [q + A([-sg * .04, -.07, .03]), q + A([sg * .03, -.10, -.07]), q + A([sg * .12, -.10, -.26]), q + A([sg * .13, -.14, -.50])]], PL, (.10, .15, .24) if sg < 0 else (.42, .08, .09), 42, 26, 4, .024, forro=(.42, .08, .09) if sg < 0 else (.10, .15, .24), galon=(.008, M["oro"]), seed=sg + 3)
    pelo(mb, s, PL, (.16, .11, .08), largo=1.3, n=12, w=.2, onda=.12, off=.10); barba(mb, s, PL, (.20, .15, .12), 1.0); g = s.J["finger3-1.L"][1] + A([.02, -.03, .055]); esfera(mb, g, .068, M["oro"], nu=24, nv=14); th = np.linspace(0, 6.283, 24, endpoint=False); tube(mb, np.stack([g[0] + .07 * np.cos(th), g[1] + .07 * np.sin(th), 0 * th + g[2]], 1), .005, M["oro"], 5, closed=True); tube(mb, [g + A([0, 0, .066]), g + A([.03, 0, .20])], .006, M["oro"], 6); tube(mb, [g + A([-.015, 0, .155]), g + A([.06, 0, .14])], .006, M["oro"], 6)
    c = s.hc + s.u * s.ed * 1.5 + A([0, .03, 0]); v = [c + A([-.085, 0, 0]), c + A([.085, 0, 0]), c + A([0, 0, .15])]; mb.add(v + [q + A([0, .012, 0]) for q in v], [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], M["oro"], smooth=False); o = mb.build(coll); mover(o, (.36, -.46, 6.02 - s.em[2]))
    # ángeles arrodillados
    for sg, X, Z in ((-1, -1.00, 5.83), (1, 1.05, 5.83)):
        s = Fig("Orante", .90, gender=.3, age=.42, weight=.45); s.pierna("L", (.04, .14, -.28), (.0, -1, -.6)); s.pierna("R", (.04, .16, -.27), (.0, -1, -.6)); near, far = ("L", "R") if sg < 0 else ("R", "L")
        s.brazo(near, (-.12, -.13, -.10), (.6, .1, -.8)); s.brazo(far, (.16 if sg < 0 else -.10, -.13, -.17 if sg < 0 else -.13), (.6, .2, -.7)); s.gira("head", (0, 0, 1), 14 * -sg); s.gira("head", (1, 0, 0), 12); s.cerrar(); n = f"Atico_Angel_Orante_{'I' if sg < 0 else 'D'}"; mb = MB(n); C = pintar(s, tono=(.83, .61, .49)); carnes(mb, s, M, C, lambda q, V: ~np.isin(q, ("thigh",)))
        ol = (.40, .34, .17); w = s.J["spine04"][0]; sdf_ropa(mb, s, _caps(s, [(w, (s.J["upperleg01.L"][0] + s.J["upperleg01.R"][0]) / 2, .085, .10)], 1.05), E, A(ol) * 1.5, pl=.024, fr=15, dirv=(1, .3, .15), k=.07, seed=int(sg + 5)); q = s.J["upperarm01." + near][0]; panio(mb, [[q + A([0, .07, .03]), q + A([-sg * .05, .07, -.16]), q + A([-sg * .06, .05, -.36])], [q + A([-sg * .03, -.02, .03]), q + A([-sg * .09, -.05, -.14]), q + A([-sg * .11, -.05, -.34])]], E, A(ol) * 1.5, 30, 14, 3, .016, galon=(.004, M["oro"]))
        pelo(mb, s, PL, CAST, largo=1.2, n=12, w=.21, onda=.14, off=.12); g = s.J["spine01"][1]; ala(mb, g + A([sg * .02, .07, 0]), (sg, .2, .25), (0, 0, 1), .30, E, [O1, (.62, .32, .16), O1]); ala(mb, g + A([-sg * .02, .07, 0]), (-sg, .5, .2), (0, 0, 1), .24, E, [O1, (.62, .32, .16), O1]); o = mb.build(coll); o.data.transform(Matrix.Rotation(math.radians(24 * -sg), 4, "Z")); mover(o, (X, -.50, Z - s.em[2]))
    # ángeles de los extremos, desnudos con paño azul
    for sg in (-1, 1):
        s = Fig("Extremo", .62, gender=.75, age=.30, weight=.45); s.brazo("R", (.20, -.12, -.10) if sg < 0 else (.24, -.10, -.02)); s.brazo("L", (.22, -.10, -.06) if sg < 0 else (.10, -.10, -.22)); s.pierna("L", (.05, -.08, -.455)); s.gira("spine03", (0, 1, 0), 6 * sg); s.gira("head", (0, 0, 1), -18 * sg); s.cerrar(); n = f"Atico_Angel_Extremo_{'I' if sg < 0 else 'D'}"; mb = MB(n); C = pintar(s, tono=(.80, .57, .44)); carnes(mb, s, M, C, lambda q, V: q == q); az = (.12, .19, .30); hp = (s.J["upperleg01.L"][0] + s.J["upperleg01.R"][0]) / 2
        ropa(mb, s, lambda q, V: (np.abs(V[:, 2] - hp[2] - .005) < .055) & np.isin(q, ("thigh", "torso")), .007, PL, az, fold=.012, fr=16, dirv=(.6, 0, 1), borde=(.003, M["oro"])); q = s.J["upperarm01.L"][0]; panio(mb, [[q + A([-.02, .05, .02]), q + A([-.03, -.05, .02]), [0.02, -.09, .42], [-.03, -.09, .36], [-.07, -.04, .33]], [q + A([-.045, .05, .025]), q + A([-.055, -.05, .02]), [-.02, -.09, .45], [-.05, -.085, .39], [-.08, -.03, .36]]], PL, az, 34, 10, 2, .008, galon=(.003, M["oro"])); panio(mb, [[hp + A([.05, -.05, .03]), hp + A([.08, -.04, -.06]), hp + A([.07, -.02, -.17])], [hp + A([.08, .0, .03]), hp + A([.12, .0, -.06]), hp + A([.12, .01, -.15])]], PL, az, 22, 10, 2, .01)
        pelo(mb, s, PL, CAST, largo=.7, n=11, w=.22, off=.12, onda=.1, orejas=True); g = s.J["spine01"][1]
        for q in (-1, 1): ala(mb, g + A([q * .015, .05, 0]), (q, .4, .1), (0, 0, 1), .19, E, [(.75, .55, .3), (.45, .22, .12), (.75, .55, .3)], n=8)
        mover(mb.build(coll), (sg * 1.58, -.42, 4.845), 10 * -sg)
    # querubines de la gloria
    for i, (X, Z, rz, ry, k) in enumerate(((-.17, 6.02, 15, 12, 1.15), (.17, 6.02, -15, -12, 1.15), (-.56, 5.63, 25, 20, 1.15), (-.71, 5.56, 30, 10, 1.0), (-.39, 5.43, 20, 14, 1.0), (.70, 5.55, -25, -14, 1.2), (.57, 5.45, -10, -8, 1.2), (-.15, 5.05, 10, 10, 1.45), (0, 4.95, 0, -6, 1.3), (.20, 5.00, -15, -14, 1.3), (-.68, 4.97, 10, 16, 1.25), (.75, 4.97, -10, -16, 1.25))): querubin(M, f"Atico_Querubin_{i+1:02d}", (X, -.66, Z), k, rz, 0, ry, coll=coll, pelo_=(CAST, NEG, RUB)[i % 3])
    # Espíritu Santo en rompimiento de gloria
    mb = MB("Atico_Gloria_Espiritu_Santo"); c = A([-.02, -.42, 6.36]); rayos(mb, M, c, .16, .82, 22, .016, .62, haz=3)
    for i in range(11): a = i * 2 * math.pi / 11; nube(mb, c + A([.125 * math.cos(a), -.03, .125 * math.sin(a)]), .066, PL, NUB, 1.25, .8, rot=a + 1.0, sg=1, n=(math.cos(a) * .5, -1, math.sin(a) * .5), fase=i * .37, prof=.9)
    mb.add([c + A([.10 * math.cos(t), -.03, .10 * math.sin(t)]) for t in np.linspace(0, 6.283, 24, endpoint=False)], [tuple(range(24))], PL, (.45, .55, .55)); wh = (.90, .86, .76); esfera(mb, c + [0, -.07, -.005], .030, PL, wh, 14, 10, (.8, .8, 1.35)); esfera(mb, c + [.004, -.095, .045], .017, PL, wh, 12, 8); hoja(mb, A([c + [.004, -.11, .045], c + [.006, -.125, .040], c + [.006, -.134, .036]]), .009, .006, PL, m=5, col=(.75, .5, .2)); 
    for sg in (-1, 1):
        for i in range(6): t = i / 5; hoja(mb, cr([c + [sg * .018, -.075, .02], c + [sg * (.05 + .03 * (1 - t)), -.075, .045 - .05 * t], c + [sg * (.088 - .02 * t), -.06, .05 - .10 * t]], 4), .026, .006, PL, m=5, col=wh)
    for i in range(5): hoja(mb, cr([c + [0, -.065, -.03], c + [(i - 2) * .012, -.065, -.06], c + [(i - 2) * .022, -.055, -.085]], 4), .02, .005, PL, m=5, col=wh)
    mb.build(coll)

def barba(mb, s, mat, col, largo=.6, n=27):
    r = np.random.default_rng(4); e = s.ed; mz = ((s.bo - s.em) @ s.u) / e
    def P0(x, z):
        o = s.hd((x, 2.2, z)); h = s.hb.ray_cast(Vector(o), Vector(-s.f), e * 5); return (A(h[0]), A(h[1])) if h[0] is not None else None
    for lay, (zz, ln) in enumerate(((mz - .62, 1.0), (mz - .42, .85), (mz - .24, .55))):
        for i in range(n):
            t = (i + .5 * (lay % 2)) / (n - 1) * 2 - 1; x = t * 1.0; z = zz + .95 * abs(t) ** 2.2
            if lay == 2 and abs(t) < .30: z -= .10
            q = P0(x * .93, z)
            if q is None: continue
            p, nn = q; l_ = largo * e * ln * (1.15 - .5 * abs(t)) * (.85 + .3 * r.random()); w = .10 * math.sin(i * 1.7); Q = cr([p - nn * e * .05, p + nn * e * .13 - s.u * l_ * .35, p + nn * e * .10 - s.u * l_ * .75 - s.x * t * e * .12 + s.x * w * e, p + nn * e * .0 - s.u * l_ * 1.1 - s.x * t * e * .28 - s.x * w * e * .5], 4); u = np.linspace(0, 1, len(Q)); tube(mb, Q, e * .15 * (1.05 - .8 * u ** 2), mat, 7, A(col) * (.75 + .5 * r.random()), flat=.8)
    for sg in (-1, 1):
        for k in range(4):
            q = P0(sg * (.06 + .09 * k), mz + .27 - .02 * k); q2 = P0(sg * (.36 + .07 * k), mz + .06 - .05 * k); 
            if q and q2: p, nn = q; Q = cr([p, (p + q2[0]) / 2 + nn * e * .10, q2[0] + q2[1] * e * .05, q2[0] - s.u * e * .20 + q2[1] * e * .05], 4); tube(mb, Q, e * .07 * np.linspace(1, .4, len(Q)), mat, 6, A(col) * (.85 + .3 * r.random()))

def expositor(M, coll):
    PL, E = M["poli"], M["estofado"]; s = Fig("Regina", .33, gender=0, age=.45, weight=.46); s.brazo("L", (-.02, -.16, -.13), (.6, .2, -.7)); s.brazo("R", (.0, -.16, -.17), (.6, .2, -.7)); s.gira("head", (0, 0, 1), -10); s.cerrar(); mb = MB("Sagrario_Virgen_con_el_Nino"); carnes(mb, s, M, pintar(s), isr("head", "neck", "hand")); bl = (.86, .84, .78); az = (.16, .34, .46); w = s.J["spine04"][0]
    ropa(mb, s, lambda r, V: np.isin(r, ("torso", "upper", "fore")), .006, PL, bl, fold=.006, fr=12, dirv=(1, 0, .3)); falda(mb, s, w[2] + .01, 0, PL, bl, vuelo=.07, n=10, amp=.03, galon=(.002, M["oro"])); a, b = s.J["upperarm01.L"][0], s.J["upperarm01.R"][0]; top = s.hc + A([0, .012, s.ed * 2.0])
    for q, sg in ((a, 1), (b, -1)): panio(mb, [[top, q + A([-sg * .02, .035, .03]), q + A([sg * .02, .05, -.10]), [sg * .05, .05, .01]], [top + A([sg * .02, -.012, -.012]), q + A([sg * .012, .0, .018]), q + A([sg * .045, .0, -.10]), [sg * .095, .0, .01]], [top + A([sg * .021, -.022, -.03]), q + A([-sg * .01, -.028, .0]), q + A([sg * .02, -.045, -.10]), [sg * .05, -.055, .02]]], PL, az if sg < 0 else (.7, .3, .28), 34, 20, 3, .008, forro=(.7, .3, .28) if sg < 0 else az, galon=(.002, M["oro"]))
    pelo(mb, s, PL, CAST, largo=.8, n=9, w=.22, off=.08); corona(mb, M, s.hc + s.u * s.ed * 1.8, s.ed * .95, s.ed); lathe(mb, [(.055, -.035), (.06, -.028), (.048, -.02), (.05, 0)], M["crema"], (0, 0, 0), 20); mover(mb.build(coll), (0, -.60, 1.63)); angelote(M, "Sagrario_Nino_Jesus", (.032, -.665, 1.815), .115, "b", -10, 0, 8, coll=coll, alas=False, pano=(.9, .88, .8))
    for sg in (-1, 1):
        angelote(M, f"Sagrario_Atlante_{'I' if sg < 0 else 'D'}", (sg * .235, -.70, 1.80), .30, "c", 18 * -sg, 0, 0, coll=coll, mir=sg > 0); querubin(M, f"Sagrario_Querubin_{'I' if sg < 0 else 'D'}", (sg * .275, -.68, 1.655), .8, 0, 0, 10 * -sg, coll=coll)
        s = Fig("Adorador", .27, gender=.3, age=.3); s.pierna("L", (.03, .14, -.28), (0, -1, -.6)); s.pierna("R", (.03, .16, -.27), (0, -1, -.6)); s.brazo("L", (-.10, -.15, -.10), (.6, .1, -.8)); s.brazo("R", (-.08, -.15, -.12), (.6, .1, -.8)); s.gira("head", (1, 0, 0), 10); s.cerrar(); mb = MB(f"Sagrario_Angel_Adorador_{'I' if sg < 0 else 'D'}"); carnes(mb, s, M, pintar(s), isr("head", "neck", "hand", "foot")); co = (.36, .46, .46) if sg < 0 else (.70, .66, .58); w = s.J["spine04"][0]
        ropa(mb, s, isr("torso", "upper", "fore"), .006, PL, co, fold=.006, fr=12, dirv=(1, 0, .4), borde=(.002, M["oro"])); sdf_ropa(mb, s, _caps(s, [(w, (s.J["upperleg01.L"][0] + s.J["upperleg01.R"][0]) / 2, .09, .11)], 1.1), PL, A(co) * .9, pl=.03, fr=9, dirv=(1, .3, .1), k=.08); pelo(mb, s, PL, CAST, largo=.8, n=9, w=.23, off=.1); g = s.J["spine01"][1]
        for q in (-1, 1): ala(mb, g + A([q * .006, .02, 0]), (q, .5, .1), (0, 0, 1), .075, E, [O1, (.6, .3, .2), O1], n=6)
        o = mb.build(coll); o.data.transform(Matrix.Rotation(math.radians(-38 * sg), 4, "Z")); mover(o, (sg * .355, -.635, 1.318))

def build(M, rt, partes=("imagenes", "expositor")):
    im = L.coll("Retablo_Imagineria", rt)
    if "expositor" in partes: expositor(M, L.coll("Expositor", im))
    if "imagenes" not in partes: return im
    asuncion(M, L.coll("Asuncion", im)); an = L.coll("Angeles_Calles", im); y = YA = -.425
    angel(M, "Angel_Inferior_I", (-1.18, y, 2.435), .75, (.25, -.12, -.02), (.18, -.17, -.03), obj=(("lirio", "L", None), ("palma", "R", None)), cab=-8, rz=6, coll=an)
    angel(M, "Angel_Inferior_D", (1.18, y, 2.435), .75, (.24, -.14, -.06), (.25, -.12, .0), tun=(.72, .76, .70), sash=(.80, .74, .60), obj=(("rosa", "R", (.86, .52, .50)), ("palma", "L", None)), cab=-6, rz=-6, paso="R", coll=an)
    angel(M, "Angel_Superior_I", (-1.18, y, 3.385), .70, (.27, -.10, .03), (.22, -.15, .02), sash=(.38, .62, .66), obj=(("rosa", "L", (.88, .80, .74)),), cab=8, rz=5, paso="R", coll=an)
    angel(M, "Angel_Superior_D", (1.18, y, 3.385), .70, (.23, -.14, .06), (.27, -.10, .03), tun=(.60, .72, .66), sash=(.42, .66, .66), obj=(("rosa", "R", (.92, .90, .84)), ("palma", "L", (.52, .62, .50))), cab=-10, rz=-5, coll=an)
    en = L.coll("Querubines_Arco", im); gr = ((.80, .62, .28), (.20, .27, .30))
    querubin(M, "Arco_Querubin_Clave", (0, -.62, 4.345), 1.45, -6, 0, -4, gr, coll=en); querubin(M, "Arco_Querubin_I", (-.50, -.60, 4.20), 1.35, 14, 0, 12, gr, coll=en); querubin(M, "Arco_Querubin_D", (.50, -.60, 4.20), 1.35, -14, 0, -12, gr, coll=en)
    atico(M, L.coll("Atico_Coronacion", im)); return im
