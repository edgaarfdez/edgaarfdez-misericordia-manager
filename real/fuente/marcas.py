"""Señalización horizontal de la villa: toma la digitalización de infraestructura-viaria y añade la del frente de la explanada. Salida: real/marcas40.json
Colores: 0 blanco, 1 amarillo, 2 azul. Los triángulos van en milímetros (x,z)."""
import sys,json,os
R=os.path.dirname(os.path.abspath(__file__))+'/../../';sys.path[:0]=[R+'infraestructura-viaria/fuente',R+'real/fuente']
import numpy as np,mapbox_earcut as ec
from shapely.geometry import Polygon,LineString,box
from shapely.ops import unary_union,transform
from shapely import affinity
import geometria as G
from calles_real import ARCO
VILLA=box(-700,330,700,1100).difference(box(-135,300,-28,497))
def polis(g):
    if g.is_empty:return []
    return [g] if g.geom_type=='Polygon' else [p for q in getattr(g,'geoms',[]) for p in polis(q)]
def tri(p):
    r=[np.array(p.exterior.coords[:-1])]+[np.array(i.coords[:-1]) for i in p.interiors];v=np.vstack(r)
    return v[ec.triangulate_float64(v,np.cumsum([len(x) for x in r],dtype=np.uint32))]
def juego(g):return transform(lambda e,n:G.juego(e,n),g)
C={'blanco':0,'amarillo':1,'azul':2};out={0:[],1:[],2:[]};n=0;zona=Polygon([(-134,506),(-134,514),(-68,514),(-68,490),(-73,498)]);vistos=[]
def mete(c,g):
    for p in polis(g.buffer(0)):
        if p.area>.003:out[c]+=[round(w*1000) for v in tri(p.simplify(.004)) for w in v]
for id,capa,col,ps,cert in G.todas():
    q=[juego(p) for p in ps];c=unary_union(q).centroid
    if not VILLA.contains(c):continue
    if zona.contains(c):vistos.append((id,capa,round(c.x),round(c.y)));continue
    n+=1
    for p in q:mete(C[col],p)
print(n,'marcas;','sustituidas en la explanada:',vistos)
# --- Travesía da Marina frente a la explanada, leída en la hoja PNOA que faltaba (±0,3 m) ---
def raya(a,b,w=.1):mete(0,LineString([a,b]).buffer(w/2,cap_style=2))
def zebra(P,paso,w,ang,borde=.12):
    p=Polygon(P).buffer(0);c=p.centroid
    for k in range(-40,41):
        l=affinity.rotate(box(-40,-w/2,40,w/2),ang,origin=(0,0));import math
        t=math.radians(ang);l=affinity.translate(l,c.x-math.sin(t)*k*paso,c.y+math.cos(t)*k*paso);mete(0,l.intersection(p.buffer(-borde)))
    mete(0,p.difference(p.buffer(-borde)))
arc=[(x+.35,z+.5) for x,z in ARCO if x>-91.5 and z>494]
zebra([(-91.3,506.75),(-91.3,510.7),(-68.7,510.7),(-70.4,508.6),(-70.6,503),(-70.3,497)]+arc[::-1],1.75,.5,33)
zebra([(-105.9,507.1),(-97.7,507.1),(-97.7,510.35),(-103.2,510.35)],1.05,.42,-42)
for i in range(7):                       # paso de peatones, bandas paralelas a la circulación
    z=507.3+i*1.0;mete(0,box(-97.1,z,-93.9,z+.5))
mete(0,box(-98.95,511.1,-98.5,514.6))    # línea de detención
for i in range(6):                       # batería reservada: seis plazas
    x=-126.9+i*3.42;raya((x,507.05),(x+3.05,510.55))
raya((-123.9,510.6),(-98,510.6),.15);raya((-91.3,511.0),(-68.9,511.0),.12);mete(0,box(-68.95,510.9,-68.6,514.6))
def flecha(x,z,s=1):mete(0,Polygon([(x-2*s,z-.09),(x+.5*s,z-.09),(x+.5*s,z-.4),(x+2*s,z),(x+.5*s,z+.4),(x+.5*s,z+.09),(x-2*s,z+.09)]))
flecha(-123.8,513.1);flecha(-80.7,512.5);t=Polygon([(-73.3,512.5),(-70.1,511.9),(-70.1,513.1)]);mete(0,t.difference(t.buffer(-.16)))
json.dump({'t':[out[0],out[1],out[2]]},open(R+'real/marcas40.json','w'),separators=(',',':'));print({k:len(v)//6 for k,v in out.items()},os.path.getsize(R+'real/marcas40.json'))
