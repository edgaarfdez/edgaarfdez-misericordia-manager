"""Maestros editables de Blender (5.x, módulo bpy) y GLB a partir de real/fuente/exportar.mjs.
python3 real/fuente/maestros.py <carpeta temporal> [carpeta de entrega]
Un objeto por color de origen, con material PBR; origen del conjunto en su esquina y posición del juego en propiedades."""
import bpy,json,sys,os,numpy as np
R=(sys.argv[2].rstrip('/')+'/' if len(sys.argv)>2 else os.path.dirname(os.path.abspath(__file__))+'/../entrega/');S=json.load(open(sys.argv[1]+'/mallas.json'))
VID={0x456175,0x344954,0x35444a,0x40525b,0x33404a,0x82959a,0x303a3e,0x9aa7a8};MET={0x9aa0a3,0x2c3135,0x5a5f63,0x6c7276,0x8c3a36,0x7a302d,0xa24a42}
def lin(c):c/=255;return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def mat(k):
    n='mm40_%06x'%k;m=bpy.data.materials.get(n)
    if m:return m
    m=bpy.data.materials.new(n);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(lin(k>>16),lin(k>>8&255),lin(k&255),1);b.inputs['Roughness'].default_value=.12 if k in VID else .45 if k in MET else .85;b.inputs['Metallic'].default_value=.6 if k in MET and k not in(0x8c3a36,0x7a302d,0xa24a42) else 0
    m.use_backface_culling=False;return m
grupos={}
for s in S:grupos.setdefault(s['n'].replace('_lejano',''),[]).append(s)
res=[]
for n,L in grupos.items():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    for s in L:
        col=bpy.data.collections.new(s['n']);bpy.context.scene.collection.children.link(col);raiz=bpy.data.objects.new(s['n'],None);col.objects.link(raiz)
        raiz['posicion_juego']=s['O'];raiz['osm']=s.get('osm','');raiz['nota']='y de juego = altitud - 4.37 m; sin rotar'
        for k,v in s['m']:
            p=np.array(v).reshape(-1,3)-np.array(s['O']);q=np.round(np.c_[p[:,0],-p[:,2],p[:,1]],4);u,inv=np.unique(q,axis=0,return_inverse=True);f=inv.reshape(-1,3);f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
            me=bpy.data.meshes.new('%s_%06x'%(s['n'],k));me.from_pydata(u.tolist(),[],f.tolist());me.validate();me.materials.append(mat(k));uv=me.uv_layers.new(name='metros')
            no=np.empty(len(me.polygons)*3,np.float32);me.polygons.foreach_get('normal',no);no=np.abs(no.reshape(-1,3));vi=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);P=co.reshape(-1,3)[vi];e=np.repeat(no.argmax(1),3)
            uv.data.foreach_set('uv',np.where((e==2)[:,None],P[:,[0,1]],np.where((e==0)[:,None],P[:,[1,2]],P[:,[0,2]])).astype(np.float32).ravel())
            o=bpy.data.objects.new(me.name,me);col.objects.link(o);o.parent=raiz
        for o in bpy.context.view_layer.objects:o.select_set(False)
        for o in col.objects:o.select_set(True)
        bpy.ops.export_scene.gltf(filepath=R+'modelos/'+s['n']+'.glb',use_selection=True,export_yup=True,export_extras=True,export_apply=False)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(R+'maestros/'+n+'.blend'),compress=True)
# Comprobación: se reimporta cada GLB y se compara con el volcado
for s in S:
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=R+'modelos/'+s['n']+'.glb')
    t=0;lo=np.full(3,1e9);hi=-lo
    for o in bpy.data.objects:
        if o.type=='MESH':
            t+=len(o.data.polygons);c=np.array([o.matrix_world@v.co for v in o.data.vertices]);lo=np.minimum(lo,c.min(0));hi=np.maximum(hi,c.max(0))
    d=np.concatenate([np.array(v).reshape(-1,3) for _,v in s['m']])-np.array(s['O']);dl,dh=d.min(0),d.max(0);err=max(abs(lo[0]-dl[0]),abs(hi[0]-dh[0]),abs(lo[2]-dl[1]),abs(hi[2]-dh[1]),abs(-hi[1]-dl[2]),abs(-lo[1]-dh[2]))
    res.append(dict(modelo=s['n'],triangulos_origen=int(s['tris']),triangulos_glb=t,materiales=len(s['m']),dimensiones_m=[round(float(a),2) for a in dh-dl],error_caja_m=round(float(err),4),posicion_juego=s['O'],osm=s.get('osm')));print(res[-1])
json.dump(res,open(R+'datos/reimportacion.json','w'),ensure_ascii=False,indent=1)
