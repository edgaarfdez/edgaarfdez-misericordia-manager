"""Piezas en relieve de la canastilla. Trazado sobre la foto MSC03618 rectificada (María Simón, 2026):
x[mm] = 0,55·px desde el eje del medallón; z[mm] = 0,50·px desde el borde inferior."""
import numpy as np
from talla import Pieza, cr, espiral, A
rg = np.random.default_rng(2011)
q = lambda x, z: A([x * .55, z * .50]); Q = lambda *p: np.array([q(*k) for k in p])
ALTO = 465.0

def molduras(p, x0, x1, base=0.):
    """Bandas corridas documentadas: hojas lanceoladas, gallones, friso y cornisa de palmetas."""
    Z = p.Z; h = np.full(Z.shape, -999., np.float32); sm = lambda a, b: np.clip((Z - a) / (b - a), 0, 1)
    def tramo(a, b, f): m = (Z >= a) & (Z < b); h[m] = np.broadcast_to(f, Z.shape)[m]
    tramo(-6, 4, 24.); tramo(4, 68, 20 + 6 * np.sin(np.pi * sm(4, 68))); tramo(68, 76, 27 - 3 * np.abs(sm(68, 76) - .5) * 2); tramo(76, 110, 14 + 9 * np.sin(np.pi * sm(76, 110))); tramo(110, 124, 12 + 6 * np.cos(np.pi * sm(110, 124) / 2)); tramo(384, 393, 6 + 5 * sm(384, 393)); tramo(393, 401, 13.); tramo(401, 456, 12 + 11 * np.sin(np.pi * sm(401, 456)) ** .8); tramo(456, 466, 22 - 4 * sm(456, 466))
    p.fondo(h)
    n = max(1, round((x1 - x0) / 69)); s = (x1 - x0) / n   # hojas lanceoladas de la base
    for i in range(n + 1):
        c = x0 + s * i; 
        p.trazo([(c, 66), (c, 34), (c, 6)], s * .80, 9, 21, 0, "lanza", plano=.42)
        for k in range(7):
            z = 57 - k * 7.2
            for e in (1, -1): w = s * .36 * min(1, .75 + .2 * k) * (1 - k / 8.) ** .55; p.trazo([(c + e * 1.5, z - 7), (c + e * w * .55, z - 2), (c + e * w, z + 4)], 4.2, 3.2, 28.5, 0, "pluma")
        p.trazo([(c, 64), (c, 6)], 3.4, 4, 30, 0, "punta")
        d = c + s / 2
        for e in (1, -1): p.trazo([(d + e * s * .16, 64), (d + e * s * .10, 36), (d + e * 3, 10)], 5, 8, 21, 0, "punta")
        p.trazo([(d, 62), (d, 30), (d, 8)], 9, 9, 22, 1, "hoja")
    n = round((x1 - x0) / 12.2); s = (x1 - x0) / n   # gallones
    for i in range(n): c = x0 + s * (i + .5); p.trazo([(c + 1.6, 107), (c - .6, 94), (c - 1.6, 80)], s * .80, 5.5, 20, 0, "tubo", plano=.6); p.bola((c - 1.6, 80.5), s * .40, 5.5, 20, 4.6)
    n = max(1, round((x1 - x0) / 80)); s = (x1 - x0) / n   # cornisa
    p.perlas([(x0, 451), (x1, 451)], 2.5, 4, 21, 6.2)
    for i in range(n + 1):
        c = x0 + s * i; p.palmeta((c, 405), 43, 6.5, 22, 7, 90, 165, 1, .27); p.bola((c, 407), 6, 7, 23)
        d = c + s / 2; p.trazo([(d, 446), (d, 424), (d, 403)], 15, 6, 22, 2, "hoja")
        for e in (1, -1): p.voluta((d + e * 14, 411), 6.5, 4.5, 5, 22, 1.2, 90, -e, 0)

