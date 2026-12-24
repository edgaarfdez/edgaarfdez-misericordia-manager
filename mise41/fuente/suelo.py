"""Suelo de la orilla de la Misericordia, leído sobre la ortofoto PNOA (IGN, CC BY 4.0 scne.es) y contrastado con Street View (jul-ago 2026).
Es la fuente editable. Salida: mise41/suelo41.json   ·   python3 mise41/fuente/suelo.py   (shapely, numpy, mapbox_earcut)
Las lecturas están en píxeles de seis recortes de la ortofoto girados a ejes del juego; T(recorte) los pasa a metros (x, z)."""
import json,math,os,sys
import numpy as np,mapbox_earcut as ec
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.ops import unary_union,linemerge,polygonize
from shapely import affinity,prepared
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
V=json.load(open(R+'viario20.json'));C=json.load(open(R+'city.json'))
REC={1:(45,-30,13),2:(50,105,12),3:(170,-110,11),4:(175,50,12),5:(262,-50,11),6:(10,225,13)}   # x superior, z izquierda, px/m
def T(k,*p):x,z,s=REC[k];return [(round(x-b/s,3),round(z+a/s,3)) for a,b in p]
def pol(*tr):return Polygon([q for t in tr for q in t]).buffer(0)
def polis(g):
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    return [p for q in getattr(g,'geoms',[]) for p in polis(q)]
def suave(g,n=2):
    c=list(g.exterior.coords)[:-1]
    for _ in range(n):
        o=[]
        for a,b in zip(c,c[1:]+c[:1]):
            d=math.dist(a,b);q=min(.25,2.0/d) if d else .25
            o+=[(a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q),(b[0]+(a[0]-b[0])*q,b[1]+(a[1]-b[1])*q)]
        c=o
    return Polygon(c).buffer(0)
def capa(ts,h=None):
    o=[]
    for n,c,hh,v in V['surfaces']:
        if n in ts and (h is None or hh==h):
            for t in np.array(v,float).reshape(-1,3,2)/1000:
                if t[:,1].min()<330:
                    p=Polygon(t)
                    if p.area>1e-6:o.append(p.buffer(.004))
    return unary_union(o).buffer(-.002)
