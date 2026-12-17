"""Datos locales en X,Z. Leer scan17 y el mismo archivo INSPIRE que scan12."""
from scan17 import *
from pathlib import Path
from shapely.geometry.polygon import orient
from py_straight_skeleton import compute_skeleton
from PIL import Image
import csv
prev={'206371442'}
allrows=shapely.STRtree([q for k,q in rows])
fronts=shapely.union_all([g for i,g,n in road if n]+[p])
profiles={'galeria':[0,1,2,3,4,5,8,9,10,13,14,21,23,25,26,27,28,29,30,34,35,39,40,41,42,49,50,51,53],'forja':[6,15,16,31,32,33,38,43,44,45,48],'canteria':[20,46,47],'franja':[12,19,22,36,37],'musica':[7]}
palette={0x872f43:[7],0xb8a693:[20,31,32,33,44,46,47,48],0xf7f5ed:[1,4,8,9,10,21,24,26,36,37,38,40,42,49,51,53],0xbcc9c6:[0,13,14,30,34],0xefd9bb:[6,15,25,35,43,45]}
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
 log.append([owners[k],k,ref,seen,h,style if k not in prev else 'conservado 0.16',round(q.area,2)])
 if k in prev:continue
 poly=orient(q.simplify(.035));pts=list(poly.exterior.coords)[:-1];sides=[]
 for A,B in zip(pts,pts[1:]+pts[:1]):
  l=LineString([A,B]);off=l.offset_curve(-.4).centroid
  hidden=any(allrows.geometries[j].contains(off) for j in allrows.query(off))
  sides.append(0 if hidden or l.length<1.25 else 2 if fronts.distance(off)<7 else 1)
 if k in ['195272459','195272476','195272491','195272519']:
  sides[[1,0,3,2][['195272459','195272476','195272491','195272519'].index(k)]]=2
 roof=[]
 try:
  sk=compute_skeleton(pts,[])
  roof=[[[round(v.position.x,4),round(v.position.y,4),round(v.time*(.28 if h>=4 else .37),4)] for v in [sk.nodes[j] for j in f[:-1]]] for f in sk.get_faces()]
  if any(not Polygon([v[:2] for v in f]).is_valid for f in roof) or abs(sum(Polygon([v[:2] for v in f]).area for f in roof)-poly.area)>.05:roof=[]
 except Exception:pass
 if k=='r2627707':
  hole=next(a[4][1] for a in d['courts'] if a[0]==k)
  poly=Polygon(pts,[hole]);roof=[]
 if not roof:roof=[[[x,z,0] for x,z in list(t.exterior.coords)[:-1]] for t in shapely.constrained_delaunay_triangles(poly).geoms]
 out[k]=dict(p=pts,s=sides,h=h,c=c,t=style,i=i,r=roof)
out['r2627707']['hole']=hole
assert len(out)==57 and len(log)==58
json.dump(out,open('fg17.json','w'),separators=(',',':'))
with open('registro0170.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','OSM','parcela dominante','foto legible','plantas DGC interpretadas','perfil','m2']);w.writerows(log)
with open('calles0170.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','id','calle','metros en celda'])
 for k in zones:
  for i,g,n in road:
   if tiles[k].intersects(g):w.writerow([k,i,n,round(g.intersection(tiles[k]).length,2)])
print(len(out),sum(x[3] for x in log))
