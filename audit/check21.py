import json,shapely,numpy as np
from pathlib import Path
from PIL import Image,ImageChops
from shapely.geometry import Point
exec(Path('geo/atlas.py').read_text().split('features=[]')[0])
D=json.load(open('chamorro.json'))
assert set(D['models'])=={k for k in owners if owners[k] in ('H7','H8')}
for k,vs in D['models'].items():
 q=dict(rows)[k];assert Polygon(vs).equals(q)
 faces=[Polygon([(x,z) for x,z,h in f]) for f in D[k]]
 assert abs(sum(f.area for f in faces)-q.area)<.01
 assert shapely.union_all(faces).symmetric_difference(q).area<.01
 assert not any(q.intersection(v).area>1e-6 for i,v in rows if i!=k)
 print(k,round(q.area,2),'m². Faldones',len(faces))
for a,b in [('G7','H7'),('H6','H7'),('H7','H8'),('G8','H8')]:
 g=tiles[a].intersection(tiles[b]);assert g.length>100 and not g.area
 print(a,b,round(g.length,3))
area=tiles['H7']|tiles['H8']
built=shapely.union_all([q for k,q in rows if q.intersects(area)])
m=[]
for n,col,h,v in json.load(open('viario20.json'))['surfaces']:
 if n not in ['asfalto','acera','borde']:continue
 a=shapely.polygons(np.array(v).reshape(-1,3,2)/1000)
 m.extend(a[shapely.intersects(a,area)])
via=shapely.union_all(m)
lines=[LineString(a) for i,n,a,l in D['paths']]
assert lines[0].touches(lines[2]) and lines[1].touches(lines[2])
for g in lines:assert via.buffer(.002).covers(g)
for x,z,r in D['trees']:
 assert min(via.distance(Point(x,z)),built.distance(Point(x,z)))>r
for e in D['edges']:assert LineString(e).disjoint(via|built)
print(len(D['trees']),'copas libres. Lindes libres de edificios y viales. Tres ejes conectados y cubiertos.')
for name in ['H7','H8','Casa','Pedra','Chamorro','Finca']:
 a,b=[Image.open('audit/'+phase+'21/'+name+'.png').convert('RGB') for phase in ('pre','post')]
 assert a.size==b.size==(1060,680) and ImageChops.difference(a,b).getbbox()
print('Seis pares de capturas')
