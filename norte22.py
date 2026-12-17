from scan22 import *
from shapely.geometry.polygon import orient
from shapely.ops import split
from py_straight_skeleton import compute_skeleton
from shapely import union_all as merge,constrained_delaunay_triangles as cdt
import csv
def pt(u,v):
 x=613260+u/4-612721.259;y=4835740-v/4-4835578.943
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
 return [[[x,z,0] for x,z in coords(t.exterior)] for t in cdt(q).geoms]
names=['esquina terracota','galerías azules','portón','torre','caseta','Betania','franja','galería blanca','CAISS','arco','balcones','muro de piedra','almacén','frente deteriorado','casa rosa','esquina salmón','garaje','cierre vegetal','terrazas']
levels=[8,7,2,6,1,4,3,2,1,1,2,2,2,2,2,7,1,1,12]
slopes=[.23,.17,0,0,.37,.31,0,.31,0,.42,.3,0,.4,0,.32,.32,.22,0,0]
D=dict(models={},green=[],lines=[],marks=[],trees=[],lights=[],axes=[])
prev=json.load(open('siete.json'))
area=merge([tiles[n] for n in zones])
others=[q for k,q in rows if q.intersects(area) or k in selected]
built=merge(others)
axes=[(i,t,w,LineString(a),n) for i,t,w,a,n in d['roads'] if LineString(a).intersects(area)]
street=merge([g for i,t,w,g,n in axes if t not in ('path','footway')])
with open('registro0220.csv','w') as f:
 log=csv.writer(f);log.writerow(['celda','id','ref','indice','m2','perfil','plantas interpretadas','estado'])
 for k,q in selected.items():
  ref=matches[k][0][1];i=refs.index(ref)
  if k in prev:
   log.writerow([owners[k],k,ref,i,round(q.area,2),names[i],levels[i],'conservado']);continue
  if i==5:q=q-poly([(514,354),(546,355),(547,386),(514,385)])
  if i==7:q=q-Polygon(next(c[4][1] for c in d['courts'] if c[0]==k))
  groups=[(q,levels[i])]
  if i==18:
   core,low=divide(q,(934,525),(847,643))
   main,side=divide(core,(934,525),(1000,574))
   main,side2=divide(main,(847,643),(912,692))
   groups=[(main,12),(side,10),(side2,10),(low,5)]
  if i==15:groups=[(v,7 if v.distance(Point(pt(818,773)))<1 else 6) for v in divide(q,(805,829),(765,795))]
  if i==0:
   a,b=divide(q,(776,408),(846,311))
   groups=[(a,8),(b,6)]
  print(i,[round(v.area) for v,h in groups])
  log.writerow([owners[k],k,ref,i,round(q.area,2),names[i],'/'.join(str(h) for v,h in groups),'intervenido'])
  parts22=[]
  for g,h in groups:
   g=orient(g)
   sides=[]
   for ring in [g.exterior,*g.interiors]:
    for A,B in zip(ring.coords,list(ring.coords)[1:]):
     seg=LineString([A,B]);off=seg.offset_curve(-.35).centroid
     shared=built.contains(off) and not any(Polygon(t).contains(off) for t in q.interiors)
     sides.append([*A,*B,0 if shared else 2 if street.distance(off)<10 else 1])
   top=H(q.centroid.y)+[3.0,3.04,3,3,3.54,3.12,3,3.3,4.1,3.8,3.25,2.4,2.8,2.65,3,2.96,3.24,2.15,2.9][i]*h+.22
   if i==17:top=H(q.centroid.y)+2.4
   parts22.append(dict(h=h,y=round(top,4),s=sides,r=roof(g,slopes[i]) if i not in (11,13,17) else [],p=coords(g.exterior),holes=[coords(v) for v in g.interiors]))
  D['models'][k]=dict(i=i,cell=owners[k],b=parts22)
