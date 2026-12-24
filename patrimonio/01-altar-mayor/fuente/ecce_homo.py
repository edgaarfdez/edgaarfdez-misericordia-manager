"""Santísimo Ecce-Homo de la Misericordia (talla anónima, s. XVII): de pie, inclinado, apoyado en columna truncada.
Origen: centro de la columna a nivel del plano de apoyo. Mira hacia -Y."""
import math, sys, os
import numpy as np, bpy
from mathutils import Matrix, Vector
import lib as L, mh
from lib import MB, cr, resamp, tube, hoja, esfera, lathe, flor, place, ese, ce, voluta, smooth, noise3, concha
from fig import *
# puntos de la malla neutra y de la foto oficial frontal (promedio de ambos lados), en distancias interpupilares
SRC = [(.74, -.04), (.304, -.05), (.54, .025), (.54, -.119), (.17, .21), (.86, .10), (0, -.815), (0, -.965), (.265, -.776), (0, 0), (.37, -1.34), (0, -1.119), (0, -1.207), (0, -1.406), (0, -1.517), (0, -2.0), (1.315, -.04), (1.05, -1.23), (.86, -1.70), (1.57, 0), (1.38, -.776), (0, 1.945), (1.25, 1.0)]
DST = [(.72, -.005), (.225, -.01), (.50, .088), (.50, -.092), (.20, .40), (.90, .24), (0, -.65), (0, -.78), (.31, -.60), (0, .0), (.315, -1.14), (0, -.99), (0, -1.035), (0, -1.135), (0, -1.225), (0, -1.92), (1.07, -.02), (.87, -1.10), (.72, -1.62), (1.60, .03), (1.28, -.82), (0, 1.82), (1.10, 1.0)]
TG = {"head/head-oval": .5, "head/head-age-incr": .15, "nose/nose-scale-vert-incr": .4, "nose/nose-hump-incr": .35, "nose/nose-scale-depth-incr": .75, "cheek/l-cheek-volume-decr": .8, "cheek/r-cheek-volume-decr": .8, "cheek/l-cheek-bones-incr": .35, "cheek/r-cheek-bones-incr": .35,
      "expression/units/caucasian/eyebrows-left-inner-up": .6, "expression/units/caucasian/eyebrows-right-inner-up": .6, "expression/units/caucasian/mouth-open": .38, "stomach/stomach-pregnant-decr": .6}
CT = .90; RC = .112

def figura():
    s = Fig("EcceHomo", 1, gender=1., age=.60, muscle=.62, weight=.17, height=.45, prop=.85, tg=TG, sub=2, ajuste=(SRC, DST, -6)); s.ir = .50; s.h = s.H; a = s.arm; X = (1, 0, 0)
    for b, d in (("root", 34), ("spine05", 12), ("spine04", 9), ("spine03", 7), ("spine02", 4), ("spine01", 0), ("neck01", -16), ("neck02", -14), ("neck03", -12), ("head", -20)): s.gira(b, X, d)
    s.gira("root", (0, 0, 1), 34); 
    for b, d in (("spine02", -4), ("spine01", -5), ("neck01", -6), ("neck02", -6), ("neck03", -4), ("head", -8)): s.gira(b, (0, 0, 1), d)
    s.gira("spine03", (0, 1, 0), 6); s.orienta_cabeza((.0, -.997, -.07))
    nk = s.P("neck01"); O = nk - A([-.045, .165, 1.175]); W = lambda x, y, z: O + A([x, y, z]); s.O = O
    for sd, wr, el in (("R", (.075, -.02, .945), (-.26, -.02, .93)), ("L", (.0, -.045, 1.015), (.32, -.06, .97))): mh.ik2(a, f"upperarm01.{sd}", f"lowerarm01.{sd}", W(*wr), W(*el), upper2=f"upperarm02.{sd}", lower2=f"lowerarm02.{sd}")
    mh.aim(a, "wrist.R", (.80, -.30, -.52), -20); mh.aim(a, "wrist.L", (-.72, -.28, -.62), 25)
    for sd in "RL": s.dedos(sd, .12, .10)
    f = A([math.sin(math.radians(34)), -math.cos(math.radians(34)), 0]); l = A([-f[1], f[0], 0]); hp = s.hip()
    zf = O[2]; R = hp + f * .13 - l * .075; Lf = hp - f * .24 + l * .085
    mh.ik2(a, "upperleg01.R", "lowerleg01.R", (R[0], R[1], zf + .042), hp + f * 1.2 + A([0, 0, -.3]), upper2="upperleg02.R", lower2="lowerleg02.R"); mh.ik2(a, "upperleg01.L", "lowerleg01.L", (Lf[0], Lf[1], zf + .140), hp + f * 1.2 + A([0, 0, -.4]), upper2="upperleg02.L", lower2="lowerleg02.L")
    mh.aim(a, "foot.R", f * .9 + A([0, 0, -.33])); mh.aim(a, "foot.L", f * .50 + A([0, 0, -.86]))
    for k in range(1, 6):
        for q in (f"toe{k}-1.L",):
            if q in a.pose.bones: mh.aim(a, q, f * .98 + A([0, 0, -.12]))
    s.fw, s.lt = f, l; s.h = s.H; s.cerrar(asiento=O); facciones(s)
    print("cadera", (s.J["upperleg01.L"][0] + s.J["upperleg01.R"][0]) / 2, "ojos", s.em, "suelo", s.V[:, 2].min(), "ed", s.ed, "f", s.f); return s

