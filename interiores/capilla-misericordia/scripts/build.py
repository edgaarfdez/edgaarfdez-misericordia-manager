"""Interior de la Capilla de la Misericordia (Viveiro) — Misericordia Manager.
Ejes: Y hacia el retablo (norte), X hacia la pared de la sacristía (este), Z arriba. Metros.
Origen = origen del grupo 'Misericordia C1 C2 B1' del modelo general (nave y-9.3..3.4, presbiterio 4..9.2).
Las medidas son ESTIMACIONES por perspectiva y proporción (bancos, puertas, reja) salvo las
heredadas del modelo general. Ver README de la carpeta.
"""
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix

TEX = "/home/claude/cap/tex/"
OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else "/home/claude/cap/out/Interior-Misericordia.blend"
bpy.ops.wm.read_factory_settings(use_empty=True)
SC = bpy.context.scene
pi = math.pi

# ------------------------------------------------------------------ materiales
_imgs = {}
def MAT(name, tex=None, color=(0.8, 0.8, 0.8), metal=0.0, rough=0.6, emit=None, alpha=None):
    m = bpy.data.materials.new("INT_" + name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Metallic"].default_value = metal
    b.inputs["Roughness"].default_value = rough
    if tex:
        if tex not in _imgs:
            _imgs[tex] = bpy.data.images.load(TEX + tex + ".png")
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = _imgs[tex]
        nt.links.new(t.outputs[0], b.inputs["Base Color"])
    else:
        b.inputs["Base Color"].default_value = (*color, 1)
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = 6.0
    m.diffuse_color = (*color, 1)
    return m

STONE = MAT("canteria_granito_interior", "stone_int", (0.45, 0.42, 0.38), rough=0.9)
FLOOR = MAT("losas_granito", "floor", (0.4, 0.4, 0.38), rough=0.85)
PLASTER = MAT("enlucido_cal", "plaster", (0.85, 0.83, 0.8), rough=0.95)
VAULT = MAT("boveda_pintada", "vault", (0.85, 0.83, 0.8), rough=0.95)
DOME = MAT("cupula_pintada", "dome_painting", (0.5, 0.6, 0.55), rough=0.8)
WOOD = MAT("madera_oscura", "wood_dark", (0.06, 0.035, 0.02), rough=0.6)
PEW_R = MAT("madera_bancos_roja", "wood_pew", (0.15, 0.04, 0.03), rough=0.55)
IRON = MAT("hierro_forjado", "iron", (0.03, 0.03, 0.03), metal=0.8, rough=0.55)
GOLD = MAT("dorado", None, (0.80, 0.56, 0.20), metal=1.0, rough=0.3)
SILVER = MAT("plata", None, (0.85, 0.85, 0.86), metal=1.0, rough=0.25)
BRASS = MAT("laton", None, (0.75, 0.55, 0.22), metal=1.0, rough=0.25)
MRED = MAT("jaspe_rojo_retablo", "marble_red", (0.45, 0.15, 0.13), rough=0.35)
MBLACK = MAT("marmol_negro", "marble_black", (0.03, 0.04, 0.04), rough=0.2)
JASPER = MAT("jaspeado_verde", "jasper_green", (0.17, 0.15, 0.07), rough=0.4)
ROCO = MAT("rococo_azul", "blue_rococo", (0.35, 0.45, 0.42), rough=0.6)
CREAM = MAT("blanco_marfil_retablo", None, (0.78, 0.74, 0.62), rough=0.5)
NICHE_BG = MAT("fondo_hornacina", None, (0.06, 0.12, 0.15), rough=0.6)
CLOUD = MAT("nubes_policromadas", None, (0.12, 0.28, 0.26), rough=0.45)
CLOTH_G = MAT("tela_verde_altar", None, (0.08, 0.22, 0.10), rough=0.8)
LINEN = MAT("mantel_lino", None, (0.88, 0.88, 0.84), rough=0.9)
WAX_W = MAT("cera_blanca", None, (0.9, 0.88, 0.8), rough=0.4)
WAX_R = MAT("cera_roja", None, (0.55, 0.03, 0.03), rough=0.4)
FLAME = MAT("llama", None, (1.0, 0.7, 0.3), emit=(1.0, 0.65, 0.3))
BULB = MAT("bombilla", None, (1.0, 0.85, 0.6), emit=(1.0, 0.8, 0.55))
MARBLE_W = MAT("lapida_marmol", None, (0.72, 0.68, 0.6), rough=0.4)
GLASS = MAT("vidrio_ventana", None, (0.9, 0.95, 1.0), emit=(0.9, 0.95, 1.0))
PLACE = MAT("PROVISIONAL_silueta_imagen", None, (0.55, 0.53, 0.5), rough=0.8)
# Imaginería: marcadores PROVISIONALES (no reproducen tallas ni rostros)
SKIN = MAT("PROVISIONAL_encarnadura", None, (0.62, 0.44, 0.34), rough=0.35)
HAIR = MAT("PROVISIONAL_cabello", None, (0.06, 0.035, 0.02), rough=0.6)
VEL_RED = MAT("terciopelo_rojo", None, (0.28, 0.01, 0.03), rough=0.75)
VEL_BLK = MAT("terciopelo_negro", None, (0.012, 0.012, 0.015), rough=0.7)
SATIN = MAT("raso_marfil", None, (0.78, 0.68, 0.48), rough=0.35)
LACE = MAT("encaje_blanco", None, (0.86, 0.84, 0.78), rough=0.9)
HABIT = MAT("PROVISIONAL_habito", None, (0.03, 0.03, 0.035), rough=0.8)
PANO = MAT("pano_blanco", None, (0.82, 0.78, 0.66), rough=0.6)
CORD = MAT("cordon", None, (0.72, 0.62, 0.42), rough=0.7)
def PAINT(name, tex):
    return MAT(name, tex, (0.5, 0.4, 0.3), rough=0.6)

# ------------------------------------------------------------------ utilidades
GROUPS = {}
def grp(name, parent=None):
    if name in GROUPS: return GROUPS[name]
    e = bpy.data.objects.new(name, None); SC.collection.objects.link(e)
    if parent: e.parent = GROUPS[parent]
    GROUPS[name] = e; return e

def mk(name, bm, mat, group, extra=None, recalc=True, uv=None):
    if recalc: bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); SC.collection.objects.link(o)
    me.materials.append(mat)
    for m in (extra or []): me.materials.append(m)
    o.parent = GROUPS[group]
    if uv: box_uv(o, uv)
    return o

def box_uv(o, tile):
    """Proyección cúbica en coordenadas de mundo: textura a escala real (tile m)."""
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    lay = bm.loops.layers.uv.verify()
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            p = l.vert.co
            u, v = [(p.y, p.z), (p.x, p.z), (p.x, p.y)][ax]
            l[lay].uv = (u / tile, v / tile)
    bm.to_mesh(me); bm.free()

def M4(c, s=(1, 1, 1), rx=0, ry=0, rz=0):
    return (Matrix.Translation(Vector(c)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y')
            @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Diagonal((*s, 1)))

def B(bm, c, s, **r): bmesh.ops.create_cube(bm, size=1, matrix=M4(c, s, **r))
def C(bm, c, r, h, seg=16, r2=None, **rot):
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=M4(c, **rot))
def S(bm, c, r, s=(1, 1, 1), seg=16, **rot):
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(6, seg // 2), radius=r, matrix=M4(c, s, **rot))
def T(bm, c, R, r, s=(1, 1, 1), seg=24, arc=2 * pi, a0=0, rx=0, ry=0, rz=0):
    """Toro o arco de toro (moldura, aro, voluta)."""
    mat = M4(c, s, rx=rx, ry=ry, rz=rz); rings = []
    n = seg if arc >= 2 * pi - 1e-6 else seg + 1
    for i in range(n):
        a = a0 + arc * i / seg; ring = []
        for j in range(8):
            b = 2 * pi * j / 8
            p = Vector(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
            ring.append(bm.verts.new(mat @ p))
        rings.append(ring)
    pairs = list(zip(rings, rings[1:] + ([rings[0]] if n == seg else [])))
    for A_, B_ in pairs:
        for j in range(8): bm.faces.new((A_[j], A_[(j + 1) % 8], B_[(j + 1) % 8], B_[j]))
    if n != seg:
        bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])

