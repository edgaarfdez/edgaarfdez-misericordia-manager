# Humanidad Realista · datos de partida: malla HM08 (MakeHuman, CC0), prendas, pelo y texturas CC0 del paquete npm ara3d-data 1.4.0.
#   MH_DATA = mpfb2/src/mpfb/data      ARA = ara3d-data/assets
import os, sys, types, gzip, json, struct
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.abspath(AQUI + "/../.."); ARA = os.environ.get("ARA", "/home/claude/ext/ara/package/assets")
os.environ.setdefault("MH_DATA", "/home/claude/ext/mpfb2/src/mpfb/data")
# mh.py solo necesita Blender para posar; aquí se usa la malla en memoria
for n in ("bpy", "mathutils"): sys.modules.setdefault(n, types.ModuleType(n))
for n in ("Matrix", "Quaternion", "Vector"): setattr(sys.modules["mathutils"], n, None)
sys.path[:0] = [RAIZ + "/assets/nueva-generacion/personas/lib", RAIZ + "/assets/nueva-generacion/lib"]
from esqueleto import cuerpo, TALLAS, IH, HUESOS
import cabeza
from cabeza import forma, objetivo, raster
from poblacion import ficha
TIPOS = dict(Float32Array="f4", Uint32Array="u4", Uint16Array="u2", Int16Array="i2", Uint8Array="u1")
def paquete(f):
    b = gzip.decompress(open(os.path.join(ARA, f), "rb").read()); n = struct.unpack("<I", b[4:8])[0]; j = json.loads(b[8:8 + n]); o = b[8 + n:]
    return j["meta"], {a["name"]: np.frombuffer(o, TIPOS[a["type"]], a["length"], a["offset"]) for a in j["arrays"]}
class Pieza:
    """Prenda, pelo u ojos: cada vértice cuelga de tres vértices del cuerpo (mhclo)."""
    def __init__(s, f):
        s.meta, a = paquete(f); s.ref = a["refs"].reshape(-1, 3).astype(int); s.w = a["weights"].reshape(-1, 3).astype(float); s.off = a["offsets"].reshape(-1, 3).astype(float); s.uv = a["uvs"].reshape(-1, 2).astype(float); s.borra = a.get("deleteVerts", np.zeros(0, int)).astype(int)
        T, U, k = [], [], 0
        for n in a["faceSizes"].astype(int):
            v, t = a["faceVerts"][k:k + n], a["faceUVs"][k:k + n]; k += n
            for j in range(1, n - 1): T.append((v[0], v[j], v[j + 1])); U.append((t[0], t[j], t[j + 1]))
        s.T, s.U = np.array(T, int), np.array(U, int); s.esc = s.meta["scale"]
    def ajusta(s, P):
        if s.esc is None or any(e is None for e in s.esc): s.esc = [[5399, 11998, None], [791, 881, None], [962, 5320, None]]; B = np.array(cuerpo('hombre')['base'].v); [e.__setitem__(2, abs(B[e[0], i] - B[e[1], i])) for i, e in enumerate(s.esc)]
        (a, b, dx), (c, d, dy), (e, f, dz) = s.esc; k = np.array([abs(P[a, 0] - P[b, 0]) / dx, abs(P[e, 1] - P[f, 1]) / dz, abs(P[c, 2] - P[d, 2]) / dy]); o = np.stack([s.off[:, 0], -s.off[:, 2], s.off[:, 1]], 1) * k
        return (P[s.ref] * s.w[..., None]).sum(1) + o
    def partes(s):
        """Componentes conexas por triángulo."""
        from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
        n = len(s.ref); e = np.vstack([s.T[:, :2], s.T[:, 1:]]); _, l = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False); return l[s.T[:, 0]]
def texto(f): import glob; return glob.glob(os.path.join(ARA, "textures", f + ".*"))[0]
CAT = json.load(open(os.path.join(ARA, "catalog.json")))
