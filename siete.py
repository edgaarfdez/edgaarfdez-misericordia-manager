from scan import *
from shapely.geometry.polygon import orient
from py_straight_skeleton import compute_skeleton
from shapely.ops import triangulate
from pathlib import Path
refs=sorted(set(r for k in primary for a,r,h in matches[k] if a>12))
refs+=sorted({r for m in matches.values() for a,r,h in m if a>12}-set(refs))
profiles={}
for typ,inds in {
'canteria':[3,34,35,37,49,50,53,60,61,65,72,74,89,101,102,103],
'forja':[15,22,30,32,33,36,40,47,51,52,54,55,59,62,63,64,70,71,79,80,81,91,92,93,100],
'galeria':[26,43,46,48,66,106,109],
'franja':[17,42,56,57,58,83,84,85,87,90,107,108],
'vivienda':[38,39,41,44,45,67,68,73,75,82,86],
'porton':[69,78,94],'palacio':[105],'torre':[95,96,97],'casa':[99],'teatro':[43]}.items():
 for i in inds:profiles[i]=typ
for mode,ids in {"galeria":[111,112,114,117,128,129,130,131,133,135,136,138],"forja":[110,113,116,122,134],"franja":[121,139],"canteria":[119,127,132],"porton":[125,126]}.items():
 for idx in ids:profiles[idx]=mode
colors={'b86651':[121],'e9be77':[117,138],'c5b5a2':[127,132],'bfae9c':[3,34,35,50,53,60,61,74,89,90,101,102,103],'efcf98':[62,63,64,84,85,87,106,109],'f0e2c0':[95,96,97,99],'c7bfb4':[56,57,58,83],'e0d2b6':[38,39,52,59,79],'e3e3db':[17,22,33,42,43,46,65,66,80,81,107,108]}
allrows=shapely.STRtree([q for k,q in rows])
roads=shapely.STRtree([l for i,l,n in road])
out={};log=[]
for k,q in selected.items():
 m=matches[k]; ref=m[0][1] if m and m[0][0]>4 else ''
 idx=refs.index(ref) if ref in refs else -1
 photo=Path('../photos/'+ref)
 seen=bool(ref and photo.is_file() and photo.read_bytes()[:2]==b'\xff\xd8')
 typ=profiles.get(idx,'revoco') if idx>=0 else 'revoco'
 if k=='192005996':typ='oficina'
 log.append([owners[k],k,ref,seen,typ])
 if k.startswith('r') or k=='151229065':continue
 col=next((int(a,16) for a,b in colors.items() if idx in b),0xf5efdf)
 pieces=[]
 for i in tree.query(q):
  r,u,h=parts[i]
  if u.area<4 or q.intersection(u).area<.55*u.area:continue
  if k=='188965176' and h==1:h=3
  pieces.append((u,h))
 if not pieces or sum(u.area for u,h in pieces)<.78*q.area:pieces=[(q,1 if not ref else m[0][2])]
 out[k]=[]
 for u,h in pieces:
  if u.geom_type!='Polygon':continue
  poly=orient(u.simplify(.18))
  pts=list(poly.exterior.coords)[:-1]
  sides=[]
  for a,b in zip(pts,pts[1:]+pts[:1]):
   line=LineString([a,b]);mid=line.centroid
   off=line.offset_curve(-.45).centroid
   hidden=any(allrows.geometries[j].contains(off) for j in allrows.query(off))
   if any(v.contains(off) for v,f in pieces if v!=u):hidden=True
   dist=roads.geometries[roads.nearest(mid)].distance(mid)
   sides.append(0 if hidden else 2 if dist<8 else 1)
  faces=[]
  try:
   sk=compute_skeleton(pts,[])
   for face in sk.get_faces():
    faces.append([[sk.nodes[i].position.x,sk.nodes[i].position.y,sk.nodes[i].time*(.21 if h>4 else .48)] for i in face[:-1]])
  except Exception:faces=[]
  out[k].append(dict(p=pts,h=h,s=sides,r=faces,c=col,t=typ,i=idx))
def clean(x):
 if isinstance(x,float):return round(x,3)
 if isinstance(x,dict):return {k:clean(v) for k,v in x.items()}
 if isinstance(x,(list,tuple)):return list(map(clean,x))
 return x
json.dump(clean(out),open('siete.json','w'),separators=(',',':'))
import csv
with open('registro.csv','w') as f:
 w=csv.writer(f);w.writerow(['zona','id','parcela dominante','foto disponible','perfil','cuerpos','plantas modeladas']);w.writerows([a+[len(out.get(a[1],[])),str([j['h'] for j in out.get(a[1],[])])] for a in log])
print(len(out),sum(map(len,out.values())),sum(row[3] for row in log),sum(not u['r'] for v in out.values() for u in v),[k for k in out if not out[k]])