# ---------------- Ámbito: tierra de esta orilla entre x=-135 y el límite norte, hasta la entrada del puente (z=299) ----------------
muro_paseo=T(5,(1510,-200),(1510,0),(1512,150),(1530,250),(1570,400),(1610,520),(1650,650),(1700,770),(1752,880))+T(4,(830,150),(900,330),(960,470),(1010,590),(1068,700),(1120,795),(1200,930),(1260,1040),(1340,1170),(1440,1310),(1560,1470),(1680,1610))+T(2,(1060,165),(1130,205),(1190,260),(1290,350),(1400,450),(1530,560),(1640,660),(1740,748))+T(6,(455,400),(585,490),(715,570),(845,655),(975,740),(1010,752))
muro_ria=[(-34.78,122.2),(-37.4,140),(-41.8,155),(-46.2,170),(-49.6,190),(-51.9,205),(-54.4,225),(-57.4,245),(-59.0,262),(-61.0,280),(-62.6,299)]   # pretil de la LU-540 sobre la marisma
senda=T(1,(1820,1175),(1690,1390),(1560,1590),(1420,1780),(1215,1950))   # paseo peatonal del parque: borde de la ría
OESTE=[(-135,75),(-135,-75),(-70,-92),(35,-110),(262,-110)]
M=Polygon([p for p in muro_paseo if p[1]<299]+[(-48.3,299)]+[(-62.6,299)]+muro_ria[::-1]+T(2,(180,1040),(120,1090),(0,1270))+[(-60,96),(-75,87.5),(-105,69),(-135,55)]+OESTE[1:]).buffer(0)
VIEJA=box(47,-120,262,60).union(box(22,-120,60,-12))             # calles ya medidas: se conserva su traza
A0=capa(['asfalto','parking','plazas','pintura'],61)
# ---------------- Calzada nueva: ámbito menos manzanas ----------------
A1=pol(T(1,(-900,520),(-527,340),(-350,299),(-60,254),(20,240),(38,190),(58,160),(85,158),(270,160),(350,172),(402,206),(436,262),(472,350),(520,440),(560,510),(598,588),(622,650),(626,705),(606,760),(590,830),(575,900),(560,980),(540,1060),(520,1130),(503,1190),(480,1245),(445,1305),(415,1345),(392,1385),(355,1480),(318,1580),(283,1690),(245,1785),(205,1900),(185,1950),(30,2340),(-900,2340)))
B1=pol(T(1,(480,1437),(508,1414),(560,1402),(610,1405),(640,1420),(655,1450),(663,1500),(664,1560),(636,1592),(632,1950),(630,2340),(115,2340),(270,1950),(310,1840),(370,1720),(400,1620),(440,1520)))
C1=pol(T(1,(762,2340),(765,1950),(770,1600),(776,1450),(790,1330),(812,1270),(850,1160),(880,1080),(905,1000),(928,935),(960,890),(1010,862),(1080,836),(1160,818),(1230,825),(1400,868),(1540,903),(1700,933)),T(2,(60,948),(240,990),(420,1030),(600,1070),(780,1108),(1100,1172),(1400,1214)),T(6,(325,838),(520,856),(850,908),(962,922)),[(-61.6,299),(-75,299),(-160,200),(-160,60)])
cN=T(1,(508,0),(535,90),(570,200),(610,330),(645,420),(700,500),(770,570),(850,625),(940,660),(1050,690),(1140,715),(1250,730),(1400,765),(1560,795),(1700,825))+T(2,(60,842),(240,890),(420,945),(560,985),(700,1025),(900,1072),(1020,1095),(1140,1115),(1300,1138),(1465,1150))
cR=T(2,(1520,1132),(1560,1092),(1583,1035),(1588,985),(1567,930),(1532,890),(1490,855),(1440,812),(1402,778),(1372,752))
park=T(2,(1330,790),(1238,835),(1112,885),(935,958),(836,722),(822,692),(1140,597))
avW=T(2,(1185,603),(1190,575),(1140,510),(1050,420),(935,300),(850,200),(760,85))+T(4,(1500,1680),(1440,1610),(1310,1460),(1190,1310),(1075,1140),(970,970),(880,790),(780,580),(690,380),(610,180),(540,0))+T(5,(1662,1095),(1580,920),(1500,745),(1445,640),(1400,560),(1335,400),(1270,200),(1215,20),(1190,-60))
D1=pol(cN,cR,park,avW,[(262,20),(262,-20),(47,-20),(47,9)])
avE=T(5,(1425,-60),(1425,0),(1425,200),(1435,300),(1470,430),(1520,570),(1590,730),(1660,880),(1740,1040))+T(4,(640,0),(710,180),(790,370),(870,540),(950,700),(1040,880),(1110,1010),(1180,1120),(1290,1260),(1420,1430),(1530,1560))+T(2,(795,0),(880,110),(960,215),(1025,290),(1130,385),(1260,505),(1400,625),(1520,722),(1640,818))+T(6,(325,450),(455,545),(585,640),(650,690),(750,745),(850,795),(900,812),(962,818))
P1=pol(avE,[(-53,299),(-48.3,299)],[p for p in muro_paseo if p[1]<299][::-1]).buffer(.02)
I1=pol(T(1,(705,893),(750,885),(782,890),(795,925),(785,990),(768,1060),(750,1115),(722,1148),(690,1156),(662,1145),(648,1118),(645,1080),(652,1030),(665,970),(685,920)))
I2=pol(T(6,(245,530),(262,526),(330,580),(375,610),(373,642),(345,692),(320,720),(290,723),(262,702),(248,665),(243,600)))
I3=pol(T(6,(445,665),(500,680),(550,745),(440,738)))
I4=pol(T(5,(1262,-40),(1265,0),(1300,95),(1330,108),(1343,95),(1345,0),(1345,-40)))
rd=lambda p,r=.5:p.buffer(-r).buffer(r*1.7).buffer(-r*.7)
F1=pol(T(1,(-900,75),(0,62),(230,62),(300,54),(338,28),(350,-10),(352,-60),(-900,-60)))
A1,B1,C1,D1,P1=[suave(max(polis(q),key=lambda g:g.area)) for q in (A1,B1,C1,D1,P1)];P1=P1.buffer(.02)
ISLAS=[suave(I1),suave(I2),rd(I3,.25),I4]
NUEVA=M.difference(VIEJA)
manz=unary_union([F1,A1,B1,C1,D1,P1]+ISLAS)
CAL=NUEVA.difference(manz)
# Rúa da Misericordia al norte: aceras de 2 m medidas desde la fachada; el resto del ancho es calzada con aparcamiento en línea
kE=[(47,8.3),(60,3.5),(72,-1.0),(83.5,-4.9),(85.2,-5.4),(115,-15),(131,-20.4),(146.4,-25.3),(177.5,-35.3),(194.1,-40.7),(209.2,-46.2),(230,-54.5),(262,-68)]
kW=[(262,-82),(222,-64),(212.8,-59.3),(201.6,-54.3),(188.2,-49.6),(183.6,-48.2),(170,-43.9),(161.5,-41.4),(149,-37.9),(141,-34.6),(128,-32),(113.5,-28.4),(107.2,-27.6),(101,-30),(95.8,-28.2),(93,-26.8),(82,-20.0),(76,-13.6),(60,-7.2),(47,-2.9)]
RM=Polygon(kE+kW).buffer(0)
sec=A0.intersection(VIEJA).intersection(M).buffer(.35,join_style=2).buffer(-.35,join_style=2)
lat=sec.difference(box(40,-34,262,60).intersection(Polygon([(40,14),(262,-54),(262,60),(40,60)]).buffer(0)))
CAL=CAL.union(RM.intersection(M)).union(lat.difference(Polygon([(40,12),(262,-58),(262,60),(40,60)])))
# Travesía Ecce Homo junto al Pazo: explanada de aparcamiento hasta el pie del muro y acera de laja (recorte de 14 px/m)
T4=lambda *p:Polygon([(45-b/14,a/14-80) for a,b in p]).buffer(0)
CAL=CAL.union(T4((365,140),(400,128),(450,112),(560,108),(750,95),(900,80),(957,66),(957,172),(870,178),(800,184),(778,200),(768,262),(420,314),(205,338),(178,212),(365,204))).difference(T4((768,264),(778,200),(800,184),(870,178),(957,172),(957,264)))
CAL=CAL.buffer(.05).buffer(-.05).intersection(M)
CAL=unary_union([Polygon(p.exterior,[r for r in p.interiors if Polygon(r).area>4]) for p in polis(CAL) if p.area>6])
ED=unary_union([Polygon(b[1]).buffer(0) for b in C['buildings'] if len(b[1])>2 and b[3]<330])
SUELO=M.difference(CAL)
# ---------------- Usos del suelo, de menor a mayor prioridad ----------------
L=[]
def usa(mat,g,giro=0):L.append((mat,g.buffer(0),giro))
usa('prado',M)
# aceras: franja junto al bordillo, ancho leído en cada tramo
bord=CAL.boundary
def franja(eje,d):return LineString(eje).buffer(d,cap_style=2,join_style=2)
pr=lambda *p:LineString(list(p))
usa('hidraulica',CAL.buffer(1.95,join_style=2).intersection(D1.union(box(20,-120,262,60))))
usa('hidraulica',CAL.buffer(2.75,join_style=2).intersection(D1).intersection(box(-60,30,4,182)))
usa('hidraulica',CAL.buffer(1.75).intersection(A1))
usa('hidraulica',CAL.buffer(1.6).intersection(B1))
usa('hidraulica',CAL.buffer(1.0).intersection(C1).intersection(box(-70,104,-20,299)))
usa('hidraulica',C1.intersection(box(-80,124,-20,299)))
usa('bicolor',CAL.buffer(2.1).intersection(pol(T(1,(170,1960),(300,1600),(200,1500),(60,1960),(-60,2340),(30,2340))).union(pol(T(1,(645,1500),(600,1500),(600,2340),(640,2340))))))
# entre calzada y fachadas de la Rúa da Misericordia todo es acera
acN=Polygon([(47,-1),(262,-50),(262,-30),(230,-20),(47,40)]).buffer(0)
usa('hormigon',Polygon([(60.8,4.4),(85.8,-3.4),(93,21),(68.7,28.2)]))
usa('hidraulica',LineString([(39,11.5),(60.8,4.4),(85.8,-3.4),(115.6,-13),(131.7,-18.4),(147,-23.3),(178,-33.3),(194.7,-38.7),(209.8,-44.2),(262,-66)]).buffer(6,cap_style=2,single_sided=True).union(LineString([(39,11.5),(60.8,4.4),(85.8,-3.4),(115.6,-13),(131.7,-18.4),(147,-23.3),(178,-33.3),(194.7,-38.7),(209.8,-44.2),(262,-66)]).buffer(.3)).intersection(Polygon([(39,0),(39,12),(262,-60),(262,-90)])))
usa('hidraulica',Polygon([(44.5,-14),(81.5,-26),(92.9,-29.7),(96,-31),(96,-24),(47,-1),(41,-4),(37,-10)]).buffer(.3))          # plaza de la magnolia delante de Ecce Homo
usa('hidraulica',unary_union([Polygon(p).buffer(2.6,join_style=2) for p in ([(41,-16),(44.5,-14),(81.5,-26),(98,-41),(114.3,-75),(89,-68),(43,-53),(38.4,-46.7)],[(108.6,-35),(112.9,-30.3),(136.4,-37.5),(161,-43),(183.4,-50),(176.8,-95.6),(159,-89.9),(135.8,-81.8),(120.9,-57.3)],[(36.5,-69.6),(39.5,-67.7),(87.8,-83.4),(82.9,-98.6),(35.6,-83.2)],[(181.2,-97),(187.6,-51.5),(207.8,-64.7),(219,-70),(213,-112),(194,-110)])]))
usa('hidraulica',CAL.buffer(2).intersection(F1))
usa('laja',pol(T(1,(-10,206),(265,204),(330,222),(348,208),(300,182),(100,178),(-10,180))))                                              # empedrado de laja al pie del muro de la Travesía Ecce Homo
# Conjunto de la capilla
usa('atrio',pol(T(1,(505,395),(560,510),(622,650),(640,720),(500,690),(500,520))))
usa('atrio',CAL.buffer(3.4).intersection(pol(T(1,(505,395),(470,340),(640,640),(640,720),(500,700)))))
usa('jabre',pol(T(1,(280,325),(470,322),(520,398),(505,402),(305,392),(280,400))))
usa('jabre',pol(T(1,(160,640),(520,645),(640,655),(618,745),(560,712),(350,668),(150,690))))                                      # camino entre la capilla y la villa
usa('losaclara',pol(T(1,(238,692),(500,692),(580,716),(530,955),(395,905),(192,835))))
usa('cesped',pol(T(1,(440,712),(500,722),(488,752),(435,738))));usa('cesped',pol(T(1,(508,715),(575,722),(562,752),(500,762))));usa('cesped',pol(T(1,(556,778),(545,884),(462,848),(500,795))))
usa('hormigon',pol(T(1,(240,1285),(395,1335),(385,1395),(345,1452),(215,1410))))                                                 # antepatio de la nave
usa('hormigon',CAL.buffer(6.2).intersection(A1).intersection(box(-60,-1,-9.6,18)))
usa('hormigon',pol(T(1,(560,975),(505,1130),(425,1320),(392,1330),(520,980))))                                                   # acera cementada ante las naves
usa('losaclara',pol(T(1,(465,1455),(560,1430),(640,1468),(560,1740),(530,1800),(385,1685),(440,1535))));usa('cesped',pol(T(1,(480,1440),(560,1412),(640,1440),(625,1475),(560,1450))))
# Centro de día y casas
usa('hormigon',pol(T(1,(545,150),(560,150),(655,420),(770,540),(790,556),(850,500),(812,418),(650,400),(560,140))))
usa('cesped',pol(T(1,(745,212),(912,165),(1022,455),(792,552),(835,470),(832,360))))
usa('hormigon',pol(T(1,(880,-60),(945,-60),(1045,265),(1155,560),(1262,520),(1235,645),(1118,688),(1000,470),(1050,395),(960,180))))
usa('hormigon',pol(T(3,(1180,925),(1440,850),(1500,1000),(1560,1190),(1520,1120),(1260,1190))))
usa('cesped',pol(T(1,(1270,570),(1400,500),(1450,480),(1545,785),(1350,745),(1275,680),(1240,640))))
usa('cesped',pol(T(1,(800,555),(1010,475),(1100,680),(1040,665),(925,630),(850,600))))
usa('hormigon',pol(T(1,(955,170),(1000,170),(1060,300),(1120,560),(1060,470),(1030,395))))
# Colegio
usa('tierra',pol(T(4,(60,1010),(20,690),(705,475),(960,985),(1050,1130),(960,1110),(600,1090),(600,1500),(330,1560),(180,1300))))
usa('prado',pol(T(4,(20,690),(705,475),(880,820),(700,900),(130,1000))))
usa('hormigon',pol(T(4,(640,1210),(940,1130),(1050,1140),(1200,1352),(1110,1430),(930,1560),(870,1500),(760,1400))))
usa('hormigon',pol(T(2,(60,70),(230,30),(440,-20),(560,90),(790,440),(860,600),(935,860),(800,870),(560,905),(500,745),(330,480),(130,460),(70,330))))
usa('pista',pol(T(2,(85,600),(340,482),(515,745),(240,852),(120,650))))
usa('tierra',pol(T(2,(0,600),(85,602),(245,860),(420,925),(560,970),(700,1010),(860,1050),(935,1070),(930,960),(800,880),(560,905),(240,855))))
usa('cesped',pol(T(2,(560,100),(650,30),(1130,560),(1120,598),(890,640),(800,560))))
usa('pista',pol(T(2,(945,975),(1125,905),(1187,1060),(1165,1078),(980,1060))))                                                   # patio trasero de la Cruz Roja
usa('hormigon',pol(T(2,(1120,860),(1330,770),(1425,1030),(1290,1100),(1185,1060))));usa('cesped',pol(T(2,(1425,890),(1530,900),(1570,985),(1560,1070),(1510,1120),(1440,1120),(1420,1010))))
# Instituto y polideportivo
usa('pista',pol(T(3,(1375,60),(1608,0),(1755,510),(1530,590))))
usa('hormigon',pol(T(3,(1608,0),(1680,0),(1840,520),(1755,510))));usa('hormigon',pol(T(3,(1555,640),(1800,560),(1880,800),(1650,890))))
usa('hormigon',pol(T(5,(1265,800),(1425,745),(1592,1130),(1400,1190),(1370,1010),(1330,1010))));usa('hormigon',pol(T(4,(275,60),(490,0),(560,150),(360,215),(330,215))))
usa('cesped',pol(T(4,(360,225),(560,160),(700,470),(380,560),(410,440))))
usa('tierra',pol(T(5,(560,900),(1420,560),(1430,740),(1260,800),(1210,840),(1000,950),(600,1060))))
usa('hormigon',pol(T(5,(765,150),(830,205),(1050,690),(1010,650),(790,240))))
# Parque: senda peatonal junto a la marisma y pradera segada
usa('cesped',C1.intersection(box(-160,16,-10,140)))
usa('senda',pol(T(1,(1820,1140),(1690,1330),(1560,1530),(1420,1735),(1200,1950),(960,2250),(945,2340),(996,2340),(1010,2250),(1245,1950),(1455,1770),(1600,1580),(1730,1385),(1840,1200))))
usa('senda',pol(T(2,(0,1190),(100,1060),(150,1010),(200,1005),(245,1020),(180,1045),(120,1095),(0,1270))))
# Paseo marítimo: acera de losa junto al bordillo, parterre de plátanos y pavimento
ave=LineString(avE)
def lado(d0,d1):return Polygon(list(ave.parallel_offset(d0,'left',join_style=2).coords)+list(ave.parallel_offset(d1,'left',join_style=2).coords)[::-1]).buffer(0) if d0 else None
usa('paseo',P1)
usa('losa_paseo',ave.buffer(1.25,cap_style=2,join_style=2).intersection(P1))
for q in ISLAS:usa('cesped',q)
# ---------------- Árboles del paseo y parterres: un alcorque corrido con entrantes para los bancos ----------------
PL=T(5,(1452,45),(1450,100),(1455,175),(1465,250),(1475,320),(1495,395),(1520,470),(1545,545),(1655,800),(1685,870),(1720,955))+T(4,(705,85),(735,160),(770,245),(810,325),(838,400),(878,500),(908,560),(952,650),(990,720),(1140,990),(1180,1060),(1240,1150),(1280,1210),(1335,1290),(1395,1360),(1505,1500),(1570,1585),(1620,1640))+T(2,(960,145),(1105,300),(1165,370),(1215,410),(1290,480),(1345,530),(1405,585),(1465,640),(1610,760),(1690,820))+T(6,(185,310),(270,375),(340,430),(420,490),(505,550),(570,590))
s_=[(ave.project(Point(p)),p) for p in PL];s_.sort()
def en(s,d):
    a=ave.interpolate(s);b=ave.interpolate(min(ave.length,s+.5));c=ave.interpolate(max(0,s-.5));u=(b.x-c.x,b.y-c.y);l=math.hypot(*u);n=(-u[1]/l,u[0]/l)
    return a.x+n[0]*d,a.y+n[1]*d,math.atan2(u[1],u[0])
