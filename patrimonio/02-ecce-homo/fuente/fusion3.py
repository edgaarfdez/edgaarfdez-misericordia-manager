import numpy as np,sys,glob,cv2
from sup import limpia,poisson,ver
pre,sal,prof=sys.argv[1],sys.argv[2],int(sys.argv[3]); tol=float(sys.argv[4]) if len(sys.argv)>4 else .022
al=np.load('mvs/nube_c.npz'); Bm,o=al['Bm'].astype(float),al['o'].astype(float); B1=Bm/np.linalg.norm(Bm[0])
D={f.split(pre+'_')[1][:-4]:np.load(f) for f in sorted(glob.glob(f'mvs/{pre}_*.npz'))}; G={}
for k,d in D.items():
    K=d['K'];z=d['D'];H,W=z.shape;yy,xx=np.mgrid[:H,:W];X=np.stack([(xx-K[2])/K[0]*z,(yy-K[3])/K[1]*z,z],-1); G[k]=((X-d['t'])@d['R'],d['n']@d['R'],z)
esc=1/np.linalg.norm(Bm[0]); out=[]
for vi,k in enumerate(D):
    X,n,z=G[k];c=D[k]['C'];ok=(z>0)&(c<.55);Y=X[ok];m=n[ok];cc=c[ok];vt=np.zeros(len(Y),int);ac=Y*(1.05-cc)[:,None];w=1.05-cc; na=m*(1.05-cc)[:,None]
    for j in D:
        if j.split('@')[0]==k.split('@')[0]: continue
        e=D[j];Z=Y@e['R'].T+e['t'];iu=np.round(np.stack([Z[:,0]/Z[:,2]*e['K'][0]+e['K'][2],Z[:,1]/Z[:,2]*e['K'][1]+e['K'][3]],1)).astype(int);H,W=e['D'].shape;I=np.where((iu>=0).all(1)&(iu[:,0]<W)&(iu[:,1]<H))[0];a=iu[I];X2=G[j][0][a[:,1],a[:,0]];n2=G[j][1][a[:,1],a[:,0]];c2=e['C'][a[:,1],a[:,0]];g=(np.linalg.norm(X2-Y[I],axis=1)<tol*esc)&(c2<.6)&(e['D'][a[:,1],a[:,0]]>0)&((n2*m[I]).sum(1)>.7);t=I[g];ww=1.05-c2[g];vt[t]+=1;ac[t]+=X2[g]*ww[:,None];na[t]+=n2[g]*ww[:,None];w[t]+=ww
    s=(vt>=2)|((vt>=1)&(cc<.25)); vd=((D[k]['R'].T@-D[k]['t'])-Y); vd/=np.linalg.norm(vd,axis=1,keepdims=True); s&=(vd*m).sum(1)>.25; print(k,ok.sum(),s.sum()); out.append(np.hstack([(ac/w[:,None])[s]@Bm.T+o,na[s]@B1.T,w[s,None],np.full((s.sum(),1),vi)]))
A=np.vstack(out).astype(np.float32); A=A[(np.abs(A[:,0])<2.3)&(A[:,1]>-2.9)&(A[:,1]<1.3)&(A[:,2]>-3.6)&(A[:,2]<2.5)]; np.save(f'mvs/{sal}_p.npy',A); X,n=limpia(A[:,:3].astype(float),A[:,3:6].astype(float),.0055,30,1.5); X,n=limpia(X,n,.0056,60,1.2); np.savez('mvs/puntos5.npz',X=X,n=n); print('puntos',len(X)); M,de=poisson(X,n,prof); M.remove_vertices_by_mask(de<np.quantile(de,.06)); 
import open3d as o3d
c,nn,_=M.cluster_connected_triangles(); c=np.asarray(c);nn=np.asarray(nn); M.remove_triangles_by_mask(nn[c]<1500); M.remove_unreferenced_vertices(); V=np.asarray(M.vertices);F=np.asarray(M.triangles); print(V.shape); np.savez(f'mvs/{sal}.npz',V=V,F=F); ver(V,F,'/home/claude/ref/k.jpg',W=640,H=800,sc=205,cz=-.5)
