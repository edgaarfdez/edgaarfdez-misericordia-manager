"""Elementos desmontables: cartelas, escudo, ángeles, incensarios, fanales, candelabros, tablero, columnas, flores, andas."""
import math, os
import numpy as np
from mathutils import Matrix
import bpy, lib as L
from lib import MB, cr, tube, lathe, esfera, resamp, material, TEX
from talla import *
from canasto import SF, SL, SE, CY, AB, BB
W2, LL, ZT = 1.09, 4.18, .872      # semiancho y largo de la parihuela; cota del tablero

def tr(o, loc=(0, 0, 0), rz=0.):
    """Coloca el objeto con su pivote en loc (se conserva como transformación, para montar y desmontar)."""
    o.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rz), 4, "Z"); return o
def vacio(nom, loc, rz=0., padre=None, **ex):
    e = bpy.data.objects.new(nom, None); e.empty_display_size = .08; (padre or bpy.context.scene.collection).objects.link(e); tr(e, loc, rz)
    for k, v in ex.items(): e[k] = v
    return e

# ---------------------------------------------------------------- cartelas
CARTELAS = {   # nombre: (asiento, centro u, sx, sy, textura, estado)
    "Frontal_Escudo": (SF, 1, None, "escudo", "documentada"), "Trasera": (SF, 1, -1, None, "sin documentar"),
    "Lateral_Izquierda": (SL, 1, None, "lat_izq", "provisional"), "Lateral_Derecha": (SL, -1, None, "lat_der", "provisional"),
    "Esquina_Del_Der_Coronacion": (SE, -1, None, "coronacion", "documentada"), "Esquina_Del_Izq": (SE, 1, None, "esq_del_izq", "provisional"),
    "Esquina_Tras_Der": (SE, -1, -1, "esq_tras_der", "provisional"), "Esquina_Tras_Izq": (SE, 1, -1, None, "sin documentar")}
