from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'])
 ctx=b.new_context(viewport={'width':1200,'height':750});page=ctx.new_page()
 page.set_default_timeout(90000)
 errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
 page.on('console',lambda m:print(m.text[:240]) if m.type in ['error','warning'] else None)
 page.set_default_timeout(180000)
 page.emulate_media(reduced_motion='reduce');page.goto(Path('Misericordia.html').resolve().as_uri())
 page.wait_for_timeout(1450)
 page.screenshot(path='Menu.png')
 if len(sys.argv)>1:exec(open(sys.argv[1]).read())
 assert not errors,errors
