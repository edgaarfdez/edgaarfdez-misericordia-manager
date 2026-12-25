# Deporte, juego y baile. `balon`: sitio del balón por fotograma, en el marco del arranque del clip.
from vh import *
def _T(F): return np.arange(F) / FPS
RB = .11


def patada(t, clave, a, b, vel, sube, l="r", desp=True):
    """Golpeo capturado: busca el instante en que el pie va más deprisa y pone ahí el balón."""
    s = accion(t, clave, a, b, cont=(.55, .05), desp=desp, ini=.35, fin=.45); s.vel = 0.; v = puntos_pie(s, l)[1]; x = s.cab(f"foot_{l}") + ap(s.R[:, IH[f"foot_{l}"]], np.broadcast_to(v, (s.F, 3))); d = np.gradient(gaussian_filter1d(x, 1, axis=0), axis=0) * FPS; sp = np.linalg.norm(d, axis=1) * (x[:, 2] < .45 * s.S); k = int(np.argmax(np.where(d[:, 1] < 0, sp, 0))); k = max(1, k - 1); di = u3(d[k] * [1, 1, 0]); c = x[k] + di * (.075 * s.S + RB * .8); c[2] = RB; T = _T(s.F) - k / FPS; p = np.tile(c, (s.F, 1)); m = T > 0; p[m] = c + np.outer(T[m], di * vel); z = RB + sube * T - 4.9 * T ** 2; p[m, 2] = np.maximum(z, RB)[m]; s.meta["balon"] = [[round(float(q), 3) for q in CVB @ r] for r in p]; s.meta["eventos"] = [[round(k / FPS, 3), "golpeo"]]; return s
CVB = np.array([[1, 0, 0], [0, 0, 1.], [0, -1, 0]])
@clip("futbol_chutar", D, "Chuta con la derecha", raiz=True, util="balon", tallas=FLEXI)
def _(t): return patada(t, "10_02", 1.5, 4.6, 15., 3.2)
@clip("futbol_pase", D, "Da un pase raso con la derecha", raiz=True, util="balon", tallas=FLEXI)
def _(t): return patada(t, "10_01", 3.6, 6.5, 8., 0.)
@clip("futbol_control", D, "Controla con la planta un balón que le llega", util="balon", tallas=FLEXI)
def _(t):
    F = 60; s = quieto(t, F); T = _T(F); S = s.S; b = {l: bola0(s, l) for l in LADOS}; w = w01(F, (0, 0), (.25, 0), (.72, 1), (1.35, 1), (1.85, 0), (2, 0)); c = P(-.09 * S, .30 * S, RB); s.pel += np.c_[.035 * w, -.01 * w, -.035 * w] * S; tronco(s, 11 * w); mira(s, -24 * np.clip(T / .3, 0, 1) * np.clip((2 - T) / .3, 0, 1)); x = b["r"][0] * (1 - w[:, None]) + (c + np.array([0, -.02 * S, RB + .012])) * w[:, None]; pies(s, {"l": (b["l"][0], 0, b["l"][1] + 4 * w), "r": (x, -14 * w, b["r"][1] * (1 - w))}); [s.gira(f"upperarm_{l}", giro(fre(s), G(-g * 24 * w))) for l, g in (("l", 1), ("r", -1))]
    k = np.clip((T - .0) / .74, 0, 1); p = np.outer(1 - k, np.array([.15, -4.2, 0])) + c; s.meta["balon"] = [[round(float(q), 3) for q in CVB @ r] for r in p]; s.meta["eventos"] = [[.74, "control"]]; return s
@clip("futbol_conducir", D, "Corre con el balón en los pies, toques cortos", True, util="balon", tallas=FLEXI)
def _(t):
    c = haz("trote", t); s = c.toma(np.tile(np.arange(c.F), 2)); s.vel = c.vel; F = s.F; mira(s, -19 + 7 * onda(F, 1)); tronco(s, 5); k0 = int(np.argmin(c.cab("foot_r")[:, 1])); u = ((np.arange(F) - k0) / F) % 1; z = .42 * s.S + .55 * (1 - (2 * u - 1) ** 2) * s.S; s.meta["balon"] = [[-.05, RB, round(float(x), 3)] for x in z]; s.meta["eventos"] = [[round(k0 / FPS, 3), "toque"]]; return s
