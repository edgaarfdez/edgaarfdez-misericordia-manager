"""Recorte local en la malla ya validada. Mantiene el suelo D3 y D4 sin cambios."""
exec(open('geo/atlas.py').read().split('features=[]')[0])
from shapely import union_all as merge,constrained_delaunay_triangles as cdt,Point
from pathlib import Path
src=json.load(open('viario142.json'))
def array(v):return shapely.polygons(np.asarray(v).reshape(-1,3,2)/1000)
def tris(g):
 out=[]
 for t in cdt(g).geoms:
  pts=list(t.exterior.coords)[:3]
  if t.exterior.is_ccw:pts.reverse()
  out.extend(round(x*1000) for pt in pts for x in pt)
 return out
def local(name):return next(r[3] for r in src['surfaces'] if r[0]==name)
region=shapely.box(46,512,66,529)
assert tiles['D6'].covers(region)
# Paso en avenida de Galicia, al oeste de Cervantes, según lectura de la ortofoto.
selected=[]
for n in ('pintura','asfalto'):
 v=local(n);a=array(v);hit=shapely.intersects(a,region)
 selected.extend(a[hit]);v[:]=np.asarray(v).reshape(-1,6)[~hit].flatten().tolist()
road=merge(selected)
s=.272;c=math.sqrt(1-s*s)
stripes=[]
for i in range(-5,6):
 x=57.12-s*i*.71;z=520.39+c*i*.71
 stripes.append(LineString([(x-2*c,z-2*s),(x+2*c,z+2*s)]).buffer(.183,cap_style=2))
paint=shapely.set_precision(merge(stripes).intersection(road.buffer(-.13)),.001)
previous=array(json.load(open('viario142.json'))['surfaces'][0][3])
for t in previous:
 if t.intersects(region) and t.distance(paint)>1.4:paint=paint.union(t)
local('asfalto').extend(tris(road-paint))
local('pintura').extend(tris(paint))
# Celdas de la plaza recortadas contra los itinerarios. Juntas embebidas en vez de planos coplanares.
inPlaza=[]
for n,c,h,v in src['surfaces']:
 a=array(v);inPlaza.extend(a[shapely.intersects(a,p)])
free=p-merge(inPlaza)
bands=merge([LineString([(x,z),(u,v)]).buffer(.033,cap_style=2) for x,z,u,v in json.load(open('lousas.json')) if math.hypot(u-x,v-z)>.2])
cut=shapely.set_precision(free,.001)
lines=shapely.set_precision(cut.intersection(bands),.001)
# Usar una única red nodal para ambos tonos y las juntas.
out=[[],[],[]]
for t in shapely.get_parts(shapely.polygonize([merge([cut.boundary,lines.boundary],grid_size=.001)])):
 a=t.representative_point()
 if cut.covers(a):out[2 if lines.covers(a) else int(tiles['E6'].covers(a) and math.floor((a.x+100)/6)%2==1)].extend(tris(t))
print('Plaza',len(inPlaza),[len(a)//6 for a in out])
Path('praza15.json').write_text(json.dumps(out,separators=(',',':')))
exec(open('cervantes15.py').read())
avenida(src)
Path('viario15.json').write_text(json.dumps(src,separators=(',',':')))
for xy in [(53,524.12),(58,515.74),(70.1,530.38)]:
 print(xy,[n for n,c,h,v in src['surfaces'] if shapely.contains_xy(array(v),*xy).any()])
