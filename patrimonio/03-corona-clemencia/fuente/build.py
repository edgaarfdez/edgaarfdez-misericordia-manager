import sys; sys.path.insert(0,'/home/claude/w'); from blend import *; import bmesh,cv2,json,fast_simplification as fs
OUT=W+'out/'; OR=233. # origen: centro de la base del aro
def redu(V,F,t,agg=5):
    V,F=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_count=int(t),agg=agg); F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; _,i=np.unique(np.sort(F,1),axis=0,return_index=True); F=F[np.sort(i)]
    if len(F)>t*1.08:
        me=bpy.data.meshes.new('d'); me.from_pydata(V.tolist(),[],F.tolist()); me.validate(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.02 if t>300 else .12); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('d',me); bpy.context.scene.collection.objects.link(o); q=o.modifiers.new('d','DECIMATE'); q.ratio=min(1,t/max(1,len(me.polygons))); q.use_collapse_triangulate=True; dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=o.evaluated_get(dg).to_mesh(); e.calc_loop_triangles(); V=np.array([v.co for v in e.vertices],np.float32); F=np.array([l.vertices for l in e.loop_triangles],np.int32); o.evaluated_get(dg).to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.meshes.remove(me)
        F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; _,i=np.unique(np.sort(F,1),axis=0,return_index=True); F=F[np.sort(i)]; u,j=np.unique(F,return_inverse=True); V=V[u]; F=j.reshape(-1,3).astype(np.int32)
    return V,F
def tex(m,nm,esc=20.):
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; uv=nt.nodes.new('ShaderNodeUVMap'); uv.uv_map='UVMap'
    def im(f): t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(OUT+'texturas/'+f,check_existing=True); t.image.colorspace_settings.name='Non-Color'; nt.links.new(uv.outputs[0],t.inputs[0]); return t
    t=im(nm+'_orm.png'); s=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t.outputs[0],s.inputs[0]); nt.links.new(s.outputs[1],b.inputs['Roughness']); nt.links.new(s.outputs[2],b.inputs['Metallic']); t=im(nm+'_micro_nrm.png'); n=nt.nodes.new('ShaderNodeNormalMap'); n.uv_map='UVMap'; n.inputs[0].default_value=.6; nt.links.new(t.outputs[0],n.inputs[1]); nt.links.new(n.outputs[0],b.inputs['Normal'])
def cajaUV(me,mm=20.):
    n=len(me.loops); vi=np.empty(n,np.int32); me.loops.foreach_get('vertex_index',vi); V=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3)*1000/mm; P=V[vi].reshape(-1,3,3); N=np.abs(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0])); a=N.argmax(1); U=np.where((a==0)[:,None,None],P[:,:,[1,2]],np.where((a==1)[:,None,None],P[:,:,[0,2]],P[:,:,[0,1]])); l=me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv',U.astype(np.float32).ravel())
def maestro():
    reset(); materiales(); tex(MATS['oro'],'oro'); tex(MATS['plata'],'plata'); tex(MATS['plata_clara'],'plata'); tex(MATS['plata_ox'],'plata_ox'); tex(MATS['plata_grab'],'plata_ox')
    root,G=montar(*cargar()); 
    for g in G.values(): g.matrix_local=Matrix.Translation((0,0,OR*.001))@g.matrix_local
    for me in bpy.data.meshes: cajaUV(me)
    for n,z in(('ANCLA_BASE',0),('ANCLA_CRUZ',.6135)): o=bpy.data.objects.new(n,None); o.location=(0,0,z); o.parent=root; bpy.context.scene.collection.objects.link(o); o.empty_display_size=.02
    s=bpy.context.scene; s.unit_settings.system='METRIC'; root['escala']='1 unidad = 1 m; escala por mapas de profundidad, +-9 %'
    bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=OUT+'modelos/corona-clemencia-maestro.blend',compress=True)
    bpy.ops.export_scene.gltf(filepath=OUT+'modelos/corona-clemencia-maestro.glb',export_format='GLB',export_apply=False,export_vertex_color='MATERIAL',export_extras=True,export_cameras=False,export_lights=False,export_draco_mesh_compression_enable=True,export_draco_position_quantization=16,export_draco_normal_quantization=12)
    u=sum(len(m.polygons) for m in bpy.data.meshes); t=sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH'); print('MAESTRO unicos',u,'instanciados',t)
