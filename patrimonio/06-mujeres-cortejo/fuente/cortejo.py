# python cortejo.py carpeta_modelos salida · tres figuras femeninas del cortejo: maniquíes de sala con cuerpo y manos de la biblioteca propia (MakeHuman, CC0), cabeza lisa y ropa modelada aquí.
# Documentado en la foto «Cirio y rosario» de la galería de la Cofradía: abrigo negro por debajo de la rodilla, guantes de encaje negro, cirio, rosario, medalla con cordón, medias y zapato negros.
# Propuesta sin foto propia: peineta y mantilla (el cortejo lleva «manolas», pero ninguna foto disponible enseña la cabeza). El encaje es un dibujo nuevo, no copia de ninguna pieza.
import bpy,sys,json,struct,math,numpy as np
from mathutils import Vector
from scipy.ndimage import gaussian_filter,gaussian_filter1d
D,sal=sys.argv[-2:]
def lee(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),b[28+n:]
def acc(G,B,i):
    a=G['accessors'][i];v=G['bufferViews'][a['bufferView']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];t={5126:'f4',5123:'u2',5121:'u1',5125:'u4',5122:'i2',5120:'i1'}[a['componentType']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride');z=np.dtype(t).itemsize*k
    q=np.frombuffer(B,t,a['count']*k,o).reshape(-1,k) if not s or s==z else np.stack([np.frombuffer(B,t,k,o+s*j) for j in range(a['count'])]);return q.astype(float)/({'u2':65535,'i2':32767,'u1':255,'i1':127}.get(t,1) if a.get('normalized') else 1)
def trs(t,r,s):
    x,y,z,w=np.array(r)/np.linalg.norm(r);M=np.eye(4);M[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(s);M[:3,3]=t;return M
def mundo(G,L):
    P={c:i for i,n in enumerate(G['nodes']) for c in n.get('children',[])};W={}
    def w(i):
        if i not in W:W[i]=(w(P[i]) if i in P else np.eye(4))@L[i]
        return W[i]
    return {n.get('name'):w(i) for i,n in enumerate(G['nodes'])}
loc=lambda G:{i:(np.array(n['matrix']).reshape(4,4).T if 'matrix' in n else trs(n.get('translation',[0]*3),n.get('rotation',[0,0,0,1]),n.get('scale',[1]*3))) for i,n in enumerate(G['nodes'])}
C4=np.array([[1,0,0,0],[0,0,-1,0],[0,1,0,0],[0,0,0,1.]])     # glTF → Blender
def pose(ropa,anim,clip,frac):
    G,B=lee(ropa);W0=mundo(G,loc(G));sk=G['skins'][0];ib=acc(G,B,sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);IB={G['nodes'][j]['name']:ib[k] for k,j in enumerate(sk['joints'])}
    H,E=lee(anim);A=next(a for a in H['animations'] if a['name']==clip);L=loc(H);T={}
    for i,n in enumerate(H['nodes']):T[i]=[n.get('translation',[0]*3),n.get('rotation',[0,0,0,1]),n.get('scale',[1]*3)]
    for c in A['channels']:
        s=A['samplers'][c['sampler']];t=acc(H,E,s['input'])[:,0];v=acc(H,E,s['output']);k=int(np.argmin(abs(t-frac*t[-1])));T[c['target']['node']][{'translation':0,'rotation':1,'scale':2}[c['target']['path']]]=v[k] if s.get('interpolation')!='CUBICSPLINE' else v[k*3+1]
    W=mundo(H,{i:trs(*v) for i,v in T.items()});return {b:C4@W[b]@IB[b]@np.linalg.inv(C4) for b in IB if b in W},{b:C4@W[b] for b in W}
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,c,r,m=0,doble=False):
    x=bpy.data.materials.get(n)
    if x:return x
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;x.use_backface_culling=not doble;return x
def img(n,a,cs='sRGB'):
    h,w=a.shape[:2];i=bpy.data.images.new(n,w,h,alpha=a.shape[2]==4);i.colorspace_settings.name=cs;q=np.ones((h,w,4),np.float32);q[...,:a.shape[2]]=a[::-1];i.pixels.foreach_set(q.ravel());i.pack();return i
def tex(m,i,a='Base Color',alfa=False,velo=False):
    t=m.node_tree;b=t.nodes['Principled BSDF'];n=t.nodes.new('ShaderNodeTexImage');n.image=i
    if a=='Normal':k=t.nodes.new('ShaderNodeNormalMap');t.links.new(n.outputs[0],k.inputs[1]);t.links.new(k.outputs[0],b.inputs['Normal'])
    else:t.links.new(n.outputs[0],b.inputs[a])
    if velo:t.links.new(n.outputs[1],b.inputs['Alpha'])
    if alfa:
        r=t.nodes.new('ShaderNodeMath');r.operation='GREATER_THAN';r.inputs[1].default_value=.42;t.links.new(n.outputs[1],r.inputs[0]);t.links.new(r.outputs[0],b.inputs['Alpha'])
# ---- encaje: tul hexagonal, ramos y remate en ondas. v=1 arriba, v=0 abajo
def encaje(H=1024,W=512,semilla=3,borde=.16,cuerpo=.9):
    y,x=np.mgrid[0:H,0:W].astype(float);a=np.zeros((H,W));p=9.;                                           # tul
    for k in range(3):
        an=math.pi/3*k;q=(x*math.cos(an)+y*math.sin(an));per=W/round(W/p) if k==0 else p*1.0;a=np.maximum(a,np.clip(1.25-abs((q/per%1)-.5)*per/1.05,0,1)*.78)
    m=np.zeros((H,W));r=np.random.default_rng(semilla)
    def flor(cx,cy,R,n,f0=0):
        nonlocal m
        for ox in(-W,0,W):
            dx,dy=x-cx-ox,y-cy;d=np.hypot(dx,dy);t=np.arctan2(dy,dx)+f0;pet=R*(.62+.38*np.abs(np.cos(n*t/2)));m=np.maximum(m,((d<pet)&~((d>pet*.52)&(d<pet*.66))&~(d<R*.13)).astype(float))
    def hoja(cx,cy,L,an):
        nonlocal m
        for ox in(-W,0,W):
            dx,dy=x-cx-ox,y-cy;u=dx*math.cos(an)+dy*math.sin(an);v=-dx*math.sin(an)+dy*math.cos(an);s=np.clip(u/L,0,1);w=L*.24*np.sin(np.pi*s)**.8;m=np.maximum(m,((u>0)&(u<L)&(abs(v)<w)&(abs(v)>L*.018)).astype(float))
    def rama(cx,cy,s,e):
        flor(cx,cy,30*s,6,e)
        for i,an in enumerate((.5,2.6,3.9,5.5)):hoja(cx+33*s*math.cos(an+e),cy+33*s*math.sin(an+e),50*s,an+e+.25)
    for i,(cx,cy) in enumerate(((90,70),(340,150),(110,270),(380,350),(190,455),(420,560),(90,610),(290,735))):rama(cx,cy,cuerpo*(1+.1*r.random()),r.random()*6)
    yb=H*(1-borde)
    for i in range(4):
        cx=W/4*(i+.5);flor(cx,yb+62,44,8,.2)
        for s in(-1,1):hoja(cx+s*14,yb+118,52,math.pi/2-s*1.05);hoja(cx+s*48,yb+30,42,-math.pi/2+s*.5)
        for k in range(5):flor(cx-52+26*k,yb-6,9,5)
    onda=H-26-22*np.abs(np.sin(np.pi*x/(W/8)));lin=np.abs(y-onda)<7;m=np.maximum(m,lin.astype(float));a=np.maximum(a,gaussian_filter(m,.7));a=np.maximum(a,.54);a[y>onda+7]=0;a[(y>yb+6)&(y<onda)]=np.maximum(a[(y>yb+6)&(y<onda)],.38)
    c=np.ones((H,W,4));c[...,:3]=(np.array([.0055,.005,.006])*(1+1.2*m)[...,None])**(1/2.2);c[...,3]=np.clip(a,0,1);return c
lana=np.random.default_rng(1).standard_normal((512,512));lana=gaussian_filter(lana,1.1,mode='wrap')*1.2+gaussian_filter(np.random.default_rng(2).standard_normal((512,512)),5,mode='wrap')*3;lana/=lana.std();gy,gx=np.gradient(lana*.35);N=np.stack([-gx,gy,np.ones_like(gx)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
Mab=mat('Pano_Negro',(.009,.0085,.0095),.90);tex(Mab,img('pano_nrm',N*.5+.5,'Non-Color'),'Normal');Mg=mat('Guante_Encaje',(.010,.009,.0095),.8);Mz=mat('Zapato_Negro',(.012,.012,.013),.28);Mme=mat('Media_Negra',(.045,.032,.030),.55);Men=mat('Encaje_Negro',(.02,.02,.02),.62,0,True);tex(Men,img('encaje',encaje()),velo=True)
Mpe=mat('Peineta_Carey',(.10,.032,.012),.18,0,True);Mce=mat('Cera',(.86,.80,.66),.42);Mbo=mat('Boton_Negro',(.015,.015,.016),.2);Mpl=mat('Plata_Medalla',(.80,.79,.76),.26,1);Mma=mat('Maniqui_Marfil',(.50,.44,.36),.62);Mcu=mat('Cuenta_Negra',(.012,.011,.012),.16);Mco=mat('Cordon_Negro',(.03,.012,.014),.7)
def malla(n,V,F,m,UV=None,suave=True):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]);me.materials.append(m)
    if UV is not None:l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',np.array([UV[q.vertex_index] for q in me.loops],np.float32).ravel())
    if suave:me.shade_smooth()
    o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);return o
