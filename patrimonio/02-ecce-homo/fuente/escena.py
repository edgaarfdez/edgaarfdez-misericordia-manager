import bpy,numpy as np,math,cv2,os
from mathutils import Matrix,Vector
from cam import CAM,proy,rayo,centro
ESP=np.diag([1,-1,1.])   # canónico (levógiro) -> Blender
def limpia(): bpy.ops.wm.read_factory_settings(use_empty=True); import addon_utils; addon_utils.enable('cycles',default_set=True)
def img(p,nc=False): i=bpy.data.images.load(os.path.abspath(p),check_existing=True); i.colorspace_settings.name='Non-Color' if nc else 'sRGB'; return i
def mat_tex(n,base=None,nrm=None,orm=None,rough=.4,color=(1,1,1),coat=0,fn=1.):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.05;b.inputs['Specular IOR Level'].default_value=.5
    if base: x=t.nodes.new('ShaderNodeTexImage');x.image=img(base);t.links.new(x.outputs[0],b.inputs['Base Color'])
    if orm: x=t.nodes.new('ShaderNodeTexImage');x.image=img(orm,True);s=t.nodes.new('ShaderNodeSeparateColor');t.links.new(x.outputs[0],s.inputs[0]);t.links.new(s.outputs[1],b.inputs['Roughness'])
    if nrm: x=t.nodes.new('ShaderNodeTexImage');x.image=img(nrm,True);q=t.nodes.new('ShaderNodeNormalMap');q.inputs[0].default_value=fn;t.links.new(x.outputs[0],q.inputs[1]);t.links.new(q.outputs[0],b.inputs['Normal'])
    return m
def malla(n,V,F,uv=None,mat=None,suave=True):
    me=bpy.data.meshes.new(n); W=V@ESP; me.vertices.add(len(W));me.vertices.foreach_set('co',W.astype(np.float32).ravel()); G=F[:,::-1]; me.loops.add(G.size);me.loops.foreach_set('vertex_index',G.astype(np.int32).ravel());me.polygons.add(len(G));me.polygons.foreach_set('loop_start',np.arange(0,G.size,G.shape[1],dtype=np.int32)); 
    if uv is not None: l=me.uv_layers.new(name='UVMap'); q=uv[G.ravel()].copy(); q[:,1]=1-q[:,1]; l.data.foreach_set('uv',q.astype(np.float32).ravel())
    me.update(calc_edges=True); me.validate(); me.polygons.foreach_set('use_smooth',np.full(len(me.polygons),suave)); o=bpy.data.objects.new(n,me); bpy.context.scene.collection.objects.link(o); mat and me.materials.append(mat); return o
def rejilla(P,cerrada=False):
    a,b=P.shape[:2]; I=np.arange(a*b).reshape(a,b); J=np.roll(I,-1,1) if cerrada else I[:,1:]; I_=I if cerrada else I[:,:-1]; return P.reshape(-1,3),np.stack([I_[:-1],J[:-1],J[1:],I_[1:]],-1).reshape(-1,4)
def tex_ojo(p,S=1024):
    """Disco polar del globo: centro=pupila. Colores leídos en P1130619 y P1130680."""
    y,x=np.mgrid[:S,:S]; r=np.hypot(x-S/2+.5,y-S/2+.5)/(S/2)*90; a=np.arctan2(y-S/2,x-S/2); rng=np.random.default_rng(5); f=np.zeros_like(r)
    for k in range(9,60,3): f+=np.sin(a*k+rng.random()*6.28+np.sin(r*.3+k))*rng.random()/6
    sm=lambda a_,b_,x_:(lambda t:t*t*(3-2*t))(np.clip((x_-a_)/(b_-a_),0,1)); esc=np.array([196,203,200.]);iri=np.array([82,63,34.]);osc=np.array([44,32,20.]); c=np.ones((S,S,3))*esc; c*= (1-.10*sm(40,85,r))[...,None]; t=np.clip((r-9)/15,0,1); ir=osc*(1-t[...,None])+iri*t[...,None]; ir=ir*(1+.13*f)[...,None]; w=sm(26.2,23.6,r)[...,None]; ar=np.exp(-((r-24.6)/1.3)**2)[...,None]; ir=ir*(1-.35*ar)+np.array([104,88,48])*.35*ar; c=c*(1-w)+ir*w; w=sm(12.0,10.2,r)[...,None]; c=c*(1-w)+np.array([14,11,10])*w; cv2.imwrite(p,np.uint8(np.clip(c,0,255))[...,::-1])
