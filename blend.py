import os,bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath('local.glb'))
for name in ['canteria','galeria','villa','patio','miradores','aulas','pabellon']:
 assert name in bpy.data.objects,name
for obj in bpy.context.scene.objects:
 if obj.name in ['Clemencia','nave','EcceHomo','ArcoEntrada','ArcoAltar','ribs','inside','grille','ceiling']:
  for o in obj.children_recursive:o.hide_set(True);o.hide_render=True
town=[o for o in bpy.context.scene.objects if o.name.startswith('Tramo_')]
assert len(town)==23 and all(len(o.data.polygons) for o in town)
assert 'Ledesma_Misericordia' in bpy.data.objects
import sys
sys.path.insert(0,os.getcwd())
from ponte14 import addbridge
import json
assert addbridge(1)==json.load(open('ponte1.json'))
c=bpy.data.collections.new('Marina · accesos y orillas')
bpy.context.scene.collection.children.link(c)
for o in list(bpy.data.objects):
 if o.name.startswith('Marina_') or o.name=='Porta_Carlos_V':
  for col in list(o.users_collection):col.objects.unlink(o)
  c.objects.link(o)
water=bpy.data.objects['Marina_Auga']
m=bpy.data.materials.new('Landro · agua');m.use_nodes=True
bs=m.node_tree.nodes.get('Principled BSDF')
bs.inputs['Base Color'].default_value=(.027,.158,.17,1)
bs.inputs['Roughness'].default_value=.21
bs.inputs['IOR'].default_value=1.333
nodes=m.node_tree.nodes;links=m.node_tree.links
noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=2.4
tc=nodes.new('ShaderNodeTexCoord');links.new(tc.outputs['Object'],noise.inputs['Vector'])
bump=nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.06
links.new(noise.outputs['Fac'],bump.inputs['Height']);links.new(bump.outputs['Normal'],bs.inputs['Normal'])
water.data.materials.clear();water.data.materials.append(m)
bpy.ops.object.select_all(action='DESELECT')
c=bpy.data.collections.new('Astra 0210 · H7 H8')
bpy.context.scene.collection.children.link(c)
for o in list(bpy.data.objects):
 if o.name.startswith('Astra21_'):
  for col in list(o.users_collection):col.objects.unlink(o)
  c.objects.link(o)
assert len(c.objects)==5
for cell in ['B7','B8','C8','Viario']:
 c=bpy.data.collections.new('Astra 0220 · '+cell)
 bpy.context.scene.collection.children.link(c)
 for o in list(bpy.data.objects):
  if o.name.startswith('Astra22_'+cell):
   for col in list(o.users_collection):col.objects.unlink(o)
   c.objects.link(o)
 assert len(c.objects)
# Aplicar la distribución del maestro sin sobrescribir el original.
layout=json.load(open('colecciones26.json'))
root=bpy.context.scene.collection
grid=bpy.data.collections.new("Viveiro · 64 cuadrículas");root.children.link(grid)
for name in layout:
 if name not in bpy.data.collections:
  col=bpy.data.collections.new(name)
  parent=bpy.data.collections.get('Viveiro · 64 cuadrículas') if len(name)==2 else None
  (parent or root).children.link(col)
for name,names in layout.items():
 col=bpy.data.collections[name]
 for n in names:
  o=bpy.data.objects.get(n)
  if o and n not in col.objects:col.objects.link(o)
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Revision-0260.blend'),compress=True)
