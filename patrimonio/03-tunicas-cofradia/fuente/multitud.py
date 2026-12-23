# Versión para multitudes: cada variante es UNA malla con UN material (atlas de 1024 px) y la marcha horneada en texturas
# de posiciones y normales (VAT). Pensada para THREE.InstancedMesh: una llamada de dibujo por variante y nivel.
import os, json, struct
import numpy as np, cv2
from pose import *; import blend
from simular import tri
import fast_simplification as fs
AQUI = os.path.dirname(os.path.abspath(__file__)); TX = os.path.join(AQUI, "..", "texturas"); SAL_ = os.path.join(AQUI, "..", "modelos", "multitud"); os.makedirs(SAL_, exist_ok=True)
A = 1024; NF_ = 24
# regiones del atlas en píxeles (x, y, ancho, alto): túnica, capuz, capa, escudo y muestras de color
REG = {"tunica": (0, 0, 512, 512), "capuz": (512, 0, 512, 512), "capa": (0, 512, 512, 384), "escudo": (512, 512, 192, 320)}; MU = (720, 520, 32)
COLS = ["cingulo", "guante", "piel", "zapato", "pantalon", "cera", "llama", "cordon_negro"]
VAR = {"penitente_izq": ("penitente_hachon", "andar_hachon_izq"), "penitente_der": ("penitente_hachon", "andar_hachon_der"), "portador_izq": ("portador", "andar_portador_izq"), "portador_der": ("portador", "andar_portador_der"), "capuz_negro": ("capuz_negro", "andar_libre"), "cruz_guia": ("cruz_guia", "andar_cruz_guia")}
CAP = {"penitente": "capuz_capirote_rojo", "portador": "capuz_caido_rojo", "capuz_negro": "capuz_caido_negro", "cruz_guia": "capuz_caido_largo_rojo"}


