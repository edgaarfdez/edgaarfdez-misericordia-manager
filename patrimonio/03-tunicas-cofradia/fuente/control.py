# Control de atravesamientos: pantalón y calzado (lo único del cuerpo que existe bajo la túnica) contra la túnica, y falda contra la capa, en todos los fotogramas de cada animación.
import sys, json
from pose import *
from mathutils.bvhtree import BVHTree
from mathutils import Vector


def fuera(V, F, pts, cz):
    t = BVHTree.FromPolygons([Vector(a) for a in V], F); r = []
    for a in pts:
        o = np.array([cz[0], cz[1], a[2]]); d = a - o; L = np.linalg.norm(d)
        if L < 1e-4: continue
        h = t.ray_cast(Vector(o), Vector(d / L), L); r.append(0 if h[0] is None else L - h[3])
    return np.array(r)


def controla(talla, clip, lod=1, cada=4, detalle=False):
    c, B, P, D = monta(talla, lod); Q = anima(c, B, P, D, clip); pts = np.vstack([D[k]['V'] for k in ('Pantalon', 'Zapatos')]); W = np.vstack([D[k]['W'] for k in ('Pantalon', 'Zapatos')]); ph = np.c_[pts, np.ones(len(pts))]; peor = [0, 0, 0]; capa = 0; n = tot = 0
    for i, q in enumerate(Q[::cada]):
        M = q.G(); v = piel({k: D[k] for k in ("Tunica", "Capa", "Tunica_Bajo_Capa")}, B, M); p = (np.einsum("ij,jkl->ikl", W, M) @ ph[..., None])[:, :3, 0]; cz = q.cab("pelvis"); bajo = v["Tunica"][D["Tunica"]["V"][:, 2] < B["falda_0_b"][1][2] + .03][:, 2].max(); p = p[p[:, 2] > bajo + .005]; f = fuera(v["Tunica"], D["Tunica"]["F"], p, cz); n += (f > .002).sum(); tot += len(f)
        if f.max(initial=0) > peor[0]: peor = [f.max(), i * cada, p[f.argmax()] - cz]
        if clip == "andar_cruz_guia": s = v["Tunica_Bajo_Capa"]; s = s[(s[:, 1] > cz[1] + .05) & (s[:, 2] < cz[2] - .1) & (s[:, 2] > .12)]; t = BVHTree.FromPolygons([Vector(a) for a in v["Capa"]], D["Capa"]["F"]); capa = max(capa, fuera(v["Capa"], D["Capa"]["F"], s, cz).max(initial=0))
    return dict(talla=talla, clip=clip, puntos=int(tot), fuera=int(n), max_mm=round(float(peor[0]) * 1000, 1), donde=[round(float(a), 2) for a in np.r_[peor[1], peor[2]]], capa_mm=round(float(capa) * 1000, 1))


if __name__ == "__main__":
    solo = [a for a in sys.argv[1:] if a.startswith("andar")]; sys.argv = [a for a in sys.argv if not a.startswith("andar")]
    R = [controla(t, k) for t in (sys.argv[1:] or ["hombre", "mujer", "robusto", "mayor", "adolescente", "nino"]) for k in (solo or ("andar_hachon_izq", "andar_portador_der", "andar_cruz_guia", "parado"))]
    for r in R: print(r)
    json.dump(R, open("../modelos/control-atravesamientos.json", "w"), indent=1)
