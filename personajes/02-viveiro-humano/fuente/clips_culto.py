# Vida religiosa. Gestos litúrgicos comunes. Lo propio de la Cofradía de la Misericordia (agarres, relevos, capuz) está marcado
# `sin_contrastar`: es movimiento genérico, pendiente de comparar con fotografías o vídeo de la Cofradía.
from vh import *
def _T(F): return np.arange(F) / FPS


@clip("encender_vela", R_, "Enciende una vela en un lampadario a 1 m, con otra en la mano", util="vela_r", tallas=ADULTOS + ("nino",))
def _(t): F = 105; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.85, 1), (2.2, 1), (3.0, 0), (3.5, 0)); tronco(s, 11 * w); mira(s, -15 * w, -4 * w); h = min(1.0, .66 * cuerpo(t)["alt"]); e = u3(np.array([0, 0, 1.]) * (1 - .55 * w[:, None]) + dirm(.15, .95, .3) * .62 * w[:, None]); agarra(s, "r", pecho(s, -.13, .27, -.12) * (1 - w[:, None]) + np.tile(P(-.12, .40, h + .03), (F, 1)) * w[:, None], e, dirm(.55, .80, 0), dirm(-.65, -.2, -.75), .008, np.clip(w * 1.5 + .0, 0, 1), k=.086, cierre=(44, 50), pul=(18, 20)); s.meta["contacto"] = [-.09, round(h + .10, 3), .57]; s.meta["eventos"] = [[1.45, "prende"]]; return s
@clip("agua_bendita", R_, "Moja los dedos en la pila (a 1 m, a su derecha) y se santigua")
def _(t):
    F = 168; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.65, 1), (.90, 1), (1.55, 0), (5.6, 0)); k = w01(F, (0, 0), (1.05, 0), (1.72, 1), (4.75, 1), (5.4, 0), (5.6, 0)); mira(s, -14 * w - 10 * k, -15 * w); dobla(s, "spine_02", -7 * w, (0, 0, 1.)); tronco(s, 5 * w); h = min(1.0, .60 * cuerpo(t)["alt"]); q = s.copia(); mano(s, "l", pecho(s, .02, .185, -.17), dirp(s, -.93, .05, -.05), dirp(s, 0, -1, 0), dirp(s, .8, -.3, -.45), k * .95); f = dirm(-.25, .70, -.66); mano(s, "r", np.tile(P(-.33, .36, h), (F, 1)) - f * .14 * s.S, f, dirm(.35, -.6, -.7), dirm(-.7, -.6, -.3), w); dedos(s, "r", (8, 12), (12, 18), (12, 16), w); santigua(s, 1.72, k); s.meta["contacto"] = [-.33, round(h, 3), .36]; s.meta["eventos"] = [[.75, "agua"]]; return s
@clip("venerar_beso", R_, "Se inclina, besa una imagen o reliquia a la altura del pecho y se retira")
def _(t):
    F = 102; s = quieto(t, F); S = s.S; w = w01(F, (0, 0), (.05, 0), (1.15, 1), (1.65, 1), (2.8, 0), (3.4, 0)); b = {l: bola0(s, l) for l in LADOS}; u = np.clip((_T(F) - .05) / .55, 0, 1); u2 = np.clip((_T(F) - 2.4) / .55, 0, 1); a = suave(u) * (1 - suave(u2)); s.pel += np.c_[0 * w, -.13 * a, -.02 * w] * S; x = b["r"][0] + np.c_[0 * a, -.30 * a * S, .05 * S * (np.sin(np.pi * u) + np.sin(np.pi * u2))]; pies(s, {"l": (b["l"][0], 15 * a, b["l"][1]), "r": (x, 9 * np.sin(np.pi * u), b["r"][1])}); tronco(s, 44 * w, (.45, .3, .25)); mira(s, 16 * w)
    for l, g in (("l", 1), ("r", -1)): mano(s, l, pecho(s, g * .11, .24, -.13), dirp(s, -g * .55, .80, .15), dirp(s, -g * .1, .1, -.98), dirp(s, g * .8, -.35, -.4), w * .9); dedos(s, l, (10, 14), (12, 16), (4, 6), w)
    B_ = cara(s, 0, .125, -.050)[int(1.4 * FPS)]; s.meta["contacto"] = [round(float(B_[0]), 3), round(float(B_[2]), 3), round(float(-B_[1]), 3)]; s.meta["eventos"] = [[1.4, "beso"]]; return s
