# Vida diaria: casa, comercio, trabajo, calle y lluvia. Alturas y distancias reales; los objetos los pone el juego en las anclas.
from vh import *
def _T(F): return np.arange(F) / FPS
MESA = .74


# --- leer, escribir, estudiar
def libro(s, c, e=(0, .55, .83), sep=.115):
    e = dirp(s, *e)
    for l, g in (("l", 1), ("r", -1)): f = dirp(s, -g * .50, .75, .42); mano(s, l, c + dirp(s, g, 0, 0) * sep * s.S - f * .080 * s.S - np.array([0, 0, .035]) * s.S, f, dirp(s, -g * .30, -.45, .85), dirp(s, g * .75, -.2, -.7)); dedos(s, l, (24, 30), (28, 34), (2, 6))
    zz = u3(np.cross(dirp(s, 1, 0, 0), e)); X = np.stack([dirp(s, 1, 0, 0), -zz * np.sign((zz * dirp(s, 0, 1, 0)).sum(1, keepdims=True)), e], -1); return pon_objeto(s, c + dirp(s, 0, .55, .83) * .045 * s.S, R=orto(X))
@clip("leer_de_pie", V, "Lee un libro de pie", True, util="libro")
def _(t): F = 210; s = quieto_c(t, F); tronco(s, 5); mira(s, -25 + 1.5 * ruido(F, 501, 2), 7 * np.sin(2 * np.pi * np.arange(F) / 42) * .5); return libro(s, pecho(s, 0, .31, -.05))
@clip("leer_sentado", V, "Lee sentado", True, asiento=ASIENTO, util="libro")
def _(t): F = 210; s = base_sentado(t, F, tr=9., manos=False); mira(s, -27 + 1.5 * ruido(F, 502, 2), 3.5 * np.sin(2 * np.pi * np.arange(F) / 42)); return libro(s, pecho(s, 0, .31, -.12))
@clip("pasar_pagina", V, "Pasa la página de un libro, de pie", False, util="libro")
def _(t):
    F = 48; s = quieto(t, F); tronco(s, 5); mira(s, -25); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.4, 1), (1.05, 1), (1.4, 0), (1.6, 0)); u = suave((T - .42) / .6); libro(s, pecho(s, 0, .31, -.05)); p = pecho(s, -.10, .35, .06) * (1 - u[:, None]) + pecho(s, .09, .35, .06) * u[:, None] + dirp(s, 0, 0, 1) * (.05 * np.sin(np.pi * u))[:, None]; f = dirp(s, .45, .65, .25); mano(s, "r", p - f * .115 * s.S, f, dirp(s, .35, -.35, -.85), dirp(s, -.8, -.2, -.6), w); dedos(s, "r", (22, 28), (30, 36), (16, 20), w); return s
@clip("escribir_sentado", V, "Escribe a mano en una mesa de 74 cm", True, asiento=ASIENTO, util="boli_r", mesa=MESA)
def _(t):
    F = 180; s = base_sentado(t, F, tr=17., manos=False); u = np.arange(F) / F; x = (u * 3) % 1; x = np.where(x < .88, x / .88, 1 - (x - .88) / .12); r = np.sin(2 * np.pi * np.arange(F) / 5.) * .004 * (x > 0); mira(s, -29 + 1.5 * onda(F, 3), -3 + 5 * (x - .5)); S = s.S
    mano(s, "r", np.c_[(-.135 + .10 * x) * S, np.full(F, -.10 * S), MESA + .052 + r], dirm(.35, .90, -.12), dirm(.65, -.1, -.75), dirm(-.85, -.3, -.4)); dedos(s, "r", (44, 38), (54, 52), (22, 26)); mano(s, "l", np.tile(P(.145 * S, .085 * S, MESA + .038), (F, 1)), dirm(-.75, .62, -.03), dirm(0, 0, -1), dirm(.85, -.25, -.4)); dedos(s, "l", (6, 10), (8, 12), (3, 5)); return s