def motivo(p, X):
    """Palmera de acanto central con dos grandes frondas tendidas, flores y volutas (centro en px 925)."""
    B = 4.; f = lambda *P: np.array([[X + (x - 925) * .55, z * .5] for x, z in P])
    for e in (1, -1):
        g = lambda *P: np.array([[X + e * x * .55, z * .5] for x, z in P]); ll = lambda t: .62 + .34 * np.sin(np.pi * t) - .25 * t
        # fondo menudo: roleos y hojas que cierran el calado
        p.acanto(g((280, 248), (360, 250), (440, 262), (486, 300)), 26, 9, 5, B, ac=1); p.acanto(g((470, 300), (492, 400), (470, 500)), 26, 9, 5, B, ac=1); p.acanto(g((486, 520), (470, 620), (486, 750)), 30, 10, 6, B, ac=1)
        p.acanto(g((40, 752), (130, 748), (220, 720), (300, 700)), 30, 10, 6, B, ac=1); p.acanto(g((480, 752), (400, 752), (330, 740), (290, 715)), 28, 10, 5, B, ac=1)
        # tendidas
        p.acanto(g((62, 262), (190, 345), (320, 440), (482, 474)), 62, 17, 7, B + 3, ac=2, perf=ll)
        p.acanto(g((90, 258), (230, 300), (330, 372), (470, 398)), 30, 13, 6, B + 1, ac=2, perf=ll)
        p.acanto(g((56, 268), (150, 370), (215, 460), (268, 600)), 66, 18, 7, B + 6, ac=2)
        # hojas que envuelven el nudo
        p.acanto(g((24, 262), (76, 320), (116, 400), (122, 520)), 48, 17, 6, B + 10, ac=2)
        p.trazo(g((12, 285), (40, 350), (66, 400), (90, 385), (84, 350), (66, 340)), 24, 15, B + 15, 3, "voluta")
        # flor y volutas bajas
        p.flor(g((278, 290))[0], 27, 13, B + 11, 12, 10 * e); p.flor(g((352, 272))[0], 11, 9, B + 2, 6); p.flor(g((205, 256))[0], 10, 9, B + 14, 6)
        p.voluta(g((428, 290))[0], 20, 9, 12, B + 1, 1.6, 90, -e, 1, cola=g((330, 250), (380, 262)))
        # guirnalda alta y volutas
        p.trazo(g((26, 756), (120, 700), (210, 650), (308, 640)), 15, 13, B + 1, 2, "cinta"); p.acanto(g((100, 700), (190, 625), (290, 610), (372, 668)), 40, 13, 6, B + 1)
        p.voluta(g((345, 668))[0], 24, 11, 14, B + 2, 1.7, 200 if e > 0 else -20, e, 2, cola=g((250, 648), (290, 640))); p.acanto(g((352, 720), (404, 650), (398, 560), (446, 505)), 44, 14, 6, B + 1)
        p.flor(g((160, 672))[0], 14, 10, B + 3, 7); p.flor(g((420, 712))[0], 17, 11, B + 2, 8); p.flor(g((452, 575))[0], 12, 9, B + 1, 6); p.acanto(g((60, 690), (90, 640), (150, 590)), 24, 9, 4, B, ac=1)
        for x, z, r in ((240, 706, 6), (118, 612, 6), (385, 345, 6), (150, 246, 5), (100, 250, 6), (300, 555, 6), (330, 340, 5)): p.bola(g((x, z))[0], r, 8, B)
    p.acanto(f((925, 256), (925, 420), (925, 590), (925, 748)), 78, 21, 8, B + 8, ac=3, perf=lambda t: .45 + .75 * np.sin(np.pi * min(1, t + .12) ** .8) * (1 - .45 * t))
    p.palmeta(f((925, 246))[0], 26, 9, B + 14, 5, 90, 170); p.bola(f((925, 262))[0], 9, 14, B + 14)
    for x in (893, 957): p.bola(f((x, 256))[0], 6, 10, B + 12)

