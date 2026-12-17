from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,reduced_motion='no-preference')
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.set_default_timeout(90000)
 p.goto(Path('Misericordia-0.17.0.html').resolve().as_uri())
 for k in ['new','skip','layers']:
  p.locator('[data-id='+k+']').first.tap();p.wait_for_timeout(1200)
 p.locator('#town').select_option('1')
 p.wait_for_timeout(2400)
 c=p.context.new_cdp_session(p)
 def finger(t,x,y):
  c.send('Input.dispatchTouchEvent',dict(type=t,touchPoints=[] if t=='touchEnd' else [dict(x=x,y=y)]))
 finger('touchStart',180,410);finger('touchMove',235,450);finger('touchEnd',0,0)
 p.wait_for_timeout(2100);p.locator('[data-id="layers"]').first.tap()
 p.locator('#town').select_option('2')
 p.wait_for_timeout(2200)
 p.locator('[data-id="layers"]').first.tap();p.locator('#town').select_option('0')
 assert not errors,errors
 print('Chromium táctil emulado, 390 × 844. Inicio, puente, gesto, Carlos V y regreso a capilla sin errores JS.')