# ---------- LOD
N_={'Sector':(3400,1000,240),'Extremo':(1500,450,110),'Calado_remate':(8000,2300,560),'Medio_panel':(2600,760,170),'Motivo_Estrella':(1500,420,90),'Motivo_Capilla':(1500,420,90),'Motivo_Puerta':(1500,420,90),'Placa_posterior':(900,260,50),'Querubin':(1500,420,90),'Virgen_miniatura':(3000,800,170),'Colgante_filigrana':(1500,400,80),'Imperial':(2800,800,190),
 'Fleje':(184,60,24),'Rayos':(760,300,110),'Vastago':(420,130,36),'Estrella':(1300,380,90),'Rubi_estrella':(60,24,8),'Rubi_nudo':(44,20,8),'Chaton_nudo':(120,40,12),'Nardos':(900,260,60),'Caliz_nardos':(140,50,16),'Nimbo':(320,90,24),'Amatista':(60,40,20),'Engaste_amatista':(700,220,50),'Orbe':(1200,420,140),'Flejes_orbe':(700,260,80),'Casquetes_orbe':(1600,450,90),'Basa_orbe':(700,240,70),'Rubies_cruz':(1140,500,160),'Cruz':(5200,1500,380),'Rayos_remate':(480,240,100),'Sol_plata':(2600,800,200),'Aro':(4600,1700,480),'Cordon':(8000,2200,420),'Inscripcion':(7000,2300,380),'Listel_engastes':(620,220,60),'Perlas':(1000,380,140),'Collarin':(1500,560,170),'Gargantilla':(5200,1500,300)}
CON={'Medio_panel','Motivo_Estrella','Motivo_Capilla','Motivo_Puerta','Placa_posterior','Colgante_filigrana'}; PLA=['Calado_remate','Imperial','Sector','Medio_panel','Motivo_Estrella','Motivo_Capilla','Motivo_Puerta','Placa_posterior','Extremo','Virgen_miniatura','Querubin','Colgante_filigrana']; PES={'Virgen_miniatura':1.7,'Querubin':1.8,'Colgante_filigrana':1.5,'Motivo_Capilla':1.35,'Motivo_Estrella':1.35,'Motivo_Puerta':1.35}
def pla(n,V):
    if n in CON: return np.stack([np.arctan2(V[:,0],V[:,2])*97,V[:,1]],1)
    if n=='Imperial': return V[:,[2,1]]
    return V[:,:2]
def rejilla(D,A=4096):
    B={n:(pla(n,D[n][0]).min(0)-.6,pla(n,D[n][0]).max(0)+.6) for n in PLA}
    for e in np.arange(20,4,-.1):
        R={};x=y=8;h=0;ok=True
        for n in sorted(PLA,key=lambda n:-(B[n][1]-B[n][0])[1]*PES.get(n,1)):
            w,hh=(B[n][1]-B[n][0])*e*PES.get(n,1)
            if x+w>A-8: x=8;y+=h+10;h=0
            if y+hh>A-60 or w>A-16: ok=False;break
            R[n]=(x,y,e*PES.get(n,1)); x+=w+10; h=max(h,hh)
        if ok: print('px/mm',round(float(e),1)); return R,B
def uvde(n,V,F,R,B,A=4096):
    U=(pla(n,V)-B[n][0])*R[n][2]+[R[n][0],R[n][1]]; U=U/A; L=U[F]; 
    if n!='Imperial':
        fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-12; c=V[F].mean(1); d=np.array([0,0,1.])[None] if n not in CON else np.stack([c[:,0],0*c[:,0],c[:,2]],1)/np.hypot(c[:,0],c[:,2])[:,None]; bk=(fn*d).sum(1)<-.2; L[bk]=np.array([[.01,.994],[.012,.994],[.01,.996]])
    return L
