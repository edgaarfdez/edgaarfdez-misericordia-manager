# Clips que parten de captura de movimiento (CMU Graphics Lab Motion Capture Database).
from base import *
from anim import _estira, pisa
D, V, S_, R_ = "desplazamiento", "vida cotidiana", "social", "religiosa y procesional"


def anda(t, clave, a=0., b=None, T=(.9, 1.4), dur=None, zancada=None, cont=(.55, .05), sig=.02, vueltas=1, **k):
    s = suelo(adapta(clave, t, a, b, sig=sig, **k).copia()); e, i, j = busca_bucle(s, *T, margen=.1); q = marcha(s, i, j, zancada=zancada, dur=dur, contacto=cont); q.meta["fuente"] = clave; relaja(q); return q


@clip("andar_lento", D, "Paseo tranquilo", True)
def _(t): return anda(t, "07_04", cabeza=4)
@clip("andar", D, "Marcha normal", True)
def _(t): return anda(t, "35_01", cabeza=6)
@clip("andar_b", D, "Marcha normal, otra persona", True)
def _(t): return anda(t, "07_01", cabeza=4)
@clip("andar_c", D, "Marcha normal, tercera variante, más suelta", True)
def _(t): return anda(t, "91_29", 2., 9., cabeza=2)
@clip("andar_deprisa", D, "Paso ligero", True)
def _(t): return anda(t, "07_12", .3, None, T=(.8, 1.2), cabeza=4)
@clip("correr", D, "Carrera suave", True)
def _(t): return anda(t, "35_17", T=(.6, .9), cont=(1.3, .06), cabeza=2)
@clip("esprintar", D, "Carrera rápida", True)
def _(t): return anda(t, "09_01", T=(.5, .8), cont=(1.6, .06), cabeza=6)
def brazos_k(s, k, abre=0.):
    """Escala el balanceo de los brazos alrededor de su postura media y los separa `abre` grados."""
    L = s.local()
    for l, g in (("l", 1), ("r", -1)):
        for n in ("upperarm", "lowerarm"): j = IH[f"{n}_{l}"]; m = Q.from_matrix(L[:, j]).mean().as_matrix(); L[:, j] = pot(L[:, j] @ m.T, k) @ m
    s.de_local(L)
    if abre:
        for l, g in (("l", 1), ("r", -1)): s.gira(f"upperarm_{l}", giro(s.R[:, IH["spine_03"]] @ np.array([0, 1., 0]), -G(g * abre) * np.ones(s.F)))
    return s
@clip("andar_mayor", D, "Marcha de persona mayor: paso corto, tronco algo vencido, brazos con poco vuelo", True)
def _(t): s = anda(t, "07_04", cabeza=4, zancada=.92 * s_(t), dur=1.33, tronco=8); brazos_k(s, .6, 3); mira(s, 5); relaja(s, a=8); return s
@clip("andar_nino", D, "Marcha infantil, viva y con más brazo", True)
def _(t): s = anda(t, "16_15", cabeza=2, dur=.93); brazos_k(s, 1.35, 4); return s
@clip("andar_corpulento", D, "Marcha de persona corpulenta: brazos separados y tronco atrás", True)
def _(t): s = anda(t, "07_01", cabeza=2, dur=1.2, zancada=1.28 * s_(t), tronco=-3); brazos_k(s, .85, 9); return s
@clip("andar_relajado", D, "Marcha relajada", True)
def _(t): return anda(t, "142_13", 1., 12., T=(1., 1.6), cabeza=2)
@clip("andar_con_prisa", D, "Marcha apurada", True)
def _(t): return anda(t, "142_14", 1., 10., T=(.7, 1.1), cabeza=2)
@clip("andar_cojeando", D, "Marcha con molestia en una pierna", True)
def _(t):
    s = haz("andar_lento", t).copia(); F = s.F; X = {l: s.cab(f"foot_{l}") for l in LADOS}; v0 = s.vel; y = X["r"][:, 1]; f = int(np.argmin(y)); k = np.arange(F); u = ((k - f) / F) % 1        # u=0: apoya el pie dolorido (derecho)
    w = 2 * np.pi * u; ca = np.exp(-((u - .22) / .13) ** 2)
    for l in LADOS: X[l][:, 1] = s.h[1][1] + (X[l][:, 1] - s.h[1][1]) * .72
    s.pel[:, 2] -= .020 * s.S * ca; s.pel[:, 0] -= .022 * s.S * ca; s.gira("spine_01", giro([0, 1., 0], -G(7) * ca)); s.gira("spine_01", giro([1., 0, 0], G(5) * (1 + .4 * ca))); s.gira("neck_01", giro([0, 1., 0], G(4) * ca)); _estira(s, .98)
    for l in LADOS: b = s.R[:, IH[f"ball_{l}"]].copy(); pierna(s, l, X[l], s.R[:, IH[f"foot_{l}"]].copy(), .2); s.R[:, IH[f"ball_{l}"]] = b
    # el apoyo sobre la pierna dolorida dura menos: se deforma el tiempo y la raíz lleva la velocidad desigual en `avance`
    s.vel = v0 * .72; brazos_k(s, .7); s.d = np.zeros(3); s = ritmo(s, 44, True); s = pisa(s, v0 * .72 * F / 44); s.meta["fuente"] = "07_04 modificada"; relaja(s); return s


