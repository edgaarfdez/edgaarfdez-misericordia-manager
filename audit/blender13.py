import bpy,math
objects=[o for o in bpy.context.scene.objects if o.type=='MESH']
meshes={o.data for o in objects}
assert all(m.polygons and m.vertices for m in meshes)
assert all(math.isfinite(x) for o in objects for p in o.bound_box for x in p)
assert all(math.isfinite(x) for o in objects for row in o.matrix_world for x in row)
target=[o for o in objects if o.name.startswith('Tramo_') or o.name=='Ledesma_Misericordia']
assert len(target)==24 and all(o.data.materials for o in target)
print('Objetos, mallas únicas y caras únicas',len(objects),len(meshes),sum(len(m.polygons) for m in meshes))
print('Caras de área < 1e-9 en 23 edificios y paseo',sum(p.area<1e-9 for o in target for p in o.data.polygons))
