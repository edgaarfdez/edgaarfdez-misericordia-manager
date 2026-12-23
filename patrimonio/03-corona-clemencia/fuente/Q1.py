from relief import *
from mod1 import angs
import pickle
c0=np.array([2.4,-93.]); insts=[]
for k,a0 in enumerate(angs):
    a=np.radians(a0); u=np.array([np.sin(a),np.cos(a),0]); t=np.array([np.cos(a),-np.sin(a),0]); insts.append(Inst(np.r_[c0,0],t,u,[0,0,1],name=f'Q{k}'))
P=Patch(insts,-27,27,118,196,.2); A=['6163','6164','6165','6166','6162']; fv=lambda i:A
sf=lambda o:np.clip(cv2.GaussianBlur((o[...,2].astype(np.float32)-o[...,0].astype(np.float32)),(0,0),2),0,60)  # oro frente a plata
P.hb[:]=3.; 
for r in(30,14,8): print('disp',P.disp(fv,it=1,bs=260,r=r,ft=sf,minc=.3))
C=[n for n in NAMES if n not in('6176','6169','6170')]
h,cf=P.mvs(C,np.arange(-9,13,.4)); m=cf>.4; P.tilt(h,m); hs=cv2.GaussianBlur(cv2.medianBlur(np.where(m,h,np.nan).astype(np.float32) if 0 else h.astype(np.float32),5),(0,0),2.5); P.hb=hs
print('disp',P.disp(fv,it=2,bs=130,r=8,ft=sf,minc=.3))
h,cf=P.mvs(C,np.arange(-3,3.1,.2),win=7,P=(.04,.35)); P.tilt(h,cf>.4,rng=1.4); hs=cv2.GaussianBlur(cv2.medianBlur(h.astype(np.float32),5),(0,0),2.); P.hb=hs; P.disp(fv,it=1,bs=90,r=5,ft=sf,minc=.4)
I=np.array([P.rect(i,A) for i in insts]); med=np.median(I,0); mask=med.max(2)>50
E0=np.load('E.npy'); CC=['6163','6164','6165','6166','6162','6148','6149','6160','6161','6156','6159','6154','6155','6158','6167','6168','6157','6147']
p=psrun(P,CC,mask,mask,hs,E=E0,iters=1,reg=1)
for k in range(3): print('mov',predref(P,p,mask,A+['6158','6167'])); p=psrun(P,CC,mask,mask,hs,E=E0,iters=1,reg=2)
I=np.array([P.rect(i,A) for i in insts]); med=np.median(I,0)
ha=poisson(p.g,hs,mask,.2,.004,w=np.where(mask,1,.02)); np.savez('Q1.npz',g=p.g,c=p.c,h=ha,med=med,mask=mask,hs=hs,cf=cf); pickle.dump([(i.name,i.p,i.q,i.D) for i in insts],open('Q1i.pkl','wb'))
r=np.hstack([med.astype(np.uint8),I[2].astype(np.uint8),vis(ha,-4,16),gg(shade(ha,.2)*mask),gg(shade(ha,.2,90,40)*mask)]); cv2.imwrite('view/q1.png',r)
