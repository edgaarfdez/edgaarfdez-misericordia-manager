import os,bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath('local.glb'))
for name in ['canteria','galeria','villa','patio','miradores','aulas','pabellon']:
 assert name in bpy.data.objects,name
for obj in bpy.context.scene.objects:
 if obj.name in ['Clemencia','nave','EcceHomo','ArcoEntrada','ArcoAltar','ribs','inside','grille','ceiling']:
  for o in obj.children_recursive:o.hide_set(True);o.hide_render=True
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Misericordia-0111.blend'),compress=True)
