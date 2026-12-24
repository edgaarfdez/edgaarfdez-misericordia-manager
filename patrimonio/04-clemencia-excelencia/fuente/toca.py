# TOCADO PROCESIONAL: tul crema plisado que enmarca el rostro y cae a los lados, cofia oscura y galón dorado (fotos de procesión 2026)
from full import *
from mathutils.bvhtree import BVHTree
import cv2
rng=np.random.default_rng(21)
def noise1(n,scale,seed):  # ruido suave 1D
    r=np.random.default_rng(seed);k=max(int(n/scale)+3,4);from_=r.uniform(-1,1,k);x=np.linspace(0,k-1.001,n);i=x.astype(int);f=x-i;f=f*f*(3-2*f);return from_[i]*(1-f)+from_[i+1]*f
def noise2(h,w,sy,sx,seed):
    r=np.random.default_rng(seed);a=r.uniform(-1,1,(max(int(h/sy)+3,4),max(int(w/sx)+3,4))).astype(np.float32);return cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC)
SS_=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
O=np.array([-.005,-.045,1.495])
def toca(NF=56,NA=100,PL=19,PS=9,seed=4,bvh=None):
    NV=PL*PS+1;v=np.linspace(0,1,NV)
    # trayectorias medidas en la vista frontal de procesión (MSC03618/03620): borde interior junto al rostro y borde exterior bajo la corona
    def path(half,top,zb,zs,xb,nu,p=2.25,cx=-.0045):   # caída recta + arco superelíptico
        t=np.linspace(-1,1,401);th=t*np.pi/2;ar=np.c_[cx+half*np.sign(np.sin(th))*np.abs(np.sin(th))**(2/p),zs+(top-zs)*np.abs(np.cos(th))**(2/p)]
        z_=np.linspace(zb,zs,120)[:-1];q=((z_-zb)/(zs-zb));xl=xb+(half-xb)*SS_(q*1.15)
        return np.r_[np.c_[cx-xl,z_],ar,np.c_[cx+xl,z_][::-1]],np.r_[np.linspace(0,1,119,endpoint=False),1+np.linspace(0,1,401),np.linspace(2,3,120)[1:]]
    I_,ti=path(.0630,1.527,1.326,1.462,.0560,0,cx=-.0058);E_,te=path(.114,1.583,1.312,1.485,.158,0)
    NU=NF*2+NA;tu=np.r_[np.linspace(0,1,NF,endpoint=False),np.linspace(1,2,NA,endpoint=False),np.linspace(2,3,NF)]
    f2=lambda Pp,t_:np.c_[np.interp(tu,t_,Pp[:,0]),np.interp(tu,t_,Pp[:,1])]
    Ia,Ea=f2(I_,ti),f2(E_,te);XZ=Ia[:,None]*(1-v[None,:,None])+Ea[:,None]*v[None,:,None]
    fr=lambda x,z:bvh.ray_cast(Vector((float(x),-.4,float(z))),Vector((0,1,0)))
    up_=np.clip((XZ[...,1]-1.44)/.09,0,1);zz=XZ[...,1]
    yi=np.interp(Ia[:,1],[1.326,1.37,1.42,1.46,1.50,1.531],[-.124,-.106,-.086,-.080,-.100,-.137]);yo=np.interp(Ea[:,1],[1.312,1.38,1.45,1.52,1.583],[-.114,-.082,-.054,-.046,-.052])
    k_=np.interp(Ia[:,1],[1.33,1.46,1.53],[1.5,1.5,1.7]);Y=yi[:,None]+(yo-yi)[:,None]*v[None]**k_[:,None]
    Hs=np.full(Y.shape,np.nan)
    for i in range(0,NU):
        for j in range(0,NV,3):
            h=fr(XZ[i,j,0],XZ[i,j,1]);Hs[i,j]=h[0].y if h[0] is not None else .2
    for i in range(NU): Hs[i]=np.interp(np.arange(NV),np.arange(0,NV,3),Hs[i,::3])
    Hs=np.where(np.abs(XZ[...,0]+.0045)>.0615,np.maximum(Hs,-.082),Hs)
    Y=np.minimum(Y,Hs-.0072);Y=cv2.GaussianBlur(Y.astype(np.float32),(0,0),3.2);Y=np.minimum(Y,Hs-.0062);Y=cv2.GaussianBlur(Y.astype(np.float32),(0,0),1.2)
    P=np.dstack([XZ[...,0],Y,XZ[...,1]]);fall=np.clip((1.475-Ia[:,1])/.135,0,1);af=np.clip((1.535-Ia[:,1])/.06,0,1)
    # plisado irregular: anchos, profundidades y deriva propios de cada tabla
    wd=rng.uniform(.6,1.5,PL);ed=np.r_[0,np.cumsum(wd)];ed/=ed[-1];dep=rng.uniform(.5,1.35,PL)
    H=np.zeros((NU,NV));dl=noise2(NU,PL+1,26,1.0,seed+31)*.32*(np.r_[0,np.ones(PL-1),0] if True else 1)
    for a in range(NU):
        e2=np.sort(ed+dl[a]*np.r_[0,np.minimum(wd[:-1],wd[1:]),0]/wd.sum());i=np.clip(np.searchsorted(e2,v,side='right')-1,0,PL-1);tl=(v-e2[i])/(e2[i+1]-e2[i]+1e-9);kp=.62;f=np.where(tl<kp,np.sin(np.pi/2*np.clip(tl/kp,0,1)),np.cos(np.pi/2*np.clip((tl-kp)/(1-kp),0,1)));H[a]=f*dep[i]
    amp=(.0014+.0026*af**1.5+.0022*SS_(fall*1.3));amp=amp*(1+.35*noise1(len(P),18,seed+7));H=cv2.GaussianBlur(H.astype(np.float32),(0,0),PS*.10+.2).astype(float);H=H*amp[:,None]+.0005*noise2(NU,NV,9,PS*.7,seed+9)*(.4+fall[:,None])+.0060*noise2(NU,NV,34,26,seed+11)*(.15+fall[:,None])+.0016*noise2(NU,NV,16,14,seed+13)*(.3+fall[:,None])
    H*=SS_(v/.04)[None]*.85+.15
    du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1);N_=np.cross(du,dv);N_/=np.linalg.norm(N_,axis=2,keepdims=True)+1e-12
    c_=P-np.array([-.005,-.02,1.45]);sg=np.sign((N_*c_).sum(2));sg=np.sign(cv2.GaussianBlur(sg.astype(np.float32),(0,0),9)+1e-6);N_*=sg[...,None]
    P=P+N_*H[...,None]
    # deriva lateral y bajo irregular, tabla a tabla
    sw=noise2(NU,NV,30,22,seed+17)*.0035*fall[:,None];P[...,0]+=sw;lb=noise1(NV,PS*3.,seed+19)*.006;P[...,2]+=lb[None]*fall[:,None]**2
    # vuelta de la tela: dobladillo hacia dentro en el borde del rostro y en los bajos (grosor aparente, sin canto de papel)
    ou=np.gradient(XZ,axis=1)[:,0];ou/=np.linalg.norm(ou,axis=1,keepdims=True)+1e-9;p0=P[:,0];cols=[p0+np.c_[ou[:,0]*a,np.full(NU,b),ou[:,1]*a] for a,b in((.0030,.0062),(.0005,.0038),(-.0005,.0014))];P=np.concatenate([np.stack(cols,1),P],1);N_=np.concatenate([np.repeat(N_[:,:1],3,1),N_],1)
    v=np.r_[-.012,-.007,-.003,v];NV+=3
    for i_,a,b in((0,.0040,.0060),(1,.0015,.0030)):
        for e,g in((i_,2),(NU-1-i_,NU-3)): P[e]=P[g]+np.array([0,b,a-.0022])
    idx=np.arange(NU*NV).reshape(NU,NV);F_=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4)
    sl=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,0],axis=0),axis=1))];uv=np.stack([np.repeat((sl/sl[-1])[:,None],NV,1),np.repeat(v[None],NU,0)],-1).reshape(-1,2)
    return P,N_,F_,uv[F_.ravel()]
