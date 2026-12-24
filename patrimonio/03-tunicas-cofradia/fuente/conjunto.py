# Conjunto modular: une cuerpo, prendas y complementos en una lista de piezas con UV, material y pesos, por talla y por LOD.
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
import patron as pt
from cuerpo import cuerpo, DEDOS
from simular import SAL
from texturas import normales, botones, COL_PUNO, VC, u3
suave = pt.suave
NF, NCAPA = 8, 5
LADO = ("l", "r")
CAPUCES = {"capirote": .56, "caido": .56, "caido_largo": .92}


# ---------- esqueleto ----------
def esqueleto(c, pr):
    """Nombre -> (cabeza, cola, padre). Parte del esqueleto de MakeHuman «game_engine» con los dedos agrupados y huesos de tela."""
    h = c["huesos"]; S = c["alt"] / 1.76; B = {}
    for n in ("Root", "pelvis", "spine_01", "spine_02", "spine_03", "neck_01", "head"): B[n] = h[n]
    B["Root"] = (np.zeros(3), np.array([0, -.15, 0]), None)
    for l in LADO:
        for n in ("clavicle", "upperarm", "lowerarm", "hand", "thigh", "calf", "foot", "ball"): B[f"{n}_{l}"] = h[f"{n}_{l}"]
        a = np.mean([h[f"{d}_01_{l}"][0] for d in DEDOS], 0); b = np.mean([h[f"{d}_02_{l}"][0] for d in DEDOS], 0); e = np.mean([h[f"{d}_03_{l}"][1] for d in DEDOS], 0)
        B[f"dedos_01_{l}"] = (a, b, f"hand_{l}"); B[f"dedos_02_{l}"] = (b, e, f"dedos_01_{l}"); B[f"pulgar_{l}"] = (h[f"thumb_01_{l}"][0], h[f"thumb_03_{l}"][1], f"hand_{l}")
    x, I = pr["tunica"][1], pr["tunica"][0]["idx"]; rw = pr["tunica"][0]["rw"]; f1, f2 = rw + 4, rw + (pt.MT - rw) // 2
    for k in range(NF): j = k * pt.N // NF; B[f"falda_{k}_a"] = (x[I[f1, j]], x[I[f2, j]], "pelvis"); B[f"falda_{k}_b"] = (x[I[f2, j]], x[I[pt.MT, j]], f"falda_{k}_a")
    q, J = pr["capirote"][1], pr["capirote"][0]["idx"]; B["capuz_cono"] = (q[J[pt.FCONO]].mean(0), q[J[0]].mean(0), "head")
    for t in ("caido", "caido_largo"):
        q, J = pr[t][1], pr[t][0]["idx"]; m = [q[J[r]].mean(0) for r in (30, 20, 10, 0)]; s = "rabo" if t == "caido" else "rabolargo"
        for k, n in enumerate("abc"): B[f"{s}_{n}"] = (m[k], m[k + 1], "head" if k == 0 else f"{s}_{'abc'[k - 1]}")
    q, J = pr["capa"][1], pr["capa"][0]["idx"]
    for k in range(NCAPA): j = round(k * pt.NC / (NCAPA - 1)); B[f"capa_{k}_a"] = (q[J[36, j]], q[J[74, j]], "spine_03"); B[f"capa_{k}_b"] = (q[J[74, j]], q[J[pt.MC, j]], f"capa_{k}_a")
    fa = caida_cingulo(pr, 0)[0]
    for k, n in enumerate("abc"): B[f"cingulo_{n}"] = (fa[[0, 8, 16][k]], fa[[8, 16, 24][k]], "pelvis" if k == 0 else f"cingulo_{'abc'[k - 1]}")
    B["objeto"] = (np.array([0, -.30 * S, .62 * c["alt"]]), np.array([0, -.30 * S, .62 * c["alt"] + .2]), "spine_03")
    B["llama"] = (B["objeto"][0] + [0, 0, .78], B["objeto"][0] + [0, 0, .86], "objeto")
    return {n: (np.asarray(a, float), np.asarray(b, float), p) for n, (a, b, p) in B.items()}


# ---------- pesos ----------
class Pesos:
    def __init__(s, B): s.n = list(B); s.i = {n: k for k, n in enumerate(s.n)}
    def uno(s, n, hueso): W = np.zeros((n, len(s.n))); W[:, s.i[hueso]] = 1; return W


def reduce(c, P):
    W = np.zeros((len(c["V"]), len(P.n)))
    for n, w in c["W"].items():
        l = n[-1]; b = n.split("_")[0]
        if b in DEDOS: n = f"dedos_0{1 if '_01_' in n else 2}_{l}"
        elif b == "thumb": n = f"pulgar_{l}"
        W[:, P.i[n]] += w
    return W / W.sum(1, keepdims=True)


def traslada(A, WA, V, k=12):
    d, i = cKDTree(A).query(V, k=k); w = np.exp(-(d / (d[:, :1] + .008)) ** 2); w /= w.sum(1, keepdims=True); return np.einsum("ij,ijk->ik", w, WA[i])


def laplace(n, F):
    E = np.array([(f[k], f[(k + 1) % len(f)]) for f in F for k in range(len(f))]); A = coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr(); A.data[:] = 1; g = np.asarray(A.sum(1)).ravel(); return diags(1 / np.maximum(g, 1)) @ A, g > 0


def alisa(M, X, it):
    A, u = M
    for _ in range(it): Y = A @ X; X = np.where(u[:, None], .5 * X + .5 * Y, X)
    return X