OJO=None
def interior(d,qual=1):
    """ojos de vidrio, dientes y lengua"""
    os.makedirs('tex',exist_ok=True); (OJO is None) and tex_ojo('tex/EcceHomo_Ojo_BaseColor.png'); mo=mat_tex('MM_EH_OjoVidrio',OJO or 'tex/EcceHomo_Ojo_BaseColor.png',rough=.05,coat=1.); O=[]
    for e in 'RL':
        c,g,R=d['ojo'+e][:3],d['ojo'+e][3:6],d['ojo'+e][6]; nu,nv=(64,32) if qual>1 else (40,20) if qual==1 else (20,8); th=np.linspace(0,2*np.pi,nu,endpoint=False); ph=np.linspace(0.001,np.radians(88),nv); x=np.cross(g,[0,0,1.]);x/=np.linalg.norm(x);u=np.cross(x,g); P=c+R*(np.cos(ph)[:,None,None]*g+np.sin(ph)[:,None,None]*(np.cos(th)[None,:,None]*x+np.sin(th)[None,:,None]*u)); V,F=rejilla(P,True); r=np.degrees(ph)/90*.5; uv=np.stack([.5+r[:,None]*np.cos(th),.5+r[:,None]*np.sin(th)],-1).reshape(-1,2); O.append(malla('EH_Ojo_'+('Derecho' if e=='R' else 'Izquierdo'),V,F,uv,mo))
    # orientación correcta de caras
    md=mat_tex('MM_EH_Dientes',rough=.25,color=(.78,.75,.68),coat=.2); mt=mat_tex('MM_EH_Lengua',rough=.3,color=(.50,.20,.17),coat=.2); D=[];
    se=lambda t,p=.5:np.sign(t)*np.abs(t)**p
    def diente(x,y,z0,z1,w,g=.035,giro=0):
        th=np.linspace(0,2*np.pi,16,endpoint=False);h=np.r_[-1,-.98,-.92,-.8,-.4,.4,.8,.92,.98,1];P=[]
        for a in h: k=.80+.20*(1-abs(a)**8)**.5; P.append(np.stack([w/2*k*se(np.cos(th)),g/2*k*se(np.sin(th)),np.full(16,a)],-1))
        P=np.array(P); X=P[...,0]*np.cos(giro)-P[...,1]*np.sin(giro);Y=P[...,0]*np.sin(giro)+P[...,1]*np.cos(giro); return np.stack([x+X,y+Y,(z0+z1)/2+(z1-z0)/2*P[...,2]],-1)
    from cam import rayo,centro
    ry=lambda k,uv,y:(lambda C,q:C+q[0]*((y-C[1])/q[0][1]))(*rayo(k,uv)); cb=d['cb']; m_=d['esinf']; I_=cb[m_];U_=cb[~m_]; I_=I_[np.argsort(I_[:,0])];U_=U_[np.argsort(U_[:,0])]; ku=np.polyfit(U_[:,0],U_[:,1],2);ki=np.polyfit(I_[:,0],I_[:,1],2)
    # hilera inferior: borde superior leído en P1130619; hilera superior: borde inferior leído en P1130680
    bi=[2396,2410,2427,2448,2470,2494,2518,2544,2572,2600,2626,2645,2658]; tp=np.interp([(a+b)/2 for a,b in zip(bi[:-1],bi[1:])],[2396,2414,2442,2506,2571,2630,2660],[2351,2344,2339,2341,2345,2353,2363])
    from cam import proy; lu=proy('P1130619',U_)[0]; ou=np.argsort(lu[:,0]); DS=[]; lp=proy('P1130680',I_)[0]; o_=np.argsort(lp[:,0])
    for a,b,t_ in zip(bi[:-1],bi[1:],tp):
        for g_ in np.arange(.055,.125,.01):   # se retrasa hasta quedar oculto tras el labio visto desde abajo (P1130680)
            y=.33
            for _ in range(6): p=ry('P1130619',((a+b)/2,t_),y); y=np.polyval(ki,p[0])-g_
            v=proy('P1130680',p[None])[0][0]
            if v[1]>np.interp(v[0],lp[o_,0],lp[o_,1])+10: break
        q0,q1=ry('P1130619',(a,t_),y),ry('P1130619',(b,t_),y); D.append(diente(p[0],y,p[2]-.17,p[2],abs(q1[0]-q0[0])*.985,g=.036,giro=math.atan(2*ki[0]*p[0]+ki[1])))
    bs=[1690,1745,1808,1878,1955,2050,2150,2235,2305,2365,2410]; tb=np.interp([(a+b)/2 for a,b in zip(bs[:-1],bs[1:])],[1709,1796,1872,1960,2057,2166,2264,2340,2395],[3244,3212,3183,3157,3146,3157,3179,3222,3262])
    for a,b,t_ in zip(bs[:-1],bs[1:],tb):
        for g_ in np.arange(.085,.32,.01):   # se retrasa hasta quedar oculto tras el labio superior visto desde P1130619
            y=.38
            for _ in range(6): p=ry('P1130680',((a+b)/2,t_),y); y=np.polyval(ku,p[0])-g_
            v=proy('P1130619',p[None])[0][0]
            if v[1]<np.interp(v[0],lu[ou,0],lu[ou,1])-3: break
        q0,q1=ry('P1130680',(a,t_),y),ry('P1130680',(b,t_),y); DS.append(diente(p[0],y,p[2],p[2]+.15,abs(q1[0]-q0[0])*.97,g=.04,giro=math.atan(2*ku[0]*p[0]+ku[1])))
    ms=mat_tex('MM_EH_DientesSup',rough=.35,color=(.40,.36,.29),coat=.1)
    for D_,nm,mm in ((D,'EH_Dientes',md),(DS,'EH_DientesSup',ms)):
        Vs=[];Fs=[];n=0
        for P in D_: V,F=rejilla(P,True); Vs.append(V);Fs.append(F+n);n+=len(V)
        O.append(malla(nm,np.vstack(Vs),np.vstack(Fs),None,mm))
    th=np.linspace(0,2*np.pi,28,endpoint=False);ph=np.linspace(.02,np.pi-.02,16); t=d['tongue']; P=np.stack([t[0]+.02+.125*np.outer(np.sin(ph),np.cos(th)),t[1]-.185+.115*np.outer(np.sin(ph),np.sin(th)),np.full((16,28),t[2]-.048)+.060*np.cos(ph)[:,None]],-1); V,F=rejilla(P,True); O.append(malla('EH_Lengua',V,F,None,mt))
    for o in O:   # normales hacia fuera
        bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    return O
