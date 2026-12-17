from pathlib import Path
import json,os,base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
s=Path('Atlas-0.14.0.html').read_text().replace('0.14.0','0.15.0',2)
offset=s.index('const data=')+len('const data=')
data,length=json.JSONDecoder().raw_decode(s[offset:])
geo=json.load(open('atlas.geojson'))
import csv
rows=list(csv.DictReader(open('registro0150.csv')))
changes={'D6':'Mercado, avenida de Galicia y acceso por Cervantes','E6':'Concello, biblioteca, monumento a Pastor Díaz, Praza Maior y calles contiguas'}
for d,f in zip(data,geo['features']):
 k=d['id']
 assert k==f['properties']['id']
 if k in changes:
  assert Path('audit/post15',k+'.png').exists()
  a=[r for r in rows if r['celda']==k]
  n=sum(r['perfil']!='conservado 0.10' for r in a)
  d.update(color='centro15',estado='Trabajada · 0.15.0',fidelidad='Huellas con alturas interpretadas. Revisión local pendiente.',correcciones=[changes[k],f'{n} modelos actualizados y {len(a)-n} conservados'],referencias=['PNOA-MA IGN, OSM, Catastro INSPIRE 27067, OVC y guía municipal'],problemas='Sin medición directa de alturas ni todos los alzados',pendientes=['Contrastar portales, cotas y traseras'])
  f['properties'].update(d)
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:offset]+json.dumps(data,ensure_ascii=False)+s[offset+length:]
s=s.replace("if(a.id==='E5')","if(a.id==='D6')").replace('</style>','button.centro15{background:#863d16ed;color:white;box-shadow:inset 0 0 0 2px #fcd9ae}</style>').replace('<div id="legend">','<div id="legend"><span style="border-color:#863d16">D6 y E6 · 2</span>')
pics=''
for k,title in [('Mercado','Mercado de abastos'),('Concello','Praza Maior')]:
 pic=Image.open('audit/post15/'+k+'.png').convert('RGB');pic.thumbnail((720,462));v=io.BytesIO();pic.save(v,'JPEG',quality=84)
 pics+='<figure><img style="max-width:100%" src="data:image/jpeg;base64,'+base64.b64encode(v.getvalue()).decode()+'"><figcaption>'+title+'</figcaption></figure>'
s=s.replace('</script><h2>Operación','</script><h2>Centro urbano · 0.15.0</h2><section>'+pics+'</section><h2>Operación')
path=Path('Atlas-0.15.0.html')
path.write_text(s)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 for width in [1400,390]:
  p=b.new_page(viewport=dict(width=width,height=1900),device_scale_factor=2)
  p.goto(path.resolve().as_uri())
  assert p.evaluate("""()=>{for(const el of keys.children){el.click();if(!info.textContent.includes(el.textContent))throw Error(el.textContent)}return keys.children.length}""")==64
  assert p.locator('button.verde').count()==5
  assert p.locator('button.pulida').count()==7
  assert p.locator("button.terra14,button.mar14").count()==8
  assert p.locator('button.centro15').count()==2
  print(width,'64 fichas OK')
  if width==1400:
   p.evaluate("""()=>{document.querySelector('.active').classList.remove('active');document.querySelector('main').style.display='block';info.style.display='none';document.querySelector('body>p').style.display='none';document.querySelector('main').after(document.createElement('hr'))}""")
   p.screenshot(path='Mapa-0.15.0.png',clip=dict(x=0,y=0,width=1400,height=p.locator('hr').first.bounding_box()['y']+12))
  p.close()
