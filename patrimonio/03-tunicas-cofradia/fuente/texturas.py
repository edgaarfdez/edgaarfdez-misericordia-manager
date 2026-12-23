# Texturas PBR propias de las prendas (sin fotografías). Trabaja en el espacio de la rejilla (fila, columna) del patrón.
# col = color + alfa · nrm = normal (OpenGL) maestro->LOD · orm = oclusión, rugosidad, metal
import os, sys
import numpy as np, cv2
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt
import patron as pt
from cuerpo import cuerpo
from simular import SAL, tri
from mathutils.bvhtree import BVHTree
from mathutils import Vector
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "texturas"); RNG = np.random.default_rng(11)
ENV = lambda H, W: None


def normales(V, F):
    T = tri(F); n = np.zeros_like(V); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); [np.add.at(n, T[:, k], f) for k in range(3)]; return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)


def oclusion(V, N, F, extra=(), **k):
    """Las prendas se ven por las dos caras: vale la menos tapada, con un suelo para que ningún pliegue llegue a negro absoluto."""
    return .22 + .78 * np.maximum(oclusion1(V, N, F, extra, **k), oclusion1(V, -N, F, extra, **k))


def oclusion1(V, N, F, extra=(), n=72, dist=.35):
    b = [BVHTree.FromPolygons([Vector(p) for p in v], [tuple(int(i) for i in f) for f in g]) for v, g in [(V, F), *extra]]; k = np.arange(n) + .5; ph = np.arccos(1 - k / n); th = np.pi * (1 + 5 ** .5) * k; D = np.stack([np.sin(ph) * np.cos(th), np.sin(ph) * np.sin(th), np.cos(ph)], 1); o = np.zeros(len(V))
    for i in range(len(V)):
        z = N[i]; a = np.array([1., 0, 0]) if abs(z[0]) < .8 else np.array([0, 1., 0]); x = np.cross(a, z); x /= np.linalg.norm(x); d = D @ np.array([x, np.cross(z, x), z]); p = Vector(V[i] + z * .004); w = D[:, 2]
        h = np.array([any(t.ray_cast(p, Vector(q), dist)[0] is not None for t in b) for q in d]); o[i] = (w * ~h).sum() / w.sum()
    return o


def ruido(H, W, s, anis=(1, 1)): r = gaussian_filter(RNG.standard_normal((H, W)), (s * anis[0], s * anis[1]), mode="wrap"); return r / r.std()


def terciopelo(T):
    """Pelo aplastado: zonas peinadas en direcciones distintas, con arrugas finas y grano. Devuelve relieve, brillo (0-1) y aguas."""
    from scipy.ndimage import rotate
    zona = [np.clip(.5 + .9 * ruido(T, T, 34), 0, 1) for _ in range(3)]; s = sum(zona) + 1e-3; pel = 0; bri = 0
    for z, (a, b) in zip(zona, ((3.2, .8), (.8, 2.6), (1.3, 1.3))): r = ruido(T, T, 7.5, (a, b)); q = ruido(T, T, 3.2, (a, b)); pel = pel + z / s * (r + .42 * q); bri = bri + z / s * (.62 * r + .38 * q)
    g = ruido(T, T, .8); aguas = np.clip(.5 + .24 * ruido(T, T, 40, (1.3, 1)), 0, 1); return 4.6 * pel + .55 * g, np.clip(.5 + .30 * bri, 0, 1), aguas, g


class Rejilla:
    """Paño: índices (filas × columnas) cerrado o abierto. Muestrea atributos del maestro y de sus LOD en una textura H×W."""
    def __init__(s, idx, cerrado, giro, H, W):
        s.idx, s.cer, s.giro = idx, cerrado, giro; R, C = idx.shape; s.R, s.C = R - 1, C if cerrado else C - 1
        s.fi = (1 - (np.arange(H) + .5) / H) * 0 + (np.arange(H) + .5) / H * s.R; s.co = (np.arange(W) + .5) / W * s.C + (s.C / 2 if giro else 0); s.H, s.W = H, W
    def rej(s, A):
        g = A[s.idx]; return np.concatenate([g, g[:, :1]], 1) if s.cer else g
    def tex(s, A, paso=1, orden=1):
        g = s.rej(A)[::paso, ::paso]; g = g if g.ndim == 3 else g[..., None]; f, c = np.meshgrid(s.fi / paso, (s.co % s.C if s.cer else s.co) / paso, indexing="ij"); return np.stack([cv2.remap(g[..., k].astype(np.float32), c.astype(np.float32), f.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for k in range(g.shape[2])], -1)


def u3(a): return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-9)


