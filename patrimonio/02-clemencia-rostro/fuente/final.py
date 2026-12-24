import sys,subprocess,json,os;from build import *;import extra,cv2,bmesh;from place import put,k as KS,a0,b0;from scipy.spatial import cKDTree
O='/home/claude/out/';TX=O+'texturas/Clemencia_';M8=O+'modelos/';GT='/home/claude/tools/node_modules/.bin/gltf-transform';OLD='/home/claude/clem/patrimonio/01-altar-mayor/modelos/'
import dress
def place(objs):
    for ob in objs:
        v=np.empty(len(ob.data.vertices)*3);ob.data.vertices.foreach_get('co',v);v=v.reshape(-1,3)*1000;v=put(v,True,d['old'],d['F']) if ob.name.startswith('Clemencia_Cabeza') else put(v);ob.data.vertices.foreach_set('co',v.ravel());ob.data.update()
def skin(res=None):
    f=lambda n:TX+'Rostro_'+n+'.png'
    if res:
        g={}
        for n in('BaseColor','Roughness','Normal'): im=cv2.imread(f(n));p=f'/tmp/lod{res}_Clemencia_Rostro_{n}.jpg';cv2.imwrite(p,cv2.resize(im,(res,res),interpolation=cv2.INTER_AREA) if res<2048 else im,[cv2.IMWRITE_JPEG_QUALITY,92]);g[n]=p
        f=lambda n:g[n]
    return mat('MM_Clemencia_Policromia_Rostro',rough=.33,img=f('BaseColor'),rimg=f('Roughness'),nimg=f('Normal'))
def white(o,c=None):
    a=o.data.color_attributes.new(name='Color',type='BYTE_COLOR',domain='POINT') if 'Color' not in o.data.color_attributes else o.data.color_attributes['Color'];x=np.ones((len(o.data.vertices),4),np.float32)
    if c is not None: x[:,:3]=c[:,None]
    a.data.foreach_set('color',x.ravel());o.data.color_attributes.active_color=a
def tris(o): o.data.calc_loop_triangles();return len(o.data.loop_triangles)
def export(path,sel,draco=None):
    bpy.ops.object.select_all(action='DESELECT');[s.select_set(True) for s in sel];bpy.context.view_layer.objects.active=sel[0]
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',use_selection=True,export_yup=True,export_apply=False,export_extras=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_image_format='AUTO',export_animations=False,export_cameras=False,export_lights=False)
    t=path+'.tmp.glb';cm=[['draco','--quantize-position','16','--quantize-color','10']] if draco else [['weld'],['quantize','--quantize-position','16','--quantize-normal','10','--quantize-texcoord','14','--quantize-color','8']]
    for c in cm: subprocess.run([GT,c[0],path,t,*c[1:]],check=True,stdout=subprocess.DEVNULL);os.replace(t,path)
META={'patrimonio':'Nuestra Señora de la Clemencia','autoria':'Francisco Gijón, 2004','estado':'reconstruido, pendiente de aprobación visual','rostro':'medido sobre 10 fotografías 2010-2026','escala':'supuesta'}
R={}
def subdiv_head(H):
    m=H.modifiers.new('Subdivision','SUBSURF');m.levels=1;m.render_levels=1;m.boundary_smooth='PRESERVE_CORNERS'
