# Clips de autor: manos y pies llevados por cinemática inversa sobre una base con respiración y balanceo capturados.
# Medidas del mundo real (asientos, manillas, varal…) fijas en metros; las del cuerpo, a escala de la talla.
from base import *
from clips_captura import D, V, S_, R_, brazos_k, anda, enlaza_sup
ASIENTO, FLEX = .45, .085


def cara(s, x, y, z):
    v = np.stack(np.broadcast_arrays(np.asarray(x, float), -np.asarray(y, float), np.asarray(z, float)), -1) * s.S ** .85; return s.cab("head") + ap(s.R[:, IH["head"]], np.broadcast_to(v, (s.F, 3)))
def dirc(s, *v): v = u3(np.array(v, float)); return s.R[:, IH["head"]] @ np.array([v[0], -v[1], v[2]])
def dirm(*v): v = u3(np.array(v, float)); return np.array([v[0], -v[1], v[2]])
def P(x, y, z): return np.array([x, -y, z], float)           # punto en el mundo: x a su izquierda, y hacia delante, z arriba
def w01(F, *c): return np.clip(curva(F, c, 1.8), 0, 1)


def pies(s, X, polo=None, k=.35):
    """X[l] = (bola (F,3) en el suelo, cabeceo° (F,) punta abajo +, rumbo°). Coloca pie y pierna."""
    for l, (b, p, y) in X.items():
        b = np.broadcast_to(np.asarray(b, float), (s.F, 3)); p = np.broadcast_to(np.asarray(p, float), (s.F,)); y = np.broadcast_to(np.asarray(y, float), (s.F,)); R = giro([0, 0, 1.], G(y)) @ giro([1., 0, 0], G(p)); v = puntos_pie(s, l)[1]; x = b - ap(R, np.broadcast_to(v, b.shape))
        if polo is None: pierna(s, l, x, R, k)
        else: q = np.broadcast_to(np.asarray(polo[l] if isinstance(polo, dict) else polo, float), (s.F, 3)); s.ik(f"thigh_{l}", f"calf_{l}", f"foot_{l}", x, q); s.R[:, IH[f"foot_{l}"]] = R
        s.R[:, IH[f"ball_{l}"]] = giro([0, 0, 1.], G(y)) @ giro([1., 0, 0], G(np.clip(p, None, 0) + np.clip(p - 45, 0, None) * .5))
    return s
def bola0(s, l): a = s.cab(f"foot_{l}")[0]; R = s.R[0, IH[f"foot_{l}"]]; b = a + R @ puntos_pie(s, l)[1]; f = R @ np.array([0, -1., 0]); return np.array([b[0], b[1], 0]), np.degrees(np.arctan2(f[0], -f[1]))


# ---------- sentado ----------
def sede(s): return np.array([0, .385 * s.S, ASIENTO + (.085 if s.talla != "mayora" else .092) * s.S + .010])      # pelvis sobre el asiento
def pies_sentado(s, abre=.085, atras=0.):
    """Postura de los pies sentado: planta en el suelo o colgando si no llega."""
    L1, L2 = np.linalg.norm(s.o[IH["calf_l"]]), np.linalg.norm(s.o[IH["foot_l"]]); c = sede(s); X = {}; q0 = quieto(s.talla, 1)
    for l, g in (("l", 1), ("r", -1)):
        rod = c[2] - .01 * s.S; ank = c[2] - .01 * s.S - L1 * .26 - L2 * .985; rod = ank + L2 * .985; h = s.h[IH[f"foot_{l}"]][2]; alto = max(0, ank - h); y = c[1] - L1 * .97 + (.02 + atras) * s.S; v = puntos_pie(s, l)[1]; X[l] = (np.array([g * abre * s.S * 1.1, y + v[1], alto]), 14. if alto > .02 else 0., g * 7.)
        if alto <= .02 and atras == 0: b, yw = bola0(q0, l); X[l] = (b, 0., yw)
    return X
def sienta(s, w, tr=None, X=None, manos=True, dy=0.):
    """w: 0 de pie, 1 sentado."""
    F = s.F; w = np.broadcast_to(np.asarray(w, float), (F,)); c = sede(s); p0 = s.pel.copy(); wy, wz = suave(np.clip(w * 1.12, 0, 1)), suave(np.clip((w - .06) / .94, 0, 1)); b0 = {l: bola0(s, l) for l in LADOS}; q = p0 - p0.mean(0); s.pel = p0 * (1 - np.c_[wy, wy, wz]) + (c + q * [.25, .25, .1] + [0, dy, 0]) * np.c_[wy, wy, wz]
    s.gira("pelvis", giro([1., 0, 0], -G(9) * suave(w))); lean = 40 * np.sin(np.pi * np.clip(w, 0, 1)) ** 1.3 + 5 * suave(w) if tr is None else tr; tronco(s, lean, (.45, .35, .2)); mira(s, lean * .45)
    X = X or pies_sentado(s); Z = {}
    for l in LADOS: al = X[l][0][2]; k = suave(np.clip((w - .25) / .75, 0, 1)) if al <= .02 else suave(np.clip((w - .66) / .34, 0, 1)); k2 = np.sin(np.pi / 2 * np.clip((w - .60) / .34, 0, 1)) if al > .02 else k; x = b0[l][0] * (1 - k[:, None]) + X[l][0] * k[:, None]; x[:, 2] = X[l][0][2] * k2; Z[l] = (x, X[l][1] * k2, b0[l][1] * (1 - k) + X[l][2] * k)
    pies(s, Z)
    if manos: regazo(s, suave(np.clip((w - .30) / .70, 0, 1)))
    return s
def regazo(s, w=1., sep=0., av=.24):
    for l, g in (("l", 1), ("r", -1)): H, K = s.cab(f"thigh_{l}"), s.cab(f"calf_{l}"); e = u3(K - H); p = H + e * av * s.S + np.array([-g * (.02 - sep) * s.S, 0, .100 * s.S]); mano(s, l, p, e * .9 + np.array([-g * .32, 0, -.10]), np.array([0, 0, -1.]) + e * -.1, np.array([g * .75, .75, -.25]), w); dedos(s, l, (10, 14), (14, 18), (4, 6), w)
    return s
def base_sentado(t, F, sem=1, **k):
    s = quieto_c(t, F) if F >= 100 else quieto_ciclo(t, F); s.R = inter(np.broadcast_to(orto(s.R.mean(0)), s.R.shape), s.R, .55); sienta(s, 1., **k); return s


@clip("sentarse", V, "Se sienta en un asiento de 45 cm que tiene detrás", asiento=ASIENTO)
def _(t): F = 54; s = quieto(t, F); w = np.clip((np.arange(F) - 5) / 42., 0, 1); w = .35 * w + .65 * suave(w); sienta(s, w); return s
@clip("levantarse", V, "Se levanta del asiento", asiento=ASIENTO)
def _(t): F = 50; s = quieto(t, F); w = 1 - np.clip((np.arange(F) - 4) / 38., 0, 1); w = .35 * w + .65 * suave(w); sienta(s, w, tr=46 * np.sin(np.pi * np.clip(w, 0, 1) ** 1.35) ** 1.2 + 5 * suave(w)); return s
@clip("sentado", V, "Sentado, manos en el regazo", True, asiento=ASIENTO)
def _(t): F = 150; s = base_sentado(t, F); mira(s, 2 * ruido(F, 3), 9 * ruido(F, 4, 3)); return s
@clip("sentado_mirando", V, "Sentado, mira pasar a la gente", True, asiento=ASIENTO)
def _(t): F = 210; s = base_sentado(t, F, tr=1.); g = curva(F, [(0, 0), (1, 5), (2, 38), (3.4, 42), (4.6, -22), (5.9, -30), (6.9, 0)], 3); dobla(s, "spine_02", g * .12, (0, 0, 1.)); mira(s, 0, g * .8); return s
@clip("sentado_relajado", V, "Descansa recostado con una pierna cruzada", True, asiento=ASIENTO, tallas=("hombre", "mujer", "robusto", "mayor", "mayora", "adolescente"))
def _(t):
    F = 180; s = base_sentado(t, F, tr=-5., manos=False); X = pies_sentado(s, atras=-.02); H, L1, L2 = s.cab("thigh_r"), np.linalg.norm(s.o[IH["calf_r"]]), np.linalg.norm(s.o[IH["foot_r"]]); osc = 3 * onda(F, 3) + 2 * onda(F, 1, .3); pies(s, {"l": X["l"]})
    kn = H + u3(np.array([.235, -.93, .27])) * L1; d = u3(np.c_[.20 + 0 * osc, -.34 - .012 * osc, -.90 + 0 * osc]); an = kn + d * L2; s.ik("thigh_r", "calf_r", "foot_r", an, np.array([.35, -.75, .9])); s.R[:, IH["foot_r"]] = giro([0, 0, 1.], G(14)) @ giro([1., 0, 0], G(16 + osc)); s.R[:, IH["ball_r"]] = s.R[:, IH["foot_r"]]
    Kr = s.cab("calf_r"); mano(s, "l", s.cab("thigh_r") * .30 + Kr * .70 + np.array([.045, .0, .115]) * s.S, dirm(-.75, .62, -.1), dirm(0, .1, -1), dirm(.8, -.4, -.3)); mano(s, "r", s.cab("thigh_r") * .55 + Kr * .45 + np.array([-.055, .0, .115]) * s.S, dirm(.70, .70, -.05), dirm(0, 0, -1), dirm(-.8, -.5, -.3)); dedos(s, "l", (12, 16), (16, 20), (4, 6)); dedos(s, "r", (12, 16), (16, 20), (4, 6)); mira(s, 5, 10 * ruido(F, 9, 3)); return s
@clip("sentado_hablando", S_, "Conversa sentado", True, asiento=ASIENTO)
def _(t):
    c = haz("conversar_a", t); F = c.F; s = base_sentado(t, F, tr=7.); capa(s, c, .62, [n for l in LADOS for n in BRA[l]]); L = c.local(); capa(s, c, .8, ["neck_01", "head"]); mira(s, 3, 10)
    for l, g in (("l", 1), ("r", -1)): x = s.cab(f"hand_{l}"); m = s.cab("thigh_" + l)[:, 2] + .10 * s.S; sub = np.maximum(m - x[:, 2], 0); mano(s, l, x + np.c_[0 * sub, -sub * .9 - .05 * s.S, sub], ap(s.R[:, IH[f"hand_{l}"]], marco_mano(t, l)[0]), ap(s.R[:, IH[f"hand_{l}"]], marco_mano(t, l)[1]), np.array([g * .8, .5, -.4]))
    return s


# ---------- comer, beber, teléfono ----------
def lleva_boca(s, l, w, rep, fr=(0, .175, -.035)):
    """Mano l de `rep` (punto y marco) a la boca según w."""
    pass
def bebe(s, l, w, desde, incl):
    """Vaso en la mano l: de `desde` a los labios. El vaso va en el hueso de la mano; incl: grados que se vuelca."""
    g = 1 if l == "l" else -1; b = cara(s, 0, .150, -.040); up = np.array([0, 0, 1.]); f = s.R[:, IH["spine_03"]] @ np.array([0, -1., 0]); lt = s.R[:, IH["spine_03"]] @ np.array([1., 0, 0]); a = G(incl)[:, None]; e = up * np.cos(a) - f * np.sin(a); p = desde * (1 - w[:, None]) + (b + e * -.055 * s.S + f * .040 * s.S) * w[:, None] + (f * .05 + up * .0) * (4 * w * (1 - w))[:, None] * s.S; agarra(s, l, p, e, f * .55 - lt * g * .84, lt * g * .75 - up * .62 - f * .1, .034, k=.080, cierre=(42, 46), pul=(10, 14)); return s
@clip("beber_de_pie", V, "Bebe de un vaso que lleva en la mano", True, util="vaso_r")
def _(t): F = 150; s = quieto_c(t, 150); w = w01(F, (0, 0), (.9, 0), (1.7, 1), (2.9, 1), (3.7, 0), (5, 0)); mira(s, 9 * w01(F, (0, 0), (1.5, 0), (2.1, 1), (2.7, 1), (3.3, 0), (5, 0))); bebe(s, "r", w, pecho(s, -.17, .27, -.10), 38 * w01(F, (0, 0), (1.45, 0), (2.2, 1), (2.8, 1), (3.2, 0), (5, 0))); return s
@clip("beber_sentado", V, "Bebe sentado a la mesa", True, asiento=ASIENTO, util="vaso_r")
def _(t):
    F = 180; s = base_sentado(t, F, tr=8.); w = w01(F, (0, 0), (1.2, 0), (2.1, 1), (3.3, 1), (4.2, 0), (6, 0)); mira(s, 8 * w); mesa = P(-.17 * s.S, .06 * s.S, .74 + .055); bebe(s, "r", w, np.broadcast_to(mesa, (F, 3)), 36 * w01(F, (0, 0), (1.9, 0), (2.6, 1), (3.2, 1), (3.7, 0), (6, 0))); return s
