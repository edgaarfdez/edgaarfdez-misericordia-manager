from B2 import *; from prim import *; from orf import *; import pickle
from PIL import Image,ImageDraw
P={}; st=.2
def add(n,M,mat): P[n]=(np.asarray(M[0],np.float32),np.asarray(M[1],np.int32),mat); print(n,len(M[1]))
z=np.load('T2.npz'); t=np.load('T4.npz'); med=z['med']; h=t['h']; H,W=h.shape; X,Y=np.meshgrid(-56+np.arange(W)*st,322-np.arange(H)*st); X=X.astype(np.float32);Y=Y.astype(np.float32); r=np.hypot(X,Y); th=np.arctan2(X,Y); DT=np.radians(16.9)
L=lum(med); L=(L+L[:,::-1])/2; h=(h+h[:,::-1])/2; sat=(med[...,2]-med[...,0]).astype(np.float32); sat=(sat+sat[:,::-1])/2
# costura con el modulo del querubin
s=np.where(th>=0,1,-1.); xq=r*np.sin(th-s*DT); yq=r*np.cos(th-s*DT); ax=np.abs(xq)
q=S['Q1']; hh,ww=q['h'].shape; xs=q['x0']+np.arange(ww)*st-q['ax']; ys=q['y1']-np.arange(hh)*st; XX,YY=np.meshgrid(xs,ys); cher=((XX/16.5)**2+((YY-161)/16.5)**2<1); hx=np.where(cher,np.nan,q['h']); hf=fillm(hx); q['h']=np.where(cher,np.minimum(hf,.8),hf); q['L']=np.where(cher,np.where((np.abs(XX)<13.5)&(YY>151.5),120,20),q['L']); q['L']=np.where((np.abs(XX)<3.4)&(np.abs(YY-142.6)<3),120,q['L'])
sm=lambda a,b,v:np.clip((v-a)/(b-a),0,1)
hQ=smp('Q1','h',xq,yq); lQ=smp('Q1','L',xq,yq); h3=cv2.GaussianBlur(smp('Q3','h',xq,yq).astype(np.float32),(0,0),1.); l3=smp('Q3','L',xq,yq)
w1=sm(19,12,ax)*sm(196,190,yq)*sm(121,125,yq); w1=w1*np.where(Y<124,np.clip((np.abs(X)-36)/2,0,1),1); w3=sm(22,17,ax)*sm(188,195,yq)*sm(246,240,yq); wT=np.clip(1-w1-w3,0,1); tt=w1+w3+wT
hc=(h*wT+hQ*w1+h3*w3)/tt; phi=((L-58)/30*wT+(lQ-46)/30*w1+(l3-46)/30*w3)/tt
ray=(yq>184)&(ax<11.2+(yq-183)*.062); phi=np.where(ray,-1,phi); phi=np.where((yq>246)&(ax<24)&(Y<250),-1,phi)
# excluir piezas con modelo propio
def pol(pts):
    M=Image.new('L',(W*2,H*2),0); ImageDraw.Draw(M).polygon([(x*2,y*2) for x,y in pts],fill=255); a=np.asarray(M.resize((W,H)))>127; return a|a[:,::-1]
