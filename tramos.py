"""Generador local. Catastro INSPIRE 27067 y red OSM del atlas."""
from scan12 import *
from shapely.geometry.polygon import orient
from py_straight_skeleton import compute_skeleton
from pathlib import Path
import csv
# Keyed by stable parcel id suffix, indexed against the verified extract.
assert len(refs)==29 and refs[15]=='2959202PJ1325N'
styles=['coral','patio','ocre','casa','curva','casa','casa','garaje','galeria','crema','negro','villa','garaje','galeria','previo','pabellon','aulas','previo','previo','previo','previo','previo','previo','mirador','montemar','verde','esquina','rosa','ambar']
colors='b5614a b8b3a5 e4a02d e7e3d8 e6bf83 f9f6ec eeece3 e0dfd6 e9d6c1 ebc776 d2a451 ebdcc8 b66541 f4f0e2 ffffff eceeea 944c3b ffffff ffffff ffffff ffffff ffffff ffffff e7dfd0 e5dbca 9da78e eae3d5 e4bfb0 e9a145'.split()
out={};log=[]
assert len(primary)==29
footpaths=[l for i,l,n in road if n or i=='585122914']
pieces=[]
for k in sorted(primary):
 q=selected[k];ref=matches[k][0][1];i=refs.index(ref)
 keep=styles[i]=='previo'
 log.append([owners[k],k,ref,styles[i],int(matches[k][0][2]),'conservado' if keep else 'nuevo'])
 if keep:continue
 out[k]=[]
 for j in sorted(tree.query(q)):
  r,u,h=parts[j]
  if u.area<5 or q.intersection(u).area<.52*u.area:continue
  if i==8 and u.intersection(q).area<.65*u.area:continue
  for v in shapely.get_parts(u):
   if v.area<5:continue
   poly=orient(v.simplify(.14))
   assert not poly.interiors
   pieces.append((k,i,poly,h))
assert len(out)==23
allparts=shapely.STRtree([p for k,i,p,h in pieces]+[q for k,q in rows if k not in out])
for k,i,poly,h in pieces:
 pts=list(poly.exterior.coords)[:-1]
 sides=[]
 for a,b in zip(pts,pts[1:]+pts[:1]):
  l=LineString([a,b]);m=l.centroid
  hidden=len(allparts.query(l.offset_curve(-.33).centroid,predicate='within'))>0
  dist=min(m.distance(v) for v in footpaths)
  sides.append(0 if hidden else 2 if dist<10 or i in [15,16] else 1)
 faces=[]
 try:
  sk=compute_skeleton(pts,[])
  for face in sk.get_faces():
   faces.append([[sk.nodes[t].position.x,sk.nodes[t].position.y,sk.nodes[t].time*(.14 if i in (15,16) else .22 if h>4 else .41)] for t in face[:-1]])
 except Exception:faces=[]
 if not faces:faces=[[[x,z,0] for x,z in pts]]
 out[k].append(dict(p=pts,s=sides,h=h,i=i,c=int(colors[i],16),t=styles[i],r=faces))
assert all(out.values())
def clean(x):
 if isinstance(x,float):return round(x,3)
 if isinstance(x,dict):return {k:clean(v) for k,v in x.items()}
 if isinstance(x,(list,tuple)):return list(map(clean,x))
 return x
def save(f,x):json.dump(clean(x),open(f,'w'),separators=(',',':'))
save('tramos.json',out)
with open('registro0120.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['celda','id','parcela','perfil','plantas parte dominante','modelo','cuerpos nuevos'])
 for a in sorted(log):w.writerow(a+[len(out.get(a[1],[]))])
print(len(out),sum(map(len,out.values())))
# Dissolve joins before clipping, including the shared edges of the six cells.
region=shapely.union_all([tiles[k] for k in zones])
def triangles(p):
 return [list(t.exterior.coords)[:3] for t in shapely.get_parts(shapely.constrained_delaunay_triangles(p)) if t.area>.001]
def lines(p):return [list(l.coords) for l in shapely.get_parts(p) if l.length>.12]
lanes=[];paths=[];centres=[]
for i,t,w,p,n in d['roads']:
 l=LineString(p)
 if i in ('72230576','236045808','377660710','98859534','581927237','625734708','1076887025','1076887023','585122914'):
  lanes.append(l.buffer(w/2,quad_segs=5))
  if i in ('72230576','377660710','581927237'):centres+=lines(l.intersection(region))
 if i in ('585142715','395907286','585356337','585356340','252480650','573152747'):
  paths.append(l.buffer(1.75 if i=='573152747' else 1.12,quad_segs=4))
streets=shapely.union_all(lanes)
paving=shapely.union_all([streets.buffer(1.52,quad_segs=3),*paths]).difference(streets).difference(shapely.union_all([a for _,_,a,_ in pieces]))
bank=shapely.union_all([LineString(p) for p in d['shore']]).intersection(region)
print(lines(bank))
# Digitised from PNOA-MA (612580,4835490,612960,4835860), 1520 × 1480.
def ortho(x,y):
 e=(630+x*740/550)/4-141.259
 n=281.057-y*740/550/4
 return (.362*e+.93218*n,.93218*e-.362*n)
yards=[]
for xy in [[(150,198),(380,172),(391,334),(145,351)],[(138,374),(386,363),(394,560),(124,551)],[(126,550),(400,573),(406,726),(125,690)]]:
 yard=Polygon([ortho(*p) for p in xy]).intersection(region).difference(streets)
 yards+=triangles(yard)
trees=[ortho(x,y) for x,y in [(143,387),(151,410),(146,431),(141,454),(139,480),(389,349),(363,368),(347,508),(367,522),(370,545),(389,526),(208,672)]]
trees.extend([(x,z) for x,z in d['trees'] if region.contains(Point(x,z))])
# Range on the landward side of the mapped bank.
quay=bank.buffer(8.7).difference(sea).intersection(region).difference(streets)
save('paseo12.json',dict(yards=yards,trees=trees,quay=triangles(quay),paving=triangles(paving.intersection(region)),curb=lines(streets.boundary.intersection(region)),axis=centres,bank=lines(bank),walk=lines(LineString(next(r[3] for r in d['roads'] if r[0]=='573152747')).intersection(region)),items=[r[0] for r in d['items'] if region.contains(Point(*r[2:]))],zones=[(i,t,p) for i,t,p in d['zones'] if t in ['pitch','parking'] and region.contains(Polygon(p).centroid)]))
terrain=region.intersection(sea)
save('terreno12.json',dict(water=triangles(terrain),ground=triangles(region.difference(sea)),roads=triangles(streets.intersection(region))))
