"""Retablo mayor de la Asunción (atribuido a Juan Sarmiento): arquitectura y talla.
Cotas deducidas de la toma frontal (ancho de banco = 3,60 m, estimado): ver docs/ART_SOURCES.md."""
import math, os
import numpy as np, cv2
import bpy
import lib as L
from lib import MB, box, lathe, sweep_h, ovolo, cr, resamp, place, hoja, voluta, ese, ce, flor, esfera, concha, tube, roleo

Z0, ZB, ZE, ZC = 1.00, 2.20, 4.28, 4.84      # mesa, cornisa del banco, arquitrabe, cornisa
XC = (0.83, 1.53); XP = .585; YB = -.55; YF = -.30; YCOL = -.45
A = np.array

def rama(mb, o, d, s, mat, n_h=3, mir=False, y=-1, fl=True, seed=0):
    """Ramo de acanto rizado con flores. d: giro; s: tamaño."""
    r = np.random.default_rng(seed); out = (0, -1, 0)
    P2 = np.vstack([cr([[0, 0], [.35, .12], [.62, .02]], 8)[:-1], voluta(.9, .20, .045, 26, math.pi * .9, -1) + [.80, -.02]])
    P = place(resamp(P2, 34), o, d, s, mir); roleo(mb, P, .10 * s, .06 * s, mat, hojas=5, lado=2, largo=2.6, seed=seed)
    for k in range(n_h):
        t = .12 + .22 * k; q = P[int(t * 33)]; sg = 1 if k % 2 == 0 else -1
        c = place(cr([[0, 0], [.16, .10 * sg], [.30, .26 * sg], [.27, .38 * sg]], 6), q, d + .1 * sg, s * (1 - .1 * k), mir)
        hoja(mb, c, .17 * s, .06 * s, mat, lob=6, depth=.6, groove=.6)
    if fl:
        flor(mb, P[16] + A([0, -.035 * s, 0]), .10 * s, mat); flor(mb, P[-1] + A([0, -.03 * s, 0]), .075 * s, mat, rot=.4)

def ramillete(mb, o, s, mat, mir=False, vert=False, seed=0):
    """Ramillete de esquina: tres flores y hojas (tableros del banco)."""
    sx = -1 if mir else 1; vy = -1 if vert else 1; o = A(o, float)
    pts = [(0, 0, .5), (.42, .05, .42), (.05, .45, .40), (.80, .16, .30), (.2, .85, .28)]
    for i, (a, b, k) in enumerate(pts): flor(mb, o + A([sx * a * s, -.03 * s - .02 * s * (i % 2), vy * b * s]), k * s * .52, mat, pet=5 + i % 2, rot=i)
    for (a, b), (c, d) in (((.1, .1), (1.05, .30)), ((.1, .1), (.30, 1.05)), ((.2, .2), (.75, .60)), ((.0, .0), (.62, -.18)), ((0, 0), (-.18, .62)), ((-.05, -.05), (-.25, -.22))):
        q = A([[a, b], [(a + c) / 2 + .06, (b + d) / 2 + .08], [c, d], [c + .08, d - .05]]); P = o + np.stack([sx * q[:, 0] * s, 0 * q[:, 0], vy * q[:, 1] * s], 1)
        hoja(mb, cr(P, 6), .34 * s, .10 * s, mat, lob=6, depth=.62, groove=.6)

def colgante(mb, x, y, z1, z0, w, mat):
    """Caída vertical de flores y hojas en pilastras."""
    n = int((z1 - z0) / (w * .85)); z = np.linspace(z1, z0, n + 1)
    tube(mb, [(x, y - .002, z1), (x, y - .002, z0)], .004, mat, 5)
    for i in range(n):
        s = w * (1 - .45 * i / n); c = (x, y - .008, z[i] - s * .4)
        if i % 2 == 0: flor(mb, c, s * .48, mat, rot=i)
        else: esfera(mb, c, s * .26, mat, nu=8, nv=6, s=(1, .7, 1.2))
        for sg in (-1, 1):
            P = cr([[x, y, c[2] + s * .1], [x + sg * s * .34, y - .012, c[2] - s * .05], [x + sg * s * .46, y - .006, c[2] - s * .45]], 5); hoja(mb, P, s * .30, s * .12, mat, m=5)
    P = cr([[x, y, z[-1] + .02], [x, y - .008, z[-1] - w * .5], [x, y, z[-1] - w * 1.4]], 5); hoja(mb, P, w * .35, .012, mat, m=5)

