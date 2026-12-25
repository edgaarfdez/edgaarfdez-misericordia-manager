# Comunicación: conversación, emociones, saludos y fotografías.
from vh import *
def _T(F): return np.arange(F) / FPS


# --- conversación: gestos de personas contando historias (138_*) y explicando (18_*, 19_*, 80_14) sobre una espera propia
for _n, _c, _a, _b, _T0, _w, _d in (("conversar_d", "138_12", 0., None, (1.6, 2.5), .75, "Habla con gestos cortos de una mano"), ("conversar_e", "138_13", 0., None, (2.2, 3.4), .75, "Habla marcando las ideas con las dos manos"), ("conversar_f", "138_14", 0., None, (2.2, 3.3), .70, "Cuenta algo con detalle"), ("conversar_viva", "138_17", 0., None, (2.4, 3.5), .75, "Cuenta algo con entusiasmo")):
    clip(_n, C_, _d, True)(lambda t, c=_c, a=_a, b=_b, T=_T0, w=_w: sup_en_ciclo(t, c, a, b, T, w))
@clip("explicar_pizarra", C_, "Explica señalando algo que tiene al lado", True)
def _(t): return sup_en_ciclo(t, "80_14", 1.6, 13., (4., 8.), .9)
@clip("discutir", C_, "Discute con gestos de enfado", True)
def _(t): return sup_en_ciclo(t, "19_10", 1.5, 14., (3., 6.), .85)
@clip("discutir_b", C_, "Protesta y da explicaciones, molesto", True)
def _(t): return sup_en_ciclo(t, "18_11", 1., 15., (3., 6.), .85)
@clip("escuchar_c", C_, "Escucha con la mano en la barbilla", True)
def _(t):
    F = 180; s = quieto_c(t, F); e = np.exp(-((np.arange(F) - 95) / 11.) ** 2) * np.sin(2 * np.pi * np.arange(F) / 13); mira(s, -5 - 6 * np.abs(e), 4 * ruido(F, 401, 3), 5); p = pecho(s, .02, .175, -.095); mano(s, "l", p, dirp(s, -.96, .02, .10), dirp(s, .10, -.95, -.1), dirp(s, .8, .25, -.6)); dedos(s, "l", (16, 20), (18, 22), (4, 6)); f = dirc(s, .35, -.25, .90); mano(s, "r", cara(s, -.022, .120, -.105) - f * .095 * s.S, f, dirc(s, .35, -.75, .4), dirp(s, -.45, .55, -.75)); dedos(s, "r", (20, 26), (52, 58), (4, 6)); return s
@clip("escuchar_manos_atras", C_, "Escucha con las manos a la espalda y asiente", True)
def _(t): s = haz("espera_mayor", t).copia(); s.meta = {}; F = s.F; e = np.exp(-((np.arange(F) - F * .55) / 13.) ** 2) * np.sin(2 * np.pi * np.arange(F) / 13); mira(s, -8 * np.abs(e), 5 * ruido(F, 402, 2)); return s
@clip("contar_secreto", C_, "Se acerca a contar algo al oído a quien tiene delante (separación: 0,62 m)", separacion=.62)
def _(t): F = 105; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.8, 1), (2.6, 1), (3.3, 0), (3.5, 0)); tronco(s, 19 * w); s.gira("spine_01", giro([0, 1., 0], G(9) * w)); mira(s, 12 * w, 16 * w + 3 * onda(F, 3) * w); f = dirc(s, .25, .35, .88); mano_en(s, "r", cara(s, -.060, .170, -.055) - f * .10 * s.S, f, dirc(s, .92, -.25, 0), dirp(s, -.75, .2, -.7), w, (10, 14)); return s


