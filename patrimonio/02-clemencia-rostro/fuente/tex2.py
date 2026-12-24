import numpy as np,cv2,sys,pickle
from scipy.spatial import cKDTree
TS=int(sys.argv[1]);FN='fit4';k=TS/2048;z=np.load(f'alb{TS}.npz');a=z['a'].astype(np.float32);cov=z['cov'].astype(np.float32);s=np.load(f'smp{TS}.npz');m=s['m'];P=s['P3'];ti=s['ti'];d=np.load(FN+'.npz');F=d['F'];LID=pickle.load(open('lid.pkl','rb'));brow=pickle.load(open('brow.pkl','rb'));lf,cf=pickle.load(open('lm_mesh.pkl','rb'));mp=d['mp'];V=d['V']
at=lambda fb:(V[mp[fb[0]]]*fb[1][...,None]).sum(1)
skin=(np.array([.845,.655,.525])**2.2).astype(np.float32)
def img(x): t=np.zeros((TS,TS)+x.shape[1:],np.float32);t[m]=x;return t
def dist(q,c=40): return cKDTree(q).query(P,distance_upper_bound=c,workers=2)[0].clip(0,c)
ss=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
ey=np.minimum(dist(np.r_[LID['eLu'],LID['eLl']]),dist(np.r_[LID['eRu'],LID['eRl']]));bw=dist(np.r_[brow['bL'],brow['bR']])
lip=dist(np.concatenate(list(pickle.load(open('lip4s.pkl','rb')).values())));from geo import Xw,I
nos=dist(Xw[[I['nol'],I['nor']]])
tear=dist(np.r_[Xw[[I['t1'],I['t2'],I['t3']]]])
mdl=np.clip(1-ss(P[:,0],Xw[I['eil']][0]+1,Xw[I['eil']][0]+5),0,1)+ss(P[:,0],Xw[I['eir']][0]-5,Xw[I['eir']][0]-1)
f=np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])[ti];bc=s['bc'];LM=(d['lipm'][f]*bc).sum(1);AO=(d['ao'][f]*bc).sum(1)
latl=np.clip(ss(P[:,0],Xw[I['eol']][0]-9,Xw[I['eol']][0]-1)*(1-ss(P[:,0],Xw[I['eor']][0]+1,Xw[I['eor']][0]+9)),0,1)*.65+.35
prot=np.maximum.reduce([(1-ss(ey,9,16))*np.clip(mdl,0,1)*latl,1-ss(bw,2.2,5.5),np.maximum(LM,1-ss(lip,.8,2.6)),.35*(1-ss(nos,4,8))])
prot=cv2.GaussianBlur(img(prot),(0,0),6*k)
M=m.astype(np.float32);c=np.where(cov[...,None]>0,a,0)
def nb(t,w,sg):
    f=max(1,int(sg/4));q=lambda x:cv2.resize(x,None,fx=1/f,fy=1/f,interpolation=3);tt=cv2.GaussianBlur(q(t*(w[...,None] if t.ndim==3 else w)),(0,0),sg/f);ww=cv2.GaussianBlur(q(w),(0,0),sg/f);r=tt/(np.maximum(ww,1e-4)[...,None] if t.ndim==3 else np.maximum(ww,1e-4));return cv2.resize(r,(TS,TS),interpolation=1)
