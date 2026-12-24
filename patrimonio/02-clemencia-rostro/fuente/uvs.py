from geo import *
import pickle
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
o=np.load('old.npz');sel=o['l']==0;UF=o['U'][sel[o['F'][:,0]]].copy();F=np.load('fit2.npz')['F'];lf,cf=pickle.load(open('lm_mesh.pkl','rb'))
key=np.round(UF.reshape(-1,2)*1e5).astype(np.int64);_,ui=np.unique(key[:,0]*1000003+key[:,1],return_inverse=True);ui=ui.reshape(-1,4)
m=ui.max()+1;k,l=cc(coo_matrix((np.ones(3*len(F)),(np.r_[ui[:,0],ui[:,1],ui[:,2]],np.r_[ui[:,1],ui[:,2],ui[:,3]])),(m,m)),False);isl=l[ui[:,0]]
sz=np.bincount(isl);mainI=sz.argmax();print('islas',sz)
vu=np.zeros((F.max()+1,2));mm=isl==mainI;vu[F[mm].ravel()]=UF[mm].reshape(-1,2)
at=lambda k:(vu[lf[k][0]]*lf[k][1][...,None]).sum(1)[0]
c=(at('eil')+at('eir')+2*at('cud'))/4;c=(at('eil')+at('eir'))/4+at('cud')/2;x=at('eor')-at('eol');x/=np.linalg.norm(x);y=np.array([-x[1],x[0]])
if (at('bil')-at('cud'))@y<0: y=-y
q=UF-c;q=np.stack([q@x,q@y],-1);r=np.linalg.norm(q,axis=-1);rm=r[mm].max();K=6.;g=np.log1p(K*r/rm)/np.log1p(K)/np.maximum(r,1e-9);out=q*g[...,None]
Um=out[mm].reshape(-1,2);lo,hi=Um.min(0),Um.max(0);s=.99/(hi-lo)[0];print('bbox',(hi-lo)*s);O=np.zeros_like(UF);O[mm]=(out[mm]-lo)*s+[.005,.005];top=(hi-lo)[1]*s+.012
others=[i for i in range(k) if i!=mainI];X=.005
for i in sorted(others,key=lambda i:-sz[i]):
    m_=isl==i;p=q[m_];a,b=p.reshape(-1,2).min(0),p.reshape(-1,2).max(0);t=min((1-top-.006)/(b-a)[1],.36/(b-a)[0]) if sz[i]>800 else .05/(b-a).max()
    if X+(b-a)[0]*t>.995: print('no cabe',i);t*=.5
    O[m_]=(p-a)*t+[X,top];X+=(b-a)[0]*t+.006
print('X final',X);f=O.reshape(-1,2);print(f.min(0),f.max(0));a_=O[:,2]-O[:,0];b_=O[:,3]-O[:,1];A=a_[:,0]*b_[:,1]-a_[:,1]*b_[:,0];print('signos',(A[mm]>0).mean(),(A[~mm]>0).mean())
e=np.linalg.norm(((at('ml')-at('mr'))));np.savez('uv.npz',UV=O,main=mm,isl=isl)