def pesos_tunica(c, P, p, x):
    WB = reduce(c, P); Vb = c["V"]; bra = [P.i[f"{n}_{l}"] for l in LADO for n in ("lowerarm", "hand", "dedos_01", "dedos_02", "pulgar")]; ua = [P.i[f"upperarm_{l}"] for l in LADO]; pier = [P.i[f"{n}_{l}"] for l in LADO for n in ("thigh", "calf", "foot", "ball")]
    N0 = p["idx"].size; W = np.zeros((len(x), len(P.n))); tor = (WB[:, bra + ua].sum(1) < .35) & (WB[:, pier].sum(1) < .3); W[:N0] = traslada(Vb[tor], WB[tor], x[:N0]); k = N0
    for (g, sg), l in zip(p["mangas"], LADO):
        ids = g[1:].ravel(); m = WB[:, [P.i[f"{n}_{l}"] for n in ("upperarm", "lowerarm", "hand", "dedos_01", "dedos_02", "pulgar")]].sum(1) > .55; q = traslada(Vb[m], WB[m], x[ids]); h = [P.i[f"{n}_{l}"] for n in ("dedos_01", "dedos_02", "pulgar")]; q[:, P.i[f"hand_{l}"]] += q[:, h].sum(1); q[:, h] = 0; m2 = q[:, P.i[f"hand_{l}"]] * .75; q[:, P.i[f"lowerarm_{l}"]] += m2; q[:, P.i[f"hand_{l}"]] -= m2; W[ids] = q
    W = alisa(laplace(len(x), p["F"]), W, 90); rw = p["rw"]; ff, cc = np.meshgrid(np.arange(pt.MT + 1), np.arange(pt.N), indexing="ij"); W[:N0] = falda(P, W[:N0], ff.ravel(), cc.ravel(), rw); return W / W.sum(1, keepdims=True)


def falda(P, W, f, c, rw):
    t = (f - rw) / (pt.MT - rw); q = suave(t / .10)[:, None]; W = W.copy(); pel = np.zeros_like(W); a = suave((t - .02) / .30); b = suave((t - .40) / .24); k = c / (pt.N / NF); k0 = np.floor(k).astype(int); u = k - k0; r = np.arange(len(f)); pel[:, P.i["pelvis"]] = 1 - a
    for s, w in ((0, 1 - u), (1, u)): K = (k0 + s) % NF; ia = np.array([P.i[f"falda_{z}_a"] for z in range(NF)])[K]; ib = np.array([P.i[f"falda_{z}_b"] for z in range(NF)])[K]; pel[r, ia] += w * a * (1 - b); pel[r, ib] += w * a * b
    return W * (1 - q) + pel * q


def pesos_capuz(c, P, p, x, tipo, tx, tW):
    f, _ = np.divmod(np.arange(len(x)), pt.N); H = P.uno(len(x), "head"); q = traslada(tx, tW, x); men = p["oj"][2] - .10 * p["ch"]; t = suave((men - x[:, 2]) / .13)[:, None]; W = H * (1 - t) + q * t
    ln = [P.i[f"{n}_{l}"] for l in LADO for n in ("lowerarm", "hand")]; up = [P.i[f"upperarm_{l}"] for l in LADO]; W[:, up] += W[:, ln][:, ::2] + W[:, ln][:, 1::2]; W[:, ln] = 0
    m = W[:, up] * .45; W[:, up] -= m; W[:, [P.i[f"clavicle_{l}"] for l in LADO]] += m; W = alisa(laplace(len(x), p["F"]), W, 14)
    if tipo == "capirote": a = suave((pt.FCONO + 2 - f) / 10)[:, None]; W = W * (1 - a) + P.uno(len(x), "capuz_cono") * a
    else:
        s = "rabo" if tipo == "caido" else "rabolargo"; k = np.clip((34 - f) / 10, 0, 3); a = suave(k)[:, None]; R = np.zeros_like(W)
        for z, n in enumerate("abc"): R[:, P.i[f"{s}_{n}"]] = np.clip(1 - np.abs(k - z - 1), 0, 1) if z < 2 else np.clip(k - 2, 0, 1)
        R[:, P.i[f"{s}_a"]] = np.where(k < 1, 1, R[:, P.i[f"{s}_a"]]); R /= R.sum(1, keepdims=True); W = W * (1 - a) + R * a
    return W / W.sum(1, keepdims=True)


def pesos_capa(P, p, x, tx, tW):
    f, c = np.divmod(np.arange(len(x)), pt.NC + 1); W = traslada(tx, tW, x); mal = [i for n, i in P.i.items() if n.startswith(("falda", "lowerarm", "hand"))]; e = W[:, mal].sum(1); W[:, mal] = 0; W[:, P.i["spine_03"]] += e; W = alisa(laplace(len(x), p["F"]), W, 14)
    t = f / pt.MC; a = suave((f - 26) / 22)[:, None]; b = suave((f - 62) / 24); k = c / (pt.NC / (NCAPA - 1)); k0 = np.minimum(np.floor(k).astype(int), NCAPA - 2); u = k - k0; R = np.zeros_like(W); r = np.arange(len(f))
    for s, w in ((0, 1 - u), (1, u)): K = k0 + s; R[r, np.array([P.i[f"capa_{z}_a"] for z in range(NCAPA)])[K]] += w * (1 - b); R[r, np.array([P.i[f"capa_{z}_b"] for z in range(NCAPA)])[K]] += w * b
    W = W * (1 - a) + R * a; return W / W.sum(1, keepdims=True)


