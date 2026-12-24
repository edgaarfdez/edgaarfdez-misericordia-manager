"""Reconstruye las aceras de la villa a partir de viario20.json. Salida: real/aceras40.json y real/fuente/inventario_aceras.csv
Uso: python3 real/fuente/aceras.py    (requiere shapely, numpy y mapbox_earcut)
 1. Une los triángulos sueltos en polígonos (acera, bordillo, calzada).
 2. Devuelve a calzada las 120 zonas que la ortofoto PNOA muestra como aparcamiento o calzada, y la batería de la Travesía da Marina.
 3. Saca el bordillo como pieza propia de 15 cm donde la acera toca calzada, con vados en los pasos de peatones medidos.
 4. Reparte el pavimento por calles: material según Street View y despiece girado con cada calle."""
import json,math,csv,sys,os
import numpy as np,mapbox_earcut as ec
from shapely.geometry import Polygon,MultiPolygon,LineString,Point,box,MultiPoint
from shapely.ops import unary_union,linemerge,voronoi_diagram
from shapely.strtree import STRtree
from shapely import affinity,prepared
R=os.path.dirname(os.path.abspath(__file__))+'/../../'
V=json.load(open(R+'viario20.json'));C=json.load(open(R+'city.json'))
IV=json.load(open(R+'infraestructura-viaria/catalogo/infraestructura.json'));PC=json.load(open(R+'infraestructura-viaria/catalogo/propuesta_calzada.json'))
from calles_real import CALLES,EXPLANADA,CALZADA_EXTRA,EXCLUIR,QUITA,PLATAFORMAS
def capa(tipos,hs=None):
    T=[]
    for n,c,h,v in V['surfaces']:
        if n in tipos and (hs is None or h in hs):
            a=np.array(v,float).reshape(-1,3,2)/1000
            for t in a:
                p=Polygon(t)
                if p.area>1e-6:T.append(p.buffer(0))
    return unary_union(T).buffer(.004,join_style=2).buffer(-.004,join_style=2)
def polis(g):
    if g.is_empty:return []
    if g.geom_type=='Polygon':return [g]
    return [p for q in getattr(g,'geoms',[]) for p in polis(q)]
