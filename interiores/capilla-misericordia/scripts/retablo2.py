# Retablo mayor v2 — ejecutado dentro de build.py (usa sus utilidades).
# Proporciones medidas sobre la foto frontal (escala por la mesa de altar = 1,0 m y la gloria, que llega
# al anillo de la cúpula, unos 7,6 m): 158 px/m. Ancho del retablo ~3,7 m. Todo son ESTIMACIONES.
# Figuras: marcadores provisionales (PLACE); no se esculpen rostros ni tallas figurativas.
G = "INT_Retablo_Mayor"; ZB = PZ
YW = YB            # testero
YF = 8.62          # plano frontal del cuerpo
Z1, Z2, Z3, Z4, Z5 = 1.0, 2.36, 4.54, 5.11, 5.68   # mesa, banco, capiteles, cornisa, clave del ático
XC = (0.85, 1.55)  # columnas interior/exterior (eje)
HALF = 1.85

MRED2 = MAT("jaspe_rojo_retablo_v2", "marble_red", (0.45, 0.17, 0.15), rough=0.35)
IVORY = MAT("blanco_marfil_policromado", None, (0.50, 0.46, 0.37), rough=0.45)
SKY = MAT("cielo_pintado_hornacina", "niche_sky", (0.1, 0.18, 0.2), rough=0.7)
CLOUD2 = MAT("nubes_azul_verdoso", None, (0.22, 0.42, 0.42), rough=0.45)
CLOUDHI = MAT("nubes_luces", None, (0.55, 0.70, 0.68), rough=0.45)

def clouds(name, pts, group, mat=None):
    mb = bpy.data.metaballs.new(name); mb.resolution = 0.05; mb.threshold = 0.6
    o = bpy.data.objects.new(name, mb); SC.collection.objects.link(o)
    for (x, y, z, r) in pts:
        e = mb.elements.new(); e.co = (x, y, z); e.radius = r
    bpy.context.view_layer.objects.active = o
    for ob in SC.objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.convert(target='MESH')
    o = bpy.context.view_layer.objects.active; o.name = name
    o.data.materials.clear(); o.data.materials.append(mat or CLOUD2); o.parent = GROUPS[group]
    return o
import random; R = random.Random(4)

def sweep(bm, pts, radii, flat=1.0, sides=8, cap=True):
    """Tubo por una polilínea; flat<1 aplana la sección (cinta tallada)."""
    pts = [Vector(p) for p in pts]; rings = []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        up = Vector((0, 1, 0)) if abs(t.y) < 0.9 else Vector((1, 0, 0))
        n = t.cross(up).normalized(); b = t.cross(n).normalized()
        r = radii[i] if hasattr(radii, "__len__") else radii
        rings.append([bm.verts.new(p + n * (r * math.cos(2 * pi * k / sides)) + b * (r * flat * math.sin(2 * pi * k / sides))) for k in range(sides)])
    for A_, B_ in zip(rings, rings[1:]):
        for k in range(sides): bm.faces.new((A_[k], A_[(k + 1) % sides], B_[(k + 1) % sides], B_[k]))
    if cap: bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])

def spiral(c, R, turns, a0, ax_u, ax_v, n=40, shrink=0.78, sign=1):
    """Puntos de una voluta (espiral logarítmica) en el plano (ax_u, ax_v)."""
    c, u, v = Vector(c), Vector(ax_u), Vector(ax_v); out = []
    for i in range(n + 1):
        t = i / n; a = a0 + sign * 2 * pi * turns * t; r = R * (shrink ** (turns * t * 4))
        out.append(c + u * (r * math.cos(a)) + v * (r * math.sin(a)))
    return out

def voluta(bm, c, R, turns, a0, ax_u, ax_v, r0, r1, sign=1, flat=0.55):
    pts = spiral(c, R, turns, a0, ax_u, ax_v, sign=sign)
    sweep(bm, pts, [r0 + (r1 - r0) * i / (len(pts) - 1) for i in range(len(pts))], flat=flat)

