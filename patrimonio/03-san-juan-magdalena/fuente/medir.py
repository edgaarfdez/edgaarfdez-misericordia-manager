"""Ajuste conjunto de tres fotos (24 mm, sin distorsión) para medir el trono. Escala fijada por la talla de la Virgen: 1,60 m de pies a coronilla en el modelo existente."""
import numpy as np, itertools
from scipy.optimize import least_squares
f=24/36*2352; c=np.array([784,1176.])
# m: W,H,He,hv,dv,e(saliente),p(paso),hp,wp,L
def P(m):
    W,H,He,hv,dv,e,p,hp,wp,L=m; d={'fl':(-W/2,0,H),'fr':(W/2,0,H),'bl':(-W/2,0,0),'br':(W/2,0,0),'cl':(-W/2,.02,He),'cr':(W/2,.02,He),'vt':(0,dv,hv+1.6),'vb':(0,dv-.33,hv),'rl':(-W/2,L,0),'med':(0,0,0)}
    for i in range(4):
        x=(i-1.5)*p; d[f'p{i}t']=(x,-e,0); d[f'p{i}b']=(x,-e,-hp); d[f'p{i}l']=(x-wp/2,-e,-hp/2); d[f'p{i}r']=(x+wp/2,-e,-hp/2)
    return d
O={'18':{'fl':(330,1505),'fr':(1390,1545),'bl':(330,1735),'br':(1395,1733),'cl':(345,1392),'cr':(1352,1405),'vt':(757,985),'vb':(775,1468),'p0t':(195,1718),'p0b':(180,1975),'p1t':(950,1738),'p1b':(945,1972),'p1l':(882,1855),'p1r':(1017,1855),'p2l':(1490,1850),'med':(893,1735)},
'20':{'fl':(325,1520),'fr':(1445,1545),'bl':(320,1765),'br':(1420,1770),'cl':(330,1398),'cr':(1415,1425),'vt':(797,990),'vb':(810,1478),'p1t':(865,1740),'p1b':(862,2025),'p1l':(797,1880),'p1r':(932,1880),'med':(908,1768)},
'00':{'bl':(487,2095),'br':(985,2097),'rl':(402,2100),'fr':(968,1985),'fl':(492,1985),'vt':(660,1592),'p0t':(541,2102),'p0b':(541,2178),'p1t':(757,2101),'p1b':(757,2176),'p2t':(948,2093),'p2b':(950,2166),'p3t':(1147,2083),'p3b':(1147,2153),'p2l':(931,2130),'p2r':(967,2130),'p1l':(739,2138),'p1r':(775,2138),'med':(738,2097)}}
def R(a,b,g):
    X=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);Y=np.array([[np.cos(b),0,np.sin(b)],[0,1,0],[-np.sin(b),0,np.cos(b)]]);Z=np.array([[np.cos(g),-np.sin(g),0],[np.sin(g),np.cos(g),0],[0,0,1]]);return Z@X@Y
B=np.array([[1,0,0],[0,0,-1],[0,1,0.]])
def pr(q,p): v=R(*q[:3])@(B@(np.array(p)-q[3:])); return f*v[:2]/max(v[2],.05)+c
def res(p,o=0):
    r=[];D=P(p[:10])
    for i,k in enumerate(O):
        for n,x in O[k].items(): r+=list((pr(p[10+6*i:16+6*i],D[n])-np.array(x))/(8 if not o else 1))
    return np.array(r) if o else np.r_[r,(p[4]-.475*p[9])/.05,(p[3]-p[1]-.08)/.05,(p[9]/p[1]-7.4)/.35]
if __name__=='__main__':
    best=None
    for e,s,zc,ya,xc in itertools.product((1.1,1.9),(-.35,),(-.1,.2),(-.3,.0,.3),(-1.8,-.9)):
        p0=np.r_[2.2,.45,.68,.55,1.6,e,.63,.25,.14,3.4,s,ya/2,0,-.9,-3.2,zc,s,ya/2,0,-.9,-3.1,zc,s,ya,0,xc,-6.5,zc]; o=least_squares(res,p0,loss='soft_l1',max_nfev=400)
        if best is None or o.cost<best.cost: best=o
    x=best.x; np.save('/tmp/ba.npy',x); J=best.jac; cov=np.linalg.pinv(J.T@J); sd=np.sqrt(np.diag(cov))[:10]
    for n,v,s in zip('W H He hv dv saliente paso h_placa w_placa L'.split(),x,sd): print(n,round(v,3),'±',round(s,3))
    r=res(x,1).reshape(-1,2); print([(k,n,r[j].round(0).tolist()) for j,(k,n) in enumerate([(k,n) for k in O for n in O[k]]) if np.abs(r[j]).max()>14])
    print('cam',x[10:].reshape(3,6).round(3).tolist(),'coste',best.cost); r=res(x,1).reshape(-1,2); print('error medio px',np.abs(r).mean().round(1),'max',np.abs(r).max().round(0))