def lamina(M, T, nom, S, sx, sy, tx, est):
    mb = MB("Cartela_" + nom); c = (0, .322); a, b = AB * .925, BB * .925; nu, nv = L.nd((150, 200), (72, 96), (24, 32), (8, 10)); H = None
    if tx and tx != "escudo" and L.QL < 3: H = np.load(os.path.join(TEX, f"cartela_{tx}_h.npy")).astype(float)
    r = np.linspace(0, 1, nv // 2 + 1) ** .8; t = np.linspace(0, 2 * math.pi, nu, endpoint=False); X = r[:, None] * np.cos(t); Z = r[:, None] * np.sin(t); X = -X if False else X
    inv = (sx < 0) ^ (sy == -1); U = X * (-1 if inv else 1)     # la imagen se lee siempre de frente
    d = np.full_like(X, .004); uv = np.stack([.5 + U * a / .224, .5 + Z * b / .300], -1)
    if H is not None: h, w = H.shape; d = .003 + .013 * H[np.clip(((1 - uv[..., 1]) * (h - 1)).round().astype(int), 0, h - 1), np.clip((uv[..., 0] * (w - 1)).round().astype(int), 0, w - 1)] * np.clip((1 - r[:, None]) * 9, 0, 1) * (1 if est == "documentada" else .45)
    R = Rel()
    if tx == "escudo": M["_c"] = material("TR_Cartela_Oro_Granulado", (.95, .82, .52), .42, 1, vcol=True)
    elif tx: p = lambda q: os.path.join(TEX, f"cartela_{tx}_{q}.jpg"); M["_c"] = material("TR_Cartela_" + tx, (1, 1, 1), .38, 0, p("col"), p("nrm") if os.path.exists(p("nrm")) else None, coat=.3, nk=.6)
    else: M["_c"] = material("TR_Cartela_Sin_Documentar", (.34, .33, .30), .5, .8)
    C = None
    if tx == "escudo": g = L.noise3(np.stack([X.ravel() * a, Z.ravel() * b, 0 * X.ravel()], 1), 420, 3).reshape(X.shape); d = d + 0.0006 * g; C = np.repeat((.72 + .34 * g)[..., None], 3, -1)
    G = np.stack([c[0] + X * a, c[1] + Z * b, d], -1); R.grid(G, C, "_c", cu=True, flip=True, uv=uv.reshape(-1, 2))
    if tx == "escudo": R += escudo(M, c)
    R.emit(mb, M, S, sx, sy); o = mb.build(T); o["estado_documental"] = est; return o
def escudo(M, c):
    """Escudo del frontal: corona real, cruz y dos óvalos con guirnalda de plata y piedras (P1130841, 849 y 857)."""
    R = Rel(); q = lambda x, y, d=.006: (c[0] + (x - 336) * .0003333, c[1] + (450 - y) * .0003333, d); W0, H0 = 1 / 1.42, 1 / 1.18
    M["rojo"] = material("TR_Esmalte_Rojo", (.36, .075, .07), .34, 0, coat=.4); M["pl"] = material("TR_Plata_Escudo", (.88, .84, .74), .24, 1); M["gv"] = material("TR_Piedra_Verde", (.05, .42, .34), .08, 0, coat=1); M["gr"] = material("TR_Piedra_Roja", (.60, .04, .08), .08, 0, coat=1); M["bl"] = material("TR_Esmalte_Blanco", (.62, .47, .44), .3, 0, coat=.6)
    def tb(P, r, mt, d=.007): P = cr(A([q(*p, d)[:2] for p in P]), 6); n = len(P); T = tang(P); N = np.stack([-T[:, 1], T[:, 0]], 1); th = np.linspace(-1, 1, L.nd(7, 5, 3)); G = np.empty((n, len(th), 3)); G[..., :2] = P[:, None] + N[:, None] * (th * r)[None, :, None]; G[..., 2] = d - .003 + r * np.sqrt(np.clip(1.05 - th ** 2, 0, 1)); R.grid(G, None, mt, flip=True)
    def disco(x, y, rx, ry, mt, d, bul=.004): a = np.linspace(0, 2 * math.pi, L.nd(48, 28, 14), endpoint=False); r = np.linspace(0, 1, 6); p = q(x, y, d); R.grid(np.stack([p[0] + r[:, None] * rx * np.cos(a), p[1] + r[:, None] * ry * np.sin(a), d + bul * (1 - np.broadcast_to(r[:, None] ** 2, (6, len(a))))], -1), None, mt, cu=True, flip=True)
    # gorro y corona
    disco(330, 245, .040, .034, "rojo", .006, .010); disco(330, 335, .032, .006, "rojo", .007, .003)
    for P in ([(185, 270), (195, 210), (255, 165), (330, 150)], [(475, 270), (465, 210), (405, 165), (330, 150)], [(262, 268), (268, 215), (300, 172), (330, 150)], [(398, 268), (392, 215), (360, 172), (330, 150)], [(330, 275), (330, 210), (330, 150)]):
        tb(P, .0022, "pl", .016); pp = resamp(cr(A(P, float), 6), 9)
        if L.QL < 2: [bola(R, q(*p, .0185), .0024, 1, "pl", nu=L.nd(9, 6)) for p in pp[1:]]
    tb([(178, 290), (250, 312), (330, 318), (410, 312), (482, 290)], .0050, "pl", .015); tb([(182, 272), (250, 292), (330, 298), (410, 292), (478, 272)], .0020, "pl", .017)
    for i, x in enumerate((205, 255, 330, 405, 455)): bola(R, q(x, 303 + (8 if i in (1, 3) else 14 if i == 2 else 0) - 8, .021), .0030, .8, ("gr", "gv")[i % 2], nu=8); acanto(R, [q(x, 285, .016), q(x, 262, .021), q(x, 242, .020)], .013, .004, 3, mat="pl")
    bola(R, q(330, 140, .017), .0060, 1, "pl"); tb([(330, 135), (330, 92)], .0022, "pl", .016); tb([(314, 112), (346, 112)], .0022, "pl", .016)
    # cruz y óvalos
    tb([(330, 345), (330, 450), (330, 560)], .0036, "rojo", .010); tb([(232, 437), (330, 437), (425, 437)], .0040, "rojo", .010)
    for x, mt in ((235, "rojo"), (435, "bl")): disco(x, 605, .0290, .0430, mt, .009, .005); a = np.linspace(0, 2 * math.pi, 25); tb([(x + 87 * math.cos(t), 605 + 129 * math.sin(t)) for t in a], .0024, "pl", .012)
    for i in range(5): tb([(178 + 3 * abs(i - 2), 535 + 34 * i), (235, 540 + 34 * i), (290 - 3 * abs(i - 2), 535 + 34 * i)], .0011, "pl", .015)
    disco(462, 660, .015, .020, "rojo", .013, .002); disco(405, 560, .013, .018, "rojo", .013, .002); tb([(435, 480), (435, 730)], .0010, "pl", .015); tb([(352, 605), (518, 605)], .0010, "pl", .015)
    # guirnalda de hojas de plata y piedras
    G = cr(A([(455, 300), (505, 370), (535, 470), (548, 580), (525, 690), (450, 765), (330, 792), (210, 765), (138, 690), (112, 580), (125, 470), (150, 370), (200, 300)], float), 8); G = resamp(G, L.nd(46, 34, 18)); 
    for i, p in enumerate(G):
        t = tang(G)[i]; m = A([-t[1], t[0]])
        for s in (-1, 1): e = p + t * 14 + m * s * 24; acanto(R, [q(*p, .008), q(*(p * .4 + e * .6 + t * 3), .014), q(*e, .012)], .013, .005, 2, mat="pl")
        if i % 3 == 0: bola(R, q(*p, .014), .0036, .7, ("gv", "gr", "gv")[i // 3 % 3], nu=8)
    return R

# ---------------------------------------------------------------- ángeles
_ang = {}
GIRO = {'A': -20, 'B': 10}      # torsión del cuerpo respecto al paño
TGN = {"head/head-round": .5, "head/head-age-decr": .6, "eyes/l-eye-scale-incr": .75, "eyes/r-eye-scale-incr": .75, "eyes/l-eye-height2-incr": .35, "eyes/r-eye-height2-incr": .35, "mouth/mouth-scale-horiz-decr": .55, "mouth/mouth-angles-up": .35, "cheek/l-cheek-volume-incr": .7, "cheek/r-cheek-volume-incr": .7, "nose/nose-scale-horiz-decr": .45, "nose/nose-scale-vert-decr": .30, "eyebrows/eyebrows-angle-up": .5, "head/head-scale-horiz-incr": .55, "head/head-scale-vert-incr": .35, "head/head-scale-depth-incr": .55}
def _nino(pose):
    from fig import Fig, pintar
    k = (pose, L.QL)
    if k in _ang: return _ang[k]
    f = Fig("n", .495, gender=.5, age=.075, weight=.86, muscle=.40, prop=.5, sub=1, tg=TGN); o = f.o
    o.modifiers["Armature"].use_deform_preserve_volume = True; c = o.modifiers.new("cs", "CORRECTIVE_SMOOTH"); c.iterations = 14; c.smooth_type = "LENGTH_WEIGHTED"; c.use_only_smooth = False
    clav = lambda s, a, b: (f.gira("clavicle." + s, (0, 1, 0), a), f.gira("clavicle." + s, (0, 0, 1), b))
    if pose == "A":   # P1130841: torso ladeado, brazo tendido hacia la esquina, el otro cruza al regazo, rodilla al frente y pierna atrás
        f.gira("spine05", (0, 1, 0), 5); f.gira("spine03", (0, 1, 0), 7); f.gira("spine02", (0, 0, 1), 10); clav("L", -10, 0); clav("R", 4, 16)
        f.brazo("L", (.20, -.10, .09), (.5, .5, -.5), mano=(.9, -.25, .35)); f.brazo("R", (.10, -.20, -.13), (-.2, -.5, -.9), mano=(.95, -.35, .05)) if False else f.brazo("R", (-.13, -.20, -.13), (.35, -.55, -.8), mano=(-.9, -.4, .12))
        f.pierna("L", (.05, -.12, -.27), (.12, -1, .2)); f.pierna("R", (.10, .13, -.27), (.05, -1, -.9)); f.orienta_cabeza((-.22, -1, -.06), (.24, 0, 1))
    if pose == "B":   # P1130863 y 871: turiferario; brazo adelantado del que cuelgan las cadenas, pierna caída y pie colgante
        f.gira("spine05", (0, 1, 0), -4); f.gira("spine03", (0, 1, 0), -6); f.gira("spine02", (0, 0, 1), -8); clav("L", 0, -8); clav("R", 6, 6)
        f.brazo("L", (.12, -.21, -.02), (.7, .1, -.7), mano=(.35, -.9, -.1)); f.brazo("R", (.17, .02, .09), (.4, .5, -.6), mano=(.8, .1, .6)); f.pierna("L", (.04, -.15, -.25), (.1, -1, .3)); f.pierna("R", (.05, -.02, -.33), (.05, -1, -.4)); f.orienta_cabeza((.22, -1, -.12), (-.20, 0, 1))
    f.dedos("R", .30, .2); f.dedos("L", .34, .25); f.cerrar(); f.ir = .60; _ang[k] = (f, pintar(f, tono=(.90, .71, .62), mej=.60, labio=(.74, .26, .24), ceja=(.26, .16, .10), iris=(.17, .11, .07), cej=.10)); return _ang[k]
def cabellera(mb, f, mat, col, seed=0):
    """Pelo corto y macizo, tallado en mechones ondulados que nacen en la coronilla (P1130841)."""
    from mathutils import Vector
    from lib import smooth, noise3
    r = np.random.default_rng(seed); e = f.ed; B = A([f.x, f.f, f.u]); c = f.hc; col = A(col); R0 = {}
    def rad(d):
        D = Vector((d / np.linalg.norm(d)) @ B); h = f.hb.ray_cast(Vector(c) + D * e * 4, -D, e * 4); return e * 4 - h[3] if h[0] is not None else e * 1.7
    # borde del pelo según el azimut: flequillo corto, tapa media oreja y baja en la nuca
    def zb(az): a = np.abs(az); return np.interp(a, [0, .45, .80, 1.15, 1.5, 2.2, 3.15], [.66, .60, .34, -.10, -.30, -.52, -.62])
    na, nq = L.nd((190, 60), (110, 36), (34, 12), (14, 6)); az = np.linspace(-math.pi, math.pi, na, endpoint=False); G = np.empty((nq, na, 3)); C = np.empty((nq, na, 3)); K = A([-.05, -.38, 1.]); K /= np.linalg.norm(K)
    for i, a in enumerate(az):
        z1 = math.sin(math.atan(zb(a))) + .05 * math.sin(a * 9 + 1) + .035 * math.sin(a * 17); h = math.sqrt(max(.01, 1 - z1 * z1)); en = A([h * math.sin(a), h * math.cos(a), z1])
        for k in range(nq):
            q = k / (nq - 1); d = K * (1 - q) + en * q + A([0, 0, .0]); d = d / np.linalg.norm(d); d = d / np.linalg.norm(d); w = a * 6.5 + 1.8 * math.sin(q * 5 + a * 2) + 2.2 * math.sin(a * 2.3 + seed); m = abs(math.sin(w)); fi = abs(math.sin(w * 3.1 + q * 4)); fin = L.smooth(0, .10, 1 - q)
            t = .26 + .20 * math.sin(math.pi * min(1, q * 1.05)) ** .6 + .17 * (m ** .7 - .4) * L.smooth(.02, .3, q) + .035 * (fi - .5) * L.smooth(.02, .3, q); G[k, i] = c + (d @ B) * (rad(d) + e * (t * fin - .06 * (1 - fin))); C[k, i] = col * (.35 + .95 * (m ** .7) * (.6 + .4 * fi))
    mb.grid(G, mat, C, closed_u=True, flip=True)
    for i in range(L.nd(64, 44, 14, 0)):   # rizos sueltos en los bordes
        a = -math.pi + 2 * math.pi * (i + .6 * r.random()) / L.nd(64, 44, 14, 1); z1 = math.sin(math.atan(zb(a))) + r.uniform(-.02, .22); h = math.sqrt(max(.01, 1 - z1 * z1)); d = A([h * math.sin(a), h * math.cos(a), z1]); p = c + (d @ B) * (rad(d) + e * .10); D = d @ B; t1 = np.cross(D, f.u); t1 /= np.linalg.norm(t1); t2 = np.cross(D, t1); sg = r.choice([-1, 1]); ph = r.uniform(-1.2, .6); q = np.linspace(0, 1, 10); Rz = e * r.uniform(.16, .24) * (1.1 - .75 * q)
        P = p + D * (e * .10 * np.sin(q * 3))[:, None] + t1 * (sg * Rz * np.cos(ph + q * 4.6))[:, None] + t2 * (Rz * np.sin(ph + q * 4.6))[:, None]; tube(mb, P, e * .085 * (1.1 - .75 * q), mat, L.nd(7, 6, 4), col * r.uniform(.8, 1.35))
def angel(M, T, nom, pose, S, u, z, d, sx, sy, espejo, pelo_=(.17, .11, .08), ala_=((.34, .56, .50), (.42, .62, .56), (.62, .56, .34)), pano=(.96, .80, .48)):
    from fig import carnes, rizos, ala, ropa, panio
    f, C = _nino(pose); mb = MB(nom); hp = (f.J["upperleg01.L"][0] + f.J["upperleg01.R"][0]) / 2; pm = f.J["finger3-1.L"][0] if "finger3-1.L" in f.J else f.J["wrist.L"][1]
    carnes(mb, f, M, C, lambda r, V: r == r); cabellera(mb, f, M["poli"], pelo_, seed=len(nom) + sum(map(ord, nom)) % 7)
    # paño corto a la cadera: vuelta cruzada, pico delantero y cabo suelto a un lado
    kL, kR = f.J["lowerleg01.L"][0], f.J["lowerleg01.R"][0]; bv = f.bv; from mathutils import Vector
    def pg(x, z, o=.007): h_ = bv.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0)), 2); return A(h_[0]) + A([0, -o, 0]) if h_[0] is not None else A([x, hp[1] - .02, z])
    q = lambda x, z, o=.008: pg(hp[0] + x, hp[2] + z, o)
    ropa(mb, f, lambda r, V: (V[:, 2] > hp[2] - .020 + .35 * (V[:, 0] - hp[0])) & (V[:, 2] < hp[2] + .018 + .30 * (V[:, 0] - hp[0])) & np.isin(r, ("thigh", "torso")), .005, M["estofado"], pano, fold=.007, fr=26, dirv=(.35, 0, 1), seed=len(nom), borde=(.0016, M["oro"]))
    panio(mb, [[q(-.056, -.004), q(-.02, .006, .012), q(.02, .018, .012), q(.060, .036)], [q(-.058, -.026, .012), q(-.02, -.020, .018), q(.02, -.004, .016), q(.062, .016, .010)], [q(-.050, -.046, .010), q(-.018, -.050, .016), q(.018, -.030, .014), q(.060, -.004, .009)]], M["estofado"], pano, 40, 22, 4.5, .009, galon=(.0014, M["oro"]))
    p0 = q(-.056, .0, .012); panio(mb, [[p0 + A([.004, .004, .014]), p0 + A([-.022, -.004, .006]), p0 + A([-.050, .010, -.006]), p0 + A([-.078, .022, .004])], [p0 + A([.004, .0, -.004]), p0 + A([-.022, -.012, -.014]), p0 + A([-.050, .004, -.030]), p0 + A([-.084, .018, -.026])], [p0 + A([.002, .004, -.026]), p0 + A([-.020, -.004, -.040]), p0 + A([-.044, .012, -.058]), p0 + A([-.070, .024, -.062])]], M["estofado"], pano, 30, 18, 3.5, .009, galon=(.0014, M["oro"]))
    g = f.J["spine01"][1]
    for s in (-1, 1): ala(mb, g + A([s * .022, .040, -.004]), (s * .75, .10, -.62), (s * .6, .05, .75), .128, M["estofado"], list(ala_), n=8)
    o = mb.build(T); base = S(A([[u, z, d]]))[0]; n_ = S(A([[u, z, d + .1]]))[0] - base; an = math.degrees(math.atan2(n_[0], -n_[1])) + (GIRO[pose] if espejo else -GIRO[pose]) * (-1 if False else 1)
    me = o.data; me.transform(Matrix.Translation((-hp[0], -hp[1], -hp[2]))); q = pm - hp
    if espejo: me.transform(Matrix.Diagonal((-1, 1, 1, 1))); me.flip_normals(); q = q * A([-1, 1, 1])
    p = base * A([sx, 1, 1]); an = an * sx
    if sy == -1: p = p * A([1, -1, 1]) + A([0, 2 * CY, 0]); an = 180 - an
    tr(o, p, an); m = np.array(Matrix.Rotation(math.radians(an), 3, "Z")) @ q + p; return o, m