def cinta(P,nu,nv,cierra=False):return [(i*(nv)+j,((i+1)%nu if cierra else i+1)*nv+j,((i+1)%nu if cierra else i+1)*nv+j+1,i*nv+j+1) for i in range(nu if cierra else nu-1) for j in range(nv-1)]
def tubo(n,Q,R,m,seg=10):
    Q=np.array(Q,float);R=np.broadcast_to(R,(len(Q),));T=np.gradient(Q,axis=0);T/=np.maximum(np.linalg.norm(T,axis=1,keepdims=True),1e-9);A=np.cross(T[0],[0,0,1.] if abs(T[0,2])<.9 else [1.,0,0]);V=[]
    for q,t,r in zip(Q,T,R):A=A-t*(A@t);A/=np.linalg.norm(A);B=np.cross(t,A);V+=[q+r*(math.cos(a)*A+math.sin(a)*B) for a in np.linspace(0,2*np.pi,seg,endpoint=False)]
    k=len(Q);F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(k-1) for j in range(seg)]+[tuple(range(seg))[::-1],tuple((k-1)*seg+j for j in range(seg))];return malla(n,V,F,m)
def recogido(X,ztop,nom,tono,r):                             # pelo estirado hacia atrás con moño bajo: envolvente del cráneo por rayos, sin copiar ningún peinado real
    from scipy.spatial import cKDTree
    K=X[X[:,2]>ztop-.17];ce=np.array([K[:,0].mean(),(K[:,1].min()+K[:,1].max())/2+.012,ztop-.092]);d=X-ce;l=np.linalg.norm(d,axis=1);kd=cKDTree(d/l[:,None]);na,nf=72,26;V=[];U=[]
    pm=np.interp(np.abs(np.linspace(-180,180,na,endpoint=False)),[0,25,48,66,82,100,125,180],[53,54,62,76,84,102,117,123])
    RR=np.zeros((na,nf))
    for i,a in enumerate(np.linspace(-np.pi,np.pi,na,endpoint=False)):
        for j in range(nf):
            f=math.radians(pm[i])*j/(nf-1);q=np.array([math.sin(a)*math.sin(f),-math.cos(a)*math.sin(f),math.cos(f)]);RR[i,j]=np.median(l[kd.query(q,k=9)[1]])
    RR=gaussian_filter(RR,(1.6,1.2),mode=('wrap','nearest'))
    for i,a in enumerate(np.linspace(-np.pi,np.pi,na,endpoint=False)):
        for j in range(nf):
            s=j/(nf-1);f=math.radians(pm[i])*s;q=np.array([math.sin(a)*math.sin(f),-math.cos(a)*math.sin(f),math.cos(f)]);p=ce+q*(RR[i,j]+.0165*(1-s**6)+.0005+.0012*math.sin(i*2.6)*s);V.append(p);x,y=p[0]-ce[0],p[1]-ce[1];U.append(((math.atan2(x,.10-(p[2]-ce[2])*.0+.02))*3.,(y*1.6+p[2])*4))
    Mp=mat('Pelo_'+tono,(.03,.02,.015),.38,0,True)
    if len(Mp.node_tree.nodes)<4:
        h=np.random.default_rng(9).standard_normal((256,512));h=gaussian_filter(h,(18,.7),mode='wrap');h/=h.std();b=np.array({'marfil':(.37,.32,.255)}[tono]);tex(Mp,img('pelo_'+tono,np.clip(b*(1+.10*h)[...,None],.002,1)**(1/2.2)));gx=np.gradient(h*.9,axis=1);n=np.stack([-gx,0*gx,np.ones_like(gx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);tex(Mp,img('pelo_nrm_'+tono,n*.5+.5,'Non-Color'),'Normal')
    r.append(malla('Pelo',V,[(i*nf+j,i*nf+j+1,((i+1)%na)*nf+j+1,((i+1)%na)*nf+j) for i in range(na) for j in range(nf-1)],Mp,U));back=ce+np.array([0,1,0])*(RR[0,int(nf*.80)]*.92);m=back+np.array([0,.022,-.045]);V=[];U=[]
    for i in range(40):                                      # moño: rosca de dos vueltas
        for j in range(14):
            a=2*np.pi*i/40;b=2*np.pi*j/14;R=.023+.017*math.cos(b);V.append(m+np.array([R*math.cos(a),.018*math.sin(b),R*math.sin(a)]));U.append((j/14*1.2+i/40*.8,i/40*3))
    r.append(malla('Mono',V,[(i*14+j,((i+1)%40)*14+j,((i+1)%40)*14+(j+1)%14,i*14+(j+1)%14) for i in range(40) for j in range(14)],Mp,U));return np.array(V)
def maniqui(X,ztop,cuello,r):                                # cabeza de maniquí de sala: envolvente del cráneo muy suavizada, sin rasgos ni parecido con nadie
    from scipy.spatial import cKDTree
    K=X[X[:,2]>ztop-.235];ce=np.array([K[:,0].mean(),(K[:,1].min()+K[:,1].max())/2+.006,ztop-.108]);d=K-ce;l=np.linalg.norm(d,axis=1);kd=cKDTree(d/l[:,None]);na,nf=64,40;RR=np.zeros((na,nf));A=np.linspace(-np.pi,np.pi,na,endpoint=False);FI=np.linspace(0,np.pi,nf);D=lambda a,f:np.array([math.sin(a)*math.sin(f),-math.cos(a)*math.sin(f),math.cos(f)])
    for i,a in enumerate(A):
        for j,f in enumerate(FI):RR[i,j]=np.median(l[kd.query(D(a,f),k=15)[1]])
    b=(.070,.092,.118)                                       # óvalo de apoyo: ancho, fondo, alto
    for i,a in enumerate(A):
        for j,f in enumerate(FI):q=D(a,f);o=1/math.sqrt((q[0]/(b[0]*(1-.16*max(0,-q[2]))))**2+(q[1]/b[1])**2+(q[2]/(b[2] if q[2]<0 else .108))**2);RR[i,j]=.25*min(RR[i,j],o*1.05)+.75*o
    RR=gaussian_filter(RR,(3.5,2.2),mode=('wrap','nearest'));RR[:,0]=RR[:,0].mean();RR[:,-1]=RR[:,-1].mean();V=[ce+D(a,f)*RR[i,j] for i,a in enumerate(A) for j,f in enumerate(FI)]
    r.append(malla('Cabeza_Maniqui',V,[(i*nf+j,i*nf+j+1,((i+1)%na)*nf+j+1,((i+1)%na)*nf+j) for i in range(na) for j in range(nf-1)],Mma));r.append(tubo('Cuello_Maniqui',[cuello+np.array([0,.0,-.05]),cuello+np.array([0,-.004,.03]),ce+np.array([0,.012,-.05])],[.056,.050,.050],Mma,24));return np.array(V)
def figura(nom,ropa,cara,anim,clip,frac,abrigo=True,cirio=False,largo=.47,tono='marfil'):
    antes=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{D}/{ropa}.glb');bpy.ops.import_scene.gltf(filepath=f'{D}/{cara}.glb');nuevos=[o for o in bpy.data.objects if o not in antes];Dm,Wb=pose(f'{D}/{ropa}.glb',f'{D}/{anim}.glb',clip,frac);S={};BR={};J=lambda b:Wb[b][:3,3]
    for o in [o for o in nuevos if o.type=='MESH']:
        me=o.data;V=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',V);V=np.c_[V.reshape(-1,3),np.ones(len(me.vertices))]@np.array(o.matrix_world).T;X=np.zeros((len(V),3));w=np.zeros(len(V));br=np.zeros(len(V));eb=[any(k in q.name.lower() for k in('upperarm','lowerarm','hand','thumb','index','middle','ring','pinky','pulgar','indice')) for q in o.vertex_groups];g=[Dm.get(q.name) for q in o.vertex_groups]
        for i,v in enumerate(me.vertices):
            for q in v.groups:
                if g[q.group] is not None and q.weight>0:X[i]+=q.weight*(g[q.group]@V[i])[:3];w[i]+=q.weight;br[i]+=q.weight*eb[q.group]
        X/=np.maximum(w,1e-6)[:,None];S[o.name.split('.')[0]]=(o,X);BR[o.name.split('.')[0]]=br/np.maximum(w,1e-6)
    for o in [o for o in nuevos if o.type!='MESH']:bpy.data.objects.remove(o)
    r=[]
    for n,(o,X) in S.items():
        o.modifiers.clear();o.vertex_groups.clear();o.parent=None;o.matrix_world.identity();o.shape_key_clear() if o.data.shape_keys else None;o.data.vertices.foreach_set('co',X.ravel());o.data.update();r.append(o)
    pinta=lambda o,m:(o.data.materials.clear(),o.data.materials.append(m),[setattr(p,'material_index',0) for p in o.data.polygons])
    sup,Xs=next(v for k,v in S.items() if k.startswith('PRENDA_SUP'));inf,Xi=next(v for k,v in S.items() if k.startswith('PRENDA_INF'));N=np.array([v.normal for v in sup.data.vertices]);kb=next(v for k,v in BR.items() if k.startswith('PRENDA_SUP'));Xs=Xs+N*(.011-.007*kb)[:,None];Xt=Xs[kb<.25];sup.data.vertices.foreach_set('co',Xs.ravel());pinta(sup,Mab)
    for k,(o,X) in S.items():
        if k.startswith('CALZADO'):pinta(o,Mz)
        if k.startswith('MANOS'):pinta(o,Mg)
    H=[o for k,(o,_) in S.items() if k.startswith('CABEZA')][0];Xh=S['CABEZA'][1];ztop=Xh[:,2].max();pl=S['PELO'][0];r.remove(pl);bpy.data.objects.remove(pl);[(r.remove(o),bpy.data.objects.remove(o)) for k,(o,_) in S.items() if k in('CABEZA','BOCA','DIENTES','OJOS','PESTANAS')];Xh=maniqui(Xh,ztop,J('neck_01'),r);ztop=Xh[:,2].max();mono=recogido(Xh,ztop,nom,tono,r);Xh=np.vstack([Xh+(Xh-J('head')-[0,0,.07])*.09,mono]);cab=J('head');cx,cy=J('spine_02')[0],J('spine_02')[1]
    # faldón del abrigo: apoyo del cuerpo por sectores, suavizado y con vuelo; desde el talle hasta media pantorrilla
    T=np.vstack([Xt,Xi])     # sin brazos: el talle no los envuelve
    nt=72;TH=np.linspace(0,2*np.pi,nt,endpoint=False);zs=np.r_[np.linspace(1.19,1.02,6),np.linspace(.98,largo,22)];R=np.zeros((len(zs),nt));
    for i,z in enumerate(zs):
        q=T[abs(T[:,2]-max(z,.80))<.03];d=q[:,:2]-[cx,cy];R[i]=[max(0,(d@np.array([math.cos(t),math.sin(t)])).max()) for t in TH]
    R=gaussian_filter1d(gaussian_filter1d(R,2,axis=1,mode='wrap'),1.2,axis=0);R[zs<.90]=gaussian_filter1d(R[zs<.90],3.2,axis=1,mode='wrap');k=np.clip((.86-zs)/(.86-largo),0,1);R=R+.014+k[:,None]*(.045+.016*np.cos(TH*5+1.)*k[:,None]);R[:3]-=np.array([.030,.018,.008])[:,None];hip=zs<.86;R[hip]=np.maximum(R[hip],R[np.argmin(abs(zs-.86))]*.97)
    # contorno a partir de la función de apoyo
    V=[];UV=[]
    for i,z in enumerate(zs):
        h=R[i];dh=gaussian_filter1d((np.roll(h,-1)-np.roll(h,1))/(2*(TH[1]-TH[0])),2.2,mode='wrap')*.85
        for j,t in enumerate(TH):V.append((cx+h[j]*math.cos(t)-dh[j]*math.sin(t),cy+h[j]*math.sin(t)+dh[j]*math.cos(t),z));UV.append((j/nt*6,z*5))
    V=np.array(V);nz=len(zs);F=[(i*nt+j,(i+1)*nt+j,(i+1)*nt+(j+1)%nt,i*nt+(j+1)%nt) for i in range(nz-1) for j in range(nt)];fal=malla('Faldon',V,F,Mab,UV);m=fal.modifiers.new('s','SOLIDIFY');m.thickness=.006;m.offset=-1;r.append(fal);r=[o for o in r if o!=inf];bpy.data.objects.remove(inf)
    fren=lambda z,dx=0:(lambda q:q[:,1].min())(np.vstack([V[(abs(V[:,2]-z)<.03)&(abs(V[:,0]-cx-dx)<.035)] if (abs(V[:,2]-z)<.03).any() else np.zeros((0,3)),Xt[(abs(Xt[:,2]-z)<.025)&(abs(Xt[:,0]-cx-dx)<.035)],[[0,9,0]]]))
    if abrigo:                                               # canto del cruce, botones, solapas y bolsillos de ribete
        zc=np.linspace(1.10,largo+.004,24);Q=[(cx+.035,fren(z,.035)-.004,z) for z in zc];r.append(tubo('Canto',Q,.0045,Mab,6))
        for z in(1.05,.90,.75):
            bpy.ops.mesh.primitive_cylinder_add(radius=.013,depth=.007,vertices=18,location=(cx-.012,fren(z,-.012)-.006,z),rotation=(math.pi/2,0,0));o=bpy.context.object;o.name='Boton';o.data.materials.append(Mbo);r.append(o)
        for s in(-1,1):
            P=[];zz=np.linspace(1.335,1.08,9)
            for i,z in enumerate(zz):
                t=i/8;x1=.040+.012*(1-t) if s>0 else .040+.012*(1-t);x1=.062*(1-t)+.012*t;x2=x1+.070*math.sin(math.pi*min(1,.25+t*.75))+.004
                for x in(x1,(x1+x2)/2,x2):P.append((cx+s*x,fren(z,s*x)-(.012 if x==x1 else .010 if x!=x2 else .004),z))
            r.append(malla('Solapa',P,cinta(P,9,3) if s<0 else [f[::-1] for f in cinta(P,9,3)],mat('Pano_Solapa',(.0075,.007,.008),.84,0,True)))
    # medias
    for l in 'lr':
        a,b=J('calf_'+l),J('foot_'+l);r.append(tubo('Media_'+l,[a+(b-a)*t+np.array([0,.012*math.sin(math.pi*min(1,t*1.4)),0]) for t in np.linspace(-.1,1.02,14)],np.interp(np.linspace(-.1,1.02,14),[-.1,0,.28,.6,.85,1.02],[.056,.052,.055,.041,.031,.034]),Mme,16))
    # cordón y medalla
    zn=J('neck_01')[2];Q=[]
    for t in np.linspace(-1,1,41):
        x=.074*math.sin(t*math.pi*.5)*1.0 if abs(t)>.55 else .074*math.sin(t*math.pi*.5);z=zn+.005-.235*(1-abs(t))**1.0;x=.082*np.sign(t)*abs(t)**.8;Q.append((cx+x,(fren(z,x)-.014) if abs(t)<.93 else J('neck_01')[1]-.02,z))
    Q=np.array(Q);Q[:,1]=gaussian_filter1d(Q[:,1],1.2);r.append(tubo('Cordon',Q,.0030,Mco,6));p=Q[20]
    for (dz,rx,rz) in((-.026,.013,.013),(-.050,.019,.024)):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=10,location=(p[0],p[1]-.002,p[2]+dz));o=bpy.context.object;o.scale=(rx,.004,rz);o.name='Medalla';o.data.materials.append(Mpl);o.data.shade_smooth();r.append(o)
    # peineta: teja calada, curva, clavada en la coronilla
    pel=Xh;cz=ztop;hy=pel[pel[:,2]>ztop-.05][:,1].mean()+.018;hx=pel[pel[:,2]>ztop-.05][:,0].mean();alto=.095;an=.072;P=[];U=[];nu,nv=33,15
    for i in range(nu):
        for j in range(nv):
            u=i/(nu-1)*2-1;v=j/(nv-1);top=1-.24*abs(u)**2.2+.03*math.cos(u*np.pi*5);w=an*(.62+.38*v**.7);P.append((hx+w*math.sin(u*1.05)/math.sin(1.05),hy+.040*(1-math.cos(u*1.15))/(1-math.cos(1.15))*-1.0+.030*v,cz-.050+(alto+.045)*v*top));U.append(((u+1)/2,v*top))
    yy,xx=np.mgrid[0:512,0:512]/512.;vv=1-yy;c=np.ones((512,512,4));ca=.5+.5*np.sin(xx*31+3*np.sin(vv*17))*np.sin(vv*23+2*np.sin(xx*19));c[...,:3]=(np.array([.105,.030,.010])+np.array([.26,.10,.025])*ca[...,None]**3)**(1/2.2);al=np.ones((512,512))
    for k in range(9):
        t=(k-4)/4.6;q0=.5+t*.34;d=np.hypot((xx-q0)*1.25,(vv-(.62-.10*t*t)))
        al[(d<.040)|((d>.056)&(d<.066))]=0
    for k in range(8):t=(k-3.5)/4.6;al[np.hypot((xx-.5-t*.34)*2.0,(vv-(.80-.12*t*t)))<.040]=0;al[(abs(xx-.5-t*.34)<.017)&(vv<.26)]=0;al[np.hypot((xx-.5-t*.34)*2.2,(vv-(.44-.05*t*t)))<.045]=0
    c[...,3]=gaussian_filter(al,.8);Mk=bpy.data.materials.get('Peineta_Carey')
    if not any(n.type=='TEX_IMAGE' for n in Mk.node_tree.nodes):tex(Mk,img('peineta',c),alfa=True)
    pe=malla('Peineta',P,cinta(P,nu,nv),Mpe,U);r.append(pe)
    # mantilla: cuelga del borde de la peineta y de la frente, sigue pelo y hombros y cae por detrás hasta la cadera
    B=np.vstack([Xh,Xs,V]);nu,nv=97,64;P=np.zeros((nu,nv,3));U=[];ap=np.array([hx,hy+.034,cz+alto-.012]);ejex,ejey=cab[0],cab[1]+.02
    for i in range(nu):
        u=i/(nu-1)*2-1;t=math.pi/2+u*math.pi*.83                 # 90° = espalda (+Y); los extremos caen delante, a los lados de la cara
        d=np.array([math.cos(t),math.sin(t)]);q=B-[ejex,ejey,0];s=q[:,:2]@d;lat=abs(q[:,0]*-d[1]+q[:,1]*d[0]);ok=(lat<.030)&(s>0);w=abs(u);bz=.70+.42*max(0,(w-.35)/.65)**1.3
        a0=np.array([hx+an*.98*math.sin(u*1.05*1.1)/math.sin(1.05)*(1 if w<.8 else 1),hy+.030-.035*w,cz-.05+(alto+.045)*(1-.24*w**2.2)+.004]);z0=a0[2];rad0=max(.01,(a0[:2]-[ejex,ejey])@d);zv=z0+(bz-z0)*np.linspace(0,1,nv)**.92;rv=np.zeros(nv);cur=rad0*.8
        env=np.array([s[ok&(abs(q[:,2]-z)<.022)].max(initial=0) for z in zv]);env=np.minimum(env,.225)+.013
        for j,z in enumerate(zv):
            cur=max(env[j],cur-(.0045 if z>1.30 else .0004));cur=cur if z>cz-.02 else cur;rv[j]=cur
        rv=gaussian_filter1d(rv,1.6);rv=np.maximum(rv,env);k=np.clip((1.30-zv)/.5,0,1);rv+=k*.011*math.sin(u*31)+k*.006*math.sin(u*57+1);mez=np.clip((z0-zv)/.13,0,1)[:,None]
        L=np.c_[ejex+d[0]*rv,ejey+d[1]*rv,zv];A=np.c_[np.full(nv,a0[0]),np.full(nv,a0[1]),zv];P[i]=A*(1-mez**.8)+L*mez**.8
    P[:,:,:2]=gaussian_filter(P[:,:,:2],(1.1,.8,0));
    Q=[];UQ=[];mu,mv=33,12;top=lambda u:1-.24*abs(u)**2.2+.03*math.cos(u*np.pi*5)
    for i in range(mu):
        u=i/(mu-1)*2-1
        for j in range(mv):
            v=1.03-.64*j/(mv-1);w=an*(.62+.38*max(v,.01)**.7)*1.03;Q.append((hx+w*math.sin(u*1.05)/math.sin(1.05),hy-.040*(1-math.cos(u*1.15))/(1-math.cos(1.15))+.030*v-.010-.006*(1-v),cz-.050+(alto+.045)*v*top(u)+.004));UQ.append((u*.8+.5,.35+.45*v))
    r.append(malla('Mantilla_Frente',Q,cinta(Q,mu,mv),Men,UQ))
    # nada de pelo ni hombros atraviesa el encaje
    from scipy.spatial import cKDTree
    V=P.reshape(-1,3);lon=np.cumsum(np.r_[[np.zeros(nu)],np.linalg.norm(np.diff(P,axis=1),axis=2).T],0).T
    for i in range(nu):
        for j in range(nv):U.append((i/(nu-1)*5.,1-lon[i,j]/lon[i,-1]))
    r.append(malla('Mantilla',V,cinta(V,nu,nv),Men,U))
    if cirio:
        a,b=J('objeto'),None;M=Wb['objeto'];o0=M[:3,3];ej=M[:3,1]/np.linalg.norm(M[:3,1]);ej=ej if ej[2]>0 else -ej;r.append(tubo('Cirio',[o0-ej*.20,o0+ej*.10,o0+ej*.42],.021,Mce,18));r.append(tubo('Mecha',[o0+ej*.42,o0+ej*.432],.0016,Mbo,5))
    # rosario colgado de la mano izquierda
    h=J('indice_01_l' if not cirio else 'indice_01_r');cu=[]
    for t in np.linspace(0,1,34):cu.append(h+np.array([.034*math.sin(2*math.pi*t),-.020-.012*math.sin(math.pi*t),-.165*math.sin(math.pi*t)**.8]))
    for t in np.linspace(.05,1,8):cu.append(h+np.array([0,-.034,-.165-.075*t]))
    V=[];F=[];bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.0036);e=bpy.context.object;ev=[v.co.copy() for v in e.data.vertices];ef=[tuple(p.vertices) for p in e.data.polygons];bpy.data.objects.remove(e)
    for q in cu:F+=[tuple(x+len(V) for x in f) for f in ef];V+=[np.array(q)+np.array(v) for v in ev]
    r.append(malla('Rosario',V,F,Mcu));e=cu[-1];r.append(tubo('Cruz_a',[e+[0,0,-.004],e+[0,0,-.034]],.0022,Mpl,6));r.append(tubo('Cruz_b',[e+[-.010,0,-.014],e+[.010,0,-.014]],.0022,Mpl,6))
    raiz=bpy.data.objects.new(nom,None);bpy.context.collection.objects.link(raiz);zmin=min((v.co.z for o in r if o.name.startswith('CALZADO') for v in o.data.vertices),default=0)
    bpy.context.view_layer.update()
    for o in r:o.parent=raiz
    raiz.location.z=-zmin;return raiz
