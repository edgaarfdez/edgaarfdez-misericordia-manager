# rafaga: sector medido, remates, rayos, estrellas, nardos, rubies, querubin
from B2 import *; from prim import *; import pickle
DEG=23.05; D=np.radians(DEG/2); PARTS={}
def add(n,M,mat): PARTS[n]=(np.asarray(M[0],np.float32),np.asarray(M[1],np.int32),mat); print(n,len(M[1]))
# --- sector
z=np.load('sector.npz'); X,Y,h,phi,back,th=[z[k] for k in('X','Y','h','phi','back','th')]; r=np.hypot(X,Y); st=.2
h=np.where(phi>0,h,h)
# suavizado leve guiado (quita grano < 0.3 mm)
hs=cv2.bilateralFilter(h.astype(np.float32),7,.35,1.6)
cut=(D-np.abs(th))*r/ .4
V,F,n=relief_mesh(X,Y,hs,np.minimum(phi,cut),back,st,R=1.,phid=phi); print('sector bruto',len(F)); add('Sector',simp(V,F,150000),'oro')
# media pieza final (extremos junto al aro): prolongacion mas alla del ultimo querubin; en marco del querubin (x>0 = hacia fuera)
xq=r*np.sin(th+D); yq=r*np.cos(th+D)   # costura izquierda -> x=0
lim=np.minimum((19.5-xq),(204-yq)); lim2=np.minimum(lim,np.where(yq<150,(13.5+ (yq-118)*.12)-xq,99)); ph2=np.minimum(phi,np.clip(lim2/.4,-1,1)); ph2=clean_mask(np.where(th>-D-.01,ph2,-1),st,isl=30); c2=np.minimum(ph2,(th+D)*r/.4)
V,F,n=relief_mesh(X,Y,hs,c2,back,st,R=1.,phid=ph2); V=rotz(V,-DEG/2); add('Extremo',simp(V,F,45000),'oro')   # queda con el eje del querubin vertical
# altura de los rayos
h3=lambda x,y:smp('Q3','h',np.array([x]),np.array([y]))[0]
print('z rayos',[round(float(h3(x,y)),1) for x,y in((0,186),(0,220),(0,255),(5,186),(5,240),(12,190),(13.5,245))])
# --- fleje liso de la rafaga (banda posterior pulida)
a=np.linspace(-D,D,24); ri,ro=153.6,158.6; V=[];F=[]
for zz in(-3.4,-1.9): 
    for rr in(ri,ro): V+=[[rr*np.sin(t),rr*np.cos(t),zz] for t in a]
n=len(a)
for k in range(n-1):
    q=lambda i,j:i*n+j
    for A,B_ in((2,3),(1,0),(3,1),(0,2)): F+=[[q(A,k),q(A,k+1),q(B_,k+1)],[q(A,k),q(B_,k+1),q(B_,k)]]
add('Fleje',(np.array(V),np.array(F)),'oro')
# --- rayos rectos (marco del querubin)
def rayo(p0,p1,w0,w1,hh=1.35):
    p0,p1=np.array(p0,float),np.array(p1,float); L=np.linalg.norm(p1-p0); t=np.array([0,.15,.4,.7,.93,.975,1.]); W=(w0+(w1-w0)*t)/2; W[-2]*=.8; W[-1]*=.35
    pr=np.array([[-1,-.35],[-1,.05],[-.55,.42],[-.16,.62],[0,.9],[.16,.62],[.55,.42],[1,.05],[1,-.35],[0,-.45]]); return tubo(p0+(p1-p0)*t[:,None],W,perfil=pr,curva=False)
zr=lambda y:np.interp(y,[180,200,222,275],[-.2,-2.2,-3.9,-4.2])
R=[]
for s in(-1,1):
    R+=[rayo([s*8.7,181,zr(181)],[s*14.3,257.5,zr(257)],4.5,2.9),rayo([s*4.3,181,zr(181)],[s*6.4,274,zr(274)],4.5,2.9)]
    R+=[rayo([s*2.2,181,-.9],[s*2.75,212,-3.6],1.9,1.),rayo([s*6.6,181,-.9],[s*8.2,212,-3.6],1.9,1.)]