def atlas(v):
    im = np.zeros((A, A, 3), np.uint8); nr = np.full((A, A, 3), (255, 128, 128), np.uint8); fam = v.split("_hachon")[0]; cap = CAP[fam]
    def pega(r, c, n):
        x, y, w, h = REG[r]; q = cv2.imread(f"{TX}/{c}", -1); al = q[..., 3:] / 255. if q.shape[2] == 4 else 1; q = (q[..., :3] * al + (1 - al) * np.array([17, 11, 112])).astype(np.uint8) if r == "escudo" else q[..., :3]; im[y:y + h, x:x + w] = cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA)
        if n: nr[y:y + h, x:x + w] = cv2.resize(cv2.imread(f"{TX}/{n}"), (w, h), interpolation=cv2.INTER_AREA)
    pega("tunica", "tunica_col2.jpg", "tunica_nrm2.jpg"); pega("capuz", cap + "_col2.jpg", cap.rsplit("_", 1)[0] + "_nrm2.jpg")
    if fam == "cruz_guia": pega("capa", "capa_col2.jpg", "capa_nrm2.jpg")
    if fam != "capuz_negro": pega("escudo", ("escudo_rojo" if fam == "penitente" else "escudo_dorado") + "_col1.png", None)
    for k, n in enumerate(COLS): x = MU[0] + (k % 4) * MU[2]; y = MU[1] + (k // 4) * MU[2]; m = np.array(blend.MATS[n]["mul"]) * (.75 if n == "cingulo" else 1); im[y:y + MU[2], x:x + MU[2]] = np.clip(m, 0, 255)[::-1]
    em = np.zeros((64, 64, 3), np.uint8); k = COLS.index("llama"); x, y = (MU[0] + (k % 4) * MU[2]) // 16, (MU[1] + (k // 4) * MU[2]) // 16; em[y:y + 3, x:x + 2] = (70, 176, 255); cv2.imwrite(f"{SAL_}/emision.png", em); cv2.imwrite(f"{SAL_}/{v}-atlas.jpg", im, [1, 90]); cv2.imwrite(f"{SAL_}/{v}-normal.jpg", nr, [1, 90]); return im


def hornea(nom, var, clip, D, B, P, c):
    im = atlas(var); Q = anima(c, B, P, D, clip); n = len(Q); V, F, U, W, k = [], [], [], [], 0
    for m in [m for m in VARIANTES[var] if m in D]:
        if m not in D: continue
        d = D[m]; r = "tunica" if m.startswith("Tunica") else "capuz" if m.startswith("Capuz") else "capa" if m == "Capa" else "escudo" if m.startswith("Escudo") else None; vis = {}
        for f, u in zip(d["F"], d["U"]):                               # vértices partidos por UV
            q = []
            for i, (a, b) in zip(f, u):
                if r: x, y, w, h = REG[r]; a = min(max(a % 1 if a > 1 else a, 0), 1) if r != "tunica" or a <= 1 else a - 1; uv = ((x + 1.5 + a * (w - 3)) / A, (y + 1.5 + b * (h - 3)) / A)
                else: s = COLS.index(d["mat"]); uv = ((MU[0] + (s % 4 + .5) * MU[2]) / A, (MU[1] + (s // 4 + .5) * MU[2]) / A)
                key = (i, round(uv[0], 5), round(uv[1], 5))
                if key not in vis: vis[key] = k; k += 1; V.append(d["V"][i]); U.append(uv); W.append(d["W"][i])
                q.append(vis[key])
            us = [U[z][0] for z in q]
            F += [(q[0], q[z], q[z + 1]) for z in range(1, len(q) - 1)]
    V, U, W, F = np.array(V), np.array(U), np.array(W), np.array(F); nv = {}
    # LOD3: malla decimada con color por vértice
    v3, t3 = fs.simplify(V.astype(np.float32), F.astype(np.int32), target_count=460, agg=6); i3 = cKDTree(V).query(v3)[1]; px = (U[i3] * A).astype(int).clip(3, A - 4); C3 = np.array([im[y - 3:y + 4, x - 3:x + 4].reshape(-1, 3).mean(0) for x, y in px])[:, ::-1]
    for tag, X, T, UV, WW, C in (("LOD2", V, F, U, W, None), ("LOD3", v3.astype(float), t3, np.zeros((len(v3), 2)), W[i3], C3)):
        pos, nor = [], []; idg = np.unique(np.round(X, 5), axis=0, return_inverse=True)[1].ravel()
        for z in range(NF_):
            M = Q[int(round(z * n / NF_)) % n].G(); p = (np.einsum("ij,jkl->ikl", WW, M) @ np.c_[X, np.ones(len(X))][..., None])[:, :3, 0]; fn = np.cross(p[T[:, 1]] - p[T[:, 0]], p[T[:, 2]] - p[T[:, 0]]); a = np.zeros((idg.max() + 1, 3)); [np.add.at(a, idg[T[:, e]], fn) for e in range(3)]; g = a[idg]; g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-12; pos.append(p[:, [0, 2, 1]] * [1, 1, -1]); nor.append(g[:, [0, 2, 1]] * [1, 1, -1])
        pos, nor = np.array(pos), np.array(nor); m = len(X); w = int(np.ceil(m)); lo, hi = pos.min((0, 1)), pos.max((0, 1)); q = np.round((pos - lo) / (hi - lo) * 65535).astype("<u2"); q4 = np.concatenate([q, np.zeros((*q.shape[:2], 1), "<u2")], 2); nb = np.round(nor * 127).astype("i1"); n4 = np.concatenate([nb, np.zeros((*nb.shape[:2], 1), "i1")], 2)
        b = [T.astype("<u2").tobytes(), (UV.astype("<f4") if C is None else np.round(C).astype("u1")).tobytes(), q4.tobytes(), n4.tobytes()]; o, bi = [], b""
        for z in b: bi += b"\0" * (-len(bi) % 4); o.append([len(bi), len(z)]); bi += z
        f = f"{nom}-{tag}.bin"; open(f"{SAL_}/{f}", "wb").write(bi); IND[nom][tag] = dict(archivo=f, vertices=m, triangulos=len(T), fotogramas=NF_, duracion_s=round(n / FPS, 4), minimo=lo.round(5).tolist(), maximo=hi.round(5).tolist(), bloques=dict(zip(("indices_u16", "uv_f32" if C is None else "color_u8x3", "posicion_u16x4", "normal_i8x4"), o)), atlas=f"{var}-atlas.jpg" if C is None else None, normal=f"{var}-normal.jpg" if C is None else None)
        print(nom, tag, m, len(T), len(bi) // 1024, "KB")
    amp = CLIPS[clip][0]; IND[nom]["velocidad_m_s"] = round(.42 * 2 / 1.6 * amp, 3)


if __name__ == "__main__":
    c, B, P, D = monta("hombre", 2); IND = {}
    for nom, (v, cl) in VAR.items(): IND[nom] = {}; hornea(nom, v, cl, D, B, P, c)
    json.dump(IND, open(f"{SAL_}/indice.json", "w"), indent=1)