# --- sí, no, llamar, parar
@clip("asentir", C_, "Dice que sí con la cabeza")
def _(t): F = 48; s = quieto(t, F); T = _T(F); mira(s, -11 * np.maximum(0, np.sin(2 * np.pi * (T - .15) / .46)) * np.interp(T, [0, .15, .4, 1.2, 1.5], [0, .8, 1, .55, 0])); return s
@clip("negar", C_, "Dice que no con la cabeza")
def _(t): F = 54; s = quieto(t, F); T = _T(F); mira(s, -2, 21 * np.sin(2 * np.pi * (T - .12) / .60) * np.interp(T, [0, .12, .4, 1.2, 1.55], [0, .5, 1, .7, 0])); return s
@clip("negar_mano", C_, "Dice que no con la cabeza y con la mano")
def _(t): F = 66; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.08, 0), (.55, 1), (1.6, 1), (2.1, 0), (2.2, 0)); k = np.sin(2 * np.pi * (T - .5) / .42) * w; mira(s, 0, 13 * k); f = u3(dirp(s, .1, .25, .95) + dirp(s, 1, 0, 0) * (.32 * k)[:, None]); mano_en(s, "r", pecho(s, -.17, .29, .05) + dirp(s, 1, 0, 0) * (.05 * k * s.S)[:, None], f, dirp(s, .1, 1, -.1), dirp(s, -.75, -.1, -.7), w, (3, 6)); return s
@clip("llamar_atencion", C_, "Llama a alguien que está lejos con el brazo en alto", False)
def _(t):
    F = 78; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.08, 0), (.6, 1), (1.9, 1), (2.45, 0), (2.6, 0)); k = np.sin(2 * np.pi * (T - .5) / .55) * np.clip(np.minimum((T - .5) / .2, (2.0 - T) / .2), 0, 1); mira(s, 6 * w); s.gira("spine_01", giro([0, 1., 0], G(3) * w)); A = s.cab("upperarm_r"); d = u3(np.c_[-.16 - .22 * k, -.12 + 0 * k, 1 + 0 * k]); mano(s, "r", A + d * .52 * s.S, u3(d + np.c_[-.18 * k, 0 * k, 0 * k]), dirm(.05, 1, .05), dirm(-1, .25, .1), w, arco=[-.12, -.05, 0]); dedos(s, "r", (3, 6), (4, 8), (2, 4), w); return s
@clip("pedir_ayuda", C_, "Pide ayuda agitando los dos brazos por encima de la cabeza", True)
def _(t):
    F = 48; s = quieto_ciclo(t, F); k = onda(F, 1); q = onda(F, 1, .25); mira(s, 9); s.pel[:, 2] -= .010 * s.S * (1 + onda(F, 2)); b = {l: bola0(s, l) for l in LADOS}; pies(s, {l: (b[l][0], 0, b[l][1]) for l in LADOS})
    for l, g in (("l", 1), ("r", -1)): A = s.cab(f"upperarm_{l}"); d = u3(np.c_[g * (.42 + .40 * k), -.16 + 0 * k, 1 + 0 * k]); mano(s, l, A + d * .50 * s.S, u3(d + np.c_[-g * .25 * q, 0 * q, 0 * q]), dirm(0, 1, .1), dirm(g, .1, .2)); dedos(s, l, (3, 6), (4, 8), (2, 4))
    return s
