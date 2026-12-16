from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright
s=Path('Atlas-0.12.0.html').read_text().replace('0.12.0','0.13.0',2)
a=s.index('const data=')+len('const data=')
data,n=json.JSONDecoder().raw_decode(s[a:])
geo=json.load(open('atlas.geojson'))
changes=dict(A1='Galerías, esquina curva, cumbreras y estacionamiento',A2='Miradores, zócalos, escuela y cubierta',B1='Cornisas, bajantes, portales y acceso al patio',B2='Residencial, estacionamiento y pistas',A3='Arbolado, losas del paseo y borde de granito',B3='Patio deportivo, copas y continuidad del paseo',C3='Instituto, arbolado y remate del paseo')
for d,f in zip(data,geo['features']):
 k=d['id']
 assert k==f['properties']['id']
 if k in changes:
  d.update(color='pulida',estado='Segundo pulido · 0.13.0',fidelidad='Revisión visual parcial, pendiente de validación local')
  d['correcciones']=[changes[k]]+[v for v in d['correcciones'] if v!=changes[k]]
  f['properties'].update(d)
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:a]+json.dumps(data,ensure_ascii=False)+s[a+n:]
s=s.replace('</style>','button.pulida{background:#683758dd;color:white;box-shadow:inset 0 0 0 2px #f4dcc1}</style>').replace('<div id="legend">','<div id="legend"><span style="border-color:#683758">Segundo pulido · 7</span>')
path=Path('Atlas-0.13.0.html')
path.write_text(s)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 for width in [1400,390]:
  p=b.new_page(viewport=dict(width=width,height=1900),device_scale_factor=2)
  p.goto(path.resolve().as_uri())
  assert p.evaluate("""()=>{for(const el of keys.children){el.click();if(!info.textContent.includes(el.textContent))throw Error(el.textContent)}return keys.children.length}""")==64
  assert p.locator('button.verde').count()==5
  assert p.locator('button.pulida').count()==7
  print(width,'64 fichas OK')
  if width==1400:
   p.evaluate("""()=>{document.querySelector('.active').classList.remove('active');document.querySelector('main').style.display='block';info.style.display='none';document.querySelector('body>p').style.display='none';document.querySelector('main').after(document.createElement('hr'))}""")
   p.screenshot(path='Mapa-0.13.0.png',clip=dict(x=0,y=0,width=1400,height=p.locator('hr').first.bounding_box()['y']+12))
  p.close()
