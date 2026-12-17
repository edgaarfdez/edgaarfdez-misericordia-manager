from pathlib import Path
import json,os,base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
s=Path('Atlas-0.19.0.html').read_text().replace('0.19.0','0.20.0',2)
offset=s.index('const data=')+len('const data=')
data,length=json.JSONDecoder().raw_decode(s[offset:])
geo=json.load(open('atlas.geojson'))
import csv
rows=list(csv.DictReader(open('registro0200.csv')))
changes={'G6':'Almirante Chicarro y Pérez das Mariñas','H5':'Praza de Lugo y paseo marítimo','H6':'Praza de Lannion, Xulgado y Alonso Pérez'}
s=s.replace('64 celdas de','32 de 64 intervenidas · 50 % territorial · 64 celdas de')
offset=s.index('const data=')+len('const data=')
for d,f in zip(data,geo['features']):
 k=d['id']
 assert k==f['properties']['id']
 if k in changes:
  assert Path('audit/post20',k+'.png').exists()
  a=[r for r in rows if r['celda']==k]
  n=sum(r['perfil']!='conservado' for r in a)
  d.update(color='centro20',estado='Trabajada · 0.20.0',fidelidad='Huellas con alturas interpretadas. Revisión local pendiente.',correcciones=[changes[k],f'{n} modelos actualizados y {len(a)-n} conservados'],referencias=['PNOA-MA IGN, OSM, Catastro INSPIRE 27067, OVC'],problemas='Sin medición directa de alturas ni todos los alzados',pendientes=['Contrastar portales, cotas y traseras'])
  f['properties'].update(d)
assert sum(a['color'] not in ['gris','azul'] for a in data)==32
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:offset]+json.dumps(data,ensure_ascii=False)+s[offset+length:]
s=s.replace("if(a.id==='F8')","if(a.id==='G6')").replace('</style>','button:not(.active) span{color:#28201c;font-weight:700}button.centro20{background:#913e26ed;color:white;box-shadow:inset 0 0 0 2px #fcd9ae}</style>').replace('<div id="legend">','<div id="legend"><span style="border-color:#913e26">G6, H5 y H6 · 3</span>')
s=s.replace('<h1>Atlas de Viveiro</h1>','<h1>Atlas de Viveiro · 32/64 (50 %)</h1>')
pics=''
for k,title in [(n,n) for n in ["G6","Chicarro","H5","Lugo","H6","Lannion","Alonso"]]:
 pic=Image.open('audit/post20/'+k+'.png').convert('RGB');pic.thumbnail((720,462));v=io.BytesIO();pic.save(v,'JPEG',quality=68)
 pics+='<figure><img style="max-width:100%" src="data:image/jpeg;base64,'+base64.b64encode(v.getvalue()).decode()+'"><figcaption>'+title+'</figcaption></figure>'
s=s.replace('</script><h2>F8','</script><h2>G6, H5 y H6 · 0.20.0</h2><section>'+pics+'</section><h2>F8')
path=Path('Atlas-0.20.0.html')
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
  assert p.locator('button.centro20').count()==3
  print(width,'64 fichas OK')
  if width==1400:
   p.evaluate("""()=>{document.querySelector('.active').classList.remove('active');document.querySelector('main').style.display='block';info.style.display='none';document.querySelector('body>p').style.display='none';document.querySelector('main').after(document.createElement('hr'))}""")
   p.screenshot(path='Mapa-0.20.0.png',clip=dict(x=0,y=0,width=1400,height=p.locator('hr').first.bounding_box()['y']+12))
  p.close()