def master():
    bpy.context.preferences.filepaths.save_version=0
    dress.assemble(tex=TX+'Rostro_BaseColor.png',rt=TX+'Rostro_Roughness.png',nt=TX+'Rostro_Normal.png');ob=bpy.data.objects
    for i in bpy.data.images:
        if 'Ojo_BaseColor' in i.filepath: i.filepath=TX+'Ojo_BaseColor.png'
    ren={'Ojo_Izq_Espectador':'Clemencia_Ojo_Dcho_de_la_Talla','Ojo_Dch_Espectador':'Clemencia_Ojo_Izdo_de_la_Talla'}
    for a,b in ren.items(): ob[a].name=b;ob[b].data.name=b
    new=['Clemencia_Cabeza','Clemencia_Ojo_Dcho_de_la_Talla','Clemencia_Ojo_Izdo_de_la_Talla','Clemencia_Pestanas','Clemencia_Lagrimas','Clemencia_Dientes'];sc=bpy.context.scene
    H=ob['Clemencia_Cabeza'];subdiv_head(H);[ob[n].__setitem__('procedencia','reconstruccion facial 2026-12') for n in new]
    for ob_ in [o for o in ob if o.type in('LIGHT','CAMERA')]: bpy.data.objects.remove(ob_)
    cb=bpy.data.collections.new('Rostro_reconstruido');ca=bpy.data.collections.new('Imagen_existente');cc_=bpy.data.collections.new('Camaras_de_las_fotografias');[sc.collection.children.link(c) for c in(cb,ca,cc_)]
    for o in list(ob):
        if o.type!='MESH': continue
        for c in list(o.users_collection): c.objects.unlink(o)
        (cb if o.name in new else ca).objects.link(o)
    ob['Clemencia_Toca']['ajuste']='borde rebajado hasta 22 mm al contorno facial medido; original en 01-altar-mayor'
    for v in 'ABCDEGHR':
        w,h=cv2.imread(f'/home/claude/w/v/{v}.jpg').shape[1::-1];c=camera(v,w,h);RR,s,tx,ty,kk=CAM[v];f=s/kk;c.data.lens=f/w*36;c.data.shift_x=(w/2-tx)/w;c.data.shift_y=-(h/2-ty)/w;p=np.array(c.matrix_world.translation)*1000;L=Matrix.Translation(put(p[None])[0].tolist())@c.matrix_world.to_3x3().to_4x4();c.matrix_world=L;c['foto']=v;c['resolucion']=[w,h];[q.objects.unlink(c) for q in list(c.users_collection)];cc_.objects.link(c)
    for im in list(bpy.data.images):
        if im.filepath and not im.packed_file and 'Clemencia_' not in os.path.basename(im.filepath):
            try: im.filepath=bpy.path.abspath(im.filepath);im.pack()
            except Exception as e: print('img',im.name,e)
    for m in list(bpy.data.materials):
        if not m.users: bpy.data.materials.remove(m)
    b=M8+'clemencia-rostro.blend';bpy.ops.wm.save_as_mainfile(filepath=b,compress=True);bpy.ops.file.make_paths_relative();bpy.ops.wm.save_as_mainfile(filepath=b,compress=True)
    ms=[o for o in ob if o.type=='MESH']
    # exposición: imagen completa sin subdividir
    H.modifiers.clear();[white(o) for o in ms if not o.data.color_attributes]
    root=bpy.data.objects.new('Nuestra_Senora_de_la_Clemencia_Exposicion',None);sc.collection.objects.link(root);[root.__setitem__(a,b_) for a,b_ in META.items()];[setattr(o,'parent',root) for o in ms];p=M8+'clemencia-exposicion.glb';export(p,[root]+ms,True);R['exposicion']=dict(triangulos=sum(map(tris,ms)),bytes=os.path.getsize(p))
    # cabeza maestra: subdivisión y desplazamiento aplicados
    subdiv_head(H);bpy.context.view_layer.objects.active=H;H.select_set(True)
    t=bpy.data.textures.new('disp','IMAGE');im=bpy.data.images.load(TX+'Rostro_Displacement.png');im.colorspace_settings.name='Non-Color';t.image=im;dm=H.modifiers.new('Relieve','DISPLACE');dm.texture=t;dm.texture_coords='UV';dm.uv_layer='UVMap';dm.mid_level=.5;dm.strength=.0004;dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(H.evaluated_get(dg));H.modifiers.clear();H.data=me;white(H) if not me.color_attributes else None
    bm=bmesh.new();bm.from_mesh(H.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,1.350),plane_no=(0,0,1),clear_inner=True);full=H.data;cut=H.data.copy();bm.to_mesh(cut);bm.free();H.data=cut;hd=[ob[n] for n in new];r2=bpy.data.objects.new('Clemencia_Cabeza_Maestra',None);sc.collection.objects.link(r2);[r2.__setitem__(a,b_) for a,b_ in META.items()];[setattr(o,'parent',r2) for o in hd];p=M8+'cabeza-maestra.glb';export(p,[r2]+hd,True);R['cabeza_maestra']=dict(triangulos=sum(map(tris,hd)),vertices=len(H.data.vertices),bytes=os.path.getsize(p))
    H.data=full;pp=hd+[ob[n] for n in('Clemencia_Toca','Clemencia_Pechera','Clemencia_Corona','Clemencia_Corazon_y_Punal')];r3=bpy.data.objects.new('Clemencia_Primer_Plano',None);sc.collection.objects.link(r3);[r3.__setitem__(a,b_) for a,b_ in META.items()];[setattr(o,'parent',r3) for o in pp];p=M8+'clemencia-primer-plano.glb';export(p,[r3]+pp,True);R['primer_plano']=dict(triangulos=sum(map(tris,pp)),bytes=os.path.getsize(p))
