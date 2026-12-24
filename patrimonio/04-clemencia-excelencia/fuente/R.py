import numpy as np,ctypes,os
_l=ctypes.CDLL(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ras.so'));P=lambda a:a.ctypes.data_as(ctypes.c_void_p)
def raster(V,F,w,h):
    V=np.ascontiguousarray(V,np.float64);F=np.ascontiguousarray(F,np.int32);i=np.empty((h,w),np.int32);z,u,v=[np.empty((h,w),np.float32) for _ in range(3)]
    _l.raster(P(V),len(F),P(F),w,h,P(i),P(z),P(u),P(v));return i,z,u,v
def interp(A,F,i,u,v):
    m=i>=0;o=np.zeros(i.shape+(A.shape[1],),np.float32);f=F[i[m]];o[m]=A[f[:,0]]*(1-u[m]-v[m])[:,None]+A[f[:,1]]*u[m][:,None]+A[f[:,2]]*v[m][:,None];return o
def normals(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)
    for k in range(3):
        for c in range(3): N[:,c]+=np.bincount(F[:,k],n[:,c],len(V))
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-20)
def tri(Q): return np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
