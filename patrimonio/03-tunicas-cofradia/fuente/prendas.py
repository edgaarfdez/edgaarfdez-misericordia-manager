# Genera las prendas maestras sobre el cuerpo de referencia (hombre, 1,76 m) y guarda las posiciones finales.
import sys, time
import numpy as np
import patron as pt
from cuerpo import cuerpo
from simular import *


def por_fuera(P, idx, desde, cam, eje=(0, -.02), m=.012, cierre=True):
    """Lleva cada punto de partida, en horizontal, por fuera de todo lo que haya debajo; luego suaviza el contorno."""
    o, h, n, D = cam; D = D.reshape(n); Q = P[idx].copy()
    from scipy.ndimage import map_coordinates, uniform_filter1d
    for i in range(desde, idx.shape[0]):
        d = Q[i, :, :2] - eje; r = np.linalg.norm(d, axis=1); d /= r[:, None]; R = np.arange(0, .62, .006)
        X = np.stack([np.broadcast_to((eje[k] + d[:, k, None] * R), (len(d), len(R))) for k in (0, 1)] + [np.repeat(Q[i, :, 2:3], len(R), 1)]); s = map_coordinates(D, [(X[k] - o[k]) / h for k in range(3)], order=1, mode="constant", cval=1.)
        den = s < m; ult = np.where(den.any(1), R[len(R) - 1 - np.argmax(den[:, ::-1], 1)] + .006, 0); r2 = np.maximum(r, ult); k = 13; md = "wrap" if cierre else "nearest"
        from scipy.ndimage import maximum_filter1d
        r2 = np.maximum(r2, uniform_filter1d(maximum_filter1d(r2, k, mode=md), k, mode=md)); Q[i, :, :2] = np.array(eje) + d * r2[:, None]
    S = P.copy(); S[idx] = Q; return S


def alisar(x, F, it, peso=None, lam=.5):
    """Suavizado de Taubin: quita ruido de alta frecuencia sin encoger."""
    from scipy.sparse import coo_matrix
    E = np.array([e for f in F for e in ((f[0], f[1]), (f[1], f[2]), (f[2], f[3]), (f[3], f[0]))]); n = len(x); A = coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr(); A.data[:] = 1; g = np.asarray(A.sum(1)).ravel(); u = g > 0; w = (np.ones(n) if peso is None else peso)[:, None]
    for k in range(it):
        for l in (lam, -lam * .94 if peso is None else 0):
            if l: L = np.zeros_like(x); L[u] = (A @ x)[u] / g[u, None] - x[u]; x = x + l * w * L
    return x


def ca_final(n): return n != "tunica"