def cierre(p, ox):
    """Fondo picado con ramo de flores y gran voluta que abraza la esquina (px 1420 a 1800). ox: x[mm] equivalente a px 1500."""
    B = 5.; g = lambda *P: np.array([[ox + (x - 1500) * .55, z * .5] for x, z in P])
    p.acanto(g((1420, 256), (1500, 262), (1590, 290), (1700, 262)), 34, 11, 6, B); p.acanto(g((1800, 250), (1770, 340), (1700, 400), (1600, 430)), 48, 14, 6, B); p.acanto(g((1412, 460), (1420, 390), (1475, 360)), 30, 10, 4, B)
    p.acanto(g((1575, 755), (1510, 735), (1440, 690), (1402, 590)), 44, 12, 6, B); p.acanto(g((1600, 735), (1545, 650), (1590, 530), (1712, 440)), 66, 16, 8, B + 2, ac=3)
    p.voluta(g((1600, 785))[0], 32, 16, 18, B + 4, 1.75, 95, 1, 2, cola=g((1805, 300), (1800, 520), (1770, 710), (1700, 868)))
    p.trazo(g((1850, 260), (1836, 560), (1806, 760), (1735, 900), (1650, 925), (1560, 890)), 26, 15, B + 1, 3, "llama")
    for x, z, r, n in ((1490, 612, 25, 11), (1650, 560, 26, 6), (1618, 640, 13, 6), (1712, 610, 12, 6), (1540, 470, 14, 6), (1452, 520, 16, 7), (1735, 510, 13, 6), (1480, 440, 14, 7), (1565, 365, 18, 8), (1665, 335, 18, 7), (1478, 325, 15, 7)): p.flor(g((x, z))[0], r, 12, B + 2, n, x)
    p.voluta(g((1735, 290))[0], 16, 8, 12, B + 2, 1.5, 90, -1, 1)
    for k in range(60): x, z = rg.uniform(1420, 1770), rg.uniform(255, 745); p.bola(g((x, z))[0], rg.uniform(2, 4.5), 6, B)

def picado(p, m, base=4., amp=.55, seed=1, gr=2.0):
    import cv2; r = np.random.default_rng(seed).normal(size=p.b.shape).astype(np.float32); r = cv2.GaussianBlur(r, (0, 0), gr); r /= r.std(); p.fondo(base + amp * r, m); p.campo = np.where(m, base + amp * r, p.campo).astype(np.float32)

def friso_frente():
    p = Pieza(170, 975, -8, 472); molduras(p, 173, 973); motivo(p, 925 * .55); cierre(p, 1500 * .55); picado(p, (p.X > 1432 * .55) & (p.Z > 120) & (p.Z < 388)); p.vuelca(); return p

def friso_lado():
    """Mitad de un costado: dos motivos y el mismo cierre. El dibujo menudo repite el módulo del frente (véase documentación)."""
    p = Pieza(118, 1572, -8, 472); molduras(p, 122, 1570)
    motivo(p, 480.); motivo(p, 1066.); cierre(p, 1425.); picado(p, (p.X > 1386) & (p.Z > 120) & (p.Z < 388))
    for x in (187., 773., 1348.):   # enlaces entre motivos
        g = lambda *P: np.array([[x + a * .55, z * .5] for a, z in P])
        for e in (1, -1): p.voluta(g((e * 22, 560))[0], 13, 7, 11, 4, 1.4, 270, e, 1); p.voluta(g((e * 22, 400))[0], 13, 7, 11, 4, 1.4, 90, -e, 1)
        p.acanto(g((0, 262), (0, 400), (0, 530)), 34, 14, 5, 6, .6, 2); p.acanto(g((0, 750), (0, 660), (0, 580)), 28, 12, 4, 6, .6, 2); p.flor(g((0, 480))[0], 14, 14, 8, 8)
    p.vuelca(); return p

