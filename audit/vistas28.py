"""Capturas de la 0.28.0 (altimetría real). Derivado de vistas25.py con la cámara del juego o con cámaras fijas.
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
    # Vistas generales
    ('general_aerea', 'fija', [-40, 0, 400, 0, 0, 0, -470]),
    ('general_iso', 'juego', [-52, 418, 1.44, 1.0, 640]),
    ('general_lateral_sur', 'fija', [-420, 45, 330, -20, 22, 600, 52]),
    ('general_lateral_oeste', 'fija', [-60, 30, -350, -60, 18, 420, 1560]),
    ('casco_iso', 'juego', [-60, 690, 2.6, .9, 300]),
    ('casco_lateral', 'fija', [-60, 40, 300, -60, 15, 700, 1300]),
    # Zonas prioritarias (cámara del juego)
    ('misericordia', 'juego', [0, 0, -0.6, .7, 70]),
    ('misericordia_amplia', 'juego', [10, 40, -0.6, .8, 160]),
    ('puente', 'juego', [-64, 399, 1.08, .6, 110]),
    ('puente_lateral', 'fija', [-180, 2, 400, -64, 0, 400, 1060]),
    ('carlosv', 'juego', [-70, 505, 3.38, .55, 40]),
    ('paso_juego', 'juego', [-64, 478, 2.4, .42, 30]),
    ('praza_maior', 'juego', [-51, 575, 2.88, .8, 76]),
    ('santa_maria', 'juego', [-88, 694, 2.7, .79, 64]),
    ('san_francisco', 'juego', [79, 645, 2.3, .77, 86]),
    ('concepcionistas', 'juego', [-96.3, 740, 2.9, .86, 78]),
    ('valado', 'juego', [-68, 795, 2, .8, 44]),
    ('noriega', 'juego', [-165, 495, 2.0, .62, 70]),
    ('escalinata', 'juego', [67, 615, -2.83, .87, 46]),
    ('chamorro', 'juego', [-257, 851, 2.74, .81, 60]),
    ('hortas', 'juego', [-305, 764, 2.77, .91, 66]),
    # Vistas laterales a ras de suelo (cámara relativa al terreno: REL)
    ('misericordia_lateral', 'fija', [-75, 16, -45, 0, 3, 0, 50]),
    ('santa_maria_lateral', 'fija', [-30, 22, 640, -88, 6, 694, 52]),
    ('sf_lateral', 'fija', [20, 18, 560, 79, 5, 640, 55]),
    ('concep_lateral', 'fija', [-175, 22, 690, -100, 5, 735, 52]),
    ('praza_lateral', 'fija', [10, 18, 520, -55, 3, 590, 55]),
    ('carlosv_lateral', 'fija', [-125, 14, 470, -70, 3, 519, 50]),
    # Mapas de inspección topográfica (modo de desarrollo)
    ('mapa_altitud', 'fija', [-40, 0, 400, 0, 0, 0, -470]),
    ('mapa_pendiente', 'fija', [-40, 0, 400, 0, 0, 0, -470]),
    ('mapa_diferencia', 'fija', [-40, 0, 400, 0, 0, 0, -470]),
    ('mapa_cuadricula', 'fija', [-40, 0, 400, 0, 0, 0, -470]),
]
REL = {'misericordia_lateral', 'santa_maria_lateral', 'sf_lateral', 'concep_lateral', 'praza_lateral', 'carlosv_lateral'}
TOPO = {'mapa_altitud': 'altitud', 'mapa_pendiente': 'pendiente', 'mapa_diferencia': 'diferencia', 'mapa_cuadricula': 'cuadricula'}
def extras():
    out = {}
    for n, _, _ in VISTAS:
        js = f"window.shotRel={'true' if n in REL else 'false'};"
        js += f"window.__topografia&&__topografia('{TOPO.get(n, 'off')}');"
        out[n] = js
    return out

HOOK = '''  window.fly=([x,z,a,elev,v,shot])=>{
   if(typeof smWalk!=='undefined'&&smWalk)exitSM();if(inside)view(false);illuminate(false);window.shot=shot;window.topView=!!shot;
   travel=null;car.visible=trace.visible=false
   Object.assign(goal,{x,z,a,elev,v,y:(typeof transitable!=='undefined'?transitable(x,z).y:H(z))+3});wake()
  }
  window.__roofs=roofs;window.__groups=groups;window.__city=city;window.__scene=scene;window.__T=T;window.__suelo=(x,z)=>typeof transitable!=='undefined'?transitable(x,z).y:H(z)
  function frame(t) {'''
RENDER = '''if(Array.isArray(window.shot)){
let [X,Y,Z,U,V,W,F]=window.shot;if(window.shotRel){Y+=window.__suelo(X,Z);V+=window.__suelo(U,W)};let Cm
if(F<0){const k=innerWidth/innerHeight;Cm=new T.OrthographicCamera(F*k,-F*k,-F,F,.1,900);Cm.up.set(.93218,0,-.362);Cm.position.set(X,300,Z);Cm.lookAt(X,0,Z)}else if(F>=1000){const k=innerWidth/innerHeight,F2=F-1000;Cm=new T.OrthographicCamera(-F2*k,F2*k,F2,-F2,.1,3000);Cm.position.set(X,Y,Z);Cm.lookAt(U,V,W)}
else{Cm=new T.PerspectiveCamera(F,innerWidth/innerHeight,.08,900);Cm.position.set(X,Y,Z);Cm.lookAt(U,V,W)}
const niebla=scene.fog;if(F>=1000)scene.fog=null;renderer.render(scene,Cm);scene.fog=niebla
}else renderer.render(scene, camera);
 window.measure=[renderer.info.render.calls,renderer.info.render.triangles]'''


def build():
    src = Path('world.js').read_text()
    assert '  function frame(t) {' in src and 'renderer.render(scene, camera);' in src
    src = src.replace('  function frame(t) {', HOOK, 1).replace('renderer.render(scene, camera);', RENDER, 1)
    src = src.replace('const v=f.v,target=', 'if(window.topView)Object.assign(f,{x:now.x,z:now.z,v:requested,radius:155});const v=f.v,target=', 1)
    Path('world.v28.js').write_text(src)
    Path('start.v28.js').write_text(Path('start.js').read_text().replace('./world', './world.v28'))
    Path('v28.mjs').write_text(Path('build.mjs').read_text().replace('start.js', 'start.v28.js').replace('Misericordia.html', 'v28.html'))
    subprocess.run(['node', 'v28.mjs'], check=True)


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
            p.goto(Path('v28.html').resolve().as_uri())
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
        for f in ['v28.html', 'world.v28.js', 'start.v28.js', 'v28.mjs']:
            Path(f).unlink(missing_ok=True)
    (dest / 'log.json').write_text(json.dumps(log, indent=1))
    return log


if __name__ == '__main__':
    filt = sys.argv[1] if len(sys.argv) > 1 else ''
    capture([v for v in VISTAS if filt in v[0]], os.environ.get('DEST', 'audit/alt28-post'), extras())
