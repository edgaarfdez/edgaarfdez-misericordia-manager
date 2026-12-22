"""Exporta maestro y niveles de detalle. Uso: python exportar.py maestro lod0 lod1 lod2"""
import bpy, os, sys, json, subprocess, cv2, math, numpy as np
import construir as K
MOD = os.path.join(K.AQUI, "..", "modelos"); os.makedirs(MOD, exist_ok=True); GT = os.environ.get("GLTF_TRANSFORM", "/home/claude/tools/node_modules/.bin/gltf-transform")
# nodo -> prefijos de los objetos que reúne
G = {"trono": [("Mesa_y_Fondo", ("Mesa_y_Fondo",)), ("Canastilla_Frente", ("Friso_Frontal",)), ("Canastilla_Costado_Derecho", ("Costado_Derecho",)), ("Canastilla_Costado_Izquierdo", ("Costado_Izquierdo",)), ("Canastilla_Esquinas", ("Esquina_Frontal", "Esquina_Trasera")), ("Canastilla_Escudos", ("Medallon_",)), ("Canastilla_Cresterias", ("Cresteria_", "Borde_")), ("Canastilla_Trasera", ("Trasera_",)), ("Llamador", ("Llamador",)), *[(f"Varal_{i}", (f"Viga_{i}", f"Remate_Frontal_{i}", f"Remate_Trasero_{i}")) for i in (1, 2, 3, 4)], ("Peana_Virgen", ("Peana_Virgen",)), ("Peana_San_Juan", ("Peana_San",)), ("Peana_Magdalena", ("Peana_Mag",)), ("Candeleros", ("Candelero_",)), ("Cirios_Candeleria", ("Cirio_",)), ("Llamas_Candeleria", ("Llama_",)),
      *[(f"Candelabro_{l}_{q}", (f"Candelabro_{l}_{q}",)) for l in ("Derecho", "Izquierdo") for q in ("Metal", "Guardabrisas", "Cirios", "Llamas")], ("Anforas", ("Anfora_",)), ("Imagen_de_Plata", ("Imagen_de_Plata",))], "exorno": [(n, (n,)) for n in ("Ramo_Anfora_1", "Ramo_Anfora_2", "Ramo_Anfora_3", "Ramo_Anfora_4", "Esquina_Floral_Izquierda", "Esquina_Floral_Derecha", "Cordon_Frontal_Izquierda", "Cordon_Frontal_Derecha", "Hilera_Costado_Izquierda", "Hilera_Costado_Derecha")]}
RAIZ = {"trono": "Trono_Clemencia", "exorno": "Exorno_Clemencia_2026"}
PX = {"maestro": {"orfebreria_nrm.jpg": 8192, "orfebreria_col.png": 4096, "orfebreria_orm.jpg": 4096, "*": 2048}, 0: {"orfebreria_nrm.jpg": 4096, "orfebreria_col.png": 2048, "orfebreria_orm.jpg": 2048, "*": 512}, 1: {"orfebreria_nrm.jpg": 2048, "orfebreria_col.png": 1024, "orfebreria_orm.jpg": 1024, "*": 256}, 2: {"orfebreria_nrm.jpg": 1024, "orfebreria_col.png": 512, "orfebreria_orm.jpg": 512, "*": 128}}
def texturas(n):
    d = f"/tmp/tex_{n}"; os.makedirs(d, exist_ok=True)
    for im in bpy.data.images:
        if not im.filepath: continue
        s = os.path.normpath(bpy.path.abspath(im.filepath)); b = os.path.basename(s); a = cv2.imread(s, cv2.IMREAD_UNCHANGED); px = PX[n].get(b, PX[n]["*"]); f = min(1, px / a.shape[0])
        if f < 1: a = cv2.resize(a, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
        if a.ndim == 3 and a.shape[2] == 4: a[..., 3] = np.where(a[..., 3] > 110, 255, 0); a = cv2.merge([*cv2.split(a)])
        im.filepath = os.path.join(d, b); cv2.imwrite(im.filepath, a, [cv2.IMWRITE_JPEG_QUALITY, 90] if b.endswith('jpg') else [cv2.IMWRITE_PNG_COMPRESSION, 9]); im.reload()
def gltf(f, sel):
    bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in sel]; bpy.context.view_layer.objects.active = sel[0]
    bpy.ops.export_scene.gltf(filepath=f, export_format="GLB", use_selection=True, export_yup=True, export_extras=True, export_vertex_color="MATERIAL", export_image_format="AUTO", export_animations=False, export_apply=False)
