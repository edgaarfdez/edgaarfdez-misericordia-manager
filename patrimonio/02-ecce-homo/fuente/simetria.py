"""El lado izquierdo (sien, oreja y melena) apenas se ve en las fotografías: se sustituye por el derecho medido, reflejado y ajustado. Quita además los remates sueltos de la barba."""
from color import *
d=dict(np.load('mvs/h5_antes.npz')); V,F=d['V'],d['F']; n=len(V); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); PV=[k for k in d if getattr(d[k],'shape',()) and len(d[k])==n]; print('atributos',PV)
M=o3d.geometry.TriangleMesh(o3d.utility.Vector3dVector(V),o3d.utility.Vector3iVector(F)); cc,nn,_=M.cluster_connected_triangles(); cc,nn=np.asarray(cc),np.asarray(nn); g=np.argmax(nn); print('componentes',np.sort(nn)[::-1][:12]); fm=cc==g; vm=np.zeros(n,bool); vm[F[fm].ravel()]=True
peq=np.isin(cc,np.where(nn<30000)[0]); cen=V[F].mean(1); peq&=(cen[:,2]<-1.9)&(cen[:,1]>-1.0); print('remates fuera',peq.sum())
X0=.90; corta=fm&(V[F][:,:,0].max(1)>X0); keep=~corta&~peq
der=fm&(V[F][:,:,0].min(1)<-.62); iv=np.unique(F[der]); mp=-np.ones(n,int); mp[iv]=np.arange(len(iv)); P=V[iv]*[-1,1,1]; PF=mp[F[der]][:,::-1]
s=escena(V,F[fm]); banda=(P[:,0]>.68)&(P[:,0]<.98)&(P[:,1]<.45)&(P[:,2]>-1.5)&(P[:,2]<1.2); R,t=np.eye(3),np.zeros(3)
for _ in range(25):
    Q=P[banda][::9]@R.T+t; c=s.compute_closest_points(o3d.core.Tensor(Q.astype(np.float32)))['points'].numpy().astype(float); dd=np.linalg.norm(c-Q,axis=1); w=dd<np.percentile(dd,75); a,b=Q[w],c[w]; U,_,Vt=np.linalg.svd((a-a.mean(0)).T@(b-b.mean(0))); r=(U@np.diag([1,1,np.sign(np.linalg.det(U@Vt))])@Vt).T; t=r@t+b.mean(0)-r@a.mean(0); R=r@R
print('ajuste del espejo: giro',np.degrees(np.arccos((np.trace(R)-1)/2)).round(2),'°, traslación',t.round(3),'separación mediana',np.median(dd).round(4)); P=P@R.T+t
# solo la parte que supera el corte, con entrada continua sobre la superficie medida
use=P[:,0]>X0-.03; f_=use[PF].all(1); PF=PF[f_]; c=s.compute_closest_points(o3d.core.Tensor(P.astype(np.float32)))['points'].numpy().astype(float); D=c-P; k=1-sm(X0,X0+.26,P[:,0])
u=np.unique(PF); m2=-np.ones(len(P),int); m2[u]=np.arange(len(u)); PF=m2[PF]; Lp=lap(PF,len(u)); D=D[u]; lim=np.linalg.norm(D,axis=1); D*=np.minimum(1,.16/np.maximum(lim,1e-9))[:,None]
Ds=D.copy()
for _ in range(60): Ds=Lp@Ds
a_=sm(X0,X0+.05,P[u,0])[:,None]; D=D*(1-a_)+Ds*a_; P2=P[u]+D*k[u][:,None]
ix=np.r_[np.arange(n),iv[u]]; V2=np.vstack([V,P2]); F2=np.vstack([F[keep],PF+n]); us=np.zeros(len(V2),bool); us[F2.ravel()]=True; q=np.cumsum(us)-1; F2=q[F2]; o=dict(d); src=ix.copy()
for kk in PV: o[kk]=np.concatenate([d[kk],d[kk][iv[u]]])[us]
o['V']=V2[us]; o['F']=F2; o['Vs']=V[ix[us]]; Nn=normv(taubin(V,lap(F,n),np.ones(n),60),F); o['Ns']=Nn[ix[us]]; o['patch']=(np.arange(len(V2))>=n)[us]; o['n0']=int(us[:int(d['n0'])].sum()); 
# los mechones conservan índice >= n0 salvo el parche, que se marca aparte
np.savez('mvs/h5.npz',**o); print('vértices',us.sum(),'triángulos',len(F2)); ver(o['V'],F2,'/home/claude/ref/sim.jpg',W=480,H=620,sc=125,cz=-.45,az=((0,0),(45,0),(90,0),(-45,0),(-90,0),(150,0)))
