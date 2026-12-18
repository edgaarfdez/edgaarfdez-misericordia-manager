"""Capturas de la 0.25.0 con la cámara del juego o con cámaras fijas.
Uso: DEST=audit/v25-pre python audit/vistas25.py [filtro]
Cada vista es (nombre, tipo, parámetros):
 - 'juego': [x, z, a, elev, v] → la cámara isométrica del juego (fly).
 - 'fija':  [X, Y, Z, U, V, W, fov] → cámara en perspectiva; fov<0 = ortográfica cenital de semiancho -fov.
Las vistas están en VISTAS (más abajo). Guarda PNG y log.json en DEST."""
from pathlib import Path
import subprocess, os, json, sys
from playwright.sync_api import sync_playwright

H = lambda z: max(0, z - 540) * .08
def P(x, z, y, tx, tz, ty, fov=60):
    """Cámara a y metros sobre el terreno, mirando a (tx, tz) a ty metros sobre el terreno."""
    return [x, H(z) + y, z, tx, H(tz) + ty, tz, fov]

VISTAS = [
    # Praza Maior: monumento a Pastor Díaz
    ('praza_maior', 'juego', [-50, 572, 2.6, .62, 60]),
    ('praza_cenital', 'fija', [-50, 0, 572, 0, 0, 0, -32]),
    # Capilla, árbol retirado
    ('capilla_fachada', 'juego', [0, 8, -0.6, .55, 30]),
    # Concepcionistas y gruta
    ('conc_juego', 'juego', [-100, 738, 2.9, .78, 70]),
    ('conc_juego_cerca', 'juego', [-112, 730, 2.4, .62, 38]),
    ('conc_cenital', 'fija', [-100, 0, 742, 0, 0, 0, -48]),
    ('conc_plaza', 'fija', P(-135.5, 716.8, 1.7, -118, 726, 6, 70)),
    ('conc_fachada_iglesia', 'fija', P(-132.6, 726.0, 1.7, -117, 725, 8, 72)),
    ('conc_portadas', 'fija', P(-112, 716.6, 1.7, -103, 720, 5, 70)),
    ('gruta_frente', 'fija', P(-121.4, 726.2, 1.6, -126.2, 730.2, 2.2, 66)),
    ('gruta_lejos', 'fija', P(-118.6, 722.4, 1.7, -126.0, 730.0, 2.6, 62)),
    ('gruta_juego', 'juego', [-124, 728, 1.0, .5, 22]),
    ('gruta_juego2', 'juego', [-124, 728, 0.3, .62, 30]),
    # Capilla de la Misericordia: aparcamiento y parque
    ('capilla_juego', 'juego', [0, 0, -0.6, .7, 70]),
    ('capilla_cenital', 'fija', [5, 0, 5, 0, 0, 0, -60]),
    ('aparc_cenital', 'fija', [40, 0, -22, 0, 0, 0, -22]),
    ('aparc_detalle', 'fija', [29, 0, -32, 0, 0, 0, -14]),
    ('aparc_juego', 'juego', [36, -22, -0.9, .62, 34]),
    ('parque_juego', 'juego', [-20, -45, 0.3, .62, 60]),
    ('parque_cenital', 'fija', [-14, 0, -46, 0, 0, 0, -45]),
    ('parque_cerca', 'juego', [-23.6, -26, 0.9, .5, 26]),
    ('parque_foto', 'fija', [-12.5, 1.7, -17.5, -24.5, 1.4, -27.5, 62]),
    # Puente y Porta de Carlos V
    ('carlosv_juego', 'juego', [-70, 505, 3.38, .55, 40]),
    ('carlosv_cenital', 'fija', [-66, 0, 495, 0, 0, 0, -45]),
    ('paso_juego', 'juego', [-64, 478, 2.4, .42, 30]),
    ('paso_juego2', 'juego', [-66, 488, 5.4, .45, 34]),
    ('paso_boca', 'fija', [-88, 1.0+(-2.7*min(1,(-88+130.2)/58.2)), 492.5, -70.5, -1.9, 488.4, 64]),
    ('paso_rampa', 'fija', [-128, 1.7, 490, -80, -1.5, 488, 62]),
    ('paso_dentro', 'fija', [-73.5, -1.15, 488.45, -50, -1.6, 489.2, 66]),
    ('paso_juego3', 'juego', [-72, 488, 4.2, .4, 26]),
    # Xardíns de Noriega Varela
    ('noriega_juego', 'juego', [-165, 495, 2.0, .62, 70]),
    ('noriega_cenital', 'fija', [-165, 0, 496, 0, 0, 0, -55]),
    ('quiosco_cerca', 'fija', [-160, 1.7, 507, -153.8, 3.6, 495, 64]),
    ('noriega_paseo', 'fija', [-232, 1.7, 495, -190, 1.4, 497, 66]),
    # Porta do Valado
    ('valado_juego', 'juego', [-68, 795, 2, .6, 40]),
    ('valado_cenital', 'fija', [-75, 0, 790, 0, 0, 0, -40]),
    ('huerta_juego', 'juego', [-95, 775, 2.9, .62, 60]),
    ('huerta_cenital', 'fija', [-100, 0, 778, 0, 0, 0, -30]),
    ('valado_cerca', 'fija', [-72, 0, 796, 0, 0, 0, -16]),
    ('valado_j1', 'juego', [-73, 794, 0.6, .5, 26]),
    ('valado_j2', 'juego', [-73, 794, 3.7, .5, 26]),
    # Cruz Roja e instituto
    ('cruzroja_juego', 'juego', [-30, 211, 1.2, .7, 70]),
    ('cruzroja_cenital', 'fija', [-35, 0, 205, 0, 0, 0, -75]),
    ('colegio_cenital', 'fija', [20, 0, 160, 0, 0, 0, -38]),
    ('colegio_juego', 'juego', [22, 168, 1.9, .55, 46]),
    ('colegio_calle', 'fija', P(44.9, 171.9, 1.7, 30, 160, 1.2, 70)),
]

