# Genera dist/capilla-interior.blend a partir del GLB maestro, con una colección de Blender
# por cada colección del módulo (Arquitectura, Pavimento, Bovedas, Coro, Rejeria, Retablo, Altar,
# Imagineria, Mobiliario, Decoracion, Iluminacion, ElementosInteractivos).
# Uso: python make-blend.py <capilla-interior.glb> <salida.blend>   (requiere el módulo bpy)
import sys
import bpy

glb, out = sys.argv[-2], sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 1.0

root = bpy.data.objects.get("Capilla_Interior")
if root is None:
    raise SystemExit("No se encuentra el nodo Capilla_Interior en el GLB")
top = bpy.data.collections.new("Capilla_Interior")
scene.collection.children.link(top)

def move_tree(obj, coll):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    coll.objects.link(obj)
    for ch in obj.children:
        move_tree(ch, coll)

for c in list(root.users_collection):
    c.objects.unlink(root)
top.objects.link(root)
counts = {}
for child in sorted(root.children, key=lambda o: o.name):
    coll = bpy.data.collections.new(child.name)
    top.children.link(coll)
    move_tree(child, coll)
    counts[child.name] = sum(1 for o in coll.objects if o.type == "MESH")

# Notas de origen en la escena
scene["capilla_origen"] = "Origen = centro de la planta OSM 186001860; Y del juego = Z de Blender; pavimento de la nave en Z=0 (en el juego, Y=0,30)."
try:
    bpy.ops.file.pack_all()
except Exception as e:  # sin imágenes externas no hay nada que empaquetar
    print("pack_all:", e)
bpy.ops.wm.save_as_mainfile(filepath=out, compress=True)
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
tris = 0
for o in meshes:
    me = o.data
    me.calc_loop_triangles()
    tris += len(me.loop_triangles)
print({"colecciones": counts, "mallas": len(meshes), "triangulos": tris, "luces": sum(1 for o in bpy.data.objects if o.type == "LIGHT"), "materiales": len(bpy.data.materials), "imagenes": len(bpy.data.images)})
