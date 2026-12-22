"""Exporta el Santísimo Ecce-Homo completo: .blend, maestro, primer plano y LOD0/1/2."""
from monta2 import *; import bmesh,json,subprocess,time,shutil
import exportar as XP
D='/home/claude/pat01/patrimonio/02-ecce-homo'; MOD=D+'/modelos'; GT=XP.GT
META={'patrimonio':'Santísimo Ecce-Homo de la Misericordia','autoria':'anónimo','estado':'cabeza medida por fotogrametría; cuerpo reposado sobre fotografías; pendiente de aprobación visual'}
GR=[('Cabeza',('Ecce_Homo_Cabeza','Ecce_Homo_Ojo_','Ecce_Homo_Dientes','Ecce_Homo_Lengua')),('Talla',('Ecce_Homo_Talla','Ecce_Homo_Cuello')),('Perizoma',('Ecce_Homo_Perizoma',)),('Cordones',('Ecce_Homo_Cordones',)),('Potencias',('Ecce_Homo_Potencia',)),('Columna',('Ecce_Homo_Columna',))]
PRE=[dict(Ecce_Homo_Cabeza=62000,Ecce_Homo_Talla=26000,Ecce_Homo_Cuello=700,resto=44000),dict(Ecce_Homo_Cabeza=22000,Ecce_Homo_Talla=9000,Ecce_Homo_Cuello=300,resto=14500),dict(Ecce_Homo_Cabeza=6500,Ecce_Homo_Talla=2800,Ecce_Homo_Cuello=120,resto=4200)]
CH=('Ecce_Homo_Cabeza','Ecce_Homo_Talla','Ecce_Homo_Cuello')
def tr(o): o.data.calc_loop_triangles(); return len(o.data.loop_triangles)
def activa(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def diezma(o,obj):
    t=tr(o)
    if t<=obj: return
    ref=None
    if o.name=='Ecce_Homo_Cabeza': ref=o.copy(); ref.data=o.data.copy(); bpy.context.scene.collection.objects.link(ref)
    activa(o)
    if ref: # el rostro conserva más malla que la melena
        me=o.data; g=o.vertex_groups.new(name='d'); co=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); cara=(co[:,1]<.35)&(co[:,2]>-1.7)&(co[:,2]<1.1)&(np.abs(co[:,0])<.95)
        for v,w in((np.where(cara)[0],.22),(np.where(~cara)[0],1.)): g.add(v.tolist(),w,'REPLACE')
    # las costuras de UV duplican vértices: se sueldan para diezmar y las UV viven en las esquinas
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-7); bm.to_mesh(o.data); bm.free()
    m=o.modifiers.new('d','DECIMATE'); m.ratio=obj/t; m.use_collapse_triangulate=True
    if ref: m.vertex_group='d'; m.vertex_group_factor=1.
    bpy.ops.object.modifier_apply(modifier='d')
    if ref:
        o.vertex_groups.clear(); m=o.modifiers.new('n','DATA_TRANSFER'); m.object=ref; m.use_loop_data=True; m.data_types_loops={'CUSTOM_NORMAL'}; m.loop_mapping='POLYINTERP_NEAREST'; bpy.ops.object.modifier_apply(modifier='n'); d=ref.data; bpy.data.objects.remove(ref); bpy.data.meshes.remove(d)
def exporta(f,modo,sufijo='',n=None):
    root=bpy.data.objects.new('Santisimo_Ecce_Homo'+sufijo,None); bpy.context.scene.collection.objects.link(root); [root.__setitem__(k,v) for k,v in META.items()]; n is not None and root.__setitem__('lod',n); out=[root]
    for g,pre in GR:
        s=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith(pre)]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in s]; a=next((o for o in s if o.name=='Ecce_Homo_Cabeza'),s[0]); bpy.context.view_layer.objects.active=a; len(s)>1 and bpy.ops.object.join(); o=bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True); o.name=g+sufijo; o.data.name=o.name; o.parent=root; out.append(o)
    XP.gltf(f,out); subprocess.run(['node','/home/claude/tools/oclusion.mjs',f],check=True); XP.compacta(f,modo); return {'triangulos':sum(tr(o) for o in out[1:]),'por_nodo':{o.name:tr(o) for o in out[1:]},'primitivas':sum(len({p.material_index for p in o.data.polygons}) for o in out[1:]),'bytes':os.path.getsize(f)}
if __name__=='__main__':
    fr=MOD+'/resumen.json'; R=json.load(open(fr)) if os.path.exists(fr) else {}
    for q in sys.argv[1:]:
        t=time.time()
        if q=='maestro':
            LB.QL=0; s,n,T=monta(tex=D+'/texturas/8192'); bpy.context.preferences.filepaths.save_version=0; f=MOD+'/ecce-homo.blend'; bpy.ops.wm.save_as_mainfile(filepath=f); bpy.ops.file.make_paths_relative(); bpy.ops.wm.save_mainfile(); LB.QL=0; s,n,T=monta(tex=D+'/texturas/4096'); b=np.array([o.matrix_world@v.co for o in bpy.data.objects if o.type=='MESH' for v in list(o.data.vertices)[::5]]); R['caja_m']=[b.min(0).round(3).tolist(),b.max(0).round(3).tolist()]; R[q]=exporta(MOD+'/ecce-homo-maestro.glb','maestro')
        elif q=='primer-plano':
            LB.QL=0; s,n,T=monta(tex=D+'/texturas/4096'); [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='MESH' and not o.name.startswith(GR[0][1])]; G0=GR[:]; GR[:]=GR[:1]; R[q]=exporta(MOD+'/ecce-homo-cabeza-primer-plano.glb','juego'); GR[:]=G0
        else:
            k=int(q); LB.QL=k+1; s,n,T=monta(tex=D+'/texturas/'+('2048','1024','512')[k],qual=(1,0,0)[k],sub=(2,1,1)[k]); P=PRE[k]; ob=[o for o in bpy.data.objects if o.type=='MESH']; ot=sum(tr(o) for o in ob if o.name not in CH); z=min(1,P['resto']/ot)
            for o in ob: diezma(o,P[o.name] if o.name in CH else int(tr(o)*z))
            bpy.context.view_layer.update(); XP.ao([o for o in ob if not o.name.startswith(GR[0][1]) and 'Col' in o.data.color_attributes],26 if k<2 else 14,.20); keep=XP.reduce_tex((2048,1024,512)[k]); R['LOD%d'%k]=exporta(f'{MOD}/ecce-homo-LOD{k}.glb','juego','' if k==0 else f'_LOD{k}',k)
        print('HECHO',q,round(time.time()-t),R.get(q) or R.get('LOD'+q),flush=True); json.dump(R,open(fr,'w'),indent=1,ensure_ascii=False)
