"""Trono de Nuestra Señora de la Clemencia: geometría. Metros. Blender: X derecha del espectador, -Y frente, Z arriba.
Origen: centro de la planta, en la cara inferior de los varales (línea de hombro). QL: 0 maestro, 1 LOD0, 2 LOD1, 3 LOD2."""
import bpy, json, math, os, numpy as np, cv2
from mathutils import Matrix, Vector
A = np.array; AQUI = os.path.dirname(os.path.abspath(__file__)); TEX = os.path.join(AQUI, "..", "texturas"); QL = 0
W, L, HB = 2.20, 3.20, .205          # frente, largo, canto de los varales
ZC = HB + .008; ZB = ZC + .465; ZM = ZB - .030   # base de la canastilla, borde y tablero
def q4(*v): return v[QL]
INFO = json.load(open(os.path.join(TEX, "orfebreria.json"))) if os.path.exists(os.path.join(TEX, "orfebreria.json")) else {}
_alt = {}
def altura(k):
    if k not in _alt: _alt[k] = np.load(f"/tmp/relieves/{k}.npy")
    return _alt[k]

# ---------------------------------------------------------------- materiales
def tex(path, nc):
    im = bpy.data.images.load(path, check_existing=True)
    if nc: im.colorspace_settings.name = "Non-Color"
    return im
def material(n, color=(1, 1, 1), rough=.5, metal=0., maps=None, clip=False, vcol=False, emit=None, trans=0., alpha=1., ior=1.45, coat=0., sss=0., esc=None, nk=1.):
    m = bpy.data.materials.new(n); m.use_nodes = True; t = m.node_tree; b = t.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["IOR"].default_value = ior; b.inputs["Alpha"].default_value = alpha; b.inputs["Transmission Weight"].default_value = trans; b.inputs["Coat Weight"].default_value = coat
    m.diffuse_color = (*color, 1); m.use_backface_culling = False
    if maps:
        c, nr, orm = maps; T = {}
        for k, f, nc in (("c", c, 0), ("n", nr, 1), ("o", orm, 1)):
            if f: T[k] = t.nodes.new("ShaderNodeTexImage"); T[k].image = tex(os.path.join(TEX, f), nc)
        if "c" in T: t.links.new(T["c"].outputs["Color"], b.inputs["Base Color"])
        if clip: r = t.nodes.new("ShaderNodeMath"); r.operation = "ROUND"; t.links.new(T["c"].outputs["Alpha"], r.inputs[0]); t.links.new(r.outputs[0], b.inputs["Alpha"])
        if "n" in T: nm = t.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = nk; t.links.new(T["n"].outputs["Color"], nm.inputs["Color"]); t.links.new(nm.outputs["Normal"], b.inputs["Normal"])
        if "o" in T:
            sp = t.nodes.new("ShaderNodeSeparateColor"); t.links.new(T["o"].outputs["Color"], sp.inputs[0]); t.links.new(sp.outputs[1], b.inputs["Roughness"]); t.links.new(sp.outputs[2], b.inputs["Metallic"])
            g = bpy.data.node_groups.get("glTF Material Output") or bpy.data.node_groups.new("glTF Material Output", "ShaderNodeTree")
            if not g.interface.items_tree: g.interface.new_socket("Occlusion", in_out="INPUT", socket_type="NodeSocketFloat")
            gn = t.nodes.new("ShaderNodeGroup"); gn.node_tree = g; t.links.new(sp.outputs[0], gn.inputs[0])
    if vcol: a = t.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"; t.links.new(a.outputs[0], b.inputs["Base Color"])
    if emit: b.inputs["Emission Color"].default_value = (*emit[0], 1); b.inputs["Emission Strength"].default_value = emit[1]
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (.012, .006, .003)
    return m
def materiales():
    return dict(orf=material("Orfebreria_Repujada", metal=1, rough=.25, maps=("orfebreria_col.png", "orfebreria_nrm.jpg", "orfebreria_orm.jpg"), clip=True), plata=material("Plata_Lisa", (.80, .79, .77), .2, 1., maps=("plata_col.jpg", "plata_nrm.jpg", "plata_orm.jpg"), nk=.5),
        cera=material("Cera", (.86, .78, .62), .42, vcol=True, sss=.25), llama=material("Llama", (1, .55, .18), .5, emit=((1, .50, .16), 14)), llama_g=material("Llama_Guardabrisa", (1, .55, .18), .5, emit=((1, .50, .16), 14)), vidrio=material("Vidrio_Grabado", (.95, .97, 1), .10, 0, alpha=.30, ior=1.45),
        negro=material("Forro_Negro", (.012, .011, .012), .78), interior=material("Interior_Oscuro", (.010, .010, .011), .9), madera=material("Madera_Peana", (.30, .17, .075), .45, maps=("madera_col.jpg", None, None)), flor=material("Exorno_Floral", (1, 1, 1), .55, vcol=True))

# ---------------------------------------------------------------- mallas
class MB:
    def __init__(s, n): s.n, s.v, s.f, s.uv, s.c, s.m, s.mats, s.k, s.N = n, [], [], [], [], [], [], 0, []
    def add(s, v, f, mat, uv=None, col=(1, 1, 1), xf=None, nor=None):
        v = np.asarray(v, float).reshape(-1, 3); f = np.asarray(f, int)
        if xf is not None: M = A(xf); v = v @ M[:3, :3].T + M[:3, 3]; nor = None if nor is None else nor @ M[:3, :3].T
        if mat not in s.mats: s.mats.append(mat)
        s.v.append(v); s.uv.append(np.zeros((len(v), 2)) if uv is None else np.asarray(uv, float).reshape(-1, 2)); s.c.append(np.broadcast_to(np.asarray(col, float), (len(v), 3))); s.N.append(np.full((len(v), 3), np.nan) if nor is None else nor); s.f.append((f + s.k, s.mats.index(mat))); s.k += len(v)
    def grid(s, P, mat, uv=None, col=(1, 1, 1), cu=False, cv=False, xf=None, uvs=1., flip=False):
        n, m = P.shape[:2]; i = np.arange(n * m).reshape(n, m); a = np.vstack([i, i[:1]]) if cu else i; a = np.hstack([a, a[:, :1]]) if cv else a; F = np.stack([a[:-1, :-1], a[1:, :-1], a[1:, 1:], a[:-1, 1:]], -1).reshape(-1, 4); F = F[:, ::-1] if flip else F
        if uv is None: d1 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, 0], axis=0), axis=1))]; d2 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[n // 2], axis=0), axis=1))]; uv = np.stack(np.broadcast_arrays(d1[:, None] * uvs * 4, d2[None] * uvs * 4), -1)
        if np.ndim(col) == 3: col = np.asarray(col).reshape(-1, 3)
        s.add(P.reshape(-1, 3), F, mat, uv, col, xf)
    def build(s, col, suave=50):
        me = bpy.data.meshes.new(s.n); V = np.vstack(s.v); F = [tuple(dict.fromkeys(x)) for f, _ in s.f for x in f.tolist()]; me.from_pydata(V.tolist(), [], F); mi = np.concatenate([np.full(len(f), k) for f, k in s.f]); [me.materials.append(m) for m in s.mats]; me.polygons.foreach_set("material_index", mi.astype(np.int32)); li = np.empty(len(me.loops), np.int32); me.loops.foreach_get("vertex_index", li); me.uv_layers.new(name="UVMap").data.foreach_set("uv", np.vstack(s.uv)[li].astype(np.float32).ravel()); ca = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT"); ca.data.foreach_set("color", np.hstack([np.vstack(s.c), np.ones((len(V), 1))]).astype(np.float32).ravel()); me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool)); me.update()
        N = np.vstack(s.N); me.set_sharp_from_angle(angle=math.radians(suave))
        if np.isfinite(N).any():
            vn = np.empty(len(V) * 3, np.float32); me.vertices.foreach_get("normal", vn); vn = vn.reshape(-1, 3); ok = np.isfinite(N[:, 0]); vn[ok] = N[ok]; me.normals_split_custom_set_from_vertices(vn.tolist())
        o = bpy.data.objects.new(s.n, me); col.objects.link(o); return o
def torno(mb, prof, mat, xf=None, seg=24, uvs=1., fn=None, col=(1, 1, 1)):
    p = A(prof, float); th = np.linspace(0, 2 * np.pi, seg, endpoint=False); r = np.broadcast_to(p[:, :1], (len(p), seg)).copy()
    if fn: r = r * fn(th[None], p[:, 1:2])
    mb.grid(np.stack([r * np.cos(th), r * np.sin(th), np.broadcast_to(p[:, 1:2], r.shape)], -1), mat, cv=True, xf=xf, uvs=uvs, flip=True, col=col)
def cr3(P, n):
    P = A(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(Q) - 2): t = np.linspace(0, 1, 12, endpoint=False)[:, None]; a, b, c, d = Q[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (-a + 3 * b - 3 * c + d) * t ** 3))
    o = np.vstack(o + [P[-1:]]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(o, axis=0), axis=1))]; u = np.linspace(0, s[-1], n); return np.stack([np.interp(u, s, o[:, k]) for k in range(3)], 1)
