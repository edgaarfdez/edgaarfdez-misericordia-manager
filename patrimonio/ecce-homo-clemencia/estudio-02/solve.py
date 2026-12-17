import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
def solve(n):
 lines=open('controles.txt').read().split('\nC ')[0 if n=='E' else 1].strip().splitlines()
 ids=list(map(int,lines[0].replace('E ','').split()))
 labels=[l.split()[0] for l in lines[1:]]
 X=np.array([[float(v) if v!='-' else np.nan for v in l.split()[1:]] for l in lines[1:]]).transpose().reshape(len(ids),2,-1).transpose(0,2,1)
 # coordenadas de imagen hacia abajo, profundidad positiva hacia el observador
 m=len(ids);l=len(labels)
 angles={'E':[[0,0,0],[-.12,.6,.16],[-.44,0,0],[.12,0,0],[-.35,0,0],[-.39,.53,.12],[.03,.45,.17],[.02,-.25,-.04]],'C':[[0,0,0],[0,.4,.06],[0,-.8,-.1],[0,.25,.05],[.3,0,0]]}[n]
 A=np.c_[angles,np.ones(m),np.nanmean(X,axis=1)]
 A[0,4:]=X[0].mean(axis=0)
 def unpack(x):
  c=np.vstack([A[0],x[:6*(m-1)].reshape(-1,6)])
  R=Rotation.from_rotvec(c[:,:3]).as_matrix()[:,:2,:]*c[:,3,None,None]
  P=x[6*(m-1):].reshape(-1,3)
  return P,R,c
 def loss(x):
  P,R,c=unpack(x)
  err=P@R.transpose(0,2,1)+c[:,None,4:]-X
  err[:,56:79]*=.42
  err[:,79:]*=.21
  err[-1]*=.83
  return np.r_[err[np.isfinite(err)],P[:,2].mean()*20]
 init=np.r_[A[1:].ravel(),np.c_[X[0]-A[0,4:],np.zeros(l)].ravel()]
 result=least_squares(loss,init,loss='soft_l1',f_scale=3,max_nfev=100)
 P,R,c=unpack(result.x)
 print(n,'median',np.median(abs(result.fun)),'rot',c[:,:4].round(2))
 print(dict(zip(labels,P[:,2].round().astype(int).tolist())))
 np.savez(n+'.npz',P=P,R=R,c=c,X=X,ids=ids,labels=labels)
if __name__=='__main__':
 solve('E')
 if '\nC ' in open('controles.txt').read():solve('C')
