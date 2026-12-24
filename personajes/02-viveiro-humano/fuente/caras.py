# Cabezas con expresión: las 40 de Nueva Generación y el protagonista, con dientes, lengua y 21 formas faciales (morph targets).
# python caras.py salida [todas|prota|MM-CAR-01,...]   Usa la cadena de assets/nueva-generacion/personas sin modificarla.
import os, sys, json
AQUI = os.path.dirname(os.path.abspath(__file__)); NG = os.path.abspath(f"{AQUI}/../../../assets/nueva-generacion"); sys.path[:0] = [f"{NG}/personas/lib", f"{NG}/lib"]
import persona_glb as pg
from ropa import *
from persona_glb import *
from cabeza import objetivo
import poblacion
E_ = "expression/units/caucasian/"
FORMAS = {   # nombre -> [(objetivo de MakeHuman CC0, peso)]
    "parpado_izq": [("eye-left-closure", 1.)], "parpado_der": [("eye-right-closure", 1.)], "ojos_abiertos": [("eye-left-opened-up", 1.), ("eye-right-opened-up", 1.)], "ojos_entornados": [("eye-left-slit", 1.), ("eye-right-slit", 1.)],
    "ceja_izq_sube": [("eyebrows-left-up", 1.)], "ceja_der_sube": [("eyebrows-right-up", 1.)], "cejas_centro_sube": [("eyebrows-left-inner-up", 1.), ("eyebrows-right-inner-up", 1.)], "cejas_bajan": [("eyebrows-left-down", 1.), ("eyebrows-right-down", 1.)],
    "boca_abre": [("mouth-open", 1.)], "sonrisa": [("mouth-corner-puller", 1.)], "boca_triste": [("mouth-depression", 1.)], "labios_aprietan": [("mouth-compression", 1.)], "labios_redondos": [("mouth-pursing", .75), ("mouth-protusion", .45)], "labios_separan": [("mouth-part-later", 1.)], "boca_ancha": [("mouth-retraction", 1.)], "labio_sube": [("mouth-upward-retraction", 1.)],
    "nariz_arruga": [("nose-left-elevation", 1.), ("nose-right-elevation", 1.), ("nose-compression", .5)],
    "mira_izq": [], "mira_der": [], "mira_arriba": [("eye-left-opened-up", .45), ("eye-right-opened-up", .45)], "mira_abajo": [("eye-left-closure", .42), ("eye-right-closure", .42)]}
N_ = list(FORMAS); GIROS = {"mira_izq": ((0, 0, 1.), 28), "mira_der": ((0, 0, 1.), -28), "mira_arriba": ((1., 0, 0), -20), "mira_abajo": ((1., 0, 0), 24)}


def deltas(talla):
    b = mh.Base(); b.macro(**TALLAS[talla][1]); k = TALLAS[talla][0] / np.ptp((np.array(b.v) + np.array(b.delta))[:13380, 1] * .1); return {n: sum((objetivo(E_ + o) * w for o, w in L), np.zeros((19158, 3))) * k for n, L in FORMAS.items()}