c=np.maximum(c,.004);Y=c@np.array([.3,.55,.15],np.float32);sY=float(skin@np.array([.3,.55,.15]))
ch=c/Y[...,None];w=np.clip(cov,0,1)*(M>0)
# 1) brillos: compresión por encima de la carnación
hl=ss(Y/sY,1.12,1.6);Y2=np.where(Y>1.05*sY,1.05*sY+.10*sY*np.tanh((Y-1.05*sY)/(.35*sY)),Y);ch=ch*(1-hl[...,None]*.7)+(skin/sY)*hl[...,None]*.7
# 2) sombras y luces residuales de baja frecuencia (fuera de rasgos): se conserva solo parte
wl=w*(1-prot)+1e-4*M;lowY=nb(np.log(Y2),wl,60*k);tgt=np.log(sY*.98)+(lowY-np.log(sY*.98))*.2
corr=(tgt-lowY)*(1-.55*prot);Y3=np.exp(np.log(Y2)+np.clip(corr,-.5,1.0))
midY=nb(np.log(Y3),w*M+1e-5,14*k);tm=np.log(sY*.98)+(midY-np.log(sY*.98))*(.34+.66*prot);Y3=np.exp(np.log(Y3)+(tm-midY))
# 3) croma: sin ruido y con dispersión contenida
wc=w+1e-5*M;chs=nb(ch,wc,7*k);chl=nb(ch,wl,45*k);sk=skin/sY
free=(sk*np.maximum(chl/sk,.05)**.33)*np.clip(chs/np.maximum(chl,.05),.8,1.25)**.5
chf=free*(1-prot[...,None])+chs*np.maximum(chs/sk,.05)**(-.12)*prot[...,None];rr=chf/sk;rr=rr/np.maximum(rr[...,:1],.05);rr[...,1]=np.minimum(rr[...,1],1.0);rr[...,2]=np.maximum(rr[...,2],.80);ez=cv2.GaussianBlur(img((1-ss(ey,9,15)).astype(np.float32)),(0,0),3*k);r1=np.clip(rr[...,1],.86,1.);r2=np.clip(rr[...,2],.62,.88);rr[...,1]=rr[...,1]*(1-ez)+r1*ez;rr[...,2]=rr[...,2]*(1-ez)+r2*ez;chf=sk*rr;chf/= (chf@np.array([.3,.55,.15],np.float32))[...,None]
det=Y3/np.exp(nb(np.log(Y3),w+1e-5*M,2.2*k));Y3=np.where(prot<.4,Y3/np.clip(det,.5,2)**(.45*(1-prot)),Y3)   # atenúa grano fotográfico
o=chf*Y3[...,None]
g=ss(w,.15,.75)[...,None];g=cv2.GaussianBlur(g,(0,0),8*k)[...,None];o=o*g+skin*.98*(1-g)
# sombra propia y proyectada alrededor de la boca: se devuelve a la carnación (el relieve ya la produce)
Lp4=pickle.load(open('lip4s.pkl','rb'));below=np.clip(1-LM*1.4,0,1)*(1-ss(lip,8,13))*ss(lip,.6,2.0)*(P[:,2]<Xw[I['sn']][2]-2)
bm=cv2.GaussianBlur(img(below.astype(np.float32)),(0,0),4*k)*M;Yo=o@np.array([.3,.55,.15],np.float32);tone=np.clip(Yo/(sY*.97),.02,3);lift=np.where(tone<1,tone**.3,tone**.6);o=o*(1-bm[...,None]*.85)+(o/tone[...,None]*lift[...,None]*.5+skin*lift[...,None]*.5)*bm[...,None]*.85
# labios: tono medido en A y C respecto a la carnación contigua; se conserva el detalle fotográfico
upm=(P[:,2]>np.interp(P[:,0],Lp4['lUi'][:,0],(Lp4['lUi'][:,2]+Lp4['lLi'][:,2])/2));lu=cv2.GaussianBlur(img((LM*upm).astype(np.float32)),(0,0),2.2*k);ll=cv2.GaussianBlur(img((LM*(~upm)).astype(np.float32)),(0,0),2.2*k)
Yo=o@np.array([.3,.55,.15],np.float32)
for mk,rt,g_ in((lu,(.80,.47,.52),.55),(ll,(1.0,.66,.72),.62)):
    tg=skin*np.array(rt,np.float32);yt=float(tg@np.array([.3,.55,.15]));det_=np.clip(Yo/np.maximum(nb(Yo,mk+1e-5,10*k),.01),.6,1.5);o=o*(1-mk[...,None]*g_)+tg*det_[...,None]*mk[...,None]*g_
# 4) zonas no fotografiables: canto e interior de párpados, interior de boca
n=len(V);vl=np.zeros(n,np.float32);old=d['old'];ed=d['el'],d['er']
lab=np.zeros(n,np.float32)
for e in ed:
    c0=e.min();Mm=len(e);
    for i in range(1,6):
        r=c0+i*Mm+np.arange(Mm);lab[r]=1
