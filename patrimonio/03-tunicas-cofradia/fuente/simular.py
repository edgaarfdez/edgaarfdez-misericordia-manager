# Caída de las telas con el simulador XPBD de tela.c. Colisionadores: cuerpo y prendas de debajo, como campo de distancias.
import ctypes, os, subprocess, sys, time
import numpy as np
from scipy.spatial import cKDTree
import patron as pt
from cuerpo import cuerpo
_AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(os.environ.get("TUNICAS_SAL") or os.path.join(_AQUI, "simulado"), "")      # mallas simuladas y cachés
_SO = os.path.join(_AQUI, "__pycache__", "tela.so")
if not os.path.exists(_SO): os.makedirs(os.path.dirname(_SO), exist_ok=True); subprocess.run(["gcc", "-O3", "-march=native", "-ffast-math", "-fopenmp", "-shared", "-fPIC", "-o", _SO, os.path.join(_AQUI, "tela.c"), "-lm"], check=True)
lib = ctypes.CDLL(_SO); fp = np.ctypeslib.ndpointer(np.float32, flags="C"); ip = np.ctypeslib.ndpointer(np.int32, flags="C"); f_, i_ = ctypes.c_float, ctypes.c_int
lib.simula.argtypes = [i_, fp, fp, fp, i_, ip, fp, fp, fp, fp, f_, ip, fp, i_, i_, f_, f_, f_, f_, f_, f_, f_]


def tri(F): return np.array([t for f in F for t in ([tuple(f)] if len(f) == 3 else [(f[0], f[1], f[2]), (f[0], f[2], f[3])])], int)


def muestras(V, T, paso=.0035):
    """Puntos y normales sobre la superficie, con densidad uniforme."""
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; n = np.cross(b - a, c - a); A = np.linalg.norm(n, axis=1); ok = A > 1e-12; a, b, c, n, A, T = a[ok], b[ok], c[ok], n[ok], A[ok], T[ok]
    nv = np.zeros_like(V); [np.add.at(nv, T[:, k], n) for k in range(3)]; nv /= np.linalg.norm(nv, axis=1, keepdims=True) + 1e-12
    r = np.random.default_rng(1); k = r.poisson(A / 2 / paso ** 2) + 1; i = np.repeat(np.arange(len(A)), k); u, v = r.random(len(i)), r.random(len(i)); m = u + v > 1; u[m], v[m] = 1 - u[m], 1 - v[m]; w = 1 - u - v
    P = a[i] * w[:, None] + b[i] * u[:, None] + c[i] * v[:, None]; Q = nv[T[i, 0]] * w[:, None] + nv[T[i, 1]] * u[:, None] + nv[T[i, 2]] * v[:, None]; return P, Q / (np.linalg.norm(Q, axis=1, keepdims=True) + 1e-12)


def campo(mallas, lo, hi, h=.009, banda=None):
    n = np.ceil((np.array(hi) - lo) / h).astype(int) + 1; g = np.stack(np.meshgrid(*[lo[k] + h * np.arange(n[k]) for k in range(3)], indexing="ij"), -1).reshape(-1, 3); D = np.full(len(g), 1.0)
    for V, T, b in mallas:
        P, Q = muestras(V, T); d, j = cKDTree(P).query(g, distance_upper_bound=.30, workers=2); m = np.isfinite(d); s = np.zeros(len(g)); s[m] = np.einsum("ij,ij->i", g[m] - P[j[m]], Q[j[m]])
        e = np.where(m, np.sign(s) * d, 1.0)
        if b is not None: e = np.where(m & (d < b), e, 1.0)
        D = np.minimum(D, e)
    return np.array(lo, np.float32), h, n.astype(np.int32), D.astype(np.float32)


def restricciones(F, X, K=(1e-9, 4e-7, 3e-6), extra=None):
    """Aristas (estirado), diagonales (cizalla) y saltos de dos (flexión)."""
    E, Dg, op = {}, [], {}
    for f in F:
        f = [int(i) for i in f]; q = len(f)
        for a in range(q):
            e = tuple(sorted((f[a], f[(a + 1) % q]))); E[e] = 1; op.setdefault(e, []).append((f[(a - 1) % q], f[a], f[(a + 1) % q], f[(a + 2) % q]))
        if q == 4: Dg += [(f[0], f[2]), (f[1], f[3])]
    B = set()
    for e, l in op.items():
        if len(l) == 2:
            for a in range(2):
                i = e[a]; u = [o[0] if o[1] == i else o[3] for o in l]; B.add(tuple(sorted(u)))
    E, Dg, B = np.array(list(E)), np.array(Dg), np.array([b for b in B if b[0] != b[1]]); r = np.random.default_rng(0); r.shuffle(E); r.shuffle(Dg); r.shuffle(B)
    C = np.vstack([B, Dg, E]); L = np.linalg.norm(X[C[:, 0]] - X[C[:, 1]], axis=1); k = np.concatenate([np.full(len(B), K[2]), np.full(len(Dg), K[1]), np.full(len(E), K[0])])
    kc = np.concatenate([np.ones(len(B)), np.ones(len(Dg)), np.full(len(E), 60.)]); return C.astype(np.int32), L.astype(np.float32), k.astype(np.float32), kc.astype(np.float32)


def corre(x, xr, w, R, cam, pasos=150, sub=16, dt=1 / 60, grav=9.8, amort=2.0, gros=.005, mu=.5, rs=.0095, suelo=.02):
    x = np.ascontiguousarray(x, np.float32).copy(); C, L, K, kc = R
    lib.simula(len(x), x, np.ascontiguousarray(w, np.float32), np.ascontiguousarray(xr, np.float32), len(C), C, L, K, kc, cam[0], cam[1], cam[2], cam[3], pasos, sub, dt, grav, amort, gros, mu, rs, suelo); return x.astype(float)


def caja(V, m=.06): return V.min(0) - m, V.max(0) + m
