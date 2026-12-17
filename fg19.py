"""Datos locales en X,Z. Leer scan19 y el mismo archivo INSPIRE que scan12."""
from scan19 import *
from pathlib import Path
from shapely.geometry.polygon import orient
from py_straight_skeleton import compute_skeleton
from PIL import Image
import csv
prev=set(json.load(open('siete.json')))|{'151228821','r2531121'}
allrows=shapely.STRtree([q for k,q in rows])
fronts=shapely.union_all([g for i,g,n in road if n]+[p])
profiles={'valado':[3],'muralla':[2],'galeria':[5,15,22],'forja':[4,11,12],'franja':[6,7,9,10,18,21],'nave':[16,17]}
palette={0xe4c49e:[4,21],0xdbc699:[5,7],0xa29687:[2,3,11,12],0xe9ad99:[16],0xbdb9b2:[10,18],0xffffff:[0,6,9,15,17,22]}
from shapely.ops import split
cuts={'196864349':([(-60,829.5),(-17.46,840.76),(0,844)],2),'196864347':([(-150,792.72),(-113,808.7)],1),'321487275':([(-74,825.46),(-53,829.89)],2)}
out={};log=[]
for k,q in sorted(selected.items()):
 m=matches[k] or [(1,"",1)];ref=m[0][1];i=refs.index(ref) if ref in refs else -1
 try:
  with Image.open('../photos/'+ref) as photo:photo.load()
  seen=True
 except Exception:seen=False
 h=max([z for a,r,z in m if r==ref and a>max(5,m[0][0]*.23)]+[m[0][2]])
 style=next((s for s,v in profiles.items() if i in v),'revoco')
 c=next((s for s,v in palette.items() if i in v),0xf0eee6)
 if i==3:h=3
 if q.area<25 and h==1:h=1;style='anexo'
 log.append([owners[k],k,ref,seen,h,style if k not in prev else ('patrimonio' if k in ['151228821','r2531121'] else 'conservado'),round(q.area,2)])
 if k in prev:continue
 bodies=[q]
 if k in cuts:
  points,low=cuts[k]
  bodies=sorted(split(q,LineString(points)).geoms,key=lambda g:g.centroid.y)
  assert len(bodies)==2
 for j,body in enumerate(bodies):
  if j:h=low;style='anexo'
  poly=orient(body);pts=list(poly.exterior.coords)[:-1];sides=[]
  for A,B in zip(pts,pts[1:]+pts[:1]):
   l=LineString([A,B]);off=l.offset_curve(-.4).centroid
   hidden=any(allrows.geometries[j].contains(off) for j in allrows.query(off))
   sides.append(0 if hidden or l.length<1.25 else 2 if fronts.distance(off)<7 else 1)
  roof=[]
  try:
   sk=compute_skeleton(pts,[])
   roof=[[[round(v.position.x,4),round(v.position.y,4),round(v.time*(.28 if h>=4 else .37),4)] for v in [sk.nodes[j] for j in f[:-1]]] for f in sk.get_faces()]
   if any(not Polygon([v[:2] for v in f]).is_valid for f in roof) or abs(sum(Polygon([v[:2] for v in f]).area for f in roof)-poly.area)>.05:roof=[]
  except Exception:pass
  if not roof or i in [3,6,7,9,10,18,21] or j:roof=[[[x,z,0] for x,z in list(t.exterior.coords)[:-1]] for t in shapely.constrained_delaunay_triangles(poly).geoms]
  out.setdefault(k,[]).append(dict(p=pts,s=sides,h=h,c=c,t=style,i=i,r=roof))
assert len(out)==25 and len(log)==25
json.dump(out,open('fg19.json','w'),separators=(',',':'))
with open('registro0190.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','OSM','parcela dominante','foto legible','plantas DGC interpretadas','perfil','m2']);w.writerows(log)
with open('calles0190.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','id','calle','metros en celda'])
 for k in zones:
  for i,g,n in road:
   if tiles[k].intersects(g):w.writerow([k,i,n,round(g.intersection(tiles[k]).length,2)])
print(len(out),sum(x[3] for x in log))
