from pathlib import Path
import json,csv,math
from PIL import Image,ImageStat
data=json.load(open('atlas.geojson'))['features']
s=Path('Atlas-0.10.0.html').read_text()
base=json.JSONDecoder().raw_decode(s.split('const data=')[1])[0]
assert len(data)==len(base)==64
for old,new in zip(base,data):
 assert all(old[k]==new['properties'][k] for k in ('id','edificios','compartidos','agua','calles'))
keys='A1 A2 A3 B2 B3 C3'.split()
rows=list(csv.DictReader(open('registro0120.csv')))
assert [sum(r['celda']==k for r in rows) for k in keys]==[14,8,0,6,0,1]
lots=json.load(open('tramos.json'))
assert len(lots)==23 and sum(map(len,lots.values()))==85
assert set(lots)=={r['id'] for r in rows if r['modelo']=='nuevo'}
assert not lots.keys() & json.load(open('siete.json')).keys()
for parts in lots.values():
 for m in parts:
  assert m['h']>0 and len(m['p'])==len(m['s'])>=3 and m['r']
  assert all(math.isfinite(x) for face in m['r'] for v in face for x in v)
for key in keys:
 for suffix in ('','p'):
  for sub in ('prev12','post12'):
   img=Image.open(Path('audit',sub,key+suffix+'.png'))
   assert img.size==(1060,680) and max(ImageStat.Stat(img).stddev)>12
print('Atlas, asignaciones, geometría y 24 vistas verificadas')