def incensario(M, T, nom, p, largo=.17):
    """Incensario de plata colgado por cadenas (P1130871). Pivote en el punto de cuelgue."""
    mb = MB(nom); z = -largo; se = L.nd(28, 18, 9, 6); gal = lambda a, k: 1 + .05 * np.cos(a * 12)
    lathe(mb, [(0, z - .083), (.018, z - .083), (.019, z - .078), (.011, z - .072), (.009, z - .066), (.013, z - .062), (.022, z - .054), (.0275, z - .043), (.0285, z - .036), (.027, z - .031), (.0285, z - .029), (.024, z - .026)], M["plata"], seg=se, fn=gal); lathe(mb, [(.024, z - .026), (.021, z - .018), (.014, z - .010), (.0155, z - .007), (.0165, z - .004), (.011, z + .001), (.007, z + .008), (.0065, z + .011), (.003, z + .014), (0, z + .015)], M["plata"], seg=se, fn=gal)
    for i in range(3):
        a = i * 2.094 + .4; P0 = A([.024 * math.cos(a), .024 * math.sin(a), z - .028]); P1 = A([.004 * math.cos(a), .004 * math.sin(a), 0]); n = L.nd(34, 20, 0, 0)
        if n:
            for k in range(n): c = P0 + (P1 - P0) * (k + .5) / n; t = np.linspace(0, 2 * math.pi, 9)[:-1]; ax = A([1, 0, 0]) if k % 2 else A([0, 1, 0]); tube(mb, c + np.outer(np.cos(t), ax) * .0020 + np.outer(np.sin(t), A([0, 0, 1])) * largo / n * .72, .00065, M["plata"], 4, closed=True)
        else: tube(mb, np.stack([P0, P1]), .0012, M["plata"], 3)
    lathe(mb, [(0, -.004), (.006, -.003), (.007, .001), (0, .006)], M["plata"], seg=10); return tr(mb.build(T), p)

