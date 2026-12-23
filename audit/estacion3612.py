from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,sys,base64
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':780,'height':460},reduced_motion='reduce')
 errors=[]
 p.set_default_timeout(120000)
 p.on('pageerror',lambda e: (print('ERROR',e,flush=True),errors.append(str(e))))
 p.add_init_script("window.tareas=[];new PerformanceObserver(l=>tareas.push(...l.getEntries().map(e=>[Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask'})")
 p.goto(Path(sys.argv[1]).resolve().as_uri())
 def click(k):p.locator("[data-id="+k+"]").first.evaluate("b=>b.click()")
 click('new');click('skip');click('layers');click('linea3612')
 p.wait_for_timeout(3500)
 p.screenshot(path='audit/terminal3612.jpg')
 print('Errores',errors)
 assert not errors
