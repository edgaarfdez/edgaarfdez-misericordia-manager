import json
# Personajes de prueba: cuerpo de MakeHuman (CC0) con ropa hecha a partir de su propia malla auxiliar. Sin texturas.
import sys, os, json
import numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix, diags
from esqueleto import *
from anim import entre


def lin(h): c = np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def triang(F): return np.array([(f[0], f[k], f[k + 1]) for f in F for k in range(1, len(f) - 1)], int)
def normales(V, T, sol=1e-5):
    g = np.unique(np.round(V / sol).astype(np.int64), axis=0, return_inverse=True)[1].ravel(); fn = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); a = np.zeros((g.max() + 1, 3)); [np.add.at(a, g[T[:, k]], fn) for k in range(3)]; n = a[g]; k = np.linalg.norm(n, axis=1, keepdims=True); return np.where(k > 1e-14, n / np.maximum(k, 1e-14), [0, 0, 1.])
def grafo(n, F):
    E = np.array([(f[k], f[(k + 1) % len(f)]) for f in F for k in range(len(f))]); A = coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr(); A.data[:] = 1; return diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
def usa(V, F, W): u = np.unique(np.concatenate([np.asarray(f) for f in F])); r = -np.ones(len(V), int); r[u] = np.arange(len(u)); return V[u], [[int(r[i]) for i in f] for f in F], W[u], u
def bordes(F):
    c = {}
    for f in F:
        for k in range(len(f)): a, b = f[k], f[(k + 1) % len(f)]; c[(a, b)] = c.get((a, b), 0) + 1
    return [(a, b) for (a, b) in c if (b, a) not in c]


def recorta(V, F, W, campo):
    """Conserva campo>0 y lleva los vértices de fuera justo al borde: corte recto, sin dientes."""
    F = [f for f in F if (campo[f] > 0).any()]; V = V.copy(); W = W.copy(); ac = {}
    for f in F:
        for k in range(len(f)):
            for a, b in ((f[k], f[(k + 1) % len(f)]), (f[(k + 1) % len(f)], f[k])):
                if campo[a] <= 0 < campo[b]: ac.setdefault(a, set()).add(b)
    V0, W0 = V.copy(), W.copy()
    for a, bs in ac.items(): t = [(campo[b] / (campo[b] - campo[a]), b) for b in bs]; V[a] = np.mean([V0[b] + (V0[a] - V0[b]) * k for k, b in t], 0); W[a] = np.mean([W0[b] + (W0[a] - W0[b]) * k for k, b in t], 0)
    F = [f for f in F if all(campo[i] > 0 or i in ac for i in f)]; return V, F, W


def dobladillo(V, F, W, hondo=.012, alto=0.):
    """Dobla el borde hacia dentro para que la prenda tenga grosor."""
    B = bordes(F); ids = sorted({a for e in B for a in e}); N = normales(V, triang(F)); m = {a: len(V) + k for k, a in enumerate(ids)}; V2 = np.vstack([V, V[ids] - N[ids] * hondo + [0, 0, alto]]); return V2, F + [[b, a, m[a], m[b]] for a, b in B], np.vstack([W, W[ids]])


PIELES = {"clara": ("#d9a487", "#b56f63"), "media": ("#c48a6a", "#a05f52"), "rosada": ("#dba78d", "#b8685f"), "morena": ("#9a6747", "#7a4537")}
ASPECTO = {   # colores de prueba; en el juego cada zona se tiñe por separado
    "hombre": dict(piel="media", pelo="#2e211b", corte="corto", sup="#2f4a66", inf="#3b3d44", cal="#2b221d", tipo="jersey"),
    "mujer": dict(piel="clara", pelo="#4b2d1d", corte="media", sup="#8c2f45", inf="#26304a", cal="#3a2a26", tipo="jersey"),
    "robusto": dict(piel="rosada", pelo="#4d3a2c", corte="corto", sup="#4d5b3f", inf="#4a4238", cal="#2a2320", tipo="chaqueta"),
    "mayor": dict(piel="rosada", pelo="#a9a49d", corte="escaso", sup="#5b5348", inf="#33363d", cal="#241d1a", tipo="chaqueta"),
    "mayora": dict(piel="clara", pelo="#b9b4ae", corte="recogido", sup="#54405c", inf="#2f2c33", cal="#221c1c", tipo="chaqueta"),
    "adolescente": dict(piel="media", pelo="#3a261a", corte="corto", sup="#c08a2d", inf="#3c5273", cal="#c9c5bc", tipo="jersey"),
    "nino": dict(piel="clara", pelo="#6b4529", corte="corto", sup="#2c7a74", inf="#4a4f5c", cal="#a8443a", tipo="jersey"),
}


