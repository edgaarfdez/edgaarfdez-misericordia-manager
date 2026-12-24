# Viveiro Humano 2.0 · piezas nuevas para construir clips. Amplía la biblioteca 1.0 (../../01-movimiento-humano/fuente) sin modificarla.
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "01-movimiento-humano", "fuente"))
from base import *
import base, clips_captura, clips_autor
from clips_captura import anda, brazos_k, transita, en_sitio, andando, escalera, enlaza_sup, charla, repite_en_sitio
from clips_captura import _amoldada as amolda
from clips_autor import (P, dirm, cara, dirc, pies, bola0, w01, sienta, base_sentado, pies_sentado, regazo, ASIENTO, bebe, movil, caja, en_coche, volante, AS, tumba, juntas, cogidas,
                         santigua, flexion, aparta, base_rodillas, varal, paso_lento, parado, V_CIRIO, V_TRONO, sede)
VIEJOS = set(REG)
M, O, C_, V, B, D, R_ = "movimiento", "posturas", "gestos", "cotidiano", "transporte", "deporte", "culto"
FLEXI = ("hombre", "mujer", "robusto", "adolescente", "nino")          # acciones atléticas: sin personas mayores
ADULTOS = ("hombre", "mujer", "robusto", "mayor", "mayora", "adolescente")
otro = {"l": "r", "r": "l"}


def espejo(s):
    """Cambia izquierda por derecha."""
    q = s.copia(); j = [IH[n[:-2] + ("_r" if n.endswith("_l") else "_l")] if n[-2:] in ("_l", "_r") else IH[n] for n in HUESOS]; E = np.diag([-1., 1, 1]); q.R = E @ s.R[:, j] @ E; q.pel = s.pel * [-1, 1, 1]; q.root = s.root * [-1, 1, 1]; q.yaw = -s.yaw
    if s.obj is not None: q.obj = s.obj * [-1, 1, 1]
    if hasattr(s, "d"): q.d = s.d * [-1, 1, 1]
    if hasattr(s, "vel"): q.vel = s.vel
    if hasattr(s, "contacto") and s.contacto: q.contacto = {"l": s.contacto["r"], "r": s.contacto["l"]}
    if "rumbo" in q.meta: q.meta["rumbo"] = -q.meta["rumbo"]
    return q


def anda_hacia(t, clave, a, b, T, cont=(.55, .05), cabeza=0., sig=.02, dur=None, k=1.):
    """Marcha en la dirección real de la captura (atrás, lateral): el cuerpo sigue mirando al frente. meta.rumbo: grados desde el frente, + a su izquierda."""
    s = suelo(adapta(clave, t, a, b, sig=sig, cabeza=cabeza).copia()); e, i, j = busca_bucle(s, *T, margen=.1); q = cierra(s, i, j, True, dur); y = rumbo(q).mean(); G0 = giro([0, 0, 1.], -y); q.mundo(G0); q.d = G0 @ q.d
    return fija_marcha(q, cont, clave)


def fija_marcha(q, cont=(.55, .05), fuente=None):
    """Asienta los pies de un ciclo que avanza q.d por vuelta en cualquier dirección y lo deja en el sitio."""
    m = repite(q, 5); suelo(m); apoya(m, True, contactos(m, *cont)); bolas(m); F = q.F; r = m.toma(np.arange(2 * F, 3 * F)); r.pel = r.pel - 2 * q.d - np.arange(F)[:, None] * q.d / F; r.pel[:, :2] -= r.pel[:, :2].mean(0) - r.h[1][:2]; r.d = q.d; r.contacto = {l: m.contacto[l][:, 2 * F:3 * F] for l in LADOS}
    r.vel = float(np.linalg.norm(q.d[:2]) / (F / FPS)); r.meta["rumbo"] = round(float(np.degrees(np.arctan2(q.d[0], -q.d[1]))), 1); r.meta["fuente"] = fuente or q.meta.get("fuente", ""); relaja(r); return r