def tubo(mb, P, r, mat, seg=8, xf=None, col=(1, 1, 1), ancho=1., up=(0, 0, 1)):
    P = A(P, float); n = len(P); r = np.broadcast_to(r, n); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; u = A(up, float); U = np.empty_like(P); u = u - T[0] * (u @ T[0]); u = u if np.linalg.norm(u) > 1e-3 else A([1., 0, 0]) - T[0] * T[0][0]
    for i in range(n): u = u - T[i] * (u @ T[i]); u /= np.linalg.norm(u); U[i] = u
    V = np.cross(T, U); th = np.linspace(0, 2 * np.pi, seg, endpoint=False); mb.grid(P[:, None] + r[:, None, None] * (U[:, None] * np.cos(th)[None, :, None] + ancho * V[:, None] * np.sin(th)[None, :, None]), mat, cv=True, xf=xf, col=col)
def esf(mb, c, r, mat, nu=12, nv=7, s=(1, 1, 1), xf=None, fn=None, col=(1, 1, 1)):
    ph = np.linspace(.001, np.pi - .001, nv); th = np.linspace(0, 2 * np.pi, nu, endpoint=False); R = r * (fn(th[None], ph[:, None]) if fn else 1.) * np.ones((nv, nu)); mb.grid(np.stack([c[0] + s[0] * R * np.sin(ph)[:, None] * np.cos(th), c[1] + s[1] * R * np.sin(ph)[:, None] * np.sin(th), c[2] + s[2] * R * np.cos(ph)[:, None]], -1), mat, cv=True, xf=xf, col=col, flip=True)
def caja(mb, x0, x1, y0, y1, z0, z1, mat, bis=.004, uvs=1., xf=None):
    P = []; 
    for z, d in ((z0, bis), (z0 + bis, 0), (z1 - bis, 0), (z1, bis)): P.append([(x0 + d, y0 + d, z), (x1 - d, y0 + d, z), (x1 - d, y1 - d, z), (x0 + d, y1 - d, z)])
    P = A(P, float); V, F, UV = [], [], []; k = 0
    for i in range(3):
        for j in range(4): a, b, c, d = P[i, j], P[i, (j + 1) % 4], P[i + 1, (j + 1) % 4], P[i + 1, j]; l = np.linalg.norm(b - a); h = np.linalg.norm(d - a); V += [a, b, c, d]; UV += [(0, a[2] * 2 * uvs), (l * 2 * uvs, a[2] * 2 * uvs), (l * 2 * uvs, c[2] * 2 * uvs), (0, c[2] * 2 * uvs)]; F.append((k, k + 1, k + 2, k + 3)); k += 4
    for i, o in ((0, (3, 2, 1, 0)), (3, (0, 1, 2, 3))): V += [P[i, j] for j in o]; UV += [(P[i, j][0] * 2 * uvs, P[i, j][1] * 2 * uvs) for j in o]; F.append((k, k + 1, k + 2, k + 3)); k += 4
    mb.add(V, F, mat, UV, xf=xf)

def relieve(mb, k, paso, fn, mat, x=None, z=None, esp=False, plano=1., ref=None):
    """Malla desplazada de una pieza en relieve. fn(x_mm, z_mm) -> punto base y normal (m)."""
    I = INFO[k]; px, py, PW, PH = I["px"]; x0, x1, z0, z1 = I["mm"]; b = altura(k); a, c = x or (x0, x1); d, e = z or (z0, z1); nx, nz = max(1, int(round((c - a) / paso))), max(1, int(round((e - d) / paso))); X = np.linspace(a, c, nx + 1); Z = np.linspace(e, d, nz + 1)
    al = (b > -900).astype(np.float32); h = np.where(al > 0, b, 0); sg = max(.8, paso * 5 * .42); den = cv2.GaussianBlur(al, (0, 0), sg) + 1e-4; hs = cv2.GaussianBlur(h, (0, 0), sg) / den; U = np.clip((X - x0) * 5, 0, PW - 1.01); Vv = np.clip((z1 - Z) * 5, 0, PH - 1.01); mx, my = np.meshgrid(U.astype(np.float32), Vv.astype(np.float32)); H = cv2.remap(hs, mx, my, cv2.INTER_LINEAR) * plano; dl = max(3, int(paso * 5 / 2) * 2 + 1); so = cv2.dilate((al * 255).astype(np.uint8), np.ones((dl, 1), np.uint8)); so = cv2.dilate(so, np.ones((1, dl), np.uint8)).astype(np.float32) / 255; mc = cv2.remap(so, ((mx[:-1, :-1] + mx[1:, 1:]) / 2), ((my[:-1, :-1] + my[1:, 1:]) / 2), cv2.INTER_NEAREST) > .5
    XX, ZZ = np.meshgrid(X, Z); B, N = fn(-XX if esp else XX, ZZ); P = B + N * (H[..., None] / 1000); S = 8192.; uv = np.stack([(px + mx + .5) / S, 1 - (py + my + .5) / S], -1); i = np.arange(P.shape[0] * P.shape[1]).reshape(P.shape[:2]); F = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1)[mc]
    g_ = np.cross(B[-1, 0] - B[0, 0], B[0, -1] - B[0, 0]) if not np.allclose(np.cross(B[-1, 0] - B[0, 0], B[0, -1] - B[0, 0]), 0) else np.cross(B[-1, 0] - B[0, 0], B[0, 1] - B[0, 0])
    if g_ @ N[0, 0] < 0: F = F[:, ::-1]
    us = np.unique(F); rm = np.full(i.size, -1); rm[us] = np.arange(len(us)); mb.add(P.reshape(-1, 3)[us], rm[F], mat, uv.reshape(-1, 2)[us], nor=N.reshape(-1, 3)[us])

def coll(n, padre=None): c = bpy.data.collections.new(n); (padre or bpy.context.scene.collection).children.link(c); return c
def copia(o, n, M, c): k = bpy.data.objects.new(n, o.data); k.matrix_world = M; c.objects.link(k); return k
Rz = lambda g: Matrix.Rotation(math.radians(g), 4, "Z"); Tr = lambda *v: Matrix.Translation(v); ident = Matrix.Identity(4)

# ---------------------------------------------------------------- canastilla
def plano(y, off=0.):  # cara frontal: normal -Y
    return lambda x, z: (np.stack([x / 1000, np.full_like(x, y - off), z / 1000 + ZC], -1), np.broadcast_to(A([0, -1., 0]), (*x.shape, 3)))
