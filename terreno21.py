from scan21 import *
from shapely import union_all as merge
# PNOA-MA EPSG:25829 613280,4834970,613550,4835120 a 4 px/m
def local21(u,v):
 x=613280+u/4-612721.259;y=4835120-v/4-4835578.943
 return (.362*x+.93218*y,.93218*x-.362*y)
area=merge(list(map(tiles.get,zones)))
built=merge([q for k,q in rows if q.intersects(area)])
roads=[]
for n,col,h,v in json.load(open('viario20.json'))['surfaces']:
 if n not in ['asfalto','acera','borde']:continue
 a=shapely.polygons(np.array(v).reshape(-1,3,2)/1000)
 roads.extend(a[shapely.intersects(a,area)])
via=merge(roads).buffer(.015)
axes=[(i,g.intersection(area),n) for i,g,n in road if g.intersects(area)]
assert len(axes)==3 and merge([g for _,g,_ in axes]).difference(via).length<.1
## Sendero de la finca, acceso de servicio y lindes visibles
def line(a):return LineString([local21(*v) for v in a])
drive=line([(541,359),(514,378),(493,368),(525,319),(566,267),(586,251)])
small=line([(119,457),(108,439),(98,436)])
access=drive.buffer(1.34)|small.buffer(.72)|line([(508,385),(500,378)]).buffer(.85)
land=area-(via|built)
plots=[
(0xb4a37b,access),
(0x889555,Polygon([local21(*v) for v in [(96,108),(241,102),(315,158),(255,253),(295,351),(240,305)]])),
(0x786948,Polygon([local21(*v) for v in [(96,420),(235,365),(299,504),(99,514)]])),
(0x537444,Polygon([local21(*v) for v in [(296,153),(466,125),(529,235),(413,368),(523,393),(525,507),(355,505),(251,254)]])),
(0x506e41,Polygon([local21(*v) for v in [(757,380),(990,286),(1000,503),(721,505)]])),
(0x9b9e63,Polygon([local21(*v) for v in [(749,300),(890,178),(988,225),(988,405),(825,397)]]))]
for i in range(10):
 plots.insert(1,(0x7d904c if i%2 else 0x98a960,line([(151+i*10,457-i*4),(170+i*10,506-i*4)]).buffer(.79,cap_style=2)))
plots.append((0x839653,area))
data=dict(faces=[],trees=[],edges=[],models={},paths=[])
def pts(g):return np.round(g.coords,4).tolist()
for k,q in selected.items():
 data['models'][k]=pts(shapely.geometry.polygon.orient(q).exterior)[:-1]
for i,g,n in axes:
 data['paths'].append([i,n or 'senda',pts(g),round(g.length,2)])
for color,q in plots:
 patch=land.intersection(q);land=land-q
 for tri in shapely.constrained_delaunay_triangles(patch).geoms:
  if tri.area>.00001:data['faces'].append([color,pts(tri.exterior)[:3]])
for a in [[(99,160),(171,245),(236,316),(259,355)],[(112,409),(206,377),(240,365)],[(251,380),(280,445),(313,501)],[(464,378),(496,386),(519,407)],[(596,425),(638,456),(693,475)],[(618,208),(658,156),(683,111)],[(769,292),(854,200),(930,144)],[(624,443),(676,364),(708,316)]]:
 g=line(a)-(via.buffer(.4)|built.buffer(.5)|access)
 for v in shapely.get_parts(g.intersection(area)):
  if v.length>1:data['edges'].append(pts(v))
# Copas trazadas sobre la ortofoto. Radio limitado por lindes, vías y fachadas.
for u,v,r in [(149,329,10),(193,333,10),(205,388,13),(218,420,9),(273,263,18),(295,215,16),(316,197,18),(334,232,26),(322,284,24),(355,316,22),(360,270,21),(385,307,28),(373,181,20),(403,156,23),(428,207,18),(473,213,19),(483,272,18),(451,314,17),(421,354,19),(390,407,21),(312,421,21),(367,473,24),(410,456,24),(429,486,20),(493,425,31),(480,388,19),(514,452,23),(533,474,21),(566,476,16),(532,165,18),(587,143,32),(631,139,23),(694,121,18),(722,152,23),(762,135,28),(786,164,22),(815,117,15),(864,143,16),(937,163,24),(952,226,20),(696,217,20),(746,251,20),(751,285,18),(668,325,21),(704,352,15),(635,357,16),(812,354,23),(838,295,31),(867,263,25),(885,335,28),(938,347,22),(962,386,21),(892,396,28),(788,412,22),(776,462,28),(825,449,27),(867,479,26),(927,459,24),(971,480,19),(692,466,16)]:
 p=Point(local21(u,v));r=min(r/4,area.boundary.distance(p),via.distance(p)-.5,built.distance(p)-1,access.distance(p)-.4)
 if area.contains(p) and r>1:data['trees'].append(np.round([p.x,p.y,r],3).tolist())
print(len(data['trees']),len(data['faces']),data['paths'])
from py_straight_skeleton import compute_skeleton
for k,p in data['models'].items():
 sk=compute_skeleton(p,[])
 data[k]=[[[round(t.position.x,4),round(t.position.y,4),round(t.time*.32,4)] for t in (sk.nodes[j] for j in f[:-1])] for f in sk.get_faces()]
data['upper']=pts(next(q for r,q,h in parts if r==refs[1] and h==3).simplify(.25).exterior)[:-1]
json.dump(data,open('chamorro.json','w'),separators=(',',':'))