@clip("futbol_saque_banda", D, "Saca de banda con las dos manos", util="balon", tallas=FLEXI)
def _(t):
    F = 66; s = quieto(t, F); T = _T(F); a = w01(F, (0, 0), (.1, 0), (.75, 1), (.95, 1), (1.22, 0), (2.2, 0)); h = suave((T - .1) / .5); g = suave((T - .97) / .24); o = 1 - suave((T - 1.45) / .6); tronco(s, -17 * a + 17 * g * o); mira(s, 5 * a); cb = cara(s, 0, -.09, .20) * a[:, None] + (cara(s, 0, .34, .16) * g[:, None] + pecho(s, 0, .30, .02) * (1 - g)[:, None]) * (1 - a)[:, None]; w = h * o
    for l, q in (("l", 1), ("r", -1)): f = u3(dirc(s, -q * .15, -.55, .75) * a[:, None] + dirc(s, -q * .1, .75, .5) * (1 - a)[:, None]); mano(s, l, cb + dirc(s, q, 0, 0) * (RB + .015) - f * .08 * s.S, f, dirc(s, -q, 0, 0), dirp(s, q * .85, .35, .1), w); dedos(s, l, (12, 16), (14, 18), (4, 6), w)
    k = int(1.18 * FPS); v0 = (cb[k] - cb[k - 2]) * FPS / 2; d = np.array([0, -1., 0]); p = cb.copy(); q0 = np.array([0, -.55 * s.S, RB]); r = np.clip(T / .55, 0, 1)[:, None]; m = T > k / FPS; tt = T[m] - k / FPS; p[m] = cb[k] + np.outer(tt, d * 7.); p[m, 2] = np.maximum(cb[k, 2] + 1.6 * tt - 4.9 * tt ** 2, RB); s.meta["balon"] = [[round(float(x), 3) for x in CVB @ y] for y in p]; s.meta["eventos"] = [[round(k / FPS, 3), "suelta"]]; return s
@clip("futbol_celebrar_gol", D, "Celebra un gol corriendo con los brazos abiertos", True, tallas=FLEXI)
def _(t):
    s = anda(t, "35_17", T=(.6, .9), cont=(1.3, .06), cabeza=6); o = onda(s.F, 1); mira(s, 9)
    for l, g in (("l", 1), ("r", -1)): A = s.cab(f"upperarm_{l}"); d = u3(np.c_[g * np.ones(s.F), -.12 + .10 * g * o, .30 + .10 * g * o]); mano(s, l, A + d * .52 * s.S, u3(d + np.array([0, -.15, .1])), dirm(0, 1, .15), dirm(0, -1, -.3)); dedos(s, l, (4, 8), (6, 10), (2, 4))
    return s
@clip("balon_botar", D, "Bota un balón con la mano derecha", True, util="balon", tallas=FLEXI)
def _(t):
    F = 24; s = quieto_ciclo(t, F); S = s.S; u = np.arange(F) / F; k = np.abs(np.sin(np.pi * u)); flexion(s, .30 + .08 * k, .20); tronco(s, 13); mira(s, 8); zt, zb = .88 * S, RB; q = np.where(u < .5, u / .5, (1 - u) / .5); z = zt - (zt - zb) * q ** 1.35; x, y = -.26 * S, .34 * S; h = np.maximum(z + RB + .03, .80 * S); mano(s, "r", np.c_[np.full(F, x), np.full(F, -y + .05 * S), h + .012], dirm(.05, .92, -.22), dirm(0, -.1, -1), dirm(-.75, -.5, -.3)); dedos(s, "r", (8, 14), (10, 16), (4, 6)); mano(s, "l", pecho(s, .24, .26, -.14), dirp(s, -.35, .9, .15), dirp(s, -.6, -.1, -.7), dirp(s, .75, -.4, -.4)); s.meta["balon"] = [[round(x, 3), round(float(a), 3), round(y, 3)] for a in z]; s.meta["eventos"] = [[round(.5 * F / FPS, 3), "bote"]]; return s
