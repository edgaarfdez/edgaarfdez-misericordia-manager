# Constructor de mallas de los interiores del Salto Generacional. Solo numpy: Blender se usa después para desplegar y hornear la luz.
# Ejes: X a la derecha, Y hacia el fondo, Z arriba, en metros. Cada pieza lleva posición, normal, UV en metros y tinte.
import numpy as np
rng=np.random.default_rng(1812)
def rot(rx=0,ry=0,rz=0):
    a,b,c=np.radians([rx,ry,rz]);X=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);Y=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Z=np.array([[np.cos(c),-np.sin(c),0],[np.sin(c),np.cos(c),0],[0,0,1]]);return Z@Y@X
class P:                                                     # pieza: vértices, normales, triángulos
    def __init__(s,v,n,f):s.v=np.asarray(v,float).reshape(-1,3);s.n=np.asarray(n,float).reshape(-1,3);s.f=np.asarray(f,int).reshape(-1,3)
    def mueve(s,x=0,y=0,z=0,rx=0,ry=0,rz=0,e=1):
        R=rot(rx,ry,rz);return P((s.v*e)@R.T+[x,y,z],s.n@R.T,s.f)
    def __add__(s,o):return P(np.vstack([s.v,o.v]),np.vstack([s.n,o.n]),np.vstack([s.f,o.f+len(s.v)]))
def junta(l):
    r=l[0]
    for p in l[1:]:r=r+p
    return r
def rejilla(F,nu,nv,cu=False,cv=False,doble=False):          # superficie F(u,v)->xyz con normales por diferencias
    u=np.linspace(0,1,nu+1);v=np.linspace(0,1,nv+1);U,W=np.meshgrid(u,v,indexing='ij');e=1e-4;G=lambda a,b:np.stack(np.broadcast_arrays(*F(np.clip(a,0,1),np.clip(b,0,1))),-1).astype(float);X=G(U,W)
    a=G(U+e,W)-G(U-e,W);b=G(U,W+e)-G(U,W-e);N=np.cross(a,b);L=np.linalg.norm(N,axis=-1,keepdims=True);N=N/np.where(L<1e-14,1,L)
    i,j=np.meshgrid(np.arange(nu),np.arange(nv),indexing='ij');k=(i*(nv+1)+j).ravel();q=nv+1;T=np.vstack([np.stack([k,k+q,k+q+1],1),np.stack([k,k+q+1,k+1],1)]);p=P(X.reshape(-1,3),N.reshape(-1,3),T)
    if doble:p=p+P(p.v,-p.n,p.f[:,::-1])
    return p
def caja(w,d,h,r=.004,s=1):                                  # caja apoyada en z=0, aristas redondeadas de verdad
    r=min(r,.499*min(w,d,h));m=s+1;t=np.r_[np.linspace(-1,0,m),np.linspace(0,1,m)];lado=np.r_[-np.ones(m),np.ones(m)];V=[];N=[];F=[];o=0;H=np.array([w,d,h])/2
    for eje in range(3):
        a,b=[(1,2),(2,0),(0,1)][eje]
        for sg in(-1,1):
            A,B=np.meshgrid(np.arange(2*m),np.arange(2*m),indexing='ij');n=np.zeros((2*m,2*m,3));ta=np.tan(t*np.pi/4);n[...,eje]=sg;n[...,a]=ta[A];n[...,b]=ta[B];n/=np.linalg.norm(n,axis=-1,keepdims=True)
            c=np.zeros_like(n);c[...,eje]=sg*(H[eje]-r);c[...,a]=lado[A]*(H[a]-r);c[...,b]=lado[B]*(H[b]-r);V.append((c+n*r).reshape(-1,3));N.append(n.reshape(-1,3))
            i,j=np.meshgrid(np.arange(2*m-1),np.arange(2*m-1),indexing='ij');k=(i*2*m+j).ravel()+o;q=2*m;T=np.vstack([np.stack([k,k+q,k+q+1],1),np.stack([k,k+q+1,k+1],1)]);F.append(T if sg>0 else T[:,::-1]);o+=4*m*m
    p=P(np.vstack(V),np.vstack(N),np.vstack(F));p.v[:,2]+=h/2;return p
