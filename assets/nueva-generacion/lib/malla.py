# Utilidades de malla: numpy puro. Ejes de entrega: X izquierda, Y arriba, Z frente. Metros.
import numpy as np, json, struct
from shapely.geometry import Polygon
import meshoptimizer as mo
from scipy.interpolate import PchipInterpolator

def lin(h):
    if isinstance(h,(tuple,list)): return tuple(h)
    c=np.array([int(h[i:i+2],16) for i in(1,3,5)])/255
    return tuple(np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))
def curva(pts):
    p=np.array(sorted(pts),float); f=PchipInterpolator(p[:,0],p[:,1])
    return lambda t: f(np.clip(t,p[0,0],p[-1,0]))
def smax(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k; return np.maximum(a,b)+h*h*k*.25
def smin(a,b,k): return -smax(-a,-b,k)
def paso(a,b,t): t=np.clip((t-a)/(b-a),0,1); return t*t*(3-2*t)

def poli(pts,r=.03):
    P=Polygon(pts); q=P.buffer(-r) if r>0 else P
    if q.is_empty or q.geom_type!='Polygon': q=P; r=0
    v=np.array(q.exterior.coords)[:-1]
    def f(u,w):
        s=u.shape; p=np.stack([np.ravel(u),np.ravel(w)],1); d=np.full(len(p),1e9); sg=np.ones(len(p))
        for i in range(len(v)):
            a,b=v[i],v[i-1]; e=b-a; q=p-a; t=np.clip((q@e)/(e@e),0,1); d=np.minimum(d,((q-t[:,None]*e)**2).sum(1))
            c1=p[:,1]>=a[1]; c2=p[:,1]<b[1]; c3=e[0]*q[:,1]>e[1]*q[:,0]
            sg=np.where((c1&c2&c3)|(~c1&~c2&~c3),-sg,sg)
        return (sg*np.sqrt(d)-r).reshape(s)
    return f

def normales(V,T,ang=40):
    """Normales por esquina con ángulo de suavizado. Devuelve V,N,T reindexados."""
    k=np.unique(np.round(V/1e-5).astype(np.int64),axis=0,return_inverse=True)[1].ravel()
    a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]]; fn=np.cross(b-a,c-a); ar=np.linalg.norm(fn,axis=1); ok=ar>1e-13; T=T[ok]; fn=fn[ok]; ar=ar[ok]; fu=fn/ar[:,None]
    G=k[T]; F=np.repeat(np.arange(len(T)),3); g=G.ravel(); o=np.argsort(g,kind='stable'); gs=g[o]; Fs=F[o]
    ini=np.r_[0,np.flatnonzero(np.diff(gs))+1,len(gs)]; N=np.zeros((len(g),3)); ct=np.cos(np.radians(ang))
    if len(T)<60000:
        for i in range(len(ini)-1):
            s=o[ini[i]:ini[i+1]]; f=Fs[ini[i]:ini[i+1]]; m=(fu[f]@fu[f].T)>ct; N[s]=m@fn[f]
    else:
        A=np.zeros((g.max()+1,3)); np.add.at(A,g,fn[F]); N=A[g]
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-12)
    q=np.concatenate([g[:,None],np.round(N*200).astype(np.int64)],1); _,i,inv=np.unique(q,axis=0,return_index=True,return_inverse=True)
    return V[T.ravel()[i]],N[i],inv.reshape(-1,3)

def simplifica(V,T,n,err=.004,N=None,fijar=False):
    V=np.asarray(V,np.float32); I=np.asarray(T,np.uint32).ravel(); D=np.zeros_like(I); e=np.zeros(1,np.float32)
    op=mo.SIMPLIFY_LOCK_BORDER if fijar else 0
    k=mo.simplify(D,I,V,len(I),len(V),12,int(n)*3,float(err),op|mo.SIMPLIFY_ERROR_ABSOLUTE,e); return D[:k].reshape(-1,3).astype(int)
def compacta(T,*A):
    u,i=np.unique(T,return_inverse=True); return (i.reshape(-1,3),)+tuple(a[u] for a in A)

