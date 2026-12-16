# Vértices locales en la retícula de trabajo de la ortofoto PNOA (612650,4835750), 3.44 px/m.
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient
from py_straight_skeleton import compute_skeleton
import json
out=[]
def volumen(name,points,h,floors,slope,facades,wall,roof='484951'):
 p=list(zip(points[::2],points[1::2]))
 assert len(p)==len(facades),(name,len(p),facades)
 poly=orient(Polygon(p))
 assert poly.is_valid,name
 faces=[]
 if slope:
  s=compute_skeleton(list(poly.exterior.coords)[:-1],[])
  for face in s.get_faces():
   faces.append([[round(n.position.x,3),round(n.position.y,3),round(n.time*slope/3.44,3)] for n in [s.nodes[i] for i in face[:-1]]])
 out.append(dict(name=name,p=p,h=h,f=floors,facades=facades,wall=int(wall,16),roof=int(roof,16),faces=faces,sign=1 if Polygon(p).exterior.is_ccw else -1))
v=volumen
# B1. Zócalo independiente del bloque en L
v('plinto',[137,217,187,268,195,290,213,292,210,366,199,369,135,353],4.6,1,0,'---g-gg','e6e2d9','96918c')
v('patio',[255,428,263,294,213,292,210,366,213,377,201,372,135,353,133,383,139,403,247,434],21.5,7,.28,'a-aaaaaaaa','eadbc1')
v('miradores',[235,222,147,128,141,130,137,217,187,268],23.5,8,.23,'m-aa-','d8c2bb')
v('esquina',[265,253,235,222,187,268,195,278,195,290,263,294],23.5,8,.24,'m---am','decac0')
v('ocre',[67,384,77,377,87,203,32,199,22,370],21.8,7,.24,'ooooo','e8d7a4')
# C1
v('villa',[212,668,239,639,213,614,187,640],6.9,2,.56,'vkvk','fffdf3')
v('naveAzul',[218,722,239,698,169,636,149,659],5.4,1,0,'N---','e6e4dc','787e84')
v('naveSur',[175,772,218,722,149,659,104,712],6.6,1,0,'U---','d8d6ca','838484')
v('taller',[104,712,69,762,124,775,148,750],4.7,1,.32,'-g-g','d8d6ca')
v('casona',[111,846,151,799,89,772,56,803],7.45,2,.52,'Rr-r','f6f0e5')
v('granate',[140,857,169,884,195,856,166,829],9.5,3,.44,'rjJj','944543')
v('sala',[93,866,6,789,-17,846,-21,877,-9,925,5,967],8,1,0,'u----T','ac9882','8a969d')
# C2
v('canteria',[328,533,363,535,361,587,345,586,326,571],7.6,2,.44,'-sxsS','fcf7ed')
v('galeria',[363,535,363,500,325,499,323,533],7.25,2,.44,'-yYy','dfc68e')
v('garaje',[339,500,339,480,325,480,324,499],3.7,1,0,'--G-','e9d39f')
v('aulas',[512,378,454,377,453,417,446,417,442,541,474,542,473,574,439,573,437,655,468,656,468,651,480,651,480,663,503,663],4.25,1,.27,'pp-ppp-Pp--ppp','914e3b')
v('roja',[446,417,442,541,474,542,478,418],4.39,1,.08,'----','864740','b46c61')
v('pabellon',[533,548,526,721,600,723,600,713,618,713,624,552],8,1,.14,'hH-hhH','d4d1bf','c8c9bc')
v('instituto',[693,637,667,644,708,798,733,791,730,778,749,773,753,788,782,780,740,625,713,632,717,647,698,653],10.7,3,.26,'-I--i--I--i-','904836','838182')
v('residencial',[341,309,428,316,434,206,347,201],21.3,7,.21,'aaaa','ddba91')
v('bajos',[335,398,330,477,420,482,420,403],5.83,2,0,'gggg','ddd6c9','bab5ab')
v('mostaza',[335,398,330,477,383,480,388,401],21.6,7,.24,'Maaa','e6be7c')
v('escuela',[572,444,570,524,643,526,645,446],7.3,2,.29,'pppp','bc705b','b36557')
json.dump(out,open('manzanas.json','w'),separators=(',',':'))
from shapely import union_all,constrained_delaunay_triangles
from shapely.geometry import LineString
roads=[]
def street(w,*pts):
 roads.append(LineString(list(zip(pts[::2],pts[1::2]))).buffer(w/2,quad_segs=5))
street(24,330,128,317,395,307,565,309,591,321,623,350,659,435,722,632,852,803,946)
street(23,320,622,148,823,-4,994)
street(22,357,664,254,827,213,961)
street(16,310,466,249,448,158,421,120,400,95,388,102,201,121,138,145,116,270,231,275,250,265,430,258,449)
street(15,252,205,329,209)
street(14,329,315,424,323)
street(14,126,150,115,337,114,389,127,411)
street(22,420,710,386,702,364,704,340,723,284,813)
street(22,210,804,236,793,260,766,288,712,297,667,284,663)
street(16,317,631,300,640,273,663)
road=union_all(roads)
def tris(q):
 return [[[round(x,2),round(y,2)] for x,y in list(t.exterior.coords)[:3]] for t in constrained_delaunay_triangles(q.simplify(1)).geoms]
json.dump([tris(road.buffer(6)),tris(road)],open('viario.json','w'))