def matL(n,k,atlas):
    m=bpy.data.materials.new(f'CC_{n}'+('_atlas' if atlas else '')); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; src=MATS[n].node_tree.nodes['Principled BSDF']
    for i in('Roughness','Metallic','Coat Weight','Coat Roughness'): b.inputs[i].default_value=src.inputs[i].default_value
    col=[x for x in MATS[n].node_tree.nodes if x.type=='MIX'][0].inputs[6].default_value[:]
    if not atlas: b.inputs['Base Color'].default_value=col; return m
    def im(f,nc): t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(OUT+f'texturas/{f}',check_existing=True); t.image.colorspace_settings.name='Non-Color' if nc else 'sRGB'; return t
    s=(4096,2048,1024)[k]; t=im(f'atlas_col_{s}.jpg',0); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; nt.links.new(t.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=col; nt.links.new(mx.outputs[2],b.inputs['Base Color'])
    t=im(f'atlas_orm_{s}.jpg',1); q=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t.outputs[0],q.inputs[0]); nt.links.new(q.outputs[1],b.inputs['Roughness']); t=im(f'atlas_nrm_{s}.jpg',1); nm=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0],nm.inputs[1]); nt.links.new(nm.outputs[0],b.inputs['Normal']); return m
def hornear():
    reset(); materiales(); D={k:v for d in cargar() for k,v in d.items()}; R,B=rejilla(D); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=1; s.cycles.use_denoising=False
    I={k:bpy.data.images.new(k,4096,4096,alpha=False,float_buffer=False,is_data=True) for k in('nrm','col')}; I['nrm'].generated_color=(.5,.5,1,1); I['col'].generated_color=(1,1,1,1); bm=bpy.data.materials.new('bake'); bm.use_nodes=True; t=bm.node_tree.nodes.new('ShaderNodeTexImage'); bm.node_tree.nodes.active=t
    em=bpy.data.materials.new('em'); em.use_nodes=True; nt=em.node_tree; e=nt.nodes.new('ShaderNodeEmission'); v=nt.nodes.new('ShaderNodeVertexColor'); v.layer_name='Col'; nt.links.new(v.outputs[0],e.inputs[0]); nt.links.new(e.outputs[0],nt.nodes['Material Output'].inputs[0]); L={}
    for i,n in enumerate(PLA):
        V,F,m=D[n]; hi=bpy.data.objects.new('H',malla('H',V,F,m)); s.collection.objects.link(hi); v2,f2=redu(V,F,N_[n][0])
        me=malla('L',v2,f2,m); assert len(me.polygons)==len(f2),(n,len(me.polygons),len(f2)); u=me.uv_layers.new(name='UVMap'); u.data.foreach_set('uv',uvde(n,v2.astype(float),f2,R,B).astype(np.float32).ravel()); me.materials.clear(); me.materials.append(bm); lo=bpy.data.objects.new('L',me); s.collection.objects.link(lo)
        for o in s.objects: o.select_set(False)
        hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo; s.render.bake.margin=6
        t.image=I['nrm']; bpy.ops.object.bake(type='NORMAL',use_selected_to_active=True,cage_extrusion=.0012,max_ray_distance=.003,use_clear=False,margin=6)
        hi.data.materials.clear(); hi.data.materials.append(em); t.image=I['col']; bpy.ops.object.bake(type='EMIT',use_selected_to_active=True,cage_extrusion=.0012,max_ray_distance=.003,use_clear=False,margin=6)
        bpy.data.objects.remove(hi); bpy.data.objects.remove(lo); print('horneado',n,flush=True)
    A={}
    for k,im in I.items(): p=np.empty(4096*4096*4,np.float32); im.pixels.foreach_get(p); A[k]=(p.reshape(4096,4096,4)[::-1,:,2::-1]*255).round().astype(np.uint8)
    n=A['nrm']; bad=n.sum(2)<60; n[bad]=(255,128,128); c=A['col']; lin=c.astype(np.float32)/255; g=lin.mean(2); sr=np.where(lin<.0031308,lin*12.92,1.055*np.maximum(lin,1e-6)**(1/2.4)-.055); micro=np.tile(cv2.imread(OUT+'texturas/oro_orm.png')[...,1],(4,4)).astype(np.float32); orm=np.stack([np.full_like(g,255),micro+(1-g)*60,np.full_like(g,255)],-1)
    cv2.imwrite(OUT+'texturas/atlas_nrm_maestro.png',n)
    for s_ in(4096,2048,1024):
        f=lambda a:cv2.resize(a,(s_,s_),interpolation=cv2.INTER_AREA) if s_<4096 else a
        cv2.imwrite(OUT+f'texturas/atlas_nrm_{s_}.jpg',f(n),[1,94]); cv2.imwrite(OUT+f'texturas/atlas_col_{s_}.jpg',f((sr*255).clip(0,255).astype(np.uint8)),[1,90]); cv2.imwrite(OUT+f'texturas/atlas_orm_{s_}.jpg',f(orm.clip(0,255).astype(np.uint8)),[1,90])
    pickle.dump((R,B),open('parts/atlas.pkl','wb'))
