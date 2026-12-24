# Escritura directa de GLB (Y arriba, frente +Z): malla con piel, colores por vértice y clips.
import json, struct
import numpy as np
from scipy.spatial.transform import Rotation as Q
from esqueleto import HUESOS, IH, PADRES, reposo, cuerpo, giro
CV = np.array([[1, 0, 0], [0, 0, 1.], [0, -1, 0]])


class GLB:
    def __init__(s, nombre): s.b = bytearray(); s.j = dict(asset=dict(version="2.0", generator="Misericordia Manager · movimiento humano"), scene=0, scenes=[dict(name=nombre, nodes=[])], nodes=[], bufferViews=[], accessors=[])
    def dato(s, a, tipo, comp, norm=False, destino=None, mm=False):
        a = np.asarray(a); s.b += b"\0" * (-len(s.b) % 4); o = len(s.b); t = a.tobytes(); s.b += t; v = dict(buffer=0, byteOffset=o, byteLength=len(t)); 
        if destino: v["target"] = destino
        s.j["bufferViews"].append(v); c = dict(bufferView=len(s.j["bufferViews"]) - 1, componentType=comp, count=len(a) if tipo != "SCALAR" else a.size, type=tipo)
        if norm: c["normalized"] = True
        if mm: q = a.reshape(len(a), -1).astype(float); c["min"], c["max"] = q.min(0).tolist(), q.max(0).tolist()
        s.j["accessors"].append(c); return len(s.j["accessors"]) - 1
    def esqueleto(s, talla, malla=True):
        h, c, o = reposo(talla); N = s.j["nodes"]; k0 = len(N)
        for i, n in enumerate(HUESOS): N.append(dict(name=n, translation=[round(float(x), 6) for x in CV @ o[i]], **({"children": [k0 + IH[m] for m in HUESOS if PADRES[m] == n]} if any(PADRES[m] == n for m in HUESOS) else {})))
        s.k0 = k0; s.talla = talla
        if malla:                                                      # anclas de mano: Y sigue la barra hacia el pulgar, Z sale de la palma
            from anim import marco_mano
            for l in ("l", "r"): f, n = marco_mano(talla, l); tr = h[IH[f"indice_01_{l}"]] - h[IH[f"dedos_01_{l}"]]; e = np.cross(f, n) * np.sign(np.cross(f, n) @ tr); S = cuerpo(talla)["S"]; R = CV @ np.stack([np.cross(e, n), e, n], 1); N.append(dict(name=f"ancla_mano_{l}", translation=[round(float(x), 6) for x in CV @ (f * .085 + n * .030) * S], rotation=[round(float(x), 7) for x in Q.from_matrix(R).as_quat()])); N[k0 + IH[f"hand_{l}"]]["children"].append(len(N) - 1)
        if malla:
            I = cuerpo(talla)["IBM"]; E = np.eye(4); E[:3, :3] = CV; M = E @ I @ E.T; s.j["skins"] = [dict(name="Esqueleto_" + talla, joints=[k0 + i for i in range(len(HUESOS))], skeleton=k0, inverseBindMatrices=s.dato(np.swapaxes(M, 1, 2).astype("<f4"), "MAT4", 5126))]
        s.j["scenes"][0]["nodes"].append(k0)
    def material(s, nombre, color=(1, 1, 1), rug=.9, doble=False): s.j.setdefault("materials", []).append(dict(name=nombre, pbrMetallicRoughness=dict(baseColorFactor=[*color, 1], metallicFactor=0, roughnessFactor=rug), **({"doubleSided": True} if doble else {}))); return len(s.j["materials"]) - 1
    def malla(s, nombre, partes, extra=None):
        """partes: lista de dict V, N, C (0..1 lineal), W, F, mat, zona."""
        P = []
        for p in partes:
            V = p["V"] @ CV.T; nW = p["W"]; ix = np.argsort(-nW, 1)[:, :4]; w = np.take_along_axis(nW, ix, 1); w = np.round(w / w.sum(1, keepdims=True) * 65535); w[:, 0] += 65535 - w.sum(1); ix = np.where(w > 0, ix, 0); C = np.round(np.c_[p["C"], np.ones(len(V))] * 65535).clip(0, 65535)
            a = dict(POSITION=s.dato(V.astype("<f4"), "VEC3", 5126, destino=34962, mm=True), NORMAL=s.dato((p["N"] @ CV.T).astype("<f4"), "VEC3", 5126, destino=34962), COLOR_0=s.dato(C.astype("<u2"), "VEC4", 5123, True, 34962), JOINTS_0=s.dato(ix.astype("<u1"), "VEC4", 5121, destino=34962), WEIGHTS_0=s.dato(w.astype("<u2"), "VEC4", 5123, True, 34962))
            P.append(dict(attributes=a, indices=s.dato(p["F"].astype("<u4" if len(V) > 65535 else "<u2").ravel(), "SCALAR", 5125 if len(V) > 65535 else 5123, destino=34963), material=p["mat"]))
        s.j.setdefault("meshes", []).append(dict(name=nombre, primitives=P)); s.j["nodes"].append(dict(name=nombre, mesh=len(s.j["meshes"]) - 1, skin=0, **({"extras": extra} if extra else {}))); s.j["scenes"][0]["nodes"].append(len(s.j["nodes"]) - 1)
    def clip(s, nombre, a, tol=.0006, extra=None, ciclo=False):
        """a: Anim. Quita claves redundantes con tolerancia angular (rad) y de posición."""
        L = a.local(); F = a.F; h, _, o = reposo(a.talla); C, S = [], []; hay_raiz = np.abs(a.root).max() > 1e-6 or np.abs(a.yaw).max() > 1e-6; Ry = giro([0, 0, 1.], a.yaw); k = np.arange(F)
        if hay_raiz: L[:, 0] = Ry; L[:, 1] = np.swapaxes(Ry, 1, 2) @ a.R[:, 1]
        pel = np.einsum("fji,fj->fi", Ry, a.pel - a.root) if hay_raiz else a.pel
        ext = (lambda X: np.concatenate([X, X[:1]])) if ciclo else (lambda X: X); T = F + (1 if ciclo else 0); tt = np.arange(T) / 30.; cache = {}
        def tiempo(ix):
            key = ix.tobytes()
            if key not in cache: cache[key] = s.dato(tt[ix].astype("<f4"), "SCALAR", 5126, mm=True); q = s.j["accessors"][cache[key]]; q["min"], q["max"] = [float(np.float32(tt[ix[0]]))], [float(np.float32(tt[ix[-1]]))]
            return cache[key]
        def pista(n, X, camino, tolx):
            X = ext(X); ix = reduce_claves(X, tolx, camino == "rotation"); 
            if camino == "rotation": q = np.round(X[ix] * 32767).astype("<i2"); sal = s.dato(q, "VEC4", 5122, True)
            else: sal = s.dato(X[ix].astype("<f4"), "VEC3", 5126)
            S.append(dict(input=tiempo(ix), output=sal, interpolation="LINEAR")); C.append(dict(sampler=len(S) - 1, target=dict(node=s.k0 + IH[n], path=camino)))
        for n in HUESOS:
            if n == "Root" and not hay_raiz: continue
            if n == "objeto" and a.obj is None: continue
            M = CV @ L[:, IH[n]] @ CV.T; q = Q.from_matrix(M).as_quat(); g = np.sign((q[1:] * q[:-1]).sum(1)); g[g == 0] = 1; q[1:] *= np.cumprod(g)[:, None]; X = q
            if ciclo and (X[0] * X[-1]).sum() < 0: X = X.copy()      # el signo del cierre se corrige al duplicar la primera clave
            fino = .35 if n.split("_")[0] in ("pelvis", "thigh", "calf", "foot", "spine") else 1. if n.split("_")[0] in ("upperarm", "lowerarm", "clavicle", "hand", "neck", "head") else 3.
            if ciclo: X = np.concatenate([X, X[:1] * (1 if (X[0] * X[-1]).sum() >= 0 else -1)]); e = ext; ext = lambda X: X; pista(n, X, "rotation", tol * fino); ext = e
            else: pista(n, X, "rotation", tol * fino)
        pista("pelvis", pel @ CV.T, "translation", .0002)
        if hay_raiz: pista("Root", a.root @ CV.T, "translation", .0004)
        if a.obj is not None: Rp = a.R[:, IH["spine_03"]]; x = np.einsum("fji,fj->fi", Rp, a.obj - a.cab("spine_03")); pista("objeto", x @ CV.T, "translation", .0004)
        e = dict(name=nombre, channels=C, samplers=S)
        if extra: e["extras"] = extra
        s.j.setdefault("animations", []).append(e)
    def guarda(s, p):
        s.b += b"\0" * (-len(s.b) % 4); s.j["buffers"] = [dict(byteLength=len(s.b))]; t = json.dumps(s.j, separators=(",", ":"), ensure_ascii=False).encode(); t += b" " * (-len(t) % 4); open(p, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(t) + len(s.b)) + struct.pack("<II", len(t), 0x4E4F534A) + t + struct.pack("<II", len(s.b), 0x004E4942) + bytes(s.b)); return 28 + len(t) + len(s.b)


def reduce_claves(X, tol, cuat):
    """Ajuste voraz: alarga cada tramo mientras la interpolación lineal no se aparte más de tol."""
    n = len(X)
    if np.abs(X - X[0]).max() < tol: return np.array([0])
    k = [0]; i = 0
    while i < n - 1:
        j = i + 1; b = i + 2
        while b < n:
            t = (np.arange(i + 1, b) - i)[:, None] / (b - i); Y = X[i] * (1 - t) + X[b] * t
            if cuat: Y /= np.linalg.norm(Y, axis=1, keepdims=True)
            if np.abs(Y - X[i + 1:b]).max() > tol: break
            j = b; b += 1
            if b - i > 24: break
        k.append(j); i = j
    return np.array(k)
