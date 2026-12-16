exec(open('geo/priority.py').read().split('from collections')[0])
import numpy as np,shapely
from pyproj import Transformer
from collections import Counter
import math
fwd=Transformer.from_crs(4326,25829,always_xy=True)
def local(v):
 x,y=fwd.transform(*v);x-=612721.259;y-=4835578.943
 return complex(.362*x+.93218*y,.93218*x-.362*y)
o,l,_,r=map(local,json.load(open('limite.geojson'))['geometry']['coordinates'][0][:4])
def pt(i,j):
 q=o+(r-o)*i/8+(l-o)*j/8
 return q.real,q.imag
def cell(i,j):return chr(65+j)+str(i+1)
tiles={cell(i,j):Polygon([pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)]) for i in range(8) for j in range(8)}
sea=Polygon(d['sea']).buffer(0)
union=shapely.union_all(list(tiles.values()))
assert abs(union.area-sum(q.area for q in tiles.values()))<.001 and len(tiles)==64
def owner(poly):return max(tiles,key=lambda i:tiles[i].intersection(poly).area)
owners={k:owner(q) for k,q in rows}
assert len(owners)==len(rows)==752
road=[(i,LineString(a),name) for i,t,w,a,name in d['roads']]
b=LineString(d['bridge'])
annex=next(q for k,q in rows if k=='186001861')
work=[('Misericordia',annex.buffer(11),'Cierre, sacristía y reja','Confirmar cotas, huecos y frescos'),('Puente',b.buffer(6),'Tablero y apoyos','Medir arcos y estribos'),('Carlos V',next(q for k,q in rows if k=='151332587'),'Fábrica del arco','Medir gálibo y relieves'),('Praza Maior',p,'Galerías y pavimento','Contrastar alzados'),('Concepcionistas',next(q for k,q in rows if k=='r2531121'),'Portada','Medir posición y relieves')]
t=Transformer.from_crs(25829,4326,always_xy=True)
def gps(x,z):
 k=.362**2+.93218**2
 return t.transform(612721.259+(.362*x+.93218*z)/k,4835578.943+(.93218*x-.362*z)/k)
features=[]
for name,q in sorted(tiles.items()):
 ids=[k for k in owners if owners[k]==name]
 links=[k for k,v in rows if k not in ids and q.intersection(v).area>.01]
 names=sorted({n for k,v,n in road if n and v.intersects(q)})
 hits=[a for a in work if a[1].intersects(q)]
 info=dict(id=name,estado='En revisión' if hits else 'Pendiente',edificios=ids,compartidos=links,calles=names,agua=round(q.intersection(sea).area,1),superficie=round(q.area,1),clases=dict(Counter(g[k]['category'] for k in ids)),referencias=['OSM · IGN · DGC']+[a[0] for a in hits],fidelidad='Mixta, con estimaciones' if hits else 'Base sin validación individual',problemas='Registro aéreo provisional',correcciones=[a[2] for a in hits],pendientes=[a[3] for a in hits] or ['Revisión a escala de calle'])
 features.append(dict(type='Feature',properties=info,geometry=dict(type='Polygon',coordinates=[[gps(x,z) for x,z in q.exterior.coords]])))
print('Áreas',union.area,'edificios',len(owners),'agua',sum(i['properties']['agua'] for i in features),'ancho y alto',abs(r-o)/8,abs(l-o)/8)
print([(a, [k for k,v in tiles.items() if v.intersects(poly)]) for a,poly,*_ in work])
json.dump(dict(type='FeatureCollection',features=features),open('atlas.geojson','w'),ensure_ascii=False)
# Compare ground data independently from the manual image registration
from shapely.geometry import Point
print('Muelle/puente distancias al agua', [round(Point(p).distance(sea.boundary),2) for p in (d['bridge'][0],d['bridge'][-1])])
print('cota relativa extremos',[(p,max(0,p[1]-540)*.08) for p in [d['bridge'][0],d['bridge'][-1]]])
