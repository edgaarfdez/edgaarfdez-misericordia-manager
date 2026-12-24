# Movimiento: lectura de capturas BVH, adaptación al esqueleto común, bucles, apoyo de pies y cinemática inversa.
# Todo va vectorizado por fotogramas. R guarda giros GLOBALES respecto a la pose de referencia.
import os, functools, glob
import numpy as np
from scipy.ndimage import gaussian_filter1d, binary_closing, binary_opening, maximum_filter1d
from scipy.spatial.transform import Rotation as Q
from esqueleto import HUESOS, IH, PADRES, LADOS, reposo, cuerpo, giro, u3
FPS = 30
CMU = os.environ.get("CMU_DATA", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "ext", "cmu-mocap", "data"))
PA = [IH[p] if p else -1 for p in PADRES.values()]
G = np.radians
suave = lambda t: (lambda x: x * x * x * (x * (6 * x - 15) + 10))(np.clip(t, 0, 1))      # quíntica: arranque y llegada sin tirones
HIJOS = {n: [m for m in HUESOS if PADRES[m] == n] for n in HUESOS}


def desc(n): return [n] + [k for h in HIJOS[n] for k in desc(h)]
DESC = {n: [IH[k] for k in desc(n)] for n in HUESOS}


def entre(a, b):
    """Giro mínimo que lleva a sobre b, por filas."""
    a, b = u3(np.asarray(a, float)), u3(np.asarray(b, float)); a, b = np.broadcast_arrays(a, b); v = np.cross(a, b); c = (a * b).sum(-1); s = np.linalg.norm(v, axis=-1)
    e = np.where(s[..., None] < 1e-8, [1., 0, 0], v / np.maximum(s, 1e-12)[..., None]); return giro(e, np.arctan2(s, c))
def orto(M):
    a = u3(M[..., :, 0]); b = M[..., :, 1]; b = u3(b - a * (a * b).sum(-1, keepdims=True)); return np.stack([a, b, np.cross(a, b)], -1)
def base3(a, b): a = u3(np.asarray(a, float)); b = np.asarray(b, float); a, b = np.broadcast_arrays(a, b); b = u3(b - a * (a * b).sum(-1, keepdims=True)); return np.stack([a, b, np.cross(a, b)], -1)
def pot(M, w):
    """Potencia de un giro: M^w."""
    s = M.shape[:-2]; r = Q.from_matrix(M.reshape(-1, 3, 3)).as_rotvec().reshape(s + (3,)); w = np.broadcast_to(np.asarray(w, float), s); return Q.from_rotvec((r * w[..., None]).reshape(-1, 3)).as_matrix().reshape(s + (3, 3))
def inter(A, B, w): return pot(B @ np.swapaxes(A, -1, -2), w) @ A
T_ = lambda M: np.swapaxes(M, -1, -2)
ap = lambda M, v: np.einsum("...ij,...j->...i", M, v)


class Anim:
    def __init__(s, talla, F): s.talla, s.F = talla, F; s.h, s.c, s.o = reposo(talla); s.S = cuerpo(talla)["S"]; s.R = np.tile(np.eye(3), (F, len(HUESOS), 1, 1)); s.pel = np.tile(s.h[IH["pelvis"]], (F, 1)); s.root = np.zeros((F, 3)); s.yaw = np.zeros(F); s.obj = None; s.meta = {}
    def copia(s): q = Anim(s.talla, s.F); q.R, q.pel, q.root, q.yaw, q.obj, q.meta = s.R.copy(), s.pel.copy(), s.root.copy(), s.yaw.copy(), None if s.obj is None else s.obj.copy(), dict(s.meta); [setattr(q, k, getattr(s, k)) for k in ('vel', 'd', 'contacto', 'k', 'sube') if hasattr(s, k)]; return q
    def toma(s, idx): q = s.copia(); idx = np.asarray(idx); q.F = len(idx); q.R, q.pel, q.root, q.yaw = s.R[idx], s.pel[idx], s.root[idx], s.yaw[idx]; q.obj = None if s.obj is None else s.obj[idx]; return q
    def fk(s):
        C = np.zeros((s.F, len(HUESOS), 3)); C[:, 0] = s.root; C[:, 1] = s.pel
        for i in range(2, len(HUESOS)): C[:, i] = C[:, PA[i]] + s.R[:, PA[i]] @ s.o[i]
        if s.obj is not None: C[:, IH["objeto"]] = s.obj
        return C
    def cab(s, n):
        cad = [];
        while n not in ("pelvis", "Root"): cad.append(n); n = PADRES[n]
        x = (s.pel if n == "pelvis" else s.root).copy()
        for m in cad[::-1]: x = x + s.R[:, IH[PADRES[m]]] @ s.o[IH[m]]
        return x
    def gira(s, n, M): j = DESC[n]; s.R[:, j] = (M[:, None] if M.ndim == 3 else M) @ s.R[:, j]; return s
    def local(s): L = s.R.copy(); L[:, 1:] = T_(s.R[:, PA[1:]]) @ s.R[:, 1:]; return L
    def de_local(s, L):
        s.R = L.copy()
        for i in range(1, len(HUESOS)): s.R[:, i] = s.R[:, PA[i]] @ L[:, i]
        return s
    def mundo(s, M, d=0, solo=None):
        """Mueve el conjunto con un giro vertical M y un desplazamiento d."""
        s.R[:, 1:] = M @ s.R[:, 1:]; s.pel = s.pel @ M.T + d; return s
    # --- cinemática inversa de dos huesos ---
    def ik(s, a, b, fin, obj, polo, w=1.):
        """El hueso `fin` (hijo de b) llega a obj; la articulación apunta hacia `polo` (vector). w: 0..1."""
        A, E, F_ = s.cab(a), s.cab(b), s.cab(fin); obj = F_ + (np.asarray(obj) - F_) * np.broadcast_to(np.asarray(w, float), (s.F,))[:, None]; l1, l2 = np.linalg.norm(E[0] - A[0]), np.linalg.norm(F_[0] - E[0]); d = obj - A; D = np.linalg.norm(d, axis=1); D = np.clip(D, abs(l1 - l2) * 1.05 + 1e-4, (l1 + l2) * .9985); d = u3(d)
        c = np.clip((l1 ** 2 + D ** 2 - l2 ** 2) / (2 * l1 * D), -1, 1); p = np.broadcast_to(np.asarray(polo, float), d.shape); p = u3(p - d * (p * d).sum(1, keepdims=True)); K = A + d * (l1 * c)[:, None] + p * (l1 * np.sqrt(1 - c * c))[:, None]
        s.gira(a, entre(E - A, K - A)); E = s.cab(b); F_ = s.cab(fin); s.gira(b, entre(F_ - E, A + d * D[:, None] - E)); return s


