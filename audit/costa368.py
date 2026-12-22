"""Recalcular el recorte de agua en metros locales. Ejecutar desde la raíz con Shapely 2.1+."""
import json,math
from pathlib import Path
import shapely as S
from shapely.geometry import Polygon,box
from scipy.spatial import cKDTree
# Orto PNOA-MA EPSG:25829 BBOX 612600,4834960,613555,4835835 a 3820 x 3500.
# Pie del talud oeste, digitalización manual a 2 px/m en recorte x=0 y=1650.
def juego(i,j):
 e=i/4-121.259;n=256.057-j/4
 return [round(.362*e+.93218*n,3),round(.93218*e-.362*n,3)]
pie=[[90,640],[83,606],[81,578],[84,549],[91,499],[106,409],[119,314],[136,205],[145,155],[155,110]]
f=Path('city.json')
d=json.loads(f.read_text())
p=d['shore'][0]
inicio=p.index([-488.95,113.74]);fin=p.index([-164.94,44.05])
nuevo=p[:inicio+1]+[juego(2*x,1650+2*y) for x,y in pie]+p[fin:]
d['land'][0]=[d['land'][0][0]]+nuevo
d['sea']=d['sea'][:d['sea'].index(p[-1])]+nuevo[:0:-1]
d['shore'][0]=nuevo
sea=Polygon(d['sea'])
assert sea.is_valid and Polygon(d['land'][0]).is_valid
old={tuple(t[:2]):t[2] for a in d['tide'] for t in a}
keys=list(old);tree=cKDTree(keys)
out=[];colors={}
for i in range(-600,400,16):
 for j in range(32,576,16):
  clipping=box(i,j,i+16,j+16).intersection(sea)
  if clipping.area<1e-8:continue
  for t in S.constrained_delaunay_triangles(clipping).geoms:
   if t.area<1e-8:continue
   tri=[]
   for x,z in list(t.exterior.coords)[:3]:
    q=round(x,7),round(z,7)
    if q not in colors:colors[q]=old[keys[tree.query(q)[1]]]
    tri.append([*q,colors[q]])
   out.append(tri)
w=S.union_all([Polygon([a[:2]for a in t]) for t in out])
print('superficie',sea.area,'triángulos',len(out),'diferencia',w.symmetric_difference(sea).area,'solape',sum(w.intersection(Polygon(l)).area for l in d['land']))
assert w.symmetric_difference(sea).area<.001
d['tide']=out
Path("costa368.json").write_text(json.dumps({k:d[k] for k in ("shore","sea","land","tide")},ensure_ascii=False,separators=(',',':')))