@clip("ven_aqui", C_, "Hace señas con la mano para que alguien se acerque")
def _(t): F = 75; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.08, 0), (.6, 1), (1.85, 1), (2.35, 0), (2.5, 0)); k = .5 - .5 * np.cos(2 * np.pi * np.clip((T - .55) / 1.35, 0, 1) * 3); mira(s, 3 * w); f = u3(dirp(s, .12, .92, .35) * (1 - k[:, None]) + dirp(s, .25, -.25, .95) * k[:, None]); mano(s, "r", pecho(s, -.19, .33 - .05 * k, .08 + .05 * k), f, u3(dirp(s, .15, -.45, .9) * (1 - k[:, None]) + dirp(s, .1, -.98, -.1) * k[:, None]), dirp(s, -.6, -.15, -.8), w); dedos(s, "r", (8 + 34 * k, 10 + 34 * k), (8 + 38 * k, 10 + 38 * k), (4, 6), w); return s
@clip("alto_mano", C_, "Pide que paren, con la palma hacia delante")
def _(t): F = 63; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.42, 1), (1.45, 1), (1.95, 0), (2.1, 0)); tronco(s, -2 * w); return mano_en(s, "r", pecho(s, -.13, .46, .12), dirp(s, .05, .20, .97), dirp(s, 0, 1, -.15), dirp(s, -.75, -.1, -.7), w, (2, 4))
@clip("invitar_pasar", C_, "Cede el paso con el brazo")
def _(t): F = 72; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.7, 1), (1.6, 1), (2.2, 0), (2.4, 0)); tronco(s, 8 * w); [dobla(s, n, -7 * w, (0, 0, 1.)) for n in ("spine_02", "spine_03")]; mira(s, 5 * w, 14 * w); return mano_en(s, "r", pecho(s, -.34, .33, -.03), dirp(s, -.62, .77, -.08), dirp(s, .15, .15, .97), dirp(s, -.35, -.65, -.65), w, (5, 8), [0, -.08, 0])
@clip("mostrar", C_, "Presenta o enseña algo con la mano abierta")
def _(t): F = 69; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.6, 1), (1.5, 1), (2.1, 0), (2.3, 0)); mira(s, -3 * w, 20 * w); dobla(s, "spine_03", 6 * w, (0, 0, 1.)); return mano_en(s, "l", pecho(s, .25, .30, -.02), dirp(s, .45, .88, .05), dirp(s, -.25, .1, .95), dirp(s, .55, -.45, -.7), w, (6, 10))
@clip("senalar_izq", C_, "Señala hacia su izquierda")
def _(t): return espejo(haz("senalar", t))
@clip("senalar_lejos", C_, "Señala algo lejano y alto, y se vuelve hacia quien le escucha")
def _(t): F = 96; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.7, 1), (2.4, 1), (3.0, 0), (3.2, 0)); g = w01(F, (0, 0), (1.2, 0), (1.7, 1), (2.6, 1), (3.1, 0), (3.2, 0)); mira(s, 13 * w * (1 - g), -10 * w + 38 * g); d = dirm(-.22, 1, .38); mano(s, "r", s.cab("upperarm_r") + d * .52 * s.S, d, dirm(.5, .3, -.8), dirm(-.6, -.2, -.8), w); dedos(s, "r", (2, 2), (58, 62), (18, 24), w); return s
@clip("pulgar_arriba", C_, "Levanta el pulgar: todo bien")
def _(t): F = 54; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.45, 1), (1.2, 1), (1.65, 0), (1.8, 0)); mira(s, -5 * w01(F, (0, 0), (.5, 0), (.75, 1), (1.0, 0), (1.8, 0))); mano(s, "r", pecho(s, -.13, .30, .03), dirp(s, .60, .80, .0), dirp(s, .80, -.60, .0), dirp(s, -.7, -.15, -.7), w); dedos(s, "r", (62, 68), (64, 70), (-14, -6), w); return s
@clip("llevarse_mano_pecho", C_, "Da las gracias con la mano en el pecho")
def _(t): F = 69; s = quieto(t, F); w = w01(F, (0, 0), (.08, 0), (.6, 1), (1.55, 1), (2.15, 0), (2.3, 0)); tronco(s, 8 * w); mira(s, -9 * w01(F, (0, 0), (.4, 0), (.9, 1), (1.5, .3), (2.3, 0))); return mano_en(s, "r", pecho(s, -.045, .185, .06), dirp(s, .90, .08, .32), dirp(s, 0, -1, 0), dirp(s, -.75, .05, -.7), w, (5, 8))
@clip("disculparse", C_, "Pide perdón con las palmas abiertas y la cabeza baja")
def _(t):
    F = 84; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (.7, 1), (2.0, 1), (2.6, 0), (2.8, 0)); tronco(s, 9 * w); mira(s, -15 * w, 0, 5 * w); [s.gira(f"clavicle_{l}", giro(fre(s), G(-g * 7) * w)) for l, g in (("l", 1), ("r", -1))]
    for l, g in (("l", 1), ("r", -1)): mano_en(s, l, pecho(s, g * .21, .27, -.10), dirp(s, g * .35, .90, .05), dirp(s, -g * .25, .20, .93), dirp(s, g * .65, -.45, -.6), w, (6, 10))
    return s