def gt(f, *c): t = f + ".t.glb"; subprocess.run([GT, c[0], f, t, *c[1:]], check=True, stdout=subprocess.DEVNULL); os.replace(t, f)
def junta(p, suf):
    todo = [o.name for o in bpy.data.objects if o.type == "MESH"]; r = bpy.data.objects.new(RAIZ[p] + suf, None); bpy.context.scene.collection.objects.link(r); out = [r]; r["recurso"] = RAIZ[p]; r["escala"] = "metros, 1:1"; r["origen"] = "centro de la planta, cara inferior de los varales"
    for n, pre in G[p]:
        s = [bpy.data.objects[q] for q in todo if q.startswith(pre)]; assert s, n; todo = [q for q in todo if not q.startswith(pre)]
        for o in s: o.data = o.data.copy(); o.data.transform(o.matrix_world); o.matrix_world = K.ident
        bpy.ops.object.select_all(action="DESELECT"); [o.select_set(True) for o in s]; bpy.context.view_layer.objects.active = s[0]
        if len(s) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active
        # pivote propio: centro de la base de cada componente
        b = np.array([v.co for v in o.data.vertices]); c = np.array([(b[:, 0].min() + b[:, 0].max()) / 2, (b[:, 1].min() + b[:, 1].max()) / 2, b[:, 2].min()]); o.data.transform(K.Matrix.Translation(-K.Vector(c))); o.location = c; o.name = n + suf; o.data.name = n + suf; o.parent = r
        o["componente"] = n; out.append(o)
        if n.startswith(("Llama", "Candelabro")) and "Llamas" in n: o["interruptor"] = "visible = encendido"
        if n in ("Canastilla_Trasera", "Llamador"): o["verificado"] = False
    if p == "trono":
        for e in [o for o in bpy.data.objects if o.type == "EMPTY" and o is not r]: e.parent = r; out.append(e)
    fal = [o.name for o in bpy.data.objects if o.type == "MESH" and o not in out]; assert not fal, fal
    return out
def datos(out, f): m = [o for o in out if o.type == "MESH"]; return dict(triangulos=sum(K.tris(o) for o in m), nodos=len(m), primitivas=sum(len({q.material_index for q in o.data.polygons}) for o in m), bytes=os.path.getsize(f))
if __name__ == "__main__":
    fr = os.path.join(MOD, "resumen.json"); R = json.load(open(fr)) if os.path.exists(fr) else {}
    for a in sys.argv[1:]:
        if a == "maestro":
            K.construye(0); bpy.context.preferences.filepaths.save_version = 0; bl = os.path.join(MOD, "trono-clemencia-maestro.blend"); ms = [o for o in bpy.data.objects if o.type == "MESH"]; b = np.array([o.matrix_world @ v.co for o in ms for v in o.data.vertices]); mall = {o.data.name for o in ms}
            bpy.ops.wm.save_as_mainfile(filepath=bl, compress=True); bpy.ops.file.make_paths_relative(); bpy.ops.wm.save_as_mainfile(filepath=bl, compress=True); texturas("maestro"); f = os.path.join(MOD, "trono-clemencia-maestro.glb"); gltf(f, list(bpy.data.objects)); gt(f, "draco", "--quantize-position", "16"); R["maestro"] = dict(triangulos=sum(K.tris(o) for o in ms), objetos=len(ms), mallas_unicas=len(mall), triangulos_unicos=sum(K.tris(next(o for o in ms if o.data.name == n)) for n in mall), bytes_glb=os.path.getsize(f), bytes_blend=os.path.getsize(bl), caja=[b.min(0).round(3).tolist(), b.max(0).round(3).tolist()]); print(a, R["maestro"], flush=True)
        else:
            n = int(a[-1]); suf = "" if n == 0 else f"_LOD{n}"
            for p in ("trono", "exorno"):
                K.construye(n + 1, (p,)); texturas(n); out = junta(p, suf); f = os.path.join(MOD, f"{p}-clemencia-LOD{n}.glb"); gltf(f, out); gt(f, "weld"); gt(f, "quantize", "--quantize-position", "16", "--quantize-normal", "10", "--quantize-texcoord", "14"); R.setdefault(p, {})[f"LOD{n}"] = datos(out, f); print(p, n, R[p][f"LOD{n}"], flush=True)
        json.dump(R, open(fr, "w"), indent=1)