# ---------- capturas ----------
MAPA = {"pelvis": "Hips", "spine_01": "LowerBack", "spine_02": "Spine", "spine_03": "Spine1", "neck_01": "Neck1", "head": "Head"}
for l, L in (("l", "Left"), ("r", "Right")): MAPA.update({f"clavicle_{l}": L + "Shoulder", f"upperarm_{l}": L + "Arm", f"lowerarm_{l}": L + "ForeArm", f"hand_{l}": L + "Hand", f"thigh_{l}": L + "UpLeg", f"calf_{l}": L + "Leg", f"foot_{l}": L + "Foot", f"ball_{l}": L + "ToeBase"})
SIG = {"clavicle": "Arm", "upperarm": "ForeArm", "lowerarm": "Hand", "hand": "FingerBase", "thigh": "Leg", "calf": "Foot"}
CB = np.array([[1, 0, 0], [0, 0, -1.], [0, 1, 0]])


@functools.lru_cache(16)
def bvh(clave, sig=.020):
    f = glob.glob(f"{CMU}/*/{clave}.bvh")
    if not f: import subprocess; p = f"data/{int(clave.split('_')[0]):03d}/{clave}.bvh"; subprocess.run(["git", "checkout", "HEAD", "--", p], cwd=os.path.dirname(CMU), check=True, capture_output=True); f = [os.path.join(os.path.dirname(CMU), p)]      # copia parcial: se baja solo lo que se usa
    f = f[0]; nom, pad, off, can, pila, k = [], [], [], [], [], 0; L = open(f).read().split("\n"); i = 0
    while not L[i].startswith("MOTION"):
        t = L[i].split()
        if t and t[0] in ("ROOT", "JOINT", "End"): nom.append(t[1] if t[0] != "End" else "fin_" + nom[pila[-1]]); pad.append(pila[-1] if pila else -1); can.append(None)
        elif t and t[0] == "{": pila.append(len(nom) - 1)
        elif t and t[0] == "}": pila.pop()
        elif t and t[0] == "OFFSET": off.append([float(x) for x in t[1:4]])
        elif t and t[0] == "CHANNELS": can[len(nom) - 1] = (k, int(t[1])); k += int(t[1])
        i += 1
    dt = float(L[i + 2].split()[2]); X = np.array([np.fromstring(x, sep=" ") for x in L[i + 3:] if x.strip()]); n = len(X); R = np.zeros((n, len(nom), 3, 3)); C = np.zeros((n, len(nom), 3))
    for j, c in enumerate(can):
        o = np.array(off[j]); l = Q.from_euler("ZYX", X[:, c[0] + c[1] - 3:c[0] + c[1]], degrees=True).as_matrix() if c else np.eye(3)
        if pad[j] < 0: R[:, j] = l; C[:, j] = X[:, :3]
        else: R[:, j] = R[:, pad[j]] @ l; C[:, j] = C[:, pad[j]] + R[:, pad[j]] @ o
    R = CB @ R @ CB.T; C = C @ CB.T; ix = {m: j for j, m in enumerate(nom)}; T0R, T0C = R[0].copy(), C[0].copy(); R, C = R[1:], C[1:]; fs = 1 / dt
    if sig: R = orto(gaussian_filter1d(R, sig * fs, axis=0, mode="nearest")); C = gaussian_filter1d(C, sig * fs, axis=0, mode="nearest")
    p = int(round(fs / FPS)); return dict(R=R[::p], C=C[::p], T0R=T0R, T0C=T0C, ix=ix)


