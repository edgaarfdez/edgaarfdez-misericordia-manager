"""Aparcamiento del muelle viejo, estación y supermercado (Operación Punto Cero). Salida: cero/muelle44.json
Fuentes: ortofoto PNOA (IGN, CC BY 4.0) para contornos y filas; Street View de junio y agosto de 2026, solo consultado, para
franja ajardinada, bordillos, valla verde de la estación, isleta de bordillo amarillo y muros del supermercado.
Coordenadas del juego en metros. Certeza: A medido en la ortofoto, B visto en foto y situado sobre la ortofoto, C supuesto."""
import json,math,os,random
import numpy as np
from scipy.optimize import linear_sum_assignment
from shapely.geometry import Polygon,LineString,Point,box
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles as cdt
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
I=json.load(open(R+'infraestructura-viaria/catalogo/infraestructura.json'));gis=json.load(open(R+'ribeira14.json'))
sal={}
def tri(p,q=8):
    """triángulos [x,z]*3 mirando hacia arriba, troceados en celdas de q metros"""
    o=[];x0,y0,x1,y1=p.bounds
    for a in np.arange(math.floor(x0/q)*q,x1+q,q):
        for b in np.arange(math.floor(y0/q)*q,y1+q,q):
            for g in piezas(p.intersection(box(a,b,a+q,b+q))):
                for t in cdt(g).geoms:
                    if t.area<2e-4:continue
                    c=list(t.exterior.coords)[:3]
                    if (c[1][0]-c[0][0])*(c[2][1]-c[0][1])-(c[1][1]-c[0][1])*(c[2][0]-c[0][0])>0:c=[c[0],c[2],c[1]]
                    o+=[round(v,3) for k in c for v in k]
    return o
def piezas(g):
    if g.is_empty:return []
    return [g] if g.geom_type=='Polygon' else [p for q in getattr(g,'geoms',[]) for p in piezas(q)]
def anillo(p,ret=0):return [[round(x,3),round(z,3)] for x,z in p.buffer(ret).exterior.coords]
# --- 1. Filas de plazas: una sola línea compartida entre plazas contiguas (antes, dos por plaza) --------------------
P=[p for p in I['plazas'] if p.get('zona')=='muelle'];filas={}
# Las filas F, G y la del cantil siguen hacia el puente: en la ortofoto hay coches en batería con el mismo paso (A)
for f,n in(('MU-F1',5),('MU-F2',5),('MU-G1',5),('MU-W',11)):
    q=[p for p in P if p['fila']==f];a,b=q[0]['juego'],q[-1]['juego'];m=len(q)-1;s=((b[0]-a[0])/m,(b[2]-a[2])/m)
    nuevas=[]
    for i in range(1,n+1):
        o,g=(b,1) if f=='MU-W' else (a,-1);nuevas.append({**q[0],'id':f'{f}x{i:02d}','juego':[round(o[0]+g*s[0]*i,3),0,round(o[2]+g*s[1]*i,3)]})
    P=P+nuevas if f=='MU-W' else [p for p in P if p['fila']!=f]+nuevas[::-1]+q
for p in P:filas.setdefault(p['fila'],[]).append(p)
random.seed(44);lin=[]
def raya(a,b,w=.1,gasto=.16):
    """trazo gastado: se parte en tramos y se pierde alguno"""
    L=math.dist(a,b);n=max(1,round(L/.8));u=((b[0]-a[0])/L,(b[1]-a[1])/L);v=(-u[1],u[0]);tr=[]
    for i in range(n):
        if random.random()<gasto:continue
        if tr and tr[-1][1]==i:tr[-1][1]=i+1
        else:tr.append([i,i+1])
    for i,j in tr:
        s,t=L*i/n,L*j/n;q=[(a[0]+u[0]*k+v[0]*m*w/2,a[1]+u[1]*k+v[1]*m*w/2) for k,m in((s,-1),(t,-1),(t,1),(s,1))]
        lin.append(Polygon(q))
for k,f in filas.items():
    c=[(p['juego'][0],p['juego'][2]) for p in f];g=f[0]['giro'];d=(math.sin(g),math.cos(g));L=f[0]['largo']
    m=[((a[0]+b[0])/2,(a[1]+b[1])/2) for a,b in zip(c,c[1:])]
    m=[(2*c[0][0]-m[0][0],2*c[0][1]-m[0][1]),*m,(2*c[-1][0]-m[-1][0],2*c[-1][1]-m[-1][1])]
    if k in('MU-N1','MU-N2'):   # cordón: separadores cortos y borde exterior
        for p in f:
            x,_,z=p['juego'];e=(d[1],-d[0])
            for s in(-1,1):raya((x+d[0]*s*2.6-e[0]*1.05,z+d[1]*s*2.6-e[1]*1.05),(x+d[0]*s*2.6+e[0]*1.05,z+d[1]*s*2.6+e[1]*1.05))
        continue
    for x,z in m:raya((x-d[0]*L/2,z-d[1]*L/2),(x+d[0]*L/2,z+d[1]*L/2))