def LATHE(bm, prof, c, seg=20, sx=1, sy=1):
    rings = []
    for r, z in prof:
        rings.append([bm.verts.new((c[0] + r * sx * math.cos(2 * pi * i / seg), c[1] + r * sy * math.sin(2 * pi * i / seg), c[2] + z)) for i in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    if prof[0][0] > 0: bm.faces.new(list(reversed(rings[0])))
    if prof[-1][0] > 0: bm.faces.new(rings[-1])

def ARCH(bm, x0, z0, rin, rout, y0, y1, seg=28, kz=1.0):
    P = lambda r, a, y: bm.verts.new((x0 + r * math.cos(a), y, z0 + r * kz * math.sin(a)))
    A = [pi * i / seg for i in range(seg + 1)]
    fi = [P(rin, a, y0) for a in A]; fo = [P(rout, a, y0) for a in A]
    bi = [P(rin, a, y1) for a in A]; bo = [P(rout, a, y1) for a in A]
    for i in range(seg):
        bm.faces.new((fi[i], fo[i], fo[i + 1], fi[i + 1])); bm.faces.new((bi[i + 1], bo[i + 1], bo[i], bi[i]))
        bm.faces.new((fi[i + 1], bi[i + 1], bi[i], fi[i])); bm.faces.new((fo[i], bo[i], bo[i + 1], fo[i + 1]))
    bm.faces.new((fi[0], bi[0], bo[0], fo[0])); bm.faces.new((fo[seg], bo[seg], bi[seg], fi[seg]))

def SURF(bm, fn, nu, nv, skip=None):
    """Superficie paramétrica fn(u,v)->(x,y,z,uvx,uvy); devuelve capa uv."""
    lay = bm.loops.layers.uv.verify()
    V = [[None] * (nv + 1) for _ in range(nu + 1)]; UVs = {}
    for i in range(nu + 1):
        for j in range(nv + 1):
            x, y, z, a, b = fn(i / nu, j / nv)
            V[i][j] = bm.verts.new((x, y, z)); UVs[V[i][j]] = (a, b)
    for i in range(nu):
        for j in range(nv):
            q = (V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1])
            if skip and skip(q): continue
            f = bm.faces.new(q)
            for l in f.loops: l[lay].uv = UVs[l.vert]

def cut(target, cutters):
    for c in cutters:
        md = target.modifiers.new("cut", 'BOOLEAN'); md.operation = 'DIFFERENCE'; md.object = c; md.solver = 'EXACT'
        bpy.context.view_layer.objects.active = target
        bpy.ops.object.modifier_apply(modifier=md.name)
    for c in cutters: bpy.data.objects.remove(c)

def cutter(c, s, cyl=None):
    bm = bmesh.new()
    if cyl: C(bm, c, cyl[0], cyl[1], seg=32, **cyl[2])
    else: B(bm, c, s)
    me = bpy.data.meshes.new("cutter"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("cutter", me); SC.collection.objects.link(o); return o

def inst(src, name, loc, rz=0, group=None):
    o = bpy.data.objects.new(name, src.data); SC.collection.objects.link(o)
    o.location = loc; o.rotation_euler = (0, 0, rz); o.parent = GROUPS[group or src.parent.name]; return o

# ------------------------------------------------------------------ grupos
for g in ["INT_Capilla_Misericordia"]: grp(g)
for g in ["INT_Suelos", "INT_Muros_Oeste", "INT_Muros_Este", "INT_Muros_Sur", "INT_Muros_Presbiterio",
          "INT_Cubiertas", "INT_Arcos_Canteria", "INT_Coro_Alto", "INT_Reja", "INT_Bancos",
          "INT_Retablo_Mayor", "INT_Altar_Mayor", "INT_Altar_Ecce_Homo", "INT_Altar_Hornacina_Oeste",
          "INT_Pinturas_Lapidas", "INT_Iluminacion", "INT_Patrimonio_Imagenes"]:
    grp(g, "INT_Capilla_Misericordia")
for g in ["IMG_Santisimo_Ecce_Homo", "IMG_Dolorosa_Clemencia", "IMG_Dolorosa_vestimenta_roja",
          "IMG_Dolorosa_vestimenta_negra", "IMG_Retablo_Virgen_titular", "IMG_Retablo_laterales",
          "IMG_Hornacina_fraile_con_Nino", "IMG_Obispo_aleta"]:
    grp(g, "INT_Patrimonio_Imagenes")
GROUPS["IMG_Dolorosa_vestimenta_roja"].parent = GROUPS["IMG_Dolorosa_Clemencia"]
GROUPS["IMG_Dolorosa_vestimenta_negra"].parent = GROUPS["IMG_Dolorosa_Clemencia"]

# ------------------------------------------------------------------ dimensiones
XW = 3.9; WT = 0.6          # cara interior y grosor de muros de la nave
Y0 = -9.3; YA = 3.4; YA2 = 4.0; YB = 9.2   # pie, arco triunfal (caras), testero
ZS = 5.0; RISE = 2.6        # arranque y flecha de la bóveda de la nave
PZ = 0.12                   # escalón del presbiterio
YCORO = -6.8; ZCORO = 3.05

# ------------------------------------------------------------------ suelos
bm = bmesh.new(); B(bm, (0, (Y0 + YA2) / 2, -0.05), (2 * XW, YA2 - Y0, 0.1)); mk("suelo_nave", bm, FLOOR, "INT_Suelos", uv=3.0)
bm = bmesh.new(); B(bm, (0, (YA + YB) / 2 + 0.05, PZ / 2), (2 * XW, YB - YA - 0.1, PZ)); mk("suelo_presbiterio", bm, FLOOR, "INT_Suelos", uv=3.0)

# ------------------------------------------------------------------ muros nave
for side, g in ((-1, "INT_Muros_Oeste"), (1, "INT_Muros_Este")):
    bm = bmesh.new(); B(bm, (side * (XW + WT / 2), (Y0 + YA) / 2, ZS / 2), (WT, YA - Y0, ZS))
    w = mk("muro_nave_" + ("oeste" if side < 0 else "este"), bm, PLASTER, g, uv=2.0)
    cs = []
    if side < 0:  # ventana alta junto al arco (foto entrada→altar)
        cs.append(cutter((-XW - 0.3, 1.45, 4.1), (1.4, 0.9, 1.6)))
    else:         # puerta de la sacristía
        cs.append(cutter((XW + 0.2, 2.1, 1.1), (0.5, 1.0, 2.25)))
    cut(w, cs)
    # cornisa de cantería al arranque de la bóveda
    bm = bmesh.new(); B(bm, (side * (XW - 0.06), (Y0 + YA) / 2, ZS - 0.1), (0.14, YA - Y0, 0.2)); B(bm, (side * (XW - 0.03), (Y0 + YA) / 2, ZS - 0.24), (0.08, YA - Y0, 0.08))
    mk("cornisa_" + ("oeste" if side < 0 else "este"), bm, STONE, g, uv=1.2)
    # pilastra bajo el arco fajón del coro
    bm = bmesh.new(); B(bm, (side * (XW - 0.08), YCORO - 0.1, ZS / 2), (0.16, 0.5, ZS)); mk("pilastra_coro_" + str(side), bm, STONE, g, uv=1.2)

# ventana nave oeste: derrame y vidrio
bm = bmesh.new(); B(bm, (-XW - WT + 0.08, 1.45, 4.1), (0.04, 0.9, 1.6)); mk("vidrio_ventana_nave", bm, GLASS, "INT_Muros_Oeste")
bm = bmesh.new()
for dy in (-0.47, 0.47): B(bm, (-XW + 0.02, 1.45 + dy, 4.1), (0.12, 0.08, 1.72))
B(bm, (-XW + 0.02, 1.45, 4.94), (0.12, 1.02, 0.08)); B(bm, (-XW + 0.02, 1.45, 3.26), (0.16, 1.02, 0.1))
mk("recercado_ventana_nave", bm, STONE, "INT_Muros_Oeste", uv=1.0)

# puerta sacristía: hoja y recercado de granito
bm = bmesh.new(); B(bm, (XW + 0.32, 2.1, 1.11), (0.06, 0.98, 2.2))
for z in (0.55, 1.15, 1.75): B(bm, (XW + 0.28, 2.1, z), (0.02, 0.8, 0.04))
mk("puerta_sacristia_hoja", bm, WOOD, "INT_Muros_Este", uv=1.0)
bm = bmesh.new(); B(bm, (XW - 0.01, 1.52, 1.17), (0.06, 0.16, 2.34)); B(bm, (XW - 0.01, 2.68, 1.17), (0.06, 0.16, 2.34)); B(bm, (XW - 0.01, 2.1, 2.34), (0.06, 1.32, 0.18))
mk("puerta_sacristia_recercado", bm, STONE, "INT_Muros_Este", uv=1.0)

# muro de los pies con dos puertas (como la fachada) y ventana sobre el coro
bm = bmesh.new(); B(bm, (0, Y0 - WT / 2, 4.3), (2 * XW + 2 * WT, WT, 8.6)); w = mk("muro_pies", bm, PLASTER, "INT_Muros_Sur", uv=2.0)
cut(w, [cutter((1.2, Y0 - 0.3, 1.5), (1.9, 1.0, 3.0)), cutter((-0.95, Y0 - 0.3, 1.25), (1.0, 1.0, 2.5)), cutter((0, Y0 - 0.3, 5.95), (0.7, 1.0, 1.3))])
bm = bmesh.new()
for k in range(2): B(bm, (1.2 + (k - 0.5) * 0.95, Y0 - 0.35, 1.5), (0.93, 0.08, 2.98))
for x in (0.45, 0.75, 1.05, 1.35, 1.65, 1.95):
    for z in (0.45, 1.05, 1.65, 2.25, 2.75): B(bm, (x, Y0 - 0.3, z), (0.24, 0.03, 0.5))
mk("puerta_principal_hojas", bm, WOOD, "INT_Muros_Sur", uv=1.0)
bm = bmesh.new(); B(bm, (-0.95, Y0 - 0.45, 1.25), (0.98, 0.06, 2.48)); mk("puerta_lateral_hoja", bm, WOOD, "INT_Muros_Sur", uv=1.0)
bm = bmesh.new(); B(bm, (-1.55, Y0 + 0.05, 1.3), (0.22, 0.2, 2.6)); B(bm, (-0.35, Y0 + 0.05, 1.3), (0.22, 0.2, 2.6)); B(bm, (-0.95, Y0 + 0.05, 2.62), (1.42, 0.2, 0.24))
mk("puerta_lateral_recercado", bm, STONE, "INT_Muros_Sur", uv=1.0)
bm = bmesh.new(); B(bm, (0, Y0 - 0.5, 5.95), (0.7, 0.04, 1.3)); mk("vidrio_ventana_coro", bm, GLASS, "INT_Muros_Sur")

# ------------------------------------------------------------------ bóveda nave (dos tramos + tramo del coro)
def vault(name, ya, yb):
    bm = bmesh.new()
    def fn(u, v):
        t = pi * u; y = ya + (yb - ya) * v
        return (XW * math.cos(t), y, ZS + RISE * math.sin(t), v, u)
    SURF(bm, fn, 40, 12)
    o = mk(name, bm, VAULT, "INT_Cubiertas", recalc=False)
    md = o.modifiers.new("grosor", 'SOLIDIFY'); md.thickness = 0.15; md.offset = 1
    return o
vault("boveda_tramo_coro", Y0, YCORO - 0.15)
vault("boveda_tramo_nave_1", YCORO + 0.15, (YCORO + YA) / 2)
vault("boveda_tramo_nave_2", (YCORO + YA) / 2, YA)
bm = bmesh.new(); ARCH(bm, 0, ZS, 3.62, XW, YCORO - 0.15, YCORO + 0.15, kz=RISE / 3.9 * 1.02); mk("arco_fajon_coro", bm, STONE, "INT_Arcos_Canteria", uv=1.0)

# ------------------------------------------------------------------ arco triunfal
bm = bmesh.new(); B(bm, (0, (YA + YA2) / 2, 6.3), (2 * XW, YA2 - YA, 4.6)); w = mk("tímpano_arco_triunfal", bm, STONE, "INT_Arcos_Canteria", uv=1.2)
cut(w, [cutter((0, (YA + YA2) / 2, 4.1), None, cyl=(3.0, 2.0, dict(rx=pi / 2)))])
bm = bmesh.new()
for s in (-1, 1):
    B(bm, (s * 3.45, (YA + YA2) / 2, 2.05), (0.9, YA2 - YA, 4.1))                 # machones
    B(bm, (s * 3.42, (YA + YA2) / 2, 4.02), (1.0, YA2 - YA + 0.16, 0.16))           # impostas
    B(bm, (s * 3.42, (YA + YA2) / 2, 0.15), (1.0, YA2 - YA + 0.12, 0.3))            # basas
mk("machones_arco_triunfal", bm, STONE, "INT_Arcos_Canteria", uv=1.2)
bm = bmesh.new(); ARCH(bm, 0, 4.1, 2.98, 3.55, YA - 0.04, YA2 + 0.04, seg=32); mk("arco_triunfal_dovelas", bm, STONE, "INT_Arcos_Canteria", uv=1.0)
bm = bmesh.new(); B(bm, (0, (YA + YA2) / 2, PZ / 2), (6.0, YA2 - YA, PZ)); mk("escalon_presbiterio", bm, STONE, "INT_Suelos", uv=1.0)

# ------------------------------------------------------------------ presbiterio: muros de cantería, hornacinas, bóveda
ZT = 7.8
for side in (-1, 1):
    bm = bmesh.new(); B(bm, (side * (XW + WT / 2), (YA2 + YB) / 2, ZT / 2), (WT, YB - YA2, ZT))
    w = mk("muro_presbiterio_" + ("oeste" if side < 0 else "este"), bm, STONE, "INT_Muros_Presbiterio", uv=3.2)
    if side < 0:   # hornacina del fraile + ventana alta (foto del rayo de luz)
        cut(w, [cutter((-XW - 0.25, 6.9, 2.15), (0.6, 1.3, 1.9)), cutter((-XW - 0.25, 6.9, 3.1), None, cyl=(0.65, 0.6, dict(ry=pi / 2))),
                cutter((-XW - 0.3, 6.9, 5.7), (1.4, 0.8, 1.3))])
    else:          # hornacina del Ecce Homo (venera)
        cut(w, [cutter((XW + 0.27, 6.6, 1.78), (0.55, 2.3, 1.56)), cutter((XW + 0.27, 6.6, 2.55), None, cyl=(1.15, 0.55, dict(ry=pi / 2)))])
bm = bmesh.new(); B(bm, (0, YB + WT / 2, ZT / 2), (2 * XW + 2 * WT, WT, ZT)); mk("muro_testero", bm, STONE, "INT_Muros_Presbiterio", uv=3.2)
bm = bmesh.new(); B(bm, (-XW - WT + 0.1, 6.9, 5.7), (0.04, 0.8, 1.3)); mk("vidrio_ventana_presbiterio", bm, GLASS, "INT_Muros_Presbiterio")

def venera(name, cx, cy, cz, R, facing, ribs=13, depth=0.5):
    """Medio cuarto de esfera acanalado (concha) de la hornacina; facing=+1 mira a +x."""
    bm = bmesh.new()
    def fn(u, v):
        th = pi * u; ph = 0.5 * pi * v
        rr = R * (1 - 0.07 * abs(math.cos(ribs * th / 2)) * math.cos(ph))
        return (cx - facing * depth * (rr / R) * math.sin(th) * math.cos(ph), cy + rr * math.cos(th) * math.cos(ph), cz + rr * math.sin(ph) * 1.0, u, v)
    SURF(bm, fn, 52, 12)
    mk(name, bm, STONE, "INT_Muros_Presbiterio", recalc=False, uv=1.0)
    bm = bmesh.new()
    for k, (rr, ex) in enumerate(((R + 0.06, 0.05), (R + 0.16, 0.04), (R + 0.26, 0.05))):
        T(bm, (cx + facing * (0.03 + 0.02 * k), cy, cz), rr, ex, seg=28, arc=pi, rx=pi / 2, rz=pi / 2)
    mk(name + "_arquivolta", bm, STONE, "INT_Muros_Presbiterio", uv=0.8)
    bm = bmesh.new(); B(bm, (cx + facing * 0.05, cy, cz + 0.02), (0.12, 2 * R + 0.7, 0.14)); mk(name + "_imposta", bm, STONE, "INT_Muros_Presbiterio", uv=0.8)
venera("hornacina_oeste_venera", -XW - 0.02, 6.9, 3.1, 0.62, +1)
venera("hornacina_ecce_venera", XW + 0.02, 6.6, 2.55, 1.12, -1)
bm = bmesh.new(); B(bm, (XW - 0.08, 6.6, 3.93), (0.22, 0.3, 0.42)); S(bm, (XW - 0.12, 6.6, 3.76), 0.14, s=(1, 1.2, 0.8), seg=10)
mk("hornacina_ecce_mensula_clave", bm, STONE, "INT_Muros_Presbiterio", uv=0.6)

# bóveda de pechinas (casquete) + anillo + cúpula pintada (textura: pintura real, foto propia)
YC = 6.6; RD = 2.45; ZC0 = 5.0; ZR = 7.6
Aax = math.hypot(XW, YB - YC); Cz = (ZR - ZC0) / math.sqrt(1 - (RD / Aax) ** 2)
def zsail(x, y):
    q = 1 - (x / Aax) ** 2 - ((y - YC) / Aax) ** 2
    return ZC0 + Cz * math.sqrt(max(q, 0))
bm = bmesh.new()
def fsail(u, v):
    x = -XW + 2 * XW * u; y = YA2 + (YB - YA2) * v
    return (x, y, zsail(x, y), x / 3.2, y / 3.2)
SURF(bm, fsail, 48, 32, skip=lambda q: all(math.hypot(p.co.x, p.co.y - YC) < RD - 0.02 for p in q))
o = mk("boveda_pechinas", bm, STONE, "INT_Cubiertas", recalc=False)
md = o.modifiers.new("grosor", 'SOLIDIFY'); md.thickness = 0.15; md.offset = 1
bm = bmesh.new(); T(bm, (0, YC, ZR), RD + 0.05, 0.09, seg=64); T(bm, (0, YC, ZR - 0.14), RD + 0.12, 0.06, seg=64); mk("anillo_cupula", bm, STONE, "INT_Cubiertas", uv=0.8)
bm = bmesh.new()
def fdome(u, v):
    a = 2 * pi * u; r = RD * (1 - v)
    z = ZR + 0.75 * math.sqrt(max(1 - (r / RD) ** 2, 0))
    x, y = r * math.cos(a), YC + r * math.sin(a)
    return (x, y, z, x / (2 * RD) + 0.5, (y - YC) / (2 * RD) + 0.5)
SURF(bm, fdome, 64, 16)
mk("cupula_pintada", bm, DOME, "INT_Cubiertas", recalc=False)

bm = bmesh.new(); ARCH(bm, 0, 4.55, 2.62, 2.95, YB - 0.22, YB + 0.02, seg=32)
for s in (-1, 1): B(bm, (s * 2.79, YB - 0.1, 2.3), (0.34, 0.24, 4.5)); B(bm, (s * 2.79, YB - 0.12, 4.5), (0.42, 0.3, 0.14))
mk("arco_testero_retablo", bm, STONE, "INT_Arcos_Canteria", uv=1.0)
bm = bmesh.new()
for s in (-1, 1):
    ARCH(bm, 0, 0, 2.28, 2.58, -0.12, 0.12, seg=32)
for f in bm.faces: pass
o = mk("arcos_formeros_presbiterio_tmp", bm, STONE, "INT_Arcos_Canteria")
bpy.data.objects.remove(o)
for s in (-1, 1):
    bm = bmesh.new(); ARCH(bm, 0, 0, 2.28, 2.58, -0.1, 0.1, seg=32)
    bmesh.ops.transform(bm, matrix=Matrix.Translation((s * (XW - 0.06), 6.6, 4.25)) @ Matrix.Rotation(pi / 2, 4, 'Z'), verts=bm.verts)
    for y in (4.2, 9.0): B(bm, (s * (XW - 0.08), y, 2.12), (0.16, 0.36, 4.25)); B(bm, (s * (XW - 0.1), y, 4.18), (0.22, 0.44, 0.14))
    mk("arco_formero_" + ("oeste" if s < 0 else "este"), bm, STONE, "INT_Arcos_Canteria", uv=1.0)

# ------------------------------------------------------------------ reja del presbiterio
bm = bmesh.new(); YR = (YA + YA2) / 2; Z0 = PZ
xs = [-2.92 + i * 0.13 for i in range(46)]
for x in xs:
    if abs(abs(x) - 0.78) < 0.05: continue
    B(bm, (x, YR, Z0 + 1.18), (0.024, 0.024, 2.36))
    C(bm, (x, YR, Z0 + 2.48), 0.025, 0.2, seg=4, r2=0.001)
for z in (0.28, 2.18, 2.38): B(bm, (0, YR, Z0 + z), (5.9, 0.03, 0.06))
for x in (-2.97, -0.78, 0.78, 2.97):
    B(bm, (x, YR, Z0 + 1.3), (0.06, 0.06, 2.6)); S(bm, (x, YR, Z0 + 2.66), 0.06, seg=10)
for x in (-0.39, 0.39):                                # anillos de la puerta (foto)
    T(bm, (x, YR, Z0 + 0.58), 0.15, 0.012, rx=pi / 2); T(bm, (x, YR, Z0 + 0.58), 0.08, 0.012, rx=pi / 2)
for s in (-1, 1):                                      # volutas de la crestería
    T(bm, (s * 0.32, YR, Z0 + 2.62), 0.2, 0.014, arc=pi * 1.2, a0=0 if s > 0 else -0.2 * pi, rx=pi / 2)
C(bm, (0, YR, Z0 + 2.83), 0.19, 0.03, seg=24, rx=pi / 2)
mk("reja_presbiterio", bm, IRON, "INT_Reja")

# ------------------------------------------------------------------ bancos (izquierda rojizos, derecha oscuros: fotos)
def pew(name, L, mat):
    bm = bmesh.new()
    B(bm, (0, 0, 0.45), (L, 0.38, 0.04))                         # asiento
    B(bm, (0, -0.2, 0.93), (L, 0.07, 0.05))                      # pasamanos
    B(bm, (0, -0.2, 0.52), (L, 0.05, 0.05))
    n = int(L / 0.11)
    for i in range(n): B(bm, (-L / 2 + (i + 0.5) * L / n, -0.2, 0.72), (0.035, 0.025, 0.36))
    for s in (-1, 1):
        B(bm, (s * (L / 2 - 0.02), -0.05, 0.48), (0.05, 0.08, 0.96), rx=-0.12)
        B(bm, (s * (L / 2 - 0.02), 0.15, 0.22), (0.05, 0.06, 0.44))
        B(bm, (s * (L / 2 - 0.02), 0.05, 0.23), (0.04, 0.05, 0.5), rx=0.75)
        B(bm, (s * (L / 2 - 0.02), 0.05, 0.23), (0.04, 0.05, 0.5), rx=-0.75)
    return mk(name, bm, mat, "INT_Bancos", uv=0.6)
pl = pew("banco_izq_00", 3.0, PEW_R); pr = pew("banco_der_00", 3.0, WOOD)
for i in range(10):
    y = 2.35 - i * 0.95
    if i == 0: pl.location = (-2.22, y, 0); pr.location = (2.22, y, 0); continue
    inst(pl, f"banco_izq_{i:02d}", (-2.22, y, 0)); inst(pr, f"banco_der_{i:02d}", (2.22, y, 0))

# ------------------------------------------------------------------ coro alto
bm = bmesh.new(); B(bm, (0, (Y0 + YCORO) / 2, ZCORO - 0.1), (2 * XW, YCORO - Y0, 0.2))
for x in (-2.6, -1.3, 0, 1.3, 2.6): B(bm, (x, (Y0 + YCORO) / 2, ZCORO - 0.3), (0.16, YCORO - Y0, 0.22))
B(bm, (0, YCORO - 0.04, ZCORO - 0.22), (2 * XW, 0.12, 0.45))
B(bm, (0, YCORO - 0.06, ZCORO + 0.04), (2 * XW, 0.12, 0.08)); B(bm, (0, YCORO - 0.06, ZCORO + 0.98), (2 * XW, 0.12, 0.07))
mk("coro_estructura", bm, WOOD, "INT_Coro_Alto", uv=0.8)
bm = bmesh.new()
for i in range(56):
    x = -XW + 0.1 + i * (2 * XW - 0.2) / 55
    LATHE(bm, [(0.025, 0), (0.03, 0.08), (0.018, 0.16), (0.035, 0.42), (0.018, 0.68), (0.03, 0.82), (0.025, 0.9)], (x, YCORO - 0.06, ZCORO + 0.06), seg=8)
for i in range(18):
    y = YCORO + 0.1 + i * 2.3 / 17
    LATHE(bm, [(0.025, 0), (0.03, 0.08), (0.018, 0.16), (0.035, 0.42), (0.018, 0.68), (0.03, 0.82), (0.025, 0.9)], (XW - 1.0, y, ZCORO + 0.06), seg=8)
mk("coro_balaustres", bm, WOOD, "INT_Coro_Alto")
bm = bmesh.new(); YG = YCORO + 2.4
B(bm, (XW - 0.5, (YCORO + YG) / 2, ZCORO - 0.1), (1.0, YG - YCORO, 0.2)); B(bm, (XW - 1.0, (YCORO + YG) / 2, ZCORO - 0.22), (0.12, YG - YCORO, 0.45))
B(bm, (XW - 0.5, YG - 0.04, ZCORO - 0.22), (1.0, 0.12, 0.45))
B(bm, (XW - 1.0, (YCORO + YG) / 2, ZCORO + 0.04), (0.12, YG - YCORO, 0.08)); B(bm, (XW - 1.0, (YCORO + YG) / 2, ZCORO + 0.98), (0.12, YG - YCORO, 0.07))
B(bm, (XW - 0.5, YG - 0.04, ZCORO + 0.5), (1.0, 0.1, 1.0))
mk("coro_galeria_lateral_este", bm, WOOD, "INT_Coro_Alto", uv=0.8)

# ------------------------------------------------------------------ retablo mayor (frente en y=8.55, apoyado en el testero)
G = "INT_Retablo_Mayor"; YF = 8.6; ZB = PZ
bm = bmesh.new(); B(bm, (0, 8.55, ZB + 0.47), (2.6, 0.7, 0.94)); mk("retablo_mesa_altar_frontal", bm, JASPER, G, uv=0.8)
bm = bmesh.new(); B(bm, (0, 8.53, ZB + 0.955), (2.7, 0.76, 0.03)); B(bm, (0, 8.16, ZB + 0.86), (2.7, 0.02, 0.2)); mk("retablo_mesa_tela_verde", bm, CLOTH_G, G)
bm = bmesh.new(); B(bm, (0, 9.0, ZB + 1.35), (4.4, 0.4, 0.8)); B(bm, (0, 8.95, ZB + 0.47), (4.4, 0.5, 0.94)); mk("retablo_banco", bm, MRED, G, uv=0.7)
bm = bmesh.new()
for z in (ZB + 0.96, ZB + 1.76, ZB + 1.84): B(bm, (0, YF + 0.1, z), (4.55, 0.32, 0.06))
for x in (-2.2, -1.0, 1.0, 2.2): B(bm, (x, YF + 0.16, ZB + 1.35), (0.12, 0.1, 0.8))
for x in (-1.55, 1.55):  # marcos rococó de los escudos
    T(bm, (x, YF + 0.18, ZB + 1.36), 0.3, 0.025, s=(1, 0.78, 1), rx=pi / 2)
    for a in range(8): S(bm, (x + 0.33 * math.cos(a * pi / 4), YF + 0.17, ZB + 1.36 + 0.26 * math.sin(a * pi / 4)), 0.045, seg=8)
mk("retablo_banco_dorados", bm, GOLD, G)
for x, t in ((-1.55, "escudo_izq"), (1.55, "escudo_der")):
    bm = bmesh.new(); B(bm, (x, YF + 0.19, ZB + 1.36), (0.56, 0.01, 0.44)); o = mk("retablo_escudo_" + ("izq" if x < 0 else "der"), bm, PAINT("escudo_" + t, t), G, recalc=False)
    me = o.data; bm = bmesh.new(); bm.from_mesh(me); lay = bm.loops.layers.uv.verify()
    for f in bm.faces:
        for l in f.loops: l[lay].uv = ((l.vert.co.x - x) / 0.56 + 0.5, (l.vert.co.z - ZB - 1.36) / 0.44 + 0.5)
    bm.to_mesh(me); bm.free()
bm = bmesh.new(); B(bm, (0, YF - 0.05, ZB + 1.36), (0.52, 0.42, 0.78)); mk("retablo_sagrario", bm, MRED, G, uv=0.5)
bm = bmesh.new(); B(bm, (0, YF - 0.27, ZB + 1.36), (0.4, 0.02, 0.55)); ARCH(bm, 0, ZB + 1.7, 0.16, 0.24, YF - 0.3, YF - 0.24, seg=16); T(bm, (0, YF - 0.33, ZB + 1.1), 0.08, 0.02, rx=pi / 2)
mk("retablo_sagrario_dorados", bm, GOLD, G)
# cuerpo principal
ZC = ZB + 1.87
bm = bmesh.new(); B(bm, (0, 9.1, ZC + 1.45), (4.4, 0.2, 2.9)); mk("retablo_cuerpo_fondo", bm, MRED, G, uv=0.7)
bm = bmesh.new(); B(bm, (0, 9.0, ZC + 1.25), (1.24, 0.02, 2.5)); mk("retablo_hornacina_central_fondo", bm, NICHE_BG, G)
bm = bmesh.new()
for s in (-1, 1):
    B(bm, (s * 0.7, YF + 0.25, ZC + 1.08), (0.14, 0.18, 2.16))     # pilastras blancas de la calle central
    B(bm, (s * 1.4, YF + 0.32, ZC + 1.35), (0.7, 0.06, 2.7))       # paños de las calles laterales
mk("retablo_pilastras", bm, CREAM, G, uv=0.5)
bm = bmesh.new(); ARCH(bm, 0, ZC + 2.16, 0.62, 0.77, YF + 0.16, YF + 0.34, seg=24)
for s in (-1, 1):
    for z in (0.02, 2.14): B(bm, (s * 0.7, YF + 0.16, ZC + z), (0.18, 0.04, 0.05))
    for z in (0.1, 0.55, 1.0, 1.45, 1.9): S(bm, (s * 0.7, YF + 0.15, ZC + z), 0.035, seg=8)  # rosetas
mk("retablo_arco_central", bm, GOLD, G)
# manifestador con la Virgen pequeña y dosel
bm = bmesh.new(); B(bm, (0, YF + 0.05, ZC + 0.42), (0.6, 0.3, 0.84)); mk("retablo_manifestador", bm, CREAM, G, uv=0.4)
bm = bmesh.new(); B(bm, (0, YF - 0.11, ZC + 0.45), (0.38, 0.02, 0.55)); mk("retablo_manifestador_fondo", bm, VEL_RED, G)
bm = bmesh.new(); C(bm, (0, YF - 0.05, ZC + 0.88), 0.34, 0.08, seg=20, r2=0.24); T(bm, (0, YF - 0.05, ZC + 0.84), 0.34, 0.025)
for s in (-1, 1): C(bm, (s * 0.22, YF - 0.12, ZC + 0.42), 0.03, 0.62)
mk("retablo_manifestador_dosel", bm, GOLD, G)
# columnas: jaspe rojo, basa y capitel corintio dorados (cuatro por lado no: dos por lado, fotos)
colmesh = None
for s in (-1, 1):
    for x in (0.98, 1.84):
        X = s * x
        bm = bmesh.new(); B(bm, (X, YF + 0.08, ZC + 0.18), (0.32, 0.32, 0.36)); mk(f"retablo_pedestal_{X:+.2f}", bm, MRED, G, uv=0.4)
        bm = bmesh.new(); LATHE(bm, [(0, 0), (0.105, 0), (0.105, 1.95), (0.09, 2.02), (0.0, 2.02)], (X, YF + 0.08, ZC + 0.44), seg=20)
        mk(f"retablo_fuste_{X:+.2f}", bm, MRED, G, uv=0.3)
        bm = bmesh.new()
        LATHE(bm, [(0.15, 0), (0.15, 0.04), (0.13, 0.06), (0.12, 0.08), (0.11, 0.08)], (X, YF + 0.08, ZC + 0.36), seg=20)
        LATHE(bm, [(0.1, 0), (0.12, 0.12), (0.16, 0.22), (0.18, 0.26), (0.0, 0.26)], (X, YF + 0.08, ZC + 2.44), seg=16)
        for a in range(8): S(bm, (X + 0.14 * math.cos(a * pi / 4), YF + 0.08 + 0.14 * math.sin(a * pi / 4), ZC + 2.58), 0.045, s=(1, 1, 1.4), seg=8)
        B(bm, (X, YF + 0.08, ZC + 2.74), (0.4, 0.4, 0.06))
        mk(f"retablo_basa_capitel_{X:+.2f}", bm, GOLD, G)
    # repisas con venera para las imágenes de las calles laterales
    bm = bmesh.new()
    for z in (0.5, 1.6): C(bm, (s * 1.41, YF + 0.24, ZC + z), 0.18, 0.08, seg=12, r2=0.12); S(bm, (s * 1.41, YF + 0.3, ZC + z + 0.25), 0.2, s=(1, 0.3, 1.2), seg=12)
    mk(f"retablo_repisas_{s:+d}", bm, GOLD, G)
bm = bmesh.new()
for s in (-1, 1):
    for z in (0.3, 1.25, 2.35):                       # cartelas de las entrecalles exteriores
        X = s * 2.12; T(bm, (X, YF + 0.28, ZC + z), 0.09, 0.018, s=(0.8, 1.3, 1), rx=pi / 2)
        for k in (-1, 1): T(bm, (X + k * 0.05, YF + 0.28, ZC + z - 0.16), 0.05, 0.014, arc=pi * 1.5, rx=pi / 2)
    for z in [0.3 + 0.2 * i for i in range(12)]:      # hojas de la pilastra blanca
        S(bm, (s * 0.7, YF + 0.15, ZC + z), 0.03, s=(1, 0.5, 1.6), seg=8)
    for z in (0.32, 1.42):                            # veneras doradas tras las imágenes laterales
        S(bm, (s * 1.41, YF + 0.33, ZC + z + 0.5), 0.24, s=(1, 0.12, 1.3), seg=14)
mk("retablo_talla_dorada", bm, GOLD, G)
# entablamento
bm = bmesh.new(); B(bm, (0, YF + 0.1, ZC + 3.0), (4.7, 0.42, 0.32)); mk("retablo_entablamento_friso", bm, MRED, G, uv=0.5)
bm = bmesh.new()
for z, d in ((2.82, 0.48), (2.9, 0.44), (3.16, 0.5), (3.22, 0.56)): B(bm, (0, YF + 0.1, ZC + z), (4.8, d, 0.05))
for x in (-1.6, -0.55, 0.55, 1.6): T(bm, (x, YF - 0.12, ZC + 3.03), 0.18, 0.018, arc=pi, a0=pi, rx=pi / 2)
for x in (-2.0, 2.0): S(bm, (x, YF - 0.12, ZC + 3.0), 0.08, seg=8)
mk("retablo_entablamento_dorados", bm, GOLD, G)
# ático semicircular con la Coronación (relieve) y gloria
ZA = ZC + 3.25
bm = bmesh.new()
def fat(u, v):
    a = pi * u; r = 2.0 * v
    return (r * math.cos(a), 9.05, ZA + r * math.sin(a) * 0.92, u, v)
SURF(bm, fat, 24, 4); mk("retablo_atico_fondo", bm, MRED, G, recalc=False)
bm = bmesh.new(); ARCH(bm, 0, ZA, 1.95, 2.12, YF + 0.2, YF + 0.42, seg=32, kz=0.92); T(bm, (0, YF + 0.18, ZA), 1.7, 0.03, s=(1, 0.92, 1), arc=pi, rx=pi / 2)
mk("retablo_atico_arco", bm, GOLD, G)

def clouds(name, pts, group, mat=CLOUD):
    mb = bpy.data.metaballs.new(name); mb.resolution = 0.05; mb.threshold = 0.6
    o = bpy.data.objects.new(name, mb); SC.collection.objects.link(o)
    for (x, y, z, r) in pts:
        e = mb.elements.new(); e.co = (x, y, z); e.radius = r
    bpy.context.view_layer.objects.active = o
    for ob in SC.objects: ob.select_set(False)
    o.select_set(True); bpy.ops.object.convert(target='MESH')
    o = bpy.context.view_layer.objects.active; o.name = name
    o.data.materials.clear(); o.data.materials.append(mat); o.parent = GROUPS[group]
    return o
import random; R = random.Random(4)
pts = []
for i in range(40):
    a = pi * (0.02 + 0.96 * i / 39); r = 1.45 + R.uniform(-0.25, 0.3)
    pts.append((r * math.cos(a), YF - 0.08 + R.uniform(-0.12, 0.12), ZA + 0.1 + r * 0.88 * math.sin(a), R.uniform(0.26, 0.4)))
for i in range(8): pts.append((R.uniform(-0.7, 0.7), YF - 0.1, ZA + R.uniform(0.1, 0.5), R.uniform(0.22, 0.3)))
clouds("retablo_atico_nubes", pts, G)
# gloria con rayos dorados
bm = bmesh.new(); ZG = ZA + 1.95
for i in range(30):
    a = 2 * pi * i / 30; L = 0.5 if i % 2 else 0.32
    C(bm, (0.28 * math.cos(a) + L / 2 * math.cos(a), YF + 0.05, ZG + 0.28 * math.sin(a) + L / 2 * math.sin(a)), 0.02, L, seg=4, r2=0.002, ry=pi / 2 - a)
S(bm, (0, YF + 0.02, ZG), 0.1, s=(1, 0.3, 1), seg=12)
mk("retablo_gloria_rayos", bm, GOLD, G)
clouds("retablo_gloria_nubes", [(0.22 * math.cos(a), YF, ZG + 0.22 * math.sin(a), 0.11) for a in [k * pi / 5 for k in range(10)]], G)
# aletas rococó azul verdoso con óvalos pintados (pinturas reales, fotos propias)
for s, tex in ((-1, "oval_izquierdo"), (1, "oval_derecho")):
    X = s * 2.65
    bm = bmesh.new(); B(bm, (X, 8.95, ZB + 1.55), (0.85, 0.12, 1.6)); S(bm, (X, 8.95, ZB + 2.35), 0.43, s=(1, 0.14, 1.35), seg=20)
    B(bm, (X, 8.9, ZB + 0.6), (0.7, 0.25, 0.4))
    mk(f"retablo_aleta_{'izq' if s < 0 else 'der'}", bm, ROCO, G, uv=0.6)
    bm = bmesh.new(); T(bm, (X, 8.85, ZB + 2.05), 0.3, 0.035, s=(1, 1.38, 1), rx=pi / 2)
    for a in range(10): S(bm, (X + 0.36 * math.cos(a * pi / 5), 8.84, ZB + 2.05 + 0.48 * math.sin(a * pi / 5)), 0.05, seg=8)
    LATHE(bm, [(0.0, 0), (0.06, 0), (0.1, 0.12), (0.05, 0.22), (0.12, 0.34), (0.0, 0.42)], (X, 8.9, ZB + 2.95), seg=12)
    for z in (1.3, 1.05): T(bm, (X, 8.86, ZB + z), 0.12, 0.025, arc=pi * 1.4, rx=pi / 2)
    mk(f"retablo_aleta_dorados_{'izq' if s < 0 else 'der'}", bm, GOLD, G)
    bm = bmesh.new()
    def fov(u, v, X=X):
        a = 2 * pi * u; r = v
        return (X + 0.28 * r * math.cos(a), 8.83, ZB + 2.05 + 0.4 * r * math.sin(a), 0.5 + 0.5 * r * math.cos(a), 0.5 + 0.5 * r * math.sin(a))
    SURF(bm, fov, 32, 2); mk(f"retablo_ovalo_pintado_{'izq' if s < 0 else 'der'}", bm, PAINT("ovalo_" + tex, tex), G, recalc=False)

# ------------------------------------------------------------------ altar mayor exento (foto general del presbiterio)
G = "INT_Altar_Mayor"
bm = bmesh.new(); B(bm, (0, 7.35, PZ + 0.09), (2.5, 1.5, 0.18)); B(bm, (0, 6.45, PZ + 0.045), (2.5, 0.3, 0.09)); mk("tarima_altar", bm, WOOD, G, uv=0.8)
bm = bmesh.new(); B(bm, (0, 7.35, PZ + 0.18 + 0.45), (1.7, 0.78, 0.9)); mk("altar_mayor_frontal", bm, JASPER, G, uv=0.6)
bm = bmesh.new(); B(bm, (0, 7.35, PZ + 1.115), (2.0, 0.92, 0.03)); B(bm, (0, 6.885, PZ + 0.92), (2.0, 0.015, 0.4))
for s in (-1, 1): B(bm, (s * 1.0, 7.35, PZ + 0.92), (0.015, 0.92, 0.4))
mk("altar_mayor_mantel", bm, LINEN, G)
bm = bmesh.new(); C(bm, (0, 7.5, PZ + 1.2), 0.05, 0.06, seg=12); B(bm, (0, 7.5, PZ + 1.45), (0.025, 0.025, 0.5)); B(bm, (0, 7.5, PZ + 1.58), (0.22, 0.025, 0.025))
mk("altar_mayor_cruz", bm, BRASS, G)

# ------------------------------------------------------------------ candeleros (malla compartida)
def candlestick(name, wax, group):
    bm = bmesh.new()
    LATHE(bm, [(0.0, 0), (0.08, 0), (0.08, 0.02), (0.05, 0.05), (0.025, 0.09), (0.04, 0.12), (0.02, 0.16), (0.02, 0.26),
               (0.035, 0.29), (0.018, 0.33), (0.018, 0.38), (0.045, 0.40), (0.045, 0.42), (0.0, 0.42)], (0, 0, 0), seg=12)
    o = mk(name, bm, BRASS, group)
    bm = bmesh.new(); C(bm, (0, 0, 0.42 + 0.17), 0.02, 0.34, seg=10); o2 = mk(name + "_vela", bm, wax, group); o2.parent = o
    bm = bmesh.new(); C(bm, (0, 0, 0.79), 0.012, 0.04, seg=6, r2=0.001); o3 = mk(name + "_llama", bm, FLAME, group); o3.parent = o
    return o
cw = candlestick("candelero_blanco", WAX_W, "INT_Altar_Mayor")
cw.location = (-0.75, 7.55, PZ + 1.13)
inst(cw, "candelero_altar_mayor_2", (0.75, 7.55, PZ + 1.13))
def place_candles(src, prefix, pts, group):
    for i, p in enumerate(pts):
        o = inst(src, f"{prefix}_{i}", p, group=group)
        for ch in src.children:
            c2 = bpy.data.objects.new(ch.name.replace(src.name, o.name), ch.data); SC.collection.objects.link(c2); c2.parent = o
for ch in cw.children: pass

# ------------------------------------------------------------------ altar del Ecce Homo (pared este, hornacina con venera)
G = "INT_Altar_Ecce_Homo"
bm = bmesh.new(); B(bm, (XW - 0.42, 6.6, PZ + 0.44), (0.84, 2.3, 0.88))
for y in (5.8, 6.6, 7.4): B(bm, (XW - 0.85, y, PZ + 0.44), (0.02, 0.6, 0.6))
mk("ecce_mesa_altar", bm, WOOD, G, uv=0.8)
bm = bmesh.new(); B(bm, (XW - 0.42, 6.6, PZ + 0.895), (0.9, 2.36, 0.03)); B(bm, (XW - 0.875, 6.6, PZ + 0.78), (0.015, 2.36, 0.22)); mk("ecce_mesa_tela", bm, CLOTH_G, G)
bm = bmesh.new(); B(bm, (XW - 0.3, 6.6, PZ + 1.0), (0.62, 2.0, 0.18)); B(bm, (XW - 0.3, 6.6, PZ + 1.13), (0.56, 1.9, 0.08)); mk("ecce_peana_marmol", bm, MBLACK, G, uv=0.5)
bm = bmesh.new(); LATHE(bm, [(0, 0), (0.17, 0), (0.17, 0.07), (0.14, 0.1), (0.125, 1.38), (0.145, 1.41), (0.145, 1.45), (0, 1.45)], (XW - 0.34, 5.95, PZ + 1.17), seg=20)
mk("ecce_columna_marmol", bm, MBLACK, G, uv=0.4)
cr = candlestick("candelero_rojo", WAX_R, G); cr.location = (XW - 0.75, 5.75, PZ + 0.91)
cr.scale = (1.5, 1.5, 1.6)
for i in range(1, 7):
    o = inst(cr, f"candelero_ecce_{i}", (XW - 0.75, 5.75 + i * 0.28, PZ + 0.91)); o.scale = (1.5, 1.5, 1.6)

# ------------------------------------------------------------------ altar de la hornacina oeste (fraile con Niño)
G = "INT_Altar_Hornacina_Oeste"
bm = bmesh.new(); B(bm, (-XW + 0.33, 6.9, PZ + 0.44), (0.66, 1.7, 0.88)); mk("oeste_mesa_frontal", bm, JASPER, G, uv=0.6)
bm = bmesh.new(); B(bm, (-XW + 0.33, 6.9, PZ + 0.895), (0.72, 1.76, 0.03)); B(bm, (-XW + 0.68, 6.9, PZ + 0.78), (0.015, 1.76, 0.22)); mk("oeste_mesa_tela", bm, CLOTH_G, G)
bm = bmesh.new(); B(bm, (-XW - 0.12, 6.9, PZ + 1.2), (0.34, 0.6, 0.22)); S(bm, (-XW - 0.1, 6.9, PZ + 1.3), 0.32, s=(0.5, 1, 0.4), seg=16)
for s in (-1, 1): T(bm, (-XW - 0.02, 6.9 + s * 0.27, PZ + 1.25), 0.07, 0.02, rx=pi / 2, rz=pi / 2)
mk("oeste_peana_rococo", bm, GOLD, G)
for i in range(6):
    o = inst(cw, f"candelero_oeste_{i}", (-XW + 0.55, 6.25 + i * 0.26, PZ + 0.91), group=G)

# ------------------------------------------------------------------ pinturas, lápidas, cruces, apliques
G = "INT_Pinturas_Lapidas"
bm = bmesh.new(); B(bm, (-XW + 0.03, -5.9, 2.4), (0.04, 1.06, 1.96)); mk("cuadro_divina_misericordia_marco", bm, GOLD, "INT_Muros_Oeste")
bm = bmesh.new()
lay = bm.loops.layers.uv.verify()
v = [bm.verts.new((-XW + 0.055, -5.9 + dy, 2.4 + dz)) for dy, dz in ((-0.5, -0.93), (0.5, -0.93), (0.5, 0.93), (-0.5, 0.93))]
f = bm.faces.new(v)
for l, uv in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))): l[lay].uv = uv
mk("cuadro_divina_misericordia_lienzo", bm, PAINT("lienzo_divina_misericordia", "divina_misericordia"), "INT_Muros_Oeste", recalc=False)
for (x, y, z, w, h) in ((XW - 0.02, 0.85, 1.95, 0.02, 0.55), (XW - 0.02, 3.05, 1.95, 0.02, 0.45), (-XW + 0.02, 1.4, 1.9, 0.02, 0.55)):
    bm = bmesh.new(); B(bm, (x, y, z), (0.03, w * 0 + h, 0.85)); mk(f"lapida_{y:+.2f}", bm, MARBLE_W, "INT_Muros_Este" if x > 0 else "INT_Muros_Oeste")
