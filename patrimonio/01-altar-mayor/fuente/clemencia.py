"""Nuestra Señora de la Clemencia (Francisco Gijón, 2004): dolorosa de candelero.
Presentación documentada en la capilla: saya de terciopelo granate, manto negro-azulado con orla de roleos bordados,
pechera de encaje, toca, corona de plata con ráfaga y doce estrellas, corazón, puñal, pañuelo y rosario. Origen: base."""
import math
import numpy as np, bpy, cv2
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import lib as L, mh
from lib import MB, cr, resamp, tube, hoja, esfera, lathe, flor, voluta, smooth, noise3
from fig import *
from ecce_homo import limpia, soga
SRC = [(.715, -.02), (.29, -.03), (.51, .06), (.51, -.095), (.17, .28), (.80, .16), (0, -.50), (0, -.66), (.24, -.60), (0, 0), (.37, -1.13), (0, -.95), (0, -1.065), (0, -1.10), (0, -1.29), (0, -1.78), (1.27, 0), (1.00, -1.0), (.70, -1.55), (0, 1.90), (1.2, 1.0)]
DST = [(.71, -.03), (.25, -.03), (.48, .075), (.49, -.10), (.19, .36), (.86, .22), (0, -.62), (0, -.76), (.225, -.66), (0, 0), (.325, -1.17), (0, -1.00), (0, -1.085), (0, -1.112), (0, -1.29), (0, -1.86), (1.13, 0), (.95, -1.0), (.62, -1.60), (0, 1.85), (1.1, 1.0)]
TG = {"head/head-oval": .5, "expression/units/caucasian/eyebrows-left-inner-up": .8, "expression/units/caucasian/eyebrows-right-inner-up": .8, "expression/units/caucasian/mouth-open": .07, "nose/nose-scale-depth-incr": .5, "nose/nose-hump-incr": .15, "mouth/mouth-lowerlip-height-incr": .2}

def bordado_tex():
    """Dibujo propio de la orla: tallo ondulante con roleos y hojas dobles, según la composición visible en la fotografía."""
    S = (2048, 512); h, w = S; m = np.zeros(S, np.uint8); LA = cv2.LINE_AA
    def hoja_(p, a, l, b, c=255): cv2.ellipse(m, (int(p[0] + math.cos(a) * l / 2), int(p[1] + math.sin(a) * l / 2)), (int(l / 2), int(b)), math.degrees(a), 0, 360, c, -1, LA); cv2.line(m, (int(p[0]), int(p[1])), (int(p[0] + math.cos(a) * l * .9), int(p[1] + math.sin(a) * l * .9)), 110, 4, LA)
    n = 4; per = h / n
    for off in (-h, 0, h):
        y = np.linspace(0, h, 400); x = w * .5 + w * .17 * np.sin(y / per * 2 * math.pi); cv2.polylines(m, [np.stack([x, y + off], 1).astype(np.int32)], False, 255, 15, LA)
        for k in range(2 * n):
            sg = 1 if k % 2 == 0 else -1; cy = (k + .5) * per / 2 + off; cx = w * .5 - sg * w * .06; v = voluta(1.45, 88, 14, 60, 0 if sg > 0 else math.pi, -sg); cv2.polylines(m, [(v + [cx, cy]).astype(np.int32)], False, 255, 15, LA); cv2.circle(m, (int(cx), int(cy)), 17, 255, -1, LA)
            q = (w * .5 + sg * w * .17, cy)
            for a, l, b in ((-.25, 145, 24), (.55, 130, 23), (-1.05, 118, 21), (1.25, 100, 18)): hoja_(q, a if sg > 0 else math.pi - a, l, b)
            q = (w * .5 - sg * w * .16, cy - per * .12)
            for a, l, b in ((-.7, 105, 18), (.2, 100, 17)): hoja_(q, math.pi - a if sg > 0 else a, l, b)
    f = m.astype(np.float32) / 255; hl = np.sin(np.add.outer(np.arange(h), np.arange(w)) * .55) * .5 + .5; ht = cv2.GaussianBlur(f, (0, 0), 7) * .8 + f * .4 + hl * f * .10; bg = np.array([.035, .042, .058]) * (.7 + .6 * L.fbm(h, w, 60, 3, 5))[..., None]; au = np.array([.80, .70, .47]) * (.62 + .42 * hl)[..., None]
    c = bg * (1 - f[..., None]) + au * f[..., None]; L.save("clemencia_orla_col.jpg", c); L.save("clemencia_orla_nrm.jpg", L.normal_from(ht, 5)); L.save("clemencia_orla_orm.jpg", np.stack([np.ones_like(f), .9 - .5 * f, .85 * f], -1))
    # encaje de la pechera y tul de lunares, con transparencia
    N = 1024; a = np.zeros((N, N), np.uint8); K = 32
    for i in range(K):
        for j in range(K): cx, cy = int((i + .5 * (j % 2)) * N / K), int(j * N / K); [cv2.circle(a, (cx + dx, cy + dy), int(N / K * .56), 170, 3, LA) for dx in (0, N) for dy in (0, N)]
    for i in range(8):
        for j in range(8):
            cx, cy = int((i + .5) * N / 8), int((j + .5) * N / 8)
            for k in range(8): an = k * math.pi / 4; cv2.ellipse(a, (int(cx + math.cos(an) * 27), int(cy + math.sin(an) * 27)), (24, 9), math.degrees(an), 0, 360, 255, -1, LA)
            cv2.circle(a, (cx, cy), 8, 255, -1, LA)
    rgba = np.dstack([np.full((N, N, 3), (238, 236, 228), np.uint8), np.maximum(a, 70)]); cv2.imwrite(L.os.path.join(L.TEX, "encaje_col.png"), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA))