def rect(a,b,c,d): return (np.arange(W)[None]>=a)&(np.arange(W)[None]<b)&(np.arange(H)[:,None]>=c)&(np.arange(H)[:,None]<d)
cx=W/2
ex=rect(258,303,0,300)|rect(205,356,283,372)            # cruz y peana
orb=((X/19.6)**2+((Y-199)/18.2)**2<1); ex|=orb
burst=((X/23.5)**2+((Y-134)/33.5)**2<1); ex|=burst
ex|=pol([(0,0),(150,0),(158,150),(133,205),(112,250),(84,258),(66,275),(52,318),(20,325),(0,300)])&(Y>258)   # rayos menores
ex|=(Y<93.5)|(Y>316.4)
phi=np.where(ex,-1,phi)
from rem import remate
RL=remate(); zr=cv2.GaussianBlur(RL.z,(0,0),1.1); f_=lambda A:map_coordinates(A.astype(np.float32),[(RL.y1-Y)/RL.st,(np.abs(X)-RL.x0)/RL.st],order=1,mode='constant',cval=-9)
sd=f_(np.where(RL.d>-8,RL.d,-9)); sz=np.maximum(f_(zr),0); wt=np.clip((np.where(yq<200,ax-13,ax-19))/4,0,1)*(Y>93.5); wt=np.where(Y<124,1.*(Y>93.5),wt)
low=cv2.GaussianBlur(cv2.medianBlur(hc.astype(np.float32),5),(0,0),14); low=np.clip(low,-4,6); on=np.clip(sd/.25,0,1)*wt
hc=np.where(wt>0,hc*(1-wt)+wt*(low+.45*np.clip(hc-low,-2.2,1.4)),hc); hc=hc*(1-on)+on*np.maximum(low-1.6+sz*1.05,hc-.4*sz.clip(0,2))
phi=np.maximum(np.where(ex,-1,phi),np.where((wt>.3)&(~rect(205,356,283,372))&(~orb)&(~rect(258,303,0,300)),np.clip(sd/.35,-1,1),-1)); ex=ex&~(phi>0)
phi=cv2.GaussianBlur(np.clip(phi,-1,1).astype(np.float32),(0,0),1.1); phi=np.where(ex,np.minimum(phi,-.05),phi); phi=np.where((np.abs(th)<DT+.03)|((Y<124)&(np.abs(X)<37.5)),phi,-1); phi=clean_mask(np.where(ex,np.minimum(liso(phi,st),-.05),liso(phi,st)),st,hole=4,isl=18)
gem=rect(236,325,428,506); hc=np.where(gem,np.percentile(hc[430:500,205:232],40),hc); phi=np.where(gem,1,phi)
hc=cv2.bilateralFilter(hc.astype(np.float32),9,.45,1.8); hc=np.clip(hc,-7,11); back=back_of(fillm(np.where(phi>0,hc,np.nan).astype(np.float32)),st); cut=np.where(Y<124,np.where(np.abs(X)<37.5,1,(DT-np.abs(th))*r/.4),(DT-np.abs(th))*r/.4)
np.savez('Tm.npz',hc=hc,phi=phi)
cv2.imwrite('view/tm.png',np.hstack([gg(shade(hc,st)*(np.minimum(phi,cut)>0)),med.astype(np.uint8)]))
V,F,n=relief_mesh(X,Y,hc,np.minimum(phi,cut),back,st,R=1.,phid=phi); add('Calado_remate',simp(V,F,190000),'oro')
zg=float(np.median(hc[430:500,220:232])); print('z gema',zg,'z cruz',np.median(z['hs'][100:270,270:290]))
# --- amatista
G=[]; w,hg=17.2,13.8; yg=228.7; add('Amatista',gema((0,yg,zg+.6),w,hg,4.2,mesa=.66,esq=.16),'amatista')
for s in(-1,1):
    for k in range(6): G.append(esfera((s*(w/2+1.15),yg-5.6+k*2.24,zg+.9),1.0,10,7))
    G.append(tubo([[s*(w/2+.2),yg-hg/2,zg+1.1],[s*(w/2+.2),yg+hg/2,zg+1.1]],.6,8,curva=False)); G.append(tubo([[-w/2,yg+s*(hg/2+.2),zg+1.1],[w/2,yg+s*(hg/2+.2),zg+1.1]],.6,8,curva=False))
    for x in(-1,1): G.append(tubo([[x*(w/2+.6),yg+s*(hg/2+.6),zg+.4],[x*(w/2-.4),yg+s*(hg/2-.4),zg+3.6]],[.9,.45],8,curva=False))
