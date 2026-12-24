import numpy as np,json
from fit import *
def simil():
    J=json.load(open('prev/patrimonio/02-clemencia-rostro/fotogrametria/puntos-anatomicos.json'));X=np.load('final.npz')['X'];
    ks=[k for k in ('eil','eol','eir','eor','ml','mr','cud','sn','all','alr') if k in J and k in LM];A=X[[LM[k] for k in ks]];Y=np.array([J[k] for k in ks])
    ma,my=A.mean(0),Y.mean(0);U,s,Vt=np.linalg.svd((Y-my).T@(A-ma));D=np.diag([1,1,np.linalg.det(U@Vt)]);R=U@D@Vt;k=(s*np.diag(D)).sum()/((A-ma)**2).sum();t=my-k*R@ma
    e=np.linalg.norm((k*A@R.T+t)-Y,axis=1);return k,R,t,dict(zip(ks,(e*1000).round(1)))
if __name__=='__main__':
    k,R,t,e=simil();print('escala',k*1000,'giro',Ro.from_matrix(R).as_euler('xyz',degrees=True).round(2),'t',t.round(4),'residuo mm',e);np.savez('align.npz',k=k,R=R,t=t)
