import sys,os,shutil,subprocess,json,pickle; import monta; from monta import *; import bmesh
PK='/home/claude/pkg/patrimonio/03-san-juan-magdalena'; MO=PK+'/modelos'; TX=PK+'/texturas'; os.makedirs(MO,exist_ok=True); os.makedirs(TX,exist_ok=True)
INF={'mag':('Santa_Maria_Magdalena','magdalena','Santa María Magdalena'),'sj':('San_Juan_Evangelista','san-juan','San Juan Evangelista')}
def dec(o,r):
    if r>=1: return o
    m=o.modifiers.new('d','DECIMATE'); m.ratio=r; m.use_collapse_triangulate=True; return apply(o)
def ntri(o): return len(tris(o)[0])
def hornea(alto,bajo,base,res,m):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=6; s.cycles.use_denoising=False
    bpy.ops.object.select_all(action='DESELECT'); bajo.select_set(True); bpy.context.view_layer.objects.active=bajo
    while bajo.data.uv_layers: bajo.data.uv_layers.remove(bajo.data.uv_layers[0])
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.004); bpy.ops.object.mode_set(mode='OBJECT')
    mt=bpy.data.materials.new(base); mt.use_nodes=True; nt=mt.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.38; b.inputs['Coat Weight'].default_value=.25; b.inputs['Coat Roughness'].default_value=.2; bajo.data.materials.clear(); bajo.data.materials.append(mt)
    alto.select_set(True)
    for kind,nc in(('col',False),('nrm',True)):
        im=bpy.data.images.new(f'{base}_{kind}',res,res); im.colorspace_settings.name='Non-Color' if nc else 'sRGB'; n=nt.nodes.new('ShaderNodeTexImage'); n.image=im; nt.nodes.active=n
        if nc: bpy.ops.object.bake(type='NORMAL',use_selected_to_active=True,cage_extrusion=.006,max_ray_distance=.014,margin=12)
        else: bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'},use_selected_to_active=True,cage_extrusion=.006,max_ray_distance=.014,margin=12)
        p=f'{T}{base}_{kind}.png'; im.filepath_raw=p; im.file_format='PNG'; im.save(); bpy.data.images.remove(im); n.image=img(p,nc)
        if nc: q=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(n.outputs['Color'],q.inputs['Color']); nt.links.new(q.outputs[0],b.inputs['Normal'])
        else: nt.links.new(n.outputs['Color'],b.inputs['Base Color'])
    for a in list(bajo.data.color_attributes): bajo.data.color_attributes.remove(a)
    return bajo
def raiz(G,who,lod,suf=''):
    nm,_,tit=INF[who]; e=bpy.data.objects.new(nm,None); link(e); e.empty_display_size=.2; e['patrimonio']=tit; e['autoria']='Andrés López Rivera y Sebastián Montes Carpio, 2024'; e['estado']='pendiente de aprobación'; e['configuracion']='procesional'; e['lod']=lod
    for o in G.ob:
        o.data.validate(); v=V(o); c=(v.min(0)+v.max(0))/2; setV(o,v-c); o.location=tuple(c); o.parent=e; o['componente']=o.name; o.name+=suf; o.data.name=o.name
    return e
def exp(path,q=88,maxt=None):
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_extras=True,export_apply=False,export_image_format='AUTO',export_vertex_color='MATERIAL',export_animations=False,export_cameras=False,export_lights=False,export_tangents=False)
def texs(mx,q=90,oro=None):
    d=f'/tmp/tx{mx}'; os.makedirs(d,exist_ok=True)
    for i in list(bpy.data.images):
        if not i.filepath: continue
        src=T+os.path.basename(i.filepath); a=cv2.imread(src,-1); b=os.path.basename(src)[:-4]; m=mx if ('ojo' not in b and 'barba' not in b and 'lienzo' not in b and 'jaspe' not in b and 'terciopelo' not in b) else mx//2; m=oro if (oro and b.startswith('oro')) else m; k=min(1.,m/max(a.shape[:2])); a=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else a; al=a.ndim==3 and a.shape[2]==4 and a[...,3].min()<250; f=f'{d}/{b}.'+('png' if al else 'jpg')
        if al: cv2.imwrite(f,a,[16,9])
        else: cv2.imwrite(f,a[...,:3],[1,q if '_nrm' in b else q-4])
        i.filepath=f; i.reload(); i.name=b
