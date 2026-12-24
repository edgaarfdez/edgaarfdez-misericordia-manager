# Locomoción nueva: direcciones, ritmos, caracteres, saltos, desniveles y transporte de objetos.
from vh import *


@clip("trote", M, "Trote suave, para calentar o hacer footing", True)
def _(t): return anda(t, "16_35", T=(.6, .85), cont=(1.2, .06), cabeza=2, zancada=1.95 * s_(t), dur=.77)
@clip("esprint", M, "Carrera a fondo", True, tallas=FLEXI)
def _(t): return anda(t, "16_55", T=(.5, .8), cont=(1.5, .035), cabeza=4, zancada=2.08 * s_(t), dur=.45)
@clip("andar_atras", M, "Anda hacia atrás sin dejar de mirar al frente", True)
def _(t): return anda_hacia(t, "111_01", .8, 7.4, (1.0, 1.7))
@clip("lateral_izq", M, "Pasos laterales hacia su izquierda", True)
def _(t): return anda_hacia(t, "141_33", 1.6, 7.6, (.8, 1.7), cont=(.5, .045))
@clip("lateral_der", M, "Pasos laterales hacia su derecha", True)
def _(t): return espejo(haz("lateral_izq", t))
for _n, _a, _b, _d in (("diagonal_izq", 42, "andar", "Anda en diagonal, adelante y a su izquierda"), ("diagonal_der", -42, "andar", "Anda en diagonal, adelante y a su derecha"), ("diagonal_atras_izq", -38, "andar_atras", "Anda en diagonal, atrás y a su izquierda"), ("diagonal_atras_der", 38, "andar_atras", "Anda en diagonal, atrás y a su derecha")):
    clip(_n, M, _d, True)(lambda t, a=_a, b=_b: oblicua(t, b, a))

# --- caracteres: cada uno es otra persona u otro ánimo capturado, no una variación de velocidad
CAB = dict(andar_alegre=3, andar_triste=-13, andar_abatido=-27, andar_timido=-19, andar_seguro=1, andar_presumido=6, andar_anciano=-12, andar_rodilla_mala=-6, andar_vivo=1, andar_balanceo=2, andar_euforico=5, andar_solemne=1)          # adónde mira cada uno (grados, + arriba)
CAR = [("andar_alegre", "142_08", 2.5, 23., (.8, 1.4), "Anda contento, con el paso ligero"), ("andar_triste", "142_15", 3., 42., (1., 1.9), "Anda triste, sin ganas"), ("andar_abatido", "142_05", 4., 52., (1.2, 2.2), "Anda hundido, arrastrando el ánimo"),
       ("andar_timido", "142_19", 3., 35., (.9, 1.8), "Anda encogido, con timidez"), ("andar_seguro", "82_09", 6., None, (.9, 1.4), "Anda seguro de sí mismo"), ("andar_presumido", "142_04", 2.5, 28., (.9, 1.7), "Anda presumiendo"),
       ("andar_anciano", "142_07", 4., 64., (1.1, 2.4), "Anda encorvado, muy despacio"), ("andar_rodilla_mala", "142_12", 3., 36., (1., 2.), "Anda con dolor en la rodilla izquierda"), ("andar_vivo", "82_12", 1., None, (.7, 1.3), "Anda con energía"),
       ("andar_balanceo", "132_42", 1.3, None, (.8, 1.4), "Anda moviendo los hombros"), ("andar_euforico", "142_06", 2.2, 20., (.8, 1.5), "Anda dando casi saltos de alegría"), ("andar_solemne", "142_10", 3., 35., (.9, 1.8), "Anda erguido y ceremonioso")]
for _n, _c, _a, _b, _T, _d in CAR: clip(_n, M, _d, True, tallas=("mayor", "mayora", "hombre", "mujer", "robusto") if _n == "andar_anciano" else None)(lambda t, c=_c, a=_a, b=_b, T=_T, h=CAB[_n]: cabeza_neutra(anda(t, c, a, b, T=T, cabeza=0), .75, h))
@clip("andar_cansado", M, "Anda agotado: hombros caídos, cabeza baja y paso corto", True)
def _(t):
    s = anda(t, "07_04", cabeza=0, zancada=1.05 * s_(t), dur=1.5, tronco=9); brazos_k(s, .55, 1); cabeza_neutra(s, .6, -16)
    for l, g in (("l", 1), ("r", -1)): s.gira(f"clavicle_{l}", giro(fre(s), G(g * 5) * np.ones(s.F))); s.gira(f"clavicle_{l}", giro(s.R[:, IH["spine_03"]] @ np.array([0, 0, 1.]), G(-g * 6) * np.ones(s.F)))
    s.gira("spine_01", giro([0, 1., 0], G(3.5) * onda(s.F, 1, .1))); relaja(s, a=5); return s


