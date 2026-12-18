"""Vistas de San Francisco equivalentes a las referencias.
Uso: DEST=audit/sf-pre python audit/santamaria.py  (por defecto audit/sm-post)
Cámaras en coordenadas locales de la iglesia: u hacia el norte, v hacia la
cabecera (este) desde el eje de la fachada, metros. Ver SANTA-MARIA.md."""
from pathlib import Path
import subprocess, os, json, math
from playwright.sync_api import sync_playwright

X0, Z0, A = 74.22, 616.82, -.23
C, S = math.cos(A), math.sin(A)
H = lambda z: max(0, z - 540) * .08

def g(u, v):
    return X0 + C * u - S * v, Z0 + S * u + C * v

def cam(u, v, eye, tu, tv, ty, fov):
    x, z = g(u, v); X, Z = g(tu, tv)
    return [x, H(z) + eye, z, X, H(Z0) + ty, Z, fov]

NORTH = (.93218, -.362)  # dirección del norte UTM en el plano X,Z del juego
cx, cz = g(0, 28)
VIEWS = [
    ('01_aerea_cenital', [79.4, 0, 643.6, 0, 0, 0, -60], 'sf_pnoa_120m.jpg'),
    ('02_fachada_oeste', cam(-1.5, -13.5, 3.5, -.5, 0, 8.5, 62), 'sf_fachada_patacona_2026.jpg'),
    ('03_cabecera_desde_el_este', cam(-4, 80, 1.6, 0, 50, 8, 62), 'sf_abside_nemio_2026.jpg'),
    ('04_avenida_cervantes_oeste', cam(-19, -2, 1.6, -11, 28, 6, 62), None),
    ('05_avenida_cervantes_este', cam(-23, 64, 1.6, -8, 30, 7, 62), None),
    ('06_plaza_oeste_noroeste', cam(9, -15, 1.6, 0, 4, 8, 62), None),
    # 0.24.0: conjunto conventual y topografía
    ('09_claustro_sur', cam(19, 29.5, .6, 18.5, 12, 4.0, 72), 'sf_claustro_sur_carmellilla_2024.jpg'),
    ('10_galeria_claustro', cam(10.6, 29.6, .55, 24, 14.5, 1.0, 70), 'sf_claustro_arqueria_borrazas_2018.jpg'),
    ('11_fachada_y_convento', cam(3.5, -12.5, 3.4, 1, 0, 6.5, 64), 'sf_fachada_convento_patacona_2026.jpg'),
    ('12_escalinata_atrio', cam(-19, -15, 1.6, -6, -2, 4.0, 80), 'sf_escalinata_patacona_2026.jpg'),
    ('13_aerea_convento', [104.5, 0, 631, 0, 0, 0, -48], 'sf_pnoa_convento.jpg'),
]
GAMES = [('07_vista_juego', [79, 645, 2.3, .9, 95]), ('08_vista_juego_cercana', [80, 640, 2.3, .62, 50])]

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
dest = Path(os.environ.get('DEST', 'audit/sf-post')); dest.mkdir(exist_ok=True, parents=True)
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
        p.set_viewport_size({'width': 960, 'height': 960} if name[:2] in ('01', '13') else {'width': 1060, 'height': 680})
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