@clip("estudiar", V, "Estudia con la cabeza apoyada en la mano, mesa de 74 cm", True, asiento=ASIENTO, mesa=MESA)
def _(t):
    F = 210; s = base_sentado(t, F, tr=25., manos=False); S = s.S; s.gira("spine_01", giro([0, 1., 0], G(5) * np.ones(F))); mira(s, -17 + 1.5 * ruido(F, 504, 2), -4 + 3 * onda(F, 5), 3); f = dirc(s, -.18, -.45, .85); mano(s, "l", cara(s, .078, .045, -.055) - f * .080 * S + dirc(s, 1, 0, 0) * .010, f, dirc(s, -.95, .1, .15), dirm(.35, .35, -1)); dedos(s, "l", (18, 24), (22, 28), (4, 6)); mano(s, "r", np.tile(P(-.10 * S, .13 * S, MESA + .038), (F, 1)) + np.c_[.02 * onda(F, 5), 0 * onda(F), 0 * onda(F)], dirm(.45, .90, -.03), dirm(0, 0, -1), dirm(-.85, -.25, -.4)); dedos(s, "r", (10, 14), (14, 18), (3, 5)); return s


# --- bar y compras
@clip("cafe_barra", V, "Toma un café de pie en la barra", True, util="taza_r", mostrador=[1.08, .36], tallas=ADULTOS)
def _(t):
    F = 210; s = quieto_c(t, F); w = w01(F, (0, 0), (1.6, 0), (2.4, 1), (3.3, 1), (4.2, 0), (7, 0)); mira(s, 5 * w, 16 * ruido(F, 511, 2) * (1 - w)); b = cara(s, 0, .150, -.040); up = np.array([0, 0, 1.]); f = dirp(s, 0, 1, 0); lt = dirp(s, 1, 0, 0); a = G(26 * w01(F, (0, 0), (2.2, 0), (2.8, 1), (3.1, 1), (3.5, 0), (7, 0)))[:, None]; e = u3(up * np.cos(a) - f * np.sin(a)); p0 = np.tile(P(-.14 * s.S, .40, 1.125), (F, 1)); p = p0 * (1 - w[:, None]) + (b - e * .025 * s.S + f * .030 * s.S) * w[:, None]; agarra(s, "r", p, e, f * .60 + lt * .75, -lt * .75 - up * .60, .020, k=.090, cierre=(40, 46), pul=(16, 18))
    mano(s, "l", np.tile(P(.20 * s.S, .36, 1.118), (F, 1)), dirm(-.75, .62, -.02), dirm(0, 0, -1), dirm(.85, -.35, -.35)); dedos(s, "l", (8, 12), (10, 14), (4, 6)); return s
@clip("cafe_sentado", V, "Toma un café sentado a la mesa", True, asiento=ASIENTO, util="taza_r", mesa=MESA)
def _(t):
    F = 210; s = base_sentado(t, F, tr=5., manos=False); w = w01(F, (0, 0), (1.6, 0), (2.5, 1), (3.4, 1), (4.3, 0), (7, 0)); mira(s, 5 * w, 14 * ruido(F, 512, 2) * (1 - w)); b = cara(s, 0, .150, -.040); up = np.array([0, 0, 1.]); f = dirp(s, 0, 1, 0); lt = dirp(s, 1, 0, 0); a = G(26 * w01(F, (0, 0), (2.3, 0), (2.9, 1), (3.2, 1), (3.6, 0), (7, 0)))[:, None]; e = u3(up * np.cos(a) - f * np.sin(a)); p = np.tile(P(-.14 * s.S, .10 * s.S, MESA + .045), (F, 1)) * (1 - w[:, None]) + (b - e * .025 * s.S + f * .030 * s.S) * w[:, None]; agarra(s, "r", p, e, f * .60 + lt * .75, -lt * .75 - up * .60, .020, k=.090, cierre=(40, 46), pul=(16, 18))
    mano(s, "l", np.tile(P(.15 * s.S, .085 * s.S, MESA + .038), (F, 1)), dirm(-.75, .62, -.02), dirm(0, 0, -1), dirm(.85, -.25, -.4)); dedos(s, "l", (8, 12), (10, 14), (4, 6)); return s
@clip("atender_mostrador", V, "Atiende detrás de un mostrador de 1 m, con las manos apoyadas", True, mostrador=[1.0, .34], tallas=ADULTOS)
def _(t):
    F = 180; s = quieto_c(t, F); tronco(s, 7); mira(s, 2, 18 * ruido(F, 513, 3))
    for l, g in (("l", 1), ("r", -1)): mano(s, l, np.tile(P(g * .25 * s.S, .37, 1.038), (F, 1)), dirm(-g * .15, .98, -.05), dirm(0, 0, -1), dirm(g * .75, -.75, .1)); dedos(s, l, (6, 10), (8, 12), (4, 6))
    return s