def partes(talla, fino=True):
    c = cuerpo(talla); P, W, A, S, b = c["P"], c["W"], c["A"], c["S"], c["base"]; as_ = ASPECTO[talla]; w = lambda *n: sum(W[:, IH[k]] for k in n); lr = lambda *n: [f"{k}_{l}" for k in n for l in LADOS]
    F = {}
    for g, f in b.faces: F.setdefault(g, []).append([i for i, _ in f])
    cab = w("head", "neck_01"); man = w(*lr("hand", "indice_01", "indice_02", "dedos_01", "dedos_02", "pulgar", "pulgar_02")); ant = w(*lr("lowerarm", "giro_antebrazo")); out = []
    piel, labio = (lin(x) for x in PIELES[as_["piel"]]); pelo = lin(as_["pelo"]); ojoL, ojoR = P[np.unique(np.concatenate(F["helper-l-eye"]))].mean(0), P[np.unique(np.concatenate(F["helper-r-eye"]))].mean(0); H = P[:13380][cab[:13380] > .5]; zt = H[:, 2].max(); hc = np.array([0, (H[H[:, 2] > ojoL[2]][:, 1].min() + H[H[:, 2] > ojoL[2]][:, 1].max()) / 2, ojoL[2] + .02 * S]); esc = (zt - ojoL[2]) / .115
    nk = A["neck_01"][0]
    # --- piel visible: cabeza, cuello y manos ---
    ver = (P[:, 2] > nk[2] - .045 * S) & (np.abs(P[:, 0]) < .095 * S) | (man > .25); f = [q for q in F["body"] if ver[q].all()]; V, f, w_, u = usa(P, f, W); T = triang(f); N = normales(V, T); C = np.tile(piel, (len(V), 1)); d = V - (ojoL * [0, 1, 1]); ex = ojoL[0]; e = V.copy(); ax = np.abs(V[:, 0])
    gr = lambda x, z, rx, rz: np.exp(-(((ax - x) / rx) ** 2 + ((V[:, 2] - z) / rz) ** 2) ** 2) * (V[:, 1] < ojoL[1] + .01) * (V[:, 2] > nk[2])
    boca = P[c["grupo"]("lips")] if "lips" in b.groups else None
    zb = ojoL[2] - .070 * esc; m = gr(0, zb, .024 * esc, .0085 * esc); C = C * (1 - .75 * m[:, None]) + labio * .75 * m[:, None]                      # labios
    m = np.clip(gr(ex * .98, ojoL[2] + (.0215 + .10 * (ax - ex) / .1 * .1) * esc, .0195 * esc, .0048 * esc) * 1.3, 0, 1); C = C * (1 - .85 * m[:, None]) + pelo * .8 * m[:, None]      # cejas
    m = gr(ex * 1.45, ojoL[2] - .042 * esc, .022 * esc, .02 * esc) * .25; C = C * (1 - m[:, None]) + C * [1.12, .82, .80] * m[:, None]                    # mejillas
    m = gr(ex, ojoL[2], .02 * esc, .010 * esc) * .25; C = C * (1 - m[:, None])
    if as_["corte"] == "corto" and talla in ("hombre", "robusto"): m = np.exp(-((V[:, 2] - (zb - .02)) / .035) ** 4) * (V[:, 1] < hc[1] + .01) * (V[:, 2] < zb + .03) * .16; C = C * (1 - m[:, None]) + pelo * m[:, None]
    out.append(dict(zona="piel", V=V, F=T, N=N, W=w_, C=C, rug=.62))
    # --- ojos ---
    for g, o, sg in (("helper-l-eye", ojoL, 1), ("helper-r-eye", ojoR, -1)):
        V, f, w_, u = usa(P, F[g], W); r = np.linalg.norm(V - o, axis=1).max(); dd = np.linalg.norm((V - o)[:, [0, 2]], axis=1) * np.where(V[:, 1] < o[1], 1, 9); C = np.where((dd < r * .24)[:, None], [.004, .004, .005], np.where((dd < r * .56)[:, None], lin("#4a3626"), lin("#e6e0d8"))); W1 = np.zeros((len(V), len(HUESOS))); W1[:, IH["head"]] = 1; out.append(dict(zona="ojos", V=V, F=triang(f), N=normales(V, triang(f)), W=W1, C=C, rug=.25))
    # --- pelo: casquete del cráneo con volumen ---
    n0 = normales(P[:13380], triang(F["body"])); cr = P[:13380]; th = np.arctan2(cr[:, 0], -(cr[:, 1] - hc[1])); at = np.abs(th); zl = {"corto": .068, "media": .070, "escaso": .066, "recogido": .070}[as_["corte"]] * esc + ojoL[2]; nuca = {"corto": -.075, "media": -.095, "escaso": -.07, "recogido": -.085}[as_["corte"]] * esc + ojoL[2]
    k = np.clip((at - .85) / .35, 0, 1); k = k * k * (3 - 2 * k); k2 = np.clip((at - 1.45) / .35, 0, 1); lim = zl + .006 * esc * np.sin(np.clip(at / .85, 0, 1) * np.pi) - k * (zl - ojoL[2] + .004 * esc) - k2 * (ojoL[2] - .004 * esc - nuca); oreja = (at > 1.25) & (at < 2.0) & (cr[:, 2] < ojoL[2] + .012 * esc) & (np.abs(cr[:, 0]) > .066 * esc) if True else 0
    pe = (cr[:, 2] > lim) & (cab[:13380] > .6) & ~oreja; f = [q for q in F["body"] if pe[q].all()]
    if as_["corte"] == "escaso": f = [q for q in f if P[q][:, 2].mean() < ojoL[2] + (.058 + .03 * np.clip(np.abs(th[q]).mean() - 2, 0, 1)) * esc and np.abs(th[q]).mean() > 1.1]
    if as_["corte"] != "escaso": cm = np.where((cab[:13380] > .6) & ~oreja, cr[:, 2] - lim, -.004); Xp, f, wq = recorta(P, F["body"], W, np.r_[cm, -np.ones(len(P) - 13380)])
    else: Xp = P
    V, f, w_, u = usa(Xp, f, W); L = grafo(len(V), f); N = normales(V, triang(f)); dist = np.clip((V[:, 2] - lim[u]) / (.035 * esc), 0, 1); g = {"corto": .016, "media": .022, "escaso": .007, "recogido": .018}[as_["corte"]] * esc; al = np.clip((V[:, 2] - ojoL[2]) / (zt - ojoL[2]), 0, 1); rz = np.random.default_rng(3).normal(size=len(V)); rz = L @ (L @ rz); V = V + N * (.0035 + g * dist * (.55 + .45 * al) + .006 * rz * dist)[:, None]
    for _ in range(3): V = V * .5 + (L @ V) * .5
    V, f, w_ = dobladillo(V, f, w_, .010); C = np.tile(pelo, (len(V), 1)) * (1 + .22 * np.sin(np.arctan2(V[:, 0], V[:, 1] - hc[1]) * 23 + V[:, 2] * 40))[:, None]; W1 = np.zeros((len(V), len(HUESOS))); W1[:, IH["head"]] = 1; T = triang(f); out.append(dict(zona="pelo", V=V, F=T, N=normales(V, T), W=W1, C=C, rug=.7))
    if as_["corte"] in ("media", "recogido"):
        V, T = melena(hc, esc, zt, ojoL[2], as_["corte"]); W1 = np.zeros((len(V), len(HUESOS))); W1[:, IH["head"]] = 1; C = np.tile(pelo, (len(V), 1)) * (1 + .20 * np.sin(np.arctan2(V[:, 0], V[:, 1] - hc[1]) * 21))[:, None]; out.append(dict(zona="pelo", V=V, F=T, N=normales(V, T), W=W1, C=C, rug=.7))
    # --- ropa ---
    ti = F["helper-tights"]; tob = A["foot_l"][0][2]; ing = A["thigh_l"][0][2] - .085 * S; cint = A["thigh_l"][0][2] + .075 * S; bajo = ing + (.045 if as_["tipo"] == "jersey" else -.03) * S; pier = w(*lr("thigh", "calf", "foot", "ball")); pie = w(*lr("foot", "ball"))
    def prenda(campo, of, it, zona, color, rug):
        X, f, wq = recorta(P, [q for q in ti], W, campo); V, f, w_, u = usa(X, f, wq); L = grafo(len(V), f); T = triang(f); bo = np.unique(np.array(bordes(f)).ravel()); N = normales(V, T); V = V + N * of[u][:, None]; lib = np.ones(len(V), bool); lib[bo] = False; zb = V[bo].copy()
        for _ in range(it): V = np.where(lib[:, None], .5 * V + .5 * (L @ V), V)
        N = normales(V, T); D = cKDTree(P[:13380]); q, i = D.query(V); s_ = ((V - P[i]) * n0[i]).sum(1); V = V + N * np.maximum(0, .006 * S - s_)[:, None]; w2 = w_.copy()
        for _ in range(4): w2 = .5 * w2 + .5 * (L @ w2)
        V, f, w2 = dobladillo(V, f, w2, .012 * S); T = triang(f); return dict(zona=zona, V=V, F=T, N=normales(V, T), W=w2, C=np.tile(color, (len(V), 1)), rug=rug)
    t = np.clip((A["calf_l"][0][2] - P[:, 2]) / (A["calf_l"][0][2] - tob), 0, 1)
    bajo = ing + (.040 if as_["tipo"] == "jersey" else .016) * S; ceñ = np.clip((bajo + .02 * S - P[:, 2]) / (.05 * S), 0, 1); brz = w(*lr("clavicle", "upperarm", "giro_brazo", "lowerarm", "giro_antebrazo", "hand"))
    ci = np.minimum(np.where(brz > .4, -1, cint - P[:, 2]), P[:, 2] - tob + .025 * S); inf = prenda(ci, (.003 + (.007 + .007 * t ** 1.5) * ceñ) * S, 5, "inferior", lin(as_["inf"]), .9); out.append(inf)
    vol = .014 if as_["tipo"] == "jersey" else .020; hom = np.clip((P[:, 2] - nk[2] + .05 * S) / (.05 * S), 0, 1); of = vol * (1 - .55 * hom) * S; of = np.where(ant > .5, vol * .8 * S, of); of = of + (.001 if as_["tipo"] == "jersey" else .003) * S * np.clip(1 - (P[:, 2] - bajo) / (.06 * S), 0, 1) * (brz < .3)
    cs = np.minimum(P[:, 2] - bajo + 10 * (brz > .3), nk[2] + .028 * S + .30 * (P[:, 1] - nk[1]) - P[:, 2])
    for l in LADOS: a_, b_ = A[f"lowerarm_{l}"][0], A[f"hand_{l}"][0]; cs = np.where((ant + man > .5) & (P[:, 0] * (1 if l == "l" else -1) > 0), (.97 - ((P - a_) @ (b_ - a_)) / ((b_ - a_) @ (b_ - a_))) * .25, cs)
    sup = prenda(cs, of, 5 if as_["tipo"] == "jersey" else 8, "superior", lin(as_["sup"]), .93); V = sup["V"]; C = sup["C"]
    C *= (1 - .20 * (V[:, 2] < bajo + .030 * S) * (np.abs(V[:, 0]) < .24 * S))[:, None]
    if as_["tipo"] == "chaqueta":                                         # cremallera, cuello de camisa y solapas pintadas
        fr = V[:, 1] < A["spine_03"][0][1]; C *= (1 - .5 * np.exp(-(V[:, 0] / (.007 * S)) ** 2) * fr)[:, None]
    out.append(sup)
    # --- calzado ---
    for sg, l in ((1, "l"), (-1, "r")): V, T, C, w1 = zapato(c, l, lin(as_["cal"])); out.append(dict(zona="calzado", V=V, F=T, N=normales(V, T), W=w1, C=C, rug=.55))
    # oclusión pintada: axilas, entrepierna y cuello
    for p in out:
        if p["zona"] in ("superior", "inferior"):
            V = p["V"]; q = np.zeros(len(V))
            for l in LADOS: a = A[f"upperarm_{l}"][0]; q = np.maximum(q, .30 * np.exp(-(((V - a - [0, 0, -.085 * S]) / (np.array([.05, .09, .06]) * S)) ** 2).sum(1)))
            q = np.maximum(q, .35 * np.exp(-(((V - [0, A["pelvis"][0][1], ing]) / (np.array([.06, .1, .06]) * S)) ** 2).sum(1))); p["C"] = p["C"] * (1 - q)[:, None]
    return out