for k in range(7): G.append(esfera((-7.2+k*2.4,yg+hg/2+1.7,zg+.7),1.15,10,7))
add('Engaste_amatista',une(G),'oro')
# --- orbe de lapislazuli con flejes de plata
C=np.array([0,199.,3.]); R=16.9; t=np.linspace(0,np.pi,40); V,F=torno(np.stack([R*np.sin(t),-R*np.cos(t)],1),64); add('Orbe',(V+C,F),'lapis')
B1=torno([(R-.3,-2.1),(R+.75,-2.1),(R+.9,-1.6),(R+.9,1.6),(R+.75,2.1),(R-.3,2.1)],72); t=np.linspace(0,np.pi,30); pr=np.array([[-1.9,-.3],[-1.9,.55],[1.9,.55],[1.9,-.3]])
M=[(B1[0]+C,B1[1])]
for a in(0,90): e=np.stack([np.sin(t)*np.sin(np.radians(a)),np.cos(t),np.sin(t)*np.cos(np.radians(a))],1); m=t<np.pi/2+.05; q=e[m]*(R+.1); N_=np.cross(np.gradient(q,axis=0),q); 
def meridiano(a):
    t=np.linspace(0,np.pi/2,20); A=np.radians(a); u=np.array([np.sin(A),0,np.cos(A)]); l=np.array([np.cos(A),0,-np.sin(A)]); V=[];F=[]
    for i,q in enumerate(t):
        e=np.sin(q)*u+np.array([0,np.cos(q),0]); V+=[e*(R-.2)-l*1.9,e*(R+.65)-l*1.9,e*(R+.65)+l*1.9,e*(R-.2)+l*1.9]
        if i: k=4*i; F+=[[k-4+j,k+j,k+(j+1)%4] for j in range(4)]+[[k-4+j,k+(j+1)%4,k-4+(j+1)%4] for j in range(4)]
    return np.array(V)+C,np.array(F)
for a in(0,90,180,270): M.append(meridiano(a))
add('Flejes_orbe',une(M),'plata')
# casquetes de hojas del orbe
def casquete(sg,R=17.4,ap=48,n=9):
    G=[]
    for k in range(n):
        a=2*np.pi*k/n; 
        for d,w in((-.16,.55),(0,.75),(.16,.55)):
            q=[]; 
            for f in(4,18,32,ap-6*abs(d)/.16): f_=np.radians(f); A=a+d*(f/ap)*1.35; q.append([R*np.sin(f_)*np.sin(A),sg*R*np.cos(f_),R*np.sin(f_)*np.cos(A)])
            q=np.array(q); q[-1]*=1.05; G.append(tubo(q,[.9,1.3*w/.6,1.45*w/.6,.5],8,sq=.6,ref=None))
        e=np.array([R*np.sin(np.radians(ap-14))*np.sin(a+np.pi/n),sg*R*np.cos(np.radians(ap-14)),R*np.sin(np.radians(ap-14))*np.cos(a+np.pi/n)]); G.append(esfera(e,1.1,8,6))
    V,F=torno([(0,sg*(R-.4)),(4,sg*(R-.9)),(7,sg*(R-2.1)),(7,sg*(R-1.)),(4,sg*(R+.5)),(0,sg*(R+.9))],28); G.append((V,F)); return une(G)
c1=casquete(1); c2=casquete(-1,ap=40); add('Casquetes_orbe',une([(c1[0]+C,c1[1]),(c2[0]+C,c2[1])]),'oro')
# basa del orbe (perfil bajo el casquete inferior)
pf=[(0,185),(4,184.6),(6,183),(3.4,181.6),(3.4,180.6),(13.5,180.4),(15.6,178.6),(14.6,175.8),(10,173.6),(7,171.6),(8.6,169.6),(9.2,165.6),(5,162),(3,160),(0,160)]
V,F=torno(pf,60,fr=lambda V,p,a:np.stack([V[...,0]*(1+.05*np.abs(np.sin(6*a))*((p[:,0,None]>10))),V[...,1],V[...,2]*(1+.05*np.abs(np.sin(6*a))*((p[:,0,None]>10)))*.62],-1)); add('Basa_orbe',(V+[0,0,1.6],F),'oro')
# --- peana y cruz
def tronco(L,z0): # L: (y, semiancho x, semifondo z)
    V=[];F=[]
    for i,(y,a,b) in enumerate(L):
        V+=[[-a,y,-b],[a,y,-b],[a,y,b],[-a,y,b]]
        if i: k=4*i; F+=[[k-4+j,k+(j+1)%4,k+j] for j in range(4)]+[[k-4+j,k-4+(j+1)%4,k+(j+1)%4] for j in range(4)]
    n=len(L)*4; F+=[[0,1,2],[0,2,3],[n-4,n-2,n-3],[n-4,n-1,n-2]]; return np.array(V)+[0,0,z0],np.array(F)