HOOK = '''  window.fly=([x,z,a,elev,v,shot])=>{
   if(typeof smWalk!=='undefined'&&smWalk)exitSM();if(inside)view(false);illuminate(false);window.shot=shot;window.topView=!!shot;
   travel=null;car.visible=trace.visible=false
   Object.assign(goal,{x,z,a,elev,v,y:H(z)+3});wake()
  }
  window.__roofs=roofs;window.__groups=groups
  function frame(t) {'''
RENDER = '''if(Array.isArray(window.shot)){
const [X,Y,Z,U,V,W,F]=window.shot;let Cm
if(F<0){const k=innerWidth/innerHeight;Cm=new T.OrthographicCamera(F*k,-F*k,-F,F,.1,900);Cm.up.set(.93218,0,-.362);Cm.position.set(X,300,Z);Cm.lookAt(X,0,Z)}
else{Cm=new T.PerspectiveCamera(F,innerWidth/innerHeight,.08,900);Cm.position.set(X,Y,Z);Cm.lookAt(U,V,W)}
renderer.render(scene,Cm)
}else renderer.render(scene, camera);
 window.measure=[renderer.info.render.calls,renderer.info.render.triangles]'''


def build():
    src = Path('world.js').read_text()
    assert '  function frame(t) {' in src and 'renderer.render(scene, camera);' in src
    src = src.replace('  function frame(t) {', HOOK, 1).replace('renderer.render(scene, camera);', RENDER, 1)
    src = src.replace('const v=f.v,target=', 'if(window.topView)Object.assign(f,{x:now.x,z:now.z,v:requested,radius:155});const v=f.v,target=', 1)
    Path('world.v25.js').write_text(src)
    Path('start.v25.js').write_text(Path('start.js').read_text().replace('./world', './world.v25'))
    Path('v25.mjs').write_text(Path('build.mjs').read_text().replace('start.js', 'start.v25.js').replace('Misericordia.html', 'v25.html'))
    subprocess.run(['node', 'v25.mjs'], check=True)


def capture(vistas, dest, extra=None):
    dest = Path(dest); dest.mkdir(parents=True, exist_ok=True)
    build(); log = {}
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/google-chrome'),
                                   args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle'])
            p = b.new_page(viewport={'width': 1100, 'height': 700}, reduced_motion='reduce')
            errors = []
            p.on('console', lambda m: errors.append(m.text[:400]) if m.type == 'error' else None)
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{const c=k=>document.querySelector('[data-id="'+k+'"]').click();c('new');c('skip');document.querySelector('#play').style.display='none'})""")
            p.goto(Path('v25.html').resolve().as_uri())
            p.wait_for_function('()=>window.fly', timeout=120000)
            for name, kind, a in vistas:
                p.set_viewport_size({'width': 900, 'height': 900} if 'cenital' in name else {'width': 1100, 'height': 700})
                if extra: p.evaluate(extra.get(name, '0'))   # antes de fly(): fly() despierta el bucle de dibujo
                if kind == 'juego': p.evaluate('a=>fly(a)', a)
                else: p.evaluate('a=>fly(a)', [a[0], a[2], 0, .7, 60, a])
                if extra and 'roofs.toggle' in extra.get(name, ''):
                    import re as _re
                    for rid, on in _re.findall(r"toggle\('([^']+)',(true|false)\)", extra[name]):
                        p.wait_for_function(f"()=>__roofs.progreso('{rid}')==={1 if on == 'true' else 0}", timeout=30000)
                p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))')
                p.wait_for_timeout(1300 if kind == 'juego' else 300)
                p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
                p.screenshot(path=str(dest / (name + '.png')))
                log[name] = p.evaluate('window.measure')
                print(name, log[name], flush=True)
            log['errores'] = errors
            print('errores', errors)
    finally:
        for f in ['v25.html', 'world.v25.js', 'start.v25.js', 'v25.mjs']:
            Path(f).unlink(missing_ok=True)
    (dest / 'log.json').write_text(json.dumps(log, indent=1))
    return log


if __name__ == '__main__':
    filt = sys.argv[1] if len(sys.argv) > 1 else ''
    capture([v for v in VISTAS if filt in v[0]], os.environ.get('DEST', 'audit/v25-post'))