sg=1 if P1.contains(Point(en(60,3)[:2])) else -1
PARTERRES=[];BANCOS=[];grupo=[s_[0]]
def cierra(g):
    a,b=g[0][0]-3.2,g[-1][0]+3.2;n=max(2,int((b-a)/1.5));izq=[en(a+(b-a)*i/n,sg*1.45)[:2] for i in range(n+1)];der=[en(a+(b-a)*i/n,sg*4.45)[:2] for i in range(n+1)]
    p=Polygon(izq+der[::-1]).buffer(0);p=p.buffer(-.7).buffer(.7)
    for (u,_),(v,_) in zip(g,g[1:]):
        if v-u<4.6:continue
        m=(u+v)/2;h=[en(m-1.45,sg*2.75)[:2],en(m+1.45,sg*2.75)[:2],en(m+1.45,sg*4.8)[:2],en(m-1.45,sg*4.8)[:2]];p=p.difference(Polygon(h).buffer(0));x,z,t=en(m,sg*3.55);BANCOS.append((round(x,2),round(z,2),round(t,3)))
    PARTERRES.append(p)
for q in s_[1:]:
    if q[0]-grupo[-1][0]>13.5:cierra(grupo);grupo=[]
    grupo.append(q)
cierra(grupo)
for p in PARTERRES:usa('cesped',p)
# ---------------- Reparto sin solapes ----------------
res=SUELO;out={}   # también bajo las huellas: hay patios abiertos dentro de ellas
for mat,g,giro in L[::-1]:
    z=res.intersection(g)
    if z.is_empty:continue
    res=res.difference(g);out.setdefault(mat,[]).append(z)
