import bpy,numpy as np,pickle,sys,math
from mathutils import Matrix
W='/home/claude/w/'
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
MATS={}
def mat(n,col,rough,metal=1.,**k):
    m=bpy.data.materials.new('CC_'+n); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    nt=m.node_tree; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Col'; mx.inputs[6].default_value=(*col,1); nt.links.new(vc.outputs[0],mx.inputs[7]); nt.links.new(mx.outputs[2],b.inputs['Base Color'])
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    MATS[n]=m; return m
def materiales():
    mat('oro',(.85,.64,.255),.17); mat('plata',(.72,.71,.69),.18); mat('plata_clara',(.76,.735,.69),.2); mat('plata_ox',(.50,.475,.485),.21); mat('plata_grab',(.47,.45,.46),.26)
    mat('rubi',(.26,.003,.05),.08,.6,Coat_Weight=1.,Coat_Roughness=.02); mat('amatista',(.085,.006,.19),.08,.6,Coat_Weight=1.,Coat_Roughness=.02); mat('lapis',(.003,.004,.07),.10,0.,Coat_Weight=.25,Coat_Roughness=.03); mat('perla',(.56,.50,.43),.14,0.,Coat_Weight=1.,Coat_Roughness=.05,Sheen_Weight=.15)
    for n in MATS: MATS[n].diffuse_color=MATS[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value
CH=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))  # (x,y arriba,z frente) mm -> Blender (x,-frente,arriba) m
def cavidad(V,F,m):
    from scipy.sparse import coo_matrix,diags
    n=len(V); e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]; A=coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(n,n)).tocsr(); A.data[:]=1; d=np.maximum(np.asarray(A.sum(1)).ravel(),1); A=diags(1/d)@A
    fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V); [np.add.at(N,F[:,i],fn) for i in range(3)]; N/=np.linalg.norm(N,axis=1)[:,None]+1e-12
    S=V.copy(); c=np.zeros(n)
    for k in range(1,41):
        S=A@S
        if k in(4,12,40): c+=np.clip(((S-V)*N).sum(1)/{4:.12,12:.3,40:.6}[k],-1,1)
    for _ in range(2): c=A@c
    o=np.clip(1-{'plata_ox':.55,'plata_grab':.3,'oro':.42,'plata':.4}.get(m,0)*np.clip(c,0,1.5),.12,1)
    if m=='plata_ox': o=np.clip(o*(1+.55*np.clip(-c,0,1)),.12,1.5)/1.5
    t={'oro':np.array([1,.90,.72]),'plata_ox':np.array([1,.95,.95])}.get(m,np.ones(3)); w=(1-np.clip(o,0,1))[:,None]; return np.c_[o[:,None]*(1-w*(1-t)),np.ones(n)]
def malla(n,V,F,m,mir=False):
    V=np.asarray(V,np.float64)*(.001); V=V*([-1,1,1] if mir else 1); F=np.asarray(F)[:,::-1] if mir else np.asarray(F); V=np.stack([V[:,0],-V[:,2],V[:,1]],1)
    me=bpy.data.meshes.new(n); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype=np.int32)); me.update(calc_edges=True); me.validate()
    if len(V)==len(me.vertices): ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); ca.data.foreach_set('color',cavidad(V*1000,F,m).astype(np.float32).ravel()); me.color_attributes.render_color_index=0
    me.materials.append(MATS[m]); me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); return me
FLAT={'Rubi_nudo','Rubies_cruz','Amatista','Rayos','Rayos_remate'}
def T_aur(ang,cx=0.,cy=-93.,roll=0.): # marco local (y radial) -> corona ; ang horario
    a=math.radians(-(ang+roll)); return Matrix.Translation((cx*.001,0,cy*.001))@Matrix.Rotation(-a if 0 else math.radians(ang+roll),4,'Y')