# --- partición por campo escalar ---
def parte(V,T,campo,zona=None,eps=4e-4):
    """Inserta vértices donde campo(V)=0. zona: máscara de triángulos afectables (función de centroides) o None."""
    f=campo(V); f=np.where(np.abs(f)<eps,0,f); s=np.sign(f).astype(int); S=s[T]
    c=(S.min(1)<0)&(S.max(1)>0)
    if zona is not None: c&=zona(V[T].mean(1))
    if not c.any(): return V,T
    K,R=T[~c],T[c]; S=S[c]
    # aristas cortadas
    E=np.sort(np.concatenate([R[:,[0,1]],R[:,[1,2]],R[:,[2,0]]]),1); cr=(s[E[:,0]]*s[E[:,1]])<0
    U,inv=np.unique(E[cr],axis=0,return_inverse=True); inv=inv.ravel()
    lo=np.zeros(len(U)); hi=np.ones(len(U)); A,B=V[U[:,0]],V[U[:,1]]; fa=f[U[:,0]]
    for _ in range(12): m=(lo+hi)/2; fm=campo(A+(B-A)*m[:,None]); g=fm*fa>0; lo=np.where(g,m,lo); hi=np.where(g,hi,m)
    X=A+(B-A)*((lo+hi)/2)[:,None]; mid=np.full(len(E),-1); mid[cr]=len(V)+inv; mid=mid.reshape(3,-1).T
    out=[K]; n=(mid>=0).sum(1)
    for r in range(3):
        a,b,c_=R[:,r],R[:,(r+1)%3],R[:,(r+2)%3]; ab,bc,ca=mid[:,r],mid[:,(r+1)%3],mid[:,(r+2)%3]
        m=(n==2)&(ab>=0)&(ca>=0); out+= [np.stack(q,1)[m] for q in ((a,ab,ca),(ab,b,c_),(ab,c_,ca))]
        m=(n==1)&(ab>=0); out+=[np.stack(q,1)[m] for q in ((a,ab,c_),(ab,b,c_))]
    return np.vstack([V,X]),np.concatenate(out)

# --- primitivas (V,T) ---
def une(*ps):
    V=[];T=[];k=0
    for v,t in ps: V.append(v);T.append(np.asarray(t)+k);k+=len(v)
    return np.vstack(V),np.vstack(T)
def mueve(m,d=(0,0,0),r=None,e=None):
    V,T=m; V=np.asarray(V,float)
    if e is not None: V=V*np.asarray(e); T=T[:,::-1] if np.prod(np.atleast_1d(e) if np.ndim(e) else [e]*3)<0 else T
    if r is not None: V=V@rot(*r).T
    return V+np.asarray(d,float),T
def rot(x=0,y=0,z=0):
    x,y,z=np.radians([x,y,z]); c,s=np.cos,np.sin
    X=np.array([[1,0,0],[0,c(x),-s(x)],[0,s(x),c(x)]]);Y=np.array([[c(y),0,s(y)],[0,1,0],[-s(y),0,c(y)]]);Z=np.array([[c(z),-s(z),0],[s(z),c(z),0],[0,0,1]]); return Y@X@Z
def espejo(m): return mueve(m,e=(-1,1,1))
def caja(a,b,c,r=0,n=1):
    """Caja a×b×c centrada, con aristas biseladas/redondeadas de radio r."""
    if r<=0:
        V=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)])*[a/2,b/2,c/2]
        Q=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; return V,np.array([t for q in Q for t in((q[0],q[1],q[2]),(q[0],q[2],q[3]))])
    r=min(r,a/2*.999,b/2*.999,c/2*.999); h=np.array([a,b,c])/2-r; g=np.linspace(-1,1,n+1); V=[];T=[];k=0
    # malla de cubo con filas de esquina: posiciones paramétricas por cara
    p=[(-1,-1)]+[(-1,t) for t in g[1:]] 
    seq=np.array([(-1,a_) for a_ in np.linspace(-1,0,n+1)]+[(1,a_) for a_ in np.linspace(0,1,n+1)])
    for ax in range(3):
        for s in(-1,1):
            u,w=(ax+1)%3,(ax+2)%3; m=len(seq); X=np.zeros((m,m,3)); D=np.zeros((m,m,3)); D[...,ax]=s
            X[...,u]=seq[:,0][:,None]*h[u]; X[...,w]=seq[:,0][None]*h[w]; X[...,ax]=s*h[ax]
            D[...,u]=np.tan(seq[:,1]*np.pi/4)[:,None]; D[...,w]=np.tan(seq[:,1]*np.pi/4)[None]
            D/=np.linalg.norm(D,axis=2,keepdims=True); X=X+D*r; V.append(X.reshape(-1,3))
            i,j=np.meshgrid(range(m-1),range(m-1),indexing='ij'); i,j=i.ravel(),j.ravel(); q=k+np.stack([i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1],1)
            if s<0:q=q[:,::-1]
            T+= [q[:,[0,1,2]],q[:,[0,2,3]]]; k+=m*m
    V=np.vstack(V);T=np.vstack(T); return V,T
