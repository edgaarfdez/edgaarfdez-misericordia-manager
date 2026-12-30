# verde.py : cubierta vegetal de la ladera y de los huertos, leída en la ortofoto PNOA (0,15 m/px).
# Salida: cero/verde44.json {o:[x0,z0],p:paso,w,h,r:rle de clases} y copas nuevas de la ladera del Chamorro.
# Clases: 0 sin cambio (pavimento, tejado, sin dato) · 1 prado · 2 matorral o arbolado · 3 hierba seca o huerto
import json,sys,math,numpy as np,cv2
from shapely.geometry import Polygon,Point
from shapely.ops import unary_union
from shapely.strtree import STRtree
R='/home/claude/edgaarfdez-misericordia-manager/';K=1.0000035524
O=cv2.imread(R+'infraestructura-viaria/fuente/ortofoto_pnoa.jpg')
def px(x,z):
    e=612721.259+(.362*x+.93218*z)/K-612000;n=4835578.943+(.93218*x-.362*z)/K-4834000
    return (e-620)/.15,(1844-n)/.15
def planta(x0,z0,x1,z1,m):
    W,H=int((x1-x0)/m),int((z1-z0)/m)
    s=np.float32([px(x0,z0),px(x1,z0),px(x0,z1)]);return cv2.warpAffine(O,cv2.getAffineTransform(s,np.float32([[0,0],[W,0],[0,H]])),(W,H),flags=cv2.INTER_AREA)
