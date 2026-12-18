"""Pruebas automáticas de la 0.28.0 (Operación Viveiro Altimetría).
Uso: python3 audit/pruebas28.py [--raiz DIR] [--salida audit/pruebas28.json]
Con --raiz se ejecuta sobre otra copia del proyecto (por ejemplo la base anterior en un worktree) y solo se
miden las métricas comparables (rendimiento, objetos); las comprobaciones de altimetría se aplican a la 0.28.0.
 1. Carga sin errores; primera persona sin botón.
 2. Conservación: objetos con nombre de la base presentes (Concepcionistas, colegio, paso, parque, Noriega...).
 3. Paso inferior libre: rayos horizontales a 0,6 y 1,2 m sobre el suelo real del túnel, de boca a boca.
 4. Tejados: tres aperturas independientes; el suelo de corte sigue al cuerpo rígido.
 5. Cámara: en 12 vistas la cámara queda por encima del terreno y el objetivo sobre la superficie transitable.
 6. Rendimiento: tiempo de carga, mediana de fotograma en 4 vistas, llamadas, triángulos, memoria JS, tamaño.
"""
import json, os, sys, time, argparse
from pathlib import Path
ap = argparse.ArgumentParser(); ap.add_argument('--raiz', default='.'); ap.add_argument('--salida', default='audit/pruebas28.json')
args = ap.parse_args()
AQUI = Path(__file__).resolve().parent
os.chdir(args.raiz)
sys.path.insert(0, str(AQUI))
import vistas28 as V
from playwright.sync_api import sync_playwright
nuevo = Path('altimetria.js').exists()
R, fails = {}, []
def check(name, ok, info=None):
    R[name] = {'ok': bool(ok), 'info': info}
    if not ok: fails.append(name)
    print(('OK  ' if ok else 'FALLO ') + name, json.dumps(info, ensure_ascii=False)[:300] if info is not None else '')