R+=[rayo([0,181,zr(181)],[0,294,-4.2],4.5,2.1)]
add('Rayos',une(R),'oro')
# --- vastago: espiras, nudo con hojas
S=[tubo([[0,292,-4.2],[0,304,-4.2]],.75,8,curva=False)]
for y in(293.6,295.2,296.8,298.4,300.): t=np.linspace(0,2*np.pi,15); S.append(tubo(np.stack([1.05*np.cos(t),0*t+y,1.05*np.sin(t)-4.2],1),.62,6,cap=False,curva=False))
pf=[(.8,301),(1.6,301.6),(1.2,302.4),(2.0,303.6),(2.6,305),(1.9,306.4),(2.3,307),(2.3,307.6),(1.7,308.2),(2.6,310),(3.1,312),(2.1,312.6),(1.0,313.6),(.8,317)]
V,F=torno(pf,20,fr=lambda V,p,a:np.stack([V[...,0]*(1+.16*np.cos(6*a)*((p[:,0,None]>2.2))),V[...,1]+.5*np.cos(6*a)*(p[:,0,None]>2.9),V[...,2]*(1+.16*np.cos(6*a)*((p[:,0,None]>2.2)))],-1)); S.append((V+[0,0,-4.2],F)); add('Vastago',une(S),'oro')
# --- estrella doble de 8 puntas facetadas con corazones picados
def punta(L,w,rb,hz,zt,ang,z0=0):
    # piramide: cresta central
    P=np.array([[0,0,hz],[ -w,rb,z0],[0,L,zt],[w,rb,z0],[0,rb*.75,hz*.98]]); F=[[4,1,2],[4,2,3],[0,1,4],[0,4,3],[0,2,1],[0,3,2]]; return rotz(P,ang),np.array(F)
def corazon():
    # petalo con cheuron picado y faceta piramidal en la punta
    from orf import Lienzo; L=Lienzo(-5.6,5.6,3.5,17.2,.08); L.poli([(0,4.6),(-3.5,11.),(-3.1,13.3),(0,15.6),(3.1,13.3),(3.5,11.)],1.4,bis=.3)
    for s in(-1,1):
        p0=np.array([0,7.4]); p1=np.array([s*2.75,12.4]); d=p1-p0; l=np.linalg.norm(d); d/=l; n_=np.array([-d[1],d[0]]); L.trazo([(*p0,1.3,2.0),(*p1,1.3,2.0)],'plano')
        for t in np.arange(.3,l,.52): p=p0+d*t; L.trazo([(*(p-n_*.6+d*.2),.19,2.5),(*(p+n_*.6-d*.2),.19,2.5)],'caña')
        for o in(-1.05,-.7,.7,1.05): q=n_*o; L.trazo([(*(p0+q),.2,2.5),(*(p1+q),.2,2.5)],'caña')
    X,Y=L.X,L.Y; u=np.clip(np.minimum((15.6-Y-.52*np.abs(X))/2.6,(Y-10.2-1.5*np.abs(X))/2.6),0,1); m=u>0; L.z=np.where(m,1.3+1.9*u,L.z); L.bola((0,15.4),.5,2.4)
    z=cv2.GaussianBlur(L.z,(0,0),.7); ph=np.clip(L.d/.3,-1,1).astype(np.float32); V,F,_=relief_mesh(L.X,L.Y,z,ph,0*z-.7,.08,R=.3); return simp(V,F,3000)
HV,HF=corazon()
def estrella():
    G=[]
    for k in range(8): a=180+45*k; G.append(punta(21.8,3.5,8.2,5.4,2.4,a)); G.append((rotz(HV+[0,0,.5],a+22.5),HF)); G.append(punta(18.6,2.4,9.,-.6,-2.0,a+22.5,-2.6))
    return une(G)
SV,SF=estrella(); back_=(SV*[1,1,-1],SF[:,::-1]); core=esfera((0,0,-1.6),6.,20,10); core=(core[0]*[1,1,.55],core[1]); zc=-3.0
E_=une([(SV+[0,0,.8],SF),(rotz(back_[0],0)+[0,0,-3.4],back_[1]),core])
fl=[]
for k in range(8):
    P_=np.array([[-1.75,2.6,5.0],[1.75,2.6,5.0],[2.0,4.2,5.2],[0,6.5,4.7],[-2.0,4.2,5.2],[0,3.8,6.0]]); F_=np.array([[0,1,5],[1,2,5],[2,3,5],[3,4,5],[4,0,5],[0,3,1],[0,4,3],[1,3,2]]); fl.append((rotz(P_,45*k+22.5),F_))