def cscroll(bm, c, h, s=1, plane="xz", r=0.025):
    """Roleo en C (tallado rococó): tallo con volutas en los dos extremos. s=±1 espeja en X."""
    c = Vector(c)
    U, V = (Vector((s, 0, 0)), Vector((0, 0, 1))) if plane == "xz" else (Vector((0, s, 0)), Vector((0, 0, 1)))
    stem = [c + U * (0.18 * h * math.sin(pi * t)) + V * (h * (t - 0.5)) for t in [i / 16 for i in range(17)]]
    sweep(bm, stem, [r * (0.6 + 0.6 * math.sin(pi * t)) for t in [i / 16 for i in range(17)]], flat=0.6)
    voluta(bm, stem[-1] - U * 0.07 * h, 0.07 * h, 1.1, 0, U, V, r * 0.8, r * 0.3, sign=1)
    voluta(bm, stem[0] - U * 0.07 * h, 0.07 * h, 1.1, 0, U, V, r * 0.8, r * 0.3, sign=-1)

def feston(bm, x0, x1, y, z, sag, beads=11, r=0.03):
    """Festón (guirnalda colgada) con borlas en los extremos."""
    for i in range(beads):
        t = i / (beads - 1); x = x0 + (x1 - x0) * t; zz = z - sag * math.sin(pi * t)
        S(bm, (x, y, zz), r * (0.8 + 0.5 * math.sin(pi * t)), s=(1.3, 0.6, 1), seg=8)
    for x in (x0, x1):
        for k in range(3): S(bm, (x, y, z - 0.04 - k * 0.04), r * (0.9 - 0.2 * k), s=(0.8, 0.6, 1.1), seg=8)

def cherub(bm_skin, bm_gold, c, s=1.0):
    """Cabeza de querubín PROVISIONAL: esfera lisa + alas doradas (sin rasgos)."""
    S(bm_skin, c, 0.075 * s, seg=10)
    for k in (-1, 1):
        S(bm_gold, (c[0] + k * 0.09 * s, c[1] + 0.02, c[2] - 0.01), 0.07 * s, s=(1.2, 0.3, 0.7), seg=8, ry=k * 0.5)

def capital(bm, x, y, z, r):
    """Capitel corintio: campana, dos órdenes de hojas, volutas angulares y ábaco."""
    LATHE(bm, [(r * 0.95, 0), (r * 1.0, 0.03), (r * 1.15, 0.12), (r * 1.4, 0.2), (r * 1.5, 0.23), (0, 0.23)], (x, y, z), seg=16)
    for row, (zz, n, sc) in enumerate(((0.04, 8, 0.9), (0.1, 8, 1.0))):
        for k in range(n):
            a = 2 * pi * (k + 0.5 * row) / n
            S(bm, (x + r * 1.12 * math.cos(a), y + r * 1.12 * math.sin(a), z + zz + 0.04), 0.035 * sc, s=(0.7, 0.45, 1.5), seg=8, rz=a)
    for k in range(4):
        a = pi / 4 + k * pi / 2
        cc = (x + r * 1.45 * math.cos(a), y + r * 1.45 * math.sin(a), z + 0.2)
        voluta(bm, cc, 0.04, 1.2, 0, (math.cos(a), math.sin(a), 0), (0, 0, 1), 0.012, 0.006)
    B(bm, (x, y, z + 0.255), (r * 3.2, r * 3.2, 0.05))

# ---------------------------------------------------------------- mesa del retablo y banco
bm = bmesh.new(); B(bm, (0, 8.62, ZB + 0.44), (2.5, 0.72, 0.88)); mk("retablo_mesa_altar_frontal", bm, JASPER, G, uv=0.8)
bm = bmesh.new(); B(bm, (0, 8.6, Z1 - 0.015), (2.6, 0.78, 0.03))
for s in (-1, 1): B(bm, (s * 1.3, 8.6, Z1 - 0.2), (0.012, 0.78, 0.36))
B(bm, (0, 8.21, Z1 - 0.2), (2.6, 0.012, 0.36)); mk("retablo_mesa_mantel_encaje", bm, LINEN, G)
bm = bmesh.new(); B(bm, (0, (YF + YW) / 2 + 0.1, (ZB + Z2) / 2), (2 * HALF, YW - YF - 0.2, Z2 - ZB)); mk("retablo_banco_nucleo", bm, MRED2, G, uv=0.6)
# resaltes del banco bajo cada pareja de columnas y molduras
bm = bmesh.new()
for s in (-1, 1):
    B(bm, (s * 1.2, YF - 0.06, (Z1 + Z2) / 2), (0.98, 0.16, Z2 - Z1 - 0.02))
