# Exporta los clips nuevos: GLB por talla y familia, y ficha de cada uno. python exporta2.py [tallas]   SALIDA=carpeta  SOLO="patron,patron"
import json, importlib.util
from multiprocessing import Pool
from prueba import *; carga()
from esqueleto import TALLAS
from glb import GLB, CV
from medidas import mide
sp = importlib.util.spec_from_file_location("exporta1", os.path.join(os.path.dirname(clips_autor.__file__), "exporta.py")); e1 = importlib.util.module_from_spec(sp); sp.loader.exec_module(e1)
AQUI = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.abspath(os.environ.get("SALIDA", os.path.join(AQUI, "..", "animaciones"))); SOLO = os.environ.get("SOLO", "*").split(",")
FAMS = (M, O, C_, V, B, D, R_)
EXTRA = ("rumbo", "borde_z", "barandilla_z", "pared_lateral", "pasamanos", "manillar", "contacto_manos_z", "golpes_s", "eventos", "palanca", "pomo", "balon", "bici", "contacto")
def nuevos(t): return [n for n, r in REG.items() if n not in VIEJOS and (not r["tallas"] or t in r["tallas"]) and any(fnmatch.fnmatch(n, p) for p in SOLO)]


def medida(a, r):
    """Como mide(), pero en el sentido en que de verdad avanza el clip."""
    q = a.copia(); g = a.meta.get("rumbo", 0.)
    if g: q.mundo(giro([0, 0, 1.], G(-g)))
    return mide(q, r)


def una(t):
    os.makedirs(f"{SAL}/{t}", exist_ok=True); G_, F, X = {}, {}, {}
    for n in nuevos(t):
        r = REG[n]; a = limita_munecas(haz(n, t).copia()); reparte(a); f = r["cat"]
        if f not in G_: G_[f] = GLB(f"{f} {t}"); G_[f].esqueleto(t, False)
        F[n] = e1.ficha(n, a, r); F[n].update({k: a.meta[k] for k in EXTRA if a.meta.get(k) not in (None, "")})
        if r["cat"] == M and "pisadas_s" not in F[n]: F[n]["pisadas_s"] = dict(izq=[], der=[])
        G_[f].clip(n, a, ciclo=r["ciclo"], extra=dict(ciclo=r["ciclo"], **{k: v for k, v in F[n].items() if k in ("velocidad_m_s", "rumbo", "raiz_final", "sube_m_por_ciclo")})); X[n] = {k: round(v, 1) for k, v in medida(a, r).items()}; X[n]["fuente"] = a.meta.get("fuente", "")
    kb = {f: g.guarda(f"{SAL}/{t}/{f}.glb") // 1024 for f, g in G_.items()}; print(t, len(F), kb, flush=True); return t, F, X, kb


if __name__ == "__main__":
    ts = sys.argv[1:] or list(TALLAS)
    with Pool(2) as p: R = p.map(una, ts, chunksize=1)
    json.dump(dict(fichas={t: F for t, F, _, _ in R}, medidas={t: X for t, _, X, _ in R}, reg={n: {k: v for k, v in r.items() if k != "f"} for n, r in REG.items() if n not in VIEJOS}), open(f"{SAL}/_crudo.json", "w"), ensure_ascii=False)
