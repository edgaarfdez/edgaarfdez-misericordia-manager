from brow import *
from scipy.interpolate import CubicSpline
z=np.load('fit_s.npz');C={str(v):c for v,c in zip(z['Vw'],z['C'])};XP=float(z['XP'])
Xs=S@z['V'];N=normals(Xs,T);K=8;t=np.linspace(0,1,K);u=np.linspace(0,1,80)
O={s:dict(BR[s]) for s in 'lr'}
for v in('D','E'): O['l'][v]=[tuple(p) for p in obs.CV[v]['bL']]
for s in 'lr': O[s].pop('B',None)
P0=(z['brl'][::11][:K]+(z['brr'][::11][:K]*[-1,1,1]+[2*XP,0,0]))/2
def cur(p,s):
    q=CubicSpline(t,p.reshape(K,3))(u);return q if s=='l' else q*[-1,1,1]+[2*XP,0,0]
def f(p,full=False):
    r=[];I={}
    for s in 'lr':
        for v,q in O[s].items():
            Q3=cur(p,s);q=resamp(np.array(q,float),8);P=proj(C[v],Q3);d=q[:,None]-P[None];D=np.linalg.norm(d,axis=2);j=D.argmin(1);w=.6 if v in'DE' else 1.;r.append((d[np.arange(len(q)),j]/C[v][3]*w/np.sqrt(len(q)/12)).ravel());I[s+v]=round(float(np.median(D.min(1)/C[v][3])),2)
            if v not in('C','D','E'): r.append((q[0]-P[0])/C[v][3]*.5)
    p_=p.reshape(K,3);r.append((np.diff(p_,2,axis=0)*.5).ravel())
    return I if full else np.concatenate(r)
so=least_squares(f,P0.ravel(),loss='soft_l1');print(f(so.x,True));l,r=cur(so.x,'l'),cur(so.x,'r');dd,i=cKDTree(Xs).query(l);print('dist sup',((l-Xs[i])*N[i]).sum(1)[::10].round(1),l[::16].round(1).tolist(),'antes',z['brl'][::16].round(1).tolist());np.savez('brow_s.npz',l=l,r=r)
