# Posturas y esperas: que nadie se quede congelado ni repita lo mismo.
from vh import *
def toque(F, *p): return w01(F, *p)


@clip("espera_brazos_cruzados", O, "Espera de brazos cruzados, cambia el peso y mira alrededor", True)
def _(t): s = espera(t, "18_08", .5, 9.5, (5.5, 8.5), cabeza=-1); return brazos_cruzados(s)
@clip("espera_bolsillos", O, "Espera con las manos en los bolsillos", True)
def _(t): s = espera(t, "139_02", .2, 7.6, (4., 7.), cabeza=-1); [bolsillo(s, l) for l in LADOS]; mira(s, 1, 7 * ruido(s.F, 301, 3)); return s
@clip("espera_un_bolsillo", O, "Espera relajado con una mano en el bolsillo", True)
def _(t): s = quieto_c(t, 180); F = 180; r = ruido(F, 303, 2); s.pel[:, 0] += .022 * s.S; b = {l: bola0(quieto_c(t, 180), l) for l in LADOS}; pies(s, {l: (b[l][0], 0, b[l][1]) for l in LADOS}); s.gira("spine_01", giro([0, 1., 0], G(3) * np.ones(F))); mira(s, 1, 14 * r, -2); return bolsillo(s, "r")
@clip("espera_cadera", O, "Espera con las manos en las caderas", True)
def _(t): s = espera(t, cabeza=-1, kc=.5); mira(s, 2, 9 * ruido(s.F, 304, 3)); [caderas(s, l) for l in LADOS]; return s
@clip("espera_impaciente", O, "Impaciente: golpea el suelo con el pie, resopla y mira la hora", True)
def _(t):
    F = 210; s = quieto_c(t, F); g = w01(F, (0, 0), (2.6, 0), (3.3, 1), (4.7, 1), (5.4, 0), (7, 0)); u = np.arange(F) / FPS; k = (1 - g) * np.clip(np.sin(2 * np.pi * u * 2.), 0, 1); b = {l: bola0(s, l) for l in LADOS}; j = "r"; s.pel[:, 0] += .02 * s.S; pies(s, {"l": (b["l"][0], 0, b["l"][1]), "r": (b["r"][0] + P(-.03, .07 * s.S, 0), 0, b["r"][1] - 8)}); s.R[:, IH["foot_r"]] = s.R[:, IH["foot_r"]]
    a = s.cab("foot_r"); Rf = giro([0, 0, 1.], G(b["r"][1] - 8) * np.ones(F)) @ giro([1., 0, 0], G(-15 * k)); t0 = puntos_pie(s, "r")[0]; x = a[0] + giro([0, 0, 1.], G(b["r"][1] - 8) * np.ones(1))[0] @ t0 - ap(Rf, np.broadcast_to(t0, (F, 3))); pierna(s, "r", x, Rf, .3); s.R[:, IH["ball_r"]] = Rf
    mira(s, -20 * g, 22 * np.sin(2 * np.pi * u / 7) * (1 - g) + 6 * g); caderas(s, "r"); p = pecho(s, .03, .27, -.05); mano(s, "l", s.cab("hand_l"), dirp(s, 0, .2, -1), dirp(s, -1, 0, 0), dirp(s, .5, -.8, 0), 0.); mano(s, "l", p, dirp(s, -.93, .30, .10), dirp(s, .12, .25, -.95), dirp(s, .75, .1, -.65), g, arco=[.05, -.06, 0]); return s
