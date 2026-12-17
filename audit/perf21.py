from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 for name in ['Misericordia-0.20.0.html','Astra-Viveiro-0210.html']:
  p=b.new_page(viewport={'width':1060,'height':680},reduced_motion='reduce')
  errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{window.clickid=k=>document.querySelector('[data-id="'+k+'"]').click();clickid('new');clickid('skip')})""")
  p.goto(Path(name).resolve().as_uri())
  p.wait_for_selector('canvas',state='attached')
  print(name,p.evaluate("document.querySelectorAll('canvas').length"),errors,flush=True)
  assert not errors
  p.close()
