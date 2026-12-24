import os
from figura import *; from base import lap; import escena as X; from escena import malla,mat_tex,interior,camara,rinde,ESP
def monta(nivel='A',qual=2,tex='tex',sub=2):
    X.limpia(); ext='.png' if os.path.exists(tex+'/EcceHomo_Cabeza_BaseColor.png') else '.jpg'; X.OJO=next((q for q in (tex+'/EcceHomo_Ojo_BaseColor'+ext,tex+'/EcceHomo_Ojo_BaseColor.jpg') if os.path.exists(q)),None); M=materiales.materiales(); rt=LB.coll('Ecce_Homo'); s=fino(figura(sub)); C=E.policromia(s); np.savez('mvs/figura_final.npz',V=s.V,rg=s.rg.astype(str),B=np.stack([s.x,s.f,s.u]),em=s.em,ed=s.ed)
    ax=s.J['spine01'][0]-s.J['spine04'][0]; q=(s.V-s.J['spine04'][0])@(ax/np.linalg.norm(ax)); lat=np.abs((s.V-s.J['spine02'][0])@s.lt); w=(s.rg=='torso')*E.smooth(.045,.085,lat)*E.smooth(-.02,.05,q)*(1-E.smooth(.20,.27,q)); s.V=s.V+s.N*(w*.0006*np.sin((q+lat*.55-.3*(s.V[:,2]-s.V[:,2].mean()))*2*math.pi/.031))[:,None]
    B3=np.stack([s.x,s.f,s.u]); loc=(s.V-s.em)@B3.T/s.ed; h=s.rw['head']; hn=np.clip(h+s.rw['neck'],0,1)
    # el rostro antiguo se recoge dentro de la cabeza medida, sin cortar la malla: el cuello entra bajo la barba y la melena sin bordes
    d5=np.load('mvs/h5.npz'); from cam import escena as esc_; e5=esc_(d5['V'],d5['F']); C0=A([0,-1.05,-.55]); i_=np.where(h>.02)[0]; q_=loc[i_]-C0; r_=np.linalg.norm(q_,axis=1); q_/=r_[:,None]; t_=e5.cast_rays(o3d.core.Tensor(np.c_[np.broadcast_to(C0,q_.shape),q_].astype(np.float32)))['t_hit'].numpy(); lim=np.where(np.isfinite(t_),np.maximum(t_*.86-.10,.1),np.where(q_[:,2]>-.55,.55,1.5)); rr=np.minimum(r_,lim); loc[i_]=C0+q_*(r_+(rr-r_)*E.smooth(.02,.35,h[i_]))[:,None]
    s.V=s.em+loc@B3*s.ed; sel=[i for i,(f,p) in enumerate(zip(s.F,s.fp)) if p==0]
    # hombros y nuca: se alisa el pliegue que deja el giro de las clavículas
    TR=A([t for f in s.F for t in ((f[0],f[1],f[2]),(f[0],f[2],f[3]))]); Lp=lap(TR,len(s.V)); sm=E.smooth; loc=(s.V-s.em)@np.stack([s.x,s.f,s.u]).T/s.ed; J=lambda n:(s.J[n][0]-s.em)@np.stack([s.x,s.f,s.u]).T/s.ed
    dj=np.minimum(np.linalg.norm(loc-(J('upperarm01.R')+J('clavicle.R'))/2,axis=1),np.linalg.norm(loc-(J('upperarm01.L')+J('clavicle.L'))/2,axis=1)); ws=(1-sm(1.6,3.0,dj))*(1-np.clip(s.rw['hand'],0,1)); wn=np.clip(s.rw['neck'],0,1)*.8; ww=np.maximum(ws,wn)[:,None]; V=s.V.copy()
    for _ in range(70): V=V+.7*ww*(Lp@V-V); V=V-.55*ww*(Lp@V-V) if _%3 else V
    s.V=V; from fig import normales; s.N=normales(s.V,s.F)
    # carnes del cuerpo en el mismo tono que el rostro medido, algo más rosadas (P1130619: pecho y rostro bajo el mismo foco)
    cm=np.median(C[s.rg=='torso'],0); wc=E.smooth(.05,.5,hn)[:,None]; C=C*(1-wc)+cm*wc; C=np.clip((C/cm)**.75*A([.815,.733,.685]),0,1)
    b=MB('Ecce_Homo_Talla'); b.add(s.V,[s.F[i] for i in sel],LB.material('MM_EcceHomo_Carnes',rough=.36,vcol=True,coat=.08),C); ob=b.build(rt); ob.data.uv_layers['UVMap'].data.foreach_set('uv',s.UVl.reshape(-1,4,2)[sel].ravel()); E.limpia(ob)
    E.perizoma(s,M,rt); E.cordones(s,M,rt); E.potencias(s,M,rt); E.columna(s,M,rt)
    B=np.stack([s.x,s.f,s.u]); T=np.eye(4); T[:3,:3]=(B.T@ESP)*s.ed; T[:3,3]=s.em; T=Matrix(T.tolist()); L_=np.load(f'mvs/lod{nivel}.npz'); d=np.load('mvs/h5.npz'); m=mat_tex('MM_EcceHomo_Cabeza',tex+'/EcceHomo_Cabeza_BaseColor'+ext,tex+'/EcceHomo_Cabeza_Normal'+ext,tex+'/EcceHomo_Cabeza_ORM'+ext)
    n=[malla('Ecce_Homo_Cabeza',L_['V'],L_['F'],L_['uv'],m)]+interior(d,qual)
    for x,nm in zip(n[1:],('Ecce_Homo_Ojo_Derecho','Ecce_Homo_Ojo_Izquierdo','Ecce_Homo_Dientes_Inferiores','Ecce_Homo_Dientes_Superiores','Ecce_Homo_Lengua')): x.name=nm;x.data.name=nm
    for x in n: x.matrix_world=T; [c.objects.unlink(x) for c in list(x.users_collection)]; rt.objects.link(x)
    bpy.context.view_layer.update(); return s,n,T