def camara(k,caja,ancho,M=None):
    """cámara fotográfica calibrada, recortada a caja=(x0,y0,x1,y1) en px de la foto"""
    c=CAM[k];R,t,K=c['R'],c['t'],c['K']; Rb=R@ESP; C=-Rb.T@t; W=np.eye(4);W[:3,:3]=Rb.T@np.diag([1,-1,-1.]);W[:3,3]=C; cd=bpy.data.cameras.new('c_'+k);o=bpy.data.objects.new('c_'+k,cd);bpy.context.scene.collection.objects.link(o); w,h=caja[2]-caja[0],caja[3]-caja[1]; s=bpy.context.scene; s.render.resolution_x=ancho;s.render.resolution_y=round(ancho*h/w); cd.sensor_width=36;cd.sensor_fit='HORIZONTAL';cd.lens=K[0]/w*36; cd.shift_x=-((K[2]-caja[0])-w/2)/w;cd.shift_y=((K[3]-caja[1])-h/2)/w; cd.clip_end=500; o.matrix_world=(M or Matrix())@Matrix(W.tolist()); s.camera=o; return o
def foco(l,pot,tam=2.,dist=30,col=(1,.97,.93),obj=(0,-.0,-.4),nom='Foco'):
    a=bpy.data.lights.new(nom,'AREA');a.energy=pot;a.size=tam;a.color=col;o=bpy.data.objects.new(nom,a);bpy.context.scene.collection.objects.link(o);v=Vector((l[0],-l[1],l[2]));o.location=Vector(obj)+v*dist;o.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler();return o
def rinde(p,n=48,amb=(.5,.5,.55),fa=.1,exp=0,vt='Standard'):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=n;s.cycles.use_denoising=True;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.04;s.render.use_persistent_data=True;s.cycles.max_bounces=4; w=s.world or bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*amb,1);b.inputs[1].default_value=fa;s.view_settings.view_transform=vt;s.view_settings.exposure=exp;s.render.filepath=os.path.abspath(p);s.render.image_settings.file_format='PNG' if p.endswith('png') else 'JPEG';s.render.image_settings.quality=94;bpy.ops.render.render(write_still=True)
