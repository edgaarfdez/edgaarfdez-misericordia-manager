from pathlib import Path
import json,os,base64,io
from PIL import Image
from playwright.sync_api import sync_playwright
s=Path('Atlas-0.13.0.html').read_text().replace('0.13.0','0.14.0',2)
a=s.index('const data=')+len('const data=')
data,n=json.JSONDecoder().raw_decode(s[a:])
geo=json.load(open('atlas.geojson'))
changes=dict(C4='Ondas y color de la ría',D3='Cruz Roja, aceras, jardines heredados y orilla',D4='Acceso de la Misericordia, estribo y muro',E3='Transición de color y ondas en la ría',E4='Terraplén, comienzo de las bóvedas y sombra del tablero',E5='Pilas, bóvedas, alumbrado, muelle, galerías y Porta de Carlos V',D5='Ribera y aparcamiento del muelle',C5='Superficie, ondas y profundidad visual')
info=json.load(open('ribeira14.json'))['info']
for d,f in zip(data,geo['features']):
 k=d['id']
 assert k==f['properties']['id']
 if k in changes:
  assert Path('audit/post14',k+'.png').exists()
  water,bridge=info[k]
  d.update(color='mar14' if k in ['C4','E3','C5'] else 'terra14',estado='Trabajada · 0.14.0',fidelidad='Intervención parcial, pendiente de validación local',correcciones=[changes[k],f'Agua en planta {water}% · eje del puente {bridge} m'],referencias=['PNOA-MA IGN, OSM, Catastro INSPIRE 27067, fotos OVC y archivo del atlas'],problemas='Sin levantamiento métrico de alzados ni batimetría',pendientes=['Comprobación de niveles, materiales y correspondencia fotográfica'])
  f['properties'].update(d)
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:a]+json.dumps(data,ensure_ascii=False)+s[a+n:]
s=s.replace("if(a.id==='A1')","if(a.id==='E5')").replace('</style>','button.terra14,button.mar14{color:white;background:#09695add;box-shadow:inset 0 0 0 2px #c8ede1}button.mar14{background:#166a97cc}button.active{outline-color:#f6bf66}</style>').replace('<div id="legend">','<div id="legend"><span style="border-color:#09695a">Puente y orillas · 5</span><span style="border-color:#166a97">Agua trabajada · 3</span>')
pics=''
for k,title in [('Bovedas','Bóvedas y tajamares'),('Porta','Entrada desde el puente')]:
 pic=Image.open('audit/post14/'+k+'.png').convert('RGB');pic.thumbnail((720,462));v=io.BytesIO();pic.save(v,'JPEG',quality=84)
 pics+='<figure><img style="max-width:100%" src="data:image/jpeg;base64,'+base64.b64encode(v.getvalue()).decode()+'"><figcaption>'+title+'</figcaption></figure>'
s=s.replace('</script><h2>0.10.0','</script><h2>Operación Puente · 0.14.0</h2><section>'+pics+'</section><h2>0.10.0')
path=Path('Atlas-0.14.0.html')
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
  print(width,'64 fichas OK')
  if width==1400:
   p.evaluate("""()=>{document.querySelector('.active').classList.remove('active');document.querySelector('main').style.display='block';info.style.display='none';document.querySelector('body>p').style.display='none';document.querySelector('main').after(document.createElement('hr'))}""")
   p.screenshot(path='Mapa-0.14.0.png',clip=dict(x=0,y=0,width=1400,height=p.locator('hr').first.bounding_box()['y']+12))
  p.close()
