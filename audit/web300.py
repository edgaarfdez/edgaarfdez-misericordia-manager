"""Prueba de la compilación del runner de integración con una partida aislada."""
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
out=Path('revision300')
out.mkdir(exist_ok=True)
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':1280,'height':800},reduced_motion='reduce')
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda e:errors.append(e.text) if e.type=='error' and '404' not in e.text else None)
 p.goto('http://127.0.0.1:%s/Misericordia.html'%server.server_port)
 def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
 def snap(name):
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
  p.screenshot(path=str(out/(name+'.jpg')),quality=91,timeout=90000)
  print(name,errors,flush=True)
 click('new');click('skip')
 assert p.evaluate("()=>[...document.querySelectorAll('canvas')].some(c=>!!c.getContext('webgl2'))")
 for i in range(1,7):
  click('layers')
  option=p.locator('#town option').filter(has_text='Revisión '+str(i)+' ·')
  p.locator('#town').select_option(option.get_attribute('value'))
  p.wait_for_timeout(2100)
  snap('anexo'+str(i))
 for i in [1,2,3,0]:
  click('layers')
  p.locator('#town').select_option(str(i))
  p.wait_for_timeout(1700)
  snap('vista'+str(i))
 click('layers')
 for i in range(4):
  click('roof-list-capilla')
  p.wait_for_timeout(1100)
  snap('tejado'+str(i))
 click('layers')
 click('night')
 p.wait_for_timeout(1700)
 snap('noche')
 print('FPS rAF 30 intervalos',p.evaluate('''async()=>{let t=[];for(let i=0;i<31;i++)t.push(await new Promise(requestAnimationFrame));return 30000/(t[30]-t[0])}'''),flush=True)
 b.close()
server.shutdown()
assert not errors,errors