def facciones(s):
    """Retoque escultórico del rostro sobre el ajuste de proporciones, leído en la foto frontal oficial."""
    # tercio inferior: base de la nariz, labios y mentón a la altura que dan en la foto; comisuras caídas
    x, y, z = s.loc.T; w = s.rw["head"] * smooth(-.9, -.1, y) * (1 - smooth(.75, 1.25, np.abs(x))); w = np.where(np.isin(s.vp, (3, 4, 5)), 1., w)
    dz = np.interp(z, [-2.1, -1.52, -1.36, -1.24, -1.0, -.80, -.35], [0, .17, .165, .135, .115, .09, 0]) - .055 * np.clip(np.abs(x) / .34, 0, 1.2) ** 2 * np.exp(-((z + 1.28) / .16) ** 4); s.V = s.V + (dz * w * s.ed)[:, None] * s.u; s.cara()
    l = s.loc; x, y, z = l.T; bx = np.abs(x); g = lambda c, w: np.exp(-(c / w) ** 2); on = s.rw["head"] * smooth(-.35, .05, y) * (s.vp == 0); D = np.zeros((len(l), 3))
    # nariz larga de dorso recto y estrecho, con planos laterales limpios
    nz = on * smooth(-.84, -.66, z) * (1 - smooth(.22, .52, z)); D[:, 1] += nz * (.115 * g(x, .105) - .055 * g(bx - .235, .085)) * (1 - .45 * smooth(-.50, -.68, z))
    D[:, 0] -= on * x * .26 * g(z + .56, .24) * (1 - smooth(.34, .52, bx))
    # cuencas hundidas, pómulo alto y mejilla enjuta con surco hacia la boca
    D[:, 1] -= on * .055 * g(bx - .24, .11) * g(z - .16, .16); D[:, 1] -= on * .075 * g(bx - .66, .20) * g(z + .80, .26); D[:, 1] += on * .035 * g(bx - .74, .22) * g(z + .30, .16)
    # párpado superior pesado y bolsa bajo el ojo
    D[:, 1] += on * .030 * g(bx - .5, .24) * g(z - .15, .045); D[:, 1] += on * .022 * g(bx - .5, .22) * g(z + .17, .045)
    s.V = s.V + D @ A([s.x, s.f, s.u]) * s.ed; s.N = normales(s.V, s.F); s.cara()

def dientes(s, M, coll):
    """Hilera superior visible en la boca entreabierta."""
    mb = MB("Ecce_Homo_Dientes"); e = s.ed; w = [.085, .070, .066, .060]; x = 0.
    for sg in (-1, 1):
        x = 0.
        for k, a in enumerate(w):
            c = x + a / 2; x += a; h = s.hb.ray_cast(Vector(s.hd((sg * c, 2.4, -1.03))), Vector(-s.f), e * 5)
            if h[0] is None: continue
            y = (A(h[0]) - s.em) @ s.f / e - .085 - .25 * c * c; th = np.linspace(0, 2 * math.pi, 10, endpoint=False); se = lambda t: np.sign(t) * np.abs(t) ** .5; hh = .050 - .008 * k; P = [[s.hd((sg * c + q * a * .47 * se(math.cos(t)), y + dy, -1.095 - .55 * c * c + q * hh * se(math.sin(t)))) for t in th] for q, dy in ((1, -.05), (1, 0), (.75, .022), (.02, .028))]; mb.grid(A(P), M["poli"], (.80, .74, .62), closed_u=True, flip=sg > 0 and False)
    return mb.build(coll)

def policromia(s):
    C = pintar(s, tono=(.82, .69, .60), labio=(.62, .20, .15), iris=(.40, .28, .16), ceja=(.84, .72, .62), mej=.22, cej=.12); V = s.V; n = lambda k, sd=0: noise3(V, k, sd); mix = lambda C, c, w: C * (1 - np.clip(w, 0, 1)[:, None]) + A(c) * np.clip(w, 0, 1)[:, None]; hd = s.rw["head"]
    # encarnación marfileña en el rostro, agrisada en el cuerpo, veladuras y suciedad en los hundidos
    C = mix(C, (.86, .765, .675), hd * .45 * (s.vp == 0) * (s.loc[:, 2] > -1.0)); cav = np.zeros(len(V)); F = A(s.F)
    cen = np.zeros_like(V); ct = np.zeros(len(V))
    for i in range(4):
        for j in (1, 3): np.add.at(cen, F[:, i], V[F[:, (i + j) % 4]]); np.add.at(ct, F[:, i], 1)
    cav = np.einsum("ij,ij->i", cen / ct[:, None] - V, s.N)
    for _ in range(6):
        q = np.zeros(len(V))
        for i in range(4): np.add.at(q, F[:, i], cav[F[:, (i + 1) % 4]] + cav[F[:, (i + 3) % 4]])
        cav = .5 * cav + .5 * q / ct
    sc = np.percentile(np.abs(cav), 96); C = mix(C, (.42, .29, .23), np.clip(cav / sc, 0, 1) * .42 * (s.vp == 0)); C = mix(C, (.62, .52, .47), .30 * smooth(.45, .75, n(9, 3)) * (1 - hd)); C = mix(C, (.72, .47, .39), .25 * smooth(.5, .8, n(14, 5)) * (1 - hd)); C = mix(C, (.40, .31, .26), .16 * smooth(.62, .80, n(170, 7)) * (1 - hd))
    # sangre: llaga del hombro derecho con regueros, roces de las sogas, rodillas
    sh = s.J["upperarm01.R"][0]; ll = sh + A([-.045, -.055, -.05]); d = np.linalg.norm((V - ll) * [1, 1, .8], axis=1); C = mix(C, (.42, .04, .03), np.exp(-(d / .016) ** 2)); 
    for dx, ln in ((0, .10), (.012, .06), (-.010, .08)):
        q = V - ll; C = mix(C, (.45, .05, .04), np.exp(-((q[:, 0] * .7 + q[:, 1] * .7 - dx) / .0028) ** 2) * (q[:, 2] < 0) * (q[:, 2] > -ln) * (np.linalg.norm(q[:, :2], axis=1) < .05) * .9)
    for sd in "LR": C = mix(C, (.55, .16, .12), .22 * np.exp(-(np.linalg.norm(V - s.J[f"wrist.{sd}"][0], axis=1) / .03) ** 2)); C = mix(C, (.58, .20, .15), .4 * np.exp(-(np.linalg.norm(V - s.J[f"lowerleg01.{sd}"][0] - s.fw * .05, axis=1) / .04) ** 2))
    # sombra de barba y sienes en siena, párpados perfilados
    l = s.loc; mz = ((s.bo - s.em) @ s.u) / s.ed; bx = np.abs(l[:, 0]); fr = l[:, 1] > -.6; bz = -.93 + .12 * (bx - .5) * 0 - .34 * np.exp(-(bx / .34) ** 4) ; C = mix(C, (.42, .22, .11), hd * fr * smooth(.0, .16, bz - l[:, 2]) * .8 * (np.abs(l[:, 2] - mz) > .16)); C = mix(C, (.45, .24, .12), hd * smooth(.10, .24, l[:, 2] - (1.30 - .22 * bx ** 2.6)) * .8)
    # labios finos: borde superior e inferior de la abertura; cejas pintadas en siena, delgadas y arqueadas
    zz = l[:, 2]; base = A([.80, .68, .58]); C = mix(C, base, hd * (l[:, 1] > -.3) * np.exp(-((bx) / .52) ** 6) * np.exp(-((zz + 1.13) / .28) ** 6) * (s.vp == 0)); cu = .05 * (bx / .345) ** 2
    lip = np.exp(-((zz + 1.068 + cu) / .030) ** 4) + np.exp(-((zz + 1.225 + cu * .5) / .045) ** 4); C = mix(C, (.60, .19, .14), hd * (l[:, 1] > -.3) * (bx < .33) * np.clip(lip, 0, 1) * .85 * (s.vp == 0))
    by = .36 + .07 * np.sin(np.clip((bx - .2) / .72, 0, 1) * math.pi * .9) - .20 * np.clip(bx - .45, 0, 1) ** 1.2; C = mix(C, (.34, .18, .09), hd * fr * np.exp(-((zz - by) / (.034 + .012 * (bx < .5))) ** 2) * smooth(.18, .26, bx) * (1 - smooth(.86, .98, bx)) * .9)
    for e in (s.eL, s.eR):
        q = (V - e) @ A([s.x, s.f, s.u]).T / s.ed; r = np.hypot(q[:, 0] / .245, q[:, 2] / .10); C = mix(C, (.22, .13, .09), np.exp(-((r - 1.0) / .13) ** 2) * (q[:, 1] > 0) * (s.vp == 0) * .5)
    return np.clip(C, 0, 1)

