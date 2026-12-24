from pathlib import Path
import os,json,time
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':960,'height':660},reduced_motion='reduce')
 errors=[]
 p.set_default_timeout(300000)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto(Path('Misericordia.html').resolve().as_uri()+'#debug38')
 p.evaluate("""()=>{for(const k of ['new','skip'])document.querySelector('[data-id='+k+']').click()}""")
 p.wait_for_function('window.viveiro38!==undefined')
 anterior=time.monotonic()
 for i in range(6):
  p.wait_for_timeout(20000)
  d=p.evaluate("""()=>{const v=window.viveiro38,d=v.datos()
  v.seguir(1)
  return {heap:performance.memory?.usedJSHeapSize,patrimonio:document.documentElement.dataset.patrimonio,sim:d.simMs,pasos:d.pasos,n:d.vecinos.total,fuera:d.vecinos.activos,coches:d.vehiculos.length,plazas:v.plazas().length,bloqueados:d.vecinos.bloqueados,frames:v.frames.length}}""")
  print(json.dumps(dict(t=time.monotonic()-anterior,errores=errors,**d)),flush=True)
  assert d['n']>0 and d['plazas']==76 and not errors
 assert d['pasos']>0
 b.close()
