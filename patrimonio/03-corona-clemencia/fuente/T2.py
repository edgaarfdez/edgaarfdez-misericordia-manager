from relief import *
import pickle
a=np.radians(1.1); u=np.array([np.sin(a),np.cos(a),0]); t=np.array([np.cos(a),-np.sin(a),0]); o=np.array([2.4,-93,0.])-1.35*t
I0=Inst(o,t,u,[0,0,1],name='T'); I1=Inst(o,-t,u,[0,0,1],name='Tm'); P=Patch([I0,I1],-56,56,88,322,.2)
z=np.load('T1.npz'); hs=z['hs']; k=int(round((58-56-1.35)/.2)); hs=hs[:,k:k+P.W]; hs=np.pad(hs,((0,0),(0,P.W-hs.shape[1])),mode='edge')
def clean(h,cf=None):
    m=cv2.medianBlur(h.astype(np.float32),5); L=m.copy()
    big=cv2.medianBlur(((m+20)*4).clip(0,255).astype(np.uint8),41).astype(np.float32)/4-20
    return cv2.GaussianBlur(np.where(np.abs(m-big)>5,big,m),(0,0),1.5)
P.hb=clean(hs); FV=['6163','6164','6165','6166']; NV=['6167','6168']
ft=lambda o:feat(o,2.,4.6)
print(P.disp(lambda i:NV,it=2,bs=140,r=9,ft=ft,mirror=False,minc=.4)); 
allv=[n for n in NAMES if n not in('6176','6169')]
h,cf=P.mvs(allv,np.arange(-2.4,2.41,.2),npair=60,win=9,inside=.4,minc=.5,ang=(5,34),trim=0,P=(.04,.35)); P.tilt(h,cf>.45,rng=1.2); hs=clean(h); P.hb=hs; P.disp(lambda i:NV,it=1,bs=90,r=5,ft=ft,minc=.4)
im=P.rect(I0,NV); med=(im+P.rect(I1,NV))/2; mask=cv2.morphologyEx((med.max(2)>52).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))>0; goldm=mask&(med[...,2]-med[...,0]>30)
E=np.load('E.npy'); C=[n for n in NAMES if n not in('6176','6169','6170','6145','6151','6152')]
p=psrun(P,C,mask,goldm,hs,E=E,iters=1,reg=1,inside=.3)
for k in range(3): print('mov',predref(P,p,mask,NV+['6158','6163','6165'])); p=psrun(P,C,mask,goldm,hs,E=E,iters=1,reg=2,inside=.3)
ha=poisson(p.g,hs,mask,.2,.006,w=np.where(mask,1,.02))
# asimetrico (Virgen, querubines): solo I0
P2=Patch([I0],-56,56,88,322,.2); P2.hb=hs; p2=psrun(P2,C,mask,goldm,hs,E=E,iters=1,reg=2,inside=.3); hb=poisson(p2.g,hs,mask,.2,.006,w=np.where(mask,1,.02))
np.savez('T2.npz',g=p.g,h=ha,g1=p2.g,h1=hb,hs=hs,med=med,im=im,mask=mask,cf=cf); pickle.dump([(i.name,i.p,i.q,i.D,o,t,u) for i in P.I],open('T2i.pkl','wb'))
cv2.imwrite('view/t3.jpg',np.hstack([med.astype(np.uint8),gg(shade(ha,.2)*mask),gg(shade(hb,.2)*mask)]))