def esquina():
    """Media esquinera desarrollada: x=0 es la arista. Óvalos lisos con perlas, celosía, volutas y acantos."""
    p = Pieza(-3, 175, -8, 700); g = lambda *P: np.array([[(2000 - x) * .55, z * .5] for x, z in P]); B = 8.
    # contorno: se estrecha hacia el remate superior
    bz = [-8, 0, 40, 130, 300, 400, 455, 470, 520, 575, 620, 660, 692]; bx = [175, 175, 175, 175, 175, 172, 166, 150, 116, 82, 70, 56, 0]; lim = np.interp(p.Z, bz, bx); dentro = p.X < lim
    picado(p, dentro & (p.Z > -6), B, .5, 4)
    def oval(z, a, b, H):
        e = np.sqrt((p.X / a) ** 2 + ((p.Z - z) / b) ** 2); p.fondo(np.where(e < 1, B + 9 + H * np.sqrt(np.clip(1 - e ** 2, 0, 1)), -999)); th = np.linspace(-np.pi / 2, np.pi / 2, 60); C = lambda k: np.stack([a * k * np.cos(th), z + b * (1 + (k - 1) * a / b) * np.sin(th)], 1)
        p.trazo(C(1.07), a * .13, 13, B + 6, 0, "tubo"); p.perlas(C(1.21), a * .055, 6, B + 12); p.trazo(C(1.36), a * .13, 12, B + 5, 1, "tubo")
    oval(178, 44, 76, 13); oval(596, 27, 40, 9)
    p.ex = .76
    # C superior (sobre el óvalo grande) y tornapunta lateral
    p.voluta((78, 288), 27, 13, 19, B + 3, 1.5, 200, 1, 2, cola=np.array([(196, 6), (180, 90), (172, 190), (160, 268), (112, 326), (62, 312)]))
    p.trazo([(154, 20), (146, 110), (142, 200), (112, 262)], 22, 15, B + 2, 3, "llama"); p.acanto([(200, 14), (164, 70), (128, 130), (108, 214)], 62, 15, 7, B + 2, .6, 2); p.acanto([(128, 8), (98, 40), (70, 78)], 30, 13, 5, B + 1, .6, 2)
    p.voluta((216, 26), 17, 8, 14, 26, 1.6, 90, 1, 1, cola=np.array([(150, 14), (190, 2)])); p.voluta((60, 26), 19, 9, 14, B + 1, 1.5, 0, 1, 1, cola=np.array([(120, 4), (92, 2)])); p.acanto([(0, 6), (0, 40), (0, 84)], 34, 14, 5, B + 3, .6, 2)
    # tornapunta grande que sube hasta el remate
    p.trazo([(220, 112), (212, 250), (200, 350), (170, 432), (130, 500), (96, 560)], 27, 18, B + 3, 3, "cinta"); p.voluta((84, 566), 23, 11, 18, B + 3, 1.6, 300, 1, 2, cola=np.array([(150, 440), (120, 505)]))
    p.trazo([(244, 118), (238, 280), (226, 380), (196, 450)], 20, 13, B + 1, 2, "llama"); p.acanto([(182, 120), (176, 220), (180, 300), (160, 372)], 34, 12, 7, B, .6, 2)
    p.ex = 1.
    # celosía
    cel = (p.X > 34) & (p.X < 100 - (p.Z - 470) * .35) & (p.Z > 452) & (p.Z < 520); d1, d2 = np.abs(((p.X + p.Z) % 13) - 6.5), np.abs(((p.X - p.Z) % 13) - 6.5); p.fondo(B + 1 + 5.5 * np.clip(1.4 - np.minimum(d1, d2) / 2.2, 0, 1), cel)
    p.trazo([(30, 526), (72, 512), (100, 528)], 7, 11, B + 3, 1, "tubo"); p.trazo([(30, 448), (74, 462), (124, 448)], 7, 11, B + 3, 1, "tubo"); p.trazo([(30, 526), (40, 488), (30, 448)], 7, 11, B + 3, 1, "tubo")
    # acantos del eje
    p.acanto([(0, 292), (0, 380), (0, 455), (0, 548)], 74, 18, 8, B + 5, ac=3); p.acanto([(20, 326), (56, 372), (96, 404), (156, 412)], 54, 14, 7, B + 2, .6, 2); p.acanto([(60, 336), (110, 350), (158, 366)], 34, 12, 5, B + 1, .6, 1)
    p.palmeta((0, 640), 52, 13, B + 6, 9, 90, 200, 2, .26); p.voluta((44, 652), 14, 8, 14, B + 3, 1.4, 260, 1, 1)
    for x, z, r in ((118, 420, 13), (152, 300, 12), (60, 430, 10), (206, 60, 9), (168, 150, 10), (96, 220, 10)): p.flor((x, z), r, 10, B + 2, 7, x)
    p.vuelca(); p.b[~dentro & (p.b < B + 6)] = -999; return p

def contorno(P, n=400): return cr(P, n)
def dentro_de(p, P):
    import cv2; m = np.zeros(p.b.shape, np.uint8); cv2.fillPoly(m, [np.stack([(P[:, 0] - p.x0) * 5, (p.z1 - P[:, 1]) * 5], 1).astype(np.int32)], 1); return m > 0