def tubo(anillos, cierra=(False, False)):
    """Une anillos (k,n,3) en una malla de triángulos."""
    X = np.asarray(anillos); k, n, _ = X.shape; V = X.reshape(-1, 3); T = []
    for i in range(k - 1):
        for j in range(n): a, b, c, d = i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j; T += [(a, b, c), (a, c, d)]
    for e, s in ((0, -1), (k - 1, 1)):
        if cierra[0 if e == 0 else 1]: V = np.vstack([V, X[e].mean(0)]); m = len(V) - 1; T += [((e * n + j), (e * n + (j + 1) % n), m)[::s] for j in range(n)]
    return V, np.array(T)
def orienta(V, T): c = V.mean(0); f = V[T].mean(1); n = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); return T if ((f - c) * n).sum() > 0 else T[:, ::-1]


def melena(hc, e, zt, zo, corte):
    """Media melena por detrás y a los lados, o moño bajo."""
    if corte == "recogido":
        c = np.array([0, hc[1] + .098 * e, zo - .012 * e]); a = np.linspace(0, 2 * np.pi, 12, endpoint=False); R = [[c + e * np.array([.036 * np.sin(p) * np.cos(t), .028 * np.cos(p), .034 * np.sin(p) * np.sin(t)]) for t in a] for p in np.linspace(.15, np.pi - .15, 7)]; V, T = tubo(R, (True, True)); return V, orienta(V, T)
    a = np.linspace(np.radians(82), np.radians(278), 25); R = []
    perfil = [(.050, .083, .100, 1.), (.020, .087, .103, 1.), (-.02, .089, .102, 1.), (-.06, .088, .096, .97), (-.10, .083, .086, .94), (-.135, .074, .074, .92), (-.150, .064, .064, .9)]
    for z, rx, ry, k in perfil: R.append([[rx * e * np.sin(t), hc[1] - ry * e * np.cos(t) * k, zo + z * e - .012 * e * np.cos(t)] for t in a])
    I = [[[(p[0]) * .86, hc[1] + (p[1] - hc[1]) * .86, p[2] + .004] for p in r] for r in R[::-1]]; X = np.array(R + I); k, n, _ = X.shape; V = X.reshape(-1, 3); T = []
    for i in range(k - 1):
        for j in range(n - 1): q = (i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j); T += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    for j in (0, n - 1):
        m = k // 2
        for i in range(m - 1): q = (i * n + j, (i + 1) * n + j, (k - 2 - i) * n + j, (k - 1 - i) * n + j); t = [(q[0], q[1], q[2]), (q[0], q[2], q[3])]; T += t if j == 0 else [x[::-1] for x in t]
    T = np.array(T); return V, orienta(V, T)