# ---------------------------------------------------------------- luz
def puntilla(mb, M, rz, z1, alto, n=5):
    """Corona calada de metal dorado con picos colgantes. rz(z)->radio."""
    R = Rel(); per = 2 * math.pi * rz(z1); p = per / n; W = 1 / 1.42
    S = lambda V: np.stack([(rz(V[:, 1]) + V[:, 2]) * np.cos(V[:, 0] / per * 2 * math.pi), (rz(V[:, 1]) + V[:, 2]) * np.sin(V[:, 0] / per * 2 * math.pi), V[:, 1]], 1)
    if L.QL < 2:
        for i in range(n):
            c = (i + .5) * p; h = alto
            for s in (-1, 1):
                cinta(R, [(c + s * p * .03, z1 - h * .10), (c + s * p * .20, z1 - h * .08), (c + s * p * .27, z1 - h * .28), (c + s * p * .14, z1 - h * .40)], p * .075 * W, .003, v1=(-s, p * .05), d=.001); cinta(R, [(c + s * p * .48, z1 - h * .06), (c + s * p * .36, z1 - h * .30), (c + s * p * .22, z1 - h * .52), (c + s * p * .06, z1 - h * .66)], p * .07 * W, .003, v1=(-s, p * .035), d=.001)
                acanto(R, [(c + s * p * .10, z1 - h * .50, .001), (c + s * p * .08, z1 - h * .68, .004), (c + s * p * .02, z1 - h * .84, .003)], p * .13, .003, 3); acanto(R, [(c + s * p * .5, z1 - h * .10, .001), (c + s * p * .46, z1 - h * .28, .004), (c + s * p * .5, z1 - h * .48, .003)], p * .15, .003, 3)
            acanto(R, [(c, z1 - h * .58, .001), (c, z1 - h * .80, .005), (c, z1 - h * 1.02, .003)], p * .17, .004, 3); bola(R, (c, z1 - h * .30, .003), p * .05, .7, nu=8)
    else:
        a = np.linspace(0, per, n * L.nd(8, 8, 8, 4) + 1); b = .45 + .55 * np.abs(((a / p) % 1) * 2 - 1) ** 1.0; b = 1.45 - b; R.grid(np.stack([np.stack([a, np.full_like(a, z1), a * 0 + .002], 1), np.stack([a, z1 - alto * b, a * 0 + .002], 1)]), None, flip=True)
    for V, F, C, m, uv in R.p: mb.add(S(V), F, M["laton"], C)
    t = np.linspace(0, 2 * math.pi, L.nd(64, 40, 18, 10), endpoint=False); tube(mb, np.stack([rz(z1) * 1.01 * np.cos(t), rz(z1) * 1.01 * np.sin(t), 0 * t + z1], 1), rz(z1) * .045, M["laton"], L.nd(8, 6, 4, 3), closed=True)
def llama(mb, M, c, h): lathe(mb, [(0, c[2]), (h * .15, c[2] + h * .16), (h * .19, c[2] + h * .34), (h * .13, c[2] + h * .60), (h * .05, c[2] + h * .85), (0, c[2] + h)], M["llama"], c=(c[0], c[1], 0), seg=L.nd(16, 10, 6, 5)); tube(mb, A([[c[0], c[1], c[2] - h * .2], [c[0], c[1], c[2] + h * .2]]), h * .03, M["mecha"], 4)
def vaso(k, z0): # tulipa de guardabrisas; perfil leído de P1130857 (radio, altura)
    return [(.062 * k, z0), (.066 * k, z0 + .03 * k), (.078 * k, z0 + .11 * k), (.084 * k, z0 + .18 * k), (.080 * k, z0 + .25 * k), (.069 * k, z0 + .33 * k), (.066 * k, z0 + .37 * k), (.070 * k, z0 + .41 * k), (.080 * k, z0 + .452 * k)]
def fanal(M, T, nom, loc):
    """Fanal de esquina: taco de madera dorada, base cincelada, tulipa, corona calada y velón rojo. Pivote en la base."""
    se = L.nd(72, 44, 20, 10); mb = MB(nom + "_Base"); lathe(mb, [(0, 0), (.098, 0), (.098, .110), (.088, .112), (0, .112)], M["oro_mate"], seg=se)
    lathe(mb, [(.05, .112), (.106, .113), (.108, .119), (.105, .124), (.099, .128), (.103, .150), (.108, .154), (.104, .160), (.092, .163), (.086, .170), (.084, .182), (.087, .198), (.093, .206), (.092, .210), (.080, .214), (.0, .214)], M["laton"], seg=se)
    if L.QL < 2:
        R = Rel(); n = 14
        for i in range(n): a = i / n; acanto(R, [(a, .166, .002), (a, .182, .006), (a, .202, .003)], .030, .005, 3); acanto(R, [(a + .5 / n, .128, .002), (a + .5 / n, .140, .005), (a + .5 / n, .152, .004)], .036, .004, 2); acanto(R, [(a, .200, .004), (a, .212, .009), (a, .222, .004)], .034, .004, 3)
        rr = lambda z: np.interp(z, [.12, .128, .15, .163, .17, .182, .198, .222], [.108, .100, .1035, .092, .086, .0845, .088, .096])
        def SS(V): r0 = rr(V[:, 1]) + V[:, 2]; a = V[:, 0] * 2 * math.pi; return np.stack([r0 * np.cos(a), r0 * np.sin(a), V[:, 1]], 1)
        for V, F, C, m, uv in R.p:
            u0 = V[:, 0].mean(); W = V.copy(); W[:, 0] = u0 + (V[:, 0] - u0) / (2 * math.pi * .095); mb.add(SS(W), F, M["laton"], C)
        for i in range(L.nd(60, 40)): a = i / L.nd(60, 40) * 2 * math.pi; esfera(mb, (.1075 * math.cos(a), .1075 * math.sin(a), .157), .0048, M["laton"], nu=8, nv=6)
    z0 = .214; b = tr(mb.build(T), loc); mb = MB(nom + "_Tulipa"); lathe(mb, vaso(1, z0), M["cristal"], seg=se, cap=False); o = tr(mb.build(T), loc); prof = A(vaso(1, z0)); mb = MB(nom + "_Corona"); puntilla(mb, M, lambda z: np.interp(z, prof[:, 1], prof[:, 0]) + .0015, z0 + .452, .115, 5); tr(mb.build(T), loc)
    mb = MB(nom + "_Velon"); lathe(mb, [(0, z0), (.0375, z0), (.0375, z0 + .272), (.035, z0 + .278), (.030, z0 + .276), (.010, z0 + .268), (0, z0 + .268)], M["cera"], seg=L.nd(48, 28, 14, 8)); v = tr(mb.build(T), loc); v["encendible"] = True
    mb = MB(nom + "_Llama"); llama(mb, M, (0, 0, z0 + .278), .045); f = tr(mb.build(T), loc); f["encendible"] = True; return b
