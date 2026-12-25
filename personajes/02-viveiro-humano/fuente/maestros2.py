# Maestros editables de los clips nuevos: un .blend por talla con el esqueleto, los tres niveles de malla y las acciones. Parte de los GLB
# finales, así que también comprueba que se reimportan. python maestros.py carpeta_salida [tallas]
import bpy, sys, os, json
V1 = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "01-movimiento-humano"); A = os.environ.get("SALIDA_RAIZ", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); out = os.path.abspath(sys.argv[1]); os.makedirs(out, exist_ok=True); C = json.load(open(f"{A}/animaciones/catalogo.json"))["clips"]; R = {}
for t in sys.argv[2:] or ["hombre", "mujer", "robusto", "mayor", "mayora", "adolescente", "nino"]:
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = 30; arm = None
    for l in (0, 1, 2):
        antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{V1}/modelos/{t}-LOD{l}.glb", bone_heuristic="TEMPERANCE"); n = [o for o in bpy.data.objects if o not in antes]; col = bpy.data.collections.new(f"LOD{l}"); sc.collection.children.link(col); a = next(o for o in n if o.type == "ARMATURE")
        for o in n:
            if o.type == "MESH" and any(m.type == "ARMATURE" for m in o.modifiers):
                [c.objects.unlink(o) for c in o.users_collection]; col.objects.link(o); o.parent = arm or a
                for m in o.modifiers: m.object = arm or a if m.type == "ARMATURE" else m
        if arm: [bpy.data.objects.remove(o) for o in n if o.name in bpy.data.objects and (o == a or (o.type == "MESH" and not o.modifiers) or o.type == "EMPTY")]
        else: arm = a; arm.name = f"Esqueleto_{t}"
        if l: bpy.context.view_layer.layer_collection.children[f"LOD{l}"].hide_viewport = True; col.hide_render = True
    acc = {}
    for f in ("movimiento", "posturas", "gestos", "cotidiano", "transporte", "deporte", "culto"):
        antes, ob = set(bpy.data.actions), set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{A}/animaciones/{t}/{f}.glb", bone_heuristic="TEMPERANCE")
        for q in set(bpy.data.actions) - antes: acc[q.name] = q
        for o in set(bpy.data.objects) - ob: bpy.data.objects.remove(o)
    ok = 0
    for n, q in acc.items():
        b = n.split("_Esqueleto")[0]; b = next((k for k in sorted(C, key=len, reverse=True) if q.name == k or q.name.startswith(k + "_Root") or q.name.startswith(k + ".")), q.name); q.name = b; q.use_fake_user = True
        if b in C: q["descripcion"] = C[b]["descripcion"]; d = C[b]["tallas"].get(t, {}); q["ciclo"] = C[b]["ciclo"]; q["velocidad_m_s"] = d.get("velocidad_m_s", 0.); ok += abs((q.frame_range[1] - q.frame_range[0]) / 30 - d.get("duracion_s", -9)) < .06
        if hasattr(q, "use_cyclic") and b in C: q.use_cyclic = C[b]["ciclo"]
    arm.animation_data_create(); q = bpy.data.actions["trote"]; arm.animation_data.action = q
    if hasattr(arm.animation_data, "action_slot") and q.slots: arm.animation_data.action_slot = q.slots[0]
    sc.frame_start, sc.frame_end = 0, int(q.frame_range[1]) - 1; arm.show_in_front = True; p = f"{out}/viveiro-humano-{t}.blend"; [bpy.data.orphans_purge(do_recursive=True)]; bpy.ops.wm.save_as_mainfile(filepath=p, compress=True); R[t] = dict(acciones=len(acc), duracion_correcta=ok, huesos=len(arm.data.bones), mallas=[o.name for o in bpy.data.objects if o.type == "MESH"], KB=os.path.getsize(p) // 1024); print(t, R[t], flush=True)
json.dump(R, open(f"{out}/reimportacion.json", "w"), ensure_ascii=False, indent=1)
