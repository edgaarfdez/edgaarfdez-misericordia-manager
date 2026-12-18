"""Pruebas del sistema de tejados desmontables y de la desactivación de la primera persona (0.24.0).
Uso desde la raíz: python audit/tejados.py SALIDA_DIR
Compila diag.html (audit/diagbuild.py) y lo maneja con Playwright + SwiftShader:
 1. Interfaz: sin botón «Interior», sin vistas de recorrido, sin botón «Entrar en Santa María».
 2. Capilla: pulsar el marcador de la capilla → «Quitar tejado» → interior visible → «Mostrar tejado».
 3. Santa María: pulsar el templo en el lienzo → «Quitar tejado» → interior visible.
 4. Independencia, repetición, giro y zoom con el tejado quitado.
 5. Accesos a primera persona por API, teclado y vistas heredadas: ninguno entra.
 6. Interiores conservados y rendimiento con y sin tejado.
Guarda capturas PNG en SALIDA_DIR y resultados en SALIDA_DIR/pruebas.json."""
import io, json, os, sys
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).parent))
from diagbuild import build

out_dir = Path(sys.argv[1] if len(sys.argv) > 1 else 'audit/tejados'); out_dir.mkdir(parents=True, exist_ok=True)
CH = os.getenv('CHROME', '/usr/bin/google-chrome')
ARGS = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle']
R, ok = {}, {}


def img(b):
    return np.asarray(Image.open(io.BytesIO(b)).convert('L'), float)


def diff(a, b):
    return round(float(np.abs(img(a) - img(b)).mean()), 2)


