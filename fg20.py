"""Datos locales en X,Z. Leer scan20 y el mismo archivo INSPIRE que scan12."""
from scan20 import *
from pathlib import Path
from shapely.geometry.polygon import orient
from py_straight_skeleton import compute_skeleton
from PIL import Image
import csv
prev=set(json.load(open('siete.json')))|{'151228821','r2531121'}
allrows=shapely.STRtree([q for k,q in rows])
fronts=shapely.union_all([g for i,g,n in road if n]+[p])
profiles={'galeria':[3,7,8,11,17,20,21,24,33,34,35,38,51,55,56,65,74,75,77,79,84,95,97,105,117],'forja':[2,10,15,19,23,29,32,36,37,42,45,48,49,53,54,57,58,59,61,64,68,72,87,88,94,96,98,101,103,104,107,108,121,122,123],'franja':[4,5,9,39,40,112,115,116,119,120,125],'nave':[13,26,82,91,113,118],'colexio':[78]}
palette={0xeac972:[7,47,77,91,115,119],0xb39678:[4,9,23,48,62,69,72,82],0xccc1aa:[5,12,15,17,19,34,36,38,49,54,55,63,65,68,103],0xe9ba91:[35,57,58,84,106],0xaea69d:[2,29,33,39,50,59,86,88,116],0xf1dfae:[11,21,37,60,66,67,81,92,98],0xb96750:[90],0xb5b692:[105],0xece9de:[8,10,22,32,42,51,64,74,78,112,120]}
from shapely.ops import split
# Corte por aristas largas de las partes de Catastro, ajustado a la envolvente OSM
def divide(q,depth=0):
 a=[(v.intersection(q).area,h,v) for j in tree.query(q) for _,v,h in [parts[j]] if v.intersection(q).area>1]
 if not a:return [(q,1)]
 def score(g):
  by=Counter()
  for _,h,v in a:by[h]+=g.intersection(v).area
  return by.most_common(1)[0]
 h,area=score(q)
 if depth>=3 or area>q.area*.86 or q.area<42:return [(q,h)]
 best=max(6,q.area*.107);pair=None
 for size,hh,v in a:
  if size<6 or v.geom_type!='Polygon':continue
  pts=list(v.simplify(.25).exterior.coords)
  for A,B in zip(pts,pts[1:]):
   u=np.array(B)-A
   if np.linalg.norm(u)<2.3:continue
   gs=split(q,LineString([A-u*60,B+u*60])).geoms
   if len(gs)!=2 or min(x.area for x in gs)<max(9,q.area*.085):continue
   val=sum(score(x)[1] for x in gs)-area
   if val>best:best=val;pair=list(gs)
 return sum([divide(v,depth+1) for v in pair],[]) if pair else [(q,h)]
out={};log=[]
for k,q in sorted(selected.items()):
 if k=='195079980':q=q-dict(rows)['195079978']
 m=matches[k] or [(1,"",1)];ref=m[0][1];i=refs.index(ref) if ref in refs else -1
 try:
  with Image.open('../photos/'+ref) as photo:photo.load()
  seen=True
 except Exception:seen=False
 h=max([z for a,r,z in m if r==ref and a>max(5,m[0][0]*.23)]+[m[0][2]])
 style=next((s for s,v in profiles.items() if i in v),'revoco')
 c=next((s for s,v in palette.items() if i in v),0xf0eee6)
 bodies=divide(q)
 if q.area<25 and h==1:style='anexo'
 log.append([owners[k],k,ref,seen,'/'.join(str(z) for _,z in bodies),style,round(q.area,2),round(m[0][0]/q.area,3),i])
 for j,(body,h) in enumerate(bodies):
  poly=orient(body);pts=list(poly.exterior.coords)[:-1];sides=[]
  for A,B in zip(pts,pts[1:]+pts[:1]):
   l=LineString([A,B]);off=l.offset_curve(-.4).centroid
   hidden=q.contains(off) or any(allrows.geometries[j].contains(off) for j in allrows.query(off))
   sides.append(0 if hidden or l.length<1.25 else 2 if fronts.distance(off)<7 else 1)
  roof=[]
  try:
   sk=compute_skeleton(pts,[])
   roof=[[[round(v.position.x,4),round(v.position.y,4),round(v.time*(.28 if h>=4 else .37),4)] for v in [sk.nodes[j] for j in f[:-1]]] for f in sk.get_faces()]
   if any(not Polygon([v[:2] for v in f]).is_valid for f in roof) or abs(sum(Polygon([v[:2] for v in f]).area for f in roof)-poly.area)>.05:roof=[]
  except Exception:pass
  if not roof or i in [4,9,10,11,120] or h==1:roof=[[[x,z,0] for x,z in list(t.exterior.coords)[:-1]] for t in shapely.constrained_delaunay_triangles(poly).geoms]
  out.setdefault(k,[]).append(dict(p=pts,s=sides,h=h,c=c,t=style,i=i,r=roof))
assert len(out)==134 and len(log)==134
json.dump(out,open('fg20.json','w'),separators=(',',':'))
with open('registro0200.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','OSM','parcela dominante','foto legible','plantas DGC interpretadas','perfil','m2','fraccion parte mayor','indice OVC']);w.writerows(log)
with open('calles0200.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','id','calle','metros en celda'])
 for k in zones:
  for i,g,n in road:
   if tiles[k].intersects(g):w.writerow([k,i,n,round(g.intersection(tiles[k]).length,2)])
print(len(out),sum(x[3] for x in log))
