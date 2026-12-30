import numpy as np,cv2,json
from scipy.optimize import least_squares
S=4.0
P={'A':[(170,612),(149,339),(421,512),(414,410)],'B':[(165,297),(343,92),(417,392),(477,328)],'C':[(393,71),(660,62),(495,317),(592,316)],'D':[(703,75),(901,258),(609,320),(671,378)],
'E':[(922,295),(932,571),(679,395),(683,493)],'F':[(917,615),(745,810),(678,508),(619,578)],'G':[(703,835),(434,855),(604,585),(504,588)],'H':[(393,836),(189,658),(491,582),(426,527)]}
# afina cada esquina en la foto (gradiente)
g=cv2.cvtColor(cv2.imread('/home/claude/fotos/cup/P1130697.jpg',cv2.IMREAD_COLOR|cv2.IMREAD_IGNORE_ORIENTATION),cv2.COLOR_BGR2LAB)[...,0]
q=np.array([p for k in P for p in P[k]],np.float32)*S
q2=cv2.cornerSubPix(cv2.GaussianBlur(g,(0,0),2),q.copy().reshape(-1,1,2),(22,22),(-1,-1),(3,60,.01)).reshape(-1,2)
d=np.linalg.norm(q2-q,axis=1);print('afinado',d.round(1));q=np.where((d<26)[:,None],q2,q)
RA=3.30;FL=1.12;RC=(RA**2+FL**2)/(2*FL)   # casquete: radio del anillo exterior y flecha
alt=lambda r:np.sqrt(max(0,RC**2-r**2))-(RC-FL)
def pts3(ro,ri,ao,ai,t0):
    o=[]
    order='ABCDEFGH'
    for i,k in enumerate(order):
        c=t0+i*np.pi/4;s=[-1,1]
        for r,h in ((ro,ao),(ri,ai)):
            for e in s:
                t=c+e*h;o.append((r*np.cos(t),r*np.sin(t),alt(r)))
    return np.array(o)
def proy(X,v,f,k1):
    R,_=cv2.Rodrigues(np.array(v[:3]));C=X@R.T+np.array(v[3:6]);u=C[:,:2]/C[:,2:];r2=(u**2).sum(1,keepdims=True);return u*(1+k1*r2)*f+np.array([2304,1728])
def res(p):return (proy(pts3(2.877,p[9],p[10],p[11],p[12]),p[:6],p[6]*1000,p[7])-q).ravel()
best=None
for flip in (0,1):
    p0=np.r_[(np.pi if flip else 0.),0,0,0,0,7.0,2.75,0,2.95,1.0,np.pi/8*.86,np.pi/8*.8,np.pi]
    r=least_squares(res,p0,loss='soft_l1',f_scale=6,max_nfev=4000)
    e=np.linalg.norm(res(r.x).reshape(-1,2),axis=1);print(flip,r.cost,'mediana',np.median(e).round(1),'max',e.max().round(1),r.x.round(3))
    if best is None or r.cost<best.cost:best=r
np.save('pose697.npy',best.x);print(np.linalg.norm(res(best.x).reshape(-1,2),axis=1).round(1))
p=best.x
im=cv2.imread('/home/claude/fotos/cup/P1130697.jpg',cv2.IMREAD_COLOR|cv2.IMREAD_IGNORE_ORIENTATION);v=im.copy()
for r,c in ((3.3,(0,0,255)),(2.877,(0,255,255)),(p[9],(255,255,0)),(.0001,(255,0,255))):
    t=np.linspace(0,2*np.pi,400);X=np.c_[r*np.cos(t),r*np.sin(t),np.full(400,alt(r))];cv2.polylines(v,[proy(X,p[:6],p[6]*1000,p[7]).round().astype(np.int32)],True,c,5)
cv2.imwrite('pose.jpg',cv2.resize(v,(1400,1050),interpolation=cv2.INTER_AREA))
