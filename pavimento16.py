exec(open('geo/atlas.py').read().split('features=[]')[0])
from shapely import box,union_all as merge,constrained_delaunay_triangles as cdt
m=json.load(open('viario15.json'))
cell=tiles['F6']
plaza=next(Polygon(q) for i,t,q in d['zones'] if i=='185715709').intersection(cell)
steps=merge([LineString(a).buffer(.86,cap_style=2) for i,t,w,a,n in d['roads'] if t=='steps' and n=='Rúa Fernández Victorio']).intersection(cell)
streets=merge([LineString(a).buffer(w*.35,cap_style=2) for i,t,w,a,n in d['roads'] if t=='pedestrian' and n and n!='Praza Maior']).intersection(cell)
mask=merge([plaza,steps,streets])
groups={}
for n,c,h,v in m['surfaces']:
 if n not in ['zona','acera']:continue
 a=np.array(v).reshape(-1,3,2);faces=shapely.polygons(a/1000)
 hit=shapely.intersects(faces,mask)
 if not hit.any():continue
 v[:]=a[~hit].flatten().tolist()
 g=merge(faces[hit])
 for k,q in [('grada',steps),('praza',plaza),('rua',streets)]:
  if k=='grada' and n!='acera':continue
  part=g.intersection(q);g=g-q
  if part.area:groups.setdefault(k,[]).append(part)
 groups.setdefault((n,c,h),[]).append(g)
def tris(q):
 v=[]
 for t in cdt(q).geoms:
  pts=list(t.exterior.coords)[:3]
  if t.exterior.is_ccw:pts.reverse()
  v.extend(round(u*1000,7) for pt in pts for u in pt)
 return v
for key,qs in groups.items():
 q=merge(qs)
 if type(key)==tuple:
  m['surfaces'].append([*key,tris(q)]);continue
 if key=='rua':m['surfaces'].append(['rua',0xb7afa2,198,tris(q)]);continue
 if key=='praza':
  for j in range(3):
   a=merge([box(-123,z,-95,z+1) for z in range(570+j,596,3)])
   m['surfaces'].append(['praza', [0xc7bdae,0xcac1b2,0xc1b8ab][j],198,tris(q.intersection(a))])
 else:
  for j in range(10):
   z=652+j*1.5
   t=tris(q.intersection(box(-120,z,-100,z+1.5)))
   if t:m['surfaces'].append(['grada',0xb2aba1 if j%2 else 0xc3bdb3,198,t])
json.dump(m,open('viario16.json','w'),separators=(',',':'))
