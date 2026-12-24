"""Canasto (canastilla) de José Sanjuán, 1964: planta movida, molduras, frisos, talla calada, cartelas y crestería."""
import math
import numpy as np
import lib as L
from lib import MB, cr
from talla import *
CY = 2.09
# --- superficies de asiento de la talla (cuadrante x>=0, y<=CY). u -> (x,y)
_F = A([(0, 0, .215), (.10, .10, .215), (.19, .19, .220), (.30, .30, .250), (.42, .42, .298), (.53, .53, .318), (.64, .64, .300), (.74, .74, .248), (.82, .82, .206), (.90, .90, .190), (.96, .957, .202), (1.02, .996, .230), (1.08, 1.02, .272)])
_S = A([(0, 1.03, 0), (.10, 1.03, .10), (.19, 1.026, .19), (.32, 1.0, .32), (.50, .985, .50), (.80, .952, .80), (1.05, .910, 1.05), (1.25, .890, 1.25), (1.45, .902, 1.45), (1.58, .952, 1.58), (1.68, 1.012, 1.68), (1.77, 1.030, 1.77), (1.83, 1.018, 1.827), (1.89, .990, 1.866), (1.95, .948, 1.89)])
def _sup(T, lat):
    D = cr(T, 12); u = D[:, 0]; Q = np.stack([D[:, 1], CY - D[:, 2]], 1) if lat else D[:, 1:]; t = np.gradient(Q, u, axis=0); t /= np.linalg.norm(t, axis=1)[:, None]; N = np.stack([-t[:, 1], t[:, 0]], 1) if lat else np.stack([t[:, 1], -t[:, 0]], 1)
    N = N * (np.sign(N[0] @ (A([1, 0]) if lat else A([0, -1]))))
    def S(V):
        a = np.abs(V[:, 0]); g = np.sign(V[:, 0]) + (V[:, 0] == 0); x = np.interp(a, u, Q[:, 0]); y = np.interp(a, u, Q[:, 1]); nx = np.interp(a, u, N[:, 0]); ny = np.interp(a, u, N[:, 1]); o = np.empty((len(V), 3))
        if lat: o[:, 0] = x + nx * V[:, 2]; yy = y + ny * V[:, 2]; o[:, 1] = CY + (yy - CY) * g
        else: o[:, 0] = (x + nx * V[:, 2]) * g; o[:, 1] = y + ny * V[:, 2]
        o[:, 2] = V[:, 1]; return o
    return S
SF, SL = _sup(_F, False), _sup(_S, True)
_q = math.sqrt(.5); CE = A([.90, .32]); RE = .13
def SE(V):   # plano de la cartela de esquina, a 45 grados
    c = CE + A([_q, -_q]) * (RE + .035); o = np.empty((len(V), 3)); o[:, 0] = c[0] + V[:, 0] * _q + V[:, 2] * _q; o[:, 1] = c[1] + V[:, 0] * _q - V[:, 2] * _q; o[:, 2] = V[:, 1]; return o

def planta():
    """Contorno del canasto (cerrado) con los resaltos de pilastra, en sentido antihorario visto desde arriba."""
    f = [(0, .215), (.17, .215), (.17, .250), (.32, .250), (.32, .285)] + [tuple(p) for p in cr(A([(.34, .288), (.42, .312), (.52, .328), (.62, .318), (.70, .296)]), 5)] + [(.70, .252), (.79, .252), (.79, .215)]
    a = np.linspace(-math.pi / 2, 0, 13); f += [(.80, .19)] + [(CE[0] + RE * math.cos(q), CE[1] + RE * math.sin(q)) for q in a]
    s = [(1.03, .42), (1.0, .43), (1.0, .435), (.955, .45), (.955, .56), (.915, .57)] + [tuple(p) for p in cr(A([(.900, .60), (.888, .74), (.888, .86), (.905, 1.02), (.940, 1.24), (.968, 1.50), (.975, 1.70)]), 5)] + [(1.0, 1.72), (1.0, 1.92), (1.03, 1.92), (1.03, 2.09)]
    q = f + s; q = q + [(x, 2 * CY - y) for x, y in q[-2::-1]]; q = q + [(-x, y) for x, y in q[-2:0:-1]]
    return A(q)

