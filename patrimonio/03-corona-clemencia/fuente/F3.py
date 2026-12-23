from relief import *
import ref2 as Z, pickle
PF=np.load('regF.npy'); z=np.load('F2.npz'); info=pickle.load(open('F2i.pkl','rb')); insts=[]
for k in range(10):
    a=np.radians(Z.angf[k]+PF[k][2]); u=np.array([np.sin(a),np.cos(a),0]); t=np.array([np.cos(a),-np.sin(a),0]); o=np.r_[Z.c0,0]+PF[k][0]*t+PF[k][1]*u
    i=Inst(o,t,u,[0,0,1],name=f'F{k}'); i.D=info[k][3]; i.q=info[k][2]; insts.append(i)
P=Patch(insts,-34,34,106,274,.2); P.hb=z['hs']; mask=z['mask']; med=z['med']; goldm=mask&(med[...,2]-med[...,0]>30)
C=['6163','6164','6165','6166','6162','6148','6149','6160','6161','6156','6159','6154','6155','6158','6167','6168','6157','6147']; FV=['6163','6164','6165','6166','6162','6158','6167']
E0=np.load('E.npy')
p=psrun(P,C,mask,goldm,z['hs'],E=E0,iters=1,reg=1)
for k in range(3):
    h=poisson(p.g,z['hs'],mask,.2,.01,w=np.where(mask,1,.02)); P.hb=np.where(mask,cv2.GaussianBlur(h,(0,0),1.5),z['hs']).astype(np.float32)
    print('mov',predref(P,p,mask,FV)); p=psrun(P,C,mask,goldm,z['hs'],E=None if k==1 else p.E,iters=2,reg=2)
np.save('E.npy',p.E); I=np.array([P.rect(i,FV[:4]) for i in insts]); med=np.median(I,0)
ha=poisson(p.g,z['hs'],mask,.2,.004,w=np.where(mask,1,.02)); np.savez('F3.npz',g=p.g,c=p.c,h=ha,med=med,mask=mask,hs=z['hs'])
pickle.dump([(i.name,i.p,i.q,i.D) for i in insts],open('F3i.pkl','wb'))
cv2.imwrite('view/p3.png',np.hstack([med.astype(np.uint8),gg(shade(ha,.2)*mask),gg(shade(ha,.2,45,40)*mask),I[3].astype(np.uint8)]))
