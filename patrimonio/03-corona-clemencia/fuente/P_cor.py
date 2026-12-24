from can import panel; from orf import *; from prim import *; from mesher import *; import pickle
from PIL import Image,ImageDraw,ImageFont
P={}
def add(n,M,mat): P[n]=(np.asarray(M[0],np.float32),np.asarray(M[1],np.int32),mat); print(n,len(M[1]))
AL=np.arctan(.2416); RM=97.
def cono(V,dr=0): # (X arco,Y,z normal)->3D con cartela en phi=0
    f=V[:,0]/RM; r=88.8+.2416*(V[:,1]+170)+dr; return np.stack([(r+V[:,2]*np.cos(AL))*np.sin(f),V[:,1]-V[:,2]*np.sin(AL),(r+V[:,2]*np.cos(AL))*np.cos(f)],1)
def malla(L,st=.1,back=-.9,R=.55,n=90000,cut=None,s=1.,rep=False):
    z=cv2.GaussianBlur(L.z,(0,0),s); ph=cv2.GaussianBlur(np.clip(L.d/.3,-1,1).astype(np.float32),(0,0),1.); c=ph if cut is None else np.minimum(ph,cut); bk=np.minimum(cv2.GaussianBlur(z,(0,0),4.)*.8-1.3,z-.7) if rep else np.minimum(0*z+back,z-.7); V,F,_=relief_mesh(L.X,L.Y,z,c,bk,st,R=R,phid=ph); return simp(V,F,n)
# --- canasto: medio panel (0..30 grados)
L=panel(); AX=50.8; L.z=L.z*1.12; cut=np.minimum(L.X,AX-L.X)/.2; V,F=malla(L,cut=np.clip(cut,-1,1),n=120000,rep=True); V[:,0]=V[:,0]*np.pi*RM/6/AX; add('Medio_panel',(cono(V),F),'oro')
# --- motivos de plata: nubes, palmetas y venera comunes
def nubes(L,cx=-.5):
    L.poli([(cx+15.5*np.cos(q),-147+7.6*np.sin(q)) for q in np.linspace(0,2*np.pi,40)[:-1]],1.0,bis=1.5)
    for (x,y,r,g) in((-14,-143.6,3.4,1),(-8.6,-143,4.,1),(-2.4,-143.2,4.3,-1),(4,-143,4.2,1),(9.6,-143.2,3.8,-1),(14.4,-144,3.,-1),(-11,-149,3.9,1),(-4.8,-149.4,4.3,-1),(2.6,-149.4,4.5,1),(9.4,-148.8,4.,-1),(-7,-153.4,3.4,1),(-.6,-154.4,3.8,-1),(5.4,-153.4,3.3,1)): L.voluta((x+cx,y),r,g,90 if g>0 else 70,1.25,r*.27,2.6,ojo=.36)
def palmeta(L,x,y,s):
    L.acanto((x,y),[[(x+s*1.5,y+4.6),(x+s*4.6,y+8.6)],[(x+s*3,y+2.6),(x+s*7.2,y+3.6)],[(x+s*3.2,y),(x+s*8,y-.4)],[(x+s*3,y-2.6),(x+s*7,y-4.4)],[(x+s*1.5,y-4.4),(x+s*4.2,y-8.4)]],2.1,1.05); L.bola((x+s*1.,y),1.5,2.6)
def venera(L):
    L.acanto((-.4,-103.6),[[(-4,-99.6),(-6.6,-95.4)],[(-2.8,-98.4),(-3.8,-93.4)],[(-.4,-98),(-.4,-92.8)],[(2,-98.4),(3,-93.4)],[(3.2,-99.6),(5.8,-95.4)]],2.,1.15); L.bola((-.4,-103),1.5,2.5)
