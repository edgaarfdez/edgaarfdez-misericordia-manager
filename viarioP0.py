"""Ejecutar desde la raíz. Shapely >= 2.1, numpy, pyproj. Metros locales X,Z."""
exec(open('geo/atlas.py').read().split('features=[]')[0])
from shapely import box, Point, union_all as merge, constrained_delaunay_triangles as cdt
from collections import defaultdict
from pathlib import Path
import csv
strip=json.load(open('paseo12.json'))
gis=json.load(open('ribeira14.json'))
def clean(g):
 return shapely.set_precision(g.buffer(0).simplify(.015),.001)
def planar(tris):
 return clean(merge([Polygon(t) for t in tris]))
def buffer(g,r):
 return g.buffer(r,quad_segs=4)
def line(a,w):
 return LineString(a).buffer(w/2,cap_style=2,quad_segs=4)
def stroke(x,z,a,length,w):
 u,v=math.cos(a)*length/2,math.sin(a)*length/2
 return line([(x-u,z-v),(x+u,z+v)],w)
def localUV(u,v):
 e=u/3.44-71.259;n=171.057-v/3.44
 return .362*e+.93218*n,.93218*e-.362*n
# Ejes continuos. Las sendas que atraviesan la calzada son recorridos, no losas.
streets=[];paths=[];axes=[];old=[];oldWalk=[]
for i,t,w,pts,n in d['roads']:
 if i in ('104365462','561891597','561891598'):continue
 a=LineString(pts)
 for A,B in zip(pts,pts[1:]):
  if A==B or max(A[1],B[1])<175 and abs(A[0])<53 and A[1]>-48:continue
  (old if w>4 else oldWalk).append(line([A,B],w))
 if t in ('steps','footway','path','pedestrian'):
  if i=='862473792':a=LineString(pts+[(-26.1,39)])
  paths.append(buffer(a,w/2));continue
 if t=='unclassified':w=4.8
 if t=='primary':axes.append(a)
 streets.append(buffer(a,w/2))
# Estribos con la misma normal de corte que point() en ponte14.py.
deck=b.buffer(8,cap_style=2)
throat=merge([Point(p).buffer(5.85) for p in (b.coords[0],b.coords[-1])])
# El último tramo se corta perpendicularmente al tablero, sin solapar los pretiles.
ends=[]
for A,B in [(b.coords[0],b.coords[1]),(b.coords[-1],b.coords[-2])]:
 u=(A[0]-B[0])/math.dist(A,B);v=(A[1]-B[1])/math.dist(A,B)
 ends.append(line([(A[0]-.2*u,A[1]-.2*v),(A[0]+6*u,A[1]+6*v)],8.3))
blocks=merge([v.buffer(0) for i,v in rows if i!='151332587'])
# Nudo da Misericordia, bifurcación y explanada oriental. Contornos aproximados leídos en PNOA-MA.
island=buffer(LineString([(-42,21.5),(-23,26.1)]),3.45)
apron=Polygon([(-54,15),(-44,11),(-14,17),(-4,22),(-4,33),(-10,42),(-21,40),(-47,35),(-56,28)])
east=Polygon([(-70,495),(-62,495),(-58,505),(-49,510),(-42,514),(-49,518),(-85,515),(-85,510),(-73,506)])
road=merge(streets+[apron,east])
road=clean(buffer(buffer(road,1.15),-1.15).difference(island).difference(throat).union(merge(ends)).difference(deck))
# Un límite común en las orillas, sin cortar el último metro en los estribos.
envelope=union.difference(sea.difference(throat.buffer(3))).difference(deck).difference(blocks)
road=road.intersection(envelope)
pave=merge(paths+[planar(strip['paving']),buffer(road,1.52),buffer(island,.3)])
pave=pave.intersection(envelope).difference(road)
parking=merge([Polygon(p).buffer(0) for i,t,p in d['zones'] if t=='parking']+[box(29,-37.25,34.3,-11.35)])
zebras=[];paint=[];stops=[]
def crossing(x,z,a,width):
 # Barras longitudinales, distribuidas en la normal del eje.
 stops.append(Point(x,z).buffer(4))
 for j in range(-int((width-.4)/1.52),int((width-.4)/1.52)+1):
  zebras.append(stroke(x-j*.76*math.sin(a),z+j*.76*math.cos(a),a,3.55,.39))
for row in [(-58.37,302.62,1.66,8.3),(-89,512.7,.04,4.8),
 (-12.6,57,1.83,8.3),(14,13,-.39,8.3),(-60,23,-.27,8.3),(-19,26,.35,7),
 (-34,255,2.16,4.8),(-12,225,2.3,4.8),(192.79,89.52,-.4,4.8),(95.68,134.56,-.56,4.8),(26.98,184,-.77,4.8)]:
 crossing(*row)
# Cebreados de separación junto al nudo y a la incorporación de Carlos V.
for x,z,dx,dz,ang in [(-7,42,-.22,1.12,-.86),(-7,19,.98,-.31,.43),(-72,508,-1.16,0,.69)]:
 for j in range(7):
  paint.append(stroke(x+dx*j,z+dz*j,ang,4.2-.48*j,.27))
