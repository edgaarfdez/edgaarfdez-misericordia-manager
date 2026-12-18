import bpy,json,math
D=json.load(open('lodeiro28.json'));O=bpy.data.objects
expected=set(json.load(open('audit/reg28/objetos0270.json')))-{'Urbano26_'+k for k in D['models']}
for k,m in D['models'].items():
 for typ in ['fachada','cubierta']:
  name='Lodeiro28_'+m['cell']+'_'+k+'_'+typ;expected.add(name)
  o=O[name];assert o in list(bpy.data.collections[m['cell']].objects)
  assert len(o.data.materials) and len(o.data.polygons) and all(abs(v-1)<.00001 for v in o.scale)
  V=[o.matrix_world@v.co for v in o.data.vertices]
  if typ=='cubierta':
   coords={(round(v.x,2),round(-v.y,2),round(v.z,2)) for v in V}
   for r in m['b']:
    for f in r['r']:
     for x,z,h in f:
      if (round(x,2),round(z,2),round(r['y']+h,2)) not in coords:
       assert any(abs(v.x-x)+abs(v.y+z)+abs(v.z-r['y']-h)<.002 for v in V),(name,x,z)
expected.add('Lodeiro28_Viario')
assert expected=={o.name for o in O if o.type=='MESH'}
print(len(expected),'mallas. 7 pares de fachada y cubierta. Vértices de cubiertas verificados. Resto del inventario conservado.')