def cubierto(s, l, p, w, boca):
    g = 1 if l == "l" else -1; f = s.R[:, IH["spine_03"]] @ np.array([0, -1., 0]); lt = s.R[:, IH["spine_03"]] @ np.array([1., 0, 0]); q = p * (1 - w[:, None]) + boca * w[:, None]; hacia = u3(f * (1 - w[:, None] * 1.38) - lt * g * (.35 + .55 * w[:, None]) + np.array([0, 0, 1.]) * (-.30 + .45 * w[:, None])); palma = u3(np.array([0, 0, -1.]) * (1 - w[:, None] * .5) - lt * g * .45 - f * .5 * w[:, None]); mano(s, l, q - hacia * .10 * s.S, hacia, palma, lt * g * .72 - np.array([0, 0, .7])); dedos(s, l, (38, 44), (62, 66), (20, 26)); return s
@clip("comer_sentado", V, "Come con cubiertos en una mesa de 74 cm", True, asiento=ASIENTO, util="cubiertos")
def _(t):
    F = 150; s = base_sentado(t, F, tr=11.); w = w01(F, (0, 0), (1.6, 0), (2.4, 1), (2.8, 1), (3.6, 0), (5, 0)); tronco(s, 5 * w); mira(s, -16 * (1 - w) - 3 * w); u = np.arange(F) / FPS; co = np.clip(np.minimum(u / .3, (1.5 - u) / .3), 0, 1); r = np.sin(2 * np.pi * u * 2.2) * co; zz = .74 + .085; pr = P(-.115 * s.S, .115 * s.S, zz) + np.c_[0 * r, r * .004, 0 * r]; pl = P(.115 * s.S, .115 * s.S, zz) + np.c_[0 * r, r * .026, 0 * r]
    cubierto(s, "r", pr, w, cara(s, -.055, .205, -.030)); cubierto(s, "l", pl, w * 0, pl); return s
@clip("comer_de_pie", V, "Come un bocadillo de pie", True, util="bocadillo")
def _(t):
    F = 150; s = quieto_c(t, 150); w = w01(F, (0, 0), (.5, 0), (1.2, 1), (1.8, 1), (2.6, 0), (5, 0)); mira(s, -5 * w + 1.8 * np.sin(2 * np.pi * np.arange(F) / 15) * w01(F, (0, 0), (2.2, 0), (2.6, 1), (4.3, 1), (4.8, 0)) - 2)
    for l, g in (("l", 1), ("r", -1)): p = pecho(s, g * .055, .25, .02) * (1 - w[:, None]) + cara(s, g * .062, .165, -.075) * w[:, None]; mano(s, l, p + ap(s.R[:, IH["spine_03"]], np.array([g * .045, .02, -.065]) * s.S), dirp(s, -g * .62, .30, .72), dirp(s, -g * .55, -.10, .45) * 1 + dirp(s, 0, -1, 0) * .7, dirp(s, g * .7, 0, -.75)); dedos(s, l, (30, 34), (34, 38), (14, 16))
    s.obj = (s.cab("hand_l") + s.cab("hand_r")) / 2 + ap(s.R[:, IH["spine_03"]], np.array([0, -.03, .085]) * s.S); s.R[:, IH["objeto"]] = s.R[:, IH["spine_03"]]; return s
def movil(s, w=1., ambas=False, l="r", z=.03, y=.30):
    g = 1 if l == "l" else -1; p = pecho(s, g * (.045 if not ambas else .03), y, z); e = dirp(s, 0, .35, .94); agarra(s, l, p, e, dirp(s, -g * .80, .55, .15), dirp(s, g * .55, -.15, -.82), .012, w, k=.082, cierre=(34, 40), pul=(8, 10))
    if ambas: q = p + ap(s.R[:, IH["spine_03"]], np.array([.012, -.004, -.02]) * s.S); m = "l" if l == "r" else "r"; agarra(s, m, q, e, dirp(s, g * .80, .55, .15), dirp(s, -g * .55, -.15, -.82), .020, w, k=.086, cierre=(36, 42), pul=(8, 10))
    return s
@clip("movil_mirar", V, "Mira el teléfono de pie", True, util="movil_r")
def _(t): F = 180; s = quieto_c(t, 180); tronco(s, 5); mira(s, -27 + 3 * ruido(F, 2), 3 * ruido(F, 6)); movil(s); u = np.arange(F); p = np.maximum(0, np.sin(2 * np.pi * u / 36)) ** 3 * (np.sin(2 * np.pi * u / 180) > -.4); dedos(s, "r", (34, 40), (34, 40), (8 + 16 * p, 10 + 12 * p)); return s
@clip("movil_escribir", V, "Escribe en el teléfono con las dos manos", True, util="movil_r")
def _(t):
    F = 150; s = quieto_c(t, 150); tronco(s, 6); mira(s, -29 + 2 * ruido(F, 2), 2 * ruido(F, 6)); movil(s, ambas=True); u = np.arange(F)
    for l, f in (("l", 0), ("r", 4)): p = np.clip(np.sin(2 * np.pi * (u + f) / 7.5), 0, 1) * (.4 + .6 * (np.sin(2 * np.pi * u / 75 + f) > -.3)); dedos(s, l, (36, 42), (36, 42), (8 + 14 * p, 8 + 14 * p))
    return s
@clip("movil_llamar", V, "Habla por teléfono", True, util="movil_oreja_r")
def _(t):
    F = 180; s = quieto_c(t, 180); dobla(s, "spine_03", 5 * ruido(F, 21, 2), (0, 0, 1.)); mira(s, -3 + 3 * ruido(F, 22), 9 * ruido(F, 23, 3), -6); p = cara(s, -.108, .062, -.020); agarra(s, "r", p, dirc(s, 0, -.92, -.38), dirc(s, .16, -.34, .90), dirp(s, -.60, .45, -.65), .012, k=.080, cierre=(36, 42), pul=(12, 14))
    g = np.clip(ruido(F, 30, 5), -1, 1); w = w01(F, (0, 0), (1, 0), (1.6, 1), (3.6, 1), (4.3, 0), (6, 0)); mano(s, "l", pecho(s, .19, .25, -.06) + np.c_[.02 * g, 0 * g, .035 * g], dirp(s, -.25, .93, .15), dirp(s, -.35, 0, .85), dirp(s, .8, -.2, -.6), w * .9); dedos(s, "l", (14, 18), (18, 22), (4, 6)); return s
@clip("movil_sentado", V, "Mira el teléfono sentado", True, asiento=ASIENTO, util="movil_r")
def _(t): F = 180; s = base_sentado(t, F, tr=14.); mira(s, -30 + 3 * ruido(F, 2), 3 * ruido(F, 6)); movil(s, z=-.07, y=.27); u = np.arange(F); p = np.maximum(0, np.sin(2 * np.pi * u / 36)) ** 3; dedos(s, "r", (34, 40), (34, 40), (8 + 16 * p, 10 + 12 * p)); return s
@clip("movil_andar", V, "Anda mirando el teléfono", True, util="movil_r")
def _(t): s = anda(t, "07_04", cabeza=0); brazos_k(s, .8); cabeza_neutra(s, .5, -26); movil(s, y=.29); return s
@clip("movil_andar_llamada", V, "Anda hablando por teléfono", True, util="movil_oreja_r")
def _(t): s = anda(t, "35_01", cabeza=4); mira(s, -2, 0, -5); agarra(s, "r", cara(s, -.108, .062, -.020), dirc(s, 0, -.92, -.38), dirc(s, .16, -.34, .90), dirp(s, -.60, .45, -.65), .012, k=.080, cierre=(36, 42), pul=(12, 14)); return s


# ---------- compras y trabajo ----------
@clip("llevar_bolsa_andar", V, "Anda con una bolsa en la mano derecha", True, util="bolsa_r")
def _(t):
    s = anda(t, "07_01", cabeza=4); brazos_k(s, .9); s.gira("spine_01", giro([0, 1., 0], G(2.2) * np.ones(s.F))); F = s.F; w = .10 * np.sin(2 * np.pi * np.arange(F) / F + np.arctan2(*[(s.cab("hand_r")[:, 1] * np.cos(2 * np.pi * np.arange(F) / F)).sum(), (s.cab("hand_r")[:, 1] * np.sin(2 * np.pi * np.arange(F) / F)).sum()])); A = s.cab("upperarm_r"); L = (np.linalg.norm(s.o[IH["lowerarm_r"]]) + np.linalg.norm(s.o[IH["hand_r"]])) * .985; d = u3(np.c_[-.16 + 0 * w, .02 + w * .55, -1 + 0 * w]); mano(s, "r", A + d * L, dirm(-.03, .06, -1), dirm(1, 0, 0), dirm(-.3, -.9, 0), clav=0); dedos(s, "r", (62, 66), (66, 70), (22, 28)); return s
@clip("coger_estante", V, "Coge un producto de un estante a 1,35 m y lo baja", util="ninguno", alto=1.35)
def _(t):
    F = 84; s = quieto(t, F); alto = min(1.35, .80 * cuerpo(t)["alt"] * 1.02); w = w01(F, (0, 0), (.15, 0), (.95, 1), (1.35, 1), (2.0, 0), (2.8, 0)); w2 = w01(F, (0, 0), (1.35, 0), (2.0, 1), (2.8, 1)); tronco(s, 7 * w); dobla(s, "spine_02", 8 * w, (0, 0, 1.)); mira(s, 6 * w - 14 * w2 * (1 - w), -4 * w); p = P(-.16 * s.S, .52 * s.S, alto - .02) * w[:, None] + pecho(s, -.12, .28, -.10) * (1 - w)[:, None]; k = np.maximum(w, w2); mano(s, "r", p, u3(np.array([.12, -1., .05]) * np.ones((F, 1)) + np.array([.5, 0, 0]) * w2[:, None]), dirm(1, 0, -.1), dirp(s, -.6, .1, -.8), k, arco=[0, -.05, 0]); dedos(s, "r", (14 + 30 * w01(F, (0, 0), (1.0, 0), (1.3, 1), (2.8, 1)), 14 + 30 * w01(F, (0, 0), (1.0, 0), (1.3, 1), (2.8, 1))), (14 + 32 * w01(F, (0, 0), (1.0, 0), (1.3, 1), (2.8, 1)), 16 + 32 * w01(F, (0, 0), (1.0, 0), (1.3, 1), (2.8, 1))), (12, 14), k); return s
@clip("pagar", V, "Paga en un mostrador de 1 m y recoge el cambio", util="ninguno", alto=1.0)
def _(t):
    F = 120; s = quieto(t, F); a = w01(F, (0, 0), (.2, 0), (.9, 1), (1.5, 1), (2.1, .25), (2.6, .9), (3.1, .9), (3.8, 0), (4, 0)); tronco(s, 6 * a); mira(s, -16 * a); alto = min(1.0, .62 * cuerpo(t)["alt"]); p = P(-.13 * s.S, .47 * s.S, alto + .10); q = pecho(s, -.12, .26, -.13); m = w01(F, (0, 0), (.2, 0), (.6, 1), (3.3, 1), (3.9, 0), (4, 0)); g = w01(F, (0, 0), (2.0, 0), (2.5, 1), (4, 1)); mano(s, "r", q * (1 - a[:, None]) + p * a[:, None], dirm(.18, 1, -.05), u3(np.array([.25, 0, -1.]) * (1 - g[:, None]) + np.array([.75, 0, .60]) * g[:, None]), dirp(s, -.65, 0, -.75), m); dedos(s, "r", (30 - 14 * g, 34 - 14 * g), (34 - 14 * g, 38 - 14 * g), (14, 16), m); return s
