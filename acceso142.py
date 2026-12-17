"""Ajuste local D3 sobre la partición de 6726be6. No regenerar la ciudad."""
import json,shapely as s,numpy as np
from pathlib import Path
from collections import defaultdict
m=json.load(open('viarioP0.json'))
region=s.box(-53,182,-2,283)
# Recuperar anillos interiores del viario, sin fundirlos con las zonas verdes.
def faces(v):
 return s.polygons(np.asarray(v).reshape(-1,3,2)/1000)
paved=[]
for name,_,_,v in m['surfaces']:
 if name in ('acera','borde','asfalto','pintura','parking'):
  a=faces(v);paved.extend(a[s.intersects(a,region)])
footprint=s.union_all(paved).intersection(region)
patches=[]
for shape in s.get_parts(footprint):
 for ring in shape.interiors:
  q=s.Polygon(ring)
  if q.area<.1:continue
  # Suprimir pasillos residuales en la entrada a Cruz Roja. Isletas completas al sur.
  if q.centroid.y<236:patches.append(('acera',q))
  elif q.centroid.y<273:patches.append(('zona',q))
assert sorted(n for n,_ in patches)==['acera']*3+['zona']*2
mask=s.union_all([q for n,q in patches])
# Extraer las caras que antes ocupaban esos huecos y conservar sus bordes comunes.
# Los límites coinciden con aristas existentes, nunca se corta un triángulo de asfalto.
def key(a,b):return tuple(sorted((tuple(a),tuple(b))))
edges=defaultdict(list)
def edge(a,b,h):
 edges[key(a,b)].append((h,a,b))
for name,c,h,v in m['surfaces']:
 if name not in ('acera','zona'):continue
 a=faces(v);pts=np.array(v).reshape(-1,3,2)
 keep=np.ones(len(a),dtype=bool)
 if name=='zona':
  sel=np.where(s.intersects(a,mask))[0]
  for i in sel:
   x=a[i].intersection(mask).area
   if x>1e-10:
    assert abs(x-a[i].area)<1e-9
    keep[i]=False
 v[:]=pts[keep].flatten().tolist()
 for target,g in patches:
  if target!=name or (name=='zona' and c!=0x729459):continue
  for t in s.constrained_delaunay_triangles(g).geoms:
   coords=list(t.exterior.coords)[:3]
   if t.exterior.is_ccw:coords.reverse()
   v.extend(round(u*1000) for p in coords for u in p)
# Rehacer solo los cantos en el perímetro de cada anillo.
for name,c,h,v in m['surfaces']:
 a=faces(v);pts=np.array(v).reshape(-1,3,2)
 for tri in pts[s.intersects(a,mask.boundary)].tolist():
  for A,B in zip(tri,tri[1:]+tri[:1]):edge(A,B,h)
walls=[]
for x,z,u,v,lo,hi in np.array(m['walls']).reshape(-1,6).tolist():
 k=key((x,z),(u,v))
 if k in edges and mask.covers(s.LineString(np.array(k)/1000)):continue
 walls.extend([x,z,u,v,lo,hi])
for k,adj in edges.items():
 if len(adj)!=2 or not mask.boundary.covers(s.LineString(np.array(k)/1000)):continue
 h,a,b=max(adj);lo=min(adj)[0]
 if h>lo:walls.extend([*a,*b,lo,h])
m['walls']=walls
Path('viario142.json').write_text(json.dumps(m,separators=(',',':')))
