# mundo de medida (mm) -> modelo existente (m)
import numpy as np
f=np.load('/home/claude/w/fit1.npz');k,a0,b0,R=float(f['k']),f['a0'],f['b0'],f['R']
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
_o=np.load('/home/claude/w/old.npz');VOLD=_o['V'][_o['l']==0]*1000
def put(X,neck=False,old=None,F=None):
    N=(X-b0)/k+a0
    if neck:   # la base del cuello vuelve exactamente a su sitio en la talla existente, dentro de la pechera
        O=np.where((old>=0)[:,None],VOLD[np.maximum(old,0)],(X-b0)@R/k+a0);w=ss(1392-O[:,2],0,48)*(old>=0);N=N*(1-w[:,None])+O*w[:,None]
        import scipy.sparse as sp,pypardiso
        n=len(N);E=np.unique(np.sort(np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]),1),axis=0);G=sp.coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();dg=np.maximum(np.asarray(G.sum(1)).ravel(),1);L=(sp.eye(n)-sp.diags(1/dg)@G).tocsr();L2=(L@L).tocsr();z=(O[:,2]<1398)&(O[:,2]>1338)&(old>=0)&(N[:,2]<1408);A=L2[z];N[z]=pypardiso.spsolve((A[:,z]+sp.eye(z.sum())*2e-6).tocsr(),np.asarray(-A[:,~z]@N[~z]+2e-6*N[z]))
    return N/1000