def medallon():
    """Escudo frontal: anagrama de María entre dos ramas de laurel. Trazado sobre la foto; no se ha añadido ningún signo."""
    import cv2; p = Pieza(-272, 272, -14, 506); D = [(0, 474), (60, 480), (96, 486), (128, 497), (139, 476), (131, 450), (146, 418), (172, 398), (206, 374), (228, 350), (226, 300), (236, 262), (252, 214), (262, 160), (256, 108), (236, 62), (206, 28), (168, 6), (120, 8), (72, 2), (30, 6), (0, -2)]
    P = np.vstack([cr(D, 220), cr([(-x, z) for x, z in D[::-1]], 220)]); m = dentro_de(p, P); d = cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5) / 5; e = np.clip((p.X / 262) ** 2 + ((p.Z - 230) / 262) ** 2, 0, 1); bul = 26 * (1 - e); B = 18.; picado(p, m, 0, .42, 9, 3.0); p.b[m] += (B + bul + 7 * np.exp(-(d / 5.) ** 2))[m]; p.campo = p.b.copy()
    H = lambda x, z: B + 26 * max(0, 1 - (x / 262) ** 2 - ((z - 230) / 262) ** 2) - 1
    p.mir = 0.
    p.trazo([(98, 486), (130, 494), (140, 474), (132, 452)], 9, 12, B, 1, "tubo"); p.trazo([(112, 480), (124, 482), (128, 470), (122, 452)], 5, 9, B, 0, "tubo")
    p.trazo([(142, 424), (212, 372)], 30, 24, B - 2, 0, "tubo", plano=.6); p.trazo([(150, 436), (134, 414)], 8, 27, B, 1, "tubo"); p.trazo([(166, 424), (150, 402)], 5, 26, B, 0, "tubo"); p.trazo([(212, 390), (194, 366)], 8, 27, B, 1, "tubo")   # rollo del pergamino
    p.voluta((232, 330), 25, 12, 19, B, 1.6, 95, -1, 2); p.acanto([(214, 316), (232, 280), (228, 236)], 34, 13, 5, B + 2, ac=2)
    p.trazo([(202, 200), (212, 222), (232, 222), (246, 196), (250, 150), (242, 102), (216, 64), (184, 52), (154, 62), (136, 92), (146, 114), (164, 106), (160, 90)], 32, 20, B + 5, 4, "voluta", .42)
    p.bola((205, 204), 13, 20, B + 6, ac=5); p.acanto([(182, 60), (192, 100), (204, 132), (194, 176)], 46, 15, 7, B + 6, ac=2)
    p.trazo([(170, 48), (124, 62), (76, 80), (44, 62), (48, 32), (74, 28), (84, 44), (70, 52)], 27, 18, B + 9, 3, "voluta", .42); p.acanto([(164, 40), (130, 42), (106, 32), (92, 14)], 36, 13, 5, B + 8, .6, 2); p.flor((108, 22), 9, 11, B + 9, 6)
    p.voluta((168, 10), 16, 8, 14, B - 2, 1.5, 200, 1, 1, cola=np.array([(226, 40), (200, 14)]))
    # laurel
    R = cr([(14, 127), (62, 142), (112, 170), (142, 214), (152, 262), (147, 312), (122, 358), (84, 384)], 60)
    p.trazo(np.vstack([[(-34, 98), (-10, 112)], R]), 5, 6, H(110, 260) + 1, 0, "punta")
    T = np.gradient(R, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]
    for i in range(2, 59, 2):
        for e in (1, -1): c, d = R[i], T[i]; N = A([-d[1], d[0]]) * e; l = 33 * (1 - .25 * i / 59); b = H(*c) + 1; p.trazo([c, c + d * l * .5 + N * l * .20, c + d * l + N * l * .38], 11, 12, b, 1, "hoja", .45)
    p.trazo([R[57], R[57] + T[57] * 22], 6, 5.5, H(84, 384) + 1, 1, "hoja"); p.mir = None; p.vuelca()
    # anagrama
    M = lambda P, w=10., b=0, f="tubo": p.trazo(P, w, 12, H(*np.mean(P, 0)) + 2 + b, 1, f, .28)
    ser = lambda c, a, w=22: (p.trazo([A(c) - .5 * w * A([np.cos(np.radians(a)), np.sin(np.radians(a))]), A(c) + .5 * w * A([np.cos(np.radians(a)), np.sin(np.radians(a))])], 7, 12.5, H(*c) + 3, 0, "tubo"), [p.bola(A(c) + k * .5 * w * A([np.cos(np.radians(a)), np.sin(np.radians(a))]), 5, 13, H(*c) + 3) for k in (1, -1)])
    x0 = 9.
    for e in (1, -1):
        h = lambda *P: np.array([[x0 + e * x, z] for x, z in P])
        M(h((3, 340), (8, 286), (24, 236), (40, 184)), 14, 3); ser(h((42, 180))[0], -14 * e, 24)
        M(h((71, 300), (54, 286), (42, 250), (42, 184)), 12); ser(h((70, 298))[0], 58 * e, 18)
        M(h((57, 322), (30, 288), (0, 250)), 10, 1); ser(h((56, 320))[0], 50 * e, 16)
        p.trazo(h((36, 214), (56, 212), (74, 220), (82, 234), (74, 240)), 6, 8, H(60, 220) + 1, 0, "voluta"); p.acanto(h((44, 196), (64, 198), (84, 208)), 22, 8, 4, H(64, 200) + 1, .7, 1)
    ser((x0, 338), 0, 26); p.trazo([(x0, 336), (x0, 350)], 6, 9, H(0, 344) + 1, 0, "tubo"); p.bola((x0, 352), 5, 10, H(0, 352) + 1); p.palmeta((x0, 262), 16, 6, H(0, 262) + 3, 5, 270, 120)
    p.vuelca(); p.b[~m & (p.b < B + 3)] = -999; return p

