"""Relieve real alrededor del mapa: MDT25 del IGN (WCS servicios.idee.es, Elevacion4258_25) promediado a 60 × 75 m y ortofoto PNOA
(WMS www.ign.es/wms-inspire/pnoa-ma) reducida. CC BY 4.0 scne.es. Ámbito: lat 43,602–43,724; lon −7,712 – −7,488.
Entradas (no se guardan en el repositorio): dem.npy (180×300, metros), orto_lejos.png, borde.json (cotas del juego en el límite del mapa).
Salida: fase2/horizonte42.json y fase2/horizonte42_orto.json    python3 fase2/fuente/horizonte.py <carpeta de entradas>"""
import sys,json,os,base64
import numpy as np,cv2
from pyproj import Transformer
from scipy.spatial import Delaunay
from scipy.interpolate import LinearNDInterpolator
from shapely.geometry import Polygon,Point
from shapely import prepared
I=sys.argv[1];R=os.path.dirname(os.path.abspath(__file__))+'/../../'
H=np.load(I+'/dem.npy');NJ,NI=H.shape;LA=(43.602,43.724);LO=(-7.712,-7.488)
T=Transformer.from_crs(4258,25829,always_xy=True)
def juego(lon,lat):
    E,N=T.transform(lon,lat);e=np.asarray(E)-612721.259;n=np.asarray(N)-4835578.943;return .362*e+.93218*n,.93218*e-.362*n
lon=LO[0]+(np.arange(NI)+.5)*(LO[1]-LO[0])/NI;lat=LA[1]-(np.arange(NJ)+.5)*(LA[1]-LA[0])/NJ
X,Z=juego(*np.meshgrid(lon,lat));B=np.array(json.loads(open(I+'/borde.json').read().split('\n')[0]))
EDGE=json.load(open(R+'city.json'))['edge'];PE=Polygon(EDGE);W=LinearNDInterpolator(np.c_[X.ravel(),Z.ravel()],H.ravel())
hb=W(B[:,0],B[:,1]);ok=hb>8;D=float(np.median(hb[ok]-B[ok,2]));print('datum',round(D,2),'dispersión',round(float(np.std(hb[ok]-B[ok,2])),2))
Y=np.where(H<1.9,-4.6,H-D)
fuera=prepared.prep(PE.buffer(25));m=np.array([not fuera.contains(Point(a,b)) for a,b in zip(X.ravel(),Z.ravel())])
P=np.c_[X.ravel(),Z.ravel()][m];h=Y.ravel()[m];c=np.array(PE.centroid.coords[0]);d=np.maximum(300,np.hypot(*(P-c).T))
pts=list(map(tuple,B[:,:2]));hs=[max(-4.7,v-.25) for v in B[:,2]]
g=lambda i,j:(X[j,i],Z[j,i],Y[j,i]);
for i in list(range(0,NI,20))+[NI-1]:
    for j in list(range(0,NJ,20))+[NJ-1]:
        x,z,y=g(i,j)
        if not fuera.contains(Point(x,z)):pts.append((x,z));hs.append(y)
usado=set(pts)
while len(pts)<6800:
    f=LinearNDInterpolator(Delaunay(np.array(pts)),np.array(hs));e=np.abs(f(P)-h);e[np.isnan(e)]=0;w=e/d**.85;o=np.argsort(-w);n=0;oc=set()
    for k in o:
        q=(P[k,0],P[k,1]);cel=(int(q[0]//220),int(q[1]//220))
        if q in usado or cel in oc:continue
        oc.add(cel);usado.add(q);pts.append(q);hs.append(h[k]);n+=1
        if n>=420:break
    print(len(pts),'error máx',round(float(e.max()),1),'medio',round(float(e.mean()),2))
V=np.array(pts);t=Delaunay(V);pin=prepared.prep(PE.buffer(-1));idx=[]
for a in t.simplices:
    q=V[a].mean(0)
    if pin.contains(Point(q)):continue
    A,Bb,C=V[a];s=(Bb[1]-A[1])*(C[0]-A[0])-(Bb[0]-A[0])*(C[1]-A[1]);idx+=list(a if s>0 else a[::-1])
# lon/lat -> uv: ajuste afín (error < 1 px)
x,z=X.ravel(),Z.ravel();G=np.c_[x,z,np.ones_like(x)];u=np.tile((np.arange(NI)+.5)/NI,NJ);v=np.repeat(1-(np.arange(NJ)+.5)/NJ,NI)
au,*_=np.linalg.lstsq(G,u,rcond=None);av,*_=np.linalg.lstsq(G,v,rcond=None);print('uv',np.abs(G@au-u).max(),np.abs(G@av-v).max())
pos=np.c_[np.round(V[:,0]),np.round(np.array(hs)*10),np.round(V[:,1])];b64=lambda a:base64.b64encode(a.tobytes()).decode()
b0=np.array(B[:,:2])
json.dump(dict(p=b64(pos.astype('<i2')),i=b64(np.array(idx,dtype='<u2')),u=[float(q) for q in au],v=[float(q) for q in av]),open(R+'fase2/horizonte42.json','w'),separators=(',',':'))
M=cv2.imread(I+'/orto_lejos.png');M=cv2.resize(M,(1536,1152),interpolation=cv2.INTER_AREA).astype(np.float32)
M=M*np.array([.90,1.0,1.02],np.float32);M=np.clip((M-14)*1.05,0,255).astype(np.uint8);cv2.imwrite(R+'fase2/horizonte42.jpg',M,[cv2.IMWRITE_JPEG_QUALITY,66])
json.dump({'jpg':'data:image/jpeg;base64,'+base64.b64encode(open(R+'fase2/horizonte42.jpg','rb').read()).decode()},open(R+'fase2/horizonte42_orto.json','w'));os.remove(R+'fase2/horizonte42.jpg')
print(len(V),'vértices',len(idx)//3,'triángulos',os.path.getsize(R+'fase2/horizonte42.json')//1024,os.path.getsize(R+'fase2/horizonte42_orto.json')//1024,'KB')
