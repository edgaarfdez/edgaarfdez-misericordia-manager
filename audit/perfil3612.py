from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,sys,base64
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1050,'height':770},reduced_motion='reduce')
 errors=[]
 p.set_default_timeout(120000)
 p.on('pageerror',lambda e: (print('ERROR',e,flush=True),errors.append(str(e))))
 p.add_init_script("window.tareas=[];new PerformanceObserver(l=>tareas.push(...l.getEntries().map(e=>[Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask'})")
 p.goto(Path(sys.argv[1]).resolve().as_uri())
 def click(k):p.locator("[data-id="+k+"]").first.evaluate("b=>b.click()")
 click('new');click('skip')
 p.evaluate('document.querySelector("#pin").click()')
 print(p.evaluate('Array.from(document.querySelectorAll("[data-id]"),e=>e.dataset.id).slice(-16)'))
 p.wait_for_timeout(6000)
 print(p.evaluate('tareas'))
 for i in range(4):
  d=p.evaluate("""async()=>{let t=performance.now(),a=[];document.querySelector('[data-id="roof-capilla"]').click();for(let j=0;j<10;j++){await new Promise(requestAnimationFrame);let n=performance.now();a.push(Math.round(n-t));t=n}return [a,document.documentElement.dataset.patrimonio,document.querySelector('canvas[data-interior]')?.dataset.interior]}""")
  print(d)
  if i<2:p.screenshot(path='audit/'+sys.argv[2]+str(i)+'.jpg')
 print(p.evaluate('[tareas, performance.getEntriesByType("measure").map(x=>[x.name,x.duration])]'),errors)