def medallon_lado():
    """Escudo de los costados: anillo con perlas, tornapuntas y acantos. El emblema del interior no es legible y queda liso."""
    import cv2; p = Pieza(-222, 222, -14, 486); D = [(0, 470), (52, 474), (78, 452), (112, 430), (150, 412), (176, 366), (170, 316), (190, 268), (206, 210), (198, 140), (172, 76), (132, 30), (76, 4), (0, -4)]; P = np.vstack([cr(D, 200), cr([(-x, z) for x, z in D[::-1]], 200)]); m = dentro_de(p, P); B = 16.; picado(p, m, B, .55, 12); p.mir = 0.; c0 = 222.
    e = np.hypot(p.X, p.Z - c0); p.fondo(np.where(e < 100, B + 10 + 12 * np.sqrt(np.clip(1 - (e / 100) ** 2, 0, 1)), -999)); p.mir = None; th = np.linspace(0, 2 * np.pi, 150); C = lambda r: np.stack([r * np.cos(th), c0 + r * np.sin(th)], 1)
    p.trazo(C(104), 13, 20, B + 6, 0, "tubo", n=160); p.perlas(C(117), 4.2, 9, B + 14, cerrada=True); p.trazo(C(128), 10, 15, B + 5, 1, "tubo", n=160); p.mir = 0.
    p.voluta((140, 372), 32, 14, 20, B + 2, 1.6, 60, 1, 2, cola=np.array([(196, 200), (194, 280), (180, 350)])); p.voluta((146, 70), 30, 13, 19, B + 2, 1.6, -40, -1, 2, cola=np.array([(192, 200), (190, 130)])); p.acanto([(150, 220), (166, 270), (158, 320), (120, 352)], 40, 15, 7, B + 3, .6, 2, lado=-1); p.acanto([(150, 220), (168, 170), (160, 120), (118, 96)], 40, 15, 7, B + 3, .6, 2, lado=1)
    p.acanto([(8, 356), (40, 382), (78, 404), (92, 440)], 44, 15, 6, B + 4, .6, 2); p.acanto([(10, 92), (46, 70), (84, 52), (96, 20)], 40, 14, 6, B + 3, .6, 2); p.flor((108, 398), 14, 11, B + 3, 7); p.flor((100, 60), 12, 10, B + 3, 7); p.mir = None
    p.acanto([(0, 350), (0, 400), (0, 462)], 50, 17, 6, B + 6, .62, 2); p.acanto([(0, 96), (0, 50), (0, 2)], 50, 16, 6, B + 5, .62, 2); p.vuelca(); p.b[~m & (p.b < B + 3)] = -999; return p

def cresteria():
    p = Pieza(-222, 222, -4, 128); p.mir = 0.; B = 3.
    p.trazo([(0, 5), (212, 5)], 14, 9, B, 0, "tubo"); p.voluta((62, 50), 27, 12, 12, B, 1.6, 80, -1, 2, cola=np.array([(12, 8), (18, 60), (40, 80)])); p.voluta((128, 32), 21, 10, 11, B, 1.6, 100, -1, 1, cola=np.array([(74, 14), (92, 46)])); p.voluta((186, 20), 14, 8, 10, B, 1.5, 100, -1, 1, cola=np.array([(140, 8), (160, 26)]))
    p.acanto([(20, 12), (50, 14), (90, 24), (112, 62)], 34, 11, 6, B, .6, 2); p.acanto([(96, 10), (128, 12), (160, 24), (172, 44)], 24, 9, 5, B, .6, 1); p.acanto([(156, 8), (190, 8), (214, 12)], 16, 8, 4, B, .6, 1); p.flor((94, 56), 11, 9, B + 1, 6); p.acanto([(14, 60), (26, 82), (28, 104)], 24, 9, 4, B + 1, .6, 1); p.mir = None
    p.acanto([(0, 6), (0, 50), (0, 90), (0, 122)], 40, 13, 7, B + 4, .62, 2); p.bola((0, 10), 9, 14, B + 4); p.vuelca(); return p