mk("retablo_banco_paneles_marfil", bm, IVORY, G, uv=0.5)
bm = bmesh.new()
for s in (-1, 1):
    for x in (0.72, 1.68): B(bm, (s * x, YF - 0.17, (Z1 + Z2) / 2), (0.16, 0.04, Z2 - Z1 - 0.16))
mk("retablo_banco_resaltes_jaspe", bm, MRED2, G, uv=0.4)
bm = bmesh.new()
for z, dz, dy in ((Z1 + 0.03, 0.06, 0.24), (Z2 - 0.12, 0.05, 0.26), (Z2 - 0.05, 0.08, 0.3)):
    B(bm, (0, YF - 0.06, z), (2 * HALF + 0.08, dy, dz))
mk("retablo_banco_molduras_marfil", bm, IVORY, G)
bm = bmesh.new()
for z in (Z1 + 0.065, Z2 - 0.145, Z2 - 0.005): B(bm, (0, YF - 0.2, z), (2 * HALF + 0.1, 0.02, 0.018))
for s in (-1, 1):                      # cartelas rococó del banco (escudo / medallón con cruz)
    X = s * 1.2; ZM = (Z1 + Z2) / 2 + 0.05
    T(bm, (X, YF - 0.15, ZM), 0.27, 0.022, s=(1, 0.82, 1), seg=40, rx=pi / 2)
    T(bm, (X, YF - 0.16, ZM), 0.31, 0.016, s=(1, 0.85, 1), seg=40, rx=pi / 2)
    for k in (-1, 1):
        cscroll(bm, (X + k * 0.36, YF - 0.16, ZM), 0.42, s=k, r=0.022)
    voluta(bm, (X, YF - 0.16, ZM + 0.33), 0.06, 1.0, 0, (1, 0, 0), (0, 0, 1), 0.02, 0.008)
    voluta(bm, (X, YF - 0.16, ZM - 0.32), 0.06, 1.0, pi, (1, 0, 0), (0, 0, 1), 0.02, 0.008, sign=-1)
    for k in (-1, 1): cscroll(bm, (X + k * 0.12, YF - 0.16, Z1 + 0.18), 0.16, s=-k, r=0.014)
mk("retablo_banco_talla_dorada", bm, GOLD, G)
for x, t in ((-1.2, "escudo_izq"), (1.2, "escudo_der")):
    bm = bmesh.new()
    def fes(u, v, x=x):
        a = 2 * pi * u; r = v; zm = (Z1 + Z2) / 2 + 0.05
        return (x + 0.26 * r * math.cos(a), YF - 0.155, zm + 0.215 * r * math.sin(a), 0.5 + 0.5 * r * math.cos(a), 0.5 + 0.5 * r * math.sin(a))
    SURF(bm, fes, 40, 2); mk("retablo_cartela_" + ("escudo_izq" if x < 0 else "medallon_der"), bm, PAINT("cartela_" + t, t), G, recalc=False)
# manifestador central: hornacina pequeña, dosel de venera, angelitos (provisionales)
bm = bmesh.new(); B(bm, (0, YF - 0.16, (Z1 + Z2) / 2), (0.74, 0.3, Z2 - Z1)); mk("retablo_manifestador_cuerpo", bm, IVORY, G, uv=0.4)
bm = bmesh.new(); B(bm, (0, YF - 0.32, Z1 + 0.62), (0.32, 0.02, 0.6)); mk("retablo_manifestador_fondo", bm, VEL_RED, G)
bm = bmesh.new()
ARCH(bm, 0, Z1 + 0.92, 0.16, 0.22, YF - 0.34, YF - 0.3, seg=18)
for s in (-1, 1):
    B(bm, (s * 0.19, YF - 0.32, Z1 + 0.6), (0.05, 0.05, 0.64)); B(bm, (s * 0.3, YF - 0.33, Z1 + 0.35), (0.12, 0.1, 0.1))
    cscroll(bm, (s * 0.33, YF - 0.32, Z1 + 0.75), 0.36, s=s, r=0.016)