zc=2.6; G=[tronco([(248.2,13.6,5.2),(250.6,13.6,5.2),(250.9,12.6,4.8),(252.,12.,4.6),(252.2,11.,4.2),(254.6,10.6,4.),(254.8,11.6,4.4),(255.6,11.6,4.4),(256.4,9.6,3.8),(259.6,8.4,3.4),(259.8,9.2,3.7),(260.6,9.2,3.7),(261.2,7.6,3.2),(262.6,5.4,2.8),(264.8,5.0,2.7),(265,6.2,3.),(265.8,6.2,3.)],zc)]
for y,a,b,n in((253.4,11.2,4.3,13),(258,9.4,3.8,11)):
    for k in range(n): G.append(esfera((-a+2*a*k/(n-1),y,zc+b),.85,8,6))
CY=341.; hw=3.9; dp=2.3; G.append(caja((0,(265.5+361)/2,zc),(2*hw,361-265.5,2*dp))); G.append(caja((0,CY,zc),(2*26.2,2*hw,2*dp)))
# cantos moldurados
for x in(-1,1): G.append(tubo([[x*(hw-.35),265.5,zc+dp],[x*(hw-.35),CY-hw,zc+dp]],.42,6,curva=False)); G.append(tubo([[x*(hw-.35),CY+hw,zc+dp],[x*(hw-.35),360,zc+dp]],.42,6,curva=False))
for y in(-1,1):
    for x in(-1,1): G.append(tubo([[x*hw,CY+y*(hw-.35),zc+dp],[x*26,CY+y*(hw-.35),zc+dp]],.42,6,curva=False))
gems=[(0,CY+k*6.9) for k in range(-10,3)]+[(s*k*6.9,CY) for s in(-1,1) for k in(1,2,3)]
add('Rubies_cruz',une([gema((x,y,zc+dp-.3),6.,6.,2.5,mesa=.58,esq=.22) for x,y in gems]),'rubi')
for x,y in gems:
    for a in(-1,1):
        for b in(-1,1): G.append(esfera((x+a*2.95,y+b*3.05,zc+dp+.7),.5,7,5))
        G.append(caja((x,y+a*3.4,zc+dp+.15),(5.4,.35,.8)) if abs(x)<1 else caja((x+a*3.4,y,zc+dp+.15),(.35,5.4,.8)))
