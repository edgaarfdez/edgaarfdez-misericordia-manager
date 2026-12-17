"""Interior de Santa María: vistas equivalentes a las fotos, planta, sección y pruebas de uso.
Uso: CHROME=/usr/bin/google-chrome python audit/sm_interior.py [DEST]   (por defecto audit/sm-interior)
Cámaras en coordenadas locales: [u, v, altura, dir_u, dir_v, inclinación, campo, planta]."""
from pathlib import Path
import subprocess, os, json, sys, io
from playwright.sync_api import sync_playwright
import numpy as np
from PIL import Image

VIEWS = [  # nombre, cámara, tamaño, foto de referencia
    ('i01_nave_hacia_altar', [.2, 1.8, 1.6, 0, 1, .06, 26], (1060, 600), 'nave_teran_2019.jpg'),
    ('i02_calvario_frontal', [-9.35, 10.1, 1.5, -1, 0, .3, 19], (600, 800), 'IMG_3743_calvario_frontal.jpg'),
    ('i03_calvario_techo', [-8.35, 8.55, 1.2, -1, .55, .5, 23], (600, 800), 'IMG_6680_calvario_techo_pintado.jpg'),
    ('i04_dolorosa_ventana', [-10.25, 9.7, 2.0, -1, .75, .34, 14], (600, 800), 'IMG_6682_dolorosa_ventana.jpg'),
    ('i05_urna_yacente', [-9.55, 11.7, 1.25, -1, -.62, -.33, 19], (600, 800), 'IMG_6681_urna_cristo_yacente.jpg'),
    ('i06_figura_verde', [-10.3, 7.2, 1.7, -1, .25, .28, 13], (600, 800), 'IMG_6684_figura_tunica_verde.jpg'),
    ('i07_pie_cruz_y_paso', [-11.0, 9.2, 1.45, 1, -.05, .12, 20], (600, 800), 'IMG_6679_virgen_pie_cruz_arco.jpg'),
    ('i08_desde_el_altar', [.6, 24.9, 2.15, 0, -1, -.03, 27], (1060, 680), None),
    ('i09_planta_sin_cubierta', [-1.5, 13, 34, 0, 1, -1.5707, 27, 1], (800, 800), None),
    ('i10_seccion_sin_cubierta', [-19, -8, 24, 1, 1.15, -.72, 21, 1], (1060, 680), None),
]

def build(dest):
    src = Path('world.js').read_text()
    Path('world.diag.js').write_text(src.replace('  function frame(t) {', '''  window.fly=([x,z,a,elev,v])=>{view(false);illuminate(false);travel=null;car.visible=trace.visible=false;Object.assign(goal,{x,z,a,elev,v,y:H(z)+3});wake()}
  window.goalNow=()=>({...goal})
  window.perf=n=>new Promise(r=>{let i=0,t=[];const s=()=>{const a=performance.now();wake();renderer.getContext().finish();t.push(performance.now()-a);if(++i<n)requestAnimationFrame(s);else r({calls:renderer.info.render.calls,tris:renderer.info.render.triangles})};requestAnimationFrame(s)})
  function frame(t) {'''))
    Path('start.diag.js').write_text(Path('start.js').read_text().replace('./world', './world.diag').replace('  game = world(', '  window.__game = game = world(', 1))
    Path('diag.mjs').write_text(Path('build.mjs').read_text().replace('start.js', 'start.diag.js').replace('Misericordia.html', 'diag.html'))
    subprocess.run(['node', 'diag.mjs'], check=True)

def frames(p, n=3):
    p.evaluate(f'()=>new Promise(r=>{{let i=0;const f=()=>++i<{n}?requestAnimationFrame(f):r();requestAnimationFrame(f)}})')

def diff(a, b):
    A = np.asarray(Image.open(io.BytesIO(a)).convert('L'), float); B = np.asarray(Image.open(io.BytesIO(b)).convert('L'), float)
    return round(float(np.abs(A - B).mean()), 2)

