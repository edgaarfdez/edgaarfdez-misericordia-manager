from PIL import Image,ImageDraw,ImageFont,ImageChops
from pathlib import Path
import qrcode,csv
refs={int(a['indice']):a['ref'] for a in csv.DictReader(open('registro0220.csv'))}
def url(i):return 'https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral='+refs[i]
def font(n):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
def text(x,y,t,n=28,c='#f4f3ea'):d.text((x,y),t,font=font(n),fill=c)
green='#8ce1bc';gold='#f3cd81'
ortho=Image.open('../ortho22')
views=[('B7','B7   /   Avenida de Ramón Canosa',368,346,657),('B8','B8   /   Benito Galcerán y Camiño Matadoiro',817,339,648),('C8','C8   /   Rego das Flores y Antonio Bas',825,743,657),('Betania','B7–B8   /   Residencia Betania',589,389,490)]
streets=[('Ramón','B7   /   Galerías de Ramón Canosa',7),('Residencia','B7–B8   /   Betania desde la avenida',5),('Galceran','B8   /   Esquina y bajos de Benito Galcerán',0),('Rego','C8   /   Enlace de Rego das Flores',3),('Bas','C8   /   Terrazas y acceso de Antonio Bas',9)]
html='''<!doctype html><meta charset="utf-8"><title>Astra 0.22.0 · Referencias</title><style>body{background:#10222b;color:white;font:16px system-ui;margin:3%}section{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}img{width:100%;height:auto}a{color:#8ce1bc}</style><h1>Viveiro · Fachadas</h1><p>Izquierda, consulta directa en Catastro al pulsar el enlace. Centro, Astra 0.21.0. Derecha, Astra 0.22.0. Los encuadres de las fotos de parcela pueden diferir. El juego funciona sin red.</p>'''
for group,rows in [('Aereas',views),('Calle',streets)]:
 air=group=='Aereas';W=2690 if air else 2300;step=628
 im=Image.new('RGB',(W,175+step*len(rows)+95),'#11242b');d=ImageDraw.Draw(im)
 text(32,18,'VIVEIRO    /    '+('Vista aérea' if air else 'A pie de calle'),42)
 text(W-395,26,'ASTRA    0.22.0',35,green)
 text(32,102,'IGN  ·  PNOA-MA' if air else 'Foto real  ·  DGC ↗',27,gold)
 text(W-1760,102,'Antes    /    0.21.0',28)
 text(W-880,102,'Después    /    0.22.0',28,green)
 for j,(k,title,*args) in enumerate(rows):
  y=165+j*step;text(32,y,title,28,gold);y+=49
  if air:
   u,v,w=args;h=w*680/1060
   im.paste(ortho.crop((2*u-w,2*v-h,2*u+w,2*v+h)).resize((850,545),Image.Resampling.LANCZOS),(32,y))
  else:
   i=args[0];qr=qrcode.make(url(i),box_size=7,border=4).convert('RGB');im.paste(qr,(30,y))
   text(40,y+445,refs[i],22);text(40,y+486,'OVC   /   julio de 2014',21,green)
   html+=f'<h2>{title}</h2><section><a href="{url(i)}" onclick="event.preventDefault();this.firstElementChild.src=this.href"><img alt="Cargar foto de Catastro · {refs[i]}"></a><img src="pre22/{k}.png"><img src="post22/{k}.png"></section>'
  a,b=[Image.open('audit/'+phase+'22/'+k+'.png').convert('RGB') for phase in ('pre','post')]
  assert a.size==b.size==(1060,680) and ImageChops.difference(a,b).getbbox()
  for x,pic in [(W-1760,a),(W-880,b)]:im.paste(pic.resize((850,545),Image.Resampling.LANCZOS),(x,y))
 text(32,im.height-90,'© Instituto Geográfico Nacional · PNOA-MA (CC BY 4.0) · Recortes en EPSG:25829. Perspectiva del modelo aproximada.' if air else 'Escanea el QR para abrir la foto de parcela en Catastro. La posición y la fecha difieren de las vistas del modelo.',24)
 text(32,im.height-51,'Capturas WebGL del juego · © colaboradores de OpenStreetMap · Dirección General del Catastro · IGN',22,green)
 im.save('Astra-'+group+'-0220.jpg',quality=94,subsampling=0)
Path('audit/Fachadas-0220.html').write_text(html)
