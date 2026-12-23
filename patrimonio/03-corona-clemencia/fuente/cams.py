import pycolmap,numpy as np,cv2,functools
U=85.0 # mm por unidad
r=pycolmap.Reconstruction('/home/claude/w/sfm/out/0'); f=np.load('/home/claude/w/frame0.npz')
B=np.stack([f['x'],f['up'],f['n']]); O=f['c0']-0.040*f['x']   # x derecha, y arriba, z frente (mm)
NAMES=sorted(i.name[:4] for i in r.images.values())
def cam(n):
    im=r.find_image_with_name(n+'.jpg'); c=r.cameras[im.camera_id]; T=im.cam_from_world(); R=T.rotation.matrix(); t=T.translation
    A=R@B.T/U; b=R@O+t   # Xc=A*Xmm+b
    return dict(A=A,b=b,f=c.params[0],cx=c.params[1],cy=c.params[2],k=c.params[3],w=c.width,h=c.height,C=-A.T@b*U*U)
def proj(c,X):
    p=X@c['A'].T.astype(X.dtype)+c['b'].astype(X.dtype); x=p[...,0]/p[...,2]; y=p[...,1]/p[...,2]; d=1+c['k']*(x*x+y*y); return c['f']*d*x+c['cx'],c['f']*d*y+c['cy'],p[...,2]
@functools.lru_cache(40)
def img(n): return cv2.imread(f'/home/claude/w/jpg/{n}.jpg')
def sample(n,X,interp=cv2.INTER_LINEAR,im=None):
    c=cam(n); u,v,_=proj(c,X.astype(np.float32)); im=img(n) if im is None else im; s=im.shape[1]/c['w']
    return cv2.remap(im,((u+0)*s-.5).astype(np.float32),((v+0)*s-.5).astype(np.float32),interp)
def grid(x0,x1,y0,y1,st,z=0):
    xs=np.arange(x0,x1,st,np.float32); ys=np.arange(y1,y0,-st,np.float32); X=np.empty((len(ys),len(xs),3),np.float32); X[...,0]=xs; X[...,1]=ys[:,None]; X[...,2]=z; return X
