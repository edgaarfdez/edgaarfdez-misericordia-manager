from pathlib import Path
from playwright.sync_api import sync_playwright
import statistics,json,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--enable-unsafe-swiftshader'])
 for name in ['../antes.html','Misericordia.html']:
  p=b.new_page(viewport={'width':704,'height':360},reduced_motion='reduce')
  p.set_default_timeout(120000)
  p.on('pageerror',lambda e: print(e))
  p.goto(Path(name).resolve().as_uri())
  def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
  click('new');click('skip');click('layers')
  p.locator('#town').select_option(label='Xardíns de Noriega Varela',force=True)
  stats=p.evaluate("""async()=>{
    const canvas=Array.from(document.querySelectorAll('canvas')).find(c=>c.width>500&&c.getContext('webgl2'))
    const gl=canvas.getContext('webgl2'),pixel=new Uint8Array(4),a=[]
    const ext=gl.getExtension('WEBGL_debug_renderer_info')
    let previo
    for(let i=0;i<16;i++){
      const t=performance.now()
      window.dispatchEvent(new Event('resize'))
      await new Promise(requestAnimationFrame)
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
      if(i>=4)a.push(Math.round(performance.now()-t))
      if(i===3)previo=__ciudad35()
    }
    const fin=__ciudad35()
    return {a,camara:fin.camara,pasos:fin.pasos-previo.pasos,ms:fin.simMs-previo.simMs,render:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL2'}
  }""")
  a=stats['a']
  stats.update(version=name,media=statistics.mean(a),mediana=statistics.median(a),redibujos=1000/statistics.mean(a),msPorPaso=stats['ms']/max(1,stats['pasos']))
  print(json.dumps(stats),flush=True)
  p.close()
 b.close()