@functools.lru_cache(64)
def adapta(clave, talla, a=0., b=None, sig=.020, cabeza=0., brazos=0., tronco=0.):
    """Captura -> esqueleto común. a, b en segundos. cabeza, brazos, tronco: correcciones de calibración en grados."""
    m = bvh(clave, sig); ia = int(a * FPS); ib = int(b * FPS) if b else len(m["R"]); R, C, T0R, T0C, ix = m["R"][ia:ib], m["C"][ia:ib], m["T0R"], m["T0C"], m["ix"]; s = Anim(talla, len(R)); D = R @ T_(T0R)[None]; dref = {}
    for n in ("clavicle", "upperarm", "lowerarm", "hand", "thigh", "calf"):
        for l in LADOS: h = {"clavicle": "upperarm", "upperarm": "lowerarm", "lowerarm": "hand", "hand": "dedos_01", "thigh": "calf", "calf": "foot"}[n]; dref[f"{n}_{l}"] = u3(s.h[IH[f"{h}_{l}"]] - s.h[IH[f"{n}_{l}"]])
    for n, j in MAPA.items():
        A = np.eye(3); b_ = n.split("_")[0]; l = n[-1]
        if b_ in ("thigh", "calf", "upperarm", "lowerarm", "hand"):
            L = "Left" if l == "l" else "Right"
            for q in {"thigh": ["thigh"], "calf": ["thigh", "calf"], "upperarm": ["upperarm"], "lowerarm": ["upperarm", "lowerarm"], "hand": ["upperarm", "lowerarm", "hand"]}[b_]:
                e = {"hand": ("LeftHandIndex1" if l == "l" else "RightHandIndex1")}.get(q, L + SIG[q]); d = u3(T0C[ix[e]] - T0C[ix[MAPA[f"{q}_{l}"]]]) if q != "hand" else u3(T0C[ix[L + "Hand"]] - T0C[ix[L + "ForeArm"]]); A = entre(A @ dref[f"{q}_{l}"], d) @ A
        s.R[:, IH[n]] = D[:, ix[j]] @ A
    for l in LADOS:
        for n in ("indice_01", "indice_02", "dedos_01", "dedos_02", "pulgar", "pulgar_02"): s.R[:, IH[f"{n}_{l}"]] = s.R[:, IH[f"hand_{l}"]]
        for g, h in (("giro_brazo", "upperarm"), ("giro_antebrazo", "lowerarm")): s.R[:, IH[f"{g}_{l}"]] = s.R[:, IH[f"{h}_{l}"]]
    s.R[:, IH["objeto"]] = s.R[:, IH["spine_03"]]
    ls = sum(np.linalg.norm(T0C[ix[x]] - T0C[ix[y]]) for x, y in (("LeftUpLeg", "LeftLeg"), ("LeftLeg", "LeftFoot"))); lt = sum(np.linalg.norm(s.h[IH[x]] - s.h[IH[y]]) for x, y in (("thigh_l", "calf_l"), ("calf_l", "foot_l"))); k = lt / ls
    mid = (C[:, ix["LeftUpLeg"]] + C[:, ix["RightUpLeg"]]) / 2 * k; mr = (s.h[IH["thigh_l"]] + s.h[IH["thigh_r"]]) / 2 - s.h[IH["pelvis"]]; s.pel = mid - s.R[:, IH["pelvis"]] @ mr
    if tronco: s.gira("spine_01", _lat(s, "pelvis", tronco))
    if cabeza: s.gira("neck_01", _lat(s, "spine_03", cabeza * .5)); s.gira("head", _lat(s, "spine_03", cabeza * .5))
    if brazos:
        for l, g in (("l", 1), ("r", -1)): ax = s.R[:, IH["spine_03"]] @ np.array([0, 1., 0]); s.gira(f"upperarm_{l}", giro(ax, G(-g * brazos)))
    # la cadera de las capturas está adelantada: se devuelven los tobillos a su sitio bajo el cuerpo
    y = rumbo(s, 6); f = np.stack([np.sin(y), -np.cos(y), 0 * y], 1); x = {l: s.cab(f"foot_{l}") + f * sesgo(clave) * lt for l in LADOS}
    for l in LADOS: pierna(s, l, x[l], s.R[:, IH[f"foot_{l}"]].copy(), 0.)
    s.meta["fuente"] = clave; s.k = k; return s


TOBILLO = -.045          # de pie, el tobillo queda unos 4 cm por detrás del centro de la cadera (fracción del largo de pierna)
@functools.lru_cache(None)
def sesgo(clave):
    """Adelanto fijo de la cadera en cada captura (fracción del largo de pierna), medido donde el sujeto está quieto."""
    m = bvh(clave, .05); ix, C = m["ix"], m["C"]; f = m["R"][:, ix["Hips"]] @ m["T0R"][ix["Hips"]].T @ np.array([0, -1., 0]); f = u3(f * [1, 1, 0]); L = np.linalg.norm(C[0, ix["LeftUpLeg"]] - C[0, ix["LeftLeg"]]) + np.linalg.norm(C[0, ix["LeftFoot"]] - C[0, ix["LeftLeg"]])
    v = lambda n: np.linalg.norm(np.gradient(C[:, ix[n]], axis=0), axis=1) * FPS / L * .87; q = (v("Hips") < .15) & (v("LeftFoot") < .12) & (v("RightFoot") < .12) & (C[:, ix["Hips"], 2] > .93 * np.percentile(C[:, ix["Hips"], 2], 95))
    if q.sum() < 1.5 * FPS: return .050
    d = np.mean([((C[q][:, ix[S + "Foot"]] - C[q][:, ix[S + "UpLeg"]]) * f[q]).sum(1).mean() for S in ("Left", "Right")]) / L; return float(np.clip(TOBILLO - d, .03, .10))


def _lat(s, n, g): return giro(s.R[:, IH[n]] @ np.array([1., 0, 0]), G(g) * np.ones(s.F))


def rumbo(s, sig=0):
    """Rumbo de la pelvis (0 = frente -Y), continuo."""
    f = s.R[:, IH["pelvis"]] @ np.array([0, -1., 0]); y = np.unwrap(np.arctan2(f[:, 0], -f[:, 1])); return gaussian_filter1d(y, sig, mode="nearest") if sig else y