_cav = lambda o0, z0, o1, z1, n, conv=1: [(o1 + (o0 - o1) * (1 - math.sin(q)) ** 1.0, z0 + (z1 - z0) * (1 - math.cos(q))) if conv > 0 else (o0 + (o1 - o0) * (1 - math.cos(q)), z0 + (z1 - z0) * math.sin(q)) for q in np.linspace(0, math.pi / 2, n)]
# Leído en P1130830 y 841: zócalo, gallones, filete, gran escocia lisa y filetes; arriba, media caña lisa ancha, filetes, friso y cornisa.
PROF = [(.056, 0), (.056, .022), (.050, .028), (.036, .031), (.034, .074), (.046, .078), (.050, .084), (.046, .090), (.036, .092)] + _cav(.034, .093, .004, .134, 9) + [(.004, .138), (.012, .140), (.017, .146), (.012, .152), (.002, .154), (.002, .160), (-.008, .164), (-.030, .173)]
PROF2 = [(-.034, .462), (-.014, .465), (-.007, .469), (-.007, .475)] + _cav(-.007, .476, .020, .552, 12, -1) + [(.024, .553), (.029, .559), (.024, .565), (.014, .567), (.014, .572), (.022, .575), (.022, .582), (.014, .584), (.014, .626), (.024, .629), (.026, .634)] + _cav(.028, .636, .046, .650, 5, -1) + [(.050, .651), (.050, .661), (.044, .666), (-.12, .668)]
def suave(p, m=2):
    p = A(p, float); return p

def ovas(R, u0, u1, z0=.032, z1=.074, paso=.052, d=.036):
    """Friso de gallones en U agrupados, sobre el zócalo."""
    n = max(1, round((u1 - u0) / paso)); p = (u1 - u0) / n; h = z1 - z0
    for i in range(n):
        c = u0 + (i + .5) * p; g = i % 4
        if g < 3:
            a = np.linspace(-1, 1, L.nd(11, 7, 4, 3)); P = np.stack([c + a * p * .36, z1 - .004 - (1 - np.abs(a) ** 2.4) * h * .80], 1); cinta(R, P, p * .24, .008, d=d, tap=(.8, .8), conv=True, asim=0)
            if L.QL < 3: bola(R, (c, z1 - h * .36, d + .001), p * .17, .9, nu=L.nd(10, 7, 4, 4))
        else: acanto(R, [(c, z0 + .002, d), (c, z0 + h * .5, d + .007), (c, z1, d + .004)], p * .62, .008, 3, w0=.6)

def friso(R, u0, u1, z=.605, paso=.115, d=.014):
    """Friso menudo de tallos y hojas bajo la cornisa."""
    n = max(1, round((u1 - u0) / paso)); p = (u1 - u0) / n; s = 1
    for i in range(n):
        c = u0 + (i + .5) * p
        if L.QL < 3: cinta(R, [(c - p * .46, z - .010), (c - p * .22, z + .013), (c + p * .06, z + .010), (c + p * .16, z - .004)], .0085, .007, v1=(-1, .0075), d=d, vueltas=.8)
        if L.QL < 2: cinta(R, [(c + p * .46, z - .010), (c + p * .30, z - .013), (c + p * .12, z - .013)], .007, .005, d=d); acanto(R, [(c - p * .18, z - .012, d), (c - p * .05, z - .009, d + .005), (c + p * .06, z - .015, d + .003)], .016, .006, 2); acanto(R, [(c + p * .20, z + .002, d), (c + p * .33, z + .012, d + .006), (c + p * .46, z + .008, d + .003)], .018, .006, 2)

# --- trazados leídos de las fotos -------------------------------------------------------
def flanco_cartela():
    """Roleos que abrazan una cartela central (mitad derecha); u desde el eje de la cartela."""
    R = Rel()
    P = cinta(R, [(.060, .553), (.115, .562), (.165, .528), (.168, .478), (.122, .452)], .030, .030, v1=(-1, .017), d=.012); brotes(R, P, (.18, .42), .075, .040, .014, -1 * -1, d=.026)
    P = cinta(R, [(.128, .452), (.112, .405), (.138, .352), (.192, .333), (.244, .358), (.262, .408), (.240, .452), (.198, .458)], .034, .034, v1=(1, .024), d=.004); brotes(R, P, (.30, .50, .66), .080, .040, .015, -1, d=.020)
    P = cinta(R, [(.118, .330), (.170, .338), (.228, .312), (.250, .266), (.222, .228), (.176, .226)], .029, .028, v1=(-1, .023), d=.002); brotes(R, P, (.12, .36, .55), .070, .036, .014, 1, d=.016)
    bola(R, (.085, .205, .02), .017); bola(R, (.108, .180, .016), .014); bola(R, (.072, .575, .034), .020, 1.1)
    for q in ((.150, .200), (.205, .190), (.258, .205)): acanto(R, [(q[0] - .02, q[1] + .035, .006), (q[0], q[1] + .005, .018), (q[0] + .012, q[1] - .026, .022)], .034, .013, 3)
    acanto(R, [(.10, .40, .004), (.155, .43, .016), (.19, .405, .024)], .034, .013, 4)
    return R
