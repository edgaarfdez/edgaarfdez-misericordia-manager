# Clips de la biblioteca con la tela de las túnicas de la Cofradía resuelta (falda, capa, cíngulo, capuz). Usa sin modificar el código de
# patrimonio/03-tunicas-cofradia/fuente (rama claude/assets/tunicas-cofradia). TUNICAS=<esa carpeta> python tunicas.py salida [tallas]
import sys, os, json
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, AQUI); sys.path.append(os.path.abspath(os.environ.get("TUNICAS", f"{AQUI}/../../../patrimonio/03-tunicas-cofradia/fuente")))
import numpy as np
from base import *; import clips_autor, clips_captura
import pose as tp, pose
clip("tunica_andar", clips_autor.R_, "Anda con túnica, manos libres, a paso de procesión", True)(lambda t: clips_autor.relaja(clips_autor.paso_lento(t, clips_autor.V_CIRIO)))      # la zancada de calle no cabe en la falda
LISTA = [n for n, r in REG.items() if n.split("_")[0] in ("cirio", "trono", "cruz", "farol", "estandarte")] + ["tunica_andar", "espera", "rezar_de_pie", "misa_de_pie", "inclinacion", "golpe_pecho", "santiguarse", "persignarse", "comulgar", "conversar_a", "escuchar_a"]


def pasa(n, t, B):
    """Clip de la biblioteca -> poses del esqueleto de túnica (los huesos comunes tienen el mismo reposo)."""
    a = haz(n, t); Q = []; hu = [k for k in B if k in IH]
    for i in range(a.F):
        P = tp.Pose(B)
        for k in B:                                                       # los que no están en la biblioteca siguen a su padre hasta que se resuelve la tela
            P.R[k] = a.R[i, IH[k]].copy() if k in IH else P.R[B[k][2]].copy()
        P.t["pelvis"] = a.pel[i] - B["pelvis"][0]
        if REG[n].get("raiz"): P.raiz = (a.root[i].copy(), a.yaw[i])
        if a.obj is not None: P.t["objeto"] = P.R["spine_03"].T @ (a.obj[i] - P.cab("spine_03")) - (B["objeto"][0] - B["spine_03"][0])
        Q.append(P)
    return a, Q


def cingulo(Q, B, D, S, ciclo):
    """El cíngulo cuelga a plomo y solo se separa lo que le empuja la falda en ese costado."""
    from scipy.ndimage import gaussian_filter1d, maximum_filter1d
    T = D["Tunica"]; cen = np.mean([B[f"falda_{k}_a"][0] for k in range(tp.NF)], 0); pel0 = B["pelvis"][0]; e = B["cingulo_c"][1]; d = u3(np.r_[(e - cen)[:2], 0]); la_ = np.array([-d[1], d[0], 0]); m = (T["V"][:, 2] < B["cingulo_a"][0][2] + .03) & ((T["V"] - cen) @ d > 0) & (np.abs((T["V"] - cen) @ la_) < .20 * S); V, W = np.c_[T["V"][m], np.ones(m.sum())], T["W"][m]
    hu = [(B[f"cingulo_{q}"][0], B[f"cingulo_{q}"][1]) for q in "abc"]; ang = np.zeros((len(Q), 3)); lat0 = float((e - cen) @ la_)
    for i, P in enumerate(Q):
        x = (np.einsum("ij,jkl->ikl", W, P.G()) @ V[..., None])[:, :3, 0]; x = (x - P.cab("pelvis")) @ P.R["pelvis"] + pel0; r, z, l = (x - cen) @ d, x[:, 2], np.abs((x - cen) @ la_ - lat0); p = hu[0][0]
        for k, (a, b) in enumerate(hu):
            v = b - a; L = np.hypot(v @ d, v[2]); th = .02
            for _ in range(3): zt = p[2] - L * np.cos(th); q = (np.abs(z - zt) < .035 * S) & (l < .045 * S); th = max(.02, np.arcsin(np.clip((r[q].max() + .011 - (p - cen) @ d) / L, 0, .8))) if q.any() else th
            ang[i, k] = th; p = p + d * L * np.sin(th) + np.array([0, 0, -L * np.cos(th)])
    mo = "wrap" if ciclo else "nearest"; ang = np.maximum(gaussian_filter1d(maximum_filter1d(ang, 3, axis=0, mode=mo), 1.5, axis=0, mode=mo), 0)
    for i, P in enumerate(Q):
        R = P.R["pelvis"]; t = R @ np.cross([0, 0, -1.], d)
        for k, q in enumerate("abc"): v = hu[k][1] - hu[k][0]; P.R[f"cingulo_{q}"] = tp.rot(t, ang[i, k] - np.arctan2(v @ d, -v[2])) @ R
    return Q


HOLGURA = float(os.environ.get("HOLGURA", .050))
def holgura(B, D, m):
    """Pantalón y calzado engordados m metros alrededor del eje de cada pierna: la zancada real pide más vuelo de falda que la marcha original."""
    V, W = [np.vstack([D[k][q] for k in ("Pantalon", "Zapatos")]) for q in "VW"]; e = V.copy()
    for g, l in ((1, "l"), (-1, "r")):
        q = V[:, 0] * g > 0; a = np.array([B[f"{h}_{l}"][0] for h in ("foot", "calf", "thigh")]); ax = np.stack([np.interp(V[q, 2], a[:, 2], a[:, i]) for i in (0, 1)], 1); v = V[q, :2] - ax; e[q, :2] += m * v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6)
    return e, W


