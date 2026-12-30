"""Señalización de Punto Cero. Salidas: cero/marcas44.json (triángulos en mm e índices de marcas antiguas que se retiran) y cero/senales44.json.
Fuentes: ortofoto PNOA (cero/fuente/lineas_ortofoto.json y coordenadas leídas a mano, ±0,15 m) y catálogo infraestructura-viaria."""
import sys,json,os,math,re
R=os.path.dirname(os.path.abspath(__file__))+'/../../';sys.path[:0]=[R+'infraestructura-viaria/fuente']
import numpy as np,geometria as G
from shapely.geometry import Polygon,LineString,Point,box,MultiPolygon
from shapely.ops import unary_union,transform
from shapely.prepared import prep
from shapely import constrained_delaunay_triangles as cdt,STRtree
J=lambda f:json.load(open(R+f))
CAT=J('infraestructura-viaria/catalogo/infraestructura.json');CIU=J('city.json')
def tris(v,n=2):return np.array(v,float).reshape(-1,3,n)[:,:,:2]/1000
V=J('viario20.json');A=J('fase2/aceras42.json');S=J('mise41/suelo41.json');P=J('mise41/poniente41.json');F=J('fase2/suelo42.json')
vias=[tris(v) for n,c,h,v in V['surfaces'] if n in('asfalto','parking','plazas','pintura')]+[tris(v) for v in A['calzada']]+[tris(S['calzada']),tris(P['calzada']),tris(F['calzada'])]
ROAD=unary_union([Polygon(t).buffer(.01) for a in vias for t in a if abs((t[1,0]-t[0,0])*(t[2,1]-t[0,1])-(t[1,1]-t[0,1])*(t[2,0]-t[0,0]))>1e-4])
ROAD=ROAD.union(unary_union([Polygon(p).buffer(0) for p in J('cero/pavimentos44.json')['llanas']]))
EDI=unary_union([Polygon(b[1]).buffer(0) for b in CIU['buildings'] if len(b[1])>2])
def polis(g):
    if g.is_empty:return []
    return [g] if g.geom_type=='Polygon' else [p for q in getattr(g,'geoms',[]) for p in polis(q)]
out=[[],[],[]]      # blanco, amarillo, azul
def mete(g,c=0,clip=True):
    g=g.buffer(0)
    if clip:g=g.intersection(ROAD)
    for p in polis(g):
        if p.area<.004:continue
        for t in cdt(p.simplify(.003)).geoms:
            if t.area>2e-4:out[c]+=[round(v*1000) for k in list(t.exterior.coords)[:3] for v in k]
def raya(p,w=.1,c=0,clip=True):mete(LineString(p).buffer(w/2,cap_style=2,join_style=2),c,clip)
def trazos(p,lleno=1,hueco=1,w=.1,c=0):
    l=LineString(p);s=0
    while s<l.length:
        a,b=s,min(l.length,s+lleno);n=max(2,int((b-a)/1)+1);raya([l.interpolate(a+(b-a)*i/(n-1)).coords[0] for i in range(n)],w,c);s+=lleno+hueco
def cebra(eje,largo,paso=1.,ancho=.5,dir=None):
    """bandas de `largo` metros repartidas a lo largo de `eje`; dir = dirección de la banda (por defecto, perpendicular)"""
    l=LineString(eje);n=max(1,round((l.length-ancho)/paso))+1
    for i in range(n):
        s=ancho/2+(l.length-ancho)*i/max(1,n-1);p=l.interpolate(s);q=l.interpolate(min(l.length,s+.1));o=l.interpolate(max(0,s-.1));u=(q.x-o.x,q.y-o.y);h=math.hypot(*u);u=(u[0]/h,u[1]/h)
        d=dir or (-u[1],u[0]);h=math.hypot(*d);d=(d[0]/h,d[1]/h);mete(Polygon([(p.x+a*d[0]*largo/2+b*u[0]*ancho/2,p.y+a*d[1]*largo/2+b*u[1]*ancho/2) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]))
def cebreado(p,dir,paso=1.4,ancho=.45,borde=.15):
    p=Polygon(p).buffer(0);i=p.buffer(-borde);mete(p.difference(i));h=math.hypot(*dir);d=(dir[0]/h,dir[1]/h);n=(-d[1],d[0]);c=p.centroid
    for k in range(-30,31):
        o=(c.x+n[0]*k*paso,c.y+n[1]*k*paso);mete(LineString([(o[0]-d[0]*30,o[1]-d[1]*30),(o[0]+d[0]*30,o[1]+d[1]*30)]).buffer(ancho/2,cap_style=2).intersection(i))
