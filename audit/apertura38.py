# Dos aperturas en procesos nuevos consecutivos. Sin simulación de reloj ni de GPU.
import os,sys,time,json
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 for indice,path in enumerate(sys.argv[1:]):
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
  p=b.new_page(viewport={'width':1050,'height':770},reduced_motion='reduce')
  p.set_default_timeout(300000)
  p.on('pageerror',lambda e: print('ERROR',e))
  t=time.monotonic()
  p.goto(Path(path).resolve().as_uri()+'#perfil37')
  carga=time.monotonic()-t
  p.evaluate("""()=>{for(const k of ['new','skip'])document.querySelector('[data-id='+k+']').click();document.querySelector('#pin').click()}""")
  p.wait_for_timeout(6000)
  d=p.evaluate("""async()=>{const t=performance.now();document.querySelector('[data-id="roof-capilla"]').click();const a=performance.now();await new Promise(requestAnimationFrame);const f=performance.now();await new Promise(requestAnimationFrame);return {click:a-t,primero:f-t,segundo:performance.now()-t,glb:document.documentElement.dataset.patrimonio,interior:document.querySelector('canvas[data-interior]')?.dataset.interior}}""")
  print(json.dumps(dict(html=path,navegacion_s=carga,chromium=b.version,**d)),flush=True)
  p.wait_for_function("document.documentElement.dataset.patrimonio==='completo'")
  print(p.evaluate("""async()=>{
    const tiempos=[],estados=[],inicio=performance.now(),aperturas=[]
    let anterior=performance.now()
    for(const objetivo of ['base','modulo','base','modulo']){
      const a=performance.now()
      document.querySelector('[data-id="roof-capilla"]').click()
      for(let i=0;i<60;i++){
        await new Promise(requestAnimationFrame)
        const ahora=performance.now()
        tiempos.push(ahora-anterior);anterior=ahora
        const estado=document.querySelector('canvas[data-interior]')?.dataset.interior
        if(estado===objetivo){estados.push(estado);aperturas.push(ahora-a);break}
        if(i===59)throw Error('Transición sin completar '+objetivo)
      }
    }
    return JSON.stringify({tiempos,estados,aperturas,heap:performance.memory?.usedJSHeapSize,patrimonio:document.documentElement.dataset.patrimonio,marcas:performance.getEntriesByType('measure').filter(x=>/capilla|GLTF|Binario/.test(x.name)).map(m=>[m.name,m.startTime,m.duration]),total:performance.now()-inicio})
  }"""),flush=True)
  b.close()