@clip("entregar", V, "Entrega algo a quien tiene delante (encuentro a 0,50 m)", separacion=1.0)
def _(t): F = 72; s = quieto(t, F); w = w01(F, (0, 0), (.05, .35), (.75, 1), (1.45, 1), (2.1, 0), (2.4, 0)); tronco(s, 7 * w); mira(s, -5 * w); z = 1.06 * s.S ** .7; mano(s, "r", pecho(s, -.13, .27, -.12) * (1 - w[:, None]) + np.tile(P(-.02, .42, z), (F, 1)) * w[:, None], dirm(.18, .97, .05), dirm(.45, .05, .85), dirm(-.65, -.25, -.75), np.clip(w * 1.6, 0, 1)); dedos(s, "r", (26 - 14 * suave((_T(F) - 1.2) / .3), 30), (30, 34), (16, 18), w); s.meta["encuentro"] = [0, round(z, 3), .5]; return s
@clip("recibir", V, "Recoge lo que le entrega quien tiene delante", separacion=1.0)
def _(t): F = 72; s = quieto(t, F); w = w01(F, (0, 0), (.25, 0), (.85, 1), (1.35, 1), (2.0, .0), (2.4, 0)); v = w01(F, (0, 0), (1.35, 0), (1.9, 1), (2.1, 1), (2.4, 0)); tronco(s, 6 * w); mira(s, -6 * w - 12 * v); z = 1.06 * s.S ** .7; k = np.maximum(w, v); mano(s, "r", np.tile(P(-.04, .42, z), (F, 1)) * w[:, None] / np.maximum((w + v), 1e-3)[:, None] + pecho(s, -.10, .27, -.08) * v[:, None] / np.maximum((w + v), 1e-3)[:, None], dirm(.18, .97, .05), dirm(.45, .05, .85), dirm(-.65, -.25, -.75), k); c = suave((_T(F) - 1.0) / .25); dedos(s, "r", (8 + 24 * c, 10 + 26 * c), (8 + 28 * c, 10 + 30 * c), (4 + 12 * c, 16), k); s.meta["encuentro"] = [0, round(z, 3), .5]; return s
@clip("avanzar_cola", V, "Da dos pasos cortos para avanzar en una cola", raiz=True)
def _(t):
    F = 60; s = quieto(t, F); d = .55 * s.S; b = {l: bola0(s, l) for l in LADOS}; T = _T(F); u1 = np.clip((T - .15) / .50, 0, 1); u2 = np.clip((T - .75) / .50, 0, 1); q = suave((T - .10) / 1.15) * d; z = lambda u: .05 * s.S * np.sin(np.pi * u); x = lambda b, u: b[0] + np.c_[0 * u, -d * suave(u), z(u)]; s.pel += np.c_[.018 * np.sin(np.pi * u1) - .018 * np.sin(np.pi * u2), -q, -.012 * np.sin(np.pi * q / d)]; pies(s, {"r": (x(b["r"], u1), 14 * np.sin(np.pi * np.clip(u1 * 1.5, 0, 1)), b["r"][1]), "l": (x(b["l"], u2), 14 * np.sin(np.pi * np.clip(u2 * 1.5, 0, 1)) + 12 * np.sin(np.pi * np.clip((T - .35) / .8, 0, 1)) * (u2 <= 0), b["l"][1])}); s.root = np.c_[0 * q, -q, 0 * q]; return s
@clip("elegir_producto", V, "Coge un producto, le da la vuelta y lo examina", True, util="caja_mini")
def _(t):
    F = 180; s = quieto_c(t, F); tronco(s, 4); mira(s, -22 + 2 * ruido(F, 514, 2), 5 * ruido(F, 515, 2)); k = onda(F, 1); g = np.clip(1.6 * onda(F, 2, .1), -1, 1); c = pecho(s, 0, .30, -.03); e = u3(dirp(s, 0, .25, 1) + dirp(s, 1, 0, 0) * (.45 * g)[:, None])
    for l, q in (("l", 1), ("r", -1)): f = dirp(s, -q * .55, .80, .12); mano(s, l, c + dirp(s, q, 0, 0) * .060 * s.S - f * .080 * s.S + dirp(s, 0, 0, 1) * (.018 * q * g * s.S)[:, None], f, dirp(s, -q * .80, -.35, .25), dirp(s, q * .75, -.2, -.7)); dedos(s, l, (26, 32), (30, 36), (14, 18))
    return pon_objeto(s, c, e)


