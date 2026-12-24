# escena Blender: cabeza, ojos de cristal, dientes, pestañas y lágrimas (unidades: m; mundo del ajuste en mm*0.001; Blender Z arriba, -Y hacia delante)
import bpy,sys,os,json,numpy as np
from mathutils import Vector,Matrix
sys.path.insert(0,os.getcwd());os.environ['CAGE']='cage.npz'
from bake import X,UV,Q,C,Rc,proj,H,LM,obs,cKDTree,N,T,least_squares,Ro
W=1e-3
def clear(): bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,col=None,rough=.4,img=None,rimg=None,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];nt=m.node_tree
    if col is not None: b.inputs['Base Color'].default_value=(*col,1)
    b.inputs['Roughness'].default_value=rough
    if img: t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath(img));nt.links.new(t.outputs[0],b.inputs['Base Color'])
    if rimg: t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(os.path.abspath(rimg));t.image.colorspace_settings.name='Non-Color';nt.links.new(t.outputs[0],b.inputs['Roughness'])
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def mesh(n,V,F,uv=None,m=None,smooth=True):
    me=bpy.data.meshes.new(n);me.from_pydata(np.asarray(V,float).tolist(),[],[list(map(int,f)) for f in F]);
    if uv is not None: l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',np.asarray(uv,float).reshape(-1))
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    o=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(o)
    if m: me.materials.append(m)
    me.update();return o
def eye_tex():
    import cv2
    n=1024;y,x=np.mgrid[0:n,0:n];th=(x+.5)/n*2*np.pi;ph=(y+.5)/n*(np.pi/2)   # v: ángulo desde el eje de mirada 0..90°
    RE=float(np.mean(np.load('eyes.npz')['r']));r=np.sin(ph)*RE;rng=np.random.default_rng(5)
    fib=sum(a*np.sin(k*th+p) for k,a,p in zip(rng.integers(20,90,40),rng.uniform(.1,1,40),rng.uniform(0,7,40)));fib/=np.abs(fib).max()
    I=7.45;t=np.clip(r/I,0,1);amb=np.array([.125,.053,.011]);dk=np.array([.035,.022,.018]);mid=np.array([.055,.033,.022])
    k=np.clip((t-.64+.12*fib)/.28,0,1)[...,None];iris=amb*(1-k)+mid*k;iris=iris*(1+.55*fib[...,None]);k=np.clip((t-.90)/.09,0,1)[...,None];iris=iris*(1-k)+dk*k
    pu=np.clip((r-2.8)/.3,0,1)[...,None];iris=iris*pu+.004
    sc=np.array([.33,.27,.21])*np.ones((n,n,1));k=np.clip((r-9.2)/5,0,1)[...,None];sc=sc*(1-k)+np.array([.42,.24,.19])*k
    k=np.clip((r-I)/.55,0,1)[...,None];c=iris*(1-k)+sc*k;c=np.clip(c,0,1);c=np.where(c<.0031308,c*12.92,1.055*c**(1/2.4)-.055)
    cv2.imwrite('Eye.png',(c[...,::-1]*255).astype(np.uint8)[::-1])
def build(level_uv=True):
    clear();eye_tex();obsd={}
    skin=mat('Talla_Encarnacion',img='BaseColor.png',rimg='Rough.png',Specular_IOR_Level=.5,Coat_Weight=.10,Coat_Roughness=.25)
    hd=mesh('Talla_Cabeza',X*W,Q,UV.reshape(-1,2)*[1,-1]*1.+[0,1] if False else np.c_[UV.reshape(-1,2)[:,0],UV.reshape(-1,2)[:,1]],skin)
    ey=np.load('eyes.npz');em=mat('Ojos_Cristal',img='Eye.png',rough=.05,Specular_IOR_Level=.38)
    for s,(c,r,g) in enumerate(zip(ey['c'],ey['r'],np.radians(ey['g']))):
        ax=np.array([np.sin(g[0])*np.cos(g[1]),-np.cos(g[0])*np.cos(g[1]),np.sin(g[1])]);u=np.cross(ax,[0,0,1.]);u/=np.linalg.norm(u);w_=np.cross(u,ax);nu,nv=NOJ;V=[];F=[];uv=[]
        for i in range(nv+1):
            p=i/nv*np.pi/2
            for j in range(nu): t=j/nu*2*np.pi;V.append(c+(r-.05)*(np.cos(p)*ax+np.sin(p)*(np.cos(t)*u+np.sin(t)*w_)))
        for i in range(nv):
            for j in range(nu): F.append([i*nu+j,(i+1)*nu+j,(i+1)*nu+(j+1)%nu,i*nu+(j+1)%nu]);uv+=[[j/nu,i/nv],[j/nu,(i+1)/nv],[(j+1)/nu,(i+1)/nv],[(j+1)/nu,i/nv]]
        dv_=np.array(V)-c;an_=np.arccos(np.clip((dv_@ax)/np.linalg.norm(dv_,axis=1),-1,1));tw_=np.clip((an_-.50)/.75,0,1);tw_=tw_*tw_*(3-2*tw_);sd_=-1 if s==0 else 1;out_=np.clip(dv_[:,0]*sd_/r,0,1);dv_[:,0]*=1+np.where(out_>0,.06,.05)*tw_;V=c+dv_   # esclerótica prolongada hasta la comisura externa
        mesh('Ojo_'+'DI'[s],np.array(V)*W,F,uv,em)
    face_parts(ey);return hd