def perfil(z): z = z / 1000; return .020 * np.exp(-(np.clip(z, 0, 1) / .05) ** 2) + .020 * np.sin(np.pi * np.clip((z - .02) / .42, 0, 1)) + .014 * np.clip((z - .45) / .25, 0, 1)
def fesquina(x, z):
    r = .11; x = x / 1000; a = r * np.pi / 4; s = np.sign(x); ax = np.abs(x); th = np.where(ax < a, ax / r, np.pi / 4); ex = np.clip(ax - a, 0, None); o = perfil(z) + .010
    # arista en (W/2, -L/2); x>0 hacia el costado, x<0 hacia el frente
    ang = -np.pi / 4 + s * th; n = np.stack([np.cos(ang), np.sin(ang), 0 * ang], -1); c = A([W / 2 - r, -L / 2 + r, 0]); t = np.where((s > 0)[..., None], A([0, 1., 0]), A([-1., 0, 0])); P = c + n * (r + o)[..., None] + t * ex[..., None]; P[..., 2] = z / 1000 + ZC; return P, n
def corona(mb, M, xf, a=.082, b=.050, h=.030, n=11):
    """Corona de marquesado sobre los escudos: aro con perlas y once puntas con bola."""
    k = q4(60, 28, 14, 8); th = np.radians(np.linspace(188, 352, k)); f = lambda e, z: np.stack([(a + e) * np.cos(th), (b + e) * np.sin(th), np.full(k, z)], 1); sec = [(0, 0), (.007, .001), (.008, .006), (.004, .008), (.005, .020), (.009, .023), (.008, h - .001), (0, h), (-.004, h * .5)]
    mb.grid(np.stack([f(e, z) for e, z in sec], 0), M["plata"], cu=True, xf=xf)
    if QL < 3:
        for t in np.radians(np.linspace(192, 348, q4(34, 16, 9))): esf(mb, ((a + .009) * math.cos(t), (b + .009) * math.sin(t), .026), .0026, M["plata"], q4(8, 5, 4), q4(5, 3, 3), xf=xf)
        for t in np.radians(np.linspace(200, 340, 8)): esf(mb, ((a + .006) * math.cos(t), (b + .006) * math.sin(t), .014), .0040, M["plata"], q4(8, 5, 4), q4(5, 3, 3), s=(1.3, 1.3, .8), xf=xf)
    for i, t in enumerate(np.radians(np.linspace(190, 350, n))):
        d = A([math.cos(t), math.sin(t) * .8, 0]); p = A([a * math.cos(t), b * math.sin(t), h - .001]); hh = .026 if i % 2 == 0 else .019; tubo(mb, [p, p + d * .003 + [0, 0, hh * .5], p + d * .008 + [0, 0, hh]], [.0042, .0022, .0016], M["plata"], q4(8, 4, 3, 3), xf=xf); esf(mb, p + d * .009 + [0, 0, hh + .003], .0050, M["plata"], q4(10, 6, 4, 3), q4(7, 4, 3, 3), xf=xf)
def canastilla(M, C):
    o = M["orf"]; st = q4(2.7, 14, 34, 95); c = coll("Canastilla", C); pl = q4(1, .95, .9, .8)
    fr = MB("Friso_Frontal"); [relieve(fr, "friso_frente", st, plano(-L / 2), o, esp=e, plano=pl) for e in (False, True)]; fr.build(c)
    fl_ = plano(-W / 2); KX = (L / 2 - .125) / 1.575; lx = MB("Costado_Derecho"); [relieve(lx, "friso_lado", st, lambda x, z: fl_(x * KX, z), o, esp=e, plano=pl) for e in (False, True)]; l = lx.build(c); l.matrix_world = Rz(90); copia(l, "Costado_Izquierdo", Rz(-90), c)
    es = MB("Esquina_Frontal_Derecha"); [relieve(es, "esquina", q4(2.7, 11, 26, 65), fesquina, o, x=(0, 174), esp=e, plano=pl) for e in (False, True)]; e0 = es.build(c)
    # la esquina se repite por simetría: espejo de la planta rectangular mediante giro y traslación
    dx, dy = W / 2, L / 2
    for n, g, t in (("Esquina_Trasera_Derecha", 90, (dx - dy, dy - dx, 0)), ("Esquina_Trasera_Izquierda", 180, (0, 0, 0)), ("Esquina_Frontal_Izquierda", -90, (dy - dx, dx - dy, 0))): copia(e0, n, Tr(*t) @ Rz(g), c)
    m = MB("Medallon_Frontal"); relieve(m, "medallon", q4(2.4, 10, 24, 60), plano(-L / 2, .030), o, plano=pl); corona(m, M, Tr(0, -L / 2 - .040, ZC + .486) @ Matrix.Rotation(math.radians(-8), 4, 'X'), .086, .050, .036); m.build(c)
    m = MB("Medallon_Derecho"); relieve(m, "medallon_lado", q4(2.4, 11, 26, 70), plano(-W / 2, .026), o, plano=pl); corona(m, M, Tr(0, -W / 2 - .034, ZC + .468) @ Matrix.Rotation(math.radians(-8), 4, 'X'), .076, .046, .032, n=9); k = m.build(c); k.matrix_world = Rz(90); copia(k, "Medallon_Izquierdo", Rz(-90), c)
    cs = MB("Cresteria_D1"); relieve(cs, "cresteria", q4(2.4, 11, 26, 70), lambda x, z: (np.stack([x / 1000, 0 * x, z / 1000], -1), np.broadcast_to(A([0, -1., 0]), (*x.shape, 3))), o, plano=pl); base = cs.build(c); n = 0
    for s, l in ((1, "D"), (-1, "I")):
        for i, y in enumerate((.14, .36, .64, .86)):
            T = Tr(s * (W / 2 - .012), -L / 2 + y * L, ZB - .002) @ Rz(90 if s > 0 else -90)
            if n == 0: base.matrix_world = T
            else: copia(base, f"Cresteria_{l}{i + 1}", T, c)
            n += 1
    b = MB("Borde_Superior"); t = [(-W / 2 + .004, -L / 2 + .004), (W / 2 - .004, -L / 2 + .004), (W / 2 - .004, L / 2 - .004), (-W / 2 + .004, L / 2 - .004)]
    for i in range(4 if QL < 3 else 0): p, q_ = A(t[i]), A(t[(i + 1) % 4]); d = (q_ - p) / np.linalg.norm(q_ - p); nn = A([-d[1], d[0]]); p, q_ = p + d * .06, q_ - d * .06; b.grid(A([[(*(p + nn * u), z), (*(q_ + nn * u), z)] for u, z in ((-.016, ZB - .010), (-.012, ZB), (.030, ZB + .001), (.036, ZB - .034))]), M["plata"], flip=True)
    if b.v: b.build(c)
    t = MB("Trasera_Lisa"); caja(t, -W / 2 + .20, W / 2 - .20, L / 2 - .02, L / 2 - .004, ZC, ZB - .002, M["negro"]); t.build(c)["verificado"] = False
def estructura(M, C):
    c = coll("Estructura", C); m = MB("Mesa_y_Fondo"); e = .024; caja(m, -W / 2 + e, W / 2 - e, -L / 2 + e, L / 2 - e, ZC - .004, ZM, M["interior"], .002); m.build(c)

