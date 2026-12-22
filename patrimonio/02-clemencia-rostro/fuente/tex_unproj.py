from geo import *
def unproj(v,q,V,T):
    p,z,_=proj(v,V);w,h=1000,1300;i,zb,a,b=raster(np.c_[p,z],T,w,h);q=np.asarray(q,float);t=np.linspace(0,1,24);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];s/=s[-1];q=np.c_[np.interp(t,s,q[:,0]),np.interp(t,s,q[:,1])];xi,yi=np.round(q[:,0]).astype(int),np.round(q[:,1]).astype(int);k=i[yi,xi];ok=k>=0;f=T[k];bb=np.c_[1-a[yi,xi]-b[yi,xi],a[yi,xi],b[yi,xi]];return (V[f]*bb[...,None]).sum(1)[ok]