dest = Path(sys.argv[1] if len(sys.argv) > 1 else 'audit/sm-interior'); dest.mkdir(parents=True, exist_ok=True)
build(dest)
res = {'vistas': {}}
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/google-chrome'), args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle'])
    p = br.new_page(viewport={'width': 1060, 'height': 680}, reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text[:300]) if m.type == 'error' else None)
    p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{const k=i=>document.querySelector('[data-id="'+i+'"]').click();k('new');k('skip');document.querySelector('#play').style.display='none'})""")
    p.goto(Path('diag.html').resolve().as_uri())
    p.wait_for_function('()=>window.__game&&window.fly', timeout=120000)
    # 1) Entrada desde el exterior con el botón y regreso a la misma cámara.
    p.evaluate('a=>fly(a)', [-86, 694, .55, .9, 55]); frames(p, 6); p.wait_for_timeout(500); frames(p)
    before = p.evaluate('goalNow()'); s0 = p.screenshot()
    btn = p.locator('[data-id="sm-enter"]')
    res['boton_entrar_visible'] = btn.is_visible()
    btn.click(); frames(p, 4)
    res['dentro'] = p.evaluate('__game.sm')
    s1 = p.screenshot(path=str(dest / 'u01_al_entrar.png'))
    c = p.locator('canvas').first.bounding_box(); cx, cy = c['x'] + c['width'] / 2, c['y'] + c['height'] / 2
    g0 = p.evaluate('goalNow()')
    p.mouse.move(cx, cy); p.mouse.down(); p.mouse.move(cx, cy - 260, steps=14); p.mouse.up(); frames(p)
    g1 = p.evaluate('goalNow()')
    res['avance_m'] = round(((g1['x'] - g0['x']) ** 2 + (g1['z'] - g0['z']) ** 2) ** .5, 2)
    p.mouse.move(cx, cy); p.mouse.down(); p.mouse.move(cx, cy - 2600, steps=60); p.mouse.up(); frames(p)   # intento de atravesar el ábside
    g2 = p.evaluate('goalNow()')
    p.screenshot(path=str(dest / 'u02_tras_avanzar_al_limite.png'))
    res['limite_local'] = p.evaluate("""g=>{const c=Math.cos(-.15),s=Math.sin(-.15),dx=g.x+87.86,dz=g.z-680.5;return [c*dx+s*dz,-s*dx+c*dz].map(x=>+x.toFixed(2))}""", g2)
    p.mouse.move(cx, cy); p.mouse.down(); p.mouse.move(cx + 300, cy, steps=10); p.mouse.up(); frames(p)
    res['giro_rad'] = round(p.evaluate('goalNow()')['a'] - g2['a'], 3)
    p.mouse.wheel(0, 600); frames(p); res['zoom_v'] = [g2['v'], p.evaluate('goalNow()')['v']]
    res['rendimiento_interior'] = p.evaluate('perf(20)')
    p.locator('[data-id="sm-exit"]').click(); frames(p, 6); p.wait_for_timeout(500); frames(p)
    after = p.evaluate('goalNow()'); s2 = p.screenshot(path=str(dest / 'u03_tras_salir.png'))
    res['fuera'] = not p.evaluate('__game.sm')
    res['camara_restaurada'] = all(abs(before[k] - after[k]) < 1e-6 for k in ('x', 'z', 'a', 'elev', 'v'))
    res['diff_antes_despues'] = diff(s0, s2)
    # 2) Vistas de comparación (sin la botonera).
    p.add_style_tag(content='[aria-label="Santa María do Campo"]{display:none!important}')
    for name, cam, size, ref in VIEWS:
        p.set_viewport_size({'width': size[0], 'height': size[1]})
        p.evaluate('c=>__game.smCam(c)', cam); frames(p, 4)
        p.screenshot(path=str(dest / (name + '.png')))
        res['vistas'][name] = {'ref': ref, 'cam': cam}
    p.evaluate('__game.exitSM()')
    res['errores_js'] = errors
    br.close()
for f in ['diag.html', 'world.diag.js', 'start.diag.js', 'diag.mjs']: Path(f).unlink()
(dest / 'resultado.json').write_text(json.dumps(res, indent=1, ensure_ascii=False))
print(json.dumps({k: v for k, v in res.items() if k != 'vistas'}, ensure_ascii=False))
