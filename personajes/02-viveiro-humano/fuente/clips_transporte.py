# Coche, autobús, bicicleta y ciclomotor.
from vh import *
def _T(F): return np.arange(F) / FPS
COCHE = ADULTOS


@clip("volante_izq", B, "Conduce: gira el volante a la izquierda y lo devuelve", util="volante", tallas=COCHE)
def _(t): return _gira_vol(t, 1)
@clip("volante_der", B, "Conduce: gira el volante a la derecha y lo devuelve", util="volante", tallas=COCHE)
def _(t): return _gira_vol(t, -1)
def _gira_vol(t, g): F = 96; s = quieto(t, F); w = w01(F, (0, 0), (.1, 0), (1.1, 1), (1.7, 1), (2.8, 0), (3.2, 0)); en_coche(s, giro_v=g * 62 * w); mira(s, 0, g * 17 * w); s.gira("spine_01", giro([0, 1., 0], G(g * 3) * w)); volante(s, g * 62 * w); s.meta["volante_grados"] = [round(float(x), 1) for x in g * 62 * w]; return s
@clip("mirar_retrovisor", B, "Conduce: consulta el retrovisor interior y el izquierdo", util="volante", tallas=COCHE)
def _(t): F = 96; s = quieto(t, F); a = w01(F, (0, 0), (.1, 0), (.4, 1), (1.0, 1), (1.3, 0), (3.2, 0)); b = w01(F, (0, 0), (1.4, 0), (1.7, 1), (2.4, 1), (2.8, 0), (3.2, 0)); en_coche(s); mira(s, 9 * a - 4 * b, -24 * a + 40 * b); return s
@clip("marcha_atras", B, "Conduce marcha atrás: se vuelve a mirar y apoya el brazo en el otro asiento", True, util="volante", tallas=COCHE)
def _(t):
    F = 120; s = quieto_ciclo(t, F); en_coche(s, vol=False); [dobla(s, n, -13, (0, 0, 1.)) for n in ("spine_01", "spine_02", "spine_03")]; mira(s, -2, -66 + 5 * onda(F, 1)); volante(s, 5 * ruido(F, 601, 2)); c = np.array([AS[0] - .66, AS[1] + .26, 1.13]); mano(s, "r", np.tile(c, (F, 1)), np.array([-.55, .80, .05]), np.array([.1, -.15, -.95]), np.array([-.5, -.1, -.8])); dedos(s, "r", (24, 30), (28, 34), (8, 10)); return s
@clip("arrancar_coche", B, "Se pone el cinturón y arranca", util="volante", tallas=COCHE)
def _(t):
    F = 132; s = quieto(t, F); T = _T(F); en_coche(s, vol=False); a = w01(F, (0, 0), (.1, 0), (.6, 1), (.8, 1), (1.7, .9), (2.0, 0), (4.4, 0)); u = suave((T - .7) / .85)[:, None]; mira(s, -13 * a, 26 * a * (1 - 1.5 * u[:, 0])); volante(s, 0, np.clip((T - 3.5) / .5, 0, 1) + 0 * T)
    hb, he = pecho(s, .20, .04, .20), s.cab("pelvis") + np.array([-.17, -.05, .02]) * s.S; p = hb * (1 - u) + he * u + dirp(s, 0, 1, 0) * (.14 * np.sin(np.pi * u[:, 0]) * s.S)[:, None]; mano(s, "r", p - dirp(s, .3, .1, .4) * .06, u3(dirp(s, .85, -.1, .5) * (1 - u) + dirp(s, -.3, .2, -.9) * u), u3(dirp(s, 0, -1, 0) * (1 - u) + dirp(s, .8, -.3, 0) * u), dirp(s, -.75, .3, -.6), a); dedos(s, "r", (44, 50), (48, 54), (18, 22), a)
    b = w01(F, (0, 0), (2.1, 0), (2.7, 1), (3.1, 1), (3.6, 0), (4.4, 0)); f = dirm(.35, .92, -.1); q = P(AS[0] - .24 - AS[0] * 0, .52, .80); mano(s, "r", np.tile(q, (F, 1)) - f * .15 * s.S, f, dirm(.3, -.2, -.9), dirm(-.75, -.2, -.6), b); dedos(s, "r", (6, 8), (50, 56), (18, 22), b); volante(s, 0, w01(F, (0, 0), (3.3, 0), (4.1, 1), (4.4, 1))); mano_l = w01(F, (0, 0), (2.0, 0), (2.7, 1), (4.4, 1)); s.meta["eventos"] = [[1.62, "cinturon"], [2.85, "arranque"]]; return s
