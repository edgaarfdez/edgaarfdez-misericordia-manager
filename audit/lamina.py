from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
out=Image.new('RGB',(1540,4840),'#171519')
d=ImageDraw.Draw(out)
def title(x,y,t,n=28):
 d.text((x,y),t,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n),fill='#f2dcb2')
title(36,28,'MISERICORDIA    /    VIVEIRO                                       CAPILLA    •    0.11.0',36)
title(36,107,'0.10.0    /    Base')
title(784,107,'0.11.0    /    Reconstrucción parcial')
for i,name in enumerate(['Fachada','Lateral','Aerea','Entrada','Regreso','Retablo','Ecce','Clemencia']):
 y=173+580*i
 label=['Fachada principal','Cerramiento lateral','Cubiertas y patio','Nave desde las portadas','Hacia las portadas desde la reja','Retablo','Ecce-Homo   /   estudio de volúmenes','Clemencia   /   sin modelo previo · estudio aislado, sin ubicación asignada'][i]
 title(36,y,f'0{i+1}     {label}')
 for j,v in enumerate(['0100','0110']):
  if i==7 and not j:
   title(70,y+260,'Sin representación en 0.10.0',24)
   continue
  img=Image.open(Path('audit')/v/(name+'.jpg' if i!=7 else 'juego-clemencia.jpg'))
  out.paste(img.resize((728,485),Image.Resampling.LANCZOS),(36+j*748,y+54))
out.save('Comparativa-0.11.0.jpg',quality=92)