# --- cocina, limpieza y arreglos
@clip("remover_olla", V, "Remueve una olla sobre una encimera de 90 cm", True, util="cuchara_r", mostrador=[.90, .34], tallas=ADULTOS)
def _(t):
    F = 72; s = quieto_ciclo(t, F); tronco(s, 9); mira(s, -27 + 2 * onda(F, 1)); a = 2 * np.pi * 2 * np.arange(F) / F; c = P(-.05, .50, 1.13) + np.c_[.055 * np.cos(a), .045 * np.sin(a), 0 * a]; agarra(s, "r", c, u3(np.c_[-.18 * np.cos(a) - .1, -.15 * np.sin(a) + .05, 1 + 0 * a]), dirp(s, .35, .92, -.1), dirp(s, -.85, -.15, -.5), .010, k=.082, cierre=(48, 54), pul=(18, 22)); mano(s, "l", np.tile(P(.22 * s.S, .40, .985), (F, 1)), dirm(-.45, .88, -.05), dirm(-.45, 0, -.88), dirm(.8, -.45, -.3)); dedos(s, "l", (30, 36), (34, 40), (12, 16)); return s
@clip("cortar", V, "Corta con cuchillo sobre una tabla, encimera de 90 cm", True, util="cuchillo_r", mostrador=[.90, .34], tallas=ADULTOS)
def _(t):
    F = 60; s = quieto_ciclo(t, F); tronco(s, 12); mira(s, -30); k = np.maximum(0, onda(F, 6)); d = np.arange(F) / F; av = .05 * np.where(d < .85, d / .85, 1 - (d - .85) / .15); agarra(s, "r", P(-.08, .46, .985) + np.c_[av, .018 * onda(F, 6, .25), .030 * k], u3(dirm(.05, -.92, .32)), dirm(.35, .35, -.85), dirp(s, -.85, -.3, -.4), .012, k=.080, cierre=(54, 60), pul=(18, 22)); mano(s, "l", P(.075, .475, .962) + np.c_[av, 0 * av, 0 * av], dirm(-.72, .35, -.45), dirm(-.35, 0, -.93), dirm(.8, -.35, -.4)); dedos(s, "l", (44, 50), (48, 54), (14, 18)); return s
@clip("fregar_platos", V, "Friega un plato en el fregadero", True, mostrador=[.84, .36], tallas=ADULTOS)
def _(t):
    F = 60; s = quieto_ciclo(t, F); tronco(s, 13); mira(s, -29); a = 2 * np.pi * 3 * np.arange(F) / F; c = P(.03, .45, .98); f = dirm(-.62, .72, .1); mano(s, "l", c + P(.095, -.03, -.015) - f * .05 + np.c_[0 * a, 0 * a, .004 * np.sin(a)], f, dirm(-.45, .2, .85), dirm(.8, -.35, -.45)); dedos(s, "l", (24, 30), (26, 32), (6, 10)); g = dirm(.62, .72, -.15); mano(s, "r", c + P(-.035, .0, .045) - g * .085 + np.c_[.038 * np.cos(a), .038 * np.sin(a), 0 * a], g, dirm(.25, -.15, -.95), dirm(-.85, -.3, -.4)); dedos(s, "r", (16, 20), (18, 24), (6, 10)); return s
@clip("limpiar_mesa", V, "Pasa un trapo por una mesa o una barra", True, util="trapo_r", mostrador=[.90, .30], tallas=ADULTOS)
def _(t):
    F = 90; s = quieto_ciclo(t, F); o, q = onda(F, 1), onda(F, 4); tronco(s, 21 + 3 * onda(F, 1, .25)); dobla(s, "spine_02", 9 * o, (0, 0, 1.)); mira(s, -19, 5 * o); mano(s, "r", P(-.04, .58, .945) + np.c_[.24 * o + .035 * q, -.03 * onda(F, 4, .25) - .05 * onda(F, 1, .25), 0 * o], dirm(.15, .98, -.05), dirm(0, 0, -1), dirm(-.8, -.45, .2)); dedos(s, "r", (6, 10), (8, 12), (6, 8)); mano(s, "l", np.tile(P(.27 * s.S, .38, .942), (F, 1)), dirm(-.35, .93, -.05), dirm(0, 0, -1), dirm(.8, -.55, .1)); dedos(s, "l", (6, 10), (8, 12), (6, 8)); return s
