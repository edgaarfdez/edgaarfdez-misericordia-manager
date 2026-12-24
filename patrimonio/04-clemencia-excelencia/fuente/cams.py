# cámaras de las fotos de procesión 2026 (no usadas en el ajuste: validación independiente)
from fit import *
X=np.load('final.npz')['X'];ey=np.load('eyes.npz');idir=lambda g:np.array([np.sin(g[0])*np.cos(g[1]),-np.cos(g[0])*np.cos(g[1]),np.sin(g[1])])
IRS=[c+r*idir(np.radians(g)) for c,r,g in zip(ey['c'],ey['r'],ey['g'])]
D={'MSC03618':dict(eol=(319,176),eil=(349,178),eir=(380,177),eor=(406,187),irl=(333,173),irr=(394,181),ml=(340,237),mr=(378,239)),
'MSC03277':dict(eir=(254,144),eor=(288,141),irr=(269,142),alr=(257,180),mr=(267,215),irl=(226,151)),
'MSC03273':dict(eir=(349,218),eor=(411,221),irr=(385,223),alr=(370,300),mr=(388,366),irl=(303,235))}
D['B']=dict(eol=(368,537),eil=(550,565),eir=(708,630),irl=(478,522),irr=(770,662),ml=(450,908),mr=(652,988),all=(533,738),uli=(588,893))
O={}
for v,d_ in D.items():
    A=np.array([IRS[0] if k=='irl' else IRS[1] if k=='irr' else X[LM[k]] for k in d_]);p=np.array(list(d_.values()),float);best=None
    for yaw in(-35,0,40,60):
        for pit in(-35,-15,0):
            c0=np.r_[Ro.from_euler('yxz',[yaw,pit,0],degrees=True).as_rotvec(),np.ptp(p[:,1])/90,p.mean(0),.0003];g=lambda q:np.r_[((proj(np.r_[q[:3],np.exp(q[3]),q[4:6]*100,.0003],A)-p)/np.ptp(p[:,1])*100).ravel()]
            s=least_squares(g,np.r_[c0[:3],np.log(c0[3]),c0[4:6]/100],loss='soft_l1')
            if best is None or s.cost<best.cost: best=s
    q=best.x;c=np.r_[q[:3],np.exp(q[3]),q[4:6]*100,.0003];O[v]=c;e=np.linalg.norm(proj(c,A)-p,axis=1)/c[3];print(v,Ro.from_rotvec(c[:3]).as_euler('yxz',degrees=True).round(1),'px/mm',c[3].round(2),dict(zip(d_,e.round(1))))
np.savez('camsM.npz',**O)
