import numpy as np,cv2,sys,pickle
TS=int(sys.argv[1]);d=np.load(f'smp{TS}.npz');m=d['m'];N=d['N3'];P=d['P3'];VS='ABCGHR';n=len(P);k=TS/2048
lin=lambda c:np.clip(c,0,1)**2.2
from geo import Xw,I
Ey=pickle.load(open('eyes.pkl','rb'))
def sh(N): x,y,z=N.T;return np.stack([np.ones_like(x),x,y,z,x*y,y*z,x*z,x*x-y*y,3*z*z-1],1).astype(np.float32)
B=sh(N);C={v:lin(d['c'+v]) for v in VS};Wt={v:d['w'+v].copy() for v in VS}
# pestañas naturales: fuera de la mezcla en la banda superior del párpado salvo en las vistas donde quedan limpias

LID=pickle.load(open('lid.pkl','rb'));lf,cf=pickle.load(open('lm_mesh.pkl','rb'));at=lambda fb,W:(W[fb[0]]*fb[1][...,None]).sum(1);from scipy.spatial import cKDTree
lash=np.zeros(n,np.float32)
for a in('eLu','eRu'):
    q=LID[a];dd=cKDTree(q).query(P,distance_upper_bound=12)[0];lash=np.maximum(lash,np.clip((6.5-dd)/2.5,0,1)*(P[:,2]>q[:,2].min()-2))
from geo import Xw,I
zi=Xw[I['irr']][2];Wt['H']*=np.clip((zi-9-P[:,2])/5,0,1)*.8;Wt['B']*=.35
for v,f in dict(A=.12,B=.12,C=.05,G=.5,H=1,R=.6).items(): Wt[v]*=1-lash*(1-f)
skin=np.array([.845,.655,.525])**2.2   # tono medio de carnación (A, equilibrada con la toca); se comprueba abajo
rng=np.random.default_rng(0);S={};alb=np.tile(skin.astype(np.float32),(n,1))
face=np.zeros(n,bool)
for v in VS: face|=Wt[v]>.15
GN={};CH=dict(A=1.,B=.8,C=1.1,G=.62,H=.6,R=1.)
# tinte de la luz por vista: constante; relieve de luz: armónicos esféricos sobre luminancia
for v in VS:
    j=Wt[v]>.45*np.percentile(Wt[v][Wt[v]>.02],98);x=C[v][j];y=x.mean(1);x=x[(y>np.percentile(y,35))&(y<np.percentile(y,90))];GN[v]=np.median(x,0)/skin;GN[v]/=GN[v].mean()
    c_=C[v]/GN[v];y=c_.mean(1,keepdims=True);sk=skin/skin.mean();ch=c_/np.maximum(y,1e-4);C[v]=(y*sk*np.maximum(ch/sk,.02)**CH[v]).astype(np.float32);print(v,'tinte',GN[v].round(2))
