"""Usar el HTML sin instrumentación. Buscar la primera oportunidad real de conversación."""
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':845,'height':685},reduced_motion='reduce')
 errors=[]
 p.set_default_timeout(120000)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path('Misericordia.html').resolve().as_uri())
 def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
 click('new');click('skip');click('hud-presidente');click('personal11')
 p.wait_for_function("""()=>{
  const b=document.querySelector('[data-id=vida-charla]')
  if(b){b.click();return !!__ciudad35().personal.tarea}
  return false
 }""")
 p.screenshot(path='../conversacion.jpg',quality=91)
 p.wait_for_function('()=>__ciudad35().personal.habilidades.Oratoria>0')
 click('pausa34')
 u=p.evaluate('__ciudad35().personal')
 print('Conversación',u['historial'],u['relaciones'],u['habilidades'])
 assert len(u['relaciones'])==1
 saved=p.evaluate('JSON.parse(localStorage.getItem("mm.v02.career"))')
 n=saved['ciudad']['vecinos']['gente'][int(next(iter(u['relaciones'])))-1]
 assert n['relaciones']['0']==next(iter(u['relaciones'].values()))
 p.reload();click('continue')
 p.wait_for_function('()=>!!window.__ciudad35')
 assert p.evaluate('__ciudad35().personal.relaciones')==u['relaciones']
 print('Relación recíproca guardada y recuperada',n['id'],n['nombre'])
 assert not errors,errors
 b.close()