def toca_tex(n=2048):
    # tul crema de trama fina: sin vetas largas; arrugado suave y motivos dorados bordados dispersos
    h,w=n//2,n
    cr=noise2(h,w,26,70,2)*.6+noise2(h,w,11,26,3)*.4;yy,xx=np.mgrid[0:h,0:w];me=(np.sin(xx*2*np.pi/5.)*np.sin(yy*2*np.pi/5.)).astype(np.float32)
    c=np.array([.70,.632,.525])*(1+.035*cr[...,None]+.035*me[...,None]);r=np.random.default_rng(8);mot=np.zeros((h,w),np.float32);gx_,gy_=22,11
    for i in range(gx_):
        for j in range(gy_):
            x=(i+.5*(j%2)+.5+r.uniform(-.22,.22))/gx_%1;y=(j+.5+r.uniform(-.22,.22))/gy_
            if .30<x<.70 and r.uniform()<.35: continue
            X_,Y_=x*w,y*h;a=r.uniform(5.5,8.5);t0=r.uniform(0,6.28)
            for q in range(5): an=t0+q*2*np.pi/5;cv2.ellipse(mot,((X_+np.cos(an)*a)*1.,Y_+np.sin(an)*a*.62),(a*1.15,a*.42),np.degrees(np.arctan2(np.sin(an)*.62,np.cos(an))),0,360,1.,-1,cv2.LINE_AA) if 0 else cv2.ellipse(mot,(int(X_+np.cos(an)*a),int(Y_+np.sin(an)*a*.62)),(int(a*.62),max(int(a*.26),1)),float(np.degrees(an)),0,360,1.,-1,cv2.LINE_AA)
            cv2.circle(mot,(int(X_),int(Y_)),2,.6,-1,cv2.LINE_AA)
    mot=cv2.GaussianBlur(mot,(0,0),.7);c=c*(1-.8*mot[...,None])+np.array([.62,.43,.17])*(.8*mot[...,None])
    pr=np.clip(c,0,1);s=np.where(pr<.0031308,pr*12.92,1.055*pr**(1/2.4)-.055);cv2.imwrite('Toca_BaseColor.png',(s[...,::-1]*255).astype(np.uint8))
    hgt=cv2.GaussianBlur((cr*1.6+me*.10+mot*.8).astype(np.float32),(0,0),.8);gx=cv2.Sobel(hgt,5,1,0);gy=cv2.Sobel(hgt,5,0,1);nn=np.dstack([-gx,gy,np.ones_like(gx)*2.2]);nn/=np.linalg.norm(nn,axis=2,keepdims=True);cv2.imwrite('Toca_Normal.png',((nn[...,::-1]*.5+.5)*255).astype(np.uint8))
    orm=np.dstack([mot*.75,.86-.46*mot,np.ones_like(mot)]);cv2.imwrite('Toca_ORM.png',(np.clip(orm,0,1)*255).astype(np.uint8))