# --- agachado
def agacha(s, w, k=.34):
    b = {l: bola0(s, l) for l in LADOS}; S = s.S; s.pel += np.c_[0 * w, .10 * S * w, -k * S * w]; z = np.c_[0 * w, 0 * w, .045 * S * 4 * w * (1 - w)]; pies(s, {"l": (b["l"][0] + P(.02 * S, .10 * S, 0) * w[:, None] + z * .6, 0, b["l"][1] + 4 * w), "r": (b["r"][0] + P(-.02 * S, -.10 * S, 0) * w[:, None] + z, 16 * w, b["r"][1] - 4 * w)}, k=.45); tronco(s, 34 * w, (.4, .35, .25)); mira(s, 27 * w)
    for l, g in (("l", 1), ("r", -1)): mano(s, l, pecho(s, g * .17, .26, -.17), dirp(s, -g * .25, .93, .1), dirp(s, -g * .6, 0, -.75), dirp(s, g * .8, -.35, -.5), w * .85); dedos(s, l, (18, 22), (22, 26), (6, 8), w)
    return s
@clip("agacharse", M, "Se agacha y queda en guardia baja", False)
def _(t): F = 24; s = quieto(t, F); return agacha(s, suave((np.arange(F) - 2) / 19.))
@clip("agachado", M, "Agachado, quieto", True)
def _(t): F = 120; s = quieto_ciclo(t, F); s.R = inter(np.broadcast_to(orto(s.R.mean(0)), s.R.shape), s.R, .5); agacha(s, np.ones(F)); mira(s, 1.5 * ruido(F, 201), 7 * ruido(F, 202, 3)); return s
@clip("incorporarse_agachado", M, "Se pone de pie desde agachado", False)
def _(t): F = 26; s = quieto(t, F); return agacha(s, 1 - suave((np.arange(F) - 2) / 21.))
@clip("andar_agachado", M, "Anda agachado", True, tallas=FLEXI)
def _(t): return anda(t, "136_09", 1.6, None, T=(.9, 1.8), cabeza=10)


# --- saltos
@clip("saltar", M, "Salta en el sitio", False, tallas=FLEXI)
def _(t): return accion(t, "16_01", .35, 2.3, cont=(.6, .035), ini=.2, fin=.3)
@clip("saltar_alto", M, "Salta en el sitio con fuerza", False, tallas=FLEXI)
def _(t): return accion(t, "16_03", .7, 3.0, cont=(.6, .035), ini=.2, fin=.3)
@clip("saltar_adelante", M, "Salta hacia delante con los pies juntos", False, tallas=FLEXI, raiz=True)
def _(t): return accion(t, "16_05", .35, 2.1, cont=(.6, .035), desp=True, ini=.2, fin=.3)
@clip("saltar_corriendo", M, "Salta un obstáculo sin dejar de correr", False, tallas=FLEXI, raiz=True)
def _(t):
    s = suelo(adapta("127_27", t, .1, 1.75, cabeza=2).copia()); s.mundo(giro([0, 0, 1.], -rumbo(s, 6).mean())); s.pel[:, :2] -= s.pel[0, :2] - [0, s.h[1][1]]; c = haz("correr", t); f = rasgos(repite_en_sitio(c, 3))[c.F:2 * c.F]; g = rasgos(s)
    k0, k1 = int(((f - g[2]) ** 2).sum(1).argmin()), int(((f - g[-3]) ** 2).sum(1).argmin()); llega(s, amolda(c, (k0 - 2) % c.F, s, 0), 0, False, .22); llega(s, amolda(c, (k1 + 2) % c.F, s, -1), 0, True, .22); apoya(s, C=contactos(s, 1.6, .05)); bolas(s); relaja(s); s.pel[:, :2] -= s.pel[0, :2] - [0, s.h[1][1]]; raiz(s, .2, False); s.meta.update(enlaza=dict(clip="correr", fase=round(((k1 + 2) % c.F) / c.F, 3)), fuente="127_27"); return s
