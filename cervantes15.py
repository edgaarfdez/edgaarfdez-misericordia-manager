"""Ajustar sección frente al mercado, sin salir de D6."""
from collections import defaultdict
def avenida(src):
 R=shapely.box(46,513,99,578)
 assert tiles['D6'].covers(R)
 # Transición hacia la sección previa a ambos extremos.
 eje=[(67.26,523.96,3.2),(65.02,530.91,2.38),(59.01,551.85,2.42),(57.53,556.83,2.55),(55.56,571.65,1.05)]
 from shapely.geometry import MultiPoint
 hull=merge([merge([Point(x,z).buffer(w,quad_segs=5) for x,z,w in eje[j:j+2]]).convex_hull for j in range(len(eje)-1)])
 blocks=merge([q for k,q in rows if q.intersects(R)])
 frame=Polygon([(50,522),(75,530),(94,540),(84,563),(61,555),(57,567),(53,565),(48,555),(50,535)])
 mask=merge([hull.buffer(1.72),frame])-blocks
 assert R.covers(mask)
 layers={};affected=[]
 for n,c,h,v in src['surfaces']:
  a=array(v);hit=shapely.intersects(a,mask)
  if not hit.any():continue
  assert n not in layers,n
  layers[n]=(v,h,merge(a[hit]))
  v[:]=np.asarray(v).reshape(-1,6)[~hit].flatten().tolist()
 print('Cervantes',layers.keys())
 old=merge([g for v,h,g in layers.values()])
 asphalt=merge([layers['asfalto'][2],layers['pintura'][2],hull])
 asphalt=asphalt.union(asphalt.buffer(.85).buffer(-.85).intersection(mask))
 curb=asphalt.buffer(.18,quad_segs=2).intersection(mask)-asphalt
 fill=merge([old,mask])
 order=[('pintura',layers['pintura'][2]),('asfalto',asphalt),('borde',curb),('acera',mask)]
 order+=[(k,g) for k,(v,h,g) in layers.items() if k not in ('asfalto','pintura')]
 lines=[g.boundary for n,g in order]+[fill.boundary]+[LineString([(0,j),(160,j)]) for j in (540,545)]
 groups=defaultdict(list)
 for q in shapely.get_parts(shapely.polygonize([merge(lines,grid_size=.001)])):
  a=q.representative_point()
  if not fill.covers(a):continue
  for n,g in order:
   if g.covers(a):
    groups[n,a.y>540,a.y>545].append(q);break
 for (n,_,_),qs in groups.items():layers[n][0].extend(tris(merge(qs)))
 # Recalcular solo los cantos de las caras sustituidas.
 edges=defaultdict(list)
 for n,c,h,v in src['surfaces']:
  a=array(v)
  for tri in np.asarray(v).reshape(-1,3,2)[shapely.intersects(a,fill)].tolist():
   for A,B in zip(tri,tri[1:]+tri[:1]):
    edges[tuple(sorted([tuple(A),tuple(B)]))].append((h,A,B))
 walls=[]
 for x,z,u,v,lo,hi in np.asarray(src['walls']).reshape(-1,6).tolist():
  if fill.covers(Point((x+u)/2000,(z+v)/2000)):continue
  walls.extend([x,z,u,v,lo,hi])
 for k,adj in edges.items():
  if not fill.covers(Point(np.mean(k,axis=0)/1000)):continue
  h,A,B=max(adj);lo=min(adj)[0] if len(adj)>1 else -160
  if h>lo and h>=61:walls.extend([*A,*B,lo,h])
 src['walls']=walls
