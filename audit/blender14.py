import bpy,math
objects=[o for o in bpy.context.scene.objects if o.type=='MESH']
meshes={o.data for o in objects}
assert all(m.vertices and m.polygons for m in meshes)
assert all(math.isfinite(x) for o in objects for p in o.bound_box for x in p)
assert all(math.isfinite(x) for o in objects for row in o.matrix_world for x in row)
target=bpy.data.collections['Ponte da Misericordia · detalle'].objects
assert len([o for o in target if o.name.startswith('Bóveda')])==9
assert len([o for o in objects if o.name.startswith('Tramo_')])==23
assert len([o for o in objects if o.name.startswith('Marina_')])==12
assert all(o.data.materials and all(f.area>1e-9 for f in o.data.polygons) for o in target)
print('Objetos, mallas únicas y caras únicas',len(objects),len(meshes),sum(len(m.polygons) for m in meshes))
print('Ponte',len(target),'objetos,',sum(len(o.data.polygons) for o in target),'caras, 9 bóvedas, sin caras degeneradas')