# Ámbito: la villa. La orilla de la Misericordia y el puente quedan fuera (zona protegida).
VILLA=box(-700,330,700,1100).difference(box(-135,300,-28,497))
exp=Polygon(EXPLANADA);excl=unary_union([Polygon(p) for p in EXCLUIR]+[exp])
print('uniendo…')
ACERA=capa(['acera','rua','praza']);BORDE=capa(['borde']);CALZ=capa(['asfalto','parking','plazas','pintura'],[61])
nueva=unary_union([Polygon(z['contorno'],z['huecos']).buffer(0) for z in PC['zonas']]+[Polygon(p) for p in CALZADA_EXTRA]).buffer(.03)
P0=ACERA.union(BORDE);NC=nueva.intersection(P0).union(unary_union([Polygon(p) for p in CALZADA_EXTRA]).difference(capa(['asfalto','parking'],[61]).buffer(-.02))).intersection(box(-700,330,700,1100).difference(exp)).difference(box(-135,300,-28,491.5))
P=P0.intersection(VILLA).difference(NC).difference(excl)
ZONAS=unary_union([Polygon(p) for p in CALZADA_EXTRA[1:]]+[Polygon(p[2]) for p in PLATAFORMAS]).buffer(.35)
PLAT=unary_union([Polygon(p[2]) for p in PLATAFORMAS]);_q=unary_union([Polygon(p) for p in QUITA]);NC=NC.difference(PLAT).difference(_q);P=P.union(PLAT).difference(NC)
P=unary_union([p for p in polis(P.buffer(-.05,join_style=2).buffer(.05,join_style=2)) if p.area>.3])
ROAD=CALZ.union(NC).difference(P)
# Plazas de aparcamiento medidas que caían sobre terreno sin firme: pasan a calzada
import math as _m
PZ=unary_union([affinity.translate(affinity.rotate(box(-p['largo']/2-.35,-p['ancho']/2-.35,p['largo']/2+.35,p['ancho']/2+.35),_m.degrees(_m.pi/2-p['giro']) ,origin=(0,0)),p['juego'][0],p['juego'][2]) for p in IV['plazas'] if VILLA.contains(Point(p['juego'][0],p['juego'][2]))])
FALTA=PZ.buffer(.6).buffer(-.6).difference(P.union(ROAD).buffer(.01)).difference(unary_union([Polygon(b[1]).buffer(0) for b in C['buildings'] if len(b[1])>2])).intersection(VILLA)
FALTA=unary_union([p for p in polis(FALTA) if p.area>.4]);NC=NC.union(FALTA.buffer(.03));ROAD=ROAD.union(NC).difference(P);print('firme nuevo bajo plazas',round(FALTA.area),'m²')
# La acera llega hasta la fachada: se cierran las franjas de terreno de menos de 3 m entre el pavimento y los edificios.
ED=unary_union([Polygon(b[1]).buffer(0) for b in C['buildings']+json.load(open(R+'volumes.json'))['models'] if len(b[1])>2])
VERDE=unary_union([Polygon(z[2]).buffer(0) for z in C['zones'] if len(z[2])>2 and z[1] in('garden','grass','park','meadow','forest','pitch','playground','scrub')]+[capa(['verde','zona','jardin'],[52]).buffer(-.2)])
_t=open(R+'real/ambito40.js').read();PARQUE=Polygon(json.loads(_t.split('JARDIN=')[1].split('   //')[0]))
ED=ED.union(PARQUE)
hueco=P.union(ED).buffer(1.5,join_style=2).buffer(-1.5,join_style=2).difference(P.union(ED).union(ROAD).union(VERDE)).intersection(VILLA).difference(excl)
RELL=[p for p in polis(hueco.buffer(-.02)) if p.area>.15 and p.distance(ED)<.3 and p.distance(P)<.3]
P=P.union(unary_union([p.buffer(.05) for p in RELL]).difference(ROAD)).buffer(.01).buffer(-.01)
print('cerrados',len(RELL),'huecos junto a fachada,',round(sum(p.area for p in RELL)),'m²')
# Edificios: la acera nunca entra en ellos más de lo que ya entraba (no se recorta: el zócalo apoya encima).
# Calle más próxima y su dirección, por celdas de Voronoi de los ejes con nombre
ejes=[];
for id,t,w,p,n in C['roads']:
    if t in('footway','path','steps','service') and not n:continue
    if n in('Paseo Marítimo de Viveiro','Pasaxe'):continue
    l=LineString(p).simplify(.35);q=list(l.coords)
    for a,b in zip(q,q[1:]):
        if math.dist(a,b)<.4:continue
        ejes.append((n or t,math.atan2(b[1]-a[1],b[0]-a[0]),LineString([a,b])))
pts=[];de=[]
for i,(n,a,l) in enumerate(ejes):
    k=max(1,int(l.length/2))
    for j in range(k+1):
        pts.append(l.interpolate((j+.5)/(k+1),normalized=True));de.append(i)
vor=voronoi_diagram(MultiPoint(pts),envelope=box(-700,300,700,1100));tr=STRtree(pts);por={}
for c in vor.geoms:
    k=[i for i in tr.query(c) if c.covers(pts[i])]
    if k:por.setdefault(de[k[0]],[]).append(c)
celdas=[(i,unary_union(cs)) for i,cs in por.items()]
print(len(ejes),'ejes',round(P.area),'m² de pavimento',round(NC.area),'m² devueltos a calzada')
# Bordillo: contorno de P en contacto con calzada
prROAD=prepared.prep(ROAD.buffer(.06));cadenas=[]
def anillos(g):
    for p in polis(g):
        yield np.array(p.exterior.coords if p.exterior.is_ccw else list(p.exterior.coords)[::-1])
        for r in p.interiors:yield np.array(list(r.coords)[::-1] if r.is_ccw else r.coords)