build()
with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=CH, args=ARGS)
    p = br.new_page(viewport={'width': 1100, 'height': 720}, reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text[:300]) if m.type == 'error' else None)
    p.add_init_script("localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}))")
    p.goto(Path('diag.html').resolve().as_uri())
    p.locator('[data-id="new"]').first.click(timeout=180000)
    p.locator('[data-id="skip"]').first.click(timeout=60000)
    p.wait_for_function('()=>window.__game', timeout=60000)
    G = lambda js: p.evaluate(js)
    settle = lambda ms=1300: p.wait_for_timeout(ms)
    shot = lambda name=None: p.screenshot(path=str(out_dir / f'{name}.png')) if name else p.screenshot()
    canvas_shot = lambda name=None: p.locator('canvas').first.screenshot(path=str(out_dir / f'{name}.png') if name else None)

    # 1. Interfaz sin primera persona
    R['primera_persona_activa'] = G('__game.primeraPersona')
    R['boton_interior_en_barra'] = p.locator('[data-id="inside"]').count()
    p.locator('[data-id="layers"]').first.click(); settle(400)
    opts = G('()=>[...document.querySelectorAll("aside select option")].map(o=>o.value)')
    R['vistas_recorrido_en_menu'] = [o for o in opts if o in ('entrada', 'retablo', 'cupula', 'ecce', 'clemencia', 'regreso', 'sm-entrada', 'sm-altar', 'sm-calvario')]
    R['lista_tejados_en_capas'] = p.locator('[data-id^="roof-list-"]').count()
    p.locator('[data-id="close"]').first.click(); settle(300)

    # 2. Capilla: marcador → panel → Quitar tejado
    G('fly([0,0,-0.6,0.56,26])'); settle()
    a = canvas_shot('capilla_con_tejado')
    p.locator('#pin').click(); settle(400)
    btn = p.locator('[data-id="roof-capilla"]')
    R['capilla_opcion'] = btn.inner_text().strip()
    btn.click(); settle(400)
    p.locator('[data-id="close"]').first.click(); settle(1200)
    b = canvas_shot('capilla_sin_tejado')
    R['capilla_quitar_diff'] = diff(a, b)
    R['capilla_estado_quitado'] = G('__game.tejadoAbierto("capilla")')
    R['capilla_interior_visible'] = G('__groups.inside.visible&&__groups.EcceHomo.visible&&!__groups.cubierta.visible')
    R['capilla_corte_m'] = round(G('__game.tejadoCorte("capilla")'), 2)
    # giro y zoom con el tejado quitado
    p.keyboard.press('q'); settle(); r1 = canvas_shot('capilla_sin_tejado_girada')
    p.mouse.move(550, 360); p.mouse.wheel(0, -500); settle(); r2 = canvas_shot('capilla_sin_tejado_zoom')
    R['capilla_giro_diff'] = diff(b, r1); R['capilla_zoom_diff'] = diff(r1, r2)
    R['capilla_sigue_quitado_tras_giro_zoom'] = G('__game.tejadoAbierto("capilla")&&__groups.inside.visible')
    p.keyboard.press('e'); settle(300)
    # volver a colocar desde el panel
    G('fly([0,0,-0.6,0.56,26])'); settle()
    p.locator('#pin').click(); settle(400)
    btn = p.locator('[data-id="roof-capilla"]'); R['capilla_opcion_tras_quitar'] = btn.inner_text().strip()
    btn.click(); settle(400); p.locator('[data-id="close"]').first.click()
    G('fly([0,0,-0.6,0.56,26])'); settle(1500)
    c = canvas_shot('capilla_tejado_repuesto')
    R['capilla_repuesto_diff_con_original'] = diff(a, c)
    R['capilla_interior_oculto_tras_reponer'] = G('!__groups.inside.visible&&__groups.cubierta.visible')
    # repetición
    for i in range(6): G('__game.tejado("capilla")'); p.wait_for_timeout(250)
    settle(900); R['capilla_tras_6_cambios'] = G('__game.tejadoAbierto("capilla")')

    # 3. Santa María: pulsar el templo en el lienzo → panel del lugar → Quitar tejado
    G('fly([-84,696,2.6,0.79,48])'); settle(1600)
    d = canvas_shot('santa_maria_con_tejado')
    box = p.locator('canvas').first.bounding_box()
    p.mouse.click(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); settle(500)
    btn = p.locator('[data-id="roof-santa-maria"]')
    R['santa_maria_opcion'] = btn.inner_text().strip() if btn.count() else 'NO APARECE'
    btn.click(); settle(400); p.locator('[data-id="close"]').first.click(); settle(1500)
    e = canvas_shot('santa_maria_sin_tejado')
    R['santa_maria_quitar_diff'] = diff(d, e)
    R['santa_maria_interior'] = G('(()=>{const g=__smInterior();return g?{visible:g.visible,partes:g.children.length,techo_visible:g.userData.techo.visible}:null})()')
    p.keyboard.press('q'); p.keyboard.press('q'); settle(); f1 = canvas_shot('santa_maria_sin_tejado_girada')
    p.mouse.move(550, 360); p.mouse.wheel(0, 600); settle(); f2 = canvas_shot('santa_maria_sin_tejado_lejos')
    R['santa_maria_giro_diff'] = diff(e, f1); R['santa_maria_zoom_diff'] = diff(f1, f2)
    # 4. Independencia: Santa María sin tejado no cambia la capilla
    R['independencia'] = G('({capilla:__game.tejadoAbierto("capilla"),santa_maria:__game.tejadoAbierto("santa-maria")})')
    G('__game.tejado("capilla",true)'); settle(2600)
    R['independencia_ambos'] = G('({capilla:__game.tejadoAbierto("capilla"),santa_maria:__game.tejadoAbierto("santa-maria")})')
    G('__game.tejado("santa-maria",false)'); settle(2600)
    R['independencia_tras_reponer_sm'] = G('({capilla:__game.tejadoAbierto("capilla"),santa_maria:__game.tejadoAbierto("santa-maria"),sm_interior_visible:__smInterior().visible})')
    G('__game.tejado("capilla",false)'); settle(900)

    # 5. Ningún acceso a primera persona
    G('fly([-84,696,2.6,0.79,40])'); settle()
    R['boton_entrar_santa_maria'] = p.get_by_text('Entrar en Santa María').count()
    for k in ['Enter', 'i', 'Space', 'w', 'f', 'q', 'e', 'ArrowUp']: p.keyboard.press(k)
    settle(500)
    G('__game.enterSM("sm-entrada")'); G('__game.smCam([0,10,1.6,0,1,0,27])')
    for v in ['entrada', 'retablo', 'cupula', 'ecce', 'clemencia', 'regreso', 'sm-entrada', 'sm-altar', 'sm-calvario']: G(f'__game.pose("{v}")')
    G('__game.view(true)'); settle(500)
    R['tras_intentos_inside'] = G('__game.inside'); R['tras_intentos_sm'] = G('__game.sm')
    G('fly([0,0,-0.6,0.56,26])'); settle()
    p.locator('#pin').click(); settle(400)
    R['panel_capilla_botones'] = G('()=>[...document.querySelectorAll("aside button")].map(b=>b.dataset.id)')
    p.locator('[data-id="close"]').first.click(); settle(300)

    # 6. Rendimiento con y sin tejado (cámara del juego)
    G('__game.tejado("capilla",false);__game.tejado("santa-maria",false)')
    G('fly([-84,696,2.6,0.79,48])'); settle(1500); R['rend_sm_con_tejado'] = G('perf(30)')
    G('__game.tejado("santa-maria",true)'); settle(1500); R['rend_sm_sin_tejado'] = G('perf(30)')
    G('fly([0,0,-0.6,0.56,26])'); settle(1500); R['rend_capilla_con_tejado'] = G('perf(30)')
    G('__game.tejado("capilla",true)'); settle(1500); R['rend_capilla_sin_tejado'] = G('perf(30)')
    R['errores_js'] = errors[:]
    br.close()