def cross(bm, x, y, z, s=1.0):
    for (a, b) in ((0.05, 0.34), (0.34, 0.05)):
        B(bm, (x, y, z), (0.03, a * s, b * s))
    for dy, dz in ((0.17, 0), (-0.17, 0), (0, 0.17), (0, -0.17)):
        B(bm, (x, y + dy * s, z + dz * s), (0.03, 0.1 * s if dz else 0.05 * s, 0.05 * s if dz else 0.1 * s))
bm = bmesh.new()
for y in (0.4, 1.2, 2.0, 2.8): cross(bm, -XW + 0.02, y, 3.45)
for y in (-4.8, -7.0): cross(bm, -XW + 0.02, y, 2.9)
mk("cruces_hierro_oeste", bm, IRON, "INT_Muros_Oeste")
bm = bmesh.new()
for y in (0.0, 0.7, 1.5, 2.6): cross(bm, XW - 0.02, y, 3.45)
mk("cruces_hierro_este", bm, IRON, "INT_Muros_Este")
G = "INT_Iluminacion"
for side, pts in (("oeste", ((-XW, -4.4, 1), (-XW, 0.0, 1))), ("este", ((XW, -4.4, -1), (XW, -0.8, -1)))):
    bm = bmesh.new(); bb = bmesh.new()
    for (x, y, s) in pts:
        B(bm, (x + s * 0.02, y, 2.85), (0.04, 0.1, 0.22)); B(bm, (x + s * 0.16, y, 2.75), (0.3, 0.02, 0.02))
        for dy in (-0.07, 0.07):
            B(bm, (x + s * 0.28, y + dy, 2.8), (0.02, 0.02, 0.12)); C(bb, (x + s * 0.28, y + dy, 2.9), 0.03, 0.08, seg=8)
    mk("apliques_hierro_" + side, bm, IRON, G); mk("apliques_bombillas_" + side, bb, BULB, G)

