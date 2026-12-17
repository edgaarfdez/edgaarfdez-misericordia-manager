import bpy, sys
bpy.ops.wm.open_mainfile(filepath="/home/claude/cap/out/Interior-Misericordia.blend")
def exp(path):
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_apply=True, export_yup=True,
                              export_image_format='JPEG', export_jpeg_quality=85, use_visible=False)
exp("/home/claude/cap/out/Interior-Misericordia.glb")
# versión optimizada para el juego: diezmado de volúmenes orgánicos y torneados densos, sin tocar patrimonio identificable
for o in bpy.data.objects:
    if o.type != 'MESH': continue
    n = len(o.data.polygons)
    if n > 1500 and not o.name.startswith(("muro", "suelo", "boveda", "cupula")):
        md = o.modifiers.new("opt", 'DECIMATE'); md.ratio = 0.45 if "nubes" in o.name else 0.6
bpy.context.scene.render.resolution_percentage = 100
for img in bpy.data.images:
    if img.size[0] > 512 and img.name not in ("dome_painting.png", "divina_misericordia.png"): img.scale(512, 512)
exp("/home/claude/cap/out/Interior-Misericordia-juego.glb")
tot = sum(len(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons) for o in bpy.data.objects if o.type == 'MESH')
print("OPT_FACES", tot)