# ---------- cuestas y escaleras ----------
def cuesta(t, p, base="andar", k=.93):
    """Lleva la marcha llana a una pendiente p (metros por metro). El clip sigue sin avanzar: la subida la pone el juego."""
    s = haz(base, t).copia(); X = {l: s.cab(f"foot_{l}") for l in LADOS}; a = np.arctan(p); v = s.vel * k; Rp = giro([1., 0, 0], a)
    for l in LADOS: X[l][:, 1] = s.h[1][1] + (X[l][:, 1] - s.h[1][1]) * k; b = s.R[:, IH[f"ball_{l}"]].copy(); pierna(s, l, X[l], s.R[:, IH[f"foot_{l}"]].copy(), .2); s.R[:, IH[f"ball_{l}"]] = b
    s = pisa(s, v); X = {l: s.cab(f"foot_{l}") @ Rp for l in LADOS}         # el plano del suelo gira entero: el pie apoya igual que en llano
    tronco(s, np.degrees(a) * (.62 if p > 0 else .45)); s.pel[:, 2] -= .012 * s.S if p > 0 else .022 * s.S; s.pel[:, 1] -= .02 * s.S * np.sign(p)
    L = (np.linalg.norm(s.o[IH["calf_l"]]) + np.linalg.norm(s.o[IH["foot_l"]])) * .99; b = np.max([np.maximum(0, (s.cab(f"thigh_{l}")[:, 2] - X[l][:, 2]) - np.sqrt(np.maximum(L * L - ((s.cab(f"thigh_{l}") - X[l])[:, :2] ** 2).sum(1), 1e-6))) for l in LADOS], 0); s.pel[:, 2] -= gaussian_filter1d(maximum_filter1d(b, 5, mode="wrap"), 1.6, mode="wrap")
    for l in LADOS: rb = T_(s.R[:, IH[f"foot_{l}"]]) @ s.R[:, IH[f"ball_{l}"]]; pierna(s, l, X[l], Rp.T @ s.R[:, IH[f"foot_{l}"]], .2); s.R[:, IH[f"ball_{l}"]] = s.R[:, IH[f"foot_{l}"]] @ rb
    mira(s, np.degrees(a) * .5); s.vel = v * np.cos(a); s.meta["pendiente"] = p; s.sube = v * np.sin(a) * s.F / FPS; return s
@clip("cuesta_arriba", D, "Subir una pendiente del 10 %", True, pendiente=.10)
def _(t): return cuesta(t, .10)
@clip("cuesta_abajo", D, "Bajar una pendiente del 10 %", True, pendiente=-.10)
def _(t): return cuesta(t, -.10)
@clip("cuesta_arriba_fuerte", D, "Subir una pendiente del 18 %", True, pendiente=.18)
def _(t): return cuesta(t, .18, k=.84)
@clip("cuesta_abajo_fuerte", D, "Bajar una pendiente del 18 %", True, pendiente=-.18)
def _(t): return cuesta(t, -.18, k=.80)