# --- 1. Líneas de borde, eje y estacionamiento
L=J('cero/fuente/lineas_ortofoto.json')
def alisa(p,s=5.):
    # La lectura sobre la ortofoto oscila ±0,3 m punto a punto; se promedia a lo largo de la línea conservando los extremos y la curva real.
    import numpy as np
    l=LineString(p)
    if l.length<8:return p
    if abs(math.atan2(p[-1][1]-p[-3][1],p[-1][0]-p[-3][0])-math.atan2(p[2][1]-p[0][1],p[2][0]-p[0][0]))%(2*math.pi)>.35:s=2.5      # curva real: menos promedio
    n=max(4,int(round(l.length)));t=np.linspace(0,l.length,n+1);q=np.array([l.interpolate(v).coords[0] for v in t]);h=t[1];s=min(s,l.length/5);k=min(n,int(3*s/h)+1)
    e=np.vstack([2*q[0]-q[k:0:-1],q,2*q[-1]-q[-2:-k-2:-1]]);w=np.exp(-.5*(np.arange(-k,k+1)*h/s)**2);w/=w.sum()
    r=np.stack([np.convolve(e[:,i],w,'valid') for i in(0,1)],1);D.append(float(np.hypot(*(r-q).T).max()));return [tuple(v) for v in r]
L['solidas'][6]=L['solidas'][6][:-2]                                                 # los dos últimos puntos saltan 2 m, a la línea de detención de Benito Galcerán: no son del eje
D=[]
for p in L['solidas']:raya(alisa(p),.15)
for p in L['discontinuas']:trazos(alisa(p),1,1.1,.12)
print('líneas alisadas:',len(D),'desvío máximo respecto a la lectura',round(max(D),2),'m')
raya([(-53.73,232.96),(-55.1,246.5),(-56.34,259.99)],.15)
# --- 2. Pasos y detenciones que faltaban o estaban desplazados
cebra([(-61.07,296.26),(-53.26,297.15)],4.3,.98)                                   # PP05, puente
raya([(-57.535,301.411),(-53.01,302.014)],.4)                                         # LD02
cebra([(193.6,536.7),(198,538.1),(206.6,540.3)],2.3,1.0)                              # acceso al supermercado desde la estación
cebra([(190.4,522.6),(195.0,518.0)],3.6,.86,dir=(.46,.89))                             # paso entre la estación y el supermercado
cebra([(375.8,652.0),(375.8,660.8)],4.0,.97)                                           # Benito Galcerán, ante la entrada del aparcamiento
raya([(372.7,655.7),(372.7,658.9)],.4);raya([(379.2,652.6),(379.2,655.6)],.4)
cebra([(386.0,662.3),(391.4,662.5)],1.5,.76);raya([(386.6,663.5),(391.4,663.6)],.3)
raya([(377.9,659.3),(379.7,661.0),(381.3,659.4),(383.0,661.1),(384.6,659.8)],.1)
cebreado([(200.9,540.9),(208.5,548.1),(192.2,549.5)],(.55,-.83))                       # isleta pintada del acceso al supermercado
cebreado([(186.7,544.4),(192.4,543.5),(188.0,547.3)],(.75,.66),1.1,.35,.12)
raya([(222.5,549.8),(209,553.7),(201,559.6),(199,556.2),(200,555.4),(206.8,554.2),(209,553.7)],.12)
# --- 3. Plazas sin pintar: aparcamiento oeste y sur del supermercado
for i in range(8):
    x=204.2+2.5*i;z=524.5-.4*i;raya([(x,z),(x+1.45,z+9.6)])
raya([(204.9,529.3),(223.3,526.4)])
for i in range(7):
    x=214.1+2.5*i;z=538.2-.4*i;raya([(x,z),(x+.8,z+4.8)])
for x,z in((216.6,524.9),(219.1,524.5)):mete(box(x-.55,z-.55,x+.55,z+.55),2);raya([(x-.25,z-.3),(x-.05,z+.05),(x+.25,z+.05),(x+.3,z+.32)],.09)      # símbolo simplificado de plaza reservada
# --- 4. Una sola línea entre plazas contiguas. Se retiran las dos rayas que dibujaba el catálogo.
def juego(g):return transform(lambda e,n:G.juego(e,n),g)
filas={};viejas=[]
for p in G.plazas():
    if p['clase'] in('singular','linea') or p['zona']=='muelle':continue
    filas.setdefault(p['fila'],[]).append(p);viejas+=[juego(q) for q in G.marca_plaza(p)]
for id,ps in filas.items():
    s=[]
    for p in ps:
        u=G.grado(p['g']);v=(-u[1],u[0]);s.append([((p['c'][0]+k*p['W']/2*v[0],p['c'][1]+k*p['W']/2*v[1]),u,p['L']) for k in(-1,1)])
    q=[r for t in s for r in t];usados=set()
    for i,(c,u,Lg) in enumerate(q):
        if i in usados:continue
        m=[c];usados.add(i)
        for j in range(i+1,len(q)):
            if j in usados:continue
            d=(q[j][0][0]-c[0],q[j][0][1]-c[1])
            if abs(d[0]*-u[1]+d[1]*u[0])<.75 and abs(d[0]*u[0]+d[1]*u[1])<1.6:m.append(q[j][0]);usados.add(j)
        k=(sum(a for a,_ in m)/len(m),sum(b for _,b in m)/len(m));mete(juego(G.rect(k,u,Lg,.1)),clip=False)