def torno(perfil,n=32,eje='y',arco=360):
    """Revolución de [(radio,altura)...] en torno al eje. Recorrido con la materia a la izquierda = normales fuera."""
    P=np.array(perfil,float); cer=arco>=360; m=n if cer else n+1; t=np.radians(np.linspace(0,arco,m,endpoint=not cer))
    V=np.stack([np.outer(P[:,0],np.cos(t)),np.repeat(P[:,1][:,None],m,1),np.outer(P[:,0],np.sin(t))],2).reshape(-1,3); T=[]
    for i in range(len(P)-1):
        for j in range(n): a,b=i*m+j,i*m+(j+1)%m; c,d=a+m,b+m; T+=[(a,c,b),(b,c,d)]
    V=np.array(V);T=np.array(T)
    if eje=='x': V=V[:,[1,2,0]]
    if eje=='z': V=V[:,[2,0,1]]
    fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); return V,T[np.linalg.norm(fn,axis=1)>1e-12]
def cil(r,h,n=20,eje='y',r2=None,bisel=0):
    r2=r if r2 is None else r2; b=min(bisel,r*.9,h*.45)
    p=[(0,-h/2),(r-b,-h/2),(r,-h/2+b),(r2,h/2-b),(r2-b,h/2),(0,h/2)] if b>0 else [(0,-h/2),(r,-h/2),(r2,h/2),(0,h/2)]
    return torno(p,n,eje)
def toro(R,r,n=32,m=10,eje='y',arco=360):
    p=[(R+r*np.cos(a),r*np.sin(a)) for a in np.linspace(0,2*np.pi,m+1)]; return torno(p,n,eje,arco)
def tubo(pts,r,n=8,tapas=True,cerrado=False):
    P=np.array(pts,float); k=len(P); R=np.broadcast_to(np.asarray(r,float),(k,)); d=np.gradient(P,axis=0) if not cerrado else np.roll(P,-1,0)-np.roll(P,1,0); d/=np.linalg.norm(d,axis=1,keepdims=True)
    u=np.cross(d[0],[0,1,0]); u=u if np.linalg.norm(u)>1e-3 else np.cross(d[0],[1,0,0]); V=[]
    for i in range(k): u=u-d[i]*(u@d[i]); u/=np.linalg.norm(u); w=np.cross(d[i],u); t=np.linspace(0,2*np.pi,n,endpoint=False); V.append(P[i]+R[i]*(np.outer(np.cos(t),u)+np.outer(np.sin(t),w)))
    V=np.vstack(V);T=[]
    for i in range(k if cerrado else k-1):
        for j in range(n): a,b=i*n+j,i*n+(j+1)%n; c,e=((i+1)%k)*n+j,((i+1)%k)*n+(j+1)%n; T+=[(a,b,c),(b,e,c)]
    if tapas and not cerrado:
        V=np.vstack([V,P[0],P[-1]]); z=len(V)
        T+=[(z-2,(j+1)%n,j) for j in range(n)]+[(z-1,(k-1)*n+j,(k-1)*n+(j+1)%n) for j in range(n)]
    return V,np.array(T)
def extr(pts,h,eje='z',bisel=0):
    """Extruye un polígono 2D (con agujeros si es shapely) con grosor h centrado."""
    import mapbox_earcut as ec
    P=pts if hasattr(pts,'exterior') else Polygon(pts)
    from shapely.geometry.polygon import orient
    P=orient(P); an=[np.array(P.exterior.coords)[:-1]]+[np.array(i.coords)[:-1] for i in P.interiors]
    X=np.vstack(an); e=np.cumsum([len(a) for a in an]).astype(np.uint32); t=ec.triangulate_float64(X,e).reshape(-1,3).astype(int)
    a=X[t]; p_,q_=a[:,1]-a[:,0],a[:,2]-a[:,0]; s=p_[:,0]*q_[:,1]-p_[:,1]*q_[:,0]; t[s<0]=t[s<0][:,::-1]
    n=len(X); V=np.vstack([np.c_[X,np.full(n,h/2)],np.c_[X,np.full(n,-h/2)]]); T=[t,t[:,::-1]+n]; k=0
    for q in an:
        m=len(q); i=np.arange(m); j=(i+1)%m; T+=[np.stack([k+i,k+i+n,k+j],1),np.stack([k+j,k+i+n,k+j+n],1)]; k+=m
    T=np.vstack(T)
    if eje=='y': V=V[:,[1,2,0]]     # (u,v)->(z,x)
    if eje=='x': V=V[:,[2,1,0]]*[1,1,-1]; V[:,2]*=-1; T=T[:,::-1]   # (u,v)->(z,y)
    return V,T