def _salto(t):
    """Salto en tres piezas para que el juego decida cuánto dura el vuelo."""
    s = haz("saltar_alto", t); z = np.min([s.cab(f"foot_{l}")[:, 2] for l in LADOS], 0) - s.h[IH["foot_l"]][2]; air = np.where(z > .075 * s.S)[0]; return s, int(air[0]), int(z.argmax()), int(air[-1])
@clip("salto_impulso", M, "Salto por partes: flexión y despegue", False, tallas=FLEXI)
def _(t): s, a, p, b = _salto(t); q = s.toma(np.arange(max(a - 17, 0), a)); q.meta = dict(fuente="16_03"); return q
@clip("salto_aire", M, "Salto por partes: en el aire, se mantiene mientras dure", True, tallas=FLEXI)
def _(t):
    s, a, p, b = _salto(t); F = 24; q = s.toma(np.full(F, p)); r = onda(F, 1); q.pel = np.tile(s.pel[p], (F, 1)); q.pel[:, 2] = s.h[1][2] + .02
    for l, g in (("l", 1), ("r", -1)): dobla(q, f"thigh_{l}", -16 - 3 * r * g, ref="pelvis"); dobla(q, f"calf_{l}", 24 + 4 * r * g, ref="pelvis"); q.gira(f"upperarm_{l}", giro(fre(q), G(-g * (14 + 3 * r))))
    q.meta = dict(fuente="16_03"); return q
@clip("salto_aterriza", M, "Salto por partes: toca suelo, amortigua y se endereza", False, tallas=FLEXI)
def _(t):
    s, a, p, b = _salto(t); q = s.toma(np.arange(b + 1, min(b + 26, s.F))); z = np.min([(q.cab(f"foot_{l}") + ap(q.R[:, IH[f"foot_{l}"]], np.broadcast_to(p_, (q.F, 3))))[:, 2] for l in LADOS for p_ in puntos_pie(q, l)[:2]], 0); q.pel[:, 2] -= np.maximum(z, 0) * (np.arange(q.F) < 5); q.meta = dict(fuente="16_03"); return q
@clip("aterrizar_fuerte", M, "Cae desde alto: se encoge del todo y se levanta", False, tallas=FLEXI)
def _(t):
    F = 48; s = quieto(t, F); T = np.arange(F) / FPS; w = np.interp(T, [0, .16, .34, 1.35, 1.6], [.25, 1, 1, 0, 0]); w = gaussian_filter1d(w, 2.2, mode="nearest"); return agacha(s, w, .46)


# --- giros
@clip("girar_45_izq", M, "Gira 45° a su izquierda sin avanzar", raiz=True)
def _(t): return en_sitio(t, "69_17", 45, .6, 2.55, 1.1)
@clip("girar_45_der", M, "Gira 45° a su derecha sin avanzar", raiz=True)
def _(t): return en_sitio(t, "69_19", -45, .6, 2.6, 1.1)
def _curva(t, clave, ang, c="correr"):
    s = suelo(adapta(clave, t, 0, None, cabeza=2).copia()); s.mundo(giro([0, 0, 1.], -rumbo(s, 4)[0])); s.pel[:, :2] -= s.pel[0, :2] - [0, s.h[1][1]]; clips_captura.gira_yaw(s, ang); apoya(s, C=contactos(s, 1.4, .055)); bolas(s); relaja(s); raiz(s); s.meta.update(giro_final=ang, fuente=clave); return s
@clip("correr_giro_izq", M, "Corre y cambia de dirección 90° a su izquierda", raiz=True, tallas=FLEXI)
def _(t): return _curva(t, "16_41", 90)
@clip("correr_giro_der", M, "Corre y cambia de dirección 90° a su derecha", raiz=True, tallas=FLEXI)
def _(t): return _curva(t, "16_43", -90)
@clip("frenazo", M, "Se detiene de golpe en plena carrera", raiz=True, tallas=FLEXI)
def _(t): return transita(t, "127_05", .0, 2.4, "correr", False, cont=(1.0, .06), dur=.25)