def figura():
    s = Fig("Clemencia", 1, gender=0, age=.5, weight=.44, muscle=.45, prop=.8, tg=TG, sub=2, ajuste=(SRC, DST, 0), height=.42); s.ir = .50; s.h = 1.60
    s.brazo("R", (.015, -.150, -.215), (.55, .15, -.75), mano=(-.62, -.55, .10)); s.brazo("L", (-.030, -.160, -.250), (.55, .15, -.75), mano=(-.66, -.52, .0)); 
    for q in "LR": s.dedos(q, .28, .2)
    s.orienta_cabeza((-.10, -.99, -.03), (-.05, 0, 1)); s.cerrar(); return s

def policromia(s):
    C = pintar(s, tono=(.80, .625, .515), labio=(.80, .625, .515), iris=(.36, .30, .17), ceja=(.80, .625, .515), mej=.24, cej=.2); V = s.V; l = s.loc; hd = s.rw["head"]; mix = lambda C, c, w: C * (1 - np.clip(w, 0, 1)[:, None]) + A(c) * np.clip(w, 0, 1)[:, None]; bx = np.abs(l[:, 0]); z = l[:, 2]; fr = l[:, 1] > -.5; p0 = s.vp == 0
    cu = .05 * (bx / .33) ** 2; up = np.exp(-((z + 1.050 + cu * .4 - .015 * np.exp(-((bx - .09) / .06) ** 2)) / .040) ** 4); lo = np.exp(-((z + 1.185 - cu * 1.2) / .072) ** 4); C = mix(C, (.62, .31, .27), hd * fr * p0 * smooth(.35, .28, bx) * np.clip(up + lo, 0, 1) * .85)
    by = .40 + .10 * np.sin(np.clip((bx - .16) / .80, 0, 1) * math.pi * .75) - .10 * np.clip(bx - .45, 0, 1); C = mix(C, (.24, .13, .09), hd * fr * np.exp(-((z - by) / .026) ** 2) * smooth(.15, .24, bx) * (1 - smooth(.86, 1.0, bx)) * .85)
    for e in (s.eL, s.eR):
        q = (V - e) @ A([s.x, s.f, s.u]).T / s.ed; r = np.hypot(q[:, 0] / .235, q[:, 2] / .105); C = mix(C, (.20, .10, .07), np.exp(-((r - 1.0) / .12) ** 2) * (q[:, 1] > 0) * p0 * .7); C = mix(C, (.66, .34, .29), np.exp(-((r - 1.45) / .4) ** 2) * (q[:, 1] > 0) * p0 * .22)
    ha = s.rw["hand"]; C = mix(C, (.74, .46, .37), ha * .25 * smooth(.45, .7, noise3(V, 45, 2))); return np.clip(C, 0, 1)

