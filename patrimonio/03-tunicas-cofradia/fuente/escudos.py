# Escudos bordados. Plantilla: emblema oficial de la Cofradía (logo.png del repositorio de su web), segmentado por color y
# convertido en puntadas de satén. No se usa ninguna fotografía.  Uso: python escudos.py <logo.png> <carpeta de salida>
import sys
import numpy as np, cv2
from scipy.ndimage import gaussian_filter, distance_transform_edt

E = 4                                       # ampliación del emblema
RNG = np.random.default_rng(7)


def cargar(p):
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED).astype(np.float32); al = a[..., 3:] / 255; a = np.concatenate([a[..., :3] * al, a[..., 3:]], 2)
    m = 14; a = cv2.copyMakeBorder(a, m, m, m, m, cv2.BORDER_CONSTANT); a = cv2.resize(a, None, fx=E, fy=E, interpolation=cv2.INTER_LANCZOS4).clip(0, 255); return a[..., 2::-1], a[..., 3] / 255


def clases(rgb, al):
    hsv = cv2.cvtColor((rgb / 255).astype(np.float32), cv2.COLOR_RGB2HSV); h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]; op = al > .5
    g = lambda m, r=1.2: gaussian_filter(m.astype(np.float32), r) > .5
    verde = g(op & (h > 85) & (h < 175) & (s > .22) & (v > .12), 3); azul = g(op & (h > 205) & (h < 262) & (s > .18) & (v > .28), 2); blanco = g(op & (s < .20) & (v > .62), 2)
    oro = g(op & (h > 24) & (h < 66) & (s > .25) & (v > .40) & ~azul, .9); rojo = op & ((h < 14) | (h > 345)) & (s > .6) & (v > .20)
    rojo = cv2.morphologyEx(rojo.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9))) > 0
    return dict(oro=oro & ~verde, verde=verde, azul=azul & ~verde, blanco=blanco & ~azul, rojo=rojo & ~oro & ~verde & ~azul & ~blanco, op=op)


def puntadas(m, lum, paso=4.6, r=9):
    """Altura y brillo de hilo: satén perpendicular al trazo, con la dirección tomada del contorno."""
    d = distance_transform_edt(m); s = gaussian_filter(d, 3); gx, gy = cv2.Sobel(s, cv2.CV_64F, 1, 0, ksize=5), cv2.Sobel(s, cv2.CV_64F, 0, 1, ksize=5)
    Jx, Jy, Jm = [gaussian_filter(q, 7) for q in (gx * gx, gy * gy, gx * gy)]; an = .5 * np.arctan2(2 * Jm, Jx - Jy)         # normal al trazo
    n = 16; k = np.round(an / np.pi * n).astype(int) % n; H, W = m.shape; yy, xx = np.mgrid[0:H, 0:W]; f = np.zeros((H, W))
    ru = gaussian_filter(RNG.standard_normal((H, W)), 6); ru /= ru.std()
    for q in range(n):                                                                                                      # hilos a lo largo de la normal: varía en la dirección del trazo
        a = np.pi * q / n + np.pi / 2 + .22; z = k == q; f[z] = (np.cos(a) * xx[z] + np.sin(a) * yy[z]) / paso + ru[z] * .10
    hilo = .5 + .5 * np.cos(2 * np.pi * f); alto = np.sqrt(np.clip(1 - (1 - np.clip(d / r, 0, 1)) ** 2, 0, 1)); return alto * m, hilo ** .7 * m, d


def lineal(c): return np.array(c, np.float32)


