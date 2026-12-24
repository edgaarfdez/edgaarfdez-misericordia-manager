"""Suelo de la zona Puente · Noriega Varela · conservatorio · avenida de Galicia · Porta de Carlos V · aparcamiento de la ría.
Lectura directa en ejes de juego sobre la ortofoto PNOA (IGN, CC BY 4.0 scne.es, 0,15 m/px girada 21°), contrastada con Street View
(ago 2026, solo consulta). Unidades: metros de juego. Salidas: fase2/suelo42.json, fase2/aceras42.json, fase2/marcas42.json
python3 fase2/fuente/suelo.py"""
import json,math,os,subprocess
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles as cdt,STRtree,prepared,affinity
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
J=lambda f:json.load(open(R+f))
C=J('city.json');V=J('viario20.json');A=J('real/aceras40.json');M=J('real/marcas40.json')
SHORE=json.loads(subprocess.run(['node','--input-type=module','-e',"import d from './mapa368.mjs';console.log(JSON.stringify(d.shore))"],cwd=R,capture_output=True,text=True,check=True).stdout)
HUELLA={str(b[0]):b[1] for b in C['buildings']}
def polis(g):
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    return [p for q in getattr(g,'geoms',[]) for p in polis(q)]
def par(l,d):   # paralela; d>0 a la izquierda del sentido de la línea
    q=LineString(l).parallel_offset(abs(d),'left' if d>0 else 'right',join_style=2)
    return max(q.geoms,key=lambda g:g.length) if hasattr(q,'geoms') else q
# ---------------- Bordillos leídos en la ortofoto ----------------
ARCO=json.load(open(R+'real/explanada40.json'))['arco']
N1=[(-316.6,563.8),(-314.6,562.1),(-312,560.5),(-293,549.8),(-274,539),(-268,535.6),(-258,529.8),(-251.6,526.0),(-246.1,523.6),(-233.7,518.3),(-222.4,513.9),(-209.4,509.7),(-200,508.6),(-189.8,508.0),(-170,507.2),(-145.5,506.02)]
FRENTE=[(-145.5,506.02),(-120,505.77),(-100.6,505.77),(-92,505.97)]+[(x,z) for x,z,_ in ARCO if x>-91.9 and z>490.7]
FRENTE=[p for i,p in enumerate(FRENTE) if i<4 or p[0]>-91.9]
S1=[(-314.3,573.7),(-309,570.7),(-300,565.6),(-290,560),(-280,554.4),(-270,548.8),(-262,544.4),(-250,537.7),(-244,534.4),(-238,531.3),(-231,527.7),(-225,525),(-222,523.8),(-212,520.9),(-205,519.6),(-196.3,518.2),(-194.4,520.2),(-163.6,519.75),(-161.6,516.25),(-145,515.95),(-130,515.7),(-110,515.2),(-98,514.9),(-85,514.75),(-70,514.7),(-66,515.3),(-60.5,516.6),(-55,517.85),(-50,519.1),(-45.5,519.75),(-38,520),(-30,520.35),(-20,520.65),(-10,521),(0,521.6),(10,522.1),(20,522.65),(30,523.05),(38,523.5),(46,524.3),(52,525.6),(56.5,526.6),(62.2,527.2)]
N2=[(-62.45,490.7),(-62.5,493),(-62.15,496.2),(-61.15,498.3),(-59.6,500.7),(-57.2,503.35),(-54.2,505.8),(-50.8,508.2),(-47.3,509.75),(-43,510.95),(-38,511.55),(-30,511.95),(-20,512.45),(-4,512.95),(8,512.65),(16,512.35),(24,512.3),(32,512.45),(38,512.75),(43,513.15),(50,514.4),(56,515.8),(62.2,517.7)]
# el bordillo norte sigue, al este de x = 62, por el ya construido en 0.39
VIEJO=[];
for c,r,v in A['bordillos']:
    p=[(v[i]/1000,v[i+1]/1000) for i in range(0,len(v),3)];VIEJO.append(LineString(p))