print('sin uso',round(res.area,1))
# ---------------- Pasos de peatones: (centro primera franja, centro última, n, largo de franja, dirección de la franja, certeza) ----------------
def pas(k,a,b,n,L_,dirz,cert,nota=''):
    a,b=T(k,a,b);return dict(a=a,b=b,n=n,L=L_,t=dirz,cert=cert,nota=nota)
def rumbo(k,a,b):p,q=T(k,a,b);return math.atan2(q[1]-p[1],q[0]-p[0])
PAS=[pas(1,(425,1332),(500,1418),10,2.7,rumbo(1,(425,1332),(455,1300)),'A','Rúa Viveiro'),pas(1,(257,82),(257,142),7,3.6,rumbo(1,(230,100),(285,100)),'A','Travesía Ecce Homo'),
 pas(2,(928,338),(1008,272),8,4.0,rumbo(2,(928,338),(965,382)),'A','Paseo · Cruz Roja'),pas(2,(1196,622),(1338,748),15,2.7,rumbo(2,(1196,622),(1160,662)),'A','Aparcamiento de la Cruz Roja'),
 pas(4,(985,992),(1055,938),7,3.9,rumbo(4,(985,992),(1012,1030)),'A','Paseo · colegio'),pas(5,(1505,782),(1592,748),7,3.9,rumbo(5,(1505,782),(1520,820)),'A','Paseo · instituto'),
 pas(6,(905,856),(905,916),8,4.3,0.0+math.pi/2,'B','Entrada del puente'),pas(3,(942,690),(1035,662),8,4.2,rumbo(3,(942,690),(958,745)),'A','Rúa da Misericordia'),pas(3,(557,1330),(557,1400),6,3.6,rumbo(3,(530,1365),(588,1365)),'A','Travesía · Cecilio Bedia'),pas(3,(335,668),(335,716),6,3.4,rumbo(3,(305,692),(365,692)),'A','Fondo de Cecilio Bedia')]
