from scan27 import *
from shapely.geometry.polygon import orient
from shapely.ops import split
from py_straight_skeleton import compute_skeleton
from shapely import union_all as merge,constrained_delaunay_triangles as cdt
import csv
def pt(u,v):
 x=613380+u/5-612721.259;y=4835860-v/5-4835578.943
 return (.362*x+.93218*y,.93218*x-.362*y)
def line(a):return LineString([pt(*v) for v in a])
def poly(a):return Polygon([pt(*v) for v in a])
def coords(g):return np.round(g.coords,5).tolist()[:-1]
def divide(q,a,b):
 A=np.array(pt(*a));B=np.array(pt(*b));u=B-A
 return sorted(split(q,LineString([A-u*20,B+u*20])).geoms,key=lambda q:q.area,reverse=True)
def H(z):return max(0,z-540)*.08
def roof(q,slope):
 p=coords(q.exterior);holes=[coords(g) for g in q.interiors]
 if slope:
  try:
   sk=compute_skeleton(p,holes)
   faces=[[[round(v.position.x,5),round(v.position.y,5),round(v.time*slope,4)] for v in [sk.nodes[j] for j in f[:-1]]] for f in sk.get_faces()]
   ps=[Polygon([v[:2] for v in f]) for f in faces]
   if all(g.is_valid for g in ps) and merge(ps).symmetric_difference(q).area<.01:return faces
  except Exception as e: print(e)
  print('fallback',i)
 # Cubierta de retranqueo interior para faldones cuya recta esqueleto degenera.
 if slope:
  inner=q.buffer(-2.45,join_style=2)
  if inner.area>1:
   return [[[x,z,round(min(2.45,q.boundary.distance(Point(x,z)))*slope,4)] for x,z in coords(t.exterior)] for group in [q-inner,inner] for t in cdt(group).geoms if t.area>.000001]
 return [[[x,z,0] for x,z in coords(t.exterior)] for t in cdt(q).geoms]
D=dict(models={},green=[],lines=[],marks=[],trees=[],lights=[],axes=[])
prev=json.load(open('siete.json'))
area=merge([tiles[n] for n in zones])
others=[q for k,q in rows if q.intersects(area) or k in selected]
built=merge(others)
axes=[(i,t,w,LineString(a),n) for i,t,w,a,n in d['roads'] if LineString(a).intersects(area)]
street=merge([g for i,t,w,g,n in axes if t not in ('path','footway')])

