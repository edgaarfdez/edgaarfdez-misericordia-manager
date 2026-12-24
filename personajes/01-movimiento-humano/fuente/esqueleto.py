# Esqueleto común de Misericordia Manager y cuerpos de siete tallas (malla HM08 de MakeHuman, CC0).
# Metros, Z arriba, frente hacia -Y, «_l» = izquierda del personaje (+X). Al exportar a glTF: Y arriba, frente +Z.
# Pose de referencia: la misma de las túnicas (piernas cerradas, brazos a 20° de la vertical) y ningún nodo con giro
# propio, de modo que un clip vale para cualquier malla del esqueleto. La malla se ata en su postura original en A,
# que deforma mejor el hombro: la diferencia va en las matrices inversas de atado, no en los clips.
import json, os, functools
import numpy as np
import mh

TALLAS = {   # estatura en metros y modificadores de MakeHuman. No son retratos de nadie.
    "hombre":      (1.76, dict(gender=1.0, age=0.60, muscle=.50, weight=.52)),
    "mujer":       (1.64, dict(gender=0.0, age=0.58, muscle=.45, weight=.50)),
    "robusto":     (1.78, dict(gender=1.0, age=0.66, muscle=.55, weight=.95)),
    "mayor":       (1.68, dict(gender=1.0, age=0.92, muscle=.35, weight=.55)),
    "mayora":      (1.56, dict(gender=0.0, age=0.92, muscle=.38, weight=.66)),
    "adolescente": (1.60, dict(gender=0.5, age=0.36, muscle=.45, weight=.42)),
    "nino":        (1.32, dict(gender=0.5, age=0.20, muscle=.45, weight=.48)),
}
LADOS = ("l", "r")
OTROS = ("middle", "ring", "pinky")
PADRES = {"Root": None, "pelvis": "Root", "spine_01": "pelvis", "spine_02": "spine_01", "spine_03": "spine_02", "neck_01": "spine_03", "head": "neck_01"}
for _l in LADOS:
    PADRES.update({f"clavicle_{_l}": "spine_03", f"upperarm_{_l}": f"clavicle_{_l}", f"giro_brazo_{_l}": f"upperarm_{_l}", f"lowerarm_{_l}": f"upperarm_{_l}",
        f"giro_antebrazo_{_l}": f"lowerarm_{_l}", f"hand_{_l}": f"lowerarm_{_l}", f"indice_01_{_l}": f"hand_{_l}", f"indice_02_{_l}": f"indice_01_{_l}",
        f"dedos_01_{_l}": f"hand_{_l}", f"dedos_02_{_l}": f"dedos_01_{_l}", f"pulgar_{_l}": f"hand_{_l}", f"pulgar_02_{_l}": f"pulgar_{_l}",
        f"thigh_{_l}": "pelvis", f"calf_{_l}": f"thigh_{_l}", f"foot_{_l}": f"calf_{_l}", f"ball_{_l}": f"foot_{_l}"})
PADRES["objeto"] = "spine_03"          # útil que se lleva en las manos (cirio, cruz, instrumento…): mismo hueso que en las túnicas
HUESOS = list(PADRES); IH = {n: i for i, n in enumerate(HUESOS)}
u3 = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)


def giro(e, a):
    """Matrices de giro alrededor del eje e; a escalar o vector de ángulos en radianes."""
    e = u3(np.asarray(e, float)); a = np.asarray(a, float); K = np.zeros(e.shape[:-1] + (3, 3))
    K[..., 0, 1], K[..., 0, 2], K[..., 1, 0], K[..., 1, 2], K[..., 2, 0], K[..., 2, 1] = -e[..., 2], e[..., 1], e[..., 2], -e[..., 0], -e[..., 1], e[..., 0]
    s, c = np.sin(a)[..., None, None], np.cos(a)[..., None, None]; return np.eye(3) + s * K + (1 - c) * (K @ K)


