# Exporta la biblioteca: GLB de clips por talla y familia, y catálogo con todos los parámetros.
import sys, json, os, time
from multiprocessing import Pool
from base import *; import clips_captura, clips_autor
from esqueleto import TALLAS
from glb import GLB, CV
from medidas import mide
SAL = os.path.abspath(os.environ.get("SALIDA", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "animaciones"))); FAM = {"desplazamiento": "desplazamiento", "vida cotidiana": "vida", "social": "social", "religiosa y procesional": "religiosa"}
r3 = lambda v: [round(float(x), 4) for x in v]


def ficha(n, a, r):
    d = dict(duracion_s=round(a.F / FPS, 4), fotogramas=a.F); v = getattr(a, "vel", 0)
    if v: d["velocidad_m_s"] = round(v, 4); d["zancada_m"] = round(v * a.F / FPS, 4)
    if getattr(a, "sube", 0): d["sube_m_por_ciclo"] = round(a.sube, 4)
    if r.get("raiz"): x = CV @ a.root[-1]; d["raiz_final"] = dict(x=round(float(x[0]), 4), y=round(float(x[1]), 4), z=round(float(x[2]), 4), giro_grados=round(float(np.degrees(a.yaw[-1])), 2))
    C = {l: [round(i / FPS, 3) for i, j in tramos((lambda c: c[0] | c[1])(pisadas(a, l))) if i > 0 or r["ciclo"]] for l in LADOS}
    if r["cat"] == "desplazamiento" or v or r.get("raiz"): d["pisadas_s"] = dict(izq=C["l"], der=C["r"])
    if "peldano_alto" in a.meta: k = int(np.argmin(np.abs(a.R[:, IH["foot_l"]] - np.eye(3)).sum((1, 2)) + 9 * (np.arange(a.F) < 3))); y_ = np.array([(a.cab("foot_l")[i, 2] + a.sube * i / a.F - a.h[IH["foot_l"]][2]) for i in range(a.F)]); k = int(np.argmin(np.abs(y_ - np.round(y_ / (2 * a.meta['peldano_alto'])) * 2 * a.meta['peldano_alto']) + np.abs(a.R[:, IH["foot_l"]] - np.eye(3)).sum((1, 2)))); p = a.cab("foot_l")[k % a.F] + [0, -v * k / FPS, a.sube * k / a.F]; d["escalon"] = dict(alto=a.meta["peldano_alto"], huella=a.meta["peldano_huella"], borde_z0=round(float((-p[1] + .01) % (2 * a.meta['peldano_huella']) - .10), 4)); d["escalon"].update(primera_arista_z=round(d["escalon"]["borde_z0"] + a.meta["peldano_huella"], 4), nota="Con Root en t=0 a la cota de salida, la arista del primer peldaño (el que se sube o el que se baja) queda a primera_arista_z metros por delante de Root")
    for k in ("enlaza", "varal_alto", "varal_lateral", "varal_recorrido", "varal_curva", "puerta", "bisagra", "manilla_alto", "radio_manilla", "sentido", "volante", "barra", "pared_atras", "encuentro", "pendiente"):
        if k in a.meta and a.meta[k] is not None: d["puerta_grados" if k == "puerta" else k] = a.meta[k]
    return d
def pisadas(a, l):
    x = a.cab(f"foot_{l}"); R = a.R[:, IH[f"foot_{l}"]]; t, b, _ = puntos_pie(a, l); return [(x + ap(R, np.broadcast_to(p, x.shape)))[:, 2] < .010 * a.S for p in (t, b)]


def una(t):
    os.makedirs(f"{SAL}/{t}", exist_ok=True); G_ = {}; F, M = {}, {}
    for n, r in REG.items():
        if r["tallas"] and t not in r["tallas"]: continue
        a = haz(n, t).copia(); reparte(a); f = FAM[r["cat"]]
        if f not in G_: G_[f] = GLB(f"animaciones {f} {t}"); G_[f].esqueleto(t, False)
        F[n] = ficha(n, a, r); G_[f].clip(n, a, ciclo=r["ciclo"], extra=dict(ciclo=r["ciclo"], **{k: v for k, v in F[n].items() if k in ("velocidad_m_s", "raiz_final", "sube_m_por_ciclo")})); M[n] = {k: round(v, 1) for k, v in mide(a, r).items()}
    kb = {f: g.guarda(f"{SAL}/{t}/{f}.glb") // 1024 for f, g in G_.items()}; print(t, len(F), kb, flush=True); return t, F, M, kb


if __name__ == "__main__":
    ts = sys.argv[1:] or list(TALLAS)
    with Pool(2) as p: R = p.map(una, ts, chunksize=1)
    C = {}
    for n, r in REG.items():
        fu = haz(n, "hombre").meta.get("fuente", "") if "hombre" in ts else ""; C[n] = dict(familia=FAM[r["cat"]], descripcion=r["desc"], ciclo=r["ciclo"], raiz=bool(r.get("raiz")), captura_base=fu, **{k: v for k, v in r.items() if k in ("util", "asiento", "separacion", "separacion_lateral", "alto") and v and v != "ninguno"}, tallas={t: F[n] for t, F, _, _ in R if n in F})
    if len(ts) == 7: json.dump(dict(version="1.0", fps=FPS, unidades="metros, Y arriba, frente +Z", clips=C), open(f"{SAL}/catalogo.json", "w"), ensure_ascii=False, indent=1); json.dump({t: M for t, _, M, _ in R}, open(os.environ.get("MEDIDAS", f"{SAL}/../pruebas/medidas.json"), "w"), ensure_ascii=False, indent=0)
