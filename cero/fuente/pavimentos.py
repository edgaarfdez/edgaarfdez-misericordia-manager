"""Calles de plataforma única: polígonos enrasados, recortados contra las huellas de los edificios. Salida: cero/pavimentos44.json
Contornos: ortofoto PNOA y Street View (ago 2026, consultado). Certeza A salvo donde se indica."""
import json,os
from shapely.geometry import Point,Polygon,LineString,box
from shapely.ops import unary_union
from shapely import affinity
R=os.path.dirname(os.path.abspath(__file__))+'/../../';C=json.load(open(R+'city.json'))
E=unary_union([Polygon(b[1]).buffer(0) for b in C['buildings'] if len(b[1])>2])
def limpia(p,m=.6):
    q=p.difference(E.buffer(-.25));return [g for g in getattr(q,'geoms',[q]) if g.geom_type=='Polygon' and g.area>m]
LOSA,ADOQUIN='losa','adoquin'
import math
from shapely import constrained_delaunay_triangles as cdt
def piezas(g):
    if g.is_empty:return []
    return [g] if g.geom_type=='Polygon' else [p for q in getattr(g,'geoms',[]) for p in piezas(q)]
def tri(p,q=4):
    o=[];x0,y0,x1,y1=p.bounds
    for a in range(math.floor(x0/q),math.ceil(x1/q)):
        for b in range(math.floor(y0/q),math.ceil(y1/q)):
            for g in piezas(p.intersection(box(a*q,b*q,a*q+q,b*q+q))):
                for t in cdt(g).geoms:
                    if t.area>1e-4:o+=[round(v*1000) for k in list(t.exterior.coords)[:3] for v in k]
    return o
Z=[];plataformas=[];vados=[];cantos=[]
def zona(id,p,m,h,q=4,a=.6):
    g=unary_union(limpia(p.buffer(0),a));Z.append(dict(id=id,m=m,h=h,t=tri(g,q)));print(id,round(g.area),'m2',len(Z[-1]['t'])//6,'triángulos')
def plataforma(p):plataformas.append([[round(a,2),round(b,2)] for a,b in p.exterior.coords[:-1]])
# --- Avenida de Cervantes, de la Avenida de Galicia a San Francisco, con la explanada de la Praza de Abastos (pescadería)
cerv=Polygon([(53.3,527.1),(59.6,527.95),(62.6,528.25),(64.6,529.5),(69.4,530.7),(71.2,534.6),(63.9,549.4),(66.6,550.9),(65.4,556.6),(62.6,566),(61.1,575),(60.6,596.3),(61.75,598.2),(62.75,602.75),(60.5,604.15),(61.05,608.2),(61.25,613.5),(61.4,615.6),(65.1,615.75),(65.3,619.8),(66.2,620.3),(65.4,622.6),(67.5,634),(69.5,650),(71.5,661.4),(78.8,660.9),(80.2,667.5),(83.2,671.8),(84.6,679),(83.2,684),(85.6,697.5),(89.9,716.6),(86.4,718.7),(82.7,720.5),(79.6,722.3),(68.6,717.2),(67.5,716.2),(79,716),(75,707),(70.6,688),(69.3,688.6),(66,676),(58.8,650),(57.2,638),(56.4,625),(53,623),(52.2,616),(50.8,612),(50.5,597),(44.5,588),(45.5,570),(47.6,557.4),(49.3,554.6),(52.6,534.2)]).buffer(0)
import re
eje=LineString(json.loads(re.search(r'EJE_CERVANTES=(\[\[.*\]\])',open(R+'cero/arboles44.mjs').read()).group(1)))
adq=eje.buffer(1.65,cap_style=2)
zona('cervantes',cerv.difference(adq),LOSA,.012);zona('cervantes-calzada',adq,ADOQUIN,.012);plataforma(cerv)
vados+=[[62.6,528.25,64.6,529.5],[64.6,529.5,69.4,530.7],[89.9,716.6,86.4,718.7],[86.4,718.7,82.7,720.5]]      # vado corrido en la embocadura
isl=Polygon([(197.5,538.6),(198.6,537.8),(199.8,538.4),(206.4,546.4),(206.1,548.2),(195.9,548.9),(194.8,547.7),(196.4,545)]).buffer(.45)
# --- Huecos entre acera y fachada (cero/fuente/huecos.py), con el material de la acera contigua
import collections;hu=collections.defaultdict(list)
for m,g in json.load(open(R+'cero/fuente/huecos.json')):hu[m].append(Polygon(g[0],g[1:]).buffer(0))
for m,l in hu.items():zona('huecos-'+m,unary_union(l).difference(isl),m,.006,14,.01)
JU=json.load(open(R+'cero/fuente/juntas.json'))
if JU['juntas']:g=unary_union([Polygon(p[0],p[1:]).buffer(0) for p in JU['juntas']]);Z.append(dict(id='juntas-paso',m='asfalto',h=.024,c=1,t=tri(g,14)));print('juntas-paso',round(g.area,1),'m2')
# --- Isleta pintada del acceso al supermercado: en la ortofoto es calzada con cebreado, no una acera con bordillo
llanas=[[[round(a,2),round(b,2)] for a,b in isl.exterior.coords[:-1]]]
Z.append(dict(id='isleta-pintada',m='asfalto',h=0,c=1,t=tri(isl)))
# --- Parque infantil tras San Francisco: suelo de caucho en tres tonos (ortofoto PNOA)
par=Polygon([(154.9,637.6),(156.6,635.3),(163.8,633.6),(166.9,635.6),(173.0,650.2),(170.8,654.6),(163.0,656.2),(159.0,655.4)])
a=Polygon([(150,630),(170,630),(168,640),(161,645.5),(155,646)]);c=Point(163.4,646.8).buffer(2.9)
zona('parque-azul',par.intersection(a).difference(c),'caucho_azul',.05);zona('parque-gris',par.intersection(c),'caucho_gris',.05);zona('parque-rojo',par.difference(a).difference(c),'caucho_rojo',.05)
# --- Arranque norte del Puente de la Misericordia: la acera oeste adoquinada se estrecha hasta el pretil en vez de cortarse a escuadra
borde=[(-60.95,299.1),(-61.35,300.6),(-62.0,302.6),(-62.75,304.6),(-63.1,305.6)]
zona('puente-norte',Polygon([(-62.7,299.1),*borde,(-63.5,305.6),(-62.62,302.0)]),'adoquin_ribera',.006);cantos.append([list(p) for p in borde])
json.dump(dict(zonas=Z,plataformas=plataformas,vados=vados,cantos=cantos,llanas=llanas,fuera=JU['cantos'],restos=sum(JU['restos'],[]),faldas=sum(JU['faldas'],[])),open(R+'cero/pavimentos44.json','w'),separators=(',',':'))