@clip("mirar_reloj", O, "Mira la hora en la muñeca izquierda")
def _(t): F = 72; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.7, 1), (1.5, 1), (2.1, 0), (2.4, 0)); mira(s, -24 * w, 6 * w); return mano_en(s, "l", pecho(s, .03, .27, -.05), dirp(s, -.93, .30, .10), dirp(s, .12, .25, -.95), dirp(s, .75, .1, -.65), w, (18, 22), [.05, -.06, 0])
@clip("mirar_arriba", O, "Mira hacia lo alto, como a una torre o un campanario", True)
def _(t): F = 180; s = quieto_c(t, F); tronco(s, -7); mira(s, 33 + 5 * ruido(F, 305, 2), 13 * ruido(F, 306, 2)); return s
@clip("mirar_abajo", O, "Mira algo que está en el suelo, delante", True)
def _(t): F = 150; s = quieto_c(t, F); tronco(s, 9); mira(s, -34 + 3 * ruido(F, 307, 2), 7 * ruido(F, 308, 2)); return s
@clip("mirar_atras", O, "Se vuelve a mirar por encima del hombro derecho")
def _(t): F = 81; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.75, 1), (1.6, 1), (2.35, 0), (2.7, 0)); s.gira("pelvis", giro([0, 0, 1.], G(-14) * w)); b = {l: bola0(quieto(t, F), l) for l in LADOS}; pies(s, {l: (b[l][0], 0, b[l][1]) for l in LADOS}); [dobla(s, n, -13 * w, (0, 0, 1.)) for n in ("spine_01", "spine_02", "spine_03")]; mira(s, 2 * w, -62 * w); return s
@clip("mirar_mano_visera", O, "Se pone la mano de visera para mirar lejos", True)
def _(t): F = 150; s = quieto_c(t, F); tronco(s, 3); mira(s, 3, 20 * onda(F, 1)); p = cara(s, -.075, .125, .070); mano_en(s, "r", p + dirc(s, -.85, -.05, -.1) * .085 * s.S, dirc(s, .93, .15, .05), dirc(s, .05, -.35, -.95), dirp(s, -.85, .2, -.4), 1., (4, 6)); return s


# --- cuerpo: rascarse, bostezar, estirarse, ropa y pelo
@clip("rascarse_cabeza", O, "Se rasca la cabeza, dudando")
def _(t):
    F = 84; s = quieto(t, F); T = np.arange(F) / FPS; w = w01(F, (0, 0), (.1, 0), (.75, 1), (2.0, 1), (2.6, 0), (2.8, 0)); k = np.sin(2 * np.pi * T * 3.6) * np.clip(np.minimum((T - .8) / .1, (1.9 - T) / .1), 0, 1); mira(s, -7 * w, 6 * w, -7 * w); p = cara(s, -.085, -.035, .110) + dirc(s, 0, 1, .2) * (.012 * k)[:, None]; f = dirc(s, .50, -.55, .55); mano_en(s, "r", p - f * .135 * s.S, f, dirc(s, .75, .10, -.55), dirp(s, -.95, .15, -.1), w, (30, 34)); dedos(s, "r", (24 + 7 * k, 28 + 7 * k), (28 + 7 * k, 30 + 7 * k), (8, 10), w); return s
@clip("rascarse_brazo", O, "Se rasca el antebrazo izquierdo")
def _(t):
    F = 75; s = quieto(t, F); T = np.arange(F) / FPS; w = w01(F, (0, 0), (.1, 0), (.65, 1), (1.7, 1), (2.3, 0), (2.5, 0)); k = np.sin(2 * np.pi * T * 3.8) * np.clip(np.minimum((T - .7) / .1, (1.65 - T) / .1), 0, 1); mira(s, -20 * w, 8 * w); mano(s, "l", pecho(s, .05, .25, -.13), dirp(s, -.80, .55, .05), dirp(s, -.1, -.25, -.95), dirp(s, .85, -.1, -.5), w); E, H = s.cab("lowerarm_l"), s.cab("hand_l"); c = E * .45 + H * .55 + dirp(s, 0, .1, 1) * .042 * s.S + (H - E) * (.05 * k)[:, None]; f = dirp(s, .75, .45, -.40); mano_en(s, "r", c - f * .105 * s.S + dirp(s, 0, 0, 1) * .02 * s.S, f, dirp(s, .15, -.15, -.97), dirp(s, -.85, .1, -.45), w, (30, 36)); return s
