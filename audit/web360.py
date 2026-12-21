"""Compara dos HTML autónomos en el mismo Chrome, con partidas aisladas."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, statistics, time, base64
out=Path('revision360')
out.mkdir(exist_ok=True)
errors=[]
def ejercicio(b,version,movil=False):
    base=version=='0350'
    name=version+('-movil' if movil else '')
    url=Path(('base350/' if base else '')+'Misericordia.html').resolve().as_uri()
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
        p.evaluate('async()=>{for(let i=0;i<2;i++)await new Promise(requestAnimationFrame)}')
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
    if not base:
        print('DENSIDAD',p.evaluate('[__ciudad35().vecinos.total,__ciudad35().vehiculos.length]'))
    ver(0,'capilla')
    ver(1,'puente')
    if not base:
        for i,k in [(16,'escalera'),(5,'templo'),(31,'valla'),(36,'jardines'),(40,'estacion'),(41,'abside'),(3,'plaza'),(1,'puente2')]:ver(i,k)
        ver(4,'santamaria')
        click('layers');click('roof-list-santa-maria');click('close');p.wait_for_timeout(900);snap('bancos')
        click('layers');click('roof-list-santa-maria');click('close')
        ver(5,'francisco')
        click('layers');click('roof-list-san-francisco');click('close');p.wait_for_timeout(800);snap('nave')
        click('layers');click('roof-list-san-francisco');click('close')
        ver(1,'finalpuente')
    # El diagnóstico propio fuerza 60 dibujos, descarta el salto de cámara en cada destino.
    click('layers')
    with p.expect_download(timeout=190000) as down:click('bench')
    f=out/(name+'-frames.json')
    down.value.save_as(str(f))
    data=json.loads(f.read_text())
    rows=data['samples']
    if not base:
        print('SIMULACION',p.evaluate('(()=>{let a=__ciudad35();return [a.simMs,a.pasos,a.vecinos.activos,a.vehiculos.length]})()'))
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
    info=lambda:p.evaluate('__viveiro()')
    def serie(tag,n):
        for i in range(n):
            key=tag+str(i)
            p.screenshot(path=str(out/(name+'-'+key+'.jpg')),quality=91)
            v=p.evaluate("""()=>{let a=__ciudad35(),b=__viveiro()
             return [b.min,a.seguido,b.visita.puertas,a.personas.slice(0,14).map(q=>[q.id,q.estado,q.p.x,q.p.z]),a.vehiculos.slice(0,8).map(q=>[q.id,q.estado,q.s])]}""")
            print('SERIE',key,json.dumps(v,ensure_ascii=False))
            p.wait_for_timeout(360)
    serie('acceso',5)
    click('ciudad34')
    dato('vecino35').select_option('0')
    snap('ficha')
    click('seguir35')
    serie('paseo',3)
    assert p.evaluate('__ciudad35().seguido')==1
    click('soltar35')
    for k in ['familia','deporte','charla','asiento','plaza','bici']:
        click('ciudad34')
        if dato('caso-'+k).count():
            click('caso-'+k);click('seguir35');pausa();serie(k,2);click('soltar35')
        else:click('close')
    click('layers')
    assert not dato('roof-list-claustros-sf').count()
    assert dato('roof-list-santa-maria').count()
    snap('capas')
    click('altar35')
    p.wait_for_function('document.documentElement.dataset.patrimonio==="completo"',timeout=60000)
    snap('retablo')
    for k in ['ecce','clemencia']:
        click('layers');click(k+'35');snap(k)
    ver(0,'interior')
    click('layers');click('night');snap('interior-noche')
    click('layers');click('night')
    click('layers');click('roof-list-capilla');click('close')
    click('ciudad34');click('viaje-puente');pausa()
    serie('trafico',4)
    click('ciudad34');dato('auto35').select_option('0');snap('vehiculo');click('seguir35');serie('coche',3)
    click('soltar35')
    for hour in [8,18,22,0,3,12]:
        click('layers');dato('hora35').select_option(str(hour));click('close');pausa();snap('hora'+str(hour))
    click('layers');dato('perfil35').select_option('custom');dato('densidad').select_option('300');click('close')
    p.wait_for_function('__ciudad35().vecinos.total===300')
    click('layers');dato('perfil35').select_option('auto');click('close')
    click('pausa34')
    v=info()['min'];pausa();assert info()['min']==v
    click('pausa34')
    click('hud-cofradias')
    assert p.locator('.entidad34').count()==7
    click('seguir34');click('vel34');click('vel34')
    p.wait_for_function('__viveiro().evento?.corte',timeout=65000);snap('procesion')
    p.wait_for_function('__viveiro().evento?.etapa===7',timeout=95000)
    assert not info()['evento']['corte']
    click('vel34')
    click('ciudad34');click('viaje-cap')
    click('hud-presidente');click('caminar');click('correr34');destino(7)
    click('velocidad32');click('velocidad32')
    estado('fin');snap('plaza');click('salir32')
    click('hud-junta');click('tema-campana');click('convocar33');click('aprobar33');click('firmar33')
    assert carrera()['members']==602
    click('close');click('next');pausa()
    assert carrera()['week']==2
    click('pausa34');v=info()['min']
    antes=p.evaluate('__ciudad35().personas.map(a=>[a.id,a.p.x,a.p.z])')
    p.reload();click('continue');pausa()
    assert antes==p.evaluate('__ciudad35().personas.map(a=>[a.id,a.p.x,a.p.z])')
    assert info()['min']==v and carrera()['members']==602
    print('PERSISTENCIA OK',v,flush=True)
    p.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/google-chrome'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-precise-memory-info'])
    print('CHROME',b.version,flush=True)
    ejercicio(b,'0350')
    try:ejercicio(b,'0360')
    finally:
        for ctx in b.contexts:ctx.close()
        ejercicio(b,'0360',True)
    b.close()
assert not errors,errors