# remates de los brazos (perfil torneado cuadrifoliado)
pf=[(0,-.5),(3.4,-.5),(4.4,0),(3.6,.8),(4.6,2.4),(5.6,4.6),(4.4,5.6),(4.2,6.4),(5.4,7.2),(6.6,9.),(5.6,10.6),(6.2,11.1),(6.2,11.9),(4.2,12.6),(2.8,14.),(1.5,15.4),(1.2,16.4),(1.9,17.4),(1.5,18.6),(0,19)]
V0,F0=torno(pf,40,fr=lambda V,p,a:np.stack([V[...,0]*(1+.10*np.cos(8*a)*((p[:,0,None]>4.5))),V[...,1],V[...,2]*(1+.10*np.cos(8*a)*((p[:,0,None]>4.5)))*.8],-1)); 
beads=[esfera((6.7*np.sin(a),8.9,5.4*np.cos(a)),.8,7,5) for a in np.linspace(0,2*np.pi,14,endpoint=False)]; hoj=[tubo([[4.2*np.sin(a),.4,3.4*np.cos(a)],[5.9*np.sin(a),2.4,4.7*np.cos(a)],[6.4*np.sin(a),4.9,5.1*np.cos(a)],[5.2*np.sin(a),5.4,4.2*np.cos(a)]],[.7,1.2,.8,.3],7) for a in np.linspace(0,2*np.pi,8,endpoint=False)]; Vr,Fr=une([(V0,F0)]+beads+hoj)
for ang,p in((0,(0,360.4,zc)),(-90,(25.8,CY,zc)),(90,(-25.8,CY,zc))): G.append((rotz(Vr,ang)+p,Fr))
# potencias acorazonadas en los angulos
for a in(45,135,225,315):
    H_=[tubo([[0,5.6,0],[s*1.2,6.6,0],[s*2.7,9.,0],[s*2.1,12.2,0],[s*.7,15.4,0],[s*.7,17.4,0],[s*1.7,18.,0],[s*1.9,17.,0]],.42,6) for s in(-1,1)]+[tubo([[0,5,0],[0,10,.3],[0,16.6,0]],[.95,.8,.3],6)]+[esfera((0,6,.4),1.05,8,6)]; V,F=une(H_); G.append((rotz(V,a-90)+[0,CY,zc],F))
add('Cruz',une(G),'oro')
# --- rayos menores del remate
def rayo(p0,p1,w0,w1): 
    p0,p1=np.array(p0,float),np.array(p1,float); t=np.array([0,.5,.92,1.]); W=np.array([w0,(w0+w1)/2,w1,w1*.25])/2; pr=np.array([[-1,-.35],[-1,.05],[-.5,.45],[0,.95],[.5,.45],[1,.05],[1,-.35],[0,-.45]]); return tubo(p0+(p1-p0)*t[:,None],W,perfil=pr,curva=False)
pc=lambda x,y,z=-1.5:[ -56+x*.2,322-y*.2,z]; R_=[]
for (a,b,w) in(((88,282),(70,8),4.4),((70,290),(39,92),4.2),((106,270),(105,80),4.2),((120,255),(136,120),3.8),((52,322),(26,178),3.8)):
    p,q=pc(*a),pc(*b); R_.append(rayo(p,q,w,1.3)); R_.append(rayo([-p[0],*p[1:]],[-q[0],*q[1:]],w,1.3))
add('Rayos_remate',une(R_),'oro')
# --- sol de rayos de plata tras la Virgen
S_=[]; c0=np.array([0,132.]); n=92
for k in range(n):
    a=2*np.pi*k/n; d=np.array([np.sin(a),np.cos(a)]); 
    if d[1]<-.93: continue
    Rm=1/np.sqrt((d[0]/22.5)**2+(d[1]/31.5)**2); f=(1.,.84,.93,.8)[k%4]; L_=Rm*f
    if k%4==1: t_=np.linspace(0,1,14); n_=np.array([-d[1],d[0]]); q=c0+d*(4+(L_-4)*t_[:,None])+n_*(.75*np.sin(t_*15)*t_)[:,None]; S_.append(tubo(np.c_[q,7.+0*t_],np.linspace(.62,.25,14),6,sq=.7,m=40))
    else: 
        p,q=np.r_[c0+d*4,7.],np.r_[c0+d*L_,7.2]; S_.append(tubo(p+(q-p)*np.array([0,.6,.95,1])[:,None],[.55,.8,.8,.15],6,sq=.7,curva=False))
