# python hornear.py casa salida [lado] [spp] · despliega UV de luz, hornea día y noche con Cycles y escribe el modelo (sin comprimir)
import sys,importlib,time,struct;from escena import *
nom,sal=sys.argv[1:3];LADO=int(sys.argv[3]) if len(sys.argv)>3 else 2048;SPP=int(sys.argv[4]) if len(sys.argv)>4 else 48;os.makedirs(sal,exist_ok=True)
mod=importlib.import_module(nom);s=limpia();o=getattr(mod,nom)();alto=mod.ALTO;PASO=.5;GX,GY=[np.arange(PASO/2,v,PASO) for v in(mod.ANCHO,mod.FONDO)]
# Sondas de luz para personas y objetos móviles: por punto, dos cuadritos de 2 cm a 1,25 m, uno mira arriba y otro abajo
from malla import P as Pieza
MAT['sonda']=None
for p in sorted({k[0] for k in o.G}):
    o.planta=p;q=np.array([(x+a*.01,y+b*.01,1.25) for y in GY for x in GX for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]);n=len(q)//4;f=np.array([(4*i,4*i+1,4*i+2) for i in range(n)]+[(4*i,4*i+2,4*i+3) for i in range(n)]);o.pon('sonda',Pieza(q,np.tile([0,0,1.],(len(q),1)),f),lm=False,desvio=False);o.pon('sonda',Pieza(q-[0,0,.004],np.tile([0,0,-1.],(len(q),1)),f[:,::-1]),lm=False,desvio=False)
OB=monta(o,alto);plantas=sorted({p for p,l in OB});t0=time.time()
def solo(ob):
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
# Reparto: triángulos grandes (> AREA m²) al mapa de luz; el resto, luz por vértice. Así el mapa queda para paredes, suelos, techos y tableros.
AREA=.03
for l in OB.values():bpy.data.objects.remove(l[0],do_unlink=True)
PZ={};T={}                                                  # (planta) → {'mapa':{mat:geo},'vert':{mat:geo},'nada':{mat:geo}}
FINO=.05                                                    # triángulos estrechos (molduras, cantos): luz por vértice, partidos cada 45 cm
def alturas(t):e=np.stack([t[:,1]-t[:,0],t[:,2]-t[:,1],t[:,0]-t[:,2]],1);return np.linalg.norm(np.cross(e[:,0],-e[:,2]),axis=1)/np.maximum(np.linalg.norm(e,axis=2).max(1),1e-9)
def parte(g,maxl=.45):
    V,N,U,C,F=g
    for _ in range(9):
        t=V[F];l=np.stack([np.linalg.norm(t[:,(i+1)%3]-t[:,i],axis=1) for i in range(3)],1);m=l.max(1)>maxl
        if not m.any():break
        f=F[m];i=l[m].argmax(1);k=np.arange(len(f));a,b,c=f[k,i],f[k,(i+1)%3],f[k,(i+2)%3];e=np.sort(np.c_[a,b],1);u,j=np.unique(e,axis=0,return_inverse=True);j=j.ravel()+len(V);md=lambda A:np.r_[A,(A[u[:,0]]+A[u[:,1]])/2]
        V,N,U,C=map(md,(V,N,U,C));F=np.r_[F[~m],np.c_[a,j,c],np.c_[j,b,c]]
    return V,N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9),U,C,F
def recorta(g,k):
    V,N,U,C,F=g;F=F[k]
    if not len(F):return None
    i,j=np.unique(F,return_inverse=True);return V[i],N[i],U[i],C[i],j.reshape(-1,3)
SIN={'cristal','vidrio','espejo','pantallaTV','pantallaPC','fuego','bombilla','pantalla'}
for (p,lm),(ob,g) in OB.items():
    for mt,q in g.items():
        t=q[0][q[4]];ar=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2
        if mt in SIN:PZ.setdefault((p,'nada'),{})[mt]=q;continue
        gr=((ar>AREA)&(alturas(t)>FINO)) if lm else np.zeros(len(ar),bool)
        for n,k in(('mapa',gr),('vert',~gr)):
            r=recorta(q,k)
            if r and n=='vert' and lm:r=parte(r)
            if r:PZ.setdefault((p,n),{})[mt]=r
