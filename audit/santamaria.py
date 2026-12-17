"""Vistas de Santa María del Campo equivalentes a las referencias.
Uso: DEST=audit/sm-pre python audit/santamaria.py  (por defecto audit/sm-post)
Cámaras en coordenadas locales de la iglesia: u hacia el norte, v hacia la
cabecera (este) desde el eje de la fachada, metros. Ver SANTA-MARIA.md."""
from pathlib import Path
import subprocess, os, json, math
from playwright.sync_api import sync_playwright

X0, Z0, A = -87.86, 680.5, -.15
C, S = math.cos(A), math.sin(A)
H = lambda z: max(0, z - 540) * .08

def g(u, v):
    return X0 + C * u - S * v, Z0 + S * u + C * v

def cam(u, v, eye, tu, tv, ty, fov):
    x, z = g(u, v); X, Z = g(tu, tv)
    return [x, H(z) + eye, z, X, H(Z0) + ty, Z, fov]

NORTH = (.93218, -.362)  # dirección del norte UTM en el plano X,Z del juego
cx, cz = g(0, 13)
VIEWS = [
    # nombre, cámara, referencia
    ('01_aerea_cenital', [-89.12, 0, 693.0, 0, 0, 0, -50], 'pnoa_100m.jpg'),
    ('02_fachada_noroeste', cam(15.5, -10.5, 1.5, -1, 3, 9.5, 74), 'no_fachada_freire.jpg'),
    ('03_fachada_suroeste', cam(-15, -6, 1.6, -1, 3, 10, 60), 'so_fachada_wikipedia.jpg'),
    ('04_lateral_norte', cam(12, 22, 1.5, 8.5, 2, 6.5, 66), 'n_lateral_firkincat.jpg'),
    ('05_cabecera_noreste', cam(14.3, 32.6, 1.6, -1, 18, 6, 74), 'ne_cabecera_amarinalucense.jpg'),
    ('06_cabecera_sureste', cam(-16, 33, 1.6, 0, 18, 6.5, 78), 'se_cabecera_freire.jpg'),
    ('07_aproximacion_felipe_prieto', cam(22, -11, 1.6, 0, 0, 8, 62), None),
    ('10_torres_oeste', cam(0, -24, 14, -.5, 0, 17, 50), None),
    ('08_portada', cam(0, -9, 1.5, 0, 0, 4.2, 60), 'portada_wikipedia.jpg'),
]
GAMES = [('09_vista_juego', [-86, 694, .55, .95, 95]), ('11_vista_juego_cercana', [-84, 696, 2.6, .62, 48])]

src = Path('world.js').read_text()
Path('world.diag.js').write_text(src.replace('  function frame(t) {', '''  window.fly=([x,z,a,elev,v,shot,dark])=>{
   view(false); illuminate(!!dark);window.shot=shot;window.topView=true;
   travel=null;car.visible=trace.visible=false
   Object.assign(goal,{x,z,a,elev,v,y:0});wake()
  }
  function frame(t) {''').replace('const v=f.v,target=', 'if(window.topView)Object.assign(f,{x:now.x,z:now.z,v:requested,radius:155});const v=f.v,target=').replace('renderer.render(scene, camera);', '''if(Array.isArray(window.shot)){
const [X,Y,Z,U,V,W,F]=window.shot;let Cm
if(F<0){Cm=new T.OrthographicCamera(F,-F,-F,F,.1,900);Cm.up.set(.93218,0,-.362);Cm.position.set(X,300,Z);Cm.lookAt(X,0,Z)}
else{Cm=new T.PerspectiveCamera(F,innerWidth/innerHeight,.08,900);Cm.position.set(X,Y,Z);Cm.lookAt(U,V,W)}
renderer.render(scene,Cm)
}else renderer.render(scene, camera);
 window.measure=[renderer.info.render.calls,renderer.info.render.triangles,renderer.info.memory.geometries,renderer.info.memory.textures]'''))
Path('start.diag.js').write_text(Path('start.js').read_text().replace('./world', './world.diag'))
Path('diag.mjs').write_text(Path('build.mjs').read_text().replace('start.js', 'start.diag.js').replace('Misericordia.html', 'diag.html'))
subprocess.run(['node', 'diag.mjs'], check=True)
dest = Path(os.environ.get('DEST', 'audit/sm-post')); dest.mkdir(exist_ok=True, parents=True)
log = {}
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/google-chrome'), args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle'])
    p = b.new_page(viewport={'width': 1060, 'height': 680}, reduced_motion='reduce')
    errors = []
    p.on('console', lambda m: errors.append(m.text[:450]) if m.type == 'error' else None)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{window.clickid=k=>document.querySelector('[data-id="'+k+'"]').click();clickid('new');clickid('skip');document.querySelector('#play').style.display='none'})""")
    p.goto(Path('diag.html').resolve().as_uri())
    rows = [(n, [cx, cz, 0, .7, 60, shot]) for n, shot, _ in VIEWS] + GAMES
    for name, args in rows:
        p.set_viewport_size({'width': 800, 'height': 800} if name.startswith('01') else {'width': 1060, 'height': 680})
        p.evaluate('a=>fly(a)', args)
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))')
        p.wait_for_timeout(400)
        p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
        p.screenshot(path=str(dest / (name + '.png')))
        log[name] = p.evaluate('measure')
        print(name, log[name], errors, flush=True)
    assert not errors, errors
(dest / 'log.json').write_text(json.dumps({'views': log, 'refs': {n: r for n, _, r in VIEWS}}, indent=1))
for f in ['diag.html', 'world.diag.js', 'start.diag.js', 'diag.mjs']: Path(f).unlink()