def paño_medio_frente():
    """Entre la cartela central y la esquina, tras los ángeles (u 0,28–0,68)."""
    R = Rel()
    P = cinta(R, [(.372, .462), (.322, .455), (.300, .412), (.322, .370), (.372, .358), (.408, .386)], .029, .030, v0=(-1, .020), v1=(1, .018), d=.004); brotes(R, P, (.35, .6), .07, .036, .014, -1, d=.018)
    P = cinta(R, [(.462, .338), (.408, .344), (.350, .318), (.330, .265), (.350, .214), (.405, .200)], .033, .032, v0=(1, .027), d=.002); brotes(R, P, (.45, .62, .82), .085, .042, .015, -1, d=.018)
    P = cinta(R, [(.432, .470), (.480, .500), (.540, .492), (.575, .450), (.560, .405)], .030, .028, v1=(-1, .024), d=0); brotes(R, P, (.2, .45, .65), .08, .04, .014, 1, d=.016)
    P = cinta(R, [(.455, .235), (.505, .262), (.560, .250), (.600, .210)], .027, .026, v0=(-1, .020), v1=(1, .017), d=0); brotes(R, P, (.35, .6), .07, .038, .014, 1, d=.014)
    P = cinta(R, [(.600, .470), (.640, .430), (.638, .370), (.600, .335)], .026, .026, v0=(-1, .018), v1=(-1, .018), d=0); brotes(R, P, (.4,), .07, .036, .013, 1, d=.014)
    acanto(R, [(.415, .400, .006), (.470, .385, .022), (.520, .350, .026), (.530, .300, .034)], .052, .017, 5); acanto(R, [(.29, .47, .006), (.345, .492, .018), (.395, .480, .026)], .036, .014, 4)
    for q in ((.31, .195), (.37, .185), (.44, .19), (.50, .185), (.56, .19), (.62, .20), (.665, .215)): acanto(R, [(q[0] - .024, q[1] + .036, .004), (q[0], q[1] + .008, .016), (q[0] + .010, q[1] - .022, .020)], .036, .013, 3)
    return R
def flanco_esquina():
    """Pilastra de esquina: anillos y roleos junto a la cartela a 45°. q=u-u_esquina (negativo = hacia el centro)."""
    R = Rel()
    P = cinta(R, [(-.212, .330), (-.222, .392), (-.192, .452), (-.135, .492), (-.075, .476), (-.045, .432)], .036, .036, v1=(1 * -1, .030), d=.010); brotes(R, P, (.15, .42, .60), .080, .042, .016, 1, d=.028)
    P = cinta(R, [(-.172, .400), (-.128, .350), (-.070, .330), (-.018, .350), (.014, .400), (.002, .456), (-.035, .488)], .034, .038, v0=(-1, .016), v1=(1, .015), d=.018); brotes(R, P, (.30,), .06, .034, .014, -1, d=.03)
    P = cinta(R, [(-.070, .578), (-.102, .540), (-.094, .492), (-.052, .460), (.0, .462)], .036, .036, v1=(1, .026), d=.020); brotes(R, P, (.05, .25, .45), .07, .04, .015, -1, d=.036)
    P = cinta(R, [(-.036, .505), (.020, .478), (.078, .496), (.092, .545), (.058, .580)], .028, .030, v1=(1, .018), d=.016); brotes(R, P, (.35, .6), .055, .034, .013, -1, d=.030)
    P = cinta(R, [(-.198, .330), (-.226, .290), (-.206, .250), (-.156, .254), (-.138, .300)], .028, .030, v1=(1, .017), d=.008); brotes(R, P, (.3, .55), .06, .034, .013, -1, d=.022)
    P = cinta(R, [(-.100, .262), (-.052, .228), (-.038, .176), (-.066, .124), (-.034, .086), (.030, .078)], .036, .034, v0=(1, .022), v1=(1, .018), d=.016); brotes(R, P, (.12, .28, .42, .72), .085, .048, .017, 1, d=.032); brotes(R, P, (.5, .8), .06, .036, .014, -1, d=.030)
    for i in range(3): acanto(R, [(-.112 + .008 * i, .292 - .034 * i, .022), (-.078 + .006 * i, .282 - .034 * i, .044 - .003 * i), (-.040 + .004 * i, .250 - .034 * i, .042)], .046, .016, 4)
    acanto(R, [(-.09, .60, .02), (-.05, .57, .04), (-.02, .515, .046), (-.015, .47, .05)], .044, .016, 5)
    for q in ((-.19, .205), (-.135, .195), (-.10, .165)): acanto(R, [(q[0] - .02, q[1] + .034, .006), (q[0], q[1] + .006, .018), (q[0] + .012, q[1] - .022, .022)], .036, .013, 3)
    return R
