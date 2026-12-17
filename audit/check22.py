from pathlib import Path
from shapely.geometry import Point
import csv
exec(Path('geo/atlas.py').read_text().split('features=[]')[0])
zones=['B7','B8','C8']
D=json.load(open('norte22.json'))
M=D['models'];ids={k for k in owners if owners[k] in zones}
assert set(M)|set(json.load(open('siete.json'))).intersection(ids)==ids
assert len(ids)==19 and len(M)==16
g=json.load(open('atlas.geojson'))['features']
assert len(g)==64 and sum(f['properties']['estado']=='Pendiente' for f in g)==27
for k,m in M.items():
 q=dict(rows)[k];ps=[Polygon(r['p'],r['holes']) for r in m['b']]
 u=shapely.union_all(ps)
 assert u.is_valid and abs(u.area-sum(v.area for v in ps))<.001
 assert q.symmetric_difference(Polygon(u.exterior)).area<.001
 assert all(q.intersection(v).area<.001 for j,v in rows if j!=k)
 for r,v in zip(m['b'],ps):
  assert all(r['y']-max(0,s[1]-540)*.08>1 for s in r['s'])
  if not r['r']:assert m['i'] in (11,13,17);continue
  faces=[Polygon([p[:2] for p in f]) for f in r['r']]
  assert abs(sum(t.area for t in faces)-v.area)<.01 and shapely.union_all(faces).symmetric_difference(v).area<.01
print('19 huellas registradas, 3 conservadas, 16 intervenidas,',sum(len(m['b']) for m in M.values()),'cuerpos. Verificación de envolventes nuevas, cubiertas y altura sobre rasante.')
area=shapely.union_all([tiles[k] for k in zones])
built=shapely.union_all([v for k,v in rows if v.intersects(area)])
m=[]
for n,c,h,v in json.load(open('viario20.json'))['surfaces']:
 if n not in ['asfalto','pintura','acera','borde']:continue
 a=shapely.polygons(np.array(v).reshape(-1,3,2)/1000);m.extend(a[shapely.intersects(a,area)])
via=shapely.union_all(m)
for i,t,a in D['axes']:assert via.buffer(.02).covers(LineString(a)),i
for x,z,r in D['trees']:
 for k in range(8):
  for j in range(6):
   t=k*math.pi/4+j*.19;R=r*math.sin(math.pi*j/5)*(.91+.08*math.sin(3*t+x))
   p=Point(x+R*math.cos(t),z+R*math.sin(t))
   assert area.contains(p) and not via.contains(p) and not built.contains(p)
for e,h,k in D['lines']:assert LineString(e).disjoint(via|built)
for a,b in [('B7','B8'),('B8','C8'),('B7','C7'),('C8','C7'),('B8','A8'),('C8','D8')]:
 edge=tiles[a]&tiles[b];assert edge.length>100 and not edge.area
 print(a,b,round(edge.length,3),'m')
print('27 ejes cubiertos ±2 cm.',len(D['trees']),'copas fuera de vías y huellas.',len(D['lines']),'tramos de cierre.')
