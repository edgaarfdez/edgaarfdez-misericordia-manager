"""Pruebas automáticas de la 0.25.0. Uso: python audit/pruebas25.py  → audit/pruebas25.json
 1. Carga sin errores; primera persona desactivada (sin botón Interior).
 2. Objetos nuevos presentes: Concepcionistas (estructura, cubierta, gruta, entorno), cierre del colegio,
    paso inferior, parque infantil.
 3. Paso inferior libre: rayos horizontales a 1,2 m sobre la pasarela, de boca a boca, sin obstáculos.
 4. Aparcamientos: ningún par de coches (pulido.json, ribeira14.json, district.js) se solapa.
 5. Tejados: capilla, Santa María y claustros de San Francisco se quitan y se reponen de forma independiente.
 6. Rendimiento con y sin el tejado de los claustros."""
import json, math, os, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import vistas25 as V
from playwright.sync_api import sync_playwright
R, fails = {}, []
def check(name, ok, info=None):
    R[name] = {'ok': bool(ok), 'info': info}
    if not ok: fails.append(name)
    print(('OK  ' if ok else 'FALLO ') + name, info if info is not None else '')

# 4. Solapes de coches (estático)
cars = [('pulido', *c) for c in json.load(open('pulido.json'))['cars']] + [('ribeira', *c) for c in json.load(open('ribeira14.json'))['cars']]
dj = open('district.js').read(); xs = float(re.search(r'put\(geo,mat,([\d.]+),0,z-width/2\)', dj).group(1))
idx = [int(i) for i in re.search(r'for \(let i of \[([\d, ]+)\]\)', dj).group(1).split(',')]
cars += [('district', xs, -11.8 - i * 2.52, 0) for i in idx]
jardin_cars = 'b.block(x,.28,z,4.07' in open('jardin.js').read()
def corners(x, z, a, L=4.3, W=1.9):
    c, s = math.cos(a), math.sin(a); return [(x + c * u - s * v, z + s * u + c * v) for u, v in [(-L/2, -W/2), (L/2, -W/2), (L/2, W/2), (-L/2, W/2)]]
def sep(A, B):
    for P in (A, B):
        for i in range(4):
            (x1, z1), (x2, z2) = P[i], P[(i + 1) % 4]; nx, nz = z2 - z1, -(x2 - x1)
            pa = [nx * x + nz * z for x, z in A]; pb = [nx * x + nz * z for x, z in B]
            if max(pa) < min(pb) or max(pb) < min(pa): return True
    return False
over = [(a, b) for i, a in enumerate(cars) for b in cars[i + 1:] if math.hypot(a[1] - b[1], a[2] - b[2]) < 6 and not sep(corners(*a[1:4]), corners(*b[1:4]))]
check('coches_sin_solape', not over and not jardin_cars, {'coches': len(cars), 'solapes': over, 'coches_oblicuos_jardin': jardin_cars})

V.HOOK = V.HOOK.replace("window.__roofs=roofs", "window.__scene=scene;window.__T=T;window.__roofs=roofs")
V.build()
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/google-chrome'), args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle'])
        p = b.new_page(viewport={'width': 1100, 'height': 700}, reduced_motion='reduce')
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('console', lambda m: errors.append(m.text[:300]) if m.type == 'error' else None)
        p.add_init_script("localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}))")
        p.goto(Path('v25.html').resolve().as_uri())
        p.locator('[data-id="new"]').first.click(timeout=180000); p.locator('[data-id="skip"]').first.click(timeout=60000)
        p.wait_for_function('()=>window.fly', timeout=60000); p.wait_for_timeout(2500)
        check('primera_persona_sin_boton', p.locator('[data-id="inside"]').count() == 0)
        names = p.evaluate("()=>{const n=[];__scene.traverse(o=>{if(o.name)n.push(o.name)});return n}")
        need = ['Concepcionistas_estructura', 'Concepcionistas_cubierta', 'Concepcionistas_gruta', 'Concepcionistas_entorno', 'Cierre_CEIP_Lois_Tobio', 'Paso_inferior_Ponte', 'Parque_infantil_Misericordia', 'Xardins_Noriega_Varela']
        check('objetos_nuevos', all(n in names for n in need), [n for n in need if n not in names])
        check('sin_bloque_generico_concepcionistas', 'Concepcionistas_cubierta' in names and names.count('Concepcionistas_cubierta') == 1)
        # 3. Paso inferior libre: rayos por el túnel del estribo y la plaza baja (suelo −2,7). Los paramentos
        #    del puente se abren en el sombreador (huecoPuente), por eso el puente se excluye del cálculo
        #    geométrico; la apertura se comprueba en la captura audit/v25-post/paso_dentro.png.
        p.evaluate("fly([-66,488,5.4,.45,34])"); p.wait_for_timeout(1500)
        hits = p.evaluate("""()=>{const T=__T,rc=new T.Raycaster(),out=[];__scene.updateMatrixWorld(true)
          for(const dz of [-.9,0,.9])for(const y of [-2.7+.6,-2.7+1.2]){rc.set(new T.Vector3(-74.0,y,488.45+dz),new T.Vector3(1,0,0));rc.far=16.0
            const h=rc.intersectObjects(__scene.children,true).filter(i=>i.object.visible&&!i.object.isInstancedMesh&&!/Ponte_Misericordia/.test(i.object.name))[0];if(h)out.push([dz,y,+h.distance.toFixed(2),h.object.name||h.object.parent?.name||'?'])}
          return out}""")
        check('paso_inferior_libre', not hits, hits)
        # 5. Tejados independientes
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
        lst = p.evaluate("__roofs.lista().map(r=>r.id)")
        check('tejados_registrados', set(['capilla', 'santa-maria', 'claustros-sf']) <= set(lst), lst)
        # 6. Rendimiento
        perf = {}
        for k, on in [('claustros_con_tejado', False), ('claustros_sin_tejado', True)]:
            roof('claustros-sf', on)
            perf[k] = p.evaluate("""()=>new Promise(r=>{let i=0,t=[];const s=()=>{const a=performance.now();requestAnimationFrame(()=>{t.push(performance.now()-a);if(++i<20)s();else r({mediana_ms:+t.sort((a,b)=>a-b)[10].toFixed(1)})})};s()})""")
        roof('claustros-sf', False)
        check('rendimiento_medido', True, perf)
        check('sin_errores_consola', not errors, errors[:5])
finally:
    for f in ['v25.html', 'world.v25.js', 'start.v25.js', 'v25.mjs']: Path(f).unlink(missing_ok=True)
Path('audit/pruebas25.json').write_text(json.dumps(R, indent=1, ensure_ascii=False))
print('FALLOS:', fails)
sys.exit(1 if fails else 0)
