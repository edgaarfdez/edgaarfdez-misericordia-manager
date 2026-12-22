import numpy as np
from R import *
from place import put,ss
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
d=np.load('fit4.npz');H=put(d['V'],True,d['old'],d['F']);T=tri(d['F']);NH=normals(H,T);ou=d['ou'].astype(bool);tr=cKDTree(H[ou]);io=np.nonzero(ou)[0]
t=np.load('toca.npz');V=t['V'].copy();l=t['l'];bA,bR=np.load('borde_toca.npy'),np.load('borde_R.npy')
B=np.r_[bA[bA[:,0]<.012],bR[bR[:,0]>=.012]];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(B,axis=0),axis=1))]
def off(p,h): j=io[tr.query(p)[1]];return p+NH[j]*h
i0=np.argmin(np.abs(B[:,2]-1.492)+(B[:,0]>-.03)*9);i1=np.argmin(np.abs(B[:,2]-1.492)+(B[:,0]<.02)*9);print('tramo',B[i0].round(3),B[i1].round(3))
from scipy.ndimage import gaussian_filter1d as gf
W=V.copy();m=l<5;G=V[l==0].reshape(22,61,3);u=np.linspace(s[i0],s[i1],61);tg=np.stack([np.interp(u,s,B[:,i]) for i in range(3)],1);tg=off(tg,.0045);tg=gf(tg,4,axis=0,mode='nearest')
if G[0,0,0]>G[0,-1,0]: tg=tg[::-1]
w=(1-np.arange(22)/21.)[:,None,None]**1.4;W[l==0]=(G+(tg-G[0])[None]*w).reshape(-1,3)
Lf=B[:np.argmin(np.abs(B[:,2]-1.5)+(B[:,0]>-.03)*9)+1];Rt=B[np.argmin(np.abs(B[:,2]-1.5)+(B[:,0]<.02)*9):]
def lat(z,sd): q=Lf if sd<0 else Rt;o=np.argsort(q[:,2]);return np.interp(z,q[o,2],q[o,0])
for c in(1,2,3,4):
    q=V[l==c].reshape(34,80,3).copy();sd=np.sign(q[...,0].mean());inv=np.abs(q[0,20:60,0]).mean()>np.abs(q[-1,20:60,0]).mean();q=q[::-1] if inv else q
    z=q[0,:,2];dx=(lat(z,sd)+sd*.0015-q[0,:,0]);en=ss(z,1.375,1.43)*(1-ss(z,1.500,1.56));dx=gf(dx*en,3);fa=(1-np.linspace(0,1,34))[:,None]**1.3;q[...,0]+=dx[None]*fa;W[l==c]=(q[::-1] if inv else q).reshape(-1,3)
# sin penetraciones con la cabeza
for _ in range(3):
    dd,j=tr.query(W);j=io[j];h=((W-H[j])*NH[j]).sum(1);p=m&(h<.0022)&(dd<.02);W[p]+=NH[j][p]*(.0022-h[p])[:,None]
print('desplazamiento mm máx',(np.linalg.norm(W-V,axis=1).max()*1000).round(1),'penetraciones',int((m&(((W-H[io[tr.query(W)[1]]])*NH[io[tr.query(W)[1]]]).sum(1)<0)&(tr.query(W)[0]<.015)).sum()))
np.save('toca_new.npy',W)