def resuelve(c, B, Pe, D, n, t):
    a, Q = pasa(n, t, B); D = dict(D); pp, pw = tp.piernas(c, Pe, D); ex, ew = holgura(B, D, HOLGURA * c["alt"] / 1.76); D["_piernas"] = (np.vstack([pp, ex]), np.vstack([pw, ew])); M = tp.Marcha(c, B, D); Vt, Wt = [np.vstack([D[k][q] for k in ("Tunica_Bajo_Capa", "Pantalon", "Zapatos")]) for q in "VW"]
    z = (Vt[:, 1] > -.03) & (Vt[:, 2] < .5 * c["alt"]); pa = max(1, z.sum() // 900); M.vcapa = D["Capa"]["V"]; M.falda = (Vt[z][::pa], Wt[z][::pa]); ci = REG[n]["ciclo"]; anda = ci and getattr(a, "vel", 0) > 0; amp = (.62 if n.startswith(("trono", "cruz")) else 1.) if anda else 0.
    if ci: return a, cingulo(tp.telas(M, Q, 5, amp), B, D, c["alt"] / 1.76, True)
    pre = [Q[0].copia() for _ in range(30)]; return a, cingulo(tp.telas(M, pre + Q, 1, 0.)[30:], B, D, c["alt"] / 1.76, False)          # acción única: la tela llega asentada al primer fotograma


def atraviesa(B, D, Q):
    """Mismo control que control.py de las túnicas: pantalón y calzado que asoman fuera de la falda."""
    from control import fuera
    pts, W = [np.vstack([D[k][q] for k in ("Pantalon", "Zapatos")]) for q in "VW"]; ph = np.c_[pts, np.ones(len(pts))]; n = tot = 0; peor = 0.
    for q in Q:
        M = q.G(); v = tp.piel({"T": D["Tunica"]}, B, M)["T"]; p = (np.einsum("ij,jkl->ikl", W, M) @ ph[..., None])[:, :3, 0]; bajo = v[D["Tunica"]["V"][:, 2] < B["falda_0_b"][1][2] + .03][:, 2].max(); f = fuera(v, D["Tunica"]["F"], p[p[:, 2] > bajo + .005], q.cab("pelvis")); n += int((f > .002).sum()); tot += len(f); peor = max(peor, float(f.max(initial=0)))
    return dict(puntos=tot, fuera=n, max_mm=round(peor * 1000, 1))


if __name__ == "__main__":
    import bpy, blend, exportar as ex
    out = os.path.abspath(sys.argv[1]); os.makedirs(out, exist_ok=True); lista = os.environ.get("CLIPS", "").split() or LISTA; tab = {}
    for t in sys.argv[2:] or list(tp.TALLAS if hasattr(tp, "TALLAS") else ("hombre", "mujer", "robusto", "mayor", "adolescente", "nino")):
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = FPS; c, B, Pe, D = tp.monta(t, 1); arm = blend.armazon(B, f"Esqueleto_{t}"); R = {}
        for n in lista:
            a, Q = resuelve(c, B, Pe, D, n, t); R[n] = dict(duracion_s=round(a.F / FPS, 4), ciclo=REG[n]["ciclo"], velocidad_m_s=round(getattr(a, "vel", 0.), 4), **atraviesa(B, D, Q[::4]))
            if hasattr(Q[0], "raiz"):
                for P, q in zip(Q, range(a.F)): P.raiz = (a.root[q], a.yaw[q])
                for P in Q: P.t["Root"] = P.raiz[0]; G_ = giro(np.array([0, 0, 1.]), P.raiz[1]) if abs(P.raiz[1]) > 1e-6 else np.eye(3); P.R = {k: G_ @ v for k, v in P.R.items()}
            ac = blend.accion(arm, n, Q, REG[n]["ciclo"])
            if REG[n].get("raiz"):                                        # trayectoria de la raíz: blend.accion solo graba pelvis y objeto
                from bpy_extras import anim_utils
                Re = np.array(arm.data.bones["Root"].matrix_local.to_3x3()); T = np.array([Re.T @ np.asarray(q.t["Root"], float) for q in Q]); cb = anim_utils.action_get_channelbag_for_slot(ac, ac.slots[0])
                for i in range(3): cu = cb.fcurves.new('pose.bones["Root"].location', index=i); cu.keyframe_points.add(len(T)); cu.keyframe_points.foreach_set("co", np.c_[np.arange(len(T)) + 1., T[:, i]].ravel()); cu.keyframe_points.foreach_set("interpolation", [1] * len(T)); cu.update()
        ex.exporta(f"{out}/tunica-{t}.glb", [arm], True); ex.retoca(f"{out}/tunica-{t}.glb"); tab = {t: R}; print(t, len(R), os.path.getsize(f"{out}/tunica-{t}.glb") // 1024, "KB", {k: v for k, v in R.items() if v["fuera"]}, flush=True); json.dump(tab, open(f"{out}/tela-{t}.json", "w"), indent=0, ensure_ascii=False)