def luz_capilla(T,s,pot=5200,col=(1,.95,.88)):
    l=np.load('mvs/luz.npz')['l']; e=float(s.ed); v=(T.to_3x3()@Vector((l[0],-l[1],l[2]))).normalized(); a=bpy.data.lights.new('Foco','AREA');a.energy=pot*e*e;a.size=2*e;a.color=col;o=bpy.data.objects.new('Foco',a);bpy.context.scene.collection.objects.link(o);o.location=(T@Vector((0,0,-1)))+v*30*e;o.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler(); return o
def cam_foto(k,b,w,T):
    c=camara(k,b,w,T); lo,ro,_=c.matrix_world.decompose(); c.matrix_world=Matrix.LocRotScale(lo,ro,None); c.data.clip_start=.02;c.data.clip_end=60; return c
def compara(vs,sal,T,s,W=480,n=24):
    R=[]
    for k,b in vs:
        cam_foto(k,b,W,T); rinde('/tmp/c.png',n,fa=.22); x=cv2.imread('/tmp/c.png'); f=cv2.imread(f'ref/{k}.jpg')[b[1]:b[3],b[0]:b[2]].astype(np.float32)/255; f=cv2.resize(f,(x.shape[1],x.shape[0]),interpolation=cv2.INTER_AREA); f=np.clip(f/np.percentile(f,98.5)*.93,0,1)**(1/1.5); R.append(np.vstack([np.uint8(f*255),x]))
    h=max(r.shape[0] for r in R); o=np.hstack([np.pad(r,((0,h-r.shape[0]),(0,4),(0,0))) for r in R]); q=min(1,1500/max(o.shape)); cv2.imwrite(sal,cv2.resize(o,None,fx=q,fy=q,interpolation=cv2.INTER_AREA),[1,92])
if __name__=='__main__':
    s,n,T=monta(tex=sys.argv[2] if len(sys.argv)>2 else 'tex'); luz_capilla(T,s); bpy.ops.wm.save_as_mainfile(filepath='/home/claude/eh/prueba.blend')
    compara([('P1130619',(1000,500,3700,3456)),('P1130624',(900,500,3400,3456)),('DSC0285',(1000,600,2700,3300)),('P1130668',(300,1300,3456,4608))],sys.argv[1] if len(sys.argv)>1 else '/tmp/x.jpg',T,s,W=370)