# Orden estable del inventario de la base. Niveles visibles aproximados, sin contar sótanos.
levels=[1,4,5,5,5,3,4,3,4,2,6,8,9,6,6,2,2,1,5,6,6,7,7,7,7,7,2,2,1,2,2,2,6,7,4,2,3,4,3,3,1,5,3,3,1,1]
palette='bbb39d c2b4a1 eae6dc faf8ef e6c16c ffffff ffffff ffffff c7b599 ffffff c9c6bd bdb2ab caba9f d5c6af cbbeb4 f2e9db d7d1c9 ccc3ad d6d5ca b7a794 cbbeb2 d49b89 d1c1b6 d89a47 7b8269 c9c2b5 f1d385 eae2d0 e6e3d8 b0a79d f0e6d5 f7eedd b15139 e6e1d8 968e87 bc4236 c0bfb4 c3aa92 9a7b71 d9d8ce 9b876e c6b69e dbcdb2 b9b2a7 b7af98 b7b5af'.split()
styles='- obra galeria galeria banda - - - casco - doble mirador esquina mansarda banda villa terraza bajo galeria nave banda pastel torre arco arco torre ocre madera patio ocre madera madera ladrillo ladrillo balcon villa casco balcon piedra blanco garaje granito piedra piedra caseta anexo'.split()
with open('registro0270.csv','w') as f:
 log=csv.writer(f);log.writerow(['celda','id','referencia dominante','indice','m²','perfil','plantas interpretadas','estado'])
 for i,(k,q) in enumerate(selected.items()):
  ref=matches[k][0][1] if matches[k] else ''
  log.writerow([owners[k],k,ref,i,round(q.area,2),styles[i],levels[i],'conservado' if k in prev else 'intervenido'])
  if k in prev:continue
  # Aperturas y patios leídos sobre PNOA. Volúmenes bajos delimitados por la parcela.
  offset=0 if owners[k]=='A8' else 1600
  def mask(x,y,w,h):return poly([(x,y+offset),(x+w,y+offset),(x+w,y+h+offset),(x,y+h+offset)])
  holes={11:[(302,590,19,25)],12:[(432,549,21,21),(508,544,13,22)],25:[(500,371,17,18)],32:[(351,270,24,17)],33:[(427,213,25,30)],22:[(348,567,21,20),(288,599,16,14)]}
  for box in holes.get(i,[]):
   a=mask(*box)
   if q.buffer(-.8).contains(a):q=q-a
  groups=[(q,levels[i])]
  if i in (4,19,22,23,24,25,33,17,16,20,18,35):
   lo=merge([a for r,a,h in parts if h<=2 and h<levels[i] and a.intersection(q).area>9])
   if not lo.is_empty:
    lo=lo.buffer(.35).buffer(-.35).intersection(q)
    if lo.area>18 and lo.area<.65*q.area:
     groups=[(g,h) for p,h in [(q-lo,levels[i]),(lo,1 if i in (17,18,20,35) else 2)] for g in shapely.get_parts(p) if g.area>.00001]
  parts27=[]
  for g,h in groups:
   g=orient(g)
   sides=[]
   for ring in [g.exterior,*g.interiors]:
    for A,B in zip(ring.coords,list(ring.coords)[1:]):
     seg=LineString([A,B]);off=seg.offset_curve(-.35).centroid
     shared=built.contains(off) and not any(Polygon(t).contains(off) for t in q.interiors)
     sides.append([*np.round(A,5),*np.round(B,5),0 if shared else 2 if street.distance(off)<11 else 1])
   top=max(H(g.centroid.y)+3.02*h+.45,max(H(z) for x,z in g.exterior.coords)+2.5)
   slope=0 if i in (16,19,35,45) or h<levels[i] else .44 if i in (12,13,37,40,28,29,30,31,26,27,38,42,43) else .23
   faces=roof(g,slope)
   parts27.append(dict(h=h,y=round(top,4),s=sides,r=faces,p=coords(g.exterior),holes=[coords(v) for v in g.interiors],equip=[]))
   # Centros de casetones y lucernarios visibles en la ortofoto, sin estimar instalaciones ocultas
   for u,v in {1:[(454,1146)],4:[(382,995),(464,1028)],11:[(329,551)],12:[(477,568),(546,557)],19:[(625,1110),(670,1124)],21:[(563,168),(611,213),(590,249)],22:[(327,553),(266,599),(201,635),(144,687)],23:[(486,447),(485,472)],24:[(537,359),(549,393)],25:[(539,367)],32:[(397,302)],33:[(466,194)],34:[(597,755)]}.get(i,[]):
    p=Point(pt(u,v+offset))
    if g.contains(p) and p.distance(g.boundary)>1:
     for face in faces:
      if Polygon([a[:2] for a in face]).buffer(.01).covers(p):
       alt=max(a[2] for a in face)
       parts27[-1]['equip'].append([*p.coords[0],.82,.81,round(min(alt,p.distance(g.boundary)*slope),3),.32]);break
  D['models'][k]=dict(i=i,cell=owners[k],b=parts27,color=int(palette[i],16),style=styles[i])
ground={}
for n,c,h,v in json.load(open('viario20.json'))['surfaces']:
 a=shapely.polygons(np.array(v).reshape(-1,3,2)/1000);a=a[shapely.intersects(a,area)]
 if not len(a):continue
 g=merge(a).intersection(area)
 if g.area:print(n,h,int(g.area));ground.setdefault(n,[]).append(g)
roadway=merge(ground['asfalto']+ground.get('pintura',[]))
paved=merge([roadway,*ground['acera'],*ground['borde']])
for i,t,w,g,n in axes:
 v=g.intersection(area);missing=v-paved.buffer(.02)
 if missing.length>.1:print(i,t,round(missing.length,2),str(missing)[:100])
parks=merge(ground['parking'])
def fill(g,color,height):
 for t in cdt(g).geoms:
  if t.area>.0002:D['green'].append([color,height,coords(t.exterior)])
