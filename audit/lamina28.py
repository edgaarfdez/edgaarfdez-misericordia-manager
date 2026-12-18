from PIL import Image,ImageDraw,ImageFont,ImageOps
from pathlib import Path
import base64,io,csv
def font(n,b=False):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
real=Image.open('../orto28.jpg').resize((950,950))
def read(t,n):return Image.open('audit/'+t+'28/'+n+'.png').convert('RGB')
titles={'A6':'Antigo Casino · Mariña de Viveiro','A7':'Ramón Canosa · Lodeiro','B6':'Pistas deportivas · Gadis'}
doc=['''<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Viveiro · Fachadas 0.28.0</title><style>body{background:#10222a;color:#f8f2e6;font:17px/1.5 system-ui;max-width:1450px;margin:auto;padding:3%}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(410px,100%),1fr));gap:16px}img{width:100%;height:auto;max-height:62vh;object-fit:contain}button,a{color:#8cd7cb;background:none;font:inherit;cursor:pointer;border:0;text-decoration:underline}details{margin:1em 0}h2{border-top:1px solid #679497;padding-top:1em}</style><h1>Viveiro · Fachadas 0.28.0</h1><p>Elige una parcela para consultar la fotografía oficial junto a la captura de juego del tramo. La foto se solicita al Catastro al pulsar y requiere conexión. El ángulo y la fecha pueden diferir. Las vistas del juego permanecen disponibles sin conexión. La parcela 3359106PJ1336S muestra la nave, no el Casino. Para el Casino se consultó la <a href="https://www.lavozdegalicia.es/noticia/amarina/2025/12/09/proyecto-dar-vida-casino-viveiro/00031765313875599406128.htm">foto de La Voz de Galicia</a>.</p><script>function ver(b){const s=b.closest('article'),i=s.querySelector('.foto');i.src=b.dataset.url;s.querySelector('a').href=i.src;s.querySelector('a').hidden=false;s.querySelector('b').textContent=b.textContent;i.onerror=()=>i.alt='Fotografía no disponible desde este navegador'}</script>''']
for k,(x,y) in {'A6':(300,303),'A7':(655,300),'B6':(305,622)}.items():
 out=Image.new('RGB',(2020,2250),'#112733');d=ImageDraw.Draw(out)
 def label(x,y,t,z=27,b=False,c='#fff6e3'):d.text((x,y),t,font=font(z,b),fill=c)
 label(42,32,'MISERICORDIA MANAGER     /     VIVEIRO    0.28.0',25,True,'#86cebb')
 label(40,78,k+'   '+titles[k],49,True)
 for j,(a,b,title) in enumerate([(real.crop((x-285,y-183,x+285,y+183)),read('post',k),'Ortofoto PNOA-MA · IGN'),(read('pre',k+'iso'),read('post',k+'iso'),'0.27.0   /   Isométrica'),(read('pre',k+'calle'),read('post',k+'calle'),'0.27.0   /   A pie de calle')]):
  v=170+676*j
  for col,p in enumerate([a,b]):
   xx=40+col*980
   label(xx,v,['01','02','03'][j]+'   '+title if not col else '0.28.0   /   '+['Vista aérea','Isométrica','A pie de calle'][j],25,True,'#acc4ca' if not col else '#86cebb')
   out.paste(ImageOps.fit(p,(960,616)),(xx,v+43))
 label(40,2200,'Ortofoto © Instituto Geográfico Nacional · CC BY 4.0     /     Juego © colaboradores de OpenStreetMap · Catastro INSPIRE     /     Encuadres aproximados',20)
 out.save('Comparativa-'+k+'-0280.jpg',quality=93)
 stream=io.BytesIO();read('post',k+'calle').save(stream,'JPEG',quality=92)
 doc.append('<article><h2>'+k+' · '+titles[k]+'</h2><section><div><b>Dirección General del Catastro</b><br><img class=foto alt="Selecciona una referencia"><a hidden target=_blank rel=noopener>Abrir original en Catastro</a></div><div>Juego 0.28.0 · tramo de referencia<img src="data:image/jpeg;base64,'+base64.b64encode(stream.getvalue()).decode()+'"></div></section>')
 seen=set()
 for row in sorted(list(csv.reader(open('registro0280.csv')))[1:],key=lambda a:a[3] not in ('26','3','23')):
  if row[0]==k and row[2] and row[2] not in seen:
   seen.add(row[2])
   doc.append('<button onclick="ver(this)" data-url="https://ovc.catastro.meh.es/OVCServWeb/OVCWcfLibres/OVCFotoFachada.svc/RecuperarFotoFachadaGet?ReferenciaCatastral='+row[2]+'">'+row[2]+'</button> ')
 doc.append('</article>')
Path('Fachadas-0280.html').write_text(''.join(doc))
read('post','General').save('Viveiro-Aerea-0280.jpg',quality=95)