def borra(o): bpy.data.objects.remove(o,do_unlink=True)
def lod(who,n):
    P={0:dict(paso=[4,1],lev=1,cab=.48,man=.105,pie=.18,pel=27000,bar=3600,raf=.34,cin=.9,bl=.5,ojo=.34,pest=1),1:dict(paso=[6,2],lev=1,cab=.16,man=.055,pie=.09,pel=9000,bar=1200,raf=.13,cin=.6,bl=.28,ojo=.18,pest=.5),2:dict(paso=[9,3],lev=0,cab=.40,man=.035,pie=.12,pel=3200,bar=400,raf=.075,cin=.42,bl=.24,ojo=.05,pest=0)}[n]
    reset(); monta.PASO[:]=P['paso']; monta.RN=n; G=figura(who,P['lev'],4096); OK=[]
    for o in G.ob:
        k=o.name
        if k.startswith('Cabello') or k.startswith('Barba'):
            pq='cabello' if k[0]=='C' else 'barba'; f=f'/home/claude/sjm/bajo_{pq}_{who}.blend'
            if n==0:
                lo=o.copy(); lo.data=o.data.copy(); link(lo)
                lo=dec(lo,P['pel' if pq=='cabello' else 'bar']/ntri(lo)); lo=hornea(o,lo,f'{who}_{pq}',2048 if pq=='cabello' else 512,None); borra(o); lo.name=k; bpy.data.libraries.write(f,{lo},fake_user=True); OK.append(lo)
            else:
                borra(o)
                with bpy.data.libraries.load(f) as (a,b): b.objects=list(a.objects)
                lo=b.objects[0]; link(lo); lo.name=k; lo=dec(lo,P['pel' if pq=='cabello' else 'bar']/ntri(lo)); OK.append(lo)
            continue
        r=1
        if k.startswith(('Peana','Rafaga')): OK.append(o); continue
        if k.startswith('Cabeza'): r=P['cab']
        elif k.startswith('Mano_'): r=P['man']
        elif k.startswith('Pie_'): r=P['pie']
        elif k.startswith('Rafaga'): r=P['raf']
        elif k.startswith('Ojo'): r=P['ojo']
        elif k.startswith(('Cenidor','Blonda','Pechera','Camisa','Encaje_esc','Pomo','Pendiente','Dientes','Lengua','Lagrimas')): r=P['cin']
        elif k.startswith('Tunica_cuerpo'): r=P['bl']
        elif k.startswith('Pestanas'):
            r=P['pest']
            if r==0: borra(o); continue
        elif k.startswith(('Dientes','Lengua')) and n==2: borra(o); continue
        OK.append(dec(o,r))
    if n:
        for o in OK:
            if o.name.startswith(('Tunica_cuerpo','Tunica_manga_R')): setV(o,V(o)-Nn(o)*(.002 if n==1 else .007))
            if n==2 and o.name.startswith(('Cenidor','Blonda','Pechera','Camisa_cuello','Encaje_escote')):   # bordados separados de la tela simplificada
                v=V(o); d=v[:,:2]-[v[:,0].mean(),.02]; d/=np.linalg.norm(d,axis=1)[:,None]; v[:,:2]+=d*.006; setV(o,v)
    G.ob=OK; suf='' if n==0 else f'_LOD{n}'; raiz(G,who,n,suf); print(who,'LOD',n,'tris',sum(ntri(o) for o in OK),{o.name:ntri(o) for o in OK}); f=f'/tmp/exp/{INF[who][1]}-LOD{n}.glb'; os.makedirs('/tmp/exp',exist_ok=True); texs([2048,1024,512][n],oro=1024 if n==2 else None); exp(f)
def maestro(who):
    reset(); monta.PASO[:]=[1,1]; monta.RN=None; G=figura(who,2,4096)
    for o in G.ob:
        if o.name.startswith('Cabello'): dec(o,420000/ntri(o))
        if o.name.startswith('Barba'): dec(o,60000/ntri(o))
    raiz(G,who,'maestro'); print(who,'maestro tris',sum(ntri(o) for o in G.ob)); G_=1
    for i in bpy.data.images:
        if i.filepath: b=os.path.basename(i.filepath); shutil.copy(T+b,TX+'/'+b); i.filepath='//../texturas/'+b
    bpy.context.preferences.filepaths.save_version=0; bpy.ops.wm.save_as_mainfile(filepath=f'{MO}/{INF[who][1]}-maestro.blend',compress=True,relative_remap=False); texs(4096,92); exp(f'/tmp/exp/{INF[who][1]}-maestro.glb')
if __name__=='__main__':
    for a in sys.argv[1:]:
        w,k=a.split(':'); (maestro(w) if k=='m' else lod(w,int(k)))