E_=lambda e,n:(.362*(e+612000-612721.259)+.93218*(n+4834000-4835578.943),.93218*(e+612000-612721.259)-.362*(n+4834000-4835578.943))
a,b=E_(699.2,1469.6),E_(707.5,1466.2);PAS.append(dict(a=a,b=b,n=9,L=3.9,t=math.atan2(-.362*.93+.93218*.36,.362*.36+.93218*.93),cert='A',nota='LU-862 sur'))
MAR=[[],[],[],[]]   # blanco, amarillo, azul, rojo
def tri(p):
    r=[np.array(p.exterior.coords[:-1])]+[np.array(i.coords[:-1]) for i in p.interiors];v=np.vstack(r)
    return v[ec.triangulate_float64(v,np.cumsum([len(x) for x in r],dtype=np.uint32))]
def pinta(g,c=0,lim=True):
    g=g.intersection(CAL.buffer(-.02)) if lim else g
    for p in polis(g):
        if p.area>.01:MAR[c]+=[int(round(w*1000)) for q in tri(p) for w in q]
def barra(c,t,L_,w):return affinity.translate(affinity.rotate(box(-L_/2,-w/2,L_/2,w/2),math.degrees(t),origin=(0,0)),*c)
VAD=[]
for p in PAS:
    for i in range(p['n']):f=i/(p['n']-1);pinta(barra((p['a'][0]+(p['b'][0]-p['a'][0])*f,p['a'][1]+(p['b'][1]-p['a'][1])*f),p['t'],p['L'],.5))
    d=np.array(p['b'])-np.array(p['a']);u=d/np.hypot(*d)
    for o,s in ((p['a'],-1),(p['b'],1)):
        l=LineString([o,tuple(np.array(o)+s*u*6)]);c=l.intersection(CAL.boundary)
        if c.is_empty:continue
        q=min((list(c.geoms) if hasattr(c,'geoms') else [c]),key=lambda g:g.distance(Point(o)));q=q if q.geom_type=='Point' else q.centroid
        VAD.append((q.x,q.y,p['t'],p['L']/2+.1,float(s*u[0]),float(s*u[1])))