OB={k:objeto(f'P{k[0]}_{k[1]}',g,k[0]*alto) for k,g in PZ.items()};UV={}
for p in plantas:
    ob=OB[p,'mapa'];solo(ob);me=ob.data;lay=me.uv_layers.new(name='Luz');me.uv_layers.active=lay
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=np.radians(40),island_margin=2.2/LADO,area_weight=0,correct_aspect=True,scale_to_bounds=False,margin_method='FRACTION',rotate_method='AXIS_ALIGNED');bpy.ops.object.mode_set(mode='OBJECT')
    u=np.empty(len(me.loops)*2);me.uv_layers['Luz'].data.foreach_get('uv',u);UV[p]=u.reshape(-1,2);w=UV[p].reshape(-1,3,2);d1,d2=w[:,1]-w[:,0],w[:,2]-w[:,0];print('uv',p,len(me.polygons),'relleno %.2f'%(np.abs(d1[:,0]*d2[:,1]-d1[:,1]*d2[:,0]).sum()/2),round(time.time()-t0),'s',flush=True)
def por_vertice(ob,spp):
    me=ob.data;ca=me.color_attributes.get('HV') or me.color_attributes.new(name='HV',type='FLOAT_COLOR',domain='POINT');me.color_attributes.active_color=ca;solo(ob);s.cycles.samples=spp;s.cycles.max_bounces=7;s.cycles.diffuse_bounces=6;s.cycles.sample_clamp_indirect=4;b=s.render.bake;b.use_pass_direct=b.use_pass_indirect=True;b.use_pass_color=False
    bpy.ops.object.bake(type='DIFFUSE',target='VERTEX_COLORS',use_clear=True);a=np.empty(len(me.vertices)*4,np.float32);me.color_attributes['HV'].data.foreach_get('color',a);return a.reshape(-1,4)[:,:3]
from scipy.spatial import cKDTree
def alisa(V,N,L,radio=.09,kmax=28):                          # grano por vértice: media con los vecinos próximos de orientación parecida
    A=cKDTree(V);d,i=A.query(V,k=min(kmax,len(V)),distance_upper_bound=radio,workers=-1);ok=np.isfinite(d);i=np.where(ok,i,0);w=np.where(ok,np.exp(-(d/radio*1.6)**2),0)*np.clip((np.einsum('ijk,ik->ij',N[i],N)-.45)/.4,0,1);w[:,0]=np.maximum(w[:,0],.05)
    for _ in range(2):L=(L[i]*w[...,None]).sum(1)/w.sum(1,keepdims=True)
    return L.astype(np.float32)
def hornea(ob,w,h,spp):
    img=bpy.data.images.new('h',w,h,float_buffer=True,alpha=False);img.colorspace_settings.name='Non-Color'
    for m in ob.data.materials:
        t=m.node_tree;n=t.nodes.get('HORNO') or t.nodes.new('ShaderNodeTexImage');n.name='HORNO';n.image=img;t.nodes.active=n
        for q in t.nodes:q.select=q==n
    solo(ob);ob.data.uv_layers.active=ob.data.uv_layers['Luz'];s.cycles.samples=spp;s.cycles.max_bounces=7;s.cycles.diffuse_bounces=6;s.cycles.sample_clamp_indirect=6;s.render.bake.use_pass_direct=s.render.bake.use_pass_indirect=True;s.render.bake.use_pass_color=False;s.render.bake.margin=3;s.render.bake.margin_type='EXTEND'
    bpy.ops.object.bake(type='DIFFUSE',use_clear=True);a=np.empty(w*h*4,np.float32);img.pixels.foreach_get(a);bpy.data.images.remove(img);return a.reshape(h,w,4)[...,:3]
import oidn
def sin_grano(a):                                           # OpenImageDenoise, filtro propio de mapas de luz
    a=np.ascontiguousarray(a,np.float32);r=np.zeros_like(a);d=oidn.NewDevice();oidn.CommitDevice(d);f=oidn.NewFilter(d,'RTLightmap');oidn.SetSharedFilterImage(f,'color',a,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]);oidn.SetSharedFilterImage(f,'output',r,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]);oidn.CommitFilter(f);oidn.ExecuteFilter(f);oidn.ReleaseFilter(f);oidn.ReleaseDevice(d);return r