@clip("bostezar", O, "Bosteza tapándose la boca")
def _(t): F = 96; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.85, 1), (2.2, 1), (2.9, 0), (3.2, 0)); r = w01(F, (0, 0), (.4, 0), (1.4, 1), (2.0, 1), (2.8, 0), (3.2, 0)); tronco(s, -6 * r); mira(s, 12 * r, 0, -4 * r); [s.gira(f"clavicle_{l}", giro(fre(s), G(-g * 6) * r)) for l, g in (("l", 1), ("r", -1))]; f = dirc(s, .80, -.05, .55); mano_en(s, "r", cara(s, .01, .165, -.060) - f * .100 * s.S, f, dirc(s, .05, -1, .05), dirp(s, -.85, .15, -.55), w, (12, 16)); return s
@clip("estirarse", O, "Se estira con los brazos en alto")
def _(t): return enlaza_sup(t, "143_30", .35, 3.0, 2.9, cabeza=1)
@clip("ajustar_chaqueta", O, "Se ajusta la chaqueta por las solapas")
def _(t):
    F = 72; s = quieto(t, F); T = np.arange(F) / FPS; w = w01(F, (0, 0), (.1, 0), (.6, 1), (1.6, 1), (2.15, 0), (2.4, 0)); k = np.exp(-((T - .95) / .10) ** 2) + np.exp(-((T - 1.35) / .10) ** 2); mira(s, -14 * w); tronco(s, -2 * k)
    for l, g in (("l", 1), ("r", -1)): f = dirp(s, -g * .55, -.35, .75); mano_en(s, l, pecho(s, g * .085, .165, .03 - .02 * k) - f * .085 * s.S + dirp(s, 0, 1, 0) * .035 * s.S, f, dirp(s, -g * .3, -.93, -.1), dirp(s, g * .85, .05, -.6), w, (44, 50))
    return s
@clip("sacudir_ropa", O, "Se sacude la ropa con la mano")
def _(t):
    F = 72; s = quieto(t, F); T = np.arange(F) / FPS; w = w01(F, (0, 0), (.1, 0), (.55, 1), (1.65, 1), (2.15, 0), (2.4, 0)); k = np.sin(2 * np.pi * (T - .5) * 2.6) * np.clip(np.minimum((T - .55) / .1, (1.6 - T) / .1), 0, 1); mira(s, -26 * w, 7 * w); tronco(s, 5 * w); mano_en(s, "r", pecho(s, -.03, .215, -.13) + dirp(s, .1, .25, -1) * (.05 * k * s.S)[:, None], dirp(s, .85, .1, -.35), dirp(s, 0, -1, .05), dirp(s, -.85, .2, -.5), w, (6, 10)); return s
@clip("colocarse_pelo", O, "Se coloca el pelo detrás de la oreja")
def _(t): F = 66; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.7, 1), (1.1, 1), (1.8, 0), (2.2, 0)); u = w01(F, (0, 0), (.65, 0), (1.15, 1), (2.2, 1)); mira(s, -4 * w, 5 * w, 7 * w); f = dirc(s, .25, -.75, .55); mano_en(s, "r", cara(s, -.090, .050, .030) * (1 - u[:, None]) + cara(s, -.092, -.020, -.005) * u[:, None] - f * .15 * s.S + dirc(s, -1, 0, 0) * .012, f, dirc(s, .9, .1, -.1), dirp(s, -.95, .2, -.2), w, (20, 26)); return s
@clip("frotarse_manos", O, "Se frota las manos para entrar en calor", True)
def _(t):
    F = 60; s = quieto_ciclo(t, F); k = onda(F, 5); [s.gira(f"clavicle_{l}", giro(fre(s), G(-g * 6) * np.ones(F))) for l, g in (("l", 1), ("r", -1))]; tronco(s, 6); mira(s, -9 + 2 * onda(F, 1))
    for l, g in (("l", 1), ("r", -1)): f = dirp(s, -g * .30, .60, .72); n = dirp(s, -g, 0, -.05); mano_en(s, l, pecho(s, 0, .245, .02) - f * .085 * s.S - n * .014 * s.S + f * (g * .022 * k * s.S)[:, None], f, n, dirp(s, g * .85, -.05, -.5), 1., (6, 10))
    return s
