"""Construye, guarda y exporta cada pieza. Uso: python exportar.py retablo|ecce-homo|clemencia|altar|peanas [...]
Por pieza: <pieza>.blend (editable), <pieza>-maestro.glb (Draco), <pieza>-LOD0/1/2.glb y glTF/<pieza>-LOD0.gltf."""
import json, math, os, shutil, sys, time
import numpy as np, bpy, bmesh, cv2
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
import lib as L, materiales
MOD = os.path.join(L.ROOT, "modelos"); os.makedirs(MOD, exist_ok=True)
PRES = {"retablo": (134000, 56000, 22000), "retablo-imagineria": (136000, 60000, 26000), "ecce-homo": (138000, 48000, 14000), "clemencia": (110000, 42000, 13000), "altar": (78000, 26000, 8000), "peana-ecce-homo": (3000, 1500, 600), "peana-clemencia": (3000, 1500, 600)}
RAIZ = {"retablo": "Retablo_Mayor", "retablo-imagineria": "Retablo_Mayor_Imagineria", "ecce-homo": "Santisimo_Ecce_Homo", "clemencia": "Nuestra_Senora_de_la_Clemencia", "altar": "Altar_Mayor", "peana-ecce-homo": "Peana_Ecce_Homo", "peana-clemencia": "Peana_Clemencia"}
# peso de detalle: qué conserva más malla al simplificar
PESO = [("Talla", 5), ("Ojos", 3), ("Barba", 2.2), ("Cabello", 1.8), ("Potencia", 1.6), ("Imagen", 2.5), ("Angel_", 1.7), ("Atico_Cristo", 2), ("Atico_Dios", 2), ("Atico_Virgen", 2), ("Virgen_con", 1.5), ("Estructura", 6), ("Tableros", 8), ("Molduras", 1.3), ("Fustes", 3), ("Plintos", 8), ("Cuerpo", 6), ("Escudo", 6), ("Pintura", 9), ("Manto", 3), ("Mantel", 3), ("Saya", 3), ("Pechera", 1.5), ("Pestanas", .8), ("Orejera", 1.2)]
GRUPOS = {"retablo": [("Arquitectura", ("Retablo_Estructura", "Retablo_Tableros", "Retablo_Molduras", "Retablo_Cartela", "Retablo_Escudo")), ("Columnas", ("Retablo_Columnas",)), ("Orejeras", ("Retablo_Orejera",)), ("Sagrario", ("Sagrario_",))],
          "retablo-imagineria": [("Asuncion", ("Asuncion_",)), ("Angeles_Calles", ("Angel_",)), ("Querubines_Arco", ("Arco_",)), ("Atico", ("Atico_",))],
          "ecce-homo": [("Talla", ("Ecce_Homo_Talla", "Ecce_Homo_Ojos", "Ecce_Homo_Pestanas", "Ecce_Homo_Dientes", "Ecce_Homo_Cabello", "Ecce_Homo_Barba")), ("Perizoma", ("Ecce_Homo_Perizoma",)), ("Cordones", ("Ecce_Homo_Cordones",)), ("Potencias", ("Ecce_Homo_Potencia",)), ("Columna", ("Ecce_Homo_Columna",))],
          "clemencia": [("Talla", ("Clemencia_Talla", "Clemencia_Ojos", "Clemencia_Pestanas", "Clemencia_Lagrimas")), ("Saya", ("Clemencia_Saya", "Clemencia_Fajin", "Clemencia_Puno")), ("Manto", ("Clemencia_Manto",)), ("Toca_y_Pechera", ("Clemencia_Toca", "Clemencia_Pechera")), ("Corona", ("Clemencia_Corona",)), ("Aro_de_Estrellas", ("Clemencia_Aro",)), ("Corazon_y_Punal", ("Clemencia_Corazon",)), ("Panuelo", ("Clemencia_Panuelo",)), ("Rosario", ("Clemencia_Rosario",))],
          "altar": [("Mesa_del_Retablo", ("Mesa_Retablo",)), ("Altar_Exento", ("Altar_Exento",)), ("Cruz", ("Altar_Cruz",)), ("Candeleros_Laton", ("Altar_Candelero",)), ("Candeleros_Plata", ("Candelero_Plata",)), ("Retablito_Izquierdo", ("Retablito_I",)), ("Retablito_Derecho", ("Retablito_D",)), ("Lampara", ("Lampara",)), ("Atril_Aguila", ("Atril",))],
          "peana-ecce-homo": [("Peana_y_Arca", ("Peana_Ecce",))], "peana-clemencia": [("Mesa", ("Peana_Clem",))]}

