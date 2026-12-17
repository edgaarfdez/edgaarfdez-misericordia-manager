from pathlib import Path
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 errors=[]
 page=b.new_context(viewport=dict(width=1280,height=780),reduced_motion='reduce').new_page()
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(Path('Misericordia.html').resolve().as_uri())
 exec(Path('smoke.py').read_text())
 assert not errors,errors
