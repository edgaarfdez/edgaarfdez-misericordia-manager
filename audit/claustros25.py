"""Claustros de San Francisco (0.25.0): vistas del juego con el tejado puesto y quitado, girado y con zoom,
y vistas a pie de galería. Uso: DEST=audit/claustros-0250 python audit/claustros25.py"""
import os, sys, math
sys.path.insert(0, os.path.dirname(__file__))
import vistas25 as V
X0, Z0, A = 74.22, 616.82, -.23
C, S = math.cos(A), math.sin(A)
g = lambda u, v: (X0 + C * u - S * v, Z0 + S * u + C * v)
H = lambda z: max(0, z - 540) * .08
def cam(u, v, eye, tu, tv, ty, fov):
    x, z = g(u, v); X, Z = g(tu, tv); return [x, H(z) + eye, z, X, H(Z0) + ty, Z, fov]
cx, cz = g(30, 21)
OPEN = "__roofs.toggle('claustros-sf',true)"
CLOSE = "__roofs.toggle('claustros-sf',false)"
VIEWS = [
    ('01_convento_con_tejado', 'juego', [cx, cz, 2.0, .62, 62]),
    ('02_convento_sin_tejado', 'juego', [cx, cz, 2.0, .62, 62]),
    ('03_sin_tejado_girado', 'juego', [cx, cz, 3.6, .62, 62]),
    ('04_sin_tejado_zoom', 'juego', [cx, cz, 2.6, .58, 34]),
    ('05_tejado_repuesto', 'juego', [cx, cz, 2.0, .62, 62]),
    ('06_galeria_panda_oeste', 'fija', cam(7.6, 11.6, .6, 26, 11.4, 1.4, 74)),
    ('08_jardin_claustro_sur', 'fija', cam(19, 29.5, .6, 18.5, 12, 4.0, 72)),
    ('09_patio_norte', 'fija', cam(40.2, 14.2, 3.2, 52, 29, .3, 72)),
]
extra = {'01_convento_con_tejado': CLOSE, '02_convento_sin_tejado': OPEN, '03_sin_tejado_girado': OPEN,
         '04_sin_tejado_zoom': OPEN, '05_tejado_repuesto': CLOSE}
for k in ['06_galeria_panda_oeste', '08_jardin_claustro_sur', '09_patio_norte']: extra[k] = CLOSE
log = V.capture(VIEWS, os.environ.get('DEST', 'audit/claustros-0250'), extra)
assert not log['errores'], log['errores']