# ------------------------------------------------------------------ IMAGINERÍA — marcadores provisionales
# Sustituibles por modelos fieles (fotogrametría o escultura digital). Sin rostros: cabeza lisa.
def robed(bm, x, y, z, h, w=1.0):
    """Silueta vestida provisional: túnica, hombros, brazos y cabeza lisa. h = altura total."""
    s = h / 1.7
    LATHE(bm, [(0.0, 0), (0.2 * w * s, 0), (0.19 * w * s, 0.25 * s), (0.15 * w * s, 0.8 * s), (0.17 * w * s, 1.2 * s), (0.18 * w * s, 1.38 * s), (0.08 * s, 1.46 * s), (0.0, 1.46 * s)], (x, y, z), seg=14)
    S(bm, (x, y, z + 1.57 * s), 0.1 * s, s=(0.85, 0.9, 1.1), seg=12)
    for k in (-1, 1):
        capsule(bm, (x + k * 0.16 * s, y, z + 1.34 * s), (x + k * 0.12 * s, y - 0.12 * s, z + 1.05 * s), 0.045 * s)

def capsule(bm, a, b, r):
    a, b = Vector(a), Vector(b); d = b - a; L = d.length; mid = (a + b) / 2
    q = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=r, radius2=r * 0.85, depth=L, matrix=Matrix.Translation(mid) @ q)
    S(bm, a, r, seg=12); S(bm, b, r * 0.85, seg=12)

