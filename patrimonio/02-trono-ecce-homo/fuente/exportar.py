"""Construye, guarda y exporta el trono. Uso: python exportar.py maestro|blend|edicion|hornear|lod0|lod1|lod2|colisiones|anclajes
Escala 1 = 1 m. glTF: Y arriba, frente hacia +Z, origen en el suelo bajo el centro del trono (posición de reposo, apoyado sobre los varales)."""
import json, math, os, subprocess, sys, time
import numpy as np, bpy, bmesh, cv2
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import lib as L, trono
MOD = os.environ.get("TRONO_MOD", os.path.join(L.ROOT, "modelos")); os.makedirs(MOD, exist_ok=True)
SUELO, CY = .402, 2.09; T0 = Matrix.Translation((0, -CY, SUELO)); RAIZ = "Trono_Ecce_Homo"
GT = os.environ.get("GLTF_TRANSFORM", "/home/claude/tools/node_modules/.bin/gltf-transform")
MODULOS = ["Canasto", "Molduron", "Cartelas", "Angeles", "Incensarios", "Tablero_y_Cajas", "Columnas", "Iluminacion", "Flores", "Andas", "Accesorios"]
SUELTOS = {"Angeles", "Incensarios", "Iluminacion", "Flores", "Accesorios", "Columnas"}        # módulos cuyas piezas se conservan como nodos independientes
PRES = [dict(Canasto=205000, Molduron=24000, Cartelas=11000, Angeles=72000, Incensarios=5500, Iluminacion=32000), dict(Canasto=62000, Molduron=9000, Cartelas=4500, Angeles=26000, Incensarios=1600, Iluminacion=11500), dict(Canasto=12500, Molduron=3000, Cartelas=900, Angeles=8400, Incensarios=360, Iluminacion=4200)]
META = {"patrimonio": "Trono procesional del Santísimo Ecce-Homo de la Misericordia (Viveiro)", "autoria": "canasto y ángeles: José Sanjuán, 1964-1970; orfebrería: Villarreal", "configuracion": "procesión 2026", "medidas": "estimadas sobre parihuela documentada de 4,18 x 2,18 m"}
def tris(o): o.data.calc_loop_triangles(); return len(o.data.loop_triangles)
def construir(ql): L.QL = ql; L.reset(); bpy.context.preferences.filepaths.save_version = 0; M, r = trono.construir(); return M, r
def enraizar(r):
    """Cuelga módulos y piezas de una raíz única con el origen en el suelo."""
    S = bpy.context.scene.collection; root = bpy.data.objects.new(RAIZ, None); S.objects.link(root); [root.__setitem__(k, v) for k, v in META.items()]; root.empty_display_size = .5
    for c in r.children:
        g = bpy.data.objects.new("Modulo_" + c.name, None); c.objects.link(g); g.parent = root
        for o in list(c.objects):
            if o is not g: o.matrix_world = T0 @ o.matrix_world; o.parent = g
    bpy.context.view_layer.update(); return root
def gltf(path, sel, draco=False):
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in sel]; bpy.context.view_layer.objects.active = sel[0]
    bpy.ops.export_scene.gltf(filepath=path, export_format="GLB", use_selection=True, export_yup=True, export_apply=False, export_extras=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_image_format="AUTO", export_animations=False)
    t = path + ".tmp.glb"
    for c in ([["draco", "--quantize-position", "16", "--quantize-color", "10"]] if draco else [["weld"], ["quantize", "--quantize-position", "16", "--quantize-normal", "10", "--quantize-texcoord", "14", "--quantize-color", "8"]]): subprocess.run([GT, c[0], path, t, *c[1:]], check=True, stdout=subprocess.DEVNULL); os.replace(t, path)