for r in anillos(P.simplify(.012)):      # interior a la izquierda en (x,z)
    q=[]
    for a,b in zip(r,r[1:]):
        L=np.hypot(*(b-a))
        if L<1e-4:continue
        n=max(1,math.ceil(L/1.0-1e-6))
        for k in range(n):q.append(a+(b-a)*k/n)
    m=len(q);toca=[]
    for i in range(m):
        a,b=q[i],q[(i+1)%m];d=b-a;L=np.hypot(*d);u=np.array([d[1],-d[0]])/L*.12;c=(a+b)/2+u
        toca.append(prROAD.contains(Point(c)))
    if not any(toca):continue
    if all(toca):cadenas.append(([tuple(x) for x in q]+[tuple(q[0])],True));continue
    s=toca.index(False);act=None
    for j in range(1,m+1):
        i=(s+j)%m
        if toca[i]:
            if act is None:act=[tuple(q[i])]
            act.append(tuple(q[(i+1)%m]))
        elif act:cadenas.append((act,False));act=None
    if act:cadenas.append((act,False))
cadenas=[c for c in cadenas if LineString(c[0]).length>.5]
# Vados de los pasos medidos en la ortofoto (rebaje hasta 2 cm sobre calzada; ancho del paso + alas de 0,9 m)
VAD=[]
for p in IV['pasos']:
    for e in('entrada','salida'):
        b=p[e]['borde'];c=Point(b[0],b[2])
        mejor=min(cadenas,key=lambda k:LineString(k[0]).distance(c));l=LineString(mejor[0]);d=l.distance(c)
        if d>2.2 or not VILLA.contains(c):continue
        s=l.project(c);q=l.interpolate(s);u=l.interpolate(min(l.length,s+.4));w=l.interpolate(max(0,s-.4));t=math.atan2(u.y-w.y,u.x-w.x)
        VAD.append(dict(paso=p['id'],x=q.x,z=q.y,t=t,w=p['ancho']/2+.1,cert=p['certeza']))
FONDO=1.5;ALA=.9;MIN=.022
def rebaje(x,z):
    """fracción de rebaje 0..1 en un punto de la acera"""
    r=0
    for v in VAD:
        dx,dz=x-v['x'],z-v['z']
        if abs(dx)+abs(dz)>9:continue
        c,s=math.cos(v['t']),math.sin(v['t']);l=abs(dx*c+dz*s);d=max(0,-dx*s+dz*c)
        f=1 if l<=v['w'] else max(0,1-(l-v['w'])/ALA);r=max(r,f*max(0,1-d/FONDO))
    return r
ALTO=198;CAIDA=137-MIN*1000
hh=lambda x,z:round(ALTO-CAIDA*rebaje(x,z))
zv=unary_union([affinity.translate(affinity.rotate(box(-v['w']-ALA,-.25,v['w']+ALA,FONDO),math.degrees(v['t']),origin=(0,0)),v['x'],v['z']) for v in VAD]) if VAD else Polygon()
print(len(cadenas),'tramos de bordillo,',round(sum(LineString(c).length for c,_ in cadenas)),'m;',len(VAD),'vados')
def tri(p):
    r=[np.array(p.exterior.coords[:-1])]+[np.array(i.coords[:-1]) for i in p.interiors];v=np.vstack(r)
    return v[ec.triangulate_float64(v,np.cumsum([len(x) for x in r],dtype=np.uint32))]
lineas=unary_union([LineString(c) for c,_ in cadenas])
PAV=P.difference(lineas.buffer(.15,cap_style=2,join_style=2));MATS=['losa_gris','bicolor','losa_vial','hidraulica','losa_casco','adoquin']
def rejilla(g):   # las superficies grandes siguen la malla de 3 m del terreno, o este asomaría por ellas
    r=[]
    for p in polis(g):
        if p.area<12:r.append(p);continue
        x0,z0,x1,z1=p.bounds
        for x in np.arange(math.floor(x0/1.5)*1.5,x1,1.5):
            for z in np.arange(math.floor(z0/1.5)*1.5,z1,1.5):r+=polis(p.intersection(box(x,z,x+1.5,z+1.5)))
    return unary_union([]) if not r else MultiPolygon([q for q in r if q.area>1e-4])