NE=[(62.2,517.7),(70,521.0),(80,525.9),(86,528.9),(92,531.6),(98,534.6)]
def pega_viejo(p):
    q=Point(p);l=min(VIEJO,key=lambda g:g.distance(q));s=l.interpolate(l.project(q));return (s.x,s.y) if s.distance(q)<1.6 else p
NV=min((l for l in VIEJO if l.length>25),key=lambda g:g.distance(Point(80,525.7)))
_a,_b=NV.project(Point(62.4,517.8)),NV.project(Point(99,535));_s=sorted((_a,_b));NE=[NV.interpolate(_s[0]+(_s[1]-_s[0])*i/40) for i in range(41)];NE=[(q.x,q.y) for q in NE];NE=NE if NE[0][0]<NE[-1][0] else NE[::-1]
NE=[(x,z) for x,z in par(NE,.14 if par(NE,.14).distance(Point(80,500))<par(NE,-.14).distance(Point(80,500)) else -.14).coords];NE=NE if NE[0][0]<NE[-1][0] else NE[::-1]
AVE=Polygon(N1+FRENTE[1:]+[(-70.45,490.7),(-69.4,490.7)]+N2+S1[::-1]).buffer(0)
AVE=max(polis(AVE),key=lambda g:g.area)
# ---------------- Aparcamiento de la ría: una sola explanada de asfalto ----------------
S2=min(SHORE,key=lambda s:min(math.dist(p,(-54.64,487.37)) for p in s))
k0=min(range(len(S2)),key=lambda i:math.dist(S2[i],(-54.64,487.37)));k1=min(range(len(S2)),key=lambda i:math.dist(S2[i],(91.83,463.9)))
QUAY=S2[min(k0,k1):max(k0,k1)+1];QUAY=QUAY if QUAY[0][0]<0 else QUAY[::-1]
LQ=LineString(QUAY)
dentroQ=lambda d:(par(QUAY,d) if par(QUAY,d).distance(Point(10,480))<par(QUAY,-d).distance(Point(10,480)) else par(QUAY,-d))
MU=list(dentroQ(.12).segmentize(1.5).coords);MU=MU if MU[0][0]<MU[-1][0] else MU[::-1]
FN=[(-14.4,507.3),(-10,507.2),(10,507.2),(36,507.3),(46,507.6),(55,509.3),(62,511.7),(70,514.5),(76,517.4),(82,520.9),(90,525.2),(97.5,529.4),(101.5,531.8)]      # borde de la banda arbolada
VALLA=[(96.9,472.4),(113.2,505.6),(116.0,511.6),(110.3,524.2),(107.6,527.6),(102.6,533.4)]
LIM=[(-21,478.6),(-21.5,483.2),(-18.6,489),(-15.9,496),(-14.4,500.8)]            # arranque del firme junto al pabellón
MAR=Polygon([LIM[0]]+[(x,z) for x,z in MU if x>-22]+[(95.3,463.8)]+VALLA+FN[::-1]+LIM[::-1]).buffer(0)
MAR=max(polis(MAR),key=lambda g:g.area)
BANDA=Polygon(FN+[(102.6,533.4)]+par(NE,0.2 if par(NE,.2).distance(Point(80,500))<par(NE,-.2).distance(Point(80,500)) else -.2).coords[::-1] if False else FN+[(101.8,533.2)]+NE[::-1]+N2[::-1][:0]+[p for p in N2[::-1] if p[0]>-14.4]+[(-14.4,512.7)]).buffer(0)
# ---------------- Aceras y explanadas ----------------
FACH=[(-314.3,578.6),(-309.2,575.6),(-273,555.2),(-247,540.2),(-230,531.9),(-207.7,525.2),(-193.4,522.85),(-190,522.85),(-165,521.85),(-161,521.15),(-130,520.25),(-110,519.35),(-98,518.85),(-78.5,518.15),(-75.6,517.1),(-66,517.5),(-65.9,519.2),(-51.3,521.15),(-45,521.95),(-33,523.85),(-29.8,523.35),(-17,524.25),(0,525.5),(10,526.4),(29,528),(36.3,528.6),(36.5,525.4),(53.3,527.1),(62.2,528.2)]
SUR=Polygon(S1+FACH[::-1]).buffer(0)
MUELLE=[(-145.5,478.22),(-188.78,476.69),(-219.24,480.95),(-238.28,487.15),(-257.28,495.47)]
OESTE=[p for p in S2 if False]
S3=next(s for s in SHORE if any(math.dist(p,(-257.28,495.47))<.1 for p in s));i0=next(i for i,p in enumerate(S3) if math.dist(p,(-257.28,495.47))<.1)
W3=S3[i0:] if S3[i0+1][0]<S3[i0][0] else S3[:i0+1][::-1]
W3=[tuple(p) for p in W3 if p[0]>-352][1:]
XW=-343.5
JAR=Polygon([(x,z) for x,z in N1 if True][::-1]+[(-317.8,567.6),(-321.2,569.6),(-332,575.2),(XW,582)]+[(XW,545)]+[p for p in W3[::-1] if p[0]>XW]+MUELLE[::-1]+[(-145.5,506.02)]).buffer(0)
JAR=max(polis(JAR),key=lambda g:g.area)
PAB=Polygon([(-62.45,490.7)]+N2[1:]+[(62.2,517.7)][:0]).buffer(0) if False else None
RAMPA=box(-61.25,486.9,-46,491.6)          # salida del paso inferior: rasante propia (urbano25.js)
PABE=Polygon([(-61.2,490.7),(-54.2,486.95)]+[(x,z) for x,z in MU if -53.9<x<-20.9]+LIM+[(-14.4,512.75)]+[p for p in N2[::-1] if p[0]<-14.4]).buffer(0)
PABE=PABE.difference(RAMPA);PABE=max(polis(PABE),key=lambda g:g.area)
P=unary_union([g.buffer(.02) for g in (AVE,MAR,BANDA,SUR,JAR,PABE)]).buffer(.05).buffer(-.07)
P=Polygon(max(polis(P),key=lambda g:g.area).exterior)
NOTOCA=Polygon([(-145.5,470)]+[(-145.5,506.0)]+FRENTE[1:]+[(-70.45,490.7),(-70.45,470)])
P=P.difference(NOTOCA.buffer(-.01)).buffer(0);P=max(polis(P),key=lambda g:g.area)
CAL=unary_union([AVE,MAR]).intersection(P)
# ---------------- Materiales del suelo ----------------
CES=[[(float(x),float(z)) for x,z in p] for p in json.loads(open(R+'urbano25.js').read().split('cesped: ')[1].split(',\n  quiosco')[0].replace('\n',''))]
VERDES={4,6,7,9,11,15}
G3=[([(-286.4,522.7),(-283.5,521.1),(-279.0,529.5),(-281.9,531.1)],1),([(-288.1,529.9),(-285.3,528.3),(-283.0,532.3),(-285.8,533.9)],1),([(-296,528.6),(-293.2,527),(-291,530.8),(-293.8,532.4)],1),([(-298.9,536.1),(-296.2,534.6),(-293.9,538.5),(-296.6,540)],1),([(-305.5,534.7),(-302.8,533.2),(-298.8,540.9),(-301.5,542.5)],0),([(-324.8,546.8),(-322.2,545.3),(-318.2,553.4),(-320.9,555)],1),([(-340.1,560.9),(-337.3,559.4),(-335.2,563),(-338,564.6)],1),([(-299.6,546.2),(-281.5,535.6),(-279.4,539.2),(-297.6,549.9)],0),([(-325,561.5),(-304.5,549.5),(-302.4,553),(-322.8,565)],0),([(-341.5,570.8),(-328.5,563.4),(-326.4,567),(-339.4,574.4)],0)]
BEDS=[(p,1 if i in VERDES else 0) for i,p in enumerate(CES)]+G3
bed=lambda g:Polygon(g).buffer(0).buffer(-.02)
CV=unary_union([bed(p) for p,g in BEDS if g]).intersection(JAR);CS=unary_union([bed(p) for p,g in BEDS if not g]).intersection(JAR)
CIN=unary_union([Polygon(p).buffer(0).buffer(.12,join_style=2) for p,_ in BEDS]).difference(unary_union([CV,CS])).intersection(JAR)
CONS=Polygon(HUELLA['172224249'])
CORR=unary_union([LineString([p for p in N1 if p[0]>-246.5]).buffer(1.9,single_sided=False,cap_style=2)]).intersection(JAR)   # acera junto al aparcamiento
TERR=unary_union([Polygon([(-60.2,490.0),(-58.3,496.2),(-56.8,497.8),(-54.6,498.75),(-53.2,498.7),(-49.6,503.6),(-46.9,505.6),(-47.3,497.3),(-49.6,494.8),(-53.9,490.0)]),
  Polygon([(-44.2,506.7),(-44.4,496.6),(-38.6,493.6),(-27.5,488.6),(-19.2,487.9),(-15.9,496),(-14.9,499),(-14.9,508.4),(-39,507.9)])]).intersection(PABE)