def zapato(c, l, col):
    """Zapato por secciones, en el sitio que ocupa el pie en la postura en A."""
    P, W, S, A = c["P"], c["W"], c["S"], c["A"]; m = (W[:13380, IH[f"foot_{l}"]] + W[:13380, IH[f"ball_{l}"]]) > .6; X = P[:13380][m]; R, o = (c["IBM"][IH[f"foot_{l}"]][:3, :3], c["IBM"][IH[f"foot_{l}"]][:3, 3]); Y = X @ R.T + o + c["B"][f"foot_{l}"][0]      # pie plano en la referencia
    y0, y1 = Y[:, 1].max() + .008 * S, Y[:, 1].min() - .012 * S; tob = c["B"][f"foot_{l}"][0]; An = []; n = 18; L = y0 - y1; tt = [0., .02, .07, .16, .28, .42, .55, .68, .80, .90, .965, 1.]; alto = [.030, .062, .085, .092, .090, .080, .068, .058, .050, .044, .034, .018]
    for t, h in zip(tt, alto):
        y = y0 - L * t; b = np.abs(Y[:, 1] - (y0 - L * np.clip(t, .06, .93))) < .014 * S; q = Y[b]; cx = (q[:, 0].min() + q[:, 0].max()) / 2; an = (np.ptp(q[:, 0]) / 2 + .005 * S) * {0.: .45, .02: .72, .965: .72, 1.: .42}.get(t, 1.); r = []
        for a in np.linspace(0, 2 * np.pi, n, endpoint=False):
            s, k = np.sin(a), np.cos(a); e = .55 if k < 0 else .85; x = cx + an * np.sign(s) * abs(s) ** e; z = (h * S * k ** .9 * .82 + .018 * S) if k > 0 else .018 * S * (1 - abs(k) ** .35); r.append([x, y, max(z, 0)])
        An.append(r)
    V, T = tubo(An, (True, True)); T = orienta(V, T); g = V[:, 2] < .014 * S; C = np.where(g[:, None], np.array([.012, .010, .010]), col); by = c["B"][f"ball_{l}"][0][1]; k = np.clip((by + .012 * S - V[:, 1]) / (.024 * S), 0, 1); w = np.zeros((len(V), len(HUESOS))); w[:, IH[f"foot_{l}"]] = 1 - k; w[:, IH[f"ball_{l}"]] = k
    V = (V - c["B"][f"foot_{l}"][0] - o) @ R; return V, T, C, w