@functools.lru_cache(None)
def cuerpo(talla="hombre"):
    alt, mod = TALLAS[talla]; b = mh.Base(); b.macro(**mod); P = np.array(b.v) + np.array(b.delta); P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1) * .1
    cu = P[:13380]; s = alt / np.ptp(cu[:, 2]); P = (P - [0, 0, cu[:, 2].min()]) * s
    lista = lambda n: np.concatenate([np.arange(r[0], r[1] + 1) if isinstance(r, list) else [r] for r in b.groups[n]]).astype(int)
    rig = json.load(open(os.path.join(mh.DATA, "rigs/standard/rig.game_engine.json"))); wts = json.load(open(os.path.join(mh.DATA, "rigs/standard/weights.game_engine.json")))["weights"]
    def punto(e):
        k = e["strategy"]; return P[lista(e["cube_name"])].mean(0) if k == "CUBE" else P[e["vertex_index"]] if k == "VERTEX" else P[e["vertex_indices"]].mean(0)
    H = {n: (punto(r["head"]), punto(r["tail"])) for n, r in rig.items()}
    W0 = {n: np.zeros(len(P)) for n in H}
    for n, l in wts.items():
        if not l: continue
        q = np.array(l); i = q[:, 0].astype(int); m = i < len(P); np.add.at(W0[n], i[m], q[m, 1])
    for l in LADOS:                                                  # junta los dedos: la malla base los trae muy abiertos
        nud = lambda d: H[f"{d}_01_{l}"][0]; dd = lambda d: u3(H[f"{d}_03_{l}"][1] - nud(d)); pal = u3(np.cross(nud("index") - nud("pinky"), dd("middle")))
        for d, k in (("index", .72), ("ring", .72), ("pinky", .72)):
            a = dd(d) - pal * (dd(d) @ pal); m = dd("middle") - pal * (dd("middle") @ pal); g = np.arctan2(np.cross(a, m) @ pal, a @ m) * k; R = giro(pal, g); c = nud(d)
            wd = sum(W0[f"{d}_0{q}_{l}"] for q in (1, 2, 3))[:, None]; P[:] = P * (1 - wd) + ((P - c) @ R.T + c) * wd
            for q in (1, 2, 3): e = f"{d}_0{q}_{l}"; H[e] = (R @ (H[e][0] - c) + c, R @ (H[e][1] - c) + c)
    A = {}                                                           # huesos en la postura en A de la malla
    for n in ("pelvis", "spine_01", "spine_02", "spine_03", "neck_01", "head"): A[n] = H[n]
    for l in LADOS:
        for n in ("clavicle", "upperarm", "lowerarm", "hand", "thigh", "calf", "foot", "ball"): A[f"{n}_{l}"] = H[f"{n}_{l}"]
        a, c, e = [np.mean([H[f"{d}_{k}_{l}"][z] for d in OTROS], 0) for k, z in (("01", 0), ("02", 0), ("03", 1))]
        A[f"dedos_01_{l}"], A[f"dedos_02_{l}"] = (a, c), (c, e); A[f"indice_01_{l}"] = (H[f"index_01_{l}"][0], H[f"index_02_{l}"][0]); A[f"indice_02_{l}"] = (H[f"index_02_{l}"][0], H[f"index_03_{l}"][1])
        A[f"pulgar_{l}"] = (H[f"thumb_01_{l}"][0], H[f"thumb_02_{l}"][1]); A[f"pulgar_02_{l}"] = (H[f"thumb_03_{l}"][0], H[f"thumb_03_{l}"][1])
        A[f"giro_brazo_{l}"] = (H[f"upperarm_{l}"][0], H[f"lowerarm_{l}"][0]); m = (H[f"lowerarm_{l}"][0] + H[f"hand_{l}"][0]) / 2; A[f"giro_antebrazo_{l}"] = (m, H[f"hand_{l}"][0])
    # giros rígidos en A -> referencia
    T = {n: (np.eye(3), np.zeros(3)) for n in A}
    for sg, l in ((1, "l"), (-1, "r")):
        c, t = H[f"thigh_{l}"][0], H[f"foot_{l}"][0]; g = np.arctan2(t[0] - c[0], c[2] - t[2]) - np.arctan2(sg * .062 * alt - c[0], c[2] - t[2]); R = giro([0, 1, 0], g)
        for n in ("thigh", "calf", "foot", "ball"): T[f"{n}_{l}"] = (R, c)
        c, t = H[f"upperarm_{l}"][0], H[f"lowerarm_{l}"][0]; g = -sg * (np.radians(20) - np.arctan2(sg * (t[0] - c[0]), c[2] - t[2])); R = giro([0, 1, 0], g)
        for n in A:
            if n.endswith("_" + l) and n.split("_")[0] in ("upperarm", "giro", "lowerarm", "hand", "indice", "dedos", "pulgar"): T[n] = (R, c)
    dentro = sum(W0[f"{n}_{l}"] for n in ("foot", "ball") for l in LADOS)[:13380] > .9
    pie = np.concatenate([(P[:13380][W0[f"foot_{l}"][:13380] + W0[f"ball_{l}"][:13380] > .9] - T[f"foot_{l}"][1]) @ T[f"foot_{l}"][0].T + T[f"foot_{l}"][1] for l in LADOS]); z0 = pie[:, 2].min()
    f = lambda n, x: T[n][0] @ (x - T[n][1]) + T[n][1] - [0, 0, z0]
    B = {n: (f(n, a), f(n, c)) for n, (a, c) in A.items()}; B["Root"] = (np.zeros(3), np.array([0, -.15, 0])); S = alt / 1.76; B["objeto"] = (np.array([0, -.30 * S, .62 * alt]), np.array([0, -.30 * S, .62 * alt + .2]))
    # atado: x(t) = G(t) · IBM · x_A
    I = np.tile(np.eye(4), (len(HUESOS), 1, 1))
    for n in HUESOS:
        k = IH[n]
        if n in T: R, c = T[n]; I[k, :3, :3] = R; I[k, :3, 3] = c - R @ c - [0, 0, z0] - B[n][0]
        else: I[k, :3, 3] = -B[n][0] - [0, 0, z0]
    # pesos: dedos agrupados y huesos de giro para que muñeca y hombro no se estrangulen
    W = np.zeros((len(P), len(HUESOS)))
    for n, w in W0.items():
        l = n[-1]; q = n.split("_")
        if q[0] in OTROS: n = f"dedos_0{1 if q[1] == '01' else 2}_{l}"
        elif q[0] == "index": n = f"indice_0{1 if q[1] == '01' else 2}_{l}"
        elif q[0] == "thumb": n = f"pulgar_{l}" if q[1] != "03" else f"pulgar_02_{l}"
        W[:, IH[n]] += w
    for l in LADOS:
        for h, g in (("lowerarm", "giro_antebrazo"), ("upperarm", "giro_brazo")):
            a, c = A[f"{h}_{l}"]; t = ((P - a) @ (c - a)) / ((c - a) @ (c - a)); w = W[:, IH[f"{h}_{l}"]].copy()
            if h == "lowerarm": k = np.clip(t / .5, 0, 1); m = np.clip((t - .5) / .5, 0, 1); x = w * m * .92; W[:, IH[f"hand_{l}"]] += 0; W[:, IH[f"{g}_{l}"]] = w * k; W[:, IH[f"{h}_{l}"]] = w * (1 - k)
            else: k = np.clip(1.15 - t * 1.15, 0, 1); W[:, IH[f"{g}_{l}"]] = w * k; W[:, IH[f"{h}_{l}"]] = w * (1 - k)
    W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
    return dict(talla=talla, alt=alt, S=S, P=P, base=b, W=W, A=A, B=B, IBM=I, grupo=lista, z0=z0)


@functools.lru_cache(None)
def reposo(talla):
    """Cabezas (J,3) y desplazamientos respecto al padre en la pose de referencia."""
    B = cuerpo(talla)["B"]; h = np.array([B[n][0] for n in HUESOS]); t = np.array([B[n][1] for n in HUESOS]); o = np.array([h[IH[n]] - (h[IH[p]] if p else 0) for n, p in PADRES.items()]); return h, t, o


if __name__ == "__main__":
    for t in TALLAS:
        h, c, o = reposo(t); g = lambda n: h[IH[n]].round(3)
        print(t, "cadera", g("thigh_l"), "rodilla", g("calf_l"), "tobillo", g("foot_l"), "bola", g("ball_l"), "hombro", g("upperarm_l"), "codo", g("lowerarm_l"), "mano", g("hand_l"), "pelvis", g("pelvis"), "cabeza", g("head"))
    print(len(HUESOS))