# ---------- pies ----------
def puntos_pie(s, l):
    a, b = s.h[IH[f"foot_{l}"]], s.h[IH[f"ball_{l}"]]; return np.array([a[0], a[1] + .045 * s.S, 0]) - a, np.array([b[0], b[1], 0]) - a, np.array([b[0], b[1] - .075 * s.S, 0]) - a     # talón, bola, punta (suelo) respecto al tobillo


def contactos(s, vmax=.45, zmax=.05, zt=None):
    C = {}
    for l in LADOS:
        a = s.cab(f"foot_{l}"); R = s.R[:, IH[f"foot_{l}"]]; t, b, _ = puntos_pie(s, l); r = []
        for p in (t, b): x = a + R @ p; v = np.linalg.norm(np.gradient(x[:, :2], axis=0), axis=1) * FPS; vz = np.abs(np.gradient(x[:, 2])) * FPS; z = x[:, 2] - (0 if zt is None else zt); c = (v < vmax) & (z < zmax * s.S) & (vz < vmax * 1.2); r.append(binary_opening(binary_closing(np.pad(c, 4, mode="edge"), np.ones(4)), np.ones(3))[4:-4])
        C[l] = np.array(r)
    return C


def suelo(s, q=6):
    """Pone la planta a ras de suelo y corrige el cabeceo y alabeo fijos del pie de cada captura."""
    for _ in range(2):
        z = np.min([(s.cab(f"foot_{l}") + s.R[:, IH[f"foot_{l}"]] @ p)[:, 2] for l in LADOS for p in puntos_pie(s, l)[:2]], 0); s.pel[:, 2] -= np.percentile(z, q); C = contactos(s, .25, .06)
        for l in LADOS:
            m = C[l].all(0)
            if m.sum() < 4: m = C[l].any(0)
            if m.sum() < 4: continue
            n = u3((s.R[m][:, IH[f"foot_{l}"]] @ np.array([0, 0, 1.])).mean(0)); Rm = s.R[m][:, IH[f"foot_{l}"]].mean(0); loc = Rm.T @ np.array([0, 0, 1.]); M = entre(np.array([0, 0, 1.]), u3(loc)); j = [IH[f"foot_{l}"], IH[f"ball_{l}"]]; s.R[:, j] = s.R[:, j] @ M
    return s


def tramos(c):
    d = np.diff(np.r_[0, c.astype(int), 0]); return list(zip(np.where(d == 1)[0], np.where(d == -1)[0]))


