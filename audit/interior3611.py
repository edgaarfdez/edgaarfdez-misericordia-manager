import bpy,json,os,bmesh
bpy.ops.wm.read_factory_settings(use_empty=True)
mats={}
for i,o in enumerate(json.load(open('estancia.json'))):
 a=o['puntos']
 xyz=[(x,-z,y) for x,y,z in zip(*[iter(a)]*3)]
 faces=list(zip(*[iter(o['caras'] or range(len(xyz)))]*3))
 name=f"{o['nombre']} {i:03}"
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(xyz,[],faces)
 bm=bmesh.new()
 bm.from_mesh(mesh)
 bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00001)
 bm.to_mesh(mesh)
 bm.free()
 mesh.validate()
 obj=bpy.data.objects.new(name,mesh)
 obj['accion']=o['nombre']
 bpy.context.collection.objects.link(obj)
 color=tuple(o['color'])+(1,)
 if color not in mats:
  m=mats[color]=bpy.data.materials.new(name)
  m.diffuse_color=color
 mesh.materials.append(mats[color])
path=os.path.abspath('Vivienda-03611.blend')
bpy.ops.wm.save_as_mainfile(filepath=path,compress=True)
bpy.ops.wm.open_mainfile(filepath=path)
assert len(bpy.context.scene.objects)>60
assert all(o.data.polygons and all(p.area>1e-12 for p in o.data.polygons) for o in bpy.context.scene.objects)
print('Verificado',len(bpy.context.scene.objects),len(bpy.data.materials))
