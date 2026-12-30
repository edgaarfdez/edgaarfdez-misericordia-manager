"""Coches estacionados fijos en las plazas medidas del resto de Viveiro. Necesita la red exportada del juego (ver cero/PRUEBAS.md).
python3 cero/fuente/fijos_villa.py red.json"""
import json,math,random,sys,os
from shapely.geometry import Polygon,LineString,Point
from shapely.ops import unary_union
from shapely.strtree import STRtree
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
red=json.load(open(sys.argv[1]));I=json.load(open(R+'infraestructura-viaria/catalogo/infraestructura.json'));C=json.load(open(R+'city.json'));P0=json.load(open(R+'pulido.json'))
random.seed(9)
def rect(x,z,g,L=4.2,W=1.8):
    u=(math.sin(g),math.cos(g));v=(-u[1],u[0]);return Polygon([(x+u[0]*a*L/2+v[0]*b*W/2,z+u[1]*a*L/2+v[1]*b*W/2) for a,b in((1,1),(1,-1),(-1,-1),(-1,1))])
N={n[0]:n for n in red['nodos']};vias=unary_union([LineString([q[:2] for q in v]) for v in red['vias'] if len(v)>1])
E=[LineString([(n[1],n[2]),(N[s[0]][1],N[s[0]][2])]) for n in red['nodos'] if n[4]=='calle' for s in n[6] if s[0] in N and s[0]>n[0]];TE=STRtree(E)
B=[Polygon(b[1]).buffer(0) for b in C['buildings'] if len(b[1])>2];TB=STRtree(B)
T=[0xdfe1e0,0xdfe1e0,0xc4c8ca,0x9ca2a6,0x6d747a,0x33383d,0x202428,0x202428,0x24406b,0x35618f,0x8c1f24,0x5a2226,0x3d5a49,0x8d8577]
sal=[];baja={'ruta':0,'peaton':0,'edificio':0,'vacia':0,'solape':0};hechos=[]
def mete(x,z,g,m=0):
    sal.append([round(x,2),round(z,2),round(g,3),m,random.choice(T),round(.94+random.random()*.14,3)]);hechos.append(rect(x,z,g))
# los coches de cajas de la versión 0.15 pasan a la flota modelada, en su mismo sitio
for x,z,a in P0['cars']:mete(x,z,math.atan2(math.cos(a),math.sin(a)))
for p in I['plazas']:
    if p['zona']=='muelle' or p['certeza']=='C' or p['tipo']!='plaza_turismo':continue
    x,_,z=p['juego'];g=p['giro'];r=rect(x,z,g)
    if random.random()<.24:baja['vacia']+=1;continue
    if r.distance(vias)<1.05:baja['ruta']+=1;continue
    if any(E[i].distance(r)<.34 for i in TE.query(r.buffer(.4))):baja['peaton']+=1;continue
    if any(B[i].intersects(r.buffer(.15)) for i in TB.query(r.buffer(.2))):baja['edificio']+=1;continue
    if any(h.intersects(r.buffer(.1)) for h in hechos):baja['solape']+=1;continue
    f=math.pi if random.random()<.3 and p.get('disposicion')=='bateria' else 0
    s=(random.random()-.5)*.4;mete(x+math.sin(g)*s,z+math.cos(g)*s,g+f+(random.random()-.5)*.05,1 if random.random()<.08 else 0)
sal=[c for c in sal if math.hypot(c[0]-75.81,c[1]-759.76)>.6]   # plaza libre: por ahí se llega al portal de 196526942
f=R+'cero/fijos44.json';d=json.load(open(f));d['villa']=sal;json.dump(d,open(f,'w'),separators=(',',':'));print(len(sal),'coches fijos en la villa;',baja,'antiguos',len(P0['cars']))
