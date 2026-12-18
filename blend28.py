import os,bpy,json
D=json.load(open('lodeiro28.json'))
names=set(o.name for o in bpy.data.objects)
for k in D['models']:
 o=bpy.data.objects['Urbano26_'+k]
 names.remove(o.name)
 bpy.data.objects.remove(o,do_unlink=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath('lodeiro28.glb'))
for n in ['A6','A7','B6','Viario']:
 c=bpy.data.collections.new('Viveiro 0280 · '+n)
 bpy.context.scene.collection.children.link(c)
 for o in list(bpy.data.objects):
  if o.name.startswith('Lodeiro28_'+n):
   for old in list(o.users_collection):old.objects.unlink(o)
   c.objects.link(o)
   if n!='Viario':
    bpy.data.collections[n].objects.link(o)
    k=o.name.split('_')[2]
    o['id_osm']=k;o['cuadricula']=n;o['perfil']=['Centro Comarcal','Gadis','Equipamiento en L','Marina','Casino','Anexo sur','Anexo norte'][D['models'][k]['i']]
    o['fuente']='OSM · Catastro INSPIRE · IGN PNOA · interpretación 0.28'
assert names.issubset(set(bpy.data.objects.keys()))
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('Misericordia-Viveiro-0280.blend'),compress=True)