# ---------- niveles de detalle ----------
def une(ps, zonas=True):
    Z = ["piel", "ojos", "pelo", "superior", "inferior", "calzado"]; k = 0; R = dict(V=[], F=[], N=[], W=[], C=[], Z=[])
    for p in ps: [R[q].append(p[q]) for q in "VNWC"]; R["F"].append(p["F"] + k); R["Z"].append(np.full(len(p["V"]), Z.index(p["zona"]))); k += len(p["V"])
    return {q: np.concatenate(v) for q, v in R.items()}


def simplifica(p, n):
    import fast_simplification as fs
    if len(p["F"]) <= n: return p
    V, T = fs.simplify(p["V"].astype(np.float32), p["F"].astype(np.int32), target_count=int(n), agg=5); V = V.astype(float); d, i = cKDTree(p["V"]).query(V, k=3); w = 1 / (d + 1e-5); w /= w.sum(1, keepdims=True); q = dict(p); q.update(V=V, F=T, W=np.einsum("ij,ijk->ik", w, p["W"][i]), C=np.einsum("ij,ijk->ik", w, p["C"][i])); q["N"] = normales(V, T); return q


MALLAS = {1: dict(piel=1500, ojos=40, pelo=420, superior=900, inferior=560, calzado=110), 2: dict(piel=230, ojos=0, pelo=90, superior=230, inferior=170, calzado=36)}
def nivel(talla, k):
    ps = partes(talla)
    if k == 0: return ps
    R = []
    for p in ps:
        n = MALLAS[k][p["zona"]]
        if n: R.append(simplifica(p, n))
    return R