def construir(p, ql=0):
    L.QL = ql; L.reset(); M = materiales.materiales()
    if p == "retablo": import retablo, imagineria; rt = retablo.build(M); imagineria.build(M, rt, ("expositor",))
    if p == "retablo-imagineria": import imagineria; imagineria.build(M, L.coll("Retablo_Mayor"), ("imagenes",))
    if p == "ecce-homo": import ecce_homo; ecce_homo.build(M)
    if p == "clemencia": import clemencia; clemencia.build(M)
    if p == "altar" or p.startswith("peana"):
        import clemencia, altar; clemencia.bordado_tex(); altar.build(M) if p == "altar" else altar.peanas(M, L.coll("Peanas"))
        if p.startswith("peana"): [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if ("Clemencia" in o.name) != ("clemencia" in p)]
    for m in list(bpy.data.materials):
        if not m.users: bpy.data.materials.remove(m)

def tris(o): o.data.calc_loop_triangles(); return len(o.data.loop_triangles)

def ao(obs, n=26, dist=.28, suelo=.30):
    """Oclusión ambiental por vértice, multiplicada en el color."""
    V, F, k = [], [], 0
    for o in obs: v = [tuple(x.co) for x in o.data.vertices]; V += v; F += [tuple(i + k for i in p.vertices) for p in o.data.polygons]; k += len(v)
    bv = BVHTree.FromPolygons(V, F); i = np.arange(n) + .5; ph = np.arccos(1 - i / n * .97); th = np.pi * (1 + 5 ** .5) * i; D = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); w = D[:, 2] ** .6; w /= w.sum()
    for o in obs:
        me = o.data; c = me.color_attributes["Col"].data; a = np.empty(len(me.vertices) * 4, np.float32); c.foreach_get("color", a); a = a.reshape(-1, 4)
        for j, v in enumerate(me.vertices):
            nn = v.normal; q = Vector((0, 0, 1)).rotation_difference(nn).to_matrix(); p = v.co + nn * .0025; oc = 0
            for d, wt in zip(D, w):
                h = bv.ray_cast(p, q @ Vector(d), dist)
                if h[0] is not None: oc += wt * (1 - (h[3] / dist) ** .7)
            a[j, :3] *= suelo + (1 - suelo) * max(0., 1 - 1.15 * oc)
        c.foreach_set("color", a.ravel())

def reduce_tex(px):
    d = f"/tmp/tex{px}"; os.makedirs(d, exist_ok=True); keep = {}
    for im in bpy.data.images:
        if not im.filepath: continue
        s = bpy.path.abspath(im.filepath); keep[im.name] = im.filepath; q = os.path.join(d, os.path.basename(s)); a = cv2.imread(s, cv2.IMREAD_UNCHANGED); h, w = a.shape[:2]; k = min(1, px / max(h, w)); a = cv2.resize(a, (max(1, int(w * k)), max(1, int(h * k))), interpolation=cv2.INTER_AREA); cv2.imwrite(q, a, [cv2.IMWRITE_JPEG_QUALITY, 88]); im.filepath = q; im.reload()
    return keep

GT = os.environ.get("GLTF_TRANSFORM", "/home/claude/tools/node_modules/.bin/gltf-transform")
def compacta(f, modo):
    """maestro: Draco. juego: soldado y cuantización (KHR_mesh_quantization, sin decodificador en three.js)."""
    import subprocess; t = f + ".tmp.glb"
    for c in ([["draco", "--quantize-position", "16", "--quantize-color", "10"]] if modo == "maestro" else [["weld"], ["quantize", "--quantize-position", "16", "--quantize-normal", "10", "--quantize-texcoord", "14", "--quantize-color", "8"]]): subprocess.run([GT, c[0], f, t, *c[1:]], check=True, stdout=subprocess.DEVNULL); os.replace(t, f)