def paño_lateral():
    """Media calle del costado, desde su eje (bajo la venera) hacia un ángel; u 0–0,62."""
    R = Rel()
    # mitad de los elementos axiales
    P = cinta(R, [(.030, .452), (.072, .470), (.128, .452), (.150, .440)], .030, .030, d=.016, tap=(.9, .4)); brotes(R, P, (.45, .75), .06, .034, .014, 1, d=.03)
    P = cinta(R, [(.046, .438), (.050, .372), (.092, .328), (.150, .328), (.188, .372), (.182, .420), (.150, .436)], .036, .036, v1=(1, .026), d=.004); brotes(R, P, (.18, .36, .52), .085, .044, .016, -1, d=.022)
    P = cinta(R, [(.168, .326), (.226, .340), (.262, .392), (.252, .452), (.214, .486), (.176, .478)], .034, .034, v1=(1, .020), d=.002); brotes(R, P, (.30, .50, .68, .82), .085, .046, .016, -1, d=.020)
    P = cinta(R, [(.030, .288), (.080, .262), (.140, .284), (.190, .272), (.226, .232)], .027, .026, v0=(-1, .018), v1=(-1, .019), d=0); brotes(R, P, (.3, .5, .75), .07, .038, .014, -1, d=.014); brotes(R, P, (.35, .6), .055, .032, .012, 1, d=.014)
    P = cinta(R, [(.272, .322), (.288, .392), (.338, .436), (.398, .432), (.436, .392), (.424, .350)], .031, .030, v1=(-1, .020), d=0); brotes(R, P, (.18, .40, .58), .08, .042, .015, 1, d=.016)
    P = cinta(R, [(.412, .372), (.352, .384), (.300, .350), (.288, .296), (.318, .248), (.378, .238), (.424, .272), (.420, .318)], .034, .036, v1=(1, .030), d=.006); brotes(R, P, (.30, .48, .64), .08, .042, .016, 1 * -1 * -1, d=.024)
    P = cinta(R, [(.440, .440), (.492, .424), (.518, .374), (.500, .318), (.462, .286)], .029, .028, v0=(1, .019), v1=(-1, .016), d=0); brotes(R, P, (.35, .55, .75), .08, .042, .015, 1, d=.016)
    P = cinta(R, [(.500, .470), (.560, .470), (.606, .430), (.606, .372), (.566, .340)], .029, .028, v1=(-1, .021), d=0); brotes(R, P, (.3, .5, .7), .075, .040, .015, 1, d=.016)
    P = cinta(R, [(.480, .250), (.532, .280), (.586, .264), (.616, .222)], .026, .025, v0=(-1, .017), v1=(1, .015), d=0); brotes(R, P, (.35, .65), .065, .036, .013, 1, d=.014)
    acanto(R, [(.215, .470, .006), (.250, .500, .022), (.292, .486, .030), (.312, .445, .034)], .048, .016, 5); acanto(R, [(.10, .412, .004), (.130, .385, .016), (.118, .352, .022)], .032, .012, 3)
    for i, q in enumerate(np.linspace(.055, .61, 11)): acanto(R, [(q - .022, .232 - .012 * (i % 2), .004), (q, .204 - .010 * (i % 2), .016), (q + .012, .176 - .008 * (i % 3), .020)], .036, .013, 3)
    return R