ground={}
for n,c,h,v in json.load(open('viario20.json'))['surfaces']:
 a=shapely.polygons(np.array(v).reshape(-1,3,2)/1000);a=a[shapely.intersects(a,area)]
 if not len(a):continue
 g=merge(a).intersection(area)
 if g.area:print(n,h,int(g.area));ground.setdefault(n,[]).append(g)
roadway=merge(ground['asfalto']+ground['pintura'])
paved=merge([roadway,*ground['acera'],*ground['borde']])
for i,t,w,g,n in axes:
 v=g.intersection(area);missing=v-paved.buffer(.02)
 if missing.length>.1:print(i,t,round(missing.length,2),str(missing)[:100])
parks=merge(ground['parking'])
def fill(g,color,height):
 for t in cdt(g).geoms:
  if t.area>.0002:D['green'].append([color,height,coords(t.exterior)])
def strip(coords0,w,mask,color=0xefe9d4,h=.056):
 fill(line(coords0).buffer(w/2,cap_style=2).intersection(mask)-built,color,h)
for i,t,a in d['zones']:
 g=Polygon(a).intersection(area)
 if not g.area:continue
 if t=='garden':fill(g-(paved|built),0x79934e,-.025)
 if t=='pitch':
  fill(g-(paved|built),0x9b6551,.007)
  for v in (186,224,262,303,337):strip([(140,v),(206,v-3)],.09,g,0xf6e9ce,.019)
  for u in (189,201):strip([(u,185),(u+3,336)],.09,g,0xf6e9ce,.019)
def fence(a,h,k):
 g=line(a).intersection(area)-(paved.buffer(.12)|built.buffer(.18))
 for v in shapely.get_parts(g):
  if v.length>1:D['lines'].append([np.round(v.coords,4).tolist(),h,k])
fence([(205,177),(210,336),(154,338)],3,'red')
fence([(415,279),(442,185),(509,151)],.76,'granito')
fence([(426,544),(437,324),(518,237),(740,245),(749,285)],1.08,'reja')
fence([(866,180),(966,218),(974,290)],1.4,'granito')
fence([(1005,249),(981,326),(937,389),(967,411),(1041,404)],1.23,'granito')
fence([(955,753),(989,785),(910,870),(880,950)],1.12,'granito')
fence([(1024,568),(1044,588),(1018,637),(977,690),(942,697)],2.8,'red')
fence([(747,722),(818,767)],.93,'granito')
land=area-(paved|parks|built)
for a,k in [
 ([(500,195),(570,142),(760,140),(743,225),(553,218)],0x709458),
 ([(912,219),(973,201),(974,286),(899,262)],0x6a874c),
 ([(909,343),(1009,231),(1039,194),(1045,484),(954,424)],0x83935a),
 ([(1040,712),(1048,950),(914,949),(952,861)],0x527646),
 ([(744,722),(795,747),(718,815)],0x88965a),
 ([(287,589),(425,572),(326,676),(273,644)],0x809750),
 ([(754,551),(685,664),(615,710),(598,704),(690,598)],0xb6aea1),
 ([(415,278),(438,185),(500,147),(486,221)],0xb8b3a5),
 ([(991,605),(1043,584),(1041,634),(986,693),(954,684)],0x76959a)]:
 g=poly(a)&land;fill(g,k,-.018);land=land-g
for u,v,r in [(154,157,12),(180,158,13),(218,187,13),(517,183,17),(549,180,20),(571,162,20),(608,158,16),(638,184,20),(663,172,26),(699,151,18),(728,156,15),(710,222,16),(677,218,10),(756,254,13),(739,351,8),(925,246,15),(948,244,14),(944,271,10),(984,230,11),(998,186,15),(973,306,11),(972,350,13),(1017,321,15),(1021,411,16),(987,389,12),(1028,775,19),(1006,798,17),(986,830,14),(964,857,17),(946,892,18),(926,930,22),(406,589,8),(390,612,7),(363,642,7),(335,664,6),(421,560,7),(432,496,6),(432,465,7),(436,424,6),(441,388,7),(448,350,7),(768,744,9),(753,764,8)]:
 p=Point(pt(u,v));R=min(r/4,built.distance(p)-.42,paved.distance(p)-.16,area.boundary.distance(p),parks.distance(p),*(LineString(g).distance(p)-.15 for g,h,k in D['lines']),*(p.distance(Point(v))-2 for v in d['trees']))
 if R>.68 and area.contains(p):D['trees'].append([*np.round(p.coords[0],3),round(R,3)])
