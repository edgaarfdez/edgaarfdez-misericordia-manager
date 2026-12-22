from playwright.sync_api import sync_playwright
from pathlib import Path
import statistics,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 for name in ['../antes.html','Misericordia.html']:
  p=b.new_page(viewport={'width':704,'height':360},reduced_motion='reduce')
  p.set_default_timeout(120000)
  p.on('pageerror',lambda e: print(e))
  p.on('console',lambda m:print(m.text[:1200]) if m.type=='error' else None)
  p.goto(Path(name).resolve().as_uri())
  def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
  click('new');click('skip');click('layers')
  p.locator('#town').select_option(label='Xardíns de Noriega Varela',force=True)
  # Misma cámara, esperar un cambio de tamaño para solicitar el dibujo y sincronizar la GPU.
  a=p.evaluate("""async()=>{
    const canvas=Array.from(document.querySelectorAll('canvas')).find(c=>c.width>500&&c.getContext('webgl2'))
    const gl=canvas.getContext('webgl2'),pixel=new Uint8Array(4),a=[]
    for(let i=0;i<12;i++){
      const t=performance.now()
      window.dispatchEvent(new Event('resize'))
      await new Promise(requestAnimationFrame)
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      if(i>=4)a.push(Math.round(performance.now()-t))
    }
    return a
  }""")
  print(name,a,round(statistics.mean(a),1),round(1000/statistics.mean(a),2),p.evaluate('__ciudad35().camara'))
  p.close()
