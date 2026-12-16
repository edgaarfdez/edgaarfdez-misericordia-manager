import json
from shapely.geometry import Polygon,LineString
d=json.load(open('city.json'));p=Polygon(d['plaza']);route=LineString(json.load(open('sectores/itinerario.json'))['points'])
rows=[(r[0],Polygon(r[1])) for r in d['buildings']+json.load(open('volumes.json'))['models']]+[(r[0],Polygon(r[4][0])) for r in d['courts']]+[(r['id'][4:],Polygon(r['footprintXZ'])) for r in json.load(open('sectores/inventario.json'))]
special=['186001860','186001861','151332587','151228821','151229065','r2531121','r3394133']
g={k:dict(category='S' if k in special or p.distance(q)<2 else 'A' if route.distance(q)<22 or p.distance(q)<27 or any(q.distance(a)<28 for i,a in rows if i in special) else 'B',plaza=p.distance(q)<2) for k,q in rows}
from collections import Counter
print(Counter(v['category'] for v in g.values()));json.dump(g,open('categorias.json','w'))
