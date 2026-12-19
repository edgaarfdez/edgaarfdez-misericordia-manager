"""Cruce del atlas WGS84 y las coordenadas del juego. ETRS89 zona 29."""
import json,math,csv,sys
from pathlib import Path
out=Path(sys.argv[1])
def project(lon,lat):
 p=math.radians(lat)
 e=.00669438002290
 c=math.cos(p)**2*e/(1-e)
 t=math.tan(p)**2
 a=math.cos(p)*math.radians(lon+9)
 n=6378137/math.sqrt(1-e*math.sin(p)**2)
 m=6378137*((1-e/4-3*e**2/64-5*e**3/256)*p-(3*e/8+3*e**2/32+45*e**3/1024)*math.sin(2*p)+(15*e**2/256+45*e**3/1024)*math.sin(4*p)-35*e**3/3072*math.sin(6*p))
 x=500000+.9996*n*(a+(1-t+c)*a**3/6+(5-18*t+t*t+72*c-58*e/(1-e))*a**5/120)-612721.259
 y=.9996*(m+n*math.tan(p)*(a*a/2+(5-t+9*c+4*c*c)*a**4/24+(61-58*t+t*t+600*c-330*e/(1-e))*a**6/720))-4835578.943
 return .362*x+.93218*y,.93218*x-.362*y
cells={}
for f in json.load(open('atlas.geojson'))['features']:
 cells[f['properties']['id']]=[project(*p) for p in f['geometry']['coordinates'][0]]
def cell(x,z):
 for k,poly in cells.items():
  if sum((a>z)!=(b>z) and x<(v-u)*(z-a)/(b-a)+u for (u,a),(v,b) in zip(poly,poly[1:]))%2:return k
 return 'límite'
def rows(f):
 return list(csv.reader(open(f,encoding='utf-8-sig'),delimiter=';'))
def write(f,ls):
 with (out/f).open('w',encoding='utf-8-sig') as file:csv.writer(file,delimiter=';').writerows(ls)
axes=rows(out/'Ejes-0291.csv')[1:]
tags={k:[] for k in cells}
for x,z,name in [(0,0,'Capilla'),(7,0,'Sacristía'),(12,-19,'Anexos'),(-23,113.5,'Cierre verde'),(-38.6,183.6,'Cierre verde'),(-32,25,'Isleta'),(-60.09,5.59,'Paso 1'),(-109.67,23.07,'Paso 2'),(66,144,'Cierre colegio'),(14,-67,'Muro'),(-6,11,'Atrio'),(-14,84,'Alumbrado')]+[(31.65,-11.74-i*2.52,'Coche '+str(i)) for i in [1,3,4,7,8]]:
 tags[cell(x,z)].append(name)
atlas=rows('Cuadriculas-0280.csv')
print({k:v for k,v in tags.items() if v})
write('Atlas-0291.csv',[atlas[0]+['Referencias puntuales de esta revisión','Muestras viarias 0291']]+[r+[' / '.join(tags[r[0]]),sum(cell(float(a[1]),float(a[2]))==r[0] for a in axes)] for r in atlas[1:]])
ls=[['Celda','Tipo','ID','X','Z','Estado','Observaciones']]
for k,id,name,_,area,x,z,*extra in rows('Edificios-0280.csv')[1:]:
 if -60<float(x)<175 and -54<float(z)<190:
  ls.append([k,'Edificio',id,x,z,'Ajustes parciales' if id in ['186001860','186001861'] else 'Pendiente de referencias',name or extra[0]])
for i,t,x,z,*_ in json.load(open('city.json'))['items']:
 if -60<x<175 and -54<z<190:ls.append([cell(x,z),t,i,x,z,'Pendiente de referencias','Posición del inventario, sin validar'])
for i in [1,3,4,7,8]:
 x,z=31.65,round(-11.74-i*2.52,2)
 ls.append([cell(x,z),'Coche',i,x,z,'Corregido en geometría','Cuatro apoyos comprobados'])
for id in sorted(set(a[0] for a in axes)):
 r=[a for a in axes if a[0]==id]
 ls.append([','.join(sorted(set(cell(float(a[1]),float(a[2])) for a in r))),'Eje',id,'','','Revisado parcialmente',str(len(r))+' muestras de altura'])
write('Inventario-0291.csv',ls)
print(len(ls)-1,'registros',len(atlas)-1,'celdas')
