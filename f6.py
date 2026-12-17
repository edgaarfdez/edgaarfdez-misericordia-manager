"""Datos locales en X,Z. Leer scan16 y el mismo archivo INSPIRE que scan12."""
from scan16 import *
from pathlib import Path
from shapely.geometry.polygon import orient
from py_straight_skeleton import compute_skeleton
from PIL import Image
import csv
prev=json.load(open('siete.json'))
allrows=shapely.STRtree([q for k,q in rows])
fronts=shapely.union_all([g for i,g,n in road if n]+[p])
profiles={'galeria':[1,2,3,4,7,8,19,21,23,24,34,38,41,44,45,46,47,52,53,54,55,56,58,59,68,79,80,87],'forja':[0,5,6,9,10,11,22,25,26,28,30,35,37,40,42,57,62,66,67,69,71,81,84,85],'canteria':[12,13,14,15,16,17,18,20,27,29,39,50,51,63,70,72,74,75,82,83],'franja':[36,43,48,49,60,61,64,65,73,78]}
palette={0xe4c886:[5,27,29,30,69,70],0xb8a693:[0,13,14,15,18,23,43,50,51,60,61,62,63,65,71],0xf7f5ed:[1,4,8,9,10,20,21,24,26,36,37,38,40,42,44,45,47,53,56,58,59,67,75,83,87],0xbcc9c6:[2,25,32,49,73,82],0xefd9bb:[3,6,7,16,28,35,41,54,55,57,64,79,81]}
out={};log=[]
for k,q in sorted(selected.items()):
 m=matches[k];ref=m[0][1];i=refs.index(ref)
 try:
  with Image.open('../photos/'+ref) as photo:photo.load()
  seen=True
 except Exception:seen=False
 h=max([z for a,r,z in m if r==ref and a>max(5,m[0][0]*.23)]+[m[0][2]])
 style=next((s for s,v in profiles.items() if i in v),'revoco')
 c=next((s for s,v in palette.items() if i in v),0xf0eee6)
 if q.area<10:h=1;style='anexo'
 log.append([owners[k],k,ref,seen,h,style if k not in prev else 'conservado 0.10',round(q.area,2)])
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
 if k=='r2627706':
  hole=next(a[4][1] for a in d['courts'] if a[0]==k)
  poly=Polygon(pts,[hole]);roof=[]
 if not roof:roof=[[[x,z,0] for x,z in list(t.exterior.coords)[:-1]] for t in shapely.constrained_delaunay_triangles(poly).geoms]
 out[k]=dict(p=pts,s=sides,h=h,c=c,t=style,i=i,r=roof)
out['r2627706']['hole']=hole
assert len(out)==91 and len(log)==92
json.dump(out,open('f6.json','w'),separators=(',',':'))
with open('registro0160.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','OSM','parcela dominante','foto legible','plantas DGC interpretadas','perfil','m2']);w.writerows(log)
with open('calles0160.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','id','calle','metros en celda'])
 for k in zones:
  for i,g,n in road:
   if tiles[k].intersects(g):w.writerow([k,i,n,round(g.intersection(tiles[k]).length,2)])
print(len(out),sum(x[3] for x in log))