@clip("balon_lanzar", D, "Lanza un balón a canasta", util="balon", tallas=FLEXI)
def _(t):
    s = accion(t, "124_04", 1.0, 5.4, cont=(.6, .04), ini=.4, fin=.45); s.vel = 0.; F = s.F; T = _T(F); m = (s.cab("hand_l") + s.cab("hand_r")) / 2; k = int(np.argmax(m[:, 2])); k0 = max(4, k - 26); w = np.clip(np.minimum((np.arange(F) - 3) / 14, (k + 12 - np.arange(F)) / 10), 0, 1); w = suave(w); c = m + ap(s.R[:, IH["spine_03"]], np.array([0, -.09, .045]) * s.S); c = gaussian_filter1d(c, 2, axis=0, mode="nearest")
    for l, g in (("l", 1), ("r", -1)): f = u3(s.cab(f"dedos_01_{l}") - s.cab(f"hand_{l}")); mano(s, l, c + ap(s.R[:, IH["spine_03"]], np.array([g * (RB + .01), .055, -.03]) * s.S ** .5), u3(f * .4 + np.array([-g * .1, -.4, .8])), ap(s.R[:, IH["spine_03"]], np.array([-g, -.1, 0.])), dirp(s, g * .75, .3, -.6), w); dedos(s, l, (12, 18), (14, 20), (4, 6), w)
    p = c.copy(); d = np.array([0, -1., 0]); a = np.arange(F) >= k; tt = (np.arange(F)[a] - k) / FPS; p[a] = c[k] + np.outer(tt, d * 4.2); p[a, 2] = np.maximum(c[k, 2] + 5.2 * tt - 4.9 * tt ** 2, RB); s.meta["balon"] = [[round(float(x), 3) for x in CVB @ y] for y in p]; s.meta["eventos"] = [[round(k / FPS, 3), "suelta"]]; return s


# --- ejercicio
@clip("sentadillas", D, "Hace sentadillas", True, tallas=FLEXI)
def _(t):
    F = 72; s = quieto_ciclo(t, F); S = s.S; w = (.5 - .5 * onda(F, 1, .25)); w = suave(w) * .4 + w * .6; b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[0 * w, .20 * w, -.40 * w] * S; pies(s, {l: (b[l][0] + P(g * .07 * S, 0, 0), 0, g * 15) for l, g in (("l", 1), ("r", -1))}, k=.75); tronco(s, 36 * w, (.45, .35, .2)); mira(s, 24 * w)
    for l, g in (("l", 1), ("r", -1)): mano(s, l, pecho(s, g * .13, .22 + .26 * w, .02 + .13 * w), dirp(s, -g * .15, .98, .05), dirp(s, -g * .2, 0, -1), dirp(s, g * .85, -.1, -.5), .15 + .85 * w); dedos(s, l, (6, 10), (8, 12), (4, 6))
    return s
@clip("saltos_tijera", D, "Hace saltos de tijera", True, tallas=FLEXI)
def _(t):
    F = 30; s = quieto_ciclo(t, F); S = s.S; ph = np.arange(F) / F; w = .5 - .5 * np.cos(2 * np.pi * ph); z = np.abs(np.sin(2 * np.pi * ph)) ** .9 * .065; b = {l: bola0(s, l) for l in LADOS}; ab = .27 * w; s.pel[:, 2] += (z - .055 * w - .012) * S; pies(s, {l: (b[l][0] + np.c_[g * ab * S, 0 * z, z * .85 * S], 22 * np.clip(z / .04, 0, 1), g * 10) for l, g in (("l", 1), ("r", -1))}, k=.4); mira(s, 3)
    for l, g in (("l", 1), ("r", -1)): A = s.cab(f"upperarm_{l}"); an = G(14 + 148 * w); d = np.c_[g * np.sin(an), -.10 + 0 * an, -np.cos(an)]; mano(s, l, A + u3(d) * .53 * S, u3(d), u3(np.c_[-g * np.cos(an) * .4, -.9 + 0 * an, -.4 * np.sin(an)]), dirm(0, -1, -.2)); dedos(s, l, (4, 8), (6, 10), (2, 4))
    return s