@clip("copiloto", B, "Viaja de pasajero en el asiento de la derecha", True, tallas=COCHE, util="volante")
def _(t): F = 180; s = quieto_c(t, F); en_coche(s, vol=False); mira(s, -1, 20 * ruido(F, 602, 3)); return regazo(s)
@clip("pasajero_nino", B, "Niño sentado en el coche, mirando por la ventanilla y balanceando los pies", True, tallas=("nino", "adolescente"), asiento=ASIENTO)
def _(t):
    F = 150; s = base_sentado(t, F, tr=-7.); mira(s, 2, 34 * ruido(F, 603, 3)); X = pies_sentado(s); k = onda(F, 5); pies(s, {l: (np.tile(X[l][0], (F, 1)) + np.c_[0 * k, -.05 * k * g, .012 * np.abs(k)], X[l][1] - 6 * k * g, X[l][2]) for l, g in (("l", 1), ("r", -1))}); return regazo(s)
@clip("autobus_sentado", B, "Viaja sentado en el autobús, mira por la ventanilla y se mece", True, asiento=ASIENTO)
def _(t): F = 180; s = base_sentado(t, F, tr=1.); r = ruido(F, 604, 5); s.gira("spine_01", giro([0, 1., 0], G(2.2) * r)); tronco(s, 1.2 * ruido(F, 605, 4)); g = curva(F, [(0, 10), (1.2, 42), (3.4, 47), (4.4, 12), (5.2, -4), (6, 10)], 3); mira(s, 0, g, -r); return s
@clip("autobus_dormido", B, "Se queda dormido en el asiento", True, asiento=ASIENTO)
def _(t): F = 180; s = base_sentado(t, F, tr=9.); r = ruido(F, 606, 4); s.gira("spine_01", giro([0, 1., 0], G(4 + 1.4 * r))); k = w01(F, (0, 0), (3.6, 0), (4.6, 1), (4.85, 0), (6, 0)); mira(s, -30 - 6 * k, 5, 11 + 2 * r); return s
@clip("pulsar_parada", B, "Pide parada pulsando el botón de la barra")
def _(t): F = 51; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.55, 1), (.80, 1), (1.4, 0), (1.7, 0)); mira(s, 4 * w, -11 * w); h = min(1.42, .84 * cuerpo(t)["alt"]); f = dirm(-.25, .93, .28); mano(s, "r", np.tile(P(-.27, .42, h), (F, 1)) - f * .165 * s.S, f, dirm(.55, .2, -.8), dirm(-.75, -.15, -.65), w); dedos(s, "r", (4, 6), (54, 60), (18, 22), w); s.meta["eventos"] = [[.66, "pulsa"]]; s.meta["contacto"] = [-.27, round(h, 3), .42]; return s
@clip("validar_billete", B, "Pasa la tarjeta por la validadora al subir (a 1,15 m)", util="billete_r")
def _(t): F = 54; s = quieto(t, F); w = w01(F, (0, 0), (.05, 0), (.60, 1), (.95, 1), (1.5, 0), (1.8, 0)); tronco(s, 4 * w); mira(s, -13 * w, -6 * w); f = dirm(.12, .95, -.12); mano(s, "r", np.tile(P(-.14, .40, 1.17), (F, 1)) - f * .13 * s.S, f, dirm(.15, -.1, -.98), dirm(-.7, -.25, -.7), w); dedos(s, "r", (30, 34), (36, 42), (14, 18), w); s.meta["eventos"] = [[.75, "valida"]]; s.meta["contacto"] = [-.14, 1.13, .44]; return s
@clip("autobus_frenazo", B, "De pie en el autobús, aguanta un frenazo agarrado a la barra", util="barra")
def _(t): q = haz("autobus_de_pie", t); F = 60; s = q.toma(np.arange(F)); T = _T(F); k = gaussian_filter1d(np.interp(T, [0, .25, .5, .85, 1.2, 2], [0, 0, 1, -.35, .1, 0]), 2); A = s.cab("hand_r").copy(); H = s.R[:, IH["hand_r"]].copy(); b = {l: bola0(s, l) for l in LADOS}; s.pel += np.c_[0 * k, -.085 * k, -.02 * np.abs(k)] * s.S; tronco(s, 11 * k); pies(s, {l: (b[l][0], 9 * np.maximum(k, 0) * (l == "r"), b[l][1]) for l in LADOS}); mira(s, -4 * k); s.ik("upperarm_r", "lowerarm_r", "hand_r", A, s.cab("lowerarm_r") - s.cab("upperarm_r")); s.gira("hand_r", H @ T_(s.R[:, IH["hand_r"]])); s.meta["enlaza"] = dict(clip="autobus_de_pie", fase=round(F / q.F, 3)); return s


