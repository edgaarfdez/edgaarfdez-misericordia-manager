"""Datos locales en X,Z. Leer scan18 y el mismo archivo INSPIRE que scan12."""
from scan18 import *
from pathlib import Path
from shapely.geometry.polygon import orient
from py_straight_skeleton import compute_skeleton
from PIL import Image
import csv
prev=set(json.load(open('siete.json')))|{'151228821','r2531121'}
allrows=shapely.STRtree([q for k,q in rows])
fronts=shapely.union_all([g for i,g,n in road if n]+[p])
profiles={'galeria':[5,6,8,9,10,17,26,32,36,43,44,45,46,47,54,57,61,62,63,72,73,77,78,79,80,85,86,87],'forja':[7,13,14,15,16,18,19,20,21,22,23,25,29,42,52,53,64,71,82,84],'canteria':[33,35,37,48,55,56,58,65,70],'franja':[2,4,27,31,41,74,75,81]}
palette={0xeac564:[1,3,5,19,31,52,71,74],0xb8a693:[23,30,33,35,37,48,55,56,58,65,82],0xefe3c9:[13,14,20,21,22,25,41,53,64,68,73,76,81],0xfaf8f1:[4,8,9,10,17,36,44,45,46,61,62,63,72,78,79,86]}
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
 if q.area<10:h=1;style='anexo'
 log.append([owners[k],k,ref,seen,h,style if k not in prev else ('patrimonio' if k in ['151228821','r2531121'] else 'conservado'),round(q.area,2)])
 if k in prev:continue
 poly=orient(q.simplify(.035));pts=list(poly.exterior.coords)[:-1];sides=[]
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
 if not roof:roof=[[[x,z,0] for x,z in list(t.exterior.coords)[:-1]] for t in shapely.constrained_delaunay_triangles(poly).geoms]
 out[k]=dict(p=pts,s=sides,h=h,c=c,t=style,i=i,r=roof)
assert len(out)==89 and len(log)==95
json.dump(out,open('fg18.json','w'),separators=(',',':'))
with open('registro0180.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','OSM','parcela dominante','foto legible','plantas DGC interpretadas','perfil','m2']);w.writerows(log)
with open('calles0180.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','id','calle','metros en celda'])
 for k in zones:
  for i,g,n in road:
   if tiles[k].intersects(g):w.writerow([k,i,n,round(g.intersection(tiles[k]).length,2)])
print(len(out),sum(x[3] for x in log))