city=json.load(open(R+'city.json'));cham=json.load(open(R+'chamorro.json'))
X0,Z0,X1,Z1=-411,540,504,966;P=3;m=.3
im=planta(X0,Z0,X1,Z1,m).astype(np.float32);nada=im.max(2)<4
b,g,r=cv2.split(cv2.GaussianBlur(im,(0,0),2));V=(b+g+r)/3;E=(2*g-r-b)/(r+g+b+1)
W,H=(X1-X0)//P,(Z1-Z0)//P;q=int(P/m)
def bloque(a):return a[:H*q,:W*q].reshape(H,q,W,q).mean((1,3))
v,e,no=bloque(V),bloque(E),bloque(nada.astype(np.float32));rb=bloque(r-b)
C=np.zeros((H,W),np.uint8);C[(e>.035)]=1;C[(e>.035)&(v<98)]=2;C[(e<=.035)&(e>.005)&(rb>4)&(v<165)]=3;C[(e>.035)&(rb>6)&(v>115)]=3
hay=(no<.2)
# fuera de la ortofoto (esquina suroeste): prado con manchas de matorral; provisional
rng=np.random.default_rng(44);ruido=cv2.GaussianBlur(rng.random(C.shape).astype(np.float32),(0,0),3);C=np.where(hay,C,np.where(ruido>np.percentile(ruido,72),2,1)).astype(np.uint8)
C=cv2.medianBlur(C,3)
# copas nuevas de la ladera: máximos de la distancia al borde de la mancha arbolada
S=cv2.GaussianBlur(V,(0,0),1.2);tex=cv2.GaussianBlur((S-cv2.GaussianBlur(S,(0,0),5))**2,(0,0),5)**.5
arb=((E>.02)&(cv2.GaussianBlur(V,(0,0),6)<118)&(tex>8.5)&(cv2.erode((~nada).astype(np.uint8),np.ones((21,21)))>0)).astype(np.uint8);arb=cv2.morphologyEx(arb,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));arb=cv2.morphologyEx(arb,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
D=cv2.distanceTransform(arb,cv2.DIST_L2,5)*m
def pol(p):
    try:return Polygon(p).buffer(0)
    except Exception:return None
def anillos(o):
    if isinstance(o,list) and o and isinstance(o[0],list) and len(o[0])==2 and all(isinstance(t,(int,float)) for t in o[0]):yield o
    elif isinstance(o,list):
        for t in o:yield from anillos(t)
    elif isinstance(o,dict):
        for t in o.values():yield from anillos(t)
obs=[p for p in (pol(a) for a in anillos(city['buildings']) if len(a)>3) if p and p.area>4]
obs+=[pol(cham['upper'])]
for _,_,l,_ in cham['paths']:
    from shapely.geometry import LineString
    obs.append(LineString(l).buffer(3))
via=json.load(open(R+'viario20.json'))
for n,c,h,vv in via['surfaces']:
    cr,cg,cb=c>>16,c>>8&255,c&255
    if cg>cr and cg>cb*1.15:continue                 # las praderas no estorban
    a=np.array(vv,float).reshape(-1,3,2)/1000
    for t in a[(a[:,:,0].min(1)<-60)&(a[:,:,1].max(1)>700)]:
        p=Polygon(t)
        if p.area>.05:obs.append(p)
T=STRtree(obs);puestos=[tuple(t) for t in cham['trees']]+[(x,z,2) for x,z,*_ in city['trees']]
nuevos=[]
# Copas grandes digitalizadas a ojo sobre la ortofoto (x, z, radio)
MANO=[(-190,828,7.5),(-161,817,7.5),(-157,831,6.5),(-167,837,4.8),(-161,849,8),(-143,845,8),(-151,857,6.5),(-140,857,5.5),(-153,869,7.5),(-164,859,5.5),(-151,884,5.8),(-165,877,5.8),(-165,892,6.2),(-142,892,5.8),(-157,903,6.2),(-145,904,7),(-173,907,5.5),(-150,914,5),(-109,898,6),(-105,822,4.6),(-101,850,4.3),(-91,859,4.6),(-93,836,3.8),(-88,866,4.5),(-197,792,7.5),(-212,821,6.2),(-350,737,6.5),(-330,737,4.8),(-312,747,4.6),(-292,735,4.6)]
def libre(x,z,ra):return not any(obs[o].distance(Point(x,z))<ra*.55+.3 for o in T.query(Point(x,z).buffer(ra+1)))
for x,z,ra in MANO:
    while ra>2.4 and not libre(x,z,ra):ra-=.5
    if ra>2.4:puestos.append((x,z,ra));nuevos.append([x,z,round(ra,2)])
    else:print('sin sitio',x,z,min((obs[o].distance(Point(x,z)) for o in T.query(Point(x,z).buffer(9))),default=None))
MAN=len(nuevos)
for j in np.argsort(-D,axis=None)[:4000000:1]:
    i,k=divmod(int(j),D.shape[1]);d=float(D[i,k])
    if d<1.25 or len(nuevos)>=MAN+48:break
    x,z=X0+k*m,Z0+i*m
    if not(x<-88 and z>735):continue
    ra=min(5.4,max(2.5,d*1.05))
    if any((x-a)**2+(z-c)**2<(.78*(ra+rr))**2 for a,c,rr in puestos):continue
    if any(obs[o].distance(Point(x,z))<ra*.62+.4 for o in T.query(Point(x,z).buffer(ra+1))):continue
    puestos.append((x,z,ra));nuevos.append([round(x,2),round(z,2),round(ra,2)])
f=C.flatten();rle=[];a=0
while a<len(f):
    b_=a
    while b_<len(f) and f[b_]==f[a]:b_+=1
    rle+=[int(f[a]),b_-a];a=b_
txt=','.join(f'{rle[i]}{np.base_repr(rle[i+1],36).lower()}' for i in range(0,len(rle),2))
json.dump({'nota':'Lectura de la ortofoto PNOA; fuera de su borde suroeste, provisional','o':[X0,Z0],'p':P,'w':W,'h':H,'r':txt,'copas':nuevos},open(R+'cero/verde44.json','w'),separators=(',',':'))
print(len(nuevos),len(txt),np.bincount(f))
pal=np.array([[200,200,200],[80,200,140],[50,110,60],[110,200,220]],np.uint8);vis=cv2.resize(pal[C],None,fx=3,fy=3,interpolation=0)
ref_=cv2.resize(im.astype(np.uint8),(vis.shape[1],vis.shape[0]),interpolation=cv2.INTER_AREA)
for x,z,ra in nuevos:cv2.circle(ref_,(int((x-X0)),int((z-Z0))),int(ra),(0,0,255),1)
for x,z,ra in cham['trees']:cv2.circle(ref_,(int((x-X0)),int((z-Z0))),int(ra),(0,255,255),1)
if len(sys.argv)>1:cv2.imwrite(sys.argv[1],cv2.vconcat([ref_,vis]))
