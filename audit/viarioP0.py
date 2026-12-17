"""Contrato geométrico del viario entregado. Ejecutar python audit/viarioP0.py."""
from pathlib import Path
import json,numpy as np,shapely as s
m=json.load(open('viario16.json'))
city=json.load(open('city.json'))
parts=[];drive=[];paint=[];n=0
for name,c,h,coords in m['surfaces']:
 assert name and isinstance(c,int) and 0<c<=0xffffff and -160<h<=224
 a=np.array(coords).reshape(-1,3,2)
 u=a[:,1]-a[:,0];v=a[:,2]-a[:,0]
 assert np.all(u[:,0]*v[:,1]-v[:,0]*u[:,1]<0),name
 t=s.polygons(a/1000)
 assert s.is_valid(t).all()
 assert not np.any((a[:,:,1].min(axis=1)<540000)&(a[:,:,1].max(axis=1)>540000))
 parts.extend(t)
 if name in ['asfalto','pintura']:drive.extend(t)
 if name=='pintura':paint.extend(t)
w=np.array(m['walls']).reshape(-1,6)
assert (w[:,4]<w[:,5]).all() and (w[:,:2]!=w[:,2:4]).any(axis=1).all()
assert len(np.unique(w,axis=0))==len(w)
a=np.array(parts)
i,j=s.STRtree(a).query(a,predicate='intersects')
sel=i<j
areas=s.area(s.intersection(a[i[sel]],a[j[sel]]))
print('Caras',len(a),'cantos',len(w),'solapes de área positiva',sum(areas>1.e-10),'m²',areas.sum())
assert areas.sum()<1.e-7
road=s.union_all(drive)
assert road.buffer(.002).covers(s.union_all(paint))
bridge=s.LineString(city['bridge'])
for pts in m['banks']:
 for x,z in zip(pts,pts[1:]):
  cap=s.LineString([x,z]).buffer(.28,cap_style=2)
  assert cap.intersection(bridge.buffer(5.9,cap_style=2)).area<1e-8
near=road.buffer(.002)
for A,B in [(bridge.coords[0],bridge.coords[1]),(bridge.coords[-1],bridge.coords[-2])]:
 u=(np.array(A)-B)/s.distance(s.Point(A),s.Point(B))
 for lateral in np.arange(-4.1,4.11,.1):
  P=np.array(A)+lateral*np.array([-u[1],u[0]])
  assert near.covers(s.LineString([P,P+u*3])),P
print('Ambos estribos continuos, 83 perfiles por extremo, muros fuera del tablero')
for i,t,w,pts,n in city['roads']:
 if t!='primary' or i=='104365462':continue
 l=s.LineString(pts)
 if not l.intersects(s.box(-70,40,0,490)):continue
 assert road.buffer(.003).covers(l.intersection(s.box(-70,40,0,490))),i
print('Eje principal entre el nudo y el puente continuo. Normales, materiales y cambio de rasante OK')
walk=s.union_all([s.Polygon(t) for name,_,_,v in m['surfaces'] if name=='acera' for t in np.array(v).reshape(-1,3,2)/1000])
for x,z in [(67.1,537.05),(64.63,544.42),(53,524.12),(58,515.74),(70.1,530.38)]:
 assert walk.contains(s.Point(x,z).buffer(.18)),(x,z)
plaza=np.concatenate([np.array(v).reshape(-1,3,2)/1000 for v in json.load(open('praza15.json'))])
tiles=s.polygons(plaza)
assert s.is_valid(tiles).all()
surf=s.union_all(tiles)
print('Solape interno plaza',s.area(tiles).sum()-surf.area,'con calzadas',surf.intersection(road).area)
assert abs(s.area(tiles).sum()-surf.area)<1e-6 and surf.intersection(road).area<1e-7
print('D6 · alcorques y semáforos en acera. E6 · pavimento sin solapes internos.')
