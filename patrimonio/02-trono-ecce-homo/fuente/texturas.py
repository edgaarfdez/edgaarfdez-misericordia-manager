"""Mapas PBR en mosaico: oro bruñido y oro de talla (panes, bol, desgaste), marmolizados."""
import numpy as np, cv2, math
from lib import fbm, save, normal_from, TEX
def ramp(x, a, b): return np.clip((x - a) / (b - a), 0, 1)
def oro(nom, n=2048, base=(255, 226, 152), des=.5, seed=1):
    f1 = fbm(n, n, 4, 7, seed); f2 = fbm(n, n, 24, 5, seed + 1); f3 = fbm(n, n, 96, 3, seed + 2); f1, f2, f3 = [(f - f.min()) / (np.ptp(f) + 1e-9) for f in (f1, f2, f3)]
    r = np.random.default_rng(seed); k = 12; c = n // k; pan = np.zeros((n, n), np.float32); jun = np.zeros((n, n), np.float32)   # panes de ~4 cm con solapes
    for j in range(k + 1):
        for i in range(k + 1):
            y, x = int(j * c + r.integers(-6, 6)), int(i * c + (j % 2) * c / 2 + r.integers(-6, 6)); v = r.normal(0, 1)
            for ox in (0, -n): pan[max(0, y):y + c, max(0, x + ox):max(0, x + ox + c)] = v; cv2.rectangle(jun, (x + ox, y), (x + ox + c, y + c), 1, 1)
    jun = cv2.GaussianBlur(jun, (0, 0), 1.2); wear = ramp(f1 * .55 + f2 * .3 + f3 * .25, .60 - .06 * des, .74) * des; grime = ramp(f2 * .6 + f1 * .4, .5, .85) * .35
    C = np.ones((n, n, 3)) * np.array(base) / 255.; C *= (1 + .022 * pan + .04 * (f2 - .5))[..., None]; C *= (1 - .10 * jun)[..., None]; bol = np.array([.50, .17, .10]); C = C * (1 - wear[..., None] * .55) + bol * wear[..., None] * .55; C *= (1 - grime * np.array([.35, .42, .5])[:, None, None]).transpose(1, 2, 0)
    save(nom + "_col.jpg", np.clip(C, 0, 1)); h = f2 * .5 + f3 * .35 + jun * .06 - wear * .2; save(nom + "_nrm.jpg", normal_from(h, 5.0))
    R = .19 + .13 * f2 + .30 * wear + .16 * grime + .03 * jun; Mt = 1 - .45 * wear; save(nom + "_orm.jpg", np.stack([np.ones_like(R), np.clip(R, 0, 1), Mt], -1))
def marmol(nom, base, vena, n=2048, nv=26, seed=3, fuerza=1., halo=1.):
    """Marmolizado pintado: fondo oscuro con venas blancas ramificadas y halo, como en las columnas."""
    r = np.random.default_rng(seed); f = fbm(n, n, 5, 6, seed); f = (f - f.min()) / np.ptp(f); g = fbm(n, n, 60, 4, seed + 4); g = (g - g.min()) / np.ptp(g); V = np.zeros((n, n), np.float32)
    def rama(x, y, a, L, w, niv):
        p = [(x, y)]; 
        for _ in range(int(L / 14)): a += r.normal(0, .26); a = a * .93 + .07 * rama.a0; x += 14 * math.cos(a); y += 14 * math.sin(a); p.append((x, y))
        for ox in (0, -n, n):
            for oy in (0, -n, n):
                q = np.array(p) + [ox, oy]
                if q.max(0).min() < 0 or q.min(0).max() > n: continue
                for i in range(len(q) - 1): cv2.line(V, tuple(int(t) for t in q[i]), tuple(int(t) for t in q[i + 1]), float(.35 + .65 * w / 5), max(1, int(w * (1 - .6 * i / len(q)) + r.random())), cv2.LINE_AA)
        if niv: 
            for i in r.integers(2, len(p), 3): rama(*p[i], a + r.choice([-1, 1]) * r.uniform(.35, .8), L * r.uniform(.25, .5), w * .55, niv - 1)
    for _ in range(nv): rama.a0 = r.uniform(.15, .75) * r.choice([1, 1, -1]); rama(r.uniform(0, n), r.uniform(0, n), rama.a0, r.uniform(500, 1200), r.uniform(2.5, 6), 2)
    H = cv2.GaussianBlur(V, (0, 0), 16) * 2.6 + cv2.GaussianBlur(V, (0, 0), 5) * .8; v = np.clip(V * .85 * (.6 + .6 * f) + H * .30 * halo, 0, 1) * fuerza
    C = np.array(base)[None, None] * (.65 + .6 * f + .25 * (g - .5))[..., None]; C = C * (1 - v[..., None]) + np.array(vena) * v[..., None]; save(nom + "_col.jpg", np.clip(C, 0, 1))