@clip("chocar_mano", C_, "Choca la mano en alto con quien tiene delante (separación: 0,86 m)", separacion=.86)
def _(t): F = 51; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.50, 1), (.70, 1), (1.25, 0), (1.7, 0)); k = np.exp(-((T - .66) / .10) ** 2); z = 1.42 * s.S ** .6; mira(s, 6 * w); tronco(s, 3 * k); p = np.tile(P(-.12, .40, z), (F, 1)) + np.outer(k, P(0, .03, 0)) - np.outer(np.exp(-((T - .42) / .10) ** 2), P(0, .10, 0)); mano(s, "r", p + np.array([0, 0, -.085 * s.S]), dirm(.03, .18, 1), dirm(0, 1, -.1), dirm(-.75, -.05, -.6), w); dedos(s, "r", (2, 4), (3, 5), (2, 4), w); s.meta["encuentro"] = [-.12, round(z, 3), .43]; return s
@clip("consolar", C_, "Pone la mano en el hombro de quien tiene delante (separación: 0,72 m)", separacion=.72)
def _(t): F = 105; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.1, 0), (.8, 1), (2.6, 1), (3.2, 0), (3.5, 0)); k = np.sin(2 * np.pi * (T - 1.) / .5) * np.clip(np.minimum((T - 1.) / .1, (2.2 - T) / .1), 0, 1); tronco(s, 6 * w); mira(s, -5 * w, 0, 7 * w); return mano_en(s, "r", np.tile(P(.15, .60, 1.40 * s.S ** .8), (F, 1)) + np.c_[0 * k, 0 * k, .010 * k], dirm(.2, .95, .1), dirm(.1, .1, -1), dirm(-.7, -.2, -.7), w, (14, 18))


# --- emociones
@clip("aplaudir", C_, "Aplaude", True)
def _(t): F = 54; s = quieto_ciclo(t, F); mira(s, 3, 7 * onda(F, 1)); return palmas(s, 4)
def palmas(s, n, z=.03):
    F = s.F; a = .5 - .5 * np.cos(2 * np.pi * n * np.arange(F) / F); a = a ** .8
    for l, g in (("l", 1), ("r", -1)): f = dirp(s, -g * (.42 if g < 0 else .30), .66, .62 if g < 0 else .50); c = pecho(s, 0, .275, z); n_ = dirp(s, -g, -.05, 0); mano(s, l, c - f * .080 * s.S + dirp(s, g, 0, -.12) * ((.012 + .085 * a) * s.S)[:, None], f, n_, dirp(s, g * .85, -.1, -.5)); dedos(s, l, (4, 7), (5, 8), (3, 4))
    s.meta["golpes_s"] = [round(i * F / n / FPS, 3) for i in range(n)]; return s
