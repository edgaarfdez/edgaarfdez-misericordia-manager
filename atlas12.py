from pathlib import Path
import json,csv
from playwright.sync_api import sync_playwright
import os
s=Path('Atlas-0.10.0.html').read_text().replace('0.10.0','0.12.0',2)
a=s.index('const data=')+len('const data=')
data,n=json.JSONDecoder().raw_decode(s[a:])
geo=json.load(open('atlas.geojson'))
rows=list(csv.reader(open('registro0120.csv')))[1:]
changes={'A1':'Esquina curva, galerías, patios y volúmenes escalonados de Cecilio Bedia','A2':'Montemar, pabellón Antonio Tarrío, edificio docente y frentes de Misericordia','A3':'Paseo, cruce, pavimento, arbolado y escollera junto al pabellón','B2':'Frente residencial, aparcamiento, pistas y unión con B1 y C2','B3':'Paseo, bancos, cerramiento, cruce y borde de la ría','C3':'Continuidad del paseo, cruce, alumbrado y enlace con el instituto conservado'}
assert len(data)==len(geo['features'])==64
assert [len(t['edificios']) for t in data if t['id'] in changes]==[14,8,0,6,0,1]
assert len(set(i for t in data for i in t['edificios']))==752
for d in data:
 k=d['id']
 if k in changes:
  assert all(Path('audit',v,k+m+'.png').is_file() for v in ['prev12','post12'] for m in ['','p'])
  group=[r for r in rows if r[0]==k]
  assert set(r[1] for r in group)==set(d['edificios'])
  d.update(estado='Trabajada · 0.12.0',fidelidad='Comprobada en dos vistas, pendiente de aprobación',correcciones=[changes[k]],referencias=['PNOA-MA IGN · OSM · Catastro INSPIRE 27067']+[r[1]+' · '+r[2]+' · '+r[3] for r in group],problemas='Modelo interpretativo sin levantamiento métrico',pendientes=['Alzados secundarios, huecos, materiales y alturas' if group else 'Cotas de la ribera, mobiliario y accesos','Verificación presencial'])
 d['color']='verde' if k in changes or k in 'B1 C1 C2 C7 D7 E7'.split() else 'naranja' if d['estado']=='En revisión' else 'azul' if not d['edificios'] and d['agua']>d['superficie']/2 else 'gris'
 f=next(f for f in geo['features'] if f['properties']['id']==k)
 assert f['properties']['edificios']==d['edificios']
 f['properties'].update(d)
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:a]+json.dumps(data,ensure_ascii=False)+s[a+n:]
s=s.replace("if(['D7','C7','E7'].includes(a.id))el.style.boxShadow='inset 0 0 0 4px #b58b33';if(a.id==='D7')", """el.className=a.color;el.title=a.id+' · '+a.estado; if(a.id==='A1')""")
s=s.replace('El borde dorado señala las tres zonas intervenidas. ','').replace('El color granate identifica la prioridad S. ','')
s=s.replace('</style>',"""button.verde{background:#10845666}button.naranja{background:#eb812d7d}button.azul{background:#247edd66}button.gris{background:#81889054}
button.active,button:hover{outline:3px solid #6c2036;outline-offset:-3px}
#legend{display:flex;flex-wrap:wrap;gap:12px;margin:12px 0;font-size:14px}
#legend span{border-left:11px solid;padding-left:6px}
#info{max-height:670px;overflow:auto}
</style>""").replace('<main>',"""<div id="legend"><span style="border-color:#108456">Trabajada · sin aprobación final</span><span style="border-color:#eb812d">Intervención anterior por revisar</span><span style="border-color:#818890">Pendiente</span><span style="border-color:#247edd">Agua mayoritaria sin edificios</span></div><main>""")
path=Path('Atlas-0.12.0.html')
path.write_text(s)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 for width in [1400,390]:
  p=b.new_page(viewport=dict(width=width,height=1900),device_scale_factor=2)
  p.goto(path.resolve().as_uri())
  assert p.evaluate("""()=>{for(const el of keys.children){el.click();if(!info.textContent.includes(el.textContent))throw Error(el.textContent)}return keys.children.length}""")==64
  assert p.locator('button.verde').count()==12
  print(width,'64 fichas OK')
  if width==1400:
   p.evaluate("""()=>{document.querySelector('.active').classList.remove('active');document.querySelector('main').style.display='block';info.style.display='none';document.querySelector('body>p').style.display='none';document.querySelector('main').after(document.createElement('hr'))}""")
   p.screenshot(path='Mapa-0.12.0.png',clip=dict(x=0,y=0,width=1400,height=p.locator('hr').first.bounding_box()['y']+12))
  p.close()