def carga(g, talla, k):
    zon = {}
    for p in nivel(talla, k): zon.setdefault(p["zona"], []).append(p)
    L = []
    for z, ps in zon.items(): u = une(ps); L.append(dict(u, mat=g.material(z, rug=ps[0]["rug"], doble=z in ("pelo", "superior", "inferior"))))
    g.malla(f"{talla}_LOD{k}", L); return sum(len(p["F"]) for p in L), sum(len(p["V"]) for p in L)


if __name__ == "__main__":
    from glb import GLB
    sal = sys.argv[1]; os.makedirs(sal, exist_ok=True)
    for t in sys.argv[2:] or TALLAS:
        for k in (0, 1, 2): g = GLB(t); g.esqueleto(t); n = carga(g, t, k); print(t, k, n, g.guarda(f"{sal}/{t}-LOD{k}.glb") // 1024, "KB")
    # color de partida de cada zona (lineal): el juego divide por él al teñir. Los ojos no se tiñen
    json.dump({t: {"piel": lin(PIELES[ASPECTO[t]["piel"]][0]).round(5).tolist(), "ojos": [.32, .29, .24], "pelo": lin(ASPECTO[t]["pelo"]).round(5).tolist(), "superior": lin(ASPECTO[t]["sup"]).round(5).tolist(), "inferior": lin(ASPECTO[t]["inf"]).round(5).tolist(), "calzado": lin(ASPECTO[t]["cal"]).round(5).tolist()} for t in TALLAS}, open(f"{sal}/colores.json", "w"), indent=1)