G = "IMG_Santisimo_Ecce_Homo"; EX = XW - 0.34; EZ = PZ + 1.17
bm = bmesh.new()
capsule(bm, (EX + 0.06, 7.28, EZ + 0.05), (EX + 0.05, 7.12, EZ + 0.52), 0.07)    # pierna adelantada (flexionada)
capsule(bm, (EX + 0.05, 7.12, EZ + 0.52), (EX + 0.05, 7.05, EZ + 1.0), 0.09)
capsule(bm, (EX - 0.1, 7.55, EZ + 0.05), (EX - 0.08, 7.3, EZ + 0.55), 0.07)   # pierna retrasada
capsule(bm, (EX - 0.08, 7.3, EZ + 0.55), (EX - 0.06, 7.05, EZ + 1.0), 0.09)
capsule(bm, (EX - 0.02, 7.05, EZ + 1.02), (EX - 0.02, 6.32, EZ + 1.4), 0.16)   # torso casi horizontal
capsule(bm, (EX - 0.02, 6.32, EZ + 1.4), (EX - 0.02, 6.18, EZ + 1.52), 0.075)  # cuello
for s in (-1, 1):                                                              # brazos cruzados sobre el capitel
    capsule(bm, (EX + s * 0.18, 6.4, EZ + 1.38), (EX + s * 0.14, 6.05, EZ + 1.5), 0.055)
    capsule(bm, (EX + s * 0.14, 6.05, EZ + 1.5), (EX - s * 0.12, 5.85, EZ + 1.5), 0.045)