def hornear(reg, V, F, lod, paso, micro=None, f_micro=1.0):
    """Normal maestro expresada en la base tangente del LOD (T = +u, B = +v hacia arriba)."""
    Nm = u3(cv2.GaussianBlur(reg.tex(normales(V, F)).astype(np.float32), (0, 0), max(.6, reg.W / reg.C * .35))); Nb = u3(reg.tex(normales(V, lod(paso)), paso)); P = reg.tex(V, paso)
    dx = u3(np.gradient(cv2.GaussianBlur(P, (0, 0), reg.W / reg.C * paso * .3), axis=1)); T = u3(dx - Nb * (dx * Nb).sum(-1, keepdims=True)); dy = -np.gradient(P, axis=0); B = np.cross(Nb, T); B *= np.sign((B * dy).sum(-1, keepdims=True).mean()) or 1
    n = np.stack([(Nm * T).sum(-1), (Nm * B).sum(-1), (Nm * Nb).sum(-1)], -1); w = pt.suave((cv2.GaussianBlur(n[..., 2].astype(np.float32), (0, 0), reg.W / reg.C * .6) - .45) / .40)[..., None]; n = u3(n * w + np.array([0, 0, 1.]) * (1 - w))      # en pliegues cerrados manda la geometría
    if micro is not None:
        gx, gy = np.gradient(micro, axis=1), np.gradient(micro, axis=0); m = np.stack([-gx * f_micro, gy * f_micro, np.ones_like(gx)], -1); n = u3(np.stack([n[..., 0] + m[..., 0], n[..., 1] + m[..., 1], n[..., 2]], -1))
    return n


def esc(n, a, q=None): cv2.imwrite(f"{TEX}/{n}", a, [cv2.IMWRITE_JPEG_QUALITY, 93] if n.endswith("jpg") else []); return a
def nrm8(n): return ((n * .5 + .5) * 255).round().clip(0, 255).astype(np.uint8)[..., ::-1]
def orm8(ao, r, m=0): return (np.dstack([np.broadcast_to(m, ao.shape), np.broadcast_to(r, ao.shape), ao]).clip(0, 1) * 255).round().astype(np.uint8)
def rgb8(c): return c.clip(0, 255).round().astype(np.uint8)[..., ::-1]


def ojos_uv(p, x, c):
    """Fila y columna del capuz que quedan delante de cada pupila."""
    out = []
    for o in c["ojos"]:
        I = p["idx"][pt.FCONO:pt.FCONO + 40]; g = x[I]; j = np.arange(pt.N); fr = np.minimum(j, pt.N - j) < 24; d = np.hypot(g[..., 0] - o[0], g[..., 2] - o[2]) + 9 * ~fr[None]; k = np.unravel_index(d.argmin(), d.shape); f, co = k[0] + pt.FCONO, k[1]
        q = x[p["idx"][f, co]]; a = x[p["idx"][f + 1, co]] - x[p["idx"][f - 1, co]]; b = x[p["idx"][f, (co + 1) % pt.N]] - x[p["idx"][f, (co - 1) % pt.N]]; M = np.array([[a[0], b[0]], [a[2], b[2]]]) / 2; e = np.linalg.solve(M, [o[0] - q[0], o[2] - q[2]]); out.append((f + e[0], (co + e[1] + pt.N / 2) % pt.N - pt.N / 2))
    return out


