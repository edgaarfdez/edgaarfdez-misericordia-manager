from PIL import Image,ImageDraw,ImageFont
out=Image.new('RGB',(1820,1985),'#11242b')
d=ImageDraw.Draw(out)
def title(x,y,t,size,c='#fff4d8'):
 d.text((x,y),t,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',size),fill=c)
title(36,20,'Acceso de la Misericordia   /   Comprobación del recorrido',43)
title(36,95,'0.14.0    ·    Antes',28)
title(932,95,'0.14.1    ·    Después',28,'#9bdec9')
for j,(key,label) in enumerate([('Acceso','Desde la Misericordia'),('Cruce','Vista aérea del paso de peatones'),('Vuelta','Regreso desde el puente')]):
 y=157+j*604
 title(36,y,label,27)
 for k,sub in enumerate(['antes141','despues141']):
  im=Image.open('audit/'+sub+'/'+key+'.png')
  out.paste(im.resize((854,548),Image.Resampling.LANCZOS),(36+k*896,y+43))
out.save('Comparativa-0.14.1.jpg',quality=92,optimize=True)
