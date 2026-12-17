exec(open('geo/atlas.py').read().split('features=[]')[0])
from shapely import box,union_all as merge,constrained_delaunay_triangles as cdt
m=json.load(open('viario17.json'))
cell=merge([tiles['F7'],tiles['G7']])
plaza=merge([Polygon(q) for i,t,q in d['zones'] if t=='plaza']).intersection(cell)
gardens=merge([Polygon(q) for i,t,q in d['zones'] if t=='garden']).intersection(cell)
streets=merge([LineString(a).buffer(w*.35,cap_style=2) for i,t,w,a,n in d['roads'] if t in ('pedestrian','steps') and n and n!='Praza Maior']).intersection(cell)
mask=merge([plaza,gardens,streets])
groups={}
for n,c,h,v in m['surfaces']:
 if n not in ['zona','acera']:continue
 a=np.array(v).reshape(-1,3,2);faces=shapely.polygons(a/1000)
 hit=shapely.intersects(faces,mask)
 if not hit.any():continue
 v[:]=a[~hit].flatten().tolist()
 g=merge(faces[hit])
 for k,q in [('jardin',gardens),('praza',plaza),('rua',streets)]:
  if k=='jardin' and n!='zona':continue
  part=g.intersection(q);g=g-q
  if part.area:groups.setdefault(k,[]).append(part)
 groups.setdefault((n,c,h),[]).append(g)
def tris(q):
 if q.bounds[1]<540<q.bounds[3]:return tris(q.intersection(box(-2000,-2000,2000,540)))+tris(q.intersection(box(-2000,540,2000,2000)))
 v=[]
 for t in cdt(q).geoms:
  if t.area<1e-9:continue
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
   a=merge([box(-220,z,-110,z+1) for z in range(680+j,738,3)])
   m['surfaces'].append(['praza', [0xc7bdae,0xcac1b2,0xc1b8ab][j],198,tris(q.intersection(a))])
 elif key=='jardin':m['surfaces'].append(['jardin',0x789550,-85,tris(q)])
json.dump(m,open('viario18.json','w'),separators=(',',':'))