def plancha(t, F, w):
    """Apoyado en manos y puntas; w: 0 brazos estirados, 1 pecho abajo."""
    s = quieto_ciclo(t, F); S = s.S; s.R = np.tile(np.eye(3), (F, len(HUESOS), 1, 1)); Lb = (np.linalg.norm(s.o[IH["lowerarm_l"]]) + np.linalg.norm(s.o[IH["hand_l"]])); hh = Lb * .97 * (1 - w) + .20 * S * w + .045; tob = .13 * S; Lc = s.h[IH["upperarm_l"]][2] - s.h[IH["foot_l"]][2]; inc = np.arcsin(np.clip((hh - tob) / Lc, 0, .9)); M_ = giro([1., 0, 0], np.pi / 2 - inc); s.R[:, 1:] = M_[:, None] @ s.R[:, 1:]; an = np.array([0, .62 * S, tob]); rel = s.h[1] - (s.h[IH["foot_l"]] + s.h[IH["foot_r"]]) / 2; s.pel = an + ap(M_, np.broadcast_to(rel, (F, 3)))
    for l, g in (("l", 1), ("r", -1)): s.gira(f"foot_{l}", giro([1., 0, 0], G(-30) * np.ones(F))); s.gira(f"ball_{l}", giro([1., 0, 0], G(-38) * np.ones(F)))
    y = float(s.cab("upperarm_l")[0, 1]) if np.ndim(w) == 0 else float(s.cab("upperarm_l")[:, 1].mean())
    for l, g in (("l", 1), ("r", -1)): mano(s, l, np.tile([g * .255 * S, y, .045], (F, 1)), np.array([-g * .1, -1, 0.]), np.array([0, 0, -1.]), np.array([g * .75, .65, .1]), clav=0); dedos(s, l, (2, 4), (3, 6), (0, 0))
    mira(s, 14); return s
@clip("flexiones", D, "Hace flexiones de brazos", True, tallas=("hombre", "mujer", "robusto", "adolescente"))
def _(t): F = 54; w = .5 - .5 * onda(F, 1, .25); return plancha(t, F, w)
@clip("abdominales", D, "Hace abdominales tumbado, con las rodillas dobladas", True, tallas=FLEXI)
def _(t):
    F = 66; w = suave(.5 - .5 * onda(F, 1, .25)); s = quieto_ciclo(t, F); S = s.S; s.R = np.tile(np.eye(3), (F, len(HUESOS), 1, 1)); s.gira("pelvis", giro([1., 0, 0], -G(90 - 24 * w))); s.pel = np.c_[0 * w, 0 * w, .118 * S + .008 * w]; tronco(s, 50 * w, (.4, .35, .25)); mira(s, -14 * w - 4); pies(s, {l: (P(g * .10 * S, .60 * S, 0), 0, g * 4) for l, g in (("l", 1), ("r", -1))}, polo=np.array([0, -.3, 1.]))
    for l, g in (("l", 1), ("r", -1)): f = dirc(s, -g * .80, -.50, .1); mano(s, l, cara(s, g * .085, -.035, .015) - f * .06 * S, f, dirc(s, -g * .4, .85, 0), dirc(s, g, -.05, .35)); dedos(s, l, (12, 16), (14, 18), (4, 6))
    return s