@clip("mirar_escaparate", V, "Se detiene a mirar un escaparate", True)
def _(t): F = 210; s = quieto_c(t, 210); g = curva(F, [(0, 0), (1.2, 18), (2.4, 22), (3.6, -12), (5, -20), (6.2, -4), (7, 0)], 3); tronco(s, 6 + 3 * onda(F, 1)); dobla(s, "spine_02", g * .2, (0, 0, 1.)); mira(s, -13 + 5 * ruido(F, 14), g * .8); [mano(s, l, s.cab("pelvis") + ap(s.R[:, 1], np.array([(1 if l == "l" else -1) * .040, .150 + (.016 if l == "l" else 0), -.01]) * s.S), ap(s.R[:, 1], np.array([(-1 if l == "l" else 1) * .85, .05, -.5])), ap(s.R[:, 1], np.array([0, 1., -.1])), ap(s.R[:, 1], np.array([(1 if l == "l" else -1) * .7, .8, 0]))) for l in LADOS]; [dedos(s, l, (25, 30), (28, 34), (10, 10)) for l in LADOS]; return s
@clip("teclear", V, "Escribe sentado ante un teclado, mesa de 74 cm", True, asiento=ASIENTO)
def _(t):
    F = 150; s = base_sentado(t, F, tr=6.); mira(s, -9 + 3 * ruido(F, 41), 5 * ruido(F, 42)); u = np.arange(F)
    for l, g in (("l", 1), ("r", -1)): r = ruido(F, 43 + g, 6); p = P(g * .105, .085, .74 + .062) * [s.S, s.S, 1] + np.c_[.010 * r, .006 * np.roll(r, 9), .003 * np.abs(np.sin(2 * np.pi * u / 6 + g))]; mano(s, l, p, dirm(-g * .15, 1, -.10), dirm(-g * .05, 0, -1), dirm(g * .75, -.35, -.6)); a, b = 8 * np.clip(np.sin(2 * np.pi * u / 6 + g), 0, 1), 8 * np.clip(np.sin(2 * np.pi * u / 5 + 2 * g), 0, 1); dedos(s, l, (20 + a, 26 + a), (22 + b, 28 + b), (6, 8))
    return s
@clip("barrer", V, "Barre con una escoba", True, util="escoba")
def _(t):
    F = 60; s = quieto_ciclo(t, F); o = onda(F, 1); q = onda(F, 1, -.08); tronco(s, 14 + 3 * q); dobla(s, "spine_01", 9 * q, (0, 0, 1.)); dobla(s, "spine_02", 7 * q, (0, 0, 1.)); mira(s, -14, -5 * q); s.pel[:, 2] -= .025 * s.S; s.pel[:, 0] += .02 * q * s.S; b = {l: bola0(s, l) for l in LADOS}; pies(s, {"l": (b["l"][0] + P(.01, .12 * s.S, 0), 0, b["l"][1] + 4), "r": (b["r"][0] - P(.01, .05 * s.S, 0), 0, b["r"][1] - 6)})
    base = P(-.02, .62 * s.S, .02) + np.c_[.26 * o, 0 * o, .025 * np.maximum(0, -np.cos(2 * np.pi * np.arange(F) / F))] * s.S; alta = pecho(s, .10, .27, .03) + np.c_[-.04 * o, 0 * o, 0 * o]; e = u3(alta - base); agarra(s, "l", alta, e, dirp(s, -.8, .55, .1), dirp(s, .75, -.1, -.65), .014); agarra(s, "r", alta - e * .25 * s.S, e, dirp(s, .75, .6, -.1), dirp(s, -.8, -.2, -.55), .014); pon_objeto(s, alta - e * .2 * s.S, e); s.meta["agarre_a_punta"] = "la escoba llega al suelo a lo largo de -Y del objeto"; return s
@clip("cargar_caja_andar", V, "Anda con una caja en brazos", True, util="caja")
def _(t): s = anda(t, "07_04", cabeza=4); brazos_k(s, .3); tronco(s, -4); return caja(s, pecho(s, 0, .345, -.10))
def caja(s, c, w=1., an=.40, R=None, bajo=1.):
    """bajo: 1 = manos sujetando la caja por debajo; 0 = manos planas a los costados, para levantarla del suelo."""
    R = s.R[:, IH["spine_03"]] if R is None else R; u = np.broadcast_to(np.asarray(bajo, float), (s.F,))[:, None]; m = lambda a, b: np.asarray(a, float) * (1 - u) + np.asarray(b, float) * u
    for l, g in (("l", 1), ("r", -1)): p = c + ap(R, m([g * (an / 2 + .020), .075, .015], [g * (an / 2 + .012), .055, -.135])); mano(s, l, p, ap(R, u3(m([-g * .03, -.90, -.35], [-g * .12, -.92, .12]))), ap(R, u3(m([-g, 0, .06], [-g * .85, 0, .50]))), ap(R, m([g * 1.0, .75, -.1], [g * .7, .55, -.6])), w); dedos(s, l, (12, 16), (14, 18), (6, 8), w)
    s.obj = np.broadcast_to(c, (s.F, 3)).copy(); s.R[:, IH["objeto"]] = R; return s
@clip("coger_caja_suelo", V, "Se agacha doblando las rodillas y levanta una caja", util="caja")
def _(t):
    F = 102; s = quieto(t, F); T = np.arange(F) / FPS; w = w01(F, (0, 0), (.15, 0), (1.15, 1), (1.55, 1), (2.7, 0), (3.4, 0)); S = s.S; b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[0 * w, .17 * S * w, -.53 * S * w]; tronco(s, 58 * w ** .65 - 4 * w01(F, (0, 0), (1.5, 0), (2.7, 1), (3.4, 1))); mira(s, 10 * w)
    pies(s, {l: (b[l][0], 20 * suave((w - .5) / .5), b[l][1]) for l in LADOS}); k = w01(F, (0, 0), (.25, 0), (1.2, 1), (3.4, 1)); suelo_ = P(0, .39 * S, .15); q = suave((T - 1.5) / 1.25)
    al = pecho(s, 0, .345, -.10); al = np.broadcast_to(al[-1], al.shape) * (1 - q[:, None]) + al * q[:, None]; c = suelo_ + (al - suelo_) * np.c_[q, q ** 1.3 * (1 - .0 * q), q]; c[:, 1] -= .05 * S * np.sin(np.pi * q); Rc = inter(np.broadcast_to(np.eye(3), (F, 3, 3)), s.R[:, IH["spine_03"]], q * (1 - w)); return caja(s, c, k, R=Rc, bajo=suave((T - 2.55) / .5))


# ---------- puertas (bisagra y manilla fijas; `puerta` da el ángulo por fotograma) ----------
def puerta(s, ang, empuja, w, l="r", bx=.62, by=.58):
    """Hoja de 82 cm con la manilla a 1,02 m. ang: grados de apertura. Bisagra a la izquierda de quien abre."""
    S = s.S; h = 1.02; bis = P(bx, by, 0); r = .74; a = G(ang) * (1 if empuja else -1); d = np.c_[-np.cos(a), -np.sin(a), 0 * a]; man = bis + d * r + np.array([0, 0, h]); n = np.c_[np.sin(a), -np.cos(a), 0 * a]; p = man - n * -.0 + n * -.055; a2 = a * .30; d2 = np.c_[-np.cos(a2), -np.sin(a2), 0 * a]; n2 = np.c_[np.sin(a2), -np.cos(a2), 0 * a]; e = -d2; f = u3(n2 * .80 + d2 * -.10 + np.array([0, 0, .12])); agarra(s, l, p, e, f, dirp(s, -.72, .05, -.7), .013, w, k=.088, cierre=(52, 56), arco=[0, 0, .03]); s.meta.update(puerta=[round(float(x), 1) for x in ang], bisagra=[bx, 0, by], manilla_alto=h, sentido="empujar" if empuja else "tirar", radio_manilla=r); return s
def _paso(b, d, T, t0, du, h=.05): u = np.clip((T - t0) / du, 0, 1); x = b[0] + np.outer(suave(u), d); x[:, 2] = h * np.sin(np.pi * u); return x, 10 * np.sin(np.pi * u), b[1]
@clip("abrir_puerta_empujar", V, "Baja la manilla y empuja la puerta", util="puerta")
def _(t):
    F = 66; s = quieto(t, F); T = np.arange(F) / FPS; tf = 1.28 if s.S > .8 else 1.14; ang = 62 * suave((T - .75) / 1.05); w = w01(F, (0, 0), (.08, 0), (.55, 1), (tf, 1), (tf + .55, 0), (2.2, 0)); u = suave((T - .7) / 1.); tronco(s, 5 * w + 5 * u * w); dobla(s, "spine_02", 9 * u * w, (0, 0, 1.)); mira(s, -9 * w01(F, (0, 0), (.3, 1), (.8, .4), (1.4, 0)), -8 * w); b = {l: bola0(s, l) for l in LADOS}; pa = suave((T - .55) / .55); s.pel += np.outer(suave((T - .5) / .9), [0, -.29 * s.S, -.020]); x = b["r"][0] + np.outer(pa, [0, -.50 * s.S, 0]); x[:, 2] = .06 * s.S * np.sin(np.pi * np.clip((T - .55) / .55, 0, 1)); pies(s, {"r": (x, 14 * np.sin(np.pi * np.clip((T - .55) / .55, 0, 1)), b["r"][1]), "l": (b["l"][0], 16 * suave((T - .9) / .6), b["l"][1])}); return puerta(s, ang, True, w)
@clip("abrir_puerta_tirar", V, "Baja la manilla y tira de la puerta", util="puerta")
def _(t):
    F = 72; s = quieto(t, F); T = np.arange(F) / FPS; ang = 58 * suave((T - .75) / 1.1); w = w01(F, (0, 0), (.08, 0), (.55, 1), (1.22, 1), (1.72, 0), (2.4, 0)); u = suave((T - .7) / 1.); tronco(s, 7 * w - 7 * u * w); dobla(s, "spine_02", -12 * u * w, (0, 0, 1.)); mira(s, -9 * w01(F, (0, 0), (.3, 1), (.8, .4), (1.4, 0)), 8 * u * w); b = {l: bola0(s, l) for l in LADOS}; pa = suave((T - .7) / .6); s.pel += np.outer(suave((T - .55) / .95), [-.15, .27, -.012]); x = b["r"][0] + np.outer(pa, [-.17, .36, 0]); x[:, 2] = .05 * s.S * np.sin(np.pi * np.clip((T - .7) / .6, 0, 1)); pies(s, {"r": (x, 10 * np.sin(np.pi * np.clip((T - .7) / .6, 0, 1)), b["r"][1] - 8 * pa), "l": _paso(b["l"], [-.13, .20, 0], T, 1.25, .5)}); return puerta(s, ang, False, w)
@clip("cerrar_puerta", V, "Cierra la puerta empujándola por la manilla", util="puerta")
def _(t):
    F = 60; s = quieto(t, F); T = np.arange(F) / FPS; ang = 32 * (1 - suave((T - .5) / .95)); w = w01(F, (0, 0), (.05, 0), (.45, 1), (1.5, 1), (1.9, 0), (2, 0)); u = 1 - suave((T - .5) / .95); tronco(s, 8 * w); dobla(s, "spine_02", (-8 * u + 4) * w, (0, 0, 1.)); mira(s, -8 * w, 4 * w); b = {l: bola0(s, l) for l in LADOS}; s.pel += np.outer(suave((T - .4) / .9), [0, -.26, -.012]); pies(s, {"r": _paso(b["r"], [0, -.36, 0], T, .45, .55), "l": (b["l"][0], 16 * suave((T - .9) / .6), b["l"][1])}); return puerta(s, ang, False, w, bx=.70, by=.88)


# ---------- vehículos ----------
AS = np.array([-.62, .02, .52])            # asiento: a su derecha, altura del cojín
def en_coche(s, vol=True, giro_v=None, w=1.):
    F = s.F; S = s.S; s.pel = np.broadcast_to(np.array([AS[0], AS[1] + .06, AS[2] + .085 * S]), (F, 3)) + (s.pel - s.pel.mean(0)) * .15; s.gira("pelvis", giro([1., 0, 0], -G(17) * np.ones(F))); tronco(s, 3.); mira(s, 11.)
    pies(s, {l: (np.array([AS[0] + g * .10, AS[1] + .06 - .80 * S, .33 - .02]), -28., g * 5.) for l, g in (("l", 1), ("r", -1))})
    if vol: volante(s, 0 if giro_v is None else giro_v, w)
    return s
def volante(s, g, w=1.):
    c = np.array([AS[0], AS[1] - .40 - .05 * (s.S - 1), .98]); n = u3(np.array([0, .88, .47])); r = .185; up = u3(np.array([0, 0, 1.]) - n * n[2]); lt = np.cross(up, n); lt = lt if lt[0] > 0 else -lt; g = np.broadcast_to(np.asarray(g, float), (s.F,))
    for l, sg in (("l", 1), ("r", -1)): a = G(g) + (G(12) if sg > 0 else G(168)); p = c + np.outer(np.cos(a), lt) * r + np.outer(np.sin(a), up) * r; tg = (-np.outer(np.sin(a), lt) + np.outer(np.cos(a), up)) * sg; agarra(s, l, p, tg, -n * .75 + (c - p) / r * .25 + up * .25, np.array([sg * .75, .25, -.65]), .016, w, k=.085, cierre=(56, 60))
    s.meta["volante"] = dict(centro=[round(float(x), 3) for x in (c[0], c[2], -c[1])], radio=r); return s