def ao_head(H,occ,n=40,dist=.16):
    from mathutils.bvhtree import BVHTree
    V=[];F=[];kk=0
    for o in occ: V+=[tuple(o.matrix_world@x.co) for x in o.data.vertices];F+=[tuple(i+kk for i in p.vertices) for p in o.data.polygons];kk+=len(o.data.vertices)
    bv=BVHTree.FromPolygons(V,F);i=np.arange(n)+.5;ph=np.arccos(1-i/n*.97);th=np.pi*(1+5**.5)*i;D=np.stack([np.cos(th)*np.sin(ph),np.sin(th)*np.sin(ph),np.cos(ph)],1);w=D[:,2]**.6;w/=w.sum();a=np.ones(len(H.data.vertices),np.float32)
    for j,v in enumerate(H.data.vertices):
        q=Vector((0,0,1)).rotation_difference(v.normal).to_matrix();p=v.co+v.normal*.002;oc=0
        for d_,wt in zip(D,w):
            h=bv.ray_cast(p,q@Vector(d_),dist)
            if h[0] is not None: oc+=wt*(1-(h[3]/dist)**.7)
        a[j]=.45+.55*max(0,1-1.1*oc)
    return a
def lod(n):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'{OLD}clemencia-LOD{n}.glb');sx='' if n==0 else f'_LOD{n}';ob=bpy.data.objects;root=ob['Nuestra_Senora_de_la_Clemencia'+sx];T0=sum(tris(o) for o in ob if o.type=='MESH')
    for o in ob:
        if o.type=='MESH':   # aplica la transformación de descuantización
            M=o.matrix_world.copy();o.parent=None;o.data.transform(M);o.matrix_world=Matrix.Identity(4)
    for q in ob:
        if q.type=='EMPTY': q.matrix_world=Matrix.Identity(4)
    # toca: mismo ajuste que en el máster, trasladado por vecino próximo
    t0=np.load('toca.npz')['V'];t1=np.load('toca_new.npy');tp=ob['Toca_y_Pechera'+sx];v=np.empty(len(tp.data.vertices)*3);tp.data.vertices.foreach_get('co',v);v=v.reshape(-1,3);lt=np.load('toca.npz')['l'];li=[i for i,m in enumerate(tp.data.materials) if 'Lino' in m.name]
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    FL=[tuple(p.vertices) for p in tp.data.polygons if p.material_index in li];e=np.array([(f[a],f[(a+1)%len(f)]) for f in FL for a in range(len(f))]);key=np.unique(v.round(5),axis=0,return_inverse=True)[1].ravel();nk=key.max()+1;_,lb=cc(coo_matrix((np.ones(len(e)),(key[e[:,0]],key[e[:,1]])),(nk,nk)),False);lb=lb[key];used=np.zeros(len(v),bool);used[e.ravel()]=True;pch=np.array(0)
    trs=[cKDTree(t0[lt==c]) for c in range(6)]
    for q in np.unique(lb[used]):
        ix=np.nonzero((lb==q)&used)[0];ds=[np.median(t.query(v[ix])[0]) for t in trs];c=int(np.argmin(ds))
        if ds[c]>.003 or c==5: continue
        dd,j=trs[c].query(v[ix],k=4);w=1/(dd+1e-5)**2;w/=w.sum(1,keepdims=True);v[ix]+=((t1-t0)[lt==c][j]*w[...,None]).sum(1)
    tp.data.vertices.foreach_set('co',v.ravel());tp.data.update()
    ta=ob['Talla'+sx];bm=bmesh.new();bm.from_mesh(ta.data);bmesh.ops.delete(bm,geom=[x for x in bm.verts if x.co.z>1.12],context='VERTS');bm.to_mesh(ta.data);bm.free();hands=tris(ta)
    tgt=(38000,14500,5600)[n];res=(2048,1024,512)[n];sk=skin(res);H=mesh('Clemencia_Cabeza',d['V'],d['F'],d['UV'],[sk]);ey=eyes(tex=TX+'Ojo_BaseColor.png',seg=(18,10,6)[n],rings=(20,11,6)[n]);la=lashes(*((130,4,3),(56,3,3),(24,2,3))[n],W0=(.2,.34,.7)[n]);te=extra.tears(nu=(12,7,5)[n],nv=(12,7,4)[n],ns=(30,12,6)[n],juego=True);dt=extra.teeth(n=(80,34,14)[n],q=(4,2,1)[n]);new=[H,*ey,la,te,dt];place(new)
    im=[i for i in bpy.data.images if 'Ojo_BaseColor' in i.filepath][0];p='/tmp/lod%d_Clemencia_Ojo.jpg'%res;cv2.imwrite(p,cv2.resize(cv2.imread(TX+'Ojo_BaseColor.png'),((1024,512,256)[n],)*2,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,92]);im.filepath=p;im.reload()
    bm=bmesh.new();bm.from_mesh(H.data)   # partes ocultas bajo la toca: fuera en los niveles de juego
    bmesh.ops.delete(bm,geom=[x for x in bm.verts if x.co.z>1.556 or (x.co.y>-.012 and x.co.z>1.43) or x.co.z<1.300],context='VERTS');bm.to_mesh(H.data);bm.free()
    Bt=np.load('toca_new.npy')[np.load('toca.npz')['l']==0].reshape(22,61,3)[0];Bt=Bt[np.argsort(Bt[:,0])];hv=np.empty(len(H.data.vertices)*3);H.data.vertices.foreach_get('co',hv);hv=hv.reshape(-1,3);nv_=np.array([x.normal for x in H.data.vertices]);up_=np.clip((hv[:,2]-np.interp(hv[:,0],Bt[:,0],Bt[:,2])-.005)/.004,0,1)*np.clip((.056-np.abs(hv[:,0]+.012))/.008,0,1)*(hv[:,2]>1.505)*(hv[:,1]<-.05);hv-=nv_*(up_*(.0035,.006,.009)[n])[:,None];H.data.vertices.foreach_set('co',hv.ravel());H.data.update()
    ref=H.copy();ref.data=H.data.copy();bpy.context.scene.collection.objects.link(ref);ref.name='ref'
    ZZ=np.array([x.co for x in H.data.vertices]);fr=H.vertex_groups.new(name='d');EC=put(np.array([LID['eLu'].mean(0),LID['eRu'].mean(0)]));lc=put(np.array([Xw[I['ml']],Xw[I['mr']],Xw[I['sn']]]));imp=np.minimum(np.linalg.norm(ZZ[:,None]-EC[None],axis=2).min(1),np.linalg.norm(ZZ[:,None]-lc[None],axis=2).min(1));hid=(ZZ[:,2]>1.542)|(ZZ[:,1]>-.03);L4=pickle.load(open('lip4s.pkl','rb'));lpd=cKDTree(put(np.concatenate(list(L4.values())))).query(ZZ)[0]
    for i in range(len(ZZ)): fr.add([i],1.0 if hid[i] else (.004 if lpd[i]<.0035 else .03 if imp[i]<.022 else .12 if imp[i]<.045 else .3),'REPLACE')
    m=H.modifiers.new('d','DECIMATE');m.ratio=tgt/tris(H);m.use_collapse_triangulate=True;m.vertex_group='d';m.vertex_group_factor=1.;bpy.context.view_layer.objects.active=H;bpy.ops.object.modifier_apply(modifier='d')
    for p in H.data.polygons: p.use_smooth=True
    dtm=H.modifiers.new('n','DATA_TRANSFER');dtm.object=ref;dtm.use_loop_data=True;dtm.data_types_loops={'CUSTOM_NORMAL'};dtm.loop_mapping='POLYINTERP_NEAREST';bpy.ops.object.modifier_apply(modifier='n')
    a=ao_head(H,[H,tp,ob['Corona'+sx],ob['Manto'+sx]],(40,30,18)[n]);H.vertex_groups.clear();bpy.data.objects.remove(ref);white(H,a);[white(o) for o in new[1:]]
    cn=[tris(o) for o in new];bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in new+[ta]];bpy.context.view_layer.objects.active=ta;bpy.ops.object.join()
    ms=[o for o in ob if o.type=='MESH'];[setattr(o,'parent',root) for o in ms];[root.__setitem__(a_,b_) for a_,b_ in META.items()];root['lod']=n;p=M8+f'clemencia-LOD{n}.glb';export(p,[root]+ms)
    R[f'LOD{n}']=dict(triangulos=sum(map(tris,ms)),triangulos_version_anterior=T0,cabeza=cn[0],ojos=cn[1]+cn[2],pestanas=cn[3],lagrimas=cn[4],dientes=cn[5],manos=hands,primitivas=sum(len({q.material_index for q in o.data.polygons}) for o in ms),textura_rostro=res,bytes=os.path.getsize(p))
if __name__=='__main__':
    for a in sys.argv[1:]: master() if a=='m' else lod(int(a))
    f=M8+'resumen-rostro.json';q=json.load(open(f)) if os.path.exists(f) else {};q.update(R);json.dump(q,open(f,'w'),indent=1,ensure_ascii=False);print(json.dumps(R,indent=1))