@clip("estirar_muslo", D, "Estira el muslo: se coge el pie por detrás", True, tallas=FLEXI)
def _(t):
    F = 120; s = quieto_c(t, F); S = s.S; b = bola0(s, "l"); o = ruido(F, 701, 3); s.pel += np.c_[.052 + .006 * o, 0 * o, -.004 + 0 * o] * S; pies(s, {"l": (b[0], 0, b[1])}, k=.4); H = s.cab("thigh_r"); L1 = np.linalg.norm(s.o[IH["calf_r"]]); L2 = np.linalg.norm(s.o[IH["foot_r"]]); K = H + np.array([-.02, .03, -.999]) * L1; an = K + u3(np.array([.05, .86, .52])) * L2; s.ik("thigh_r", "calf_r", "foot_r", an, np.array([0, -1., .1])); s.gira("foot_r", giro([1., 0, 0], G(18) * np.ones(F))); A = s.cab("foot_r"); f = dirm(.1, -.45, -.85); mano(s, "r", A + np.array([-.035, -.035, .075]) * S, f, dirm(.75, .2, -.4), dirm(-.7, -.75, 0)); dedos(s, "r", (44, 50), (48, 54), (18, 22)); d = u3(np.c_[1 + 0 * o, -.35 + .05 * o, .12 + .06 * o]); mano(s, "l", s.cab("upperarm_l") + d * .50 * S, d, dirm(0, 0, -1), dirm(.2, -1, -.2)); dedos(s, "l", (4, 8), (6, 10), (2, 4)); mira(s, -2); return s
@clip("estirar_lateral", D, "Estira el costado con el brazo por encima de la cabeza", True, tallas=ADULTOS + ("nino",))
def _(t):
    F = 150; s = quieto_c(t, F); S = s.S; g = np.clip(1.7 * onda(F, 1), -1, 1); g = gaussian_filter1d(g, 4, mode="wrap"); b = {l: bola0(s, l) for l in LADOS}; pies(s, {l: (b[l][0] + P(q * .11 * S, 0, 0), 0, q * 10) for l, q in (("l", 1), ("r", -1))}); s.pel[:, 2] -= .022 * S; s.pel[:, 0] -= .035 * g * S; pies(s, {l: (b[l][0] + P(q * .11 * S, 0, 0), 0, q * 10) for l, q in (("l", 1), ("r", -1))}); [s.gira(n, giro([0, 1., 0], G(9 * g))) for n in ("spine_01", "spine_02", "spine_03")]
    for l, q in (("l", 1), ("r", -1)): w = np.clip(-q * g, 0, 1); A = s.cab(f"upperarm_{l}"); d = dirp(s, -q * .35, .02, 1); caderas(s, l, np.clip(q * g, 0, 1)); mano(s, l, A + d * .50 * S, u3(d + dirp(s, -q * .4, 0, .2)), dirp(s, -q * .8, 0, -.4), dirp(s, q * 1., .1, .2), w, arco=[q * .22, 0, .05]); dedos(s, l, (4, 8), (6, 10), (2, 4), w)
    return s
@clip("rotar_tronco", D, "Calienta girando el tronco a un lado y a otro", True)
def _(t):
    F = 72; s = quieto_ciclo(t, F); o = onda(F, 1); q = onda(F, 1, -.06); s.gira("pelvis", giro([0, 0, 1.], G(9) * o)); b = {l: bola0(quieto_ciclo(t, F), l) for l in LADOS}; pies(s, {l: (b[l][0], 0, b[l][1]) for l in LADOS}); [dobla(s, n, 13 * w_, (0, 0, 1.)) for n, w_ in (("spine_01", o), ("spine_02", o), ("spine_03", q))]; mira(s, 0, -16 * o)
    for l, g in (("l", 1), ("r", -1)): mano(s, l, pecho(s, g * .055, .23, .045), dirp(s, -g * .96, .15, .05), dirp(s, 0, -.2, -1), dirp(s, g * 1., -.05, .0)); dedos(s, l, (16, 20), (18, 22), (6, 8))
    return s


