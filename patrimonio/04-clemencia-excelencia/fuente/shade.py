# render rápido de arcilla con el rasterizador propio, vistas neutras o por cámara de foto
import numpy as np,cv2;from fit import *
def clay(X,c,w,h,light=(-.45,-.7,.55),col=(175,185,200),ss=2,rot=None):
    P=proj(c,X);R=Rc(c);q=X@R.T;N=normals(X,T);z=-(q[:,2]);PP=np.c_[P*ss,z+5000];i,_,u,v=raster(PP,T,w*ss,h*ss);n=interp(N,T,i,u,v);n/=np.linalg.norm(n,axis=2,keepdims=True)+1e-9
    l=np.array(light,float);l/=np.linalg.norm(l);cen=-R[2];hv=l+cen;hv/=np.linalg.norm(hv);s=.28+.18*n[...,2]+.62*np.clip((n*l).sum(2),0,1)+.25*np.clip((n*hv).sum(2),0,1)**40
    im=np.where((i>=0)[...,None],np.clip(s[...,None]*np.array(col),0,255),70).astype(np.uint8);return cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA)
from R import interp
def ncam(yaw,pit,X,s=4.6,w=620,h=860,cz=None):
    c=np.zeros(7);c[:3]=(Ro.from_euler('yxz',[yaw,pit,0],degrees=True)).as_rotvec();m=np.array([0,20,5.]) if cz is None else cz;c[3]=s;c[6]=.0008;p=proj(c,m[None])[0];c[4]=w/2-p[0];c[5]=h/2-p[1];return c
if __name__=='__main__':
    f=np.load('fit.npz');X=S@f['V']
    t=[clay(X,ncam(y,p,X),620,860) for y,p in((0,0),(-40,0),(-88,0),(40,0),(88,0),(0,-28))]
    cv2.imwrite('fit_clay.jpg',np.vstack([np.hstack(t[:3]),np.hstack(t[3:])]))