def placa_varal():
    p = Pieza(-106, 106, -182, 182); m = np.ones(p.b.shape, bool); picado(p, m, 5, .5, 21); d = np.minimum(106 - np.abs(p.X), 182 - np.abs(p.Z)); p.fondo(np.where(d < 9, 5 + 7 * np.sin(np.pi * np.clip(d / 9, 0, 1)), -999)); p.mir = 0.
    for s in (1, -1):
        z = lambda P: [(x, s * y) for x, y in P]
        p.acanto(z([(10, 60), (44, 92), (72, 128), (78, 164)]), 48, 14, 6, 6, .6, 2); p.voluta(z([(62, 84)])[0], 20, 9, 13, 6, 1.5, 60, s, 1); p.acanto(z([(30, 66), (60, 60), (88, 40)]), 30, 12, 5, 6, .6, 2); p.flor(z([(86, 104)])[0], 12, 9, 6, 7)
    p.mir = None; [p.acanto([(0, s * 60), (0, s * 110), (0, s * 168)], 56, 15, 7, 7, .62, 2) for s in (1, -1)]; p.bola((0, 0), 60, 20, 5, ac=0); p.vuelca(); return p

def encaje_varal():
    """Guarnición calada que abraza la viga detrás de la placa."""
    p = Pieza(0, 72, -182, 182); p.trazo([(4, -181), (4, 181)], 8, 7, 1, 0, "tubo"); p.trazo([(14, -181), (14, 181)], 5, 5, 1, 0, "tubo")
    for i in range(8):
        z = -159 + i * 45.5; p.voluta((38, z + 11), 12, 6, 6, 1, 1.4, 180, -1, 0, cola=np.array([(14, z + 2), (20, z + 20)])); p.voluta((38, z - 11), 12, 6, 6, 1, 1.4, 180, 1, 0, cola=np.array([(14, z - 2), (20, z - 20)])); p.trazo([(16, z), (40, z), (66, z)], 11, 7, 1, 1, "hoja"); p.bola((66, z), 4, 7, 1); p.trazo([(14, z + 22), (40, z + 24), (54, z + 22.7)], 6, 6, 1, 0, "tubo"); p.bola((55, z + 22.7), 3.5, 6, 1); p.trazo([(50, z + 12), (60, z + 8), (66, z)], 4, 5, 1, 0, "tubo"); p.trazo([(50, z - 12), (60, z - 8), (66, z)], 4, 5, 1, 0, "tubo"); p.trazo([(46, z + 14), (55, z + 22)], 4, 5, 1, 0, "tubo"); p.trazo([(46, z - 14), (55, z - 22)], 4, 5, 1, 0, "tubo")
    p.vuelca(); return p

def banda_peana():
    p = Pieza(0, 400, 0, 90); h = np.where(p.Z < 14, 14 + 4 * np.sin(np.pi * p.Z / 14), np.where(p.Z > 74, 13 + 5 * np.sin(np.pi * (p.Z - 74) / 16), 4)); p.fondo(h)
    for i in range(9): x = i * 50; p.acanto([(x, 16), (x, 44), (x, 72)], 30, 9, 5, 5, .62, 2); p.voluta((x + 17, 34), 8, 5, 7, 5, 1.4, 90, -1, 0); p.voluta((x + 33, 34), 8, 5, 7, 5, 1.4, 90, 1, 0); p.palmeta((x + 25, 48), 22, 7, 5, 5, 90, 150)
    p.vuelca(); return p
PIEZAS = dict(friso_frente=friso_frente, friso_lado=friso_lado, esquina=esquina, medallon=medallon, medallon_lado=medallon_lado, cresteria=cresteria, placa_varal=placa_varal, encaje_varal=encaje_varal, banda_peana=banda_peana)
