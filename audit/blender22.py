exec(open('audit/blender21.py').read())
d=json.load(open('norte22.json'))
fresh=[o for o in objects if o.name.startswith('Astra22_')]
assert len(objects)==4414+len(fresh)
for id,m in d['models'].items():
 prefix='Astra22_'+m['cell']+'_'+id+'_'
 o=bpy.data.objects[prefix+'fachada']
 assert len(o.users_collection)==1 and o.users_collection[0].name.endswith(m['cell'])
 assert ('Viveiro_'+id) not in bpy.data.objects
 assert (prefix+'cubierta' in bpy.data.objects)==any(b['r'] for b in m['b'])
for o in fresh:
 assert len(o.data.materials) and len(o.data.polygons) and all(abs(v-1)<.00001 for v in o.scale)
 deg=sum(f.area<1e-10 for f in o.data.polygons)
 if deg:print(o.name,deg)
 assert not deg
print('Astra 0220',len(fresh),'mallas,',sum(len(o.data.polygons) for o in fresh),'caras. Acumuladas',len(objects))