S(bm, (EX - 0.02, 6.1, EZ + 1.64), 0.11, s=(0.85, 0.95, 1.1))                 # cabeza (sin rasgos)
mk("ecce_homo_PROVISIONAL_cuerpo", bm, SKIN, G)
bm = bmesh.new(); S(bm, (EX - 0.02, 6.14, EZ + 1.67), 0.118, s=(0.9, 1.0, 1.08)); S(bm, (EX - 0.02, 6.04, EZ + 1.52), 0.075, s=(0.8, 0.7, 1.0))
for s in (-1, 1): capsule(bm, (EX + s * 0.09, 6.18, EZ + 1.64), (EX + s * 0.1, 6.22, EZ + 1.4), 0.032)
mk("ecce_homo_PROVISIONAL_cabello_barba", bm, HAIR, G)
bm = bmesh.new(); C(bm, (EX - 0.02, 7.1, EZ + 0.85), 0.21, 0.45, seg=20, r2=0.18, rx=0.2); C(bm, (EX - 0.04, 7.2, EZ + 0.5), 0.17, 0.42, seg=16, r2=0.21, rx=0.3)
mk("ecce_homo_pano_pureza", bm, PANO, G)
bm = bmesh.new(); T(bm, (EX - 0.04, 7.27, EZ + 0.3), 0.21, 0.022, rx=0.3); mk("ecce_homo_fleco_dorado", bm, GOLD, G)
bm = bmesh.new()
for k, a0 in enumerate((-0.5, 0, 0.5)):  # potencias: tres haces de rayos
    cx, cz = EX - 0.02 + 0.14 * math.sin(a0), EZ + 1.76 + 0.1 * math.cos(a0)
    S(bm, (cx, 6.12, cz), 0.035, s=(1, 0.4, 1), seg=10)
    for r in range(-3, 4):
        a = a0 + r * 0.12; L = 0.16 if r % 2 == 0 else 0.11
        C(bm, (cx + L / 2 * math.sin(a), 6.12, cz + 0.03 + L / 2 * math.cos(a)), 0.008, L, seg=4, r2=0.002, ry=a)