LUCES = [(0, .10, .845), (.23, .05, .505), (-.23, .05, .505), (.43, -.06, .385), (-.43, -.06, .385), (.655, .06, .235), (-.655, .06, .235)]   # (a lo largo, hacia fuera, cota de la arandela)
def candelabro(M, T, nom, loc, rz):
    """Candelabro lateral arborescente de siete luces con guardabrisas (P1130877, 885 y 893). Ejes locales: X a lo largo del costado, -Y hacia fuera."""
    se = L.nd(40, 26, 12, 7); gal = lambda a, k: 1 + .07 * np.abs(np.cos(a * 6)) if L.QL < 3 else np.ones_like(a); mb = MB(nom + "_Metal"); m = M["laton"]
    lathe(mb, [(0, 0), (.060, 0), (.062, .012), (.050, .018), (.034, .026), (.030, .038)], m, seg=se); lathe(mb, [(.030, .038), (.050, .048), (.066, .070), (.068, .092), (.056, .112), (.036, .122)], m, seg=se * (2 if L.QL < 2 else 1), fn=gal); lathe(mb, [(.036, .122), (.042, .130), (.040, .150), (.050, .158), (.050, .166), (.030, .172), (.036, .24), (.042, .30), (.034, .36), (.040, .37), (.040, .385), (.026, .392), (.022, .46), (.030, .50), (.034, .505), (.030, .515), (.016, .525), (.014, .60), (0, .61)], m, seg=se)
    def hoja3(P, w, h, nm, lob=5):
        R = Rel(); acanto(R, P, w, h, lob, nm=nm); [mb.add(V, F, m, C) for V, F, C, _, _ in R.p]
    def macolla(c, d, k=1., n=6, lat=None):      # nudo de hojas: envuelve el punto c y se abre hacia d
        d = A(d, float); d /= np.linalg.norm(d); u = np.cross(d, A([.31, .2, .93])); u /= np.linalg.norm(u); v = np.cross(d, u); c = A(c, float); esfera(mb, c, .016 * k, m, nu=L.nd(14, 9, 6, 4), nv=L.nd(9, 6, 4, 3))
        for i in range(L.nd(n, n, 4, 0)): a = i * 2 * math.pi / n; w = u * math.cos(a) + v * math.sin(a); hoja3([c - d * .012 * k + w * .010 * k, c + d * .014 * k + w * .026 * k, c + d * .040 * k + w * .034 * k, c + d * .056 * k + w * .052 * k, c + d * .046 * k + w * .062 * k], .034 * k, .010 * k, w)
    def brazo(P, r0, r1, hojas=(), cara=None, n=0):
        P = resamp(cr(A(P, float), 10), n or L.nd(48, 32, 14, 7)); q = np.linspace(0, 1, len(P)); tube(mb, P, (r0 + (r1 - r0) * q) * (1 + .10 * np.cos(q * 34) * (L.QL < 2)), m, L.nd(12, 9, 6, 4)); Tt = np.gradient(P, axis=0); Tt /= np.linalg.norm(Tt, axis=1)[:, None]
        if L.QL < 3:
            for k, t in enumerate(hojas):
                g = int(t * (len(P) - 1)); nb = np.cross(cara, Tt[g]); 
                for s in ((1, -1) if L.QL < 2 else ((-1) ** k,)): hoja3([P[g], P[g] + Tt[g] * .024 + nb * s * .020, P[g] + Tt[g] * .050 + nb * s * .034, P[g] + Tt[g] * .058 + nb * s * .054, P[g] + Tt[g] * .044 + nb * s * .062], .038, .011, nb * s, 3)
                for s in (1, -1): hoja3([P[g], P[g] + Tt[g] * .022 + cara * s * .016, P[g] + Tt[g] * .046 + cara * s * .026, P[g] + Tt[g] * .056 + cara * s * .042], .030, .009, cara * s, 3) if L.QL < 2 else None
        return P
    for lz, rr_, k in ((.385, .034, 1.0), (.168, .040, 1.25)):      # coronas de acanto del balaustre
        for i in range(8): a = (i + (.5 if k > 1 else 0)) * math.pi / 4; q = A([math.cos(a), math.sin(a), 0]); hoja3([q * (rr_ - .006) + A([0, 0, lz]), q * (rr_ + .006) + A([0, 0, lz + .05 * k]), q * (rr_ + .022) + A([0, 0, lz + .095 * k]), q * (rr_ + .050) + A([0, 0, lz + .112 * k]), q * (rr_ + .056) + A([0, 0, lz + .095 * k])], .044 * k, .010, q) if L.QL < 3 else None
    ex, ey, ez = A([1., 0, 0]), A([0, 1., 0]), A([0, 0, 1.])
    brazo([(0, 0, .50), (0, .012, .60), (0, .034, .70), (0, .030, .80), (0, -.002, .870), (0, .034, .905), (0, .052, .880)], .024, .012, (.18, .36, .54, .72), ex)      # tallo superior en S con acanto
    for i, (s, o, z) in enumerate(LUCES):
        e = A([s, -o, z]); d = A([s, -o, 0]); R_ = np.linalg.norm(d); d = d / R_; lat = np.cross(ez, d); c0 = z - .165; bajo = i > 2
        if i == 0: P = brazo([(0, .022, .80), (0, -.012, .850), (0, -.050, .835), (0, -.070, .770), (0, -.072, .715)], .0085, .0085, (), ex); macolla(P[-1], (0, -.2, -1), .9); brazo([(0, -.072, .715), (0, -.085, .650), (0, -.115, .628), (0, -.122, .655), (0, -.10, c0)], .015, .013, (.3,), ex)
        else:
            Rm = R_ - .115 if bajo else R_ - .075; ht = c0 + (.115 if bajo else .085); h0 = max(.20, min(.42, ht - .06)); zc = c0 + .005 if bajo else c0 - .035; hc = .068 if bajo else .050
            P = brazo([d * .025 + ez * h0, d * (.03 + Rm * .22) + ez * (h0 + .05), d * (Rm * .55) + ez * ht, d * (Rm * .85) + ez * (ht - .02), d * Rm + ez * (zc + .045), d * Rm + ez * zc], .0105, .0090, (.16,), lat); macolla(P[-1], -ez + d * .25, 1.05)
            brazo([d * Rm + ez * zc, d * (Rm - .004) + ez * (zc - hc * .75), d * (Rm + .042) + ez * (zc - hc * 1.55), d * (Rm + .092) + ez * (zc - hc * 1.25), d * (R_ + .006) + ez * (c0 - hc * .5), d * R_ + ez * c0], .0165, .0140, (.12, .36, .60), lat)
            if L.QL < 3: x = d * (Rm + .042) + ez * (zc - hc * 1.55); t = np.linspace(0, 1.7 * math.pi, L.nd(18, 12, 7)); rz_ = .030 * (1 - .13 * t); tube(mb, x + ez * .031 + np.outer(np.cos(t - math.pi / 2) * rz_, d) + np.outer(np.sin(t - math.pi / 2) * rz_, ez), .0085 * (1 - .10 * t), m, L.nd(9, 7, 4))     # voluta interior de la C
        macolla((e[0], e[1], c0 - .008), ez, .72, 6)
        cc = (e[0], e[1], 0); lathe(mb, [(.010, c0 - .005), (.017, c0 + .004), (.028, c0 + .012), (.037, c0 + .026), (.037, c0 + .040), (.025, c0 + .050)], m, c=cc, seg=se, fn=gal); lathe(mb, [(.025, c0 + .050), (.030, c0 + .055), (.023, c0 + .061), (.034, c0 + .070), (.036, c0 + .074), (.013, c0 + .078), (.013, c0 + .118), (0, c0 + .118)], m, c=cc, seg=se)
    if L.QL < 2:
        for s in (-1, 1): brazo([(s * .03, 0, .14), (s * .11, 0, .12), (s * .165, 0, .04), (s * .125, 0, -.015), (s * .080, 0, .020)], .013, .008, (.25, .5), ey, 26)
    b = tr(mb.build(T), loc, rz); k = .42; tu, co, ci, ll = MB(nom + "_Tulipas"), MB(nom + "_Coronas"), MB(nom + "_Cirios"), MB(nom + "_Llamas"); pr = A(vaso(1, 0))
    kr, kz = .62, .45; pr = pr * A([kr, kz])
    for s, o, z in LUCES:
        c0 = z - .165 + .074; cc = (s, -o, 0); lathe(tu, [(.020, c0)] + [(r, c0 + .004 + zz) for r, zz in pr], M["cristal"], c=cc, seg=L.nd(36, 24, 12, 7), cap=False); t = MB("x"); puntilla(t, M, lambda q: np.interp(q, pr[:, 1], pr[:, 0]) + .001, pr[-1, 1], .055, 5)
        for V, F0 in ((np.concatenate(t.V), t.F),): co.add(V + A([s, -o, c0 + .004]), F0, M["laton"], np.concatenate(t.C) / L.TINTE["TR_Metal_Dorado"])
        lathe(ci, [(0, c0 + .040), (.0115, c0 + .040), (.0115, c0 + .108), (.009, c0 + .110), (0, c0 + .108)], M["cera"], c=cc, seg=L.nd(20, 12, 8, 6)); llama(ll, M, (s, -o, c0 + .110), .030)
    for x in (tu, co, ci, ll): q = tr(x.build(T), loc, rz); q["encendible"] = x in (ci, ll)
    return b

