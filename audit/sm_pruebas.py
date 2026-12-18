"""Pruebas de carga, navegación y rendimiento alrededor de Santa María.
Uso desde la raíz de una copia compilada: python audit/sm_pruebas.py SALIDA.json
1) Carga Misericordia.html (build distribuido), inicia partida y mide el tiempo hasta el primer fotograma.
2) Navega con ratón (arrastre y rueda) y teclado sobre el lienzo y comprueba que la imagen cambia.
3) Con la cámara instrumentada fija sobre Santa María, mide 40 fotogramas, llamadas y triángulos.
SwiftShader (CPU): los milisegundos solo sirven para comparar antes y después en la misma máquina."""
from pathlib import Path
import os, sys, json, time, subprocess
from playwright.sync_api import sync_playwright
import numpy as np
from PIL import Image
import io

out = {}
CH = os.getenv('CHROME', '/usr/bin/google-chrome')
ARGS = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle']
def diff(a, b):
    A = np.asarray(Image.open(io.BytesIO(a)).convert('L'), float); B = np.asarray(Image.open(io.BytesIO(b)).convert('L'), float)
    return float(np.abs(A - B).mean())
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=CH, args=ARGS)
    p = br.new_page(viewport={'width': 1060, 'height': 680})
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text[:300]) if m.type == 'error' else None)
    t0 = time.time()
    p.goto(Path('Misericordia.html').resolve().as_uri())
    p.locator('[data-id="new"]').first.click(timeout=180000)
    p.locator('[data-id="skip"]').first.click(timeout=180000)
    p.wait_for_function('()=>document.querySelector("canvas")', timeout=180000)
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
    out['carga_s'] = round(time.time() - t0, 2)
    c = p.locator('canvas').first.bounding_box(); cx, cy = c['x'] + c['width'] / 2, c['y'] + c['height'] / 2
    s0 = p.screenshot()
    p.mouse.move(cx, cy); p.mouse.down(); p.mouse.move(cx + 220, cy + 40, steps=12); p.mouse.up(); p.wait_for_timeout(900)
    s1 = p.screenshot(); out['arrastre_diff'] = round(diff(s0, s1), 2)
    p.mouse.wheel(0, -900); p.wait_for_timeout(900)
    s2 = p.screenshot(); out['rueda_diff'] = round(diff(s1, s2), 2)
    p.keyboard.press('ArrowUp'); p.keyboard.press('ArrowLeft'); p.wait_for_timeout(900)
    s3 = p.screenshot(); out['teclado_diff'] = round(diff(s2, s3), 2)
    out['errores_js'] = errors[:]
    br.close()

# Rendimiento con cámara instrumentada fija (misma técnica que audit/santamaria.py).
src = Path('world.js').read_text()
Path('world.diag.js').write_text(src.replace('  function frame(t) {', '''  window.fly=([x,z,a,elev,v])=>{view(false);illuminate(false);travel=null;car.visible=trace.visible=false;Object.assign(goal,{x,z,a,elev,v,y:0});wake()}
  window.perf=n=>new Promise(r=>{let i=0,t=[];const s=()=>{const a=performance.now();renderer.render(scene,camera);renderer.getContext().finish();t.push(performance.now()-a);if(++i<n)requestAnimationFrame(s);else r({mediana:t.sort((a,b)=>a-b)[n>>1],p90:t[Math.floor(n*.9)],llamadas:renderer.info.render.calls,triangulos:renderer.info.render.triangles,geometrias:renderer.info.memory.geometries})};requestAnimationFrame(s)})
  function frame(t) {'''))
Path('start.diag.js').write_text(Path('start.js').read_text().replace('./world', './world.diag'))
Path('diag.mjs').write_text(Path('build.mjs').read_text().replace('start.js', 'start.diag.js').replace('Misericordia.html', 'diag.html'))
subprocess.run(['node', 'diag.mjs'], check=True)
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=CH, args=ARGS)
    p = br.new_page(viewport={'width': 1060, 'height': 680}, reduced_motion='reduce')
    p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{const k=i=>document.querySelector('[data-id="'+i+'"]').click();k('new');k('skip');document.querySelector('#play').style.display='none'})""")
    p.goto(Path('diag.html').resolve().as_uri())
    for name, args in [('juego_santa_maria', [-84, 696, 2.6, .62, 48]), ('juego_general', [-86, 694, .55, .95, 95])]:
        p.evaluate('a=>fly(a)', args); p.wait_for_timeout(1500)
        out[name] = p.evaluate('n=>perf(n)', 40)
    br.close()
for f in ['diag.html', 'world.diag.js', 'start.diag.js', 'diag.mjs']: Path(f).unlink()
Path(sys.argv[1]).write_text(json.dumps(out, indent=1, ensure_ascii=False))
print(json.dumps(out, ensure_ascii=False))
assert not out['errores_js'] and min(out['arrastre_diff'], out['rueda_diff']) > .5