@clip("limpiar_cristal", V, "Limpia un cristal con un trapo", True, util="trapo_r", tallas=ADULTOS)
def _(t):
    F = 72; s = quieto_ciclo(t, F); a = 2 * np.pi * 2 * np.arange(F) / F; dobla(s, "spine_02", 5 * np.cos(a / 2), (0, 0, 1.)); mira(s, 7 + 3 * np.sin(a), -7 + 6 * np.cos(a / 2)); mano(s, "r", P(-.16, .50 * s.S, 1.42 * s.S) + np.c_[.13 * np.cos(a) + .05 * np.cos(a / 2), 0 * a, .12 * np.sin(a)] * s.S, u3(np.c_[.25 * np.cos(a), 0 * a - .12, 1 + 0 * a]), dirm(0, 1, .08), dirm(-.75, -.15, -.65)); dedos(s, "r", (4, 7), (5, 8), (4, 6)); s.meta["plano"] = round(.50 * s.S + .035, 3); return s
@clip("fregar_suelo", V, "Friega el suelo con fregona", True, util="fregona", tallas=ADULTOS)
def _(t):
    F = 72; s = quieto_ciclo(t, F); o = onda(F, 1); q = onda(F, 1, -.08); tronco(s, 15 + 5 * q); mira(s, -15); S = s.S; b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[0 * o, -.045 * q, -.028 + 0 * o] * S; pies(s, {"l": (b["l"][0] + P(.02, .17 * S, 0), 0, b["l"][1] + 4), "r": (b["r"][0] - P(.02, .10 * S, 0), 10 + 7 * q, b["r"][1] - 6)}); base_ = P(-.03, .70 * S, .10) + np.c_[.06 * onda(F, 2), -.17 * o, 0 * o] * S; al = pecho(s, .09, .23, .02); e = u3(al - base_); agarra(s, "l", al, e, dirp(s, -.8, .55, .1), dirp(s, .75, -.1, -.65), .013); agarra(s, "r", al - e * .30 * S, e, dirp(s, .75, .6, -.1), dirp(s, -.8, -.2, -.55), .013); return pon_objeto(s, al - e * .22 * S, e)
@clip("regar_plantas", V, "Riega unas macetas con regadera", True, util="regadera_r")
def _(t): F = 150; s = quieto_c(t, F); tronco(s, 8); mira(s, -20, 6 * onda(F, 1)); p = pecho(s, -.14, .34, -.15) + dirp(s, 1, 0, 0) * (.05 * onda(F, 1))[:, None]; agarra(s, "r", p, dirp(s, 0, -.94, .34), dirp(s, .1, -.3, -.95), dirp(s, -.75, -.55, -.3), .010, k=.085, cierre=(60, 64), pul=(20, 24)); return s
@clip("rastrillar", V, "Rastrilla hojas", True, util="rastrillo", tallas=ADULTOS)
def _(t):
    F = 60; s = quieto_ciclo(t, F); o = onda(F, 1); al = np.maximum(0, onda(F, 1, .25)); tronco(s, 17 - 6 * onda(F, 1, -.05)); mira(s, -13); S = s.S; b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[0 * o, -.05 * o, -.030 + 0 * o] * S; pies(s, {"l": (b["l"][0] + P(.03, .20 * S, 0), 0, b["l"][1] + 4), "r": (b["r"][0] - P(.03, .12 * S, 0), 10 + 8 * o, b["r"][1] - 8)}); base_ = P(-.10, .88 * S, .06) + np.c_[0 * o, -.22 * o, .07 * al] * S; alt = pecho(s, .10, .20, -.03); e = u3(alt - base_); agarra(s, "l", alt, e, dirp(s, -.8, .55, .1), dirp(s, .75, -.1, -.65), .014); agarra(s, "r", alt - e * .42 * S, e, dirp(s, .75, .6, -.1), dirp(s, -.8, -.2, -.55), .014); return pon_objeto(s, alt - e * .30 * S, e)
@clip("pintar_pared", V, "Pinta una pared con brocha", True, util="brocha_r", tallas=ADULTOS)
def _(t): F = 60; s = quieto_ciclo(t, F); o = onda(F, 2); mira(s, 4 + 7 * o, -5); p = P(-.17, .43 * s.S, 1.36 * s.S) + np.c_[.05 * onda(F, 1), 0 * o, .17 * o] * s.S; agarra(s, "r", p, u3(np.c_[0 * o, -.55 + 0 * o, .85 - .35 * onda(F, 2, .25)]), dirp(s, .75, .5, .25), dirp(s, -.75, -.1, -.65), .012, k=.080, cierre=(46, 52), pul=(12, 16)); s.meta["plano"] = round(.57 * s.S, 3); return s


