"""Paisaje lejano 0.45: ortofoto PNOA a 5 m/px, masas de arbolado y caseríos sobre el relieve MDT25 que ya usaba fase2/horizonte42.json.
Fuentes: PNOA (WMS www.ign.es/wms-inspire/pnoa-ma) y MDT25, IGN, CC BY 4.0 scne.es. Ámbito: lat 43,602–43,724; lon −7,712 – −7,488.
Entrada (no se guarda en el repositorio): orto9.png (3600×2700).  borde45.json (viveiro45/fuente/borde45.mjs).
    python3 viveiro45/fuente/horizonte45.py orto9.png borde45.json
Los árboles son masas donde la ortofoto muestra bosque; las casas, volúmenes sencillos donde muestra tejados: posición real, forma genérica."""
import sys,json,os,base64
import numpy as np,cv2
from scipy.interpolate import LinearNDInterpolator
R=os.path.dirname(os.path.abspath(__file__))+'/../../';rng=np.random.default_rng(45)
D=json.load(open(R+'fase2/horizonte42.json'));P=np.frombuffer(base64.b64decode(D['p']),'<i2').reshape(-1,3).astype(float);I=np.frombuffer(base64.b64decode(D['i']),'<u2').reshape(-1,3)
O=cv2.imread(sys.argv[1]);H,W=O.shape[:2];au,av=np.array(D['u']),np.array(D['v'])
cota0=LinearNDInterpolator(P[:,[0,2]],P[:,1]/10);cota=cota0
pix=lambda x,z:(np.clip(((au[0]*x+au[1]*z+au[2])*W).astype(int),0,W-1),np.clip(((1-(av[0]*x+av[1]*z+av[2]))*H).astype(int),0,H-1))
# --- iguala las dos pasadas del vuelo: la franja oeste sale más azul ---
M=O.astype(np.float32);k=int(W/3*410/1211);izq,der=M[:,k-60:k-4].reshape(-1,3),M[:,k+4:k+60].reshape(-1,3);g=der.mean(0)/izq.mean(0);print('igualado',g.round(3))
f=np.clip((k+3-np.arange(W))/6,0,1)[None,:,None];M=M*(1+(g-1)*f);M=np.clip(M,0,255)
lum=M@np.array([.114,.587,.299],np.float32);B,G,Rr=M[...,0],M[...,1],M[...,2]
agua=(B>Rr*1.18)&(B>G*.92)&(lum<120);agua=cv2.morphologyEx(agua.astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)))>0
suave=cv2.GaussianBlur(lum,(0,0),3);bosque=(suave<97)&(G>Rr*1.0);bosque=cv2.morphologyEx(bosque.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))>0
print('bosque',bosque.mean().round(3))
# lámina de agua (canal alfa): mar por cota, y ría con sus fangos por color gris o azulado en terreno bajo
gx,gz=np.meshgrid(np.arange(W//2)*2+1,np.arange(H//2)*2+1);q=np.c_[(gx.ravel()/W-au[2]),(1-gz.ravel()/H-av[2])]@np.linalg.inv(np.array([[au[0],au[1]],[av[0],av[1]]])).T
alt=np.nan_to_num(cota(q[:,0],q[:,1]),nan=-4.6).reshape(gx.shape);p4=lambda m:cv2.resize(m.astype(np.float32),(W//2,H//2),interpolation=cv2.INTER_AREA)
r4,g4,b4,l4=map(p4,(Rr,G,B,lum));gris=(np.abs(g4-r4)<17)&(b4>r4*.84)&(b4<g4*1.2)&(l4>45)&(l4<165);azul=(b4>r4*1.12)&(l4<130)&(g4<b4*1.12)
liso=np.sqrt(np.maximum(0,cv2.blur(l4*l4,(9,9))-cv2.blur(l4,(9,9))**2))<11
el=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
ag=((alt<3)&(gris|azul)&liso)|(alt<-4.2)&(l4<150);ag=cv2.morphologyEx(ag.astype(np.uint8),cv2.MORPH_OPEN,el(7));ag=cv2.morphologyEx(ag,cv2.MORPH_CLOSE,el(13));ag=cv2.dilate(ag,el(5))
n,lab,st,_=cv2.connectedComponentsWithStats(ag);ag=(st[lab,4]>700)&(lab>0);print('agua',ag.mean().round(3))
# canal, dársena y ensenada interior: contorno digitalizado sobre la ortofoto (píxeles a 10 m, origen 560,360)
for C in ([(368,185),(384,188),(388,240),(385,285),(372,310),(366,325),(370,350),(355,372),(330,370),(318,352),(318,325),(328,308),(345,300),(343,280),(352,268),(368,258),(371,225)],
 [(318,350),(310,348),(285,362),(262,385),(260,405),(264,450),(268,480),(245,497),(228,505),(218,530),(215,570),(222,590),(238,598),(250,585),(262,565),(268,520),(285,512),(300,498),(300,480),(285,450),(283,425),(305,418),(318,410),(322,395),(320,375)]):
    m=ag.astype(np.uint8);cv2.fillPoly(m,[np.array(C)+(560,360)],1);ag=m>0
# dársena del puerto deportivo: contorno sobre la ortofoto a 0,23 m/px, en metros del juego
MARINA=[(439.6,353.5),(422.8,361.5),(424.2,370.3),(395.0,376.7),(410.1,455.6),(423.6,453.1),(425.2,456.9),(411.2,461.2),(411.9,464.9),(425.3,461.9),(426.5,468.2),(467.0,462.9),(485.1,465.1)]
m=ag.astype(np.uint8);q=np.array([[(au[0]*x+au[1]*z+au[2])*W/2,(1-(av[0]*x+av[1]*z+av[2]))*H/2] for x,z in MARINA]);cv2.fillPoly(m,[np.round(q).astype(int)],1);ag=m>0
# --- malla: la del MDT25 lejos; hasta 1,5 km del límite se afina, con agua plana y orillas que suben desde ella ---
import shapely;from shapely.geometry import Polygon;from scipy.spatial import Delaunay
AGUA=-4.46;PASO=5.02;pe=Polygon(json.load(open(R+'city.json'))['edge']);BR=np.array(json.load(open(sys.argv[2])));C0=np.array([-41,398])
dist=cv2.distanceTransform((~ag).astype(np.uint8),cv2.DIST_L2,5)*2*PASO;h2=lambda x,z:dist[tuple(np.array(pix(x,z)[::-1])//2)]
def nueva(x,z):
    d=h2(x,z);y=np.nan_to_num(cota0(x,z),nan=AGUA);return np.where(d<=0,AGUA,np.clip(y,AGUA+.25+np.minimum(d*.02,1.2),AGUA+1.6+d*.42))
lejos=P[shapely.distance(shapely.points(P[:,0],P[:,2]),pe)>60];Q=[np.c_[lejos[:,0],nueva(lejos[:,0],lejos[:,2]),lejos[:,2]]]
for paso,a,b in ((26,9,260),(48,260,700),(85,700,1700)):
    n=int(5200/paso);g=np.arange(n)*paso-2600;X,Z=np.meshgrid(g+C0[0],g+C0[1]);X=(X+rng.uniform(-.2,.2,X.shape)*paso).ravel();Z=(Z+rng.uniform(-.2,.2,Z.shape)*paso).ravel();d=shapely.distance(shapely.points(X,Z),pe);o=(d>a)&(d<b);Q.append(np.c_[X[o],nueva(X[o],Z[o]),Z[o]])
# límite: la cota exacta del juego (o la lámina de agua) y un pie 1,2 m por dentro para que nunca se vea la junta
v=C0-BR[:,:2];v/=np.hypot(*v.T)[:,None];yb=np.where((BR[:,2]<-4.0)|(np.hypot(BR[:,0]+574,BR[:,1]-163)<14),AGUA,BR[:,2]-.03);Q+=[np.c_[BR[:,0],yb,BR[:,1]],np.c_[BR[:,0]+v[:,0]*1.2,yb-2.8,BR[:,1]+v[:,1]*1.2]]
fu2=BR[:,:2]-v*4;o=h2(fu2[:,0],fu2[:,1])<=0;Q.append(np.c_[(BR[:,0]-v[:,0]*.6)[o],np.full(o.sum(),AGUA),(BR[:,1]-v[:,1]*.6)[o]])
# transición de 40 m desde la cota del límite hasta el relieve
N=np.vstack(Q);d=shapely.distance(shapely.points(N[:,0],N[:,2]),pe);from scipy.spatial import cKDTree
k=cKDTree(BR[:,:2]).query(N[:,[0,2]])[1];w=np.clip(1-d/70,0,1);w=w*w*(3-2*w);o=(d>.9)&(d<70)&(h2(N[:,0],N[:,2])>0);N[o,1]+=((yb[k]-nueva(BR[k,0],BR[k,1]))*w)[o];N[o,1]=np.maximum(N[o,1],AGUA+.1)
_,o=np.unique(np.round(N[:,[0,2]]*2),axis=0,return_index=True);N=N[np.sort(o)];t=Delaunay(N[:,[0,2]]).simplices;c=N[t][:,:,[0,2]].mean(1);t=t[~shapely.contains_xy(pe.buffer(-.6),c[:,0],c[:,1])]
a,b,c=(N[t[:,i]] for i in range(3));s2=(b[:,2]-a[:,2])*(c[:,0]-a[:,0])-(b[:,0]-a[:,0])*(c[:,2]-a[:,2]);t[s2<0]=t[s2<0][:,::-1]
l=np.max([np.hypot(*(p-q)[:,[0,2]].T) for p,q in ((a,b),(b,c),(c,a))],0);fu=lambda p:np.minimum.reduce([au[0]*p[:,0]+au[1]*p[:,2]+au[2],1-(au[0]*p[:,0]+au[1]*p[:,2]+au[2]),av[0]*p[:,0]+av[1]*p[:,2]+av[2],1-(av[0]*p[:,0]+av[1]*p[:,2]+av[2])])<.03
t=t[~((l>250)&(np.abs(s2)/l<14)&fu(a)&fu(b)&fu(c))];print('malla',len(N),'vértices',len(t),'triángulos');assert len(N)<65535
b64=lambda q,k='<i2':base64.b64encode(np.asarray(q).astype(k).tobytes()).decode()
json.dump(dict(p=b64(N,'<f4'),i=b64(t,'<u2'),u=D['u'],v=D['v']),open(R+'viveiro45/relieve45.json','w'),separators=(',',':'))
cota=LinearNDInterpolator(N[:,[0,2]],N[:,1])
# --- arbolado: más denso cerca del límite jugable ---
C=np.array([-41,398]);ed=np.array(json.load(open(R+'city.json'))['edge'],float)
from shapely.geometry import Polygon,Point;from shapely import prepared,contains_xy
pe=Polygon(ed)
L=[]
for s,d0,d1 in ((13,0,700),(20,700,1500),(31,1500,2600),(48,2600,4200)):
    r=d1+900;n=int(2*r/s);gx,gz=np.meshgrid(np.arange(n)*s-r+C[0],np.arange(n)*s-r+C[1]);x=(gx+rng.uniform(-.45,.45,gx.shape)*s).ravel();z=(gz+rng.uniform(-.45,.45,gz.shape)*s).ravel()
    import shapely;d=shapely.distance(shapely.points(x,z),pe);o=(d>6)&(d>=d0)&(d<d1);x,z,d=x[o],z[o],d[o];u,v=pix(x,z);o=bosque[v,u];x,z=x[o],z[o];h=cota(x,z);o=~np.isnan(h)&(h>-1);L.append(np.c_[x[o],h[o],z[o],np.full(o.sum(),s)])
A=np.vstack(L);print('masas',[len(a) for a in L],len(A))
# --- casas: manchas claras o rojizas pequeñas, fuera de playa, roca, cantera y campo seco ---
top=cv2.morphologyEx(lum,cv2.MORPH_TOPHAT,np.ones((9,9)));rojo=(Rr>G*1.13)&(Rr>B*1.2)&(lum>70)
cas=((top>38)&(lum>125)|rojo&(top>18));u,v=np.meshgrid(np.arange(W),np.arange(H))
n,lab,st,ce=cv2.connectedComponentsWithStats(cas.astype(np.uint8),connectivity=4);ar=st[:,4];w,h=st[:,2],st[:,3];ok=(ar>=3)&(ar<=70)&(np.maximum(w,h)<=14)&(ar>w*h*.42);ok[0]=False
S=np.linalg.inv(np.array([[au[0],au[1]],[av[0],av[1]]]));uv=np.c_[ce[ok,0]/W-au[2],1-ce[ok,1]/H-av[2]]@S.T;a=ar[ok]
import shapely;d=shapely.distance(shapely.points(uv[:,0],uv[:,1]),pe);den=cv2.GaussianBlur(cas.astype(np.float32),(0,0),12)[ce[ok,1].astype(int),ce[ok,0].astype(int)]
amb=cv2.GaussianBlur(lum,(0,0),14)[ce[ok,1].astype(int),ce[ok,0].astype(int)];o=(d>10)&(d<4200)&(den>.014)&(amb>98);uv,a,d=uv[o],a[o],d[o];hh=cota(uv[:,0],uv[:,1]);o=~np.isnan(hh)&(hh>-2.5);uv,a,hh=uv[o],a[o],hh[o];roj=rojo[pix(uv[:,0],uv[:,1])[::-1]]
print('casas',len(uv));K=np.c_[uv[:,0],hh*10,uv[:,1],np.clip(a,3,60),roj]
v2=O.copy();u,v=pix(A[:,0],A[:,2]);v2[v,u]=(60,255,60);u,v=pix(uv[:,0],uv[:,1]);[cv2.circle(v2,(int(p),int(q)),4,(0,0,255),1) for p,q in zip(u,v)];cv2.imwrite('/home/claude/hz/ver.jpg',v2[700:2000,1200:2500])
# --- textura: el verde de primavera del juego, sombra de copas conservada ---
T=M.copy();seco=((Rr>G*.97)&(lum>105)&(lum<205)&~agua&(cv2.GaussianBlur(rojo.astype(np.float32),(0,0),2)<.2))[...,None].astype(np.float32);seco=cv2.GaussianBlur(seco,(0,0),1.2)[...,None]
T=T*(1-seco)+(T*np.array([.74,.97,.80],np.float32))*seco
T=T*np.array([.86,1.0,.98],np.float32);bl=cv2.GaussianBlur(T,(0,0),1.1);T=np.clip(T+(T-bl)*.6,0,255).astype(np.uint8)
T=cv2.resize(T,(3072,2304),interpolation=cv2.INTER_AREA)
# nada de casas ni árboles sobre el agua
en=lambda x,z:ag[tuple(np.array(pix(x,z)[::-1])//2)];A=A[~en(A[:,0],A[:,2])];K=K[~en(K[:,0],K[:,2])];print('tras el agua',len(A),len(K))
json.dump(dict(a=b64(np.round(A*np.array([1,10,1,1]))),c=b64(np.round(K))),open(R+'viveiro45/paisaje45.json','w'),separators=(',',':'))
al=255-(cv2.GaussianBlur(cv2.resize(ag.astype(np.float32),(3072,2304),interpolation=cv2.INTER_LINEAR),(0,0),2)*255)
ver=cv2.resize(M,(W//2,H//2)).astype(np.uint8);ver[ag]=(255,120,0);cv2.imwrite('/home/claude/hz/agua.jpg',ver[360:1120,560:1280])
from PIL import Image;Image.fromarray(np.dstack([T[...,::-1],al.astype(np.uint8)])).save(R+'viveiro45/horizonte45.webp',quality=56,method=6,alpha_quality=60)
json.dump({'img':'data:image/webp;base64,'+base64.b64encode(open(R+'viveiro45/horizonte45.webp','rb').read()).decode()},open(R+'viveiro45/horizonte45_orto.json','w'));print(os.path.getsize(R+'viveiro45/horizonte45.webp')//1024,'KB',os.path.getsize(R+'viveiro45/paisaje45.json')//1024,'KB');os.remove(R+'viveiro45/horizonte45.webp')
