import numpy as np
def samp(a,p):
    x,y=p[:,0],p[:,1];x0=np.clip(x.astype(int),0,a.shape[1]-2);y0=np.clip(y.astype(int),0,a.shape[0]-2);fx,fy=x-x0,y-y0
    if a.ndim==3: fx,fy=fx[:,None],fy[:,None]
    return a[y0,x0]*(1-fx)*(1-fy)+a[y0,x0+1]*fx*(1-fy)+a[y0+1,x0]*(1-fx)*fy+a[y0+1,x0+1]*fx*fy
def SHn(n): x,y,z=n.T;return np.stack([np.ones_like(x),x,y,z,x*y,x*z,y*z,x*x-y*y,3*z*z-1],1)