add('Sol_plata',une(S_),'plata_grab'); 
# --- Virgen de la Clemencia en miniatura (oro)
V_=Lienzo(-12.5,12.5,95,166,.07); X2,Y2=V_.X,V_.Y; K=.051; cx_=lambda px:(px-745)*K; cy_=lambda py:96+(1458-py)*K
ys_=np.array([cy_(v) for v in(1385,1340,1200,1050,900,760,680,620,570,520,490,470)])[::1]; lx=np.array([cx_(v) for v in(610,590,622,560,540,545,560,628,640,645,655,662)]); rx_=np.array([cx_(v) for v in(890,912,932,940,950,952,945,925,890,840,822,815)]); o_=np.argsort(ys_); wl=np.interp(Y2,ys_[o_],lx[o_]); wr=np.interp(Y2,ys_[o_],rx_[o_]); wl=cv2.GaussianBlur(wl.astype(np.float32),(1,81),.1,sigmaY=26); wr=cv2.GaussianBlur(wr.astype(np.float32),(1,81),.1,sigmaY=26); c_=(wl+wr)/2; hw_=(wr-wl)/2; u_=np.abs((X2-c_)/hw_); inb=(u_<1)&(Y2>ys_.min())&(Y2<ys_.max()); Hh=np.interp(Y2,[96,110,135,146,150],[7.,7.2,7.6,6.4,5.4]); body=np.where(inb,Hh*np.sqrt(np.clip(1-u_**2.2,0,1))**.9,0)
Fd=Lienzo(-12.5,12.5,95,166,.07); D_=lambda pts,w,h:Fd.trazo([(cx_(a),cy_(b),w*(.5 if i in(0,len(pts)-1) else 1),h) for i,(a,b) in enumerate(pts)],'caña')
for pts in(((860,760),(780,840),(700,850),(620,800)),((880,800),(800,890),(710,900),(600,840)),((885,840),(810,950),(720,985),(640,930)),((880,870),(820,1010),(740,1090),(650,1080)),((880,900),(840,1060),(760,1190),(660,1230)),((890,940),(860,1100),(800,1230),(700,1310)),((900,960),(880,1140),(840,1260),(770,1330)),((915,980),(905,1150),(880,1290),(840,1340)),((640,1020),(650,1130),(640,1220),(660,1330)),((600,900),(600,1000),(590,1090)),((570,930),(565,1010),(575,1090)),((925,900),(925,1040),(905,1180)),((800,700),(760,780),(690,790),(640,740)),((790,660),(740,720),(690,730),(650,690))): D_(pts,.62,1.5)
D_(((650,560),(640,640),(660,700)),.7,1.2); D_(((830,570),(830,640),(800,690)),.7,1.2); D_(((655,520),(680,490),(740,480),(800,492),(825,530)),.6,1.3)

