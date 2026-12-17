import json,shapely
from pathlib import Path
from PIL import Image,ImageChops
exec(Path('geo/atlas.py').read_text().split('features=[]')[0])
models=json.load(open('fg20.json'))
assert set(models)=={i for i in owners if owners[i] in ('G6','H5','H6')}
for k,bs in models.items():
 q=dict(rows)[k]
 if k=='195079980':q=q-dict(rows)['195079978']
 assert all(q.intersection(v).area<1e-7 for i,v in rows if i!=k and i not in models)
 ps=[Polygon(b['p']) for b in bs]
 assert all(p.is_valid for p in ps)
 assert abs(sum(p.area for p in ps)-q.area)<1e-5
 assert q.symmetric_difference(shapely.union_all(ps)).area<1e-5
 for p,b in zip(ps,bs):
  assert b['h']>0
  roof=[Polygon([v[:2] for v in f]) for f in b['r']]
  assert abs(sum(f.area for f in roof)-p.area)<.05
shapes=[shapely.union_all([Polygon(b["p"]) for b in bs]) for bs in models.values()]
assert sum(q.area for q in shapes)-shapely.union_all(shapes).area<1e-7
for a,b in [('G6','F6'),('G6','G5'),('G6','G7'),('G6','H6'),('H5','H4'),('H5','G5'),('H5','H6'),('H6','H7')]:
 edge=tiles[a].intersection(tiles[b])
 assert edge.length>100 and edge.area==0
 print(a,b,round(edge.length,3),'m de límite compartido')
print(len(models),'huellas,',sum(map(len,models.values())),'cuerpos. Plantas sin solapes tras recorte H5 contra G5.')
for k in ['G6','H5','H6','Chicarro','Lugo','Lannion','Alonso']:
 a,b=[Image.open('audit/'+stage+'20/'+k+'.png').convert('RGB') for stage in ['pre','post']]
 diff=ImageChops.difference(a,b).getbbox()
 print(k,diff)
 if k!='CruzRoja':assert diff
