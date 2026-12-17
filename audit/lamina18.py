from PIL import Image,ImageDraw,ImageFont,ImageStat
from pathlib import Path
import json,csv
def board(path,title,items):
 w=1940;h=197+663*len(items)
 sheet=Image.new('RGB',(w,h),'#10242c');d=ImageDraw.Draw(sheet)
 def text(x,y,s,size=28,c='#f7efdf',bold=False):
  f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if bold else '')+'.ttf',size)
  d.text((x,y),s,font=f,fill=c)
 text(44,23,'MISERICORDIA MANAGER     /     VIVEIRO                                          0.18.0     •     17 DIC 2026',22,'#95d4c3',True)
 text(42,57,title,47,bold=True)
 text(45,133,'0.17.0    /    ANTES',23,'#dec29c',True)
 text(984,133,'0.18.0    /    DESPUÉS',23,'#95d4c3',True)
 for j,(k,desc) in enumerate(items):
  y=183+j*663
  text(45,y,f'{j+1:02}     {desc}',27)
  for off,folder in [(45,'pre18'),(984,'post18')]:
   a=Image.open(Path('audit',folder,k+'.png')).convert('RGB')
   assert a.size==(1060,680) and max(ImageStat.Stat(a).stddev)>9
   sheet.paste(a.resize((910,584),Image.Resampling.LANCZOS),(off,y+47))
 text(45,h-41,'Vistas de auditoría   /   Chromium, WebGL 2   •   © colaboradores de OpenStreetMap, IGN y Dirección General del Catastro',19,'#95d4c3')
 sheet.save(path+'.jpg',quality=90,optimize=True)
board("Comparativa-0.18.0","F7 y G7   /   Casco histórico de Viveiro",[("F7","F7 · Aérea"),("SantaMaria","F7 · Santa María do Campo"),("Gruta","F7 · Gruta de Lourdes"),("G7","G7 · Aérea"),("Felipe","G7 · Rúa Felipe Prieto")])