for pts in(((870,780),(790,865),(705,872),(630,830)),((880,855),(815,980),(735,1035),(655,1010)),((885,920),(850,1080),(780,1210),(690,1270)),((905,970),(890,1150),(860,1280),(820,1335)),((700,1100),(690,1200),(690,1330)),((735,1210),(735,1330)),((620,900),(625,1000),(615,1150),(625,1320)),((690,650),(700,720),(745,745)),((845,600),(850,700),(820,760))): D_(pts,.5,1.1)
fz=cv2.GaussianBlur(Fd.z,(0,0),5.)*1.25+cv2.GaussianBlur(Fd.z,(0,0),2.2)*.25; hood=((X2-cx_(737))/3.5)**2+((Y2-cy_(566))/4.4)**2; fz+=np.where(Y2>cy_(690),1.1*np.exp(-((np.sqrt(hood)-1.05)/.22)**2),0)
z_=np.where(inb,body+fz,0); V_.z=z_; V_.d=np.where(inb,(1-u_)*hw_,-9)
def ov(c,rx,ry,zb,h): e=((X2-c[0])/rx)**2+((Y2-c[1])/ry)**2; m=e<1; V_.z=np.where(m,np.maximum(V_.z,zb+h*np.sqrt(np.clip(1-e,0,1))),V_.z); V_.d=np.maximum(V_.d,np.where(m,(1-np.sqrt(e))*min(rx,ry),-9))
hd=(cx_(737),cy_(566)); ov(hd,2.35,3.0,4.6,3.6); G2=lambda x,y,sx,sy,a:a*np.exp(-((X2-hd[0]-x)/sx)**2-((Y2-hd[1]-y)/sy)**2)
V_.z+=G2(0,-.35,.25,.8,.55)+G2(-.85,.35,.45,.24,-.42)+G2(.85,.35,.45,.24,-.42)+G2(0,-1.35,.5,.14,.28)+G2(0,-2.1,.5,.4,.3)
ch=(cx_(868),cy_(540));  ov((cx_(885),cy_(690)),3.1,5.6,5.2,3.4); ov(ch,1.75,2.0,6.4,2.8); V_.z+=.25*np.exp(-((X2-ch[0])/.2)**2-((Y2-ch[1]+.2)/.5)**2)-.3*np.exp(-((np.abs(X2-ch[0])-.6)/.3)**2-((Y2-ch[1]-.25)/.18)**2)
for a0,a1 in(((850,620),(900,720)),((860,650),(915,760)),((840,680),(890,790)),((905,620),(925,700))): V_.trazo([(cx_(a0[0]),cy_(a0[1]),.55,1.),(cx_((a0[0]+a1[0])/2-12),cy_((a0[1]+a1[1])/2+14),.75,1.3),(cx_(a1[0]),cy_(a1[1]),.4,1.)],'caña',base=7.9)
for (a,b,r_) in((850,640,1.1),(905,640,1.05),(850,735,1.2),(905,770,1.15),(880,840,1.),(835,700,1.)): V_.bola((cx_(a),cy_(b)),r_,9.4)
T2=lambda pts,w,h,b=0:V_.trazo([(cx_(a),cy_(c),w,h) for a,c in pts],'caña',base=b)
T2(((680,640),(610,690),(575,700)),1.2,3.,5.5); V_.bola((cx_(568),cy_(690)),1.2,8.8); T2(((575,650),(580,760),(585,900)),.55,1.8,7.); V_.bola((cx_(585),cy_(905)),.8,8.6); V_.bola((cx_(562),cy_(655)),.85,8.4)
V_.poli([(cx_(640),95.4),(cx_(868),95.4),(cx_(862),99.6),(cx_(648),99.6)],8.2); T2(((640,1400),(868,1400)),.6,8.8); T2(((640,1450),(868,1450)),.7,9.)
# corona de la miniatura
T2(((655,470),(745,482),(822,470)),.75,6.6); T2(((652,430),(745,440),(826,430)),.45,6.8)
for pts in(((655,440),(622,340),(636,262),(700,236),(745,234)),((826,440),(868,340),(860,262),(800,240),(745,238)),((745,440),(742,340),(745,240))): T2(pts,.95,6.2)
V_.poli([(cx_(655),cy_(470)),(cx_(826),cy_(470)),(cx_(832),cy_(425)),(cx_(648),cy_(425))],6.); V_.bola((cx_(742),cy_(400)),1.25,6.8); V_.bola((cx_(680),cy_(412)),.9,6.4); V_.bola((cx_(803),cy_(412)),.9,6.4)
V_.bola((cx_(745),cy_(214)),1.35,6.); T2(((745,190),(745,140)),.45,5.); T2(((722,168),(768,168)),.45,5.); 
zv=cv2.GaussianBlur(V_.z,(0,0),1.1); pv=cv2.GaussianBlur(np.clip(V_.d,-1,1).astype(np.float32),(0,0),1.); VV,FF,n=relief_mesh(X2,Y2,zv,pv,np.minimum(0*zv-1.2,zv-.8),.07,R=.6)
VV,FF=simp(VV,FF,60000); add('Virgen_miniatura',(VV+[0,0,9.2],FF),'oro')
cv2.imwrite('view/vir.png',np.hstack([shade(np.where(V_.d>0,zv,0),.07,ex=.8)*(V_.d>0),shade(np.where(V_.d>0,zv,0),.07,45,45)*(V_.d>0)]))
pickle.dump(P,open('parts/top.pkl','wb'))