def capitel(mb, c, r, h, mat):
    """Capitel compuesto dorado: collarino, dos coronas de acanto, equino y volutas jónicas, ábaco."""
    x, y, z = c; lathe(mb, [(r * .98, 0), (r * 1.12, .012), (r * 1.12, .022), (r * .98, .034), (r * .95, h * .5), (r * 1.02, h * .62), (r * 1.2, h * .72), (r * 1.22, h * .78)], mat, c, 28, cap=False)
    for row, (nz, hh, n, off) in enumerate(((.03, h * .36, 8, 0), (.03 + h * .18, h * .38, 8, .5))):
        for i in range(n):
            a = (i + off) * 2 * math.pi / n; d = A([math.cos(a), math.sin(a), 0])
            P = cr([A(c) + d * r * 1.0 + [0, 0, nz], A(c) + d * r * 1.10 + [0, 0, nz + hh * .55], A(c) + d * r * 1.30 + [0, 0, nz + hh * .95], A(c) + d * r * 1.42 + [0, 0, nz + hh * .82]], 5)
            hoja(mb, P, r * .82, r * .16, mat, up=d, lob=4, m=7, w0=.75)
    for i in range(16):
        a = i * math.pi / 8; esfera(mb, (x + math.cos(a) * r * 1.2, y + math.sin(a) * r * 1.2, z + h * .74), r * .13, mat, nu=7, nv=5, s=(1, 1, 1.3))
    for sx in (-1, 1):
        for sy in (-1, 1):
            d = A([sx, sy, 0]) / math.sqrt(2); e = A([-d[1], d[0], 0]); o = A(c) + d * r * 1.42 + A([0, 0, h * .77]); V = voluta(1.6, r * .40, r * .06, 34, math.pi / 2, 1)
            P = o + d * V[:, :1] * .75 + A([0, 0, 1]) * V[:, 1:]; tube(mb, P, np.linspace(r * .12, r * .06, 34), mat, 7, flat=2.2, up=e)
    v = []; q = r * 1.52
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        for t in np.linspace(0, 1, 7, endpoint=False):
            p0 = A([math.cos(a), math.sin(a)]) * q * 1.12; p1 = A([math.cos(a + math.pi / 2), math.sin(a + math.pi / 2)]) * q * 1.12; p = p0 + (p1 - p0) * t; v.append(p * (1 - .20 * math.sin(math.pi * t)))
    v = A(v); R = np.stack([np.concatenate([v * k + [x, y], np.full((len(v), 1), z + zz)], 1) for k, zz in ((.93, h * .86), (1, h * .90), (1, h * .96), (1.05, h))]); mb.grid(R, mat, closed_u=True); mb.add(R[-1], [tuple(range(len(v)))], mat)
    for a in (-math.pi / 2, math.pi / 2, 0, math.pi): flor(mb, (x + math.cos(a) * q * .82, y + math.sin(a) * q * .82, z + h * .92), r * .24, mat, n=(math.cos(a), math.sin(a), 0))

def columna(M, mr, mg, mc, x):
    R = .098; c = (x, YCOL, ZB)
    box(mc, x - .155, x + .155, YCOL - .155, YCOL + .155, ZB, ZB + .055, M["crema"], bev=.006)
    lathe(mg, [(.140, .055), (.148, .068), (.148, .082), (.138, .094), (.120, .10), (.114, .112), (.120, .124), (.126, .134), (.120, .146), (.104, .15), (.101, .165)], M["oro"], c, 40, cap=False)
    H = ZE - ZB; h = .27; z = np.linspace(.16, H - h, 26); t = (z - .16) / (H - h - .16); r = R * (1 - .15 * t ** 1.8 + .012 * np.sin(np.pi * t))
    lathe(mr, np.stack([r, z], 1), M["rojo"], c, 44, cap=False)
    capitel(mg, (x, YCOL, ZE - h), .083, h, M["oro"])
    # tarjeta oval colgada con paños de hojarasca en el tercio inferior
    zc = ZB + .47; yf = YCOL - R * .985
    for sg in (-1, 1):
        a = np.linspace(.05, 1, 14); P = np.stack([x + sg * (.012 + .085 * a), YCOL - np.sqrt(np.maximum(1e-4, (R + .012) ** 2 - (.012 + .085 * a) ** 2 * .93)), zc + .235 - .36 * a ** 1.25], 1)
        hoja(mg, P, .06, .022, M["oro"], up=(sg * .6, -1, 0), lob=5, w0=.5)
        P = np.stack([x + sg * (.052 + .02 * np.sin(a * 3)), YCOL - np.full(14, R * .93), zc + .10 - .26 * a], 1); hoja(mg, P, .045, .02, M["oro"], up=(sg * .7, -1, 0), lob=4)
    esfera(mg, (x, yf - .004, zc), .056, M["oro"], nu=20, nv=12, s=(.8, .42, 1.22)); th = np.linspace(0, 2 * math.pi, 26, endpoint=False)
    tube(mg, np.stack([x + .056 * np.cos(th), yf - .006 + .018 * np.cos(th) ** 2, zc + .080 * np.sin(th)], 1), .009, M["oro"], 7, closed=True)
    tube(mg, np.stack([x + .017 * np.cos(th), np.full(26, yf - .012), zc + .245 + .017 * np.sin(th)], 1), .006, M["oro"], 6, closed=True)
    concha(mg, (x, yf - .004, zc + .09), .05, M["oro"], ribs=5); hoja(mg, cr([[x, yf, zc - .07], [x, yf - .012, zc - .12], [x, yf, zc - .20]], 6), .045, .02, M["oro"], lob=4)