# --- desniveles
@clip("subir_bordillo", M, "Sube un bordillo de 15 cm sin parar", raiz=True, alto=.15)
def _(t): c = haz("andar", t); s = desnivel(t, "andar", lambda y, e=_borde(c): .15 if y > e else 0.); s.meta["borde_z"] = round(float(_borde(c)), 3); return s
@clip("bajar_bordillo", M, "Baja un bordillo de 15 cm sin parar", raiz=True, alto=.15)
def _(t): c = haz("andar", t); s = desnivel(t, "andar", lambda y, e=_borde(c): -.15 if y > e else 0.); s.meta["borde_z"] = round(float(_borde(c)), 3); return s
def _borde(c):
    """Punto a mitad de camino entre dos huellas consecutivas, para que ningún pie quede a caballo."""
    v = c.vel / FPS; y = []
    for l in LADOS:
        x = -c.cab(f"foot_{l}")[:, 1] + np.arange(c.F) * v; ct = c.contacto[l].any(0)
        for i, j in tramos(np.tile(ct, 3)):
            q = np.arange(i, j); y.append(np.median(-c.cab(f"foot_{l}")[q % c.F, 1] + q * v) + .05 * c.S)
    y = np.unique(np.round(y, 2)); y = y[(y > c.vel * c.F / FPS * .9)]; return (y[0] + y[1]) / 2 + .02
@clip("andar_irregular", M, "Anda sobre empedrado o hierba: cada pie busca su apoyo", True)
def _(t):
    L = haz("andar_lento", t).vel * haz("andar_lento", t).F / FPS * 4; h = np.array([.0, .028, -.016, .034, .008, -.022, .020, -.010]); f = lambda y: float(h[int(np.floor((y % L) / L * 8 + .5)) % 8]) * s_(t); s = desnivel(t, "andar_lento", f, 4, desp=False); r = ruido(s.F, 211, 6)
    s.gira("spine_01", giro([0, 1., 0], G(2.4) * r)); mira(s, -13 + 2 * ruido(s.F, 212, 4), 3 * r)
    for l, g in (("l", 1), ("r", -1)): s.gira(f"upperarm_{l}", giro(fre(s), G(-g * (7 + 4 * r * g))))
    return s
@clip("subir_escaleras_rapido", M, "Sube escaleras deprisa", True, tallas=FLEXI)
def _(t): s = escalera(t, True, dur=.80); brazos_k(s, 1.5, 4); return s
@clip("bajar_escaleras_rapido", M, "Baja escaleras deprisa", True, tallas=FLEXI)
def _(t): s = escalera(t, False, dur=.74); brazos_k(s, 1.5, 6); return s
def baranda(s, sube, g=-1):
    l = "l" if g > 0 else "r"; F = s.F; o = onda(F, 1, .1); H = .90 + (.30 if sube else .10); p = np.c_[np.full(F, g * .37), -(.34 + .03 * o), np.full(F, H)]; e = u3(np.array([0, -1., .55 if sube else -.55])); mano(s, l, p + np.array([0, 0, .035]), e, np.array([0, 0, -1.]), np.array([g * .75, .5, -.35])); dedos(s, l, (26, 30), (30, 34), (14, 18)); s.meta["pasamanos"] = [round(g * .37, 3), .90]; return s
@clip("subir_escaleras_pasamanos", M, "Sube despacio agarrado al pasamanos de la derecha", True, tallas=ADULTOS)
def _(t): s = escalera(t, True, dur=1.75); brazos_k(s, .5); return baranda(s, True)
@clip("bajar_escaleras_pasamanos", M, "Baja despacio agarrado al pasamanos de la derecha", True, tallas=ADULTOS)
def _(t): s = escalera(t, False, dur=1.65); brazos_k(s, .5); return baranda(s, False)