def hacer(que):
    c = cuerpo("hombre"); V, T = c["V"], tri(c["F"])
    for n in que:
        t0 = time.time()
        if n == "tunica":
            p = pt.tunica(c); w = np.ones(len(p["P0"])); w[p["idx"][0]] = 0; w[p["idx"][p["rw"]]] = 0
            cam = campo([(V, T, None)], *caja(np.vstack([V, p["P0"]]))); R = restricciones(p["F"], p["PR"])
            x = corre(p["P0"], p["PR"], w, R, cam, 160, 16, amort=1.5, mu=.4); x = corre(x, p["PR"], w, R, cam, 60, 16, amort=12, mu=.6)
        elif n == "capa":
            p = pt.capa(c); q = np.load(SAL + "tunica.npy"); w = np.ones(len(p["P0"])); w[p["idx"][:2]] = 0
            mano = sum(c["W"][n_] for n_ in c["W"] if n_.split("_")[0] in ("hand", "thumb", "index", "middle", "ring", "pinky")) > .3; Tc = T[~mano[T].any(1)]     # las manos salen por delante de la capa
            cam = campo([(V, Tc, None), (q, tri(pt.tunica(c)["F"]), .05)], *caja(np.vstack([V, p["P0"]]), .15)); R = restricciones(p["F"], p["PR"], (1e-9, 4e-7, 6e-6)); p["P0"] = por_fuera(p["P0"], p["idx"], 3, cam, cierre=False)
            x = corre(p["P0"], p["PR"], w, R, cam, 160, 16, amort=1.5, gros=.006); x = corre(x, p["PR"], w, R, cam, 60, 16, amort=12, gros=.006)
        else:
            ca = n.startswith("caido"); p = pt.capuz(c, ca, .92 if n == "caido_largo" else .56); q = np.load(SAL + "tunica.npy"); w = np.ones(len(p["P0"])); I = p["idx"]; col = [(V, T, None), (q, tri(pt.tunica(c)["F"]), .05)]
            if n == "caido_largo": col.append((np.load(SAL + "capa.npy"), tri(pt.capa(c)["F"]), .03))
            elif not ca:
                # cartón: cono hasta la frente; por detrás baja y se cierra sobre el occipucio, sin escalón
                A = p["PR"].reshape(pt.FC + 1, pt.N, 3)[1:pt.FCONO - 2]; cn = A.mean(1, keepdims=True); A = cn + (A - cn) * (1 - .006 / np.linalg.norm(A - cn, axis=2, keepdims=True))
                th = 2 * np.pi * np.arange(pt.N) / pt.N; det = pt.suave((1 - np.cos(th)) / 2 * 1.5 - .25); rb = pt.suave((np.arange(len(A)) - len(A) + 7) / 6)[:, None, None] * (1 - det)[None, :, None]; cn = A.mean(1, keepdims=True); A = cn + (A - cn) * (1 + .045 * rb); ult = A[-1]; ext = []
                for k in range(1, 15): t = k / 14; cc = ult.mean(0); r = ult - cc; e = cc + r * (1 - (.10 + .22 * det[:, None]) * t ** 1.6) - np.array([0, 0, 1.]) * (.02 + .10 * det[:, None]) * t; ext.append(e)
                A = np.concatenate([A, np.array(ext)]); m = len(A)
                F = [(i * pt.N + j, (i + 1) * pt.N + j, (i + 1) * pt.N + (j + 1) % pt.N, i * pt.N + (j + 1) % pt.N) for i in range(m - 1) for j in range(pt.N)]; col.append((A.reshape(-1, 3), tri(F), .06)); w[I[:4]] = 0
            cam = campo(col, *caja(np.vstack([V[V[:, 2] > .9], p["P0"]]), .12)); R = restricciones(p["F"], p["PR"], (1e-9, 8e-7, 4e-5 if ca else 9e-5))
            p["P0"] = por_fuera(p["P0"], I, pt.FCONO + 1, cam, eje=(0, p["yc"]))
            # los agujeros de los ojos se alinean con los ojos, como al vestirse: ese punto no resbala
            if ca:
                fo = 60; G = p["P0"].reshape(pt.FC + 1, pt.N, 3); oj = c["ojos"]
                for o_, j0 in zip(oj, (6, -6)):
                    for df in (-1, 0, 1):
                        for dj in (-1, 0, 1): i = I[fo + df, (j0 + dj) % pt.N]; w[i] = 0; p["P0"][i] = [o_[0] + dj * .0048, o_[1] - .020 + .0012 * dj * np.sign(j0), o_[2] - df * .0088]
            x = corre(p["P0"], p["PR"], w, R, cam, 190, 16, amort=1.0, mu=.22 if ca else .5); x = corre(x, p["PR"], w, R, cam, 60, 16, amort=12, mu=.7)
        if n == "tunica":                                      # la costura de la sisa se asienta
            d = np.min([np.linalg.norm(p["P0"][:, None] - 0 - p["P0"][g[0]][None, ::4], axis=2).min(1) for g, _ in p["mangas"]], 0); x = alisar(x, p["F"], 14, np.clip(1 - d / .035, 0, 1) * .8); x = alisar(x, p["F"], 2)
        elif n == "capa": x = alisar(x, p["F"], 2)
        else:                                                  # antifaz: rostro apenas insinuado y paño plano bajo el escudo
            i, j = np.divmod(np.arange(len(x)), pt.N); j = np.minimum(j, pt.N - j); w = np.clip((i - pt.FCONO - 1) / 3, 0, 1) * np.clip((pt.FCONO + 44 - i) / 6, 0, 1) * np.clip((20 - j) / 6, 0, 1); x = alisar(x, p["F"], 25 if ca else 7, w * (.9 if ca else .6)); x = alisar(x, p["F"], 3)
        if ca_final(n):                                        # último ajuste: nada por dentro de lo que cubre
            from scipy.ndimage import map_coordinates
            o, h, nn, D = campo([(V, T, None), (np.load(SAL + "tunica.npy"), tri(pt.tunica(c)["F"]), .05)], *caja(x, .05)); D = D.reshape(nn); m = lambda y: map_coordinates(D, ((y - o) / h).T, order=1, mode="nearest")
            for _ in range(5):                                 # empuje suavizado, para no marcar vértices sueltos
                d = m(x); g = np.stack([m(x + e) - m(x - e) for e in np.eye(3) * .006], 1); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9; k = (d < .0065) & (d > -.02) & (w > 0); k &= True if n != "capirote" else (np.arange(len(x)) // pt.N > pt.FCONO + 2); e = np.zeros_like(x); e[k] = g[k] * (.0065 - d[k])[:, None]; e = alisar(e, p["F"], 5, np.ones(len(x))); x = x + 1.3 * e
            x = alisar(x, p["F"], 6)
        us = np.zeros(len(x), bool); us[np.unique(np.array(p['F']))] = True; x[~us] = p['P0'][~us]
        np.save(SAL + n + ".npy", x); print(n, len(x), round(time.time() - t0, 1), "s", x.min(0).round(2), x.max(0).round(2), "nan", np.isnan(x).any(), flush=True)


def desquiebra(n, vueltas=14):
    """Redondea los pliegues con aristas vivas (>45 grados entre celdas vecinas): al reducir filas salían en diente de sierra. Conserva el resto."""
    from scipy.ndimage import map_coordinates, maximum_filter, gaussian_filter
    c = cuerpo("hombre"); p = pt.capuz(c, True, .92 if n == "caido_largo" else .56); I = p["idx"]; x = np.load(SAL + n + ".npy"); V, T = c["V"], tri(c["F"]); x0 = x.copy()
    o, h, nn, D = campo([(V, T, None), (np.load(SAL + "tunica.npy"), tri(pt.tunica(c)["F"]), .05)], *caja(x, .05)); D = D.reshape(nn); m = lambda y: map_coordinates(D, ((y - o) / h).T, order=1, mode="nearest")
    def quiebro(x):
        G = x[I]; a = G[1:] - G[:-1]; b = np.roll(G, -1, 1) - G; N = np.cross(b[:-1], a); N /= np.linalg.norm(N, axis=2, keepdims=True) + 1e-12; q = np.zeros(G.shape[:2]); q[1:-1] = np.degrees(np.arccos(np.clip((N[1:] * N[:-1]).sum(2), -1, 1))); q[:pt.FCONO - 8] = 0; return q
    print(n, "antes >60:", (quiebro(x) > 60).sum(), end=" ")
    for _ in range(vueltas):
        k = gaussian_filter(maximum_filter((quiebro(x) > 40).astype(float), (5, 5), mode=("nearest", "wrap")), 1.5, mode=("nearest", "wrap")); fr = np.arange(pt.N); fr = np.minimum(fr, pt.N - fr); k[:, fr < 14] = 0      # el antifaz no se toca
        w = np.zeros(len(x)); w[I] = np.clip(k * 1.2, 0, 1); x = alisar(x, p["F"], 4, w * .9)
        d = m(x); g = np.stack([m(x + e) - m(x - e) for e in np.eye(3) * .006], 1); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9; s = (d < .0065) & (d > -.02) & (w > 0); e = np.zeros_like(x); e[s] = g[s] * (.0065 - d[s])[:, None]; x = x + alisar(e, p["F"], 3, np.ones(len(x)))
    print("despues:", (quiebro(x) > 60).sum(), "desplaz. max mm", round(np.linalg.norm(x - x0, axis=1).max() * 1000, 1)); np.save(SAL + n + ".npy", x)


if __name__ == "__main__" and sys.argv[1:2] == ["desquiebra"]:
    for n in sys.argv[2:] or ["caido", "caido_largo"]: desquiebra(n)
elif __name__ == "__main__": hacer(sys.argv[1:] or ["tunica", "capa", "capirote", "caido", "caido_largo"])