# ---------- tallas ----------
def prendas(c, ref=None):
    """Prendas maestras ajustadas a la talla: el desplazamiento cuerpo de referencia -> cuerpo de la talla se extiende a la tela."""
    ref = ref or cuerpo("hombre"); P0 = {"tunica": pt.tunica(ref), "capa": pt.capa(ref), **{k: pt.capuz(ref, k != "capirote", l) for k, l in CAPUCES.items()}}; X = {k: np.load(SAL + k + ".npy") for k in P0}
    if c["talla"] == "hombre": return {k: (P0[k], X[k]) for k in P0}
    A, D = ref["V"], c["V"] - ref["V"]; Wb = ref["W"]; bra = sum(Wb[n] for n in Wb if n.split("_")[0] in ("lowerarm", "hand", "thumb") + DEDOS); ua = sum(Wb[n] for n in Wb if n.startswith("upperarm")); cab = Wb["head"] > .9
    def mueve(x, m, F, it, k=60, r=.05):
        d, i = cKDTree(A[m]).query(x, k=k); w = np.exp(-((d - d[:, :1]) / r) ** 2) + 1e-6; w /= w.sum(1, keepdims=True); return alisa(laplace(len(x), F), np.einsum("ij,ijk->ik", w, D[m][i]), it)
    M = np.linalg.lstsq(np.c_[A[cab], np.ones(cab.sum())], c["V"][cab], rcond=None)[0]; M[:3] = np.diag(np.diag(M[:3])); M[3] = c["V"][cab].mean(0) - A[cab].mean(0) @ M[:3]; out = {}
    for k, x in X.items():
        p = P0[k]
        if k == "tunica":
            N0 = p["idx"].size; d = np.zeros_like(x); d[:N0] = mueve(x, (bra + ua) < .3, p["F"], 0)[:N0]
            for (g, sg), l in zip(p["mangas"], LADO): s = sum(Wb[n] for n in Wb if n.endswith("_" + l) and n.split("_")[0] in ("upperarm", "lowerarm", "hand")); d[g[1:].ravel()] = mueve(x, s > .5, p["F"], 0)[g[1:].ravel()]
            y = x + alisa(laplace(len(x), p["F"]), d, 60)
        else:
            y = x + mueve(x, bra < .3, p["F"], 60)
            if k != "capa": f = np.arange(len(x)) // pt.N; a = suave((pt.FCONO + 14 - f) / 14)[:, None]; aff = x @ M[:3] + M[3]; y = y * (1 - a) + aff * a
        out[k] = (p, y)
    # cinta métrica del bajo: siempre a 9-10 cm del suelo, en proporción
    return out


# ---------- piezas ----------
def tubo(C, r, n, U0=0., rep=1., cerrado=False, N0=None, r2=None):
    """Tubo a lo largo de la curva C. Devuelve V, F, UV por esquina (u alrededor, v a lo largo en metros/rep)."""
    C = np.asarray(C, float); m = len(C); T = np.gradient(C, axis=0) if not cerrado else np.roll(C, -1, 0) - np.roll(C, 1, 0); T = u3(T); r = np.broadcast_to(r, m)
    if N0 is None:
        a = np.array([0, 0, 1.]) if abs(T[0][2]) < .9 else np.array([0, 1., 0]); N0 = np.zeros((m, 3)); q = a
        for i in range(m): q = q - T[i] * (q @ T[i]); q /= np.linalg.norm(q); N0[i] = q
    N0 = u3(N0 - T * (N0 * T).sum(1, keepdims=True)); B = np.cross(T, N0); th = 2 * np.pi * np.arange(n) / n; V = (C[:, None] + r[:, None, None] * (np.cos(th)[None, :, None] * N0[:, None] + np.sin(th)[None, :, None] * B[:, None])).reshape(-1, 3)
    L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(np.vstack([C, C[:1]]) if cerrado else C, axis=0), axis=1))] / rep; F, U = [], []
    for i in range(m if cerrado else m - 1):
        for j in range(n): a, b = i, (i + 1) % m; F.append((a * n + j, a * n + (j + 1) % n, b * n + (j + 1) % n, b * n + j)); U.append(((j / n, L[i]), ((j + 1) / n, L[i]), ((j + 1) / n, L[i + 1]), (j / n, L[i + 1])))
    if not cerrado:
        for e, s in ((0, -1), (m - 1, 1)): ids = [e * n + j for j in range(n)]; F.append(tuple(ids[::s])); U.append(tuple((.5, L[min(e, len(L) - 1)]) for _ in ids))
    return V, F, U


def une(L):
    V, F, U, W, k = [], [], [], [], 0
    for v, f, u, w in L: V.append(v); F += [tuple(int(i) + k for i in q) for q in f]; U += list(u); W.append(w); k += len(v)
    return np.vstack(V), F, U, np.vstack(W)


def uv_rejilla(F, pos, C=None):
    """UV por esquina: pos(i) -> (u, v); si la cara cruza la costura se desenvuelve."""
    out = []
    for f in F:
        q = [list(pos(i)) for i in f]; u = [a[0] for a in q]
        if C and max(u) - min(u) > C / 2: q = [[a[0] + C if a[0] < max(u) - C / 2 else a[0], a[1]] for a in q]
        out.append(tuple(map(tuple, q)))
    return out