mk("ecce_homo_potencias", bm, GOLD, G)
bm = bmesh.new(); T(bm, (EX + 0.02, 5.9, EZ + 1.47), 0.065, 0.018, rx=pi / 2, rz=pi / 2); C(bm, (EX + 0.16, 5.84, EZ + 1.0), 0.013, 0.95); C(bm, (EX + 0.16, 5.84, EZ + 0.48), 0.035, 0.14, seg=8, r2=0.012)
mk("ecce_homo_cordon", bm, CORD, G)

def dolorosa(group, manto, saya, cx, cy, cz, yaw):
    rot = Matrix.Translation((cx, cy, cz)) @ Matrix.Rotation(yaw, 4, 'Z')
    def place(o):
        o.data.transform(rot); return o
    bm = bmesh.new(); C(bm, (0, 0, 0.6), 0.36, 1.2, seg=24, r2=0.15); place(mk(group + "_saya", bm, saya, group))
    bm = bmesh.new()
    def fm(u, v):
        a = (-0.78 + 1.56 * u) * pi; z = 1.74 * v; r = 0.6 - 0.46 * v ** 0.8
        return (-r * math.sin(a), r * math.cos(a) + 0.03, z, u, v)
    SURF(bm, fm, 24, 8); o = place(mk(group + "_manto", bm, manto, group, recalc=False))
    md = o.modifiers.new("grosor", 'SOLIDIFY'); md.thickness = 0.03
    bm = bmesh.new()
    for s in (-1, 1):
        a = s * 0.78 * pi
        for k in range(10):
            v = k / 9; z = 1.74 * v; r = 0.6 - 0.46 * v ** 0.8
            B(bm, (-r * math.sin(a), r * math.cos(a) + 0.03, z + 0.08), (0.08, 0.03, 0.19), rz=-a)
    place(mk(group + "_galon_bordado", bm, GOLD, group))
    bm = bmesh.new(); T(bm, (0, 0, 1.22), 0.15, 0.03, s=(1, 0.85, 1)); place(mk(group + "_fajin", bm, GOLD, group))
    return rot

