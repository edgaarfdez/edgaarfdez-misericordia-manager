# Harness de captura. Calcula la transición en pasos de 90 ms sin dibujar fotogramas intermedios.
from pathlib import Path
import subprocess,os,base64
from playwright.sync_api import sync_playwright
original=Path('world.js').read_text()
html=Path('Misericordia.html').read_bytes()
try:
 Path('world.js').write_text(original.replace('    canvas,','    canvas, preserveDrawingBuffer:true,',1).replace('    let dt = Math.min(0.09, (t - last) / 1000);','    let dt = .09;').replace('      espejo(renderer,scene,camera,','      if(window.captura){espejo(renderer,scene,camera,').replace('      renderer.render(scene,camera)','      renderer.render(scene,camera);window.foto=canvas.toDataURL("image/jpeg",.94);window.captura=false}'))
 subprocess.run(['node','build.mjs'],check=True)
 Path('../fotos.html').write_bytes(Path('Misericordia.html').read_bytes())
finally:
 Path('world.js').write_text(original);Path('Misericordia.html').write_bytes(html)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1024,'height':464},reduced_motion='reduce')
 p.set_default_timeout(120000)
 p.on('pageerror',lambda e: print(e))
 p.on('console',lambda m:print(m.text[:1200]) if m.type=='error' else None)
 p.goto(Path('../fotos.html').resolve().as_uri())
 def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
 click('new');click('skip')
 def view(label,id,modo=None,hora=None):
  click('layers')
  for key,val in [('marea3610',modo),('hora35',hora)]:
   if val:p.locator('[data-id='+key+']').select_option(val,force=True)
  p.locator('#town').select_option(label=label,force=True)
  p.evaluate("async()=>{for(let i=0;i<42;i++)await new Promise(requestAnimationFrame);window.foto=null;window.captura=true}")
  p.wait_for_function('!!window.foto')
  data=p.evaluate('window.foto')
  Path('../despues'+id+'.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
  print(id,p.evaluate('__ciudad35().camara'))
 for label,id in [('Praza Maior','plaza'),('Xardíns de Noriega Varela','jardin'),('Ponte · paso inferior','puente'),('Ría · Landro','ria'),('Estación · aparcamiento','estacion')]:
  view(label,id)
 for modo in ['alta','baja']:view('Ría · Landro',modo,modo)
 view('Xardíns de Noriega Varela','tarde','media','18')
 view('Praza Maior','plazanoche',None,'22')
 view('Capela da Misericordia','capilla')
 view('Xardíns de Noriega Varela','noche')
 view('Ponte · paso inferior','puentenoche')
 click('layers');click('rain31')
 view('Ponte · paso inferior','lluvia')
