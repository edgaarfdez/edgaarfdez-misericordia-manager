from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 errors=[]
 for w,h in [(1280,780),(390,844)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path('Misericordia.html').resolve().as_uri())
  p.evaluate("""()=>{window.clickid=k=>document.querySelector('[data-id="'+k+'"]').click();clickid('new');clickid('skip')}""")
  for i in [16,17,18,0]:
   import time
   start=time.monotonic()
   p.evaluate("""i=>{clickid('layers');let n=document.querySelector('#town');n.value=i;if(n.value!=i)throw Error('Missing');n.onchange()}""",i)
   p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
   p.screenshot()
   print(w,i,round(time.monotonic()-start,3),flush=True)
   if (w,i) in [(390,13),(1280,12)]:p.screenshot(path=f'/tmp/ui{w}.jpg')
  print(w,'OK',errors,flush=True)
  p.close()
 assert not errors,errors