def linea(pts,w=.12,c=0,trazo=None):
    l=LineString(pts)
    if not trazo:return pinta(l.buffer(w/2,cap_style=2,join_style=2),c)
    s=0
    while s<l.length:
        a,b=l.interpolate(s),l.interpolate(min(l.length,s+trazo[0]))
        if a.distance(b)>.1:pinta(LineString([a,b]).buffer(w/2,cap_style=2),c)
        s+=trazo[0]+trazo[1]
def cebra(g,ang,paso=1.5,w=.55,borde=True):
    g=g.buffer(0);x0,y0,x1,y1=g.bounds;c=((x0+x1)/2,(y0+y1)/2);D=math.hypot(x1-x0,y1-y0);n=int(D/paso)+1
    g=g.difference(unary_union(ISLAS[1:3]).buffer(.75))
    r=unary_union([barra((c[0]-math.sin(ang)*(i*paso),c[1]+math.cos(ang)*(i*paso)),ang,D*1.2,w) for i in range(-n,n+1)]).intersection(g)
    pinta(r)
    for q in polis(g) if borde else []:pinta(q.exterior.buffer(.07).intersection(q))
R1=lambda a,b:rumbo(1,a,b)
cebra(pol(T(1,(636,545),(735,660),(690,682),(640,570))),R1((660,640),(735,560)));cebra(pol(T(1,(926,733),(1092,748),(930,808))),R1((930,800),(1000,735)));cebra(pol(T(1,(702,832),(740,804),(790,808),(814,842),(806,905),(784,886),(702,886))),R1((700,880),(800,820)));cebra(pol(T(1,(676,1318),(714,1312),(700,1388))),R1((676,1340),(712,1318)),1.0,.4)
R6=lambda a,b:rumbo(6,a,b)
cebra(pol(T(6,(178,752),(243,672),(262,706),(292,727),(335,718),(292,764))),R6((200,750),(262,680)));cebra(pol(T(6,(412,766),(440,742),(552,748),(566,776))),R6((440,775),(490,735)));cebra(pol(T(6,(552,700),(700,802),(570,790),(556,752))),R6((560,700),(620,790)));cebra(pol(T(5,(1300,108),(1345,108),(1395,335),(1380,300))),rumbo(5,(1300,110),(1360,150)))
for k,p in ((1,I1),(6,I2)):linea(list(suave(p).buffer(.55).exterior.coords),.12)
desp=lambda pts,d:list(LineString(pts).parallel_offset(abs(d),'left' if d>0 else 'right',join_style=2).coords)
SK=T(1,(1010,862),(1080,836),(1160,818),(1230,825),(1400,868),(1540,903),(1700,933))+T(2,(60,948),(240,990),(420,1030),(600,1070),(780,1108),(1100,1172),(1400,1214))+T(6,(325,838),(520,856),(850,908))
NK=cN[8:]
for q in (.55,-.55):
    g=LineString(SK).parallel_offset(.55,'left' if q>0 else 'right');
    if CAL.contains(g.interpolate(.5,normalized=True)):linea(list(g.coords))
    g=LineString(NK).parallel_offset(.55,'left' if q>0 else 'right')
    if CAL.contains(g.interpolate(.5,normalized=True)):linea(list(g.coords))
mid=[]
ls,ln=LineString(SK),LineString(NK)
for i in range(4,60):
    a=ls.interpolate(i/60,normalized=True);b=ln.interpolate(ln.project(a));mid.append(((a.x+b.x)/2,(a.y+b.y)/2))
linea([p for p in mid if p[1]<222],.12)
centro=[];lw=LineString(avW)
for i in range(0,101):
    a=ave.interpolate(i/100,normalized=True);b=lw.interpolate(lw.project(a))
    if a.distance(b)<10.5:centro.append(((a.x+b.x)/2,(a.y+b.y)/2))