LATHE(bm, [(0.0, 0), (0.3, 0), (0.32, 0.03), (0.22, 0.09), (0.12, 0.13), (0.0, 0.15)], (0, YF - 0.24, Z2 - 0.13), seg=24, sy=0.6)
for k in range(9):                                                         # gallones del dosel
    a = pi * (0.1 + 0.8 * k / 8); S(bm, (0.26 * math.cos(a), YF - 0.34 - 0.03 * math.sin(a), Z2 - 0.1), 0.03, seg=6)
B(bm, (0, YF - 0.33, Z1 + 0.2), (0.4, 0.06, 0.08)); T(bm, (0, YF - 0.35, Z1 + 0.15), 0.05, 0.012, rx=pi / 2)
mk("retablo_manifestador_talla_dorada", bm, GOLD, G)

# ---------------------------------------------------------------- cuerpo: paños, hornacina central, columnas
bm = bmesh.new(); B(bm, (0, YW - 0.12, (Z2 + Z3) / 2), (2 * HALF, 0.24, Z3 - Z2 + 0.02)); mk("retablo_cuerpo_fondo_jaspe", bm, MRED2, G, uv=0.6)
bm = bmesh.new()
for s in (-1, 1):
    B(bm, (s * 1.2, YW - 0.27, (Z2 + Z3) / 2), (0.5, 0.06, Z3 - Z2 - 0.1))           # entrecalle (paño blanco)
    B(bm, (s * 0.6, YF + 0.02, (Z2 + Z3) / 2 - 0.12), (0.16, 0.16, Z3 - Z2 - 0.24))   # pilastras de la hornacina
mk("retablo_entrecalles_pilastras_marfil", bm, IVORY, G, uv=0.5)
# hornacina central de medio punto, con fondo de cielo pintado
bm = bmesh.new(); B(bm, (0, YW - 0.26, (Z2 + 4.05) / 2), (1.04, 0.02, 4.05 - Z2))
def fnic(u, v):
    a = pi * u; r = 0.52 * v
    return (r * math.cos(a), YW - 0.27, 4.05 + r * math.sin(a), 0.5 + r * math.cos(a), 0.9 + r * math.sin(a) * 0.4)
SURF(bm, fnic, 24, 4)
o = mk("retablo_hornacina_central_cielo", bm, SKY, G, recalc=False)
me = o.data; bmx = bmesh.new(); bmx.from_mesh(me); lay = bmx.loops.layers.uv.verify()
for f in bmx.faces:
    for l in f.loops: l[lay].uv = (l.vert.co.x / 1.1 + 0.5, (l.vert.co.z - Z2) / (4.6 - Z2))
bmx.to_mesh(me); bmx.free()
bm = bmesh.new()
for s in (-1, 1): B(bm, (s * 0.55, YW - 0.2, (Z2 + 4.05) / 2), (0.06, 0.14, 4.05 - Z2))
def fvault(u, v):  # intradós de la hornacina (cuarto de cilindro hacia el fondo)
    a = pi * u; d = v
    return (0.52 * math.cos(a), YF + 0.1 + d * (YW - 0.37 - YF), 4.05 + 0.52 * math.sin(a), u, v)
SURF(bm, fvault, 20, 2)
mk("retablo_hornacina_central_intrados", bm, IVORY, G, recalc=False)
bm = bmesh.new()
ARCH(bm, 0, 4.05, 0.52, 0.66, YF - 0.04, YF + 0.1, seg=28)
for s in (-1, 1):
    for z in [Z2 + 0.15 + 0.22 * i for i in range(8)]: S(bm, (s * 0.6, YF - 0.07, z), 0.028, s=(1, 0.5, 1.7), seg=8)
    B(bm, (s * 0.6, YF - 0.07, 4.03), (0.2, 0.06, 0.05))