def escudo_tex(lado):
    """Pintura de los óvalos. Solo se dibujan las cargas legibles; lo ilegible queda como mancha neutra."""
    S = 1024; im = np.zeros((S, S, 3), np.float32); f = L.fbm(S, S, 6, 6, 201 + lado); g = L.fbm(S, S, 5, 6, 211 + lado); h = S // 2
    C = lambda *c: tuple(float(x) for x in c); ORO = C(.86, .62, .22)
    if lado == 0:
        im[:h, :h] = (.80, .80, .78); im[:h, h:] = (.62, .07, .10); im[h:, :h] = (.13, .13, .16); im[h:, h:] = (.50, .06, .08)
        for r in range(2):
            for c in range(3): cv2.circle(im, (185 + c * 118, 235 + r * 125), 45, C(.10, .13, .22), -1, cv2.LINE_AA)
        for cx, cy in ((640, 215), (800, 215), (720, 380)):
            cv2.ellipse(im, (cx, cy - 8), (15, 52), 0, 0, 360, ORO, -1, cv2.LINE_AA)
            for s in (-1, 1): cv2.ellipse(im, (cx + s * 28, cy - 4), (24, 34), 0, 170 if s < 0 else 190, 370 if s > 0 else 350, ORO, 13, cv2.LINE_AA); cv2.ellipse(im, (cx + s * 16, cy + 38), (12, 20), s * 20, 0, 360, ORO, -1, cv2.LINE_AA)
            cv2.rectangle(im, (cx - 36, cy + 14), (cx + 36, cy + 25), ORO, -1)
        for r in range(4):
            for c in range(5): x = 575 + c * 66 + (r % 2) * 30; cv2.rectangle(im, (x, 610 + r * 48), (x + 56, 648 + r * 48), ORO, -1)
    else:
        im[:h, :h] = (.42, .36, .24); im[:h, h:] = (.10, .20, .38); im[h:, :h] = (.09, .14, .24); im[h:, h:] = (.13, .12, .13)
        W = C(.86, .86, .80); cv2.circle(im, (745, 330), 92, W, -1, cv2.LINE_AA); cv2.circle(im, (745, 292), 82, C(.10, .20, .38), -1, cv2.LINE_AA)
        def star(cx, cy, r, c, n=6):
            a = np.arange(2 * n) * np.pi / n - np.pi / 2; q = np.stack([cx + np.cos(a) * np.where(np.arange(2 * n) % 2, r * .42, r), cy + np.sin(a) * np.where(np.arange(2 * n) % 2, r * .42, r)], 1); cv2.fillPoly(im, [q.astype(np.int32)], c, cv2.LINE_AA)
        for p in ((620, 190), (745, 270), (865, 190)): star(*p, 40, W)
        for i, p in enumerate(((190, 620), (310, 650), (425, 620), (270, 760), (390, 770))): star(*p, 42, W if i % 2 else ORO)
    im *= (.72 + .5 * f)[..., None]; k = np.clip((g - .58) * 5, 0, .45)[..., None]; im = im * (1 - k) + A([.16, .12, .09]) * k
    cv2.rectangle(im, (h - 11, 0), (h + 11, S), ORO, -1); cv2.rectangle(im, (0, h - 11), (S, h + 11), ORO, -1)
    return L.save(f"escudo_{'izquierdo' if lado == 0 else 'derecho'}_col.jpg", im)

def cartela(M, mg, mc, x, z, lado, coll):
    """Cartela de rocalla con escudo oval pintado y corona de venera."""
    a, b = .205, .190; y = YB - .012; NT = L.nd(72, 40, 24, 16); th = np.linspace(0, 2 * math.pi, NT, endpoint=False)
    mt = L.material(f"MM_Escudo_{lado}", tex=escudo_tex(lado), rough=.4); mb = MB("Retablo_Escudo_" + ("Izquierdo" if lado == 0 else "Derecho"))
    rr = np.linspace(0, 1, 8); P = np.stack([np.stack([x + a * r * np.cos(th), np.full(NT, y - .03 * (1 - r * r)), z + b * r * np.sin(th)], 1) for r in rr[1:]]); uv = np.stack([np.stack([.5 + .5 * r * np.cos(th), .5 + .5 * r * np.sin(th)], 1) for r in rr[1:]])
    mb.grid(P, mt, uv=uv, closed_u=True); mb.add(np.vstack([[x, y - .03, z], P[0]]), [(0, i + 1, (i + 1) % NT + 1) for i in range(NT)], mt, uv=np.vstack([[.5, .5], uv[0]])); mb.build(coll)
    tube(mg, np.stack([x + (a + .012) * np.cos(th), np.full(NT, y - .012), z + (b + .012) * np.sin(th)], 1), .017, M["oro"], 8, closed=True)
    # rocalla gallonada marfil y oro que rodea el óvalo
    n = L.nd(144, 108, 72, 36); ph = np.linspace(0, 2 * math.pi, n, endpoint=False); rib = np.abs(np.sin(ph * 18)) ** .7; und = 1 + .13 * np.sin(ph * 4 + .6) + .07 * np.sin(ph * 7 + 1)
    s = np.linspace(0, 1, 7); G = np.empty((7, n, 3)); C = np.empty((7, n, 3)); iv = A([.86, .82, .70]); go = A([.80, .58, .22])
    for j, q in enumerate(s):
        e = q * (.105 * und + .03 * rib); G[j] = np.stack([x + (a + .02 + e) * np.cos(ph), y - .014 - (.045 * np.sin(math.pi * min(1, q * .75 + .12)) * (.55 + .45 * rib)), z + (b + .02 + e) * np.sin(ph)], 1); C[j] = iv * (.72 + .28 * rib)[:, None]
    mc.grid(G, M["poli"], C, closed_u=True); e = G[-1] + [0, -.006, 0]; tube(mg, e, .010 + .005 * rib, M["oro"], 6, closed=True)
    # volutas envolventes, remate y colgante
    for sg in (-1, 1):
        for a0, r0, s_ in ((.75, 1.0, .19), (2.55, 1.02, .19), (-.7, 1.02, .17), (3.85, 1.02, .17)):
            pass
        P = place(ese(.6, 1.35, n=70), (x + sg * (a + .06), y - .035, z - .20), 0, .30, sg < 0); roleo(mg, P, .024, .024, M["oro"], 3, 0, largo=1.6)
        P = place(ce(1.0, n=60), (x + sg * .13, y - .045, z + b + .05), -sg * .38, .24, sg < 0); roleo(mg, P, .028, .028, M["oro"], 3, 0, largo=1.8)
        P = place(ce(1.0, n=60), (x + sg * .13, y - .04, z - b - .045), math.pi + sg * .32, .22, sg < 0); roleo(mg, P, .024, .024, M["oro"], 3, 0, largo=1.8)
    concha(mg, (x, y - .05, z + b + .055), .125, M["oro"], ribs=9, h=.35); esfera(mg, (x, y - .085, z + b + .095), .052, M["oro"], nu=16, nv=10, s=(.95, .5, 1.15))
    flor(mg, (x, y - .06, z - b - .055), .055, M["oro"], rows=3); 
    for sg in (-1, 1): hoja(mg, cr([[x, y - .05, z + b + .16], [x + sg * .05, y - .06, z + b + .20], [x + sg * .11, y - .04, z + b + .15]], 6), .05, .025, M["oro"], lob=4)