ESC=Polygon([(-56.6,491.6),(-53.0,491.6),(-50.2,494.2),(-52.1,496.1)])
TERR=TERR.difference(ESC);LOSETA=Polygon([(-47.2,506.2),(-47.4,497.0),(-44.4,496.6),(-44.2,507.2)]).intersection(PABE)
HORM=PABE.difference(unary_union([TERR,ESC,LOSETA])).intersection(Polygon([(-61,470),(-14,460),(-14,497),(-38,497),(-44.4,497.2),(-47.4,497),(-53,498.8),(-61,490)]))
ACN=PABE.difference(unary_union([TERR,ESC,LOSETA,HORM]))
ARB=BANDA.intersection(Polygon([(-14.4,500),(-14.4,510.3),(15,510.35),(40,510.6),(48,511.9),(56,513.9),(62,515.5),(70,518.6),(80,523.4),(92,529.5),(101.8,534),(110,520),(60,500)]))
ACB=BANDA.difference(ARB)
SUE={'jardin':[JAR.difference(unary_union([CV,CS,CIN,CONS.buffer(-.3)]))],'laja':[SUR],'cesped':[CV],'seco':[CS,TERR,ARB],'cinta':[CIN],'gris':[ACN,ACB],'pieza':[LOSETA],'hormigon':[HORM]}
# ---------------- Vados y resaltes ----------------
VAD=[(-95.5,None,2.0),(-247.6,None,2.4),(-316.8,None,2.0),(59.2,None,3.0)]
def cerca(pts,x):
    l=LineString(pts);q=min((l.interpolate(s*.1) for s in range(int(l.length*10))),key=lambda q:abs(q.x-x));return (q.x,q.y)