def torno(perfil,n=24):                                      # perfil [(r,z)…] de abajo arriba; cada tramo recto con su normal
    V=[];N=[];F=[];o=0;a=np.linspace(0,2*np.pi,n+1);c,s=np.cos(a),np.sin(a);Q=np.array(perfil,float);d=np.diff(Q,axis=0);nn=np.stack([d[:,1],-d[:,0]],1);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
    for i in range(len(d)):
        n0=nn[i].copy();n1=nn[i].copy()
        if i>0 and nn[i]@nn[i-1]>.6:n0=nn[i]+nn[i-1]
        if i<len(d)-1 and nn[i]@nn[i+1]>.6:n1=nn[i]+nn[i+1]
        for (r,z),m in((Q[i],n0),(Q[i+1],n1)):
            m=m/np.linalg.norm(m);V.append(np.stack([r*c,r*s,np.full(n+1,z)],1));N.append(np.stack([m[0]*c,m[0]*s,np.full(n+1,m[1])],1))
        k=np.arange(n)+o;q=n+1;F.append(np.vstack([np.stack([k,k+1,k+q+1],1),np.stack([k,k+q+1,k+q],1)]));o+=2*q
    p=P(np.vstack(V),np.vstack(N),np.vstack(F));t=p.v[p.f];ok=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)>1e-12;p.f=p.f[ok];return p
def cil(r,h,n=20,r2=None,b=.002):
    r2=r if r2 is None else r2;b=min(b,h*.3,r*.5,max(r2,.001)*.5);return torno([(0,0),(r-b,0),(r,b),(r2,h-b),(max(r2-b,0),h),(0,h)],n)
def tubo(pts,r,n=8,cerrado=False,tapa=True):
    Q=np.array(pts,float);m=len(Q);T=np.gradient(Q,axis=0) if not cerrado else np.roll(Q,-1,0)-np.roll(Q,1,0);T/=np.linalg.norm(T,axis=1,keepdims=True);up=np.array([0,0,1.]) if abs(T[0,2])<.9 else np.array([1.,0,0]);A=np.cross(T[0],up);A/=np.linalg.norm(A);V=[];N=[];R=np.broadcast_to(r,(m,))
    for i in range(m):
        A=A-T[i]*(A@T[i]);A/=np.linalg.norm(A);B=np.cross(T[i],A);a=np.linspace(0,2*np.pi,n+1);k=np.outer(np.cos(a),A)+np.outer(np.sin(a),B);V.append(Q[i]+k*R[i]);N.append(k)
    F=[];q=n+1
    for i in range(m if cerrado else m-1):
        k=np.arange(n)+i*q;j=((i+1)%m)*q-i*q;F.append(np.vstack([np.stack([k,k+j+1,k+j],1),np.stack([k,k+1,k+j+1],1)]))
    p=P(np.vstack(V),np.vstack(N),np.vstack(F))
    if tapa and not cerrado:
        for i,sg in((0,-1),(m-1,1)):
            c=np.vstack([Q[i],V[i][:-1]]);k=np.arange(n);f=np.stack([np.zeros(n,int),1+k,1+(k+1)%n],1);p=p+P(c,np.tile(T[i]*sg,(n+1,1)),f if sg>0 else f[:,::-1])
    return p
