import sys; sys.path.insert(0,'/home/claude/pat01/patrimonio/01-altar-mayor/fuente')
import numpy as np, pickle, cv2
from scipy.spatial import cKDTree
import lib as L, ecce_homo as E
L.reset(); s=E.figura(); loc=s.loc; fc=[f for f,p in zip(s.F,s.fp)]
pickle.dump(dict(V=s.V,F=s.F,fp=s.fp,vp=s.vp,rg=s.rg,loc=loc,N=s.N,x=s.x,f=s.f,u=s.u,em=s.em,ed=s.ed,rwh=s.rw['head'],UVl=s.UVl),open('tpl.pkl','wb'))
d=np.load('mvs/nube.npz'); P,N=d['P'],d['N']
eR,eL=np.array([-7.69,2.33,9.785]),np.array([-7.385,2.505,9.95]); b=(np.array([-7.675,2.706,9.494])+np.array([-7.429,2.832,9.587]))/2
x=eL-eR; ed=np.linalg.norm(x); x/=ed; u=(eR+eL)/2-b; u-=x*(u@x); u/=np.linalg.norm(u); f=np.cross(u,x); f=np.cross(x,u)*-1
if (N.mean(0)@f)<0: f=-f
print('ed',ed,'mano',np.linalg.det(np.stack([x,f,u])),'tpl',np.linalg.det(np.stack([s.x,s.f,s.u])))
B=np.stack([x,f,u]); em=(eR+eL)/2; Q=(P-em)@B.T/ed; M=N@B.T
# plantilla: cara frontal sin ojos ni boca
nl=s.N@np.array([s.x,s.f,s.u]).T; m=(s.vp==0)&(s.rg=='head')&(loc[:,1]>-1.2)&(nl[:,1]>.1)&(loc[:,2]>-1.0)&(loc[:,2]<1.2); T,TN=loc[m],nl[m]; tr=cKDTree(T)
rng=np.random.default_rng(0); g=np.where((np.abs(Q[:,0])<1.6)&(Q[:,2]>-1.4)&(Q[:,2]<1.5)&(np.abs(Q[:,1])<2.5))[0]; i=rng.choice(g,40000,replace=False); R=np.eye(3);t=np.zeros(3);sc=1.
for it in range(60):
    Y=(Q[i]@R.T)*sc+t; dd,j=tr.query(Y); k=(dd<max(.12,.8*.93**it))&((M[i]@R.T*TN[j]).sum(1)>.4); A_,B_=Q[i][k],T[j[k]]; ca,cb=A_.mean(0),B_.mean(0); Hh=(A_-ca).T@(B_-cb); U,S_,Vt=np.linalg.svd(Hh); D_=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]); R=Vt.T@D_@U.T; sc=1.; t=cb-sc*R@ca
print('escala',sc,'t',t.round(3),'residuo med',np.median(dd[k]).round(3),k.mean()); ang=np.degrees(np.arccos((np.trace(R)-1)/2)); print('giro',ang)
Q=Q@R.T*sc+t; M=M@R.T
np.savez('mvs/nube_c.npz',P=Q.astype(np.float32),N=M.astype(np.float32),C=d['C'],q=d['q'],v=d['v'],Bm=sc*R@B/ed,o=t-(sc*R@B/ed)@em)
# dibujo sombreado frontal, tres cuartos y perfil: nube frente a plantilla
def splat(P,N,az,r=420,s_=150):
    a=np.radians(az); ca,sa=np.cos(a),np.sin(a); X=P[:,0]*ca-P[:,1]*sa; Yf=P[:,0]*sa+P[:,1]*ca; Z=P[:,2]; nx=N[:,0]*ca-N[:,1]*sa; ny=N[:,0]*sa+N[:,1]*ca; nz=N[:,2]; vis=ny>.05; u=(X*s_+r).astype(int); v=(330-Z*s_).astype(int); ok=vis&(u>=0)&(u<2*r)&(v>=0)&(v<900); o=np.argsort(Yf[ok]); im=np.zeros((900,2*r),np.uint8); sh=np.clip(nx*-.4+ny*.6+nz*.6,0,1)*255; im[v[ok][o],u[ok][o]]=sh[ok][o]; return im
W=np.vstack([np.hstack([splat(Q,M,a) for a in(0,40,-40,85)]),np.hstack([splat(loc[s.vp==0],nl[s.vp==0],a) for a in(0,40,-40,85)])]); cv2.imwrite('/home/claude/ref/k.jpg',cv2.resize(W,None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