G = "IMG_Dolorosa_Clemencia"; DX, DY, DZ, DYAW = 3.25, 8.2, PZ + 0.86, -0.45
bm = bmesh.new(); S(bm, (DX, DY, PZ + 0.43), 0.42, s=(1, 0.85, 1.05), seg=20); B(bm, (DX, DY, PZ + 0.84), (0.7, 0.6, 0.06)); B(bm, (DX, DY, PZ + 0.1), (0.62, 0.52, 0.2))
mk("dolorosa_peana_jaspeada", bm, JASPER, G, uv=0.5)
rot = dolorosa("IMG_Dolorosa_vestimenta_roja", VEL_RED, SATIN, DX, DY, DZ, DYAW)
dolorosa("IMG_Dolorosa_vestimenta_negra", VEL_BLK, VEL_BLK, DX, DY, DZ, DYAW)
for o in GROUPS["IMG_Dolorosa_vestimenta_negra"].children: o.hide_render = True; o.hide_viewport = True
bm = bmesh.new()
C(bm, (0, 0, 1.36), 0.14, 0.3, seg=16, r2=0.1)                   # pecho
for s in (-1, 1): S(bm, (s * 0.1, -0.13, 1.42), 0.045, s=(0.7, 0.5, 1.3), seg=10)   # manos al pecho
S(bm, (0, 0, 1.6), 0.095, s=(0.85, 0.95, 1.12))                  # cabeza (sin rasgos)
o = mk("dolorosa_PROVISIONAL_encarnadura", bm, SKIN, G); o.data.transform(rot)
bm = bmesh.new(); S(bm, (0, 0.02, 1.61), 0.12, s=(1, 1, 1.15), seg=16); C(bm, (0, 0.01, 1.42), 0.12, 0.28, seg=16, r2=0.17)
T(bm, (0, -0.02, 1.61), 0.11, 0.03, s=(1, 0.6, 1.3), rx=pi / 2)
o = mk("dolorosa_rostrillo_toca_encaje", bm, LACE, G); o.data.transform(rot)
bm = bmesh.new()
for i in range(38):                                               # corona de ráfaga
    a = pi * (-0.1 + 1.2 * i / 37); L = 0.2 if i % 2 else 0.13
    C(bm, ((0.15 + L / 2) * math.cos(a), 0.06, 1.63 + (0.15 + L / 2) * math.sin(a)), 0.009, L, seg=4, r2=0.002, ry=pi / 2 - a)
for i in range(11):
    a = pi * (-0.05 + 1.1 * i / 10); S(bm, (0.38 * math.cos(a), 0.06, 1.63 + 0.38 * math.sin(a)), 0.022, seg=6)
T(bm, (0, 0.06, 1.63), 0.14, 0.02, arc=pi * 1.2, a0=-0.1 * pi, rx=pi / 2)
B(bm, (0, 0.06, 2.06), (0.02, 0.01, 0.1)); B(bm, (0, 0.06, 2.07), (0.07, 0.01, 0.02))
B(bm, (0.07, -0.12, 1.47), (0.012, 0.012, 0.2), ry=-0.6)        # puñal
o = mk("dolorosa_corona_rafaga_y_punal", bm, SILVER, G); o.data.transform(rot)

G = "IMG_Hornacina_fraile_con_Nino"; FX, FY, FZ = -XW - 0.1, 6.9, PZ + 1.45
bm = bmesh.new(); robed(bm, FX, FY, FZ, 1.05)
mk("fraile_PROVISIONAL_habito", bm, HABIT, G)
bm = bmesh.new(); S(bm, (FX + 0.1, FY - 0.12, FZ + 0.78), 0.05, seg=10); C(bm, (FX + 0.1, FY - 0.12, FZ + 0.68), 0.04, 0.14, seg=8)
mk("fraile_PROVISIONAL_Nino", bm, SKIN, G)

G = "IMG_Retablo_Virgen_titular"
clouds("retablo_virgen_peana_nubes_querubines", [(R.uniform(-0.3, 0.3), YF + 0.1, ZC + 1.05 + R.uniform(-0.12, 0.12), R.uniform(0.12, 0.18)) for _ in range(10)], G, mat=CLOUD)
bm = bmesh.new(); robed(bm, 0, YF + 0.12, ZC + 1.15, 1.05)
for s in (-1, 1): capsule(bm, (s * 0.09, YF + 0.06, ZC + 1.95), (s * 0.3, YF - 0.02, ZC + 2.08), 0.028)
mk("retablo_virgen_titular_PROVISIONAL", bm, PLACE, G)
bm = bmesh.new(); robed(bm, 0, YF - 0.05, ZC + 0.22, 0.42)
mk("retablo_virgen_manifestador_PROVISIONAL", bm, PLACE, G)
G = "IMG_Retablo_laterales"
for s in (-1, 1):
    for z in (0.58, 1.68):
        bm = bmesh.new(); robed(bm, s * 1.41, YF + 0.18, ZC + z + 0.04, 0.72)
        mk(f"retablo_imagen_lateral_PROVISIONAL_{s:+d}_{z}", bm, PLACE, G)
for k, (x, z) in enumerate(((-0.7, 0.9), (0.7, 0.9), (0.0, 0.55), (-1.3, 0.55), (1.3, 0.55))):
    bm = bmesh.new(); robed(bm, x, YF - 0.25, ZA + z - 0.3, 0.85, w=1.15)
    mk(f"atico_coronacion_figura_PROVISIONAL_{k}", bm, PLACE, G)
for s in (-1, 1):
    bm = bmesh.new(); robed(bm, s * 2.15, YF + 0.1, ZC + 3.27, 0.75, w=0.8)
    mk(f"atico_angel_PROVISIONAL_{s:+d}", bm, PLACE, G)
G = "IMG_Obispo_aleta"
bm = bmesh.new(); robed(bm, 2.42, 8.72, PZ + 0.8, 0.48); C(bm, (2.42, 8.72, PZ + 1.31), 0.03, 0.08, seg=6, r2=0.005)
mk("obispo_PROVISIONAL", bm, PLACE, G)

# ------------------------------------------------------------------ guardar
for o in list(SC.objects):
    if o.type == 'MESH':
        for md in list(o.modifiers):
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier=md.name)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=OUT)
print("BUILD_OK", sum(1 for o in SC.objects if o.type == 'MESH'), "mallas",
      sum(len(o.data.polygons) for o in SC.objects if o.type == 'MESH'), "caras")
