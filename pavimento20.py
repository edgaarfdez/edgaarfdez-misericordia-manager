exec(open('geo/atlas.py').read().split('features=[]')[0])
from shapely import box,union_all as merge,constrained_delaunay_triangles as cdt
m=json.load(open('viario19.json'))
cell=merge([tiles["G6"],tiles["H5"],tiles["H6"]])
plaza=merge([Polygon(q) for i,t,q in d['zones'] if t=="plaza"]).intersection(cell)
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
#marcas
# Bandas de la ortofoto PNOA, recortadas a la calzada existente.
def ground(u,v):
 e=613070+(470+u)/8-612721.259
 n=4835210-(920+v)/8-4835578.943
 return (.362*e+.93218*n,.93218*e-.362*n)
def stripe(u,v,a,b):
 return LineString([ground(u,v),ground(a,b)]).buffer(.232,cap_style=2)
mark=merge([stripe(52+8*i,139-i,56+8*i,170-i) for i in range(7)]+[stripe(138+i,195+8*i,160+i,192+8*i) for i in range(8)]+[stripe(395+2*i,132+8*i,438+2*i,120+8*i) for i in range(5)]+[stripe(313+11*i,172-2*i,326+11*i,183-2*i) for i in range(6)]).intersection(tiles['H5'])
for n,c,h,v in m['surfaces']:
 if n!='asfalto':continue
 a=np.array(v).reshape(-1,3,2);faces=shapely.polygons(a/1000)
 hit=shapely.intersects(faces,mark)
 g=merge(faces[hit]);paint=g.intersection(mark)
 print('Bandas H5',paint.area)
 v[:]=a[~hit].flatten().tolist()+tris(g-mark)
 m['surfaces'].append(['pintura',0xeee9db,61,tris(paint)])
for key,qs in groups.items():
 q=merge(qs)
 if type(key)==tuple:
  m['surfaces'].append([*key,tris(q)]);continue
 if key=='rua':m['surfaces'].append(['rua',0xb4ada4,198,tris(q)]);continue
 if key=='praza':m['surfaces'].append(["praza",0xc6bbaa,198,tris(q)])
 elif key=='jardin':m['surfaces'].append(['jardin',0x739448,-85,tris(q)])
json.dump(m,open('viario20.json','w'),separators=(',',':'))