# --- la casa: ventanas, luz, timbre, armario
@clip("interruptor", V, "Enciende o apaga la luz (interruptor a 1,10 m, delante y a su derecha)", palanca=[-.18, 1.10, .46])
def _(t): F = 45; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.55, 1), (.75, 1), (1.3, 0), (1.5, 0)); k = np.exp(-((_T(F) - .65) / .06) ** 2); mira(s, -8 * w, -7 * w); f = dirm(.05, .97, .12); mano(s, "r", np.tile(P(-.18, .46, 1.10), (F, 1)) - f * (.172 - .010 * k)[:, None] * s.S, f, dirm(.35, .1, -.93), dirm(-.65, -.2, -.75), w); dedos(s, "r", (4, 6), (52, 58), (16, 20), w); s.meta["eventos"] = [[.65, "pulsa"]]; s.meta["contacto"] = [-.18, 1.10, .46]; return s
@clip("tocar_timbre", V, "Toca el timbre de un portal (a 1,30 m) y espera", palanca=[-.12, 1.30, .48])
def _(t): F = 66; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.6, 1), (1.05, 1), (1.7, 0), (2.2, 0)); mira(s, 2 * w, -4 * w); h = min(1.30, .80 * cuerpo(t)["alt"]); f = dirm(.03, .97, .20); mano(s, "r", np.tile(P(-.12, .48, h), (F, 1)) - f * .168 * s.S, f, dirm(.45, .1, -.88), dirm(-.65, -.2, -.75), w); dedos(s, "r", (4, 6), (54, 60), (18, 22), w); s.meta["eventos"] = [[.62, "pulsa"]]; s.meta["contacto"] = [-.12, h, .48]; return s
@clip("llamar_puerta", V, "Llama a una puerta con los nudillos")
def _(t): F = 60; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.45, 1), (1.3, 1), (1.8, 0), (2, 0)); g = [.62, .84, 1.06]; k = sum(np.exp(-((T - c) / .05) ** 2) for c in g); z = 1.38 * s.S ** .7; f = u3(dirm(.10, .35, .93) + np.outer(k, dirm(0, .5, -.2))); mano(s, "r", np.tile(P(-.14, .335, z - .06), (F, 1)) + np.outer(k, P(0, .045, 0)), f, dirm(.35, -.92, .15), dirm(-.75, -.15, -.65), w); dedos(s, "r", (62, 70), (64, 72), (22, 26), w); s.meta["eventos"] = [[c, "golpe"] for c in g]; s.meta["contacto"] = [-.14, round(z, 3), .44]; return s
@clip("abrir_llave", V, "Mete la llave en la cerradura (a 1 m), la gira y abre", tallas=ADULTOS)
def _(t): F = 78; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.65, 1), (1.95, 1), (2.4, 0), (2.6, 0)); tronco(s, 6 * w); mira(s, -19 * w, -5 * w); q = suave((T - .7) / .2); a = G(85 * suave((T - 1.05) / .55))[:, None]; f = dirm(.12, .98, .0); n = u3(dirm(1, -.1, 0) * np.cos(a) + np.array([0, 0, -1.]) * np.sin(a)); mano(s, "r", np.tile(P(-.10, .40, 1.0), (F, 1)) - f * .13 * s.S + np.outer(q, P(0, .025, 0)), f, n, dirm(-.65, -.25, -.75), w); dedos(s, "r", (48, 40), (62, 66), (18, 22), w); s.meta["eventos"] = [[.9, "llave"], [1.55, "cerrojo"]]; s.meta["contacto"] = [-.10, 1.0, .42]; return s
@clip("abrir_ventana", V, "Gira la manilla y abre hacia sí las dos hojas de una ventana", tallas=ADULTOS)
def _(t):
    F = 78; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.6, 1), (1.9, 1), (2.4, 0), (2.6, 0)); u = suave((T - .95) / .95); tronco(s, 5 * w - 5 * u * w); mira(s, 3 * w)
    for l, g in (("l", 1), ("r", -1)): A = G(62 * u); r = .56; p = np.c_[g * (.60 - r * np.cos(A)), -(.52 * s.S ** .5 - .62 * r * np.sin(A)), np.full(F, 1.32 * s.S ** .6)]; mano(s, l, p + np.array([0, .10 * s.S, 0]), dirm(-g * .12, .97, .15), dirm(-g * .9, .1, -.2), dirm(g * .75, -.15, -.65), w); dedos(s, l, (52, 58), (56, 62), (18, 22), w)
    s.meta["ventana_grados"] = [round(float(x), 1) for x in 62 * u]; return s