def reduce_tex(px):
    d = f"/tmp/trtex{px}"; os.makedirs(d, exist_ok=True)
    for im in bpy.data.images:
        if not im.filepath: continue
        s = bpy.path.abspath(im.filepath); q = os.path.join(d, os.path.basename(s)); a = cv2.imread(s, cv2.IMREAD_UNCHANGED); h, w = a.shape[:2]; lim = px * 2 if "horneada" in s else px; k = min(1, lim / max(h, w)); a = cv2.resize(a, (max(1, int(w * k)), max(1, int(h * k))), interpolation=cv2.INTER_AREA); cv2.imwrite(q, a, [cv2.IMWRITE_JPEG_QUALITY, 88]); im.filepath = q; im.reload()
def ao(obs, n, dist, suelo=.30):
    V, F, k = [], [], 0
    for o in obs: m = o.matrix_world; v = [tuple(m @ x.co) for x in o.data.vertices]; V += v; F += [tuple(i + k for i in p.vertices) for p in o.data.polygons if "Cristal" not in (o.data.materials[p.material_index].name if o.data.materials else "")]; k += len(v)
    bv = BVHTree.FromPolygons(V, F); i = np.arange(n) + .5; ph = np.arccos(1 - i / n * .97); th = np.pi * (1 + 5 ** .5) * i; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); w = D[:, 2] ** .6; w /= w.sum(); D = [Vector(d) for d in D]
    for o in obs:
        if any(s in o.name for s in ("Llama", "Tulipa", "Corona", "Flores")): continue
        me = o.data; c = me.color_attributes.get("Col")
        if c is None: continue
        c = c.data; a = np.empty(len(me.vertices) * 4, np.float32); c.foreach_get("color", a); a = a.reshape(-1, 4); m = o.matrix_world; m3 = m.to_3x3()
        for j, v in enumerate(me.vertices):
            nn = (m3 @ v.normal).normalized(); q = Vector((0, 0, 1)).rotation_difference(nn).to_matrix(); p = m @ v.co + nn * .003; oc = 0
            for d, wt in zip(D, w):
                h = bv.ray_cast(p, q @ d, dist)
                if h[0] is not None: oc += wt * (1 - (h[3] / dist) ** .7)
            a[j, :3] *= suelo + (1 - suelo) * max(0., 1 - 1.15 * oc)
        c.foreach_set("color", a.ravel())
def limpia(o, ratio, ang=50):
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    if ratio < .985:
        m = o.modifiers.new("d", "DECIMATE"); m.ratio = float(ratio); m.use_collapse_triangulate = True; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="d")
    for p in o.data.polygons: p.use_smooth = True
    try: o.data.set_sharp_from_angle(angle=math.radians(ang))
    except Exception: pass
def une(s, nom):
    if any((o.matrix_world.translation - s[0].matrix_world.translation).length > 1e-5 for o in s):
        for o in s: o.data.transform(o.matrix_world); o.matrix_world = Matrix.Identity(4)
        bpy.context.view_layer.update()
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in s]; bpy.context.view_layer.objects.active = s[0]
    if len(s) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; o.name = nom; o.data.name = nom; return o