# --- bicicleta: el origen del personaje queda en el suelo bajo el sillín
def medidas_bici(s):
    S = s.S; nino = s.talla == "nino"; pz, r = (.235, .13) if nino else (.285, .17); py = .17 * S; L = np.linalg.norm(s.o[IH["calf_l"]]) + np.linalg.norm(s.o[IH["foot_l"]]); v = puntos_pie(s, "l")[1]; ank = np.array([0, -(py) - v[1], pz - r - v[2]]); hz = ank[2] + np.sqrt((.955 * L) ** 2 - ank[1] ** 2); dz = s.h[IH["pelvis"]][2] - s.h[IH["thigh_l"]][2]; pel = hz + dz; sil = pel - .095 * S; return dict(pz=pz, r=r, py=py, pel=pel, sil=sil, man=(.235 * S ** .5, .60 * S, sil + .11 * S))
def manillar(s, m, w=1.):
    for l, g in (("l", 1), ("r", -1)): agarra(s, l, np.tile(P(g * m[0], m[1], m[2]), (s.F, 1)), [-g, 0, 0], np.array([0, -.90, -.35]), np.array([g * .75, .35, -.60]), .016, w, k=.085, cierre=(54, 60))
    return s
def ficha_bici(B_, gira=False, fase=0.): return dict(sillin=[0, round(B_["sil"], 3), -.04], manillar=[round(B_["man"][0], 3), round(B_["man"][2], 3), round(B_["man"][1], 3)], pedalier=[0, B_["pz"], round(B_["py"], 3)], biela=B_["r"], gira=gira, fase=round(fase, 4))
def en_bici(t, F, fi, incl=30.):
    s = quieto_ciclo(t, F); s.R = inter(np.broadcast_to(orto(s.R.mean(0)), s.R.shape), s.R, .25); B_ = medidas_bici(s); S = s.S; fi = np.broadcast_to(fi, (F,)); s.pel = np.tile([0, .03 * S, B_["pel"]], (F, 1)) + np.c_[.010 * np.sin(fi), 0 * fi, .004 * np.cos(2 * fi)] * S; s.gira("pelvis", giro([1., 0, 0], G(incl * .55) * np.ones(F))); s.gira("pelvis", giro([0, 1., 0], G(2.2) * np.sin(fi))); tronco(s, incl * .9, (.4, .35, .25)); X = {}
    for l, g, d in (("l", 1, 0), ("r", -1, np.pi)): a = fi + d; X[l] = (P(g * .105, B_["py"], B_["pz"]) + np.c_[0 * a, -B_["r"] * np.sin(a), B_["r"] * np.cos(a) + .012], 9 + 13 * np.sin(a - 1.9), g * 2)
    pies(s, X, k=.75); mira(s, incl * 1.0); manillar(s, B_["man"]); return s, B_
@clip("bici_pedalear", B, "Pedalea a ritmo tranquilo (unos 15 km/h)", True, util="bici")
def _(t): F = 30; fi = 2 * np.pi * np.arange(F) / F; s, B_ = en_bici(t, F, fi); s.meta["bici"] = ficha_bici(B_, True); return s
@clip("bici_rodar", B, "Se deja llevar en la bicicleta sin pedalear", True, util="bici")
def _(t): F = 120; s, B_ = en_bici(t, F, np.pi / 2 * np.ones(F)); mira(s, 0, 12 * ruido(F, 611, 2)); s.meta["bici"] = ficha_bici(B_, False, np.pi / 2); return s
def a_horcajadas(t, F):
    s = quieto_ciclo(t, F) if F >= 100 else quieto(t, F); B_ = medidas_bici(s); S = s.S; av = .20 * S; s.pel += np.array([0, -av, -.02 * S]); tronco(s, 17); mira(s, 14); pies(s, {l: (P(g * .17 * S, av + .10 * S, 0), 0, g * 7) for l, g in (("l", 1), ("r", -1))}, k=.5); manillar(s, B_["man"]); return s, B_
