# policromía: croma por consenso + luminancia solo de lo pintado (cejas, ojos, labios); la sombra de cada foto se descarta
import sys;from bake import *;from photo_util import samp,SHn
TS=int(os.environ.get('TS','2048'))
PT,cov=tobake(X,TS);NT,_=tobake(N,TS);NT/=np.linalg.norm(NT,axis=2,keepdims=True)+1e-9
K=TS/2048;PX=5.6*K   # px por mm aprox.
ys,xs=np.where(cov);P3=PT[ys,xs].astype(float);N3=NT[ys,xs].astype(float)
def img(vals,k=None): 
    s=(TS,TS) if vals.ndim==1 else (TS,TS,vals.shape[1]);o=np.zeros(s,np.float32);o[ys,xs]=vals;return o
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
lip=np.load('lipmask.npy');LIP,_=tobake(lip[:,None],TS);LIP=LIP[...,0]
KE=cKDTree(X[np.concatenate([H[k][j] for k in('i','I') for j in(0,1)])]).query(P3)[0]
KB=np.array([X[LM['eil']],X[LM['eir']]]);
PR={'L6':.7,'L4':.5,'L5':.7,'A':1.3,'C':1.3,'R':1.}
Yd=[];Cc=[];W=[];Wc=[]
for v in PR:
    im=cv2.imread(f'v/{v}.png');h,w=im.shape[:2];c=C[v];R=Rc(c);P=proj(c,X);zc=(X@R.T)[:,2];i,zb,_,_=raster(np.c_[P,-zc+5000],T,w,h)
    q=proj(c,P3);zq=-(P3@R.T)[:,2]+5000;ix=np.clip(q,0,[w-1,h-1]).astype(int);zm=cv2.dilate(zb.astype(np.float32),np.ones((3,3)));vis=np.abs(zm[ix[:,1],ix[:,0]]-zq)<1.2
    cen=-R[2]/c[6];vd=cen-P3;vd/=np.linalg.norm(vd,axis=1,keepdims=True);cs=(N3*vd).sum(1)
    m=mask(v,w,h)
    if v in('L4','L5','L6'):   # flequillo de encaje/pelo de 2009: fuera
        yb={'L6':150,'L4':290,'L5':250}[v];m[:yb]=0
    thr={'C':185}.get(v,165);spec=cv2.dilate((G(im,1.5).min(2)>thr).astype(np.uint8),np.ones((19,19)));m[spec>0]=0
    for k in('i','I','m'):
        a,b=H[k];mm=np.zeros((h,w),np.uint8);cv2.fillPoly(mm,[np.r_[P[a],P[b][::-1]].astype(np.int32)],255);m[mm>0]=0
    for k,r in(('t1',20),('t2',18),('t3',20)):
        if k in obs.P[v]: x,y=obs.P[v][k];cv2.ellipse(m,(int(x),int(y+5)),(r-3,r+8),0,0,360,0,-1)
    if v=='C':   # mechones sueltos sobre la mejilla
        pass
    qq=np.clip(q,0,[w-1.01,h-1.01]);D_=np.clip(cv2.distanceTransform(m,cv2.DIST_L2,5)/12,0,1).astype(np.float32);wt=vis*np.clip((cs-.25)/.5,0,1)**2*samp(D_,qq)*PR[v]
    lin=((im/255.)**2.2).astype(np.float32);I=samp(lin,qq);sk=wt>.3;I=I/np.median(I[sk],0);lg=np.log(I+.02);Y=lg@np.array([.07,.72,.21]);ch=np.c_[lg[:,2]-lg[:,1],lg[:,1]-lg[:,0]]
    # croma: regresión contra la luz para quitar el tinte de las sombras
    sh=np.log(np.maximum(SHn(N3)@z['sh_'+v],.02));shc=np.c_[sh[:,2]-sh[:,1],sh[:,1]-sh[:,0],Y-0*Y,np.ones(len(Y))]
    B_=np.c_[N3,np.clip(Y,-2,.6),np.clip(Y,-2,.6)**2,np.ones(len(Y))];s2=sk&(LIP[ys,xs]<.1)&(KE>8);cf=np.linalg.lstsq(B_[s2],ch[s2],rcond=None)[0];ch=ch-B_@cf
    # luminancia: paso alto (escala de pincelada), robusto
    s=3.2*PX;wi=img((wt>.02)*(1.-.97*np.clip(LIP[ys,xs]*3,0,1)));lo=G(img(Y)*wi,s)/(G(wi,s)+1e-3);hp=Y-lo[ys,xs]
    Yd.append(hp);Cc.append(ch);W.append(wt);Wc.append(wt*np.clip((Y+1.2)/.9,.05,1));print(v,(wt>.1).mean().round(3))
Yd,Cc,W,Wc=map(np.array,(Yd,Cc,W,Wc))
def cons(L,W,s,it=5):
    L=L if L.ndim==3 else L[...,None];m=(L*W[...,None]).sum(0)/(W.sum(0)[:,None]+1e-6)
    for _ in range(it): d_=np.linalg.norm(L-m,axis=2);w2=W/(1+(d_/s)**2);m=(L*w2[...,None]).sum(0)/(w2.sum(0)[:,None]+1e-6)
    return m
hp=cons(Yd,W,.12)[:,0];ch=cons(Cc,Wc,.08);wa=W.sum(0);cw=np.clip(wa/.2,0,1)
np.savez('texraw.npz',hp=hp.astype(np.float32),ch=ch.astype(np.float32),wa=wa.astype(np.float32),Yd=Yd.astype(np.float32),W=W.astype(np.float32))
a=img(hp*cw);cv2.imwrite('t_hp.jpg',np.clip(128+a*160,0,255).astype(np.uint8));b=img(ch*cw[:,None]);cv2.imwrite('t_ch.jpg',np.clip(128+np.dstack([b,0*b[...,:1]])*250,0,255).astype(np.uint8))
h=np.hstack([cv2.resize(cv2.imread(f),(1200,1200)) for f in('t_hp.jpg','t_ch.jpg')]);cv2.imwrite('t.jpg',h)
