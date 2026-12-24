"""Avenida de Ferrol (LU-540) y paseo de poniente, cuadrículas D1 a H1. Lectura sobre la ortofoto PNOA (IGN, CC BY 4.0 scne.es),
tres recortes de 100 × 140 m a 0,219 m/px, contrastada con Street View (jul 2026, solo consulta).
Salida: mise41/poniente41.json   ·   python3 mise41/fuente/poniente.py   (después de suelo.py)"""
import json,math,os
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles as cdt,STRtree
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
C=json.load(open(R+'city.json'));V=json.load(open(R+'viario20.json'));S=json.load(open(R+'mise41/suelo41.json'))
REC={1:(612610,4835470),2:(612580,4835330),3:(612580,4835190)}
def T(k,*p):
    o=[]
    for a,b in p:
        e=REC[k][0]+(a-272)*.21875-612721.259;n=REC[k][1]-b*.21875-4835578.943;o.append((.362*e+.93218*n,.93218*e-.362*n))
    return o
def polis(g):
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    return [p for q in getattr(g,'geoms',[]) for p in polis(q)]
# borde de calzada del lado de la ría (A) y del lado de tierra con el aparcamiento (B)
A=T(1,(722,15),(700,60),(672,130),(640,205),(607,275),(575,345),(545,425),(522,495),(505,560),(492,640))+T(2,(625,20),(617,80),(608,150),(593,240),(578,330),(563,420),(548,510),(534,590))+T(3,(525,5),(518,60),(505,130),(495,200),(489,260),(490,330),(500,400),(522,460))
B=T(1,(676,0),(660,40),(637,90),(612,160),(583,225),(560,280),(530,345),(502,410),(478,470),(458,540),(443,630))+T(2,(570,40),(556,110),(545,200),(533,290),(515,360),(503,440),(492,540))+T(3,(476,10),(463,80),(452,150),(443,220),(441,290),(450,360),(466,440),(478,480))
PI=T(1,(729,165),(690,205),(650,245),(610,300),(585,350),(560,410),(540,480),(522,560),(510,630))+T(2,(638,60),(628,130),(614,200),(600,290),(590,370),(575,460),(560,560))+T(3,(541,10),(535,60),(520,130),(508,210),(505,260),(512,310),(525,370),(536,430),(540,473))
PO=T(1,(745,170),(729,185),(700,215),(662,260),(625,315),(598,370),(577,425),(556,495),(540,570),(528,630))+T(2,(655,60),(645,130),(632,210),(618,290),(605,370),(592,460),(577,560))+T(3,(559,10),(553,60),(543,130),(531,210),(527,260),(534,310),(546,370),(558,430),(567,463))
SETOS=[T(1,(588,360),(573,385),(560,410)),T(1,(545,450),(527,495),(512,545)),T(1,(520,562),(507,600),(495,640))+T(2,(640,0),(628,70))[1:],T(2,(622,75),(614,150),(606,230)),T(2,(603,248),(592,295),(580,342)),T(2,(584,362),(565,425)),T(2,(574,435),(561,484),(547,533)),T(3,(540,0),(526,65))]
FAR=T(1,(646,96),(617,178),(588,250),(556,306),(530,340),(500,412),(474,486))+T(2,(583,120),(563,232),(545,345),(530,457),(513,567))+T(3,(495,35),(474,152),(473,272),(487,392))
ARB=T(1,(462,205),(500,215),(545,240),(450,240),(485,255),(530,320),(455,285),(490,300),(450,330),(480,345),(515,345),(455,372),(490,385),(425,460),(455,450),(480,455),(445,485),(560,180))+T(2,(432,225),(415,255),(500,270),(515,290),(490,310),(470,345),(495,378),(515,140),(460,120),(490,420),(486,480),(482,530))+T(3,(452,45),(405,275),(386,205),(425,340))

# Empalme con la calzada ya medida al este de x = -135: las líneas se llevan a su cota en 18 m
def empalma(l,z1,largo=18):
    L=LineString(l).segmentize(2);z0=L.intersection(LineString([(-135,-60),(-135,120)])).y
    return [(x,z+(z1-z0)*max(0,min(1,(x+135+largo)/largo))) for x,z in L.coords]
A0=list(A);A=empalma(A,29.45);B=empalma(B,15.95)
PI=[(-134.9,42.7)]+PI;PO=[(-134.9,46.6)]+PO
BORDE=Polygon(C['edge']).buffer(-.6)
pol=lambda a,b:Polygon(list(a)+list(b)[::-1]).buffer(0)
la=LineString(A);lb=LineString(B)
def fuera(l,d):   # paralela hacia tierra (z menor)
    q=[LineString(l).parallel_offset(d,x,join_style=2) for x in('left','right')];q=min(q,key=lambda g:g.interpolate(.5,normalized=True).y);q=max(q.geoms,key=lambda g:g.length) if hasattr(q,'geoms') else q;c=list(q.coords);return c if c[0][0]>c[-1][0] else c[::-1]
