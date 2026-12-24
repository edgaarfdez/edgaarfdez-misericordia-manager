import sys,cv2;from views import *;from R import interp;from subd import uvq;from scipy.ndimage import distance_transform_edt as edt
TS=int(os.environ.get('TS','2048'))
z=np.load('final.npz');X=z['X'].astype(float);la=z['la'];ey=np.load('eyes.npz');N=normals(X,T)
UV=uvq(uvq(np.load('uvcage.npy')[:,:,:]))*[1,-1]+[0,1];CU=np.concatenate([UV[:,[0,1,2]],UV[:,[0,2,3]]]).reshape(-1,2)   # por esquina de triángulo
TC=T.reshape(-1);tt=np.arange(len(TC)).reshape(-1,3)
def tobake(A,W): 
    i,_,u,v=raster(np.c_[CU[:,0]*W,(1-CU[:,1])*W,np.zeros(len(CU))+1.],tt,W,W);return interp(A[TC],tt,i,u,v),i>=0
if __name__=='__main__':
    PT,cov=tobake(X,TS);NT,_=tobake(N,TS);NT/=np.linalg.norm(NT,axis=2,keepdims=True)+1e-9;LA,_=tobake(la,TS);print('cobertura',cov.mean())
    ys,xs=np.where(cov);P3=PT[ys,xs].astype(float);N3=NT[ys,xs].astype(float);LA=LA[ys,xs]
    from photo_util import samp,SHn
    acc=np.zeros((len(P3),3));wa=np.zeros(len(P3));per={}
    KE=cKDTree(X[np.concatenate([H[k][j] for k in('i','I') for j in(0,1)])]).query(P3)[0]
    PR={'L6':1.6,'L4':1.0,'L5':1.2,'A':1.0,'C':.9,'R':.9}
    for v in PR:
        im=cv2.imread(f'v/{v}.png');h,w=im.shape[:2];c=C[v];R=Rc(c);P=proj(c,X);zc=(X@R.T)[:,2];i,zb,_,_=raster(np.c_[P,-zc+5000],T,w,h)
        q=proj(c,P3);zq=-(P3@R.T)[:,2]+5000;ix=np.clip(q,0,[w-1,h-1]).astype(int);zm=cv2.dilate(zb.astype(np.float32),np.ones((3,3)));vis=np.abs(zm[ix[:,1],ix[:,0]]-zq)<1.6
        cen=-R[2]/c[6];vd=cen-P3;vd/=np.linalg.norm(vd,axis=1,keepdims=True);cs=(N3*vd).sum(1)
        m=mask(v,w,h);spec=cv2.dilate((cv2.GaussianBlur(im,(0,0),1.5).min(2)>(150 if v!='C' else 175)).astype(np.uint8),np.ones((21,21)));m[spec>0]=0
        for k in('i','I','m'):
            a,b=H[k];mm=np.zeros((h,w),np.uint8);cv2.fillPoly(mm,[np.r_[P[a],P[b][::-1]].astype(np.int32)],255);m[mm>0]=0
        for k,r in(('t1',20),('t2',18),('t3',20)):
            if k in obs.P[v]:
                x,y=obs.P[v][k];cv2.ellipse(m,(int(x),int(y+4)),(r-4,r+6),0,0,360,0,-1)
        D_=cv2.distanceTransform(m,cv2.DIST_L2,5);D_=np.clip(D_/14,0,1).astype(np.float32)
        lin=((im/255.)**2.2).astype(np.float32);I=samp(lin,np.clip(q,0,[w-1.01,h-1.01]));sh=np.log1p(np.exp(np.clip(SHn(N3)@z['sh_'+v],-2,9)*40))/40
        l=np.log((I+.006)/(sh+.006));wt=vis*np.clip((cs-.2)/.6,0,1)**2*samp(D_,np.clip(q,0,[w-1.01,h-1.01]))*PR[v]*(q[:,0]>1)*(q[:,1]>1)*(q[:,0]<w-2)*(q[:,1]<h-2)
        # baja frecuencia: la del albedo común
        A_=np.zeros((TS,TS,3),np.float32);W_=np.zeros((TS,TS),np.float32);A_[ys,xs]=(l-LA)*wt[:,None];W_[ys,xs]=wt;s=TS/2048*26
        g=lambda a:cv2.GaussianBlur(a,(0,0),s);lo=g(A_)/(g(W_)[...,None]+1e-4);l=l-lo[ys,xs]*(g(W_)[ys,xs]>.01)[:,None]
        if v in('A','C','R'): wt=wt*np.clip((KE-2)/6,.12,1)
        per[v]=(l,wt);print(v,(wt>.05).mean().round(3))
    L_=np.stack([per[v][0] for v in per]);W=np.stack([per[v][1] for v in per])
    m0=(L_*W[...,None]).sum(0)/(W.sum(0)[:,None]+1e-6)
    for _ in range(3): dv=np.linalg.norm(L_-m0,axis=2);W2_=W/(1+(dv/.18)**2);m0=(L_*W2_[...,None]).sum(0)/(W2_.sum(0)[:,None]+1e-6)
    W2_=W2_**1.6;m0=(L_*W2_[...,None]).sum(0)/(W2_.sum(0)[:,None]+1e-6);wa=W.sum(0)
    np.savez('bake.npz',m0=m0.astype(np.float32),wa=wa.astype(np.float32),LA=LA.astype(np.float32),TS=TS)
    out=np.zeros((TS,TS,3),np.float32);wo=np.zeros((TS,TS),np.float32);out[ys,xs]=m0;wo[ys,xs]=np.clip(wa/.12,0,1)
    base=np.zeros((TS,TS,3),np.float32);base[ys,xs]=LA;K=TS/2048
    # relleno piramidal de lo no visto
    def fillp(o,w):
        lv=[(o*w[...,None],w)]
        while min(lv[-1][1].shape)>4: lv.append((cv2.pyrDown(lv[-1][0]),cv2.pyrDown(lv[-1][1])))
        c=lv[-1][0]/(lv[-1][1][...,None]+1e-6)
        for A,B in lv[-2::-1]:
            c=cv2.resize(c,B.shape[::-1],interpolation=1);t=np.clip(B/.35,0,1)[...,None];c=c*(1-t)+A/(B[...,None]+1e-6)*t
        return c
    fl=fillp(out,wo);out=out*wo[...,None]+fl*(1-wo[...,None])
    np.save('loga.npy',out.astype(np.float32));np.save('cov.npy',cov)
    g=z['gn_C'][0];im=cv2.imread('v/C.png')/255.;print('ganancia C (lin bgr)',np.exp(g))
    b=np.exp(out)*np.array([.36,.47,.68])   # provisional
    cv2.imwrite('tex_prev.jpg',(np.clip(b,0,1)**(1/2.2)*255).astype(np.uint8))
