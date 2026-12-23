import pycolmap,numpy as np,matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
r=pycolmap.Reconstruction('sfm/out/0')
P=np.array([p.xyz for p in r.points3D.values()]); C=np.array([p.color for p in r.points3D.values()]).astype(float); L=np.array([p.track.length() for p in r.points3D.values()]); E=np.array([p.error for p in r.points3D.values()])
sel=(L>=4)&(E<1.2); gold=(C[:,0]-C[:,2]>35)&(C[:,0]>70)
S=sel&gold; print(S.sum())
Q=P[S]; m=np.median(Q,0); Q=Q[np.linalg.norm(Q-m,axis=1)<np.percentile(np.linalg.norm(Q-m,axis=1),97)]
# plano RANSAC
rng=np.random.default_rng(0); best=0
for _ in range(4000):
    a=Q[rng.choice(len(Q),3,False)]; n=np.cross(a[1]-a[0],a[2]-a[0]); n/=np.linalg.norm(n)+1e-12; d=np.abs((Q-a[0])@n); k=(d<.04).sum()
    if k>best: best=k; bn=n; b0=a[0]
I=np.abs((Q-b0)@bn)<.06; c0=Q[I].mean(0); U,Sg,Vt=np.linalg.svd(Q[I]-c0); n=Vt[2]
cam=r.find_image_with_name('6163.jpg'); 
if (cam.projection_center()-c0)@n<0: n=-n
R=cam.cam_from_world().rotation.matrix(); up=-R[1]; up-=up@n*n; up/=np.linalg.norm(up); x=np.cross(up,n)
print('inl',best,len(Q),'c0',c0,'n',n,'up',up)
np.savez('frame0.npz',c0=c0,n=n,up=up,x=x)
W=(P[S]-c0)@np.stack([x,up,n]).T
fig,ax=plt.subplots(1,3,figsize=(21,8))
for a,(i,j) in zip(ax,((0,1),(2,1),(0,2))): a.scatter(W[:,i],W[:,j],s=1,c=C[S]/255*.8); a.set_aspect('equal'); a.set_xlim(-3.5,3.5) if i==0 else a.set_xlim(-1.5,3); a.grid(alpha=.3)
ax[0].set_ylim(-3,3);ax[1].set_ylim(-3,3);ax[2].set_ylim(-1.5,3); plt.tight_layout(); plt.savefig('view/fr.png',dpi=65)
