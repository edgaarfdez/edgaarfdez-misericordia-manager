"""Una partida de la 0.36.10 reanuda en el mismo origen, sin alterar sus fuentes."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,os
with sync_playwright() as pw,tempfile.TemporaryDirectory() as work:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':770,'height':520},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.set_default_timeout(120000)
 def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
 def archivo(f):
  ruta=Path(work)/'Misericordia.html'
  ruta.write_bytes(Path(f).read_bytes())
  return ruta.resolve().as_uri()
 p.goto(archivo('../antes.html'))
 click('new');click('skip')
 click('pausa34')
 def firma():return p.evaluate('''()=>{const {presidente,ciudad:c}=JSON.parse(localStorage.getItem('mm.v02.career'));return [presidente.id,c.min,c.vecinos.gente.map(n=>[n.id,n.nombre,n.edad,n.a.punto]),c.trafico35.lista.map(a=>[a.id,a.s]),c.clima]}''')
 previa=firma()
 archivo('Misericordia.html')
 p.reload()
 click('continue')
 p.wait_for_function('()=>!!window.__ciudad35')
 p.evaluate('window.dispatchEvent(new Event("pagehide"))')
 nueva=firma()
 print('Mismo presidente, reloj, identidades y posiciones, vehículos y clima', [a==b for a,b in zip(previa,nueva)])
 print('Censo',len(previa[2]),len(nueva[2]))
 assert nueva==previa
 assert p.evaluate('!!__ciudad35().personal')
 assert not errors,errors
 b.close()
