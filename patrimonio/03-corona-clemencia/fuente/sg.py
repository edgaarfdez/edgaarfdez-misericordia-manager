import ctypes,numpy as np,cv2
_l=ctypes.CDLL('/home/claude/w/libsgm.so')
def sgm(score,P1=.06,P2=.5):
    """score Z,H,W (mayor mejor) -> altura subcapa (indice), conf"""
    C=np.ascontiguousarray(np.moveaxis(1-score.astype(np.float32),0,2)); H,W,Z=C.shape; S=np.empty_like(C); p=ctypes.POINTER(ctypes.c_float)
    _l.sgm(C.ctypes.data_as(p),H,W,Z,ctypes.c_float(P1),ctypes.c_float(P2),S.ctypes.data_as(p))
    k=S.argmin(2); k1=np.clip(k,1,Z-2); g=lambda d:np.take_along_axis(S,(k1+d)[...,None],2)[...,0]; a,b,c=g(-1),g(0),g(1); den=a-2*b+c; return k1+np.where(den>1e-6,.5*(a-c)/np.maximum(den,1e-6),0).clip(-.5,.5), np.take_along_axis(score.astype(np.float32),k1[None],0)[0]
def shade(h,st,az=135,el=35,ex=1.):
    gy,gx=np.gradient(h*ex,st); n=np.stack([-gx,gy,np.ones_like(h)],2); n/=np.linalg.norm(n,axis=2,keepdims=True); a,e=np.radians(az),np.radians(el); l=np.array([np.cos(a)*np.cos(e),np.sin(a)*np.cos(e),np.sin(e)]); return (np.clip(n@l,0,1)*255).astype(np.uint8)