@clip("rezar_rosario", R_, "Reza el rosario de pie, pasando las cuentas", True, util="rosario_r")
def _(t):
    F = 180; s = quieto_c(t, F); tronco(s, 4); mira(s, -17 + 2 * ruido(F, 801, 2)); k = np.maximum(0, onda(F, 6)); c = pecho(s, 0, .235, -.07); f = dirp(s, .72, .35, .35); mano(s, "r", c + dirp(s, -1, 0, .1) * .045 * s.S - f * .06 * s.S, f, dirp(s, .35, -.85, .35), dirp(s, -.8, -.15, -.6)); dedos(s, "r", (40 + 10 * k, 44 + 10 * k), (56, 60), (14 + 12 * k, 16 + 10 * k)); q = dirp(s, -.75, .30, .15); mano(s, "l", c + dirp(s, 1, 0, -.35) * .055 * s.S - q * .06 * s.S, q, dirp(s, -.2, -.85, .45), dirp(s, .8, -.2, -.55)); dedos(s, "l", (30, 36), (34, 40), (10, 14)); return s
@clip("rezar_rosario_sentado", R_, "Reza el rosario sentado", True, asiento=ASIENTO, util="rosario_r")
def _(t):
    F = 180; s = base_sentado(t, F, tr=9., manos=False); mira(s, -20 + 2 * ruido(F, 802, 2)); k = np.maximum(0, onda(F, 6)); c = pecho(s, 0, .26, -.15); f = dirp(s, .72, .45, .15); mano(s, "r", c + dirp(s, -1, 0, .1) * .045 * s.S - f * .06 * s.S, f, dirp(s, .35, -.65, .55), dirp(s, -.8, -.15, -.6)); dedos(s, "r", (40 + 10 * k, 44 + 10 * k), (56, 60), (14 + 12 * k, 16 + 10 * k)); q = dirp(s, -.75, .45, .05); mano(s, "l", c + dirp(s, 1, 0, -.35) * .055 * s.S - q * .06 * s.S, q, dirp(s, -.2, -.65, .6), dirp(s, .8, -.2, -.55)); dedos(s, "l", (30, 36), (34, 40), (10, 14)); return s
@clip("leer_ambon", R_, "Lee en el ambón, con las manos apoyadas (borde a 1,12 m)", True, mostrador=[1.12, .36], tallas=ADULTOS)
def _(t):
    F = 210; s = quieto_c(t, F); tronco(s, 5); g = w01(F, (0, 0), (2.4, 0), (2.9, 1), (3.7, 1), (4.2, 0), (7, 0)); mira(s, -21 + 21 * g + 1.5 * ruido(F, 803, 2), 12 * g * onda(F, 2))
    for l, q in (("l", 1), ("r", -1)): mano(s, l, np.tile(P(q * .24 * s.S, .37, 1.155), (F, 1)), dirm(-q * .30, .94, -.02), dirm(0, 0, -1), dirm(q * .8, -.6, -.2)); dedos(s, l, (12, 18), (14, 20), (6, 8))
    return s
@clip("dar_la_paz", R_, "Da la paz a quien está a su derecha, estrechando la mano")
def _(t): F = 78; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.7, 1), (1.6, 1), (2.3, 0), (2.6, 0)); k = np.sin(2 * np.pi * (T - .75) / .36) * np.clip(np.minimum((T - .75) / .15, (1.55 - T) / .2), 0, 1); [dobla(s, n, -17 * w, (0, 0, 1.)) for n in ("spine_01", "spine_02", "spine_03")]; mira(s, 2 * w + 3 * k, -30 * w); f = dirm(-.70, .70, .02); mano(s, "r", np.tile(P(-.40, .36, 1.0 * s.S ** .6), (F, 1)) + np.c_[0 * k, 0 * k, .024 * k] - f * .07 * s.S, f, dirm(.70, .70, 0), dirm(-.35, -.55, -.75), w); dedos(s, "r", (22, 26), (30, 36), (8, 10), w); s.meta["encuentro"] = [-.40, round(1.0 * s.S ** .6, 3), .36]; return s
@clip("cantar", R_, "Canta con un cancionero en las manos", True, util="libro")
def _(t):
    from clips_cotidiano import libro
    F = 180; s = quieto_c(t, F); tronco(s, 2 - 2 * onda(F, 2)); mira(s, -9 + 6 * onda(F, 1), 0); return libro(s, pecho(s, 0, .33, -.01))
@clip("llevar_flores_andar", R_, "Lleva un ramo de flores, andando", True, util="ramo_r")
def _(t): s = anda(t, "07_04", cabeza=2, dur=1.3); cabeza_neutra(s, .5, -4); return ramo(s)
def ramo(s, w=1.):
    e = dirp(s, .22, .28, .93); c = pecho(s, -.02, .25, -.07); agarra(s, "r", c, e, dirp(s, .80, .55, -.1), dirp(s, -.8, -.2, -.6), .016, w); mano(s, "l", c + dirp(s, .35, .2, -.9) * .085 * s.S, dirp(s, -.85, .45, .2), dirp(s, -.1, -.35, .92), dirp(s, .8, -.25, -.55), w); dedos(s, "l", (26, 32), (30, 36), (8, 12), w); return s
