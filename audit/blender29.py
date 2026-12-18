"""Actualizar el maestro mediante los triángulos del juego y comprobarlos tras reabrir."""
import bpy,numpy as np,os,math,csv,json,hashlib
from pathlib import Path
from mathutils import Vector
out=Path('out')
path=str((out/'Misericordia-Viveiro-0290.blend').resolve())
bpy.ops.wm.open_mainfile(filepath=str(Path('Misericordia-Viveiro-0280.blend').resolve()),load_ui=False)
src=bpy.context.scene
print('Maestro Astra verificado',len(bpy.data.objects),'objetos')
orig={o.name:[c.name for c in o.users_collection] for o in bpy.data.objects if o.type=='MESH'}
assert any(k.startswith('Este27_') for k in orig) and any(k.startswith('Lodeiro28_') for k in orig)
# Se conserva la estructura de colecciones del maestro. Regenerar las mallas
# impide superponer los objetos planos al terreno o duplicar las cubiertas.
bpy.data.batch_remove(ids=list(bpy.data.objects))
bpy.data.orphans_purge(do_recursive=True)
src.name='Viveiro 0.29.0'
src.unit_settings.system='METRIC';src.unit_settings.scale_length=1
src['base_astra']='6ccb98a8572dbb821c12144c6e56ee38973ee147';src['base_claude']='4655b6672105e49496cf795f9d697394dc08b6ca'
src['crs']='EPSG:25829'
src['coordenadas']='ETRS89 / UTM 29N (EPSG:25829). Blender (X,Y,Z) = juego (x,-z,y). Cota ortométrica = Z + 4.37 m.'
src['transformacion']=json.load(open('altimetria/terreno.json'))['juego']
bpy.data.texts.new('Inventario original de Astra.json').write(json.dumps(orig,ensure_ascii=False))
def group(name):
    c=bpy.data.collections.get(name)
    if c is None:
        c=bpy.data.collections.new(name);src.collection.children.link(c)
    return c
atlas=json.load(open('atlas.geojson'))['features']
owners={k:q['properties']['id'] for q in atlas for k in q['properties']['edificios']}
assert len(owners)==752
for q in atlas:group(q['properties']['id'])
def place(o,k):
    if k in owners:
        o['id_osm']=k;o['cuadricula']=owners[k]
        c=group(owners[k])
        if o.name not in c.objects:c.objects.link(o)