def build(M, parent=None):
    bordado_tex(); T = lambda n: L.os.path.join(L.TEX, n); orla = L.material("MM_Clemencia_Orla", tex=T("clemencia_orla_col.jpg"), nrm=T("clemencia_orla_nrm.jpg"), orm=T("clemencia_orla_orm.jpg"), double=True, nk=.8); enc = L.material("MM_Encaje", rough=.9, tex=T("encaje_col.png"), double=True); go = L.material("MM_CordonOro", (.76, .60, .32), .48, .7); TV, LI, PL = M["terciopelo"], M["lino"], M["plata"]
    rt = L.coll("Clemencia", parent); s = figura(); C = policromia(s); O = A([0, 0, 0]); s.V[s.vp == 3] += (s.f * .06 - s.u * .05) * s.ed
    vis = np.isin(s.rg, ("head", "neck", "hand")) | (s.vp > 0) | ((s.rg == "torso") & (s.V[:, 2] > s.J["neck01"][0][2] - .035)); keep = [i for i, (f, p) in enumerate(zip(s.F, s.fp)) if p in (0, 3, 4, 5) and any(vis[j] for j in f)]
    b = MB("Clemencia_Talla"); b.add(s.V, [s.F[i] for i in keep], L.material("MM_Clemencia_Carnes", rough=.36, vcol=True, coat=.10), C); ob = b.build(rt); ob.data.uv_layers["UVMap"].data.foreach_set("uv", s.UVl.reshape(-1, 4, 2)[keep].ravel()); limpia(ob); ob["manos"] = [float(c) for k in "LR" for c in s.J[f"wrist.{k}"][1]]
    e = MB("Clemencia_Ojos"); e.add(s.V, [f for f, p in zip(s.F, s.fp) if p in (1, 2)], M["ojo"], C); limpia(e.build(rt))
    # lágrimas y pestañas
    lg = MB("Clemencia_Lagrimas"); pe = MB("Clemencia_Pestanas")
    sup = lambda x, z: (lambda h: A(h[0]) + A(h[1]) * .0003)(s.hb.ray_cast(Vector(s.hd((x, 2, z))), Vector(-s.f), s.ed * 4))
    for x, z, z0 in ((.50, -.74, -.16), (-.62, -.90, -.30)):   # una por mejilla, con su reguero (foto oficial del rostro)
        esfera(lg, sup(x, z), .0013, M["vidrio"], nu=12, nv=9, s=(.85, .8, 1.6))
        if L.QL < 2: tube(lg, [sup(x * (.96 + .04 * t), z0 + (z - z0) * t) for t in np.linspace(0, 1, 14)], .00032, M["vidrio"], 5)
    for ec in (s.eL, s.eR):
        for i in range(L.nd(24, 12, 0)):
            t = i / max(1, L.nd(23, 11, 1)) * 2 - 1; h = s.hb.ray_cast(Vector(ec + s.x * s.ed * .235 * t + s.u * s.ed * (.112 - .09 * t * t) + s.f * s.ed), Vector(-s.f), s.ed * 2)
            if h[0]: p = A(h[0]); tube(pe, cr([p, p + s.f * s.ed * .06 + s.u * s.ed * .01, p + s.f * s.ed * .10 + s.u * s.ed * .07 + s.x * s.ed * .04 * t], 3), s.ed * np.linspace(.007, .002, 7), M["poli"], 4, (.10, .06, .045))
    lg.build(rt); pe.build(rt)
    # --- saya de terciopelo granate, acampanada sobre candelero, y cíngulo
    gr = A([.40, .045, .085]); w = s.J["spine04"][0]; zw = w[2] + .05; sy = MB("Clemencia_Saya"); n = L.nd(180, 96, 56, 36); th = np.linspace(0, 2 * math.pi, n, endpoint=False) - math.pi / 2; rows = L.nd(40, 16, 10, 6); t = np.linspace(0, 1, rows)[:, None]; g = np.abs(np.sin(th * 8 + .8 * np.sin(th * 3) + .35 * np.sin(t * 5))) ** .8; a_ = .118 + .235 * t ** .92; b_ = .095 + .205 * t ** .92; k = 1 + (.012 + .055 * t) * (g - .5) * smooth(0, .25, t)
    P = np.stack([w[0] + a_ * k * np.cos(th), w[1] + b_ * k * np.sin(th) + .0 * t, zw * (1 - t) + 0 * th], -1); sy.grid(P, TV, np.clip(gr * (.72 + .38 * g[..., None]), 0, 1), uv=np.stack([np.tile(th * .3, (rows, 1)), P[..., 2]], -1), closed_u=True, flip=True)
    z = np.linspace(0, 1, 14)[:, None]; aa = np.interp(z, (0, .5, .8, 1), (.120, .150, .165, .085)); bb = np.interp(z, (0, .5, .8, 1), (.097, .118, .100, .060)); sy.grid(np.stack([w[0] + aa * np.cos(th), w[1] - .012 * np.sin(z * 3) + bb * np.sin(th), zw - .02 + (s.J['neck01'][0][2] - .035 - zw) * z + 0 * th], -1), TV, gr, closed_u=True)
    # mangas perdidas, amplias, recogidas en puño de encaje
    for q, sg in (("L", 1), ("R", -1)):
        c = cr([s.J[f"upperarm01.{q}"][0] + A([sg * .0, 0, .0]), s.J[f"upperarm02.{q}"][1] + A([sg * .008, .0, -.01]), s.J[f"lowerarm01.{q}"][0] + A([sg * .012, 0, -.022]), s.J[f"lowerarm01.{q}"][1] + A([0, 0, -.026]), s.J[f"lowerarm02.{q}"][1] + A([0, .0, -.010])], 9); m = len(c); u = np.linspace(0, 1, m); tube_r = .062 + .016 * np.sin(u * math.pi); NS = L.nd(48, 24, 14, 9); a = np.arange(NS) * 2 * math.pi / NS; T_, N_, B_ = L.frames(c, (0, 0, 1)); pl = .5 * np.abs(np.sin(u[:, None] * 26 + 1.3 * np.sin(a)[None] * 1.4 + noise3(np.stack([u * 3, u * 0, u * 0], 1), 3)[:, None] * 3)); R_ = tube_r[:, None] * (1 + .13 * (pl - .25)); G = c[:, None] + (np.cos(a)[None] * R_)[..., None] * N_[:, None] + (np.sin(a)[None] * R_)[..., None] * B_[:, None]; sy.grid(G, TV, gr * (.78 + .5 * pl[..., None]), closed_u=True); sy.grid(G[-1:] * A([1.])[0] * np.ones((3, 1, 1)) + (c[-1] - G[-1:]) * A([0, .15, .45])[:, None, None], TV, gr * .5, closed_u=True)
        W0, d = s.J[f"wrist.{q}"][0], (s.J[f"wrist.{q}"][1] - s.J[f"wrist.{q}"][0]); d /= np.linalg.norm(d); e1 = np.cross(d, [0, 0, 1.]); e1 /= np.linalg.norm(e1); e2 = np.cross(d, e1); NP = L.nd(97, 57, 33, 21); a = np.linspace(0, 2 * math.pi, NP); pu = MB(f"Clemencia_Puno_{q}")
        for z0, r0, r1, ln in ((-.030, .030, .058, .045), (-.016, .029, .050, .038)): G = np.stack([np.stack([W0 + d * (z0 + ln * v) + (e1 * math.cos(x) + e2 * math.sin(x)) * (r0 + (r1 - r0) * v) * (1 + .16 * v * math.sin(x * 14)) for x in a]) for v in np.linspace(0, 1, 7)]); pu.grid(G, enc, uv=np.stack([np.tile(a * .35, (7, 1)), np.tile(np.linspace(0, .22, 7)[:, None], (1, NP))], -1))
        pu.build(rt)
    fa = [(.0, .058), (.006, .0)]; cz = MB("Clemencia_Fajin"); z = np.linspace(-.05, .045, 12); a = np.linspace(0, 2 * math.pi, 120, endpoint=False); cz.grid(np.stack([np.stack([w[0] + (.128 + .004 * math.sin(i * 1.9)) * np.cos(a), w[1] + (.106 + .004 * math.sin(i * 1.9)) * np.sin(a), np.full(120, zw + q)], 1) for i, q in enumerate(z)]), LI, (.62, .60, .58), closed_u=True); cz.build(rt); sy.build(rt)
    # --- pechera de encaje fruncido en cinco órdenes y toca
    pc = MB("Clemencia_Pechera"); nk = s.J["neck01"][0]; tb = BVHTree.FromPolygons(s.V.tolist(), [f for f, p in zip(s.F, s.fp) if p == 0 and all(s.rg[i] in ("torso", "neck", "upper") for i in f)]); nz_ = nk[2] - .010
    def frente(x, z, o): h = tb.ray_cast(Vector((x, -.6, z)), Vector((0, 1, 0)), 1.2); return A([x, (h[0][1] if h[0] else -.02) - o, z])
    NB, NR = L.nd((221, 9), (141, 5), (81, 3), (49, 3))
    for i in range(6):
        r0 = .034 + .0235 * i; r1 = r0 + .046; th_ = np.linspace(math.radians(184 + 1.5 * i), math.radians(356 - 1.5 * i), NB); rr = np.linspace(0, 1, NR); G = np.empty((NR, NB, 3))
        for a, v in enumerate(rr):
            for j, x in enumerate(th_):
                q = r0 + (r1 - r0) * v; X = q * math.cos(x) * 1.08; Z = nz_ + .010 + q * math.sin(x) * 1.08; Y = frente(np.clip(X, -.145, .145), Z, 0)[1]; fz = math.sin(x * 34 + i * 1.3 + .8 * math.sin(x * 5)) ; G[a, j] = [X, Y - .012 - .0045 * i - .011 * v - (.0095 * fz + .003 * math.sin(x * 71 + i)) * v ** .8, Z + .004 * v * math.cos(x * 34 + i * 1.3)]
        G[..., 1] = cv2.GaussianBlur(G[..., 1].astype(np.float32), (3, 3), 0); uv = np.stack([np.tile(th_ * r1 * 3.2, (NR, 1)), np.tile(rr[:, None] * .30, (1, NB))], -1); g_ = .80 + .16 * np.sin(th_ * 34 + i * 1.3 + .8 * np.sin(th_ * 5)); pc.grid(G + A([0, .0025, 0]), LI, np.clip(A([1, .99, .96])[None, None] * (g_[None, :, None] * np.linspace(.82, 1.02, NR)[:, None, None]), 0, 1)); pc.grid(G, enc, uv=uv); tube(pc, G[-1], .0017, LI, 5, (.98, .97, .94))
    pc.build(rt)
    tc = MB("Clemencia_Toca"); ed = s.ed; Bm = A([s.x, s.f, s.u]); wh = A([1., .99, .96])
    # frontal de tul plisado sobre la frente y rostrillo que enmarca la cara y cae a los hombros
    def cab(d, o): d = A(d, float); d /= np.linalg.norm(d); D = Vector(d @ Bm); h = s.hb.ray_cast(Vector(s.hc) + D * ed * 4, -D, ed * 4); return s.hc + A(D) * (ed * (4 + o) - (h[3] if h[0] else ed * 2.4))
    nu, nv = L.nd((61, 22), (31, 11), (19, 7), (13, 5)); al = np.linspace(-1, 1, nu); G = np.empty((nv, nu, 3)); Cc = np.empty((nv, nu, 3))
    for j in range(nv):
        v = j / (nv - 1)
        for i, x in enumerate(al): el = math.radians(26 + 118 * v); az = x * math.radians(92); d = A([math.sin(az) * math.cos(el * .55 - .18), math.cos(az) * math.cos(el), math.sin(el) * (1 - .30 * abs(x) ** 2.5) + .02]); G[j, i] = cab(d, .09 + .012 * math.sin(v * 46 + 2 * abs(x))); Cc[j, i] = wh * (.86 + .12 * math.sin(v * 46 + 2 * abs(x)))
    tc.grid(G, LI, np.clip(Cc, 0, 1))
    sho = s.J["upperarm01.L"][0][2]
    for sg in (-1, 1):
        fil = [[s.hd((sg * .30, -.10, 1.72)), s.hd((sg * .98, -.30, 1.05)), s.hd((sg * 1.17, -.56, .10)), s.hd((sg * 1.14, -.52, -.95)), s.hd((sg * 1.20, -.36, -1.95)), [sg * .070, -.112, sho + .005], [sg * .074, -.140, sho - .10]],
               [s.hd((sg * .45, -.45, 2.02)), s.hd((sg * 1.34, -.60, 1.15)), s.hd((sg * 1.66, -.74, .10)), s.hd((sg * 1.72, -.70, -1.0)), s.hd((sg * 1.85, -.52, -2.0)), [sg * .118, -.095, sho + .010], [sg * .128, -.128, sho - .10]],
               [s.hd((sg * .5, -1.4, 2.25)), s.hd((sg * 1.55, -1.4, 1.3)), s.hd((sg * 1.98, -1.35, .1)), s.hd((sg * 2.15, -1.2, -1.1)), s.hd((sg * 2.5, -.95, -2.1)), [sg * .165, -.055, sho + .015], [sg * .175, -.098, sho - .09]]]
        panio(tc, fil, LI, wh, 80, 34, 7, .0065, seed=sg, fdir="u", gros=.0015)
    G2 = []
    for j in range(16):
        v = j / 15; G2.append([cab((math.sin(x * 1.75) * math.cos(v * 1.2 - .1), math.cos(x * 1.75) * .25 - .55 * v, .95 - 1.35 * v ** 1.3), .20) for x in np.linspace(-1, 1, 41)])
    tc.grid(A(G2), LI, wh * .95); tc.build(rt)
    # --- manto: capa trapezoidal de cabeza a suelo con orla bordada, abierta al frente
    mt = MB("Clemencia_Manto"); tz = lambda *p: A(p, float); top = s.hd((0, 0, 0)); rows, m = 60, 150; v = np.linspace(0, 1, rows); K = []
    def seccion(t):   # contorno desde el borde frontal izquierdo, por detrás, hasta el derecho
        z = L.lerp(s.hc[2] + 2.12 * ed, .0, t); I = lambda *q: float(np.interp(t, (0, .10, .155, .22, .33, .45, 1), q)); wx = I(2.15 * ed, 2.20 * ed, .195, .305, .385, .415, .490); bk = I(1.8 * ed, 1.8 * ed, .125, .165, .22, .27, .42); ox = I(2.05 * ed, 2.05 * ed, .126, .188, .236, .240, .262); oy = I(s.hc[1] - .55 * ed, s.hc[1] - .45 * ed, -.120, -.180, -.245, -.262, -.320); cy = I(s.hc[1] + .35 * ed, s.hc[1] + .35 * ed, .02, .03, .03, .03, .03); return z, wx, bk, ox, oy, cy
    for t in v:
        z, wx, bk, ox, oy, cy = seccion(t); cap = math.sqrt(max(0, 1 - (1 - min(1, t / .070)) ** 2)); a = np.linspace(-.5, math.pi + .5, m); X = wx * cap * np.cos(a); Y = cy + np.where(np.sin(a) > 0, bk, abs(oy - cy) / math.sin(.5)) * cap * np.sin(a); f_ = smooth(.30, 0, a + .5) + smooth(math.pi + .2, math.pi + .5, a); X = X * (1 - f_) + np.sign(np.cos(a)) * ox * cap * f_
        g = np.sin(a * 11 + .6 * math.sin(t * 6)) * .5 + .5; am = .032 * smooth(.25, 1, t) * smooth(.35, .8, a) * smooth(.35, .8, math.pi - a); X = X + am * (g ** .7 - .5) * np.cos(a); Y = Y + am * (g ** .7 - .5) * np.sin(a) * 1.4; K.append(np.stack([X, Y, np.full(m, z)], 1))
    K = A(K); K = cv2.GaussianBlur(K.reshape(rows, m, 3).astype(np.float64), (1, 7), 1.6); K = K[:, ::-1]; nn = np.cross(np.gradient(K, axis=1), np.gradient(K, axis=0)); nn /= np.linalg.norm(nn, axis=-1, keepdims=True) + 1e-9; sgn = np.sign(((K - [0, .05, .8]) * nn)[30:].sum()); nn *= sgn; ne = A([.060, .068, .090]); Y_ = np.stack([np.tile(np.linspace(0, 1.6, m), (rows, 1)), K[..., 2]], -1); kr = np.unique(np.r_[np.arange(0, rows, L.nd(1, 2, 4, 7)), rows - 1]); kc = np.unique(np.r_[np.arange(0, m, L.nd(1, 2, 4, 6)), m - 1]); sb = lambda Z: Z[np.ix_(kr, kc)]; mt.grid(sb(K), TV, ne, uv=sb(Y_), flip=sgn > 0); mt.grid(sb(K - nn * .004), TV, A([.17, .035, .05]), uv=sb(Y_), flip=sgn < 0)
    # orla: bandas laterales y cenefa inferior, UV propias
    LV = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(K[:, 3], axis=0), axis=1))]); 
    for side in (0, 1):
        ix = np.arange(0, 34) if side == 0 else np.arange(m - 34, m); q = K[5:, ix] + nn[5:, ix] * .0035; wd = np.linalg.norm(np.diff(q, axis=1), axis=2); cu = np.concatenate([np.zeros((len(q), 1)), np.cumsum(wd, 1)], 1); cu = cu if side == 0 else cu[:, -1:] - cu; mw = .145; 
        G = np.empty((len(q), 13, 3)); 
        for r_ in range(len(q)):
            for c in range(3): o = np.argsort(cu[r_]); G[r_, :, c] = np.interp(np.linspace(0, mw, 13), cu[r_][o], q[r_, o, c])
        uv = np.stack([np.tile(np.linspace(.02, .98, 13), (len(q), 1)), np.tile((LV[5:] / .50)[:, None], (1, 13))], -1); kr = np.unique(np.r_[np.arange(0, len(q), L.nd(1, 2, 4, 7)), len(q) - 1]); kc = L.nd(np.arange(13), np.arange(0, 13, 3), np.array([0, 6, 12]), np.array([0, 12])); mt.grid(G[np.ix_(kr, kc)] + nn[5:, ix[:1] if side == 0 else ix[-1:]][kr] * L.nd(0, .0015, .004, .008), orla, uv=uv[np.ix_(kr, kc)], flip=(side == 0) == (sgn > 0)); tube(mt, G[:, 0], .0052, go, 7); tube(mt, G[:, 12], .0022, go, 5)
    zs = [rows - 1 - k for k in range(7)]; q = K[zs][:, 12:m - 12] + nn[zs][:, 12:m - 12] * .003; LH = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(q[0], axis=0), axis=1))]); uv = np.stack([np.tile(np.linspace(.02, .98, 7)[:, None], (1, q.shape[1])), np.tile(LH / .5, (7, 1))], -1); kr = L.nd(np.arange(7), np.array([0, 2, 4, 6]), np.array([0, 6])); kc = np.unique(np.r_[np.arange(0, q.shape[1], L.nd(1, 2, 4, 6)), q.shape[1] - 1]); mt.grid(q[np.ix_(kr, kc)] + nn[-1, 12:m - 12][kc][None] * L.nd(0, .0015, .004, .008), orla, uv=uv[np.ix_(kr, kc)], flip=sgn < 0); tube(mt, K[-1] + nn[-1] * .003, .0045, go, 6)
    r = np.random.default_rng(3)   # motivos sueltos salpicados
    for i in range(18, rows - 9, L.nd(7, 7, 99)):
        for j in range(26, m - 26, 13): p = K[i, j + (i // 7 % 2) * 6] + nn[i, j] * .004; n_ = nn[i, j]; u_ = np.cross([0, 0, 1.], n_); [hoja(mt, cr([p, p + u_ * sg * .012 + [0, 0, .012], p + u_ * sg * .026 + [0, 0, .010 * sg]], 4), .010, .0010, go, up=n_, m=5) for sg in (-1, 1)]
    mt.build(rt)
    # --- orfebrería: corona con ráfaga, aro de estrellas, corazón, puñal
    og = L.material("MM_PlataSobredorada_Clem", (.90, .86, .74), .20, 1.0, double=True); co = MB("Clemencia_Corona"); c = s.hc + s.u * ed * 1.80 + s.f * ed * .1; up, xx, ff = s.u, s.x, s.f; X2 = Matrix(np.vstack([np.stack([xx, -ff, up, c], 1), [0, 0, 0, 1]]).tolist())
    lathe(co, [(.080, -.012), (.086, -.008), (.086, .016), (.080, .020)], og, seg=56, xf=X2, cap=False); lathe(co, [(.078, -.012), (.078, .020)], og, seg=56, xf=X2, cap=False)
    for i in range(20): a = i * math.pi / 10; esfera(co, (.0875 * math.cos(a), .0875 * math.sin(a), .004), .0045, og, nu=8, nv=6, xf=X2)
    mb2 = MB("tmp")
    for i in range(12):
        a = i * math.pi / 6; d = A([math.cos(a), math.sin(a), 0]); u_ = A([-d[1], d[0], 0])
        for q, sz in ((0, 1), (.26, .7)): d2 = d * math.cos(q) + u_ * math.sin(q); hoja(co, (cr([d2 * .084 + [0, 0, .018], d2 * .100 + [0, 0, .045 * sz], d2 * .098 + [0, 0, .080 * sz]], 5) @ np.array(X2)[:3, :3].T + c), .030 * sz, .005, og, up=np.array(X2)[:3, :3] @ d2, lob=4)
        if i % 2 == 0: tube(co, cr([d * .092 + [0, 0, .055], d * .105 + [0, 0, .11], d * .060 + [0, 0, .155], [0, 0, .150]], 6), .0032, og, 6, xf=X2)
    esfera(co, (0, 0, .165), .015, og, nu=16, nv=10, xf=X2); tube(co, [(0, 0, .175), (0, 0, .222)], .0030, og, 6, xf=X2); tube(co, [(-.015, 0, .205), (.015, 0, .205)], .0030, og, 6, xf=X2)
    ce_ = s.hd((0, -1.25, 1.15)); Pt = lambda a, r: ce_ + xx * r * math.cos(a) + up * r * math.sin(a)
    a = np.linspace(math.radians(-32), math.radians(212), 100); 
    for r_, k in ((.106, .0040), (.128, .0026), (.156, .0040)): tube(co, [Pt(x, r_) for x in a], k, og, 6)
    for i in range(0, 34, L.nd(1, 1, 3)):
        x = math.radians(-31 + 242 * i / 33); d = xx * math.cos(x) + up * math.sin(x); e_ = np.cross(d, ff)
        for sg in (-1, 1): V = voluta(1.1, .0085, .0015, 20, -math.pi / 2, sg); tube(co, Pt(x, .117) + d * V[:, 1:2] + e_ * (V[:, :1] + sg * .002), .0019, og, 5); hoja(co, cr([Pt(x, .110), Pt(x, .119) + e_ * sg * .006 + ff * .004, Pt(x, .127) + e_ * sg * .010], 4), .007, .003, og, up=ff, m=5)
    for i in range(27):   # calado de roleos entre aros
        x = math.radians(-30 + 240 * i / 26); d = xx * math.cos(x) + up * math.sin(x); e_ = np.cross(d, ff)
        for sg in (-1, 1): V = voluta(1.2, .0085, .0015, 22, math.pi / 2, sg); tube(co, Pt(x, .138) + d * V[:, 1:2] + e_ * (V[:, :1] + sg * .002), .0020, og, 5)
        esfera(co, Pt(x, .149) + ff * .003, .0042, og, nu=8, nv=6)
    for i in range(0, 61, L.nd(1, 1, 2)):   # ráfaga
        x = math.radians(-31 + 242 * i / 60); d = xx * math.cos(x) + up * math.sin(x); ln = (.060, .036, .046, .036)[i % 4]; hoja(co, np.linspace(Pt(x, .158), Pt(x, .158 + ln), 6), .0072, .003, og, up=ff, m=5, w0=.8, back=False)
    co.build(rt); es = MB("Clemencia_Aro_de_Estrellas"); a = np.linspace(math.radians(-38), math.radians(218), 90); R0 = .236; Q = A([Pt(x, R0) - ff * .012 for x in a]); soga(es, Q, .0026, PL, vueltas=220)
    for i in range(12):
        x = math.radians(-34 + 248 * i / 11); p = Pt(x, R0) - ff * .006; n = 8; Vv = [p + ff * .006, p - ff * .003]; Vv += [p + (xx * math.cos(k * math.pi / n + x) + up * math.sin(k * math.pi / n + x)) * (.030 if k % 2 == 0 else .0085) for k in range(2 * n)]; F = [(0, 2 + k, 2 + (k + 1) % (2 * n)) for k in range(2 * n)] + [(1, 2 + (k + 1) % (2 * n), 2 + k) for k in range(2 * n)]; es.add(Vv, F, PL, smooth=False)
    es.build(rt)
    jo = MB("Clemencia_Corazon_y_Punal"); p = frente(-.008, nz_ - .150, .062); t = np.linspace(0, 2 * math.pi, 48, endpoint=False); hx = .020 * (np.sin(t) ** 3) * 1.05; hz = .0013 * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)); jo.grid(np.stack([p + np.stack([hx * k, np.full(48, -d), hz * k], 1) for k, d in ((1, 0), (.93, .006), (.70, .0105), (.35, .0125), (.02, .013))]), PL, closed_u=True); tube(jo, p + np.stack([hx * 1.22, 0 * t + .002, hz * 1.22 - .0005], 1), .0024, PL, 6, closed=True)
    for i in range(15): x = math.radians(-60 + 300 * i / 14); d = A([math.cos(x), 0, math.sin(x)]); hoja(jo, np.linspace(p + d * .026, p + d * (.038 + .006 * (i % 2)), 5), .005, .002, PL, m=5, w0=.8, back=False)
    for sg in (-1, 1): hoja(jo, cr([p + [0, 0, .020], p + [sg * .008, -.004, .034], p + [sg * .004, 0, .046]], 4), .009, .003, PL, m=5)
    d = A([-.72, -.12, -.68]); d /= np.linalg.norm(d); h0 = frente(.085, nz_ - .035, .058); e_ = np.cross(d, [0, 1, 0]); soga(jo, np.linspace(h0 - d * .038, h0 - d * .004, 20), .0052, PL, vueltas=260); esfera(jo, h0 - d * .044, .0085, PL, nu=14, nv=9); tube(jo, cr([h0 - e_ * .026 + d * .004, h0 - e_ * .012, h0, h0 + e_ * .012, h0 + e_ * .026 - d * .004], 4), [.0030] * 17, PL, 6); [esfera(jo, h0 + e_ * k * .026 - d * .004 * k, .0055, PL, nu=10, nv=7) for k in (-1, 1)]; hoja(jo, np.linspace(h0, h0 + d * .062, 8), .013, .003, PL, up=(0, -1, 0), m=5, w0=.9); jo.build(rt)
    # --- pañuelo en la diestra y rosario en la izquierda
    pn = MB("Clemencia_Panuelo"); h = s.J["finger3-2.R"][0] + A([.0, -.022, -.005]); K2 = []
    for k in np.linspace(-1, 1, 5): K2.append([h + A([k * .012, .012, .030]), h + A([k * .020, -.012, .004]), h + A([k * .042 - .012, -.024 - .010 * abs(k), -.075]), h + A([k * .060 - .015, -.020, -.155 - .035 * math.cos(k * 1.5)])])
    G = panio(pn, K2, LI, (.95, .95, .94), 40, 34, 4, .013, seed=2, gros=.0015); E = G[:, -1]; nv = len(E); G2 = np.stack([E + A([0, -.001, 0]), E + A([0, -.002, -.022]) + A([[0, .002 * math.sin(i), -.005 * abs(math.sin(i * .75))] for i in range(nv)])]); pn.grid(G2, enc, uv=np.stack([np.tile(np.linspace(0, 1.4, nv), (2, 1)), np.tile([[0], [.12]], (1, nv))], -1)); pn.build(rt)
    ro = MB("Clemencia_Rosario"); h = s.J["finger3-1.L"][0] + A([0, -.014, .012]); P = resamp(cr([h + A([.022, .02, .012]), h + A([.012, -.010, .006]), h + A([.010, -.014, -.06]), h + A([.004, -.022, -.16]), h + A([-.004, -.026, -.215])], 10), 46); Q = resamp(cr([h + A([.022, .02, .012]), h + A([-.010, -.010, .006]), h + A([-.020, -.014, -.06]), h + A([-.014, -.022, -.15]), h + A([-.004, -.026, -.215])], 10), 46); bk = (.035, .03, .032)
    for q in (P, Q):
        tube(ro, q, .0007, PL, 4); [esfera(ro, x, .0038 if i % 11 else .0050, M["ojo"], bk, 6, 4) for i, x in enumerate(q[::2])] if L.QL < 2 else tube(ro, q, .0026, M["ojo"], 4, bk)
    z = P[-1]; esfera(ro, z, .0075, PL, nu=12, nv=8, s=(1, .4, 1.3)); tube(ro, [z, z - [0, 0, .045]], .0007, PL, 4); [esfera(ro, z - [0, 0, .012 + .007 * i], .0036, M["ojo"], bk, 8, 6) for i in range(4)]; z = z - [0, 0, .045]; tube(ro, [z, z - [0, 0, .042]], .0022, PL, 6); tube(ro, [z - [.013, 0, .013], z - [-.013, 0, .013]], .0022, PL, 6); ro.build(rt); return rt, s