new=lambda:Lienzo(-24,24,-162,-90,.08)
# estrella de los mares
A=new(); nubes(A); venera(A); palmeta(A,-13.4,-122.6,-1); palmeta(A,12.4,-122.6,1)
def rayoE(L,c,ang,R,w,h):
    q=np.radians(ang); d=np.array([np.sin(q),np.cos(q)]); n=np.array([-d[1],d[0]]); X=L.X-c[0]; Y=L.Y-c[1]; t=X*d[0]+Y*d[1]; v=np.abs(X*n[0]+Y*n[1]); ww=np.where(t<R*.12,w*t/(R*.12),w*(1-(t-R*.12)/(R*.88))); m=(t>0)&(t<R)&(v<ww); L.z=np.where(m,np.maximum(L.z,1.2+h*(1-v/np.maximum(ww,1e-3))),L.z); L.d=np.maximum(L.d,np.where((t>0)&(t<R),ww-v,-9))
C=(-.4,-124.)
for a in range(0,360,15):
    if a%45: q=np.radians(a); R=13.5 if a%30 else 14.5; A.perlado([(C[0]+3*np.sin(q),C[1]+3*np.cos(q),0,0),(C[0]+R*np.sin(q),C[1]+R*np.cos(q),0,0)],.62,1.7,1.35)
for a in(45,135,225,315): rayoE(A,C,a,13.,1.35,1.9)
for a,R in((0,19.6),(90,17.),(180,16.5),(270,17.)): rayoE(A,C,a,R,1.55,2.9)
V,F=malla(A,.08,n=60000,s=1.); add('Motivo_Estrella',(cono(V,-.6),F),'plata_ox')
# capilla de la Misericordia
B=new(); nubes(B); venera(B); palmeta(B,-14.,-119.6,-1); palmeta(B,13.6,-119.6,1); x0,x1=-11.9,12.3; xc=.2
B.poli([(x0,-140),(x1,-140),(x1,-117),(xc,-112.4),(x0,-117)],2.0)
m=(B.X>x0+.6)&(B.X<x1-.6)&(B.Y>-139)&(B.Y<-113.4)
row=np.floor((B.Y+140)/1.25); jy=np.abs(((B.Y+140)/1.25)%1-.5); jx=np.abs(((B.X+row%2*1.05)/2.1)%1-.5); B.z[m&((jy>.42)|(jx>.45))]-=.30
B.trazo([(x0-1.4,-117.6,.75,3.1),(xc,-111.9,.8,3.3)],'caña'); B.trazo([(xc,-111.9,.8,3.3),(x1+1.4,-117.6,.75,3.1)],'caña'); B.trazo([(x0,-125.6,.45,2.7),(x1,-125.6,.45,2.7)],'caña')
for x in(x0+.1,x1-.1): B.trazo([(x,-117.6,.6,2.9),(x,-140,.6,2.9)],'caña',tick=1.1,tw=.25)
for xd in(-3.95,4.45):
    m=(np.abs(B.X-xd)<1.9)&(B.Y>-140)&(B.Y<-130.4); B.z[m]=1.2; m2=(np.abs(np.abs(B.X-xd)-.95)<.12)|(np.abs((B.Y+140)%3.1)<.16); B.z[m&m2]=.95
    for s in(-1,1): B.trazo([(xd+s*2.15,-130.2,.38,2.7),(xd+s*2.15,-140,.38,2.7)],'caña')
    B.trazo([(xd-2.8,-130,.4,2.9),(xd+2.8,-130,.4,2.9)],'caña'); B.trazo([(xd-3.2,-129.3,.42,3.),(xd-1.8,-127.8,.45,3.1),(xd,-127.3,.45,3.1),(xd+1.8,-127.8,.45,3.1),(xd+3.2,-129.3,.42,3.)],'caña')
