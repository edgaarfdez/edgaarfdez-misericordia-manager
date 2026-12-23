from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1152,'height':768},reduced_motion='reduce')
 errors=[]
 p.set_default_timeout(300000)
 p.on('pageerror',lambda e: (print('ERROR',e,flush=True),errors.append(str(e))))
 p.goto(Path(sys.argv[1]).resolve().as_uri()+'#perfil37',timeout=300000)
 def click(k):p.evaluate('(k)=>document.querySelector("[data-id="+k+"]").click()',k)
 def foto(k):
  p.screenshot(path='audit/'+k+'.jpg',quality=84)
  print(k,p.evaluate('window.perfil37?.()'))
 foto('menu37')
 click('new');click('skip');click('centro')
 foto('centro37')
 for k in ['registro','alta37','pedidos','encargo-flowers','citas','conv37','plan','plan37','asamblea','votar37','cuentas','avisos','leer37']:
  click('tab-'+k if not k.endswith('37') and k!='encargo-flowers' else k)
  if k in ['registro','citas','cuentas']:foto(k+'37')
 click('next')
 print(p.evaluate('''()=>{let s=JSON.parse(localStorage.getItem('mm.v02.career'));return [s.members,s.week,s.hermandad.citas.map(a=>[a.tipo,a.fin]),s.inventory.length]}'''))
 click('tab-centro')
 p.set_viewport_size({'width':390,'height':844})
 foto('movil37')
 print('errores',errors)
 assert not errors
