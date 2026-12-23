import numpy as np, itertools
from medir import *
x=np.load('/tmp/ba.npy'); D=P(x[:10]); W=x[0]; L=x[9]
D['rl']=(-W/2,L,0)
def solve(O,f,c,inits):
    best=None
    for p0 in inits:
        def r(p):
            q=[]
            for n,u in O.items():
                v=R(*p[:3])@(B@(np.array(D[n])-p[3:])); q+=list((f*v[:2]/max(v[2],.05)+c-np.array(u))/6)
            return np.array(q)
        o=least_squares(r,p0,loss='soft_l1',max_nfev=300)
        if best is None or o.cost<best.cost: best=o
    return best,r(best.x).reshape(-1,2)*6
base={'bl':(432,1665),'br':(1195,1680),'fl':(470,1515),'fr':(1165,1530),'rl':(250,1668),'med':(865,1668),'vt':(650,1018)}
inits=[np.r_[-.3,b,0,xx,-yy,z] for b in (.4,.7,-.4) for xx in (-1.5,-2.5) for yy in (3,4.5) for z in (0.,-.3)]
for h in [None,(0,1,2),(1,2,3)]:
    O2=dict(base)
    if h: 
        for k,i in enumerate(h): O2[f'p{i}l']=[(655,1790),(1045,1785),(1380,1745)][k]; O2[f'p{i}r']=[(745,1800),(1160,1785),(1470,1735)][k]
    b,r=solve(O2,f,c,inits); print(h,b.cost,b.x.round(3),{n:q.round(0).tolist() for n,q in zip(O2,r)})
    np.save(f'/tmp/c36_{h}.npy',b.x)