# ---------------------------------------------------------------- varales
VX = (-1.095, -.365, .365, 1.095); VL = 6.16; VB = .122; KR = .62   # KR: escala del remate, modelado a 0,364 m de alto
def remate(M):
    mb = MB("Remate_Varal"); o = M["orf"]; g = lambda y: (lambda x, z: (np.stack([x / 1000, np.full_like(x, y), z / 1000], -1), np.broadcast_to(A([0, -1., 0]), (*x.shape, 3))))
    relieve(mb, "placa_varal", q4(2.4, 12, 30, 80), g(-.004), o); h2, b2 = .182, .106
    for s in (1, -1):   # guarnición calada en los cuatro lados de la viga
        relieve(mb, "encaje_varal", q4(3, 18, 40, 72), lambda x, z, s=s: (np.stack([np.full_like(x, s * (VB / 2 + .002) / KR), x / 1000 - .004, z / 1000 * .88], -1), np.broadcast_to(A([s * 1., 0, 0]), (*x.shape, 3))), o)
        relieve(mb, "encaje_varal", q4(3, 18, 40, 72), lambda x, z, s=s: (np.stack([z / 1000, x / 1000 - .004, np.full_like(x, s * (HB / 2 + .002) / KR)], -1), np.broadcast_to(A([0, 0, s * 1.]), (*x.shape, 3))), o, z=(-104, 104))
    caja(mb, -b2, b2, -.004, .010, -h2, h2, M["plata"], .003)
    p = M["plata"]; sg = q4(32, 14, 8, 5); X = Matrix.Rotation(math.radians(90), 4, "X")   # eje del torno hacia -Y
    torno(mb, [(.064, .018), (.066, .026), (.060, .044), (.044, .060), (.026, .068), (.016, .072), (.014, .086), (.022, .092), (.014, .098)] if QL < 3 else [(.064, .018), (.05, .055), (.014, .09)], p, X, sg, fn=(lambda t, z: 1 - .10 * (np.cos(12 * t) < -.2) * (z < .064)) if QL == 0 else None)
    esf(mb, (0, -.128, 0), .036, p, q4(28, 12, 8, 5), q4(18, 8, 5, 4))
    for sx in (1, -1):   # cuatro tornapuntas perladas que unen placa y bola
        for sz in (1, -1):
            P = cr3([(sx * .070, -.012, sz * .080), (sx * .078, -.050, sz * .140), (sx * .064, -.105, sz * .172), (sx * .038, -.140, sz * .150), (sx * .028, -.142, sz * .095), (sx * .018, -.132, sz * .034)], q4(48, 14, 8, 5)); n = len(P); tubo(mb, P, np.interp(np.linspace(0, 1, n), [0, .4, 1], [.013, .011, .008]), p, q4(10, 6, 4, 3), ancho=.55, up=(0, 1, 0))
            if QL == 0: [esf(mb, v + A([sx * .009, -.003, sz * .002]), .0032, p, 7, 5) for v in P[2:-4:2]]
            if QL < 3: tubo(mb, cr3([P[n // 5], P[n // 5] + A([sx * -.012, -.012, -sz * .03]), P[n // 5] + A([sx * .010, -.018, -sz * .044]), P[n // 5] + A([sx * .016, -.012, -sz * .026])], q4(16, 7, 5)), .006, p, q4(8, 5, 3))
    # borla
    Y = Tr(0, -.142, 0); torno(mb, [(.004, -.022), (.013, -.036), (.016, -.046), (.010, -.054), (.012, -.060), (.022, -.072), (.040, -.084), (.047, -.098), (.045, -.112), (.049, -.116), (.049, -.124), (.044, -.127)] if QL < 2 else [(.006, -.03), (.014, -.05), (.046, -.095), (.047, -.126)], p, Y, sg, fn=(lambda t, z: 1 + .05 * np.cos(16 * t) * ((z < -.07) & (z > -.113))) if QL == 0 else None)
    torno(mb, [(.044, -.126), (.047, -.150), (.049, -.200), (.050, -.236), (.0, -.236)], p, Y, sg, fn=(lambda t, z: 1 + .045 * np.cos(28 * t)) if QL == 0 else None)
    if QL == 0:
        for t in np.linspace(0, 2 * np.pi, 28, endpoint=False): [esf(mb, (.049 * math.cos(t), -.142 + .049 * math.sin(t), z), .0040, p, 6, 4) for z in np.arange(-.134, -.238, -.0082)]
    return mb
def varales(M, C):
    c = coll("Varales", C); r = remate(M); ro = None
    for i, x in enumerate(VX):
        k = coll(f"Varal_{i + 1}", c); b = MB(f"Viga_{i + 1}"); caja(b, x - VB / 2, x + VB / 2, -VL / 2, VL / 2, 0, HB, M["negro"], .006); b.build(k)
        for s, n in ((1, "Frontal"), (-1, "Trasero")):
            T = Tr(x, -s * VL / 2, HB / 2) @ (ident if s > 0 else Rz(180))
            if ro is None: r.n = f"Remate_{n}_1"; ro = r.build(k); ro.data.transform(Matrix.Scale(KR, 4)); ro.matrix_world = T
            else: copia(ro, f"Remate_{n}_{i + 1}", T, k)
def llamador(M, C):
    """Llamador bajo el medallón. Posición y tamaño documentados; la forma concreta de las figuras no se distingue."""
    c = coll("Llamador", C); p = M["plata"]; mb = MB("Llamador"); X = Tr(.33, -L / 2 - .085, ZC - .004); caja(mb, -.055, .055, -.045, .060, -.004, .010, p, .003, xf=X)
    for s in (1, -1): tubo(mb, cr3([(s * .046, 0, .008), (s * .050, -.01, .035), (s * .036, -.014, .062), (s * .018, -.010, .058), (s * .022, -.006, .042), (s * .032, -.006, .046)], q4(30, 10, 6, 4)), np.linspace(.0095, .0045, q4(30, 10, 6, 4)), p, q4(10, 6, 4, 3), xf=X)
    torno(mb, [(.020, .010), (.022, .016), (.010, .026), (.014, .040), (.019, .052), (.012, .066), (.007, .074), (.010, .082), (.0, .090)], p, X, q4(20, 9, 6, 4)); mb.build(c)["verificado"] = False

# ---------------------------------------------------------------- peanas
PV = (0., -.08); PJ = (.60, -.39); PM = (-.60, -.39); HP = .170; HS = .090
def peanas(M, C):
    c = coll("Peanas", C); mb = MB("Peana_Virgen"); a, b = .40, .37; x, y = PV; caja(mb, x - a, x + a, y - b, y + b, ZM, ZM + .016, M["plata"]); caja(mb, x - a + .03, x + a - .03, y - b + .03, y + b - .03, ZM + .016, ZM + HP - .012, M["plata"], .001); caja(mb, x - a + .015, x + a - .015, y - b + .015, y + b - .015, ZM + HP - .012, ZM + HP, M["plata"])
    for g, d, l in ((0, b - .03, a - .03), (90, a - .03, b - .03), (180, b - .03, a - .03), (270, a - .03, b - .03)):
        for s in (0, 1): R_ = Tr(x, y, ZM + .016) @ Rz(g); RR = A(R_); relieve(mb, "banda_peana", q4(3, 15, 40, 90), lambda X, Z, s=s: (np.stack([(X / 400 - 1 + s) * l, np.full_like(X, -d), Z / 90 * (HP - .028)], -1) @ RR[:3, :3].T + RR[:3, 3], np.broadcast_to(RR[:3, :3] @ A([0, -1., 0]), (*X.shape, 3))), M["orf"], plano=.7)
    mb.build(c)
    for n, (x, y) in (("Peana_San_Juan", PJ), ("Peana_Magdalena", PM)): mb = MB(n); caja(mb, x - .20, x + .20, y - .17, y + .17, ZM, ZM + HS, M["madera"], .005); mb.build(c)

# ---------------------------------------------------------------- candelería
FY = -L / 2
FILAS = [(FY + .27, (.16, .36, .56, .76), .33, .42), (FY + .47, (.26, .46, .66), .42, .46), (FY + .67, (.36, .56, .76), .51, .48), (FY + .87, (.46, .66), .60, .50)]
def prof_candelero(h):
    pie = [(0, 0), (.042, 0), (.043, .006), (.037, .012), (.030, .015), (.026, .024), (.015, .030)]; tr = h - .27; z = .030; m = []
    k = max(0, round(tr / .078))
    for i in range(k): d = tr / k; m += [(.010, z + d * .10), (.015, z + d * .18), (.010, z + d * .26), (.021, z + d * .42), (.027, z + d * .56), (.020, z + d * .72), (.009, z + d * .84), (.014, z + d * .92), (.009, z + d)]; z += d
    m += [(.010, z + .008), (.017, z + .016), (.010, z + .024), (.016, z + .034), (.0225, z + .048), (.018, z + .062), (.009, z + .072), (.014, z + .080), (.009, z + .088), (.013, z + .096), (.022, z + .112), (.030, z + .124)]; z = h - .115
    return pie + m + [(.034, z - .001), (.060, z + .006), (.065, z + .011), (.063, z + .013), (.030, z + .006), (.014, z + .010), (.012, z + .018), (.021, z + .032), (.023, z + .042), (.019, z + .054), (.0245, z + .060), (.0225, z + .068), (.0225, z + .112), (.0245, z + .115), (.020, z + .112)]
def aligera(p, n):
    if len(p) <= n: return p
    p = A(p); k = [0, len(p) - 1]
    while len(k) < n:
        k.sort(); q = [(0, 0)]
        for a, b in zip(k[:-1], k[1:]):
            if b - a > 1: d = (p[b] - p[a]); d = d / (np.linalg.norm(d) + 1e-9); e = np.abs((p[a + 1:b, 0] - p[a, 0]) * d[1] - (p[a + 1:b, 1] - p[a, 1]) * d[0]); j = e.argmax(); q.append((e[j], a + 1 + j))
        k.append(max(q)[1])
    return p[sorted(k)].tolist()
def cirio(mb, M, r, h, sem, xf, goteo=True):
    rg = np.random.default_rng(sem); s = q4(22, 9, 6, 4); th = np.linspace(0, 2 * np.pi, s, endpoint=False); bo = .004 * np.sin(th + sem) + .002 * np.sin(3 * th + sem) if QL < 2 else 0 * th; ni = q4(9, 3, 2, 2); zz = np.linspace(0, 1, ni); P = [np.stack([r * np.cos(th), r * np.sin(th), 0 * th + (h + bo) * z], 1) for z in zz] + [np.stack([r * .72 * np.cos(th), r * .72 * np.sin(th), h + bo * .6 - .003], 1), np.stack([0 * th, 0 * th, 0 * th + h - .008], 1)]
    c = np.array([[(.84, .77, .62)] * s] * ni + [[(.93, .72, .40)] * s] * 2) * np.r_[np.linspace(.94, 1.04, ni), 1, 1][:, None, None]; mb.grid(A(P), M["cera"], cv=True, xf=xf, flip=True, col=np.clip(c, 0, 1))
    if goteo and QL < 3:
        for i in range(q4(rg.integers(5, 9), 2, 1)): a = rg.normal(.4 + sem % 3, .55); l = rg.uniform(.06, .24) * h / .4; n = q4(12, 4, 3); z = np.linspace(h + .001, h - l, n); w = r + .0025 + .0025 * np.sin(np.linspace(0, 9, n) + i); tubo(mb, np.stack([w * np.cos(a + .05 * np.sin(z * 60)), w * np.sin(a + .05 * np.sin(z * 60)), z], 1), np.linspace(.0052, .0030, n) * (1 + .3 * np.sin(np.linspace(0, 14, n))), M["cera"], q4(7, 4, 3), xf=xf, col=(.88, .82, .68), up=(1, 0, 0)); esf(mb, (w[-1] * math.cos(a), w[-1] * math.sin(a), h - l), .0046, M["cera"], q4(7, 4, 3), q4(5, 3, 3), xf=xf, col=(.88, .82, .68))
    if QL == 0: tubo(mb, [(0, 0, h - .008), (.0008, 0, h + .003), (.002, 0, h + .010)], .0012, M["cera"], 5, xf=xf, col=(.05, .04, .03))
def llama(mb, mat, h, sem, xf, e=1.): 
    t = np.linspace(0, 1, q4(12, 6, 4, 3)); r = .0078 * e * np.sin(np.pi * t ** .62) ** .9 + 1e-4; s = q4(12, 6, 4, 3); th = np.linspace(0, 2 * np.pi, s, endpoint=False); b = .006 * math.sin(sem * 2.1) * t ** 2; z = h + .002 + .050 * e * t; mb.grid(np.stack([b[:, None] + r[:, None] * np.cos(th), r[:, None] * np.sin(th), np.broadcast_to(z[:, None], (len(t), s))], -1), mat, cv=True, xf=xf, flip=True)
def candeleria(M, C):
    c = coll("Candeleria", C); a, b, d = coll("Candeleros", c), coll("Cirios", c), coll("Llamas_Candeleria", c); n = 0; bases = {}; LU = []
    for f, (y, xs, h, lc) in enumerate(FILAS):
        for s in (-1, 1):
            for x in xs:
                n += 1; T = Tr(s * x, y, ZM)
                if h not in bases: mb = MB(f"Candelero_{n:02d}"); torno(mb, aligera(prof_candelero(h), q4(99, 26, 13, 6)), M["plata"], None, q4(28, 9, 6, 4)); bases[h] = mb.build(a); bases[h].matrix_world = T
                else: copia(bases[h], f"Candelero_{n:02d}", T, a)
                l = lc + .035 * math.sin(n * 2.7) - .10 * (x - .16) * .6; X = Tr(s * x, y, ZM + h - .010); mb = MB(f"Cirio_{n:02d}"); cirio(mb, M, .0205, l, n, None); mb.build(b).matrix_world = X; mb = MB(f"Llama_{n:02d}"); llama(mb, M["llama"], l, n, None); mb.build(d).matrix_world = X; LU.append((s * x, y, ZM + h + l + .02))
    return LU

# ---------------------------------------------------------------- candelabros de cola
# diez luces: (atrás, afuera, altura de la boca del guardabrisa sobre el borde), leídas en los fotogramas de 2026 y 2023
LUCES = [(-.19, .02, 1.40), (-.35, -.06, 1.23), (-.09, -.17, 1.16), (.19, .06, 1.29), (.12, -.13, 1.07), (.37, .10, .99), (.30, -.10, .84), (.55, .14, .68), (.38, .22, .60), (.64, -.03, .52)]
def candelabro(M, C, nom, s):
    c = coll(nom, C); m = MB(nom + "_Metal"); v = MB(nom + "_Guardabrisas"); ce = MB(nom + "_Cirios"); f = MB(nom + "_Llamas"); p = M["plata"]; k = q4(30, 12, 7, 5); LU = []; ox, oy = s * .93, L / 2 - .20; T = Tr(ox, oy, ZM)
    torno(m, aligera([(0, 0), (.090, 0), (.092, .010), (.080, .020), (.060, .026), (.055, .040), (.072, .060), (.078, .085), (.066, .112), (.040, .126), (.032, .138), (.046, .146), (.050, .156), (.044, .166), (.047, .230), (.052, .238), (.040, .250), (.030, .262), (.052, .290), (.063, .320), (.058, .352), (.036, .376), (.024, .392), (.034, .402), (.024, .414), (.018, .440), (.024, .470), (.018, .500), (.013, .560), (.020, .580), (.013, .600), (.010, .700), (.016, .715), (0, .725)], q4(99, 22, 12, 7)), p, T, k, fn=(lambda t, z: 1 + .035 * np.cos(14 * t) * ((z > .27) & (z < .37) | (z > .05) & (z < .115))) if QL == 0 else None)
    for i, (b, o, zt) in enumerate(LUCES):
        bs = zt - .185; e = A([s * o, b, bs]); sub = zt > .8; z0 = .42 + .20 * (zt > 1.1) + .05 * (i % 3); d = A([e[0], e[1], 0]); 
        if sub: P = [(0, 0, z0), d * .22 + [0, 0, z0 + .10], d * .62 + [0, 0, min(bs - .10, z0 + .17)], d * 1.02 + [0, 0, max(z0 + .02, bs - .16)], d * 1.05 + [0, 0, bs - .07], e]
        else: P = [(0, 0, .34), d * .25 + [0, 0, .40], d * .55 + [0, 0, .30], d * .85 + [0, 0, .12 + .1 * (i % 2)], d * 1.12 + [0, 0, .20 + .06 * (i % 2)], d * 1.06 + [0, 0, bs - .08], e]
        n = q4(70, 18, 9, 6); Q = cr3(P, n) + A([ox, oy, ZM]); tubo(m, Q, np.interp(np.linspace(0, 1, n), [0, .5, 1], [.0145, .0120, .0100]), p, q4(12, 6, 4, 3), up=(1, 0, 0))
        if QL < 3:   # roleos anulares de cada brazo
            dn = d / np.linalg.norm(d)
            for u, r, sg in ((.50, .050, -1), (.78, .040, 1)):
                q_ = Q[int(u * (n - 1))]; t = np.linspace(0, 1, q4(40, 13, 7)); an = np.radians(90 * -sg) + sg * 2 * np.pi * 1.05 * t; rr = r * (1 - .30 * t); ct = q_ + A([0, 0, sg * r]) + dn * .0; tubo(m, ct + dn * (rr * np.cos(an))[:, None] + A([0, 0, 1.]) * (rr * np.sin(an))[:, None], np.linspace(.0100, .0068, len(t)), p, q4(10, 5, 3), up=(1, 0, 0))
                if QL == 0: esf(m, ct + dn * rr[-1] * math.cos(an[-1]) + A([0, 0, rr[-1] * math.sin(an[-1])]), .010, p, 12, 8)
        X = Tr(*(e + A([ox, oy, ZM]))); torno(m, aligera([(.008, -.030), (.015, -.024), (.009, -.016), (.013, -.008), (.020, .000), (.012, .008), (.018, .016), (.030, .026), (.037, .036), (.034, .042), (.040, .046), (.033, .048), (.018, .046), (.017, .062), (0, .062)], q4(99, 9, 6, 4)), p, X, q4(22, 9, 6, 4))
        gl = A([(.030, .046), (.036, .062), (.037, .080), (.032, .100), (.028, .120), (.028, .138), (.032, .156), (.040, .172), (.046, .180)]); torno(v, gl.tolist() if QL < 2 else gl[[0, 2, 5, 8]].tolist(), M["vidrio"], X, q4(28, 11, 7, 5), fn=(lambda t, z: 1 + .03 * np.cos(12 * t) * (z > .17)) if QL == 0 else None); torno(m, [(.0455, .178), (.048, .183), (.0455, .187), (.0435, .182)], p, X, q4(28, 11, 7, 5), fn=(lambda t, z: 1 + .03 * np.cos(12 * t)) if QL == 0 else None)
        Y = X @ Tr(0, 0, .058); cirio(ce, M, .013, .062, 40 + i, Y, False); llama(f, M["llama_g"], .062, i, Y, .8); w = e + A([ox, oy, ZM + .145]); LU.append(tuple(w))
    [x.build(c) for x in (m, v, ce, f)]; return LU

# ---------------------------------------------------------------- ánforas y flores
ANF = [(s * .985, y) for s in (1, -1) for y in (.095, .80)]; HA = .235
def anforas(M, C):
    c = coll("Anforas", C); mb = MB("Anfora_1"); torno(mb, aligera([(0, 0), (.040, 0), (.042, .006), (.030, .012), (.014, .020), (.010, .030), (.018, .040), (.022, .048), (.024, .058), (.050, .186), (.054, .190), (.053, .194), (.056, .200), (.056, .224), (.060, .229), (.058, .235), (.050, .232), (.044, .190)], q4(99, 14, 9, 6)), M["plata"], None, q4(36, 13, 8, 5), fn=(lambda t, z: 1 + .035 * np.cos(18 * t) * ((z > .197) & (z < .226))) if QL == 0 else None); o = mb.build(c)
    for i, (x, y) in enumerate(ANF): T = Tr(x - math.copysign(.055, x), y, ZM); (setattr(o, "matrix_world", T) if i == 0 else copia(o, f"Anfora_{i + 1}", T, c))
def rosa(sem, r=.034):
    """Rosa blanca: pétalos en espiral, crema al centro."""
    if QL == 3:   # botón cerrado de 14 triángulos
        a = np.linspace(0, 2 * np.pi, 5, endpoint=False) + sem; V = np.vstack([np.stack([r * .62 * np.cos(a), r * .62 * np.sin(a), 0 * a - .1 * r], 1), np.stack([r * .98 * np.cos(a + .3), r * .98 * np.sin(a + .3), 0 * a + r * .72], 1), [[0, 0, r * .85]]]); F = [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)] + [(5 + i, 5 + (i + 1) % 5, 10, 10) for i in range(5)]
        return V, A(F), np.vstack([np.tile([.50, .50, .42], (5, 1)), np.tile([.84, .82, .74], (5, 1)), [[.66, .58, .40]]])
    rg = np.random.default_rng(sem); V, F, Cc = [], [], []; k = 0; cap = q4([(3, .28, 1.06), (4, .44, 1.06), (5, .62, 1.0), (5, .78, .95), (6, .92, .84), (5, 1.04, .62)], [(3, .42, 1.05), (4, .72, .95), (5, 1.02, .68)], [(3, .55, 1.0), (4, 1.0, .68)], [(4, 1.0, .7)]); nu, nv = q4((7, 6), (4, 3), (3, 3), (3, 2)); a0 = rg.uniform(0, 6.28)
    for j, (n, R, al) in enumerate(cap):
        for i in range(n):
            a = a0 + j * .9 + 2 * np.pi * i / n + rg.normal(0, .08); an = (1.05 if n > 3 else 1.5) * (1 + .12 * rg.normal()); u = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv); U, VV = np.meshgrid(u, v); w = np.sin(np.pi * np.clip(.18 + .60 * VV, 0, 1)) ** .7; th = a + U * an * w * .75; ab = (1 - al) * 1.0; rr = r * R * (.25 + .75 * np.sin(np.pi / 2 * np.clip(VV * 1.15, 0, 1))) + r * ab * .55 * VV ** 3 * (1 + .25 * U ** 2); z = r * (al * 1.45 * VV ** .8 - .30 * ab * VV ** 5 - .20 * np.abs(U) ** 2.5 * VV) + r * .05 * np.sin(3 * U + i) * VV; P = np.stack([rr * np.cos(th), rr * np.sin(th), z], -1); q = np.arange(nu * nv).reshape(nv, nu); V.append(P.reshape(-1, 3)); F.append(np.stack([q[:-1, :-1], q[:-1, 1:], q[1:, 1:], q[1:, :-1]], -1).reshape(-1, 4) + k); k += nu * nv; h = (j / max(1, len(cap) - 1)); base = A([.83, .74, .55]) * (1 - h) + A([.86, .84, .77]) * h; Cc.append((base * (.60 + .42 * VV[..., None] ** .7)).reshape(-1, 3))
    return np.vstack(V), np.vstack(F), np.clip(np.vstack(Cc), 0, 1)
def orienta(p, n, giro=0., e=1.):
    n = Vector(n).normalized(); return Matrix.Translation(Vector(p)) @ Vector((0, 0, 1)).rotation_difference(n).to_matrix().to_4x4() @ Matrix.Rotation(giro, 4, "Z") @ Matrix.Scale(e, 4)
class Ramo:
    def __init__(s, n, M): s.mb = MB(n); s.M = M["flor"]; s.R = [rosa(i) for i in range(q4(6, 4, 3, 2))]; s.rg = np.random.default_rng(len(n) * 7 + 3); s.nr = 0
    def rosa(s, p, n, e=1.): v, f, c = s.R[s.nr % len(s.R)]; s.nr += 1; s.mb.add(v, f, s.M, col=c * s.rg.uniform(.94, 1.03), xf=orienta(p, A(n) / np.linalg.norm(n) + [0, 0, .38] + s.rg.normal(0, .12, 3), s.rg.uniform(0, 6), e * s.rg.uniform(.82, 1.14)))
    def hoja(s, p, n, l=.055, an=.45, col=None):
        n = A(n, float); n /= np.linalg.norm(n); t = np.cross(n, s.rg.normal(size=3)); t /= np.linalg.norm(t); d = t * .85 + n * .5; d /= np.linalg.norm(d); b = np.cross(d, n); b /= np.linalg.norm(b); k = q4(5, 3, 2, 2); u = np.linspace(0, 1, k); w = l * an * .5 * np.sin(np.pi * np.clip(u * .92 + .04, 0, 1)) ** .8; P = A(p)[None] + d * (u * l)[:, None] - n * (l * .35 * u ** 2)[:, None]; G = np.stack([P + b * w[:, None] + n * .15 * w[:, None], P, P - b * w[:, None] + n * .15 * w[:, None]], 1); c = A(col if col is not None else (.030, .075, .022)) * s.rg.uniform(.6, 1.5); s.mb.grid(G, s.M, col=c)
    def palma(s, p, d, l=.24, n=11, ab=.9):
        d = A(d, float); d /= np.linalg.norm(d); b = np.cross(d, [0, -1, 0.]); b /= np.linalg.norm(b); n = q4(n, n, 7, 4)
        for u in np.linspace(-1, 1, n): v = d * math.cos(u * ab) + b * math.sin(u * ab); L_ = l * (1 - .35 * abs(u)); t = np.linspace(0, 1, q4(6, 3, 2, 2))[:, None]; P = A(p) + v * L_ * t + A([0, -.03, -.05]) * L_ * 2 * t ** 2; w = (.0065 * np.sin(np.pi * np.clip(t * .9 + .08, 0, 1))) * (1 if QL < 2 else 1.8); e = np.cross(v, [0, 1., 0]); e /= np.linalg.norm(e); s.mb.grid(np.stack([P - e * w, P + e * w + A([0, -.002, 0])], 1), s.M, col=A((.045, .075, .028)) * s.rg.uniform(.8, 1.3))
    def alheli(s, p, d, l=.16):
        d = A(d, float); d /= np.linalg.norm(d); tubo(s.mb, [A(p), A(p) + d * l], [.0025, .001], s.M, 3, col=(.10, .18, .07))
        for i in range(q4(16, 7, 4, 2)): t = (i + .5) / q4(16, 7, 4, 2); a = i * 2.4; o = np.cross(d, [.3, .9, .1]); o /= np.linalg.norm(o); o2 = np.cross(d, o); r = .017 * (1 - .6 * t); q_ = A(p) + d * l * (.15 + .85 * t) + (o * math.cos(a) + o2 * math.sin(a)) * r; esf(s.mb, q_, .0125 * (1 - .55 * t) * q4(1, 1.25, 1.5, 2.2), s.M, q4(7, 5, 4, 3), q4(5, 4, 3, 3), s=(1, 1, .8), col=(.80, .82, .70) if t < .8 else (.42, .52, .28), fn=(lambda th, ph: 1 + .18 * np.cos(4 * th)) if QL == 0 else None)
    def fondo(s, c, r, col=(.012, .026, .010)): esf(s.mb, c, 1., s.M, q4(14, 9, 7, 5), q4(9, 6, 5, 4), s=r, col=col)
    def build(s, c): return s.mb.build(c, 180 if QL == 3 else 50)
def exorno(M, C):
    c = coll("Exorno_Floral", C); T = q4(1, 1, 1, .85); rg = np.random.default_rng(77)
    for k, (ax, ay) in enumerate(ANF):   # piramidales de las ánforas
        r = Ramo(f"Ramo_Anfora_{k + 1}", M); o = A([ax - math.copysign(.055, ax), ay, ZM + HA + .005]); r.fondo(o + [0, 0, .14], (.085, .085, .17), (.006, .013, .005)); n = int(42 * T)
        for i in range(n): t = ((i + .5) / n) ** 1.25; a = i * 2.39996; R = .195 * (1 - t) ** .80 + .012; z = -.03 + .50 * t; r.rosa(o + [R * math.cos(a), R * math.sin(a), z + .02], (math.cos(a), math.sin(a), .25 + 1.3 * t ** 2), .98 * (1.25 if QL == 3 else 1))
        for i in range(q4(640, 130, 44, 10)): t = rg.uniform(0, .95) ** 1.15; a = rg.uniform(0, 6.28); R = rg.uniform(.095, .185) * (1 - t) ** .8; r.hoja(o + [R * math.cos(a), R * math.sin(a), -.03 + .47 * t], (math.cos(a), math.sin(a), .3), .075 * q4(1, 1.35, 1.9, 3.0))
        r.build(c)
    for s, nm in ((-1, "Izquierda"), (1, "Derecha")):
        r = Ramo(f"Esquina_Floral_{nm}", M); o = A([s * .845, FY + .28, ZM])   # masa que trepa por la esquina delantera
        r.fondo(o + [s * .02, -.06, .10], (.17, .17, .13), (.006, .013, .005)); r.fondo(o + [s * .05, .03, .24], (.085, .10, .18), (.006, .013, .005)); n = int(56 * T)
        for i in range(n): t = ((i + .5) / n) ** 1.15; a = i * 2.39996; R = .265 * (1 - t) ** .72 + .015; q_ = o + [s * .05 * t + R * math.cos(a) * .98, -.08 + .10 * t + R * math.sin(a) * .92, .06 + .50 * t]; r.rosa(q_, (math.cos(a), math.sin(a), .30 + 1.1 * t ** 2), 1.12 * (1.3 if QL == 3 else 1))
        for i in range(q4(760, 150, 48, 10)): t = rg.uniform(0, .95) ** 1.15; a = rg.uniform(0, 6.28); R = rg.uniform(.15, .262) * (1 - t) ** .72; r.hoja(o + [s * .05 * t + R * math.cos(a), -.08 + .10 * t + R * math.sin(a) * .92, .05 + .47 * t], (math.cos(a), math.sin(a), .3), .080 * q4(1, 1.35, 1.9, 3.0))
        for x, y, z, dx, dy, dz in ((.02, -.22, .20, 0, -.5, 1), (.10, .02, .46, .2, 0, 1), (-.16, -.18, .10, -.5, -.6, .3), (.14, -.20, .12, .5, -.6, .2), (-.02, -.10, .40, -.2, -.3, 1), (-.10, -.26, .04, -.3, -.8, -.3), (.18, .06, .20, .8, .1, .5), (-.20, -.05, .16, -.6, -.1, .8)): r.alheli(o + [s * x, y, z], (s * dx, dy, dz))
        r.palma(o + [s * -.14, -.31, .02], (s * -.18, -.25, -1), .25, 13, .75); r.palma(o + [s * -.32, -.30, .02], (s * -.8, -.2, -.65), .22, 9, .35); r.build(c)
        # cordón del borde delantero, entre la esquina y el medallón
        r = Ramo(f"Cordon_Frontal_{nm}", M); X = [.60, .53, .50, .41, .34, .30, .22, .17]
        for i, x in enumerate(X[:: 1 if QL < 3 else 2]): r.rosa((s * x, FY + .045 - .03 * (i % 2), ZB + .018 + .028 * (i % 3)), (s * .1 * (i % 3 - 1), -1, .55), 1.12)
        for i in range(q4(70, 24, 10, 4)): x = rg.uniform(.15, .64); r.hoja((s * x, FY + .05 + rg.uniform(-.03, .03), ZB + rg.uniform(0, .035)), (rg.normal(0, .4), -1, .6), .07 * q4(1, 1.3, 1.7, 2.6))
        r.alheli((s * .45, FY + .03, ZB + .03), (s * .2, -.9, -.2), .13); r.alheli((s * .26, FY + .03, ZB + .03), (s * -.3, -.8, .3), .11); r.palma((s * .27, FY, ZB + .02), (s * -.75, -.2, -.6), .20, 7, .25); r.build(c)
        # hilera baja del costado
        r = Ramo(f"Hilera_Costado_{nm}", M); n = int(24 * T); r.fondo((s * .985, -.77, ZB - .01), (.075, .34, .05))
        for i in range(n): y = -1.05 + .58 * (i + .5) / n; j = i % 3; r.rosa((s * (1.035 - .060 * j), y + .02 * (i % 2), ZB + .024 + .034 * j), (s * (1 - .35 * j), .1 * (i % 2), .5 + .5 * j), 1.04)
        for i in range(q4(120, 36, 14, 4)): r.hoja((s * rg.uniform(.90, 1.05), rg.uniform(-1.08, -.45), ZB + rg.uniform(.0, .07)), (s, rg.normal(0, .5), .7), .062 * q4(1, 1.3, 1.9, 3))
        r.build(c)

# ---------------------------------------------------------------- imagen de plata donada por las Concepcionistas
def imagen_plata(M, C):
    c = coll("Imagen_de_Plata_Concepcionistas", C); mb = MB("Imagen_de_Plata"); p = M["plata"]; X = Tr(.075, FY + .155, ZM); caja(mb, -.034, .034, -.030, .030, 0, .008, p, .002, xf=X); caja(mb, -.026, .026, -.022, .022, .008, .056, p, .003, xf=X); caja(mb, -.034, .034, -.030, .030, .056, .064, p, .002, xf=X); Y = X @ Tr(0, 0, .064); s = q4(36, 12, 7, 5)
    torno(mb, [(.026, 0), (.026, .008), (.019, .012), (.021, .016), (.024, .030), (.021, .070), (.017, .105), (.019, .125), (.017, .140), (.008, .150), (.006, .153)], p, Y, s, fn=(lambda t, z: (1 + .10 * np.cos(9 * t + z * 30) * (z > .014) * (z < .12)) * (1 - .22 * np.abs(np.sin(t)))) if QL < 2 else None); esf(mb, (0, -.002, .162), .0105, p, s, q4(12, 7, 5, 4), s=(.85, .95, 1.15), xf=Y)
    torno(mb, [(.021, .090), (.020, .120), (.017, .145), (.0145, .160), (.012, .172), (.004, .178)], p, Y @ Tr(0, .004, 0), s, fn=lambda t, z: 1 - .55 * (np.sin(t) < -.45)); esf(mb, (0, -.019, .122), .0055, p, q4(8, 6, 4, 3), q4(6, 4, 3, 3), s=(.7, .9, 1.9), xf=Y)
    for q_ in (1, -1): tubo(mb, [(q_ * .017, -.004, .132), (q_ * .019, -.013, .115), (q_ * .003, -.020, .118)], [.0055, .005, .003], p, q4(8, 5, 4, 3), xf=Y)
    R = .062; cz = .150; th = np.radians(np.linspace(-52, 232, q4(60, 24, 12, 8))); tubo(mb, np.stack([R * np.cos(th), 0 * th + .012, cz + R * np.sin(th)], 1), .0013, p, q4(6, 4, 3, 3), xf=Y)
    if QL < 3:
        for a in np.radians(np.linspace(-50, 230, 12)):   # doce estrellas
            e = [(0, 0)]; k = np.linspace(0, 2 * np.pi, 12, endpoint=False); rr = np.where(np.arange(12) % 2 == 0, .0085, .0038); P = np.stack([R * math.cos(a) + rr * np.cos(k), 0 * k + .010, cz + R * math.sin(a) + rr * np.sin(k)], 1); c0 = A([[R * math.cos(a), .0065, cz + R * math.sin(a)], [R * math.cos(a), .0135, cz + R * math.sin(a)]]); V = np.vstack([P, c0]); F = [(12, (i + 1) % 12, i) for i in range(12)] + [(13, i, (i + 1) % 12) for i in range(12)]; mb.add(V, F, p, xf=Y)
    mb.build(c)["verificado"] = "silueta y tamaño; rasgos simplificados"

# ---------------------------------------------------------------- anclajes
ANCLAS = [("ANCLA_Clemencia", (PV[0], PV[1], ZM + HP), 0, "Nuestra Señora de la Clemencia; origen del modelo a los pies"), ("ANCLA_San_Juan", (PJ[0], PJ[1], ZM + HS), -38, "San Juan Evangelista"), ("ANCLA_Magdalena", (PM[0], PM[1], ZM + HS), 38, "Santa María Magdalena"), ("ANCLA_Manto_Trasero", (0, L / 2 + .45, ZC + .30), 0, "caída del manto procesional sobre la trasera"), ("PIVOTE_Balanceo", (0, 0, 0), 0, "línea de hombro; girar aquí para la mecida"), ("PIVOTE_Giro_Frontal", (0, -VL / 2, 0), 0, "giro de esquina con la cuadrilla delantera"), ("PIVOTE_Giro_Trasero", (0, VL / 2, 0), 0, "giro de esquina con la cuadrilla trasera"), ("APOYO_Caballete_Delantero", (0, -1.25, 0), 0, "apoyo para almacenaje o exposición"), ("APOYO_Caballete_Trasero", (0, 1.25, 0), 0, "apoyo para almacenaje o exposición")]
def anclajes(C, LU):
    c = coll("Anclajes", C); R = []
    def v(n, p, g=0, uso="", t="ARROWS", e=.10): o = bpy.data.objects.new(n, None); o.empty_display_type = t; o.empty_display_size = e; o.matrix_world = Tr(*p) @ Rz(g); o["uso"] = uso; c.objects.link(o); R.append(o)
    for n, p, g, u in ANCLAS: v(n, p, g, u)
    for i, (x, y) in enumerate(ANF): v(f"ANCLA_Flor_Anfora_{i + 1}", (x - math.copysign(.055, x), y, ZM + HA), uso="ramo de ánfora")
    for s, n in ((-1, "Izquierda"), (1, "Derecha")): v(f"ANCLA_Flor_Esquina_{n}", (s * .845, FY + .28, ZM), uso="masa floral de esquina"); v(f"ANCLA_Flor_Costado_{n}", (s * .985, -.77, ZB), uso="hilera de costado"); v(f"ANCLA_Flor_Frente_{n}", (s * .38, FY + .045, ZB), uso="cordón frontal")
    # hombros: propuesta de reparto (50 portadores documentados en 2011)
    k = 0; ys = [-2.80, -2.32, -1.84] + [1.84, 2.32, 2.80]; ext = [-1.35, -.90, -.45, 0., .45, .90, 1.35]
    for j, x in enumerate(VX):
        for y in ys + (ext if j in (0, 3) else []): k += 1; v(f"PORTADOR_{k:02d}", (x + (.14 if x > 0 else -.14), y, 0), 0, "hombro del portador (reparto propuesto, sin verificar)", "SPHERE", .05)
    for g, n in ((LU[0], "Candeleria"), (LU[1], "Candelabro_Derecho"), (LU[2], "Candelabro_Izquierdo")): p = np.mean(A(g), 0); v(f"LUZ_{n}", tuple(p), uso="luz cálida agrupada, 1900 K", t="SPHERE", e=.08)
    return R

ESC = 2.00 / 2.20   # el trono se traza a 2,20 m y se ajusta a la escala de la talla existente (1,60 m a la coronilla)
def escala(LU):
    S = Matrix.Scale(ESC, 4)
    for me in bpy.data.meshes: me.transform(S)
    for o in bpy.data.objects: o.location = o.location * ESC; o.empty_display_size *= ESC if o.type == 'EMPTY' else 1
    return [[tuple(ESC * v for v in p) for p in g] for g in LU]
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.unit_settings.system = "METRIC"
def construye(ql=0, partes=("trono", "exorno")):
    global QL; QL = ql; limpia(); M = materiales(); C = coll("Trono_Clemencia"); LU = [[], [], []]
    if "trono" in partes: estructura(M, C); canastilla(M, C); varales(M, C); llamador(M, C); peanas(M, C); LU[0] = candeleria(M, C); cc = coll("Candelabros_de_Cola", C); LU[1] = candelabro(M, cc, "Candelabro_Derecho", 1); LU[2] = candelabro(M, cc, "Candelabro_Izquierdo", -1); anforas(M, C); imagen_plata(M, C); anclajes(C, LU)
    if "exorno" in partes: exorno(M, C)
    for m in list(bpy.data.materials):
        if not m.users: bpy.data.materials.remove(m)
    LU = escala(LU); bpy.context.view_layer.update(); return M, C, LU
def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)