COL_P, COL_L = A([.200, .142, .105]), A([.40, .28, .18])
def mechon(mb, P, r, mat, c0, seed=0, k=7, flat=.66, up=None, af=.80):
    """Mechón tallado con estrías de gubia: sección acanalada y punta afilada."""
    mechon.k += 1
    if mechon.k % L.nd(1, 1, 2, 3): return
    P = cr(P, 5); P = resamp(P, L.nd(len(P), 13, 7, 5)); r = r * L.nd(1, 1, 1.5, 2.0); n = len(P); ns = L.nd(20, 6, 4, 4); u = np.linspace(0, 1, n); q = r * (.62 + .45 * np.sin(np.pi * np.clip(u * .8 + .14, 0, 1))) * (1 - af * smooth(.72, 1, u)) * (.35 + .65 * smooth(0, .10, u)); th = np.arange(ns) * 2 * math.pi / ns; T, N, B = L.frames(P, up); tw = .5 * np.sin(u * 5 + seed); a = th[None] + tw[:, None]; g = np.abs(np.sin(th * (k if ns > 12 else ns / 2 * .999) / 2 + (0 if ns > 12 else .5))) ** .6; Q = P[:, None] + (np.cos(a) * (.70 + .36 * g))[..., None] * N[:, None] * q[:, None, None] * flat + (np.sin(a) * (.70 + .36 * g))[..., None] * B[:, None] * q[:, None, None]
    C = np.asarray(c0)[None, None] * (.28 + 1.05 * g)[None, :, None] * np.ones((n, 1, 1)); mb.grid(Q, mat, np.clip(C, 0, 1), closed_u=True); f = tuple(range(ns)); mb.add(Q[-1], [f], mat, C[-1]); mb.add(Q[0], [f[::-1]], mat, C[0])

mechon.k = 0

