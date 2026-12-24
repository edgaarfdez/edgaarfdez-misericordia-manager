# Poses y animaciones. Cada hueso gira respecto a su pose de reposo en ejes del mundo (coincide con un nodo glTF sin giro de reposo).
import numpy as np
from conjunto import *
FPS = 30


def rot(e, a): e = np.asarray(e, float); e = e / np.linalg.norm(e); K = np.array([[0, -e[2], e[1]], [e[2], 0, -e[0]], [-e[1], e[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def entre(a, b):
    a, b = u3(np.asarray(a, float)), u3(np.asarray(b, float)); v = np.cross(a, b); c = a @ b; s = np.linalg.norm(v); return np.eye(3) if s < 1e-9 else rot(v, np.arctan2(s, c))
def base3(a, b): a = u3(a); b = u3(b - a * (a @ b)); return np.stack([a, b, np.cross(a, b)], 1)
G2 = np.radians


class Pose:
    def __init__(s, B): s.B, s.n = B, list(B); s.R = {n: np.eye(3) for n in B}; s.t = {}      # R: giro GLOBAL; t: desplazamiento propio
    def copia(s): q = Pose(s.B); q.R = {k: v.copy() for k, v in s.R.items()}; q.t = dict(s.t); return q
    def hijos(s, n): return [m for m in s.n if s.B[m][2] == n]
    def gira(s, n, M):                                                       # aplica un giro global a n y a toda su descendencia
        s.R[n] = M @ s.R[n]; [s.gira(m, M) for m in s.hijos(n)]
    def cab(s, n):
        h, _, p = s.B[n]; return h + s.t.get(n, 0) if p is None else s.cab(p) + s.R[p] @ (h - s.B[p][0] + s.t.get(n, 0))
    def cola(s, n): h, t, _ = s.B[n]; return s.cab(n) + s.R[n] @ (t - h)
    def G(s):
        M = np.zeros((len(s.n), 4, 4)); M[:, 3, 3] = 1; C = {}
        for i, n in enumerate(s.n): h, _, p = s.B[n]; C[n] = h + s.t.get(n, 0) if p is None else C[p] + s.R[p] @ (h - s.B[p][0] + s.t.get(n, 0)); M[i, :3, :3] = s.R[n]; M[i, :3, 3] = C[n] - s.R[n] @ h
        return M
    def ik(s, a, b, obj, polo, fin=None):
        """Dos huesos: el extremo de b llega a obj con la articulación hacia polo."""
        A, E = s.cab(a), s.cab(b); F = s.cab(fin) if fin else s.cola(b); l1, l2 = np.linalg.norm(E - A), np.linalg.norm(F - E); d = obj - A; D = min(np.linalg.norm(d), (l1 + l2) * .9985); d = u3(d); c = np.clip((l1 ** 2 + D ** 2 - l2 ** 2) / (2 * l1 * D), -1, 1); p = np.asarray(polo, float); p = u3(p - d * (p @ d)); K = A + d * l1 * c + p * l1 * np.sqrt(1 - c * c); s.gira(a, entre(E - A, K - A)); E = s.cab(b); F = s.cab(fin) if fin else s.cola(b); s.gira(b, entre(F - E, A + d * D - E))


def piel(D, B, M): return {n: np.einsum("ij,ijk->ik", np.ones((len(q["V"]), 1)), (np.einsum("ij,jkl->ikl", q["W"], M) @ np.c_[q["V"], np.ones(len(q["V"]))][..., None])[:, None, :3, 0]) for n, q in D.items()}


def marco_mano(B, c, l):
    h = c["huesos"]; f = u3(B[f"dedos_01_{l}"][0] - B[f"hand_{l}"][0]); tr = h[f"index_01_{l}"][0] - h[f"pinky_01_{l}"][0]; n = np.cross(f, tr); n = n if n @ np.array([-1 if l == "l" else 1, 0, -.5]) > 0 else -n; return f, u3(n)


def agarra(P, c, l, punto, eje, hacia, grosor=.030, polo=None, cierre=(62, 70), k=.080):
    """La mano l sujeta una barra que pasa por `punto` con dirección `eje`; `hacia`: dirección aproximada muñeca->nudillos."""
    f0, n0 = marco_mano(P.B, c, l); S = c["alt"] / 1.76; e = u3(np.asarray(eje, float)); f = np.asarray(hacia, float); f = u3(f - e * (f @ e)); n = np.cross(e, f); n = n if (l == "l") == (np.cross(f0, n0) @ (c["huesos"][f"index_01_{l}"][0] - c["huesos"][f"pinky_01_{l}"][0]) * (e @ np.cross(f, n)) > 0) else n
    n = u3(n); return f0, n0, f, n


def mano(P, c, l, punto, eje_pulgar, hacia, grosor=.030, polo=(0, 0, -1), k=.088, cierre=(58, 66)):
    """eje_pulgar: sentido de la barra que queda del lado del pulgar (índice)."""
    B = P.B; S = (c["alt"] / 1.76) ** .8; f0, n0 = marco_mano(B, c, l); h = c["huesos"]; tr0 = h[f"index_01_{l}"][0] - h[f"pinky_01_{l}"][0]; q = np.sign(np.cross(f0, n0) @ tr0)
    e = u3(np.asarray(eje_pulgar, float)); f = np.asarray(hacia, float); f = u3(f - e * (f @ e)); n = np.cross(e, f) * q; n = n if np.sign(np.cross(f, n) @ e) == q else -n
    muneca = np.asarray(punto) - f * k * S - n * (grosor + .016 * S); P.ik(f"upperarm_{l}", f"lowerarm_{l}", muneca, polo, f"hand_{l}"); R = base3(f, n) @ base3(f0, n0).T; P.gira(f"hand_{l}", R @ P.R[f"hand_{l}"].T)
    ax = np.cross(f, n); P.gira(f"dedos_01_{l}", rot(ax, G2(cierre[0]))); P.gira(f"dedos_02_{l}", rot(ax, G2(cierre[1]))); P.gira(f"pulgar_{l}", rot(ax, G2(18)))


def brazo_libre(P, c, l, ab=9, fl=12, codo=20):
    """Brazo caído al costado; ab: separación, fl: hacia delante, codo: flexión."""
    s = 1 if l == "l" else -1; d = np.array([s * np.sin(G2(ab)), -np.sin(G2(fl)), -np.cos(G2(ab)) * np.cos(G2(fl))]); A, E = P.cab(f"upperarm_{l}"), P.cab(f"lowerarm_{l}"); P.gira(f"upperarm_{l}", entre(E - A, d)); E, F = P.cab(f"lowerarm_{l}"), P.cab(f"hand_{l}"); a = G2(fl + codo); P.gira(f"lowerarm_{l}", entre(F - E, [s * .03, -np.sin(a), -np.cos(a)])); f0, n0 = marco_mano(P.B, c, l); P.gira(f"hand_{l}", base3([0, -np.sin(a * .8), -np.cos(a * .8)], [-s, 0, 0]) @ base3(f0, n0).T @ P.R[f"hand_{l}"].T)
    ax = np.cross(P.R[f"hand_{l}"] @ f0, P.R[f"hand_{l}"] @ n0); P.gira(f"dedos_01_{l}", rot(ax, G2(22))); P.gira(f"dedos_02_{l}", rot(ax, G2(28)))


def lleva_cirio(P, c, lado):
    """lado=+1: el centro de la calle queda a su izquierda (+X); el hachón se inclina hacia dentro y hacia delante."""
    S = c["alt"] / 1.76; e = u3(np.array([lado * .60, -.36, .70])); b = P.cab("spine_03"); o = P.B["objeto"][0]; g = b + np.array([lado * .035, -.335, -.10]) * S; P.t["objeto"] = P.R["spine_03"].T @ (g - b) - (o - P.B["spine_03"][0]); P.gira("objeto", entre([0, 0, 1.], e)); alta, baja = ("l", "r") if lado > 0 else ("r", "l")
    mano(P, c, alta, g + e * .10 * S, e, [-lado * .9, -.35, -.1], polo=[lado * .8, .15, -.8]); mano(P, c, baja, g - e * .115 * S, e, [lado * .8, -.75, .1], polo=[-lado * .8, .35, -.7])


def lleva_varal(P, c, lado):
    """Portador: varal sobre el hombro `lado` (+1 izquierdo), mano de ese lado arriba sujetándolo y la otra caída."""
    a, b = ("l", "r") if lado > 0 else ("r", "l"); S = c["alt"] / 1.76; h = P.cab(f"upperarm_{a}"); mano(P, c, a, h + np.array([-lado * .02, -.27, .075]) * S, [0, -1, 0.], [-lado * .35, 0, 1.], grosor=.035, polo=[lado * .55, -.2, -.8], cierre=(40, 50)); brazo_libre(P, c, b, 10, 10, 18)


def lleva_cruz(P, c):
    """Cruz de guía vertical por delante, con las dos manos."""
    S = c["alt"] / 1.76; b = P.cab("spine_03"); g = b + np.array([0, -.36, -.06]) * S; e = np.array([0, 0, 1.]); mano(P, c, "r", g + e * .12 * S, e, [.9, -.35, 0], grosor=.045, polo=[-.8, .2, -.8]); mano(P, c, "l", g - e * .16 * S, e, [-.9, -.35, 0], grosor=.045, polo=[.8, .2, -.8])


# ---------- piernas y telas ----------
class Marcha:
    def __init__(s, c, B, D, ciclo=1.6, paso=.42, brazos=None):
        s.c, s.B, s.S = c, B, c["alt"] / 1.76; s.T, s.pas, s.br = ciclo, paso * s.S, brazos; s.nf = int(round(ciclo * FPS)); W = D["_piernas"]; s.pp = W
    def cuerpo(s, u, amp=1.):
        """u en [0,1): fase. Devuelve la pose de cuerpo y piernas, sin telas."""
        P = Pose(s.B); w = 2 * np.pi * u; S = s.S; P.t["pelvis"] = np.array([.013 * np.sin(w) * amp, 0, -.012 - .008 * np.cos(2 * w) * amp]) * S; P.gira("pelvis", rot([0, 0, 1], G2(3.) * np.sin(w + .9) * amp) @ rot([0, 1, 0], G2(-1.2) * np.sin(w) * amp)); P.gira("spine_02", rot([0, 0, 1], G2(-4.) * np.sin(w + .9) * amp) @ rot([1, 0, 0], G2(1.5))); P.gira("neck_01", rot([0, 0, 1], G2(1.) * np.sin(w + .9) * amp) @ rot([1, 0, 0], G2(.8) * np.sin(2 * w) * amp))
        for l, d in (("l", 0.), ("r", .5)):
            v = (u + d) % 1; ap = .62; h0 = s.B[f"foot_{l}"][0]; L = s.pas * 2 * ap
            if v < ap: q = v / ap; y = -L / 2 + L * q; z = .0 + .030 * suave((q - .80) / .20); pit = -10 * (1 - suave(q / .16)) + 20 * suave((q - .72) / .28)
            else: q = (v - ap) / (1 - ap); y = L / 2 - L * (q * q * (3 - 2 * q)); z = .030 * (1 - q) + .055 * np.sin(np.pi * q); pit = 20 * (1 - suave(q / .7)) - 10 * suave((q - .5) / .5)
            t = h0 + np.array([0, y * amp, z * amp]) * [1, 1, S]; P.ik(f"thigh_{l}", f"calf_{l}", t, [0, -1, 0], f"foot_{l}"); pit *= amp; P.gira(f"foot_{l}", rot([1, 0, 0], G2(pit)) @ P.R[f"foot_{l}"].T)
            if pit > 0: P.gira(f"ball_{l}", rot([1, 0, 0], G2(-pit * .8)))
        return P
    def clip(s, amp=1., nf=None, vueltas=5):
        n = nf or s.nf; base = [s.cuerpo(i / n, amp) for i in range(n)]
        for P in base: s.br and s.br(P, s.c)
        return telas(s, base, vueltas, amp)


def telas(s, base, vueltas, amp):
    """Resuelve los huesos de tela: separación mínima respecto a las piernas + inercia (muelle amortiguado), en bucle."""
    B, S, n, dt = s.B, s.S, len(base), 1 / FPS; pts, PW = s.pp; Mg = [P.G() for P in base]; ph = np.c_[pts, np.ones(len(pts))]
    def marco(P): return P.cab("pelvis"), P.R["pelvis"]
    pel0 = B["pelvis"][0]; K = [(B[f"falda_{k}_a"], B[f"falda_{k}_b"]) for k in range(NF)]; cen = np.mean([a[0] for a, _ in K], 0); nec = np.zeros((n, NF, 2))
    for i, P in enumerate(base):
        q = (np.einsum("ij,jkl->ikl", PW, Mg[i]) @ ph[..., None])[:, :3, 0]; h, R = marco(P); q = (q - h) @ R + pel0
        for k, (a, b) in enumerate(K):
            for m, (e, za, zb) in enumerate(((a[1], .17, .20), (b[1], .16, .22))):
                d = e[:2] - cen[:2]; r0 = np.linalg.norm(d); d /= r0; z = (q[:, 2] < e[2] + zb * S) & (q[:, 2] > e[2] - za * S); v = q[z, :2] - cen[:2]; pr = v @ d; la = np.abs(v @ [-d[1], d[0]]); ok = (pr > 0) & (la < .62 * pr + .03); f = np.where(m == 1, 1, 1); nec[i, k, m] = max(0, ((pr + la * .08) * ok).max(initial=0) + (.010 if S > .95 else .020 if S > .85 else .034) * S - r0 * .985)
    vec = lambda A: np.maximum(A, .62 * np.maximum(np.roll(A, 1, 1), np.roll(A, -1, 1))); nec = vec(nec)
    # muelle: la tela persigue la separación pedida, nunca por debajo de ella
    x = nec.mean(0); v = np.zeros_like(x); out = np.zeros_like(nec); com = np.array([P.cab("pelvis") for P in base]); az = np.arctan2(*np.array([[a[1][0] - cen[0], a[1][1] - cen[1]] for a, _ in K]).T[::-1]); vaiven = .010 * S * amp
    for r in range(vueltas):
        for i in range(n):
            w = 2 * np.pi * i / n; obj = nec[i] + vaiven * np.stack([.5 * np.sin(w * 2 - .6 + az), np.sin(w * 2 - 1.3 + az)], 1); 
            for _ in range(4): ac = 95 * (obj - x) - 13 * v; v += ac * dt / 4; x = x + v * dt / 4; m = x < nec[i]; x = np.where(m, nec[i], x); v = np.where(m, np.maximum(v, 0), v)
            out[i] = x
    capa_n = np.zeros((n, NCAPA, 2)); s.rcapa = []; Vc = s.vcapa
    for k in range(NCAPA):                                       # radio útil de la capa en cada sector: el de sus pliegues hundidos
        r = {}
        for z in "ab": e = B[f"capa_{k}_{z}"][1]; d = u3(e[:2] - cen[:2]); al = np.abs(Vc[:, 2] - e[2]) < .16 * S; v = Vc[al, :2] - cen[:2]; pr = v @ d; la = np.abs(v @ [-d[1], d[0]]); ok = (pr > 0) & (la < .42 * pr); r[z] = min(np.linalg.norm(e[:2] - cen[:2]), np.quantile((pr + .22 * la)[ok], .04)) if ok.any() else np.linalg.norm(e[:2] - cen[:2])
        s.rcapa.append(r)
    for i, P in enumerate(base):
        h, R = marco(P); w = 2 * np.pi * i / n; P.R["llama"] = rot([1, .3, 0], G2(5 * np.sin(w * 3) + 3 * np.sin(w * 7 + 1)))
        for k, (a, b) in enumerate(K):
            d = np.r_[a[1][:2] - cen[:2], 0]; d = R @ u3(d); t = np.cross(R @ np.array([0, 0, -1.]), d); la, lb = np.linalg.norm(a[1] - a[0]), np.linalg.norm(b[1] - b[0]); A1 = np.arcsin(np.clip(out[i, k, 0] / la, -.2, .8)); A2 = np.arcsin(np.clip((out[i, k, 1] - out[i, k, 0]) / lb, -.45, .8)); P.R[f"falda_{k}_a"] = rot(t, A1) @ R; P.R[f"falda_{k}_b"] = rot(t, A2) @ R
        # capa: separación mínima respecto a la falda ya movida, por cadenas
        fp, fW = s.falda; M = P.G(); q = (np.einsum("ij,jkl->ikl", fW, M) @ np.c_[fp, np.ones(len(fp))][..., None])[:, :3, 0]; q = (q - h) @ R + pel0
        for k in range(NCAPA):
            u = []
            for z in "ab":
                e = B[f"capa_{k}_{z}"][1]; d = e[:2] - cen[:2]; r0 = np.linalg.norm(d); d = d / r0; al = (np.abs(q[:, 2] - e[2]) < .20 * S) | ((z == "b") & (q[:, 2] < e[2] + .2 * S)); v = q[al, :2] - cen[:2]; pr = v @ d; la = np.abs(v @ [-d[1], d[0]]); ok = (pr > 0) & (la < .55 * pr); u.append(max(0., ((pr + .22 * la) * ok).max(initial=0) + .016 * S - s.rcapa[k][z]))
            capa_n[i, k] = u
        # cíngulo: apoyado sobre la falda del costado derecho
        k0 = (pt.N - 17) / (pt.N / NF); a_, b_ = int(k0) % NF, (int(k0) + 1) % NF; f = k0 - int(k0); u = out[i, a_] * (1 - f) + out[i, b_] * f; e = B["cingulo_c"][1]; d = R @ u3(np.r_[e[:2] - cen[:2], 0]); t = np.cross(R @ np.array([0, 0, -1.]), d); L = np.linalg.norm(B["cingulo_c"][1] - B["cingulo_a"][0]); lf = np.linalg.norm(K[a_][0][1] - K[a_][0][0]); an = np.arcsin(min(.6, u[0] / lf)) * 1.12 + G2(1.0)
        for q, m in zip("abc", (.8, 1.05, 1.1)): P.R[f"cingulo_{q}"] = rot(t, an * m) @ rot(d, G2(1.6 * m) * np.sin(w - .8) * amp) @ R
        H = P.R["head"]; P.R["capuz_cono"] = rot([1, 0, 0], G2(.7) * np.sin(2 * w - .8) * amp) @ rot([0, 1, 0], G2(.8) * np.sin(w - .7) * amp) @ H
        for s_ in ("rabo", "rabolargo"):
            for q, m in zip("abc", (.6, 1.6, 2.6)): P.R[f"{s_}_{q}"] = rot([0, 1, 0], G2(m) * np.sin(w - .5 - m * .3) * amp) @ rot([1, 0, 0], G2(m * .7) * (np.sin(2 * w - 1 - m * .3)) * amp) @ H
    capa_n = np.maximum(capa_n, .7 * np.maximum(np.pad(capa_n, ((0, 0), (1, 0), (0, 0)), mode="edge")[:, :-1], np.pad(capa_n, ((0, 0), (0, 1), (0, 0)), mode="edge")[:, 1:])); x = capa_n.max(0); v = x * 0
    for r in range(vueltas):
        for i in range(n):
            for _ in range(4): v += (60 * (capa_n[i] - x) - 11 * v) * dt / 4; x = x + v * dt / 4; m = x < capa_n[i]; x = np.where(m, capa_n[i], x); v = np.where(m, np.maximum(v, 0), v)
            P = base[i]; R = P.R["pelvis"]
            for k in range(NCAPA): e = B[f"capa_{k}_a"][1]; d = R @ u3(np.r_[e[:2] - cen[:2], 0]); t = np.cross(R @ np.array([0, 0, -1.]), d); la, lb = [np.linalg.norm(B[f"capa_{k}_{z}"][1] - B[f"capa_{k}_{z}"][0]) for z in "ab"]; P.R[f"capa_{k}_a"] = rot(t, np.arcsin(min(.6, x[k, 0] / la))) @ R; P.R[f"capa_{k}_b"] = rot(t, np.arcsin(np.clip((x[k, 1] - x[k, 0]) / lb, -.3, .7))) @ R
    return base


def piernas(c, P, D):
    """Puntos de piernas, pantalón y calzado contra los que se protege la falda."""
    WB = reduce(c, P); w = WB[:, [P.i[f"{n}_{l}"] for l in LADO for n in ("thigh", "calf")]].sum(1) > .8; V = c["V"][w][::4]; N = normales(c["V"], c["F"])[w][::4]; Q = [V + N * .012] + [D[n]["V"] for n in ("Pantalon", "Zapatos")]; return np.vstack(Q), np.vstack([WB[w][::4], D["Pantalon"]["W"], D["Zapatos"]["W"]])


CLIPS = {   # nombre: (amplitud de marcha, brazos, fotogramas)
    "andar_hachon_izq": (1., lambda P, c: lleva_cirio(P, c, 1), None), "andar_hachon_der": (1., lambda P, c: lleva_cirio(P, c, -1), None),
    "andar_portador_izq": (.62, lambda P, c: lleva_varal(P, c, 1), None), "andar_portador_der": (.62, lambda P, c: lleva_varal(P, c, -1), None),
    "andar_cruz_guia": (.62, lleva_cruz, None), "andar_libre": (1., "libre", None),
    "parado_hachon_izq": (.0, lambda P, c: lleva_cirio(P, c, 1), 90), "parado_hachon_der": (.0, lambda P, c: lleva_cirio(P, c, -1), 90), "parado": (.0, "libre", 90),
}


def anima(c, B, P, D, nombre):
    amp, br, nf = CLIPS[nombre]; D = dict(D); D["_piernas"] = piernas(c, P, D); M = Marcha(c, B, D); Vt, Wt = [np.vstack([D[n][q] for n in ("Tunica_Bajo_Capa", "Pantalon", "Zapatos")]) for q in "VW"]; z = (Vt[:, 1] > -.03) & (Vt[:, 2] < .5 * c["alt"]); pa = max(1, z.sum() // 900); M.vcapa = D["Capa"]["V"]; M.falda = (Vt[z][::pa], Wt[z][::pa]); k = [0]
    if br == "libre":
        def br(Q, c):
            w = 2 * np.pi * k[0] / (nf or M.nf); k[0] += 1
            for l, s in (("l", 1), ("r", -1)): brazo_libre(Q, c, l, 9, 8 + s * 9 * np.sin(w + .9) * amp * -1, 16)
    M.br = br; Q = M.clip(amp, nf)
    if amp == 0:                                                                # respiración
        for i, q in enumerate(Q): w = 2 * np.pi * i / len(Q); q.gira("spine_03", rot([1, 0, 0], G2(-.5) * np.sin(w))); q.gira("capuz_cono", rot([0, 1, 0], G2(.35) * np.sin(w)))
    return Q


def dentro(c, B, P, D, Q):
    """Atravesamientos: puntos de pierna que quedan fuera de la túnica, por altura. Devuelve (número, máximo en mm) por fotograma."""
    from mathutils.bvhtree import BVHTree; from mathutils import Vector
    pts, W = piernas(c, P, D); T = {"T": D["Tunica"]}; bajo = B["falda_0_b"][1][2]; r = []
    for q in Q:
        M = q.G(); v = piel(T, B, M)["T"]; t = BVHTree.FromPolygons([Vector(a) for a in v], D["Tunica"]["F"]); p = (np.einsum("ij,jkl->ikl", W, M) @ np.c_[pts, np.ones(len(pts))][..., None])[:, :3, 0]; cz = q.cab("pelvis"); n = m = 0
        for a in p:
            if a[2] < bajo + .015: continue
            o = np.array([cz[0], cz[1], a[2]]); d = a - o; L = np.linalg.norm(d); h = t.ray_cast(Vector(o), Vector(d / L), L)
            if h[0] is not None: n += 1; m = max(m, L - h[3])
        r.append((n, m * 1000))
    return r


if __name__ == "__main__":
    c, B, P, D = monta("hombre", 0)
    for n in ("andar_hachon_izq", "andar_portador_izq", "parado"): Q = anima(c, B, P, D, n); r = dentro(c, B, P, D, Q[::4]); print(n, len(Q), "puntos fuera:", [a for a, _ in r], "máx mm", round(max(b for _, b in r), 1))