@clip("conduciendo", V, "Conduce: manos en el volante y pequeñas correcciones", True, util="volante", tallas=("hombre", "mujer", "robusto", "mayor", "mayora", "adolescente"))
def _(t): F = 150; s = quieto_c(t, 150); g = 7 * ruido(F, 51, 3); en_coche(s, giro_v=g); mira(s, 2 * ruido(F, 52), 10 * ruido(F, 53, 3)); return s
def subir_coche(t, F=84):
    """De pie junto al coche, mirando hacia el morro: pierna derecha, cadera, pierna izquierda."""
    s = quieto(t, F); S = s.S; T = np.arange(F) / FPS; e = en_coche(quieto(t, F), vol=False); b = {l: bola0(s, l) for l in LADOS}; fin = {l: np.array([AS[0] + g * .10, AS[1] + .06 - .80 * S, .31]) for l, g in (("l", 1), ("r", -1))}
    k = suave((T - .55) / 1.05); kx = suave((T - .35) / 1.1); p0 = s.pel.copy(); p1 = e.pel; s.pel = np.c_[p0[:, 0] * (1 - kx) + p1[:, 0] * kx, p0[:, 1] * (1 - k) + p1[:, 1] * k + .06 * S * np.sin(np.pi * k), p0[:, 2] * (1 - k) + p1[:, 2] * k]
    s.gira("pelvis", giro([1., 0, 0], -G(17) * k)); lean = 40 * np.sin(np.pi * np.clip((T - .30) / 1.65, 0, 1)) ** 1.2 + 3 * k; tronco(s, lean, (.4, .35, .25)); s.gira("spine_01", giro([0, 1., 0], -G(15) * np.sin(np.pi * np.clip((T - .3) / 1.4, 0, 1)))); mira(s, 11 * k + lean * .15, -12 * np.sin(np.pi * np.clip(T / 1.2, 0, 1)))
    def traza(l, a, d): u = np.clip((T - a) / d, 0, 1); q = suave(u); x = b[l][0] * (1 - q[:, None]) + fin[l] * q[:, None]; h = np.sin(np.pi * u ** .8); x[:, 2] += (.24 if l == "l" else .26) * h * S ** .5; x[:, 1] += .10 * S * np.sin(np.pi * u); return x, 18 * np.sin(np.pi * np.clip(u * 1.4, 0, 1)) - 28 * q, b[l][1] * (1 - q) + (5 if l == "l" else -5) * q
    pies(s, {"r": traza("r", .15, .85), "l": traza("l", 1.25, .95)}, k=.25); s._e = e; return s
@clip("entrar_coche", V, "Entra en el coche por la izquierda y coge el volante", util="volante", tallas=("hombre", "mujer", "robusto", "mayor", "mayora", "adolescente"))
def _(t):
    s = subir_coche(t); F = s.F; T = np.arange(F) / FPS; w = suave((T - 1.75) / .8); m = w01(F, (0, 0), (.1, 0), (.5, 1), (1.1, 1), (1.6, 0), (2.8, 0)); mano(s, "l", P(.12, .52 * s.S, 1.18 * s.S ** .5), dirm(.1, .9, .3), dirm(-.7, .3, -.4), dirm(.6, -.2, -.75), m); volante(s, 0, w); return s
@clip("salir_coche", V, "Sale del coche y queda de pie a su lado", util="volante", tallas=("hombre", "mujer", "robusto", "mayor", "mayora", "adolescente"))
def _(t):
    q = haz("entrar_coche", t); F = 78; u = np.linspace(q.F - 1, 0, F); i = np.minimum(np.floor(u).astype(int), q.F - 2); f = u - i; s = q.toma(i); s.R = inter(s.R, q.R[i + 1], f[:, None]); s.pel = s.pel + (q.pel[i + 1] - s.pel) * f[:, None]; s.meta = dict(q.meta); return s


def sube_bus(t, sube=True):
    """Dos peldaños de 20 cm con apoyo de la mano derecha en la barra."""
    F = 78; s = quieto(t, F); S = s.S; y = (.36, .70); b = {l: bola0(s, l) for l in LADOS}; h = .20; T = np.arange(F) / FPS; g = 1 if sube else -1
    fr = lambda n, l: np.r_[b[l][0][0], b[l][0][1] - n[0] , n[1]]; a = {"r": [(.10, .72, fr((y[0], g * h), "r"))], "l": [(.78, 1.45, fr((y[1], g * 2 * h), "l"))]}; a["r"].append((1.50, 2.10, fr((y[1], g * 2 * h), "r"))); X = {}
    for l in LADOS:
        x0 = b[l][0].copy(); pos = np.tile(x0, (F, 1)); pit = np.zeros(F)
        for (t0, t1, p) in a[l]:
            u = np.clip((T - t0) / (t1 - t0), 0, 1); d = p - x0; q = suave(u); z = suave(np.clip(u * 1.5, 0, 1)) if sube else suave(np.clip((u - .33) * 1.5, 0, 1)); m = u > 0; pos[m] = (x0 + d * np.c_[q, q, z])[m]; pos[:, 2] += (.075 if sube else .04) * S * np.sin(np.pi * u); pit += np.where((u > 0) & (u < 1), 20 * np.sin(np.pi * np.clip(1.6 * u, 0, 1)) + (0 if sube else 16 * np.sin(np.pi * np.clip((u - .4) / .6, 0, 1))), 0); x0 = p
        X[l] = (pos, pit, b[l][1])
    s.pel[:, 1] += -np.interp(T, [0, 2.6], [0, 0]) - gaussian_filter1d(np.interp(T, [0, .35, .95, 1.6, 2.15, 2.6], [0, .06, .33, .62, .70, .70]), 3, mode="nearest"); zc = [0, 0, h, 2 * h, 2 * h, 2 * h] if sube else [0, -.03, -h - .02, -2 * h - .02, -2 * h, -2 * h]; s.pel[:, 2] += gaussian_filter1d(np.interp(T, [0, .55, 1.15, 1.85, 2.15, 2.6], zc), 3, mode="nearest"); s.pel[:, 0] += gaussian_filter1d(np.interp(T, [0, .3, .7, 1.1, 1.5, 1.9, 2.3], [0, .05, .02, -.05, -.02, .04, 0]), 3, mode="nearest") * S
    k = np.sin(np.pi * np.clip(T / 2.2, 0, 1)); tronco(s, (15 if sube else 4) * k); mira(s, (-4 if sube else -20) * k); L = (np.linalg.norm(s.o[IH["calf_l"]]) + np.linalg.norm(s.o[IH["foot_l"]])) * .99; ba = np.zeros(F)
    for l in LADOS: R = giro([1., 0, 0], G(X[l][1])); x = X[l][0] - ap(R, np.broadcast_to(puntos_pie(s, l)[1], X[l][0].shape)); dv = s.cab(f"thigh_{l}") - x; ba = np.maximum(ba, dv[:, 2] - np.sqrt(np.maximum(L * L - (dv[:, :2] ** 2).sum(1), 1e-6)))
    s.pel[:, 2] -= gaussian_filter1d(maximum_filter1d(np.maximum(ba, 0), 5), 2.); pies(s, X, k=.45); w = w01(F, (0, 0), (.05, 0), (.45, 1), (.85, 1), (1.35, 0), (2.6, 0)) if sube else w01(F, (0, 0), (.05, 0), (.40, 1), (.80, 1), (1.3, 0), (2.6, 0)); bar = P(-.36, .50, 1.05 + (g * h)) if sube else P(-.34, .42, .98); agarra(s, "r", np.broadcast_to(bar, (F, 3)), [0, 0, 1.], u3((bar - s.cab("upperarm_r")) * [1, 1, .1]), dirm(-.7, -.4, -.6), .016, w); s.root = np.c_[0 * T, s.pel[:, 1] * 0 - gaussian_filter1d(np.interp(T, [0, .35, .95, 1.6, 2.15, 2.6], [0, .06, .33, .62, .70, .70]), 5, mode="nearest"), gaussian_filter1d(np.interp(T, [0, .4, 2.0, 2.6], [0, 0, g * 2 * h, g * 2 * h]), 4, mode="nearest")]; s.root[0] = 0; s.root[-1] = [0, -.70, g * 2 * h]; s.meta.update(peldanos=2, peldano_alto_bus=h, fondo=list(y)); return s
@clip("subir_autobus", V, "Sube dos peldaños de 20 cm agarrado a la barra", raiz=True, util="ninguno")
def _(t): return sube_bus(t, True)
@clip("bajar_autobus", V, "Baja dos peldaños de 20 cm agarrado a la barra", raiz=True, util="ninguno")
def _(t): return sube_bus(t, False)
@clip("autobus_de_pie", V, "Viaja de pie agarrado a una barra vertical", True, util="barra")
def _(t):
    F = 150; s = quieto_c(t, 150); r, q = ruido(F, 61, 3), ruido(F, 62, 3); b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[.022 * r, .016 * q, -.014 + 0 * r] * s.S; s.gira("spine_01", giro([0, 1., 0], G(-2.2) * r)); tronco(s, 1.5 * q); pies(s, {"l": (b["l"][0] + P(.05 * s.S, .02, 0), 0, 14), "r": (b["r"][0] - P(.05 * s.S, .02, 0), 0, -14)}); mira(s, 1.5 * r, 7 * ruido(F, 63, 3)); agarra(s, "r", np.broadcast_to(P(-.24 * s.S, .36 * s.S, 1.42 * s.S), (F, 3)), [0, 0, 1.], dirm(.25, 1, .1), dirm(-.75, 0, -.65), .017); s.meta["barra"] = [round(-.24 * s.S, 3), None, round(.36 * s.S, 3)]; return s


# ---------- dormir y descansar ----------
def tumba(t, F, lado=False):
    """Tumbado sobre una superficie a altura 0, cabeza hacia atrás del origen y pies hacia el frente."""
    s = quieto_c(t, F); S = s.S; r = onda(F, 2) * .5 + .5; s.R = np.tile(np.eye(3), (F, len(HUESOS), 1, 1)); H = s.h[1][2]
    if not lado:
        s.gira("pelvis", giro([1., 0, 0], -G(90) * np.ones(F))); s.pel = np.tile([0, 0, .118 * S], (F, 1)); dobla(s, "spine_02", 1.2 * r); dobla(s, "neck_01", 6, ref="spine_03"); mira(s, -8, 14 + 2 * onda(F, 1)); s.R[:, IH["spine_03"]]; s.pel[:, 2] += .003 * r
        for l, g in (("l", 1), ("r", -1)): dobla(s, f"thigh_{l}", -5 if l == "l" else -11, ref="pelvis"); dobla(s, f"calf_{l}", 8 if l == "l" else 20, ref="pelvis"); s.gira(f"foot_{l}", giro([0, 1., 0], G(g * 22) * np.ones(F)) if False else giro(s.R[:, IH["pelvis"]] @ np.array([0, 0, 1.]), G(g * 26) * np.ones(F))); s.gira(f"foot_{l}", giro(s.R[:, IH["pelvis"]] @ np.array([1., 0, 0]), G(28) * np.ones(F)))
        mano(s, "r", pecho(s, -.035, .195 + .008, -.08) + np.c_[0 * r, 0 * r, .009 * r], dirp(s, .9, .02, .25), dirp(s, 0, -1, 0), dirp(s, -.9, -.25, -.1)); mano(s, "l", s.cab("pelvis") + np.array([.27 * S, -.02 * S, -.055 * S]), np.array([.12, -1., 0]), np.array([0, 0, -1.]), np.array([1., .1, .1])); dedos(s, "r", (14, 18), (18, 22), (6, 8)); dedos(s, "l", (18, 24), (22, 28), (6, 8))
    else:
        M = giro([0, 1., 0], -G(90)) @ giro([1., 0, 0], -G(90)); M = giro([0, 1., 0], G(-84)) @ giro([1., 0, 0], -G(90)); s.R[:, 1:] = M @ s.R[:, 1:]; s.pel = np.tile([0, 0, .185 * S], (F, 1)); s.pel[:, 2] += .003 * r; tronco(s, 13 + .9 * r); mira(s, -13); dobla(s, "neck_01", 9, (0, 1., 0), "spine_03")
        for l, a, b in (("l", 52, 78), ("r", 38, 62)): dobla(s, f"thigh_{l}", -a, ref="pelvis"); dobla(s, f"calf_{l}", b, ref="pelvis"); dobla(s, f"foot_{l}", 18, ref="pelvis")
        for l, hueso, fin, z in (("r", "thigh", "calf", .062), ("r", "calf", "foot", .058), ("l", "thigh", "calf", .165), ("l", "calf", "foot", .135)):      # la pierna de abajo descansa en el colchón y la de arriba sobre ella
            A, E = s.cab(f"{hueso}_{l}"), s.cab(f"{fin}_{l}"); v = E - A; L = np.linalg.norm(v[0]); h = z * S - A[:, 2]; w = u3(v * [1, 1, 0]) * np.sqrt(L * L - h * h)[:, None]; w[:, 2] = h; s.gira(f"{hueso}_{l}", entre(v, w))
        mano(s, "r", cara(s, -.10, .20, -.10), dirc(s, .1, -.2, .9), dirc(s, .95, 0, .0), dirp(s, -.1, .9, -.5)); mano(s, "l", pecho(s, .02, .30, -.05), dirp(s, -.75, .55, .1), dirp(s, -.45, -.3, -.8), dirp(s, .7, .3, -.6)); dedos(s, "r", (22, 28), (26, 32), (8, 10)); dedos(s, "l", (22, 28), (26, 32), (8, 10))
    return s