TIRA=pol(fuera(B,1.6),[(x,z) for x,z in PO])
ZONA=TIRA.buffer(5).intersection(box(-600,-100,-135,400))
VIA=('acera','borde','asfalto','pintura','plazas','parking')
idx=[];U=[]
tris=[(s,i,n,h,k,Polygon([(v[i+j]/1000,v[i+j+1]/1000) for j in(0,2,4)])) for s,(n,k,h,v) in enumerate(V['surfaces']) for i in range(0,len(v),6)]
tris=[t for t in tris if t[5].area>1e-5 and t[5].intersects(ZONA)]
for t in tris:
    if t[2] in VIA:U.append(t[5].buffer(.01))
P=unary_union([TIRA,unary_union(U).intersection(ZONA)]).buffer(.15).buffer(-.05).intersection(box(-600,-100,-135,400)).intersection(BORDE)
P=max(polis(P),key=lambda g:g.area);P=Polygon(P.exterior).simplify(.03).buffer(0)
G=8
def celdas(g):
    x0,z0,x1,z1=g.bounds
    for i in range(int(x0//G),int(x1//G)+1):
        for j in range(int(z0//G),int(z1//G)+1):
            for q in polis(g.intersection(box(i*G,j*G,i*G+G,j*G+G))):
                if q.area>.004:yield q.segmentize(2)
def tri(g):
    o=[]
    for q in polis(g):
        for t in cdt(q).geoms:
            if t.area>1e-4:o.append([w for p in list(t.exterior.coords)[:3] for w in (round(p[0]*1000),round(p[1]*1000))])
    return o
resto=[]
for s,i,n,h,k,t in tris:
    if not t.intersects(P) or t.intersection(P).area<1e-4:continue
    idx.append(str(s)+':'+str(i))
    r=t.difference(P);r=r.intersection(box(-700,-300,-135,400)) if t.bounds[2]>-135 else r
    v=[w for q in tri(r) for w in q]
    if v:resto.append([n,k,h,v])
CAL=pol(A,B).intersection(P);CIN=la.buffer(.152,single_sided=False,cap_style=2).intersection(pol(A,PI).buffer(.01))
PASEO=pol(PI,PO).intersection(P)
VERDE=P.difference(CAL).difference(PASEO).difference(CIN)
MAR=VERDE.intersection(pol(A,PI).buffer(.3));TIERRA=VERDE.difference(MAR)
def h3(g,h):return [w for q in celdas(g) for t in tri(q) for j in (0,2,4) for w in (t[j],t[j+1],h)]
def m2(g):return [w for q in polis(g.intersection(CAL.buffer(-.02))) for t in tri(q) for w in t]
suelos={'hormigon':h3(PASEO,78),'cesped':h3(MAR,78),'prado':h3(TIERRA,-50)}
calzada=[w for q in celdas(CAL) for t in tri(q) for w in t]
# --- Marcas: borde continuo de la ría, eje continuo y línea discontinua que separa el aparcamiento ---
def par(l,d):return fuera(l,d)
marcas=[]
def linea(l,w=.12,tr=None):
    l=LineString(l)
    if not tr:marcas.extend(m2(l.buffer(w/2,cap_style=2)));return
    s=0
    while s<l.length:
        a=[l.interpolate(min(l.length,s+tr[0]*k/3)) for k in range(4)];marcas.extend(m2(LineString([(q.x,q.y) for q in a]).buffer(w/2,cap_style=2)));s+=tr[0]+tr[1]
linea(empalma(par(A0,.75),27.55));linea(empalma(par(A0,4.15),23.85));linea(empalma(par(A0,7.6),21.39),.14,(2,1.1))
kerb=[p for p in la.segmentize(1.2).coords if p[0]<-135.0 and BORDE.contains(Point(p))][::-1]
bord=[[0]+[w for x,z in kerb for w in (round(x*1000),round(z*1000),78)]]
den=lambda l:[[round(x,2),round(z,2)] for x,z in l if x<-135.5 and BORDE.buffer(-.5).contains(Point(x,z))]
def rumbo(p):   # hacia la calzada
    q=la.interpolate(la.project(Point(p)));return round(math.atan2(q.y-p[1],q.x-p[0]),3)
def afuera(p):    # el fuste queda 40 cm fuera del borde de la calzada
    q=lb.interpolate(lb.project(Point(p)));a=la.interpolate(la.project(q));d=q.distance(a);return (q.x+(q.x-a.x)/d*.4,q.y+(q.y-a.y)/d*.4)
D=dict(ambito=[[round(x,2),round(z,2)] for x,z in P.exterior.coords[:-1]],indices=idx,resto=resto,suelos=suelos,calzada=calzada,marcas=[marcas],bordillos=bord,balaustrada=den(LineString(PO).segmentize(2.2).coords),
 setos=[den(LineString(q).segmentize(1).coords) for q in SETOS],farolas=[p+[rumbo(p)] for p in den([afuera(q) for q in FAR])],arboles=den(ARB))
json.dump(D,open(R+'mise41/poniente41.json','w'),separators=(',',':'))
print('ámbito',round(P.area),'m²  calzada',round(CAL.area),'paseo',round(PASEO.area),'verde',round(VERDE.area),'triángulos antiguos',len(idx),'restos',sum(len(r[3])//6 for r in resto),'farolas',len(D['farolas']),'árboles',len(D['arboles']),os.path.getsize(R+'mise41/poniente41.json')//1024,'KB')
