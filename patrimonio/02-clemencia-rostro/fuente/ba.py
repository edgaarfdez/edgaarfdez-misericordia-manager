import numpy as np,json
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation as Ro
from pts import *
O=obs();L=json.load(open('lm.json'));V=list(O)
S0=np.array(L['G']);S0=S0-S0.mean(0);w=np.ptp(S0[:,0]);S0/=w;S0*= [1,-1,-1]   # X derecha, Y arriba, Z hacia el espectador; unidad ~ ancho del rostro
X0=np.array([S0[MP[k]] for k in N]);I={k:i for i,k in enumerate(N)}
def proj(c,X):
    R=Ro.from_rotvec(c[:3]).as_matrix();P=X@R.T;q=1-P[:,2]*c[6];return np.c_[c[4]+c[3]*P[:,0]/q,c[5]-c[3]*P[:,1]/q]
obsl=[(vi,I[k],p) for vi,v in enumerate(V) for k,p in O[v].items()];vi=np.array([o[0] for o in obsl]);ki=np.array([o[1] for o in obsl]);pp=np.array([o[2] for o in obsl])
C0=[]
for v in V:
    q=np.array(L[v]);q=(q-q.mean(0))*[1,-1,-1];U,s,Vt=np.linalg.svd(q.T@S0);R=U@np.diag([1,1,np.linalg.det(U@Vt)])@Vt;sc=(s*[1,1,np.linalg.det(U@Vt)]).sum()/(S0**2).sum()
    m=np.array(L[v])[:,:2].mean(0);C0.append(np.r_[Ro.from_matrix(R).as_rotvec(),sc,m,.08])
C0=np.array(C0);g=V.index('G')
def unpack(x): return x[:7*len(V)].reshape(-1,7)*SC,x[7*len(V):].reshape(-1,3)
SC=np.array([1,1,1,500,500,500,1.])
def res(x):
    C,X=unpack(x);r=np.zeros((len(pp),2))
    for i in range(len(V)): m=vi==i;r[m]=(proj(C[i],X[ki[m]])-pp[m])/C[i,3]*500
    return np.r_[np.clip(r,-1e4,1e4).ravel(),(X-X0).ravel()*3,(C[:,6]-.08)*60,X.mean(0)*100,(C[g,:3]-C0[g,:3])*300,(C[g,3]/C0[g,3]-1)*300]
x=np.r_[(C0/SC).ravel(),X0.ravel()]
s=least_squares(res,x,loss='soft_l1',f_scale=4,max_nfev=400);C,X=unpack(s.x)
E=np.array([np.linalg.norm(proj(C[a],X[b:b+1])[0]-p)/C[a,3]*500 for a,b,p in zip(vi,ki,pp)])
print('mediana %.2f p90 %.2f (px sobre rostro de 500 px)'%(np.median(E),np.percentile(E,90)))
for i,v in enumerate(V): m=vi==i;print(v,'giro',Ro.from_rotvec(C[i,:3]).as_euler('YXZ',degrees=True).round(0),'1/d %.3f'%C[i,6],'med %.1f'%np.median(E[m]),[(N[k],int(e)) for k,e in zip(ki[m],E[m]) if e>9])
for k,p in zip(N,X): print(k,p.round(3),end='; ')
np.savez('ba.npz',C=C,X=X,V=V,N=N,E=E,vi=vi,ki=ki)