def vetas(nom, base, vena, n=2048, nv=7, seed=3, fuerza=1.):
    """Marmolizado de las columnas: fondo gris negro y vetas crema gruesas, sinuosas, casi horizontales y ramificadas (fotos web 2026)."""
    r = np.random.default_rng(seed); f = fbm(n, n, 4, 6, seed); f = (f - f.min()) / np.ptp(f); g = fbm(n, n, 60, 4, seed + 4); g = (g - g.min()) / np.ptp(g); V = np.zeros((n, n), np.float32); x = np.arange(0, n + 1, 8)
    def onda(a, k0): return sum(a / (k ** 1.05) * np.sin(2 * math.pi * k * x / n + r.uniform(0, 6.28)) * r.uniform(.6, 1.2) for k in range(k0, 26))
    for i in range(nv):
        y0 = (i + r.uniform(.2, .8)) * n / nv; b = onda(62, 1)
        for s in range(r.integers(3, 5)):
            sep = 0 if s == 0 else 70 * np.abs(np.sin(math.pi * r.integers(1, 3) * x / n + r.uniform(0, 3))) * r.choice([-1, 1]) * r.uniform(.5, 1.3); y = y0 + b + sep + onda(16, 3); w = (7 if s == 0 else 3.2) * (.45 + .75 * np.abs(np.sin(2 * math.pi * r.integers(1, 3) * x / n + r.uniform(0, 6)))) + .8; lum = .60 + .40 * np.abs(np.sin(math.pi * r.integers(1, 4) * x / n + r.uniform(0, 3)))
            for oy in (-n, 0, n):
                for j in range(len(x) - 1): cv2.line(V, (int(x[j]), int(y[j] + oy)), (int(x[j + 1]), int(y[j + 1] + oy)), float(lum[j]), max(1, int(w[j])), cv2.LINE_AA)
        for _ in range(9):      # ramales
            j = r.integers(0, len(x)); px, py, a = float(x[j]), float(y0 + b[j]), r.choice([-1, 1]) * r.uniform(.15, .75); w = r.uniform(1.5, 4.5)
            for k in range(r.integers(14, 34)):
                a += r.normal(0, .28); qx, qy = px + 13 * math.cos(a), py + 13 * math.sin(a); w = max(1, w * .96)
                for ox in (-n, 0, n):
                    for oy in (-n, 0, n): cv2.line(V, (int(px + ox), int(py + oy)), (int(qx + ox), int(qy + oy)), .8, int(w), cv2.LINE_AA)
                px, py = qx, qy
    W = np.tile(V, (3, 3))[n - 64:2 * n + 64, n - 64:2 * n + 64]; H = cv2.GaussianBlur(W, (0, 0), 12)[64:-64, 64:-64]; v = np.clip(cv2.GaussianBlur(W, (0, 0), 1.0)[64:-64, 64:-64] * (.72 + .4 * g) + H * .40, 0, 1) * fuerza
    C = np.array(base)[None, None] * (.70 + .6 * f + .2 * (g - .5))[..., None]; C = C * (1 - v[..., None]) + np.array(vena) * v[..., None]; save(nom + "_col.jpg", np.clip(C, 0, 1))
if __name__ == "__main__":
    oro("oro_talla", des=.22, seed=1); oro("oro_liso", des=.12, seed=9, base=(255, 229, 160))
    vetas("marmol", (.085, .10, .105), (.86, .82, .70), seed=5); vetas("tablero", (.12, .13, .14), (.66, .66, .60), nv=6, seed=8, fuerza=.62); vetas("fractura", (.36, .36, .33), (.90, .87, .76), nv=9, seed=12, fuerza=.8)
