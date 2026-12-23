# Texturas propias (sin pixeles de fotografias): dibujo de galones, bordados y tejidos segun lo observado en las fotos.
import numpy as np, cv2
T='/home/claude/sjm/tex/'; rng=np.random.default_rng(7)
class Lz:   # lienzo de alturas repetible en X; unidades: px
    def __init__(s,W,H): s.W,s.H=W,H; s.h=np.zeros((H,W),np.float32)
    def tubo(s,P,w,a=1.,n=7,cord=0):
        P=np.asarray(P,float); L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; w=np.broadcast_to(np.asarray(w,float),len(P)); x0,x1=int(P[:,0].min()-w.max()-3),int(P[:,0].max()+w.max()+4); y0,y1=max(int(P[:,1].min()-w.max()-3),0),min(int(P[:,1].max()+w.max()+4),s.H); 
        if y1<=y0: return
        t=np.zeros((y1-y0,x1-x0),np.float32)
        for k in range(n):
            f=1-k/n; v=a*np.sqrt(1-f*f*.98)
            for i in range(len(P)-1):
                vv=v*(1. if not cord else .72+.28*np.cos(2*np.pi*L[i]/cord)); cv2.line(t,tuple(((P[i]-[x0,y0])*16).astype(int)),tuple(((P[i+1]-[x0,y0])*16).astype(int)),float(vv),max(1,int(round((w[i]+w[i+1])*f))),cv2.LINE_AA,4)
        s._pon(t,x0,y0)
    def _pon(s,t,x0,y0):
        ix=(np.arange(t.shape[1])+x0)%s.W; s.h[y0:y0+t.shape[0]][:,ix]=np.maximum(s.h[y0:y0+t.shape[0]][:,ix],t)
    def bola(s,x,y,r,a=1.,ry=None,ang=0):
        ry=ry or r; R=int(max(r,ry)+2); yy,xx=np.mgrid[-R:R+1,-R:R+1]; c,q=np.cos(ang),np.sin(ang); d=((xx*c+yy*q)/r)**2+((-xx*q+yy*c)/ry)**2; t=(a*np.sqrt(np.clip(1-d,0,1))).astype(np.float32); y0=int(y)-R; a0=max(0,-y0); b0=min(t.shape[0],s.H-y0)
        if b0>a0: s._pon(t[a0:b0],int(x)-R,y0+a0)
    def hoja(s,x,y,L,w,ang,a=1.):
        t=np.linspace(0,1,14); P=np.stack([x+np.cos(ang)*L*t,y+np.sin(ang)*L*t],1); s.tubo(P,w*np.sin(np.pi*np.clip(t*.92+.06,0,1))**.8+.6,a)
def bez(*p,n=40):
    p=np.array(p,float); t=np.linspace(0,1,n)[:,None]
    if len(p)==3: return (1-t)**2*p[0]+2*t*(1-t)*p[1]+t*t*p[2]
    return (1-t)**3*p[0]+3*t*(1-t)**2*p[1]+3*t*t*(1-t)*p[2]+t**3*p[3]