@clip("dormir_boca_arriba", V, "Duerme boca arriba", True, util="cama")
def _(t): return tumba(t, 150)
@clip("dormir_de_lado", V, "Duerme de lado", True, util="cama")
def _(t): return tumba(t, 150, True)
@clip("acostarse", V, "Desde sentado en la cama, se tumba", util="cama")
def _(t):
    F = 72; a = sentado_cama(t); b = haz("dormir_boca_arriba", t).toma([0]); return funde(a, b, F, .28)
@clip("incorporarse", V, "Desde tumbado, se sienta en la cama", util="cama")
def _(t):
    F = 66; a = sentado_cama(t); b = haz("dormir_boca_arriba", t).toma([0]); return funde(b, a, F, .30, False)
def sentado_cama(t):
    s = quieto(t, 1).toma([0]); s.R[:] = np.eye(3); S = s.S; s.gira("pelvis", giro([1., 0, 0], -G(8) * np.ones(1))); s.pel = np.array([[0, 0, .100 * S]]); tronco(s, 6.)
    for l, g in (("l", 1), ("r", -1)): dobla(s, f"thigh_{l}", -88 if l == "l" else -114, ref="pelvis"); dobla(s, f"calf_{l}", 5 if l == "l" else 52, ref="pelvis"); s.gira(f"foot_{l}", giro([1., 0, 0], G(-62) * np.ones(1)) if False else giro(s.R[:, IH["pelvis"]] @ np.array([1., 0, 0]), G(18) * np.ones(1))); mano(s, l, np.array([[g * .26 * S, .20 * S, .075 * S]]), np.array([g * .5, .8, -.1]), np.array([0, 0, -1.]), np.array([g * .4, .9, .2])); dedos(s, l, (8, 10), (8, 10), (4, 6))
    return s
def funde(a, b, F, codo=.3, baja=True):
    """Transición tumbado <-> sentado: columna enrollada vértebra a vértebra y apoyo de codos."""
    t = np.arange(F) / (F - 1); s = a.toma(np.zeros(F, int)); La, Lb = a.local(), b.local(); L = np.zeros_like(s.R); orden = {"pelvis": 0, "spine_01": .06, "spine_02": .12, "spine_03": .18, "neck_01": .24, "head": .28}
    for n in HUESOS: r = orden.get(n, 0. if n.split("_")[0] in ("thigh", "calf", "foot", "ball") else .12); w = suave((t - r * .8) / (1 - .28 * .8)); L[:, IH[n]] = inter(np.broadcast_to(La[0, IH[n]], (F, 3, 3)), np.broadcast_to(Lb[0, IH[n]], (F, 3, 3)), w)
    s.de_local(L); w = suave(t); s.pel = a.pel * (1 - w[:, None]) + b.pel * w[:, None]
    # manos apoyadas en el colchón a media maniobra
    for l, g in (("l", 1), ("r", -1)): k = np.sin(np.pi * np.clip(t / .62 if baja else (t - .38) / .62, 0, 1)) ** .8; wf = (w if baja else 1 - w)[:, None]; mano(s, l, np.array([g * .30, .24, .070]) * s.S, np.array([g * .5, .8, -.1]) * (1 - wf) + np.array([g * .5, -.85, 0]) * wf, np.array([0, 0, -1.]), np.array([g * .5, .85, .1]), k * .9)
    z = np.min([s.cab(n)[:, 2] for n in ("foot_l", "foot_r")], 0); return s
@clip("apoyado_pared", V, "Descansa apoyado de espaldas en una pared", True, util="ninguno")
def _(t):
    F = 180; s = quieto_c(t, 180); S = s.S; b = {l: bola0(s, l) for l in LADOS}; s.pel += np.array([0, .09, -.045]) * S; s.gira("pelvis", giro([1., 0, 0], G(-3) * np.ones(F))); tronco(s, -5.); pies(s, {"l": (b["l"][0] + P(0, .20 * S, 0), 0, b["l"][1] + 4), "r": (P(-.10 * S, -.035 * S, .20 * S), 52., -4.)}, k=.3); mira(s, 3, 12 * ruido(F, 71, 3))
    for l, g in (("l", 1), ("r", -1)): mano(s, l, s.cab("pelvis") + ap(s.R[:, 1], np.array([g * .175, -.030, -.03]) * S), ap(s.R[:, 1], u3(np.array([-g * .35, -.45, -.85]))), ap(s.R[:, 1], np.array([-g * .85, .35, 0])), ap(s.R[:, 1], np.array([g * .55, .85, 0]))); dedos(s, l, (24, 30), (28, 34), (8, 10))
    s.meta["pared_atras"] = round(.255 * S, 3); return s


# ---------- social en pareja ----------
@clip("estrechar_mano", S_, "Da la mano a quien tiene delante (separación entre orígenes: 1,00 m)", separacion=1.0)
def _(t):
    F = 84; s = quieto(t, F); w = w01(F, (0, 0), (.15, 0), (.7, 1), (1.85, 1), (2.45, 0), (2.8, 0)); T = np.arange(F) / FPS; k = np.clip(np.minimum((T - .72) / .15, (1.75 - T) / .25), 0, 1); z = .028 * np.sin(2 * np.pi * (T - .72) / .38) * k; b = {l: bola0(s, l) for l in LADOS}; tronco(s, 8 * w); dobla(s, "spine_02", 9 * w, (0, 0, 1.)); mira(s, 4 * w + 3 * np.sin(2 * np.pi * T / .9) * k * .5, -6 * w); alto = 1.0 if cuerpo(t)["alt"] > 1.45 else .86
    c = P(0, .50, alto) + np.c_[0 * z, 0 * z, z]; f = dirm(.10, 1, .02); n = dirm(1, -.10, 0); mano(s, "r", c - f * .070 * s.S - n * .014, f, n, dirm(-.55, -.25, -.8), w, arco=[-.03, -.02, .02]); dedos(s, "r", (22, 26), (30, 36), (8, 10), w); s.meta["encuentro"] = [0, alto, .5]; return s
@clip("abrazar", S_, "Abraza a quien tiene delante (separación entre orígenes: 0,42 m)", separacion=.42)
def _(t):
    F = 105; s = quieto(t, F); w = w01(F, (0, 0), (.15, 0), (.95, 1), (2.35, 1), (3.1, 0), (3.5, 0)); T = np.arange(F) / FPS; S = s.S; pal = .020 * np.sin(2 * np.pi * (T - 1.1) / .42) * np.clip(np.minimum((T - 1.1) / .1, (2.0 - T) / .1), 0, 1); tronco(s, 14 * w); s.pel[:, 1] -= .03 * S * w; [pierna(s, l, np.tile(s.cab(f"foot_{l}")[0], (F, 1)), s.R[:, IH[f"foot_{l}"]].copy()) for l in LADOS]; s.gira("spine_02", giro([0, 1., 0], G(-4) * w)); mira(s, 6 * w, 20 * w, 7 * w)
    mano(s, "r", P(.07, .45 * S ** .6, 1.33 * S), dirm(.93, -.15, .25), dirm(.05, -.85, -.40), dirm(-.85, .15, .25), w, arco=[-.16, -.06, 0]); mano(s, "l", P(-.03, .465 * S ** .6, 1.13 * S) + np.c_[0 * pal, pal, 0 * pal], dirm(-.95, -.15, .12), dirm(-.05, -1, 0), dirm(.8, .1, -.6), w, arco=[.16, -.06, 0]); [dedos(s, l, (12, 16), (14, 18), (6, 8), w) for l in LADOS]; return s
@clip("saludo_dos_besos", S_, "Saluda con dos besos (separación entre orígenes: 0,56 m)", separacion=.56)
def _(t):
    F = 90; s = quieto(t, F); T = np.arange(F) / FPS; w = w01(F, (0, 0), (.15, 0), (.7, 1), (1.95, 1), (2.6, 0), (3, 0)); g = curva(F, [(0, 0), (.4, 0), (.85, 1), (1.15, 1), (1.6, -1), (1.9, -1), (2.4, 0), (3, 0)], 1.6); tronco(s, 13 * w); s.gira("spine_01", giro([0, 1., 0], G(10) * g * w)); mira(s, 9 * w, 11 * g, -3 * g); mano(s, "r", P(-.17 * s.S, .40, 1.28 * s.S), dirm(.25, .8, .5), dirm(.75, .25, -.45), dirm(-.75, 0, -.6), w * .95); mano(s, "l", P(.18 * s.S, .36, 1.12 * s.S), dirm(-.15, .95, .2), dirm(-.8, .1, -.5), dirm(.75, 0, -.6), w * .7); [dedos(s, l, (18, 22), (22, 26), (6, 8), w) for l in LADOS]; return s
@clip("senalar", S_, "Señala una dirección al frente y a su derecha")
def _(t): F = 75; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.65, 1), (1.6, 1), (2.2, 0), (2.5, 0)); dobla(s, "spine_02", -12 * w, (0, 0, 1.)); mira(s, 0, -20 * w); d = dirm(-.48, 1, .10); mano(s, "r", s.cab("upperarm_r") + d * .50 * s.S, d, dirm(.5, .2, -.85), dirm(-.6, -.2, -.8), w); dedos(s, "r", (2, 2), (58, 62), (18, 24), w); return s
@clip("andar_conversando", S_, "Anda junto a alguien (a su izquierda) y le habla", True)
def _(t):
    s = anda(t, "07_04", cabeza=0); q = s.toma(np.tile(np.arange(s.F), 3)); q.vel, q.d = s.vel, s.d * 3; F = q.F; g = w01(F, (0, 0), (.4, 0), (1.0, 1), (2.7, 1), (3.4, 0), (4.2, 0)); cabeza_neutra(q, .5, -1); dobla(q, "spine_03", 5 * g, (0, 0, 1.)); mira(q, 0, 34 * g + 3); r = ruido(F, 81, 6); mano(q, "l", pecho(q, .20, .27, -.02) + np.c_[.03 * r, .0 * r, .035 * np.roll(r, 7)], dirp(q, -.15, .85, .4), dirp(q, -.45, -.15, .75), dirp(q, .75, -.2, -.65), g * .8, arco=[.03, 0, 0]); dedos(q, "l", (12, 14), (14, 18), (2, 4), g); return q
@clip("andar_escuchando", S_, "Anda junto a alguien (a su derecha) y le escucha", True)
def _(t): s = anda(t, "07_04", cabeza=0); q = s.toma(np.tile(np.arange(s.F), 3)); q.vel, q.d = s.vel, s.d * 3; F = q.F; g = w01(F, (0, 0), (.5, .1), (1.1, 1), (2.2, 1), (2.9, .15), (4.2, 0)); cabeza_neutra(q, .5, -2); e = np.exp(-((np.arange(F) - 50) / 7.) ** 2) * np.sin(2 * np.pi * np.arange(F) / 12); mira(q, -6 * np.abs(e), -32 * g - 2); return q
@clip("andar_del_brazo", S_, "Anda cogido del brazo de quien va a su izquierda (separación lateral: 0,46 m)", True, separacion_lateral=.46)
def _(t): s = anda(t, "07_04", cabeza=0, zancada=1.10 * s_(t), dur=1.4); cabeza_neutra(s, .5, -1); brazos_k(s, .7); mano(s, "l", pecho(s, .20, .245, -.02), dirp(s, -.35, .85, .15), dirp(s, -.2, 0, -.95), dirp(s, .75, -.1, -.7)); dedos(s, "l", (24, 28), (28, 34), (8, 10)); return s
@clip("andar_del_brazo_b", S_, "Pareja del anterior: pasa la mano por el brazo de quien va a su derecha", True, separacion_lateral=.46)
def _(t): s = anda(t, "07_04", cabeza=0, zancada=1.10 * s_(t), dur=1.4); cabeza_neutra(s, .5, -1); brazos_k(s, .7); mira(s, 0, -5); mano(s, "r", pecho(s, -.235, .235, .015), dirp(s, -.45, .86, .05), dirp(s, -.1, 0, -1), dirp(s, -.75, -.1, -.65)); dedos(s, "r", (30, 34), (34, 38), (8, 10)); return s