@clip("aplaudir_sentado", C_, "Aplaude sentado", True, asiento=ASIENTO)
def _(t): F = 54; s = base_sentado(t, F, manos=False); mira(s, 3, 7 * onda(F, 1)); return palmas(s, 4, .0)
@clip("celebrar", C_, "Celebra una alegría con los puños en alto")
def _(t): return enlaza_sup(t, "143_25", 2.9, 4.9, 2.3, cabeza=8)
@clip("saltar_alegria", C_, "Da saltos de alegría", True, tallas=FLEXI)
def _(t):
    F = 32; s = quieto_ciclo(t, F); u = np.arange(F) / F; h = np.maximum(0, np.sin(2 * np.pi * (u * 2 % 1 - .22) / 1.56 * 1.)) ; ph = (u * 2) % 1; z = np.where(ph > .38, np.sin(np.pi * (ph - .38) / .62), 0) * .13; fl = np.where(ph <= .38, np.sin(np.pi * ph / .38), 0) * .085; b = {l: bola0(s, l) for l in LADOS}; s.pel[:, 2] += (z - fl) * s.S; sm = np.clip(z / .05, 0, 1); pies(s, {l: (b[l][0] + np.c_[0 * z, 0 * z, z * .86 * s.S], 26 * sm, b[l][1]) for l in LADOS}, k=.45); mira(s, 9)
    for l, g in (("l", 1), ("r", -1)): A = s.cab(f"upperarm_{l}"); d = u3(np.c_[np.full(F, g * .34), np.full(F, -.18), 1 - 3.2 * fl]); mano(s, l, A + d * (.43 - .9 * fl)[:, None] * s.S, u3(d + np.array([-g * .15, 0, 0])), dirm(0, 1, 0), dirm(g, .1, 0)); dedos(s, l, (54, 60), (58, 64), (18, 22))
    return s
@clip("sorpresa", C_, "Se lleva una sorpresa: da un respingo y se tapa la boca")
def _(t):
    F = 75; s = quieto(t, F); T = _T(F); g = gaussian_filter1d(np.interp(T, [0, .15, .30, .7, 1.3, 2.5], [0, 0, 1, .55, .2, 0]), 1.2); w = w01(F, (0, 0), (.12, 0), (.42, 1), (1.75, 1), (2.35, 0), (2.5, 0)); tronco(s, -8 * g); mira(s, 5 * g); s.pel[:, 1] += .02 * g * s.S; b = {l: bola0(s, l) for l in LADOS}; pies(s, {l: (b[l][0], 0, b[l][1]) for l in LADOS}); [s.gira(f"clavicle_{l}", giro(fre(s), G(-q * 9) * g)) for l, q in (("l", 1), ("r", -1))]
    f = dirc(s, .72, -.10, .66); mano_en(s, "r", cara(s, .012, .165, -.060) - f * .100 * s.S, f, dirc(s, .1, -1, .05), dirp(s, -.85, .15, -.55), w, (8, 12)); return mano_en(s, "l", pecho(s, .11, .30, -.02), dirp(s, -.1, .45, .88), dirp(s, -.2, .85, -.3), dirp(s, .75, -.2, -.6), w, (4, 7))
@clip("preocupado", C_, "Preocupado: se pasa la mano por la nuca y mira al suelo", True)
def _(t):
    F = 210; s = quieto_c(t, F); w = w01(F, (0, 0), (.8, 0), (1.6, 1), (4.2, 1), (5.2, 0), (7, 0)); tronco(s, 5); mira(s, -16 - 5 * w, 8 * ruido(F, 411, 2)); k = onda(F, 7) * w; f = dirc(s, .55, -.80, .1); mano_en(s, "r", cara(s, -.055, -.075, -.045) - f * .11 * s.S + dirc(s, 0, 0, 1) * (.012 * k)[:, None], f, dirc(s, .35, .85, .1), dirp(s, -.95, .35, .15), w, (14, 18)); caderas(s, "l"); return s
@clip("tristeza", C_, "Triste: hombros caídos, cabeza baja y suspiro", True)
def _(t):
    F = 180; s = quieto_c(t, F); r = w01(F, (0, 0), (2., 0), (3., 1), (3.7, 0), (6, 0)); tronco(s, 10 - 5 * r); mira(s, -26 + 6 * r, 5 * ruido(F, 412, 2), 4)
    for l, g in (("l", 1), ("r", -1)): s.gira(f"clavicle_{l}", giro(fre(s), G(g * 5 - g * 8 * r))); s.gira(f"clavicle_{l}", giro(s.R[:, IH["spine_03"]] @ np.array([0, 0, 1.]), G(-g * 8) * np.ones(F)))
    return s