def espiral(x,y,r,t0,v,sg=1,n=60): t=np.linspace(0,1,n); a=t0+sg*2*np.pi*v*t; R=r*(1-t)**.8+r*.10; return np.stack([x+R*np.cos(a),y+R*np.sin(a)],1)
def cadeneta(W,H,n=4):   # Magdalena: galon calado de ovalos apuntados entre nudos con hojas
    l=Lz(W,H); p=W/n; m=H/2
    for y,w in((H*.055,H*.022),(H*.945,H*.022)): 
        x=np.linspace(0,W,W//6); l.tubo(np.stack([x,0*x+y],1),w,.75,cord=w*2.4)
    for i in range(n):
        c=i*p+p/2
        for sg in(-1,1):
            for q,w in((.36,.050),(.25,.026)): l.tubo(bez((c-p*.36,m),(c-p*.20,m+sg*H*q*1.30),(c+p*.20,m+sg*H*q*1.30),(c+p*.36,m)),H*w,1.,cord=H*.055)
            l.tubo(bez((c-p*.30,m+sg*H*.33),(c,m+sg*H*.50),(c+p*.30,m+sg*H*.33)),H*.022,.8)
            for k in range(-3,4): l.bola(c+k*p*.065,m+sg*H*(.375-.012*k*k),H*.026,.95)
        l.bola(c,m,H*.050,1.); [l.hoja(c,m,H*.15,H*.032,a,.9) for a in np.arange(6)*np.pi/3+.52]
        k=i*p
        for sg in(-1,1):
            for d in(-1,1):
                l.tubo(espiral(k+d*p*.085,m+sg*H*.22,H*.095,-sg*np.pi/2,1.1,d*sg),H*.026,1.,cord=H*.05); [l.hoja(k+d*p*.02,m+sg*H*.06,H*(.20+.04*j),H*.026,sg*(np.pi/2-d*(.20+.38*j)),.85) for j in range(3)]
            l.hoja(k,m+sg*H*.05,H*.36,H*.040,sg*np.pi/2,1.)
        l.bola(k,m,H*.075,1.)
    return l.h
def roleos(W,H,n=6):     # Magdalena: cinturon ancho de roleos en C
    l=Lz(W,H); l.h+=.16; p=W/n; m=H/2; x=np.linspace(0,W,W//5)
    for y,w in((.05,.030),(.13,.018),(.95,.030),(.87,.018)): l.tubo(np.stack([x,0*x+H*y],1),H*w,.85,cord=H*.06)
    for i in range(n):
        c=i*p+p/2
        for d in(-1,1):
            l.tubo(espiral(c+d*p*.23,m-H*.13,H*.17,np.pi/2,1.35,-d),H*.036,1.,cord=H*.06); l.tubo(espiral(c+d*p*.23,m+H*.13,H*.17,-np.pi/2,1.35,d),H*.036,1.,cord=H*.06)
            for j in range(4): l.hoja(c+d*p*.06,m,H*.24,H*.036,(0 if d>0 else np.pi)+(j-1.5)*.42,.9)
        l.bola(c,m,H*.085,1.); [l.bola(c,m+s*H*.22,H*.05,.95) for s in(-1,1)]; l.bola(i*p,m,H*.055,.95); [l.hoja(i*p,m,H*.30,H*.035,s*np.pi/2,.9) for s in(-1,1)]
    return l.h
def cinta(W,H,n=14):     # San Juan: cinturon estrecho, rombos y flores de cuentas
    l=Lz(W,H); l.h+=.22; p=W/n; m=H/2; x=np.linspace(0,W,W//5)
    for y in(.07,.93): l.tubo(np.stack([x,0*x+H*y],1),H*.055,.9,cord=H*.12)
    for i in range(n):
        c=i*p+p/2; R=np.array([(c-p*.42,m),(c,m-H*.33),(c+p*.42,m),(c,m+H*.33),(c-p*.42,m)]); P=np.vstack([np.linspace(R[k],R[k+1],16) for k in range(4)]); l.tubo(P,H*.045,.9,cord=H*.09); l.bola(c,m,H*.10,1.); [l.bola(c+np.cos(a)*H*.17,m+np.sin(a)*H*.17,H*.062,.95) for a in np.arange(6)*np.pi/3]; [l.bola(i*p+dx*H*.0,m+s*H*.26,H*.065,.9) for s in(-1,1) for dx in(0,)]
    return l.h
def blonda(W,H,n=9,piq=True):   # galon calado con borde de hojas (vueltas, bocamangas y cuello)
    l=Lz(W,H); p=W/n; x=np.linspace(0,W,W//5)
    for y in(.06,.16): l.tubo(np.stack([x,0*x+H*y],1),H*.034,.9,cord=H*.07)
    for i in range(n):
        c=i*p+p/2
        for d in(-1,1):
            P=bez((c+d*p*.46,H*.20),(c+d*p*.50,H*.62),(c+d*p*.10,H*.80),(c+d*p*.10,H*.42)); l.tubo(P,H*.036,1.,cord=H*.07); l.tubo(espiral(c+d*p*.17,H*.38,H*.12,np.pi/2,1.1,-d),H*.03,.95,cord=H*.06)
            for j in range(4): l.hoja(c+d*p*(.42-.105*j),H*(.52+.085*j),H*.17,H*.032,np.pi/2-d*(.75-.2*j),.9)
        l.hoja(c,H*.55,H*.40,H*.05,np.pi/2,1.); [l.bola(c,H*(.26+.12*k),H*.040,1.) for k in range(3)]; l.bola(i*p,H*.30,H*.05,1.); l.hoja(i*p,H*.30,H*.28,H*.036,np.pi/2,.9)
    return l.h
def encaje(W,H,n=16):    # encaje blanco: malla fina, flores y ondas
    l=Lz(W,H); x=np.linspace(0,W,W//5); l.tubo(np.stack([x,0*x+H*.05],1),H*.035,.8,cord=H*.05); p=W/n
    for i in range(n):
        c=i*p+p/2; a=np.linspace(0,np.pi,30)
        for r,w in((.48,.030),(.36,.018)): l.tubo(np.stack([c-np.cos(a)*p*r,H*.62+np.sin(a)*H*.66*r],1),H*w,.8)
        for r in range(9): l.bola(c-np.cos(np.pi*(r+.5)/9)*p*.48,H*.62+np.sin(np.pi*(r+.5)/9)*H*.34,H*.026,.8)
        l.bola(c,H*.56,H*.05,.9); [l.hoja(c,H*.56,H*.17,H*.036,q,.8) for q in np.arange(8)*np.pi/4]
        for k in range(5):
            for d in(-1,1): l.tubo([(c+d*p*.5,H*(.08+.11*k)),(c-d*p*.5,H*(.19+.11*k))],H*.011,.55,n=3)
    return l.h
def normal(h,e): 
    h=cv2.GaussianBlur(h,(0,0),.7); gx=cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3,borderType=cv2.BORDER_REPLICATE)/8*e; gy=cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3,borderType=cv2.BORDER_REPLICATE)/8*e; n=np.stack([-gx,gy,np.ones_like(h)],2); n/=np.linalg.norm(n,axis=2)[...,None]; return ((n*.5+.5)*255).astype(np.uint8)
def guarda(nm,col=None,n=None,orm=None,al=None):
    if col is not None: c=np.clip(col,0,255).astype(np.uint8)[...,::-1]; c=np.dstack([c,np.clip(al*255,0,255).astype(np.uint8)]) if al is not None else c; cv2.imwrite(T+nm+'_col.png',c)
    if n is not None: cv2.imwrite(T+nm+'_nrm.png',n[...,::-1])
    if orm is not None: cv2.imwrite(T+nm+'_orm.png',np.clip(orm*255,0,255).astype(np.uint8)[...,::-1])
def rampa(h,c0,c1,c2): h=h[...,None]; return np.where(h<.5,np.array(c0)+(np.array(c1)-np.array(c0,float))*h*2,np.array(c1)+(np.array(c2)-np.array(c1,float))*(h-.5)*2)
def pechera(W,H):   # contorno y relieve medidos sobre el bordado real (umbral + claroscuro -> altura); sin color de la foto
    f=cv2.imread('/home/claude/ref/sanjuan.jpg'); x0,y0,x1,y1=490,725,850,1310; c=cv2.resize(f[y0:y1,x0:x1],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC); L=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype(np.float32); l,a,b=L[...,0],L[...,1]-128,L[...,2]-128; h,w=l.shape; z=np.zeros((h,w),np.uint8)
    pol=np.array([(18,130),(70,108),(142,160),(300,243),(540,286),(600,268),(705,235),(800,170),(870,105),(905,28),(1070,35),(1075,75),(1040,200),(990,380),(870,480),(800,500),(830,730),(860,820),(925,950),(930,1070),(900,1180),(830,1210),(800,1400),(700,1580),(660,1680),(625,1725),(590,1680),(480,1500),(400,1330),(380,1210),(320,1130),(295,1000),(330,850),(370,790),(355,650),(370,530),(270,520),(230,440),(90,440),(60,330),(18,250)]); cv2.fillPoly(z,[pol],1)
    lm=cv2.GaussianBlur(l,(0,0),1.); m=(lm>88)&(z>0)&(a<22); m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); n,lb,s,_=cv2.connectedComponentsWithStats(m); m=np.isin(lb,[i for i in range(1,n) if s[i,4]>400]).astype(np.uint8); n,lb,s,_=cv2.connectedComponentsWithStats(1-m); [m.__setitem__(lb==i,1) for i in range(1,n) if s[i,4]<130]
    mf=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.); e=lm-cv2.GaussianBlur(l,(0,0),14); hh=np.clip(.58+e/95,.12,1); ed=np.clip(cv2.distanceTransform(m,2,3)/7,0,1); hh=hh*(.45+.55*np.sqrt(ed)); hh=np.where(mf>.5,hh,0).astype(np.float32); return cv2.resize(hh,(W,H),interpolation=cv2.INTER_AREA),cv2.resize(mf,(W,H),interpolation=cv2.INTER_AREA)
E_=4096; PM=7300.   # px por metro
FILAS={}
def oro():
    A=np.zeros((E_,E_),np.float32); al=np.zeros((E_,E_),np.float32); bl=np.zeros((E_,E_),np.float32); y=8
    for nm,fn,h,w in(('cadeneta',cadeneta,.090,0),('roleos',roleos,.075,0),('cinta',cinta,.040,0),('blonda',blonda,.058,0),('blondaest',lambda W,H:blonda(W,H,15),.032,0),('encaje',encaje,.042,1)):
        H=int(h*PM); g=fn(E_,H); A[y:y+H]=g; al[y:y+H]=(g>.12); bl[y:y+H]=w; FILAS[nm]=(1-(y+H)/E_,1-y/E_,h); y+=H+16
    H=E_-y-8; W=int(H*585/360); W=min(W,E_); H=int(W*360/585); g,m=pechera(int(H),int(W)); g=np.rot90(g); m=np.rot90(m); A[y:y+g.shape[0],:g.shape[1]]=g; al[y:y+g.shape[0],:g.shape[1]]=(m>.5); FILAS['pechera']=(0,g.shape[1]/E_,1-(y+g.shape[0])/E_,1-y/E_)   # girada 90 a izquierdas
    g=A; ao=np.clip(.35+g*.9,0,1); col=rampa(np.clip(g,0,1),(92,72,44),(190,164,116),(238,222,186)); col=np.where(bl[...,None]>0,rampa(np.clip(g,0,1),(170,160,142),(226,220,206),(244,240,230)),col); d=(al<.5).astype(np.uint8); col=np.where(d[...,None]>0,np.where(bl[...,None]>0,np.array((214,206,190.)),np.array((160,134,90.))),col)
    al=cv2.GaussianBlur(al,(0,0),.8); guarda('oro',col,normal(g,15.),np.stack([ao,.46-.16*g+.42*bl,1-bl],2),al); import json; json.dump(FILAS,open(T+'filas.json','w')); return A
def tejido(n,fx,fy,a): y,x=np.mgrid[0:n,0:n]*2*np.pi/n; return (np.sin(x*fx)*np.sin(y*fy)*a).astype(np.float32)
def nube(n,s,seed): r=np.random.default_rng(seed).normal(0,1,(n,n)).astype(np.float32); r=np.tile(r,(3,3)); r=cv2.GaussianBlur(r[n//2:-n//2,n//2:-n//2],(0,0),s) if s<20 else cv2.resize(cv2.GaussianBlur(cv2.resize(r,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),s/4),(3*n,3*n)); k=(r.shape[0]-n)//2; r=r[k:k+n,k:k+n]; return r/r.std()
def tercio(nm,c,n=1024):   # terciopelo: pelo corto con aguas
    v=nube(n,46,1)*.055+nube(n,14,2)*.035+nube(n,1.1,3)*.05; st=cv2.GaussianBlur(np.random.default_rng(4).normal(0,1,(n,n)).astype(np.float32),(0,0),sigmaX=.8,sigmaY=5); st/=st.std(); k=(1+v+st*.03)[...,None]; guarda(nm,np.array(c)*k,normal(nube(n,1.0,3)*.06+st*.05,2.),np.stack([np.ones((n,n)),np.clip(.80+v*.6,0,1),np.zeros((n,n))],2))
def raso():    # manto rojo de San Juan: raso con motivos sueltos y orla ancha. X repetible (0,72 m); Y=0 bajo, 1,44 m
    W,H=2048,4096; s=W/.72; l=Lz(W,H); y=lambda m:H-m*s
    x=np.linspace(0,W,W//5)
    for m,w in((.006,7),(.016,4),(.062,4),(.072,7)): l.tubo(np.stack([x,0*x+y(m)],1),w,.9,cord=16)
    n=16; p=W/n
    for i in range(n):
        c=i*p+p/2; m=y(.039); q=.0195*s; R=np.array([(c-p*.48,m),(c,m-q),(c+p*.48,m),(c,m+q),(c-p*.48,m)]); P=np.vstack([np.linspace(R[k],R[k+1],14) for k in range(4)]); l.tubo(P,5,.95,cord=13); l.bola(c,m,13,1.); [l.bola(c+np.cos(a)*24,m+np.sin(a)*24,8,.9) for a in np.arange(6)*np.pi/3]; [l.bola(i*p,m+t*q*.72,9,.9) for t in(-1,1)]
    n=6; p=W/n
    for i in range(n):
        c=i*p+p/2; b=y(.078); st=bez((c,b),(c-p*.10,b-.05*s),(c+p*.10,b-.11*s),(c,b-.165*s)); l.tubo(st,np.linspace(9,4,len(st)),1.,cord=17)
        for k in range(7):
            t=.12+.115*k; o=st[int(t*39)]
            for d in(-1,1): L=(.050-.0045*k)*s; a=-np.pi/2+d*(1.05-.07*k); P=bez(o,o+np.array([np.cos(a),np.sin(a)])*L*.6,o+np.array([np.cos(a-d*.5),np.sin(a-d*.5)])*L); l.tubo(P,np.linspace(9,3,len(P))*(1-.05*k),.95); l.tubo(espiral(P[-1][0],P[-1][1],11,a,1.,d),4,.9)
        l.hoja(c,b-.160*s,.035*s,15,-np.pi/2,1.); [l.hoja(c,b-.165*s,.026*s,9,-np.pi/2+d*.7,.9) for d in(-1,1)]
        k=i*p; st=bez((k,b),(k+p*.06,b-.04*s),(k,b-.09*s)); l.tubo(st,5,.9,cord=14); [l.hoja(k,b-.09*s,.026*s,10,-np.pi/2+a,.95) for a in(-1.1,-.55,0,.55,1.1)]; [l.hoja(k,b-.03*s,.03*s,9,-np.pi/2+d*.9,.9) for d in(-1,1)]
    r=np.random.default_rng(11); pts=[]
    while len(pts)<210:
        q=np.array([r.uniform(0,W),r.uniform(20,y(.30))]); 
        if all(np.hypot(min(abs(q[0]-u[0]),W-abs(q[0]-u[0])),q[1]-u[1])>.047*s for u in pts): pts.append(q)
        elif r.random()<.0006: break
    for i,(px,py) in enumerate(pts):
        k=i%4; a0=r.uniform(-.5,.5)
        if k==0: [l.hoja(px+np.cos(a)*7,py+np.sin(a)*7,20,3.2,a,.9) for a in np.arange(10)*np.pi/5+a0]; l.bola(px,py,7,1.)      # sol
        elif k==1: [l.hoja(px,py,25,9.5,a,.95) for a in np.arange(4)*np.pi/2+a0+.78]; l.bola(px,py,6,1.)                     # flor de cuatro petalos
        else: l.hoja(px-24,py+6*a0,50,6.5,-.12+a0*.4,.95); l.hoja(px-18,py+9+6*a0,38,4.,-.12+a0*.4,.8)                       # hoja tendida
    g=l.h; k=np.clip(g/.25,0,1)[...,None]; v=(nube(2048,60,5)*.03+nube(2048,3,6)*.012); v=np.tile(v,(2,1))[...,None]; red=np.array((178,14,38.))*(1+v); gold=rampa(np.clip(g,0,1),(120,92,56),(214,190,146),(246,234,206)); c=red*(1-k)+gold*k; e=np.clip(cv2.GaussianBlur(k[...,0],(0,0),5)-k[...,0],0,1)[...,None]; c=c*(1-.35*e)
    guarda('raso_rojo',c,normal(g+np.tile(tejido(2048,512,512,.012),(2,1)),11.),np.stack([1-.4*e[...,0],np.where(k[...,0]>.4,.42,.47+v[...,0]),k[...,0]],2))
def brocado():  # manto de la Magdalena: brocado con cachemires y flores en relieve; 0,36 m repetible
    n=2048; l=Lz(n,n); r=np.random.default_rng(3)
    def pais(x,y,R,a,d=1):
        q=np.linspace(0,1,70); t=q*2*np.pi; rad=R*(1-.0*q); P=np.stack([np.cos(t)*rad*.62*(1-.55*(np.sin(t/2)**8)),-np.sin(t)*rad],1); tip=np.exp(-((t-np.pi*1.5)/.55)**2); P[:,0]+=d*0; P[:,1]=-P[:,1]; P=P+np.stack([d*np.exp(-((t-np.pi/2)/.5)**2)*R*.42,np.exp(-((t-np.pi/2)/.42)**2)*R*.50],1); c,s=np.cos(a),np.sin(a); M=np.array([[c,-s],[s,c]])
        for k,w in((1.,13),(.74,8),(.46,8)): Q=(P*k)@M.T+[x,y]; tileY(Q,w,1. if k==1 else .85)
        for u in np.arange(0,1,1/18): Q=P[int(u*69)]*1.0; ang=np.arctan2(Q[1],Q[0]); z=(Q@M.T)+[x,y]; an=ang+a; tileH(z[0],z[1],R*.20,R*.055,an,.8)
        for k in range(6): u=k/6*2*np.pi; z=np.array([np.cos(u),np.sin(u)])*R*.20@M.T+[x,y]; tileB(z[0],z[1],R*.085,.95)
        tileB(x,y,R*.10,1.)
    def tileY(Q,w,a): [l.tubo(Q+[0,o],w,a,cord=22) for o in(-n,0,n) if (Q[:,1]+o).max()>0 and (Q[:,1]+o).min()<n]
    def tileH(x,y,L,w,an,a): [l.hoja(x,y+o,L,w,an,a) for o in(-n,0,n) if -L<y+o<n+L]
    def tileB(x,y,R,a): [l.bola(x,y+o,R,a) for o in(-n,0,n) if -R<y+o<n+R]
    for i,(x,y,R,a,d) in enumerate([(430,420,250,.35,1),(1450,520,240,-.5,-1),(900,1130,255,2.7,1),(1880,1330,235,.7,-1),(330,1620,240,-2.5,1),(1290,1770,250,.2,-1)]): pais(x,y,R,a,d)
    for x,y,R in[(960,300,90),(1940,220,85),(1450,1120,95),(420,1010,90),(840,1650,85),(1700,1790,80),(20,1240,75),(1130,760,70),(1800,860,75),(700,760,60),(560,1990,70)]:
        [tileH(x+np.cos(a)*R*.25,y+np.sin(a)*R*.25,R,R*.26,a,.9) for a in np.arange(6)*np.pi/3+x]; tileB(x,y,R*.26,1.)
        for d in(-1,1): Q=bez((x,y),(x+d*R*1.4,y+R*.9),(x+d*R*2.1,y+R*2.0)); tileY(Q,6,.8); [tileH(Q[k][0],Q[k][1],R*.55,R*.14,np.pi/2+d*(.9 if j else -1.4),.8) for j,k in enumerate((14,22,30,36))]
    for it in range(900):   # relleno de roleos menudos: el brocado real no deja fondo liso
        x,y=r.uniform(0,n),r.uniform(0,n); R=r.uniform(26,62); yy=(np.arange(int(y-R*1.25),int(y+R*1.25)))%n; xx=(np.arange(int(x-R*1.25),int(x+R*1.25)))%n
        if l.h[np.ix_(yy,xx)].max()>.05: continue
        d=1 if r.random()<.5 else -1; a=r.uniform(0,6.28); Q=espiral(x,y,R,a,1.25,d); tileY(Q,R*.085,.8); [tileH(Q[k][0],Q[k][1],R*.42,R*.10,np.arctan2(Q[k][1]-y,Q[k][0]-x)+d*.8,.8) for k in(0,7,14,21)]; tileB(x,y,R*.15,.85)
    for it in range(9000):
        x,y=r.uniform(0,n),r.uniform(0,n); L=r.uniform(20,44); yy=(np.arange(int(y-L*.42),int(y+L*.42)))%n; xx=(np.arange(int(x-L*.42),int(x+L*.42)))%n
        if l.h[np.ix_(yy,xx)].max()>.05: continue
        a=np.sin(x*2*np.pi/n*2)*1.6+np.cos(y*2*np.pi/n*2)*1.6+r.normal(0,.5); [tileH(x,y,L*.75,L*.16,a+q,.75) for q in(0,2.3,-2.3)]
    g=l.h; k=np.clip(g/.3,0,1)[...,None]; v=(nube(n,70,8)*.03+nube(n,1.2,9)*.03)[...,None]; ray=(.5+.5*np.sin(np.mgrid[0:n,0:n][0]*2*np.pi/n*340))[...,None]
    c=np.array((208,160,126.))*(1+v)*(.93+.07*ray)*(1-k)+rampa(np.clip(g,0,1),(208,164,130),(230,202,172),(242,222,198))*(1+v)*k; guarda('brocado',c,normal(g*.8+tejido(n,512,512,.03),11.),np.stack([np.clip(.7+g*.4,0,1),.60-.20*k[...,0],.12*k[...,0]],2))
def lienzo():
    n=512; g=tejido(n,64,64,.25)+nube(n,30,2)*.02; guarda('lienzo',np.array((236,233,226.))*(1+nube(n,40,3)*.012+g*.03)[...,None],normal(g,2.),np.stack([np.ones((n,n)),np.full((n,n),.86),np.zeros((n,n))],2))
def jaspe():   # madera jaspeada de las peanas propias: vetas diagonales sobre crema (0,5 m)
    n=1024; y,x=np.mgrid[0:n,0:n].astype(np.float32)/n; w=nube(n,60,21)*.050+nube(n,18,22)*.012; u=(x*1.0+y*.42)+w; b=np.zeros((n,n),np.float32); r=np.random.default_rng(4); col=np.ones((n,n,3),np.float32)*np.array((214,176,122.))
    s=.5+.5*np.sin(2*np.pi*(u*3.0+.35*np.sin(2*np.pi*u*1.0))); col=col*(1-(s**3)[...,None]*.62)+np.array((158,90,40.))*(s**3)[...,None]*.62; s=.5+.5*np.sin(2*np.pi*u*9+2*w*20); col=col*(1-(s**6)[...,None]*.35)+np.array((120,62,28.))*(s**6)[...,None]*.35
    v=np.abs(np.sin(np.pi*(u*4+nube(n,40,24)*.22))); k=np.clip(1-v/.022,0,1)[...,None]*np.clip(nube(n,50,25)[...,None]+.4,0,1); col=col*(1-k*.75)+np.array((70,38,20.))*k*.75; col*=(1+nube(n,2,26)*.012)[...,None]; guarda('jaspe',col); 
if __name__=='__main__':
    oro(); jaspe(); tercio('terciopelo_azul',(20,24,90)); tercio('terciopelo_verde',(7,54,43)); raso(); brocado(); lienzo()
    a=lambda n,w:cv2.resize(cv2.imread(T+n)[...,:3],(w,w*cv2.imread(T+n).shape[0]//cv2.imread(T+n).shape[1]),interpolation=cv2.INTER_AREA)
    o=cv2.imread(T+'oro_col.png',-1); al=o[...,3:]/255.; o=(o[...,:3]*al+40*(1-al)).astype(np.uint8); o=cv2.resize(o,(1200,1200),interpolation=cv2.INTER_AREA); r=a('raso_rojo_col.png',600); cv2.imwrite('/tmp/t.jpg',np.hstack([o,r[:1200],np.vstack([a('brocado_col.png',600),a('terciopelo_azul_col.png',300).repeat(2,1)[:300],a('terciopelo_verde_col.png',300).repeat(2,1)[:300]])])); print(FILAS)