# Pasos visibles en PNOA, recortados por el asfalto existente.
for A,B in [((809,178),(854,199)),((700,705),(742,716)),((270,514),(223,504))]:
 u=np.array(B)-A;n=np.array([-u[1],u[0]])/np.linalg.norm(u)
 for j in range(-2,3):strip([A+n*j*4,B+n*j*4],.48,roadway)
for a,b,c,N in [((154,393),(149,522),(22,1),12),((203,391),(176,521),(-20,-4),12),((876,168),(979,191),(5,-18),10),((450,562),(519,498),(13,14),9)]:
 for j in range(N+1):
  P=np.array(a)+(np.array(b)-a)*j/N;strip([P,P+c],.105,parks)
for u,v in [(269,396),(310,240),(477,581),(634,461),(733,359),(844,210),(820,491),(734,609),(697,741),(674,899),(866,812)]:
 p=Point(pt(u,v))
 if area.contains(p) and merge(ground['acera']).contains(p) and built.distance(p)>1:D['lights'].append(list(p.coords[0]))
with open('calles0220.csv','w') as f:
 log=csv.writer(f);log.writerow(['id','tipo','nombre','ancho base','m','sin cobertura m'])
 for i,t,w,g,n in axes:
  v=g.intersection(area);log.writerow([i,t,n,w,round(v.length,3),round((v-paved.buffer(.02)).length,4)])
  for a in shapely.get_parts(v):D['axes'].append([i,t,np.round(a.coords,4).tolist()])
print('vegetación, superficies, luminarias',len(D['trees']),len(D['green']),len(D['lights']))
json.dump(D,open('norte22.json','w'),separators=(',',':'))
# Equipamiento sobre la cubierta. Coordenadas tomadas en la ortofoto a 4 px/m.
fixtures={0:[(823,405,3.8,3.25),(843,380,3.65,3.6),(858,350,2.1,2.3),(853,423,.9,.8),(882,384,.9,.8),(802,391,.9,.8)],1:[(786,461,2.45,3.1),(762,484,2.8,2.5),(738,502,2,2),(786,518,1.1,.8),(803,495,1.1,.8),(770,536,1.1,.8)],5:[(643,269,1,1),(674,270,1,1),(603,296,3.4,5),(627,366,.9,.9),(662,365,.9,.9),(566,453,.9,.9),(487,407,2.3,1.9),(519,337,.8,.8)],8:[(382,180,1.9,1.1),(377,204,1.9,1.1),(372,227,1.9,1.1)],15:[(797,794,1.3,1.1),(775,822,1.2,1.1),(753,849,1.25,1.1)],18:[(923,582,5.1,4.2),(884,633,4.3,3.5),(963,560,1.1,1.1),(913,663,1.2,1.2),(942,615,1.1,1.1)]}
for k,m in D['models'].items():
 i=m['i']
 for b in m['b']:
  b['equip']=[]
  for u,v,w,l in fixtures.get(i,[]):
   x,z=pt(u,v)
   face=next((f for f in b['r'] if Polygon([p[:2] for p in f]).covers(Point(x,z))),None)
   if not face:continue
   coef=np.linalg.lstsq(np.array([[X,Z,1] for X,Z,Y in face]),np.array([Y for X,Z,Y in face]),rcond=None)[0]
   a=math.atan2(.93218,.362)+({0:.62,1:.65,8:.19,15:.71,18:.63}.get(i,0))
   b['equip'].append([round(x,3),round(z,3),w,l,round(float(coef@[x,z,1]),3),round(a,4)])
print('Equipos',sum(len(b['equip']) for m in D['models'].values() for b in m['b']))
json.dump(D,open('norte22.json','w'),separators=(',',':'))