canto=img((lab[f]*bc).sum(1));canto=cv2.GaussianBlur(canto,(0,0),1.2*k)*M
o=o*(1-canto[...,None])+np.array([.50,.27,.21],np.float32)**1.0*np.array([.62,.55,.55],np.float32)*canto[...,None]
ii=img((d['intr'][f]*bc).sum(1));ii=cv2.GaussianBlur(np.clip(ii,0,1),(0,0),1.2*k)*M
o=o*(1-ii[...,None])+np.array([.10,.022,.018],np.float32)*ii[...,None]
# párpado superior: las pestañas reales ensucian las fotos; se pinta la carnación del párpado y la línea oscura documentadas (C, G, H)
du=np.minimum(dist(LID['eLu']),dist(LID['eRu']));dl_=np.minimum(dist(LID['eLl']),dist(LID['eRl']));upz=(du<dl_+.4)
lid=img((np.clip(1-ss(du,4.2,7.),0,1)*upz).astype(np.float32));lid=cv2.GaussianBlur(lid,(0,0),2*k)*M
lc=np.array([.60,.335,.20],np.float32);o=o*(1-lid[...,None]*.88)+lc*lid[...,None]*.88
ln=img(((1-ss(du,.5,2.1))*upz).astype(np.float32));ln=cv2.GaussianBlur(ln,(0,0),1.1*k)*M;o=o*(1-ln[...,None]*.93)+np.array([.030,.014,.009],np.float32)*ln[...,None]*.93
lw=img((np.exp(-((dl_-1.15)/.5)**2)*(~upz)).astype(np.float32));lw=cv2.GaussianBlur(lw,(0,0),1.*k)*M;o=o*(1-lw[...,None]*.62)+np.array([.075,.034,.018],np.float32)*lw[...,None]*.62
# narinas y rincones: oscuros en todas las fotos
nk=img(((1-ss(AO,.22,.60))*(nos<8.5)*(P[:,2]<Xw[I['all']][2]+5)).astype(np.float32));nk=np.maximum(nk,img((d['nar'][f]*bc).sum(1)));nk=cv2.GaussianBlur(nk,(0,0),2*k)*M;o=o*(1-nk[...,None]*.94)+np.array([.055,.020,.012],np.float32)*nk[...,None]*.94
# lágrimas de la foto: se retiran del color porque pasan a ser vidrio real
tr=img((tear<9).astype(np.float32))
drops=np.zeros(len(P),np.float32)
for kt in('t1','t2','t3'):
    q=P-Xw[I[kt]];r_=np.linalg.norm(q,axis=1);drops=np.maximum(drops,((np.abs(q[:,0]*1.0-q[:,2]*-.0)<2.6)&(q[:,2]>-4.8)&(q[:,2]<5.2)&(r_<9)).astype(np.float32))
t3=Xw[I['t3']];zz=P[:,2]-t3[2];top=LID['eRl'][:,2].min()-3.5-t3[2];drops=np.maximum(drops,((zz>0)&(zz<top)&(P[:,0]>t3[0]-2.2)&(P[:,0]<t3[0]+4.8)&(P[:,1]<t3[1]+25)).astype(np.float32))
dm=cv2.GaussianBlur(cv2.dilate(img(drops),np.ones((3,3))),(0,0),2.5*k);fill=nb(o,M*(1-np.clip(dm*3,0,1))+1e-6,9*k);o=o*(1-np.clip(dm*1.3,0,1)[...,None])+fill*np.clip(dm*1.3,0,1)[...,None]
# 5) relleno hacia fuera de las islas
def pad(o,M):
    t=o*M[...,None];w=M.copy()
    for r in(2,4,8,16):
        kk=(0,0);b=cv2.GaussianBlur(t,kk,r);bw_=cv2.GaussianBlur(w,kk,r);t=np.where((w>0)[...,None],t,np.where((bw_>1e-3)[...,None],b/np.maximum(bw_,1e-3)[...,None],t));w=np.maximum(w,(bw_>1e-3).astype(np.float32))
    return np.where((w>0)[...,None],t,skin)
