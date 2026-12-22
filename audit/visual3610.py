from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,time
name=sys.argv[1]
src=Path('../antes.html' if name=='antes' else 'Misericordia.html').read_text()
file=Path('../'+name+'-test.html')
file.write_text(src.replace('aparcamiento",44,475,62,1.3,.96','aparcamiento",87.7,466.4,111.52,-2.347,.575'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--disable-gpu-sandbox','--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1024,'height':464},reduced_motion='reduce')
 p.on('pageerror',lambda e: print(e))
 p.on('console',lambda m:print(m.text[:1800]) if m.type=='error' else None)
 p.goto(file.resolve().as_uri())
 def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
 click('new');click('skip');p.wait_for_timeout(1500)
 p.add_style_tag(content='body *:not(:has(canvas)):not(canvas){visibility:hidden!important} canvas{visibility:visible!important} #mini34,[data-id=mini34]{display:none!important}')
 def view(label,id):
  click('layers')
  p.locator('#town').select_option(label=label,force=True)
  p.evaluate("document.querySelectorAll('canvas').forEach(c=>{if(c.width<500)c.style.display='none'})")
  snap(id)
 def snap(id):
  print(id,p.evaluate("async()=>{let a=[];for(let i=0;i<6;i++)a.push(await new Promise(requestAnimationFrame));return a.slice(2).map((v,i)=>Math.round(v-a[i+1]))}"))
  p.screenshot(path='../'+name+id+'.jpg',quality=92)
 view('Estación · aparcamiento','costa')
 view('Xardíns de Noriega Varela','jardin')
 view('Ría · Landro','ria')
 view('Ponte · paso inferior','puente')
 if name!='antes':
  view('Praza Maior','plaza')
  click('layers');click('night')
  def esperar():
   p.evaluate('async()=>{for(let i=0;i<13;i++)await new Promise(requestAnimationFrame)}')
  esperar();snap('plazanoche')
  view('Capela da Misericordia','capilla')
  view('Xardíns de Noriega Varela','noche')
  view('Ponte · paso inferior','puentenoche')
  click('layers');click('rain31');esperar();snap('lluvia')
  click('layers');click('rain31');click('layers');click('night')
  for modo in ['alta','baja']:
   click('layers')
   p.locator('[data-id=marea3610]').select_option(modo,force=True)
   p.locator('#town').select_option(label='Ría · Landro',force=True)
   esperar();esperar();snap(modo)