ok = {
    'sin_boton_interior': R['boton_interior_en_barra'] == 0 and not R['primera_persona_activa'],
    'sin_vistas_recorrido': R['vistas_recorrido_en_menu'] == [],
    'capilla_quitar': R['capilla_opcion'] == 'Quitar tejado' and R['capilla_estado_quitado'] and R['capilla_interior_visible'] and R['capilla_quitar_diff'] > 1,
    'capilla_mostrar': R['capilla_opcion_tras_quitar'] == 'Mostrar tejado' and R['capilla_interior_oculto_tras_reponer'] and R['capilla_repuesto_diff_con_original'] < 1,
    'capilla_giro_zoom': R['capilla_giro_diff'] > 1 and R['capilla_zoom_diff'] > 1 and R['capilla_sigue_quitado_tras_giro_zoom'],
    'capilla_repeticion': R['capilla_tras_6_cambios'] is False,
    'santa_maria_quitar': R['santa_maria_opcion'] == 'Quitar tejado' and R['santa_maria_quitar_diff'] > 1 and R['santa_maria_interior'] and R['santa_maria_interior']['visible'] and not R['santa_maria_interior']['techo_visible'],
    'santa_maria_giro_zoom': R['santa_maria_giro_diff'] > 1 and R['santa_maria_zoom_diff'] > 1,
    'independencia': R['independencia'] == {'capilla': False, 'santa_maria': True} and R['independencia_ambos'] == {'capilla': True, 'santa_maria': True} and R['independencia_tras_reponer_sm'] == {'capilla': True, 'santa_maria': False, 'sm_interior_visible': False},
    'sin_primera_persona': R['boton_entrar_santa_maria'] == 0 and R['tras_intentos_inside'] is False and R['tras_intentos_sm'] is False and 'enter' not in R['panel_capilla_botones'],
    'sin_errores_js': not R['errores_js'],
}
R['resultado'] = ok
(out_dir / 'pruebas.json').write_text(json.dumps(R, indent=1, ensure_ascii=False))
for f in ['diag.html', 'world.diag.js', 'start.diag.js', 'diag.mjs']: Path(f).unlink(missing_ok=True)
print(json.dumps(R, ensure_ascii=False))
print('TODO OK' if all(ok.values()) else 'FALLOS: ' + ', '.join(k for k, v in ok.items() if not v))
