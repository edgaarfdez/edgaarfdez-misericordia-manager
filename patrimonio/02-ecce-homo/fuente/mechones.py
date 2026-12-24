from color import *; from cam import *; from matplotlib.path import Path; from scipy.interpolate import CubicSpline
"""Recorta el cierre artificial bajo la barba (cuello visto en P1130624/625) y añade los mechones sueltos,
triangulados entre P1130619 y DSC0285 y comprobados en P1130624."""
d=dict(np.load('mvs/h4.npz')); V,F=d['V'],d['F']; pq=np.load('mvs/nube_c.npz')['P']; dm=cKDTree(pq).query(V,distance_upper_bound=.3)[0]; dm[~np.isfinite(dm)]=.3
pol={'P1130624':[(1585,2030),(1690,2030),(1705,2150),(1720,2290),(1810,2450),(1905,2620),(2005,2760),(2110,2900),(2150,3150),(1500,3150),(1480,2600),(1592,2440),(1602,2200)]}
fu=np.zeros(len(V),bool)
for k,p in pol.items(): u,_=proy(k,V); fu|=Path(p).contains_points(u)&(V[:,2]<-.75)&(dm>.035)&(V[:,0]<.4)
fu|=(dm>.10)&(V[:,2]<-1.15)&(V[:,1]<-.55)&(np.abs(V[:,0])<1.25)
g=fu[F].any(1); M=o3d.geometry.TriangleMesh(o3d.utility.Vector3dVector(V),o3d.utility.Vector3iVector(F[~g])); c_,nn,_=M.cluster_connected_triangles(); c_=np.asarray(c_);nn=np.asarray(nn); gi=np.argmax(nn); k2=np.where(c_==gi)[0]; F2=F[~g][k2]; us=np.zeros(len(V),bool);us[F2.ravel()]=True; mp=np.cumsum(us)-1; F=mp[F2]
for q in('V','piel','rasgo','cav','labio'): d[q]=d[q][us]
V=d['V']; print('recortados',(~us).sum(),'quedan',len(V))
# la punta de la barba quedaba corta y roma: se lleva al contorno leído en P1130619
from scipy.interpolate import RBFInterpolator
a0=np.array([(2050,2570),(2100,2660),(2200,2780),(2260,2850),(2320,2890),(2400,2905),(2490,2915),(2580,2895),(2630,2870),(2690,2810),(2760,2795),(2760,2700),(2200,2550),(2400,2600),(2600,2600),(2300,2700),(2500,2750),(2650,2700),(2400,2450),(2000,2450),(2800,2450),(2000,2800),(2900,2800)],float); a1=a0.copy(); a1[:12]=[(2075,2565),(2140,2650),(2225,2765),(2265,2850),(2310,2930),(2400,2965),(2500,2978),(2585,2962),(2640,2910),(2695,2830),(2745,2780),(2755,2700)]
u,z=proy('P1130619',V); m=(u[:,1]>2460)&(V[:,2]<-1.2); w=np.clip((u[m,1]-2460)/140,0,1); w=w*w*(3-2*w); e=RBFInterpolator(a0,a1-a0,smoothing=2.)(u[m])*w[:,None]; c=CAM['P1130619']; V[m]+=(e*(z[m]/c['K'][0])[:,None])@c['R'][:2]; d['V']=V
def rayoy(k,uv,y): C,D=rayo(k,uv); return C+D*((y-C[1])/D[0,1])
def eje(p619,ys): return np.array([rayoy('P1130619',p,y)[0] for p,y in zip(p619,ys)])
def lock(P,w,h,frente,nu=200,paso=.0048,est=5,tors=0.):
    P=np.asarray(P,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; s=CubicSpline(t,P); n=int(t[-1]/paso); u=np.linspace(0,t[-1],n); C=s(u);T=s(u,1);T/=np.linalg.norm(T,axis=1,keepdims=True); W=np.interp(u,t,w);H=np.interp(u,t,h); fr=np.array([np.interp(u,t,np.asarray(frente)[:,i]) for i in range(3)]).T if np.ndim(frente)>1 else np.broadcast_to(np.asarray(frente,float),C.shape); B=np.cross(T,fr);B/=np.linalg.norm(B,axis=1,keepdims=True);A_=np.cross(B,T); a=np.linspace(0,2*np.pi,nu,endpoint=False); 
    ca,sa=np.cos(a),np.sin(a); r=1+.07*np.cos(est*2*a[None]+tors*u[:,None])*(sa[None]>-.2); se=lambda x:np.sign(x)*np.abs(x)**.85
    # extremos redondeados
    e=np.minimum(1,np.sqrt(np.clip(1-(1-np.clip((t[-1]-u)/.12,0,1))**2,0,1))+.02); e0=np.minimum(1,np.sqrt(np.clip(1-(1-np.clip(u/.06,0,1))**2,0,1))+.02); q=(e*e0)[:,None]
    G=C[:,None]+(r*W[:,None]/2*se(ca)*q)[...,None]*B[:,None]+(r*H[:,None]/2*se(sa)*q)[...,None]*A_[:,None]; m,k=G.shape[:2]; I=np.arange(m*k).reshape(m,k);J=np.roll(I,-1,1); Q=np.stack([I[:-1],J[:-1],J[1:],I[1:]],-1).reshape(-1,4); F=np.vstack([Q[:,[0,1,2]],Q[:,[0,2,3]]]); V=G.reshape(-1,3); V=np.vstack([V,C[:1],C[-1:]]); i0=m*k; F=np.vstack([F,np.c_[I[0],np.full(k,i0),J[0]][:, [0,1,2]],np.c_[I[-1],J[-1],np.full(k,i0+1)]]); 
    N=normv(V,F); 
    if ((V-np.r_[np.repeat(C,k,0),C[:1],C[-1:]])*N).sum()<0: F=F[:,::-1]
    return V,F
px=1/ (CAM['P1130619']['K'][0]/np.linalg.norm(centro('P1130619'))); L=[]
D=eje([(2060,2520),(2010,2548),(1927,2566),(1838,2590),(1822,2650),(1842,2720),(1862,2790),(1830,2852),(1760,2888),(1722,2935),(1735,2990),(1752,3022)],[-1.42,-1.34,-1.24,-1.15,-1.12,-1.12,-1.11,-1.02,-.90,-.80,-.80,-.81]); L.append(lock(D,np.array([60,105,125,135,130,125,125,125,115,95,70,34])*px,np.array([.16,.22,.24,.26,.25,.24,.23,.22,.21,.19,.15,.07]),(0,1,.25),est=4))
I=eje([(2850,2110),(2862,2245),(2882,2373),(2905,2470),(2898,2580),(2874,2700),(2896,2809),(2945,2900),(2996,2985),(2968,3075),(2900,3150),(2893,3235),(2920,3300),(2938,3338)],[-1.42,-1.37,-1.39,-1.40,-1.44,-1.44,-1.41,-1.36,-1.31,-1.25,-1.20,-1.14,-1.09,-1.08]); L.append(lock(I,np.array([95,110,125,135,135,120,125,135,130,125,125,125,95,40])*px,np.array([.16,.2,.22,.24,.24,.22,.22,.23,.23,.22,.22,.21,.17,.08]),(.15,1,.2),est=4))
Z=eje([(1960,2330),(1900,2275),(1800,2228),(1690,2240),(1625,2310),(1630,2400),(1700,2455),(1800,2470),(1900,2445),(1985,2430)],[-2.05,-2.25,-2.45,-2.6,-2.65,-2.6,-2.45,-2.25,-1.95,-1.6]); L.append(lock(Z,np.array([90,110,120,120,120,120,120,125,120,80])*px,np.array([.2,.26,.3,.3,.3,.3,.3,.28,.25,.18]),(0,1,.3),est=3))
# centro de la voluta
Z2=eje([(1900,2375),(1810,2335),(1730,2325),(1710,2370),(1780,2400),(1860,2395)],[-2.3,-2.4,-2.5,-2.5,-2.4,-2.25]); L.append(lock(Z2,np.array([90,105,110,110,100,70])*px,np.array([.2,.24,.26,.26,.24,.15]),(0,1,.3),est=2))
# puntas talladas del remate de la barba
su=escena(V,F)
for (x0,y0,x1,y1,x2,y2,wd) in ((2468,2890,2462,2940,2442,2988,70),(2545,2890,2550,2945,2530,3000,75),(2620,2850,2624,2905,2602,2970,65)):
    p=toca(su,'P1130619',[(x0,y0),(x1,min(y1,2900))]); y=p[:,1]; b_=np.abs(np.nan_to_num(y,nan=99))<3; y=np.where(b_,y,y[b_].mean() if b_.any() else -.25); L.append(lock(eje([(x0,y0),(x1,y1),(x2,y2)],[y[0]-.14,y[1]-.13,y[1]-.15]),np.array([wd*.8,wd,18])*px,np.array([.12,.15,.04]),(0,1,-.2),nu=100,est=2))
n0=len(V); 
for v,f in L: 
    dd=cKDTree(v).query(v[:1])[0]; F=np.vstack([F,f+len(V)]); V=np.vstack([V,v]); m=len(v); d['piel']=np.r_[d['piel'],np.zeros(m)];d['rasgo']=np.r_[d['rasgo'],np.zeros(m)];d['cav']=np.r_[d['cav'],np.zeros(m)];d['labio']=np.r_[d['labio'],np.zeros(m)]
d['V'],d['F'],d['n0']=V,F,n0; print(V.shape,F.shape); np.savez('mvs/h4b.npz',**d)
if __name__=='__main__':
    im=[]
    for k,b,st in (('P1130619',(1400,1700,3200,3500),3),('P1130624',(1100,1900,2600,3700),3),('DSC0285',(1500,1150,2300,1950),1)):
        W,H=(b[2]-b[0])//st,(b[3]-b[1])//st; a=cv2.resize(cv2.imread(f'ref/{k}.jpg')[b[1]:b[3],b[0]:b[2]],(W,H),interpolation=cv2.INTER_AREA); a=np.uint8(np.clip((a/255.)**.6*255,0,255)); s=escena(V,F); yy,xx=np.mgrid[:H,:W]; C,r=rayo(k,np.c_[xx.ravel()*st+b[0],yy.ravel()*st+b[1]]); t=s.cast_rays(o3d.core.Tensor(np.c_[np.broadcast_to(C,r.shape),r].astype(np.float32))); h=np.isfinite(t['t_hit'].numpy()); l=np.abs((t['primitive_normals'].numpy()*r).sum(1)); o=np.zeros((H*W,3)); o[h]=np.array([200,215,230])*l[h][:,None]; o=np.uint8(o.reshape(H,W,3)); im+=[np.hstack([a,cv2.addWeighted(a,.5,o,.5,0),o])]
    cv2.imwrite('/home/claude/ref/k3.jpg',cv2.resize(np.vstack([np.pad(i,((0,0),(0,max(q.shape[1] for q in im)-i.shape[1]),(0,0))) for i in im]),None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA))