# ---------- vida religiosa ----------
def juntas(s, z=.10, y=.235, w=1.):
    """Manos juntas, palma con palma, ante el pecho."""
    for l, g in (("l", 1), ("r", -1)): f = dirp(s, -g * .05, .42, .90); n = dirp(s, -g, 0, 0); mano(s, l, pecho(s, 0, y, z) - f * .085 * s.S - n * .012 * s.S, f, n, dirp(s, g * .8, -.05, -.6), w); dedos(s, l, (0, 2), (2, 4), (0, 0), w)
    return s
def cogidas(s, p=None, w=1., z=-.215, y=.185):
    """Manos cogidas delante, abajo: la derecha sobre la izquierda."""
    p = pecho(s, 0, y, z) if p is None else p; mano(s, "l", p + dirp(s, .75, -.1, .35) * .075 * s.S, dirp(s, -.85, .15, -.50), dirp(s, .1, -1, -.1), dirp(s, .8, -.35, -.4), w); mano(s, "r", p + (dirp(s, -.75, -.05, .35) * .070 + dirp(s, 0, 1, 0) * .032) * s.S, dirp(s, .85, .05, -.50), dirp(s, -.05, -1, -.1), dirp(s, -.8, -.35, -.4), w); dedos(s, "l", (18, 22), (22, 26), (6, 8), w); dedos(s, "r", (24, 28), (28, 34), (8, 10), w); return s
@clip("rezar_de_pie", R_, "Reza de pie con las manos juntas", True)
def _(t): F = 180; s = quieto_c(t, 180); tronco(s, 4); mira(s, -17 + 2 * ruido(F, 91, 3)); return juntas(s)
@clip("rezar_sentado", R_, "Reza sentado, inclinado y con las manos juntas", True, asiento=ASIENTO)
def _(t): F = 180; s = base_sentado(t, F, tr=15. + 1.0 * onda(F, 1)); mira(s, -20 + 2 * ruido(F, 92, 3)); return juntas(s, z=.07, y=.27)
@clip("misa_de_pie", R_, "Asiste a misa de pie, manos cogidas delante", True)
def _(t): F = 210; s = quieto_c(t, 210); mira(s, -3 + 2 * ruido(F, 93, 3), 4 * ruido(F, 94, 3)); return cogidas(s)
@clip("misa_sentado", R_, "Escucha la homilía sentado", True, asiento=ASIENTO)
def _(t): F = 210; s = base_sentado(t, F); mira(s, 2 + 2 * ruido(F, 95, 3), 5 * ruido(F, 96, 3)); return cogidas(s, (s.cab("thigh_l") + s.cab("thigh_r")) / 2 + np.array([0, -.19, .105]) * s.S)
@clip("inclinacion", R_, "Inclinación de respeto")
def _(t): F = 72; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.95, 1), (1.3, 1), (2.2, 0), (2.4, 0)); tronco(s, 30 * w, (.45, .3, .25)); s.pel[:, 1] += .035 * s.S * w; b = {l: bola0(s, l) for l in LADOS}; pies(s, {l: (b[l][0], 0, b[l][1]) for l in LADOS}); mira(s, -8 * w); aparta(s, w, 7., 26.); return s
@clip("golpe_pecho", R_, "Yo confieso: se golpea el pecho tres veces")
def _(t): F = 90; s = quieto(t, F); T = np.arange(F) / FPS; w = w01(F, (0, 0), (.1, 0), (.7, 1), (2.4, 1), (3, 0)); mira(s, -16 * w); q = .085 * (.5 - .5 * np.cos(2 * np.pi * np.clip((T - .75) / 1.5, 0, 1) * 3)); mano(s, "r", pecho(s, -.005, .20 + q, .10) + dirp(s, -.9, -.05, -.35) * .06 * s.S, dirp(s, .92, .05, .35), dirp(s, 0, -1, .05), dirp(s, -.7, -.1, -.75), w); dedos(s, "r", (46, 54), (52, 60), (20, 24), w); return s


def cruz_grande(s, t0, w):
    """Frente, pecho, hombro izquierdo, hombro derecho y beso en el pulgar. Devuelve puntos por fotograma."""
    F = s.F; f = cara(s, 0, .150, .080); pe = pecho(s, 0, .215, .00); hi = pecho(s, .150, .175, .195); hd = pecho(s, -.150, .175, .195); bo = cara(s, 0, .150, -.055); T = np.arange(F) / FPS - t0; K = [(0, f), (.18, f), (.62, pe), (.76, pe), (1.14, hi), (1.28, hi), (1.66, hd), (1.80, hd), (2.20, bo), (2.45, bo)]; p = f.copy()
    for (a, x), (b, y) in zip(K[:-1], K[1:]): u = suave((T - a) / (b - a))[:, None]; p = np.where((T >= a)[:, None], x * (1 - u) + y * u + (dirp(s, 0, 1, 0) * .035 * s.S) * (4 * u * (1 - u)) * (0 if x is y else 1), p)
    return p, K[-1][0]
def santigua(s, t0, w):
    p, _ = cruz_grande(s, t0, w); T = np.arange(s.F) / FPS - t0; ch = suave((T - .3) / .4)[:, None] * (1 - suave((T - 1.85) / .35))[:, None]; f = u3(dirp(s, .62, -.10, .78) * (1 - ch) + dirp(s, .93, -.28, .22) * ch); n = u3(dirp(s, .15, -1, .1) * (1 - ch) + dirp(s, .15, -1, 0) * ch); mano(s, "r", p - f * .165 * s.S - n * .012 * s.S, f, n, dirp(s, -.75, .1, -.65), w); dedos(s, "r", (8, 12), (16, 24), (16, 22), w); return s
@clip("santiguarse", R_, "Señal de la cruz: frente, pecho, hombro izquierdo, hombro derecho y beso")
def _(t): F = 114; s = quieto(t, F); w = w01(F, (0, 0), (.08, 0), (.62, 1), (3.05, 1), (3.65, 0), (3.8, 0)); mira(s, -11 * w); mano(s, "l", pecho(s, .02, .185, -.17), dirp(s, -.93, .05, -.05), dirp(s, 0, -1, 0), dirp(s, .8, -.3, -.45), w * .95); return santigua(s, .62, w)
@clip("persignarse", R_, "Tres cruces con el pulgar en frente, labios y pecho, y después se santigua")
def _(t):
    F = 192; s = quieto(t, F); w = w01(F, (0, 0), (.08, 0), (.62, 1), (5.65, 1), (6.25, 0), (6.4, 0)); mira(s, -11 * w); mano(s, "l", pecho(s, .02, .185, -.17), dirp(s, -.93, .05, -.05), dirp(s, 0, -1, 0), dirp(s, .8, -.3, -.45), w * .95); T = np.arange(F) / FPS; q = santigua_puntos = cruz_grande(s, 3.2, w)[0]; p = q.copy(); R = .022 * s.S
    sit = [cara(s, 0, .150, .070), cara(s, 0, .155, -.052), pecho(s, 0, .205, .115)]
    for i, c in enumerate(sit):
        a = .62 + i * .84; u = (T - a) / .62; v = np.interp(u, [0, .22, .5, .62, .84, 1], [1, .2, -1, 0, 0, 0]); h = np.interp(u, [0, .22, .5, .62, .84, 1], [0, 0, 0, .15, 1, -1]); v, h = gaussian_filter1d(v, 1.1), gaussian_filter1d(h, 1.1); x = c + dirp(s, 0, 0, 1) * (v * R)[:, None] + dirp(s, 1, 0, 0) * (-h * R)[:, None]; k = suave((T - (a - .20)) / .22)[:, None] if i else np.ones((F, 1)); p = np.where((T >= a - .20)[:, None], p * 0 + (prev * (1 - k) + x * k if i else x), p) if i else x; prev = x
    k = suave((T - 3.0) / .24)[:, None]; p = p * (1 - k) + q * k; Tg = T - 3.2; ch = suave((Tg - .3) / .4)[:, None] * (1 - suave((Tg - 1.85) / .35))[:, None]; f = u3(dirp(s, .62, -.10, .78) * (1 - ch) + dirp(s, .93, -.28, .22) * ch); n = u3(dirp(s, .15, -1, .1)); mano(s, "r", p - f * (.105 + .06 * k) * s.S - n * .03 * s.S * (1 - k) - n * .012 * s.S * k, f, n, dirp(s, -.75, .1, -.65), w); dedos(s, "r", (30 - 22 * k[:, 0], 40 - 28 * k[:, 0]), (36 - 20 * k[:, 0], 44 - 20 * k[:, 0]), (2 + 14 * k[:, 0], 2 + 20 * k[:, 0]), w); return s
@clip("comulgar", R_, "Recibe la comunión en la mano y comulga")
def _(t):
    F = 120; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.8, 1), (3.3, 1), (3.9, 0), (4, 0)); b = w01(F, (0, 0), (1.75, 0), (2.35, 1), (2.75, 1), (3.3, 0), (4, 0)); mira(s, -14 * w + 8 * b); c = pecho(s, 0, .30, .06); mano(s, "r", c - dirp(s, .55, .80, .1) * .075 * s.S + dirp(s, 0, 0, -1) * .028 * s.S * (1 - b[:, None]), dirp(s, .55, .80, .1), dirp(s, .55, -.15, .85), dirp(s, -.75, -.1, -.65), w * (1 - b)); f = u3(dirp(s, -.55, .80, .1) * (1 - b[:, None]) + dirp(s, -.55, -.25, .75) * b[:, None]); mano(s, "l", c - dirp(s, -.55, .80, .1) * .075 * s.S, dirp(s, -.55, .80, .1), dirp(s, -.45, -.15, .85), dirp(s, .75, -.1, -.65), w); [dedos(s, l, (8, 10), (10, 12), (4, 4), w) for l in LADOS]
    bo = cara(s, -.005, .150, -.040); g = dirp(s, .60, -.35, .70); mano(s, "r", bo - g * .165 * s.S, g, dirp(s, .3, -.85, -.1), dirp(s, -.75, .1, -.65), b * w); dedos(s, "r", (26, 30), (34, 40), (18, 22), b * w); return s


# ---------- de rodillas ----------
def alt_rod(s): return .060 * s.S
def aparta(s, w, g=9., ade=0.):
    """Separa los brazos caídos para que las manos no entren en los muslos al flexionar la cadera."""
    w = np.broadcast_to(np.asarray(w, float), (s.F,))
    for l, k in (("l", 1), ("r", -1)): s.gira(f"upperarm_{l}", giro(fre(s) * -1, -G(k * g) * w)); s.gira(f"upperarm_{l}", giro(lat(s), -G(ade) * w))
    return s
def medio(s, dos, w, ky=-.02):
    """Pelvis y pies con la rodilla derecha en el suelo (dos=0) o las dos (dos=1); w: 0 de pie."""
    F = s.F; S = s.S; L1, L2 = np.linalg.norm(s.o[IH["calf_l"]]), np.linalg.norm(s.o[IH["foot_l"]]); h = s.h; hipz = alt_rod(s) + L1 * .988; dz = h[IH["pelvis"]][2] - h[IH["thigh_l"]][2]; b = {l: bola0(s, l) for l in LADOS}; w, dos = np.broadcast_to(w, (F,)), np.broadcast_to(dos, (F,)); p0 = s.pel.copy(); wy, wz = w, w; fin = np.array([0, ky + .012 * S, hipz + dz]); s.pel = p0 * (1 - w[:, None]) + (fin + (p0 - p0.mean(0)) * .3) * w[:, None]
    v = puntos_pie(s, "l")[1]; pt = 62.; at = -giro([1., 0, 0], G(pt)) @ v; yb = lambda: ky + np.sqrt(L2 ** 2 - (at[2] + .010 - alt_rod(s)) ** 2) - at[1]; return b, np.array([0, yb(), .010]), pt
def tray(b, fin, T, a, d, h=.05, pit=(0, 62.), g=None):
    u = np.clip((T - a) / d, 0, 1); q = suave(u); x = b[0] * (1 - q[:, None]) + fin * q[:, None]; x[:, 2] += h * np.sin(np.pi * u); return x, pit[0] * (1 - q) + pit[1] * q, b[1] * (1 - q) + (0 if g is None else g) * q