VS=[(*cerca(S1,-95.8),2.0),(*cerca(S1,-243.5),2.4),(*cerca(S1,-313.2),1.6),(*cerca(S1,56.6),2.2),(*cerca(N1,-248.3),2.2),(*cerca(N1,-316.2),1.2),(*cerca(N2,59.6),2.6)]
def rebaje(x,z):
    r=0
    for a,b,w in VS:
        d=math.dist((x,z),(a,b))
        if d<w+1.4:r=max(r,1 if d<w else 1-(d-w)/1.4)
    return r
hk=lambda x,z:round(78-112*rebaje(x,z))                       # canto del bordillo
def hs(x,z):                                                       # acera: baja hacia el vado en 1,3 m
    d=min(CAL.exterior.distance(Point(x,z)) if CAL.geom_type=='Polygon' else CAL.boundary.distance(Point(x,z)),9)
    return round(78-112*rebaje(x,z)*max(0,1-d/1.3))
# ---------------- Triangulación en celdas de 8 m con costuras comunes ----------------
GRID=8
def cose(p,paso=2):
    def anillo(r):
        o=[]
        for a,b in zip(r.coords,r.coords[1:]):
            o.append(a[:2])
            for k in (0,1):
                if abs(a[k]-b[k])<1e-7 and abs(a[k]/GRID-round(a[k]/GRID))<1e-7:
                    j=1-k;s=1 if b[j]>a[j] else -1;t=(math.floor(a[j]/paso)+1)*paso if s>0 else (math.ceil(a[j]/paso)-1)*paso
                    while (b[j]-t)*s>1e-6:
                        if abs(t-a[j])>1e-6:o.append((a[0],t) if k==0 else (t,a[1]))
                        t+=s*paso
                    break
        return o
    return Polygon(anillo(p.exterior),[anillo(i) for i in p.interiors])