def cabello(s, M, coll):
    mb = MB("Ecce_Homo_Cabello"); r = np.random.default_rng(7); e = s.ed; B = A([s.x, s.f, s.u]); c = s.hc; mt = M["poli"]
    def surf(d, o): d = A(d, float); d /= np.linalg.norm(d); D = Vector(d @ B); h = s.hb.ray_cast(Vector(c) + D * e * 4, -D, e * 4); q = h[3] if h[0] is not None else e * 2.4; return c + A(D) * (e * (4 + o) - q)
    # casco base
    d = (s.V - c) @ B.T; dn = d / np.linalg.norm(d, axis=1)[:, None]; m = (s.vp == 0) & (s.rg == "head") & ~((dn[:, 1] > .52) & (dn[:, 2] < .56)) & ~((dn[:, 1] > .20) & (dn[:, 2] < .30)) & ~((dn[:, 1] > -.50) & (dn[:, 2] < .16)) & (dn[:, 2] > -.55); F = [f for f, p in zip(s.F, s.fp) if p == 0 and all(m[i] for i in f)]; u = np.unique(np.concatenate([list(f) for f in F])); q = np.full(len(s.V), -1); q[u] = np.arange(len(u)); mb.add(s.V[u] + s.N[u] * e * .13, [tuple(q[i] for i in f) for f in F], mt, COL_P * .8)
    for sg in (-1, 1):
        for lay in range(3):
            n = (17, 15, 12)[lay]
            for i in range(n):
                t = (i + .33 * lay + .25 * r.random()) / n; a0 = math.radians(37 + 104 * t); st = A([sg * .015, math.cos(a0), math.sin(a0)]); dn_ = min(1, t * 1.9)
                # las crenchas bajan onduladas a la sien, se abren sobre la oreja y pasan por detrás
                p1 = A([sg * .40, .82 - 1.05 * t, .55 + .20 * t]); p2 = A([sg * .80, .60 - 1.24 * t, .20 + .22 * t]); p3 = A([sg * .98, .08 - 1.05 * t, .02 + .04 * t]); p4 = A([sg * (.93 - .55 * t), -.42 - .56 * t, -.12]); p5 = A([sg * (.80 - .55 * t), -.50 - .44 * t, -.55]); pk = cr([st, p1, p2, p3, p4, p5], 4); ph = r.random() * 6.28; P = []
                for k, dd in enumerate(pk):
                    w = k / (len(pk) - 1); puff = .26 * math.exp(-((w - .62) / .22) ** 2) * (1 - .6 * t); P.append(surf(dd, .11 + .06 * lay + puff * (1 - smooth(.78, .95, w)) + .035 * math.sin(w * 17 + ph) - (.24 + .06 * lay) * smooth(.80, 1, w)) + s.u * e * .085 * math.sin(w * 16 + ph) * min(1, w * 3))
                mechon(mb, P, e * (.150 - .014 * lay) * (.85 + .3 * r.random()), mt, COL_P * (.8 + .5 * r.random()) + COL_L * .22 * (lay == 0) * (1 - dn_) + COL_L * .10 * r.random(), seed=ph)
        # crenchas de la frente: parten de la raya y descienden onduladas hasta la sien
        def fr_(x, z, o):
            h = s.hb.ray_cast(Vector(s.hd((x, 2.4, z))), Vector(-s.f), e * 6); return A(h[0]) + A(h[1]) * e * o if h[0] is not None else None
        for i in range(11):
            t = i / 10; ph = r.random() * 6.28; P = []; pts = [(.02, 1.36 + .46 * t), (.24, 1.35 + .42 * t), (.50, 1.29 + .40 * t), (.76, 1.20 + .36 * t), (.97, 1.00 + .34 * t), (1.09, .64 + .32 * t)]
            for k, (x, z) in enumerate(pts):
                q = fr_(sg * x, z + .045 * math.sin(k * 1.9 + ph) * (k > 0), .06 + .07 * math.sin(k * .62) + .02 * (i % 2)); 
                if q is not None: P.append(q)
            for dd, o in (((sg * 1.0, .26 - .5 * t, .16), .16), ((sg * 1.0, .02 - .5 * t, .02 + .1 * t), .34), ((sg * .96, -.28 - .4 * t, -.10), .36), ((sg * .90, -.46 - .3 * t, -.36), .30), ((sg * .80, -.62 - .2 * t, -.70), .24), ((sg * .74, -.66 - .2 * t, -.95), .16)): P.append(surf(dd, o + .05 * math.sin(i * 2.)) + s.u * e * .05 * math.sin(i * 1.7))
            mechon(mb, P, e * .118 * (.9 + .25 * r.random()), mt, COL_P * (.95 + .35 * r.random()) + COL_L * (.30 if i < 3 else .12), seed=ph)
        # masa que cae por la nuca
        for i in range(13):
            t = i / 12; a = math.radians(138 + 38 * t); ex = .36 * (1 - t) ** 2; p = surf((sg * math.sin(a), math.cos(a), -.50), .10 + ex); P = [surf((sg * math.sin(a), math.cos(a) - .15, .32), .10)] + [surf((sg * math.sin(a), math.cos(a), -.16), .14 + ex * .8), p]; ln = 1.75 + .5 * r.random(); ph = r.random() * 6.28; dr = -s.u * .30 + A([0, 0, -1.0]) + A([0, .20, 0])
            for k in range(1, 9):
                q = p + dr * ln * e * k / 8 + s.x * e * (.07 * math.sin(k * 1.35 + ph) + sg * .05 * k / 8) + A([0, 1, 0]) * e * .06 * math.cos(k * 1.1 + ph); h = s.bv.find_nearest(Vector(q)); w = A(h[0]); nn = A(h[1])
                if (q - w) @ nn < e * .13: q = w + nn * e * .13
                if np.linalg.norm(q - P[-1]) > e * .55 or (q - s.hc) @ s.f > -.15 * e: break
                P.append(q)
            mechon(mb, P, e * .17, mt, COL_P * (.75 + .5 * r.random()), seed=ph)
    # mechones sueltos documentados: por delante de cada hombro
    kR = s.J["clavicle.R"][0] if "clavicle.R" in s.J else s.J["neck01"][0]
    def suelto(sg, pts, n, rr):
        for i in range(n):
            o = (i - (n - 1) / 2) * e * .13; P = []
            for k, (x, y, z) in enumerate(pts):
                q = s.hd((x, y, z)) + s.x * o * (1 - .45 * k / len(pts)) + s.f * e * .05 * (i % 2); h = s.bv.find_nearest(Vector(q)); w, nn = A(h[0]), A(h[1])
                if (q - w) @ nn < e * .14: q = w + nn * e * .14
                P.append(q)
            mechon(mb, P, e * rr, mt, COL_P * (.8 + .5 * r.random()) + COL_L * .06, seed=i * 2., af=.96)
    suelto(1, [(1.10, -1.70, -1.0), (1.22, -1.15, -1.28), (1.10, -.50, -1.60), (1.22, -.40, -2.10), (1.38, -.30, -2.60), (1.42, -.10, -3.00), (1.30, .02, -3.35), (1.36, .05, -3.62)], 4, .185); suelto(-1, [(-1.10, -1.70, -1.0), (-1.18, -1.15, -1.24), (-1.22, -.72, -1.45), (-1.55, -.62, -1.72), (-1.85, -.50, -2.02), (-1.72, -.40, -2.42), (-1.86, -.30, -2.78)], 4, .185)
    return mb.build(coll)