for a in axes:
 for k in np.arange(2.5,a.length-1,5):
  P=a.interpolate(k)
  if -57<P.x<6 and 8<P.y<51 or -75<P.x<-48 and 495<P.y<516:continue
  paint.append(line([a.interpolate(k-1),a.interpolate(k+1)],.12))
mark=merge(zebras+[merge(paint).difference(merge(stops))]).intersection(road.buffer(-.15))
bays=[stroke(x,z,ang,4.68,.09) for x,z,ang in gis['lines']]
bays.extend(stroke(31.67,-13-i*2.52,0,4.75,.09) for i in range(10))
for i,t,p in strip['zones']:
 if i=='204245898':
  for k in [0,2]:
   a=LineString(p[k:k+2]);ang=math.atan2(p[k+1][1]-p[k][1],p[k+1][0]-p[k][0])
   for s in np.arange(1,a.length-1,2.54):
    P=a.interpolate(s);bays.append(stroke(P.x+2.36*math.sin(ang),P.y-2.36*math.cos(ang),ang+math.pi/2,4.4,.09))
# Prioridad topológica. El nodo compartido se calcula una sola vez antes de triangular.
layers=[]
def add(name,c,g):
 if not g.is_empty:layers.append((name,c,shapely.set_precision(g.buffer(0),.001)))
add('pintura',0xf3efe0,mark)
add('asfalto',0x55595e,road)
add('borde',0xded6c4,road.buffer(.18,quad_segs=2).intersection(pave))
add('verde',0x85975d,island.buffer(-.77))
add('plazas',0xe8e5d7,merge(bays).intersection(parking))
add('parking',0x898983,parking)
# Paseo marítimo, separar bandas y juntas de las losas contiguas.
walk=merge([LineString(a).buffer(1.7,cap_style=2) for a in strip['walk']])
core=merge([LineString(a).buffer(1.46,cap_style=2) for a in strip['walk']])
add('paseo',0xb09075,walk-core)
add('paseo',0xd1c5b4,core)
add('acera',0xcbbfac,pave)
for h,c,pts in sorted(json.load(open('jardinesP0.json')),reverse=True):
 add('jardin',c,Polygon([localUV(x,z) for x,z in zip(pts[::2],pts[1::2])]))
add('muelle',0xc7bca9,planar(strip['quay']))
add('patio',0xb3a99b,planar(strip['yards']))
for i,t,p in d['zones']:
 if t!='parking':add('zona',dict(plaza=0xcdbb9e,pitch=0x639774).get(t,0x729459),Polygon(p))
# Partición sin caras duplicadas. Cortar también en la charnela de pendiente.
edges=[g.boundary for _,_,g in layers]+[LineString([(-900,k),(900,k)]) for k in (299,309,491,501,540,545)]
faces=shapely.get_parts(shapely.polygonize([merge(edges,grid_size=.001)]))
idx,which=shapely.STRtree([g for _,_,g in layers]).query(shapely.point_on_surface(faces),predicate='within')
choice=np.full(len(faces),len(layers))
np.minimum.at(choice,idx,which)
groups=defaultdict(list)
for f,k in zip(faces,choice):
 if k<len(layers):groups[(*layers[k][:2],sum(f.centroid.y>k for k in (299,309,491,501,540,545)))].append(f)
out=defaultdict(list); sides=defaultdict(list)
levels=dict(asfalto=61,pintura=61,plazas=61,parking=61,borde=198,acera=198,verde=198,paseo=92,jardin=52,muelle=26,patio=17,zona=-85)
for (name,c,upper),parts in groups.items():
 g=merge(parts)
 for t in cdt(g).geoms:
  pts=list(t.exterior.coords)[:3]
  if t.exterior.is_ccw:pts.reverse()
  coords=tuple((round(x*1000),round(z*1000)) for x,z in pts)
  out[name,c,levels[name]].extend(i for p in coords for i in p)
  for A,B in zip(coords,coords[1:]+coords[:1]):
   sides[tuple(sorted([A,B]))].append((levels[name],A,B))
walls=[]
for edge,adj in sides.items():
 lo=min(adj)[0] if len(adj)>1 else -160
 hi,A,B=max(adj)
 if hi>lo and hi>=61:walls.extend([*A,*B,lo,hi])
# Recorte geométrico del cantil. Incluye semiancho del remate de granito.
bankCut=b.buffer(5.9+.28,cap_style=1)
banks=[]
for pts in gis['banks']:
 for part in shapely.get_parts(LineString(pts).difference(bankCut)):
  if part.length>.1:banks.append(list(part.coords))
data={'banks':banks,'surfaces':[[*k,v] for k,v in out.items()],'walls':walls}
Path('viarioP0.json').write_text(json.dumps(data,separators=(',',':')))
print('Triángulos',sum(len(v)//6 for v in out.values()),'cantos',len(walls)//6)
# Medición conservadora: solo pares del antiguo bucle global, sin las capas de barrio.
overlap=merge(old).intersection(merge(oldWalk)).intersection(box(-900,-900,900,540))
with open('audit/solapes0141.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','m2_asfalto_senda_coplanar_0140','m2_viario_0141'])
 for k,t in sorted(tiles.items()):w.writerow([k,round(t.intersection(overlap).area,3),round(t.intersection(road).area,3)])
print('Solape 0140',overlap.area, [k for k,t in tiles.items() if t.intersection(overlap).area>.001])