feston(bm, -0.45, 0.45, YF - 0.06, 4.66, 0.06, beads=9, r=0.022)
mk("retablo_hornacina_central_dorados", bm, GOLD, G)
bsk = bmesh.new(); bgd = bmesh.new()
for (x, z, s_) in ((0, 4.62, 1.1), (-0.42, 4.5, 0.9), (0.42, 4.5, 0.9)): cherub(bsk, bgd, (x, YF - 0.1, z), s_)
mk("retablo_querubines_PROVISIONAL", bsk, PLACE, G); mk("retablo_querubines_alas", bgd, GOLD, G)
# columnas: fuste de jaspe liso, tercio inferior dorado, basa ática y capitel corintio
for s in (-1, 1):
    for x in XC:
        X = s * x; YC_ = YF - 0.1; r = 0.105
        bm = bmesh.new(); LATHE(bm, [(0, 0), (r, 0), (r * 0.98, 1.0), (r * 0.9, 1.92), (0, 1.92)], (X, YC_, Z2 + 0.1), seg=24)
        mk(f"retablo_fuste_{X:+.2f}", bm, MRED2, G, uv=0.3)
        bm = bmesh.new()
        LATHE(bm, [(0, 0), (0.15, 0), (0.15, 0.03), (0.13, 0.04), (0.125, 0.06), (0.135, 0.075), (0.11, 0.1), (0, 0.1)], (X, YC_, Z2), seg=24)
        for z in (Z2 + 0.66, Z2 + 0.7): T(bm, (X, YC_, z), r + 0.005, 0.012, seg=24)
        for k in range(8):                                     # tercio inferior: hojas y roleos dorados
            a = 2 * pi * k / 8
            S(bm, (X + (r + 0.005) * math.cos(a), YC_ + (r + 0.005) * math.sin(a), Z2 + 0.38), 0.03, s=(0.5, 0.5, 3.0), seg=8, rz=a)
        capital(bm, X, YC_, Z2 + 2.02, 0.095)
        mk(f"retablo_basa_capitel_dorados_{X:+.2f}", bm, GOLD, G)
# imágenes de las entrecalles: repisa rococó dorada (arriba) y pedestal (abajo)
bm = bmesh.new()
for s in (-1, 1):
    X = s * 1.2
    B(bm, (X, YF - 0.12, Z2 + 0.12), (0.3, 0.26, 0.2))
    B(bm, (X, YF - 0.1, 3.6), (0.34, 0.26, 0.07)); B(bm, (X, YF - 0.06, 3.47), (0.2, 0.18, 0.2))
    for k in (-1, 1): voluta(bm, (X + k * 0.1, YF - 0.16, 3.42), 0.06, 1.1, pi / 2, (k, 0, 0), (0, 0, 1), 0.026, 0.01, flat=0.5)
    S(bm, (X, YF - 0.17, 3.38), 0.05, s=(1, 0.5, 1.4), seg=8)
    for k in (-1, 1):   # talla plana de las entrecalles, pegada al paño (no exenta)
        sweep(bm, [(X + k * (0.2 + 0.03 * math.sin(t * 9)), YW - 0.31, 2.5 + 1.95 * t) for t in [i / 30 for i in range(31)]], 0.022, flat=0.35)
mk("retablo_repisas_y_orlas", bm, GOLD, G)
# orlas exteriores (grandes roleos en C) a ambos lados del cuerpo
bm = bmesh.new()
for s in (-1, 1):
    cscroll(bm, (s * 1.8, YF + 0.05, 3.5), 1.5, s=s, r=0.06)
    cscroll(bm, (s * 1.84, YF + 0.05, 2.62), 0.5, s=-s, r=0.04)
    voluta(bm, (s * 1.95, YF + 0.05, 4.32), 0.13, 1.3, 0, (s, 0, 0), (0, 0, 1), 0.055, 0.015, flat=0.45)
mk("retablo_orlas_exteriores", bm, GOLD, G)

