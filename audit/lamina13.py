from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json,csv
a=Image.new('RGB',(1700,8460),'#11242b')
d=ImageDraw.Draw(a)
def title(x,y,t,size,color='#ffedcd'):
 font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',size)
 d.text((x,y),t,font=font,fill=color)
title(40,24,'MISERICORDIA MANAGER    /    OESTE Y NORTE DE VIVEIRO',42)
title(42,94,'0.12.0    ·    ANTES',28)
title(862,94,'0.13.0    ·    DESPUÉS',28,'#96ddc1')
descs=['Cecilio Bedia y Travesía Ecce Homo','Rúa da Misericordia y Montemar','Pabellón Antonio Tarrío y paseo','Travesía Ecce Homo','Bloque residencial y pistas','Paseo y ribera','Martín Ledesma y zona escolar']
for i,key in enumerate('A1 A2 A3 B1 B2 B3 C3'.split()):
 for j,suffix in enumerate(['','p']):
  y=160+i*1180+j*582
  title(40,y,key+'    /    '+descs[i]+'    ·    '+['Aérea','A pie de calle'][j],27)
  for k,v in enumerate(['pre13','post13']):
   im=Image.open(Path('audit',v,key+suffix+'.png'))
   assert im.size==(1060,680)
   a.paste(im.resize((800,513),Image.Resampling.LANCZOS),(40+k*820,y+48))
title(40,8392,'Cámaras de auditoría   ·   Chromium / WebGL   ·   OSM, IGN y Dirección General del Catastro',23)
a.save('Comparativa-0.13.0.jpg',quality=90,optimize=True)
def stats(v):
 return {line.split()[0]:json.loads(line[line.index('['):line.index(']')+1])[:2] for line in Path('audit',v,'log.txt').read_text().splitlines() if line.endswith('[]')}
before,after=map(stats,['pre13','post13'])
assert len(before)==16 and before.keys()==after.keys()
with open('audit/metricas13.csv','w') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['vista','llamadas antes','triángulos antes','llamadas después','triángulos después'])
 for key in before:w.writerow([key,*before[key],*after[key]])
for v in [before,after]:
 print([sum(v[k][i] for k in v if not k.startswith('movil')) for i in [0,1]])
