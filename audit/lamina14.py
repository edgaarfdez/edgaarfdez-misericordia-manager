from PIL import Image,ImageDraw,ImageFont,ImageStat
from pathlib import Path
import json,csv
def board(path,title,items):
 w=1940;h=197+663*len(items)
 sheet=Image.new('RGB',(w,h),'#10242c');d=ImageDraw.Draw(sheet)
 def text(x,y,s,size=28,c='#f7efdf',bold=False):
  f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size)
  d.text((x,y),s,font=f,fill=c)
 text(44,23,'MISERICORDIA MANAGER     /     VIVEIRO                                          0.14.0     •     16 DIC 2026',22,'#95d4c3',True)
 text(42,57,title,47,bold=True)
 text(45,133,'0.13.0    /    ANTES',23,'#dec29c',True)
 text(984,133,'0.14.0    /    DESPUÉS',23,'#95d4c3',True)
 for j,(k,desc) in enumerate(items):
  y=183+j*663
  text(45,y,f'{j+1:02}     {desc}',27)
  for off,folder in [(45,'pre14'),(984,'post14')]:
   a=Image.open(Path('audit',folder,k+'.png')).convert('RGB')
   assert a.size==(1060,680) and max(ImageStat.Stat(a).stddev)>9
   sheet.paste(a.resize((910,584),Image.Resampling.LANCZOS),(off,y+47))
 text(45,h-41,'Vistas de auditoría   /   Chromium, WebGL 2   •   © colaboradores de OpenStreetMap, IGN y Dirección General del Catastro',19,'#95d4c3')
 sheet.save(path+'.jpg',quality=90,optimize=True)
board('Puente-0.14.0','Puente de la Misericordia',[('General','El tablero y las dos orillas'),('Lateral','Pilas y bóvedas desde aguas arriba'),('Reverso','Vista desde la ría'),('Bovedas','Sillería y contacto con el agua'),('Oeste','Desde la Misericordia'),('Este','Desde el núcleo urbano'),('Calzada','Calzada hacia Carlos V'),('Noche','Faroles y reflejos nocturnos'),('Cortejo','Itinerario 4 con el volumen de ensayo'),('Porta','Porta de Carlos V y galerías')])
board('Comparativa-0.14.0','El Landro y la entrada a Viveiro',[('Ria','El estuario y sus dos frentes'),('Bovedas','Bóvedas y estribos'),('D3','D3   /   Cruz Roja y paseo'),('D4','D4   /   Acceso occidental'),('E4','E4   /   Terraplén y calzada'),('E5','E5   /   Frente histórico'),('D5','D5   /   Aparcamiento del muelle'),('Porta','E5   /   Porta de Carlos V'),('C4','C4   /   Ría'),('E3','E3   /   Transición de aguas'),('C5','C5   /   Lámina de agua')])
def read(k):
 log=Path('audit',k,'log.txt').read_text().splitlines()
 a={s.split()[0]:json.loads(s[s.index('['):s.index(']')+1]) for s in log if s.endswith('[]')}
 assert len(a)==21 and sum(s.startswith('paso ') for s in log)==12
 return a
a=read('pre14');b=read('post14')
with open('audit/metricas14.csv','w') as f:
 w=csv.writer(f);w.writerow(['vista']+[k+' '+v for v in ['0130','0140'] for k in ['llamadas','triángulos','geometrías','texturas']])
 for key in a:w.writerow([key,*a[key],*b[key]])
for mobile in (False,True):
 for d in (a,b):
  views=[v for k,v in d.items() if k.startswith('movil')==mobile]
  print(len(views),[sum(v[i] for v in views) for i in [0,1]],[max(v[i] for v in views) for i in [2,3]])
