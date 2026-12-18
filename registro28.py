from pathlib import Path
import csv,json,re,math
from PIL import Image,ImageDraw,ImageFont
exec(open('geo/atlas.py').read().split('features=[]')[0])
def font(n,b=False):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
def join(a):return ' · '.join(map(str,a)) if isinstance(a,list) else a
A=[f['properties'] for f in json.load(open('atlas.geojson'))['features']]
R={};B={}
for n in ['0210','0220','0270','0280']:
 for row in list(csv.reader(open('registro'+n+'.csv')))[1:]:
  if len(row)>1:R[row[1]]=' | '.join(row[2:])
for f in A:
 k=f['id'];st=f['estado']
 v=re.search(r'0\.\d+\.\d+',st)
 ver=v[0] if v else '—'
 if k in ['B1','C1','C2']:ver='0.9.0'
 if k in ['C7','D7','E7']:ver='0.10.0'
 if k in ['A1','A2','A3','B2','B3','C3']:ver='0.12.0'
 state='Pendiente' if st=='Pendiente' else 'Perfeccionada' if 'pulido' in st else 'Intervenida'
 B[k]=[k,state,ver,st,len(f['edificios']),join(f['edificios']),join(f['compartidos']),join(f['calles']),join(f['correcciones']),f['fidelidad'],join(f['pendientes']),join(f['referencias']),f['problemas'],'Sí' if state!='Pendiente' else 'Primera intervención pendiente','Parcial · 0.28.0' if k in ['A6','A7','B6'] else 'Consultar pruebas históricas','No']
with open('Cuadriculas-0280.csv','w',encoding='utf-8-sig') as file:
 w=csv.writer(file,delimiter=';');w.writerow('Celda|Estado|Primera intervención|Último estado del atlas|Nº asignados|IDs asignados (no implica reconstrucción individual)|Compartidos|Vías|Trabajo registrado|Calidad|Pendientes|Referencias|Problemas|Revisar|Comprobación|Validación definitiva'.split('|'));w.writerows(B.values())
with open('Edificios-0280.csv','w',encoding='utf-8-sig') as file:
 w=csv.writer(file,delimiter=';');w.writerow(['Celda','ID','Nombre de inventario','Estado de celda','Área m²','X','Z','Detalle documentado','Procedencia del detalle'])
 for k,q in sorted(rows,key=lambda a:(owners[a[0]],a[0])):
  n=owners[k];ref=next((x for x in A if x['id']==n));name=next((r[7] for r in d['buildings'] if r[0]==k),'')
  detail=R.get(k) or next((v for v in ref['referencias'] if k in v),'')
  w.writerow([n,k,name,B[n][1],round(q.area,2),round(q.centroid.x,3),round(q.centroid.y,3),detail or 'Sin atribución individual confirmada','Registro de intervención' if k in R else 'Atlas e inventario'])
assert len(B)==64 and len(rows)==752
# Proyección de los vértices del atlas con la cámara general de revisión
im=Image.open('audit/post28/General.png').convert('RGBA')
cam=np.array([-935.,1440,810]);F=np.array([0,0,445])-cam;F/=np.linalg.norm(F);X=np.cross(F,[0,1,0]);X/=np.linalg.norm(X);Y=np.cross(X,F)
def project(x,z):
 v=np.array([x,max(z-540,0)*.08,z])-cam
 h=750/math.tan(math.radians(19.5))/np.dot(F,v)
 return round(950+h*np.dot(X,v)),round(750-h*np.dot(Y,v))
layer=Image.new('RGBA',im.size);dr=ImageDraw.Draw(layer)
colors={'Pendiente':'#b0592d','Intervenida':'#087b83','Perfeccionada':'#573793','Verificada':'#254796','0.28.0':'#e6b23f'}
for k,q in tiles.items():
 pts=[project(*a) for a in q.exterior.coords]
 color=colors['0.28.0' if k in ['A6','A7','B6'] else B[k][1]]
 dr.polygon(pts,fill=color+'52',outline='#ffffffcd',width=2)
 x,y=project(*q.centroid.coords[0]);dr.rounded_rectangle((x-33,y-21,x+33,y+21),7,color)
 dr.text((x,y),k,anchor='mm',font=font(25,True),fill='white' if color!='#e6b23f' else '#14242d')
im=Image.alpha_composite(im,layer).convert('RGB');dr=ImageDraw.Draw(im)
dr.rectangle((0,0,1900,173),'#102938');dr.text((48,26),'VIVEIRO    /    0.28.0                                      43 de 64 intervenidas    ·    67,1875 %',font=font(36,True),fill='white')
for j,(k,c) in enumerate(colors.items()):
 x=[48,372,735,1141,1510][j];dr.rectangle((x,108,x+30,138),c);dr.text((x+44,107),k+['  21','  34','  6','  0','  +3'][j],font=font(25,True),fill='white')
dr.rectangle((0,1410,1900,1500),'#102938');dr.text((48,1437),'Proyección sobre la rasante del juego   /   Las tres zonas doradas se incluyen en el total.   /   Validación definitiva pendiente.',font=font(24),fill='white')
im.save('Viveiro-Cuadriculas-0280.png')
