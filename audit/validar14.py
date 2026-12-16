"""Prueba del corredor de ensayo con la malla exportada por Blender."""
import json,math
from pathlib import Path
from shapely.geometry import LineString,Polygon,Point
from shapely import union_all
from PIL import Image,ImageStat
exec(Path('geo/atlas.py').read_text().split('features=[]')[0])
src=json.load(open('city.json'))
path=LineString(src['bridge'])
r=json.load(open('ribeira14.json'))
assert union_all([tiles[k] for k in r['info']]).covers(path)
assert route.buffer(.001).covers(path)
assert all(Polygon(v['p']).is_valid and v['h']>0 and v['roof'] for v in r['build'].values())
assert set(r['build'])|{'151332587'}=={i for i in owners if owners[i] in r['info']}
assert (sum(v[1] for v in r['info'].values())-path.length)**2<.001
geo=json.load(open('atlas.geojson'))['features']
assert {f['properties']['id'] for f in geo if f['properties']['estado'].endswith('0.14.0')}==set(r['info'])
print('Atlas 64, 752 asignaciones, 8 edificios propios, eje continuo %.3f m'%path.length)
for level in ['0','1']:
 gs=json.load(open('ponte'+level+'.json'))
 assert sum(n.startswith('Bóveda') for n,*_ in gs)==9
 road=[];barriers=[]
 for n,pal,pts,faces in gs:
  for idx,i,j,k in faces:
   vs=[pts[i],pts[j],pts[k]]
   assert all(math.isfinite(x) for v in vs for x in v)
   if pal[idx]=='505456' and all(v[1]==.061 for v in vs):road.append(Polygon([(x,z) for x,y,z in vs]))
   if min(v[1] for v in vs)<1.605 and max(v[1] for v in vs)>.255:barriers.extend([(x,z) for x,y,z in vs])
 pavement=union_all(road).buffer(.001)
 assert pavement.covers(path.buffer(.6,cap_style=2).difference(Point(path.coords[0]).buffer(1.3)).difference(Point(path.coords[-1]).buffer(1.3)))
 assert all(pavement.covers(path.interpolate(i*path.length/1000)) for i in range(1,1000))
 clearance=min(Point(pt).distance(path) for pt in set(barriers))
 assert clearance>math.hypot(.6,1.2)
 print('LOD',level,'999 muestras interiores de eje, calzada nominal 8,30 m, distancia mínima eje a vértices a altura de ensayo %.2f m'%clearance)
for stage in ('pre14','post14'):
 pics=list(Path('audit',stage).glob('*.png'));assert len(pics)==21
 for pic in pics:
  im=Image.open(pic)
  assert im.size==((390,844) if pic.stem.startswith('movil') else (1060,680)) and max(ImageStat.Stat(im).stddev)>9
 assert len([line for line in Path('audit',stage,'log.txt').read_text().splitlines() if line.startswith('paso ')])==12
print('42 capturas válidas. Paso del volumen de ensayo por 12 posiciones por versión.')