def arrodilla(t, F=84):
    s = quieto(t, F); S = s.S; T = np.arange(F) / FPS; w = suave((T - .30) / 1.15); w = .3 * np.clip((T - .30) / 1.15, 0, 1) + .7 * w; b, fk, pt = medio(s, 0, w); g = {"l": 1, "r": -1}; fr = fk + [g["r"] * .085 * S, 0, 0]; fl = fk + [g["l"] * .085 * S, 0, 0]; av = b["l"][0] + [0, -.27 * S, 0]
    x1, p1, y1 = tray(b["l"], av, T, .10, .50, .05, (0, 0), 4); u = np.clip((T - 1.45) / .75, 0, 1); q = suave(u); xl = x1 * (1 - q[:, None]) + fl * q[:, None]; xl[:, 2] += .035 * np.sin(np.pi * u); pl = p1 * (1 - q) + pt * q + 12 * np.sin(np.pi * u); xr, pr, yr = tray(b["r"], fr, T, .32, .75, .035, (0, pt), -3)
    tronco(s, 13 * np.sin(np.pi * np.clip((T - .1) / 1.9, 0, 1)) + 2 * w); mira(s, -7 * np.sin(np.pi * np.clip(T / 2.2, 0, 1))); s.gira("spine_01", giro([0, 1., 0], -G(3) * np.sin(np.pi * np.clip((T - .3) / 1.6, 0, 1))))
    po = np.array([0, -1., -.55]); bl = np.clip((T - 1.45) / .75, 0, 1)[:, None]; pol = {"l": u3(np.array([.04, -1., .25]) * (1 - bl) + po * bl), "r": u3(np.array([0, -1., .2]) * (1 - w[:, None]) + po * w[:, None])}; pies(s, {"l": (xl, pl, y1), "r": (xr, pr, yr)}, polo=pol); k = w01(F, (0, 0), (.45, 0), (1.15, 1), (1.75, 1), (2.35, 0), (2.8, 0)); H, K = s.cab("thigh_l"), s.cab("calf_l"); e = u3(K - H); aparta(s, np.clip(k * 1.4, 0, 1) + .35 * w * (1 - k), 9.); mano(s, "l", K - e * .10 * S + np.array([.03, .0, .105]) * S, e * .75 + np.array([-.35, -.1, -.35]), np.array([-.1, .1, -1.]), np.array([.85, .45, .1]), k); dedos(s, "l", (16, 20), (18, 22), (6, 8), k); return s
@clip("arrodillarse", R_, "Se arrodilla: adelanta el pie izquierdo, apoya la rodilla derecha y después la izquierda")
def _(t): return arrodilla(t)
def al_reves(q, F):
    u = np.linspace(q.F - 1, 0, F); i = np.clip(np.floor(u).astype(int), 0, q.F - 2); f = u - i; s = q.toma(i); s.R = inter(s.R, q.R[i + 1], f[:, None]); s.pel = s.pel + (q.pel[i + 1] - s.pel) * f[:, None]; return s
@clip("levantarse_de_rodillas", R_, "Se levanta: pie izquierdo delante, empuja y junta los pies")
def _(t): s = al_reves(haz("arrodillarse", t), 80); T = np.arange(80) / FPS; tronco(s, 11 * np.sin(np.pi * np.clip((T - .5) / 1.5, 0, 1))); return s
def base_rodillas(t, F):
    s = quieto_c(t, F); s.R = inter(np.broadcast_to(orto(s.R.mean(0)), s.R.shape), s.R, .5); b, fk, pt = medio(s, 1, 1.); po = np.array([0, -1., -.55]); pies(s, {l: (fk + [(1 if l == "l" else -1) * .085 * s.S, 0, 0], pt, 0.) for l in LADOS}, polo=po); tronco(s, 2.); return s
@clip("de_rodillas_rezando", R_, "De rodillas, manos juntas", True)
def _(t): F = 180; s = base_rodillas(t, F); tronco(s, 3 + .8 * onda(F, 1)); mira(s, -16 + 2 * ruido(F, 97, 3)); return juntas(s, z=.08)
@clip("de_rodillas", R_, "De rodillas, brazos caídos (enlace con arrodillarse)", True)
def _(t): return base_rodillas(t, 150)
@clip("genuflexion", R_, "Genuflexión: baja la rodilla derecha hasta el suelo y se levanta")
def _(t):
    q = arrodilla(t, 84); F1 = 43; q = q.toma(np.arange(0, F1 + 1)); n = 88; T = np.linspace(0, 1, n); u = np.where(T < .5, suave(T / .47) , 1 - suave((T - .53) / .47)) * F1; u = .25 * np.where(T < .5, np.clip(T / .47, 0, 1), 1 - np.clip((T - .53) / .47, 0, 1)) * F1 + .75 * u; i = np.clip(np.floor(u).astype(int), 0, F1 - 1); f = u - i; s = q.toma(i); s.R = inter(s.R, q.R[i + 1], f[:, None]); s.pel = s.pel + (q.pel[i + 1] - s.pel) * f[:, None]; w = np.clip(u / F1, 0, 1); mira(s, -8 * w); return s


# ---------- procesión ----------
CIC, V_CIRIO, V_TRONO = 1.6, .525, .325          # cadencia y velocidad ya medidas en vídeo por el equipo de túnicas
def paso_lento(t, v, F=48, tr=0.):
    s = anda(t, "07_04", cabeza=0, zancada=v * CIC * s_(t), dur=CIC); brazos_k(s, .55); cabeza_neutra(s, .45, -3)
    if tr: tronco(s, tr)
    return s
def parado(t, F=150): s = quieto_c(t, F); cabeza_neutra(s, .3, -3); return s
def cirio(s, lado):
    """lado +1: el centro de la calle queda a su izquierda. El cirio se inclina hacia dentro y hacia delante (documentado en las túnicas)."""
    e = u3(np.array([lado * .60, -.36, .70])); g = pecho(s, lado * .035, .335, -.02); a, b = ("l", "r") if lado > 0 else ("r", "l"); agarra(s, a, g + e * .10 * s.S, e, dirp(s, -lado * .9, .35, -.1), dirp(s, lado * .8, -.15, -.8), .022); agarra(s, b, g - e * .115 * s.S, e, dirp(s, lado * .8, .75, .1), dirp(s, -lado * .8, -.35, -.7), .022); return pon_objeto(s, g, e)
def asta(s, x=0., y=.335, z=-.02, e=(0, 0, 1.), sep=(.15, .19), radio=.022):
    """Cruz, farol o estandarte: asta sujeta con las dos manos, la derecha arriba."""
    e = u3(np.array(e, float)); g = pecho(s, x, y, z); agarra(s, "r", g + e * sep[0] * s.S, e, dirp(s, .85, .45, 0), dirp(s, -.8, -.2, -.75), radio); agarra(s, "l", g - e * sep[1] * s.S, e, dirp(s, -.85, .45, 0), dirp(s, .8, -.2, -.75), radio); return pon_objeto(s, g, e)
def varal(s, lado, h=None, fijo=False):
    """Varal sobre el hombro `lado` (+1 izquierdo); esa mano lo sujeta por delante y la otra va caída."""
    a = "l" if lado > 0 else "r"; S = s.S; A = s.cab(f"upperarm_{a}"); c = np.c_[A[:, 0] - lado * .045 * S, A[:, 1], A[:, 2] + .098 * S]; m = c.mean(0) * [1, 0, 1]; c = np.c_[np.full(s.F, m[0]), A[:, 1], np.full(s.F, m[2]) if h is None else np.broadcast_to(h, (s.F,))]; s.gira("neck_01", giro([0, 1., 0], -G(lado * 6) * np.ones(s.F))); agarra(s, a, c + np.array([0, -.255, 0]) * S, [0, 1., 0], dirm(-lado * .30, .10, 1), dirm(lado * .55, .25, -.8), .045, k=.080, cierre=(40, 46), pul=(10, 14)); pon_objeto(s, c, [0, 0, 1.], np.tile(np.eye(3), (s.F, 1, 1))); s.meta["varal_alto"] = round(float(c[:, 2].mean()), 3); s.meta["varal_lateral"] = round(float(m[0]), 3); return s
for _l, _n, _g in (("izq", "izquierda", 1), ("der", "derecha", -1)):
    clip(f"cirio_{_l}_andar", R_, f"Procesión con cirio; el centro de la calle queda a su {_n}", True, util="cirio")(lambda t, g=_g: cirio(paso_lento(t, V_CIRIO), g))
    clip(f"cirio_{_l}_parado", R_, f"Parado con cirio; el centro de la calle queda a su {_n}", True, util="cirio")(lambda t, g=_g: cirio(parado(t), g))
    clip(f"trono_{_l}_andar", R_, f"Portador con el varal en el hombro {'izquierdo' if _g > 0 else 'derecho'}, paso corto y acompasado", True, util="varal")(lambda t, g=_g: varal(paso_lento(t, V_TRONO, tr=2.), g))
    clip(f"trono_{_l}_parado", R_, f"Portador parado, varal en el hombro {'izquierdo' if _g > 0 else 'derecho'}", True, util="varal")(lambda t, g=_g: varal(parado(t), g))
for _n, _u, _d, _k in (("cruz", "cruz", "Cruz procesional", dict(sep=(.15, .19))), ("farol", "farol", "Farol de asta", dict(x=-.02, sep=(.13, .19))), ("estandarte", "estandarte", "Estandarte, algo echado hacia delante", dict(e=(0, -.13, 1.), z=-.05, sep=(.17, .19)))):
    clip(f"{_n}_andar", R_, _d + ", andando", True, util=_u)(lambda t, k=_k: asta(paso_lento(t, V_CIRIO), **k))
    clip(f"{_n}_parado", R_, _d + ", parado", True, util=_u)(lambda t, k=_k: asta(parado(t), **k))


def flexion(s, w, k=.20):
    """Baja la cadera doblando las rodillas, con el tronco derecho."""
    b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[0 * w, .05 * s.S * w, -k * s.S * w]; pies(s, {l: (b[l][0], 0, b[l][1]) for l in LADOS}, k=.5); return s
def levanta(t, g, sube):
    F = 75; s = quieto(t, F); cabeza_neutra(s, .3, -3); T = np.arange(F) / FPS; k = suave((T - .85) / .95) if sube else 1 - suave((T - .55) / 1.15); w = 1 - k; H = haz("trono_izq_parado" if g > 0 else "trono_der_parado", t).meta["varal_alto"]; flexion(s, w, .17); tronco(s, 7 * w + (3 * np.exp(-((T - 1.05) / .22) ** 2) if sube else 0)); mira(s, 3 * w); s = varal(s, g, h=H - .17 * s.S * w); s.meta["varal_recorrido"] = round(.17 * s.S, 3); s.meta["varal_curva"] = [round(float(x), 3) for x in k]; return s
clip("trono_izq_levantar", R_, "Levantada a la vez: desde flexión, varal en el hombro izquierdo", util="varal")(lambda t: levanta(t, 1, True)); clip("trono_der_levantar", R_, "Levantada a la vez: varal en el hombro derecho", util="varal")(lambda t: levanta(t, -1, True))
clip("trono_izq_bajar", R_, "Bajada a la vez, varal en el hombro izquierdo", util="varal")(lambda t: levanta(t, 1, False)); clip("trono_der_bajar", R_, "Bajada a la vez, varal en el hombro derecho", util="varal")(lambda t: levanta(t, -1, False))


def arranque_lento(t, ciclo, ini, fun, arranca, v):
    """Salida o parada del cortejo: del parado al paso lento en un ciclo, todos en la misma fase."""
    c = haz(ciclo, t); F = c.F * 2; m = c.toma(np.arange(F) % c.F); T = np.arange(F) / F; w = suave(T * 1.15) if arranca else 1 - suave(T * 1.15 - .15); q = quieto(t, F); cabeza_neutra(q, .3, -3); X = {}
    vel = v * s_(t) * w; ad = np.cumsum(vel) / FPS; ad -= ad[0]; b = {l: bola0(q, l) for l in LADOS}
    # los pies siguen la fase del ciclo con zancada proporcional a la velocidad
    s = q.copia(); L = q.local(); M = m.local(); s.de_local(inter(L, M, w[:, None])); s.pel = q.pel * (1 - w[:, None]) + m.pel * w[:, None]; X = {}
    for l in LADOS: a = q.cab(f"foot_{l}") * (1 - w[:, None]) + m.cab(f"foot_{l}") * w[:, None]; X[l] = a
    s.pel[:, 1] -= ad
    for l in LADOS: X[l][:, 1] -= ad; pierna(s, l, X[l], s.R[:, IH[f"foot_{l}"]].copy(), .3)
    suelo_c = {l: np.array([m.contacto[l][0][np.arange(F) % c.F], m.contacto[l][1][np.arange(F) % c.F]]) for l in LADOS}
    lento = w < .10; suelo_c = {l: suelo_c[l] | lento for l in LADOS}; apoya(s, C=suelo_c); bolas(s); fun(s); s.root = np.c_[0 * ad, -ad, 0 * ad]; s.meta["enlaza"] = dict(clip=ciclo, fase=0.0); return s
