"""Parte en cuerpos los inmuebles cuya parcela reúne alturas muy distintas (Dirección General del Catastro, INSPIRE BuildingPart).
Uso: python3 audit/arquitectura/cuerpos.py ruta/catastro.json   → cuerpos39.json, y retira esos inmuebles de lados.json (ya incorporado).
La huella del juego no cambia: solo se reparte. Cada cuerpo lleva sus plantas oficiales y su cubierta por esqueleto recto."""
import json,sys,math
from shapely.geometry import Polygon,LineString,Point
from shapely.geometry.polygon import orient
from shapely.ops import unary_union
import shapely
from py_straight_skeleton import compute_skeleton
IDS=['195272453','195079963','195079965','196523785','196864348']
# Descartados: 196864350 (17 m de desnivel: el asiento de cada cuerpo no está documentado), 195079975 y 195080003 (la foto muestra seis plantas a la calle donde el Catastro da 4 y 1), 196484011 (huella dispar),
# 194787244 y 195272523 (otro generador), 196526936 y 196865778 (este27, manzanas con patio).
d=json.load(open(sys.argv[1]));cat=json.load(open('catastro39.json'));lad=json.load(open('lados.json'))
src={}
for f in ('siete','centro15','fg17','fg18','fg19','fg20'):
    for k,v in json.load(open(f+'.json')).items(): src.setdefault(k,(f,v))
E0,N0=612721.259,4835578.943
tr=lambda e,n:(.362*e+.93218*n,.93218*e-.362*n)
def leer(q):
    # coordenadas en cm respecto a (E,N) - offset común del fichero
    p=[tr(q[i]/100+OX,q[i+1]/100+OY) for i in range(0,len(q),2)];return Polygon(p).buffer(0)
OX=float(sys.argv[2]) if len(sys.argv)>2 else -121.259;OY=float(sys.argv[3]) if len(sys.argv)>3 else -578.943
out={}
def limpio(g):
    g=g.buffer(-.35,join_style=2).buffer(.35,join_style=2)
    return [orient(p) for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.area>14]
def tejado(p,h):
    pts=list(p.exterior.coords)[:-1]
    try:
        sk=compute_skeleton(pts,[]);r=[[[round(v.position.x,4),round(v.position.y,4),round(v.time*(.28 if h>=4 else .37),4)] for v in [sk.nodes[j] for j in f[:-1]]] for f in sk.get_faces()]
        if all(Polygon([v[:2] for v in f]).is_valid for f in r) and abs(sum(Polygon([v[:2] for v in f]).area for f in r)-p.area)<.08: return r
    except Exception: pass
    return [[[round(x,4),round(z,4),0] for x,z in list(t.exterior.coords)[:-1]] for t in shapely.constrained_delaunay_triangles(p).geoms]
for i in IDS:
    f,row=src[i]
    if isinstance(row,list):
        if len(row)>1: print(i,'ya tiene',len(row),'cuerpos');continue
        row=row[0]
    P=Polygon(row['p']).buffer(0);ref=cat[i][0]
    piezas=[(q[1],leer(q[3])) for q in d['p'] if q[0].startswith(ref)]
    U=unary_union([g for _,g in piezas]);iou=U.intersection(P).area/U.union(P).area
    if iou<.72: print(i,'huella dispar',round(iou,2));continue
    niv={}
    for h,g in piezas:
        if h>=1: niv[h]=niv.get(h,Polygon()).union(g.buffer(.03))
    # niveles menores del 12 % o a una planta de otro mayor se funden con el más próximo
    niv={h:g.intersection(P) for h,g in niv.items()}
    while len(niv)>1:
        h=min(niv,key=lambda h:niv[h].area);o=min((k for k in niv if k!=h),key=lambda k:(abs(k-h),-niv[k].area))
        if niv[h].area<.12*P.area or abs(o-h)<2:
            a,b=(o,h) if niv[o].area>=niv[h].area else (h,o);niv[a]=niv[a].union(niv.pop(b))
        else: break
    if len(niv)<2: print(i,'sin reparto suficiente',{h:round(g.area) for h,g in niv.items()});continue
    # el resto sin dato va al cuerpo mayor; así la suma sigue siendo la huella del juego
    orden=sorted(niv,key=lambda h:niv[h].area);cuer=[];resto=P
    for h in orden[:-1]:
        for g in limpio(niv[h].intersection(resto).simplify(.3)): cuer.append((h,g));resto=resto.difference(g)
    for g in limpio(resto.simplify(.05)): cuer.append((orden[-1],g))
    n=len(row['p']);lados=[(LineString([row['p'][j],row['p'][(j+1)%n]]),lad.get(i,{}).get('0',{}).get(str(j),row['s'][j])) for j in range(n)]
    filas=[]
    for h,g in cuer:
        pts=[[round(x,3),round(z,3)] for x,z in list(g.simplify(.12).exterior.coords)[:-1]];g=Polygon(pts);s=[]
        for A,B in zip(pts,pts[1:]+pts[:1]):
            l=LineString([A,B]);m=l.interpolate(.5,normalized=True);q=min(lados,key=lambda e:e[0].distance(m))
            fuera=all(P.exterior.distance(l.interpolate(t,normalized=True))<.45 for t in (.1,.5,.9))
            s.append(q[1] if fuera else 0)
        filas.append({**{k:v for k,v in row.items() if k not in('p','s','h','r')},'p':pts,'s':s,'h':h,'r':tejado(orient(g),h)})
    out[i]=filas;print(i,ref[:7],f,'iou',round(iou,2),'antes',row['h'],'ahora',[(r['h'],round(Polygon(r['p']).area),r['s']) for r in filas])
    lad.pop(i,None)
if '--ver' not in sys.argv:
    json.dump(out,open('cuerpos39.json','w'),separators=(',',':'));json.dump(lad,open('lados.json','w'),separators=(',',':'))