def apoya(s, ciclo=False, C=None, polo_pie=.35, ancla=None, alcance=.996, llano=True, zsuelo=None, vuelo=0., alza=.022):
    """Fija cada pie mientras apoya (sin deslizar), reparte la corrección en el vuelo y recoloca las piernas por IK.
    ciclo: el movimiento ya viene repetido, se tratan bordes por continuidad. ancla(l, i, p, yaw)->p, yaw permite forzar el sitio del apoyo."""
    C = C or contactos(s); obj = {}
    for l in LADOS:
        jf = IH[f"foot_{l}"]; a = s.cab(f"foot_{l}"); R = s.R[:, jf].copy(); t, b, pu = puntos_pie(s, l); ct, cb = C[l]; u = ct | cb; d = np.zeros((s.F, 3)); hay = np.zeros(s.F, bool); Rn = R.copy()
        f = R @ np.array([0, -1., 0]); yw = np.arctan2(f[:, 0], -f[:, 1]); am = np.zeros((s.F, 3))
        for i, j in tramos(u):
            q = np.arange(i, j); am_b = cb[q]; am_t = ct[q]; pl = am_b & am_t; ref = pl if pl.any() else np.ones(len(q), bool); y = np.arctan2(np.sin(yw[q][ref]).mean(), np.cos(yw[q][ref]).mean()); Rz = giro([0, 0, 1.], y)
            xb = (a[q] + R[q] @ b)[am_b] if am_b.any() else None; xt = (a[q] + R[q] @ t)[am_t] if am_t.any() else None
            p = np.median(xb, 0) if xb is not None and (xt is None or am_b.sum() >= .5 * am_t.sum()) else np.median(xt, 0) + Rz @ (b - t); z = 0. if zsuelo is None else zsuelo(l, p); p = np.array([p[0], p[1], z])
            if ancla: p, y = ancla(l, (i, j), p, y); Rz = giro([0, 0, 1.], y)
            pt = p + Rz @ (t - b)
            w = gaussian_filter1d(np.pad(pl.astype(float), 6, mode="edge"), 1.2)[6:-6]; w = np.where(pl, np.maximum(w, .75), w * .8); w = gaussian_filter1d(np.pad(w, 3, mode="edge"), .6)[3:-3]
            if llano: Rn[q] = inter(R[q], np.broadcast_to(Rz, (len(q), 3, 3)), w)
            zz = (Rn[q] @ t)[:, 2] - (Rn[q] @ b)[:, 2]; k = suave(np.clip(.5 + zz / (.03 * s.S), 0, 1))[:, None]         # el punto más bajo manda: talón al llegar, bola al despegar
            pos = k * (p - Rn[q] @ b) + (1 - k) * (pt - Rn[q] @ t); d[q] = pos - a[q]; hay[q] = True
        if not hay.any(): obj[l] = (a, R); continue
        ii = np.where(hay)[0]
        for i, j in tramos(~hay):
            q = np.arange(i, j)
            if i == 0: d[q] = d[j] if j < s.F else 0
            elif j == s.F: d[q] = d[i - 1]
            else: w = suave((q - i + 1) / (j - i + 1))[:, None]; d[q] = d[i - 1] * (1 - w) + d[j] * w
        hol = np.zeros(s.F)
        for i, j in tramos(~hay):
            if i > 0 and j < s.F: q = np.arange(i, j); hol[q] = .022 * s.S * np.sin(np.pi * (q - i + 1) / (j - i + 1)) ** .7
        x = a + d
        if vuelo:                                                    # pasos en el sitio: el pie se levanta, viaja y posa, sin arrastrarse
            for i, j in tramos(~hay):
                if i == 0 or j == s.F: continue
                q = np.arange(i, j); w = suave((q - i + 1) / (j - i + 1)); x[q] = x[i - 1] * (1 - w[:, None]) + x[j] * w[:, None]; x[q, 2] += vuelo * s.S * np.sin(np.pi * (q - i + 1) / (j - i + 1)) ** .8; Rn[q] = inter(np.broadcast_to(Rn[i - 1], (len(q), 3, 3)), np.broadcast_to(Rn[j], (len(q), 3, 3)), w)
        low = np.min([(x + Rn @ p)[:, 2] for p in (t, b)], 0) - (0 if zsuelo is None else np.array([zsuelo(l, p) for p in x])); fal = np.maximum(0, .004 + hol - low) * (~hay); x[:, 2] += gaussian_filter1d(maximum_filter1d(fal, 3), 1.) if fal.any() else 0; obj[l] = (x, Rn)
    if ciclo and alza:                                               # marcha erguida: la pelvis sube hasta que la pierna de apoyo queda casi recta
        lib = np.full(s.F, 1.)
        for l in LADOS: L = (np.linalg.norm(s.o[IH[f"calf_{l}"]]) + np.linalg.norm(s.o[IH[f"foot_{l}"]])) * alcance; v = obj[l][0] - s.cab(f"thigh_{l}"); e = np.sqrt(np.maximum(L * L - (v[:, :2] ** 2).sum(1), 1e-6)) + v[:, 2]; lib = np.where(C[l].any(0), np.minimum(lib, e), lib)
        if (lib < 1).any(): s.pel[:, 2] += np.clip(np.percentile(lib[lib < 1], 30), 0, alza * s.S)
    # la pelvis baja lo justo si alguna pierna no llega
    baja = np.zeros(s.F)
    for l in LADOS:
        L = (np.linalg.norm(s.o[IH[f"calf_{l}"]]) + np.linalg.norm(s.o[IH[f"foot_{l}"]])) * alcance; v = obj[l][0] - s.cab(f"thigh_{l}"); h2 = (v[:, :2] ** 2).sum(1); zz = np.sqrt(np.maximum(L * L - h2, 1e-6)); baja = np.maximum(baja, np.maximum(0, -v[:, 2] - zz))
    if baja.max() > 1e-4: g = maximum_filter1d(baja, 5, mode="wrap" if ciclo else "nearest"); s.pel[:, 2] -= np.maximum(gaussian_filter1d(g, 1.6, mode="wrap" if ciclo else "nearest"), 0)
    for l in LADOS: pierna(s, l, *obj[l], polo_pie)
    s.contacto = C; return s


def pierna(s, l, x, Rf, polo_pie=.35):
    jb = s.R[:, IH[f"ball_{l}"]].copy(); jf = s.R[:, IH[f"foot_{l}"]].copy(); po = s.R[:, IH[f"thigh_{l}"]] @ np.array([0, -1., 0]); K = s.cab(f"calf_{l}"); H = s.cab(f"thigh_{l}"); A = s.cab(f"foot_{l}"); e = u3(A - H); dv = K - H - e * ((K - H) * e).sum(1, keepdims=True); m = np.linalg.norm(dv, axis=1, keepdims=True); w = np.clip(m / .06, 0, 1); po = u3(po) * (1 - w) + dv / np.maximum(m, 1e-6) * w; po = u3(po) * (1 - polo_pie) + u3((Rf @ np.array([0, -1., 0])) * [1, 1, 0] + 1e-9) * polo_pie
    s.ik(f"thigh_{l}", f"calf_{l}", f"foot_{l}", x, po); s.R[:, IH[f"foot_{l}"]] = Rf; rel = T_(jf) @ jb; s.R[:, IH[f"ball_{l}"]] = Rf @ rel; return s


def bolas(s, Rmax=38):
    """Los dedos del pie se quedan planos cuando el talón se levanta con la bola apoyada."""
    for l in LADOS:
        Rf = s.R[:, IH[f"foot_{l}"]]; a = s.cab(f"foot_{l}"); t, b, _ = puntos_pie(s, l); zb = (a + Rf @ b)[:, 2]; f = Rf @ np.array([0, -1., 0]); pit = np.arcsin(np.clip(-f[:, 2], -1, 1)); g = np.clip(pit, 0, G(Rmax)) * np.clip(1 - (zb - .012) / .05, 0, 1); g = gaussian_filter1d(g, .8, mode="nearest"); s.R[:, IH[f"ball_{l}"]] = giro(Rf @ np.array([1., 0, 0]), -g) @ Rf
    return s