def tri(g):
    o=[]
    for q in polis(g):
        for t in cdt(q).geoms:
            if t.area>1e-4:o.append(list(t.exterior.coords)[:3])
    return o
def celdas(g):
    for p in polis(g):
        x0,z0,x1,z1=p.bounds
        for i in range(math.floor(x0/GRID),math.floor(x1/GRID)+1):
            for j in range(math.floor(z0/GRID),math.floor(z1/GRID)+1):
                for q in polis(p.intersection(box(i*GRID,j*GRID,(i+1)*GRID,(j+1)*GRID))):
                    if q.area>.003:yield cose(q)
cin=CAL.boundary.buffer(.15,cap_style=2,join_style=2).difference(CAL)
ZV=unary_union([Point(a,b).buffer(w+1.5) for a,b,w in VS])
suelos={}
for m,gs in SUE.items():
    g=unary_union(gs).intersection(P).difference(unary_union([cin,CAL,RAMPA]));o=suelos.setdefault(m,[])
    for q in celdas(g.difference(ZV)):
        for t in tri(q):o+=[w for x,z in t for w in (round(x*1000),round(z*1000),78)]
    v=g.intersection(ZV)
    if not v.is_empty:
        x0,z0,x1,z1=v.bounds;S=.5;pv=[q for q in polis(v)]
        for q0 in pv:
            a0,b0,a1,b1=q0.bounds
            for u in range(math.floor(a0/S),math.ceil(a1/S)):
                for w_ in range(math.floor(b0/S),math.ceil(b1/S)):
                    for s in polis(q0.intersection(box(u*S,w_*S,u*S+S,w_*S+S))):
                        if s.area>.001:o+=[w for t in tri(s) for x,z in t for w in (round(x*1000),round(z*1000),hs(x,z))]
calz=[w for q in celdas(CAL) for t in tri(q) for x,z in t for w in (round(x*1000),round(z*1000))]
# ---------------- Bordillos: acera a la izquierda del recorrido ----------------
bord=[]
def cadena(l,lado):
    l=LineString(l).segmentize(1.0);c=list(l.coords);m=len(c)//2;a,b=c[m-1],c[m];n=(-(b[1]-a[1]),b[0]-a[0]);L=math.hypot(*n);q=Point((a[0]+b[0])/2+n[0]/L*.4,(a[1]+b[1])/2+n[1]/L*.4)
    if CAL.contains(q):c=c[::-1]
    bord.append([0]+[w for x,z in c for w in (round(x*1000),round(z*1000),hk(x,z))])
cadena(N1,1);cadena(S1,1);cadena(N2,1);cadena(FN+[(102.4,532.4)],1);cadena(LIM[1:]+[(-14.4,507.3)],1)
# ---------------- Marcas ----------------
marcas=[[],[],[]]
def pinta(g,c=0):
    for q in polis(g.intersection(CAL.buffer(-.02))):
        for t in tri(q):marcas[c].extend(round(w*1000) for p in t for w in p)
def linea(l,w=.12,c=0,tr=None):
    l=LineString(l)
    if not tr:
        for q in celdas(l.buffer(w/2,cap_style=2,join_style=2)):pinta(q,c)
        return
    s=0
    while s<l.length:
        a=[l.interpolate(min(l.length,s+tr[0]*k/3)) for k in range(4)];pinta(LineString([(q.x,q.y) for q in a]).buffer(w/2,cap_style=2),c);s+=tr[0]+tr[1]