# ---------------------------------------------------------------- tablero, columnas, cajas
def tablero(M, T):
    mb = MB("Tablero_Superior"); L.box(mb, -.76, .76, .52, LL - .52, .660, ZT - .018, M["tablero"], bev=.004)
    for i in range(7): x0 = -.775 + i * 1.55 / 7; L.box(mb, x0 + .0008, x0 + 1.55 / 7 - .0008, .505, LL - .505, ZT - .018, ZT, M["tablero"], bev=.0015)
    mb.build(T); mb = MB("Tapa_Interior_Canasto"); P = [(x * .955, CY + (y - CY) * .985) for x, y in __import__("canasto").planta()]; mb.add([(x, y, .655) for x, y in P], [tuple(range(len(P)))], M["fondo"], smooth=False); mb.build(T)
    mb = MB("Caja_Floral_Frontal"); L.box(mb, -.145, .145, .335, .50, .660, .840, M["oro_mate"], bev=.003); mb.build(T); mb = MB("Caja_Floral_Trasera"); L.box(mb, -.145, .145, LL - .50, LL - .335, .660, .840, M["oro_mate"], bev=.003); mb.build(T)
    for n, s in (("Izquierdo", 1), ("Derecho", -1)): mb = MB("Soporte_Candelabro_" + n); lathe(mb, [(0, 0), (.085, 0), (.085, .125), (.080, .130), (0, .130)], M["oro_mate"], seg=L.nd(48, 28, 14, 8)); tr(mb.build(T), (s * .865, CY, .668))
