import numpy as np,pickle
from medir import *
from tri import C,S,off,tri
from scipy.spatial.transform import Rotation as Ro
Q={'mm':((557,1034),(579.5,1040),(498,1052)),'mo':((557,995),(592,1001),(504,1018)),'mp':((530,1010),(546,1012),(477,1024)),'sp':((976,1057),(1018.6,1054),(843,1094)),'sd':((962.6,1028.5),(1003.5,1026),(832.5,1067)),'si':((979,1018.6),(1020,1016.5),(846,1063))}
X={k:(tri(dict(zip(('18','20','36'),v)))[0]-off)/S for k,v in Q.items()}
U={'mm':(485,1177),'mo':(487.5,1092),'mp':(429,1113),'sp':(1239,1374),'sd':(1199.6,1312),'si':(1238,1298)}
f44=44/36*2352
def r(p):
    q=[]
    for k,u in U.items():
        v=R(*p[:3])@(B@(X[k]-p[3:])); q+=list((f44*v[:2]/max(v[2],.05)+c-np.array(u))/4)
        if k in('mo','sd'): q.append((v[2]*S-{'mo':3.68,'sd':4.23}[k])/.25)
    return q
best=min((least_squares(r,np.r_[-.4,b,0,x,-y,z],loss='soft_l1') for b in(-.3,-.6,.3) for x in(-1.5,0,-3) for y in(2.5,4) for z in(-.5,0,.4)),key=lambda o:o.cost)
p=best.x; print('cam44',p.round(3),'coste',best.cost,np.array(r(p)).round(1)); np.save('/tmp/c44.npy',p)
Rc=R(*p[:3])@B; T=np.array([[1,0,0],[0,0,-1],[0,1,0.]])
W={}
for who,k in(('mag','b'),('sj','c')):
    D=pickle.load(open(f'fit_{who}.pkl','rb')); Rh=Ro.from_rotvec(D['c'][k][:3]).as_matrix(); Rw=Rc.T@T@Rh; W[who]=Rw
    print(who,'cabeza en trono: frente',(Rw@[0,-1,0]).round(3),'arriba',(Rw@[0,0,1]).round(3),'zxy',Ro.from_matrix(Rw).as_euler('ZXY',degrees=True).round(1))
# relacion busto-cabeza en la foto a
from scipy.optimize import least_squares as ls
L={'mag':{'notch':(290,812),'aL':(0,718),'aR':(592,728),'st':(290,935)},'sj':{'notch':(975,838),'aL':(628,778),'aR':(1179,692),'st':(975,985)}}
BT={}
for who in L:
    D=pickle.load(open(f'fit_{who}.pkl','rb')); P0,F,e,ca=D['P0'],D['F'],D['eyes'],D['c']['a']; b=np.unique(F); piv=np.array([0,P0[809,1]+.05,P0[809,2]])
    top=b[(np.abs(np.abs(P0[b,0])-(.14 if who=='mag' else .15))<.012)]; 
    aR=top[(P0[top,0]>0)]; aR=aR[np.argmax(P0[aR,2])]; aL=top[P0[top,0]<0]; aL=aL[np.argmax(P0[aL,2])]
    pts={'notch':P0[1522],'st':P0[1522]+[0,-.025,-.055],'aL':P0[aL],'aR':P0[aR]}
    def cam(X): Y=Ro.from_rotvec(ca[:3]).apply(X-e); z=1+ca[6]*Y[:,1]; return np.stack([ca[4]+ca[3]*Y[:,0]/z,ca[5]-ca[3]*Y[:,2]/z],1)
    def g(q): 
        Xx=np.array([Ro.from_rotvec(q[:3]).apply(pts[k]-piv)+piv+q[3:6] for k in pts]); u=cam(Xx); 
        er=[(u[i]-np.array(L[who][k]))/(12 if k in('notch','st') else 30) for i,k in enumerate(pts)]
        er[2]=er[2]*[.4,1]; er[3]=er[3]*[.4,1]
        return np.r_[np.ravel(er),q[:3]/.35,q[3:6]/.008]
    o=ls(g,np.zeros(6)); BT[who]=(o.x,piv); print(who,'busto respecto cabeza (grados)',np.degrees(o.x[:3]).round(1),'dt',o.x[3:].round(3),'res',(cam(np.array([Ro.from_rotvec(o.x[:3]).apply(pts[k]-piv)+piv+o.x[3:6] for k in pts]))-np.array([L[who][k] for k in pts])).round(0).tolist())
    Rb=W[who]@Ro.from_rotvec(o.x[:3]).as_matrix(); print('   busto en trono: frente',(Rb@[0,-1,0]).round(3),'arriba',(Rb@[0,0,1]).round(3),'zxy',Ro.from_matrix(Rb).as_euler('ZXY',degrees=True).round(1))
pickle.dump(dict(W=W,BT=BT),open('orient.pkl','wb'))