def eje_lateral():
    R = Rel()
    for z, r in ((.500, .013), (.480, .017), (.333, .020)): bola(R, (0, z, .022), r, 1.1)
    acanto(R, [(0, .36, .012), (0, .41, .026), (0, .462, .024)], .040, .016, 4)
    for s in (-1, 1): acanto(R, [(0, .455, .018), (s * .022, .485, .028), (s * .040, .478, .034)], .026, .012, 3); acanto(R, [(0, .335, .016), (s * .03, .345, .026), (s * .05, .325, .030)], .028, .012, 3); acanto(R, [(0, .305, .010), (s * .03, .275, .022), (s * .028, .230, .028)], .036, .014, 4)
    for z, w in ((.262, .05), (.232, .044), (.200, .034)): acanto(R, [(0, z + .03, .012), (0, z, .034), (0, z - .034, .030)], w, .016, 3)
    return R

def cresteria(ancho):
    """Media crestería desde la venera. ancho: semilongitud disponible."""
    R = Rel(); z = .668; d = 0
    P = cinta(R, [(.142, z + .122), (.092, z + .112), (.074, z + .070), (.096, z + .036)], .034, .030, v0=(-1, .014), v1=(1, .022), d=d); acanto(R, [(.092, z + .112, .018), (.120, z + .140, .030), (.158, z + .142, .034), (.182, z + .118, .040)], .042, .016, 5); acanto(R, [(.120, z + .126, .016), (.118, z + .150, .022), (.128, z + .166, .024)], .022, .011, 2); acanto(R, [(.10, z + .06, .012), (.132, z + .066, .026), (.156, z + .046, .030)], .034, .013, 3)
    k = min(1, (ancho - .16) / .46)
    e = lambda q: .16 + (q - .16) * max(k, .62)
    P = cinta(R, [(e(.212), z + .122), (e(.182), z + .080), (e(.196), z + .034), (e(.250), z + .014), (e(.310), z + .024), (e(.345), z + .062)], .032, .030, v0=(1, .015), v1=(1, .024), d=d); brotes(R, P, (.20, .34), .06, .036, .014, -1, d=.02); acanto(R, [(e(.212), z + .118, .014), (e(.236), z + .138, .024), (e(.262), z + .124, .032)], .034, .013, 3); acanto(R, [(e(.30), z + .03, .014), (e(.335), z + .010, .024), (e(.37), z + .012, .026)], .026, .011, 3)
    if ancho > .5:
        P = cinta(R, [(.350, z + .058), (.382, z + .078), (.430, z + .086), (.474, z + .064), (.494, z + .020)], .030, .028, v0=(1, .016), d=d); brotes(R, P, (.35, .55), .05, .030, .012, 1, d=.018); bola(R, (.415, z + .022, .014), .013); acanto(R, [(.40, z + .012, .008), (.43, z + .036, .02), (.462, z + .030, .024)], .026, .011, 3)
        acanto(R, [(.515, z + .004, .010), (.522, z + .040, .024), (.540, z + .074, .022)], .040, .018, 3); bola(R, (.548, z + .056, .020), .012)
        P = cinta(R, [(.552, z + .012), (.584, z + .046), (.626, z + .046), (.652, z + .014)], .026, .024, v1=(1, .010), d=d); acanto(R, [(.60, z + .05, .012), (.632, z + .062, .02), (.66, z + .046, .024)], .026, .011, 3)
    else: acanto(R, [(ancho - .09, z + .012, .008), (ancho - .05, z + .052, .022), (ancho + .005, z + .056, .026), (ancho + .03, z + .026, .030)], .040, .015, 4)
    P = cinta(R, [(.05, z + .004), (ancho * .6, z + .005), (ancho, z + .004)], .016, .014, d=-.004, conv=True, tap=(1, 1))
    return R.mueve(lambda V: np.stack([V[:, 0], z + (V[:, 1] - z) * .90, V[:, 2]], 1))