def horneado(M, r, C):
    """LOD2: sustituye canasto por mallas de altura con los mapas horneados."""
    import canasto, hornear; D = cv2.imread(os.path.join(L.TEX, "talla_horneada_altura_16bit.png"), -1).astype(np.float32) / 65535 * .30 - .06; al = cv2.imread(os.path.join(L.TEX, "talla_horneada_col.png"), -1)[..., 3] > 0; p = lambda n: os.path.join(L.TEX, "talla_horneada_" + n)
    m = L.material("TR_Talla_Horneada", (1, 1, 1), .35, 1, p("col.png"), p("nrm.jpg"), p("orm.jpg"), double=True); [setattr(l.from_socket.node, "name", l.from_socket.node.name) for l in ()]; Dm = np.where(al, D, np.nan); K = np.ones((21, 21), np.float32); s_ = cv2.filter2D(np.where(al, D, 0), -1, K); n_ = cv2.filter2D(al.astype(np.float32), -1, K); Ds = np.where(n_ > 0, s_ / np.maximum(n_, 1), -.01)
    for o in list(C.objects): bpy.data.objects.remove(o)
    A = np.array
    for nom, S, reps in (("fre", canasto.SF, [("Frontal", 1, None), ("Frontal", -1, None), ("Trasera", 1, -1), ("Trasera", -1, -1)]), ("lat", canasto.SL, [("Izquierda", 1, None), ("Izquierda", 1, -1), ("Derecha", -1, None), ("Derecha", -1, -1)]), ("esq", canasto.SE, [("Esquinas", 1, None), ("Esquinas", -1, None), ("Esquinas", 1, -1), ("Esquinas", -1, -1)])):
        u0, u1, x0 = hornear.PANOS[nom]; y0 = hornear.FILA[nom] * 1010; nu, nz = {"fre": (30, 22), "lat": (52, 22), "esq": (16, 24)}[nom]; u = np.linspace(u0 + .001, u1 - .002, nu); z = np.linspace(hornear.H0 + .005, hornear.H1 - .002, nz); U, Z = np.meshgrid(u, z); px = x0 + (U - u0) * hornear.PPM; py = y0 + (hornear.H1 - Z) * hornear.PPM; d = Ds[np.clip(py.astype(int), 0, 2047), np.clip(px.astype(int), 0, 2047)]; vis = cv2.dilate(al.astype(np.uint8), np.ones((45, 45)))[np.clip(py.astype(int), 0, 2047), np.clip(px.astype(int), 0, 2047)] > 0; uv = np.stack([px / 2048, 1 - py / 2048], -1).reshape(-1, 2)
        F = [(j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i) for j in range(nz - 1) for i in range(nu - 1) if vis[j:j + 2, i:i + 2].any()]
        for k, (nm, sx, sy) in enumerate(reps):
            W = S(np.stack([U, Z, d], -1).reshape(-1, 3)) * A([sx, 1, 1]); 
            if sy == -1: W = W * A([1, -1, 1]) + A([0, 2 * CY, 0])
            inv = (sx < 0) ^ (sy == -1); inv = inv ^ (nom == "lat"); mb = L.MB(f"Canasto_{nm}_{k}"); mb.add(W, [f[::-1] if inv else f for f in F], m, (1, 1, 1), uv); mb.build(C, auto=0)
    mb = L.MB("Canasto_Tapa"); pl = canasto.planta(); mb.add([(x * .97, CY + (y - CY) * .985, .664) for x, y in pl], [tuple(range(len(pl)))], M["fondo"], smooth=False); mb.build(C)
def lod(n):
    import enseres; enseres.QF = (2, 3, 3)[n]; M, r = construir((2, 2, 3)[n]); cs = {c.name: c for c in r.children}; R = {}
    if n == 2: horneado(M, r, cs["Canasto"])
    bpy.context.view_layer.update(); obs = [o for c in r.children for o in c.objects if o.type == "MESH"]; crudo = sum(tris(o) for o in obs)
    for c in r.children:
        s = [o for o in c.objects if o.type == "MESH"]; t = sum(tris(o) for o in s); k = min(1, PRES[n].get(c.name, 1e9) / max(1, t))
        for o in s: limpia(o, 1 if (n == 2 and c.name == "Canasto") or (n < 2 and any(q in o.name for q in ("_Corona", "_Tulipa"))) else k, 60 if c.name in ("Angeles", "Flores") else 48)
    ao([o for o in obs if not (n == 2 and o.name.startswith("Canasto_"))], (24, 14, 10)[n], .22)
    for c in r.children:
        s = [o for o in c.objects if o.type == "MESH"]
        if c.name not in SUELTOS and len(s) > 1: une(s, c.name if n == 0 else f"{c.name}")
        if c.name == "Iluminacion":
            for pre in ("Fanal_Del_Izq", "Fanal_Del_Der", "Fanal_Tras_Izq", "Fanal_Tras_Der", "Candelabro_Izquierdo", "Candelabro_Derecho"): v = [o for o in c.objects if o.type == "MESH" and o.name.startswith(pre)]; ll = [o for o in v if "Llama" in o.name]; une([o for o in v if o not in ll], pre); une(ll, pre + "_Llamas")["encendible"] = True
        if c.name in ("Flores", "Angeles", "Incensarios") and n: une(s, c.name)
    [o.data.validate() for c in r.children for o in c.objects if o.type == "MESH"]
    root = enraizar(r); root["lod"] = n; reduce_tex((1024, 1024, 512)[n]); f = os.path.join(MOD, f"trono-LOD{n}.glb"); gltf(f, [root, *root.children_recursive]); ms = [o for o in root.children_recursive if o.type == "MESH"]
    bpy.ops.wm.save_as_mainfile(filepath=f"/home/claude/ref/lod{n}.blend")
    return {"triangulos_origen": crudo, "triangulos": sum(tris(o) for o in ms), "mallas": len(ms), "primitivas": sum(len({p.material_index for p in o.data.polygons}) for o in ms), "bytes": os.path.getsize(f), "por_modulo": {c.name: sum(tris(o) for o in c.objects if o.type == "MESH") for c in r.children}}
