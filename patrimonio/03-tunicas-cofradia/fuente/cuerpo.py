# Cuerpos paramétricos (malla HM08 de MakeHuman, CC0) para las seis tallas, con el esqueleto común.
# Metros, Z arriba, frente hacia -Y, suelo en z = 0. «_l» es la izquierda del personaje (+X).
import json, os
import numpy as np
import mh

TALLAS = {  # nombre: (estatura en m, modificadores de MakeHuman). No son retratos de nadie.
    "hombre":     (1.76, dict(gender=1.0, age=0.60, muscle=.50, weight=.52)),
    "mujer":      (1.64, dict(gender=0.0, age=0.58, muscle=.45, weight=.50)),
    "robusto":    (1.78, dict(gender=1.0, age=0.66, muscle=.55, weight=.95)),
    "mayor":      (1.68, dict(gender=1.0, age=0.92, muscle=.35, weight=.55)),
    "adolescente":(1.60, dict(gender=0.5, age=0.36, muscle=.45, weight=.42)),
    "nino":       (1.32, dict(gender=0.5, age=0.20, muscle=.45, weight=.48)),
}
DEDOS = ("index", "middle", "ring", "pinky")
PARTES = ("body", "helper-l-eye", "helper-r-eye")


def cuerpo(talla="hombre"):
    alt, mod = TALLAS[talla]
    b = mh.Base(); b.macro(**mod)
    P = np.array(b.v) + np.array(b.delta); P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1) * .1
    caras, uvs, parte = [], [], []
    for g, f in b.faces:
        if g in PARTES:
            caras.append([i for i, _ in f]); uvs.append([b.vt[t] for _, t in f]); parte.append(PARTES.index(g))
    us = np.unique(np.concatenate(caras)); cu = P[us]
    s = alt / np.ptp(cu[:, 2]); o = np.array([0, 0, cu[:, 2].min()]); P = (P - o) * s
    G = {}
    def grupo(n):
        i = np.concatenate([np.arange(r[0], r[1] + 1) if isinstance(r, list) else [r] for r in b.groups[n]]).astype(int); return P[i].mean(0)
    rig = json.load(open(os.path.join(mh.DATA, "rigs/standard/rig.game_engine.json")))
    wts = json.load(open(os.path.join(mh.DATA, "rigs/standard/weights.game_engine.json")))["weights"]
    def punto(e):
        k = e["strategy"]
        return grupo(e["cube_name"]) if k == "CUBE" else P[e["vertex_index"]] if k == "VERTEX" else P[e["vertex_indices"]].mean(0)
    H = {n: (punto(r["head"]), punto(r["tail"]), r["parent"]) for n, r in rig.items()}
    re = -np.ones(len(P), int); re[us] = np.arange(len(us))
    W = {n: np.zeros(len(us)) for n in H}
    for n, l in wts.items():
        for i, w in l:
            if re[i] >= 0: W[n][re[i]] += w
    # la malla base separa mucho los pies: se cierran las piernas (tobillos a ±0,062·estatura) y esa es la pose de reposo
    V = P[us].copy(); ojos = [P[np.unique(np.concatenate([f for f, p in zip(caras, parte) if p == k]))].mean(0) for k in (1, 2)]
    for sg, l in ((1, "l"), (-1, "r")):
        c, t = H[f"thigh_{l}"][0], H[f"foot_{l}"][0]; a = np.arctan2(t[0] - c[0], c[2] - t[2]) - np.arctan2(sg * .062 * alt - c[0], c[2] - t[2])
        R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
        w = sum(W[f"{n}_{l}"] for n in ("thigh", "calf", "foot", "ball"))[:, None]; V = V * (1 - w) + ((V - c) @ R.T + c) * w
        for n in ("thigh", "calf", "foot", "ball"):
            h, q, p = H[f"{n}_{l}"]; H[f"{n}_{l}"] = ((R @ (h - c)) + c, (R @ (q - c)) + c, p)
    # brazos a 20° de la vertical: así caen las esclavinas de los capuces por encima de los hombros
    for sg, l in ((1, "l"), (-1, "r")):
        br = [n for n in H if n.endswith("_" + l) and n.split("_")[0] in ("upperarm", "lowerarm", "hand", "thumb") + DEDOS]
        c, t = H[f"upperarm_{l}"][0], H[f"lowerarm_{l}"][0]; a = sg * (np.radians(20) - np.arctan2(sg * (t[0] - c[0]), c[2] - t[2])); a = -a
        R = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); w = sum(W[n] for n in br)[:, None]; V = V * (1 - w) + ((V - c) @ R.T + c) * w
        for n in br: h, q, p = H[n]; H[n] = ((R @ (h - c)) + c, (R @ (q - c)) + c, p)
    z0 = V[:, 2].min(); V[:, 2] -= z0; H = {n: (h - [0, 0, z0], q - [0, 0, z0], p) for n, (h, q, p) in H.items()}
    return dict(talla=talla, alt=alt, V=V, F=[[int(re[i]) for i in f] for f in caras], UV=uvs, parte=np.array(parte), huesos=H, W=W, us=us, ojos=[o - [0, 0, z0] for o in ojos])


if __name__ == "__main__":
    for t in TALLAS:
        c = cuerpo(t); V = c["V"]; h = c["huesos"]
        print(t, len(V), np.ptp(V, 0).round(2), "ojos", c["ojos"][0].round(3), "hombro", h["upperarm_l"][0].round(3), "codo", h["lowerarm_l"][0].round(3), "mano", h["hand_l"][0].round(3), "pelvis", h["pelvis"][0].round(3), "sp2", h["spine_02"][0].round(3), "cuello", h["neck_01"][0].round(3), "tobillo", h["foot_l"][0].round(3))
        for z in (.55, .60, .66, .72, .80, .86, .92):
            m = (abs(V[:, 2] - z * c["alt"]) < .015) & (abs(V[:, 0]) < h["upperarm_l"][0][0] * 1.0); print("  z", round(z * c["alt"], 2), V[m].min(0)[:2].round(3), V[m].max(0)[:2].round(3))
        if t == "mujer": break