grupos={};inv={}
def mete(mat,ang,pl,var):
    for p in polis(pl):
        if p.area<.004:continue
        for q in polis(p.simplify(.004)):
            v=tri(q);k=(mat,round(ang,3));g=grupos.setdefault(k,[]);
            for x,z in v:g.append((round(x*1000),round(z*1000),hh(x,z) if var else ALTO))
CELDA=lambda x,z:'?'
for m,cert,pg in PLATAFORMAS:
    pg=Polygon(pg);z=PAV.intersection(pg);j=MATS.index(m);r_=list(pg.minimum_rotated_rectangle.exterior.coords);a=math.atan2(r_[1][1]-r_[0][1],r_[1][0]-r_[0][0])
    mete(j,a,rejilla(z.difference(zv)),False);mete(j,a,z.intersection(zv),False);I=inv.setdefault('Estación y supermercado',[m,cert,0]);I[2]+=z.area
PAV=PAV.difference(PLAT)
for i,cel in celdas:
    n,a,_=ejes[i];z=PAV.intersection(cel)
    if z.is_empty:continue
    m,cert,_=CALLES.get(n,CALLES['*']);j=MATS.index(m)
    I=inv.setdefault(n,[m,cert,0]);I[2]+=z.area
    mete(j,a,z.difference(zv),False);vv=z.intersection(zv)
    if vv.is_empty:continue
    x0,z0,x1,z1=vv.bounds;s=.45          # rejilla fina para que el rebaje sea un plano inclinado real
    for u in np.arange(math.floor(x0/s)*s,x1,s):
        for w in np.arange(math.floor(z0/s)*s,z1,s):
            c=vv.intersection(box(u,w,u+s,w+s))
            if not c.is_empty:mete(j,a,c,True)
def ent(c):return [round(v*1000) for v in c]
K=[]
for c,cerr in cadenas:
    x,z=c[len(c)//2];n=min(((ejes[i][2].distance(Point(x,z)),ejes[i][0]) for i in range(len(ejes))))[1]
    K.append([int(cerr),1 if CALLES.get(n,CALLES['*'])[2] else 0,[w for x,z in c for w in (round(x*1000),round(z*1000),hh(x,z))]])
extra=[[],[]]
LUGO=box(-420,575,-300,640)               # Praza de Lugo: aparcamiento de adoquín (Street View, ago 2026)
for k,g in ((0,NC.difference(LUGO)),(1,NC.intersection(LUGO))):
    for p in polis(rejilla(g.buffer(.01))):extra[k]+=[w for x,z in tri(p) for w in (round(x*1000),round(z*1000))]
json.dump(dict(zonas=[[[round(a,2),round(b,2)] for a,b in p.exterior.coords[:-1]] for p in polis(ZONAS)],materiales=MATS,pavimento=[[m,a,[w for t in v for w in t]] for (m,a),v in sorted(grupos.items())],bordillos=K,calzada=extra,vados=[[round(v['x'],3),round(v['z'],3),round(v['t'],4),round(v['w'],2),v['paso'],v['cert']] for v in VAD]),open(R+'real/aceras40.json','w'),separators=(',',':'))
with open(R+'real/fuente/inventario_aceras.csv','w') as f:
    w=csv.writer(f);w.writerow(['calle','pavimento','certeza','superficie_m2'])
    for n,(m,c,s) in sorted(inv.items(),key=lambda t:-t[1][2]):w.writerow([n,m,c,round(s,1)])
print({MATS[m]:sum(len(v)//3 for (k,_),v in grupos.items() if k==m) for m in range(len(MATS))},os.path.getsize(R+'real/aceras40.json'))
