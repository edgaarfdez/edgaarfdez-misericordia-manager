"""Ajusta el cuerpo existente a contornos leídos en 4 fotos calibradas y a la nube medida del pecho (semejanza: escala, giro, posición)."""
from cam import *; from scipy.optimize import least_squares; from scipy.spatial import cKDTree
K={'P1130619':[((1000,2560),(-.7,-.7)),((1100,2490),(-.55,-.83)),((1200,2440),(-.4,-.9)),((1300,2400),(-.2,-1)),((1400,2390),(0,-1)),((1500,2400),(.2,-1)),((3130,2975),(0,-1)),((3200,2990),(.4,-.9)),((3300,3060),(.6,-.8)),((3400,3130),(.6,-.8))],
'DSC0285':[((1400,1480),(-.6,-.8)),((1450,1445),(-.35,-.94)),((1500,1435),(0,-1)),((1550,1450),(.3,-.95)),((1340,1560),(-1,-.2)),((1325,1650),(-1,0)),((1345,1750),(-1,0)),((2170,1590),(-.2,-1)),((2240,1575),(0,-1)),((2300,1590),(.4,-.9)),((2350,1640),(.75,-.66))],
'P1130624':[((1100,1730),(.45,-.9)),((1200,1790),(.65,-.76)),((1290,1900),(.87,-.5)),((1340,2030),(.97,-.2)),((1350,2150),(1,0)),((1330,2300),(.97,.25))],
'P1130668':[((1400,2260),(0,-1)),((1600,2285),(.1,-1)),((1800,2305),(.1,-1)),((2000,2335),(.15,-1)),((2200,2380),(.3,-.95)),((2330,2470),(.65,-.76)),((2420,2600),(.9,-.4)),((2455,2750),(1,-.1)),((2460,3000),(1,0))]}
q=np.load('mvs/cuerpo.npz'); g=np.load('mvs/fig.npz'); V=q['V_Ecce_Homo_Talla']; j=cKDTree(g['loc']).query(V)[1]; rg=g['rg'][j]; tor=np.isin(rg,('torso','upper')); T=V[tor][::2]; esp=V[np.isin(rg,('torso','upper'))][::2]
nb=np.load('mvs/nube_c.npz'); P=nb['P'];C=nb['C'].max(1); pc=P[(P[:,2]<-2.3)&(P[:,2]>-3.7)&(np.abs(P[:,0])<1.6)&(C>70)&(P[:,1]>-1.8)&(P[:,1]<-.6)]; rng=np.random.default_rng(1); pc=pc[rng.choice(len(pc),1500,False)]; c0=np.array([-.5,-4.5,-2.5])
def mueve(p,X): R=cv2.Rodrigues(p[1:4].astype(float))[0]; return np.exp(p[0])*(X-c0)@R.T+c0+p[4:7]
def res(p,det=False):
    X=mueve(p,T); r=[]; 
    for k,L in K.items():
        u,z=proy(k,X); pe=CAM[k]['K'][0]/np.median(z)
        for (pt,n) in L:
            n=np.array(n)/np.hypot(*n); d=u-np.array(pt); a=np.abs(d@np.array([-n[1],n[0]])); m=a<.12*pe; h=(d[m]@n).max() if m.sum()>3 else 1.5*pe; r.append(np.clip(h/pe,-1.5,1.5))
    dd=cKDTree(X).query(pc[::3])[0]; r2=np.minimum(dd,1.)*.12
    return (np.array(r),dd) if det else np.r_[r,r2,.05*p[1:4]]
if __name__=='__main__':
    best=None
    for s0 in (-.05,-.25,-.4):
        for a in (0,.25):
            x=np.array([s0,0,0,a,0,2.2,0]); r=least_squares(res,x,diff_step=2e-3,loss='soft_l1',f_scale=.15,max_nfev=60,x_scale=[.05,.05,.05,.05,.2,.2,.2]); print('ini',s0,a,'coste',round(r.cost,4),'escala',np.exp(r.x[0]).round(3),'giro',np.degrees(r.x[1:4]).round(1),'d',r.x[4:].round(2),flush=True)
            if best is None or r.cost<best.cost: best=r
    a,b=res(best.x,True); i=0
    for k,L in K.items(): print(k,a[i:i+len(L)].round(2)); i+=len(L)
    print('pecho: distancia mediana',np.median(b).round(2)); np.save('mvs/semejanza.npy',best.x)