def normal(h, fuerza):
    gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8; n = np.stack([-gx * fuerza, gy * fuerza, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return ((n * .5 + .5) * 255).round().astype(np.uint8)


def sarga(H, W, p=6):
    y, x = np.mgrid[0:H, 0:W]; return .5 + .5 * np.sin(2 * np.pi * (x + y * .6) / p) * (.8 + .2 * np.sin(2 * np.pi * (x - y) / (p * .5)))


def guarda(sal, n, col, al, h, rug, met, ao, fz=5.):
    cv2.imwrite(f"{sal}/{n}_col.png", np.dstack([col.clip(0, 255)[..., ::-1], al * 255]).round().astype(np.uint8)); cv2.imwrite(f"{sal}/{n}_nrm.png", normal(h.astype(np.float32), fz)[..., ::-1])
    cv2.imwrite(f"{sal}/{n}_orm.png", (np.dstack([met, rug, ao]).clip(0, 1) * 255).round().astype(np.uint8))


def portador(rgb, al, C, sal):
    H, W = al.shape; lum = rgb.max(-1) / 255; col = np.zeros((H, W, 3), np.float32); h = np.zeros((H, W)); rug = np.full((H, W), .9); met = np.zeros((H, W)); ao = np.ones((H, W)); tw = sarga(H, W); rd = RNG.normal(0, 1, (H, W)); rd = gaussian_filter(rd, 1.2) * 3
    col[:] = lineal([19, 17, 19]) + 7 * tw[..., None]; h += .25 * tw                                                        # sarga negra de fondo
    c = cv2.morphologyEx((C["rojo"] | C["verde"] | C["azul"] | C["blanco"]).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((21, 21))) > 0
    t2 = .5 + .5 * np.sin(2 * np.pi * np.mgrid[0:H, 0:W][0] / 4.4 + rd * .5); m = c; col[m] = (lineal([112, 16, 16]) + (46 * t2 + 10 * rd)[..., None] * lineal([1, .42, .30]))[m]; h[m] = (.5 + .22 * t2)[m]; rug[m] = .62      # campo en hilo rojo
    for k, tono, alto, r in (("azul", [58, 78, 165], 1.5, 26), ("blanco", [226, 220, 232], 1.5, 26), ("verde", [70, 122, 104], 1.7, 34), ("oro", [204, 148, 70], 2.4, 9)):
        m = C[k]; a, f, d = puntadas(m, lum, 4.6, r); so = gaussian_filter(m.astype(float), 5); ao = np.minimum(ao, np.where(m, 1, 1 - .55 * so)); lo = gaussian_filter(lum, 1.5); lo = np.clip(lo / (gaussian_filter(lo * m, 14) / (gaussian_filter(m.astype(float), 14) + 1e-3) + 1e-3), .55, 1.25)
        tinte = lineal(tono) * (.60 + .42 * f[..., None]) * (.50 + .50 * lo[..., None] if k in ("oro", "verde") else 1) * (.82 + .18 * np.clip(d / 4, 0, 1)[..., None]); col[m] = tinte[m]; h[m] = (.5 + alto * a + .42 * f + (.9 * (lo - 1) if k in ("oro", "verde") else 0))[m]; rug[m] = (.36 if k == "oro" else .48); met[m] = .55 if k == "oro" else 0
    # soporte: silueta del emblema con reborde negro de unos 3 mm
    s = distance_transform_edt(al < .5); s = np.where(al >= .5, 0, s); s = gaussian_filter(cv2.morphologyEx((s < 24).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))).astype(float), 5); alfa = np.clip((s - .5) * 6 + .5, 0, 1); bd = distance_transform_edt(alfa > .5)
    cord = np.exp(-((bd - 7) / 5.) ** 2); h += .9 * cord; col += 10 * cord[..., None]; guarda(sal, "escudo_dorado", col, alfa, h, rug, met, ao)


def capirote(rgb, al, C, sal):
    """Óvalo negro con el mismo emblema bordado solo en hilo rojo."""
    H, W = al.shape; o = 1.07; H2 = int(H * o); W2 = int(H2 * .585); px = max(0, (W2 - W) // 2); W2 = max(W2, W + 20); y0, x0 = (H2 - H) // 2, (W2 - W) // 2
    def mete(m): z = np.zeros((H2, W2), m.dtype); z[y0:y0 + H, x0:x0 + W] = m; return z
    gris = rgb.max(-1) / 255; bor = lambda m, r: m & (distance_transform_edt(m) < r)
    olas = (C["azul"] & (distance_transform_edt(C["azul"]) < 30)); col_ = bor(C["verde"], 7) | (C["verde"] & (gaussian_filter(gris, 1.2) - gaussian_filter(gris, 9) > .05)); L = mete(C["oro"] | bor(C["azul"], 8) | bor(C["blanco"], 6) | col_); lum = mete(gris.astype(np.float32)); a, f, d = puntadas(L, lum, 4.6, 8)
    tw = sarga(H2, W2); col = lineal([17, 15, 17]) + 7 * tw[..., None]; h = .25 * tw; lo = np.clip(lum / (gaussian_filter(lum * L, 14) / (gaussian_filter(L.astype(float), 14) + 1e-3) + 1e-3), .5, 1.25)
    m = L; col[m] = (lineal([176, 34, 26]) * (.55 + .45 * f[..., None]) * (.45 + .55 * lo[..., None]))[m]; h[m] = (.4 + 1.9 * a + .42 * f)[m]; so = gaussian_filter(m.astype(float), 5); ao = np.where(m, 1, 1 - .5 * so); rug = np.where(m, .46, .9)
    y, x = np.mgrid[0:H2, 0:W2]; r = np.hypot((x - W2 / 2) / (W2 / 2 - 4), (y - H2 / 2) / (H2 / 2 - 4)); alfa = np.clip((1 - r) * W2 / 6, 0, 1); bd = (1 - r) * W2 / 2; h += .8 * np.exp(-((bd - 9) / 6.) ** 2); guarda(sal, "escudo_rojo", col, alfa, h, rug, np.zeros((H2, W2)), ao)


def medalla(rgb, al, C, sal):
    """Medalla plateada: silueta y relieve del emblema (en las fotos se reconoce la silueta, no el detalle)."""
    lum = rgb.max(-1) / 255; d = distance_transform_edt(al > .5); h = gaussian_filter(np.where(C["oro"] | C["verde"], .5 + lum, .15) * (al > .5), 2.2) * 7 + 3 * np.sqrt(np.clip(d / 12, 0, 1)); v = np.clip(.45 + .5 * gaussian_filter(np.where(C["oro"] | C["verde"], lum, .1), 2), .3, 1)
    guarda(sal, "medalla", lineal([205, 205, 208]) * v[..., None], np.clip((gaussian_filter(al, 2) - .5) * 5 + .5, 0, 1), h, np.full(al.shape, .32), np.ones(al.shape), np.clip(v * 1.1, 0, 1), 2.2)


if __name__ == "__main__":
    rgb, al = cargar(sys.argv[1]); C = clases(rgb, al); s = sys.argv[2]; portador(rgb, al, C, s); capirote(rgb, al, C, s); medalla(rgb, al, C, s); print(al.shape, {k: round(float(v.mean()), 3) for k, v in C.items()})