def arquitectura(M, coll):
    c = MB("Retablo_Estructura"); r = MB("Retablo_Tableros_Jaspe"); g = MB("Retablo_Molduras_Doradas"); K, R, O = M["crema"], M["rojo"], M["oro"]
    # núcleo
    box(c, -1.70, 1.70, -.30, 0, Z0, ZB, K); box(c, -1.70, -.55, -.30, 0, ZB, ZE, K); box(c, .55, 1.70, -.30, 0, ZB, ZE, K); box(c, -1.66, 1.66, -.30, 0, 4.22, ZE + .5, K)
    # --- banco: planta con resaltes (calles, netos centrales, sagrario)
    pl = lambda e: [(-1.72, 0), (-1.72, YB), (-.68, YB), (-.68, YB - .05), (-.49, YB - .05), (-.49, YB + .02), (.49, YB + .02), (.49, YB - .05), (.68, YB - .05), (.68, YB), (1.72, YB), (1.72, 0)]
    P = pl(0)
    sweep_h(c, P, [(.09, 0), (.09, .19), *ovolo(.09, .19, .05, .215, 4)], K, z=Z0)
    sweep_h(g, P, [(.05, .215), (.057, .222), (.05, .230)], O, z=Z0)
    sweep_h(c, P, [(.05, .230), *ovolo(.05, .230, .0, .29, 5, True), (0, .29), (0, 1.06)], K, z=Z0)
    sweep_h(g, P, [(0, 1.06), (.018, 1.07), (.018, 1.082), (0, 1.09)], O, z=Z0)
    sweep_h(c, P, [(0, 1.09), *ovolo(.01, 1.095, .05, 1.13, 5), (.075, 1.133), (.075, 1.165)], K, z=Z0)
    sweep_h(g, P, [(.075, 1.165), (.088, 1.172), (.092, 1.186), (.085, 1.2)], O, z=Z0)
    c.add([(x, y - (.085 if y < 0 else 0), ZB) for x, y in P], [tuple(range(len(P)))], K, smooth=False)
    # tableros del zócalo y del banco con filete dorado
    def tablero(x0, x1, z0, z1, y, mat=R, f=.012, hund=.012, d=None):
        box(r, x0, x1, y - .004, y + .01, z0, z1, mat); 
        for a, b, e, h in ((x0 - f, x1 + f, z0 - f, z0), (x0 - f, x1 + f, z1, z1 + f), (x0 - f, x0, z0, z1), (x1, x1 + f, z0, z1)): box(g, a, b, y - .013, y, e, h, O, bev=.004)
    yz = YB - .09
    for sg in (-1, 1):
        a, b = sorted((sg * .80, sg * 1.68)); tablero(a, b, Z0 + .04, Z0 + .155, yz)
        P2 = lambda m: None
        for s2 in (-1, 1): rama(g, (sg * 1.24, yz - .006, Z0 + .10), .05 if s2 > 0 else -.05, .36, O, 3, mir=s2 < 0, fl=False)
        a, b = sorted((sg * .53, sg * .645)); tablero(a, b, Z0 + .04, Z0 + .155, yz - .05)
        a, b = sorted((sg * .735, sg * 1.665)); tablero(a, b, Z0 + .345, Z0 + 1.02, YB)
        a, b = sorted((sg * .535, sg * .635)); tablero(a, b, Z0 + .345, Z0 + 1.02, YB - .05); colgante(g, sg * .585, YB - .055, Z0 + .99, Z0 + .50, .062, O)
        a, b = sorted((sg * .275, sg * .455)); tablero(a, b, Z0 + .345, Z0 + 1.02, YB + .02); colgante(g, sg * .365, YB + .015, Z0 + .98, Z0 + .52, .085, O)
        cx, cz = sg * 1.20, Z0 + .675
        for mx in (-1, 1):
            for vz in (-1, 1): ramillete(g, (cx + mx * .405, YB - .012, cz + vz * .285), .165, O, mir=mx > 0, vert=vz > 0, seed=1)
        ci = MB(f"Retablo_Cartela_{'I' if sg < 0 else 'D'}"); cartela(M, g, ci, cx, cz - .01, 0 if sg < 0 else 1, coll); ci.build(coll)
    # --- calles laterales: fondo jaspeado en verde-gris, repisas y veneras
    for sg in (-1, 1):
        a, b = sorted((sg * .72, sg * 1.70)); box(c, a, b, YF - .01, -.2, ZB, ZE, K)
        a, b = sorted((sg * .945, sg * 1.415)); box(r, a, b, YF - .014, YF, ZB + .02, ZE - .03, R)
        for x in (sg * .945, sg * 1.415): box(g, x - .012, x + .012, YF - .03, YF, ZB, ZE, O, bev=.004)
        X = sg * 1.18
        # pedestal bajo con ramo
        sweep_h(c, [(X - .165, YF), (X - .165, YF - .23), (X + .165, YF - .23), (X + .165, YF)], [(.02, 0), (.02, .02), (0, .03), (0, .19), (.012, .20), (.022, .215), (.022, .235)], K, z=ZB); c.add([(X - .187, YF, ZB + .235), (X - .187, YF - .252, ZB + .235), (X + .187, YF - .252, ZB + .235), (X + .187, YF, ZB + .235)], [(0, 1, 2, 3)], K, smooth=False)
        box(r, X - .135, X + .135, YF - .235, YF - .225, ZB + .05, ZB + .175, R)
        for s2 in (-1, 1): rama(g, (X, YF - .235, ZB + .115), .1 * s2, .125, O, 2, mir=s2 < 0)
        # repisa alta sobre dos eses de talla y venera bajo ella
        zr = 3.33; sweep_h(c, [(X - .175, YF), (X - .175, YF - .22), (X + .175, YF - .22), (X + .175, YF)], [(-.03, 0), (0, .012), (.004, .03), (.02, .038), (.02, .055)], K, z=zr); c.add([(X - .195, YF, zr + .055), (X - .195, YF - .24, zr + .055), (X + .195, YF - .24, zr + .055), (X + .195, YF, zr + .055)], [(0, 1, 2, 3)], K, smooth=False)
        sweep_h(g, [(X - .175, YF), (X - .175, YF - .22), (X + .175, YF - .22), (X + .175, YF)], [(.02, .036), (.03, .046), (.02, .056)], O, z=zr)
        for zv, rv in ((zr - .005, .185), (ZE - .06, .20)):
            concha(c, (X, YF - .02, zv - rv * .95), rv, M['poli'], ribs=11, h=.75, nr=8, col=(.44, .38, .24))
        for zz, hh in ((ZB + .26, .62), (zr + .06, .50)):
            for s2 in (-1, 1):
                P = place(ese(.55, 1.6, n=90), (X + s2 * .155, YF - .025, zz), 0, hh / 1.6, s2 < 0); roleo(g, P, .032, .028, O, 8, 0)
                P = place(ese(.55, 1.6, n=90), (X + s2 * .155, YF - .022, zz + .02), 0, hh / 1.6 * .82, s2 < 0); tube(g, P + [0, -.012, 0], .006, O, 5)
        # rizos que calzan la repisa alta
        for s2 in (-1, 1): P = place(voluta(1.7, .075, .010, 46, math.pi * .5, 1), (X + s2 * .19, YF - .16, zr + .10), 0, 1, s2 > 0); tube(g, P, np.linspace(.018, .008, 46), O, 8, flat=2.4, up=(0, -1, 0))
    # --- hornacina central
    yh = -.52; w, zi = .50, 3.66; th = np.linspace(math.pi, 0, 33)
    for sg in (-1, 1):
        a, b = sorted((sg * w, sg * .72)); box(c, a, b, yh + .06, -.02, ZB, ZE + .2, K)
        a, b = sorted((sg * (XP - .072), sg * (XP + .072))); box(c, a, b, yh, yh + .07, ZB, 3.488, K, bev=.004); tablero(sg * XP - .043, sg * XP + .043, ZB + .10, 3.33, yh)
        colgante(g, sg * XP, yh - .004, 3.31, 2.75, .070, O)
        sweep_h(c, [(sg * XP - .078, yh + .06), (sg * XP - .078, yh - .006), (sg * XP + .078, yh - .006), (sg * XP + .078, yh + .06)], [(.02, 0), (.02, .035), (.006, .05), (0, .055)], K, z=ZB)
        # capitel corintio plano, dado e imposta
        ca = [(sg * XP - .072, yh + .06), (sg * XP - .072, yh), (sg * XP + .072, yh), (sg * XP + .072, yh + .06)]
        sweep_h(g, ca, [(0, 0), (.012, .008), (0, .016)], O, z=3.36); sweep_h(g, ca, [(0, .10), (.018, .115), (.018, .13), (0, .13)], O, z=3.36)
        for k, dx in enumerate((-.048, 0, .048)): hoja(g, cr([[sg * XP + dx, yh, 3.375], [sg * XP + dx, yh - .02, 3.42], [sg * XP + dx * 1.3, yh - .034, 3.455], [sg * XP + dx * 1.4, yh - .04, 3.445]], 5), .055, .016, O, lob=4, w0=.7)
        flor(g, (sg * XP, yh - .02, 3.465), .022, O)
        sweep_h(c, [(sg * XP - .072, -.05), (sg * XP - .072, yh), (sg * XP + .072, yh), (sg * XP + .072, -.05)], [(0, .13), (0, .20), *ovolo(.0, .20, .045, .25, 5), (.055, .255), (.055, .285)], K, z=3.36)
        sweep_h(g, [(sg * XP - .072, -.05), (sg * XP - .072, yh), (sg * XP + .072, yh), (sg * XP + .072, -.05)], [(.055, .285), (.066, .292), (.06, .305), (0, .305)], O, z=3.36)
    zi = 3.665; X_ = np.cos(th); Z_ = np.sin(th)
    # arquivolta moldurada
    pr = [(w, yh + .10), (w, yh), (w + .02, yh - .012), (w + .045, yh - .016), (w + .075, yh - .012), (w + .085, yh)]
    c.grid(np.stack([np.stack([a * X_, np.full(33, b), zi + a * Z_], 1) for a, b in pr]), K)
    for rr, t in ((w + .004, .008), (w + .083, .009)): tube(g, np.stack([rr * X_, np.full(33, yh - .012), zi + rr * Z_], 1), t, O, 8)
    # enjutas: frente rectangular hasta el entablamento
    zt = 4.40; xs = np.linspace(-.66, .66, 45); ra = w + .085; za = np.where(np.abs(xs) < ra, zi + np.sqrt(np.maximum(0, ra ** 2 - xs ** 2)), zi)
    c.grid(np.stack([np.stack([xs, np.full(45, yh), za], 1), np.stack([xs, np.full(45, yh), np.full(45, zt)], 1)]), K, smooth=False)
    for sg in (-1, 1):
        box(c, *(sorted((sg * .655, sg * .665))), yh, 0, zi, zt, K)
        q = [(.62, 4.05), (.62, 4.33), (.16, 4.33), (.27, 4.27), (.40, 4.19), (.51, 4.12)]; r.add([(sg * a, yh - .004, b) for a, b in q], [tuple(range(6)) if sg < 0 else tuple(range(5, -1, -1))], R, smooth=False)
        tube(g, [(sg * a, yh - .006, b) for a, b in q], .006, O, 6, closed=True)
    # caja de la hornacina: planta poligonal de cinco paños, azul verdoso, con molduras y venera
    az = A([.36, .47, .48]); sem = np.linspace(math.pi, 0, 9); D = .43
    px = np.stack([w * np.cos(sem) * 1.0, yh + .10 + D * np.sin(sem) ** .8], 1); zz = np.linspace(ZB, zi, 10)
    c.grid(np.stack([np.stack([px[:, 0], px[:, 1], np.full(9, z)], 1) for z in zz]), M["poli"], az * .9, smooth=False)
    G = []; 
    for q in np.linspace(0, math.pi / 2, 10):
        G.append(np.stack([px[:, 0] * math.cos(q), yh + .10 + (px[:, 1] - yh - .10) * math.cos(q) ** .6, np.full(9, zi) + w * math.sin(q)], 1))
    c.grid(np.array(G), M["poli"], az, smooth=False)
    for i in range(9): tube(g, A(G)[:, i] + [0, -.006, 0], .008, O, 6)
    for i in (1, 2, 3, 5, 6, 7): tube(g, [(px[i, 0], px[i, 1] - .006, ZB), (px[i, 0], px[i, 1] - .006, zi)], .007, O, 6)
    path = [tuple(p) for p in px]; sweep_h(c, path, [(0, 0), *ovolo(0, 0, .04, .04, 4), (.045, .045), (.045, .07), (0, .07)], M["poli"], az * .75, z=zi - .16); sweep_h(g, path, [(.045, .07), (.052, .077), (.0, .084)], O, z=zi - .16)
    c.add([(x, y, ZB + .001) for x, y in px] , [tuple(range(9))], K, smooth=False)
    # --- entablamento con resalte central
    E = [(-1.66, 0), (-1.66, -.50), (-.735, -.50), (-.735, -.58), (.735, -.58), (.735, -.50), (1.66, -.50), (1.66, 0)]
    sweep_h(c, E, [(-.02, 0), (-.02, .045), (-.008, .048), (-.008, .09)], K, z=ZE); sweep_h(g, E, [(-.008, .09), (.006, .098), (.014, .112), (-.02, .125)], O, z=ZE)
    sweep_h(r, E, [(-.02, .125), (-.02, .315)], R, z=ZE); sweep_h(g, E, [(-.02, .315), (.0, .322), (.0, .335)], O, z=ZE)
    sweep_h(c, E, [(0, .335), *ovolo(0, .335, .06, .385, 6), (.075, .39), (.12, .392), (.12, .445)], K, z=ZE); sweep_h(g, E, [(.12, .445), (.13, .45), *ovolo(.13, .45, .165, .50, 6, True), (.172, .51), (.172, .53), (.165, .54)], O, z=ZE)
    c.add([(x + (.165 if x > 0 else -.165) * (abs(x) > 1.6), y - (.165 if y < 0 else 0), ZE + .54) for x, y in E], [tuple(range(8))], K, smooth=False)
    c.add([(x, y, ZE) for x, y in E], [tuple(range(7, -1, -1))], K, smooth=False)
    for X, y, s in ((-1.19, -.482, .30), (0, -.562, .33), (1.19, -.482, .30)):
        for s2 in (-1, 1): rama(g, (X + s2 * .02, y - .006, ZE + .235), -.12 * s2, s, O, 3, mir=s2 < 0)
        flor(g, (X, y - .03, ZE + .235), .055, O, rows=3); concha(g, (X, y - .012, ZE + .25), .06, O, ribs=5)
    # --- frontón curvo del ático
    a = np.linspace(math.radians(151), math.radians(29), 49); Ra = 1.78; zc = ZC - .87
    pr = [(0, -.28), (0, -.40), (.035, -.43), (.05, -.46), (.10, -.47), (.12, -.50), (.17, -.50), (.17, -.26)]; g_, k_ = [], []
    S = np.stack([np.stack([(Ra - .17 + q) * np.cos(a), np.full(49, b), zc + (Ra - .17 + q) * np.sin(a)], 1) for q, b in pr]); c.grid(S, K, smooth=False)
    for i in (2, 4, 5, 6): tube(g, S[i], .009, O, 6)
    Ri = Ra - .17; r.grid(np.stack([np.stack([Ri * np.cos(a), np.full(49, -.32), np.full(49, ZC - .04)], 1), np.stack([Ri * np.cos(a), np.full(49, -.32), zc + Ri * np.sin(a)], 1)]), R, smooth=False)
    # respaldo del ático (soporte de nubes)
    t = np.linspace(0, math.pi, 41); q = np.stack([1.62 * np.cos(t), np.full(41, -.20), ZC + 1.30 * np.sin(t)], 1); c.add(q, [tuple(range(41))], M["poli"], A([.25, .33, .35]), smooth=False); c.add(q + [0, .2, 0], [tuple(range(40, -1, -1))], M["poli"], A([.25, .33, .35]), smooth=False)
    c.build(coll); r.build(coll); g.build(coll)
    col_r, col_g, col_c = MB("Retablo_Columnas_Fustes"), MB("Retablo_Columnas_Oro"), MB("Retablo_Columnas_Plintos")
    for sg in (-1, 1):
        for x in XC: columna(M, col_r, col_g, col_c, sg * x)
    for q in (col_r, col_g, col_c): q.build(coll)