# ---------- bucles ----------
def rasgos(s):
    p = s.cab("pelvis"); y = rumbo(s); M = giro([0, 0, 1.], -y); X = [np.einsum("fij,fj->fi", M, s.cab(n) - p) for n in ("head", "hand_l", "hand_r", "foot_l", "foot_r", "calf_l", "calf_r")] + [p[:, 2:] * 2]; X = np.concatenate(X, 1); V = np.gradient(X, axis=0) * 4; return np.concatenate([X, V], 1)


def busca_bucle(s, tmin, tmax, margen=.2):
    X = rasgos(s); n = s.F; a, b = int(tmin * FPS), int(tmax * FPS); m = int(margen * FPS); mejor = (9e9, 0, 0)
    for d in range(a, min(b, n - 2 * m - 1) + 1):
        e = ((X[m:n - m - d] - X[m + d:n - m]) ** 2).sum(1); i = int(e.argmin())
        if e[i] < mejor[0]: mejor = (e[i], m + i, m + i + d)
    return mejor


def cierra(s, i, j, avance=False, dur=None):
    """Recorta [i, j) y reparte el error de cierre para que el fotograma j coincida con el i. dur: nueva duración en s."""
    q = s.toma(np.arange(i, j + 1)); y = rumbo(q); n = q.F - 1; w = np.arange(n + 1) / n; w = suave(w) * .5 + w * .5
    M0 = giro([0, 0, 1.], -np.interp(np.arange(n + 1), [0, n], [y[0], y[-1]])) if avance is not None else None
    if M0 is not None:                                             # endereza el rumbo neto
        base = giro([0, 0, 1.], -y[0]); dy = y[-1] - y[0]; q.mundo(base); g = giro([0, 0, 1.], -dy * w); c = q.pel.copy(); q.R[:, 1:] = g[:, None] @ q.R[:, 1:]; v = np.gradient(c, axis=0); v = np.einsum("fij,fj->fi", g, v); q.pel[:, :2] = np.vstack([[0, 0], np.cumsum((v[1:, :2] + v[:-1, :2]) / 2, 0)])
    L = q.local(); E = L[:1] @ T_(L[-1:]); q.de_local(pot(np.broadcast_to(E, L.shape), w[:, None]) @ L); q.pel[:, 2] += (q.pel[0, 2] - q.pel[-1, 2]) * w; d = q.pel[-1] - q.pel[0]
    if not avance: q.pel[:, :2] -= d[:2] * w[:, None]; d = np.zeros(3)
    q = q.toma(np.arange(n)); q.d = d * [1, 1, 0]
    if dur: q = ritmo(q, int(round(dur * FPS)), True)
    return q


def ritmo(s, F, ciclo=False):
    """Cambia la duración a F fotogramas."""
    n = s.F; t = np.arange(F) * (n / F if ciclo else (n - 1) / max(F - 1, 1)); i = np.floor(t).astype(int); u = t - i; q = s.toma(i % n if ciclo else np.minimum(i, n - 1)); k = (i + 1) % n if ciclo else np.minimum(i + 1, n - 1); q.R = inter(q.R, s.R[k], u[:, None]); d = getattr(s, "d", np.zeros(3)); p2 = s.pel[k] + (np.where(i + 1 >= n, 1, 0)[:, None] * d if ciclo else 0); q.pel = q.pel + (p2 - q.pel) * u[:, None]
    if s.obj is not None: q.obj = s.obj[i % n] * (1 - u[:, None]) + s.obj[k] * u[:, None]
    q.d = d; return q


def repite(s, k):
    q = s.toma(np.tile(np.arange(s.F), k)); q.pel = q.pel + np.repeat(np.arange(k), s.F)[:, None] * s.d; q.d = s.d; return q


def marcha(s, i, j, rumbo0=None, zancada=None, dur=None, contacto=(.55, .05), ancho=None):
    """Ciclo de marcha limpio que avanza hacia -Y a velocidad constante y sin deslizar. zancada: metros por ciclo."""
    q = cierra(s, i, j, True, dur); a = np.arctan2(q.d[0], -q.d[1]); q.mundo(giro([0, 0, 1.], -a)); q.d = giro([0, 0, 1.], -a) @ q.d
    # el cuerpo mira hacia donde anda
    y = rumbo(q).mean(); M = giro([0, 0, 1.], -y); q.R[:, 1:] = M @ q.R[:, 1:]
    if zancada:                                                    # cambia la zancada: pies y pelvis a escala en la dirección de avance
        k = zancada / -q.d[1]; T = -q.d[1] / q.F; v = np.arange(q.F) * T; obj = {l: q.cab(f"foot_{l}") for l in LADOS}; py = q.pel[:, 1] + v; q.pel[:, 1] = py.mean() + (py - py.mean()) * k - v * k; q.meta["k"] = k
        for l in LADOS: x = obj[l]; m = (x[:, 1] + v); m = py.mean() + (m - py.mean()) * k - v * k; x = np.c_[x[:, 0], m, x[:, 2]]; sub = (1 - k); pierna(q, l, x, q.R[:, IH[f"foot_{l}"]].copy(), .2)
        q.d = q.d * [0, k, 0]
        if k < 1: _estira(q, .985)
    m = repite(q, 5); suelo(m); C = contactos(m, *contacto)
    if ancho is not None:
        for l, g in (("l", 1), ("r", -1)): pass
    apoya(m, True, C); bolas(m); r = m.toma(np.arange(2 * q.F, 3 * q.F)); r.d = q.d; r.pel = r.pel - 2 * q.d; vy = q.d / q.F; r.pel = r.pel - np.arange(r.F)[:, None] * vy; r.pel[:, :2] -= [r.pel[:, 0].mean(), r.pel[:, 1].mean() - r.h[1][1]]; r.contacto = {l: m.contacto[l][:, 2 * q.F:3 * q.F] for l in LADOS}; r.vel = float(np.linalg.norm(q.d) / (q.F / FPS)); r.d = q.d; r.meta["avance"] = r.vel; return r