V.HOOK = V.HOOK.replace("window.__roofs=roofs", "window.__cam=camera;window.__goal=goal;window.__roofs=roofs")
V.build()
html = Path('v28.html').stat().st_size
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/google-chrome'), args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle', '--enable-precise-memory-info'])
        p = b.new_page(viewport={'width': 1100, 'height': 700}, reduced_motion='reduce')
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('console', lambda m: errors.append(m.text[:300]) if m.type == 'error' else None)
        p.add_init_script("localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}))")
        t0 = time.time(); p.goto(Path('v28.html').resolve().as_uri())
        p.locator('[data-id="new"]').first.click(timeout=180000); p.locator('[data-id="skip"]').first.click(timeout=60000)
        p.wait_for_function('()=>window.fly', timeout=120000); carga = time.time() - t0
        p.wait_for_timeout(2500)
        check('primera_persona_sin_boton', p.locator('[data-id="inside"]').count() == 0)
        # recorrido de vistas para cargar todos los lotes
        VISTAS = [[0, 0, -.6, .7, 70], [-64, 399, 1.08, .6, 110], [-70.8, 505, 3.38, .55, 40], [-51, 575, 2.88, .8, 76], [-88, 694, 2.7, .79, 64],
                  [79, 645, 2.3, .77, 86], [-96.3, 740, 2.9, .86, 78], [-68, 795, 2, .8, 44], [-165, 495, 2, .62, 70], [67, 615, -2.83, .87, 46],
                  [-257, 851, 2.74, .81, 60], [-305, 764, 2.77, .91, 66], [148, -77, .38, 1.02, 83], [-52, 418, 1.44, 1.16, 660]]
        camara = []
        for v in VISTAS:
            p.evaluate('a=>fly(a)', v); p.wait_for_timeout(1600)
            if nuevo:
                camara.append(p.evaluate("""()=>{const c=__cam.position;return {cam:[+c.x.toFixed(1),+c.y.toFixed(1),+c.z.toFixed(1)],terreno:+__suelo(c.x,c.z).toFixed(2),objetivo:+__goal.y.toFixed(2),sup:+__suelo(__goal.x,__goal.z).toFixed(2)}}"""))
        names = p.evaluate("()=>{const n=[];__scene.traverse(o=>{if(o.name)n.push(o.name)});return n}")
        R['_nombres'] = sorted(set(names))
        need = ['Concepcionistas_estructura', 'Concepcionistas_cubierta', 'Concepcionistas_gruta', 'Concepcionistas_entorno', 'Cierre_CEIP_Lois_Tobio',
                'Paso_inferior_Ponte', 'Parque_infantil_Misericordia', 'Xardins_Noriega_Varela', 'Huerta_Concepcionistas', 'Ponte_Misericordia', 'Porta_Carlos_V',
                'Santa_Maria_estructura', 'Santa_Maria_cubierta']
        check('objetos_conservados', all(n in names for n in need), [n for n in need if n not in names])
        if nuevo:
            check('camara_sobre_el_terreno', all(c['cam'][1] > c['terreno'] + 2 and c['objetivo'] > c['sup'] for c in camara), camara)
            # Paso inferior: suelo real en el centro del túnel y rayos por encima
            p.evaluate("fly([-66,488,5.4,.45,34])"); p.wait_for_timeout(1500)
            info = p.evaluate("""()=>{const T=__T,rc=new T.Raycaster(),out=[];__scene.updateMatrixWorld(true)
              rc.set(new T.Vector3(-65.7,20,488.45),new T.Vector3(0,-1,0));const f=rc.intersectObjects(__scene.children,true).filter(i=>i.object.visible&&/Paso_inferior/.test(i.object.name))
              const suelo=f.length?f[f.length-1].point.y:null
              if(suelo!==null)for(const dz of [-.9,0,.9])for(const dy of [.6,1.2]){rc.set(new T.Vector3(-74.0,suelo+dy,488.45+dz),new T.Vector3(1,0,0));rc.far=16.0
                const h=rc.intersectObjects(__scene.children,true).filter(i=>i.object.visible&&!i.object.isInstancedMesh&&!/Ponte_Misericordia/.test(i.object.name))[0];if(h)out.push([dz,dy,+h.distance.toFixed(2),h.object.name||'?'])}
              return {suelo,altitud:suelo===null?null:suelo+4.37,obstaculos:out}}""")
            check('paso_inferior_libre', info['suelo'] is not None and not info['obstaculos'], info)
            nv = p.evaluate("()=>({tunel:__altimetria.niveles(-65.7,488.45),rampa:__altimetria.transitable(-100,486).superficie,llano:__altimetria.niveles(0,0)})")
            check('niveles_superpuestos', len(nv['tunel']) == 2 and len(nv['llano']) == 1 and 'Rampa' in nv['rampa'], nv)
        # Tejados independientes
        def roof(id, on):
            p.evaluate(f"__roofs.toggle('{id}',{str(on).lower()})"); p.evaluate("fly([" + {'capilla': '0,0,-.6,.56,26', 'santa-maria': '-88,694,2.7,.6,60', 'claustros-sf': '104,632,2,.62,62'}[id] + "])")
            p.wait_for_function(f"()=>__roofs.progreso('{id}')==={1 if on else 0}", timeout=30000); p.wait_for_timeout(200)
        res = {}
        for id in ['capilla', 'santa-maria', 'claustros-sf']:
            roof(id, True); a = p.evaluate(f"__roofs.abierto('{id}')&&__roofs.progreso('{id}')===1")
            others = p.evaluate("['capilla','santa-maria','claustros-sf'].filter(k=>k!=='%s'&&__roofs.abierto(k))" % id)
            roof(id, False); c = p.evaluate(f"!__roofs.abierto('{id}')&&__roofs.progreso('{id}')===0")
            res[id] = {'quitado': a, 'repuesto': c, 'otros_abiertos': others}
        check('tejados_independientes', all(v['quitado'] and v['repuesto'] and not v['otros_abiertos'] for v in res.values()), res)
        if nuevo:
            sm = p.evaluate("()=>{const g=__city.santaInterior();let n=0;g.traverse(o=>{if(o.isMesh)n++});return n}")
            check('interior_santa_maria_construible', sm > 0, sm)
            t = p.evaluate("()=>{__topografia('altitud');const a=__topografia('off');return a}")
            check('herramienta_topografica_solo_consola', p.locator('text=topograf').count() == 0, {'modo_tras_apagar': t})
        # Rendimiento en 4 vistas
        perf = {}
        for k, v in [('capilla', [0, 0, -.6, .7, 70]), ('puente', [-64, 399, 1.08, .6, 110]), ('casco', [-60, 690, 2.6, .9, 300]), ('general', [-52, 418, 1.44, 1.0, 640])]:
            p.evaluate('a=>fly(a)', v); p.wait_for_timeout(2000)
            perf[k] = p.evaluate("""()=>new Promise(r=>{let i=0,t=[];const s=()=>{const a=performance.now();requestAnimationFrame(()=>{t.push(performance.now()-a);if(++i<20)s();else r({mediana_ms:+t.sort((a,b)=>a-b)[10].toFixed(1),llamadas:window.measure?.[0],triangulos:window.measure?.[1]})})};s()})""")
        tri = p.evaluate("()=>{let v=0,t=0,m=0;__scene.traverse(o=>{if(o.isMesh&&o.geometry?.attributes?.position){m++;const c=o.geometry.attributes.position.count;v+=c;t+=o.geometry.index?o.geometry.index.count/3:c/3}});return {mallas:m,vertices:v,triangulos:Math.round(t)}}")
        mem = p.evaluate("()=>performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null")
        R['_rendimiento'] = dict(carga_s=round(carga, 1), html_bytes=html, memoria_js_mb=mem, escena=tri, vistas=perf)
        check('rendimiento_medido', True, R['_rendimiento'])
        check('sin_errores_consola', not errors, errors[:5])
finally:
    for f in ['v28.html', 'world.v28.js', 'start.v28.js', 'v28.mjs']: Path(f).unlink(missing_ok=True)
Path(args.salida).write_text(json.dumps(R, indent=1, ensure_ascii=False))
print('FALLOS:', fails)
sys.exit(1 if fails else 0)