def orejeras(M, coll):
    """Alas laterales de talla calada: eses, tarjetas y venera baja, simétricas."""
    for sg in (-1, 1):
        g = MB("Retablo_Orejera_" + ("I" if sg < 0 else "D")); O = M["oro"]; y = -.27; X = 1.70
        def H(q, w, h, lob, tip=False): roleo(g, q, w * .80, h, O, hojas=lob, lado=2 if tip else 0, largo=1.35)
        box(g, *(sorted((sg * 1.70, sg * 1.765))), y - .01, y + .06, ZB, ZE, M["crema"])
        for z, s, k, mm in ((3.52, .80, .60, 1), (2.78, .78, .60, 1)):
            H(place(ese(.40, 1.35, n=110), (sg * X, y - .02, z), 0, k, sg < 0), .085, .05, 13)
        H(place(ese(.50, 1.2, n=110), (sg * X, y - .02, 2.26), 0, .56, sg < 0), .10, .06, 12)
        # voluta mayor gallonada
        c = (sg * (X + .11), y - .035, 2.74); V = place(voluta(1.9, .125, .011, 80, math.pi * 1.1, -1), c, 0, 1, sg < 0); roleo(g, V, .042, .036, O, 9, 0, largo=1.5); concha(g, (c[0], c[1] + .005, c[2] - .03), .155, O, ribs=11, h=.18, rot=-sg * .9)
        for z, dx, ro, s in ((4.20, .02, 1.2, .20), (3.86, .15, -.5, .22), (3.50, .14, .9, .22), (3.18, .15, -.6, .22), (2.98, .05, 1.0, .20), (2.48, .16, -1.0, .22), (2.28, .05, -.3, .22)):
            rama(g, (sg * (X + dx * .6), y - .03, z), ro, s, O, 3, mir=sg < 0, fl=True)
        for z in (3.95, 3.36, 3.08): flor(g, (sg * (X + .07), y - .06, z), .05, O, rows=3)
        for z0, z1 in ((4.28, 4.02), (3.68, 3.44)): H(cr([[sg * (X + .02), y, z0], [sg * (X + .09), y - .03, (z0 + z1) / 2 + .05], [sg * (X + .05), y - .02, z1]], 9), .08, .045, 7, True)
        g.build(coll)