o=pad(o,M);png=(np.clip(o,0,1)**(1/2.2)*255+.5).astype(np.uint8);cv2.imwrite(f'BaseColor{TS}.png',png[...,::-1])
np.savez_compressed(f'msk{TS}.npz',prot=prot.astype(np.float16),canto=canto.astype(np.float16),ii=ii.astype(np.float16),hl=hl.astype(np.float16),lip=img(lip).astype(np.float16),ey=img(ey).astype(np.float16),bw=img(bw).astype(np.float16),tear=img(tear).astype(np.float16),cov=g.astype(np.float16),lid=lid.astype(np.float16),ln=ln.astype(np.float16),ao=img(AO).astype(np.float16),lipm=img(LM).astype(np.float16))

# --- mapas PBR derivados
z=np.load(f'msk{TS}.npz');g=lambda n:z[n].astype(np.float32)
R=np.full((TS,TS),.34,np.float32);R=R*(1-g('lipm'))+.24*g('lipm');Yf=(o@np.array([.3,.55,.15],np.float32));br=(1-ss(g('bw'),.6,2.2));R+=.10*br;R=R*(1-g('canto'))+.42*g('canto');R=R*(1-g('ii'))+.6*g('ii');R=np.where(g('ln')>.3,.5,R)
# ojera barnizada y húmeda en todas las fotos de cerca (A, C, G)
R-=.08*(1-ss(g('ey'),4,8))*(1-g('lid'))
rng=np.random.default_rng(5);ns=cv2.resize(rng.normal(0,1,(TS//8,TS//8)).astype(np.float32),(TS,TS),interpolation=3);ns=cv2.GaussianBlur(ns,(0,0),3*k);R+=.022*ns/ns.std()
R=np.clip(R,.12,.9);cv2.imwrite(f'Roughness{TS}.png',(R*255).astype(np.uint8));cv2.imwrite(f'AO{TS}.png',(np.clip(np.where(M>0,g('ao'),1),0,1)*255).astype(np.uint8))
# desplazamiento y normales: relieve de las cejas (visto en C, H y R) y textura mínima de la pincelada
Yb=np.log(np.maximum(o@np.array([.3,.55,.15],np.float32),.01));hp=cv2.GaussianBlur(Yb,(0,0),.7*k)-cv2.GaussianBlur(Yb,(0,0),4*k);bz=cv2.GaussianBlur((1-ss(g('bw'),1.6,3.2)).astype(np.float32),(0,0),2*k)*(M>0)
D=.11*np.clip(-hp*2.2,0,1)*bz                       # mm, trazo de la ceja en resalte
D+=.010*np.clip(cv2.GaussianBlur(ns,(0,0),1.5*k)/ns.std(),-2,2)*(1-g('ii'))*(1-g('canto'))
fi=np.load(f'smp{TS}.npz');Pm=np.zeros((TS,TS,3),np.float32);Pm[fi['m']]=fi['P3']
dx=np.linalg.norm(cv2.Sobel(Pm,cv2.CV_32F,1,0,ksize=3)/8,axis=2);dx=np.where((M>0)&(dx>1e-3)&(dx<1.5),dx,0.12);dx=np.maximum(cv2.blur(dx,(9,9)),.02)   # mm por téxel
D=D.astype(np.float32);dx=dx.astype(np.float32);gx=cv2.Sobel(D,cv2.CV_32F,1,0,ksize=3)/8/dx;gy=cv2.Sobel(D,cv2.CV_32F,0,1,ksize=3)/8/dx;Nm=np.dstack([-gx,gy,np.ones_like(gx)]);Nm/=np.linalg.norm(Nm,axis=2,keepdims=True)
cv2.imwrite(f'Normal{TS}.png',((Nm*.5+.5)*255+.5).astype(np.uint8)[...,::-1]);cv2.imwrite(f'Displacement{TS}.png',np.clip((D/.4+.5)*65535,0,65535).astype(np.uint16))
cv2.imwrite(f'Mascaras{TS}.png',(np.dstack([bz,np.clip(g('lipm'),0,1),np.maximum(g('ln'),g('ii'))])*255).astype(np.uint8))   # R: labios·verde etc. (B G R = ceja, labio, borde/boca)
cv2.imwrite(f'Cobertura{TS}.png',(np.clip(g('cov')[...,0] if g('cov').ndim==3 else g('cov'),0,1)*255).astype(np.uint8))