@clip("colocar_flores", R_, "Coloca un ramo en un jarrón a 90 cm y lo arregla", util="ramo_r")
def _(t):
    F = 135; s = quieto(t, F); T = _T(F); k0 = np.clip(1 - 0 * T, 0, 1); w = w01(F, (0, 0), (.3, 0), (1.05, 1), (3.5, 1), (4.2, 0), (4.5, 0)); so = suave((T - 1.35) / .25); h = min(.90, .55 * cuerpo(t)["alt"]); tronco(s, 13 * w); mira(s, -20 * w, 4 * onda(F, 2) * w); a = pecho(s, -.02, .25, -.07) * (1 - w[:, None]) + (P(0, .42, h + .16) + np.c_[-.09 * so + .03 * np.sin(2 * np.pi * T * 1.1) * so, -.02 * so, .10 * so]) * w[:, None]; e = u3(dirp(s, .22, .28, .93) * (1 - w[:, None]) + np.array([0, 0, 1.]) * w[:, None]); en = suave(T / .35) * np.clip((4.45 - T) / .7, 0, 1); en = suave(en); agarra(s, "r", a, e, dirp(s, .80, .55, -.1), dirp(s, -.8, -.2, -.6), .016, en, cierre=(58 - 30 * so, 62 - 32 * so)); mano(s, "l", pecho(s, .06, .27, -.12) * (1 - w[:, None]) + (P(.11, .42, h + .14) + np.c_[0 * T, 0 * T, .13 * so + .03 * np.cos(2 * np.pi * T * 1.1) * so]) * w[:, None], dirp(s, -.65, .72, .15), dirp(s, -.75, -.3, -.2), dirp(s, .8, -.25, -.55), en); dedos(s, "l", (26, 32), (30, 36), (10, 14), en); s.meta["contacto"] = [0, round(h, 3), .42]; s.meta["eventos"] = [[1.4, "suelta"]]; return s


# --- cortejo: movimiento genérico, sin contrastar con la Cofradía
@clip("cortejo_adelante", R_, "Quien ordena el cortejo da la salida: levanta el brazo y lo baja hacia delante", sin_contrastar=True, tallas=ADULTOS)
def _(t): F = 75; s = quieto(t, F); a = w01(F, (0, 0), (.05, 0), (.65, 1), (1.05, 1), (1.45, 0), (2.5, 0)); b_ = w01(F, (0, 0), (1.05, 0), (1.45, 1), (1.7, 1), (2.3, 0), (2.5, 0)); mira(s, 4 * a); A = s.cab("upperarm_r"); d1, d2 = dirm(-.22, .22, 1), dirm(-.10, 1, .02); w = np.clip(a + b_, 0, 1); d = u3(d1 * a[:, None] + d2 * b_[:, None] + 1e-6); mano(s, "r", A + d * .51 * s.S, d, u3(dirm(.3, .9, 0) * a[:, None] + dirm(.2, 0, -1) * b_[:, None] + 1e-6), dirm(-.75, -.2, -.5), w); dedos(s, "r", (4, 6), (6, 8), (4, 6), w); return s
@clip("cortejo_alto", R_, "Quien ordena el cortejo manda parar: brazo en alto y palma abierta", sin_contrastar=True, tallas=ADULTOS)
def _(t): F = 72; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.55, 1), (1.7, 1), (2.2, 0), (2.4, 0)); mira(s, 3 * w); d = dirm(-.12, .30, 1); return mano_en(s, "r", s.cab("upperarm_r") + d * .49 * s.S, dirm(0, .05, 1), dirm(0, 1, 0), dirm(-.85, .05, -.3), w, (2, 4))
@clip("cortejo_igualar", R_, "Quien ordena el cortejo pide a una fila que se alinee, con las dos manos", sin_contrastar=True, tallas=ADULTOS)
def _(t):
    F = 90; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.6, 1), (2.3, 1), (2.8, 0), (3, 0)); k = .5 - .5 * np.cos(2 * np.pi * np.clip((T - .6) / 1.7, 0, 1) * 3); mira(s, 0, 9 * onda(F, 1) * w)
    for l, g in (("l", 1), ("r", -1)): mano_en(s, l, pecho(s, g * (.20 - .08 * k), .42, .02), dirp(s, 0, .95, .30), dirp(s, -g, .05, 0), dirp(s, g * .7, -.3, -.65), w, (4, 8))
    return s
