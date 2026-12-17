from pathlib import Path
import json,os,base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
s=Path('Atlas-0.17.0.html').read_text().replace('0.17.0','0.18.0',2)
offset=s.index('const data=')+len('const data=')
data,length=json.JSONDecoder().raw_decode(s[offset:])
geo=json.load(open('atlas.geojson'))
import csv
rows=list(csv.DictReader(open('registro0180.csv')))
changes={"F7":"Santa María do Campo y Concepcionistas","G7":"Felipe Prieto y entorno de Lourdes"}
for d,f in zip(data,geo['features']):
 k=d['id']
 assert k==f['properties']['id']
 if k in changes:
  assert Path('audit/post18',k+'.png').exists()
  a=[r for r in rows if r['celda']==k]
  n=sum(r['perfil']!='conservado' for r in a)
  d.update(color='centro18',estado='Trabajada · 0.18.0',fidelidad='Huellas con alturas interpretadas. Revisión local pendiente.',correcciones=[changes[k],f'{n} modelos actualizados y {len(a)-n} conservados'],referencias=['PNOA-MA IGN, OSM, Catastro INSPIRE 27067, OVC'],problemas='Sin medición directa de alturas ni todos los alzados',pendientes=['Contrastar portales, cotas y traseras'])
  f['properties'].update(d)
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:offset]+json.dumps(data,ensure_ascii=False)+s[offset+length:]
s=s.replace("if(a.id==='F5')","if(a.id==='F7')").replace('</style>','button.centro18{background:#923d51ed;color:white;box-shadow:inset 0 0 0 2px #fcd9ae}</style>').replace('<div id="legend">','<div id="legend"><span style="border-color:#923d51">F7 y G7 · 2</span>')
pics=''
for k,title in [(n,n) for n in ["F7","SantaMaria","G7","Felipe"]]:
 pic=Image.open('audit/post18/'+k+'.png').convert('RGB');pic.thumbnail((720,462));v=io.BytesIO();pic.save(v,'JPEG',quality=68)
 pics+='<figure><img style="max-width:100%" src="data:image/jpeg;base64,'+base64.b64encode(v.getvalue()).decode()+'"><figcaption>'+title+'</figcaption></figure>'
s=s.replace('</script><h2>Centro urbano','</script><h2>F7 y G7 · 0.18.0</h2><section>'+pics+'</section><h2>Centro urbano')
path=Path('Atlas-0.18.0.html')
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
  assert p.locator('button.centro18').count()==2
  print(width,'64 fichas OK')
  if width==1400:
   p.evaluate("""()=>{document.querySelector('.active').classList.remove('active');document.querySelector('main').style.display='block';info.style.display='none';document.querySelector('body>p').style.display='none';document.querySelector('main').after(document.createElement('hr'))}""")
   p.screenshot(path='Mapa-0.18.0.png',clip=dict(x=0,y=0,width=1400,height=p.locator('hr').first.bounding_box()['y']+12))
  p.close()