arbol=STRtree([q.buffer(.05) for q in viejas]);geo=[q.buffer(.05) for q in viejas]
def quitar(v,extra=()):
    o=[]
    for i,t in enumerate(tris(v)):
        c=Point(t.mean(0))
        if any(geo[k].contains(c) for k in arbol.query(c)) or any(e.contains(c) for e in extra):o.append(i)
    return o
pp05=box(-61.5,292,-55,297.4)
Q=dict(villa=quitar(A and J('fase2/marcas42.json')['t'][0]),fase2=quitar(F['marcas'][0]),mise=quitar(S['marcas'][0],[pp05]))
# Pintura de las entregas 0.22, 0.27 y 0.28, elevada 5 cm: se retira donde el catálogo o esta capa ya la dibujan
nuevas=[Polygon(t) for o in out for t in tris(o)]+[juego(p) for _,_,_,ps,_ in G.todas() for p in ps]
ar=STRtree(nuevas);resto=[]
for n in('este27','lodeiro28','norte22'):
    o=[]
    for i,g in enumerate(J(n+'.json')['green']):
        if g[0] not in(0xefe9d4,0xe9e8d7):continue
        c=Polygon(g[2]).centroid
        if len(ar.query(c,predicate='dwithin',distance=2.6)):o.append(i)
        else:resto.append((n,i,round(c.x,1),round(c.y,1)))
    Q[n]=o
print('pintura antigua que se conserva',resto)
json.dump(dict(t=out,quitar=Q),open(R+'cero/marcas44.json','w'),separators=(',',':'))
print('marcas',[len(o)//6 for o in out],'retiradas',{k:len(v) for k,v in Q.items()},os.path.getsize(R+'cero/marcas44.json'))
# --- 5. Señales verticales deducidas de la marca o del paso (certeza C: pendientes de validar en la calle)
ya=[]
for f,n in(('mise41/entorno41.js','SENALES'),('fase2/mobiliario42.js','SENALES42')):
    t=open(R+f).read();a=t.index('export const '+n+'=');ya+=[(float(x),float(z),k) for x,z,k in re.findall(r"\[(-?[\d.]+),(-?[\d.]+),'(\w+)'",t[a:t.index('\n',t.index(']]',a))])]
ya+=[(95.6,516.5,'prohibida'),(60.6,512.3,'paso')]
roads={r[0]:r for r in CIU['roads']};TIPO={'S-13':'cebra','R-1':'ceda','R-2':'stop','R-402':'rotonda'};sen=[]
FUERA={'PP04','PP05','PP06','PP09','PP10','PP26','PP36','PP08'}      # accesos a aparcamientos y pasos con semáforo
for s in CAT['senales_pendientes']:
    k=TIPO.get(s['codigo']);x,_,z=s['juego']
    if not k or s.get('motivo') in FUERA:continue
    o=roads.get(s['carril']['osm'])
    if not o:continue
    l=LineString(o[3]);p=Point(x,z);c=l.interpolate(l.project(p));v=(x-c.x,z-c.y);h=math.hypot(*v)
    if h<.5:continue
    d=(v[1]/h,-v[0]/h)                                                                # sentido de la marcha que deja la señal a su derecha
    if ROAD.distance(p)<.35:
        n=(v[0]/h,v[1]/h);t=0
        while t<9 and ROAD.distance(Point(x+n[0]*t,z+n[1]*t))<.4:t+=.1
        x+=n[0]*t;z+=n[1]*t
        if t>=6:continue
    p=Point(x,z)
    if EDI.distance(p)<.15 or any(math.hypot(a-x,b-z)<(12 if q==k else 1.2) for a,b,q in ya):continue
    ya.append((x,z,k));sen.append([round(x,2),round(z,2),k,round(math.atan2(-d[1],-d[0]),3)])
# Postes que caían en la línea de paso de los peatones (red del juego): se apartan 10–50 cm, siempre dentro de la acera
MUEVE={(-45.17,226.5):(.15,0),(-308.05,595.06):(-.11,.28),(203.83,587.9):(.04,.09),(193.5,594.33):(.07,-.39),(110.3,527.03):(-.37,-.15),(-296.33,610.8):(0,.2),(-257.7,680.57):(-.28,-.11),(175.75,689.16):(-.28,-.28),(157.21,695.27):(.17,.25),(175.99,702.08):(-.19,-.46)}
for q in sen:
    d=MUEVE.get((q[0],q[1]))
    if d:q[0],q[1]=round(q[0]+d[0],2),round(q[1]+d[1],2)
json.dump(sen,open(R+'cero/senales44.json','w'),separators=(',',':'));import collections;print('señales',len(sen),collections.Counter(s[2] for s in sen))