for k in range(16): a_=2*np.pi*k/16; fl.append(esfera((3.35*np.sin(a_),3.35*np.cos(a_),5.9),.72,8,6))
t=np.linspace(0,2*np.pi,29); fl.append(tubo(np.stack([2.45*np.cos(t),2.45*np.sin(t),0*t+6.5],1),.52,8,cap=False,curva=False)); q_=torno([(0,0),(3.2,0),(3.2,1.3),(0,1.3)],20); fl.append((q_[0][:,[0,2,1]]+[0,0,4.6],q_[1][:,::-1]))
E_=une([E_]+fl); C=np.array([0,336.5,zc]); add('Estrella',(E_[0]+C,E_[1]),'oro')
t=np.linspace(0,np.pi/2,6); V,F=torno(np.stack([2.1*np.cos(t),1.15*np.sin(t)],1),20); V=np.r_[V,[[0,0,0]]]; add('Rubi_estrella',(V[:,[0,2,1]]+C+[0,0,5.95],F[:,::-1]),'rubi')
# --- rubi del nudo con chaton
add('Rubi_nudo',gema((0,142.4,3.6),4.6,3.7,1.7),'rubi'); G=[]
pp=[[-2.7,-2.2],[2.7,-2.2],[2.7,2.2],[-2.7,2.2],[-2.7,-2.2]]; G.append(tubo([[x,142.4+y,3.9] for x,y in pp],.55,6,curva=False)); G.append(caja((0,142.4,1.9),(6.4,5.2,3.6)))
for x in(-1,1):
    for y in(-1,1): G.append(esfera((x*2.5,142.4+y*2.,4.8),.6,8,6))
add('Chaton_nudo',une(G),'oro')
# --- nardos de plata (marco de guirnalda; y radial)
Y0=277; zf=float(smp('F','h',np.array([0.]),np.array([271.]))[0]); N=[]
def flor(p,d,l=4.6,r0=.6,r1=1.75):
    p,d=np.array(p,float),np.array(d,float); d/=np.linalg.norm(d); q=[p+d*l*t for t in(0,.35,.7,1)]; o=[tubo(q,[r0,1.05,1.5,r1],10)]
    u=np.cross(d,[0,0,1.]); u=u/np.linalg.norm(u) if np.linalg.norm(u)>.1 else np.array([1.,0,0]); v=np.cross(d,u); c=q[-1]
    for k in range(6): a=k*np.pi/3; e=u*np.cos(a)+v*np.sin(a); o.append(tubo([c+e*.9,c+e*2.1+d*.45,c+e*3.3+d*.2,c+e*3.9-d*.4],[.95,1.15,.9,.2],6,sq=.35,ref=d))
    return o
B0=np.array([0,Y0+3,zf]); N+=[tubo([B0-[0,4,0],B0+[0,4,0],B0+[-.2,9,.2]],[.95,.8,.65],8)]
N+=[tubo([B0+[0,5,0],B0+[-3.5,8.4,.4],B0+[-7.2,10,.8]],[.62,.62,.68],8)]+flor(B0+[-7.2,10,.8],[-1,.32,.25],5.4)
N+=[tubo([B0+[0,8,0],B0+[-.6,13,.4]],[.6,.7],8,curva=False)]+flor(B0+[-.6,13,.4],[-.18,1,.3],7.6,1.,2.2)
N+=[tubo([B0+[0,6,0],B0+[3.6,10.4,.3],B0+[6.4,15.4,.8]],[.62,.62,.62],8)]+flor(B0+[6.4,15.4,.8],[.45,.9,.5],4.2)
for a,b,c in(((-1.5,3.5),(-5,3.6),(-7.4,1.7)),((-.6,6.6),(-5.6,7.4),(-9,6.7)),((-.6,10),(-3.6,15.4),(-6.6,16.8)),((.8,3),(2.6,7),(6.2,8.8)),((1.8,7.6),(5.6,9.4),(9.2,11.4))): N.append(tubo([B0+[*a,0],B0+[*b,.7],B0+[*c,.9]],[.6,1.05,.25],8,sq=.55))
add('Nardos',une(N),'plata'); pf=[(1.2,-5),(2.6,-3),(3.2,-1),(2.2,1.6),(3.6,4.),(1.2,4.6),(.9,5)]
V,F=torno(pf,24,fr=lambda V,p,a:np.stack([V[...,0]*(1+.14*np.cos(5*a)),V[...,1]+.8*np.cos(5*a)*(p[:,0,None]>3.3),V[...,2]*(1+.14*np.cos(5*a))*.8],-1)); add('Caliz_nardos',(V+[0,275.5,zf-.6],F),'oro')
pickle.dump(PARTS,open('parts/aur.pkl','wb'))