def oblicua(t, base_, ang):
    """Marcha en diagonal: piernas y pelvis hacia `ang`, y el pecho y la mirada al frente."""
    s = haz(base_, t).copia(); r0 = s.meta.get("rumbo", 0.); d = np.array([np.sin(G(r0)), -np.cos(G(r0)), 0]) * s.vel * s.F / FPS; g = ang * .72; c = s.pel.mean(0) * [1, 1, 0]; Mz = giro([0, 0, 1.], G(g)); s.R[:, 1:] = Mz @ s.R[:, 1:]; s.pel = (s.pel - c) @ Mz.T + c
    for n, k in (("spine_01", .34), ("spine_02", .33), ("spine_03", .23)): s.gira(n, giro([0, 0, 1.], G(-g * k) * np.ones(s.F)))
    s.gira("neck_01", giro([0, 0, 1.], G(-g * .10) * np.ones(s.F))); s.d = giro([0, 0, 1.], G(ang)) @ d; s.pel = s.pel + (np.arange(s.F) / s.F)[:, None] * s.d; return fija_marcha(s, fuente=s.meta.get("fuente"))


def accion(t, clave, a=0., b=None, cont=(.45, .05), desp=False, ini=.35, fin=.4, cabeza=2., sig=.022, ref="espera", kc=None, frente=0, final=True, principio=True, **k):
    """Acción de cuerpo entero desde captura: parte de la espera y vuelve a ella. desp: el desplazamiento va en la raíz."""
    s = suelo(adapta(clave, t, a, b, sig=sig, cabeza=cabeza, **k).copia()); s.mundo(giro([0, 0, 1.], -rumbo(s, 4)[frente])); s.pel[:, :2] -= s.pel[frente, :2] - [0, s.h[1][1]]; q = haz(ref, t)
    if principio: llega(s, amolda(q, 0, s, 0), 0, False, ini)
    if final: f = amolda(q, 0, s, -1); f.mundo(np.eye(3)); y = rumbo(s, 4)[-1]; f.R[:, 1:] = giro([0, 0, 1.], y) @ f.R[:, 1:]; llega(s, f, 0, True, fin)
    C = contactos(s, *cont)
    for l in LADOS:
        tr = tramos(C[l].any(0))
        if principio and tr and tr[0][0] < 10: C[l][:, :tr[0][0] + 2] = True
        if final and tr and s.F - tr[-1][1] < 10: C[l][:, tr[-1][1] - 2:] = True
    apoya(s, C=C); bolas(s); relaja(s); s.meta["fuente"] = clave
    if desp: s.pel[:, :2] -= s.pel[0, :2] - [0, s.h[1][1]]; raiz(s, .15, abs(np.degrees(rumbo(s)[-1])) > 25)
    return s


def ciclo_sup(t, clave, a, b, T, cabeza=0., kc=.6, F=None, abre=.25, **k):
    """Bucle de pie con los gestos de una captura y los pies quietos."""
    return espera(t, clave, a, b, T, F=F, cabeza=cabeza, kc=kc, **k)


def sup_en_ciclo(t, clave, a, b, T=(2.5, 4.), w=1., F0=None, cabeza=2., huesos=SUP, neutra=.45):
    """Gestos de alguien que anda y habla, puestos sobre una espera quieta. Toma solo tronco alto y brazos."""
    c = suelo(adapta(clave, t, a, b, cabeza=cabeza).copia()); y = rumbo(c, 6); c.mundo(giro([0, 0, 1.], 0.)); c.R[:, 1:] = giro([0, 0, 1.], -y)[:, None] @ c.R[:, 1:]; e, i, j = busca_bucle(_solo_sup(c), *T, margen=.05); c = cierra(c, i, j, None); s = quieto_ciclo(t, c.F) if c.F != 150 else quieto(t, 150); h = [n for n in huesos if n not in ("spine_01",)]; relaja(c); capa(s, c, w, h); cabeza_neutra(s, neutra, 0.); s.meta["fuente"] = clave; return s