def maestro():
    """Maestro de máxima resolución, un GLB (Draco) por módulo para poder abrirlos por separado."""
    M, r = construir(0); root = enraizar(r); R = {}; d = os.path.join(MOD, "maestro"); os.makedirs(d, exist_ok=True); caja = np.array([list(o.matrix_world @ Vector(c)) for o in root.children_recursive if o.type == "MESH" for c in o.bound_box])
    for c in r.children:
        ms = [o for o in c.objects if o.type == "MESH"]
        if not ms: continue
        g = [o for o in c.objects if o.name.startswith("Modulo_")]; f = os.path.join(d, f"trono-maestro-{c.name.lower()}.glb"); gltf(f, [root, *g, *ms], True); R[c.name] = {"triangulos": sum(tris(o) for o in ms), "piezas": len(ms), "bytes": os.path.getsize(f)}; print(c.name, R[c.name], flush=True)
    f = os.path.join(d, "trono-maestro-completo.glb"); gltf(f, [root, *root.children_recursive], True); R["Completo"] = {"triangulos": 0, "nota": "todos los módulos en un solo archivo", "bytes": os.path.getsize(f)}
    R["total"] = sum(v["triangulos"] for v in R.values()); R["caja_blender_m"] = [caja.min(0).round(3).tolist(), caja.max(0).round(3).tolist()]; return R
def blend(ql=1, nom="trono-maestro.blend"):
    M, r = construir(ql); root = enraizar(r); f = os.path.join(MOD, nom); bpy.ops.wm.save_as_mainfile(filepath=f, compress=True); bpy.ops.file.make_paths_relative(); bpy.ops.wm.save_as_mainfile(filepath=f, compress=True); return {"triangulos": sum(tris(o) for o in root.children_recursive if o.type == "MESH"), "bytes": os.path.getsize(f)}
def anclajes():
    M, r = construir(3); root = enraizar(r); R = {}
    v = lambda p: [round(p[0], 3), round(p[2], 3), round(-p[1], 3)]
    for o in root.children_recursive:
        if o.name.startswith("ANCLA_"): R[o.name] = {"posicion_xyz_gltf": v(o.matrix_world.translation), "giro_y_grados": round(math.degrees(o.matrix_world.to_euler().z), 1), **{k: x for k, x in o.items() if k != "_RNA_UI"}}
    piezas = {o.name: {"modulo": o.parent.name.replace("Modulo_", ""), "pivote_xyz_gltf": v(o.matrix_world.translation), "giro_y_grados": round(math.degrees(o.matrix_world.to_euler().z), 1)} for o in root.children_recursive if o.type == "MESH" and o.parent.name.replace("Modulo_", "") in SUELTOS}
    json.dump({"unidades": "metros", "ejes": "glTF: X derecha visto de frente, Y arriba, Z hacia el frente", "origen": "suelo, bajo el centro del trono, en reposo, apoyado sobre los varales (sin ruedas)", "altura_en_carga_m": {"desplazamiento_y": 1.45, "nota": "estimación: varal al hombro a 1,45 m"}, "anclajes": R, "piezas_desmontables": piezas}, open(os.path.join(MOD, "anclajes.json"), "w"), indent=1, ensure_ascii=False); return {"anclajes": len(R), "piezas": len(piezas)}