def escalera(t, sube, alto=.165, huella=.30, dur=1.24):
    """Dos peldaños por ciclo. Tronco y brazos de la captura de marcha; pies planificados peldaño a peldaño."""
    F = int(dur * FPS); s = ritmo(haz("andar_lento", t), F, True); g = 1 if sube else -1; v = 2 * huella / F; w = 2 * alto * g / F; C = s.contacto if hasattr(s, "contacto") else None; m = repite_en_sitio(s, 3); n = m.F; k = np.arange(n); H = {}
    # fase: el pie izquierdo apoya en el instante en que en llano llega el talón
    y = haz("andar_lento", t).cab("foot_l")[:, 1]; f0 = int(round(np.argmin(y) / len(y) * F)); vu = .40                         # fracción de ciclo en el aire
    for l, d in (("l", 0), ("r", .5)):
        u = ((k - f0) / F - d) % 1; c = np.floor((k - f0) / F - d); ap_ = u < 1 - vu; q = np.clip((u - (1 - vu)) / vu, 0, 1)
        y0 = -(c + d) * 2 * huella; z0 = (c + d) * 2 * alto * g; r = suave(q)
        if sube: rz = suave(np.clip(q * 1.55, 0, 1)); ry = suave(np.clip((q - .12) / .88, 0, 1)); ex = .055 * np.sin(np.pi * q) ** 1.2
        else: rz = suave(np.clip((q - .30) / .70, 0, 1)); ry = suave(np.clip(q * 1.25, 0, 1)); ex = .050 * np.sin(np.pi * np.clip(q * 1.15, 0, 1)) ** 1.2
        yy = y0 - 2 * huella * ry; zz = z0 + 2 * alto * g * rz + ex; H[l] = np.c_[np.full(n, m.h[IH[f"foot_{l}"]][0] * .92), yy, zz]; tal = np.clip((u - (1 - vu - .13)) / .13, 0, 1) * ap_
        H[l + "p"] = (20 if sube else 26) * (suave(tal) * ap_ + (1 - suave(np.clip(q * 2.0, 0, 1))) * ~ap_) + (-6 if sube else 15) * np.sin(np.pi * np.clip((q - .35) / .65, 0, 1)) * ~ap_
    fase = (k - f0) / F; py = -fase * 2 * huella; pz = fase * 2 * alto * g; m.pel[:, 0] = .026 * m.S * np.cos(2 * np.pi * (fase - .27)); m.pel[:, 1] = py + m.h[1][1] + (.165 if sube else .115) * m.S ** .5; m.pel[:, 2] = m.h[1][2] + pz + alto + .014 * np.cos(4 * np.pi * (fase - (.42 if sube else .16))) * m.S
    tronco(m, 9 if sube else 3); mira(m, -10 if sube else -16); X = {}
    for l in LADOS:
        pit = H[l + "p"]; R = giro([1., 0, 0], G(pit)); b = puntos_pie(m, l)[1]; x = H[l] + [0, m.h[IH[f"foot_{l}"]][1] - (.10 if sube else .02) * 0, m.h[IH[f"foot_{l}"]][2]]; kk = np.clip(pit / 6, 0, 1)[:, None]; x = x + kk * (b - R @ b); X[l] = (x, R)
    L = (np.linalg.norm(m.o[IH["calf_l"]]) + np.linalg.norm(m.o[IH["foot_l"]])) * (.982 if sube else .965); bb = np.zeros(n)
    for l in LADOS: dv = m.cab(f"thigh_{l}") - X[l][0]; bb = np.maximum(bb, dv[:, 2] - np.sqrt(np.maximum(L * L - (dv[:, :2] ** 2).sum(1), 1e-6)))
    m.pel[:, 2] -= np.percentile(bb, 55); bb = np.maximum(bb - np.percentile(bb, 55), 0); m.pel[:, 2] -= gaussian_filter1d(maximum_filter1d(bb, 5), 2.)
    for l in LADOS: pierna(m, l, *X[l], .5); m.R[:, IH[f"ball_{l}"]] = giro([1., 0, 0], G(H[l + "p"] * .1))
    r = m.toma(np.arange(F, 2 * F)); r.pel = r.pel - np.c_[0 * r.pel[:, 0], -v * np.arange(F, 2 * F), w * np.arange(F, 2 * F)]; dy = r.pel[:, 1].mean() - r.h[1][1]; dz = 2 * alto * g; r.pel[:, 1] -= dy; r.pel[:, 2] += dz; r.vel = 2 * huella / dur; r.sube = 2 * alto * g; r.meta.update(peldano_alto=alto, peldano_huella=huella, fuente="07_04 + pasos planificados"); return r