# marcas de fin de fila: tres trazos en diagonal y punta de flecha (ortofoto: (24,497), (41,499), (56,499))
for x,z in((41.6,499.2),(56.2,499.6)):
    for i in range(4):raya((x-1.6+i*.95,z-1.5),(x-.8+i*.95,z+1.1),.16,.25)
sal['lineas']=tri(unary_union(lin),40)
# --- 2. Plazas E1–E75 de la simulación, llevadas a la plaza medida más próxima con la misma orientación -----------------
S=[tuple(c) for c in gis['cars']]
for u,v,a in gis['lines']:
    x=u+1.24*math.sin(a);z=v-1.24*math.cos(a)
    if not any(math.hypot(x-r,z-s)<.2 for r,s,_ in S):S.append((x,z,a))
D=[p for p in P if p['fila'] not in('MU-N1','MU-N2')]
pr=lambda s,p:math.cos(s[2])*math.sin(p['giro'])+math.sin(s[2])*math.cos(p['giro'])
C=np.array([[math.hypot(s[0]-p['juego'][0],s[1]-p['juego'][2])+(0 if pr(s,p)>.85 else 60) for p in D] for s in S]);i,j=linear_sum_assignment(C**1.5)
E=[None]*75;usadas=set()
for a,b in zip(i,j):
    p=D[b];usadas.add(p['id']);x,_,z=p['juego'];E[a]=[round(x,3),round(z,3),round(math.atan2(math.cos(p['giro']),math.sin(p['giro'])),4)]
sal['E']=E;sal['libres']=[[p['id'],p['juego'][0],p['juego'][2],p['giro']] for p in P if p['id'] not in usadas]
# --- 3. Franja ajardinada con bordillo entre la acera de la avenida y el aparcamiento (B) ---------------------------------
F2=json.load(open(R+'fase2/suelo42.json'));v=np.array(F2['suelos']['seco'],float).reshape(-1,3,3)[:,:,:2]/1000
tira=max(piezas(unary_union([Polygon(t).buffer(.003) for t in v if -14.6<t[:,0].mean()<103 and t[:,1].mean()>505])),key=lambda p:p.area).buffer(-.002).simplify(.02)
pasosF=unary_union([Polygon([(38,500),(40.4,500),(39.8,520),(37.4,520)]),Polygon([(57.6,500),(60.4,500),(59.6,522),(56.8,522)]),Polygon([(79.4,510),(83.4,510),(80.6,532),(76.6,532)])])
franja=[p for p in piezas(tira.difference(pasosF)) if p.area>4]
sal['franja']=[anillo(p.buffer(-.3).buffer(.28)) for p in franja];sal['hierba']=tri(unary_union([p.buffer(-.17) for p in franja]),3)
sal['pasos']=tri(tira.intersection(pasosF),3)
# --- 4. Isleta y glorieta pequeña de bordillo amarillo en la salida (A en planta, B en alzado) ------------------------------
isleta=Polygon([(94.9,515.6),(96.6,513.6),(99.6,512.3),(103.6,512.5),(105.2,514.3),(103.6,515.3),(100.3,515.2),(97.6,516.1),(96.1,517.2)]).buffer(-.25).buffer(.25)
glorieta=Point(102.8,521.3).buffer(2.3,16)
sal['amarillos']=[anillo(isleta),anillo(glorieta)];sal['isleta']=tri(unary_union([isleta.buffer(-.16),glorieta.buffer(-.16)]))
# --- 5. Separación con la estación: bordillo, muro bajo y seto; valla verde en la calle lateral (B) -----------------------
sal['muroEst']=[[96.4,472.5],[103.6,485.0],[110.0,498.6],[115.4,510.4]]
sal['vallaEst']=[[96.4,472.3],[110,470.05],[125,467.6],[140,465.15],[152,463.2]]
tierra=Polygon([(96.9,473.0),(110.6,470.6),(106.4,472.8),(103.4,476.2),(102.3,480.6),(102.6,482.6)])
seto=LineString(sal['vallaEst']).buffer(1.5,single_sided=False,cap_style=2)
sal['terraza']=tri(unary_union([tierra,seto.intersection(box(96,464,153,475)).difference(LineString([(90,473.4),(96.4,472.3),(152,463.2),(170,460)]).buffer(6,single_sided=True))]))
json.dump(sal,open(R+'cero/muelle44.json','w'),separators=(',',':'))
print({k:len(v) for k,v in sal.items()},os.path.getsize(R+'cero/muelle44.json'))