def colisiones():
    L.QL = 3; L.reset(); m = L.material("COL", (1, 0, 1), .9, 0); C = L.coll("Colisiones"); root = bpy.data.objects.new("Trono_Colisiones", None); bpy.context.scene.collection.objects.link(root); n = 0
    def caja(nom, x0, x1, y0, y1, z0, z1): mb = L.MB("COL_" + nom); V = [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]; mb.add(V, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m, smooth=False); mb.build(C, auto=0)
    def cil(nom, x, y, r0, r1, z0, z1, k=10): a = np.linspace(0, 2 * math.pi, k, endpoint=False); mb = L.MB("COL_" + nom); mb.add([(x + r * math.cos(t), y + r * math.sin(t), z) for r, z in ((r0, z0), (r1, z1)) for t in a], [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)] + [tuple(range(k))[::-1], tuple(range(k, 2 * k))], m, smooth=False); mb.build(C, auto=0)
    caja("Molduron", -1.165, 1.165, -.075, 4.255, -.148, 0); caja("Canasto", -1.05, 1.05, .16, 4.02, 0, .67); caja("Tablero", -.78, .78, .50, 3.68, .67, .872); cil("Columna_Mayor", .44, 2.28, .31, .21, .872, 3.022); cil("Columna_Rota", -.46, 3.20, .30, .22, .872, 1.95)
    for n_, x, y in (("Del_Izq", .885, .30), ("Del_Der", -.885, .30), ("Tras_Izq", .885, 3.88), ("Tras_Der", -.885, 3.88)): cil("Fanal_" + n_, x, y, .11, .09, .666, 1.34, 8)
    for n_, s in (("Izquierdo", 1), ("Derecho", -1)): x = sorted((s * .75, s * 1.05)); caja("Candelabro_" + n_, *x, CY - .74, CY + .74, .70, 1.66)
    for i, x in enumerate((-1.135, -.36, .36, 1.135)): caja(f"Varal_{i+1}", x - .12, x + .12, -1.22, 5.40, -.402, -.151)
    for o in C.objects: o.matrix_world = T0; o.parent = root
    bpy.context.view_layer.update(); f = os.path.join(MOD, "trono-colisiones.glb"); gltf(f, [root, *root.children]); return {"cuerpos": len(root.children), "triangulos": sum(tris(o) for o in root.children), "bytes": os.path.getsize(f)}
def hornea():
    import canasto, hornear; L.QL = 0; fr, la, fz, lz, ejF, ejL, esq = canasto.relieves(); b = lambda k: hornear.base_perfil(canasto.PROF, canasto.PROF2, *hornear.PANOS[k][:2]); P = {"fre": hornear.paño("fre", [fr, fz, ejF], b("fre")), "lat": hornear.paño("lat", [la, lz, ejL], b("lat")), "esq": hornear.paño("esq", [esq], None)}; hornear.atlas(P); return {k: [p["w"], p["h"], float(p["d"].max())] for k, p in P.items()}
if __name__ == "__main__":
    fr = os.path.join(MOD, "resumen.json")
    for p in sys.argv[1:]:
        t = time.time(); q = lod(int(p[3])) if p.startswith("lod") else dict(maestro=maestro, blend=blend, edicion=lambda: blend(2, 'trono-edicion.blend'), hornear=hornea, colisiones=colisiones, anclajes=anclajes)[p](); R = json.load(open(fr)) if os.path.exists(fr) else {}; R[p] = q; json.dump(R, open(fr, "w"), indent=1, ensure_ascii=False); print(p, q, round(time.time() - t), "s", flush=True)
