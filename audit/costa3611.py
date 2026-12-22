from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,time,os
name=sys.argv[1]
src=Path(sys.argv[2] if len(sys.argv)>2 else 'Misericordia.html').read_text()
key='aparcamiento",44,475,62,1.3,.96'
assert src.count(key)==1
file=Path('vista-'+name+'.html')
file.write_text(src.replace(key,'aparcamiento",87.7,466.4,111.52,-2.347,.575'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':2048,'height':926},reduced_motion='reduce')
 p.set_default_timeout(120000)
 p.on('pageerror',lambda e: print(e,flush=True))
 p.goto(file.resolve().as_uri())
 def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
 click('new');click('skip')
 p.wait_for_timeout(1200)
 click('layers')
 print(p.locator('#town').inner_text()[-210:],flush=True)
 p.locator('#town').select_option(label='Estación · aparcamiento')
 if name=="noche":
  click('layers');click('night')
  click('layers');p.locator('#town').select_option(label='Ponte · paso inferior')
 for mode in ["-costa","-baja","-alta"]:
  if mode!="-costa":
   click("layers")
   p.locator("[data-id=marea3610]").select_option(mode[1:],force=True)
   p.locator("#town").select_option(label="Estación · aparcamiento",force=True)
   p.evaluate("async()=>{for(let i=0;i<18;i++)await new Promise(requestAnimationFrame)}")
  p.add_style_tag(content='body *:not(:has(canvas)):not(canvas){visibility:hidden!important} canvas{visibility:visible!important} #mini34,[data-id=mini34]{display:none!important}')
  p.evaluate("document.querySelectorAll('canvas').forEach(c=>{if(c.width<500)c.style.display='none'})")
  p.evaluate('async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)}')
  print("fotogramas ms",p.evaluate("async()=>{let a=[];for(let i=0;i<5;i++)a.push(await new Promise(requestAnimationFrame));return a.slice(1).map((v,i)=>v-a[i])}"))
  p.screenshot(path=name+mode+'.jpg',quality=94)
  print(mode,p.evaluate('__ciudad35().camara'),flush=True)
 b.close()
file.unlink()