@clip("llorar", C_, "Llora con la cara entre las manos", True)
def _(t):
    F = 120; s = quieto_c(t, F); k = np.abs(onda(F, 9)) * (.5 + .5 * onda(F, 1)); tronco(s, 13 + 1.4 * k); mira(s, -24 - 1.5 * k); [s.gira(f"clavicle_{l}", giro(fre(s), G(-g * (4 + 2.5 * k)))) for l, g in (("l", 1), ("r", -1))]
    for l, g in (("l", 1), ("r", -1)): f = dirc(s, -g * .15, -.15, .97); mano(s, l, cara(s, g * .040, .160, -.010) - f * .085 * s.S, f, dirc(s, -g * .15, -1, .05), dirp(s, g * .65, .35, -.75)); dedos(s, l, (8, 12), (10, 14), (4, 6))
    return s
@clip("enfado", C_, "Se enfada: aprieta los puños y da un golpe de brazos")
def _(t):
    F = 69; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.1, 0), (.5, 1), (1.6, 1), (2.15, 0), (2.3, 0)); k = gaussian_filter1d(np.interp(T, [0, .45, .62, .75, .95, 2.3], [0, 0, 1, -.15, 0, 0]), 1.); tronco(s, 8 * w + 5 * k); mira(s, -3 * w - 5 * k)
    for l, g in (("l", 1), ("r", -1)): mano(s, l, pecho(s, g * .20, .24, -.09) + dirp(s, 0, .1, -1) * (.13 * k * s.S)[:, None], dirp(s, -g * .1, .95, -.15 ), dirp(s, -g * .95, 0, -.1), dirp(s, g * .8, -.45, -.4), w); dedos(s, l, (66, 72), (68, 74), (24, 28), w)
    return s
@clip("aburrido", C_, "Aburrido: resopla, balancea el cuerpo y mira al techo", True)
def _(t):
    F = 240; s = espera(t, "139_02", .2, 7.6, (4., 7.), F=F, cabeza=-1); g = w01(F, (0, 0), (1.5, 0), (2.4, 1), (3.6, 1), (4.5, 0), (8, 0)); h = w01(F, (0, 0), (5, 0), (5.8, 1), (6.8, 1), (7.6, 0), (8, 0)); tronco(s, 5 - 5 * g); mira(s, -6 + 30 * g - 10 * h, 16 * h, -8 * h); [s.gira(f"clavicle_{l}", giro(fre(s), G(q * (4 - 9 * g)))) for l, q in (("l", 1), ("r", -1))]; return s
@clip("mano_a_la_cabeza", C_, "Se lleva las manos a la cabeza")
def _(t):
    F = 75; s = quieto(t, F); w = w01(F, (0, 0), (.08, 0), (.55, 1), (1.7, 1), (2.3, 0), (2.5, 0)); tronco(s, -4 * w); mira(s, 4 * w, 9 * onda(F, 2) * w)
    for l, g in (("l", 1), ("r", -1)): f = dirc(s, -g * .62, -.45, .55); mano_en(s, l, cara(s, g * .080, .020, .115) - f * .115 * s.S, f, dirc(s, -g * .65, -.1, -.65), dirp(s, g * .95, .3, .15), w, (10, 14))
    return s
@clip("sentado_reir", C_, "Se ríe sentado", True, asiento=ASIENTO)
def _(t): F = 90; s = base_sentado(t, F); j = np.sin(2 * np.pi * np.arange(F) / 7.5); e = .35 + .65 * np.clip(onda(F, 1, -.1), 0, 1); tronco(s, -2 + 9 * e * onda(F, 1, -.05) + 1.5 * j * e); mira(s, 9 * e - 2 * j * e, 8 * onda(F, 1, .3)); [s.gira(f"clavicle_{l}", giro(fre(s), G(-g * 2 * j * e))) for l, g in (("l", 1), ("r", -1))]; return s