def pisa(q, v, contacto=(.55, .05)):
    """Vuelve a fijar los apoyos de un ciclo ya montado que avanza a v m/s."""
    d = np.array([0, -v * q.F / FPS, 0]); m = q.toma(np.tile(np.arange(q.F), 5)); m.pel = m.pel - np.outer(np.arange(m.F), [0, v / FPS, 0]); m.obj = None; apoya(m, True, contactos(m, *contacto)); bolas(m); r = m.toma(np.arange(2 * q.F, 3 * q.F)); r.pel = r.pel + np.outer(np.arange(2 * q.F, 3 * q.F), [0, v / FPS, 0]); r.vel, r.d = v, d; r.contacto = {l: m.contacto[l][:, 2 * q.F:3 * q.F] for l in LADOS}; r.meta = dict(q.meta); return r


def _estira(q, obj):
    """Con zancada más corta la cadera sube: la pierna de apoyo queda casi recta."""
    L = np.linalg.norm(q.o[IH["calf_l"]]) + np.linalg.norm(q.o[IH["foot_l"]]); e = np.max([np.linalg.norm(q.cab(f"thigh_{l}") - q.cab(f"foot_{l}"), axis=1) for l in LADOS], 0); s = np.clip(L * obj - np.percentile(e, 60), 0, .06); x = {l: q.cab(f"foot_{l}") for l in LADOS}; q.pel[:, 2] += s
    for l in LADOS: pierna(q, l, x[l], q.R[:, IH[f"foot_{l}"]].copy(), .2)


def llega(s, ref, k, fin=True, dur=.45, piernas=True):
    """Hace que el principio o el final coincida con la pose k de otra animación (cuerpo entero)."""
    L = s.local(); r = ref.toma([k]); Lr = r.local(); n = int(dur * FPS); t = np.arange(s.F); w = suave((t - (s.F - 1 - n)) / n) if fin else 1 - suave(t / n); e = -1 if fin else 0; E = Lr @ T_(L[e:][:1] if fin else L[:1]); s.de_local(pot(np.broadcast_to(E, L.shape), w[:, None]) @ L); s.pel = s.pel + (r.pel[0] - s.pel[e]) * w[:, None]; return s


# ---------- giros de antebrazo ----------
def torsion(M, e):
    """Ángulo de giro de M alrededor del eje e (en el marco del hueso)."""
    q = Q.from_matrix(M.reshape(-1, 3, 3)).as_quat(); a = 2 * np.arctan2(q[:, :3] @ e, q[:, 3]); return np.arctan2(np.sin(a), np.cos(a))


def reparte(s):
    """Reparte el giro de muñeca y hombro en los huesos de giro: evita que la malla se estrangule."""
    for l in LADOS:
        u, f, h = (s.R[:, IH[f"{n}_{l}"]] for n in ("upperarm", "lowerarm", "hand")); e = u3(s.h[IH[f"hand_{l}"]] - s.h[IH[f"lowerarm_{l}"]]); a = torsion(T_(f) @ h, e); a = np.unwrap(a); s.R[:, IH[f"giro_antebrazo_{l}"]] = f @ giro(e, a * .55)
        c = s.R[:, IH[f"clavicle_{l}"]]; e = u3(s.h[IH[f"lowerarm_{l}"]] - s.h[IH[f"upperarm_{l}"]]); a = np.unwrap(torsion(T_(c) @ u, e)); s.R[:, IH[f"giro_brazo_{l}"]] = u @ giro(e, -a * .6)
    return s


# ---------- manos ----------
@functools.lru_cache(None)
def marco_mano(talla, l):
    h = reposo(talla)[0]; f = u3((h[IH[f"dedos_01_{l}"]] + h[IH[f"indice_01_{l}"]]) / 2 - h[IH[f"hand_{l}"]]); tr = h[IH[f"indice_01_{l}"]] - h[IH[f"dedos_01_{l}"]]; n = np.cross(f, tr); n = n if n @ np.array([-1 if l == "l" else 1, 0, -.5]) > 0 else -n; return f, u3(n - f * (n @ f))      # f: muñeca->nudillos; n: hacia fuera de la palma


def dedos(s, l, ind=(12, 16), otros=(16, 20), pul=(4, 6), w=1.):
    """Flexión de dedos en grados respecto a la mano."""
    f0, n0 = marco_mano(s.talla, l); H = s.R[:, IH[f"hand_{l}"]]; ax = np.cross(f0, n0); w = np.broadcast_to(np.asarray(w, float), (s.F,))
    def pon(a, b, g):
        g = [np.broadcast_to(np.asarray(x, float), (s.F,)) for x in g]; R1 = H @ giro(ax, G(g[0])); R2 = R1 @ giro(ax, G(g[1])); j1, j2 = IH[f"{a}_{l}"], IH[f"{b}_{l}"]; P1, P2 = T_(H) @ s.R[:, j1], T_(H) @ s.R[:, j2]; s.R[:, j1] = H @ inter(P1, T_(H) @ R1, w); s.R[:, j2] = H @ inter(P2, T_(H) @ R2, w)
    pon("indice_01", "indice_02", ind); pon("dedos_01", "dedos_02", otros)
    e = u3(s.h[IH[f"pulgar_02_{l}"]] - s.h[IH[f"pulgar_{l}"]]); axp = u3(np.cross(e, n0 + .0 * f0)); g = [np.broadcast_to(np.asarray(x, float), (s.F,)) for x in pul]; R1 = H @ giro(axp, G(g[0])); R2 = R1 @ giro(axp, G(g[1])); j1, j2 = IH[f"pulgar_{l}"], IH[f"pulgar_02_{l}"]; P1, P2 = T_(H) @ s.R[:, j1], T_(H) @ s.R[:, j2]; s.R[:, j1] = H @ inter(P1, T_(H) @ R1, w); s.R[:, j2] = H @ inter(P2, T_(H) @ R2, w); return s