def barba_tallada(s, M, coll):
    mb = MB("Ecce_Homo_Barba"); r = np.random.default_rng(5); e = s.ed; mz = ((s.bo - s.em) @ s.u) / e; mz = -1.13
    def sup(x, z):
        h = s.hb.ray_cast(Vector(s.hd((x, 2.4, z))), Vector(-s.f), e * 5); return (A(h[0]), A(h[1])) if h[0] is not None and h[2] is not None else None
    # base
    for lay, (zc, z1, n, w0, o0) in enumerate(((-1.86, -2.98, 19, .20, .04), (-1.78, -2.86, 21, .175, .08), (-1.68, -2.62, 22, .155, .10), (-1.60, -2.30, 22, .135, .10), (-1.53, -2.02, 20, .115, .09))):
        for i in range(n):
            t = (i + .5 * (lay % 2)) / (n - .5) * 2 - 1; at = abs(t); sg = 1 if t >= 0 else -1; x0 = t * .97; z0 = zc + (-1.02 + .03 * lay - zc) * at ** 1.8; q = sup(x0 * (.98 - .02 * at), z0)
            if q is None: continue
            p, nn = q; nn = nn * .5 + s.f * .6 * (1 - .5 * at) + s.x * sg * .5 * at; x1 = sg * (.16 + .46 * at ** 1.3); ze = z1 + .50 * at ** 1.6 + .10 * r.random() + .10 * (at < .10); ph = r.random() * 6.28; P = []
            pe = s.hd((x1, max(.30, (p - s.em) @ s.f / e * .75 + .10), ze))
            for k in range(8):
                w = k / 7; c = p + (pe - p) * w + nn * e * (o0 * (.25 + 1.0 * math.sin(math.pi * min(1, w * .9 + .06)))); c = c + s.x * e * .085 * math.sin(w * 8.5 + .45 * i + lay) * (.35 + w) * sg + s.f * e * .03 * math.cos(w * 7 + ph); P.append(c)
            mechon(mb, P, e * w0 * (.85 + .3 * r.random()), M["poli"], COL_P * (.75 + .5 * r.random()) + COL_L * (.02 + .16 * (lay >= 3) + .10 * r.random()), seed=ph, af=.93)
    # patillas y mejilla
    for sg in (-1, 1):
        for i in range(12):
            t = i / 11; q = sup(sg * (1.04 - .42 * t), -.86 - .46 * t)
            if q is None: continue
            p, nn = q; d = -s.u + s.x * -sg * .12; P = [p + nn * e * (.01 + .045 * math.sin(k * .6)) + d * e * .13 * k + s.x * sg * e * .03 * math.sin(k * 1.6 + i) for k in range(6)]; mechon(mb, P, e * .085, M["poli"], COL_P + COL_L * .30, seed=i)
        # bigote
        for i in range(8):
            t = i / 7; a = sup(sg * (.05 + .20 * t), -.76 - .04 * t); b_ = sup(sg * (.29 + .08 * t), -.89 - .04 * (1 - t)); c = sup(sg * (.43 + .06 * t), -1.12); d_ = sup(sg * (.50 + .04 * t), -1.36)
            if None in (a, b_, c, d_): continue
            P = [a[0] + a[1] * e * .01, (a[0] + b_[0]) / 2 + s.f * e * .07, b_[0] + b_[1] * e * .085, c[0] + c[1] * e * .10, d_[0] + d_[1] * e * .10]; mechon(mb, P, e * .046, M["poli"], COL_P + COL_L * (.22 + .2 * r.random()), seed=i)
        for i in range(5):   # mosca bajo el labio
            q = sup(sg * (.03 + .09 * i), -1.50 - .02 * i)
            if q: P = [q[0] + q[1] * e * .0, q[0] + q[1] * e * .07 - s.u * e * .16, q[0] + q[1] * e * .10 - s.u * e * .36 + s.x * sg * .02 * e]; mechon(mb, P, e * .07, M["poli"], COL_P + COL_L * .45, seed=i)
    return mb.build(coll)

def pestanas_y_ojos(s, M, coll):
    mb = MB("Ecce_Homo_Pestanas"); 
    for e in (s.eL, s.eR):
        for i in range(L.nd(17, 9, 0)):
            t = i / max(1, L.nd(16, 8, 1)) * 2 - 1; q = e + s.x * s.ed * .235 * t + s.u * s.ed * (.095 - .085 * t * t); h = s.hb.ray_cast(Vector(q + s.f * s.ed * 1.0), Vector(-s.f), s.ed * 2)
            if h[0] is None: continue
            p = A(h[0]); tube(mb, cr([p, p + s.f * s.ed * .045 + s.u * s.ed * .012, p + s.f * s.ed * .065 + s.u * s.ed * .05 + s.x * s.ed * .02 * t], 3), s.ed * np.linspace(.007, .002, 7), M["poli"], 4, (.16, .10, .07))
    return mb.build(coll)

def soga(mb, P, r, mat, col=(1, 1, 1), vueltas=60, uv=None):
    """Cordón torzal de tres cabos."""
    P = np.asarray(P, float)
    if L.QL: cl = np.allclose(P[0], P[-1]); LT = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); P = resamp(P, max(8, int(LT / L.nd(1, .007, .016, .03)))); tube(mb, P[:-1] if cl else P, r * 1.05, mat, 6, A(col) * .92, closed=cl); return
    LL = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); P = resamp(P, int(LL * abs(vueltas) / .75) + 4); n = len(P); T, N, B = L.frames(P); LL = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    for k in range(3):
        a = LL * vueltas + k * 2 * math.pi / 3; tube(mb, P + (N * np.cos(a)[:, None] + B * np.sin(a)[:, None]) * r * .52, r * .56, mat, 6, col)