def gltf(path, sel, fmt="GLB", draco=False):
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in sel]; bpy.context.view_layer.objects.active = sel[0]
    bpy.ops.export_scene.gltf(filepath=path, export_format=fmt, use_selection=True, export_yup=True, export_apply=False, export_extras=True, export_vertex_color="ACTIVE", export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True, export_image_format="AUTO", export_draco_mesh_compression_enable=draco, export_draco_mesh_compression_level=6, export_draco_position_quantization=16, export_draco_normal_quantization=11, export_draco_texcoord_quantization=13, export_draco_color_quantization=10, export_animations=False, export_texture_dir="texturas" if fmt == "GLTF_SEPARATE" else "")

def libre(nombre, salvo=None):
    """Evita sufijos .001: aparta del nombre definitivo al objeto que lo ocupe."""
    o = bpy.data.objects.get(nombre)
    if o and o is not salvo: o.name = "_" + nombre

def lod(p, n, meta):
    construir(p, (2, 3, 3)[n] if p == "retablo-imagineria" else n + 1); src = [o for o in bpy.data.objects if o.type == "MESH"]; crudo = sum(tris(o) for o in src); obj = PRES[p][n]; obs = []; W = []
    for o in src:
        c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); bm = bmesh.new(); bm.from_mesh(c.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(c.data); bm.free(); c["src"] = o.name; obs.append(c); W.append(next((w for k, w in PESO if k in o.name), 1.0))
    T = np.array([len(o.data.polygons) for o in obs], float); cu = np.array(["_Talla" in o["src"] and o["src"].endswith("_Talla") for o in obs])
    if cu.any():   # titulares: la malla anatómica absorbe la reducción; el resto ya nace ligero
        ot = T[~cu].sum(); k = min(1, .72 * obj / ot); A_ = np.where(cu, np.minimum(T, (obj - ot * k) * T / T[cu].sum()), T * k)
    else:   # los planos de arquitectura no se diezman (perderían caras visibles); absorbe la talla
        fj = np.array([any(k in o["src"] for k in ("Estructura", "Tableros", "Plintos", "Cuerpo", "Mesa", "Pintura")) for o in obs]) | (T < 60)
        if T[fj].sum() > .5 * obj: fj = T < 60
        print("intactos", int(T[fj].sum()), "de", obj, flush=True); A_ = np.where(fj, T, T * min(1, (obj - T[fj].sum()) / max(1, T[~fj].sum())))
    for o, t, a in zip(obs, T, A_):
        if a >= t * .985: continue
        if "Talla" in o["src"] and not p.startswith("retablo"):   # la cabeza conserva mucha más malla que el cuerpo
            zt = max(v.co.z for v in o.data.vertices); g = o.vertex_groups.new(name="d"); mn = np.array(o.get("manos", [])).reshape(-1, 3); pw = lambda c: .04 if c.z > zt - .30 else (.12 if any(np.linalg.norm(np.array(c) - q) < .13 for q in mn) else 1.0); [g.add([v.index], pw(v.co), "REPLACE") for v in o.data.vertices]
        m = o.modifiers.new("d", "DECIMATE"); m.ratio = float(a / t); m.use_collapse_triangulate = True
        if o.vertex_groups: m.vertex_group = "d"; m.vertex_group_factor = 1.0
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier="d")
    for o in obs:
        if o.vertex_groups: o.vertex_groups.clear()
        for pl in o.data.polygons: pl.use_smooth = True
        try: o.data.set_sharp_from_angle(angle=math.radians(48))
        except Exception: pass
    ao(obs, 26 if n < 2 else 14, .28 if p.startswith("retablo") else .20)
    libre(RAIZ[p] + ("" if n == 0 else f"_LOD{n}"))
    root = bpy.data.objects.new(RAIZ[p] + ("" if n == 0 else f"_LOD{n}"), None); bpy.context.scene.collection.objects.link(root); [root.__setitem__(k, v) for k, v in meta.items()]; root["lod"] = n; out = [root]
    nom = [o["src"] for o in obs]
    fuera = [q for q in nom if not any(q.startswith(pre) for _, pre in GRUPOS[p])]; assert not fuera, f"piezas sin grupo: {fuera}"
    for g, pre in GRUPOS[p]:
        s = [o for o, q in zip(obs, nom) if q.startswith(pre)]
        if not s: continue
        bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in s]; bpy.context.view_layer.objects.active = s[0]
        if len(s) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; libre(g if n == 0 else f"{g}_LOD{n}", o); o.name = g if n == 0 else f"{g}_LOD{n}"; o.data.name = o.name; o.parent = root
        if "src" in o: del o["src"]
        out.append(o)
    keep = reduce_tex((1024, 512, 256)[n]); f = os.path.join(MOD, f"{p}-LOD{n}.glb"); gltf(f, out); compacta(f, "juego")
    if n == 0: d = os.path.join(MOD, "gltf", p); shutil.rmtree(d, ignore_errors=True); os.makedirs(d); gltf(os.path.join(d, f"{p}-LOD0.gltf"), out, "GLTF_SEPARATE")
    for im in bpy.data.images:
        if im.name in keep: im.filepath = keep[im.name]; im.reload()
    r = {"triangulos_antes_de_reducir": crudo, "triangulos": sum(tris(o) for o in out[1:]), "primitivas": sum(len({pl.material_index for pl in o.data.polygons}) for o in out[1:]), "bytes": os.path.getsize(f)}
    for o in out: bpy.data.objects.remove(o)
    return r

