"""PNOA-MA IGN EPSG:25829 612580,4835490,612960,4835860, 1520x1480.
Lectura manual sobre recorte x=300 y=0 ancho 970, reducido a 660 px.
"""
from shapely.geometry import Point
exec(open('geo/atlas.py').read().split('features=[]')[0])
cells='A1 A2 B1 B2 A3 B3 C3'.split()
region=shapely.union_all([tiles[k] for k in cells])
s=json.load(open('paseo12.json'))
lots=json.load(open('tramos.json'))
parts=[Polygon(m['p']) for v in lots.values() for m in v]
assert all(p.is_valid and p.area>0 for p in parts)
walls=shapely.union_all(parts+[q for k,q in rows if k not in lots and q.intersects(region)])
def point(x,y):
 e=(300+x*970/660)/4-141.259
 n=281.057-y*970/660/4
 return Point(round(.362*e+.93218*n,2),round(.93218*e-.362*n,2))
# Coronas grandes en el linde de las dos zonas escolares y junto al instituto.
grove=[]
for x,y,r in [(360,320,3),(380,319,4),(403,315,4.4),(424,315,4.8),(444,312,4.1),(467,314,3.8),(491,315,3.2),(519,316,4.5),(538,315,3.7),(560,332,3.2),(519,374,3),(521,400,3.3),(365,365,2.4),(358,399,2.4),(349,441,2.6),(413,620,3.8),(404,685,3),(404,715,3),(401,737,3),(644,940,3.2),(365,182,2.8)]:
 p=point(x,y)
 if region.contains(p.buffer(r)) and walls.distance(p)>r*.8 and all(p.distance(Point(u,v))>2.7 for u,v in s['trees']):grove.append([p.x,p.y,r])
cars=[]
for x,y,a in [(103,296,-.29),(103,311,-.29),(104,326,-.3),(104,342,-.36),(112,365,-.78),(237,312,-.32),(236,331,-.32),(238,427,-.32),(244,462,-.32),(251,502,-.32),(285,555,1.27),(307,557,1.27),(317,558,1.27)]:
 p=point(x,y)
 if x<120 and region.contains(p.buffer(2.4)) and walls.distance(p)>1.3:cars.append([p.x,p.y,a])
for l in [2.27,7.35,14.97]:
 cars.append([round(70.84+.94*l-.82,2),round(26.78-.341*l-2.27,2),1.222])
for l in [14,20,47,64,70]:
 p=LineString([(108.62,-19.22),(186.68,-45.02)]).offset_curve(-3.04).interpolate(l)
 if walls.distance(p)>1.65: cars.append([round(p.x,2),round(p.y,2),-.319])
print('Copas',len(grove),'vehículos',len(cars))
import csv
with open('registro0130.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['celda','id','referencia','tratamiento','límites'])
 entries={r['id']:r for r in csv.DictReader(open('registro0120.csv'))}
 for k in cells:
  for i,q in rows:
   if owners[i]!=k:continue
   ref=entries.get(i,{}).get('parcela','')
   w.writerow([k,i,ref,('perfil '+entries[i]['perfil'] if i in lots else 'revisión del conjunto anterior'),'OVC parcial, cotas estimadas' if ref else 'PNOA, sin alzado confirmado'])
  if k in ['A3','B3']:w.writerow([k,'','PNOA','paseo y arbolado','sin edificios propios'])
json.dump(dict(grove=grove,cars=cars),open('pulido.json','w'))