def lod(k):
    reset(); materiales(); P=cargar(); R,B=pickle.load(open('parts/atlas.pkl','rb')); UVs={}
    for d in P:
        for n in list(d):
            V,F,m=d[n]; t=N_[n][k]
            if len(F)>t: V,F=redu(V,F,t)
            d[n]=(V.astype(np.float64),F,m); 
            if n in PLA: UVs[n]=uvde(n,V.astype(float),F,R,B).astype(np.float32)
    root,G=montar(*P); ML={}
    for me in bpy.data.meshes:
        b=me.name.replace('_esp',''); esp=me.name.endswith('_esp'); u=me.uv_layers.new(name='UVMap'); at=b in PLA
        if at: 
            U=UVs[b]; U=U[:,::-1] if esp else U; assert len(U)*3==len(me.loops),(b,len(U),len(me.loops)); u.data.foreach_set('uv',U.ravel())
        m=me.materials[0].name[3:].split('.')[0]; q=(m,at); ML.setdefault(q,None); ML[q]=ML[q] or matL(m,k,at); me.materials.clear(); me.materials.append(ML[q]); me.color_attributes.remove(me.color_attributes['Col']) if 'Col' in me.color_attributes else None
    s=bpy.context.scene; dg=bpy.context.evaluated_depsgraph_get(); dg.update(); obs=[o for o in s.objects if o.type=='MESH']; J={}
    for o in obs:
        g=o.parent.name if k<2 else ('GARGANTILLA_FILIGRANA' if 'GARGANT' in o.parent.name else 'CORONA'); J.setdefault((g,o.data.materials[0].name),[]).append(o)
    new=bpy.data.objects.new(f'CORONA_CLEMENCIA_LOD{k}',None); s.collection.objects.link(new); tri=0
    for (g,m),L in J.items():
        bm=bmesh.new()
        for o in L: me=o.data.copy(); me.transform(Matrix.Translation((0,0,OR*.001))@o.matrix_world); bm.from_mesh(me)
        me=bpy.data.meshes.new(f'{g}_{m[3:]}'); bm.to_mesh(me); bm.free(); me.materials.append(bpy.data.materials[m]); 
        if m not in('CC_rubi','CC_amatista'): me.set_sharp_from_angle(angle=math.radians(62 if k<2 else 75))
        o=bpy.data.objects.new(me.name,me); o.parent=new; s.collection.objects.link(o); tri+=len(me.polygons)
    for o in obs+[root]+list(G.values()): bpy.data.objects.remove(o)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.export_scene.gltf(filepath=OUT+f'modelos/corona-clemencia-LOD{k}.glb',export_format='GLB',export_tangents=False,export_image_format='AUTO',export_vertex_color='NONE'); bpy.ops.wm.save_as_mainfile(filepath=OUT+f'modelos/corona-clemencia-LOD{k}.blend',compress=True); import os; os.remove(OUT+f'modelos/corona-clemencia-LOD{k}.blend') if k else None
    print('LOD',k,'tri',tri,'primitivas',len(J),flush=True)
if __name__=='__main__':
    for a in sys.argv[1:]: {'m':maestro,'h':hornear,'0':lambda:lod(0),'1':lambda:lod(1),'2':lambda:lod(2)}[a]()
