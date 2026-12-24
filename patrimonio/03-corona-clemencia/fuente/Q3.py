from relief import *
from mod1 import angs
import pickle
c0=np.array([2.4,-93.]); insts=[]; inf=pickle.load(open('Q1i.pkl','rb'))
for k,a0 in enumerate(angs):
    a=np.radians(a0); u=np.array([np.sin(a),np.cos(a),0]); t=np.array([np.cos(a),-np.sin(a),0]); i=Inst(np.r_[c0,0],t,u,[0,0,1],name=f'Q{k}'); insts.append(i)
P=Patch(insts,-30,30,172,262,.2); A=['6163','6164','6165','6166','6162']; fv=lambda i:A
for r,bs in((22,400),(12,300),(8,200)): print('disp',P.disp(fv,it=1,bs=min(bs,P.H,P.W),r=r,minc=.3))
C=[n for n in NAMES if n not in('6176','6169','6170')]
h,cf=P.mvs(C,np.arange(-9,9,.4)); P.tilt(h,cf>.4); hs=cv2.GaussianBlur(cv2.medianBlur(h.astype(np.float32),5),(0,0),2.); P.hb=hs; print(P.disp(fv,it=2,bs=110,r=7,minc=.4))
h,cf=P.mvs(C,np.arange(-3,3.1,.2),win=7,P=(.04,.35)); P.tilt(h,cf>.4,rng=1.4); hs=cv2.GaussianBlur(cv2.medianBlur(h.astype(np.float32),5),(0,0),1.8); P.hb=hs; P.disp(fv,it=2,bs=80,r=5,minc=.5)
I=np.array([P.rect(i,A) for i in insts]); med=np.median(I,0); mask=med.max(2)>50
E0=np.load('E.npy'); CC=A+['6148','6149','6160','6161','6156','6159','6154','6155','6158','6167','6168','6147']
p=psrun(P,CC,mask,mask,hs,E=E0,iters=1,reg=1)
for k in range(2): print('mov',predref(P,p,mask,A+['6158','6167'])); p=psrun(P,CC,mask,mask,hs,E=E0,iters=1,reg=2)
I=np.array([P.rect(i,A) for i in insts]); med=np.median(I,0); mx=np.percentile(I,70,axis=0)
ha=poisson(p.g,hs,mask,.2,.004,w=np.where(mask,1,.02)); np.savez('Q3.npz',g=p.g,h=ha,med=med,mx=mx,mask=mask,hs=hs)
cv2.imwrite('view/q3.png',np.hstack([med.astype(np.uint8),mx.astype(np.uint8),vis(ha,-6,8),gg(shade(ha,.2)*mask),I[1].astype(np.uint8)]))
