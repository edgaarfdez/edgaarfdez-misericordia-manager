from PIL import Image,ImageDraw,ImageFont,ImageStat
from pathlib import Path
import json,csv
def board(path,title,items):
 w=1940;h=197+663*len(items)
 sheet=Image.new('RGB',(w,h),'#10242c');d=ImageDraw.Draw(sheet)
 def text(x,y,s,size=28,c='#f7efdf',bold=False):
  f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size)
  d.text((x,y),s,font=f,fill=c)
 text(44,23,'MISERICORDIA MANAGER     /     VIVEIRO                                          0.14.1     •     17 DIC 2026',22,'#95d4c3',True)
 text(42,57,title,47,bold=True)
 text(45,133,'0.14.0    /    ANTES',23,'#dec29c',True)
 text(984,133,'0.14.1    /    DESPUÉS',23,'#95d4c3',True)
 for j,(k,desc) in enumerate(items):
  y=183+j*663
  text(45,y,f'{j+1:02}     {desc}',27)
  for off,folder in [(45,'baseP0'),(984,'finalP0')]:
   a=Image.open(Path('audit',folder,k+'.png')).convert('RGB')
   assert a.size==(1060,680) and max(ImageStat.Stat(a).stddev)>9
   sheet.paste(a.resize((910,584),Image.Resampling.LANCZOS),(off,y+47))
 text(45,h-41,'Vistas de auditoría   /   Chromium, WebGL 2   •   © colaboradores de OpenStreetMap, IGN y Dirección General del Catastro',19,'#95d4c3')
 sheet.save(path+'.jpg',quality=90,optimize=True)
board('Comparativa-0.14.1','Corrección del viario de Viveiro',[
 ('oeste','Acceso desde A Misericordia · D4'),
 ('desdePuente','Desde el tablero hacia la capilla'),
 ('colegio','Incorporaciones y aceras junto a la ría'),
 ('tramo','Continuidad de la calzada'),
 ('cenital','Nudo de A Misericordia'),
 ('este','Entrada al centro histórico · E5'),
 ('retorno','Desde el puente hacia la Porta de Carlos V'),
 ('muelle','Aparcamiento del muelle')])