def montar(A,Q,Tp,C,medido=False,sel=None):
    """medido=True: coloca con el leve giro real del dia de la foto"""
    cx,cy,roll=(2.4,-93.,1.1) if medido else (0.,-93.,0.); yaw=2.1 if medido else 0.
    root=bpy.data.objects.new('CORONA_CLEMENCIA',None); bpy.context.scene.collection.objects.link(root); G={}
    def grupo(n,par=root): o=bpy.data.objects.new(n,None); bpy.context.scene.collection.objects.link(o); o.parent=par; G[n]=o; return o
    ga=grupo('RAFAGA'); gr=grupo('REMATE'); gc=grupo('CANASTO'); gi=grupo('IMPERIALES'); gv=grupo('GARGANTILLA_FILIGRANA'); ga.matrix_local=gr.matrix_local=T_aur(0,cx,cy,roll); gc.matrix_local=gi.matrix_local=gv.matrix_local=Matrix.Rotation(math.radians(yaw),4,'Z')
    ME={}
    def me(D,n,mir=False):
        k=n+('_esp' if mir else '')
        if k not in ME:
            V,F,m=D[n]; ME[k]=malla(k,V,F,m,mir); 
            if n in FLAT: ME[k].polygons.foreach_set('use_smooth',np.zeros(len(ME[k].polygons),bool))
        return ME[k]
    def obj(nm,mesh,par,M=Matrix()): o=bpy.data.objects.new(nm,mesh); bpy.context.scene.collection.objects.link(o); o.parent=par; o.matrix_local=M; return o
    R=lambda a:Matrix.Rotation(math.radians(a),4,'Y'); S=23.05; s0=16.9
    for sd,t in((1,'D'),(-1,'I')):
        for k in range(6):
            a=sd*(s0+S*k); n=f'{t}{k+1}'
            for p in('Rayos','Vastago','Estrella','Rubi_estrella','Rubi_nudo','Chaton_nudo'): obj(f'{p}_{n}',me(A,p),ga,R(a))
            obj(f'Querubin_{n}',me(Q,'Querubin'),ga,R(a)); obj(f'Nimbo_{n}',me(Q,'Nimbo'),ga,R(a))
            if k<5:
                b=sd*(s0+S*(k+.5)); [obj(f'{p}_{n}',me(A,p),ga,R(b)) for p in('Sector','Fleje','Nardos','Caliz_nardos')]
        obj(f'Extremo_{t}',me(A,'Extremo',sd<0),ga,R(sd*(s0+S*5)))
    obj('Fleje_centro',me(A,'Fleje'),ga,R(0)); 
    for sd in(1,-1): obj(f'Fleje_c{sd}',me(A,'Fleje'),ga,R(sd*6))
    for p in Tp: obj(p,me(Tp,p),gr)
    Z=lambda a:Matrix.Rotation(math.radians(a),4,'Z')
    mot={0:'Motivo_Estrella',-60:'Motivo_Capilla',60:'Motivo_Puerta',120:'Placa_posterior',180:'Placa_posterior',240:'Placa_posterior'}
    for a in(0,60,120,180,240,-60):
        obj(f'Panel_{a}_d',me(C,'Medio_panel'),gc,Z(a)); obj(f'Panel_{a}_i',me(C,'Medio_panel',True),gc,Z(a)); obj(f'{mot[a]}_{a}',me(C,mot[a]),gc,Z(a))
        for p in('Imperial','Listel_engastes','Perlas'): obj(f'{p}_{a}',me(C,p),gi,Z(a))
    for p in('Aro','Cordon','Inscripcion'): obj(p,me(C,p),gc)
    obj('Collarin',me(C,'Collarin'),gi); obj('Gargantilla',me(C,'Gargantilla'),gv); obj('Colgante_filigrana',me(C,'Colgante_filigrana'),gv)
    return root,G
def cargar(): return [pickle.load(open(W+f'parts/{k}.pkl','rb')) for k in('aur','que','top','cor')]
def camara(n,rx):
    """camara real de la foto n"""
    sys.path.insert(0,W); from cams import cam; import numpy as np
    c=cam(n); A=c['A']*85.; Rw=np.array([[1,0,0],[0,0,1],[0,-1,0]],float) # crown->blender: (x,-z,y)
    M=np.array([[1,0,0],[0,0,-1],[0,1,0]],float); Rc=A@M.T   # mundo blender -> camara CV
    Cw=M@c['C']*.001; Rb=(np.diag([1,-1,-1])@Rc).T; cd=bpy.data.cameras.new('cam_'+n); o=bpy.data.objects.new('cam_'+n,cd); bpy.context.scene.collection.objects.link(o); m=np.eye(4); m[:3,:3]=Rb; m[:3,3]=Cw; o.matrix_world=Matrix(m.tolist())
    w,h=c['w'],c['h']; cd.sensor_fit='HORIZONTAL'; cd.sensor_width=36; cd.lens=c['f']/w*36; cd.clip_start=.01; s=bpy.context.scene; s.camera=o; s.render.resolution_x=int(rx); s.render.resolution_y=int(rx*h/w); return o
def luces(E=None,fuerza=1.):
    """entorno: el recuperado de las fotos (npy equirect) o estudio neutro"""
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']
    if E is not None: t=nt.nodes.new('ShaderNodeTexEnvironment'); t.image=bpy.data.images.load(E); nt.links.new(t.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=fuerza
    else: bg.inputs[0].default_value=(.02,.022,.03,1)
def ajustes(spp=48,film=False,vt='AgX'):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.cycles.use_adaptive_sampling=True; s.render.film_transparent=film; s.view_settings.view_transform=vt; s.render.image_settings.file_format='PNG'; s.render.threads_mode='AUTO'
def render(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)