class CG(PG):
    """GLB con formas faciales en almacenamiento disperso."""
    formas = None
    def disperso(s, d):
        i = np.flatnonzero(np.abs(d).max(1) > 4e-5)
        if not len(i): i = np.array([0])
        a = s.dato(i.astype("<u2"), "SCALAR", 5123); v = s.dato(d[i].astype("<f4"), "VEC3", 5126); ai, av = s.j["accessors"][a], s.j["accessors"].pop(v); s.j["accessors"].pop(a); q = np.zeros_like(d); q[i] = d[i]; q = q.astype("<f4")
        s.j["accessors"].append(dict(componentType=5126, count=len(d), type="VEC3", min=q.min(0).tolist(), max=q.max(0).tolist(), sparse=dict(count=len(i), indices=dict(bufferView=ai["bufferView"], componentType=5123), values=dict(bufferView=av["bufferView"])))); return len(s.j["accessors"]) - 1
    def skin(s, nombre, partes, extra=None):
        if s.formas is None or nombre not in ("CABEZA", "BOCA", "PESTANAS", "OJOS", "DIENTES"): return super().skin(nombre, partes, extra)
        top = s.top; ix = dict(CABEZA=[top["vi"]], PESTANAS=[np.unique(np.concatenate([np.array(x) for x in ff])) for ff, _, _ in top["pest"]], BOCA=[np.unique(np.concatenate([np.array(x) for x in top["boca"]]))] if top["boca"] else [], DIENTES=[p.get("ix") for p in partes]).get(nombre); L = []
        for k, p in enumerate(partes):
            V = p["V"]
            if nombre == "OJOS":
                c = V[0].copy(); r = np.abs(V[:, 0] - c[0]).max(); c[1] += r * 1.045; D = {}
                for n in N_:
                    if n in GIROS: e, g = GIROS[n]; from esqueleto import giro; D[n] = (V - c) @ giro(np.array(e), np.radians(g)).T + c - V
                    else: D[n] = np.zeros_like(V)
            elif p.get("D") is not None: D = p["D"]
            else: D = {n: s.formas[n][ix[k]] for n in N_}
            if nombre == "PESTANAS":                                  # la pestaña va rígida con su raíz: al cerrar el ojo no se arruga en la comisura
                u = np.asarray(p["UV"]); ro = np.flatnonzero(u[:, 1] > .8); j = ro[np.abs(u[:, 0][:, None] - u[ro, 0][None]).argmin(1)]; D = {n: d[j] for n, d in D.items()}
            L.append((p, D))
        P = []
        for p, D in L:
            keys = [q for q in ("V", "N", "UV", "C", "W") if p.get(q) is not None]
            if s.red < 1 and nombre == "CABEZA": T = simplifica(p["V"], p["T"], int(len(p["T"]) * max(s.red, .55)), .006); u, i = np.unique(T, return_inverse=True); p = dict(p, T=i.reshape(-1, 3), **{q: np.asarray(p[q])[u] for q in keys}); D = {n: d[u] for n, d in D.items()}
            P.append((p, D)); s.cuenta = getattr(s, "cuenta", 0) + len(p["T"])
        pr = []
        for p, D in P:
            V = p["V"] @ CV.T; W = p["W"]; j = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, j, 1); w = np.round(w / w.sum(1, keepdims=True) * 65535); w[:, 0] += 65535 - w.sum(1); j = np.where(w > 0, j, 0); a = dict(POSITION=s.dato(V.astype("<f4"), "VEC3", 5126, destino=34962, mm=True), NORMAL=s.dato((p["N"] @ CV.T).astype("<f4"), "VEC3", 5126, destino=34962))
            if p.get("UV") is not None: a["TEXCOORD_0"] = s.dato(np.asarray(p["UV"]).astype("<f4"), "VEC2", 5126, destino=34962)
            a.update(JOINTS_0=s.dato(j.astype("<u1"), "VEC4", 5121, destino=34962), WEIGHTS_0=s.dato(w.astype("<u2"), "VEC4", 5123, True, 34962)); T = [dict(POSITION=s.disperso(D[n] @ CV.T)) for n in N_]; pr.append(dict(attributes=a, indices=s.dato(p["T"].astype("<u2").ravel(), "SCALAR", 5123, destino=34963), material=p["mat"], targets=T))
        s.j.setdefault("meshes", []).append(dict(name=nombre, primitives=pr, weights=[0.] * len(N_), extras=dict(targetNames=N_))); s.j["nodes"].append(dict(name=nombre, mesh=len(s.j["meshes"]) - 1, skin=0, **({"extras": extra} if extra else {}))); s.j["scenes"][0]["nodes"].append(len(s.j["nodes"]) - 1)