def bisagra(s, l, w=1.):
    """El codo es una bisagra: orienta brazo y antebrazo según el plano que forman, y así el antebrazo no gira más de lo que gira de verdad."""
    a, b, c = f"upperarm_{l}", f"lowerarm_{l}", f"hand_{l}"; h = s.h; u0, f0 = u3(h[IH[b]] - h[IH[a]]), u3(h[IH[c]] - h[IH[b]]); h0 = u3(np.cross(u0, f0)); A, E, H = s.cab(a), s.cab(b), s.cab(c); u, f = u3(E - A), u3(H - E); x = np.cross(u, f); k = np.linalg.norm(x, axis=1); hh = s.R[:, IH[a]] @ h0; hh = hh - u * (hh * u).sum(1, keepdims=True); m = suave((k - .12) / .25)[:, None]; e = u3(u3(hh) * (1 - m) + x / np.maximum(k, 1e-6)[:, None] * m)
    w = np.broadcast_to(np.asarray(w, float), (s.F,)); Ru = base3(u, e) @ base3(u0, h0).T; Rl = base3(f, e) @ base3(f0, h0).T; oh = [j for j in DESC[b] if j != IH[b] and HUESOS[j] != f"giro_antebrazo_{l}"]; gu = suave(w * 2.5); s.R[:, IH[a]] = inter(s.R[:, IH[a]], Ru, gu); s.R[:, IH[b]] = inter(s.R[:, IH[b]], Rl, gu); return s


def mano(s, l, muneca, f, n, polo, w=1., arco=0., clav=.25):
    """Lleva la muñeca a un punto con los dedos hacia f y la palma hacia n. w: peso 0..1 (la trayectoria describe un arco)."""
    F = s.F; w = np.broadcast_to(np.asarray(w, float), (F,)); a = f"upperarm_{l}"; X0 = s.cab(f"hand_{l}"); H0 = s.R[:, IH[f"hand_{l}"]].copy(); m = np.broadcast_to(np.asarray(muneca, float), (F, 3)); f, n, polo = (np.broadcast_to(np.asarray(v, float), (F, 3)) for v in (f, n, polo))
    x = X0 + (m - X0) * w[:, None]
    if np.any(arco): x = x + np.broadcast_to(np.asarray(arco, float), (F, 3)) * (4 * w * (1 - w))[:, None]
    if clav:                                                       # la clavícula acompaña cuando el brazo sube o se adelanta
        A = s.cab(a); C = s.cab(f"clavicle_{l}"); L = np.linalg.norm(s.o[IH[f"lowerarm_{l}"]]) + np.linalg.norm(s.o[IH[f"hand_{l}"]]); d = x - A; sube = np.clip(d[:, 2] / L, -.2, 1); R = entre(A - C, (A - C) + np.c_[0 * sube, 0 * sube, np.maximum(sube + .2, 0) * .10 * s.S] * clav * 2 + d * (.05 * clav * np.clip(np.linalg.norm(d, axis=1) / L - .7, 0, 1) / .3)[:, None]); s.gira(f"clavicle_{l}", inter(np.broadcast_to(np.eye(3), R.shape), R, w))
        for _ in range(3):                                           # si el brazo no llega, el hombro se adelanta hacia el objeto (hasta unos 6 cm)
            A = s.cab(a); C = s.cab(f"clavicle_{l}"); d = x - A; D = np.linalg.norm(d, axis=1); falta = np.clip(D - .982 * L, 0, .035 * s.S)
            if falta.max() < 1e-4: break
            R = entre(A - C, (A - C) + d / D[:, None] * falta[:, None] * 1.1); g = np.degrees(Q.from_matrix(R).magnitude()); s.gira(f"clavicle_{l}", pot(R, np.minimum(1, 12 / np.maximum(g, 1e-6)) * w))
    E = s.cab(f"lowerarm_{l}"); A = s.cab(a); e = u3(s.cab(f"hand_{l}") - A); p0 = E - A - e * ((E - A) * e).sum(1, keepdims=True); p0 = p0 / np.maximum(np.linalg.norm(p0, axis=1, keepdims=True), 1e-6); po = p0 * (1 - w[:, None]) + u3(polo) * w[:, None]
    s.ik(a, f"lowerarm_{l}", f"hand_{l}", x, po); bisagra(s, l, w); f0, n0 = marco_mano(s.talla, l); H = base3(f, n) @ base3(f0, n0).T; Hn = inter(H0, H, w); s.gira(f"hand_{l}", Hn @ T_(s.R[:, IH[f"hand_{l}"]])); return s


def exporta_ready(s): return reparte(s)