def capuz(nom, tipo, c, T=2048):
    p = pt.capuz(c, tipo != "capirote", .92 if tipo == "caido_largo" else .56); x = np.load(SAL + tipo + ".npy"); r = Rejilla(p["idx"], True, True, T, T); N = normales(x, p["F"]); fo = f"{SAL}ao_{tipo}.npy"
    if not os.path.exists(fo): np.save(fo, oclusion(x, N, p["F"], [(np.load(SAL + "tunica.npy"), pt.tunica(c)["F"])]))
    ao = r.tex(np.load(fo))[..., 0] ** .8; P = r.tex(x); np.save(f"{SAL}ojos_{tipo}.npy", np.array(ojos_uv(p, x, c)))
    # terciopelo: aguas del pelo (manchas suaves), arrugas finas aplastadas y grano
    micro, bri, aguas, fino = terciopelo(T); arr = bri; lum = .88 + .19 * bri + .10 * aguas + .05 * fino
    rojo = np.array([116, 4, 11.]) * lum[..., None] * (.72 + .28 * ao[..., None]); gris = np.array([16, 15.5, 18.]) * (.90 + .08 * aguas + .09 * ruido(T, T, 1.3))[..., None] * (.7 + .3 * ao[..., None])
    # agujeros: ojal almendrado de 3,7 × 2,1 cm con dobladillo cosido
    f, co = np.meshgrid(r.fi, r.co, indexing="ij"); co = np.where(co > pt.N, co - pt.N, co); co = np.where(co > pt.N / 2, co - pt.N, co); al = np.ones((T, T)); dob = np.zeros((T, T)); op = np.zeros((T, T))
    for (fe, ce), o in zip(np.load(f"{SAL}ojos_{tipo}.npy"), c["ojos"]):
        X, Z = P[..., 0] - o[0], P[..., 2] - o[2]; m = (abs(f - fe) < 9) & (abs(co - ce) < 12); sg = np.sign(o[0]); Z = Z + .10 * sg * X * 0; e = np.where(m, np.abs(X / .0185) ** 2.1 + np.abs(Z / (.0108 * (1 - .22 * (X / .0185) * sg))) ** 1.9, 99); al = np.minimum(al, np.clip((e - 1) * 9 + .5, 0, 1)); q = np.sqrt(e); dob = np.maximum(dob, np.exp(-((q - 1.13) / .07) ** 2)); op = np.maximum(op, np.exp(-((q - 1.30) / .05) ** 2))
    rojo = rojo * (1 - .10 * op[..., None]) + dob[..., None] * [34, 10, 10]; gris = gris + dob[..., None] * 9; micro = micro + 5 * dob - 3 * op
    for t, col, ru in (("rojo", rojo, .80 - .34 * bri), ("negro", gris, np.full((T, T), .88))):
        if t == "negro" and tipo != "caido": continue
        esc(f"{nom}_{t}_col.png", np.dstack([rgb8(col), (al * 255).round().astype(np.uint8)])); cie = rgb8(np.where(al[..., None] > .5, col, [10, 7, 8])); esc(f"{nom}_{t}_col1.jpg", cv2.resize(cie, (1024, 1024), interpolation=cv2.INTER_AREA)); esc(f"{nom}_{t}_col2.jpg", cv2.resize(cie, (512, 512), interpolation=cv2.INTER_AREA)); esc(f"{nom}_{t}_orm.jpg", orm8(ao, ru))
    nivel(nom, p["idx"], True, x, p, micro, .058, T)
    return p, x


def nivel(nom, idx, cer, x, p, micro, fm, T, extra=None):
    for k, (paso, t) in enumerate(((2, T), (4, T // 2), (8, T // 4))):
        r = Rejilla(idx, cer, cer, t, t); m = cv2.resize(micro.astype(np.float32), (t, t), interpolation=cv2.INTER_AREA); esc(f"{nom}_nrm{k or ''}.jpg", nrm8(hornear(r, x, p["F"], p["lod"], paso, m, fm * (1 if k == 0 else .7))))


# --- túnica: atlas con el cuerpo arriba (v 0,28–1) y las dos mangas abajo ---
VC, UM = .72, .5
BOT = None


def botones(p, x, paso=.066, ini=.02):
    """Posición (fila) de cada botón de la pechera, cada 6,6 cm por el frente."""
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x[p["idx"][:, 0]], axis=0), axis=1))]; return np.interp(np.arange(ini, L[-1] - .03, paso), L, np.arange(len(L)))