# ---------------------------------------------------------------- entablamento quebrado
bm = bmesh.new()
B(bm, (0, YF - 0.05, Z3 + 0.17), (2 * HALF + 0.2, 0.3, 0.2))
for s in (-1, 1): B(bm, (s * 1.2, YF - 0.12, Z3 + 0.17), (1.0, 0.2, 0.2))
mk("retablo_friso_jaspe", bm, MRED2, G, uv=0.5)
bm = bmesh.new()
B(bm, (0, YF - 0.05, Z3 + 0.03), (2 * HALF + 0.26, 0.34, 0.07))
B(bm, (0, YF - 0.06, Z3 + 0.32), (2 * HALF + 0.3, 0.38, 0.08))
B(bm, (0, YF - 0.08, Z4 - 0.1), (2 * HALF + 0.4, 0.44, 0.1))
B(bm, (0, YF - 0.16, Z4 - 0.02), (1.3, 0.5, 0.08))                       # tramo central adelantado y más alto
for s in (-1, 1):
    B(bm, (s * 1.2, YF - 0.2, Z3 + 0.03), (1.06, 0.2, 0.07)); B(bm, (s * 1.2, YF - 0.22, Z4 - 0.1), (1.12, 0.2, 0.1))
mk("retablo_cornisa_marfil", bm, IVORY, G)
bm = bmesh.new()
for z in (Z3 + 0.07, Z3 + 0.27, Z4 - 0.15, Z4 + 0.02): B(bm, (0, YF - 0.27, z), (2 * HALF + 0.3, 0.02, 0.018))
for x0, x1 in ((-1.62, -0.78), (-0.5, 0.5), (0.78, 1.62)): feston(bm, x0, x1, YF - 0.25, Z3 + 0.24, 0.07, r=0.024)
mk("retablo_entablamento_dorados", bm, GOLD, G)

# ---------------------------------------------------------------- ático rebajado con la Coronación
ZA = Z4 + 0.02
bm = bmesh.new()
def fat2(u, v):
    a = pi * u; x = 1.58 * math.cos(a); z = ZA + (Z5 - ZA) * math.sin(a) * v
    return (x, YF + 0.05, z, u, v)
SURF(bm, fat2, 28, 3); mk("retablo_atico_fondo_jaspe", bm, MRED2, G, recalc=False)
bm = bmesh.new()
pts = [(1.58 * math.cos(pi * t), YF - 0.02, ZA + (Z5 - ZA) * math.sin(pi * t)) for t in [i / 30 for i in range(31)]]
sweep(bm, pts, 0.045, flat=0.7); sweep(bm, [(x * 0.93, y - 0.02, ZA + (z - ZA) * 0.88) for x, y, z in pts], 0.022, flat=0.7)
mk("retablo_atico_arco_dorado", bm, GOLD, G)
# nubes en voluta (como en la talla real): rizos de sección gruesa a lo largo del ático y en torno a la gloria
import random as _r; RR = _r.Random(12)
bmc = bmesh.new(); bmh = bmesh.new()
def nube(c, R, a0, sgn, thick):
    voluta(bmc, c, R, 1.15, a0, (1, 0, 0), (0, 0, 1), thick, thick * 0.35, sign=sgn, flat=0.75)
    voluta(bmh, (c[0], c[1] - thick * 0.5, c[2]), R * 0.7, 0.8, a0 + 0.4 * sgn, (1, 0, 0), (0, 0, 1), thick * 0.35, thick * 0.12, sign=sgn, flat=0.6)
for i in range(95):                                   # masa de nubes en voluta del ático (fotos: llena el semicírculo)
    a = pi * RR.uniform(0.02, 0.98); rr = RR.uniform(0.15, 1.0) ** 0.5 * 1.85
    c = (rr * math.cos(a), YF - 0.12 - RR.uniform(0, 0.25), ZA + 0.1 + rr * 0.8 * math.sin(a))
    nube(c, RR.uniform(0.13, 0.24), RR.uniform(0, 2 * pi), 1 if i % 2 else -1, RR.uniform(0.07, 0.11))
ZG = 6.85
for k in range(9):                                    # anillo de nubes de la gloria
    a = 2 * pi * k / 9; nube((0.2 * math.cos(a), YF - 0.12, ZG + 0.2 * math.sin(a)), 0.07, a, 1, 0.04)
