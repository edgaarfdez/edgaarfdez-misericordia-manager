from scan28 import *
from shapely.geometry.polygon import orient
from shapely import union_all as merge,constrained_delaunay_triangles as cdt
import csv
def pt(u,v):
 x=613145+u*300/950-612721.259;y=4835850-v*300/950-4835578.943
 return (.362*x+.93218*y,.93218*x-.362*y)
def line(a):return LineString([pt(*v) for v in a])
def poly(a):return Polygon([pt(*v) for v in a])
def coords(g):return np.round(g.coords,5).tolist()[:-1]
def H(z):return max(0,z-540)*.08
D=dict(models={},green=[],lines=[],marks=[],trees=[],lights=[],axes=[],blocks=[])
area=merge([tiles[n] for n in zones])
built=merge([q for k,q in rows if q.intersects(area) or k in selected])
axes=[(i,t,w,LineString(a),n) for i,t,w,a,n in d['roads'] if LineString(a).intersects(area)]
names=['Centro Comarcal da Mariña Occidental','Gadis','Edificio en L de Lodeiro','Mariña de Viveiro','Antigo Casino de Viveiro','Anexo sur marina','Anexo norte marina']
with open('registro0280.csv','w') as f:
 log=csv.writer(f);log.writerow(['celda','id','referencia dominante','indice','m²','perfil','plantas interpretadas','estado'])
 for i,(k,q) in enumerate(selected.items()):
  h=[1,2,1,1,2,1,1][i];y=max(H(z) for x,z in q.exterior.coords)+[6.1,7.2,4.35,3.8,8.52,3.52,3.49][i]
  log.writerow([owners[k],k,matches[k][0][1],i,round(q.area,2),names[i],h,'intervenido'])
  g=orient(q);s=[]
  for A,B in zip(g.exterior.coords,list(g.exterior.coords)[1:]):
   edge=LineString([A,B]);off=edge.offset_curve(-.16).centroid
   s.append([*A,*B,0 if built.contains(off) else 1])
  faces=[[[x,z,0] for x,z in coords(t.exterior)] for t in cdt(g).geoms]
  D['models'][k]=dict(i=i,cell=owners[k],b=[dict(h=h,y=y,s=s,r=faces,p=coords(g.exterior),holes=[])])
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

def patch(p,c,h=.018):fill((poly(p)&area)-(paved|built|parks),c,h)
patch([(128,147),(206,167),(188,343),(127,340)],0xa9a586)
patch([(212,178),(464,207),(467,333),(195,341)],0xaaa99e)
patch([(511,222),(633,245),(619,319),(488,326)],0xb1a488)
patch([(358,366),(437,360),(453,463),(355,465)],0x688944)
patch([(136,483),(392,479),(391,620),(138,655)],0x9aab65)
patch([(712,192),(817,211),(829,336),(713,315)],0x799456)
patch([(208,463),(328,454),(317,482),(209,485)],0xb09f8f)
for a in [[(126,344),(216,347),(471,336)],[(350,367),(350,459)],[(700,192),(683,321),(689,351),(784,372),(813,349),(822,325),(830,291),(823,215),(715,191)],[(155,143),(142,259),(125,326)],[(338,627),(473,614)]]:
 fence(a,1.42 if a[0][0]==700 else .92,'red' if a[0][0]==700 else 'granito')
for a in [[(216,181),(453,208)],[(208,276),(468,289)],[(198,340),(463,331)]]:strip(a,.13,area-paved,0xe9e8d7,.035)
for x in range(222,445,23):
 for y,z in [(184,232),(284,336)]:strip([(x,y+(x-222)*.1),(x-4,z+(x-222)*.03)],.105,area-paved,0xeae8d8,.036)
for x,y,u,v in [(611,222,648,231),(450,780,479,786),(679,405,676,427)]:
 delta=np.array([v-y,x-u],float);delta/=np.linalg.norm(delta)
 for j in range(-2,3):strip([np.array([x,y])+delta*j*3,np.array([u,v])+delta*j*3],.38,roadway)
for a,b,c in [((445,659),(423,769),(18,4)),((473,664),(456,774),(17,4)),((485,381),(555,374),(0,14)),((611,333),(588,433),(-16,0))]:
 n=round(math.dist(a,b)/8.3)
 for j in range(n+1):
  p=np.array(a)+(np.array(b)-a)*j/n;strip([p,p+c],.105,parks)
for side in [0,1]:
 x=395+61*side;y=492
 court=poly([(x,y),(x+61,y-2),(x+65,621),(x+4,623)])&area
 fill(court-(built|paved),0x9e665b,.033)
 for dx in [10,14,47,51]:strip([(x+dx,519),(x+dx+3,598)],.115,court,0xf5ebd4,.048)
 for z in [519,539,559,579,598]:strip([(x+10+(z-519)*.038,z),(x+51+(z-519)*.038,z-1)],.115,court,0xf5ebd4,.048)
 strip([(x+31,539),(x+32,579)],.105,court,0xf5ebd4,.048)
 fence([(x+2,560),(x+62,558)],1.02,'red')
fence([(395,625),(390,490),(525,486),(531,621),(397,626)],3.3,'red')
fence([(456,488),(460,625)],2.8,'red')
for x,y,r in [(133,369,12),(146,449,7),(187,496,11),(246,503,9),(290,497,13),(332,567,8),(334,626,8),(518,322,13),(631,308,7),(617,358,7),(413,423,9),(444,407,12),(465,443,9),(391,471,8),(430,459,10),(379,376,9),(427,362,14),(598,414,6),(254,644,6),(304,642,6),(350,638,7),(373,637,7),(415,637,7),(453,631,7)]:
 p=Point(pt(x,y));R=min(r*300/950,built.distance(p)-.38,paved.distance(p)-.12,area.boundary.distance(p),parks.distance(p),*(LineString(g).distance(p)-.12 for g,h,k in D['lines']),*(p.distance(Point(v))-2 for v in d['trees']),*(p.distance(Point(a,b))-c for a,b,c in D['trees']))
 if R>.53 and area.contains(p):D['trees'].append([*np.round(p.coords[0],3),round(R,3)])
# Pórtico elevador portuario
for u,v in [(381,251),(399,253),(379,270),(397,272)]:
 p=Point(pt(u,v))
 if area.contains(p) and (paved|built).distance(p)>.7:D['blocks'].append(list(p.coords[0]))
with open('calles0280.csv','w') as f:
 log=csv.writer(f);log.writerow(['id','tipo','nombre','ancho base','m','sin cobertura m'])
 for i,t,w,g,n in axes:
  v=g.intersection(area);log.writerow([i,t,n,w,round(v.length,3),round((v-paved.buffer(.02)).length,4)])
  for a in shapely.get_parts(v):D['axes'].append([i,t,np.round(a.coords,4).tolist()])
print('vegetación, superficies, luminarias',len(D['trees']),len(D['green']),len(D['lights']))

json.dump(D,open('lodeiro28.json','w'),separators=(',',':'))