A=figura('CORTEJO_1','MM-ROP-06_LOD0','MM-CAR-13_LOD1','anim-mujer','cirio_izq_parado',.3,cirio=True,tono='marfil');B_=figura('CORTEJO_2','MM-ROP-10_LOD0','MM-CAR-33_LOD1','anim-mayora','rezar_de_pie',.5,largo=.43);C=figura('CORTEJO_3','MM-ROP-08_LOD0','MM-CAR-15_LOD1','anim-mujer','rezar_de_pie',.5,abrigo=False,largo=.42)
for k,x in((A,0),(B_,.9),(C,1.8)):
    z=k.location.z;bpy.ops.object.select_all(action='DESELECT');k.select_set(True)
    for h in k.children_recursive:h.select_set(True)
    k.location=(0,0,z);bpy.context.view_layer.update();bpy.ops.export_scene.gltf(filepath=f'{sal}/{k.name.lower()}.glb',use_selection=True,export_yup=True,export_apply=True,export_morph=False,export_animations=False,export_skins=False);k.location=(x,0,z)
bpy.ops.wm.save_as_mainfile(filepath=sal+'/cortejo-maestro.blend')
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=True;s.cycles.transparent_max_bounces=24;s.render.threads_mode='FIXED';s.render.threads=2;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.32,.31,.30,1)
for p,e,z in(((-1.5,-3,3),160,1.),((3.5,-2,2.2),90,1),((1,2.5,3),90,1)):l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=z;q=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(q);q.location=p;q.rotation_euler=(Vector((.9,0,1.2))-Vector(p)).to_track_quat('-Z','Y').to_euler()
def foto(n,p,m,f,W,H):
    c=bpy.data.cameras.new('c');c.lens=f;k=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(k);k.location=p;k.rotation_euler=(Vector(m)-Vector(p)).to_track_quat('-Z','Y').to_euler();s.camera=k;s.render.resolution_x,s.render.resolution_y=W,H;s.render.filepath=f'{sal}/{n}.png';bpy.ops.render.render(write_still=True)
foto('cor_a',(.6,-4.6,1.3),(.9,0,.88),50,900,720);foto('cor_b',(2.6,3.6,1.6),(.9,0,.9),46,600,720);foto('cor_c',(-.45,-1.15,1.6),(0,0,1.45),62,600,720)