@clip("tiritar", O, "Tirita de frío, encogido", True)
def _(t): return ciclo_sup(t, "79_68", 1.9, 8.4, (3., 5.), cabeza=-4, kc=.8)
@clip("calor_abanicarse", O, "Pasa calor: se abanica con la mano", True)
def _(t): F = 60; s = quieto_ciclo(t, F); k = onda(F, 4); mira(s, 8 + 2 * onda(F, 1), -6); tronco(s, -3); mano(s, "r", pecho(s, -.13, .29, .17) + dirp(s, .1, -1, 0) * (.022 * k * s.S)[:, None], u3(dirp(s, .25, .10, .95) + dirp(s, .1, -1, 0) * (.35 * k)[:, None]), u3(dirp(s, .35, -.95, .0)), dirp(s, -.75, .1, -.75)); dedos(s, "r", (2, 4), (3, 5), (2, 4)); return s
@clip("calor_secarse", O, "Se seca el sudor de la frente con el dorso de la mano")
def _(t): F = 69; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.65, 1), (1.35, 1), (2.0, 0), (2.3, 0)); u = w01(F, (0, 0), (.65, 0), (1.3, 1), (2.3, 1)); mira(s, -6 * w, -10 * u * w); p = cara(s, .050, .160, .085) * (1 - u[:, None]) + cara(s, -.060, .145, .085) * u[:, None]; mano_en(s, "r", p - dirc(s, .9, 0, .15) * .02 * s.S, dirc(s, .93, .15, -.1), dirc(s, .05, 1, -.10), dirp(s, -.8, .45, -.15), w, (30, 36)); return s
@clip("estornudar", O, "Estornuda en el codo")
def _(t): F = 60; s = quieto(t, F); T = np.arange(F) / FPS; a = w01(F, (0, 0), (.2, 0), (.65, 1), (.80, .0), (2, 0)); g = np.exp(-(np.maximum(T - .92, 0) / .22)) * (T > .80) * np.clip((T - .80) / .10, 0, 1); g = gaussian_filter1d(g, .9); w = w01(F, (0, 0), (.15, 0), (.62, 1), (1.2, 1), (1.75, 0), (2, 0)); tronco(s, -7 * a + 24 * g); mira(s, 12 * a - 16 * g); mano_en(s, "l", cara(s, -.16, .10, .02), dirc(s, -.85, -.35, .35), dirc(s, -.2, -.8, -.4), dirp(s, .1, 1, .05), w, (34, 40)); return s
@clip("toser", O, "Tose en el puño")
def _(t): F = 66; s = quieto(t, F); T = np.arange(F) / FPS; k = sum(np.exp(-((T - c) / .075) ** 2) for c in (.75, 1.08, 1.38)); w = w01(F, (0, 0), (.1, 0), (.55, 1), (1.6, 1), (2.1, 0), (2.2, 0)); tronco(s, 6 * w + 7 * k); mira(s, -8 * w - 4 * k); f = dirc(s, .72, -.30, .62); mano_en(s, "r", cara(s, 0, .185, -.065) - f * .085 * s.S, f, dirc(s, .35, -.85, -.1), dirp(s, -.85, .15, -.55), w, (56, 62)); return s


# --- apoyos
@clip("apoyado_barandilla", O, "Apoyado de codos en una barandilla de 1,05 m, mira la ría", True, alto=1.05)
def _(t):
    F = 210; s = quieto_c(t, F); S = s.S; H = 1.05; b = {l: bola0(s, l) for l in LADOS}; hs = s.cab("upperarm_l")[0, 2]; baja = max(0, hs - (H + .30 * S)); inc = np.degrees(np.arcsin(np.clip(baja / (.52 * S), 0, .62))); s.pel += np.array([.02 * S, .10 * S, -.03 * S]); s.gira("pelvis", giro([1., 0, 0], G(inc * .35) * np.ones(F))); tronco(s, inc * .75, (.4, .35, .25)); pies(s, {"l": (b["l"][0] - P(0, .05 * S, 0), 0, b["l"][1]), "r": (b["r"][0] - P(-.02 * S, .16 * S, 0), 22, b["r"][1])}); mira(s, inc * .8 + 2 * ruido(F, 311, 2), 22 * ruido(F, 312, 2)); d = float(-s.cab("upperarm_l")[:, 1].mean() + .13 * S)
    for l, g in (("l", 1), ("r", -1)): mano(s, l, np.tile(P(g * -.015, d + .16 * S, H + .045), (F, 1)) + np.array([0, -.03 if g < 0 else 0, .028 if g < 0 else 0]), np.array([-g * .93, -.25, -.1]), np.array([0, -.25, -.95]), np.array([g * .95, -.1, -.45])); dedos(s, l, (18, 22), (22, 26), (8, 8))
    s.meta["barandilla_z"] = round(d + .05 * S, 3); return s