def cogollo(R, base, alto, sal, w, dirx=0, n=3, d0=.0, gall=5, cola=.55):
    """Gran remate gallonado que sube, vuelca hacia fuera y se enrolla sobre sí mismo (P1130830 y 841). base=(u,z)."""
    u, z = base; K = cr(A([(0, 0), (.02, .40), (.20, .84), (.55, 1.0), (.90, .88), (1.0, .60), (.84, .40), (.62, .46), (.62, .62), (.74, .66)]) * A([sal, alto]), 8); m = L.nd(64, 36, 24, 8); K = resamp(K, m); T = tang(K); N = np.stack([-T[:, 1], T[:, 0]], 1); N = N * np.sign(N[m // 3] @ A([0, 1.])); q = np.linspace(0, 1, m); t = np.linspace(-1, 1, L.nd(41, 25, 21, 5))
    W = w / 2 * (.62 + .38 * np.sin(np.pi * np.clip(q * 1.5, 0, 1) * .5)) * (1 - (1 - cola) * L.smooth(.40, .95, q)); g = np.abs(np.cos(t * math.pi * gall / 2)) ** .75; cu = L.smooth(0, .12, q)[:, None]; H = w * (.10 * g[None] - .16 * np.abs(t[None]) ** 2.5) * (.35 + .65 * cu) * (1 - .4 * q[:, None])
    e = 1 - .10 * (1 - np.abs(np.sin(q * 9 * math.pi))[:, None]) * np.abs(t[None]) ** 3; G = np.empty((m, len(t), 3)); G[..., 0] = u + dirx * q[:, None] + t[None] * W[:, None] * e; G[..., 1] = z + K[:, 1:2] + N[:, 1:2] * H; G[..., 2] = d0 + K[:, 0:1] + N[:, 0:1] * H
    R.grid(G, ton(np.clip(.25 + .8 * g[None] * np.ones((m, 1)), 0, 1)), flip=True); B_ = G[:, [0, len(t) // 2, -1]].copy(); B_[..., 1] -= N[:, 1:2] * w * .10; B_[..., 2] -= N[:, 0:1] * w * .10; R.grid(B_, ton(.45), flip=False)
    bola(R, (u + dirx - w * cola * .5, z + alto * .56, d0 + sal * .72), w * .10, .9, nu=8); bola(R, (u + dirx + w * cola * .5, z + alto * .56, d0 + sal * .72), w * .10, .9, nu=8)

NB, AB, BB, RB = 44, .1185, .1605, .0102
def marco(R, c=(0, .322), k=1.0, d=.0):
    """Marco de cartela: tarja de cuero, medias cañas elípticas y orla de perlas. Fondo aparte."""
    n = L.nd(96, 64, 32, 20); a = np.linspace(0, 2 * math.pi, n, endpoint=False); ca, sa = np.cos(a), np.sin(a)
    ta = 1 + .10 * np.abs(np.sin(2 * a)) ** 1.5 + .10 * np.maximum(0, sa) ** 6 + .08 * np.maximum(0, -sa) ** 6
    pr = [(1.42, -.030, 1), (1.36, .000, 1), (1.27, .012, .8), (1.17, .020, .35), (1.13, .030, 0), (1.09, .034, 0), (1.045, .030, 0), (1.00, .022, 0), (.955, .020, 0), (.925, .016, 0), (.915, .004, 0)]
    pr = [pr[i] for i in L.nd(range(11), range(11), (0, 1, 3, 5, 7, 9, 10), (0, 1, 5, 9, 10))]
    G = np.stack([np.stack([c[0] + AB * k * r * ca * (1 + (ta - 1) * w), c[1] + BB * k * r * sa * (1 + (ta - 1) * w), np.full(n, d + h)], 1) for r, h, w in pr]); C = np.stack([np.broadcast_to(ton(.9 if abs(r - 1.0) > .06 else .35), (n, 3)) for r, h, w in pr]); R.grid(G, C, cu=True, flip=False)
    if L.QL < 3:
        th = np.linspace(0, 2 * math.pi, 2000); s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(AB * np.cos(th)), np.diff(BB * np.sin(th))))]); nb = NB
        for q in np.interp(np.arange(nb) / nb * s[-1], s, th): bola(R, (c[0] + AB * k * math.cos(q), c[1] + BB * k * math.sin(q), d + .026), RB * (NB / nb) ** .8, 1.0, nu=L.nd(18, 10, 5))