m=(np.abs(B.X-.2)<1.4)&(np.abs(B.Y+122)<1.6); B.z[m]=1.1; B.trazo([(-1.3,-120.2,.3,2.7),(1.7,-120.2,.3,2.7)],'caña'); B.trazo([(.2,-120.4,.16,2.),(.2,-123.6,.16,2.)],'caña')
B.poli([(-4.6,-114.6),(5.,-114.6),(5.,-107.6),(.2,-105),(-4.6,-107.6)],2.1); B.trazo([(-5.4,-108,.55,3.),(.2,-104.8,.6,3.1)],'caña'); B.trazo([(.2,-104.8,.6,3.1),(5.8,-108,.55,3.)],'caña'); B.trazo([(.2,-107.6,.4,2.7),(.2,-112.4,.4,2.7)],'caña')
for x in(-2.2,2.6): B.hueco([(x-1.1,-112),(x-1.1,-109.4),(x-.6,-108.6),(x,-108.3),(x+.6,-108.6),(x+1.1,-109.4),(x+1.1,-112)]); B.bola((x,-110.2),.75,2.)
V,F=malla(B,.08,n=60000,R=.35,s=.8); add('Motivo_Capilla',(cono(V,-.6),F),'plata_ox')
# puerta almenada
D=new(); nubes(D); venera(D); palmeta(D,-16.4,-124,-1); palmeta(D,14.8,-124,1); x0,x1=-14.4,13.4
D.poli([(x0,-141),(x1,-141),(x1,-115.4),(x0,-115.4)],2.); m=(D.X>x0+.5)&(D.X<x1-.5)&(D.Y>-140.6)&(D.Y<-116); row=np.floor((D.Y+141)/1.35); jy=np.abs(((D.Y+141)/1.35)%1-.5); jx=np.abs(((D.X+row%2*1.2)/2.4)%1-.5); D.z[m&((jy>.42)|(jx>.45))]-=.3
for x in np.linspace(x0+1.1,x1-1.1,9): D.poli([(x-.95,-115.6),(x+.95,-115.6),(x+.95,-112.8),(x,-111.8),(x-.95,-112.8)],2.3)
for x in(x0,-.4,x1): D.trazo([(x,-115.8,1.,2.8),(x,-110.8,1.,2.8)],'caña'); D.trazo([(x,-110.6,1.2,3.),(x,-107.4,.25,2.)],'hoja')
D.trazo([(x0-.6,-116,.6,3.),(x1+.6,-116,.6,3.)],'caña',tick=1.,tw=.2); D.trazo([(x0-.5,-120.2,.6,2.9),(x1+.5,-120.2,.6,2.9)],'caña'); D.trazo([(x0,-129.8,.5,2.8),(x1,-129.8,.5,2.8)],'caña')
for x in(x0+.3,x1-.3): D.trazo([(x,-116,.8,2.9),(x,-141,.8,2.9)],'caña')
D.poli([(-2.9,-121.6),(2.1,-121.6),(2.1,-126),(-.4,-128.4),(-2.9,-126)],3.1); D.z[(np.abs(D.X+.4)<1.7)&(D.Y<-122.4)&(D.Y>-125.8)]=2.5
ar=[(-4.6,-141)]+[(-.4+4.2*np.cos(a),-136.4+4.4*np.sin(a)) for a in np.linspace(np.pi,0,14)]+[(3.8,-141)]; D.hueco(ar); D.trazo([(-5.4,-141,.7,2.9)]+[(-.4+5.*np.cos(a),-136.4+5.2*np.sin(a),.7,2.9) for a in np.linspace(np.pi,0,9)]+[(4.6,-141,.7,2.9)],'caña',tick=1.2,tw=.2)
V,F=malla(D,.08,n=60000,R=.35,s=.8); add('Motivo_Puerta',(cono(V,-.6),F),'plata_ox')
# placas posteriores: solo silueta (frente no documentado)
E_=new(); nubes(E_); venera(E_); palmeta(E_,-13.4,-122.6,-1); palmeta(E_,12.4,-122.6,1); E_.poli([(-19,-122),(-17,-124.5),(-12,-140),(-14,-140),(-19,-126)],.8); E_.poli([(18,-122),(16,-124.5),(11,-140),(13,-140),(18,-126)],.8); V,F=malla(E_,.08,n=40000); add('Placa_posterior',(cono(V,-.6),F),'plata_ox')
# --- aro
pf=[(83.2,-190.5),(85.6,-190.5),(86.6,-191.4),(86.6,-192.6),(85.2,-193.4),(85.6,-194.4),(87.,-195.),(87.8,-196.3),(87.,-197.6),(86.,-198.),(86.6,-198.7),(86.9,-199.6),(86.2,-200.4),(85.4,-200.9),(85.2,-201.8),(85.7,-202.5),(85.2,-203.1),(85.,-203.4),(85.,-214.),(85.4,-214.4),(86.2,-215.),(86.6,-216.),(86.2,-217.),(85.4,-217.5),(85.2,-219.),(86.,-220.2),(87.4,-220.6),(87.4,-227.8),(88.8,-228.4),(90.6,-229.2),(91.8,-230.2),(92.2,-231.4),(91.6,-232.5),(90.,-233.),(84.,-233.),(82.8,-232),(82.6,-191.5),(83.2,-190.5)]
add('Aro',torno(pf,288),'oro')
# cordon sogueado: tres cabos, giro opuesto a cada lado del lazo (cada 60 grados)
G=[]; Rc=88.0; yc=-224.2
for k in range(6):
    for s in(-1,1):
        a0,a1=np.radians(60*k+s*7.0),np.radians(60*k+s*30.); t=np.linspace(0,1,150); a=a0+(a1-a0)*t
        for j in range(6): f=s*2*np.pi*(j/6+t*2.7); rr=1.55; G.append(tubo(np.stack([(Rc+rr*np.cos(f))*np.sin(a),yc+rr*np.sin(f)*1.5,(Rc+rr*np.cos(f))*np.cos(a)],1),.98,7,m=80,curva=False,cap=True))
    t=np.linspace(-1,1,60); # lazo: trenza de dos cabos
    for j in range(3): f=t*np.pi*2.2+j*2*np.pi/3; a=np.radians(60*k+t*8.2); G.append(tubo(np.stack([(Rc+.5+1.1*np.cos(2*f))*np.sin(a),yc+2.35*np.sin(f),(Rc+.5+1.1*np.cos(2*f))*np.cos(a)],1),1.12,7,m=60,curva=False))