# --- tropezar y equilibrio
@clip("tropezar", M, "Tropieza andando y se rehace", raiz=True, tallas=("hombre", "mujer", "robusto", "adolescente", "nino", "mayor", "mayora"))
def _(t):
    c = haz("andar", t); F = 3 * c.F; s = c.toma(np.arange(F) % c.F); T = np.arange(F) / FPS; v = c.vel / FPS; y = -c.cab("foot_r")[:, 1]; k0 = c.F + int(np.argmin(np.abs(np.gradient(y) - np.gradient(y).max()))); t0 = k0 / FPS; q = lambda a, b, d=.18: np.clip(np.minimum((T - t0 - a) / d, (t0 + b - T) / d), 0, 1); w = suave(np.exp(-((T - t0 - .30) / .24) ** 2)); X = {l: (s.cab(f"foot_{l}"), s.R[:, IH[f"foot_{l}"]].copy()) for l in LADOS}
    s.pel[:, 2] -= .055 * s.S * w; s.pel[:, 1] -= .10 * s.S * w; tronco(s, 30 * w, (.45, .3, .25)); mira(s, 10 * w)
    for l in LADOS: x, Rf = X[l]; x = x + np.c_[0 * w, -.09 * s.S * w * (~c.contacto[l].any(0))[np.arange(F) % c.F], 0 * w]; pierna(s, l, x, Rf, .3)
    for l, g in (("l", 1), ("r", -1)): s.gira(f"upperarm_{l}", giro(fre(s), G(-g * 46 * w))); s.gira(f"upperarm_{l}", giro(lat(s), G(-30 * w * (1 if g > 0 else .5)))); s.gira(f"lowerarm_{l}", giro(lat(s), G(-22 * w)))
    av = np.arange(F) * v; s.pel = s.pel + np.c_[0 * av, -av, 0 * av]; s.root = np.c_[0 * av, -av, 0 * av]; s.vel = 0.; s.meta = dict(fuente=c.meta["fuente"], enlaza=dict(clip="andar", fase=0.)); relaja(s); return s
@clip("recuperar_equilibrio", M, "Pierde el equilibrio de pie, bracea y se rehace")
def _(t):
    F = 66; s = quieto(t, F); T = np.arange(F) / FPS; w = np.exp(-((T - .75) / .42) ** 2); o = np.sin(2 * np.pi * (T - .2) * 1.55) * w; b = {l: bola0(s, l) for l in LADOS}; u = np.clip((T - .42) / .36, 0, 1); u2 = np.clip((T - 1.45) / .45, 0, 1); q = suave(u) * (1 - suave(u2)); x = b["r"][0] + np.outer(q, [-.17 * s.S, -.05, 0]); x[:, 2] = .07 * s.S * (np.sin(np.pi * u) + .7 * np.sin(np.pi * u2)); s.pel += np.c_[-.055 * w + .03 * o, .02 * o, -.045 * w] * s.S
    pies(s, {"l": (b["l"][0], 0, b["l"][1]), "r": (x, 10 * np.sin(np.pi * u), b["r"][1] - 8 * q)}); s.gira("spine_01", giro([0, 1., 0], G(13) * o)); tronco(s, 9 * w + 6 * o); mira(s, -8 * w, -6 * o)
    for l, g in (("l", 1), ("r", -1)): s.gira(f"upperarm_{l}", giro(fre(s), G(-g * (58 * w + 16 * o * g)))); s.gira(f"upperarm_{l}", giro(lat(s), G(-26 * o * g))); s.gira(f"lowerarm_{l}", giro(lat(s), G(-20 * w)))
    return s
@clip("recuperar_aliento", M, "Recupera el aliento con las manos en las rodillas", True)
def _(t):
    F = 90; s = quieto_ciclo(t, F); r = onda(F, 2); b = {l: bola0(s, l) for l in LADOS}; S = s.S; s.pel += np.array([0, .13, -.085]) * S; s.gira("pelvis", giro([1., 0, 0], G(24) * np.ones(F))); pies(s, {"l": (b["l"][0] + P(.05 * S, 0, 0), 0, 12), "r": (b["r"][0] - P(.05 * S, 0, 0), 0, -12)}, k=.5); tronco(s, 34 + 3 * r, (.4, .35, .25)); mira(s, 24 - 2.5 * r)
    for l, g in (("l", 1), ("r", -1)): K = s.cab(f"calf_{l}"); mano(s, l, K + np.array([g * .015, -.030, .125]) * S, u3(np.array([-g * .15, -.45, -.88])), u3(np.array([-g * .05, .88, -.45])), np.array([g * .9, -.2, .2])); dedos(s, l, (24, 28), (28, 32), (10, 12)); s.gira(f"clavicle_{l}", giro(fre(s), G(-g * 3 * r)))
    return s