def adorno_marco(R, c=(0, .322), pie=True):
    """Remate superior e inferior de la tarja."""
    z = c[1]
    for s in (-1, 1):
        P = cinta(R, [(s * .012, z + .225), (s * .055, z + .238), (s * .100, z + .205), (s * .092, z + .168)], .026, .028, v0=(-s, .014), v1=(-s, .013), d=.022); acanto(R, [(s * .02, z + .196, .03), (s * .048, z + .214, .046), (s * .082, z + .206, .05)], .036, .014, 4); bola(R, (s * .075, z + .246, .040), .018, 1.2)
        P = cinta(R, [(s * .125, z - .02), (s * .150, z - .10), (s * .110, z - .175), (s * .048, z - .195)], .026, .026, v0=(s, .013), v1=(-s, .014), d=.008); brotes(R, P, (.35, .55), .06, .034, .013, -s, d=.02)
        acanto(R, [(s * .03, z - .170, .03), (s * .062, z - .200, .044), (s * .070, z - .236, .046)], .036, .014, 4)
    for i in range(3): acanto(R, [(0, z + .168 + .030 * i, .034), (0, z + .198 + .030 * i, .050 + .006 * i), (0, z + .230 + .026 * i, .046 + .010 * i)], .052 - .008 * i, .016, 3)
    acanto(R, [(0, z - .165, .032), (0, z - .200, .050), (0, z - .244, .040), (0, z - .262, .052)], .058, .018, 4)
    if pie:
        for s in (-1, 1): cinta(R, [(s * .008, .082), (s * .05, .096), (s * .105, .078), (s * .135, .052)], .024, .024, v0=(-s, .012), v1=(s, .011), d=.042); acanto(R, [(s * .02, .072, .044), (s * .07, .062, .060), (s * .115, .080, .062)], .034, .013, 4)
        acanto(R, [(0, .11, .044), (0, .080, .062), (0, .044, .058)], .046, .015, 3)

def calados(R, u0, u1, seed):
    """Huecos del calado: medias lunas oscuras alrededor de las volutas (P1130830) y ojales entre hojas."""
    r = np.random.default_rng(seed)
    for o, k in list(R.o):
        if not (u0 < o[0] < u1 and .20 < o[1] < .47) or k < .012: continue
        for a0, a1 in ((r.uniform(0, 1.2), r.uniform(2.2, 3.0)), (r.uniform(3.3, 4.0), r.uniform(5.0, 5.8))):
            a = np.linspace(a0, a1, L.nd(16, 10, 5, 3)); q = np.linspace(0, 1, len(a)); w = .030 * np.sqrt(np.clip(np.sin(np.pi * np.clip(q, .04, .96)), 0, 1)); rr = k * 1.55 + .016; G = np.stack([np.stack([o[0] + (rr + s * w / 2) * np.cos(a), o[1] + (rr + s * w / 2) * np.sin(a), 0 * a - .047], 1) for s in (-1, 1)]); G[..., 1] = np.clip(G[..., 1], .196, .446); R.grid(G, None, "fondo")
    for z in np.arange(.215, .435, .058):
        for u in np.arange(u0, u1, .075):
            if r.random() < .42: a = np.linspace(0, 2 * math.pi, 10, endpoint=False); c = (u + r.normal(0, .012), z + r.normal(0, .010)); G = np.stack([np.stack([c[0] + k * .021 * np.cos(a), c[1] + k * .014 * np.sin(a), 0 * a - .0465], 1) for k in (.02, 1)]); R.grid(G, None, "fondo", cu=True)

