exec(open('geo/atlas.py').read().split('features=[]')[0])
from shapely import box,union_all as merge,constrained_delaunay_triangles as cdt
m=json.load(open('viario18.json'))
cell=merge([tiles['F8'],tiles['G8']])
plaza=merge([Polygon(q) for i,t,q in d['zones'] if t=="meadow"]).intersection(cell)
gardens=merge([Polygon(q) for i,t,q in d['zones'] if t in ("garden","park","grass")]).intersection(cell)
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
  a,b,c=np.round(np.array(pts)*1000,7)
  if np.linalg.det([b-a,c-a])>=-.01:continue
  v.extend(round(u*1000,7) for pt in pts for u in pt)
 return v
for key,qs in groups.items():
 q=merge(qs)
 if type(key)==tuple:
  m['surfaces'].append([*key,tris(q)]);continue
 if key=='rua':m['surfaces'].append(['rua',0xb7afa2,198,tris(q)]);continue
 if key=='praza':m['surfaces'].append(['prado',0x819651,-85,tris(q)])
 elif key=='jardin':m['surfaces'].append(['jardin',0x789550,-85,tris(q)])
json.dump(m,open('viario19.json','w'),separators=(',',':'))
