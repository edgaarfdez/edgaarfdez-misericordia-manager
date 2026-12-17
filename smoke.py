def click(id):
 page.locator('[data-id="'+id+'"]').first.click(timeout=180000)
def shot(name):
 page.wait_for_timeout(950);page.screenshot(path=name+'.png',timeout=180000)
print(page.locator('body').inner_text()[:400])
click('new');click('skip')
shot('Exterior')
# 0.24.0: sin primera persona; el interior se ve quitando el tejado de la capilla.
assert page.locator('[data-id="inside"]').count()==0
page.locator('#pin').click();click('roof-capilla');click('close')
shot('Interior')
click('people');page.locator('aside input').fill("21.50");click('fee');click('campaign')
click('shop');click('buy-robe');click('assets');click('maintain-trono-ecce');click('agenda');click('prepare-tres-gracias')
for _ in range(4):click('next')
print(page.locator('header').inner_text())
page.set_viewport_size({'width':844,'height':390})
shot('Movil')
click('home');click('prefs');page.locator('select').first.select_option('gl')
click('close');click('continue')
print(page.locator('nav').inner_text())
assert 'Irmandade' in page.locator('nav').inner_text()
print('OK')
def snapshot():
 return page.evaluate("JSON.parse(localStorage.getItem('mm.v02.career'))")
s=snapshot()
assert s['week']==5 and s['members']==602 and s['fee']==2150
assert sum(m['amount'] for m in s['ledger'])==1699800
assert len(s['inventory'])==4 and s['inventory'][0]['condition']==100
assert s['prepared']==['tres-gracias']
ctx=page.context;page.close();page=ctx.new_page()
page.set_default_timeout(90000)
page.on('pageerror',lambda e:errors.append(str(e)))
page.emulate_media(reduced_motion='reduce')
page.goto(Path('Misericordia.html').resolve().as_uri())
click('continue')
assert snapshot()==s
print('Reapertura OK')
page.set_viewport_size({'width':844,'height':390})
for w,hgt in [(844,390),(667,375),(390,844),(1280,720)]:
 page.set_viewport_size({'width':w,'height':hgt})
 for q in ['header','nav']:
  rect=page.locator(q).bounding_box()
  assert rect['x']>=0 and rect['x']+rect['width']<=w+1,(w,q,rect)
  assert page.locator(q).evaluate('n=>n.scrollWidth<=n.clientWidth+1'),(w,q)
 print('HUD',w,hgt,'OK')
click('home');click('new');click('cancel')
assert snapshot()==s
print('Cancelación OK')
page.set_viewport_size({'width':844,'height':390})
shot('MenuMovil')
click('continue')
# 0.24.0: controles con el tejado de la capilla quitado (sin primera persona).
page.locator('#pin').click()
assert page.locator('aside').is_visible()
click('roof-capilla')
assert page.locator('[data-id="roof-capilla"]').inner_text().strip() in ('Mostrar tejado','Amosar tellado')
click('close')
page.mouse.wheel(0,-120)
page.keyboard.press('q')
page.wait_for_timeout(500)
click('focus')
page.locator('#pin').click()
click('roof-capilla')
assert page.locator('[data-id="roof-capilla"]').inner_text().strip() in ('Quitar tejado','Quitar tellado')
assert page.locator('[data-id="inside"]').count()==0
click('close')
print('Controles OK')
click('home');click('saves')
import json
with page.expect_download() as download:
 click('export')
assert json.loads(download.value.path().read_text())==s
print('Exportación JSON OK')
click('close');click('continue')
if Path('benchmark.py').exists(): exec(Path('benchmark.py').read_text())
else: print('benchmark.py ausente, medición independiente en audit/capilla.py')
other=b.new_context(viewport={'width':844,'height':390})
testpage=other.new_page()
testpage.set_default_timeout(180000)
testpage.set_default_timeout(120000)
testpage.on('pageerror',lambda e: errors.append(str(e)))
testpage.emulate_media(reduced_motion='reduce')
testpage.goto(Path('Misericordia.html').resolve().as_uri(),wait_until="domcontentloaded")
testpage.locator('[data-id="saves"]').first.click()
testpage.locator('input[type=file]').set_input_files(download.value.path())
testpage.wait_for_function("!!localStorage.getItem('mm.v02.career')",timeout=60000)
assert testpage.evaluate("JSON.parse(localStorage.getItem('mm.v02.career'))")==s
print('Recuperación en contexto limpio OK')