def cordones(s, M, coll):
    mb = MB("Ecce_Homo_Cordones"); O = M["laton"]; go = L.material("MM_CordonOro", (.76, .60, .32), .48, .7)
    for sd, off in (("R", .028), ("L", .034)):   # brazaletes de cordón trenzado en cada muñeca
        a, b = s.J[f"lowerarm02.{sd}"][0], s.J[f"wrist.{sd}"][0]; d = (b - a) / np.linalg.norm(b - a); e1 = np.cross(d, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1); fs = [f for f, p in zip(s.F, s.fp) if p == 0 and s.rg[f[0]] in ("fore", "hand") and abs((s.V[f[0]] - b) @ d) < .09 and np.linalg.norm(np.cross(s.V[f[0]] - b, d)) < .052]; bv = BVHTree.FromPolygons(s.V.tolist(), fs)
        for k in range(6):
            c = b - d * (off - .010 + .0088 * k); th = np.linspace(0, 2 * math.pi, 40, endpoint=False); P = []
            for t in th: q = e1 * math.cos(t) + e2 * math.sin(t); h = bv.ray_cast(Vector(c + q * .06), Vector(-q), .06); P.append((A(h[0]) if h[0] is not None else c + q * .03) + q * .0035 + d * .0022 * math.sin(t * 6 + k * math.pi))
            P = A(P); P = np.vstack([P, P[:1]]); soga(mb, P, .0052, go, vueltas=330)
    # cabo doble que cuelga ante la columna, con nudos de pasamanería y borlas
    w = s.J["wrist.R"][0]
    for k, dx in enumerate((-.008, .012)):
        zt = (.40, .35)[k]; p = [w + A([-.005 + dx, -.045, -.035]), w + A([dx, -.062, -.07]), [w[0] + dx - .002, -RC - .024, .80], [w[0] + dx * 1.2, -RC - .018, .62], [w[0] + dx * 1.4, -RC - .018, zt]]; P = resamp(cr(p, 10), 160); soga(mb, P, .0052, go, vueltas=330)
        for z in ((.775, .60), (.735, .55))[k]:
            c = A([np.interp(z, P[::-1, 2], P[::-1, 0]), np.interp(z, P[::-1, 2], P[::-1, 1]), z])
            lathe(mb, [(.005, .024), (.010, .020), (.007, .014), (.015, .006), (.018, 0), (.015, -.006), (.007, -.014), (.010, -.020), (.005, -.024)][::-1], go, c, 18, fn=lambda th, t: 1 + .07 * np.cos(th * 9))
        c = P[-1]; lathe(mb, [(.013, -.085), (.0125, -.045), (.009, -.030), (.014, -.022), (.017, -.010), (.012, 0), (.005, .008)], go, c, 24, fn=lambda th, t: 1 + (.10 * np.cos(th * 12) if t < .3 else .03 * np.cos(th * 9)))
        for i in range(L.nd(22, 0)): a = i * 2 * math.pi / 22; q = A([math.cos(a), math.sin(a), 0]) * .0125; tube(mb, [c + q * .8 + [0, 0, -.032], c + q + [0, 0, -.06], c + q * 1.1 + [0, 0, -.105]], .0016, go, 4)
    return mb.build(coll)

