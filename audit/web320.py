"""Compara dos HTML autónomos en el mismo Chrome, con partidas aisladas."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, statistics, time, base64
out=Path('revision320')
out.mkdir(exist_ok=True)
errors=[]
def ejercicio(b,version,movil=False):
    base=version=='0310'
    name=version+('-movil' if movil else '')
    url=Path(('base310/' if base else '')+'Misericordia.html').resolve().as_uri()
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
    global previo
    click('new');click('skip');pausa()
    guardado=p.evaluate("localStorage.getItem('mm.v02.career')")
    assert guardado
    if base:previo=guardado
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
    if movil:
        ver(1,'puente')
        ver(4,'santa')
        click('layers');click('roof-list-santa-maria');p.wait_for_timeout(1600)
        snap('santa-interior')
        click('layers');click('paseo32')
        p.locator('[data-id="seguir32"]').tap()
        assert p.locator('#paseo32').evaluate('el=>el.getBoundingClientRect().right<=innerWidth')
        snap('peaton')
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
    session=p.context.new_cdp_session(p)
    session.send('HeapProfiler.collectGarbage')
    met['retenidoMiB']=round(session.send('Runtime.getHeapUsage')['usedSize']/1048576,1)
    session.detach()
    print('METRICAS',name,met,flush=True)
    for i in range(5):
        bloque=rows[11*i:11*i+11]
        print('PERFIL',name,i,{k:round(statistics.mean(q[k] for q in bloque),3) for k in ('calls','triangles','dtMs')})
    print('MUESTRAS',name,','.join(str(round(q['dtMs'],3)) for q in rows))
    click('layers');click('diagnosis')

    for i,k in [(9,'general'),(0,'capilla'),(1,'puente'),(2,'puerta'),(3,'plaza'),(4,'santa-maria'),(5,'san-francisco'),(7,'valado'),(33,'ameixoa'),(35,'lodeiro'),(36,'noriega'),(37,'granate'),(38,'oeste'),(39,'tunel'),(40,'sur')]:ver(i,k)
    if base:
        ver(1,'dia');click('layers');click('night');snap('noche')
        p.close()
        return
    p.evaluate("s=>localStorage.setItem('mm.v02.career',s)",previo)
    p.reload()
    click('continue');pausa()
    guardado=p.evaluate("localStorage.getItem('mm.v02.career')")
    assert guardado==previo
    click('layers');click('paseo32')
    bar=p.locator('#paseo32')
    def destino(i):p.locator('[data-id="destino32"]').select_option(str(i))
    def estado(k):p.wait_for_function('k=>document.querySelector("#paseo32")?.dataset.estado===k',arg=k,timeout=155000)
    estado('listo');snap('origen')
    destino(11);estado('bloqueado')
    destino(3);estado('andando');click('cancelar32');estado('parado')
    click('seguir32');click('seguir32')
    click('velocidad32');click('velocidad32')
    destino(6);estado('andando');destino(7)
    p.wait_for_function('()=>document.querySelector("#paseo32").dataset.nodo.startsWith("tablero:")',timeout=150000)
    snap('cruce')
    estado('fin');snap('llegada')
    assert bar.get_attribute('data-nodo')=='calle:-51000:575000'
    print('MOVILIDAD',bar.get_attribute('data-nodo'),flush=True)
    p.mouse.click(640,450)
    pausa()
    print('SELECCION EN MAPA',bar.get_attribute('data-estado'),flush=True)
    assert bar.get_attribute('data-estado') in ('andando','fin')
    click('salir32')
    assert p.evaluate("localStorage.getItem('mm.v02.career')")==guardado
    print('RECUPERACION 0310 y gestion inalterada',flush=True)
    if not base:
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
    print('CHROME',b.version,flush=True)
    for v in ['0310','0320']:ejercicio(b,v)
    ejercicio(b,'0320',True)
    b.close()
assert not errors,errors