def repite_en_sitio(s, k): return s.toma(np.tile(np.arange(s.F), k))
@clip("subir_escaleras", D, "Subir escalones de 16,5 × 30 cm, dos por ciclo", True)
def _(t): return escalera(t, True)
@clip("bajar_escaleras", D, "Bajar escalones de 16,5 × 30 cm, dos por ciclo", True)
def _(t): return escalera(t, False, dur=1.12)


# ---------- giros, arranques y paradas (con desplazamiento en la raíz) ----------
def gira_yaw(s, total):
    """Escala el giro para que el rumbo final sea exactamente `total` grados."""
    y = rumbo(s); y = y - y[0]; k = G(total) / y[-1]; e = (k - 1) * gaussian_filter1d(y, 3, mode="nearest"); e -= e[0]; M = giro([0, 0, 1.], e); v = np.gradient(s.pel, axis=0); v = ap(M, v); p = s.pel.copy(); p[1:, :2] = p[0, :2] + np.cumsum((v[1:] + v[:-1]) / 2, 0)[:, :2]; s.R[:, 1:] = M[:, None] @ s.R[:, 1:]; s.pel = p; return s
def tramo_giro(clave, ang, a=0., b=None, antes=.25, desp=.35, t="hombre", n=0):
    s = adapta(clave, t, a, b); y = np.degrees(rumbo(s, 3)); y = y - y[0]; v = np.gradient(y) * FPS; mov = binary_closing(np.abs(v) > 18, np.ones(9)); T = [(i, j) for i, j in tramos(mov) if abs(y[min(j, len(y) - 1)] - y[i]) > .6 * abs(ang) and np.sign(y[min(j, len(y) - 1)] - y[i]) == np.sign(ang)]; T.sort(key=lambda q: abs(abs(y[min(q[1], len(y) - 1)] - y[q[0]]) - abs(ang))); i, j = T[n]; return a + max(i / FPS - antes, 0), a + min(j / FPS + desp, s.F / FPS)
def _sin_pausa(s, dur):
    """Reparte el tiempo según lo que avanza el giro: quita la duda a mitad de vuelta."""
    v = np.abs(np.gradient(rumbo(s, 2))); v = gaussian_filter1d(v, 2) ; c = np.r_[0, np.cumsum(v + v.mean() * .75)][:-1]; c = c / c[-1] * (s.F - 1); F = int(dur * FPS); t = np.interp(np.linspace(0, s.F - 1, F), c, np.arange(s.F)); t = gaussian_filter1d(t, 1.5, mode="nearest"); i = np.minimum(np.floor(t).astype(int), s.F - 2); u = t - i; q = s.toma(i); q.R = inter(q.R, s.R[i + 1], u[:, None]); q.pel = q.pel + (s.pel[i + 1] - q.pel) * u[:, None]; return q
def _pies_giro(s, q, ang):
    """Pies del giro, paso a paso: cada uno se levanta, gira en el aire y posa. El tronco y la pelvis son los capturados."""
    F = s.F; T = np.arange(F) / (F - 1); n = 1 if abs(ang) <= 90 else 2; pr = ("l", "r") if ang > 0 else ("r", "l"); m = 2 * n; y = np.abs(rumbo(s) - rumbo(s)[0]); y = np.maximum.accumulate(y) / y.max(); X = {}
    for i, l in enumerate(pr):
        a = q.cab(f"foot_{l}")[0]; f = q.R[0, IH[f"foot_{l}"]] @ np.array([0, -1., 0]); y0 = np.arctan2(f[0], -f[1]); g = np.zeros(F); alt = np.zeros(F)
        for k in range(n):
            c = (2 * k + i + .5) / m; t0, t1 = [int(np.clip(np.searchsorted(y, v), 1, F - 2)) for v in (max(c - .62 / m, .02), min(c + .62 / m, .985))]; t1 = max(t1, t0 + 9); t1 = min(t1, F - 2); t0 = min(t0, t1 - 9); u = np.clip((np.arange(F) - t0) / (t1 - t0), 0, 1); g += suave(u) * G(ang) / n; alt += .055 * s.S * np.sin(np.pi * u) ** .9
        Rz = giro([0, 0, 1.], g); X[l] = ap(Rz, np.broadcast_to(a * [1, 1, 0], (F, 3))) + np.c_[0 * g, 0 * g, a[2] + alt]; pierna(s, l, X[l], giro([0, 0, 1.], g + y0) @ giro([1., 0, 0], G(9) * np.clip(alt / .055, 0, 1)), .55); s.R[:, IH[f"ball_{l}"]] = s.R[:, IH[f"foot_{l}"]]