@clip("ordenar_estante", V, "Coloca cosas en un estante a la altura del pecho", True, tallas=ADULTOS)
def _(t):
    F = 120; s = quieto_c(t, F); a = w01(F, (0, 0), (.3, 0), (.95, 1), (1.4, 1), (2.0, 0), (4, 0)); b_ = w01(F, (0, 0), (2.0, 0), (2.65, 1), (3.1, 1), (3.8, 0), (4, 0)); dobla(s, "spine_02", 6 * a - 6 * b_, (0, 0, 1.)); mira(s, -8 + 6 * np.maximum(a, b_), 8 * b_ - 8 * a); z = 1.32 * s.S
    for l, g, w, x in (("r", -1, a, -.14), ("l", 1, b_, .14)): mano(s, l, pecho(s, g * .15, .25, -.15) * (1 - w[:, None]) + np.tile(P(x, .52 * s.S, z), (F, 1)) * w[:, None], dirp(s, -g * .12, .98, .05), dirp(s, -g * .85, .05, -.3), dirp(s, g * .75, -.2, -.65)); dedos(s, l, (34 - 14 * w, 40 - 14 * w), (38 - 14 * w, 44 - 14 * w), (12, 16))
    return s
@clip("ponerse_chaqueta", V, "Se pone una chaqueta: un brazo, el otro y la coloca")
def _(t): return enlaza_sup(t, "80_15", 1.5, 9.4, None, cabeza=2, ent=.5)
@clip("ponerse_gorro", V, "Se pone un sombrero o una gorra", util="sombrero_r")
def _(t): F = 63; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.75, 1), (1.2, 1), (1.8, 0), (2.1, 0)); mira(s, -8 * w); f = dirc(s, .35, .25, .85); return mano_en(s, "r", cara(s, -.055, .135, .115) - f * .10 * s.S, f, dirc(s, .25, -.95, .15), dirp(s, -.85, .35, -.3), w, (34, 40))


# --- calle
@clip("recoger_suelo", V, "Recoge algo pequeño del suelo")
def _(t):
    F = 72; s = quieto(t, F); S = s.S; w = w01(F, (0, 0), (.05, 0), (.90, 1), (1.15, 1), (2.1, 0), (2.4, 0)); b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[0 * w, .10 * w, -.47 * w] * S; tronco(s, 40 * w); mira(s, 4 * w); q = np.clip(w * 1.6, 0, 1); pies(s, {"l": (b["l"][0] + P(0, .14 * S, 0) * q[:, None] + np.c_[0 * w, 0 * w, .04 * np.sin(np.pi * q)], 0, b["l"][1]), "r": (b["r"][0] - P(0, .10 * S, 0) * 0, 34 * w, b["r"][1])}, k=.45); mano(s, "r", np.tile(P(-.10 * S, .30 * S, .075 * S), (F, 1)), dirm(.15, .45, -.88), dirm(.35, -.80, -.4), dirm(-.75, .1, .4), w); dedos(s, "r", (22 + 20 * suave((_T(F) - .95) / .2), 30), (26, 34), (12, 18), np.maximum(w, suave((_T(F) - .9) / .1) * .7)); mano(s, "l", s.cab("calf_l") + np.array([.01, -.06, .07]) * S, dirm(-.35, .7, -.55), dirm(0, -.35, -.95), dirm(.85, -.2, .2), w * .9); s.meta["contacto"] = [round(-.10 * S, 3), 0, round(.33 * S, 3)]; return s
@clip("tirar_papelera", V, "Tira algo a una papelera (boca a 85 cm)")
def _(t): F = 54; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.65, 1), (.95, 1), (1.5, 0), (1.8, 0)); tronco(s, 8 * w); mira(s, -16 * w, -7 * w); T = _T(F); o = suave((T - .72) / .15); mano(s, "r", np.tile(P(-.20, .45, 1.0), (F, 1)), dirm(.08, .62, -.75), dirm(.35, -.55, -.7), dirm(-.75, -.45, -.2), w); dedos(s, "r", (46 - 38 * o, 52 - 42 * o), (50 - 42 * o, 56 - 46 * o), (18 - 14 * o, 20 - 14 * o), np.maximum(w, .8 * (T < .8))); s.meta["eventos"] = [[.78, "suelta"]]; s.meta["contacto"] = [-.20, .85, .50]; return s
@clip("paraguas_espera", V, "Espera bajo el paraguas", True, util="paraguas_r")
def _(t):
    s = quieto_c(t, 180); F = 180; mira(s, 2, 12 * ruido(F, 521, 3)); from clips_movimiento import paraguas; return paraguas(s)
