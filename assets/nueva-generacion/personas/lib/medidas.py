# Medidas objetivas por clip: deslizamiento de pies, penetración, cierre de bucle, rodillas/codos y tirones.
from base import *


def mide(a, r):
    F = a.F; v = getattr(a, "vel", 0.); cic = r["ciclo"]; C = getattr(a, "contacto", None); m = {}; k = 3 if cic else 1; q = a.toma(np.tile(np.arange(F), k)) if cic else a; n = q.F; des = []; hun = 0; flo = []
    off = np.zeros((n, 3)); off[:, 1] = -np.arange(n) * v / FPS; up = getattr(a, "sube", 0.); off[:, 2] = np.arange(n) * up / F
    for l in LADOS:
        x = q.cab(f"foot_{l}") + off; R = q.R[:, IH[f"foot_{l}"]]; t, b, _ = puntos_pie(q, l); pt, pb = x + ap(R, np.broadcast_to(t, x.shape)), x + ap(R, np.broadcast_to(b, x.shape))
        if "pendiente" in a.meta: k_ = a.meta["pendiente"]; pt, pb = pt.copy(), pb.copy(); pt[:, 2] += k_ * pt[:, 1]; pb[:, 2] += k_ * pb[:, 1]; z_ = min(pt[:, 2].min(), pb[:, 2].min()); pt[:, 2] -= z_; pb[:, 2] -= z_
        ct, cb = contactos_puros(pt, pb, a.S); vt, vb = (np.linalg.norm(np.diff(p[:, :2], axis=0), axis=1) * FPS for p in (pt, pb)); ct, cb = ct[1:] & ct[:-1], cb[1:] & cb[:-1]; v_ = np.where(ct & cb, np.minimum(vt, vb), np.where(ct, vt, vb)); des.append([v_[ct | cb]])       # si pivota sobre el talón o la bola, el otro extremo se mueve sin deslizar
        if up == 0: hun = max(hun, -min(pt[:, 2].min(), pb[:, 2].min()))
    d = np.concatenate([y for x in des for y in x]) if des else np.zeros(1); m["desliza_mm_s"] = float(np.percentile(d, 95) * 1000) if len(d) else 0.; m["hunde_mm"] = float(max(hun, 0) * 1000)
    ang = lambda a_, b_: np.degrees(np.arccos(np.clip((u3(a_) * u3(b_)).sum(1), -1, 1))); H = {h: q.cab(h) for h in ("thigh_l", "calf_l", "foot_l", "thigh_r", "calf_r", "foot_r", "upperarm_l", "lowerarm_l", "hand_l", "upperarm_r", "lowerarm_r", "hand_r")}
    m["rodilla_max"] = float(max(ang(H[f"calf_{l}"] - H[f"thigh_{l}"], H[f"foot_{l}"] - H[f"calf_{l}"]).max() for l in LADOS)); m["codo_max"] = float(max(ang(H[f"lowerarm_{l}"] - H[f"upperarm_{l}"], H[f"hand_{l}"] - H[f"lowerarm_{l}"]).max() for l in LADOS))
    inv = 0                                                          # rodilla hacia atrás respecto al pie
    for l in LADOS: K, T, A = H[f"calf_{l}"], H[f"thigh_{l}"], H[f"foot_{l}"]; e = u3(A - T); dv = (K - T) - e * ((K - T) * e).sum(1, keepdims=True); f = q.R[:, IH[f"thigh_{l}"]] @ np.array([0, -1., 0]); inv = max(inv, float((-(dv * f).sum(1)).max()))
    m["rodilla_inversa_mm"] = max(inv, 0) * 1000
    P = np.stack([q.cab(h) for h in ("head", "hand_l", "hand_r", "foot_l", "foot_r", "pelvis")], 1); ac = np.linalg.norm(np.diff(P, 2, axis=0), axis=2) * FPS ** 2; m["acel_max"] = float(np.percentile(ac, 99.5))
    if cic: L = a.local(); s1 = Q.from_matrix((T_(L[-1]) @ L[0]).reshape(-1, 3, 3)).magnitude(); s0 = Q.from_matrix((T_(L[:-1]) @ L[1:]).reshape(-1, 3, 3)).magnitude().reshape(F - 1, -1); m["cierre_grados"] = float(np.degrees(np.maximum(s1 - s0.max(0) * 1.0, 0).max()))
    tw = fx = 0
    for l in LADOS: e = u3(q.h[IH[f"hand_{l}"]] - q.h[IH[f"lowerarm_{l}"]]); M = T_(q.R[:, IH[f"lowerarm_{l}"]]) @ q.R[:, IH[f"hand_{l}"]]; g = torsion(M, e); tw = max(tw, np.degrees(np.abs(g)).max()); d = ap(M, np.broadcast_to(marco_mano(q.talla, l)[0], (n, 3))); fx = max(fx, np.degrees(np.arccos(np.clip(d @ marco_mano(q.talla, l)[0], -1, 1))).max())
    m["giro_antebrazo_max"] = float(tw); m["muneca_max"] = float(fx); return m


def contactos_puros(pt, pb, S): return [(p[:, 2] < .008 * S) & (np.r_[0, np.abs(np.diff(p[:, 2]))] < .004) for p in (pt, pb)]


if __name__ == "__main__":
    import sys, fnmatch, clips_captura
    try: import clips_autor
    except ImportError: pass
    t = sys.argv[1]
    for n, r in REG.items():
        if len(sys.argv) > 2 and not any(fnmatch.fnmatch(n, p) for p in sys.argv[2].split(",")): continue
        if r["tallas"] and t not in r["tallas"]: continue
        a = haz(n, t); print(f"{n:30s} {a.F / FPS:5.2f}s v={getattr(a, 'vel', 0):.2f}", " ".join(f"{k}={v:.0f}" for k, v in mide(a, r).items()))