# --- baile y música
@clip("bailar_suelto", D, "Baila suelto, sin pareja", True, tallas=FLEXI)
def _(t):
    F = 60; s = quieto_ciclo(t, F); S = s.S; o, q = onda(F, 1), onda(F, 2); b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[.045 * o, .008 * q, -.030 + .014 * onda(F, 4)] * S; s.gira("pelvis", giro([0, 1., 0], G(6) * o)); s.gira("pelvis", giro([0, 0, 1.], G(8) * onda(F, 1, .12))); a = np.maximum(0, o); c = np.maximum(0, -o); pies(s, {"l": (b["l"][0] + np.c_[0.03 * S + 0 * a, 0 * a, 0 * a], 26 * c, b["l"][1] + 5), "r": (b["r"][0] - np.c_[0.03 * S + 0 * a, 0 * a, 0 * a], 26 * a, b["r"][1] - 5)}, k=.4); [s.gira(n, giro([0, 1., 0], G(-4.5) * o)) for n in ("spine_01", "spine_02")]; dobla(s, "spine_03", -9 * onda(F, 1, .10), (0, 0, 1.)); mira(s, 3 + 3 * onda(F, 4), 7 * onda(F, 1, .3))
    for l, g in (("l", 1), ("r", -1)): k = onda(F, 1, 0 if g > 0 else .5); mano(s, l, pecho(s, g * .23, .23 + .05 * k, -.05 + .09 * k), dirp(s, -g * .30, .75, .55), dirp(s, -g * .8, -.1, -.35), dirp(s, g * .85, -.35, -.45)); dedos(s, l, (32, 38), (36, 42), (12, 14))
    return s
@clip("bailar_twist", D, "Baila moviendo caderas y brazos", True, tallas=FLEXI)
def _(t): return bucle_baile(t, "141_12", .8, 4.3, (1.0, 2.6), cont=(.9, .08))
def bucle_baile(t, clave, a, b, T, cont=(.4, .05)):
    s = suelo(adapta(clave, t, a, b, cabeza=2).copia()); e, i, j = busca_bucle(s, *T, margen=.05); q = cierra(s, i, j, None); q.mundo(giro([0, 0, 1.], -rumbo(q).mean())); q.pel[:, :2] -= q.pel[:, :2].mean(0) - q.h[1][:2]; q.d = np.zeros(3); m = repite(q, 5); apoya(m, True, contactos(m, *cont), alza=0); bolas(m); r = m.toma(np.arange(2 * q.F, 3 * q.F)); relaja(r); r.meta["fuente"] = clave; return r
@clip("escuchar_musica", D, "Escucha música: marca el ritmo con la cabeza y el pie", True)
def _(t):
    F = 120; s = quieto_c(t, F); k = .5 - .5 * onda(F, 8, .25); b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[.018 * onda(F, 2) - .012, 0 * k, -.006 * k] * s.S; pies(s, {"l": (b["l"][0], 0, b["l"][1]), "r": (b["r"][0] + P(0, .03, 0) * s.S, 13 * (1 - k), b["r"][1] - 5)}); mira(s, -3 - 8 * k, 6 * onda(F, 1)); dobla(s, "spine_03", 3 * onda(F, 2), (0, 0, 1.)); bolsillo(s, "l"); return s
@clip("jugar_columpio", D, "Se columpia: recoge y estira las piernas", True, tallas=("nino", "adolescente"), asiento=ASIENTO)
def _(t):
    F = 84; s = base_sentado(t, F, manos=False); o = onda(F, 1); S = s.S; tronco(s, 17 * o - 9); mira(s, 5 - 9 * o); c = sede(s)
    for l, g in (("l", 1), ("r", -1)): H = s.cab(f"thigh_{l}"); L1 = np.linalg.norm(s.o[IH[f"calf_{l}"]]); L2 = np.linalg.norm(s.o[IH[f"foot_{l}"]]); K = H + u3(np.c_[g * .05 + 0 * o, -1 + 0 * o, .06 - .10 * o]) * L1; an = G(-26 + 52 * o); s.ik(f"thigh_{l}", f"calf_{l}", f"foot_{l}", K + np.c_[0 * o, np.sin(an), -np.cos(an)] * L2 * .97, np.array([0, -.5, 1.])); s.R[:, IH[f"foot_{l}"]] = giro([1., 0, 0], G(22 - 20 * (-o))); s.R[:, IH[f"ball_{l}"]] = s.R[:, IH[f"foot_{l}"]]; agarra(s, l, s.cab("spine_03") * [0, 0, 0] + np.c_[np.full(F, g * .235), np.full(F, c[1] - .03), np.full(F, c[2] + .55 * S)], [0, 0, 1.], dirm(-g * .5, .85, 0), dirm(g * .75, -.35, -.5), .012)
    s.meta["cuerdas"] = [.235, 0, round(-c[1], 3)]; return s
