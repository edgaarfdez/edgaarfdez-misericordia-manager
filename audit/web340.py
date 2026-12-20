"""Compara dos HTML autónomos en el mismo Chrome, con partidas aisladas."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, statistics, time, base64
out=Path('revision340')
out.mkdir(exist_ok=True)
errors=[]
def ejercicio(b,version,movil=False):
    base=version=='0330'
    name=version+('-movil' if movil else '')
    url=Path(('base330/' if base else '')+'Misericordia.html').resolve().as_uri()
    p=b.new_page(viewport=dict(width=390,height=844) if movil else dict(width=1280,height=800),
                 reduced_motion='reduce',is_mobile=movil,has_touch=movil,device_scale_factor=1)
    p.set_default_timeout(34000)
    def err(msg):
        errors.append(str(msg))
        print('ERROR',str(msg)[:550],flush=True)
    p.on('console',lambda msg:err(msg.text) if msg.type=='error' else None)
    p.on('pageerror',err)
    p.add_init_script("""{const orig=console.error; console.error=(...args)=>{orig(...args,String(new Error().stack).slice(0,470))}}""")
    start=time.monotonic()
    p.goto(url)
    def click(k):p.locator('[data-id="'+k+'"]').first.evaluate('b=>b.click()')
    def pausa():
        p.evaluate('async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)}')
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

    def carrera():return p.evaluate("JSON.parse(localStorage.getItem('mm.v02.career'))")
    def dato(k):return p.locator('[data-id="'+k+'"]').first
    def destino(i):dato('destino32').select_option(str(i))
    def estado(k):p.wait_for_function('k=>document.querySelector("#paseo32")?.dataset.estado===k',arg=k,timeout=85000)
    if movil:
        def tap(id):dato(id).tap(timeout=15000)
        snap('inicio')
        tap('hud-presidente');tap('caminar');tap('seguir32')
        assert p.locator('#paseo32').evaluate('el=>el.getBoundingClientRect().right<=innerWidth')
        snap('presidente');tap('salir32')
        tap('hud-junta');tap('tema-campana');tap('convocar33');tap('aprobar33');tap('firmar33')
        assert carrera()['members']==602
        snap('acta');click('close')
        click('home');click('prefs');p.locator('aside select').first.select_option('gl')
        click('close');click('continue');tap('hud-junta')
        assert 'Xunta' in p.locator('aside').inner_text() and 'xan' in p.locator('header').inner_text()
        snap('galego')
        p.close();return
    snap('inicio')
    ver(0,'capilla')
    ver(1,'puente')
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


    if base:p.close();return
    p.evaluate("s=>localStorage.setItem('mm.v02.career',s)",previo)
    p.reload();click('continue');pausa()

    assert carrera()['members']==600
    p.wait_for_function("__viveiro().visita?.lista.some(a=>a.sitio==='cap'&&a.estado==='entrada'&&a.alpha>.5)")
    click('pausa34')
    snap('entrada')
    info=lambda:p.evaluate('__viveiro()')
    v=info()['min'];pausa();assert info()['min']==v
    click('pausa34')
    click('hud-cofradias')
    assert p.locator('.entidad34').count()==7
    p.locator('.entidad34 summary').first.click()
    snap('entidades');click('seguir34')
    click('vel34');click('vel34')
    p.wait_for_function('__viveiro().evento?.etapa>=3')
    snap('salida')
    p.wait_for_function('__viveiro().evento?.corte')
    print("CORTE",info()['evento'])
    snap('procesion')
    p.wait_for_function('__viveiro().evento?.metros>=__viveiro().evento?.plaza+6')
    snap('plaza-cortejo')
    p.wait_for_function('__viveiro().evento?.etapa===7',timeout=90000)
    print("LLEGADA",info()['evento'])
    assert not info()['evento']['corte']
    click('vel34')
    click('ciudad34');click('viaje-puente');pausa()
    click('ciudad34');click('debug34')
    click('vel34')
    p.wait_for_function('__viveiro().autos.some(a=>a[1]===0&&a[2]>457&&a[2]<510&&a[3]>2)',timeout=65000)
    click('vel34');click('vel34')
    snap('carriles')
    serie=[]
    for i in range(10):
        serie.append(info()['autos'])
        if i in (0,5,9):snap('trafico'+str(i))
        p.wait_for_timeout(450)
    (out/'serie.json').write_text(json.dumps(serie))
    print("TRAFICO",len(serie),serie[0][:3],serie[-1][:3])
    assert any(a[2]!=b[2] for a in serie[0] for b in serie[-1] if a[0]==b[0])
    click('ciudad34');click('debug34')
    click('ciudad34');click('semaforo34');snap('semaforo')
    click('ciudad34');dato('clima34').select_option('5');click('close');p.wait_for_timeout(3100);snap('lluvia')
    click('layers');click('night');p.wait_for_timeout(3300);snap('noche')
    click('layers');click('night');click('ciudad34');click('viaje-cap')
    click('hud-presidente');click('caminar');click('correr34');destino(7)
    click('velocidad32');click('velocidad32')
    estado('fin');snap('plaza');click('salir32')
    click('hud-junta');click('tema-campana');click('convocar33');click('aprobar33');click('firmar33')
    assert carrera()['members']==602
    click('close');click('next');pausa()
    assert carrera()['week']==2
    click('pausa34');v=info()['min']
    p.reload();click('continue');pausa()
    assert info()['min']==v and carrera()['members']==602
    print('PERSISTENCIA OK',v,flush=True)
    p.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/google-chrome'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-precise-memory-info'])
    print('CHROME',b.version,flush=True)
    ejercicio(b,'0330')
    try:ejercicio(b,'0340')
    finally:
        for ctx in b.contexts:ctx.close()
        ejercicio(b,'0340',True)
    b.close()
assert not errors,errors