add('Cordon',une(G),'oro')
# inscripcion
FT='/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'; import glob
c=[f for f in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if any(k in f for k in('Cinzel','Trajan','LiberationSerif-Bold.ttf','Caladea-Bold.ttf'))]; FT=sorted(c,key=lambda f:('Cinzel' not in f,'Liberation' not in f))[0] if c else FT; print('fuente',FT)
fnt=ImageFont.truetype(FT,300); s_=.05; Wd=int(236/s_); TX=np.zeros((int(13/s_),Wd),np.uint8); im=Image.fromarray(TX); dr=ImageDraw.Draw(im); X0=-117.
def palabra(w,a,b):
    xs=np.linspace(a,b,len(w))
    for ch,x in zip(w,xs):
        bb=fnt.getbbox(ch); g=Image.new('L',(bb[2]-bb[0]+8,bb[3]-bb[1]+8),0); ImageDraw.Draw(g).text((4-bb[0],4-bb[1]),ch,font=fnt,fill=255); H_=int(8.8/s_); g=g.resize((max(8,int(g.width*H_/g.height*(.92 if ch not in 'IO' else 1.))),H_),Image.LANCZOS); im.paste(255,(int((x-X0)/s_-g.width/2),int((-202.0+204.3)/s_)),g)
for w,a,b in(('VIRGO',-111.4,-82.),('CLEMENS',-59.4,-9.),('ORA',12.2,28.),('PRO',48.4,66.2),('NOBIS',84.4,112.)): palabra(w,a,b)
im.save('view/letras.png'); M=np.asarray(im).astype(np.float32)/255; ph=cv2.GaussianBlur(M,(0,0),2.2)*2-1; Xl,Yl=np.meshgrid(X0+np.arange(Wd)*s_,-202.0-np.arange(M.shape[0])*s_); d=cv2.distanceTransform((ph>0).astype(np.uint8),cv2.DIST_L2,5)*s_; h=np.minimum(.55+d*.9,1.05); parts=[]
for a in range(0,Wd,900): sl=np.s_[:,a:min(a+901,Wd)]; 
V,F,n=relief_mesh(Xl.astype(np.float32),Yl.astype(np.float32),cv2.GaussianBlur(h.astype(np.float32),(0,0),1.),ph,np.full_like(h,-.3),s_,R=.25); V,F=simp(V,F,70000); f=V[:,0]/88.5+np.radians(-.9); r=85.+V[:,2]; add('Inscripcion',(np.stack([r*np.sin(f),V[:,1],r*np.cos(f)],1),F),'oro')
# --- imperial (plano radial: x=radio,y,z=grosor) dos caras simetricas
I=Lienzo(8,132,-80,6,.1); T=I.trazo
T([(20.6,-9,2.6,3.6),(17.4,-14,3.2,4.),(16.4,-21,3.6,4.2),(17.4,-29,4.,4.4),(21.6,-36.4,4.4,4.6),(28.4,-41,4.6,4.8),(36.4,-42.2,4.4,5.),(44.4,-40,4.2,5.2),(52,-35.6,4.6,5.4),(60,-31.4,5.,5.6)],'canal',tick=1.5,tw=.18)
I.voluta((24.4,-12.6),5.,-1,120,1.5,1.7,4.8,ojo=.36); I.acanto((22,-34),[[(20.6,-27),(24.4,-21.6)],[(24,-30),(29.6,-27)],[(28,-35),(34.6,-33.6)]],5.,1.5); I.perlado([(20.4,-22,0,0),(23.,-29.4,0,0),(28.6,-34.6,0,0)],.85,5.4,2.2)
I.voluta((57.6,-24.6),5.4,1,-60,1.6,1.8,6.,ojo=.38); I.acanto((46,-38),[[(56,-40.6),(66,-41.8),(73,-40.4)],[(55,-38.6),(64,-38)]],5.4,1.7)
cl=[(64,-28.6,4.4,5.6),(74,-26.4,6.6,6.6),(86,-26.4,8.2,7.4),(98,-29,9.2,8.),(108,-35,9.6,8.4),(115,-44,8.6,8.6),(117,-54,6.8,8.6),(114,-62.6,5.6,8.4),(106.6,-67.4,4.6,8.2),(98.4,-66.4,4.2,8.2),(93.6,-60.6,3.8,8.4),(95,-54,3.4,8.6),(100.6,-50.8,3.,8.8)]
T([(a,b,c,d*.82) for a,b,c,d in cl],'caña'); T([(a,b,c*.93,d*.60) for a,b,c,d in cl],'plano')
C=I.curve(cl); xy=C[:,:2]; T_=np.gradient(xy,axis=0); T_/=np.linalg.norm(T_,axis=1)[:,None]; N_=np.stack([-T_[:,1],T_[:,0]],1); S_=np.r_[0,np.cumsum(np.hypot(*np.diff(xy,axis=0).T))]; SL=S_[-1]
def en(s,v): i=int(np.clip(np.searchsorted(S_,s),0,len(xy)-1)); return xy[i]+N_[i]*v*C[i,2],C[i,3]
# acantos inclinados sobre el cuerpo (lobulos desde el listel hacia el borde interior)
for g0,gn,Ls in((-2,5,19),(8,5,19),(18,5,20),(28,5,20),(38,5,20),(48,5,20),(57,4,17)):
    for q in range(gn):
        pts=[]; u0=q/(gn-1)
        for k,(ds,v) in enumerate(((0,.74-.18*u0),(.22,.66-.42*u0),(.5,.38-.72*u0),(.78,.0-.90*u0),(1.,-.42-.78*u0))): p,h=en(g0+2.1*q+ds*(Ls-1.8*q),v); pts.append((p[0],p[1],[.7,1.5,1.9,1.9,1.05][k],h*[.76,.98,1.10,1.04,.80][k]))
        T(pts,'hoja',flut=2,tilt=.2 if q%2 else -.2)
