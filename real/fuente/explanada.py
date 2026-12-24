"""Explanada de los Xardíns de Noriega Varela junto al Ponte da Misericordia. Salida: real/explanada40.json (metros, cotas absolutas del juego).
Planta: ortofoto PNOA (IGN, CC BY 4.0). Cotas: MDT 50 cm del IGN remuestreado a 1 m. Alzados: Street View jun–ago 2026 (solo consulta)."""
import json,math,os
import numpy as np,mapbox_earcut as ec
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from calles_real import ARCO
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
muelle=lambda x:480.82+(x+72.56)*(4.13/116.22)
ALT_ARCO=[-.93,-.93,-.90,-.66,-.52,-.33,-.20,-.06,.07,.20,.36,.58,.78,.90]
L=LineString(ARCO);S=[L.project(Point(p)) for p in ARCO]
def banda(x,z):return float(np.interp(L.project(Point(x,z)),S,ALT_ARCO))
def llano(x,z):
    y=float(np.interp(z,[478,482,486,490,494,498,502,506],[-1.1,-1.07,-.99,-.93,-.87,-.87,-.91,-.94]))
    # rampa hacia la boca del paso inferior (suelo del túnel a -1,637)
    if z<490.4 and x>-79.5:
        t=min(1,(x+79.5)/8.9);k=1 if 485.4<z else max(0,(z-484.9)/.5);y+=(-1.637-y)*t*k*(1 if z<490.0 else max(0,(490.4-z)/.4))
    return y
def suelo(x,z):
    if z<492.75 or x<-102.6:return llano(x,z)
    b=banda(x,z)
    if x<-99.5:t=(x+102.6)/3.1;return llano(x,z)*(1-t)+b*t
    return b
def red(p,n=8):return p.buffer(-.9,join_style=1).buffer(.9,quad_segs=n)
def esquina(pts,r):                      # solo redondea la esquina indicada
    p=Polygon(pts);return p.intersection(p.buffer(-r).buffer(r,quad_segs=10).union(box(-90,480,-60,493.9)))
B=Polygon([(-101.1,493.3),(-101.1,500.6),(-100.5,501.9),(-99.1,502.6),(-80,502.6),(-74,499.5),(-74,493.3)])
CC=Polygon([(-90.6,494.0),(-90.6,498.6),(-90.2,500.2),(-89.2,501.3),(-87.6,501.75),(-82,501.7),(-76.5,500.9),(-73.8,497.6),(-73.0,494.0)])
D=Polygon([(-80.8,492.75),(-80.8,497.6),(-80.4,498.9),(-79.3,499.6),(-78.2,499.4),(-74.7,498.2),(-73.0,495.6),(-72.4,492.75)])
E=Polygon([(-77.8,492.75),(-77.8,495.0),(-77.3,496.1),(-76.3,496.5),(-75.2,496.2),(-73.0,494.7),(-72.2,492.75)])
def escalones(p,y,riser,n,huella=.34):
    return [(p.buffer(huella*k,quad_segs=6),round(y-riser*k,3)) for k in range(n-1,-1,-1)]
OUT=Polygon([(-145.5,muelle(-145.5)+.3),(-130,muelle(-130)+.3),(-71.76,muelle(-71.76)+.3),(-71.76,490.1)]+ARCO[::-1][1:])
PIEZAS=escalones(B,-.42,.15,3)+escalones(CC,.19,.2,3)+[(D,.39),(E,.60)]
def tri(p):
    r=[np.array(p.exterior.coords[:-1])]+[np.array(i.coords[:-1]) for i in p.interiors];v=np.vstack(r)
    return v[ec.triangulate_float64(v,np.cumsum([len(x) for x in r],dtype=np.uint32))]
def polis(g):
    if g.is_empty:return []
    return [g] if g.geom_type=='Polygon' else [p for q in getattr(g,'geoms',[]) for p in polis(q)]
f=lambda v:round(float(v),3)
gr=[];x0,z0,x1,z1=OUT.bounds
xs=list(np.arange(-145.5,-104,6))+list(np.arange(-103.5,-70,1.0))+[-70.4];zs=[476,482,486,490,492.75]+list(np.arange(494,507,1.0))
zs=sorted(set(zs+[484.9,485.4,490.0,490.4]))
for a,b in zip(xs,xs[1:]):
    for c,d in zip(zs,zs[1:]):
        for p in polis(OUT.intersection(box(a,c,b,d))):
            if p.area>1e-4:
                for x,z in tri(p):gr+=[f(x),f(suelo(x,min(z,492.7499) if d<=492.75 else z)),f(z)]
pz=[]
for p,y in PIEZAS:
    for q in polis(p.intersection(OUT.buffer(-.02))):
        ext=[(f(x),f(z)) for x,z in q.exterior.coords[:-1]]
        pz.append(dict(y=y,t=[f(w) for v in tri(q) for w in v],b=[w for v in ext for w in v]))
arco=[[f(x),f(z),f(h)] for (x,z),h in zip(ARCO,ALT_ARCO)]
json.dump(dict(suelo=gr,piezas=pz,arco=arco),open(R+'real/explanada40.json','w'),separators=(',',':'));print(len(gr)//9,'tri suelo',len(pz),'peldaños')
