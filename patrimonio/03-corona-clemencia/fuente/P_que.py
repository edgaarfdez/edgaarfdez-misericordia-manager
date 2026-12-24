from orf import *; from prim import *; from mesher import *; from sg import shade; import pickle
st=.07; B=Lienzo(-18,18,-15.5,13,st); X,Y=B.X,B.Y
def pluma(L,p0,p1,p2,w,h,base=0): L.trazo([(p0[0],p0[1],w*.6,h*.8),(p1[0],p1[1],w,h),(p2[0],p2[1],w*.45,h*.8)],'hoja',base=base,flut=3)
for s in(-1,1):
    k=.92 if s>0 else 1.
    # remeras largas
    for i,(tx,ty) in enumerate([(12.4,-3.4),(13.9,-1.2),(14.9,1.2),(15.5,3.6),(15.6,6.1),(14.9,8.7)]): pluma(B,(s*4.5,-2.5+.35*i),(s*(9.6+.1*i),-2.3+.95*i),(s*tx,ty),1.25,1.9+.32*i)
    for i,(tx,ty) in enumerate([(9.8,-4.6),(11.2,-2.8),(12,-.9),(12.4,1.2),(12.2,3.4)]): pluma(B,(s*4.4,-2.4+.2*i),(s*(7.7+.1*i),-2.7+.75*i),(s*tx,ty),1.05,3.4+.25*i)
    for i,(tx,ty) in enumerate([(8.2,-4.2),(9.,-2.6),(9.4,-.9),(9.2,.9)]): pluma(B,(s*4.2,-2.),(s*6.8,-2.2+.8*i),(s*tx,ty),.95,4.6+.2*i)
# gola de plumon: tres hileras de mechones cortos solapados, siguiendo la linea de las alas
rng=np.random.default_rng(7)
def linea(t): # t -1..1 : de ala a ala por debajo de la barbilla
    x=10.8*np.sin(t*1.5); return np.array([x,-9.4*(1-(abs(x)/10.9)**1.25)-.4])
for f,h,w in((1.20,2.9,1.0),(1.02,4.2,1.0),(.84,5.6,.95),(.68,6.6,.8)):
    n=int(13*f)+3
    for t in np.linspace(-1,1,n):
        p=linea(t)*f; d=np.array([np.sin(t*1.15),-np.cos(t*1.15)]); d=d+[.12*rng.normal(),0]; q=np.array([-d[1],d[0]])*rng.uniform(-.5,.5)
        for e in(-.55,.55,0): u=np.array([-d[1],d[0]])*e; pluma(B,p-d*1.5+u*.4,p+q*.5+u*1.3,p+d*1.35+q*.4+u*1.9,.78,h*(1+.06*(e==0)))
# cabeza infantil
rx,ry,cy=4.75,5.6,-1.2; e=((X/rx)**2+((Y-cy)/ry)**2); dome=np.where(e<1,5.+6.6*np.sqrt(np.clip(1-e,0,1)),0)
g=lambda x,y,sx,sy,a:a*np.exp(-((X-x)/sx)**2-((Y-y)/sy)**2)
Fz=np.zeros_like(X); Fz+=g(0,-2.1,.42,1.0,.55)+g(0,-2.95,.62,.48,.95)+g(-.55,-3.05,.32,.28,.35)+g(.55,-3.05,.32,.28,.35)
for s in(-1,1): Fz+=g(s*1.62,-1.75,.85,.58,-1.05)+g(s*1.6,-1.85,.60,.36,.72)+g(s*1.6,-1.44,.80,.13,.34)+g(s*1.6,-2.22,.7,.12,.16)+g(s*1.65,-.62,1.2,.36,.42)+g(s*2.35,-3.35,1.15,1.05,.95)
Fz+=g(0,-4.02,.72,.22,.62)+g(0,-4.55,.58,.24,.66)+g(0,-4.28,.85,.09,-.6)+g(-.95,-4.28,.25,.25,-.35)+g(.95,-4.28,.25,.25,-.35)+g(0,-5.6,.95,.6,.75)+g(0,-5.02,.7,.2,-.3)+g(0,.6,2.6,1.2,.5)
f=np.where(e<1,dome+Fz,0); m=e<1; B.z=np.where(m,np.maximum(f,B.z),B.z); B.d=np.maximum(B.d,np.where(m,(1-np.sqrt(e))*5,-9))
# cabello revuelto: capas de mechones en S desde el remolino
hrx,hry,hcy=5.7,6.3,1.0; eh=((X/hrx)**2+((Y-hcy)/hry)**2)
H=Lienzo(-18,18,-15.5,13,st)
def mechon(H,a,r0,r1,w,h,rizo,c=(0.6,4.4)):
    q=np.radians(a); d=np.array([np.cos(q),np.sin(q)]); n=np.array([-d[1],d[0]]); c=np.array(c); t=np.linspace(0,1,6); s_=rizo*np.sin(t*np.pi*1.25)*(.35+t); P=c+d*(r0+(r1-r0)*t[:,None])+n*s_[:,None]; W=w*np.array([.55,.95,1.1,1.05,.8,.35]); H.trazo(np.c_[P,W,h*np.array([.6,.9,1.05,1.1,1.1,.95])],'hoja',flut=3)