LV={}
for modo in('noche','dia'):                                  # cada paso se guarda: si se corta, se vuelve a lanzar y sigue
    luces(o,alto,0. if modo=='dia' else 1.,1. if modo=='dia' else 0.)
    for p in plantas:
        t=time.time();fm,fv=f'{sal}/{nom}_{p}_{modo}.npy',f'{sal}/{nom}_{p}_{modo}_vert.npy';a=np.load(fm).astype(np.float32) if os.path.exists(fm) else sin_grano(hornea(OB[p,'mapa'],LADO,LADO,SPP));np.save(fm,a.astype(np.float16));print(' mapa',round(time.time()-t),flush=True);LV[p,modo]=np.load(fv) if os.path.exists(fv) else por_vertice(OB[p,'vert'],int(SPP*1.3));np.save(fv,LV[p,modo]);G_=[(mt,len(q[0])) for mt,q in PZ[p,'vert'].items()];VV=np.vstack([q[0] for q in PZ[p,'vert'].values()]);NN=np.vstack([q[1] for q in PZ[p,'vert'].values()]);k_=np.concatenate([np.full(n,mt!='sonda') for mt,n in G_]);LV[p,modo][k_]=alisa(VV[k_],NN[k_],LV[p,modo][k_]);print(' vert',len(LV[p,modo]),round(time.time()-t),flush=True);g=PZ[p,'vert'];i=0
        for mt in g:
            if mt=='sonda':V,N=g[mt][:2];L=LV[p,modo][i:i+len(V)];b=np.zeros((len(GY),len(GX),2,3));c=np.zeros((len(GY),len(GX),2,1));ix=(V[:,0]//PASO).astype(int);iy=(V[:,1]//PASO).astype(int);k=(N[:,2]<0).astype(int);np.add.at(b,(iy,ix,k),L);np.add.at(c,(iy,ix,k),1);b/=np.maximum(c,1)
            i+=len(g[mt][0])
        np.save(f'{sal}/{nom}_{p}_{modo}_sonda.npy',b);print(modo,p,round(time.time()-t),'s mapa %.3f vértices %.3f sonda %.3f'%(a.mean(),LV[p,modo].mean(),b.mean()),flush=True)
# Geometría: vértices únicos con las dos UV
bin_=bytearray();pr=[]
def mete(a):
    while len(bin_)%4:bin_.extend(b'\0')
    i=len(bin_);bin_.extend(a.tobytes());return i
for (p,cl),g in PZ.items():
    lo=0;vo=0
    for mt,(V,N,U,C,F) in g.items():
        n=F.size;q={}
        if cl=='mapa':
            L=UV[p][lo:lo+n];K=np.round(np.c_[F.ravel(),L*LADO*8]).astype(np.int64);_,i,j=np.unique(K,axis=0,return_index=True,return_inverse=True);v=F.ravel()[i];f=j.reshape(-1,3);q['L']=L[i].astype('f4')
        else:
            v=np.arange(len(V));f=F
            if cl=='vert':q['D']=LV[p,'dia'][vo:vo+len(V)].astype('f4');q['E']=LV[p,'noche'][vo:vo+len(V)].astype('f4')
        lo+=n;vo+=len(V)
        if mt in('sonda','oculto'):continue
        d=dict(planta=p,mat=mt,luz=cl,nv=len(v),ni=f.size,P=mete((V[v]+[0,0,p*alto])[:,[0,2,1]].astype('f4')*np.array([1,1,-1],'f4')),N=mete((N[v][:,[0,2,1]]*[1,1,-1]).astype('f4')),U=mete(U[v].astype('f4')),C=mete(C[v].astype('f4')),I=mete(f.astype('u4')))
        for k,a in q.items():d[k]=mete(a)
        pr.append(d)
json.dump(dict(nombre=nom,alto=alto,ancho=mod.ANCHO,fondo=mod.FONDO,piezas=pr,muros=o.muros,topes=o.topes,sitios=o.sitios,puertas=o.puertas,rotulos=getattr(o,'rotulos',[]),ventanas=[{k:round(float(v),3) for k,v in w.items()} for w in getattr(o,'ventanas',[])]),open(f'{sal}/{nom}.json','w'));open(f'{sal}/{nom}.bin','wb').write(bin_);print('listo',round(time.time()-t0),'s',len(bin_)//1024,'KB')
