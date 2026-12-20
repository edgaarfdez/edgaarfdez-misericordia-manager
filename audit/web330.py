"""Compara dos HTML autónomos en el mismo Chrome, con partidas aisladas."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, os, statistics, time, base64
out=Path('revision330')
out.mkdir(exist_ok=True)
errors=[]
def ejercicio(b,version,movil=False):
    base=version=='0320'
    name=version+('-movil' if movil else '')
    url=Path(('base320/' if base else '')+'Misericordia.html').resolve().as_uri()
    p=b.new_page(viewport=dict(width=390,height=844) if movil else dict(width=1280,height=800),
                 reduced_motion='reduce',is_mobile=movil,has_touch=movil,device_scale_factor=1)
    p.set_default_timeout(34000)
    def err(msg):
        errors.append(str(msg))
        print('ERROR',str(msg)[:550],flush=True)
    p.on('console',lambda msg:err(msg.text) if msg.type=='error' else None)
    p.on('pageerror',err)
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
    assert p.evaluate("localStorage.getItem('mm.v02.career')")==previo
    inicio=p.evaluate('__movilidad()')
    pausa()
    fin=p.evaluate('__movilidad()')
    print('ENTORNO',inicio,fin,flush=True)
    def cambio(autos):
        return any(a['tipo']==b['tipo'] and (a['tipo']=='auto')==autos and a['tipo']!='presidente' and abs(b['x']-a['x'])>.01 for a in inicio for b in fin)
    assert cambio(False)
    # Puntero real sobre el presidente disponible en la escena.
    pos=fin[0]
    p.mouse.click(pos['u'],pos['v']);pausa()
    print('SELECCION PRESIDENTE',dato('caminar').is_visible(),flush=True)
    if p.locator('aside').is_visible():click('close')
    for _ in range(6):
        candidatos=[q for q in p.evaluate('__movilidad()')[1:] if q['tipo']!='auto' and 90<q['u']<1200 and 160<q['v']<720]
        if not candidatos:pausa();continue
        actor=candidatos[_%len(candidatos)]
        p.mouse.click(actor['u'],actor['v'])
        if p.locator('aside').is_visible():
            if 'Encuentro' in p.locator('aside').inner_text():
                snap('encuentro');click('close');break
            click('close')

    click('hud-presidente');dato('nombre33').fill('Alex');click('perfil33');click('caminar');estado('listo')
    snap('presidente')
    for x,y in [(420,590),(529,523),(755,425)]:
        p.mouse.click(x,y)
        if p.locator('aside').is_visible():click('close');pausa()
        if p.locator('#paseo32').get_attribute('data-estado') in ('andando','fin'):break
    estadoP=p.locator('#paseo32').get_attribute('data-estado')
    print('SENDA',x,y,estadoP,flush=True)
    assert estadoP in ('andando','fin')
    click('cancelar32')
    destino(11);estado('bloqueado');destino(3);estado('andando')
    pausa();click('cancelar32');estado('parado')
    guardado=carrera()
    assert guardado['presidente']['nombre']=='Alex'
    assert guardado['presidente']['t'] or guardado['presidente']['origen']!='calle:-1355:13533'
    p.reload();click('continue');pausa()
    assert carrera()==guardado
    click('hud-presidente');click('caminar');pausa()
    print('COMPATIBILIDAD 0320, perfil y posición',guardado['presidente'],flush=True)
    click('seguir32');click('seguir32');click('salir32')
    from video33 import Grabacion
    grabacion=Grabacion(p)
    click('hud-presidente');click('caminar');destino(2);p.wait_for_timeout(3300)
    click('cancelar32');click('salir32')
    click('hud-instalaciones');click('go-casa');click('edificio-mapa');pausa()
    p.mouse.click(640,350);pausa()
    print('PULSACION',p.locator('aside').inner_text()[:100] if p.locator('aside').is_visible() else 'sin panel',flush=True)
    if not dato('abrir-junta').is_visible():click('hud-instalaciones');click('go-casa')
    snap('casa');click('abrir-junta')
    click('tema-campana');click('tema-cruz');click('tema-culto');snap('orden')
    click('convocar33');click('aprobar33')
    p.reload();click('continue');click('agenda');click('go-junta')
    click('aprobar33');click('aplazar33');snap('acuerdos');click('firmar33');snap('acta')
    grabacion.cerrar(out/'Partida-0330.mp4')
    a=carrera()
    assert a['members']==602 and a['xp']==5 and a['week']==1 and sum(v['amount'] for v in a['ledger'])==485000
    assert len(a['junta']['actas'])==1 and not a['junta']['pendiente']
    p.reload();click('continue')
    after=carrera()
    if after!=a:print('DELTA',[(k,str(a[k])[:300],str(after[k])[:300]) for k in a if after[k]!=a[k]],flush=True)
    assert after==a
    click('next');assert carrera()['week']==2
    print('JUNTA dos accesos, recarga, saldo y semana OK',flush=True)
    click('hud-instalaciones');click('go-sacristia');click('edificio-mapa');snap('sacristia')
    click('hud-instalaciones');click('go-ensayo');click('go-agenda');click('close')
    click('layers');click('parking33');snap('parking')
    ver(1,'trafico')
    def coches():return [a for a in p.evaluate('__movilidad()') if a['tipo']=='auto']
    u=coches();pausa();v=coches();print('TRAFICO',u,v,flush=True)
    assert u and v and u!=v
    click('hud-presidente');click('caminar');click('velocidad32');click('velocidad32')
    destino(6);destino(7);estado('fin');snap('llegada')
    assert dato('titulo32').inner_text()=='Alex'
    assert carrera()['presidente']['origen']=='calle:-51000:575000'
    click('salir32');click('rotate')
    if not base:
        for i,id in [(0,'capilla'),(4,'santa-maria'),(11,'claustros-sf')]:
            ver(i,id)
            click('layers')
            for n in range(2):
                click('roof-list-'+id)
                p.wait_for_timeout(1550)
                snap(id+str(n))
                if id=='capilla':assert p.locator('canvas').first.get_attribute('data-interior')==('modulo' if n==0 else 'base')
                assert ('Mostrar' if not n else 'Quitar') in p.locator('[data-id="roof-list-'+id+'"]').first.inner_text()
            click('layers')
        ver(1,'dia')
        for control,k in [('tide31','alta'),('tide31','baja'),('tide31','auto'),('rain31','lluvia'),('rain31','seco')]:
            click('layers');click(control);p.wait_for_timeout(650);snap(k)
        for a,c in [('alta','baja'),('lluvia','seco')]:
            assert (out/(name+'-'+a+'.jpg')).read_bytes()!=(out/(name+'-'+c+'.jpg')).read_bytes()
        click('layers');click('night');snap('noche')
        assert (out/(name+'-dia.jpg')).read_bytes()!=(out/(name+'-noche.jpg')).read_bytes()
    final=carrera()
    click('home');click('saves')
    with p.expect_download() as save:click('export')
    copia=save.value.path()
    assert json.loads(copia.read_text())==final
    respaldo=copia.read_bytes()
    p.context.close()
    # Segundo perfil, sin almacenamiento previo.
    p=b.new_page(viewport=dict(width=970,height=680),reduced_motion='reduce')
    p.on('pageerror',err)
    p.goto(url);click('saves')
    p.locator('input[type=file]').set_input_files(dict(name='respaldo.json',mimeType='application/json',buffer=respaldo))
    click('resume');pausa()
    assert carrera()==final
    click('hud-junta');click('go-actas')
    assert 'Aprobado' in p.locator('aside').inner_text()
    print('RECUPERACION JSON en perfil limpio OK',flush=True)
    p.context.close()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/google-chrome'),
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-precise-memory-info'])
    print('CHROME',b.version,flush=True)
    ejercicio(b,'0320')
    try:ejercicio(b,'0330')
    finally:
        for ctx in b.contexts:ctx.close()
        ejercicio(b,'0330',True)
    b.close()
assert not errors,errors
