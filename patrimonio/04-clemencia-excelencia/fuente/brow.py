from fit import *
BR={'l':{'L6':[(337,186),(300,190),(250,199),(200,207),(160,216),(120,229),(100,243),(88,262),(80,286)],'L4':[(337,305),(300,309),(250,319),(200,330),(161,346),(139,366),(128,387)],'A':[(465,205),(436,209),(400,215),(350,225),(313,235),(276,254),(250,274),(233,297),(225,326)],'B':[(616,391),(577,385),(533,380),(484,379),(439,383),(401,393),(362,411),(335,433),(315,463),(307,485)],'C':[(514,63),(451,66),(413,71)]},
'r':{'L6':[(592,197),(648,211),(700,222),(752,235),(792,252),(816,278),(828,310)],'L4':[(569,322),(601,326),(650,341),(700,354),(739,373),(767,397),(781,426)],'A':[(647,237),(670,249),(699,266),(733,286),(756,304),(770,329)],'R':[(273,187),(300,185),(349,184),(400,189),(430,199),(461,211),(488,230),(515,250),(537,272)],'L5':[(367,249),(400,255),(450,265),(500,279),(550,291),(603,306),(650,336),(683,363),(713,389)],'B':[(775,472),(795,491),(814,513),(833,535),(841,557)],'C':[(681,104),(705,121),(724,133),(748,147)]}}
if __name__=='__main__':
    from scipy.interpolate import CubicSpline
    print({v:list(obs.CV[v]) for v in('D','E')},{v:{k:q[[0,-1]].round().tolist() for k,q in obs.CV[v].items()} for v in('D','E')})
    z=np.load('fit.npz');C={str(v):c for v,c in zip(z['Vw'],z['C'])};C['B']=np.load('camsM.npz')['B'];X=np.load('final.npz')['X'];N=normals(X,T);out={}
    for s in 'lr':
        O=dict(BR[s])
        if s=='l':
            for v in('D','E'):
                for k,q in obs.CV[v].items():
                    if k[:1]=='b': O[v]=[tuple(p) for p in q]
        K=9;t=np.linspace(0,1,K);u=np.linspace(0,1,80);sg=-1 if s=='l' else 1
        P0=np.c_[2+sg*np.linspace(16,62,K),np.linspace(-8,22,K),74-14*np.linspace(0,1,K)**2]
        def cur(p): return CubicSpline(t,p.reshape(K,3))(u)
        def f(p,full=False):
            Q3=cur(p);r=[];info={}
            for v,q in O.items():
                q=resamp(np.array(q,float),8);P=proj(C[v],Q3);d=(q[:,None]-P[None]);D=np.linalg.norm(d,axis=2);j=D.argmin(1);w=(.35 if v=='B' else .6 if v in'DE' else 1.);r.append((d[np.arange(len(q)),j]/C[v][3]*w/np.sqrt(len(q)/12)).ravel());info[v]=np.median(D.min(1)/C[v][3])
                if v not in('C','D','E'): r.append((q[0]-P[0])/C[v][3]*1.0*w)
            p_=p.reshape(K,3);r.append((np.diff(p_,2,axis=0)*.55).ravel());r.append((p_-P0)[:,1]*.01)
            return info if full else np.concatenate(r)
        so=least_squares(f,P0.ravel(),loss='soft_l1',max_nfev=300);Q3=cur(so.x);out[s]=Q3;d,i=cKDTree(X).query(Q3);dn=((Q3-X[i])*N[i]).sum(1);print(s,{k:round(float(q),2) for k,q in f(so.x,True).items()},'\n distancia a la superficie (normal, mm)',dn[::10].round(1),'\n',Q3[::13].round(1).tolist())
    np.savez('brow3d.npz',**out)