def tube(P,r0,r1,ns=3):
    P=np.array(P);n=len(P);V=[];F=[];t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);a=np.cross(t[0],[0.3,.2,1.]);a/=np.linalg.norm(a)
    for i in range(n):
        a=a-t[i]*(a@t[i]);a/=np.linalg.norm(a);b=np.cross(t[i],a);r=r0+(r1-r0)*(i/(n-1))**1.5
        for j in range(ns): q=2*np.pi*j/ns;V.append(P[i]+r*(np.cos(q)*a+np.sin(q)*b))
    for i in range(n-1):
        for j in range(ns): F.append([i*ns+j,i*ns+(j+1)%ns,(i+1)*ns+(j+1)%ns,(i+1)*ns+j])
    return V,F
def join(parts):
    V=[];F=[]
    for v,f in parts: o=len(V);V+=list(v);F+=[[i+o for i in q] for q in f]
    return np.array(V),F
def arc(P,n):  # remuestreo por longitud
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,s[-1],n);return np.c_[[np.interp(t,s,P[:,k]) for k in range(3)]].T
def boundary(center,rad):
    E={}
    for f in Q:
        for i in range(4): e=tuple(sorted((f[i],f[(i+1)%4])));E[e]=E.get(e,0)+1
    import collections
    nb=collections.defaultdict(list)
    for (a,b),k in E.items():
        if k==1: nb[a].append(b);nb[b].append(a)
    st=min(nb,key=lambda i:np.linalg.norm(X[i]-center));L=[st];p=None
    while True:
        c=[j for j in nb[L[-1]] if j!=p];p=L[-1];
        if c[0]==st: break
        L.append(c[0])
    return L
