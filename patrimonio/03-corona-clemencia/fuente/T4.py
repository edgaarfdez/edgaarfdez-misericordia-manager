from app import *
z=np.load('T2.npz'); n=np.load('T3.npz'); inf=pickle.load(open('T2i.pkl','rb')); o,t,u=inf[0][4:]; I0=Inst(o,t,u,[0,0,1],name='T');I1=Inst(o,-t,u,[0,0,1],name='Tm'); I0.D,I0.q=inf[0][3],inf[0][2]; I1.D,I1.q=inf[1][3],inf[1][2]
P=Patch([I0,I1],-56,56,88,322,.2); P.hb=z['hs']; mask=z['mask']; med=z['med']; goldm=mask&(med[...,2]-med[...,0]>30); E=np.load('E.npy')
C=['6157','6167','6168','6158','6163','6164','6165','6166','6162','6160','6161','6156','6159','6148','6149','6154','6155','6147']
def go(P,g0,name):
    O=P.obs(C,.6,.3); p=PSG(O,P.st); p.E=E; g=g0.copy()
    for it in range(4): p.fitgain(g,goldm); g,c=p.solve(medg(g,3)*.5+g0*.5,mask,lam=.12)
    g=medg(g,3); h=poisson(.65*g+.35*g0,z['hs'],mask,.2,.006,w=np.where(mask,1,.02)); return g,h
g,h=go(P,n['g'],'T'); P2=Patch([I0],-56,56,88,322,.2); P2.hb=z['hs']; g1,h1=go(P2,n['g0'],'T0'); np.savez('T4.npz',g=g,h=h,g0=g1,h0=h1)
cv2.imwrite('view/t5.jpg',np.hstack([med.astype(np.uint8),gg(shade(h,.2)*mask),gg(shade(h1,.2,45)*mask)]))
