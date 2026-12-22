from playwright.sync_api import sync_playwright
from pathlib import Path
import statistics,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 for name in ['../antes.html','Misericordia.html']:
  p=b.new_page(viewport={'width':704,'height':360},reduced_motion='reduce')
  p.set_default_timeout(120000)
  p.on('pageerror',lambda e: print(e))
  p.on('console',lambda m:print(m.text[:1200]) if m.type=='error' else None)
  p.goto(Path(name).resolve().as_uri())
  def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
  click('new');click('skip');click('layers')
  p.locator('#town').select_option(label='Xardíns de Noriega Varela',force=True)
  def espera(n):
   return p.evaluate("""async n=>{let a=[];for(let i=0;i<n;i++)a.push(await new Promise(requestAnimationFrame));return a.slice(1).map((v,i)=>Math.round(v-a[i]))}""",n)
  espera(5)
  a=espera(18)
  print(name,a,round(1000/statistics.mean(a),2),p.evaluate('__ciudad35().camara'))
  if name=='Misericordia.html':
   p.add_style_tag(content='body *:not(:has(canvas)):not(canvas){visibility:hidden!important} canvas{visibility:visible!important} #mini34,[data-id=mini34]{display:none!important}')
   for modo in ['alta','baja']:
    click('layers')
    p.locator('[data-id=marea3610]').select_option(modo,force=True)
    p.locator('#town').select_option(label='Ría · Landro',force=True)
    espera(48)
    p.screenshot(path='../movil'+modo+'.jpg',quality=94)
    print(modo)
  p.close()