# --- fotografías
@clip("hacer_foto", C_, "Hace una foto con el teléfono a dos manos", True, util="movil_foto")
def _(t):
    F = 120; s = quieto_c(t, F); p = w01(F, (0, 0), (1.9, 0), (2.0, 1), (2.1, 1), (2.25, 0), (4, 0)); tronco(s, -1); mira(s, -1); c = cara(s, 0, .43, -.005)
    for l, g in (("l", 1), ("r", -1)): agarra(s, l, c + dirc(s, g, 0, 0) * .060 * s.S, dirc(s, -g * .15, 0, 1) if g < 0 else dirc(s, -g * .15, 0, 1), dirc(s, -g * .55, .75, .1), dirp(s, g * .75, -.1, -.75), .010, k=.080, cierre=(36, 42), pul=(8, 10))
    dedos(s, "r", (30, 34), (40, 46), (8 + 16 * p, 10 + 14 * p)); return pon_objeto(s, c, R=s.R[:, IH["head"]].copy())
@clip("selfie", C_, "Se hace una foto con el brazo estirado", True, util="movil_r")
def _(t): F = 120; s = quieto_c(t, F); mira(s, 4, -14, 6 + 1.5 * onda(F, 1)); dobla(s, "spine_03", -6, (0, 0, 1.)); s.gira("spine_01", giro([0, 1., 0], G(-2) * np.ones(F))); d = u3(np.array([-.32, -.90, .38])); agarra(s, "r", s.cab("upperarm_r") + d * .56 * s.S, dirp(s, .05, .20, .97), dirp(s, .82, .50, .1), dirp(s, -.65, -.1, -.75), .012, k=.082, cierre=(34, 40), pul=(12, 14)); return s
@clip("posar", C_, "Posa para una foto con una mano en la cadera", True)
def _(t): F = 150; s = quieto_c(t, F); b = {l: bola0(s, l) for l in LADOS}; s.pel[:, 0] += .028 * s.S; s.gira("pelvis", giro([0, 0, 1.], G(-10) * np.ones(F))); pies(s, {"l": (b["l"][0], 0, 2), "r": (b["r"][0] + P(.03, .08, 0) * s.S, 0, -20)}); [dobla(s, n, 3.5, (0, 0, 1.)) for n in ("spine_02", "spine_03")]; mira(s, 1, 3, -3 + onda(F, 1)); return caderas(s, "r")
@clip("posar_victoria", C_, "Posa haciendo el signo de la victoria", True, tallas=FLEXI)
def _(t):
    F = 120; s = quieto_c(t, F); mira(s, 3, 0, 7 + onda(F, 1)); dobla(s, "spine_03", 5, (0, 0, 1.)); mano(s, "r", pecho(s, -.20, .24, .16), dirp(s, .02, .10, 1), dirp(s, .1, 1, 0), dirp(s, -.8, -.05, -.6)); dedos(s, "r", (0, 0), (0, 0), (38, 40)); s.R[:, IH["dedos_01_r"]] = s.R[:, IH["hand_r"]] @ giro(np.cross(*marco_mano(t, "r")), G(30)); s.R[:, IH["dedos_02_r"]] = s.R[:, IH["dedos_01_r"]]; return s
@clip("posar_grupo", C_, "Posa en grupo: brazo por encima del hombro de quien está a su izquierda", True, separacion_lateral=.46)
def _(t): F = 150; s = quieto_c(t, F); s.gira("spine_01", giro([0, 1., 0], G(2) * np.ones(F))); mira(s, 2, 2, 5 + onda(F, 1)); mano(s, "l", np.tile(P(.60 * s.S ** .5, -.03, 1.40 * s.S), (F, 1)), dirm(.75, .45, -.35), dirm(.1, -.3, -.95), dirm(.4, -.6, .55)); dedos(s, "l", (18, 22), (22, 26), (8, 8)); return s