@clip("capuz_poner", R_, "Se pone el capuz con las dos manos y lo coloca", sin_contrastar=True)
def _(t): return _capuz(t)
def _capuz(t):
    F = 105; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.55, 1), (2.9, 1), (3.3, 0), (3.5, 0)); K = [(0, (.13, .27, -.12)), (.55, (.13, .27, -.05)), (1.05, (.13, .16, .30)), (1.35, (.125, .03, .30)), (2.0, (.115, .07, .10)), (2.45, (.115, .13, -.02)), (2.9, (.13, .15, -.02)), (3.5, (.13, .15, -.02))]; p = curva(F, K, 2.5); mira(s, -13 * w01(F, (0, 0), (.6, 0), (1.2, 1), (1.7, 0), (3.5, 0)))
    for l, g in (("l", 1), ("r", -1)): q = pecho(s, g * p[:, 0], p[:, 1], p[:, 2] + .02); up = np.clip((p[:, 2] + .05) / .30, 0, 1)[:, None]; f = u3(dirp(s, -g * .30, .55, .60) * (1 - up) + dirp(s, -g * .35, -.25, .90) * up); mano(s, l, q, f, dirp(s, -g * .92, -.15, -.1), dirp(s, g * .95, .20, -.25), w); dedos(s, l, (42, 48), (48, 54), (18, 22), w)
    s.meta["eventos"] = [[1.35, "cubre"]]; return s
@clip("capuz_quitar", R_, "Se quita el capuz con las dos manos", sin_contrastar=True)
def _(t): s = ritmo_una(haz("capuz_poner", t), 96); q = s.toma(np.arange(s.F)[::-1]); q.meta = dict(eventos=[[round((s.F - 1) / FPS - 1.35 * 96 / 105, 2), "descubre"]]); return q
@clip("ajustar_tunica", R_, "Se coloca la túnica: estira la tela por delante y comprueba el cíngulo", sin_contrastar=True)
def _(t):
    F = 96; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.6, 1), (2.5, 1), (3.0, 0), (3.2, 0)); u = suave((T - 1.2) / .4)[:, None]; k = np.exp(-((T - .85) / .1) ** 2); mira(s, -25 * w); tronco(s, 7 * w); R = s.R[:, 1]; c = s.cab("pelvis")
    for l, g in (("l", 1), ("r", -1)): a = c + ap(R, np.array([g * .13, -.155, -.02]) * s.S) - np.outer(k, [0, 0, .035]); b = c + ap(R, np.array([g * .055, -.175, .085]) * s.S); mano(s, l, a * (1 - u) + b * u, u3(ap(R, np.array([-g * .25, -.25, -.9])) * (1 - u) + ap(R, np.array([-g * .88, -.35, .05])) * u), ap(R, u3(np.array([-g * .15, .98, -.05]))), ap(R, np.array([g * .9, .25, -.1])), w); dedos(s, l, (36, 42), (40, 46), (16, 20), w)
    return s
def _curva_varal(t, g, sent):
    """Portador en el giro del paso: marcha oblicua corta, tronco y varal rectos."""
    n = "izq" if g > 0 else "der"; b_ = haz(f"trono_{n}_andar", t); s = b_.copia(); s.obj = None; th = sent * 20.; d = np.array([0, -b_.vel * b_.F / FPS, 0]); X = {}; c = s.pel.mean(0) * [1, 1, 0]; M_ = giro([0, 0, 1.], G(th)); v = np.outer(np.arange(s.F) / s.F, d); w = np.outer(np.arange(s.F) / s.F, M_ @ d)
    for l in LADOS: x = s.cab(f"foot_{l}"); X[l] = ((x - c) @ M_.T + c, giro([0, 0, 1.], G(th)) @ s.R[:, IH[f"foot_{l}"]])
    e = s.pel - s.pel.mean(0); s.pel = s.pel.mean(0) + e @ M_.T
    for l in LADOS: pierna(s, l, *X[l], .5); s.R[:, IH[f"ball_{l}"]] = s.R[:, IH[f"foot_{l}"]]
    s.d = M_ @ d; s.vel = b_.vel; s.meta = {k: v_ for k, v_ in b_.meta.items()}; s.meta["rumbo"] = th; varal(s, g, h=b_.meta["varal_alto"]); s.obj = b_.obj.copy(); return s
for _l, _g in (("izq", 1), ("der", -1)):
    for _m, _s, _t in (("izq", 1, "a su izquierda"), ("der", -1, "a su derecha")):
        clip(f"trono_{_l}_paso_{_m}", R_, f"Portador, varal en el hombro {'izquierdo' if _g > 0 else 'derecho'}: el paso gira o se corre {_t}", True, util="varal", sin_contrastar=True, tallas=("hombre", "robusto", "mayor", "mujer", "adolescente"))(lambda t, g=_g, s=_s: _curva_varal(t, g, s))
