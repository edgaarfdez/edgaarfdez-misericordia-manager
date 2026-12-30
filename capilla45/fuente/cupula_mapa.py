import numpy as np,cv2,json
from scipy.optimize import least_squares
exec(open('pose.py').read().split('best=None')[0].split("q=np.array")[0].split("# afina")[0])
RA=3.30;FL=1.12;RC=(RA**2+FL**2)/(2*FL);alt=lambda r:np.sqrt(np.maximum(0,RC**2-r**2))-(RC-FL)
def proy(X,v,f,k1):
    R,_=cv2.Rodrigues(np.array(v[:3]));C=X@R.T+np.array(v[3:6]);u=C[:,:2]/C[:,2:];r2=(u**2).sum(1,keepdims=True);return u*(1+k1*r2)*f+np.array([2304,1728])
p=np.load('pose697.npy');N=3072;RM=3.22;t0=p[12]   # t0: eje del lienzo del altar
# mapa: x derecha = Epístola?, se orienta con el altar hacia arriba (−v). Se mira desde abajo.
yy,xx=np.mgrid[0:N,0:N].astype(np.float32);mx=(xx+.5-N/2)/(N/2)*RM;my=(yy+.5-N/2)/(N/2)*RM
# dirección del altar en el plano del modelo = ángulo t0; "arriba" del mapa = altar
r=np.hypot(mx,my);th=np.arctan2(mx,-my)         # 0 = altar, crece hacia la derecha del mapa
SG=1  # sentido, visto desde abajo como en la foto
ang=t0+SG*th
X=np.c_[(r*np.cos(ang)).ravel(),(r*np.sin(ang)).ravel(),alt(r).ravel()]
im=lambda n:cv2.imread(f'/home/claude/fotos/cup/P1130{n}.jpg',cv2.IMREAD_COLOR|cv2.IMREAD_IGNORE_ORIENTATION)
def lleva(I,par,sub=1):
    q=proy(X,par[:6],par[6]*1000,par[7]).astype(np.float32).reshape(N,N,2)
    o=cv2.remap(I,q[...,0],q[...,1],cv2.INTER_AREA if 0 else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
    ok=(q[...,0]>4)&(q[...,0]<I.shape[1]-4)&(q[...,1]>4)&(q[...,1]<I.shape[0]-4)
    return o,ok
if __name__=='__main__':
    B,ok=lleva(im(697),p);cv2.imwrite('m697.png',B);np.save('ok697.npy',ok)
    sift=cv2.SIFT_create(12000,contrastThreshold=.015);cl=cv2.createCLAHE(4,(16,16));G=lambda I:cl.apply(cv2.cvtColor(I,cv2.COLOR_BGR2GRAY))
    kb,db=sift.detectAndCompute(G(B),(ok&(r<RM)).astype(np.uint8)*255)
    PAR={'697':p[:8].tolist()}
    for n in ('698','699','700','701','702','704','705','706','688','707'):
        I=im(n);s=.5;k,d=sift.detectAndCompute(G(cv2.resize(I,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)),None)
        m=[a for a,b in cv2.BFMatcher().knnMatch(d,db,k=2) if a.distance<.78*b.distance]
        a=np.array([k[q.queryIdx].pt for q in m])/s;b=np.array([kb[q.trainIdx].pt for q in m])
        if len(m)<20:print(n,'sin coincidencias',len(m));continue
        H,msk=cv2.findHomography(b,a,cv2.RANSAC,40);w=msk.ravel()>0
        if w.sum()<20:print(n,'pocas',w.sum());continue
        a,b=a[w],b[w];mmx=(b[:,0]+.5-N/2)/(N/2)*RM;mmy=(b[:,1]+.5-N/2)/(N/2)*RM;rr=np.hypot(mmx,mmy);aa=t0+SG*np.arctan2(mmx,-mmy);Y=np.c_[rr*np.cos(aa),rr*np.sin(aa),alt(rr)]
        mejor=None
        for f0 in (2.8,6,10,16):
            ok2,rv,tv,_=cv2.solvePnPRansac(Y,a,np.array([[f0*1000,0,2304],[0,f0*1000,1728],[0,0,1.]]),None,reprojectionError=30,iterationsCount=2000)
            if not ok2:continue
            fn=lambda v:(proy(Y,v[:6],v[6]*1000,v[7])-a).ravel()
            R=least_squares(fn,np.r_[rv.ravel(),tv.ravel(),f0,0],loss='soft_l1',f_scale=4,x_scale=[.1,.1,.1,.5,.5,1,1,.1])
            if mejor is None or R.cost<mejor.cost:mejor=R
        e=np.linalg.norm(fn(mejor.x).reshape(-1,2),axis=1);print(n,'puntos',len(a),'mediana px foto',np.median(e).round(1),'p90',np.percentile(e,90).round(1),mejor.x.round(2),flush=True)
        PAR[n]=mejor.x.tolist();o,_=lleva(I,mejor.x);cv2.imwrite(f'm{n}.png',o)
    json.dump(PAR,open('par.json','w'))
