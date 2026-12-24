from cam import *
from scipy.optimize import least_squares
d=np.load('mvs/s1.npz'); V,F=d['V'],d['F']; s=escena(V,F); q=np.load('mvs/cam668.npz'); K=q['P1130668K']; S=np.diag([1,-1,1.])
A=np.array([(2180,1640),(2090,1560),(1655,1965),(1735,1790),(1800,1660),(1680,1665),(1560,1800)]); B=np.array([(2266,2335),(2277,2261),(2000,2333),(2070,2215),(2103,2130),(2068,2118),(1983,2210)],float); X=toca(s,'P1130624',A)@S
W=V[(V[:,1]>-.2)&(V[:,2]>-.6)&(V[:,2]<1.0)&(np.abs(V[:,0])<1.1)]@S; sil=np.array([(2389,2130),(2387,2170),(2381,2205),(2376,2240),(2374,2285),(2345,2312),(2322,2350),(2313,2395)],float)
pr=lambda p,X:(lambda Y:Y[:,:2]/Y[:,2:]*K[:2]+K[2:])(X@cv2.Rodrigues(p[:3])[0].T+p[3:])
def res(p):
    u=pr(p,W); r=[]
    for a,b in sil: m=np.abs(u[:,1]-b)<5; r.append((np.sort(u[m,0])[-6] if m.sum()>6 else a+40)-a)
    return np.r_[((pr(p,X)-B)/2.5).ravel(),np.array(r)]
p0=np.r_[cv2.Rodrigues(q['P1130668R']@S)[0][:,0],q['P1130668t']]; best=least_squares(res,p0,x_scale=np.r_[.02,.02,.02,.2,.2,2.],diff_step=1e-4,loss='soft_l1',f_scale=6); p=best.x; print(res(p).round(1))
im8,im9=[cv2.imread(f'ref/{k}.jpg') for k in('P1130668','P1130669')]; np.savez('mvs/cam668.npz',P1130668K=K,P1130668R=cv2.Rodrigues(p[:3])[0]@S,P1130668t=p[3:]); CAM['P1130668']=dict(K=K,R=cv2.Rodrigues(p[:3])[0]@S,t=p[3:],wh=(3456,4608)); print(centro('P1130668'))