for s0 in np.arange(63,86,2.0): a,h=en(s0,.42); b,h2=en(s0+1.6,-.55); T([(a[0],a[1],.7,h*.86),(b[0],b[1],.95,h*.98)],'hoja',flut=1)
for s0 in np.arange(50,88,5.2): p,h=en(s0,.56); m=np.hypot(I.X-p[0],I.Y-p[1])<1.05; I.z[m]=np.minimum(I.z[m],h*.45)
T([tuple(en(s,.86)[0])+(1.,en(s,.86)[1]*.92) for s in np.linspace(1,SL-12,26)],'caña'); T([tuple(en(s,-.9)[0])+(.9,en(s,-.9)[1]*.9) for s in np.linspace(56,SL-6,18)],'caña')
I.voluta((101.8,-57.6),8.2,1,95,1.7,2.4,9.,ojo=.42,h1=10.5)
I.acanto((108,-66),[[(111,-70),(110.6,-74.6),(108.6,-79)],[(108,-70),(106.4,-76)],[(113.6,-70),(113.4,-78)]],7.,1.7)
z=cv2.GaussianBlur(I.z,(0,0),1.2); ph=cv2.GaussianBlur(np.clip(I.d/.3,-1,1).astype(np.float32),(0,0),1.); V,F,n=relief_mesh(I.X,I.Y,z,ph,-z,.1,R=1.6,edge=.5); V,F=simp(V,F,130000)
im_=shade_=None
from sg import shade
cv2.imwrite('view/imp.png',shade(np.where(ph>0,z,0),.1,ex=.7)*(ph>0))
# orientar: plano radial en phi=0 -> x=radio->Z, z->X
add('Imperial',(np.stack([V[:,2],V[:,1],V[:,0]],1),F[:,::-1]),'oro')
rail=[(66.5,-22.2),(76,-18.9),(88,-17.4),(99,-18.8),(109,-23.4),(118,-31.4),(124.4,-42),(126.8,-52),(126.4,-60.6)]
pr=np.array([[-4.4,-.45],[-4.4,.35],[-3.8,.6],[3.8,.6],[4.4,.35],[4.4,-.45]]); 
q=np.array([[0,y-.4,x] for x,y in rail]); V,F=tubo(q,1.,perfil=pr[:,[0,1]],ref=[1,0,0],m=60); 
# perfil: eje A = T x ref ; asegurar anchura en X
V,F=tubo(q,1.,perfil=pr[:,[1,0]],ref=[1,0,0],m=60); 
PE=[(68.7,-18.2,4.8),(74.2,-15.6,5.8),(80.3,-14,6.),(86.6,-13.2,6.2),(94,-13.2,6.8),(102.4,-14,6.8),(110.4,-16.4,7.),(117.8,-21.4,7.2),(124.6,-28.6,7.4),(129.8,-37.2,7.6),(132.4,-47.4,8.3),(132.4,-57.8,8.4)]
rl=np.array(rail); K=[(V,F)]; from scipy.spatial import cKDTree as KD; cr=Lienzo(0,1,0,1,.5).curve([(x,y,1,1) for x,y in rail])[:,:2]; Pq=[]
for x,y,d in PE:
    i=KD(cr).query([x,y])[1]; b=cr[i]; dv=np.array([x,y])-b; dv/=np.linalg.norm(dv); c=b+dv*(d/2+.55); Pq.append(esfera((0,c[1],c[0]),d/2,28,18)); t=np.linspace(0,2*np.pi,19); e1=np.array([1,0,0.]); e2=np.array([0,-dv[0],dv[1]]); cc=np.array([0,b[1]+dv[1]*.75,b[0]+dv[0]*.75]); K.append(tubo(cc+(e1*np.cos(t)[:,None]+e2*np.sin(t)[:,None])*d*.34,.42,6,cap=False,curva=False))