clip("cirio_izq_salida", R_, "Arranca el cortejo: de parado a paso lento, con cirio", util="cirio", raiz=True)(lambda t: arranque_lento(t, "cirio_izq_andar", "cirio_izq_parado", lambda s: cirio(s, 1), True, V_CIRIO)); clip("cirio_der_salida", R_, "Arranca el cortejo, con cirio al otro lado", util="cirio", raiz=True)(lambda t: arranque_lento(t, "cirio_der_andar", "cirio_der_parado", lambda s: cirio(s, -1), True, V_CIRIO))
clip("cirio_izq_llegada", R_, "Se detiene el cortejo, con cirio", util="cirio", raiz=True)(lambda t: arranque_lento(t, "cirio_izq_andar", "", lambda s: cirio(s, 1), False, V_CIRIO)); clip("cirio_der_llegada", R_, "Se detiene el cortejo, con cirio al otro lado", util="cirio", raiz=True)(lambda t: arranque_lento(t, "cirio_der_andar", "", lambda s: cirio(s, -1), False, V_CIRIO))
clip("trono_izq_salida", R_, "Los portadores rompen a andar a la vez, hombro izquierdo", util="varal", raiz=True)(lambda t: arranque_lento(t, "trono_izq_andar", "", lambda s: varal(s, 1), True, V_TRONO)); clip("trono_der_salida", R_, "Los portadores rompen a andar a la vez, hombro derecho", util="varal", raiz=True)(lambda t: arranque_lento(t, "trono_der_andar", "", lambda s: varal(s, -1), True, V_TRONO))
clip("trono_izq_llegada", R_, "Los portadores se detienen a la vez, hombro izquierdo", util="varal", raiz=True)(lambda t: arranque_lento(t, "trono_izq_andar", "", lambda s: varal(s, 1), False, V_TRONO)); clip("trono_der_llegada", R_, "Los portadores se detienen a la vez, hombro derecho", util="varal", raiz=True)(lambda t: arranque_lento(t, "trono_der_andar", "", lambda s: varal(s, -1), False, V_TRONO))


# ---------- música ----------
def golpe(F, n, fase, dur=.34):
    """Curva de golpe: 0 en alto, 1 en el parche. n golpes por ciclo."""
    u = (np.arange(F) / F * n - fase) % 1; return np.where(u < dur * .35, 1 - suave(u / (dur * .35)) , np.where(u > 1 - dur, suave((u - 1 + dur) / dur) ** 1.6, 0))
def baqueta(s, l, punta, e, k=.080):
    """La baqueta cruza la palma a 65° del eje del pulgar: índice y pulgar la guían, la palma mira abajo."""
    g = 1 if l == "l" else -1; p = punta - e * .31; dentro_ = dirp(s, -g, 0, 0); q = u3(dentro_ - e * (dentro_ * e).sum(1, keepdims=True)); eh = u3(e * np.cos(G(65)) + q * np.sin(G(65))); f = u3(e * np.sin(G(65)) - q * np.cos(G(65))); agarra(s, l, p, eh, f, dirp(s, g * .55, -.45, -.85), .008, k=k, cierre=(56, 62)); return s
def tambor(s, n=2):
    F = s.F; S = s.S; R = s.R[:, IH["pelvis"]]; c = s.cab("pelvis") + ap(R, np.array([.04, -.385, -.02]) * S); ej = ap(R, u3(np.array([-.10, .22, 1.]))); up = ej; mira(s, -7)
    for l, g, f in (("l", 1, .5), ("r", -1, 0.)): b = golpe(F, n, f); al = (1 - b) * .15 * S; pt = c + up * (.118 + 0 * al)[:, None] + ap(R, np.array([g * .050, .02, 0])) + up * al[:, None]; e = u3(ap(R, np.array([-g * .60, -.66, 0])) + up * (-.34 + .62 * (1 - b))[:, None]); baqueta(s, l, pt, e)
    pon_objeto(s, c, R=entre(np.array([0, 0, 1.]), ej)); return s
def bombo(s):
    F = s.F; S = s.S; c = pecho(s, 0, .40, -.17); lt = dirp(s, 1, 0, 0); mira(s, 4); tronco(s, -4)
    for l, g, f in (("r", -1, 0.), ("l", 1, .5)): b = golpe(F, 1, f, .30); sep = (.165 + (1 - b) * .15) * 1.; pt = c + lt * (g * sep)[:, None] * 1. + dirp(s, 0, -.10, .95) * .10; e = u3(lt * (-g * (.30 + .55 * b))[:, None] + dirp(s, 0, .75, .0) + dirp(s, 0, 0, .35) * (1 - b)[:, None]); p = pt - e * .26; agarra(s, l, p, e, u3(dirp(s, -g * .35, .9, 0)), dirp(s, g * .85, -.25, -.5), .010, cierre=(58, 62))
    pon_objeto(s, c, R=s.R[:, IH["spine_03"]]); return s
def corneta(s):
    e = dirc(s, 0, 1, .06); b = cara(s, 0, .165, -.035); g = b + e * .19 * s.S; up = dirc(s, 0, -.06, 1); agarra(s, "r", g - up * .012, up, dirp(s, .75, .60, .2), dirp(s, -.8, -.05, -.62), .024, cierre=(48, 54)); R = base3(u3(np.cross(-e, up)), -e); s.obj = g; s.R[:, IH["objeto"]] = R; return s
def corneta_mano(s, l="l"): cogidas_l = s.cab("pelvis") + ap(s.R[:, 1], np.array([.215, -.06, -.02]) * s.S); mano(s, "l", cogidas_l, ap(s.R[:, 1], u3(np.array([-.15, -.25, -1.]))), ap(s.R[:, 1], np.array([-1., 0, 0])), ap(s.R[:, 1], np.array([1., .35, 0]))); dedos(s, "l", (22, 26), (28, 32), (8, 10)); return s
def clarinete(s):
    b = cara(s, 0, .160, -.045); e = u3(dirc(s, 0, .62, -.80)); F = s.F; mira(s, -3); g = b + e * .30 * s.S; r = 6 * np.sign(ruido(F, 101, 9)); 
    for l, k, gg in (("l", .20, 1), ("r", .36, -1)): agarra(s, l, b + e * k * s.S, -e, dirp(s, -gg * .82, .50, .12), dirp(s, gg * .8, -.15, -.6), .014, k=.092, cierre=(34, 40), pul=(16, 20)); a = 9 * np.clip(ruido(F, 102 + gg, 10), 0, 1); dedos(s, l, (30 + a, 34 + a), (34 + a[::-1], 40 + a[::-1]), (18, 22))
    return pon_objeto(s, g - e * 0, -e)
def gaita(s):
    F = s.F; c = pecho(s, .085, .300, -.075); e = dirp(s, .10, -.40, .91); mira(s, 0, 6, 2)
    for l, k, gg in (("l", .055, 1), ("r", -.075, -1)): agarra(s, l, c + e * k * s.S, e, dirp(s, -gg * .85, .42, .05), dirp(s, gg * .85, -.35, -.45), .014, k=.092, cierre=(34, 38), pul=(16, 20)); a = 10 * np.clip(ruido(F, 104 + gg, 10), 0, 1); dedos(s, l, (28 + a, 32 + a), (32 + a[::-1], 36 + a[::-1]), (18, 22))
    return pon_objeto(s, c, e)
def platillos(s):
    F = s.F; b = golpe(F, 1, 0., .30); u = (np.arange(F) / F) % 1; ab = .055 + .165 * (1 - b)
    for l, g, dz in (("l", 1, -.02), ("r", -1, .02)): p = pecho(s, 0, .33, .02) + dirp(s, 1, 0, 0) * (g * (.030 + ab))[:, None] * s.S + dirp(s, 0, 0, 1) * (dz + (.05 if g < 0 else -.03) * (1 - b))[:, None] * s.S; e = dirp(s, 0, .35, .94); agarra(s, l, p, e, dirp(s, g * .15, .93, -.33), dirp(s, g * .6, -.35, -.85), .010, cierre=(60, 64))
    return s
def _musica(n, u, f, des, ex=None, ta=None):
    clip(f"{n}_andar", R_, f"Toca {des} desfilando a paso lento", True, util=u, tallas=ta)(lambda t: (ex or (lambda q: q))(f(paso_lento(t, V_CIRIO)))); clip(f"{n}_parado", R_, f"Toca {des}, parado", True, util=u, tallas=ta)(lambda t: (ex or (lambda q: q))(f(ritmo(parado(t, 150).toma(np.arange(48)) if False else quieto_ciclo(t, 96), 96, True))))
_musica("tambor", "tambor", lambda s: tambor(s, 2 * s.F // 48), "el tambor"); _musica("corneta", "corneta", corneta, "la corneta", corneta_mano); _musica("clarinete", "clarinete", clarinete, "el clarinete"); _musica("gaita", "gaita", gaita, "la gaita")
def _doble(f):
    """Percusión parada: dos ciclos de golpes en el bucle de 96 fotogramas."""
    def g(s):
        if s.F == 48: return f(s)
        a, b = s.toma(np.arange(48)), s.toma(np.arange(48, 96)); f(a); f(b); s.R = np.concatenate([a.R, b.R]); s.pel = np.concatenate([a.pel, b.pel]); s.obj = None if a.obj is None else np.concatenate([a.obj, b.obj]); return s
    return g
_musica("bombo", "bombo", _doble(bombo), "el bombo", ta=("hombre", "mujer", "robusto", "mayor", "mayora", "adolescente")); _musica("platillos", "platillos", _doble(platillos), "los platillos")
@clip("andar_baston", D, "Persona mayor con bastón en la mano derecha", True, util="baston")
def _(t):
    s = anda(t, "07_04", cabeza=4, zancada=.84 * s_(t), dur=1.40, tronco=9); brazos_k(s, .5, 3); mira(s, 5); relaja(s, a=8); F = s.F; v = s.vel / FPS; y = s.cab("foot_l")[:, 1]; f = int(np.argmin(y)); u = ((np.arange(F) - f + 1) / F) % 1; ap_ = .62; L = -s.d[1]; y0 = s.h[1][1] - .30 * s.S; q = np.clip((u - ap_) / (1 - ap_), 0, 1); py = np.where(u < ap_, y0 + u * L, y0 + ap_ * L - (ap_ * L) * suave(q)); pz = .055 * np.sin(np.pi * q); pun = np.c_[np.full(F, -.27 * s.S), py, pz]; m = np.c_[np.full(F, -.245 * s.S), s.h[1][1] - .17 * s.S + .30 * (py - y0 - ap_ * L / 2), np.full(F, .86)]; e = u3(m - pun); pu = pun + e * .86; agarra(s, "r", pu, dirm(0, 1, .05), dirm(.12, .25, -1), dirm(-.45, -.8, -.4), .014, cierre=(50, 56)); s.obj = pu; Yb = np.broadcast_to(np.array([0, 0, 1.]), e.shape); s.R[:, IH["objeto"]] = entre(Yb, e); return s


# ---------- nivel de la mirada ----------
def nivela(s, g=None):
    """Lleva el cabeceo medio de la cabeza a g grados conservando su movimiento; con g=None (transiciones) quita la mitad larga de lo que se aparta de la recta entre extremos."""
    f = s.R[:, IH["head"]] @ np.array([0, -1., 0]); p = np.degrees(np.arcsin(np.clip(f[:, 2], -1, 1))); c = np.full(s.F, g - p.mean()) if g is not None else -.75 * (p - np.linspace(p[0], p[-1], s.F)); e = np.cross(u3(f * [1, 1, 0]), [0, 0, 1.])
    s.gira("neck_01", giro(e, G(c * .45))); s.gira("head", giro(e, G(c * .55))); return s
def _con_mirada(n, g):
    f = REG[n]["f"]; REG[n]["f"] = lambda t: nivela(f(t), g)
for _n, _g in (("andar", -4), ("andar_c", -2), ("andar_relajado", -1), ("andar_cojeando", -6), ("correr", 1), ("esprintar", 2), ("conduciendo", -3), ("sentado_relajado", 0), ("despedirse", None), ("empezar_andar", None), ("empezar_correr", None)): _con_mirada(_n, _g)
