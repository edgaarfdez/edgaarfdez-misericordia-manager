"""Talla en relieve: cada hoja, voluta o flor es una superficie en mm que se proyecta a un mapa de alturas.
Ejes de cada pieza: x derecha, z arriba, altura h hacia el espectador. Escala de los mapas: PX píxeles por mm."""
import ctypes, os, subprocess, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SO = "/tmp/rast.so"
if not os.path.exists(SO): subprocess.run(["gcc", "-O3", "-march=native", "-shared", "-fPIC", "-o", SO, os.path.join(AQUI, "rast.c"), "-lm"], check=True)
_r = ctypes.CDLL(SO).rast; PX = 5.0; A = np.array

def cr(P, n):
    """Catmull-Rom remuestreada a n puntos equidistantes."""
    P = np.asarray(P, float)
    if len(P) == 2: return P[0] + (P[1] - P[0]) * np.linspace(0, 1, n)[:, None]
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(Q) - 2):
        t = np.linspace(0, 1, 16, endpoint=False)[:, None]; a, b, c, d = Q[i - 1:i + 3]
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (-a + 3 * b - 3 * c + d) * t ** 3))
    o = np.vstack(o + [P[-1:]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]; u = np.linspace(0, s[-1], n)
    return np.stack([np.interp(u, s, o[:, k]) for k in range(2)], 1)

def espiral(c, r, vueltas, a0, sentido=1, r1=.12, n=60):
    t = np.linspace(0, 1, n); a = np.radians(a0) + sentido * 2 * np.pi * vueltas * t; R = r * (1 - (1 - r1) * t ** .8)
    return np.stack([c[0] + R * np.cos(a), c[1] + R * np.sin(a)], 1)

class Pieza:
    def __init__(s, x0, x1, z0, z1):
        s.x0, s.x1, s.z0, s.z1 = x0, x1, z0, z1; s.W, s.H = int(round((x1 - x0) * PX)), int(round((z1 - z0) * PX)); s.b = np.full((s.H, s.W), -999., np.float32); s.v, s.t, s.k = [], [], 0; s.mir = None; s.ex = 1.; s.campo = np.full((s.H, s.W), -999., np.float32)
        s.X, s.Z = np.meshgrid(x0 + (np.arange(s.W) + .5) / PX, z1 - (np.arange(s.H) + .5) / PX)
    def malla(s, G, H):
        """G: rejilla (n,m,2) en mm; H: alturas."""
        n, m = H.shape
        for q in ([1] if s.mir is None else [1, -1]):
            g = G.copy(); g[..., 0] *= s.ex
            if q < 0: g[..., 0] = 2 * s.mir - g[..., 0]
            s.v.append(np.stack([(g[..., 0] - s.x0) * PX - .5, (s.z1 - g[..., 1]) * PX - .5, H], -1).reshape(-1, 3)); i = np.arange(n * m).reshape(n, m); a, b, c, d = i[:-1, :-1].ravel(), i[1:, :-1].ravel(), i[1:, 1:].ravel(), i[:-1, 1:].ravel()
            s.t.append(np.vstack([np.stack([a, b, c], 1), np.stack([a, c, d], 1)]) + s.k); s.k += n * m
    def vuelca(s):
        if s.v: v = np.ascontiguousarray(np.vstack(s.v), np.float32); t = np.ascontiguousarray(np.vstack(s.t), np.int32); _r(v.ctypes.data_as(ctypes.c_void_p), t.ctypes.data_as(ctypes.c_void_p), len(t), s.b.ctypes.data_as(ctypes.c_void_p), s.W, s.H)
        s.v, s.t, s.k = [], [], 0; return s.b
    def fondo(s, h, mask=None): s.vuelca(); h = np.broadcast_to(np.asarray(h, np.float32), s.b.shape); s.b = np.where((h > s.b) & (True if mask is None else mask), h, s.b).astype(np.float32)
    # --- gestos de cincel
    def trazo(s, P, w, H, base=0., ac=0, forma="pluma", g=.35, bt=0., n=None, plano=.5, h1=None):
        """Trazo con anchura w (mm) y relieve H. ac: acanaladuras; bt: elevación hacia la punta; h1: relieve final."""
        P = np.asarray(P, float); L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); n = n or int(np.clip(L / 1.2, 14, 160)); P = cr(P, n); t = np.linspace(0, 1, n)
        T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; N = np.stack([-T[:, 1], T[:, 0]], 1); m = 13 + 6 * ac; q = np.sin(np.linspace(-1, 1, m) * np.pi / 2)
        wp = {"pluma": np.minimum(1, .42 + 1.9 * t) * np.sqrt(np.clip(1 - t ** 3.2, 0, 1)), "tubo": np.ones(n), "hoja": np.sin(np.pi * np.clip(t, 0, 1) ** .75) ** .8, "punta": (1 - t) ** .75 * np.minimum(1, .5 + 4 * t), "voluta": 1 - .72 * t, "crece": .3 + .7 * t, "llama": np.minimum(1, .30 + 1.15 * t) * np.clip(1 - np.clip((t - .55) / .45, 0, 1) ** 2.1, .0, 1) ** .75, "lanza": np.minimum(1, (t / .22) ** .6) * (1 - t) ** .62, "cinta": np.minimum(1, .72 + t) * (1 - .45 * t ** 2)}[forma]
        G = P[:, None] + N[:, None] * (q[None, :, None] * (w / 2 * np.maximum(wp, .02))[:, None, None]); dom = np.clip(1 - np.abs(q) ** 2.4, 0, 1) ** plano
        r = 1 - g * (.5 - .5 * np.cos(np.pi * (ac + 1) * (q + 1))) * (np.abs(q) < .97) if ac else 1.; e = np.minimum(1, .35 + 2.2 * t) if forma != "tubo" else 1.
        hh = H if h1 is None else H + (h1 - H) * t; Z = base + bt * (t ** 1.6)[:, None] + (hh * e * np.ones(n))[:, None] * dom[None] * r; s.malla(G, Z.astype(float))
    def bola(s, c, r, H, base=0., rz=None, a=0., ac=0, g=.3, n=9, m=22):
        rz = rz or r; n, m = (26, 72) if r > 30 else (n, m); u = np.sin(np.linspace(0, 1, n) * np.pi / 2); th = np.linspace(0, 2 * np.pi, m); x, z = u[:, None] * r * np.cos(th), u[:, None] * rz * np.sin(th); ca, sa = np.cos(np.radians(a)), np.sin(np.radians(a))
        Z = base + H * np.sqrt(np.clip(1 - u ** 2, 0, 1))[:, None] * (1 - (g * (.5 - .5 * np.cos(ac * th)) if ac else 0) * np.ones(m)); s.malla(np.stack([c[0] + x * ca - z * sa, c[1] + x * sa + z * ca], -1), Z * np.ones((n, m)))
    def perlas(s, P, r, H, base=0., paso=None, cerrada=False):
        P = np.asarray(P, float); L = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); k = max(2, int(L / (paso or 2.15 * r)))
        for c in cr(P, k + 1)[: k if cerrada else k + 1]: s.bola(c, r, H, base, n=5, m=12)
    def flor(s, c, r, H, base=0., pet=9, rot=0, dob=True):
        for j, (rr, hh) in enumerate([(1, .62), (.66, .85)] if dob else [(1, .75)]):
            for i in range(pet):
                a = rot + 360 * (i + .5 * j) / pet; q = np.radians(a); s.bola((c[0] + np.cos(q) * r * rr * .60, c[1] + np.sin(q) * r * rr * .60), r * rr * .42, H * hh, base, r * rr * .42 * min(1, 5.2 / pet), a, n=6, m=14)
        s.bola(c, r * .26, H * 1.15, base, ac=8, g=.18)
    def voluta(s, c, r, w, H, base=0., vueltas=1.5, a0=0, sen=1, ac=1, ojo=True, cola=None):
        P = espiral(c, r, vueltas, a0, sen, .16)
        if cola is not None: P = np.vstack([cr(np.vstack([cola, P[:2]]), 40)[:-2], P])
        s.trazo(P, w * 1.45, H, base, max(ac, 1), "voluta", .42, n=min(170, 60 + len(P)), plano=.6); 
        if ojo: s.bola(c, max(r * .24, 1.5), H * 1.25, base)
    def acanto(s, P, W, H, n=6, base=0., abre=.6, ac=2, punta=True, lado=0, giro=.9, bt=0., nervio=True, perf=None):
        """Hoja de acanto: frondas anchas que corren pegadas al nervio, se solapan y se abren en llama hacia la punta."""
        P = cr(P, 120); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([-T[:, 1], T[:, 0]], 1); W = W * 1.45; n = n + 2; dl = .36 + .30 / n
        f = perf or (lambda t: .30 + .85 * np.sin(np.pi * min(1, t + .10) ** .78) ** .9 * (1 - .35 * t))
        for i in range(n)[::-1]:
            t0 = .0 + .72 * i / (n - 1); u = np.array([0, .2, .42, .64, .84, 1.]); tt = np.clip(t0 + dl * u * (1 - .10 * u), 0, .995); k = (tt * 119).astype(int); w = W * .5 * f(min(.98, t0 + dl * .6))
            for e in ([1, -1] if lado == 0 else [lado]):
                C = P[k] + N[k] * e * (w * (.10 + .90 * u ** 1.55))[:, None]; C[-1] -= T[k[-1]] * w * .20; s.trazo(C, w * .74, H * (.80 + .15 * (1 - t0)), base + bt * t0 + H * .24 * (1 - t0), ac, "llama", .46, bt=H * .16, plano=.62)
        if punta: s.trazo(P[int(.60 * 119):], W * .34, H * .9, base + bt + H * .05, ac, "llama", .42)
        if nervio: s.trazo(P[: int(.93 * 119)], W * .085, H * .42, base + H * .82 + bt * .5, 1, "punta", .5)
    def palmeta(s, c, R, H, base=0., n=7, a0=90, arco=150, ac=1, w=.30):
        w *= 1.25
        for i in range(n):
            u = (i - (n - 1) / 2) / ((n - 1) / 2); a = np.radians(a0 - u * arco / 2); l = R * (1 - .22 * abs(u) ** 1.5); d = A([np.cos(a), np.sin(a)]); N = A([d[1], -d[0]]) * np.sign(u); s.trazo([c, c + d * l * .6 + N * l * .02, c + d * l * .96 + N * l * .10 * abs(u)], R * w, H * (1 - .12 * abs(u)), base, ac, "pluma", .35, bt=H * .15)