@clip("levantarse_suelo", M, "Se levanta del suelo después de una caída", False, tallas=FLEXI)
def _(t):
    s = suelo(adapta("140_08", t, .2, 6.3, cabeza=2).copia(), 2); y = rumbo(s, 4)[-1]; s.mundo(giro([0, 0, 1.], -y)); s.pel[:, :2] -= s.pel[-1, :2] - [0, s.h[1][1]]; q = haz("espera", t); llega(s, amolda(q, 0, s, -1), 0, True, .6); z = np.min(s.fk()[:, [IH[n] for n in ("head", "pelvis", "spine_03", "hand_l", "hand_r", "calf_l", "calf_r")], 2] - np.array([.085, .095, .105, .02, .02, .055, .055]) * s.S, 1); s.pel[:, 2] += gaussian_filter1d(np.maximum(-z, 0), 3); relaja(s); s.meta["fuente"] = "140_08"; return s


# --- andar llevando o empujando cosas
@clip("andar_bolsillos", M, "Anda con las manos en los bolsillos", True)
def _(t): s = anda(t, "35_01", cabeza=4); cabeza_neutra(s, .6, -2); [bolsillo(s, l) for l in LADOS]; return s
@clip("andar_frio", M, "Anda encogido de frío, abrazándose", True)
def _(t): s = anda(t, "07_01", cabeza=0, zancada=1.12 * s_(t), dur=1.0); cabeza_neutra(s, .5, -9); tronco(s, 8); r = onda(s.F, 6) * .5; dobla(s, "spine_03", r, (0, 0, 1.)); [s.gira(f"clavicle_{l}", giro(fre(s), G(-g * 8) * np.ones(s.F))) for l, g in (("l", 1), ("r", -1))]; return brazos_cruzados(s)
def _dos(s, x, y, z, e, util=None):
    for l, g in (("l", 1), ("r", -1)): agarra(s, l, pecho(s, g * x, y, z), e if np.ndim(e) else [0, 0, 1.], dirp(s, -g * .1, .95, -.1), dirp(s, g * .8, -.3, -.5), .015)
    return s
@clip("empujar_carrito", M, "Empuja un carrito de la compra, una silla de paseo o un carro de mano a 1 m de alto", True, util="carrito", alto=1.0)
def _(t):
    s = anda(t, "07_04", cabeza=2, dur=1.25); brazos_k(s, .2); cabeza_neutra(s, .5, -4); tronco(s, 5); h = min(1.0, .60 * cuerpo(t)["alt"])
    for l, g in (("l", 1), ("r", -1)): agarra(s, l, np.tile(P(g * .19 * s.S ** .5, .47 * s.S, h), (s.F, 1)), [-g, 0, 0], np.array([0, -.95, .2]), dirp(s, g * .8, -.35, -.5), .016)
    s.meta["manillar"] = [0, round(h, 3), round(.47 * s.S, 3)]; return s
@clip("empujar_pesado", M, "Empuja con el cuerpo un objeto pesado", True, tallas=("hombre", "mujer", "robusto", "adolescente"))
def _(t):
    s = anda(t, "81_05", 2.2, 10., T=(1.1, 2.4), cabeza=6, tronco=-14); cabeza_neutra(s, .6, -4)
    for l, g in (("l", 1), ("r", -1)): y_ = -s.cab(f"upperarm_{l}")[:, 1].mean() + .36 * s.S; z_ = s.cab(f"upperarm_{l}")[:, 2].mean() + .02 * s.S; mano(s, l, np.tile(P(g * .20, y_, z_), (s.F, 1)), np.array([-g * .15, -.25, .95]), np.array([0, -1., -.1]), np.array([g * .8, .2, -.6])); dedos(s, l, (4, 8), (6, 10), (0, 2))
    s.meta["contacto_manos_z"] = round(float(y_ + .03), 3); return s