def uv_tunica(p):
    N0 = p["idx"].size; R = {}
    for k, (g, _) in enumerate(p["mangas"]):
        for i in range(g.shape[0]):
            for j in range(g.shape[1]): R.setdefault((k, int(g[i, j])), (i, j))
    man = {int(v): k for k, (g, _) in enumerate(p["mangas"]) for v in g[1:].ravel()}
    def uv(F):
        out = []
        for f in F:
            k = next((man[int(i)] for i in f if int(i) in man), None)
            if k is None: q = [(((int(i) % pt.N + pt.N // 2) % pt.N) / pt.N, int(i) // pt.N / pt.MT * VC) for i in f]; w = 1.; o = 0.
            else: q = [(R[(k, int(i))][1] / pt.NM, VC + R[(k, int(i))][0] / pt.MM * (1 - VC)) for i in f]; w = .5; o = k * .5
            if max(a[0] for a in q) - min(a[0] for a in q) > .5: q = [(a[0] + 1 if a[0] < .5 else a[0], a[1]) for a in q]
            if k is not None: q = [(min(a[0], 1.) * w + o, a[1]) for a in q]
            out.append(tuple(q))
        return out
    return uv


def usados(V, F, W):
    u = np.unique(np.concatenate([np.array(f) for f in F])); r = -np.ones(len(V), int); r[u] = np.arange(len(u)); return V[u], [tuple(int(r[i]) for i in f) for f in F], W[u], u


class Superficie:
    """Consulta continua (fila, columna) de un paño: posición, normal y pesos."""
    def __init__(s, idx, x, N, W, cer): s.i, s.x, s.N, s.W, s.c = idx, x, N, W, cer
    def __call__(s, f, c, q="x"):
        A = {"x": s.x, "n": s.N, "w": s.W}[q]; R, C = s.i.shape; f = np.clip(np.asarray(f, float), 0, R - 1.0001); c = np.asarray(c, float); f0 = f.astype(int); c0 = np.floor(c).astype(int); a, b = (f - f0)[..., None], (c - c0)[..., None]
        g = lambda i, j: A[s.i[i, j % C if s.c else np.clip(j, 0, C - 1)]]; return (g(f0, c0) * (1 - b) + g(f0, c0 + 1) * b) * (1 - a) + (g(f0 + 1, c0) * (1 - b) + g(f0 + 1, c0 + 1) * b) * a


def caida_cingulo(pr, k, dr=.013, n=25):
    """Curva de uno de los dos cabos del cíngulo, posada sobre la falda por el costado derecho."""
    p, x = pr["tunica"]; N = normales(x, p["F"]); s = Superficie(p["idx"], x, N, x, True); rw = p["rw"]; f = rw + np.linspace(0, [.72, .60][k], n) * (pt.MT - rw); col = np.full(n, pt.N - 15.5 - 3.4 * k)
    q = s(f, col); m = s(f, col, "n"); m[:, 2] *= .2; C = q + u3(m) * dr
    for _ in range(12): C[1:-1] = .5 * C[1:-1] + .25 * (C[:-2] + C[2:])
    d = ((C - q) * u3(m)).sum(1); C += u3(m) * np.maximum(dr - d, 0)[:, None]; return C, f, col


def parche(sup, f0, c0, ancho, alto, nx, ny, sep, baja=0.):
    """Pieza plana (escudo, medalla) asentada sobre un paño; ancho y alto en metros; (f0, c0) = centro de su borde superior."""
    f = np.linspace(f0, min(f0 + 60, sup.i.shape[0] - 1), 400); C = sup(f, np.full(400, c0)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; ff = np.interp(np.linspace(0, alto, ny + 1), L, f); Q = np.zeros((ny + 1, nx + 1, 2))
    for i, a in enumerate(ff): cc = np.linspace(-30, 30, 241); D = sup(np.full(241, a), c0 + cc); l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(D, axis=0), axis=1))]; l -= l[120]; Q[i, :, 1] = c0 + np.interp(np.linspace(-ancho / 2, ancho / 2, nx + 1), l, cc); Q[i, :, 0] = a
    P, N, W = sup(Q[..., 0], Q[..., 1]), u3(sup(Q[..., 0], Q[..., 1], "n")), sup(Q[..., 0], Q[..., 1], "w"); u, v = np.meshgrid(np.linspace(-1, 1, nx + 1), np.linspace(-1, 1, ny + 1)); X = np.stack([u * 0 + 1, u, v, u * u, u * v, v * v, v * v * v], -1).reshape(-1, 7); G = (X @ np.linalg.lstsq(X, P.reshape(-1, 3), rcond=None)[0]).reshape(P.shape); n0 = u3(N.mean((0, 1))); G = G + n0 * (max(0, ((P - G) @ n0).max()) + sep)
    idx = np.arange((nx + 1) * (ny + 1)).reshape(ny + 1, nx + 1); F = [(idx[i, j], idx[i + 1, j], idx[i + 1, j + 1], idx[i, j + 1]) for i in range(ny) for j in range(nx)]; U = [tuple(((k % (nx + 1)) / nx, (k // (nx + 1)) / ny) for k in g) for g in F]; return G.reshape(-1, 3), F, U, W.reshape(-1, W.shape[-1])


def zapato(c, l, P, lod):
    """Zapato negro de cordones, genérico: en las fotos solo se aprecia calzado negro liso."""
    h = c["huesos"]; V = c["V"]; w = c["W"][f"foot_{l}"] + c["W"][f"ball_{l}"] > .6; p = V[w]; a = h[f"foot_{l}"][0]; d = h[f"ball_{l}"][1] - a; d[2] = 0; d /= np.linalg.norm(d); s = np.cross([0, 0, 1.], d); o = np.array([a[0], a[1], 0]); u = (p - o) @ d; x = (p - o) @ s; u0, u1 = u.min() - .010, u.max() + .016; nu, nt = {0: (20, 16), 1: (10, 10), 2: (6, 6)}[lod]
    R = []; Lg = u1 - u0; an = np.ptp(x[u > np.quantile(u, .6)]) * .5 + .006; tt = np.linspace(0, 1, nu)
    for t in tt:
        z = u0 + Lg * t; e = np.interp(t, [0, .04, .12, .30, .50, .70, .84, .94, 1], [.35, .62, .76, .74, .84, 1.0, .92, .62, .30]) * an; al = np.interp(t, [0, .05, .20, .34, .50, .68, .85, .95, 1], [.055, .078, .092, .098, .078, .056, .046, .038, .026]) * c["alt"] / 1.76 * 1.02; cx = np.interp(t, [0, .5, .8, 1], [0, .004, .002, -.004]) + np.interp(z, [u0, u1], [np.median(x[u < u0 + .06]), np.median(x[u > u1 - .10])]); th = np.linspace(0, 2 * np.pi, nt, endpoint=False); cs, sn = np.cos(th), np.sin(th); X = cx + e * np.sign(cs) * abs(cs) ** .7; Z = np.where(sn > 0, .016 + (al - .016) * np.clip(sn, 0, 1) ** .8, .016 * (1 + sn) * 0 + np.where(sn < -.5, 0, .010)); R.append(o + d * z + np.outer(X, s) + np.outer(Z, [0, 0, 1.]))
    R = np.array(R); F = [(i * nt + j, (i + 1) * nt + j, (i + 1) * nt + (j + 1) % nt, i * nt + (j + 1) % nt) for i in range(nu - 1) for j in range(nt)] + [tuple(range(nt)), tuple((nu - 1) * nt + j for j in range(nt))[::-1]]; V2 = R.reshape(-1, 3); W = np.zeros((len(V2), len(P.n))); t = np.repeat(tt, nt); b = suave((t - .58) / .16); W[:, P.i[f"foot_{l}"]] = 1 - b; W[:, P.i[f"ball_{l}"]] = b
    # caña del pantalón
    k, m = h[f"calf_{l}"][0], {0: (8, 14), 1: (4, 8), 2: (3, 6)}[lod]; pt_ = []
    for q in np.linspace(0, 1, m[0]): z = k * (1 - q) + (a + [0, .004, -.010]) * q; r = np.interp(q, [0, .4, 1], [.060, .062, .057]) * (c["alt"] / 1.76) ** .8; th = np.arange(m[1]) * 2 * np.pi / m[1]; pt_.append(z + np.stack([np.cos(th) * r, np.sin(th) * r * 1.12, th * 0 + (.006 * np.cos(th * 2) if q == 1 else 0)], 1))
    Vp = np.vstack(pt_); Fp = [(i * m[1] + j, (i + 1) * m[1] + j, (i + 1) * m[1] + (j + 1) % m[1], i * m[1] + (j + 1) % m[1]) for i in range(m[0] - 1) for j in range(m[1])]; Fp = [f[::-1] for f in Fp]; Wp = P.uno(len(Vp), f"calf_{l}"); return (V2, orienta(V2, F), W), (Vp, orienta(Vp, Fp), Wp)


def orienta(V, F):
    c = V.mean(0); s = 0
    for f in F: a, b, d = V[f[0]], V[f[1]], V[f[2]]; s += np.cross(b - a, d - a) @ (a - c)
    return F if s > 0 else [f[::-1] for f in F]


def simplifica(V, F, W, obj):
    if obj >= sum(len(f) - 2 for f in F): return V, F, W
    import fast_simplification as fs; from simular import tri
    T = tri(F); v, t = fs.simplify(V.astype(np.float32), T.astype(np.int32), target_count=int(obj)); _, i = cKDTree(V).query(v); return v.astype(float), [tuple(int(k) for k in f) for f in t], W[i]


def hachon(lod, L=1.02, a=.030):
    """Hachón rojo de sección cuadrada con cantos redondeados; origen en el centro del agarre, eje +Z."""
    n = {0: 5, 1: 2, 2: 1}[lod]; q = []
    for k in range(4):
        for j in range(n): t = np.pi / 2 * (k + (j / max(n - 1, 1) if n > 1 else .5)); s = [(1, 1), (-1, 1), (-1, -1), (1, -1)][k]; r = a * .36; q.append(((a - r) * s[0] + r * np.cos(t) * (1 if n > 1 else 1.3), (a - r) * s[1] + r * np.sin(t) * (1 if n > 1 else 1.3)))
    q = np.array(q); m = len(q); zs = {0: [0, .01, .25, .5, .75, .93, .985, 1.0], 1: [0, .5, .97, 1], 2: [0, 1]}[lod]; V, F = [], []; rd = np.random.default_rng(3)
    for i, z in enumerate(zs): k = 1. if 0 < i else .96; e = rd.normal(0, .0025, m) if lod == 0 and i >= len(zs) - 2 else np.zeros(m); V.append(np.c_[q * k * (1 + (e / a)[:, None]), np.full(m, z * L) + (e * 2 if i == len(zs) - 1 else 0)])
    if lod < 2: V.append(np.c_[q * .72, np.full(m, L - .012)])
    V = np.vstack(V); k = len(V) // m; F = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(k - 1) for j in range(m)] + [tuple(range(m))[::-1], tuple((k - 1) * m + j for j in range(m))]
    if lod == 0:                                                  # churretes de cera
        for t in range(9):
            j = rd.integers(m); p = q[j]; d = p / np.linalg.norm(p); l = rd.uniform(.03, .16); z0 = L - .004; C = np.array([[*(p * 1.02), z0 - l * s] for s in np.linspace(0, 1, 5)]); v, f, _ = tubo(C, np.array([.0022, .0024, .0022, .0028, .0034]), 5); F += [tuple(np.array(g) + len(V)) for g in f]; V = np.vstack([V, v])
    V[:, 2] -= .24; return V, F, L - .24


def llama(z, lod):
    n = {0: 14, 1: 7, 2: 4}[lod]; pr = np.array([[.004, -.008], [.010, .000], [.0135, .010], [.0142, .020], [.0125, .032], [.0088, .046], [.0050, .060], [.0022, .073], [.0004, .084]][::{0: 1, 1: 2}[lod]]) if lod < 2 else np.array([[.004, 0], [.013, .022], [.0005, .070]]); V = np.array([[r * np.cos(t) + .004 * (h / .07) ** 2, r * np.sin(t), z + h] for r, h in pr for t in 2 * np.pi * np.arange(n) / n]); return V, [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(pr) - 1) for j in range(n)]


def monta(talla="hombre", lod=0, ref=None):
    """Devuelve (esqueleto, piezas). Pieza: nombre -> dict(V, F, U, W, mat)."""
    c = cuerpo(talla); S = c["alt"] / 1.76; pr = prendas(c, ref); B = esqueleto(c, pr); P = Pesos(B); D = {}; paso = 2 << lod; sg = {0: 0, 1: 1, 2: 2}[lod]
    def pon(n, V, F, U, W, mat): 
        if U is None: U = [tuple((0., 0.) for _ in f) for f in F]
        V, F, W, _ = usados(V, F, W); D[n] = dict(V=V, F=F, U=U, W=W, mat=mat)
    # túnica
    p, x = pr["tunica"]; W = pesos_tunica(c, P, p, x); N = normales(x, p["F"]); T = Superficie(p["idx"], x, N, W, True); F = p["lod"](paso); pon("Tunica", x, F, uv_tunica(p)(F), W, "tunica"); rw = p["rw"]
    Fc = [f for f in F if not (max(f) < p["idx"].size and min(int(i) // pt.N for i in f) >= pt.RS + pt.RA + 8 and all(abs(int(i) % pt.N - pt.N // 2) <= 32 for i in f))]; pon("Tunica_Bajo_Capa", x, Fc, uv_tunica(p)(Fc), W, "tunica")      # sin el paño que tapa la capa
    if lod == 0:                                                   # vivos y botones en relieve
        L = []
        for k in (-4, 4): f = np.arange(0, pt.MT + 1, 2.); cc = np.full(len(f), float(k)); n = u3(T(f, cc, "n")); v, g, u = tubo(T(f, cc) + n * .0008, 0.0024, 5, N0=n); L.append((v, g, u, np.repeat(T(f, cc, "w"), 5, 0)))
        for (g_, _) in p["mangas"]: r = g_[pt.MM - 8][::2]; v, g, u = tubo(x[r] + N[r] * .0008, 0.0024, 5, cerrado=True, N0=N[r]); L.append((v, g, u, np.repeat(W[r], 5, 0)))
        pon("Vivos", *une(L), "vivo"); L = []
        def boton(q, n, w, r=.0072):
            a = u3(np.cross(n, [0, 0, 1.])); b = np.cross(n, a); th = 2 * np.pi * np.arange(8) / 8; V = np.vstack([q + n * h + s * r * (np.outer(np.cos(th), a) + np.outer(np.sin(th), b)) for s, h in ((.9, .0005), (1, .0025), (.62, .0050))] + [q[None] + n * .0056]); F = [(i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j) for i in range(2) for j in range(8)] + [(16 + j, 16 + (j + 1) % 8, 24) for j in range(8)]; F = orienta(V - n * .02 * 0, F); return V, F, [tuple((.5, .5) for _ in f) for f in F], np.repeat(w[None], len(V), 0)
        hz = pr['caido'][1][pr['caido'][0]['idx'][pt.FC, 0]][2]
        for b in [b for b in botones(p, x) if T(np.array(b), np.array(0.))[2] < hz + .004]: b = np.array(b); L.append(boton(T(b, np.array(0.)), u3(T(b, np.array(0.), "n")), T(b, np.array(0.), "w")))
        for g_, s_ in p["mangas"]:
            M = Superficie(g_, x, N, W, True)
            for k in (2, 4, 6): b, q = np.array(pt.MM - 8 + k - .2), np.array(float(COL_PUNO)); L.append(boton(M(b, q), u3(M(b, q, "n")), M(b, q, "w"), .0062))
        pon("Botones", *une(L), "boton")
    # cíngulo: vuelta a la cintura, nudo y dos cabos con borla
    r = .0098 * S ** .5; st = {0: 2, 1: 5, 2: 10}[lod]; ns = {0: 10, 1: 6, 2: 4}[lod]; cc = np.arange(0, pt.N, st) * 1.; f = np.full(len(cc), rw - .0); n = T(f, cc, "n"); n[:, 2] = 0; n = u3(n); q = T(f, cc)
    from scipy.ndimage import uniform_filter1d
    rad = np.linalg.norm(q[:, :2] - q[:, :2].mean(0), axis=1); rad = np.maximum(uniform_filter1d(rad, max(3, 24 // st), mode="wrap"), rad) + r * .75; dd = u3(np.c_[q[:, :2] - q[:, :2].mean(0), q[:, 2] * 0]); q = np.c_[q[:, :2].mean(0) + dd[:, :2] * rad[:, None], q[:, 2]]; v, g, u = tubo(q, r, ns, cerrado=True, N0=dd, rep=.035); L = [(v, g, u, np.repeat(alisa((np.eye(len(cc)) * 0 + (np.roll(np.eye(len(cc)), 1, 0) + np.roll(np.eye(len(cc)), -1, 0)) / 2, np.ones(len(cc), bool)), T(f, cc, "w"), 8), ns, 0))]
    for k in range(2):
        C, ff, col = caida_cingulo(pr, k, r + .003); C = C[:: {0: 1, 1: 4, 2: 12}[lod]]; m = len(C); z = np.linspace(0, 1, m); W2 = np.zeros((m, len(P.n))); kk = np.clip(z * 3, 0, 2.999)
        for q_, h in enumerate("abc"): W2[:, P.i[f"cingulo_{h}"]] = np.clip(1 - np.abs(kk - q_ - .5), 0, 1)
        W2[:, P.i["cingulo_a"]] += (kk < .5) * (.5 - kk); W2[:, P.i["cingulo_c"]] += (kk > 2.5) * (kk - 2.5); W2 /= W2.sum(1, keepdims=True); v, g, u = tubo(C, r * .74, max(4, ns - 2), rep=.030); L.append((v, g, u, np.repeat(W2, max(4, ns - 2), 0)))
        e = C[-1]; d = u3(C[-1] - C[-2]); nb = {0: 14, 1: 7, 2: 4}[lod]; pf = np.array([[0, .006], [.004, .0135], [.014, .0145], [.021, .009], [.026, .0125], [.060, .0165], [.092, .0185]]) if lod < 2 else np.array([[0, .008], [.092, .018]]); pf[:, 1] *= S ** .5; v, g, u = tubo(e + np.outer(pf[:, 0], d), pf[:, 1], nb, rep=.05); u = [tuple((a[0] * 3, a[1]) for a in t) for t in u]; L.append((v, g, u, np.repeat(W2[-1:], len(v), 0)))
    if lod < 2:
        C, ff, col = caida_cingulo(pr, 0, r); a = C[0] + [.004, -.004, .002]; t = np.linspace(0, 2 * np.pi, 14 if lod == 0 else 7, endpoint=False); ax = u3(T(np.array(rw + .0), np.array(pt.N - 17.), "n")); lat = u3(np.cross(ax, [0, 0, 1.])); K = a + ax * r * .9 + np.outer(np.cos(t), lat) * .013 + np.outer(np.sin(t), [0, 0, 1.]) * .015 + np.outer(np.sin(2 * t), ax) * .004; v, g, u = tubo(K, r * .72, max(5, ns - 3), cerrado=True, rep=.03); L.append((v, g, u, np.repeat(T(np.array([rw * 1.]), np.array([pt.N - 17.]), "w"), len(v), 0)))
    pon("Cingulo", *une(L), "cingulo")
    # capuces, cordoncillo del borde y escudos
    for tipo in CAPUCES:
        p2, x2 = pr[tipo]; W2 = pesos_capuz(c, P, p2, x2, tipo, x, W); N2 = normales(x2, p2["F"]); F = p2["lod"](paso); U = uv_rejilla(F, lambda i: (((i % pt.N + pt.N // 2) % pt.N) / pt.N, i // pt.N / pt.FC), 1.); I2 = p2["idx"]; Q = Superficie(I2, x2, N2, W2, True); nom = {"capirote": "Capuz_Capirote", "caido": "Capuz_Caido", "caido_largo": "Capuz_Caido_Largo"}[tipo]; pon(nom, x2, F, U, W2, f"capuz_{tipo}_rojo")
        if tipo == "caido": pon("Capuz_Negro", x2, F, U, W2, "capuz_caido_negro")
        if lod < 2: j = I2[pt.FC][:: {0: 2, 1: 4}[lod]]; v, g, u = tubo(x2[j] - N2[j] * .0002, .0034 * S ** .4, 6 if lod == 0 else 4, cerrado=True, N0=N2[j], rep=.012); w = np.repeat(W2[j], 6 if lod == 0 else 4, 0); pon("Cordon_" + nom[6:], v, g, u, w, "cordon_negro")
        if lod < 2 and tipo == "caido": pon("Cordon_Negro", v, g, u, w, "cordon_rojo")
        e = np.load(f"{SAL}ojos_{tipo}.npy").mean(0); es = S ** .5; nx, ny = {0: (8, 12), 1: (4, 6), 2: (2, 3)}[lod]; sep = {0: .0016, 1: .004, 2: .009}[lod]; cL = np.linalg.norm(np.diff(Q(np.arange(e[0], pt.FC, .5), np.full(len(np.arange(e[0], pt.FC, .5)), e[1])), axis=0), axis=1).cumsum()
        if tipo == "capirote": al, an, ba = .200 * es, .200 * es * 1356 / 2192, .056 * es      # mismo escudo que el portador: el dorado de 2026 sustituye al óvalo antiguo
        else: al, an, ba = .200 * es, .200 * es * 1356 / 2192, .046 * es
        fa = e[0] + .5 * np.searchsorted(cL, ba); v, g, u, w = parche(Q, fa, e[1], an, al, nx, ny, sep); pon({"capirote": "Escudo_Capirote", "caido": "Escudo_Portador", "caido_largo": "Escudo_Portador_Capa"}[tipo], v, g, u, w, "escudo_dorado")
    p3, x3 = pr["capa"]; W3 = pesos_capa(P, p3, x3, x, W); F = p3["lod"](paso); pon("Capa", x3, F, uv_rejilla(F, lambda i: ((i % (pt.NC + 1)) / pt.NC, i // (pt.NC + 1) / pt.MC)), W3, "capa")
    # medalla colgada por debajo del capuz
    if lod < 2:
        zm = min(pr["capirote"][1][pr["capirote"][0]["idx"][pt.FC, 0]][2], pr["caido"][1][pr["caido"][0]["idx"][pt.FC, 0]][2]) - .012 * S; f0 = np.interp(-zm, -T(np.arange(pt.MT + 1), np.zeros(pt.MT + 1))[:, 2], np.arange(pt.MT + 1)); v, g, u, w = parche(T, f0, 0., .043, .0695, 4 if lod == 0 else 1, 6 if lod == 0 else 2, .006); pon("Medalla", v, g, u, w, "medalla")
        cu = T(np.linspace(f0 - 1.8, f0, 5), np.zeros(5)) + u3(T(np.linspace(f0 - 1.8, f0, 5), np.zeros(5), "n")) * .0045; v, g, u = tubo(cu, .0022, 5, rep=.012); pon("Medalla_Cordon", v, g, u, np.repeat(T(np.linspace(f0 - 1.8, f0, 5), np.zeros(5), "w"), 5, 0), "cingulo")
    # manos con guante negro y franja de muñeca
    WB = reduce(c, P); Fb = c["F"]; mano = WB[:, [P.i[f"{n}_{l}"] for l in LADO for n in ("hand", "dedos_01", "dedos_02", "pulgar")]].sum(1); ant = WB[:, [P.i[f"lowerarm_{l}"] for l in LADO]].sum(1); nb = normales(c["V"], Fb); Fm = [f for f, k in zip(Fb, c["parte"]) if k == 0 and min(mano[f]) > .35]; v, g, w, _ = usados(c["V"] + nb * .0016, Fm, WB); v, g, w = simplifica(v, g, w, {0: 3200, 1: 700, 2: 150}[lod]); pon("Guantes", v, g, None, w, "guante")
    cod = {l: c["huesos"][f"lowerarm_{l}"] for l in LADO}; t = np.max([((c["V"] - a) @ (b - a)) / ((b - a) @ (b - a)) * (WB[:, P.i[f"lowerarm_{l}"]] > .02) for l, (a, b, _) in cod.items()], 0); Fp = [f for f, k in zip(Fb, c["parte"]) if k == 0 and min(t[f]) > .55 and max(mano[f]) <= .9 and max(ant[f]) > .05]; v, g, w, _ = usados(c["V"] - nb * {0: 0, 1: .003, 2: .008}[lod], Fp, WB); v, g, w = simplifica(v, g, w, {0: 700, 1: 200, 2: 60}[lod])
    if lod < 2: pon("Munecas", v, g, None, w, "piel")      # a distancia no se ve y la malla reducida asomaba por la manga
    zz = [zapato(c, l, P, lod) for l in LADO]
    for k, (n, m) in enumerate((("Zapatos", "zapato"), ("Pantalon", "pantalon"))): V, F, U, W4 = une([(z[k][0], z[k][1], [tuple((0., 0.) for _ in f) for f in z[k][1]], z[k][2]) for z in zz]); pon(n, V, F, U, W4, m)
    if lod == 0:                                                   # zona de los ojos, lo único visible del rostro
        o = np.array(c["ojos"]); d = np.min([np.linalg.norm((c["V"] - q) * [1, .5, 1.3], axis=1) for q in o], 0); Fo = [f for f, k in zip(Fb, c["parte"]) if k == 0 and max(d[f]) < .034 * S ** .4]; pon("Rostro_Ojos", c["V"] - nb * .001, Fo, None, P.uno(len(c["V"]), "head"), "piel_sombra"); L = []
        for q, k in zip(o, (1, 2)):
            e = c["V"][np.unique(np.concatenate([f for f, z in zip(Fb, c["parte"]) if z == k]))]; r = np.ptp(e[:, 0]) / 2; q = (e.max(0) + e.min(0)) / 2; th, ph = np.meshgrid(np.linspace(0, np.pi / 2, 7), np.linspace(0, 2 * np.pi, 13)[:-1], indexing="ij"); V = np.stack([np.sin(th) * np.cos(ph), -np.cos(th), np.sin(th) * np.sin(ph)], -1).reshape(-1, 3) * r + q; F = orienta(V + [0, 0, 0], [(i * 12 + j, (i + 1) * 12 + j, (i + 1) * 12 + (j + 1) % 12, i * 12 + (j + 1) % 12) for i in range(6) for j in range(12)]); nn = np.cross(V[F[20][1]] - V[F[20][0]], V[F[20][2]] - V[F[20][0]]) @ (V[F[20][0]] - q); F = F if nn > 0 else [f[::-1] for f in F]; k2 = 1.0
            L.append((V, F, [tuple((.5 + (V[i, 0] - q[0]) / r / 2 * k2, .5 + (V[i, 2] - q[2]) / r / 2 * k2) for i in f) for f in F], P.uno(len(V), "head")))
        pon("Ojos", *une(L), "ojo")
    V, F, zt = hachon(lod); o = B["objeto"][0]; pon("Hachon", V + o, F, None, P.uno(len(V), "objeto"), "cera"); v, f = llama(zt, lod); pon("Llama", v + o, f, None, P.uno(len(v), "llama"), "llama")
    if lod < 2: v, g, u = tubo(np.array([[0, 0, zt - .014], [.001, 0, zt - .002], [.003, 0, zt + .006]]) + o, .0016, 4); pon("Mecha", v, g, u, P.uno(len(v), "objeto"), "mecha")
    return c, B, P, D


VARIANTES = {
    "penitente": ["Tunica", "Vivos", "Botones", "Cingulo", "Capuz_Capirote", "Cordon_Capirote", "Escudo_Capirote", "Guantes", "Munecas", "Zapatos", "Pantalon", "Rostro_Ojos", "Ojos"],
    "penitente_hachon": ["Hachon", "Llama", "Mecha"],
    "penitente_medalla": ["Medalla", "Medalla_Cordon"],
    "portador": ["Tunica", "Vivos", "Botones", "Cingulo", "Capuz_Caido", "Cordon_Caido", "Escudo_Portador", "Guantes", "Munecas", "Zapatos", "Pantalon", "Rostro_Ojos", "Ojos"],
    "cruz_guia": ["Tunica_Bajo_Capa", "Vivos", "Botones", "Cingulo", "Capa", "Capuz_Caido_Largo", "Cordon_Caido_Largo", "Escudo_Portador_Capa", "Guantes", "Munecas", "Zapatos", "Pantalon", "Rostro_Ojos", "Ojos"],
    "capuz_negro": ["Tunica", "Vivos", "Botones", "Cingulo", "Capuz_Negro", "Cordon_Negro", "Guantes", "Munecas", "Zapatos", "Pantalon", "Rostro_Ojos", "Ojos"],
}
VARIANTES["penitente_hachon"] = VARIANTES["penitente"] + VARIANTES["penitente_hachon"]; VARIANTES["penitente_medalla"] = VARIANTES["penitente_hachon"] + VARIANTES["penitente_medalla"]

if __name__ == "__main__":
    import time
    ref = cuerpo("hombre")
    for l in (0, 1, 2):
        t = time.time(); c, B, P, D = monta("hombre", l, ref); print("LOD", l, round(time.time() - t, 1), "s, huesos", len(B)); tr = lambda n: sum(len(f) - 2 for f in D[n]["F"]) if n in D else 0
        print({n: tr(n) for n in D}); print({v: sum(tr(n) for n in L) for v, L in VARIANTES.items()})