def perizoma(s, M, coll):
    """Paño de pureza blanco (presentación 2026): plisado, ceñido con galón dorado y rematado en fleco."""
    mb = MB("Ecce_Homo_Perizoma"); W = A([.90, .885, .84]); go = L.material("MM_CordonOro", (.76, .60, .32), .48, .7); li = M["lino"]
    f, l = s.fw, s.lt; hp = (s.J["upperleg01.L"][0] + s.J["upperleg01.R"][0]) / 2; ax = s.J["spine04"][0] - s.J["root"][0]; ax /= np.linalg.norm(ax); wc = s.J["spine04"][0] - ax * .02
    # caderas: cáscara tensa bajo el plano de la cintura
    sel = lambda rg, V: np.isin(rg, ("thigh", "torso")) & ((V - wc) @ ax < 0) & (V[:, 2] > hp[2] - .10); ropa(mb, s, sel, .013, li, W, fold=0)
    ok = ((s.V - wc) @ ax < -.005) & np.isin(s.rg, ("thigh", "shin", "torso")); fs = [q for q, p in zip(s.F, s.fp) if p == 0 and all(ok[i] for i in q)]; bv = BVHTree.FromPolygons(s.V.tolist(), fs); seg, rows = L.nd((200, 46), (120, 22), (72, 13), (48, 8)); th = np.linspace(0, 2 * math.pi, seg, endpoint=False); D = np.stack([np.cos(th), np.sin(th)], 1); zt, zb = hp[2] + .085, .43; R = np.zeros((rows, seg)); prev = None; cc = np.zeros((rows, 3))
    kn = (s.J["lowerleg01.L"][0] + s.J["lowerleg01.R"][0]) / 2
    for k in range(rows):
        t = k / (rows - 1); z = zt + (zb - zt) * t; c = hp * (1 - t) + (kn - f * .015) * t; c = A([c[0], c[1], z]); cc[k] = c; r = np.zeros(seg)
        for i in range(seg): d = Vector((*D[i], 0)); h = bv.ray_cast(Vector(c) + d * .6, -d, .6); r[i] = .6 - h[3] if h[0] is not None else 0
        sup = ((r[:, None] * D) @ D.T).max(0); r = .80 * sup + .20 * r; q = np.exp(-(np.arange(-9, 10) / 4.) ** 2); q /= q.sum(); r = np.convolve(np.r_[r[-9:], r, r[:9]], q, "valid") + .014
        if prev is not None: r = np.maximum(r, prev - .0058)
        prev = r; R[k] = r
    t = np.linspace(0, 1, rows)[:, None]; a = th[None]; back = .5 - .5 * np.cos(th - math.atan2(-f[1], -f[0])); n = 24
    jit = th / (2 * math.pi) * n + .32 * np.sin(th * 5 + 1) + .22 * np.sin(th * 11); g = np.abs(np.sin((jit[None] + .30 * t * np.sin(th * 3)[None] + .12 * np.sin(t * 9 + th[None] * 2)) * math.pi)) ** .7; g2 = np.abs(np.sin((jit[None] * 2.0 + .4 + .25 * t) * math.pi)) ** .8
    amp = .019 * smooth(.0, .35, t) * (.55 + .75 * t) + .004; R = R + amp * ((g - .5) * 1.5 + .35 * (g2 - .5)) + .020 * t ** 1.4; P = np.empty((rows, seg, 3)); P[..., 0] = cc[:, :1] + R * np.cos(a); P[..., 1] = cc[:, 1:2] + R * np.sin(a); P[..., 2] = cc[:, 2:3] - .012 * t * np.sin(th * 3)[None]
    # caída hacia atrás (talón izquierdo) y sombra en los pliegues
    P[..., :2] += -f[:2] * .05 * (t ** 1.5)[..., None]; sh = (W[None, None] * (.70 + .34 * g[..., None])); uv = np.stack([np.tile(th * .18, (rows, 1)), P[..., 2]], -1); mb.grid(P, li, np.clip(sh, 0, 1), uv=uv, closed_u=True, flip=True); mb.grid(P - np.concatenate([np.stack([np.cos(a), np.sin(a)], -1) * .004 * np.ones((rows, 1, 1)), np.zeros((rows, seg, 1))], -1), li, W * .8, uv=uv, closed_u=True)
    # galón y fleco inferiores
    for z_, rr in ((-1, .0052), (-L.nd(3, 2), .004)): tube(mb, P[z_] + np.stack([np.cos(th), np.sin(th), 0 * th], 1) * .003, rr, go, 6, closed=True)
    def fleco(Q, ln, dn=None):
        if L.QL:   # fleco en cinta dentada
            Q = resamp(Q, max(8, int(len(Q) * L.nd(1, .8, .4, .2)))); bj = Q + A([[0, 0, -ln * (1 if i % 2 else .72)] for i in range(len(Q))]); mb.grid(np.stack([Q, bj]), go, A([[[1, 1, 1]], [[.7, .7, .7]]]) * np.ones((2, len(Q), 3))); return
        for i in range(0, len(Q) - 1):
            for w in (0, .5): p = Q[i] * (1 - w) + Q[i + 1] * w; tube(mb, [p, p + A([0, 0, -ln * .55]), p + A([.002 * math.sin(i), .002 * math.cos(i * 1.7), -ln])], [.0024, .0020, .0014], go, 4)
    fleco(np.vstack([P[-1], P[-1][:1]]), .048)
    fb = [q for q, p in zip(s.F, s.fp) if p == 0 and all(s.rg[i] in ("torso", "thigh") for i in q)]; b2 = BVHTree.FromPolygons(s.V.tolist(), fb)
    # paño sobrepuesto: cae desde la cintura por el costado derecho de la talla (izquierda del espectador), doblado en dos caídas
    o = hp - l * .15 + f * .04; ou = -l
    for j, (df, z0, z1, wd, sd) in enumerate(((.075, .055, -.36, .115, 1), (-.03, .06, -.27, .10, 4))):
        K = []; h0 = b2.ray_cast(Vector(wc - ax * .022 + ou * .4 + f * (df * .5)), Vector(-ou), .4); a0 = A(h0[0]) if h0[0] is not None else o
        for w in np.linspace(-1, 1, 5): b = o + f * (df + wd * w * .62); K.append([a0 + ou * .006 + f * w * .022 + A([0, 0, .008 - .012 * abs(w)]), a0 + ou * (.022 + .008 * j) + f * w * .040 + A([0, 0, -.045]), b + ou * (.055 + .012 * j) + f * w * .004 + A([0, 0, (z0 + z1) * .42]), b + ou * (.068 + .014 * j) + f * w * .02 + A([0, 0, z1 * .7]), b + ou * (.070 + .016 * j) + f * w * .03 + A([0, 0, z1 - .03 * w * sd / 4])])
        G = panio(mb, K, li, W * .97, 40, 40, 5, .013, seed=sd, ph=.3 * j); E = G[:, -1]; tube(mb, E, .005, go, 6); tube(mb, G[:, -min(3, L.nd(3, 2))] + ou * .003, .004, go, 6); fleco(resamp(E, 46), .044)
    # ceñidor: banda tejida de oro que rodea la cintura
    e1 = np.cross(ax, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(ax, e1); th = np.linspace(0, 2 * math.pi, 120, endpoint=False); fb = [q for q, p in zip(s.F, s.fp) if p == 0 and all(s.rg[i] in ("torso", "thigh") for i in q)]; b2 = BVHTree.FromPolygons(s.V.tolist(), fb); G = []
    for k in range(9):
        w = (k - 4) * .0068; ring = []
        for t_ in th: q = e1 * math.cos(t_) + e2 * math.sin(t_); c = wc - ax * .012 + ax * w; h = b2.ray_cast(Vector(c + q * .4), Vector(-q), .4); ring.append((A(h[0]) if h[0] is not None else c + q * .13) + q * (.016 + .003 * (k % 2)))
        G.append(ring)
    G = A(G); 
    for k in range(9): soga(mb, np.vstack([G[k], G[k][:1]]), .0043, go, vueltas=300 * (1 if k % 2 else -1))
    return mb.build(coll)

def potencias(s, M, coll):
    """Tres potencias caladas de plata sobredorada: óvalo de celosía con cabujón, orla de rocalla, llamas y tres rayos flordelisados."""
    og = L.material("MM_PlataSobredorada", (.93, .74, .40), .20, 1.0, double=True); ge = L.material("MM_Cabujon", (.93, .92, .90), .12, coat=.5); top = s.hc + s.u * s.ed * 2.16 + s.f * s.ed * .35
    for i, (an, dx) in enumerate(((0, 0), (38, 1), (-38, -1))):
        mb = MB("Ecce_Homo_Potencia_" + ("Central", "Izquierda", "Derecha")[i]); a = math.radians(an); v = s.u * math.cos(a) + s.x * math.sin(a); u = s.x * math.cos(a) - s.u * math.sin(a); f = s.f; o = s.hc + s.f * s.ed * .30 + v * s.ed * (2.02 if i == 0 else 1.98) + (0 if i == 0 else 1) * s.x * dx * s.ed * .20
        Pt = lambda x, y, z=0: o + u * x + v * y + f * z; tube(mb, [Pt(0, -.030, -.004), Pt(0, .0, 0)], .0032, og, 6)
        c0 = .036; th = np.linspace(0, 6.283, 40, endpoint=False); rx, ry = .0205, .0245
        for q in (1., 1.14): tube(mb, [Pt(rx * q * math.cos(t), c0 + ry * q * math.sin(t), .001) for t in th], .0019, og, 6, closed=True)
        for k in L.nd(range(-3, 4), range(-3, 4), (-2, 0, 2), (0,)):
            for sg in (-1, 1):
                x = k * .0062; pts = [(x + sg * w, w) for w in np.linspace(-.03, .03, 25)]; pts = [p for p in pts if (p[0] / rx) ** 2 + (p[1] / ry) ** 2 < 1]
                if len(pts) > 1: tube(mb, [Pt(p[0], c0 + p[1]) for p in (pts[0], pts[-1])], .0011, og, 5)
        esfera(mb, Pt(0, c0, .002), .0088, ge, nu=16, nv=10, s=(1, .6, 1.25)); tube(mb, [Pt(.0095 * math.cos(t), c0 + .0118 * math.sin(t), .004) for t in th], .0014, og, 5, closed=True)
        for sg in (-1, 1):   # orla de rocalla
            for (cx, cy, ro, sc, kind) in ((.027, .030, .25, .030, 0), (.024, .058, .9, .026, 1), (.016, .010, -.7, .026, 1), (.010, .064, 1.6, .020, 1)):
                q = ese(.55, 1.2, n=46) if kind == 0 else ce(1.0, n=46); q = q - q.mean(0); P = np.stack([Pt(sg * (cx + (p[0] * math.cos(ro) - p[1] * math.sin(ro)) * sc), cy + (p[0] * math.sin(ro) + p[1] * math.cos(ro)) * sc, .003) for p in q]); hoja(mb, P, .0058, .0036, og, up=f, lob=5, tip=False, m=5)
        P = lambda r_: 0; concha(mb, Pt(0, .058, .002), .013, og, ribs=7, h=.35, u=u, v=v, out=f, nr=5); concha(mb, Pt(0, .0135, .003), .010, og, ribs=5, h=.3, u=u, v=-v, out=f, nr=5); 
        for x in np.linspace(-.021, .021, L.nd(7, 7, 0)): esfera(mb, Pt(x, .0715 - 7 * x * x * 1.5, .003), .0021, og, nu=8, nv=6)
        for k, (ag, ln) in enumerate(((0, .078), (19, .060), (-19, .060))):
            b = math.radians(ag); d = v * math.cos(b) + u * math.sin(b); e = np.cross(d, f); p0 = Pt(.030 * math.sin(b), .066 - .004 * abs(math.sin(b)) * 3); p1 = p0 + d * ln; tube(mb, [p0, p1], [.0023, .0017], og, 6)
            c = p1; hoja(mb, cr([c - d * .004, c + d * .010, c + d * .024], 5), .010, .003, og, up=f, m=5)
            for sg in (-1, 1): hoja(mb, cr([c - d * .001, c + d * .007 + e * sg * .006, c + d * .011 + e * sg * .0115, c + d * .004 + e * sg * .0135], 4), .0052, .0026, og, up=f, m=5)
            tube(mb, [c - e * .0065, c + e * .0065], .0016, og, 6); esfera(mb, c + d * .026, .0019, og, nu=8, nv=6)
        for ag, ln in ((9.5, .044), (-9.5, .044), (29, .040), (-29, .040), (5, .030), (-5, .030)):   # llamas
            b = math.radians(ag); d = v * math.cos(b) + u * math.sin(b); e = np.cross(d, f); t = np.linspace(0, 1, 16); p0 = Pt(.034 * math.sin(b), .066); Q = p0 + d * (ln * t)[:, None] + e * (.0022 * np.sin(t * 13))[:, None]; hoja(mb, Q, .0062, .0022, og, up=f, m=5, w0=.8)
        mb.build(coll)

def columna(s, M, coll):
    mb = MB("Ecce_Homo_Columna"); R = RC; N = M["negro"]; lathe(mb, [(R * 1.20, 0), (R * 1.20, .028), (R * 1.13, .034), (R * 1.17, .046), (R * 1.13, .060), (R * 1.03, .066), (R * 1.015, .080), (R * 1.01, .30), (R * .985, .62), (R * .955, .800), (R * .955, .806), (R * 1.02, .812), (R * 1.04, .822), (R * 1.02, .832), (R * .955, .838), (R * .955, .860), (R * 1.0, .872), (R * 1.04, .884), (R * 1.03, .897), (R * .98, .900)], N, (0, 0, 0), 64); lathe(mb, [(.028, .900), (.028, .908), (.024, .911), (.010, .912)], M["hueco"], (.0, .02, 0), 20); return mb.build(coll)

def build(M, parent=None):
    rt = L.coll("Ecce_Homo", parent); s = figura(); C = policromia(s); mb = MB("Ecce_Homo_Talla"); 
    # costillas y arcos marcados en los costados (visibles en la vista lateral de 2026)
    ax = s.J["spine01"][0] - s.J["spine04"][0]; q = (s.V - s.J["spine04"][0]) @ (ax / np.linalg.norm(ax)); lat = np.abs((s.V - s.J["spine02"][0]) @ s.lt); w = (s.rg == "torso") * smooth(.045, .085, lat) * smooth(-.02, .05, q) * (1 - smooth(.20, .27, q)); s.V = s.V + s.N * (w * .0019 * np.sin((q + lat * .55 - .3 * (s.V[:, 2] - s.V[:, 2].mean())) * 2 * math.pi / .031))[:, None]
    nm = ("cuerpo", "ojos"); f2 = [f for f, p in zip(s.F, s.fp) if p in (0, 3, 4, 5)]; u0 = s.UVl.reshape(-1, 4, 2); us = u0[np.isin(s.fp, (0, 3, 4, 5))]
    body = MB("Ecce_Homo_Talla"); body.add(s.V, f2, L.material("MM_EcceHomo_Carnes", rough=.36, vcol=True, coat=.08), C); ob = body.build(rt); ob.data.uv_layers["UVMap"].data.foreach_set("uv", us.ravel()); limpia(ob); ob["manos"] = [float(c) for k in "LR" for c in s.J[f"wrist.{k}"][1]]
    ey = MB("Ecce_Homo_Ojos"); ey.add(s.V, [f for f, p in zip(s.F, s.fp) if p in (1, 2)], M["ojo"], C); limpia(ey.build(rt))
    cabello(s, M, rt); barba_tallada(s, M, rt); pestanas_y_ojos(s, M, rt); dientes(s, M, rt); perizoma(s, M, rt); cordones(s, M, rt); potencias(s, M, rt); columna(s, M, rt); return rt, s

def limpia(ob):
    import bmesh; bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS"); bm.to_mesh(ob.data); bm.free()
