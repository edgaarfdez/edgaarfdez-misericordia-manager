import numpy as np
from scipy.interpolate import splprep,splev
def tubo(P,R,n=10,sq=1.,cap=True,m=None,curva=True,perfil=None,ref=None):
    """barrido: P (k,3) , R escalar/array ; perfil (n,2) opcional en ejes (lateral, normal ref)"""
    P=np.asarray(P,float); R=np.broadcast_to(np.asarray(R,float),(len(P),)).astype(float)
    if curva and len(P)>2:
        k=min(3,len(P)-1); tck,u=splprep(P.T,s=0,k=k); uu=np.linspace(0,1,m or max(12,6*len(P))); R=np.interp(uu,u,R); P=np.array(splev(uu,tck)).T
    elif m: uu=np.linspace(0,1,m); u=np.linspace(0,1,len(P)); P=np.stack([np.interp(uu,u,P[:,i]) for i in range(3)],1); R=np.interp(uu,u,R)
    T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-12; ref=np.array([0,0,1.]) if ref is None else np.asarray(ref,float); A=np.cross(T,ref); bad=np.linalg.norm(A,axis=1)<.15; A[bad]=np.cross(T[bad],[1,0,0]); A/=np.linalg.norm(A,axis=1)[:,None]; Bn=np.cross(A,T)
    if perfil is None: a=np.linspace(0,2*np.pi,n,endpoint=False); perfil=np.stack([np.cos(a),np.sin(a)*sq],1)
    n=len(perfil); V=(P[:,None]+R[:,None,None]*(perfil[None,:,:1]*A[:,None]+perfil[None,:,1:]*Bn[:,None])).reshape(-1,3); F=[]
    k=len(P); i=np.arange(k-1)[:,None]*n; j=np.arange(n)[None]; j2=(j+1)%n; a,b,c,d=(i+j).ravel(),(i+j2).ravel(),(i+n+j2).ravel(),(i+n+j).ravel(); F=np.r_[np.c_[a,b,c],np.c_[a,c,d]]
    if cap: V=np.r_[V,P[:1],P[-1:]]; q=k*n; j=np.arange(n); F=np.r_[F,np.c_[np.full(n,q),(j+1)%n,j],np.c_[np.full(n,q+1),(k-1)*n+j,(k-1)*n+(j+1)%n]]
    return V,F.astype(int)
def torno(perf,n=48,eje='y',fr=None):
    """perf (r,h)"""
    perf=np.asarray(perf,float); a=np.linspace(0,2*np.pi,n,endpoint=False); V=np.stack([perf[:,0,None]*np.sin(a),np.repeat(perf[:,1,None],n,1),perf[:,0,None]*np.cos(a)],-1)
    if fr is not None: V=fr(V,perf,a)
    V=V.reshape(-1,3); k=len(perf); i=np.arange(k-1)[:,None]*n; j=np.arange(n)[None]; j2=(j+1)%n; A,B,C,D=(i+j).ravel(),(i+j2).ravel(),(i+n+j2).ravel(),(i+n+j).ravel(); return V,np.r_[np.c_[A,B,C],np.c_[A,C,D]].astype(int)
def esfera(c,r,n=20,m=12):
    t=np.linspace(0,np.pi,m); V,F=torno(np.stack([r*np.sin(t),-r*np.cos(t)],1),n); return V+np.asarray(c),F
def caja(c,s,bis=.0):
    c,s=np.asarray(c,float),np.asarray(s,float)/2; V=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)])*s+c; F=np.array([[0,1,3],[0,3,2],[4,6,7],[4,7,5],[0,4,5],[0,5,1],[2,3,7],[2,7,6],[0,2,6],[0,6,4],[1,5,7],[1,7,3]]); return V,F
def gema(c,w,h,z,corte=.28,mesa=.62,base=0.,esq=.3):
    """talla cuadrada/esmeralda con mesa y chaflan (mira a +z)"""
    def oct(w,h,e,zz): e=e*min(w,h); return np.array([[-w+e,-h,zz],[w-e,-h,zz],[w,-h+e,zz],[w,h-e,zz],[w-e,h,zz],[-w+e,h,zz],[-w,h-e,zz],[-w,-h+e,zz]])
    w,h=w/2,h/2; R=[oct(w,h,esq,base),oct(w,h,esq,base+z*.35),oct(w*(.5+mesa/2),h*(.5+mesa/2),esq,base+z*.78),oct(w*mesa,h*mesa,esq,base+z)]; V=np.concatenate(R); F=[]
    for k in range(3):
        for j in range(8): a,b=k*8+j,k*8+(j+1)%8; F+=[[a,b,b+8],[a,b+8,a+8]]
    F+=[[24,24+j,25+j] for j in range(1,7)]+[[0,j+1,j] for j in range(1,7)]; return V+np.asarray(c,float),np.array(F)
def une(L):
    V=[];F=[];k=0
    for v,f in L: V.append(np.asarray(v,float)); F.append(np.asarray(f)+k); k+=len(v)
    return np.concatenate(V),np.concatenate(F)
def rotz(V,g,c=(0,0,0)): a=np.radians(g); c=np.asarray(c,float); R=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]); return (V-c)@R.T+c
def roty(V,g): a=np.radians(g); R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]); return V@R.T
def espejo(M): V,F=M; return V*[-1,1,1],F[:,::-1]