def relieves():
    """Talla por paños en coordenadas (u, z, d); la usan tanto la malla como el horneado."""
    fr, la = Rel(), Rel(); baja = lambda V: np.stack([V[:, 0], .186 + (V[:, 1] - .186) * .86, V[:, 2]], 1)      # la faja lisa superior es ancha (web «paso» 2026)
    f = flanco_cartela(); fr += f; la += f; fr += paño_medio_frente().mueve(baja); e = flanco_esquina(); fr += e.mueve(lambda V: V + A([.90, 0, 0])); la += e.mueve(lambda V: V + A([1.77, 0, 0]))
    p = paño_lateral().mueve(baja); c = .92; la += p.mueve(lambda V: V + A([c, 0, 0])); la += p.espejo().mueve(lambda V: V + A([c, 0, 0])); la += eje_lateral().mueve(baja).mueve(lambda V: V + A([c, 0, 0]))
    ov = lambda c: (c, .322, AB * 1.12, BB * 1.08)
    relleno(fr, .10, .90, .190, .440, seed=4, evita=(ov(0),)); relleno(la, .10, 1.78, .190, .440, seed=6, evita=(ov(0),))
    ce = Rel(); venera(ce, (0, .70), .098, .042, d=.0); q = cresteria(.62); ce += q; ce += q.espejo(); la += ce.mueve(lambda V: V + A([c, 0, -.004]))
    ce = Rel(); venera(ce, (0, .70), .098, .042, d=.0); q = cresteria(.28); ce += q; ce += q.espejo(); fr += ce.mueve(lambda V: V + A([.453, 0, -.034]))
    calados(fr, .12, .84, 3); calados(la, .12, 1.70, 5); fz, lz = Rel(), Rel(); ovas(fz, 0, .98); ovas(lz, 0, 1.86); friso(fz, .02, .95); friso(lz, .02, 1.82)
    ejF, ejL = Rel(), Rel()
    for r in (ejF, ejL): marco(r); adorno_marco(r); cogollo(r, (0, .650), .150, .125, .135, d0=.012, cola=.78); [acanto(r, [(s * .02, .625, .035), (s * .045, .680, .062), (s * .075, .735, .066), (s * .092, .742, .078)], .060, .020, 4) for s in (-1, 1)]; [acanto(r, [(s * .012, .612, .05), (s * .022, .660, .080), (s * .036, .700, .084)], .046, .018, 3) for s in (-1, 1)]; [(cinta(r, [(s * .030, .592), (s * .062, .640), (s * .122, .656), (s * .168, .622)], .034, .046, v1=(-s, .031), d=.016), cinta(r, [(s * .172, .640), (s * .205, .612), (s * .200, .575)], .022, .026, v1=(-s, .012), d=.012), acanto(r, [(s * .055, .628, .03), (s * .085, .678, .05), (s * .125, .690, .06)], .040, .014, 3)) for s in (-1, 1)]
    esq = Rel(); marco(esq); adorno_marco(esq); cogollo(esq, (0, .655), .148, .185, .118, d0=-.01, cola=.55, gall=5); [acanto(esq, [(s * .015, .60, .03), (s * .034, .665, .055), (s * .060, .720, .060), (s * .078, .735, .082)], .066, .022, 4) for s in (-1, 1)]; [acanto(esq, [(s * .085, .585, .0), (s * .100, .650, .022), (s * .092, .705, .030), (s * .070, .735, .050)], .060, .020, 4) for s in (-1, 1)]; [cogollo(esq, (s * .125, .590), .150, .100, .130, dirx=s * .022, d0=-.050, cola=.78) for s in (-1, 1)]
    return fr, la, fz, lz, ejF, ejL, esq

def construir(M, padre):
    T = L.coll("Canasto", padre); pl = planta(); obj = {}
    mb = MB("Canasto_Estructura"); K = lambda pr: [ton(.62 if .029 < z < .076 or .583 < z < .627 else .95) for o, z in pr]
    barrido(mb, M, pl, PROF, "oro_liso", K(PROF), True); barrido(mb, M, pl, PROF2, "oro_liso", K(PROF2), True)
    barrido(mb, M, pl, [(-.030, .172), (-.044, .176), (-.052, .200), (-.052, .430), (-.046, .452), (-.034, .463)], "oro_liso", [ton(q) for q in (.6, .5, .4, .4, .55, .7)], True)
    obj["est"] = mb.build(T)
    fr, la, fz, lz, ejF, ejL, esq = relieves()
    nz = L.nd(.0010, .0008, 0, 0)
    for nom, sy in (("Frontal", None), ("Trasera", -1)):
        mb = MB(f"Canasto_Talla_{nom}"); [fr.emit(mb, M, SF, s, sy, ruido=nz, seed=3 + s) for s in (1, -1)]; ejF.emit(mb, M, SF, 1, sy); mb.build(T); mb = MB(f"Canasto_Frisos_{nom}"); [fz.emit(mb, M, SF, s, sy) for s in (1, -1)]; mb.build(T)
    for nom, sx in (("Lateral_Izquierda", 1), ("Lateral_Derecha", -1)):   # izquierda/derecha del trono, mirando hacia su frente de marcha
        mb = MB(f"Canasto_Talla_{nom}"); [la.emit(mb, M, SL, sx, s, ruido=nz, seed=5 + (s or 1)) for s in (None, -1)]; ejL.emit(mb, M, SL, sx); mb.build(T); mb = MB(f"Canasto_Frisos_{nom}"); [lz.emit(mb, M, SL, sx, s) for s in (None, -1)]; mb.build(T)
    for i, (sx, sy) in enumerate(((1, None), (-1, None), (1, -1), (-1, -1))): mb = MB("Canasto_Esquina_" + ("Del_Izq", "Del_Der", "Tras_Izq", "Tras_Der")[i]); esq.emit(mb, M, SE, sx, sy); mb.build(T)
    return T