mat=bpy.data.materials.new('Colores lineales del juego');mat.use_nodes=True
vc=mat.node_tree.nodes.new('ShaderNodeVertexColor');vc.layer_name='Color'
shader=next(o for o in mat.node_tree.nodes if o.type=='BSDF_PRINCIPLED')
mat.node_tree.links.new(vc.outputs['Color'],shader.inputs['Base Color'])
rows=json.load(open('mallas.json'));keys=set()
def digest(a):return hashlib.sha256(np.ascontiguousarray(a).tobytes()).hexdigest()
with open('vertices.f32','rb') as f:
    for i,r in enumerate(rows):
        n=r['count'];assert n%3==0
        data=np.fromfile(f,'<f4',n*6).reshape(n,6)
        assert np.isfinite(data).all(),r
        xyz=data[:,:3].copy()
        me=bpy.data.meshes.new(r['name'])
        me.vertices.add(n);me.vertices.foreach_set('co',xyz.ravel())
        me.loops.add(n);me.loops.foreach_set('vertex_index',np.arange(n,dtype='i'))
        me.polygons.add(n//3);me.polygons.foreach_set('loop_start',np.arange(0,n,3,dtype='i'))
        me.update(calc_edges=True)
        a=me.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT')
        rgba=np.ones((n,4),'f');rgba[:,:3]=np.clip(data[:,3:],0,1)
        a.data.foreach_set('color',rgba.ravel());me.materials.append(mat)
        o=bpy.data.objects.new(r['name'],me);group(r['group']).objects.link(o)
        place(o,r['id']);keys.add(r['id'])
        if r['name'] in orig:
            for c in orig[r['name']]:
                if o.name not in group(c).objects:group(c).objects.link(o)
        r['obj']=o.name;r['hash']=digest(xyz);r['bounds']=[xyz.min(0).tolist(),xyz.max(0).tolist()]
        if o.name=='Terreno_MDT':o.hide_render=True;o.display_type="WIRE";o.hide_set(True)
    assert not f.read(1)
# Referencias registrales independientes para patios, agrupaciones y excepciones.
centros=json.load(open('centros.json'))
sin_malla=[]
terrain=bpy.data.objects['Terreno_MDT']
terrain.hide_set(False);bpy.context.view_layer.update()
for row in csv.DictReader(open('Edificios-0280.csv',encoding='utf-8-sig'),delimiter=';'):
    k=row['ID'];o=bpy.data.objects.new('ID_'+k,None)
    group('Registro · 752 identificadores').objects.link(o);place(o,k)
    o.empty_display_size=.3;o.hide_viewport=True;o.hide_render=True
    o['malla_individual']=k in keys
    x,y=float(row['X']),-float(row['Z'])
    hit,p,_,_=terrain.ray_cast(Vector((x,y,500)),Vector((0,0,-1)))
    if hit:assert abs(p.z-centros[k])<.005,(k,p.z,centros[k])
    else:sin_malla.append(k)
    o['rayo_en_malla_recortada']=bool(hit)
    o.location=(x,y,centros[k])
    o['tipo']='Centro de inventario sobre el MDT, sin definir el anclaje del edificio'
print('Centros sin intersección con el MDT recortado, cota consultada en la red del juego',len(sin_malla),sin_malla)
terrain.hide_set(True)
for r in csv.DictReader(open(out/'controles.csv')):
    o=bpy.data.objects.new('PC_'+r['id'],None);group('Puntos de control').objects.link(o)
    o.location=(float(r['x']),-float(r['z']),float(r['suelo_mdt'])-4.37)
    o.empty_display_size=.2;o.hide_viewport=True
    for k,v in r.items():o[k]=v
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            v=a.spaces.active;v.clip_end=5000;v.region_3d.view_distance=850;v.region_3d.view_location=(0,-430,5)
            v.shading.color_type='VERTEX';v.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=path,compress=True)
bpy.ops.wm.open_mainfile(filepath=path,load_ui=False)
O=bpy.data.objects
assert len([o for o in O if o.name.startswith('ID_')])==752
assert all(O['ID_'+k].name in bpy.data.collections[c].objects for k,c in owners.items())
for r in rows:
    o=O[r['obj']];m=o.data
    assert o.matrix_world.is_identity and len(m.polygons)*3==r['count']
    v=np.empty(r['count']*3,'f');m.vertices.foreach_get('co',v)
    assert digest(v)==r['hash'],r
    if r['id'] in owners:assert o['id_osm']==r['id'] and o['cuadricula']==owners[r['id']]
assert len([r for r in rows if r['name'].startswith(('Este27_','Lodeiro28_'))])==96
assert all(abs(O['ID_'+k].location.z-centros[k])<.0001 for k in owners)
t=O['Terreno_MDT'];t.hide_viewport=False;t.hide_set(False);bpy.context.view_layer.update()
diff=[]
for o in bpy.data.collections['Puntos de control'].objects:
    x,y,z=o.location
    ok,loc,_,_=t.ray_cast(Vector((x,y,500)),Vector((0,0,-1)))
    if ok:diff.append(abs(z-loc.z))
print('MDT',len(diff),'rayos, error máximo frente a suelo del juego',max(diff))
print('BLEND verificado',len(rows),'mallas,',sum(r['count'] for r in rows),'vértices,',len(keys & set(owners)),'IDs directos y 752 referencias, bytes',os.stat(path).st_size)
json.dump(rows,open(out/'correspondencia.json','w'),ensure_ascii=False)
assert len(diff)==367 and max(diff)<.005
