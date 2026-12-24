"""Genera las dos pinturas ovales de los retablitos (Sagrado Corazón de Jesús y de María) renderizando bustos propios."""
import math, sys
import numpy as np, bpy, cv2
import lib as L, materiales
from fig import *
from imagineria import barba, isr
def una(sg):
    L.reset(); M = materiales.materiales(); mb = MB("b"); PL = M["poli"]
    if sg < 0:
        s = Fig("J", 1, gender=1, age=.52, weight=.4, sub=1); s.h = 1.75; [s.brazo(q, (.04, -.02, -.33), (.3, .4, -.5)) for q in 'LR']; s.orienta_cabeza((.05, -1, 0)); s.cerrar(); C = pintar(s, tono=(.72, .54, .42), ceja=(.12, .07, .05)); carnes(mb, s, M, C, isr("head", "neck")); ropa(mb, s, isr("torso", "upper"), .02, PL, (.42, .30, .26), fold=.02, fr=9, dirv=(1, 0, .3)); pelo(mb, s, PL, (.13, .08, .05), largo=3.0, n=16, w=.2, onda=.12, off=.12); barba(mb, s, PL, (.12, .07, .045), .6)
    else:
        s = Fig("M", 1, gender=0, age=.45, weight=.45, sub=1); s.h = 1.65; [s.brazo(q, (.04, -.02, -.33), (.3, .4, -.5)) for q in 'LR']; s.orienta_cabeza((-.12, -1, -.06), (.08, 0, 1)); s.cerrar(); C = pintar(s, tono=(.84, .66, .54), ceja=(.14, .08, .05)); carnes(mb, s, M, C, isr("head", "neck")); ropa(mb, s, isr("torso", "upper"), .02, PL, (.66, .44, .20), fold=.02, fr=9, dirv=(1, 0, .3)); pelo(mb, s, PL, (.07, .045, .03), largo=2.6, n=16, w=.2, onda=.1, off=.10)
    e = s.ed; c = s.em - s.u * e * 4.35; f0 = c + A([0, -.13 - .02, 0]); t = np.linspace(0, 6.283, 40, endpoint=False); hx = .034 * np.sin(t) ** 3; hz = .0021 * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)); mb.grid(np.stack([f0 + np.stack([hx * k, np.full(40, -d), hz * k], 1) for k, d in ((1, 0), (.8, .012), (.4, .02), (.02, .022))]), PL, (.62, .08, .06), closed_u=True); mb.build(); hl = L.material("halo", (.5, .36, .2), emit=((.55, .34, .15), .35)); h = MB("h"); h.add([s.em + A([0, .16, .02]) + A([math.cos(x) * .13, 0, math.sin(x) * .15]) for x in t], [tuple(range(39, -1, -1))], hl); h.build()
    L.luz(s.em + [-.6, -1, .5], s.em, 22, .6, (1, .85, .65)); p = "/tmp/ov.jpg"; ct = s.em - s.u * e * 1.55; L.render(p, L.camera(ct + A([0, -2.2, .0]), ct, 150), 560, 768, 24, world=(.10, .07, .05), ws=.5)
    a = cv2.imread(p); a = cv2.GaussianBlur(cv2.bilateralFilter(a, 11, 35, 9), (0, 0), 1.2); g = L.fbm(1024, 1024, 60, 4, 9); g = cv2.resize(g, (a.shape[1], a.shape[0])); yy, xx = np.indices(a.shape[:2]); v = 1 - .55 * np.clip(((xx / a.shape[1] - .5) ** 2 + (yy / a.shape[0] - .5) ** 2) * 3.4, 0, 1); a = np.clip(a * v[..., None] * (.80 + .4 * g[..., None]), 0, 255).astype(np.uint8); cv2.imwrite(L.os.path.join(L.TEX, f"ovalo_{'jesus' if sg < 0 else 'maria'}_col.jpg"), a, [cv2.IMWRITE_JPEG_QUALITY, 92])
if __name__ == "__main__": una(-1); una(1)
