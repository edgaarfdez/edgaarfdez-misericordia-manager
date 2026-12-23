# Reimporta cada GLB en Blender y comprueba escala, módulos, huesos, animaciones y texturas.
import bpy, glob, os, json, sys
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "modelos"); from cuerpo import TALLAS; R = {}; mal = 0
for p in sorted(glob.glob(M + "/*.glb")):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=p); O = bpy.data.objects; me = [o for o in O if o.type == "MESH" and "modulo" in o]; z = [(o.matrix_world @ v.co).z for o in me if o["modulo"] in ("Zapatos", "Guantes", "Capuz_Caido") for v in o.data.vertices]; h = max(z) - min(z) if z else None; e = TALLAS[os.path.basename(p).split("-")[1].split(".")[0]][0]; arm = [o for o in O if o.type == "ARMATURE"]; im = [i for i in bpy.data.images if i.type == "IMAGE" and i.size[0] == 0]; pesos = all(o.vertex_groups for o in me); ok = len(arm) == 1 and not im and pesos and (h is None or abs(h - e) < .05); mal += not ok
    R[os.path.basename(p)] = dict(ok=ok, modulos=len(me), huesos=len(arm[0].data.bones), alto_sin_capirote_m=h and round(h, 3), animaciones=len(bpy.data.actions), imagenes_rotas=len(im)); print(os.path.basename(p), R[os.path.basename(p)])
json.dump(R, open(M + "/verificacion-glb.json", "w"), indent=1); print("FALLOS", mal)