def flecha(x,z,t,L=4.2,giro=0):
    f=Polygon([(-L/2,-.075),(L*.12,-.075),(L*.12,-.27),(L/2,0),(L*.12,.27),(L*.12,.075),(-L/2,.075)]);pinta(affinity.translate(affinity.rotate(f,math.degrees(t),origin=(0,0)),x,z))
def dentroC(l,d):
    a=par(l,d);return a if CAL.contains(a.interpolate(.5,normalized=True)) else par(l,-d)
EN=list(dentroC(N2,.45).coords);linea([p for p in EN if p[0]<55.2])
CL=[(-66.3,490.7),(-66.3,497),(-66,501),(-64.5,504),(-62,506.7),(-59,509),(-55,511.4),(-51,513.5),(-47,514.7),(-42,515.3),(-30,515.9),(-15,516.35),(-4,516.6),(8,516.4),(20,516.15),(28,516.2),(36,516.6),(43,517.1),(50,518.8),(53.6,519.6)]
linea(CL)
ES=[(-69,514.45),(-66,514.95),(-60.5,516.2),(-55,517.45),(-50,518.7),(-45.5,519.3),(-38,519.55),(-30,519.9),(-20,520.2),(-10,520.55),(0,521.15),(10,521.65),(20,522.2),(30,522.6),(38,523.05),(46,523.85),(51.6,525)];linea(ES)
linea([(-5,519.75),(19,519.62)],.12,0,(1.6,1.3));linea([(19,519.62),(30,519.95),(40,520.35),(46,520.95),(52.4,522)])
flecha(-30,517.9,0.02);flecha(25,521.0,.06,3.6);flecha(-27.5,514.1,math.pi+.03,3.4)
linea([(-50.4,518.6),(-51.1,519.7)],.35)
# línea de separación del carril y las dársenas de carga del lado de los edificios
linea([(-231,526.9),(-222,522.95),(-212,520.2),(-205,518.95),(-196.4,517.55),(-190,516.95),(-164,516.75),(-160,515.75)],.1,0,(1,.9))
linea([(-138,515.1),(-110,514.55),(-98.8,514.3)],.1,1);linea([(-94,514.25),(-70.6,514.2)],.1,1)
# aparcamiento: fila de la ría y fila del pabellón (las del centro ya estaban en marcas40)
for i in range(9):
    x=-19.3+i*1.09;z=485.0+i*2.45
    linea([(x,z),(x+4.6,z-2.0)],.1)
pinta(Point(102.6,522).buffer(2.65).difference(Point(102.6,522).buffer(2.5)))
# ---------------- Recorte de lo antiguo ----------------
idx=[];resto=[];PP=prepared.prep(P)
for s,(n,k,h,v) in enumerate(V['surfaces']):
    for i in range(0,len(v),6):
        t=Polygon([(v[i+j]/1000,v[i+j+1]/1000) for j in(0,2,4)])
        if t.area<1e-5 or not PP.intersects(t) or t.intersection(P).area<1e-4:continue
        idx.append(f'{s}:{i}');q=[round(w*1000) for r in tri(t.difference(P)) for p in r for w in p]
        if q:resto.append([n,k,h,q])
def plano3(t):
    (x0,z0,h0),(x1,z1,h1),(x2,z2,h2)=t;d=(x1-x0)*(z2-z0)-(x2-x0)*(z1-z0)
    if abs(d)<1:return lambda x,z:h0
    a=((h1-h0)*(z2-z0)-(h2-h0)*(z1-z0))/d;b=((x1-x0)*(h2-h0)-(x2-x0)*(h1-h0))/d;return lambda x,z:round(h0+a*(x-x0)+b*(z-z0))