linea(centro,.12,0,(2.0,4.5));linea([(x,z) for x,z in LineString(avE).parallel_offset(.35,'left' if CAL.contains(LineString(avE).parallel_offset(.35,'left').interpolate(.5,normalized=True)) else 'right').coords if 60<z<165],.12,1)
linea(T(1,(626,712),(735,668)),.4,0,(.55,.35));linea(T(1,(890,665),(925,735)),.4,0,(.55,.35));linea(T(1,(680,1318),(765,1302)),.35,0,(.5,.35));linea(T(6,(66,738),(180,752)),.35,0,(.55,.35));linea(T(6,(195,465),(260,522)),.35,0,(.55,.35));linea(T(6,(380,598),(545,705)),.35,0,(.55,.35));linea(T(6,(862,865),(862,905)),.4);linea(T(6,(1000,840),(1000,880)),.4)
linea([(45,3.2),(37,5.8),(25,10.5),(12,16.2),(4,20)],.12)                                                                    # eje de la Rúa da Misericordia frente al pazo
eje=[(47,3.6),(62,-3),(76,-8),(95,-15.6),(113,-21.8),(141,-30),(161,-36.4),(188,-44.2),(212,-53),(262,-75)];linea(eje,.12,0,(2.5,5))
linea(T(1,(712,1330),(705,1500),(705,1950),(700,2340)),.12);linea(T(1,(672,1580),(668,2340)),.12,0,(1.2,1.2));linea(T(1,(752,1610),(748,2340)),.12)
# Aparcamiento de la Cruz Roja: tres filas en batería y dos cebreados
for i in range(9):linea(T(2,(884+27*i,684-7.6*i),(930+27*i,729-7.6*i)),.1)
for i in range(6):linea(T(2,(1040+28*i,747-10*i),(1086+28*i,782-10*i)),.1)
linea(T(2,(1000,757),(1205,690)),.1);linea(T(2,(1205,690),(1244,716),(1190,705)),.1)
for i in range(6):linea(T(2,(1000+30*i,868-9*i),(1034+30*i,902-9*i)),.1)
cebra(pol(T(2,(985,765),(1000,758),(1058,792),(1010,812),(985,790))),rumbo(2,(985,800),(1040,770)),1.0,.4)
# Flechas de sentido
def flecha(k,p,q,c=0,L_=4.2):
    (x,z),(u,v)=T(k,p,q);t=math.atan2(v-z,u-x);f=[(-L_/2,-.075),(L_*.12,-.075),(L_*.12,-.27),(L_/2,0),(L_*.12,.27),(L_*.12,.075),(-L_/2,.075)];pinta(affinity.translate(affinity.rotate(Polygon(f),math.degrees(t),origin=(0,0)),x,z),c)
for a in ((2,(1125,415),(1105,400)),(2,(1100,440),(1120,462)),(2,(1130,686),(1100,694)),(2,(1165,776),(1190,766)),(4,(955,855),(945,835)),(4,(975,830),(990,855)),(1,(688,1800),(688,1830)),(1,(728,1800),(728,1770)),(6,(190,600),(190,625)),(6,(140,712),(160,690)),(1,(1690,878),(1660,874)),(1,(1680,922),(1710,926))):flecha(*a)
# Aparcamiento en línea y batería de la Travesía
for i in range(12):
    zz=-27.55-2.52*i;xx=30+(zz+28.8)*.146;linea([(xx-2.5,zz),(xx+2.3,zz)],.1)
# ---------------- Bordillo con vados ----------------
AC=polis(CAL);cad=[]
FONDO,ALA=1.3,.9
def rebaje(x,z):
    r=0
    for a,b,t,w,nx,nz in VAD:
        dx,dz=x-a,z-b
        if abs(dx)+abs(dz)>8:continue
        l=abs(dx*math.cos(t)+dz*math.sin(t));d=max(0,dx*nx+dz*nz);f=1 if l<=w else max(0,1-(l-w)/ALA);r=max(r,f*max(0,1-d/FONDO))
    return r
hh=lambda x,z:round(78-115*rebaje(x,z))
lim=prepared.prep(M.buffer(-.25))
for p in AC:
    for nr,r in enumerate([p.exterior,*p.interiors]):
        c=np.array(LineString(r).simplify(.02).coords);giro=Polygon(c).exterior.is_ccw;hueco=nr>0
        c=c if (giro!=hueco) else c[::-1]          # calzada a la izquierda
        q=[]
        for a,b in zip(c,c[1:]):
            L_=np.hypot(*(b-a));n=max(1,math.ceil(L_/1.0-1e-6))
            for k in range(n):q.append(a+(b-a)*k/n)
        q=q[::-1];m=len(q);act=[];ok=[lim.contains(Point((q[i]+q[(i+1)%m])/2)) for i in range(m)]
        if all(ok):cad.append([1]+[w for x,z in q+[q[0]] for w in (round(x*1000),round(z*1000),hh(x,z))]);continue
        s=ok.index(False)
        for j in range(1,m+1):
            i=(s+j)%m
            if ok[i]:
                if not act:act=[q[i]]
                act.append(q[(i+1)%m])
            elif act:
                cad.append([0]+[w for x,z in act for w in (round(x*1000),round(z*1000),hh(x,z))]);act=[]
        if act:cad.append([0]+[w for x,z in act for w in (round(x*1000),round(z*1000),hh(x,z))])
cin=unary_union([LineString([(c[i]/1000,c[i+1]/1000) for i in range(1,len(c),3)]) for c in cad]).buffer(.15,cap_style=2,join_style=2)
zv=unary_union([affinity.translate(affinity.rotate(box(-w-ALA,-1.6,w+ALA,1.6),math.degrees(t),origin=(0,0)),a+nx*.6,b+nz*.6) for a,b,t,w,nx,nz in VAD])
MA={};giros={}
RUM=[(LineString(eje),0),(LineString(avE),0),(LineString(NK),0),(LineString(kW),0),(LineString(T(1,(0,130),(300,150))),0),(LineString(T(1,(400,1400),(200,1950))),0),(LineString(T(1,(570,900),(430,1300))),0),(LineString(T(1,(760,1300),(765,1950))),0)]
GRID=8
def cose(p,paso=2):
    # Puntos comunes cada 2 m en los bordes de celda: las celdas vecinas se parten igual y no se abre ninguna grieta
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
for mat,gs in out.items():
    g=unary_union(gs).difference(cin);t=MA.setdefault(mat,[])
    for p in polis(g):
        x0,z0,x1,z1=p.bounds
        for i in range(math.floor(x0/GRID),math.floor(x1/GRID)+1):
            for j in range(math.floor(z0/GRID),math.floor(z1/GRID)+1):
                for q in polis(p.intersection(box(i*GRID,j*GRID,(i+1)*GRID,(j+1)*GRID))):
                    a=q.difference(zv)
                    for s in polis(a):
                        if s.area>.003:t+=[w for x,z in tri(cose(s)) for w in (round(x*1000),round(z*1000),78)]
                    v=q.intersection(zv)
                    if v.is_empty:continue
                    a0,b0,a1,b1=v.bounds;S=.4
                    for u in np.arange(math.floor(a0/S)*S,a1,S):
                        for w_ in np.arange(math.floor(b0/S)*S,b1,S):
                            for s in polis(v.intersection(box(u,w_,u+S,w_+S))):
                                if s.area>.001:t+=[w for x,z in tri(s) for w in (round(x*1000),round(z*1000),hh(x,z))]