@clip("apoyado_hombro", O, "Apoyado de lado en una pared o farola, a su izquierda", True)
def _(t):
    F = 180; s = quieto_c(t, F); S = s.S; b = {l: bola0(s, l) for l in LADOS}; s.pel += np.array([.075, 0, -.012]) * S; s.gira("pelvis", giro([0, 1., 0], G(3) * np.ones(F))); [s.gira(n, giro([0, 1., 0], G(2.6) * np.ones(F))) for n in ("spine_01", "spine_02", "spine_03")]; pies(s, {"l": (b["l"][0] - P(.045 * S, 0, 0), 0, b["l"][1]), "r": (b["r"][0] + P(.16 * S, .10 * S, 0), 24, -22)}); mira(s, 1, -10 + 14 * ruido(F, 314, 2), 5); brazos_cruzados(s); s.meta["pared_lateral"] = round(float(s.cab("upperarm_l")[:, 0].mean() + .085 * S), 3); return s


# --- sentado
@clip("sentado_inclinado", O, "Sentado, codos en las rodillas y manos cogidas", True, asiento=ASIENTO)
def _(t):
    F = 180; s = base_sentado(t, F, tr=31. + 1.2 * onda(F, 2), manos=False); mira(s, 16 + 2 * ruido(F, 321, 2), 14 * ruido(F, 322, 2)); c = (s.cab("calf_l") + s.cab("calf_r")) / 2 + np.array([0, -.10, .085]) * s.S
    for l, g in (("l", 1), ("r", -1)): mano(s, l, c + np.array([g * .055, 0, .02]) * s.S, dirm(-g * .75, .55, -.25), dirm(-g * .5, -.6, -.5), dirm(g * .85, -.1, -.45)); dedos(s, l, (34, 40), (38, 44), (12, 14))
    return s
@clip("sentado_pensativo", O, "Sentado, con la barbilla en la mano", True, asiento=ASIENTO)
def _(t):
    F = 180; s = base_sentado(t, F, tr=27., manos=False); mira(s, 13 + 1.5 * ruido(F, 323, 2), 5 * ruido(F, 324, 2), -4); f = dirc(s, .30, -.10, .92); b = cara(s, -.030, .105, -.105); mano(s, "r", b - f * .092 * s.S, f, dirc(s, .35, -.55, .65), dirm(-.35, -.25, -1)); dedos(s, "r", (38, 44), (48, 54), (6, 8)); mano(s, "l", s.cab("thigh_l") * .32 + s.cab("calf_l") * .68 + np.array([-.02, 0, .10]) * s.S, dirm(-.75, .60, -.1), dirm(0, 0, -1), dirm(.8, -.3, -.4)); dedos(s, "l", (12, 16), (16, 20), (4, 6)); return s
@clip("sentado_brazos_cruzados", O, "Sentado, de brazos cruzados", True, asiento=ASIENTO)
def _(t): F = 180; s = base_sentado(t, F, tr=-2., manos=False); mira(s, 1, 11 * ruido(F, 325, 3)); return brazos_cruzados(s)
@clip("sentado_impaciente", O, "Sentado, mueve la pierna y mira alrededor", True, asiento=ASIENTO)
def _(t):
    F = 150; s = base_sentado(t, F); mira(s, 0, 24 * ruido(F, 326, 3)); k = np.abs(np.sin(2 * np.pi * np.arange(F) / FPS * 2.4)); X = pies_sentado(s); b, p, y = X["r"]; pies(s, {"r": (np.tile(b, (F, 1)), p + 13 * k, y)}); regazo(s); return s