@clip("bici_parado", B, "Parado con la bicicleta entre las piernas, los dos pies en el suelo", True, util="bici")
def _(t): F = 150; s, B_ = a_horcajadas(t, F); mira(s, 0, 17 * ruido(F, 612, 3)); s.meta["bici"] = ficha_bici(B_, False, np.pi / 2); return s
def monta(t):
    F = 66; q, B_ = a_horcajadas(t, 1 if False else 100); q = q.toma([0]); s = quieto(t, F); S = s.S; T = _T(F); x0 = .46 * S; s.pel += np.array([x0, -.16 * S, 0]); b = {l: bola0(quieto(t, F), l) for l in LADOS}; b = {l: (b[l][0] + np.array([x0, -.16 * S, 0]), b[l][1]) for l in LADOS}; f1 = {l: bola0(q, l) for l in LADOS}; w = suave((T - .30) / 1.15); p0 = s.pel.copy(); s.pel = p0 * (1 - w[:, None]) + q.pel * w[:, None]; s.pel[:, 2] += .025 * S * np.sin(np.pi * w); s.pel[:, 0] += .05 * S * np.sin(np.pi * w); u = np.clip((T - .22) / 1.15, 0, 1); K = [(0, b["r"][0]), (.28, np.array([.30 * S, .52 * S, .42 * S])), (.52, np.array([-.02, .66 * S, B_["sil"] + .13])), (.75, np.array([-.27 * S, .40 * S, .45 * S])), (1, f1["r"][0])]; from scipy.interpolate import PchipInterpolator as Pch; xr = Pch([k[0] for k in K], np.array([k[1] for k in K]))(suave(u) * .5 + u * .5); al = np.sin(np.pi * u); ul = np.clip((T - 1.30) / .45, 0, 1); xl = b["l"][0] * (1 - suave(ul)[:, None]) + f1["l"][0] * suave(ul)[:, None]; xl[:, 2] += .04 * np.sin(np.pi * ul)
    tronco(s, 17 * w + 17 * al, (.45, .35, .2)); s.gira("spine_01", giro([0, 1., 0], G(9) * al)); mira(s, 14 * w + 6 * al, -6 * al); pol = {"l": np.array([.12, -1., .1]), "r": u3(np.array([-.05, -1., .1]) * (1 - al[:, None]) + np.array([-.75, -.25, .15]) * al[:, None])}; pies(s, {"l": (xl, 9 * np.sin(np.pi * ul), b["l"][1] * (1 - w) + f1["l"][1] * w), "r": (xr, 38 * al, b["r"][1] * (1 - w) + f1["r"][1] * w - 25 * al)}, polo=pol); manillar(s, B_["man"], suave(T / .28)); s.meta["bici"] = ficha_bici(B_, False, np.pi / 2); return s
@clip("bici_montar", B, "Se monta en la bicicleta por la izquierda", util="bici", tallas=FLEXI)
def _(t): return monta(t)
@clip("bici_desmontar", B, "Se baja de la bicicleta por la izquierda", util="bici", tallas=FLEXI)
def _(t): s = clips_autor.al_reves(haz("bici_montar", t), 62); s.meta = dict(haz("bici_montar", t).meta); return s


# --- ciclomotor
def en_moto(t, F, incl=0.):
    s = quieto_ciclo(t, F); S = s.S; s.R = inter(np.broadcast_to(orto(s.R.mean(0)), s.R.shape), s.R, .25); H = .76 * S ** .5; s.pel = np.tile([0, .05, H + .095 * S], (F, 1)); s.gira("pelvis", giro([1., 0, 0], -G(3) * np.ones(F))); tronco(s, 7.); m = (.30 * S ** .5, .52 * S, H + .30 * S); pies(s, {l: (P(g * .115, .47 * S, .31), 0, g * 4) for l, g in (("l", 1), ("r", -1))}, k=.6); manillar(s, m); s.meta["bici"] = dict(sillin=[0, round(H, 3), -.05], manillar=[round(m[0], 3), round(m[2], 3), round(m[1], 3)], estribo=[0, .31, round(.42 * S, 3)]); return s
@clip("moto_conducir", B, "Conduce un ciclomotor", True, util="moto", tallas=ADULTOS)
def _(t): F = 120; s = en_moto(t, F); m = s.meta; mira(s, 1, 9 * ruido(F, 621, 3)); s.meta = m; return s
@clip("moto_parado", B, "Parado en el ciclomotor con un pie en el suelo", True, util="moto", tallas=("hombre", "mujer", "robusto", "adolescente"))
def _(t):
    F = 150; s = en_moto(t, F); S = s.S; L = np.linalg.norm(s.o[IH["calf_l"]]) + np.linalg.norm(s.o[IH["foot_l"]]); s.pel += np.array([.03, -.05, 0]); X = {"r": (P(-.115, .47 * S, .31), 0, -4), "l": (P(.30 * S, .22 * S, 0), 24, 10)}; pies(s, X, k=.6); mira(s, 1, 22 * ruido(F, 622, 3)); b = s.meta["bici"]; manillar(s, (b["manillar"][0], b["manillar"][2], b["manillar"][1])); return s