NOJ=(64,24)
NP_,NSEG=900,6
def face_parts(ey):
    lash=mat('Pestanas',(.030,.0125,.0075),.55,Specular_IOR_Level=.25)
    for s,k in enumerate(('i','I')):
        # mismas series aleatorias en ambos ojos: pestañas especulares, implantadas en el borde del párpado
        rng=np.random.default_rng(11);c=ey['c'][s];up=arc(X[H[k][0]],400);up=up if s else up[::-1];parts=[]   # 0 = lagrimal, 1 = comisura externa
        k5=np.ones(9)/9;us=np.c_[[np.convolve(np.pad(up[:,j],4,mode='edge'),k5,'valid') for j in range(3)]].T
        Ln=lambda q:np.interp(q,[0,.12,.35,.65,.88,1],[2.2,4.0,6.0,7.4,8.2,6.4])
        for i in range(NP_):
            out=.035+.955*(i+rng.uniform(-.45,.45))/NP_;f=np.clip(out,0,1)*399;i0=min(int(f),398);P=us[i0]*(1-f+i0)+us[i0+1]*(f-i0)
            o=P-c;o/=np.linalg.norm(o);tau=us[min(i0+5,399)]-us[max(i0-5,0)];tau/=np.linalg.norm(tau);u=np.cross(o,tau);u*=np.sign(u[2])
            L=Ln(out)*rng.uniform(.72,1.06);fan=np.interp(out,[0,.4,1],[-.28,.05,.62])+rng.normal(0,.12);lift=.02+rng.normal(0,.085)+.10*out;row=rng.uniform(-.45,1.);q=np.linspace(0,1,NSEG)
            pts=[P-o*.15+u*row*.8+o*row*.15+L*(o*(z-.20*z*z)+u*(lift*z+.30*z*z)+tau*fan*z) for z in q];parts.append(tube(np.array(pts)*W,.115*W*(900/NP_)**.5,.010*W))
        V,F=join(parts);mesh('Pestanas_'+'DI'[s],V,F,None,lash)
    # boca: fondo oscuro y arcada superior
    mu=arc(X[H['m'][0]],200);mc=mu[100];L=boundary(X[H['m'][0]].mean(0)+[0,9,0],20);B=X[L];ce=B.mean(0);V=[*B];n=len(L);F=[]
    for f,dy in((.8,5),(.45,10)): V+=[*(ce+(B-ce)*[f,0,f]+[0,B[:,1].max()-ce[1]+dy,0])]
    for r in range(2):
        for j in range(n): F.append([r*n+j,(r+1)*n+j,(r+1)*n+(j+1)%n,r*n+(j+1)%n])
    V.append(ce+[0,14,0]);F+=[[2*n+j,3*n,2*n+(j+1)%n] for j in range(n)];mesh('Boca_Interior',np.array(V)*W,F,None,mat('Boca',(.030,.008,.006),.6))
    tm=mat('Dientes',(.44,.33,.205),.28,Coat_Weight=.4);parts=[];wd=[10.4,8.0,9.0,8.2];x0=mu[:,0].mean()
    li=lambda x,k:np.interp(x,mu[:,0],mu[:,k])
    yc=li(x0,1)+7.1;Rr=30.
    for sd in(-1,1):
        a=0.
        for j,w_ in enumerate(wd):
            a0=a-.08;a1=a+w_+.08;a+=w_;nu,nv=12,12;V=[];F=[]
            for iv in range(nv+1):
                fv=iv/nv
                for iu in range(nu+1):
                    fu=iu/nu*2-1;ro=1-.10*fu**2 ;th=((a0+a1)/2+fu*(a1-a0)/2*(1-.03*(1-fv)))/Rr;edge=abs(fu)**10*.22+ (max(0,.16-fv)/.16)**2*.8
                    xx=x0+sd*Rr*np.sin(th);yy=yc+Rr*(1-np.cos(th))+edge+ (1-fv)*.6;bot=li(np.clip(xx,mu[0,0],mu[-1,0]),2)-[2.6,2.2,2.4,1.9][j]+.5*abs(fu)**4;V.append([xx,yy,bot+fv*8.5])
            for iv in range(nv):
                for iu in range(nu): q=[iv*(nu+1)+iu,iv*(nu+1)+iu+1,(iv+1)*(nu+1)+iu+1,(iv+1)*(nu+1)+iu];F.append(q if sd>0 else q[::-1])
            parts.append((np.array(V)*W,F))
    V,F=join(parts);mesh('Dientes',V,F,None,tm)
    # lágrimas de cristal
    b=np.load('ba2.npz');XB={str(k):x for k,x in zip(b['N'],b['X'])};kd=cKDTree(X);gl=mat('Lagrimas_Cristal',(1,1,1),.03,Transmission_Weight=.92,IOR=1.45,Coat_Weight=1.)
    from bake import C as CC
    for i,k in enumerate(('t1','t2','t3')):
        # posición: retroproyección de todas las vistas sobre la malla
        vs=[v for v in obs.P if v in CC and k in obs.P[v] and v in('L4','L6','A','C','R','L5')];e=sum(np.linalg.norm(proj(CC[v],X)-np.array(obs.P[v][k],float),axis=1)/CC[v][3] for v in vs)+np.where(N[:,1]>0,1e3,0);j=e.argmin();P,n_=X[j],N[j];print(k,vs,'error medio mm',round(e[j]/len(vs),2))
        g=np.array([0,0,-1.]);g=g-n_*(g@n_);g/=np.linalg.norm(g);t=np.cross(g,n_);nu,nv=20,18;V=[];F=[];hL=[8.0,6.6,8.2][i];rw=[1.8,1.6,1.85][i]
        for a in range(nv+1):
            z=a/nv;r=rw*np.sin(np.pi*z**1.7)**.85*(.25+.75*z) if 0<a<nv else 0
            for bb in range(nu): q=2*np.pi*bb/nu;V.append(P+g*(z-.5)*hL+t*r*np.cos(q)+n_*(r*.75*np.sin(q)+r*.45))
        for a in range(nv):
            for bb in range(nu): F.append([a*nu+bb,(a+1)*nu+bb,(a+1)*nu+(bb+1)%nu,a*nu+(bb+1)%nu])
        mesh('Lagrima_%d'%(i+1),np.array(V)*W,F,None,gl)
def photocam(v,w,h,name=None):
    c=C[v] if isinstance(v,str) else v;R=Rc(c);dist=1/c[6];ce=-R.T@np.array([0,0,dist]);cam=bpy.data.cameras.new(name or 'Foto_%s'%v);o=bpy.data.objects.new(cam.name,cam);bpy.context.scene.collection.objects.link(o)
    M=np.eye(4);M[:3,0]=R[0];M[:3,1]=-R[1];M[:3,2]=-R[2];M[:3,3]=ce*W;o.matrix_world=Matrix(M.tolist());m=max(w,h);cam.sensor_width=36;cam.sensor_fit='AUTO';cam.lens=c[3]*dist/m*36;cam.shift_x=(w/2-c[4])/m;cam.shift_y=(c[5]-h/2)/m;cam.clip_start=.01;return o
def light(d,size,power,col=(1,1,1),tgt=(0,0,0),dist=1.2):
    d=np.array(d,float);d/=np.linalg.norm(d);l=bpy.data.lights.new('L','AREA');l.size=size;l.energy=power;l.color=col;o=bpy.data.objects.new('L',l);bpy.context.scene.collection.objects.link(o);p=Vector((d*dist+np.array(tgt)).tolist());o.location=p;o.rotation_euler=(Vector(tgt)-p).to_track_quat('-Z','Y').to_euler();return o
def world(col,s):
    w=bpy.data.worlds.new('W');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(*col,1);w.node_tree.nodes['Background'].inputs[1].default_value=s
def render(cam,w,h,out,spp=48,view='Standard'):
    s=bpy.context.scene;s.camera=cam;s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=True;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.view_settings.view_transform=view;s.render.filepath=os.path.abspath(out);s.render.image_settings.file_format='PNG';s.cycles.max_bounces=6;bpy.ops.render.render(write_still=True)