def _solo_sup(c):
    q = c.copia(); q.pel = np.tile(q.pel[:1], (q.F, 1)); r = c.toma([0]).R[0]
    for l in LADOS:
        for n in ("thigh", "calf", "foot", "ball"): q.R[:, IH[f"{n}_{l}"]] = r[IH[f"{n}_{l}"]]
    q.R[:, IH["pelvis"]] = r[IH["pelvis"]]; return q


def desnivel(t, base_, cota, vueltas=3, desde=1, desp=True):
    """Recorre `vueltas` ciclos de una marcha sobre un suelo con cota(y) (y: metros avanzados). Cada pie apoya entero a la altura que le toca."""
    c = haz(base_, t); F = c.F; n = vueltas * F; v = c.vel / FPS; m = c.toma(np.arange(n) % F); av = np.arange(n) * v; X = {}
    for l in LADOS:
        x = m.cab(f"foot_{l}"); R = m.R[:, IH[f"foot_{l}"]].copy(); ct = (c.contacto[l][0] | c.contacto[l][1])[np.arange(n) % F]; y = -x[:, 1] + av; z = np.full(n, np.nan)
        for i, j in tramos(ct): z[i:j] = cota(np.median(y[i:j]) + .05 * c.S)
        k = np.where(~np.isnan(z))[0]; z0 = z.copy()
        for i, j in tramos(np.isnan(z)):
            p = z0[i - 1] if i > 0 else z0[j]; q = z0[j] if j < n else z0[i - 1]; u = (np.arange(i, j) - i + 1) / (j - i + 1); w = suave(np.clip(u * 1.45, 0, 1)) if q > p else suave(np.clip((u - .30) / .70, 0, 1)); z[i:j] = p + (q - p) * w + max(0, q - p) * .28 * np.sin(np.pi * u) + max(0, p - q) * .12 * np.sin(np.pi * u)
        X[l] = (x + np.c_[0 * z, 0 * z, z], R, z)
    zp = np.minimum(X["l"][2], X["r"][2]) * .55 + np.maximum(X["l"][2], X["r"][2]) * .45; per = not desp; zp = gaussian_filter1d(zp, 4.5, mode="wrap" if per else "nearest"); m.pel[:, 2] += zp; L = (np.linalg.norm(m.o[IH["calf_l"]]) + np.linalg.norm(m.o[IH["foot_l"]])) * .994; ba = np.zeros(n)
    for l in LADOS: dv = m.cab(f"thigh_{l}") - X[l][0]; ba = np.maximum(ba, dv[:, 2] - np.sqrt(np.maximum(L * L - (dv[:, :2] ** 2).sum(1), 1e-6)))
    m.pel[:, 2] -= gaussian_filter1d(maximum_filter1d(np.maximum(ba, 0), 5, mode="wrap" if per else "nearest"), 1.8, mode="wrap" if per else "nearest")
    for l in LADOS: rb = T_(m.R[:, IH[f"foot_{l}"]]) @ m.R[:, IH[f"ball_{l}"]]; pierna(m, l, X[l][0], X[l][1], .25); m.R[:, IH[f"ball_{l}"]] = m.R[:, IH[f"foot_{l}"]] @ rb
    m.meta = dict(fuente=c.meta.get("fuente", "")); m.contacto = {l: np.array([(c.contacto[l][k])[np.arange(n) % F] for k in (0, 1)]) for l in LADOS}
    if desp: m.vel = 0.; zr = gaussian_filter1d(zp, 5, mode="nearest"); zr = zr - zr[0]; m.pel = m.pel + np.c_[0 * av, -av, 0 * av]; m.root = np.c_[0 * av, -av, zr]
    else: m.vel = c.vel
    return m


def tramo_temporal(s, i, j): return s.toma(np.arange(i, j))
def eleva(w, a, b): return a + (b - a) * w
def pulso(F, t0, t1, sub=.3): return w01(F, (0, 0), (max(t0 - sub, 0), 0), (t0, 1), (t1, 1), (t1 + sub, 0), (F / FPS, 0))
def hueso_cab(s): return s.R[:, IH["head"]]
def mano_en(s, l, p, f, n, polo, w, cierre=(14, 20), arco=0.):
    mano(s, l, p, f, n, polo, w, arco=arco); dedos(s, l, cierre, (cierre[0] + 4, cierre[1] + 4), (8, 10), w); return s