c0=np.array([.5,3.6]); pts=[]
for lay,(rr,w,h,k) in enumerate(((4.7,1.15,1.0,18),(4.0,1.15,1.4,15),(2.9,1.1,1.8,11),(1.5,1.05,2.2,7),(.3,1.,2.5,4))):
    for a in np.linspace(0,360,k,endpoint=False)+rng.uniform(0,20):
        q=np.radians(a+rng.uniform(-7,7)); d=np.array([np.cos(q),np.sin(q)]); p=c0+d*[rr*.98,rr*(.98 if d[1]>0 else .80)]
        if ((p[0]/4.)**2+((p[1]+2.75)/3.)**2<.9): continue
        n=np.array([-d[1],d[0]]); z_=rng.choice([-1,1])*rng.uniform(.35,.8); l=rng.uniform(1.6,2.2); t=np.linspace(-1,1,6); C=p+d*l*t[:,None]*1.05+n*(z_*np.sin(t*2.4))[:,None]; H.trazo(np.c_[C,w*np.array([.6,.95,1.1,1.05,.85,.35]),h*np.array([.7,.9,1.,1.05,1.05,.9])],'hoja',flut=2.6,mode='max')
for s in(-1,1):
    for (x0,y0,x1,y1,x2,y2) in((3.6,2.6,5.3,1.2,4.6,-.6),(4.2,1.,5.8,-.6,4.9,-2.3),(4.4,-.8,5.7,-2.3,4.5,-3.7),(3.9,-2.4,5.,-3.8,3.7,-4.8)): H.trazo([(s*x0,y0,.5,1.),(s*x1,y1,.85,1.5),(s*x2,y2,.4,1.2)],'hoja',flut=2)
fc=((X+.15)/4.15)**2+((Y+2.75)/(np.where(Y>-2.75,3.05,4.2)))**2; hm=(H.d>0)&(fc>1+.10*np.sin(X*3.1)); base=5.2+6.*np.sqrt(np.clip(1-eh,0,1)); under=(eh<1)&(fc>1)&~hm; B.z=np.where(under,np.maximum(np.where(e<1,0,B.z),base-1.2),B.z); B.d=np.where(under,np.maximum(B.d,.5),B.d); B.z=np.where(hm,np.maximum(B.z*(e<1)*0+B.z*(B.z<base),base-1.1+H.z*1.0),B.z); B.d=np.maximum(B.d,H.d)
z=cv2.GaussianBlur(B.z,(0,0),1.6); 
cv2.imwrite('view/quer.png',np.hstack([cv2.resize(shade(np.where(B.d>0,z,0),st,ex=.8)*(B.d>0),None,fx=1.6,fy=1.6),cv2.resize(shade(np.where(B.d>0,z,0),st,45,50)*(B.d>0),None,fx=1.6,fy=1.6)]))
phi=cv2.GaussianBlur(np.clip(B.d,-1,1).astype(np.float32),(0,0),1); V,F,n=relief_mesh(X,Y,z,phi,np.minimum(z*.0-.6,z-.6),st,R=.5); print(len(F)); V,F=simp(V,F,60000)
P={}; c=np.array([0,162.,2.2]); P['Querubin']=((V*[1.08,1.08,1.]+c).astype(np.float32),F,'plata_ox')
# nimbo grabado, inclinado
n=288; a=np.linspace(0,2*np.pi,n,endpoint=False); rs=[0,2.,4.6,5.,6.9,7.3,7.3]; zz=[0,.05,.1,.25,.1,.3,-.5]; G=[]; VV=[]
for q,(R,z0) in enumerate(zip(rs,zz)): VV.append(np.stack([R*np.cos(a),R*np.sin(a),z0+(.09*(np.arange(n)%4<2) if q in(1,2,4) else 0*a)],1))
VV=np.concatenate(VV); FF=[]
for q in range(6): i=np.arange(n); j=(i+1)%n; FF.append(np.c_[q*n+i,(q+1)*n+i,(q+1)*n+j]); FF.append(np.c_[q*n+i,(q+1)*n+j,q*n+j])
FF=np.concatenate(FF); t=np.radians(12); Rm=np.array([[1,0,0],[0,np.cos(t),-np.sin(t)],[0,np.sin(t),np.cos(t)]]); P['Nimbo']=((VV@Rm.T+[0,167.4,5.0]).astype(np.float32),FF,'plata_grab')
pickle.dump(P,open('parts/que.pkl','wb'))