def pbr(n,base,orm=None,nrm=None,ns=1.,**k):
    m=mat(n,img=base,**k);nt=m.node_tree;b=nt.nodes['Principled BSDF']
    if orm:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath(orm));t.image.colorspace_settings.name='Non-Color';sp=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(t.outputs[0],sp.inputs[0]);nt.links.new(sp.outputs[1],b.inputs['Roughness']);nt.links.new(sp.outputs[2],b.inputs['Metallic'])
    if nrm:
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath(nrm));t.image.colorspace_settings.name='Non-Color';q=nt.nodes.new('ShaderNodeNormalMap');q.inputs[0].default_value=ns;nt.links.new(t.outputs[0],q.inputs[1]);nt.links.new(q.outputs[0],b.inputs['Normal'])
    return m
def galon_tex():
    # encaje de oro: dibujo repetido de ondas y flores (diseño aproximado, sin fotografía de detalle)
    h,w=256,2048;z=np.zeros((h,w),np.float32);p=128
    for i in range(-1,w//p+2):
        x=i*p
        for rr,l in((58,.75),(44,.55),(30,.9)): cv2.ellipse(z,(x+p//2,h-26),(rr,int(rr*1.15)),0,180,360,l,5,cv2.LINE_AA)
        for q in range(6): an=q*np.pi/3;cv2.ellipse(z,(int(x+p//2+15*np.cos(an)),int(h-44+15*np.sin(an))),(10,5),np.degrees(an),0,360,1.,-1,cv2.LINE_AA)
        for q in range(5): an=q*2*np.pi/5+.3;cv2.ellipse(z,(int(x+17*np.cos(an)),int(92+17*np.sin(an))),(12,6),np.degrees(an),0,360,.95,-1,cv2.LINE_AA)
        cv2.ellipse(z,(x+p//2,86),(34,20),0,0,360,.7,4,cv2.LINE_AA);cv2.circle(z,(x+p//2,86),8,1.,-1,cv2.LINE_AA)
    for y in(20,34,h-14): cv2.line(z,(0,y),(w,y),.8,5,cv2.LINE_AA)
    xx=np.arange(w)[None];tw=.12*np.sin(xx*2*np.pi/8.+np.arange(h)[:,None]*.8);z=z*(1+tw);z=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.3)
    col=np.array([.20,.125,.04])*(1-z[...,None].clip(0,1))+np.array([.86,.60,.24])*z[...,None].clip(0,1);s=np.clip(col,0,1)**(1/2.2);cv2.imwrite('Galon_BaseColor.png',(s[...,::-1]*255).astype(np.uint8));gx=cv2.Sobel(z,5,1,0);gy=cv2.Sobel(z,5,0,1);nn=np.dstack([-gx*.9,gy*.9,np.ones_like(gx)*1.6]);nn/=np.linalg.norm(nn,axis=2,keepdims=True);cv2.imwrite('Galon_Normal.png',((nn[...,::-1]*.5+.5)*255).astype(np.uint8))
    cv2.imwrite('Galon_ORM.png',np.dstack([np.clip(130+110*z,0,235),np.clip(140-55*z,60,150),np.full((h,w),255)]).astype(np.uint8))
def galon(P,N_,wd=.021,seed=2,step=1):
    NU=len(P);sf=lambda a:cv2.GaussianBlur(np.pad(a,((40,40),(0,0)),mode='reflect',reflect_type='odd').astype(np.float32),(1,0*2+1) if 0 else (1,201),NU/34)[40:-40].astype(float) if NU>90 else a
    E=sf(P[:,-1]);Nn=sf(N_[:,-1]);Nn/=np.linalg.norm(Nn,axis=1,keepdims=True);T_=np.gradient(E,axis=0);T_/=np.linalg.norm(T_,axis=1,keepdims=True);Bn=np.cross(T_,Nn);Bn/=np.linalg.norm(Bn,axis=1,keepdims=True);iv=sf(P[:,-1]-P[:,-(NU//40+3)]);Bn*=np.sign((Bn*iv).sum(1))[:,None]
    m=9;q=np.linspace(-.62,.38,m);H=.0034*np.sin(np.pi*np.linspace(0,1,m))+0;V=np.stack([E+Bn*(q_*wd+max(-q_,0)/.62*.0022*np.sin(np.r_[0,np.cumsum(np.linalg.norm(np.diff(E,axis=0),axis=1))]*2*np.pi/.0112))[:,None]+Nn*(h+.0052+.0052*SS_((1.44-E[:,2])/.09))[:,None] for j,(q_,h) in enumerate(zip(q.tolist(),H.tolist()))],1)
    idx=np.arange(NU*m).reshape(NU,m);F_=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4);sl=np.r_[0,np.cumsum(np.linalg.norm(np.diff(E,axis=0),axis=1))]/.18
    uv=np.stack([np.repeat(sl[:,None],m,1),np.repeat(np.linspace(0,1,m)[None],NU,0)],-1).reshape(-1,2);return V.reshape(-1,3),F_,uv[F_.ravel()]
def add_toca(hd,**kw):
    toca_tex();galon_tex();A=np.empty(len(hd.data.vertices)*3);hd.data.vertices.foreach_get('co',A);A=A.reshape(-1,3);bv=BVHTree.FromPolygons(A.tolist(),[list(map(int,q)) for q in Q])
    sub=kw.pop('sub',(1,1));P,N_,F_,uv=toca(bvh=bv,**kw);GV,GF,GU=galon(P,N_)
    if sub!=(1,1):   # los niveles ligeros salen de la misma tela maestra
        nu_,nv_=P.shape[:2];rs=np.unique(np.r_[0,2,np.arange(2,nu_-2,sub[0]),nu_-3,nu_-1]);cs=np.unique(np.r_[0,2,3,np.arange(3,nv_,sub[1]),nv_-1]);UU=np.zeros((nu_*nv_,2));UU[F_.ravel()]=uv
        def qd(a,b): i_=np.arange(a*b).reshape(a,b);return np.stack([i_[:-1,:-1],i_[:-1,1:],i_[1:,1:],i_[1:,:-1]],-1).reshape(-1,4)
        Pm=P;P=P[np.ix_(rs,cs)];N_=N_[np.ix_(rs,cs)];UU=UU.reshape(nu_,nv_,2)[np.ix_(rs,cs)].reshape(-1,2);F_=qd(len(rs),len(cs));uv=UU[F_.ravel()]
        g_=GV.reshape(nu_,-1,3);m_g=g_.shape[1];cg=np.unique(np.r_[0,np.arange(0,m_g,1 if sub[0]<3 else 2),m_g-1]);gu=np.zeros((nu_*m_g,2));gu[GF.ravel()]=GU;GV=g_[np.ix_(rs,cg)].reshape(-1,3);GF=qd(len(rs),len(cg));GU=gu.reshape(nu_,m_g,2)[np.ix_(rs,cg)].reshape(-1,2)[GF.ravel()]
    o=mesh('Toca_Tul',P.reshape(-1,3),F_,uv,pbr('Tul_Plisado','Toca_BaseColor.png','Toca_ORM.png','Toca_Normal.png',.6,Sheen_Weight=.35,Specular_IOR_Level=.3))
    V,F2,uv2=GV,GF,GU;mesh('Toca_Galon',V,F2,uv2,pbr('Galon_Dorado','Galon_BaseColor.png','Galon_ORM.png','Galon_Normal.png',1.))
    # cofia oscura: casquete sobre la talla, solo donde la tapa el tocado
    from align_model import LM as L_
    ctr=np.array([-.005,-.045,1.495]);d_=A-ctr;rho=((np.abs(d_[:,0])/.0595)**2.3+(np.maximum(d_[:,2],0)/.044)**2.3)**(1/2.3);keep=((rho>1)|(A[:,1]>-.075))&(A[:,2]>1.405)&~((A[:,2]>1.522)&(A[:,1]<-.088))&((A[:,2]>1.485)|(A[:,1]>-.078));q=Q[keep[Q].all(1)];u,i=np.unique(q,return_inverse=True);NN=np.empty(len(A)*3);hd.data.vertices.foreach_get('normal',NN);NN=NN.reshape(-1,3)
    _tb=BVHTree.FromPolygons(P.reshape(-1,3).tolist(),F_.tolist());_cv=A[u]+NN[u]*.0009;_nd=np.array([(lambda r:.006 if r[3] is None else r[3])(_tb.find_nearest(Vector(q_.tolist()),.006)) for q_ in _cv]);_cv=np.where((_nd<.0030)[:,None],A[u]-NN[u]*.0012,_cv)
    mesh('Cofia',_cv,i.reshape(q.shape),None,mat('Cofia_Oscura',(.012,.011,.016),.85))
    return P

def pechera(names=('Clemencia_Saya','Talla_Cabeza'),NU=90,PL=19,PS=8):
    V=[];F_=[];o=0
    for nme in names:
        ob=bpy.data.objects[nme];M=np.array(ob.matrix_world);A=np.empty(len(ob.data.vertices)*3);ob.data.vertices.foreach_get('co',A);A=A.reshape(-1,3)@M[:3,:3].T+M[:3,3];V+=A.tolist();F_+=[[i+o for i in p.vertices] for p in ob.data.polygons];o+=len(A)
    bv=BVHTree.FromPolygons(V,F_)
    gx=np.arange(-.21,.2101,.003);gz=np.arange(1.0,1.3901,.003);D_=np.array([[(lambda h:-h[0].y if h[0] is not None else 0.)(bv.ray_cast(Vector((float(x),-.45,float(z))),Vector((0,1,0)))) for x in gx] for z in gz],np.float32)
    D_=cv2.morphologyEx(D_,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(41,61)));D_=np.maximum(cv2.GaussianBlur(D_,(0,0),4.),D_)
    from scipy.interpolate import RegularGridInterpolator as RGI
    fy_=RGI((gz,gx),-cv2.GaussianBlur(D_,(0,0),1.5),bounds_error=False,fill_value=None)
    from scipy.interpolate import CubicSpline
    out=[]
    for sd,lift,seed in((1,.0135,41),(-1,.0195,57)):
        a=np.array([(-.056,1.352),(-.028,1.328),(.012,1.303),(.052,1.262),(.066,1.205),(.052,1.140),(.020,1.085)]);b=np.array([(-.168,1.362),(-.184,1.300),(-.172,1.235),(-.150,1.180),(-.116,1.130),(-.070,1.090),(-.012,1.062)])
        NV=PL*PS+1;t=np.linspace(0,1,7);u=np.linspace(0,1,NU);A=CubicSpline(t,a)(u);B=CubicSpline(t,b)(u);v=np.linspace(0,1,NV);XZ=A[:,None]*(1-v[None,:,None])+B[:,None]*v[None,:,None];XZ[...,0]*=sd;XZ[...,0]-=.004
        Y=fy_(np.stack([XZ[...,1],XZ[...,0]],-1)).astype(np.float32)-lift
        P=np.dstack([XZ[...,0],Y,XZ[...,1]]);r=np.random.default_rng(seed);wd=r.uniform(.45,1.7,PL);ed=np.r_[0,np.cumsum(wd)]/wd.sum();dep=r.uniform(.4,1.4,PL);dl=noise2(NU,PL+1,22,1.,seed+1)*.3;H=np.zeros((NU,NV))
        for i in range(NU): e2=np.sort(ed+dl[i]*np.r_[0,np.minimum(wd[:-1],wd[1:]),0]/wd.sum());k=np.clip(np.searchsorted(e2,v,side='right')-1,0,PL-1);tl=(v-e2[k])/(e2[k+1]-e2[k]+1e-9);H[i]=np.where(tl<.62,np.sin(np.pi/2*np.clip(tl/.62,0,1)),np.cos(np.pi/2*np.clip((tl-.62)/.38,0,1)))*dep[k]
        H=H*(.0034*(1+.3*noise1(NU,14,seed+3)))[:,None]+.002*noise2(NU,NV,20,14,seed+4)+.0005*noise2(NU,NV,9,5,seed+5);du=np.gradient(P,axis=0);dv=np.gradient(P,axis=1);N_=np.cross(du,dv);N_/=np.linalg.norm(N_,axis=2,keepdims=True)+1e-12;N_*=np.where(N_[...,1:2]>0,-1,1);P=P+N_*np.maximum(H,-.001)[...,None];P[...,1]-=.011*SS_((np.abs(P[...,0]+.004)-.09)/.05)*SS_((P[...,2]-1.18)/.08)
        idx=np.arange(NU*NV).reshape(NU,NV);Fq=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4);uv=np.stack([np.repeat(u[:,None]*.28,NV,1),np.repeat(v[None],NU,0)],-1).reshape(-1,2);mesh('Pechera_Tul_'+('A' if sd>0 else 'B'),P.reshape(-1,3),Fq,uv[Fq.ravel()],bpy.data.materials['Tul_Plisado'])

def recorta(hd,z=1.312,x=.088):
    import bmesh
    b=bmesh.new();b.from_mesh(hd.data);bmesh.ops.delete(b,geom=[v for v in b.verts if v.co.z<z or (v.co.z<1.36 and abs(v.co.x+.004)>x)],context='VERTS');b.to_mesh(hd.data);b.free();hd.data.update()

def abre_manto():   # el manto del altar se abre lo justo para dejar sitio al tocado (solo contexto)
    o=bpy.data.objects['Clemencia_Manto'];A=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',A);A=A.reshape(-1,3);w=SS_((A[:,2]-1.0)/.25);A[:,0]*=1+.17*w;A[:,1]+=.022*w*SS_((A[:,2]-1.25)/.2);o.data.vertices.foreach_set('co',A.ravel());o.data.update()