def sagrario(M, coll):
    """Expositor-sagrario: gradas, arca, puerta con el Cordero, dosel con lambrequín y cortinaje."""
    c, r, g = MB("Sagrario_Estructura"), MB("Sagrario_Tableros"), MB("Sagrario_Dorados"); K, R, O = M["crema"], M["rojo"], M["oro"]; y = YB - .05
    P = [(-.43, y + .10), (-.43, y - .06), (-.30, y - .06), (-.30, y - .10), (.30, y - .10), (.30, y - .06), (.43, y - .06), (.43, y + .10)]
    sweep_h(c, P, [(.02, 0), (.02, .02), (0, .03), (0, .135), (.015, .15), (.015, .175), (-.03, .18)], K, z=Z0); c.add([(x, yy, Z0 + .18) for x, yy in P], [tuple(range(8))], K, smooth=False)
    box(r, -.20, .20, y - .106, y - .09, Z0 + .055, Z0 + .11, R); 
    for sg in (-1, 1): a, b = sorted((sg * .33, sg * .40)); box(r, a, b, y - .066, y - .05, Z0 + .055, Z0 + .11, R)
    box(c, -.29, .29, y - .07, y + .08, Z0 + .175, Z0 + .235, K, bev=.006)
    # arca
    zb = Z0 + .235; W, H = .25, .285; y1 = y - .05
    box(c, -W, W, y1, y + .08, zb, zb + H, K); 
    for a, b in ((-.235, -.185), (-.165, -.105), (.105, .165), (.185, .235)): box(r, a, b, y1 - .004, y1 + .01, zb + .02, zb + H - .02, R)
    for x in (-.246, -.176, -.095, .095, .176, .246): box(g, x - .008, x + .008, y1 - .014, y1, zb + .008, zb + H - .004, O, bev=.004)
    for x in (-.21, -.135, .135, .21): colgante(g, x, y1 - .006, zb + H - .03, zb + .10, .036, O)
    sweep_h(g, [(-W, y + .05), (-W, y1), (W, y1), (W, y + .05)], [(0, 0), (.018, .012), (.018, .022), (0, .03)], O, z=zb + H - .012); sweep_h(c, [(-W, y + .05), (-W, y1), (W, y1), (W, y + .05)], [(.0, .018), *ovolo(.004, .018, .04, .05, 5), (.045, .053), (.045, .07)], K, z=zb + H - .01); c.add([(-W - .045, y + .05, zb + H + .06), (-W - .045, y1 - .045, zb + H + .06), (W + .045, y1 - .045, zb + H + .06), (W + .045, y + .05, zb + H + .06)], [(0, 1, 2, 3)], K, smooth=False)
    sweep_h(g, [(-W, y + .05), (-W, y1), (W, y1), (W, y + .05)], [(.045, .06), (.052, .066), (.04, .074)], O, z=zb + H - .01)
    # puerta con el Agnus Dei
    t = np.linspace(0, math.pi, 17); q = np.vstack([[-.082, 0], [.082, 0], np.stack([.082 * np.cos(t), .15 + .07 * np.sin(t)], 1)]); d = np.stack([q[:, 0], np.full(len(q), y1 - .012), zb + .025 + q[:, 1]], 1)
    p = MB("Sagrario_Puerta_Cordero"); p.add(d, [tuple(range(len(q)))], M["poli"], (.88, .84, .74), smooth=False); tube(p, d, .007, O, 6, closed=True); wh = (.95, .92, .86); X, Y, Zz = 0, y1 - .022, zb + .115
    esfera(p, (X - .004, Y, Zz), .034, M["poli"], wh, 18, 12, (1.25, .5, .85), fn=lambda D: 1 + .07 * np.sin(D[..., 0] * 22) * np.sin(D[..., 2] * 20)); esfera(p, (X + .042, Y - .006, Zz + .035), .018, M["poli"], wh, 12, 9, (1.15, .7, .9)); esfera(p, (X + .061, Y - .008, Zz + .029), .009, M["poli"], (.9, .82, .74), 8, 6, (1.3, .8, .9)); esfera(p, (X + .033, Y - .016, Zz + .04), .009, M["poli"], wh, 8, 6, (.8, .5, 1.3))
    for a in (-.028, -.012, .016, .030): tube(p, [(X + a, Y - .004, Zz - .018), (X + a * 1.25, Y - .008, Zz - .052)], .0055, M["poli"], 6, wh)
    tube(p, [(-.045, Y - .012, zb + .045), (.030, Y - .016, zb + .205)], .003, O, 6); tube(p, [(.004, Y - .016, zb + .175), (.036, Y - .016, zb + .162)], .003, O, 6)
    f = np.linspace(0, 1, 9); p.grid(np.stack([np.stack([.022 - .062 * f, Y - .014 - .004 * np.sin(f * 9), zb + .19 - k * .032 - .006 * np.sin(f * 7)], 1) for k in (0, .5, 1)]), M["poli"], (.93, .88, .80)); 
    for i in range(9): esfera(p, (-.07 + .0175 * i, Y + .002, zb + .042 + .006 * (i % 2)), .014, M["poli"], (.80, .84, .86), 9, 6, (1, .6, .8))
    p.build(coll)
    # hueco del expositor con cortina granate, cielo y dosel de lambrequín azul y oro
    ze = zb + H + .065; zd = 2.12; cu = MB("Sagrario_Cortinaje"); x = np.linspace(-.20, .20, 61); z = np.linspace(ze, zd + .02, 8); gr = A([.42, .06, .16])
    cu.grid(np.stack([np.stack([x, y + .06 - .06 * np.cos(x / .2 * math.pi / 2) + .010 * np.sin(x * 130) + 0 * x, np.full(61, zz)], 1) for zz in z]), M["terciopelo"], gr)
    for sg in (-1, 1):
        s = np.linspace(0, 1, 14); v = np.linspace(0, 1, 13); G = np.empty((14, 13, 3))
        for j, q in enumerate(s):
            wd = .085 * (1 - .55 * math.sin(q * math.pi * .9)); G[j] = np.stack([sg * (.225 - wd * v * (1 - .0 * q)), y - .03 + .014 * np.sin(v * 20), np.full(13, zd - q * (zd - ze))], 1)
        cu.grid(G, M["terciopelo"], gr * 1.05)
    cu.build(coll)
    do = MB("Sagrario_Dosel"); th = np.linspace(math.pi, 2 * math.pi, 41); rx, ry = .27, .22; yb = y + .06; blu, dor = A([.33, .47, .60]), A([.82, .62, .26])
    zp = [zd + .0, zd + .012, zd + .05, zd + .085, zd + .11]; rk = [1.0, 1.03, .93, .66, .25]; rb = 1 + .035 * np.abs(np.sin(th * 9))
    do.grid(np.stack([np.stack([rx * k * rb * np.cos(th), yb + ry * k * rb * np.sin(th), np.full(41, zz)], 1) for k, zz in zip(rk, zp)]), M["crema"]); tube(do, np.stack([rx * 1.04 * np.cos(th), yb + ry * 1.04 * np.sin(th), np.full(41, zd + .008)], 1), .009, O, 7)
    n = 9
    for i in range(n):
        a = np.linspace(math.pi + i * math.pi / n, math.pi + (i + 1) * math.pi / n, 9); f = np.linspace(-1, 1, 9); dp = .075 * (1 - np.abs(f) ** 1.6) + .022; k = 1.02 + .03 * np.cos(f * 1.4)
        top = np.stack([rx * k * np.cos(a), yb + ry * k * np.sin(a), np.full(9, zd)], 1); bot = top + np.stack([0 * a, -.012 * np.ones(9), -dp], 1); do.grid(np.stack([top, (top + bot) / 2 + [0, -.006, 0], bot]), M["poli"] if i % 2 else M["estofado"], blu if i % 2 else A([.9, .85, .75])); tube(do, bot, .005, O, 6); esfera(do, bot[4] - [0, 0, .012], .009, O, nu=8, nv=6)
    # pabellones laterales recogidos (azul claro y oro) que sostienen los niños atlantes
    for sg in (-1, 1):
        s = np.linspace(0, 1, 20); v = np.linspace(-1, 1, 11); G = np.empty((20, 11, 3)); C = np.empty((20, 11, 3))
        for j, q in enumerate(s):
            wd = .030 + .034 * abs(math.sin(q * math.pi * 1.5 + .5)); G[j] = np.stack([sg * (.255 + .020 * math.sin(q * 5)) + v * wd, y - .055 - .018 * np.cos(v * 1.5) - .008 * np.sin(v * 9), np.full(11, zd - .01 - q * .36) - .02 * (v ** 2)], 1); C[j] = blu * 1.45 if j % 6 < 4 else dor
        do.grid(G, M["poli"], np.clip(C, 0, 1)); tube(do, G[-1], .006, O, 6)
    do.build(coll)
    # ménsulas con roleos para los ángeles adoradores
    for sg in (-1, 1):
        V = place(voluta(1.8, .062, .008, 50, math.pi * .5, 1), (sg * .355, y - .035, Z0 + .245), 0, 1, sg > 0); tube(g, V, np.linspace(.017, .007, 50), O, 8, flat=3, up=(0, -1, 0)); hoja(g, cr([[sg * .27, y - .03, Z0 + .36], [sg * .30, y - .05, Z0 + .30], [sg * .37, y - .05, Z0 + .305]], 7), .07, .03, O, lob=5); box(g, *(sorted((sg * .30, sg * .415))), y - .08, y + .04, Z0 + .305, Z0 + .315, O, bev=.004)
    lathe(g, [(.02, -.05), (.05, -.035), (.085, -.01), (.095, .004), (.09, .012)], O, (0, y - .045, ze), 24)
    for q in (c, r, g): q.build(coll)

def build(M):
    rt = L.coll("Retablo_Mayor"); arquitectura(M, L.coll("Retablo_Arquitectura", rt)); orejeras(M, L.coll("Retablo_Talla", rt)); sagrario(M, L.coll("Sagrario", rt)); return rt