def cojin(w,d,h,k=.55,n=10,arruga=.0,sem=0):                 # cojín hinchado con canto cosido
    def sup(sg):
        def F(u,v):
            x,y=2*u-1,2*v-1;g=np.clip((1-np.abs(x)**3.2),0,1)**k*np.clip((1-np.abs(y)**3.2),0,1)**k;pin=1-.045*(np.abs(x)**6*np.abs(y)**6)*2;z=sg*(.5*h*g+.004)
            if arruga:z=z+sg*arruga*g*(np.sin(x*5+sem+y*3)*.5+np.sin(y*7+sem*2-x*2)*.5)
            return (x*w/2*pin,(y if sg>0 else -y)*d/2*pin,z+h/2)
        return F
    return rejilla(sup(1),n,n)+rejilla(sup(-1),n,n)
def losa(poli,z0,z1):                                        # polígono convexo extruido
    q=np.array(poli,float);n=len(q);A=np.sum(q[:,0]*np.roll(q[:,1],-1)-q[:,1]*np.roll(q[:,0],-1))
    if A<0:q=q[::-1]
    f=np.array([[0,i,i+1] for i in range(1,n-1)]);l=[P(np.c_[q,np.full(n,z1)],np.tile([0,0,1.],(n,1)),f),P(np.c_[q,np.full(n,z0)],np.tile([0,0,-1.],(n,1)),f[:,::-1])]
    for i in range(n):
        a,b=q[i],q[(i+1)%n];t=(b-a)/max(np.linalg.norm(b-a),1e-9);l.append(P([[*a,z0],[*b,z0],[*b,z1],[*a,z1]],np.tile([t[1],-t[0],0],(4,1)),[[0,1,2],[0,2,3]]))
    return junta(l)
def cuadro(a,b,c,d):
    n=np.cross(np.subtract(b,a),np.subtract(d,a));n=n/np.linalg.norm(n);return P([a,b,c,d],np.tile(n,(4,1)),[[0,1,2],[0,2,3]])
class Obra:
    """Reúne piezas por planta y material. tinte multiplica la textura; uv: metros, girada para que la veta siga el lado largo."""
    def __init__(s):s.G={};s.planta=0;s.muros=[];s.topes=[];s.sitios=[];s.luces=[];s.puertas=[]
    def pon(s,mat,p,tinte=(1,1,1),veta=None,uv=None,lm=True,desvio=True):
        tam=p.v.max(0)-p.v.min(0);eje=np.argmax(np.abs(p.n),axis=1)
        # UV por caras: cada triángulo toma el plano de su normal dominante
        V=p.v[p.f].reshape(-1,3);N=p.n[p.f].reshape(-1,3);m=np.abs(N.reshape(-1,3,3).mean(1));m=np.repeat(np.argmax(m,1),3);largo=veta if veta is not None else int(np.argmax(tam))
        if uv is None:
            o=rng.random(2)*3 if desvio else np.zeros(2);pl={0:(1,2),1:(0,2),2:(0,1)};U=np.zeros((len(V),2))
            for e in range(3):
                a,b=pl[e];k=m==e
                if b==largo:a,b=b,a
                U[k]=V[k][:,[a,b]]+o
        else:U=np.asarray(uv)[p.f].reshape(-1,2)
        c=np.asarray(tinte,float);C=np.tile(c,(len(V),1)) if c.ndim==1 else c[p.f].reshape(-1,3)
        s.G.setdefault((s.planta,mat,lm),[]).append((V,N,U,C))
    def total(s):return {k:sum(len(a[0])//3 for a in l) for k,l in s.G.items()}
    def tope(s,x0,y0,x1,y1,alto=.8,planta=None):s.topes.append([s.planta if planta is None else planta,*[round(float(v),3) for v in(min(x0,x1),min(y0,y1),max(x0,x1),max(y0,y1),alto)]])
    def sitio(s,tipo,x,y,g,**k):s.sitios.append(dict(planta=s.planta,tipo=tipo,x=round(float(x),3),y=round(float(y),3),giro=round(float(g),3),**k))
    def luz(s,x,y,z,w,k=2800,r=.06,tipo='P',**o):s.luces.append(dict(planta=s.planta,x=x,y=y,z=z,w=w,k=k,r=r,tipo=tipo,**o))