ca=[]
for p in polis(CAL):
    x0,z0,x1,z1=p.bounds
    for i in range(math.floor(x0/GRID),math.floor(x1/GRID)+1):
        for j in range(math.floor(z0/GRID),math.floor(z1/GRID)+1):
            for q in polis(p.intersection(box(i*GRID,j*GRID,(i+1)*GRID,(j+1)*GRID))):
                if q.area>.003:ca+=[w for x,z in tri(cose(q)) for w in (round(x*1000),round(z*1000))]
f=lambda p:[[round(a,2),round(b,2)] for a,b in p]
MP=M.simplify(.05)
import subprocess
G=json.loads(subprocess.run(['node','--input-type=module','-e',"import d from './mapa368.mjs';console.log(JSON.stringify([d.land[0],d.shore[0]]))"],cwd=R,capture_output=True,text=True,check=True).stdout)
W=LineString([p for p in muro_paseo if p[1]<309]);den=P1.representative_point()
lad=lambda d:max((W.parallel_offset(d,s,join_style=2) for s in ('left','right')),key=lambda g:g.interpolate(.5,normalized=True).distance(den))
MAR0=Polygon(list(lad(.2).coords)+list(lad(13).coords)[::(1 if False else -1)]).buffer(0)
if MAR0.area<3000:MAR0=Polygon(list(lad(.2).coords)+list(lad(13).coords)).buffer(0)
TI=max(polis(Polygon(G[0]).buffer(0).difference(MAR0)),key=lambda q:q.area);CO=LineString(G[1])
PIE=[]
for i in range(int(W.length/1.25)+1):
    a=W.interpolate(min(W.length,i*1.25));u=W.interpolate(max(0,i*1.25-.6));v=W.interpolate(min(W.length,i*1.25+.6));l=math.hypot(v.x-u.x,v.y-u.y);n=(-(v.y-u.y)/l,(v.x-u.x)/l)
    if MAR0.distance(Point(a.x+n[0]*3,a.y+n[1]*3))>.01:n=(-n[0],-n[1])
    c=LineString([(a.x,a.y),(a.x+n[0]*13,a.y+n[1]*13)]).intersection(CO);d=a.distance(c) if not c.is_empty else 6
    PIE.append([round(a.x,2),round(a.y,2),round(n[0],3),round(n[1],3),round(min(11,max(3.4,d+1.3)),2)])
def al(l,d):
    a=LineString(l).simplify(.05);q=a.parallel_offset(d,'left',join_style=2);r=a.parallel_offset(d,'right',join_style=2)
    return q if CAL.distance(q.interpolate(.5,normalized=True))>.5*d else r
json.dump(dict(tierra=f(max(polis(TI.difference(M)),key=lambda q:q.area).exterior.coords[:-1]),tierras=[f(q.exterior.coords[:-1]) for q in polis(TI.difference(M)) if q.area>2],asiento=[f(q.exterior.coords[:-1]) for q in polis(TI.intersection(M.simplify(.05))) if q.area>2],mar=f(MAR0.simplify(.3).exterior.coords[:-1]),pie=PIE,kerbO=f(LineString(avW).simplify(.05).coords),farolas=f([al(avW,.55).interpolate(t).coords[0] for t in np.arange(8,al(avW,.55).length-4,29.6)]),ambito=f(MP.exterior.coords[:-1]),suelos=MA,calzada=ca,marcas=MAR,bordillos=cad,muroPaseo=f([p for p in muro_paseo if p[1]<309]),muroRia=f(muro_ria),platanos=f(PL),bancos=BANCOS,parterres=[f(p.exterior.coords[:-1]) for q in PARTERRES for p in polis(q)],islas=[f(p.exterior.coords[:-1]) for p in ISLAS],vados=[[round(w,3) for w in v] for v in VAD],
 pasos=[dict(a=f([p['a']])[0],b=f([p['b']])[0],lugar=p['nota'],certeza=p['cert']) for p in PAS]),open(R+'mise41/suelo41.json','w'),separators=(',',':'))
print({m:round(unary_union(g).area) for m,g in out.items()},'calzada',round(CAL.area),'bordillo',round(sum(LineString([(c[i],c[i+1]) for i in range(1,len(c),3)]).length for c in cad)/1000),'m',len(VAD),'vados',os.path.getsize(R+'mise41/suelo41.json')//1024,'KB')
import pickle;pickle.dump(dict(out={k:unary_union(v) for k,v in out.items()},CAL=CAL,M=M,ED=ED),open('/tmp/suelo.pkl','wb'))
