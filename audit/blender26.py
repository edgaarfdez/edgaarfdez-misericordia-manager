import bpy,json
O=[o for o in bpy.data.objects if o.type=='MESH']
assert len(O)==4515
assert all(x+str(i) in bpy.data.collections for x in 'ABCDEFGH' for i in range(1,9))
assert sum(o.name.startswith('Astra22_') for o in O)==30
assert sum(o.name.startswith('Astra21_') for o in O)==5
assert len([o for o in O if '187975700' in o.name])==1
assert all(len(o.data.polygons) for o in O)
print(len(O),len({o.data for o in O}),sum(len(m.polygons) for m in {o.data for o in O}))
print([c.name for c in bpy.data.collections if len(c.name)>2])
json.dump([o.name for o in O],open('audit/reg26/objetos.json','w'))