META = {"retablo": {"patrimonio": "Retablo mayor de la Asunción de la Virgen", "autoria": "atribuido a Juan Sarmiento", "estado": "reconstruido"}, "retablo-imagineria": {"patrimonio": "Imaginería del retablo mayor", "estado": "reconstruido"}, "ecce-homo": {"patrimonio": "Santísimo Ecce-Homo de la Misericordia", "autoria": "anónimo, s. XVII", "estado": "reconstruido", "configuracion": "capilla, presentación 2026"}, "clemencia": {"patrimonio": "Nuestra Señora de la Clemencia", "autoria": "Francisco Gijón, 2004", "estado": "reconstruido", "configuracion": "capilla: saya granate y manto con orla"}, "altar": {"patrimonio": "Altar mayor y ajuar", "estado": "reconstruido"}, "peana-ecce-homo": {"patrimonio": "Peana del Santísimo Ecce-Homo", "estado": "reconstruido"}, "peana-clemencia": {"patrimonio": "Mesa de Nuestra Señora de la Clemencia", "estado": "reconstruido"}}
if __name__ == "__main__":
    fr = os.path.join(MOD, "resumen.json"); R = json.load(open(fr)) if os.path.exists(fr) else {}
    bpy.context.preferences.filepaths.save_version = 0
    for p in sys.argv[1:]:
        t = time.time(); construir(p); bpy.context.preferences.filepaths.save_version = 0; src = [o for o in bpy.data.objects if o.type == "MESH"]; b = np.array([v.co for o in src for v in o.data.vertices]); r = {"maestro": {"triangulos": sum(tris(o) for o in src), "objetos": len(src), "materiales": len(bpy.data.materials)}, "caja_m": {"min_xyz_blender": b.min(0).round(3).tolist(), "max_xyz_blender": b.max(0).round(3).tolist()}}
        for o in src: o["pieza"] = META[p]["patrimonio"]
        bl = os.path.join(MOD, f"{p}.blend"); bpy.ops.wm.save_as_mainfile(filepath=bl, compress=True); bpy.ops.file.make_paths_relative(); bpy.ops.wm.save_as_mainfile(filepath=bl, compress=True)
        g = os.path.join(MOD, f"{p}-maestro.glb"); gltf(g, src); compacta(g, "maestro"); r["maestro"].update(bytes_glb=os.path.getsize(g), bytes_blend=os.path.getsize(bl)); print(p, "maestro", time.time() - t, r, flush=True)
        for n in range(3): r[f"LOD{n}"] = lod(p, n, META[p]); print(p, n, r[f"LOD{n}"], round(time.time() - t), flush=True)
        R[p] = r; json.dump(R, open(fr, "w"), indent=1, ensure_ascii=False)
