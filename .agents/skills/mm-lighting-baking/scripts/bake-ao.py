"""Hornea oclusión ambiental en Cycles (CPU) y comprueba que hay contraste. Uso: python bake-ao.py [salida.png]"""
import bpy, sys
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.device = 'CPU'
bpy.ops.mesh.primitive_plane_add(size=4); suelo = bpy.context.object
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, .5))
img = bpy.data.images.new('ao', 64, 64)
mat = bpy.data.materials.new('m'); mat.use_nodes = True
n = mat.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img; mat.node_tree.nodes.active = n
suelo.data.materials.append(mat)
bpy.ops.object.select_all(action='DESELECT'); suelo.select_set(True); bpy.context.view_layer.objects.active = suelo
bpy.ops.object.bake(type='AO', margin=2)
px = list(img.pixels)[0::4]
assert min(px) < .6 and max(px) > .9, (min(px), max(px))
print('OK AO min %.2f max %.2f' % (min(px), max(px)))
if len(sys.argv) > 1: img.filepath_raw = sys.argv[1]; img.file_format = 'PNG'; img.save()
