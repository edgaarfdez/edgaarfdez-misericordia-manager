from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 p=b.new_page(viewport={'width':1060,'height':680},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path('Misericordia-0.27.0.html').resolve().as_uri(),timeout=120000)
 for k in ['new','skip']:p.locator('[data-id="'+k+'"]').first.click(timeout=120000)
 p.wait_for_function("()=>Array.from(document.querySelectorAll('canvas')).some(c=>c.clientWidth>500 && c.getContext('webgl2'))",timeout=120000)
 assert not p.locator('[data-id="inside"]').count()
 assert not errors,errors
 print('HTML distribuido · nueva partida · WebGL2 visible · sin primera persona ni excepciones JS en arranque')
