"""Moldurón (respiradero) de la parihuela: cuatro lados tallados y tacos lisos de las maniguetas retiradas."""
from canasto import *
W2, LL = 1.09, 4.18
PM = [(-.35, .0), (-.012, .0), (-.004, -.003), (-.004, -.011), (.004, -.013), (.004, -.021), (.012, -.024), (.012, -.032), (.020, -.035), (.022, -.040), (.034, -.050), (.046, -.066), (.052, -.084), (.050, -.102), (.040, -.118), (.026, -.129), (.022, -.133), (.030, -.136), (.030, -.148), (-.05, -.148)]
def rect(): return A([(-W2, 0), (W2, 0), (W2, LL), (-W2, LL)])
def greca():
    """Módulo de talla corrida (0–0,90 m) leído del frente."""
    from functools import partial; from talla import cinta as _c; cinta = partial(_c, conv='gallon'); R = Rel(); d = .036
    P = cinta(R, [(.050, -.098), (.072, -.056), (.130, -.040), (.192, -.056), (.206, -.092)], .030, .026, v1=(-1, .012), d=d); acanto(R, [(.09, -.052, d + .012), (.13, -.080, d + .026), (.17, -.108, d + .022), (.205, -.128, d + .010)], .050, .018, 5); acanto(R, [(.205, -.09, d + .01), (.222, -.115, d + .02), (.215, -.134, d + .014)], .030, .012, 3)
    P = cinta(R, [(.226, -.050), (.230, -.090), (.272, -.120), (.332, -.116), (.372, -.088)], .030, .027, v0=(1, .023), d=d); brotes(R, P, (.60, .78), .055, .034, .013, 1, d=d + .010); acanto(R, [(.29, -.066, d + .008), (.34, -.048, d + .022), (.40, -.062, d + .018)], .036, .014, 4); acanto(R, [(.33, -.08, d + .008), (.375, -.075, d + .02), (.415, -.092, d + .014)], .030, .012, 3)
    P = cinta(R, [(.402, -.096), (.424, -.052), (.476, -.040), (.522, -.062), (.512, -.100)], .030, .027, v1=(-1, .015), d=d); acanto(R, [(.44, -.055, d + .012), (.475, -.078, d + .026), (.505, -.112, d + .020)], .044, .016, 5)
    P = cinta(R, [(.462, -.112), (.532, -.132), (.602, -.122), (.646, -.082)], .026, .022, d=d - .004); brotes(R, P, (.45, .65), .06, .034, .013, 1, d=d + .008)
    for q in ((.55, -.058, .628, -.040), (.56, -.080, .648, -.070), (.57, -.098, .640, -.104)): acanto(R, [(q[0], q[1], d + .006), ((q[0] + q[2]) / 2, (q[1] + q[3]) / 2 + .006, d + .022), (q[2], q[3], d + .014)], .034, .014, 4)
    P = cinta(R, [(.652, -.104), (.674, -.054), (.728, -.040), (.780, -.060), (.784, -.112)], .032, .028, v1=(-1, .012), d=d); acanto(R, [(.69, -.058, d + .012), (.730, -.080, d + .028), (.752, -.118, d + .020)], .046, .017, 5); acanto(R, [(.785, -.06, d + .008), (.822, -.050, d + .020), (.855, -.064, d + .014)], .032, .013, 3)
    P = cinta(R, [(.944, -.056), (.892, -.044), (.856, -.076), (.872, -.118), (.922, -.130)], .030, .026, v0=(1, .015), d=d); bola(R, (.900, -.084, d + .012), .017); brotes(R, P, (.5, .7), .05, .032, .012, -1, d=d + .008)
    return R
def barrido_marco(mb, M, x0, x1, y, s):
    """Recuadro rehundido de los tacos."""
    a, b, z0, z1 = x0 + .012, x1 - .012, -.138, -.008; o = lambda k, d: [(a + k, y + s * d, z0 + k), (b - k, y + s * d, z0 + k), (b - k, y + s * d, z1 - k), (a + k, y + s * d, z1 - k)]
    V = np.array(o(0, .0004) + o(.003, .003) + o(.008, .003) + o(.011, .0006)); F = [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for i in range(3) for j in range(4)]; F.append((12, 13, 14, 15)); mb.add(V, F if s < 0 else [f[::-1] for f in F], M["oro_mate"], smooth=False)

def construir_moldu(M, padre):
    T = L.coll("Moldurón".replace("ó", "o"), padre); mb = MB("Moldurón_Estructura".replace("ó", "o")); barrido(mb, M, rect(), PM, "oro_liso", [ton(.95 if z > -.04 or z < -.13 else .72) for o, z in PM], True)
    L.box(mb, -.80, .80, .30, 3.88, -.004, -.001, M["fondo"]); mb.build(T); import talla; k0 = talla.WK, talla.HK; talla.WK, talla.HK = 1.32, 1.12; g = greca(); talla.WK, talla.HK = k0
    sf = lambda V: np.stack([V[:, 0], -V[:, 2] + .004, V[:, 1]], 1); sl = lambda V: np.stack([W2 + V[:, 2] - .004, CY - V[:, 0], V[:, 1]], 1)
    k = (W2 - .125) / .95; F = g.mueve(lambda V: V * A([k, 1, 1]) + A([.010, 0, 0])); vo = Rel(); cinta(vo, [(0, -.045), (.030, -.060), (.030, -.095), (0, -.112)], .024, .022, d=.040, ojo=False); acanto(vo, [(0, -.045, .045), (0, -.085, .066), (0, -.128, .052)], .040, .015, 4); F += vo
    kl = CY / 1.90; S_ = Rel(); S_ += vo
    for i in (0, 1): S_ += g.mueve(lambda V: V * A([kl, 1, 1]) + A([.02 + i * .95 * kl, 0, 0]))
    for nom, sy in (("Frontal", None), ("Trasero", -1)): mb = MB(f"Molduron_Talla_{nom}"); [F.emit(mb, M, sf, s, sy) for s in (1, -1)]; mb.build(T)
    for nom, sx in (("Lateral_Izquierdo", 1), ("Lateral_Derecho", -1)): mb = MB(f"Molduron_Talla_{nom}"); [S_.emit(mb, M, sl, sx, s) for s in (None, -1)]; mb.build(T)
    mb = MB("Molduron_Tacos_Maniguetas")
    for sx in (-1, 1):
        for y0, y1 in ((-.058, .0), (LL, LL + .058)): x0, x1 = sorted((sx * (W2 - .118), sx * (W2 + .002))); L.box(mb, x0, x1, y0, y1, -.150, .004, M["oro_mate"], bev=.003); f = y0 - .0 if y0 < 1 else y1; s_ = -1 if y0 < 1 else 1; barrido_marco(mb, M, x0, x1, f, s_)
    mb.build(T); mb = MB("Molduron_Esquinas"); r = Rel()      # macolla de hojas que dobla la arista
    for q in (-.7, 0, .7): acanto(r, [(q * .020, -.040, .0), (q * .040, -.066, .026), (q * .050, -.100, .030), (q * .034, -.132, .016)], .044, .018, 4)
    bola(r, (0, -.052, .022), .016)
    for sx in (-1, 1):
        for sy in (None, -1): r.emit(mb, M, lambda V: np.stack([W2 + .024 + .7071 * (V[:, 0] + V[:, 2]), -.024 + .7071 * (V[:, 0] - V[:, 2]), V[:, 1]], 1), sx, sy)
    mb.build(T); return T
