from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 errors=[]
 for w,h in [(1280,780),(390,844)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'Misericordia.html').resolve().as_uri())
  p.evaluate("""()=>{window.clickid=k=>document.querySelector('[data-id="'+k+'"]').click();clickid('new')}""")
  # Desde 0.39 el menú responde antes de que exista la introducción.
  p.wait_for_function("document.querySelector('[data-id=skip]') || document.documentElement.dataset.mundo==='error'",polling=200,timeout=600000)
  assert p.evaluate("document.documentElement.dataset.mundo")== 'listo'
  p.evaluate("clickid('skip')")
  for i in [16,17,18,19,20,21,22,23,24,12,13,14,0]:
   p.evaluate("""i=>{clickid('layers');let n=document.querySelector('#town');n.value=i;if(n.value!=i)throw Error('Missing');n.onchange()}""",i)
   p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
   if (w,i) in [(390,13),(1280,12)]:p.screenshot(timeout=180000,path=f'/tmp/ui{w}.jpg')
  print(w,'OK',errors,flush=True)
  p.close()
 assert not errors,errors