@clip("buscar_refugio", V, "Corre encorvado bajo la lluvia tapándose la cabeza", True, tallas=FLEXI)
def _(t): s = anda(t, "35_18", T=(.6, .9), cont=(1.2, .06), cabeza=0); tronco(s, 13); cabeza_neutra(s, .5, -14); mano_en(s, "r", cara(s, -.045, .060, .175), dirc(s, .55, .55, -.12), dirc(s, .1, .15, -.95), dirp(s, -.9, .35, .1), 1., (12, 16)); return s
@clip("mano_lluvia", V, "Extiende la mano para ver si llueve y mira al cielo")
def _(t): F = 81; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.65, 1), (1.9, 1), (2.45, 0), (2.7, 0)); mira(s, 24 * w01(F, (0, 0), (.5, 0), (1.1, 1), (1.8, 1), (2.4, 0), (2.7, 0)), 5 * w); return mano_en(s, "r", pecho(s, -.21, .34, -.04), dirp(s, .05, .98, .1), dirp(s, .1, -.05, .99), dirp(s, -.6, -.4, -.7), w, (4, 8))
@clip("dar_de_comer_aves", V, "Echa migas a las palomas", True)
def _(t):
    F = 90; s = quieto_c(t, 150).toma(np.arange(90)) if False else quieto_ciclo(t, F); k = w01(F, (0, 0), (.6, 0), (1.05, 1), (1.45, 0), (3, 0)); tronco(s, 9); mira(s, -20, 4 * onda(F, 1)); mano(s, "l", pecho(s, .11, .27, -.10), dirp(s, -.45, .85, .1), dirp(s, -.1, -.1, .97), dirp(s, .75, -.2, -.65)); dedos(s, "l", (26, 32), (28, 34), (8, 12)); p0, p1 = pecho(s, .03, .33, -.06), pecho(s, -.20, .50, -.10); f = u3(dirp(s, .55, .65, -.45) * (1 - k[:, None]) + dirp(s, -.1, .97, -.05) * k[:, None]); mano(s, "r", p0 * (1 - k[:, None]) + p1 * k[:, None] - f * .06 * s.S, f, u3(dirp(s, .2, -.4, -.9) * (1 - k[:, None]) + dirp(s, .5, .1, .8) * k[:, None]), dirp(s, -.75, -.3, -.6)); dedos(s, "r", (36 - 28 * k, 42 - 30 * k), (40 - 30 * k, 46 - 34 * k), (16 - 10 * k, 18 - 10 * k)); return s
@clip("sacar_dinero", V, "Usa un cajero: teclea y recoge el billete", tallas=ADULTOS)
def _(t):
    F = 150; s = quieto(t, F); T = _T(F); w = w01(F, (0, 0), (.05, 0), (.65, 1), (4.0, 1), (4.7, 0), (5, 0)); mira(s, -16 * w); tronco(s, 5 * w); tec = np.array([.8, 1.15, 1.5, 1.85, 2.3]); k = sum(np.exp(-((T - c) / .06) ** 2) for c in tec); x = np.interp(T, tec, [-.03, .03, 0, -.03, .04]); g = suave((T - 2.6) / .45)[:, None]; p = (P(-.06, .46, 1.12) + np.c_[x, 0 * x, -.02 * k]) * (1 - g) + P(-.02, .47, 1.20) * g; f = u3(dirm(.08, .85, -.42) * (1 - g) + dirm(.08, .98, .02) * g); mano(s, "r", p - f * .155 * s.S, f, u3(dirm(.25, -.35, -.88) * (1 - g) + dirm(.9, .0, -.35) * g), dirm(-.7, -.3, -.65), w); c = suave((T - 3.1) / .2); dedos(s, "r", (6 + 34 * c, 8 + 34 * c), (54 - 10 * c, 58 - 10 * c), (16, 20), w); s.meta["eventos"] = [[round(float(c), 2), "tecla"] for c in tec] + [[3.2, "coge"]]; return s