A2=dict(A);A2['pavimento']=[];n0=0
for m,a,v in A['pavimento']:
    o=[]
    for i in range(0,len(v),9):
        t=[tuple(v[i+j:i+j+3]) for j in (0,3,6)];g=Polygon([(x/1000,z/1000) for x,z,_ in t])
        if not PP.intersects(g) or g.intersection(P).area<1e-4:o+=v[i:i+9];continue
        n0+=1;f=plano3(t)
        for r in tri(g.difference(P)):o+=[w for x,z in r for w in (round(x*1000),round(z*1000),f(x*1000,z*1000))]
    if o:A2['pavimento'].append([m,a,o])
A2['calzada']=[]
for v in A['calzada']:
    o=[]
    for i in range(0,len(v),6):
        g=Polygon([(v[i+j]/1000,v[i+j+1]/1000) for j in(0,2,4)])
        if g.area<1e-6:continue
        if not PP.intersects(g) or g.intersection(P).area<1e-4:o+=v[i:i+6]
        else:o+=[round(w*1000) for r in tri(g.difference(P)) for p in r for w in p]
    A2['calzada'].append(o)
A2['bordillos']=[]
Pk=prepared.prep(P.buffer(-.12));quit_=0
for c,r,v in A['bordillos']:
    q=[tuple(v[i:i+3]) for i in range(0,len(v),3)];act=[q[0]];alguno=False
    for a,b in zip(q,q[1:]):
        if Pk.contains(Point((a[0]+b[0])/2000,(a[1]+b[1])/2000)):
            quit_+=1;alguno=True
            if len(act)>1:A2['bordillos'].append([0,r,[w for p in act for w in p]])
            act=[b]
        else:act.append(b)
    if len(act)>1:A2['bordillos'].append([0 if alguno else c,r,[w for p in act for w in p]])
# marcas conservadas: frente de la explanada (x<-69), paso de peatones de la avenida y plazas del aparcamiento
M2=[[],[],[]]
LS=LineString(S1);azul=0
def conserva(x,z):
    if z<505 and x>-24:return True
    if x<-69:return LS.distance(Point(x,z))>(2.6 if x>-244.4 and x<-226 else 1.2) or -98.6<x<-93 or x<-300 or -250.6<x<-244.4
    if x>62.2:return True
    return 53<x and z>514.5
for c,v in enumerate(M['t']):
    for i in range(0,len(v),6):
        x,z=sum(v[i:i+6:2])/3000,sum(v[i+1:i+6:2])/3000;k=c
        if PP.contains(Point(x,z)):
            if not conserva(x,z):continue
            if x<-128 and c==0 and z>500 and LS.distance(Point(x,z))>5.6 and not(-257<x<-243) and not(-231<x<-225.5) and x>-309:k=2;azul+=1
        M2[k]+=v[i:i+6]
json.dump(A2,open(R+'fase2/aceras42.json','w'),separators=(',',':'));json.dump({'t':M2},open(R+'fase2/marcas42.json','w'),separators=(',',':'))
f2=lambda p:[[round(x,2),round(z,2)] for x,z in p]
D=dict(ambito=f2(P.exterior.simplify(.02).coords[:-1]),indices=idx,resto=resto,suelos=suelos,calzada=calz,marcas=marcas,bordillos=bord,
  borde=[f2([(-130.2,478.99)]+MUELLE[1:]+W3),f2(QUAY)],muelle=f2(MUELLE),oeste=f2([MUELLE[-1]]+W3),quay=f2(QUAY),parterres=[f2(p) for p,_ in BEDS],verdes=[g for _,g in BEDS],banda=f2(FN),escalera=f2(ESC.exterior.coords[:-1]))
json.dump(D,open(R+'fase2/suelo42.json','w'),separators=(',',':'))
print('ámbito',round(P.area),'m²','calzada',round(CAL.area),{m:round(unary_union(g).area) for m,g in SUE.items()},'antiguos',len(idx),'aceras partidas',n0,'bordillos retirados',quit_,'azules',azul,[os.path.getsize(R+'fase2/'+f)//1024 for f in('suelo42.json','aceras42.json','marcas42.json')],'KB')
import pickle;pickle.dump(dict(P=P,CAL=CAL,SUE=SUE,VS=VS),open('/tmp/suelo42.pkl','wb'))