def strip(coords0,w,mask,color=0xefe9d4,h=.051):
 fill(line(coords0).buffer(w/2,cap_style=2).intersection(mask)-built,color,h)
def fence(a,h,k):
 g=line(a).intersection(area)-(paved.buffer(.12)|built.buffer(.18))
 for v in shapely.get_parts(g):
  if v.length>1:D['lines'].append([np.round(v.coords,4).tolist(),h,k])

for off,plots in [(0,[(132,359,187,94),(192,410,85,54),(631,524,72,109),(633,431,48,59),(248,717,100,54),(139,292,206,44)]),(1600,[(338,340,130,110),(554,187,48,249),(238,920,92,111),(344,1092,51,87),(537,878,28,278),(548,814,160,63),(617,201,88,233),(602,615,75,60),(407,649,42,50)])]:
 for x,y,w,h in plots:fill((mask(x,y+off,w,h)&area)-(built|paved|parks),0x809656,.024)
for off,lines in [(0,[[(136,354),(233,376),(368,400)],[(141,433),(220,535)],[(686,431),(646,482),(694,505)],[(537,697),(694,731)],[(366,697),(404,682),(470,704)]]),(1600,[[(351,344),(459,353),(460,448),(351,452)],[(557,190),(594,434)],[(614,198),(657,443)],[(655,510),(708,711)],[(235,908),(325,933),(300,1044)],[(545,860),(518,1182)],[(531,818),(647,838),(701,862)],[(349,753),(417,776)]])]:
 for n,l in enumerate(lines):fence([(x,y+off) for x,y in l],1.25,'red' if n in (1,2) else 'granito')
for off,trees in [(0,[(325,449,15),(357,419,13),(285,499,9),(220,525,10),(650,582,43),(675,571,19),(276,750,31),(217,732,15),(180,757,16)]),(1600,[(566,228,16),(639,259,21),(680,219,23),(665,339,26),(696,420,17),(351,397,15),(372,376,9),(383,415,8),(571,815,20),(613,812,19),(658,808,25),(680,856,18),(710,878,19),(277,950,10),(285,988,16),(305,1000,11),(363,1153,19),(221,1113,15)])]:
 for x,y,r in trees:
  p=Point(pt(x,y+off));R=min(r/5,built.distance(p)-.38,paved.distance(p)-.12,area.boundary.distance(p),parks.distance(p),*(LineString(g).distance(p)-.12 for g,h,k in D['lines']),*(p.distance(Point(v))-1.8 for v in d['trees']),*(p.distance(Point(a,b))-c for a,b,c in D['trees']))
  if R>.53 and area.contains(p):D['trees'].append([*np.round(p.coords[0],3),round(R,3)])
# Pasos y plazas visibles, recortados al soporte existente.
for x,y,u,v in [(595,492,632,507),(164,589,187,619),(242,1850,280,1854),(296,1862,327,1885),(262,2073,266,2111),(232,2206,262,2209),(495,2745,521,2751),(552,2521,574,2525)]:
 delta=np.array([v-y,x-u],float);delta/=np.linalg.norm(delta)
 for j in range(-2,3):strip([np.array([x,y])+delta*j*4.5,np.array([u,v])+delta*j*4.5],.42,roadway)
for a,b,c in [((150,256),(350,295),(-4,20)),((420,450),(474,302),(-20,-7)),((303,2067),(545,2055),(-1,-18)),((286,2350),(433,2389),(-5,17)),((500,2687),(478,2784),(-17,-4))]:
 n=round(math.dist(a,b)/13)
 for j in range(n+1):
  p=np.array(a)+(np.array(b)-a)*j/n;strip([p,p+c],.105,parks)
with open('calles0270.csv','w') as f:
 log=csv.writer(f);log.writerow(['id','tipo','nombre','ancho base','m','sin cobertura m'])
 for i,t,w,g,n in axes:
  v=g.intersection(area);log.writerow([i,t,n,w,round(v.length,3),round((v-paved.buffer(.02)).length,4)])
  for a in shapely.get_parts(v):D['axes'].append([i,t,np.round(a.coords,4).tolist()])
print('vegetación, superficies, luminarias',len(D['trees']),len(D['green']),len(D['lights']))

json.dump(D,open('este27.json','w'),separators=(',',':'))
