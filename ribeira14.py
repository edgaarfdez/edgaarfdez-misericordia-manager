"""OSM local, Catastro y atlas. No desplazar la retícula por el error de la imagen de planificación."""
from scan14 import *
from math import cos,sin
from shapely.geometry.polygon import orient
from shapely.affinity import rotate
from shapely.geometry import box
from shapely.ops import triangulate
import csv
area=shapely.union_all([tiles[k] for k in zones])
axis=LineString(d['bridge'])
assert area.covers(axis) and route.buffer(.001).covers(axis)
banks=[list(q.coords) for l in d['shore'] for q in shapely.get_parts(LineString(l).intersection(area)) if q.length]
blocks=shapely.union_all([v.buffer(0) for i,v in rows if v.intersects(area)])
build={}
def points(q):return list(orient(q).exterior.coords)[:-1]
with open('registro0140.csv','w') as f:
 w=csv.writer(f);w.writerow(['celda','id OSM','referencia','planta m2','plantas interpretadas','alcance'])
 for i,q in selected.items():
  if i not in primary or i=='151332587':
   w.writerow([owners[i],i,'',round(q.area,2),'','Porta de Carlos V' if i in primary else 'compartida, se conserva íntegra']);continue
  ref=matches[i][0][1];h=max(h for a,r,h in matches[i] if r==ref and a>12)
  w.writerow([owners[i],i,ref,round(q.area,2),h,'huella OSM, altura dominante y alzado interpretado'])
  p=points(q);edges=[]
  for a,c in zip(p,p[1:]+p[:1]):
   line=LineString([a,c]);out=line.offset_curve(-.45).centroid
   visible=not blocks.contains(out)
   edges.append(0 if not visible or line.length<1.6 else 2 if (out.y<521 or out.distance(route)<5 or out.x>-75) else 1)
  from py_straight_skeleton import compute_skeleton
  sk=compute_skeleton(p,[])
  faces=[[[*sk.nodes[k].position,sk.nodes[k].time*(.29 if h>1 else .19)] for k in f[:-1]] for f in sk.get_faces()]
  build[i]=dict(p=p,h=h,s=edges,roof=faces)
paths=[];asphalt=[];parking=[];walk=[]
for i,t,w,p,n in d['roads']:
 l=LineString(p)
 if not l.intersects(area):continue
 paths.append([i,t,n,round(l.intersection(area).length,2)])
 if t in ['primary','residential','service']:asphalt.append(l.buffer(w/2))
 if t=='service':parking.append(l)
 if t=='footway':walk.append(l.buffer(w/2))
roadbed=shapely.union_all(asphalt)
# Aceras de acceso y ensanche, recorte por calzada, cauce, inmuebles y tablero.
slab=(roadbed.buffer(1.63)-roadbed).intersection(area).difference(sea).difference(blocks).difference(axis.buffer(6,cap_style=2))
slab=slab.difference(shapely.union_all(walk))
def tris(p):
 return [list(t.exterior.coords)[:-1] for t in shapely.get_parts(shapely.constrained_delaunay_triangles(p)) if t.area>.001]
cars=[];lines=[];footprints=[]
for i,t,p in d['zones']:
 if t!='parking' or i!='206371438':continue
 pad=Polygon(p).intersection(area).difference(roadbed.buffer(.12)).difference(blocks)
 for l in parking:
  if l.distance(pad)>2 or len(l.coords)>5:continue
  for sign in (-1,1):
   for j in range(3,int(l.length/2.6)):
    v=l.interpolate(j*2.6);a=l.interpolate(j*2.6+.1);ang=math.atan2(a.y-v.y,a.x-v.x)+sign*math.pi/2
    x=v.x+4.65*cos(ang);z=v.y+4.65*sin(ang)
    car=rotate(box(x-2.37,z-1.23,x+2.37,z+1.23),ang,use_radians=True)
    if not pad.contains(car) or any(car.intersects(t) for t in footprints):continue
    footprints.append(car);lines.append([x-1.24*sin(ang),z+1.24*cos(ang),ang])
    if (len(lines)*17)%11<6:cars.append([x,z,ang])
with open('viario0140.csv','w') as f:
 w=csv.writer(f);w.writerow(['id','tipo','nombre','m en zona']);w.writerows(paths)
info={k:[round(tiles[k].intersection(sea).area/tiles[k].area*100,2),round(tiles[k].intersection(axis).length,2)] for k in zones}
def tidy(a):
 if isinstance(a,float):return round(a,4)
 if isinstance(a,(list,tuple)):return [tidy(i) for i in a]
 if isinstance(a,dict):return {k:tidy(v) for k,v in a.items()}
 return a
json.dump(tidy(dict(banks=banks,build=build,cars=cars,lines=lines,slab=tris(slab),info=info)),open('ribeira14.json','w'),separators=(',',':'))
print(info,len(cars),len(lines),len(tris(slab)),build.keys())
# Superficies locales para el derivado Blender, únicamente en las ocho celdas.
ground=area.difference(sea)
terrain={'Auga':tris(area.intersection(sea)),'Terra':tris(ground),'Calzadas':tris(roadbed.intersection(ground).difference(axis.buffer(5.8,cap_style=2))),'Sendas':tris(shapely.union_all(walk).intersection(ground)-roadbed)}
json.dump(tidy(terrain),open('terreo14.json','w'),separators=(',',':'))
# Rellenar las cuñas entre los tramos rectos del acceso curvo. Sin duplicar el asfalto antiguo.
from shapely.ops import unary_union
splices=[]
for i,t,w,p,n in d['roads']:
 if i not in ('72230548','413171950','783473701','151485355','413171951'):continue
 l=LineString(p)
 pieces=unary_union([LineString([a,b]).buffer(w/2,cap_style=2) for a,b in zip(p,p[1:])])
 splices+=tris((l.buffer(w/2,cap_style=2)-pieces).intersection(area))
g=json.load(open('ribeira14.json'));g['infill']=tidy(splices)
json.dump(g,open('ribeira14.json','w'),separators=(',',':'))