def en_sitio(t, clave, ang, a, b, dur=None):
    s = suelo(adapta(clave, t, a, b, cabeza=2).copia()); s.mundo(giro([0, 0, 1.], -rumbo(s)[0])); s = _sin_pausa(s, dur) if dur else s; s.pel[:, :2] -= s.pel[0, :2] - [0, s.h[1][1]]; gira_yaw(s, ang); q = haz("espera", t).toma([0]); fin = q.copia(); fin.mundo(giro([0, 0, 1.], G(ang))); s.pel[:, :2] -= (s.pel[-1, :2] - fin.pel[0, :2]) * suave(np.arange(s.F) / (s.F - 1))[:, None]
    llega(s, q, 0, False, .3); llega(s, fin, 0, True, .4); _pies_giro(s, q, ang); relaja(s); raiz(s, .12); s.yaw *= G(ang) / s.yaw[-1]; s.root *= 0; s.meta["giro_final"] = ang; return s
@clip("girar_90_izq", D, "Girar 90° a su izquierda sin avanzar", raiz=True)
def _(t): return en_sitio(t, "69_17", 90, .6, 2.55, 1.6)
@clip("girar_90_der", D, "Girar 90° a su derecha sin avanzar", raiz=True)
def _(t): return en_sitio(t, "69_19", -90, .6, 2.6, 1.6)
@clip("media_vuelta", D, "Media vuelta sin avanzar", raiz=True)
def _(t): return en_sitio(t, "69_19", -180, .6, 5.0, 2.3)
def andando(t, clave, ang):
    a, b = tramo_giro(clave, ang, 0, None, .55, .55); s = suelo(adapta(clave, t, a, b, cabeza=4).copia()); s.mundo(giro([0, 0, 1.], -rumbo(s)[0])); s.pel[:, :2] -= s.pel[0, :2] - [0, s.h[1][1]]; gira_yaw(s, ang); apoya(s); bolas(s); relaja(s); raiz(s); s.meta["giro_final"] = ang; return s
@clip("andar_giro_izq", D, "Doblar una esquina a su izquierda sin parar", raiz=True)
def _(t): return andando(t, "16_17", 90)
@clip("andar_giro_der", D, "Doblar una esquina a su derecha sin parar", raiz=True)
def _(t): return andando(t, "16_19", -90)


def transita(t, clave, a, b, ciclo, arranca, cabeza=4, cont=(.5, .05), dur=.4):
    """Arranque o parada: el extremo en marcha enlaza con la fase más parecida del clip cíclico; el otro, con la espera."""
    s = suelo(adapta(clave, t, a, b, cabeza=cabeza).copia()); y = rumbo(s); s.mundo(giro([0, 0, 1.], -(y[-8:].mean() if arranca else y[:8].mean()))); c = haz(ciclo, t); fc, fs = rasgos(repite_en_sitio(c, 3))[c.F:2 * c.F], rasgos(s); e = -3 if arranca else 2; k = int(((fc - fs[e]) ** 2).sum(1).argmin()); k = (k + (2 if arranca else -2)) % c.F; q = haz("espera", t)
    llega(s, _amoldada(c, k, s, -1 if arranca else 0), 0, arranca, dur); llega(s, _amoldada(q, 0, s, 0 if arranca else -1), 0, not arranca, .35); C = contactos(s, *cont)
    for l in LADOS:                                                 # en el extremo parado, el pie que ya posó no se vuelve a mover
        tr = tramos(C[l].any(0)); pl = C[l].all(0)
        if not tr: continue
        if arranca and tr[0][0] < 14: i, j = tr[0]; p = np.where(pl[i:j])[0]; C[l][:, :i + (p[-1] if len(p) else 0) + 1] = True
        if not arranca and s.F - tr[-1][1] < 14: i, j = tr[-1]; p = np.where(pl[i:j])[0]; C[l][:, i + (p[0] if len(p) else 0):] = True
    apoya(s, C=C); bolas(s); relaja(s); s.pel[:, :2] -= s.pel[0, :2] - [0, s.h[1][1]]; raiz(s, .15, False); s.meta["enlaza"] = dict(clip=ciclo, fase=round(k / c.F, 3)); return s