def columna(M, T, nom, loc, h, r0, r1, rota=False, rz=0):
    """Columna marmolizada: basa cuadrada de cantos vivos redondeados, toro, fuste en talud y collarino; la rota acaba en fractura."""
    mb = MB(nom); se = L.nd(96, 56, 24, 12); u = lambda n, k: np.stack([np.tile(np.linspace(0, 1, n), (k, 1)), np.tile(np.linspace(0, 2.2 * h, k)[:, None], (1, n))], -1); b = min(r0 * 1.36, .312); kt = min(1., b * .97 / (r0 * 1.24)); a = np.linspace(0, 2 * math.pi, se + 1); sq = lambda p: 1 / (np.abs(np.cos(a)) ** p + np.abs(np.sin(a)) ** p) ** (1 / p)
    ri = L.noise3(np.stack([np.cos(a), np.sin(a), 0 * a], 1) * r0, 9, 4) * .03; Q = []
    for r, z in ((0, 0), (b, 0), (b * 1.02, .02), (b, .085), (b * .95, .102), (b * .80, .106)): Q.append((r * (sq(7) if r else 1) * (1 + ri * (r > 0)), z))
    for r, z in ((r0 * 1.18, .108), (r0 * 1.24, .135), (r0 * 1.22, .165), (r0 * 1.10, .188), (r0 * 1.02, .196)): Q.append((max(r * kt, r0 * 1.01) + 0 * a, z))
    hs = h if rota else h - .13
    for q in np.linspace(0, 1, L.nd(26, 14, 7, 3)):
        z = .20 + (hs - .20) * q
        if rota: top = hs - .40 * (.5 + .5 * np.cos(a - math.pi - .25)) ** 1.15 - .012 * np.sin(a * 5) - .007 * np.sin(a * 13); zz = .20 + (top - .20) * q
        else: zz = z
        Q.append(((r0 + (r1 - r0) * (zz - .2) / (h - .2)) * (1 + 0 * a), zz))
    if rota:      # fractura oblicua escalonada, más clara (foto web «paso» 2026)
        rt = Q[-1][0]; tz = Q[-1][1]; nr = L.nd(30, 16, 6, 3); G = []
        for k in np.linspace(1, 0, nr): x, y = rt * k * np.cos(a), rt * k * np.sin(a); pl_ = hs - .20 + .20 * x / rt.mean(); g_ = np.round((y * .35 + pl_) / .034) * .034 - y * .35; w_ = min(1, (1 - k) * 5); G.append(np.stack([x, y, tz * (1 - w_) + (g_ * .55 + pl_ * .45 + .018 * (L.noise3(np.stack([x, y, 0 * x], 1), 26, 8) - .5) + .018 * w_) * w_], 1))
        G = np.stack(G); U_ = np.stack([G[..., 1] / (2 * math.pi * r0) * 1.6 + .3, G[..., 2] / (2 * math.pi * r0) * 1.6], -1); M["rot"] = material("TR_Fractura_Columna", (.8, .8, .8), .62, 0, os.path.join(TEX, "fractura_col.jpg")); mb.grid(G, M["rot"], (1, 1, 1), U_)
    else:
        for r, z in ((1.02, 0), (1.10, .010), (1.20, .035), (1.24, .065), (1.20, .095), (1.05, .118), (.6, .128), (0, .130)): Q.append((r1 * r + 0 * a, hs + z))
    G = np.stack([np.stack([r * np.cos(a), r * np.sin(a), z + 0 * a], 1) for r, z in Q]); zv = np.stack([G[..., 2] + .0], -1); U = np.concatenate([np.broadcast_to((a / math.pi * .5)[None, :, None], (*zv.shape[:2], 1)), np.cumsum(np.linalg.norm(np.diff(G, axis=0, prepend=G[:1]), axis=-1), 0)[..., None] / (2 * math.pi * r0)], -1); mb.grid(G, M["marmol"], (1, 1, 1), U)
    o = tr(mb.build(T), loc, rz)
    if not rota:
        zb = 1.31; rb = r0 + (r1 - r0) * (zb - .2) / (h - .2); mb = MB(nom + "_Abrazadera_Bronce"); n = L.nd(40, 24, 14, 10); lathe(mb, [(rb + .002, zb), (rb + .012, zb), (rb + .013, zb + .004), (rb + .010, zb + .150), (rb + .001, zb + .152)], M["bronce"], seg=se, cap=False); esfera(mb, (rb + .010, 0, zb + .090), .022, M["bronce"], nu=12, nv=8)
        t = np.linspace(0, 2 * math.pi, n, endpoint=False); tube(mb, np.stack([rb + .030 + .020 * np.cos(t), 0 * t, zb + .085 + .024 * np.sin(t)], 1), .0085, M["bronce"], L.nd(10, 7, 4, 3), closed=True); tube(mb, np.stack([rb + .045 + 0 * t, .052 * np.cos(t), zb + .005 + .066 * np.sin(t)], 1), .0105, M["bronce"], L.nd(12, 8, 5, 4), closed=True); tr(mb.build(T), loc, rz)
    return o

# ---------------------------------------------------------------- flores
QF = None      # nivel propio de las flores en las versiones de juego (no se diezman)
def _f(*a): return a[min(len(a) - 1, L.QL if QF is None else QF)]
def _rosa(k):
    """Rosa roja abierta: pétalos en espiral. Devuelve V,F,C (radio unidad)."""
    r = np.random.default_rng(k); V, F, C, n = [], [], [], 0; N = _f(19, 13, 6, 0); mu, mv = _f((9, 7), (6, 5), (4, 3), (3, 3))
    if N == 0: 
        a = np.linspace(0, 2 * math.pi, 6)[:-1]; V = [np.array([[0, 0, .95]]), np.stack([.85 * np.cos(a), .85 * np.sin(a), 0 * a + .55], 1), np.stack([.5 * np.cos(a), .5 * np.sin(a), 0 * a - .1], 1)]; V = np.concatenate(V); f = [(0, 1 + i, 1 + (i + 1) % 5) for i in range(5)] + [(1 + i, 6 + i, 6 + (i + 1) % 5, 1 + (i + 1) % 5) for i in range(5)]; return V, f, np.tile([.80, .05, .08], (len(V), 1)) * np.linspace(.6, 1, len(V))[:, None]
    for i in range(N):
        q = i / (N - 1); a0 = i * 2.4 + r.normal(0, .15); R = .035 + .78 * q ** .85; H = .96 - .24 * q; ab = .03 + .66 * q ** 2.0; wd = (2.4 - 1.1 * q); u = np.linspace(-1, 1, mu); v = np.linspace(0, 1, mv); U_, V_ = np.meshgrid(u, v); a = a0 + U_ * wd / 2 * (.55 + .45 * np.sin(V_ * 2.2)); rr = R * (.45 + .55 * V_ ** .7) + ab * .34 * V_ ** 3 + .03 * np.sin(U_ * 5 + i); z = H * V_ ** .85 * (1 - .10 * U_ ** 2) - ab * .22 * V_ ** 5 + .02 * r.random()
        G = np.stack([rr * np.cos(a), rr * np.sin(a), z], -1).reshape(-1, 3); f = [(j * mu + k_, j * mu + k_ + 1, (j + 1) * mu + k_ + 1, (j + 1) * mu + k_) for j in range(mv - 1) for k_ in range(mu - 1)]; V.append(G); F += [tuple(t + n for t in x) for x in f]; n += len(G); C.append(np.clip(A([.74, .03, .06]) * (.62 + .42 * V_.reshape(-1, 1) ** 1.2) * r.uniform(.85, 1.12), 0, 1))
    return np.concatenate(V), F, np.concatenate(C)
def ramo(M, T, nom, pts, seed=0, r=.034):
    """Exorno floral: rosas rojas y verde. pts: [(x,y,z,nx,ny,nz)...]"""
    g = np.random.default_rng(seed); mr = [_rosa(i) for i in range(4)]; mb = MB(nom); hj = 0
    pts = pts if (L.QL if QF is None else QF) < 3 else pts[::2]
    for i, p in enumerate(pts):
        c = A(p[:3]); n = A(p[3:]) + g.normal(0, .22, 3); n /= np.linalg.norm(n); t = np.cross(n, A([.3, .9, .1])); t /= np.linalg.norm(t); b = np.cross(n, t); a = g.random() * 6.28; Rm = np.stack([t * math.cos(a) + b * math.sin(a), -t * math.sin(a) + b * math.cos(a), n], 1); k = r * g.uniform(.86, 1.16) * (1.35 if (L.QL if QF is None else QF) == 3 else 1); V, F, C = mr[i % 4]; mb.add(V @ Rm.T * k + c, F, M["petalo"], C * g.uniform(.8, 1.12))
        for j in range(_f(6, 5, 3, 2)):
            a = g.random() * 6.28; q = (t * math.cos(a) + b * math.sin(a)); l = g.uniform(.050, .115); w = l * g.uniform(.26, .44); o = c - n * r * .55; Pq = [o + q * r * .4, o + q * l * .6 + n * .006, o + q * l * 1.1 - n * .012 - A([0, 0, .012])]; s = np.cross(n, q); 
            m_ = _f(5, 4, 3, 2); D = resamp(A(Pq), m_); e = np.sin(np.linspace(.12, math.pi, m_)) ** .8; G = np.stack([D - s * (w / 2 * e)[:, None], D - n * .006 * e[:, None], D + s * (w / 2 * e)[:, None]], 1); mb.grid(G, M["hoja"], A([.13, .27, .09]) * g.uniform(.6, 1.35))
    return mb.build(T, auto=0)