@clip("andar_dos_bolsas", M, "Vuelve de la compra con una bolsa en cada mano", True, util="bolsas")
def _(t):
    s = anda(t, "07_04", cabeza=4, dur=1.22); brazos_k(s, .5); F = s.F; o = onda(F, 1, .25)
    for l, g in (("l", 1), ("r", -1)): A = s.cab(f"upperarm_{l}"); L = (np.linalg.norm(s.o[IH[f"lowerarm_{l}"]]) + np.linalg.norm(s.o[IH[f"hand_{l}"]])) * .985; d = u3(np.c_[np.full(F, g * .17), .02 + .045 * o * g, -np.ones(F)]); mano(s, l, A + d * L, dirm(g * .03, .06, -1), dirm(-g, 0, 0), dirm(g * .3, -.9, 0), clav=0); dedos(s, l, (62, 66), (66, 70), (22, 28)); s.gira(f"clavicle_{l}", giro(fre(s), G(g * 3) * np.ones(F)))
    return s
@clip("andar_paraguas", M, "Anda con el paraguas abierto en la mano derecha", True, util="paraguas_r")
def _(t): s = anda(t, "35_01", cabeza=4); return paraguas(s)
def paraguas(s, w=1.):
    e = u3(s.R[:, IH["spine_03"]] @ np.array([.10, -.10, 1.])); agarra(s, "r", pecho(s, -.13, .24, -.03), e, dirp(s, .55, .80, .05), dirp(s, -.72, -.1, -.68), .014, w); return s
@clip("andar_bandeja", M, "Camarero: anda con una bandeja sobre la mano izquierda", True, util="bandejaH", tallas=ADULTOS)
def _(t): s = anda(t, "07_01", cabeza=4, dur=1.05); cabeza_neutra(s, .5, 0); return bandeja(s)
def bandeja(s): p = pecho(s, .30, .10, .17); mano(s, "l", p, dirp(s, .95, .30, .03), np.array([0, 0, 1.]), dirp(s, .20, .30, -.95)); dedos(s, "l", (4, 6), (6, 8), (0, 0)); m = ap(s.R[:, IH["hand_l"]], np.array([.085, 0, 0]) * s.S); s.obj = s.cab("hand_l") + m + np.array([0, 0, .045]) * s.S; f = s.R[:, IH["spine_03"]] @ np.array([0, -1., 0]); a = np.arctan2(f[:, 0], -f[:, 1]); s.R[:, IH["objeto"]] = giro([0, 0, 1.], a) if np.ndim(a) else s.R[:, 0]; return s      # la bandeja va a nivel, apoyada en la palma
@clip("pasear_perro", M, "Pasea con la correa en la mano derecha", True, util="correa_r")
def _(t): s = anda(t, "142_13", 1., 12., T=(1., 1.6), cabeza=2); o = ruido(s.F, 221, 2); agarra(s, "r", pecho(s, -.20, .24, -.24) + ap(s.R[:, IH["spine_03"]], np.c_[.01 * o, -.03 * o, .012 * o]), dirp(s, 0, .3, .95), dirp(s, .15, .97, -.1), dirp(s, -.75, -.45, -.5), .012); return s
@clip("andar_mano_adulto", M, "Adulto que lleva a un niño de la mano, a su izquierda", True, separacion_lateral=.52, tallas=("hombre", "mujer", "robusto", "mayor", "mayora"))
def _(t): s = anda(t, "07_04", cabeza=0, zancada=1.05 * s_(t), dur=1.3); cabeza_neutra(s, .5, -2); brazos_k(s, .7); o = onda(s.F, 1); mano(s, "l", np.c_[np.full(s.F, .285), -.02 - .035 * o, np.full(s.F, .845)] * [1, 1, s.S ** .3], dirm(-.10, .15, -1), dirm(-1, 0, -.1), dirm(.7, -.7, 0)); dedos(s, "l", (40, 44), (44, 48), (18, 22)); return s
@clip("andar_mano_nino", M, "Niño de la mano de un adulto que va a su derecha", True, separacion_lateral=.52, tallas=("nino",))
def _(t): s = anda(t, "16_15", cabeza=2, zancada=.80, dur=.99); cabeza_neutra(s, .6, 3); o = onda(s.F, 1, .1); mano(s, "r", np.c_[np.full(s.F, -.235), -.02 - .03 * o, np.full(s.F, .80)], dirm(-.72, .15, -.62), dirm(.45, .2, -.7), dirm(-.7, -.7, 0)); dedos(s, "r", (44, 48), (48, 52), (18, 22)); return s