def _amoldada(c, k, s, e): r = c.toma([k]); r.pel = r.pel.copy(); r.pel[0, :2] = s.pel[e, :2]; return r
@clip("empezar_andar", D, "De parado a marcha normal", raiz=True)
def _(t): return transita(t, "82_08", 7.9, 9.7, "andar", True)
@clip("parar", D, "De marcha normal a parado", raiz=True)
def _(t): return transita(t, "16_33", .1, None, "andar", False)
@clip("empezar_correr", D, "De parado a carrera", raiz=True)
def _(t): return transita(t, "104_06", .3, 2.3, "correr", True, cont=(1.2, .06))
@clip("parar_carrera", D, "De carrera a parado", raiz=True)
def _(t): return transita(t, "143_02", 0, None, "correr", False, cont=(1.0, .06))


# ---------- esperas ----------
@clip("espera", V, "De pie, tranquilo", True)
def _(t): return espera(t, cabeza=-2, kc=.45)
@clip("espera_b", V, "De pie, cambia el peso y mira alrededor", True)
def _(t): return espera(t, "18_08", .5, 9.5, (5.5, 8.5), cabeza=-1)
@clip("espera_c", V, "De pie, mira a los lados", True)
def _(t): return espera(t, "139_02", .2, 7.6, (4., 7.), cabeza=-1)
@clip("espera_mayor", V, "De pie, persona mayor, manos a la espalda", True)
def _(t):
    s = quieto_ciclo(t, 150); tronco(s, 6); mira(s, 4); r = ruido(150, 5)
    for l, g in (("l", 1), ("r", -1)): p = s.cab("pelvis") + ap(s.R[:, 1], np.array([g * .035, .155 + (.018 if l == "l" else 0), .0]) * s.S) + np.c_[r * .003, 0 * r, r * .004]; mano(s, l, p + ap(s.R[:, 1], np.array([g * .045, 0, .035]) * s.S), ap(s.R[:, 1], np.array([-g * .85, .05, -.5])), ap(s.R[:, 1], np.array([0, 1., -.1])), ap(s.R[:, 1], np.array([g * .7, .8, 0]))); dedos(s, l, (25, 30), (28, 34), (10, 10))
    return s
@clip("espera_semaforo", V, "En el paso de peatones: mira a un lado y a otro", True)
def _(t):
    F = 180; s = quieto_c(t, 180); g = curva(F, [(0, 0), (.5, 0), (1.1, 48), (2.0, 52), (2.7, 5), (3.3, -46), (4.3, -50), (5.1, -4), (5.9, 0)], 2.5)
    dobla(s, "spine_02", g * .10, (0, 0, 1.)); dobla(s, "spine_03", g * .12, (0, 0, 1.)); mira(s, -2 * np.abs(g) / 50, g * .85); return s
@clip("espera_autobus", V, "En la parada: se asoma, mira la hora y vuelve a esperar", True, util="ninguno")
def _(t):
    F = 270; s = quieto_c(t, 270); g = curva(F, [(0, 0), (.6, 0), (1.4, 58), (2.9, 60), (3.7, 0), (9, 0)], 2.5); tronco(s, curva(F, [(0, 0), (.7, 0), (1.5, 7), (2.9, 7), (3.8, 0), (9, 0)], 2.5)); dobla(s, "spine_02", g * .15, (0, 0, 1.)); mira(s, 0, g * .8)
    w = curva(F, [(0, 0), (4.4, 0), (5.2, 1), (6.7, 1), (7.5, 0), (9, 0)], 2.); w = np.clip(w, 0, 1); p = pecho(s, .03, .27, -.05); mano(s, "l", p, dirp(s, -.93, .30, .10), dirp(s, .12, .25, -.95), dirp(s, .75, .1, -.65), w, arco=[.05, -.06, 0]); dedos(s, "l", (20, 24), (24, 28), (6, 8)); mira(s, -24 * w, 6 * w); return s


# ---------- conversación ----------
def charla(t, clave, a, b, T, k=1., **kw):
    """Conversación: conserva el ritmo de los gestos capturados y rebaja su amplitud (k) para que no resulten teatrales."""
    s = espera(t, clave, a, b, T, cabeza=-1, **kw)
    if k < 1: q = s.copia(); L = s.local(); N = quieto_c(t, 150).local().mean(0); N = orto(N); j = [IH[n] for l in LADOS for n in BRA[l] if n.split("_")[0] in ("clavicle", "upperarm")]; L[:, j] = inter(np.broadcast_to(N[j], L[:, j].shape), L[:, j], k); s.de_local(L)
    return s
