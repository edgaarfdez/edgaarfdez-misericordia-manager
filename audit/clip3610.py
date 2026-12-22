# Harness de captura. Calcula la transición en pasos de 90 ms sin dibujar fotogramas intermedios.
from pathlib import Path
import subprocess,os,base64
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1024,'height':464},reduced_motion='reduce')
 p.set_default_timeout(120000)
 p.on('pageerror',lambda e: print(e))
 p.on('console',lambda m:print(m.text[:1200]) if m.type=='error' else None)
 p.goto(Path('../fotos.html').resolve().as_uri())
 def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
 click('new');click('skip')
 # Requiere ../fotos.html generado por estados3610.py.
 Path('../clip').mkdir(exist_ok=True)
 for k in range(16):
  if k in [0,1]:
   click("layers")
   p.locator("[data-id=marea3610]").select_option('alta' if k==0 else 'baja',force=True)
   p.locator("#town").select_option(label="Ría · Landro",force=True)
  p.evaluate("async n=>{for(let i=0;i<n;i++)await new Promise(requestAnimationFrame);window.foto=null;window.captura=true}",40 if k==0 else 2)
  p.wait_for_function('!!window.foto')
  data=p.evaluate('window.foto')
  Path('../clip/%03d.jpg'%k).write_bytes(base64.b64decode(data.split(',')[1]))
  print(k)
