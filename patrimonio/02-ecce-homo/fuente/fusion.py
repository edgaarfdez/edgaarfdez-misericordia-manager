import numpy as np,cv2,pycolmap
from denso import vista,r,S
D={k:np.load(f'mvs/{k}.npz') for k in S}
def pts(k):
    d=D[k]; K=d['K']; z=d['D']; H,W=z.shape; yy,xx=np.mgrid[:H,:W]; X=np.stack([(xx-K[2])/K[0]*z,(yy-K[3])/K[1]*z,z],-1); return (X-d['t'])@d['R'], d['n']@d['R']
G={k:pts(k) for k in S}; ctr=np.median([p.xyz for p in r.points3D.values()],0)
# tamaño del rostro como unidad de tolerancia
P=[];Nn=[];Q=[];Cn=[];Vw=[]
for vi,k in enumerate(S):
    X,n=G[k]; d=D[k]; ok=(d['D']>0)&(d['C']<.45); Y=X[ok]; m=n[ok]; c=d['C'][ok]; votos=np.zeros(len(Y),int); ac=Y.copy(); w=np.ones(len(Y))
    for j in S:
        if j==k: continue
        e=D[j]; Z=Y@e['R'].T+e['t']; u=np.stack([Z[:,0]/Z[:,2]*e['K'][0]+e['K'][2],Z[:,1]/Z[:,2]*e['K'][1]+e['K'][3]],1); iu=np.round(u).astype(int); H,W=e['D'].shape; ins=(iu>=0).all(1)&(iu[:,0]<W)&(iu[:,1]<H); q=np.zeros(len(Y),bool); a=iu[ins]; X2=G[j][0][a[:,1],a[:,0]]; dz=np.linalg.norm(X2-Y[ins],axis=1); nn=(G[j][1][a[:,1],a[:,0]]*m[ins]).sum(1); g=(dz<.012*T if 'T' in globals() else dz<.03)&(e['C'][a[:,1],a[:,0]]<.5)&(e['D'][a[:,1],a[:,0]]>0)&(nn>.6); t=np.where(ins)[0][g]; votos[t]+=1; ac[t]+=X2[g]; w[t]+=1
    y,x=np.where(ok); col=d['bgr'][y,x]; s=votos>=1; print(k,ok.sum(),'coherentes',s.sum()); P.append((ac/w[:,None])[s]); Nn.append(m[s]); Q.append(col[s]); Cn.append(c[s]); Vw.append(np.full(s.sum(),vi))
np.savez('mvs/nube.npz',P=np.vstack(P),N=np.vstack(Nn),C=np.vstack(Q),q=np.concatenate(Cn),v=np.concatenate(Vw))
a=vista('P1130619'); d=D['P1130619']; X=G['P1130619'][0]; f=4608/2212
L={'ojoR_ext':(1077,897),'ojoR_int':(1172,897),'ojoL_int':(1262,903),'ojoL_ext':(1352,900),'nariz':(1236,1010),'bocaR':(1150,1125),'bocaL':(1290,1135)}
for n,(x,y) in L.items():
    u=(np.array([x,y])*f-a['o'])*a['s']; i=u.round().astype(int); w=X[i[1]-4:i[1]+5,i[0]-4:i[0]+5].reshape(-1,3); print(n,u.round(),np.median(w,0).round(3))