@clip("conversar_a", S_, "Habla acompañando con las manos", True)
def _(t): return charla(t, "19_08", 9.6, 17.2, (4.0, 6.8), .46)
@clip("conversar_b", S_, "Habla con gestos más vivos", True)
def _(t): return charla(t, "19_08", .6, 7., (3.5, 6.), .50)
@clip("conversar_c", S_, "Explica y señala con una mano", True)
def _(t): return charla(t, "18_08", 9., 14.5, (3.5, 5.2), .60)
@clip("escuchar_a", S_, "Escucha y asiente", True)
def _(t): s = charla(t, "18_08", .5, 8.6, (4.5, 7.)); F = s.F; e = np.clip(np.sin(2 * np.pi * np.arange(F) / 13), -1, 1) * np.exp(-((np.arange(F) - F * .45) / 11.) ** 2); mira(s, -7 * np.abs(e)); return s
@clip("escuchar_b", S_, "Escucha de brazos cruzados", True)
def _(t):
    F = 180; s = quieto_c(t, F); r = ruido(F, 8); dobla(s, "spine_03", 3 * onda(F, 1, .2), (0, 0, 1.)); mira(s, -3 + 3 * ruido(F, 11), 5 * ruido(F, 12), 4)
    p = pecho(s, -.115, .165, -.095); mano(s, "l", p, dirp(s, -.96, .02, .22), dirp(s, .10, -.95, -.1), dirp(s, .8, .25, -.6)); q = pecho(s, .125, .205, -.055); mano(s, "r", q, dirp(s, .95, -.22, .12), dirp(s, .1, -.9, -.35), dirp(s, -.85, .3, -.5)); dedos(s, "l", (14, 16), (16, 18), (4, 6)); dedos(s, "r", (24, 30), (28, 34), (6, 8)); return s
@clip("reir", S_, "Se ríe con ganas", True)
def _(t):
    F = 105; s = quieto_ciclo(t, F); j = np.sin(2 * np.pi * np.arange(F) / 7.5); e = .35 + .65 * np.clip(onda(F, 1, -.1), 0, 1); tronco(s, 3 + 9 * e * onda(F, 1, -.05) + 1.6 * j * e); mira(s, 9 * e - 2.2 * j * e, 6 * onda(F, 1, .3))
    for l in LADOS: s.gira(f"clavicle_{l}", giro(fre(s), G((-1 if l == "l" else 1) * 2.2 * j * e)))
    p = pecho(s, -.03, .200, -.19); mano(s, "r", p, dirp(s, .93, -.05, -.05), dirp(s, .05, -1, 0), dirp(s, -.8, .3, -.5), .9); dedos(s, "r", (14, 18), (16, 20), (4, 6)); return s


# ---------- social de una vez ----------
@clip("saludar_mano", S_, "Saluda con la mano en alto")
def _(t): return enlaza_sup(t, "141_16", 0, None, 2.5)
@clip("saludar_cerca", S_, "Saludo breve a media altura")
def _(t): return enlaza_sup(t, "113_27", .3, 2.3, 2.2)
@clip("despedirse", S_, "Se despide agitando la mano")
def _(t): return enlaza_sup(t, "111_37", 0, None, 2.8)
@clip("encogerse_hombros", S_, "No lo sabe")
def _(t): return enlaza_sup(t, "141_21", 0, None, None)
def enlaza_sup(t, clave, a, b, dur, cabeza=3, w=1., huesos=SUP, ent=.55):
    """Parte alta de una captura sobre la espera propia: los pies no se mueven y entra y sale de la pose neutra."""
    c = suelo(adapta(clave, t, a, b, cabeza=cabeza).copia()); c.mundo(giro([0, 0, 1.], -rumbo(c)[0])); F = c.F if not dur else max(c.F, int(dur * FPS)); c = c.toma(np.minimum(np.arange(F), c.F - 1)); relaja(c); s = quieto(t, F); u = np.arange(F) / FPS; T = (F - 1) / FPS; k = suave(u / ent) * suave((T - u) / ent) * w; capa(s, c, k, huesos); return s
