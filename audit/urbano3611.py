from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':860,'height':692},reduced_motion='reduce')
 errors=[]
 p.set_default_timeout(120000)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path('Misericordia.html').resolve().as_uri())
 def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
 def abrir():
  click('hud-presidente');click('personal11')
 def info():
  print(p.evaluate('''()=>[__viveiro().min,document.querySelector("#paseo32").dataset.nodo,document.querySelector("#vida11").innerText.slice(0,320),__ciudad35().personal.historial]'''),flush=True)
 def foto(nombre):p.screenshot(path='../urban-'+nombre+'.jpg',quality=90)
 def ir(lugar):
  print("Destino",lugar,flush=True)
  p.locator('#vida11 details').first.evaluate('e=>e.open=true')
  click('vida-ruta-'+lugar)
  p.wait_for_function('()=>!!document.querySelector("[data-id=vida-ocultar]")')
  click('vida-ocultar')
  if lugar=='mercado':click('velocidad32');click('velocidad32')
  p.wait_for_function('()=>!__ciudad35().personal.destino',timeout=155000)
  abrir();info();foto(lugar)
 def tarea(id):
  click('vida-'+id)
  p.wait_for_function('()=>!__ciudad35().personal.tarea')
  info()
 try:
  click('new');click('skip');abrir();info()
  ir('mercado')
  tarea('compra')
  assert p.evaluate('__ciudad35().personal.bolsa')==4
  ir('jardin')
  tarea('deporte')
  assert p.evaluate('__ciudad35().personal.habilidades.Atletismo')>=10
  print('Mercado y jardines verificados',flush=True)
  assert not errors,errors
 finally:
  info();print('Errores de la página',errors);b.close()