add('Listel_engastes',une(K),'oro'); add('Perlas',une(Pq),'perla')
# --- collarin
pf=[(0,-1.2),(15.2,-1.2),(17.6,-1.8),(18.6,-3.),(18.6,-4.6),(17.8,-5.4),(17.,-5.8),(17.4,-6.6),(17.4,-7.6),(16.,-8.6),(13.4,-9.4),(12.2,-11.),(12.,-13.),(13.4,-14.),(13.4,-15.4),(10.8,-16.4),(8.6,-19.),(7.4,-24.),(8.2,-28.),(9.2,-31),(7.8,-34.),(4.6,-36.6),(3.2,-38.6),(3.6,-40.6),(2.2,-42.4),(0,-43)]
add('Collarin',torno(pf[::-1],96),'oro')
# --- gargantilla de filigrana (pieza sobrepuesta)
G=[]; rng=np.random.default_rng(5)
def cuenta(c,r):
    o=[]; 
    for k in range(5): a=np.pi*k/5; t=np.linspace(0,2*np.pi,17); o.append(tubo(np.stack([r*np.cos(t)*np.cos(a),r*np.sin(t),r*np.cos(t)*np.sin(a)],1)+c,.24,4,cap=False,curva=False))
    for y in(-.55,0,.55): t=np.linspace(0,2*np.pi,17); q=np.sqrt(1-y*y)*r; o.append(tubo(np.stack([q*np.cos(t),0*t+y*r,q*np.sin(t)],1)+c,.24,4,cap=False,curva=False))
    o.append(esfera(c,r*.82,10,7)); return o
