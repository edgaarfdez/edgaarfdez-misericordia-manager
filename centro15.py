"""Datos locales en X,Z. Leer scan15 y el mismo archivo INSPIRE que scan12."""
from scan15 import *
from pathlib import Path
from shapely.geometry.polygon import orient
from py_straight_skeleton import compute_skeleton
from PIL import Image
import csv
prev=json.load(open('siete.json'))
allrows=shapely.STRtree([q for k,q in rows])
fronts=shapely.union_all([g for i,g,n in road if n]+[p])
profiles={'galeria':[0,6,9,10,11,12,13,16,17,19,20,22,25,26,28,29,30,32,33,34,35,36,38,39,40,41,42,45,46,48,49,50,51,52,53,54,60,67,71,72,74,75,76,77,78,83,91,92,93,94,96,97,99,104,105,106],'forja':[1,5,7,8,14,18,21,24,31,37,44,47,55,58,68,69,70,80,81,98,102],'canteria':[2,3,23,27,43,56,57,61,62,63,64,65,73,79,86,87,88,89,90,95,100,101,103],'franja':[4,66,82,84,85,107],'mercado':[108],'concello':[59],'biblioteca':[15]}
palette={0xe4b879:[7,14,62],0xc29773:[18,21,37,50,64],0xc4b49e:[2,3,15,16,19,23,31,35,40,43,48,49,51,54,69,72,73,78,81,95,98,99,100,101,103],0xa95042:[44,55,106],0xefd9af:[5,9,11,20,22,25,36,42,65,96,97,102],0xb8c9c5:[17,33,38,104,105,108],0xf3ebdc:[13,24,29,30,32,34,39,45,46,47,59]}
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
 if not roof:roof=[[[x,z,0] for x,z in list(t.exterior.coords)[:-1]] for t in shapely.constrained_delaunay_triangles(poly).geoms]
 out[k]=dict(p=pts,s=sides,h=h,c=c,t=style,i=i,r=roof)
assert len(out)==90 and len(log)==109
json.dump(out,open('centro15.json','w'),separators=(',',':'))
with open('registro0150.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','OSM','parcela dominante','foto legible','plantas DGC interpretadas','perfil','m2']);w.writerows(log)
with open('calles0150.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','id','calle','metros en celda'])
 for k in zones:
  for i,g,n in road:
   if tiles[k].intersects(g):w.writerow([k,i,n,round(g.intersection(tiles[k]).length,2)])
print(len(out),sum(x[3] for x in log))
for k in ['104364177','190079009','190705023']:print(k,out[k]['p'],out[k]['s'])
