exec(open('audit/blender20.py').read())
new=bpy.data.collections['Astra 0210 · H7 H8'].objects
assert len(new)==5
for o in new:
 print(o.name,len(o.data.polygons),sum(f.area<1e-10 for f in o.data.polygons))
 assert o.data.materials and len(o.data.polygons)>0