def rad(y): return (88.8+.2416*(y+170)) if y>-190 else 86.8
def pun(s,y,ex): f=s/90.; R=rad(y)+ex; return np.array([R*np.sin(f),y,R*np.cos(f)])
path=[(9.4,-177),(17,-180.6),(25,-185.4),(33.6,-190.6),(43,-194.2),(52,-196),(61,-196.6),(70,-196.4),(79,-195.4),(88,-194.2),(97,-193.),(106,-192.4),(115,-192.)]
for s in(-1,1):
    prev=None
    for (x,y) in path:
        p=pun(s*x,y,4.4 if y<-188 else 5.6); G+=cuenta(p,2.45); 
        if prev is not None: 
            for f in(.36,.5,.64): G.append(esfera(prev+(p-prev)*f,.72,6,5))
            G.append(tubo([prev,p],.22,4,curva=False))
        prev=p
add('Gargantilla',une(G),'plata_clara')
J=Lienzo(-15,15,-193,-162,.07)
def filig(cx,cy,rx,ry,rot,n=3):
    q=np.radians(rot); R=np.array([[np.cos(q),-np.sin(q)],[np.sin(q),np.cos(q)]]); t=np.linspace(0,2*np.pi,15); e=np.stack([rx*np.cos(t),ry*np.sin(t)],1)@R.T+[cx,cy]; J.poli(e,.55,bis=.2); J.perlado(np.c_[e,0*t,0*t],.36,1.5,.72)
    for k in range(-n,n+1):
        for s in(-1,1): p=np.array([k*rx*.86/n,s*ry*.42*np.sqrt(max(0,1-(k/n*.86)**2))])@R.T+[cx,cy]; J.voluta(p,min(rx/n*.42,ry*.36),s,90*s,1.3,.17,1.0,ojo=.3)
filig(0,-176,2.5,11.6,0,1); filig(-7.6,-184,3.2,7.4,58,2); filig(7.6,-184,3.2,7.4,-58,2); filig(-6.2,-174.6,2.7,5.2,48,1); filig(6.2,-174.6,2.7,5.2,-48,1); filig(0,-166.4,2.4,2.6,0,1); filig(-3.8,-187,2.1,4.6,18,1); filig(3.8,-187,2.1,4.6,-18,1)
for y in np.arange(-187,-166,2.): J.bola((0,y),.85,2.1)
V,F=malla(J,.07,n=50000,back=-.3,R=.25,s=.7); f=V[:,0]/92; r=np.array([rad(y) for y in V[:,1]])+4.9+V[:,2]; add('Colgante_filigrana',(np.stack([r*np.sin(f),V[:,1],r*np.cos(f)],1),F),'plata_clara')
pickle.dump(P,open('parts/cor.pkl','wb'))