def tunica(c, T=2048):
    p = pt.tunica(c); x = np.load(SAL + "tunica.npy"); N = normales(x, p["F"]); fo = SAL + "ao_tunica.npy"
    if not os.path.exists(fo): np.save(fo, oclusion(x, N, p["F"]))
    A = np.load(fo); Hc = int(round(T * VC)); Hm = T - Hc; regs = [(Rejilla(p["idx"], True, True, Hc, T), 0, 0)] + [(Rejilla(g, True, False, Hm, T // 2), Hc, k * T // 2) for k, (g, _) in enumerate(p["mangas"])]
    col = np.zeros((T, T, 3)); ao = np.zeros((T, T)); mic = np.zeros((T, T)); ru = np.full((T, T), .74); yy, xx = np.mgrid[0:T, 0:T]
    tw = np.sin(2 * np.pi * (xx + yy) / 3.0) * .5; man = ruido(T, T, 30); fi = ruido(T, T, 1.0); base = np.array([8.5, 8, 9.8]) * (1 + .07 * man + .08 * fi)[..., None]; mic += .5 * tw + .35 * fi; vivo = np.array([150, 22, 24.]); hilos = {}
    for r, y0, x0 in regs: s = np.s_[y0:y0 + r.H, x0:x0 + r.W]; ao[s] = r.tex(A)[..., 0] ** .8
    col = base * (.62 + .38 * ao[..., None])
    r = regs[0][0]; f, co = np.meshgrid(r.fi, r.co, indexing="ij"); co = np.where(co > pt.N / 2, co - pt.N, co); co = np.where(co > pt.N / 2, co - pt.N, co); pxc = T / pt.N; s = np.s_[:Hc, :]
    for k in (-4, 4): d = np.abs(co - k) * pxc; w = np.clip(2.6 - d, 0, 1); col[s] = col[s] * (1 - w[..., None]) + vivo * w[..., None]; mic[s] += 1.6 * np.exp(-(d / 2.2) ** 2)
    d = np.abs(co) * pxc; mic[s] -= 1.0 * np.exp(-((d - 24) / 1.6) ** 2) * (co > 0)                                          # solapa de la abotonadura
    for b in botones(p, x): d = np.hypot((f - b) * Hc / pt.MT * 1.0, co * pxc * .62); w = np.clip(6.6 - d, 0, 1); col[s] = col[s] * (1 - w[..., None]) + vivo * .95 * w[..., None]; ru[s] = np.where(w > .5, .35, ru[s])
    d = np.abs(f - pt.RS) + 9 * (np.minimum(abs(abs(co) - pt.N / 4), 99) > pt.KH / 2); mic[s] -= .8 * np.exp(-(d / .12) ** 2); d = (pt.MT - f) * Hc / pt.MT; mic[s] -= 1.2 * np.exp(-((d - 30) / 1.6) ** 2)      # costura del bajo
    for (r, y0, x0) in regs[1:]:
        s = np.s_[y0:y0 + r.H, x0:x0 + r.W]; f, co = np.meshgrid(r.fi, r.co, indexing="ij"); d = np.abs(f - (pt.MM - 8)) * r.H / pt.MM; w = np.clip(2.6 - d, 0, 1); col[s] = col[s] * (1 - w[..., None]) + vivo * w[..., None]; mic[s] += 1.6 * np.exp(-(d / 2.2) ** 2) - 1.2 * np.exp(-(f / .25) ** 2)
        for k in (2, 4, 6): d = np.hypot((f - (pt.MM - 8 + k - .2)) * r.H / pt.MM, (co - COL_PUNO) * r.W / r.C * .55); w = np.clip(5 - d, 0, 1); col[s] = col[s] * (1 - w[..., None]) + vivo * .95 * w[..., None]
    esc("tunica_col.jpg", rgb8(col)); esc("tunica_col1.jpg", cv2.resize(rgb8(col), (1024, 1024), interpolation=cv2.INTER_AREA)); esc("tunica_col2.jpg", cv2.resize(rgb8(col), (512, 512), interpolation=cv2.INTER_AREA)); esc("tunica_orm.jpg", orm8(ao, ru))
    for k, (paso, t) in enumerate(((2, T), (4, T // 2), (8, T // 4))):
        n = np.zeros((t, t, 3)); hc = int(round(t * VC)); m = cv2.resize(mic.astype(np.float32), (t, t), interpolation=cv2.INTER_AREA)
        for r, y0, x0 in [(Rejilla(p["idx"], True, True, hc, t), 0, 0)] + [(Rejilla(g, True, False, t - hc, t // 2), hc, q * t // 2) for q, (g, _) in enumerate(p["mangas"])]: s = np.s_[y0:y0 + r.H, x0:x0 + r.W]; n[s] = hornear(r, x, p["F"], p["lod"], paso, m[s], .10 if k == 0 else .06)
        esc(f"tunica_nrm{k or ''}.jpg", nrm8(n))


COL_PUNO = 56


def capa(c, T=2048):
    p = pt.capa(c); x = np.load(SAL + "capa.npy"); fo = SAL + "ao_capa.npy"; N = normales(x, p["F"])
    if not os.path.exists(fo): np.save(fo, oclusion(x, N, p["F"], [(np.load(SAL + "tunica.npy"), pt.tunica(c)["F"])]))
    r = Rejilla(p["idx"], False, False, T, T); ao = r.tex(np.load(fo))[..., 0] ** .8; micro, bri, aguas, fino = terciopelo(T)
    col = np.array([116, 4, 11.]) * (.90 + .15 * bri + .10 * aguas + .05 * fino)[..., None] * (.72 + .28 * ao[..., None]); esc("capa_col.jpg", rgb8(col)); esc("capa_col1.jpg", cv2.resize(rgb8(col), (1024, 1024), interpolation=cv2.INTER_AREA)); esc("capa_col2.jpg", cv2.resize(rgb8(col), (512, 512), interpolation=cv2.INTER_AREA)); esc("capa_orm.jpg", orm8(ao, .80 - .34 * bri))
    nivel("capa", p["idx"], False, x, p, micro, .058, T)


def cordon(H=256, W=128, vueltas=1, cabos=3):
    """Cordón torzal: u alrededor, v a lo largo (repite). Color neutro que se tiñe por material."""
    y, x = np.mgrid[0:H, 0:W]; f = (x / W * cabos + y / H * cabos) % 1; h = np.sqrt(np.clip(1 - (2 * f - 1) ** 2, 0, 1)); hi = .5 + .5 * np.sin(2 * np.pi * (x / W * cabos * 7 - y / H * cabos * 4)); g = (.40 + .60 * h) * (.80 + .20 * hi); esc("cordon_col.jpg", np.repeat((g * 255).astype(np.uint8)[..., None], 3, 2)); hh = np.tile(h * 9 + hi * .8, (3, 3)); gx, gy = np.gradient(hh, axis=1)[H:2 * H, W:2 * W], np.gradient(hh, axis=0)[H:2 * H, W:2 * W]; esc("cordon_nrm.jpg", nrm8(u3(np.stack([-gx, gy, np.ones_like(gx) * 1.4], -1))))


def ojo(T=256):
    y, x = np.mgrid[0:T, 0:T]; r = np.hypot(x - T / 2 + .5, y - T / 2 + .5) / (T / 2); c = np.ones((T, T, 3)) * [222, 212, 205]; a = np.arctan2(y - T / 2, x - T / 2); ir = np.array([86, 58, 36.]) * (1 + .22 * np.sin(a * 23) + .15 * np.sin(a * 41 + 1))[..., None]; c = np.where((r < .50)[..., None], ir * (1.25 - .9 * np.clip((r - .36) / .14, 0, 1))[..., None], c); c = np.where((r < .20)[..., None], 6, c); esc("ojo_col.jpg", rgb8(cv2.GaussianBlur(c.astype(np.float32), (0, 0), 1.2)))


if __name__ == "__main__":
    c = cuerpo("hombre"); q = sys.argv[1:] or ["tunica", "capirote", "caido", "caido_largo", "capa", "menudo"]
    for n in q:
        if n == "tunica": tunica(c)
        elif n == "capa": capa(c)
        elif n == "menudo": cordon(); ojo()
        else: capuz("capuz_" + n, n, c)
        print(n, "ok", flush=True)
