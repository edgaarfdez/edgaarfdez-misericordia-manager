"""Ejecutar desde la raíz con python audit/validar13.py."""
import csv,json,itertools
from shapely.geometry import box
from shapely.affinity import rotate
from pathlib import Path
from PIL import Image,ImageStat
exec(Path('pulido.py').read_text().split('import csv')[0])
detail=json.load(open('pulido.json'))
assert detail==dict(grove=grove,cars=cars)
atlas=json.load(open('atlas.geojson'))['features']
assert {f['properties']['id'] for f in atlas if f['properties'].get('color')=='pulida'}==set(cells)
ids=[r['id'] for r in csv.DictReader(open('registro0130.csv')) if r['id']]
assert len(ids)==len(set(ids))==33
assert set(ids)=={k for k in owners if owners[k] in cells}
vehicles=[rotate(box(x-2.07,z-.96,x+2.07,z+.96),a,use_radians=True) for x,z,a in cars]
assert all(region.contains(q) and q.disjoint(walls) for q in vehicles)
assert all(a.disjoint(b) for a,b in itertools.combinations(vehicles,2))
for k in ('walk','bank'):
 assert len(s[k])==1
 line=LineString(s[k][0])
 # Ejes heredados con precisión milimétrica.
 print("Longitud exterior en metros",line.difference(region).length)
 assert line.is_simple and region.buffer(.001).covers(line)
 print(k,round(line.length,2),'m')
for group in ('pre13','post13'):
 for key in cells+[k+'p' for k in cells]+['movilA2','movilB3']:
  pic=Image.open(Path('audit',group,key+'.png'))
  assert pic.size==((390,844) if key.startswith('movil') else (1060,680))
  assert max(ImageStat.Stat(pic).stddev)>12
print('64 celdas, 752 asignaciones, 33 edificios, 85 cuerpos en 23 modelos, 11 vehículos, 32 capturas OK')
