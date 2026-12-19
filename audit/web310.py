"""Compara dos HTML autónomos en el mismo Chrome, con partidas aisladas."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, statistics, time, base64
out=Path('revision310')
out.mkdir(exist_ok=True)
errors=[]
def ejercicio(b,version,movil=False):
    base=version=='0300'
    name=version+('-movil' if movil else '')
    url=Path('Limpia.html' if version=='limpia' else ('base300/' if base else '')+'Misericordia.html').resolve().as_uri()
    p=b.new_page(viewport=dict(width=390,height=844) if movil else dict(width=1280,height=800),
                 reduced_motion='reduce',is_mobile=movil,has_touch=movil,device_scale_factor=1)
    p.set_default_timeout(100000)
    def err(msg):
        errors.append(str(msg))
        print('ERROR',str(msg)[:550],flush=True)
    p.on('console',lambda msg:err(msg.text) if msg.type=='error' else None)
    p.on('pageerror',err)
    start=time.monotonic()
    p.goto(url)
    def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
    def pausa():
        p.evaluate('async()=>{for(let i=0;i<5;i++)await new Promise(requestAnimationFrame)}')
    def snap(k):
        pausa()
        p.screenshot(path=str(out/(name+'-'+k+'.jpg')),quality=91)
        print(name,k,len(errors),'errores',flush=True)
    click('new');click('skip');pausa()
    gpu=p.evaluate("""()=>{for(const c of document.querySelectorAll('canvas')){
      const g=c.getContext('webgl2')
      if(g){const d=g.getExtension('WEBGL_debug_renderer_info')
       return [g.getParameter(g.VERSION),d&&g.getParameter(d.UNMASKED_RENDERER_WEBGL),!g.isContextLost()]}}
      return null}""")
    assert gpu and gpu[2]
    print('ARRANQUE',name,gpu,round(time.monotonic()-start,3),flush=True)
    def ver(i,k):
        click('layers')
        p.locator('#town').select_option(str(i))
        p.wait_for_timeout(650)
        snap(k)
    if version=='limpia':
        ver(1,'puente')
        p.close()
        return
    if movil:
        ver(1,'puente')
        ver(4,'santa')
        click('layers');click('roof-list-santa-maria');p.wait_for_timeout(1600)
        snap('santa-interior')
        p.close()
        return
    # El diagnóstico propio fuerza 60 dibujos, descarta el salto de cámara en cada destino.
    click('layers')
    with p.expect_download(timeout=190000) as down:click('bench')
    f=out/(name+'-frames.json')
    down.value.save_as(str(f))
    data=json.loads(f.read_text())
    rows=data['samples']
    assert len(rows)==55 and all(q['calls']>0 and q['triangles']>0 for q in rows)
    met={k:round(statistics.mean(q[k] for q in rows),2) for k in ('calls','triangles','geometries','textures','dtMs','level')}
    met['fps']=round(1000/data['mean'],2)
    met['p95ms']=round(sorted(q['dtMs'] for q in rows)[52],2)
    met['heapMiB']=round(p.evaluate('performance.memory.usedJSHeapSize')/1048576,1)
    print('METRICAS',name,met,flush=True)
    click('layers');click('diagnosis')
    for i,k in [(9,'general'),(1,'puente'),(2,'puerta'),(3,'plaza'),(27,'cruce')]:ver(i,k)
    if not base:
        for i,k in enumerate(['ameixoa','ria','lodeiro','noriega','granate','oeste','tunel','sur'],33):ver(i,k)
        for i,id in [(0,'capilla'),(4,'santa-maria'),(11,'claustros-sf')]:
            ver(i,id)
            click('layers')
            for n in range(2):
                click('roof-list-'+id)
                p.wait_for_timeout(1550)
                snap(id+str(n))
                assert ('Mostrar' if not n else 'Quitar') in p.locator('[data-id="roof-list-'+id+'"]').first.inner_text()
            click('layers')
        ver(1,'dia')
        for control,k in [('tide31','alta'),('tide31','baja'),('tide31','auto'),('rain31','lluvia'),('rain31','seco')]:
            click('layers');click(control);p.wait_for_timeout(650);snap(k)
        for a,c in [('alta','baja'),('lluvia','seco')]:
            assert (out/(name+'-'+a+'.jpg')).read_bytes()!=(out/(name+'-'+c+'.jpg')).read_bytes()
        click('layers');click('night');snap('noche')
        assert (out/(name+'-dia.jpg')).read_bytes()!=(out/(name+'-noche.jpg')).read_bytes()
    p.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/google-chrome'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-precise-memory-info'])
    for v in ['0300','0310']:ejercicio(b,v)
    ejercicio(b,'0310',True)
    if Path('Limpia.html').exists():ejercicio(b,'limpia')
    # Hoja de revisión pintada por el navegador. Originales completos en el artefacto.
    pagina=b.new_page()
    names=['0300-general','0310-general','0300-puente','0310-puente','0310-ameixoa','0310-granate',
           '0310-noriega','0310-tunel','0310-lluvia','0310-noche','0310-capilla0','0310-santa-maria0']
    for start in range(0,len(names),4):
        imgs=['data:image/jpeg;base64,'+base64.b64encode((out/(k+'.jpg')).read_bytes()).decode() for k in names[start:start+4]]
        url=pagina.evaluate("""async imgs=>{
          const c=document.createElement('canvas'),ctx=c.getContext('2d')
          c.width=800;c.height=500
          for(let [i,url] of imgs.entries()){
            const im=new Image();im.src=url;await im.decode()
            ctx.drawImage(im,(i%2)*400,Math.floor(i/2)*250,400,250)
          }
          return c.toDataURL('image/jpeg',.68).split(',')[1]}""",imgs)
        (out/('control'+str(start)+'.jpg')).write_bytes(base64.b64decode(url))
        for i in range(0,len(url),5000):print('VISTA',start,url[i:i+5000])
    b.close()
assert not errors,errors