@clip("sentado_suelo", O, "Sentado en el suelo con las piernas recogidas", True, tallas=FLEXI)
def _(t):
    F = 180; s = quieto_ciclo(t, F); S = s.S; s.R = inter(np.broadcast_to(orto(s.R.mean(0)), s.R.shape), s.R, .4); s.pel = np.tile([0, .33 * S, .105 * S], (F, 1)); s.gira("pelvis", giro([1., 0, 0], -G(6) * np.ones(F))); tronco(s, 20 + 1. * onda(F, 2)); mira(s, 12, 18 * ruido(F, 327, 2))
    pies(s, {l: (P(g * .09 * S, .16 * S, 0), 0, g * 6) for l, g in (("l", 1), ("r", -1))}, k=.4); c = (s.cab("calf_l") + s.cab("calf_r")) / 2 * [0, 1, 1] + np.array([0, -.075, -.055]) * S
    for l, g in (("l", 1), ("r", -1)): mano(s, l, c + np.array([g * .045, 0, .01 * g]) * S, dirm(-g * .93, .15, -.2), dirm(0, -1, .1), dirm(g * .85, -.3, .1)); dedos(s, l, (26, 32), (30, 36), (10, 12))
    return s
@clip("sentarse_suelo", O, "Se sienta en el suelo", tallas=FLEXI)
def _(t):
    F = 66; s = quieto(t, F); q = haz("sentado_suelo", t).toma([0]); S = s.S; w = suave((np.arange(F) - 4) / 54.); L0, L1 = s.local(), q.local(); L = inter(L0, np.broadcast_to(L1, L0.shape), w[:, None]); b = {l: bola0(s, l) for l in LADOS}; b1 = {l: bola0(q, l) for l in LADOS}; p0 = s.pel.copy(); s.de_local(L); s.pel = p0 * (1 - w[:, None]) + q.pel * w[:, None]; s.pel[:, 1] += .16 * S * np.sin(np.pi * w) ** 1.2; tronco(s, 30 * np.sin(np.pi * w)); mira(s, 8 * np.sin(np.pi * w)); pies(s, {l: (b[l][0] * (1 - w[:, None]) + b1[l][0] * w[:, None], 0, b[l][1] * (1 - w) + b1[l][1] * w) for l in LADOS}, k=.4)
    k = np.sin(np.pi * np.clip((np.arange(F) - 20) / 40., 0, 1)); mano(s, "r", np.tile(P(-.24 * S, -.42 * S, .07 * S), (F, 1)) + np.c_[0 * w, 0 * w, .55 * S * (1 - w)], dirm(-.35, -.85, -.1), dirm(0, 0, -1), dirm(-.6, -.75, .2), k); return s
@clip("levantarse_de_suelo", O, "Se levanta desde sentado en el suelo", tallas=FLEXI)
def _(t): return clips_autor.al_reves(haz("sentarse_suelo", t), 60)
@clip("despertar", O, "Se despierta tumbado boca arriba: se mueve, se estira y abre los ojos", util="cama")
def _(t):
    F = 120; s = tumba(t, F); T = np.arange(F) / FPS; w = w01(F, (0, 0), (.6, 0), (1.5, 1), (2.6, 1), (3.5, 0), (4, 0)); tronco(s, -5 * w); mira(s, 6 * w, -14 * w01(F, (0, 0), (.4, 1), (1.2, 0), (4, 0)))
    for l, g in (("l", 1), ("r", -1)): mano(s, l, cara(s, g * .20, -.06, .30), dirc(s, g * .2, -.15, .95), dirc(s, 0, .9, .1), dirp(s, g * 1., .35, .2), w, arco=[g * .12, 0, .12]); dedos(s, l, (12, 16), (14, 18), (4, 6), w); dobla(s, f"foot_{l}", 14 * w, ref="pelvis")
    return s
