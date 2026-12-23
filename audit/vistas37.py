from pathlib import Path
from playwright.sync_api import sync_playwright
import os,sys,time,json,base64
# Fotogramas controlados para comparar encuadres. No usar para medir FPS.
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 for arg in sys.argv[1:]:
  etiqueta='previa' if 'Antes' in arg else 'alpha'
  p=b.new_page(viewport={'width':880,'height':560},reduced_motion='reduce')
  p.set_default_timeout(300000)
  p.on('pageerror',lambda e: print('ERROR',e))
  p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({reduce:true,q:'low',sombras35:0,resolucion35:.8}));window.cola=[];window.requestAnimationFrame=f=>cola.push(f);window.pintar=()=>cola.splice(0).forEach(f=>f(performance.now()));window.pulsar=k=>document.querySelector('[data-id="'+k+'"]').click()""")
  p.goto(Path(arg).resolve().as_uri()+'#perfil37',timeout=300000)
  print("Carga",arg)
  def foto(k):
   p.evaluate('pintar()')
   p.screenshot(path='audit/'+etiqueta+'-'+k+'.jpg',quality=84)
   print(etiqueta,k,p.evaluate('window.perfil37?.()'))
  foto('menu')
  p.evaluate("pulsar('new');pulsar('skip')")
  for k,key in [('capilla',0),('puente',1),('carlos',2),('plaza',3),('calle',16),('jardines','Xardíns'),('ria','Ría ·'),('muelle','estacion36'),('estacion','linea3612'),('altar','altar35')]:
   p.evaluate("""v=>{pulsar('layers');let s=document.querySelector('#town');if(typeof v==='number')s.value=v;else if(v.endsWith('35')||v.endsWith('36')||v.endsWith('3612')){pulsar(v);return}else s.value=Array.from(s.options).find(o=>o.text.startsWith(v)).value;s.onchange()}""",key)
   foto(k)
  p.evaluate("pulsar('layers');let h=document.querySelector('[data-id=hora35]');h.value='0';h.onchange();if(document.querySelector('aside:not([hidden])'))pulsar('close')")
  foto('noche')
  p.evaluate("pulsar('ciudad34');let c=document.querySelector('[data-id=clima34]');c.value='6';c.onchange();pulsar('close')")
  foto('lluvia')
  if etiqueta=='alpha':
   p.evaluate("""for(const k of ['centro','tab-registro','alta37','tab-pedidos','encargo-flowers','tab-citas','conv37','next','close'])pulsar(k)""")
   r=p.evaluate("""()=>{let s=JSON.parse(localStorage.getItem('mm.v02.career'));return [s.members,s.week,s.hermandad.citas.every(a=>a.fin),s.inventory.length]}""")
   print(r);assert r==[601,2,True,4]
  p.close()