def exorno(M, T):
    """Exorno de 2026 (fotos web «paso», «noche» y «frente»): monte frontal, cuatro esquinas y pie de los candelabros. Reparto aproximado."""
    g = np.random.default_rng(12); up = lambda x, y, z, a=(0, 0, 1): (x, y, z, *a)
    P = []; hx = lambda x: .82 + .27 * math.exp(-(x / .30) ** 2) + .04 * math.exp(-((abs(x) - .6) / .2) ** 2)
    for j in range(9):
        n = 26 - 2 * j
        for i in range(n):
            x = (-1 + 2 * (i + .5 * (j % 2) + .25) / n) * (.82 - .055 * j) + g.normal(0, .012); q = j / 8; top = hx(x); z = .71 + (top - .71) * q; y = .235 + .28 * q + .03 * abs(x) + g.normal(0, .01)
            if top - .71 < .12 and j % 2: continue
            P.append(up(x, y, z + g.normal(0, .010), (x * .5, -1 + .5 * q, .45 + .9 * q)))
    ramo(M, T, "Flores_Frontal", P, 1)
    for i, (nm, sx, sy) in enumerate((("Del_Izq", 1, 0), ("Del_Der", -1, 0), ("Tras_Izq", 1, 1), ("Tras_Der", -1, 1))):
        P = []; n = 62 if sy else 46
        for k in range(n):
            a = k * 2.4; rr = .115 + .20 * math.sqrt((k + .5) / n); x = .885 + rr * math.cos(a) * .88; y = .30 + rr * math.sin(a) * (1.30 if sy else 1.05); fuera = max(0, rr * math.cos(a) - .13); z = .80 + (.11 if sy else .03) * math.exp(-((rr - .13) / .09) ** 2) - .30 * max(0, rr - .19) - .9 * fuera + g.normal(0, .012); P.append(up(sx * x, y if not sy else LL - y, z, (sx * math.cos(a) * .8, (math.sin(a) if not sy else -math.sin(a)) * .8, .9)))
        ramo(M, T, "Flores_Esquina_" + nm, P, 20 + i)
    for i, (nm, sx) in enumerate((("Izquierda", 1), ("Derecha", -1))):
        P = []
        for k in range(46): u = g.uniform(-.40, .40); q = g.random(); z = .715 + .17 * q * math.exp(-(u / .26) ** 2) - .03 * (1 - q); P.append(up(sx * (1.015 - .13 * q + .02), CY + u, z, (sx * (1 - .4 * q), u, .5 + q)))
        ramo(M, T, "Flores_Costado_" + nm, P, 30 + i)
    P = []
    for k in range(60): u = g.uniform(-.58, .58); q = g.random(); z = .72 + .16 * q * math.exp(-(u / .36) ** 2); P.append(up(u, LL - .235 - .22 * q, z, (u, 1 - .4 * q, .5 + q)))
    ramo(M, T, "Flores_Trasera", P, 40)

# ---------------------------------------------------------------- andas y llamador
VZ0, VZ1 = -.402, -.151      # canto inferior y superior de los varales
def acolchado(mb, x0, x1, y0, y1, z0, z1, mat, r=.026):
    """Tablón forrado y acolchado: caja con todos los cantos redondeados y caras planas (bucles de apoyo a 4 mm del canto)."""
    n = L.nd(7, 5, 3, 2); th = np.linspace(0, math.pi / 2, n + 1); pr = [(r + .004, 0.)] + [(r * (1 - math.sin(t)), r * (1 - math.cos(t))) for t in th]; F = []      # (retranqueo en planta, altura desde la cara)
    anillos = [(i, z0 + h) for i, h in pr] + [(i, z1 - h) for i, h in pr[::-1]]
    for i, z in anillos:
        rr = max(r - i, .002); P = []
        for cx, cy, a0 in ((x1, y1, 0), (x0, y1, 90), (x0, y0, 180), (x1, y0, 270)):
            sx = 1 if cx == x1 else -1; sy = 1 if cy == y1 else -1; ox, oy = cx - sx * (i + rr), cy - sy * (i + rr); Q = [(ox + rr * math.cos(t + math.radians(a0)), oy + rr * math.sin(t + math.radians(a0))) for t in th]; tx = (-math.sin(math.radians(a0)) * .004, math.cos(math.radians(a0)) * .004); e = math.radians(a0 + 90); ty = (-math.sin(e) * .004, math.cos(e) * .004)
            P += [(Q[0][0] - tx[0], Q[0][1] - tx[1], z)] + [(x, y, z) for x, y in Q] + [(Q[-1][0] + ty[0], Q[-1][1] + ty[1], z)]
        F.append(P)
    m = len(F[0]); V = [p for f in F for p in f]; k = len(F)
    C = [(j * m + i, j * m + (i + 1) % m, (j + 1) * m + (i + 1) % m, (j + 1) * m + i) for j in range(k - 1) for i in range(m)] + [tuple(range(m))[::-1], tuple(range((k - 1) * m, k * m))]
    mb.add(V, C, mat)
def andas(M, T):
    """Cuatro varales acolchados, forrados por completo en negro. Sin ruedas ni patas (indicación del responsable, 23-12-2026)."""
    for i, x in enumerate((-1.135, -.36, .36, 1.135)):
        mb = MB(f"Varal_{i+1}"); acolchado(mb, x - .117, x + .117, -1.22, LL + 1.22, VZ0, VZ1, M["varal"]); mb.build(T)
    mb = MB("Bastidor_Metalico")
    for y in (.45, 1.55, 2.63, 3.73): L.box(mb, -1.02, 1.02, y - .03, y + .03, -.150, -.10, M["hierro"], bev=.003)
    mb.build(T)
def llamador(M, T):
    """Llamador de bronce del frente (P1130841, a la izquierda del trono). Silueta aproximada."""
    mb = MB("Llamador"); R = Rel(); f = lambda P: [(a, b, .0) for a, b in P]
    for V in (0,): cinta(R, [(-.095, .012), (-.085, .055), (-.040, .072), (.030, .066), (.080, .092)], .013, .012, v1=(-1, .010), ojo=True); cinta(R, [(.085, .010), (.092, .060), (.090, .100), (.078, .124)], .013, .012, v1=(1, .009)); acanto(R, [(-.05, .070, .008), (-.02, .096, .016), (.01, .110, .012)], .034, .010, 4); acanto(R, [(.01, .066, .008), (.02, .040, .016), (.0, .020, .012)], .030, .010, 4); cinta(R, [(-.095, .006), (0, .004), (.095, .006)], .014, .010, conv=True)
    for V, F, C, m, u in R.p: W = np.stack([V[:, 0], -V[:, 2] + .006, V[:, 1]], 1); mb.add(W, F, M["bronce"], C); W = np.stack([V[:, 0], V[:, 2] - .006, V[:, 1]], 1); mb.add(W, np.asarray(F)[:, ::-1], M["bronce"], C)
    return tr(mb.build(T), (.325, .125, .002))