for it in range(5):
    for v in VS:
        w=Wt[v];j=np.nonzero(w>.3*np.percentile(w[w>.02],98))[0];j=rng.choice(j,min(60000,len(j)),False)
        A=B[j]*alb[j].mean(1)[:,None];b=C[v][j].mean(1);ww=np.ones(len(j))
        for _ in range(10):
            sw=np.sqrt(w[j]*ww)[:,None];x=np.linalg.solve((A*sw).T@(A*sw)+np.eye(9)*len(j)*3e-4*np.r_[.01,np.ones(8)],(A*sw).T@(b*sw[:,0]));r=(b-A@x)/np.maximum(A@x,.02);ww=1/(1+(r/.12)**2)*np.where(r>.12,.3,1)
        S[v]=np.array([x]*3)
    est=[];ws=[]
    for v in VS:
        sd=np.stack([B@S[v][c] for c in range(3)],1);fl=.42*np.percentile(sd[Wt[v]>.3*Wt[v].max()],80,0);dk=np.clip((sd/fl)[:,0]-.35,.03,1);sd=np.maximum(sd,fl);est.append(np.clip(C[v]/sd,0,1.4).astype(np.float32));ws.append(Wt[v]*dk)
    E=np.stack(est);w=np.stack(ws)+1e-6
    lu=E.mean(2);med=np.zeros(n,np.float32);o=np.argsort(np.where(w>.02,lu,9),0);cw=np.cumsum(np.take_along_axis(np.where(w>.02,w,0),o,0),0);h=cw[-1]*.45;ix=(cw>=h[None]).argmax(0);med=np.take_along_axis(np.take_along_axis(lu,o,0),ix[None],0)[0]
    q=lu/np.maximum(med,.02)[None];rw=w*np.where(q>1,1/(1+((q-1)/.09)**2),1/(1+((q-1)/.2)**2))
    al=(E*rw[...,None]).sum(0)/rw.sum(0)[:,None];tot=np.stack(ws).sum(0)
    # vínculo con la carnación media (resuelve la ambigüedad luz/color)
    g=np.array([np.median(al[face&(tot>.6)][:,c]) for c in range(3)]);al=al*(skin/g);pr=.12;alb=np.where(tot[:,None]>.03,(al*tot[:,None]+skin*pr)/(tot[:,None]+pr),skin).astype(np.float32)
    print(it,'medianas',(g**(1/2.2)).round(3),'dispersión entre vistas',np.median(np.abs(q-1)[w>.1]).round(3),flush=True)
np.savez('sh.npz',**S)
gain=(skin/g).astype(np.float32)
# mezcla en dos bandas en la imagen UV
def img(a): t=np.zeros((TS,TS)+a.shape[1:],np.float32);t[m]=a;return t
def nb(t,w,s): # desenfoque normalizado
    f=max(1,int(s/3));tt=cv2.resize(t*w[...,None],None,fx=1/f,fy=1/f,interpolation=3);ww=cv2.resize(w,None,fx=1/f,fy=1/f,interpolation=3);tt=cv2.GaussianBlur(tt,(0,0),s/f);ww=cv2.GaussianBlur(ww,(0,0),s/f);r=tt/np.maximum(ww,1e-4)[...,None];return cv2.resize(r,(TS,TS),interpolation=1)
low=np.zeros((TS,TS,3),np.float32);tw=np.zeros((TS,TS),np.float32);hi=np.zeros_like(low);hw=np.zeros_like(tw)
rwI=rw/ (w+1e-9)
base=img(alb);bl=nb(base,img((tot>.03).astype(np.float32)),9*k)
dens=dict(A=1.,B=.4,C=.75,G=.95,H=.8,R=.6)
top=np.max([Wt[v]*dens[v] for v in VS],0)
for i,v in enumerate(VS):
    W=img(((np.clip(Wt[v]*dens[v]/np.maximum(top,1e-3),0,1))**7*np.clip(Wt[v]*4,0,1)*np.clip(rwI[i],.02,1)).astype(np.float32));W=cv2.GaussianBlur(W,(0,0),4*k)*img((Wt[v]>.02).astype(np.float32))
    e=img(est[i]*gain);l=nb(e,img((Wt[v]>.02).astype(np.float32)),9*k);r=np.clip(e/np.maximum(l,.01),.25,1.6);hi+=r*W[...,None];hw+=W
r=np.where(hw[...,None]>1e-3,hi/np.maximum(hw,1e-3)[...,None],1);a=np.clip(hw/.05,0,1)[...,None];r=r*a+(1-a)
out=np.where(m[...,None],bl*r,0)
cov=img(np.clip(tot/.35,0,1).astype(np.float32));cov=cv2.GaussianBlur(cov,(0,0),6*k)*m
np.savez_compressed(f'alb{TS}.npz',a=out.astype(np.float16),cov=cov.astype(np.float16),lash=img(lash).astype(np.float16))
cv2.imwrite('alb.png',(np.clip(out,0,1)**(1/2.2)*255).astype(np.uint8)[...,::-1])
