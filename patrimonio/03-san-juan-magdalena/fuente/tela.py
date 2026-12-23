import numpy as np, ctypes
from scipy.ndimage import distance_transform_edt, label, gaussian_filter, binary_fill_holes
_T=ctypes.CDLL('/home/claude/sjm/libtela.so'); fp=ctypes.POINTER(ctypes.c_float); ip=ctypes.POINTER(ctypes.c_int)
class SDF:
    def __init__(s,h=.005,lo=(-.75,-.65,-.90),hi=(.75,.55,.82)):
        s.h=h; s.o=np.array(lo,np.float32); s.n=np.ceil((np.array(hi)-lo)/h).astype(np.int32); s.occ=np.zeros(s.n,bool)
    def surf(s,V,F,fill=True,grow=0):   # marca superficie y rellena
        V=np.asarray(V,float); T=[]
        for f in F:
            for k in range(1,len(f)-1): T.append((f[0],f[k],f[k+1]))
        T=np.array(T); a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]]; L=np.maximum(np.maximum(np.linalg.norm(a-b,axis=1),np.linalg.norm(b-c,axis=1)),np.linalg.norm(a-c,axis=1)); occ=np.zeros(s.n,bool)
        nn=np.ceil(L/(s.h*.6)).astype(int)
        for k in np.unique(nn):
            m=nn==k; k=max(int(k),1); i,j=np.meshgrid(np.arange(k+1),np.arange(k+1)); q=(i+j)<=k; u=(i[q]/k)[None,:,None]; v=(j[q]/k)[None,:,None]
            for ch in np.array_split(np.where(m)[0],max(1,m.sum()*q.sum()//2000000+1)):
                P=(a[ch][:,None]*(1-u-v)+b[ch][:,None]*u+c[ch][:,None]*v).reshape(-1,3); I=((P-s.o)/s.h).astype(int); ok=((I>=0)&(I<s.n)).all(1); I=I[ok]; occ[I[:,0],I[:,1],I[:,2]]=True
        if grow: occ=distance_transform_edt(~occ)<=grow
        if fill: occ=~(label(~occ)[0]==label(~occ)[0][0,0,0])
        s.occ|=occ; return s
    def capsules(s,L):  # (a,b,ra,rb)
        G=np.stack(np.meshgrid(*[np.arange(n) for n in s.n],indexing='ij'),-1)*s.h+s.o
        for a,b,ra,rb in L: a=np.array(a);d=np.array(b)-a; t=np.clip(((G-a)@d)/(d@d+1e-12),0,1); s.occ|=np.linalg.norm(G-a-t[...,None]*d,axis=-1)<ra+(rb-ra)*t
        return s
    def fin(s,sm=1.): s.g=np.ascontiguousarray(gaussian_filter((distance_transform_edt(~s.occ)-distance_transform_edt(s.occ))*s.h,sm).astype(np.float32)); return s
    def at(s,P): from scipy.ndimage import map_coordinates; return map_coordinates(s.g,((np.asarray(P)-s.o)/s.h).T,order=1,mode='nearest')
def edges(F):
    F=np.asarray(F); E=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1); op=np.r_[F[:,2],F[:,0],F[:,1]]; o=np.lexsort((E[:,1],E[:,0])); E=E[o]; op=op[o]; same=(E[1:]==E[:-1]).all(1); B=np.stack([op[:-1][same],op[1:][same]],1); U=E[np.r_[True,~same]]; cnt=np.ones(len(U),int); idx=np.cumsum(np.r_[True,~same])-1; cnt=np.bincount(idx); return U,B,U[cnt==1]
def sim(x,F,sdf,rest_uv=None,pins=None,pin_t=None,pin_c=None,steps=250,sub=8,dt=1/60,bend=2e-6,stretch=0.,thick=.004,mu=.5,damp=2.5,self_=.007,grav=9.8,floor=-10.,extra=None,scale=None,fixed=None,v=None,bendrest=1.,seed=0):
    x=np.ascontiguousarray(x,np.float32).copy(); n=len(x); E,B,_=edges(F); X=np.asarray(rest_uv if rest_uv is not None else x,float); re=np.linalg.norm(X[E[:,0]]-X[E[:,1]],axis=1); rb=np.linalg.norm(X[B[:,0]]-X[B[:,1]],axis=1)*bendrest
    if scale is not None: re=re*scale(E); rb=rb*scale(B)
    EE=np.vstack([E,B]); r=np.r_[re,rb]; c=np.r_[np.full(len(E),stretch),np.full(len(B),bend)]
    if extra is not None: EE=np.vstack([EE,extra[0]]); r=np.r_[r,extra[1]]; c=np.r_[c,np.full(len(extra[0]),extra[2])]
    p=np.random.default_rng(seed).permutation(len(EE)); p=p[np.argsort(EE[p].min(1)//64,kind='stable')]; EE=np.ascontiguousarray(EE[p],np.int32); r=np.ascontiguousarray(r[p],np.float32); c=np.ascontiguousarray(c[p],np.float32)
    w=np.ones(n,np.float32); 
    if fixed is not None: w[fixed]=0
    v=np.zeros((n,3),np.float32) if v is None else v; pins=np.zeros(0,np.int32) if pins is None else np.ascontiguousarray(pins,np.int32); pt=np.ascontiguousarray(pin_t if pin_t is not None else np.zeros((0,3)),np.float32); pc=np.ascontiguousarray(np.broadcast_to(np.float32(0. if pin_c is None else pin_c),len(pins)),np.float32); f=lambda a:a.ctypes.data_as(fp); g=lambda a:a.ctypes.data_as(ip); R=ctypes.c_float; o=np.ascontiguousarray(sdf.o,np.float32)
    _T.sim(n,f(x),f(v),f(w),len(EE),g(EE),f(r),f(c),f(sdf.g),g(sdf.n),f(o),R(sdf.h),R(thick),R(mu),steps,sub,R(dt),R(damp),R(grav),R(self_),2,len(pins),g(pins),f(pt),f(pc),R(floor)); return x.astype(float),v