_vieja = pg.cabeza_glb
def cabeza_expresiva(g, talla, f, N=1024, dens=1.):
    """La cabeza de Nueva Generación más dientes y lengua, todo con sus formas."""
    if not isinstance(g, CG): g.__class__ = CG
    g.top = topologia(talla); g.formas = deltas(talla); r = _vieja(g, talla, f, N, dens); P = forma(talla, f); b = g.top["c"]["base"]; L = []; md, ml = g.mat("DIENTES", factor=(.86, .80, .68, 1), rug=.5), g.mat("LENGUA", factor=(.17, .045, .042, 1), rug=.5)
    S_ = g.top["S"]; mg = g.mat("ENCIAS", factor=(.40, .12, .11, 1), rug=.45); Q = {}
    for gr in ("helper-upper-teeth", "helper-lower-teeth", "helper-tongue"):
        F = [[i for i, _ in q] for n, q in b.faces if n == gr]; vi = np.unique(np.concatenate([np.array(x) for x in F])); k = dict(zip(vi, range(len(vi)))); Q[gr] = (vi, np.array([[k[x[0]], k[x[j]], k[x[j + 1]]] for x in F for j in range(1, len(x) - 1)]), P[vi])
    vi, _, v = Q["helper-lower-teeth"]; A = np.c_[np.ones(len(vi)), v[:, 1]]; aj = {n: np.linalg.lstsq(A, g.formas[n][vi], rcond=None)[0] for n in N_}; mandibula = lambda X: {n: np.c_[np.ones(len(X)), X[:, 1]] @ aj[n] for n in N_}      # giro de la mandíbula, por profundidad
    for gr, (vi, T, v) in Q.items():
        n_ = normales(v, T)
        if gr == "helper-tongue": v = v + np.array([0, .012, -.0065]) * S_; L.append(dict(V=v, N=n_, T=T, W=en_cabeza(len(v)), mat=ml, ix=vi, D={n: d * [0, .9, .95] for n, d in mandibula(v).items()})); continue
        if "upper" in gr: v = v - np.array([0, .0015, .0040]) * S_; bz = v[:, 2].min(); v[v[:, 2] < bz + .0075 * S_, 2] = bz + .0012 * S_      # los incisivos asoman bajo el labio al abrir, con el borde parejo
        zc_ = v[T][:, :, 2].mean(1); enc = zc_ > v[:, 2].min() + .0095 * S_ if "upper" in gr else zc_ < v[:, 2].max() - .0085 * S_
        for q, m in ((~enc, md), (enc, mg)): u, i = np.unique(T[q], return_inverse=True); L.append(dict(V=v[u], N=n_[u], T=i.reshape(-1, 3), W=en_cabeza(len(u)), mat=m, ix=vi[u]))
    # fondo de la boca: cuenco oscuro detrás de los dientes; su mitad baja acompaña a la mandíbula
    su, ba = Q["helper-upper-teeth"][2], Q["helper-lower-teeth"][2]; d = np.vstack([su, ba]); hx, y0, y1, zc = np.abs(d[:, 0]).max(), d[:, 1].min(), d[:, 1].max(), (su[:, 2].min() + ba[:, 2].max()) / 2; hz = (d[:, 2].max() - d[:, 2].min()) * .47; nu, nv = 18, 7; V = []; T = []
    for i in range(nv + 1):
        a = np.pi / 2 * i / nv
        for q in range(nu): b_ = 2 * np.pi * q / nu; V.append([hx * .97 * np.cos(a) ** .7 * np.cos(b_), y0 + (y1 - y0) * (.50 + .85 * np.sin(a) - .22 * np.cos(a) * np.sin(b_) ** 2), zc + hz * (1. if np.sin(b_) > 0 else 1.45) * np.cos(a) ** .7 * np.sin(b_)])
    for i in range(nv):
        for q in range(nu): a, b_, c, e = i * nu + q, i * nu + (q + 1) % nu, (i + 1) * nu + (q + 1) % nu, (i + 1) * nu + q; T += [(a, b_, c), (a, c, e)]
    V, T = np.array(V), np.array(T); baja = np.clip((zc - V[:, 2]) / hz * 1.6 + .25, 0, 1)[:, None]; D = {n: q * baja for n, q in mandibula(V).items()}; L.append(dict(V=V, N=-normales(V, T), T=T, W=en_cabeza(len(V)), mat=g.mat("FONDO_BOCA", factor=(.022, .006, .006, 1), rug=1., doble=True), ix=None, D=D))
    m = g.j["materials"][L[-1]["mat"]]; m["extensions"] = dict(KHR_materials_unlit={}); g.j["extensionsUsed"] = sorted({*g.j.get("extensionsUsed", []), "KHR_materials_unlit"})
    g.skin("DIENTES", L); g.formas = None; return r
import ropa
pg.cabeza_glb = cabeza_expresiva; ropa.cabeza_glb = cabeza_expresiva
sp = os.path.join(NG, "personas/lib/lote.py")
import lote


def hace(a):
    sal, k, i, n = a; N, re, de = lote.NIV[n]
    if k == "P": f = PROTA; p = f"{sal}/MM-PRO-01_LOD{n}.glb"; t, kb = persona(p, f, lote.cj(0), (2048, 1024)[n], None, (1., .45)[n], (1., .35)[n]); return "MM-PRO-01", n, int(t), int(kb)
    f = poblacion.ficha(i); t, kb = persona(f"{sal}/{f['id']}_LOD{n}.glb", f, None, N, None, re, de); return f["id"], n, int(t), int(kb)


if __name__ == "__main__":
    from multiprocessing import Pool
    sal = os.path.abspath(sys.argv[1]); q = sys.argv[2] if len(sys.argv) > 2 else "todas"; os.makedirs(sal, exist_ok=True); ids = range(40) if q == "todas" else [] if q == "prota" else [int(x) - 1 for x in q.split(",")]; J = [(sal, "P", 0, n) for n in (0, 1)] * (q in ("todas", "prota")) + [(sal, "R", i, n) for i in ids for n in (0, 1)]
    with Pool(2) as p: R = p.map(hace, J, chunksize=1)
    o = {}
    for id_, n, t, kb in R: o.setdefault(id_, {})[f"LOD{n}"] = dict(tri=t, kb=kb)
    for i in ids: f = poblacion.ficha(i); o[f["id"]]["ficha"] = f
    json.dump(dict(formas=N_, cabezas=o), open(f"{sal}/caras.json", "w"), ensure_ascii=False, indent=1); print({k: {a: b for a, b in v.items() if a != "ficha"} for k, v in o.items()})