# --- escritura GLB ---
class GLB:
    def __init__(s,extras=None): s.b=bytearray(); s.j=dict(asset=dict(version='2.0',generator='Misericordia Manager - departamento artistico'),scene=0,scenes=[dict(nodes=[],extras=extras or {})],nodes=[],meshes=[],materials=[],accessors=[],bufferViews=[],buffers=[{}]); s.m={}; s.ext=set()
    def _bv(s,d,t=None):
        while len(s.b)%4: s.b+=b'\0'
        v=dict(buffer=0,byteOffset=len(s.b),byteLength=len(d)); 
        if t: v['target']=t
        s.b+=d; s.j['bufferViews'].append(v); return len(s.j['bufferViews'])-1
    def acc(s,a,ty,ct,t=None,mm=False,norm=False):
        a=np.ascontiguousarray(a); d=dict(bufferView=s._bv(a.tobytes(),t),componentType=ct,count=len(a),type=ty)
        if mm: d['min']=np.atleast_1d(a.min(0)).tolist(); d['max']=np.atleast_1d(a.max(0)).tolist()
        if norm: d['normalized']=True
        s.j['accessors'].append(d); return len(s.j['accessors'])-1
    def tex(s,datos,mime='image/png'):
        i=s._bv(datos); s.j.setdefault('images',[]).append(dict(bufferView=i,mimeType=mime)); s.j.setdefault('samplers',[dict(magFilter=9729,minFilter=9987)]); s.j.setdefault('textures',[]).append(dict(source=len(s.j['images'])-1,sampler=0)); return len(s.j['textures'])-1
    def mat(s,n,color='#888888',met=0.,rug=.6,alfa=None,emi=None,doble=False,barniz=None,tex=None,nor=None,orm=None,corte=None):
        if n in s.m: return s.m[n]
        d=dict(name=n,pbrMetallicRoughness=dict(baseColorFactor=[round(float(x),5) for x in lin(color)]+[1 if alfa is None else alfa],metallicFactor=met,roughnessFactor=rug))
        if alfa is not None: d['alphaMode']='BLEND'
        if corte: d['alphaMode']='MASK'; d['alphaCutoff']=corte
        if emi: d['emissiveFactor']=[round(float(x),4) for x in lin(emi)]
        if doble: d['doubleSided']=True
        if barniz is not None: d['extensions']=dict(KHR_materials_clearcoat=dict(clearcoatFactor=barniz,clearcoatRoughnessFactor=.04)); s.ext.add('KHR_materials_clearcoat')
        if tex is not None: d['pbrMetallicRoughness']['baseColorTexture']=dict(index=tex)
        if orm is not None: d['pbrMetallicRoughness']['metallicRoughnessTexture']=dict(index=orm)
        if nor is not None: d['normalTexture']=dict(index=nor)
        s.j['materials'].append(d); s.m[n]=len(s.j['materials'])-1; return s.m[n]
    def nodo(s,n,prims=(),padre=None,t=None,extras=None,r=None):
        """prims: [(material,V,N,T[,UV])] en coordenadas del padre-mundo ya restadas de t."""
        d=dict(name=n)
        if prims:
            P=[]; tot=0
            for p in prims:
                m,V,N,T=p[:4]; 
                if len(T)==0: continue
                at=dict(POSITION=s.acc(np.asarray(V,np.float32),'VEC3',5126,34962,True),NORMAL=s.acc(np.asarray(N,np.float32),'VEC3',5126,34962))
                if len(p)>4 and p[4] is not None: at['TEXCOORD_0']=s.acc(np.asarray(p[4],np.float32),'VEC2',5126,34962)
                I=np.asarray(T).ravel(); u=len(V)<65535; P.append(dict(attributes=at,indices=s.acc(I.astype(np.uint16 if u else np.uint32),'SCALAR',5123 if u else 5125,34963),material=s.m[m]))
            if P: s.j['meshes'].append(dict(name=n,primitives=P)); d['mesh']=len(s.j['meshes'])-1
        if t is not None and np.any(np.asarray(t)!=0): d['translation']=[round(float(x),5) for x in t]
        if r is not None: d['rotation']=[float(x) for x in r]
        if extras: d['extras']=extras
        s.j['nodes'].append(d); i=len(s.j['nodes'])-1
        if padre is None: s.j['scenes'][0]['nodes'].append(i)
        else: s.j['nodes'][padre].setdefault('children',[]).append(i)
        return i
    def guarda(s,ruta):
        s.j['buffers'][0]['byteLength']=len(s.b)
        if s.ext: s.j['extensionsUsed']=sorted(s.ext)
        if not s.j['materials']: del s.j['materials']
        J=json.dumps(s.j,separators=(',',':'),ensure_ascii=False).encode(); J+=b' '*(-len(J)%4); B=bytes(s.b)+b'\0'*(-len(s.b)%4)
        open(ruta,'wb').write(struct.pack('<III',0x46546C67,2,12+8+len(J)+8+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+B); return 28+len(J)+len(B)