mk("retablo_atico_nubes_voluta", bmc, CLOUD2, G); mk("retablo_atico_nubes_luces", bmh, CLOUDHI, G)
# gloria: rayos dorados en lámina, alternando largos y cortos, y disco central (paloma: provisional)
bm = bmesh.new()
for i in range(36):
    a = 2 * pi * i / 36; L = 0.9 if i % 2 == 0 else 0.55; r0 = 0.27
    if math.sin(a) < -0.45: L *= 0.55
    for j in range(2):
        w = 0.035 * (1 - j * 0.85)
        c = ((r0 + L * (0.25 + 0.5 * j)) * math.cos(a), YF - 0.08, ZG + (r0 + L * (0.25 + 0.5 * j)) * math.sin(a))
        B(bm, c, (L * 0.5, 0.008, w), ry=-a)
mk("retablo_gloria_rayos", bm, GOLD, G)
bm = bmesh.new(); S(bm, (0, YF - 0.13, ZG), 0.11, s=(1, 0.3, 1), seg=14); mk("retablo_gloria_paloma_PROVISIONAL", bm, PLACE, G)
bsk = bmesh.new(); bgd = bmesh.new()
for (x, z) in ((-0.75, ZA + 0.12), (0.75, ZA + 0.12), (-0.35, ZA + 0.05), (0.35, ZA + 0.05), (0, ZA + 0.02), (-0.2, 6.45), (0.2, 6.45)):
    cherub(bsk, bgd, (x, YF - 0.32, z), 0.85)
mk("retablo_atico_querubines_PROVISIONAL", bsk, PLACE, G); mk("retablo_atico_querubines_alas", bgd, GOLD, G)

# ---------------------------------------------------------------- aletas rococó con óvalos pintados
for s, tex in ((-1, "oval_izquierdo"), (1, "oval_derecho")):
    X = s * 2.45; ZO = 2.23
    bm = bmesh.new()
    def fal(u, v, X=X):     # panel de silueta apuntada (como en la foto)
        x = -0.55 + 1.1 * u; top = 3.3 - 0.55 * abs(x / 0.55) ** 1.6
        z = 1.08 + (top - 1.08) * v
        return (X + x, YW - 0.35, z, u, v)
    SURF(bm, fal, 12, 12); mk(f"retablo_aleta_panel_{'izq' if s < 0 else 'der'}", bm, ROCO, G, recalc=False)
    bm = bmesh.new(); B(bm, (X, YW - 0.45, 1.0), (1.0, 0.3, 0.16)); mk(f"retablo_aleta_basamento_{'izq' if s < 0 else 'der'}", bm, ROCO, G, uv=0.5)
    bm = bmesh.new()
    T(bm, (X, YW - 0.4, ZO), 0.31, 0.03, s=(1, 1.3, 1), seg=40, rx=pi / 2)
    T(bm, (X, YW - 0.41, ZO), 0.36, 0.018, s=(1, 1.28, 1), seg=40, rx=pi / 2)
    for k in (-1, 1):
        cscroll(bm, (X + k * 0.44, YW - 0.4, ZO), 0.8, s=k, r=0.024)
        cscroll(bm, (X + k * 0.3, YW - 0.4, 1.32), 0.32, s=-k, r=0.018)
        voluta(bm, (X + k * 0.22, YW - 0.4, 2.85), 0.09, 1.1, 0, (k, 0, 0), (0, 0, 1), 0.024, 0.008)
    LATHE(bm, [(0.0, 0), (0.05, 0), (0.09, 0.08), (0.06, 0.14), (0.11, 0.24), (0.07, 0.34), (0.0, 0.42)], (X, YW - 0.4, 3.12), seg=14)   # remate
    S(bm, (X, YW - 0.42, ZO - 0.62), 0.08, s=(1, 0.4, 1.2), seg=10)
    mk(f"retablo_aleta_talla_dorada_{'izq' if s < 0 else 'der'}", bm, GOLD, G)
    bm = bmesh.new()
    def fov2(u, v, X=X):
        a = 2 * pi * u; r = v
        return (X + 0.3 * r * math.cos(a), YW - 0.42, ZO + 0.39 * r * math.sin(a), 0.5 + 0.5 * r * math.cos(a), 0.5 + 0.5 * r * math.sin(a))
    SURF(bm, fov2, 40, 2); mk(f"retablo_ovalo_pintado_{'izq' if s < 0 else 'der'}", bm, PAINT("ovalo2_" + tex, tex), G, recalc=False)