def caderas(s, l, w=1.):
    """Mano en la cadera."""
    g = 1 if l == "l" else -1; R = s.R[:, 1]; mano(s, l, s.cab("pelvis") + ap(R, np.array([g * .205, .005, .085]) * s.S), ap(R, u3(np.array([-g * .62, -.62, -.42]))), ap(R, u3(np.array([-g * .80, .10, -.25]))), ap(R, np.array([g * 1., .55, -.05])), w); dedos(s, l, (18, 22), (22, 28), (4, 4), w); return s
def bolsillo(s, l, w=1.):
    """Mano metida en el bolsillo del pantalón."""
    g = 1 if l == "l" else -1; R = s.R[:, IH[f"thigh_{l}"]] * .35 + s.R[:, 1] * .65; R = orto(R); mano(s, l, s.cab("pelvis") + ap(R, np.array([g * .168, -.045, -.005]) * s.S), ap(R, u3(np.array([-g * .16, -.30, -.94]))), ap(R, u3(np.array([-g * .95, .05, -.10]))), ap(R, np.array([g * .85, .75, .1])), w); dedos(s, l, (20, 26), (24, 30), (10, 12), w); return s
def brazos_cruzados(s, w=1.):
    p = pecho(s, -.115, .165, -.095); mano(s, "l", p, dirp(s, -.96, .02, .22), dirp(s, .10, -.95, -.1), dirp(s, .8, .25, -.6), w); q = pecho(s, .125, .205, -.055); mano(s, "r", q, dirp(s, .95, -.22, .12), dirp(s, .1, -.9, -.35), dirp(s, -.85, .3, -.5), w); dedos(s, "l", (14, 16), (16, 18), (4, 6), w); dedos(s, "r", (24, 30), (28, 34), (6, 8), w); return s
def bicho(s, F, sem): return ruido(F, sem, 3)
def ritmo_una(q, F):
    """Reparte de nuevo el tiempo de un clip de una vez."""
    u = np.linspace(0, q.F - 1, F); i = np.clip(np.floor(u).astype(int), 0, q.F - 2); f = u - i; s = q.toma(i); s.R = inter(s.R, q.R[i + 1], f[:, None]); s.pel = s.pel + (q.pel[i + 1] - s.pel) * f[:, None]; s.root = s.root + (q.root[i + 1] - s.root) * f[:, None]; s.yaw = s.yaw + (q.yaw[i + 1] - s.yaw) * f
    if q.obj is not None: s.obj = s.obj + (q.obj[i + 1] - s.obj) * f[:, None]
    return s
def desde(s, q, dur=.3, ini=True):
    """Funde el principio (o el final) con la pose 0 de q."""
    return llega(s, q, 0, not ini, dur)


def limita_munecas(s, giro_max=95., flex_max=78.):
    """Ninguna muñeca pasa de lo que gira y dobla una de verdad: se recorta con suavidad el exceso de la mano respecto al antebrazo."""
    blando = lambda a, m: np.where(a > m * .85, m * .85 + m * .15 * np.tanh((a - m * .85) / (m * .15)), a)
    for l in LADOS:
        e = u3(s.h[IH[f"hand_{l}"]] - s.h[IH[f"lowerarm_{l}"]]); f = s.R[:, IH[f"lowerarm_{l}"]]; H = s.R[:, IH[f"hand_{l}"]]; M_ = T_(f) @ H; a = np.degrees(torsion(M_, e)); tw = giro(e, G(a)); sw = M_ @ T_(tw); g = np.degrees(Q.from_matrix(sw).magnitude()); a2 = np.sign(a) * blando(np.abs(a), giro_max); g2 = blando(g, flex_max)
        if np.abs(a2 - a).max() < .5 and np.abs(g2 - g).max() < .5: continue
        N = f @ pot(sw, g2 / np.maximum(g, 1e-6)) @ giro(e, G(a2)); s.gira(f"hand_{l}", N @ T_(H))
    return s
