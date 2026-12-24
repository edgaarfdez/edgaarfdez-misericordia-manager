# Piezas comunes para construir clips: registro, esperas, capas, manos con objeto y planificador de pasos.
import functools
from scipy.interpolate import PchipInterpolator
from anim import *
REG = {}


def clip(nombre, cat, desc, ciclo=False, tallas=None, **m):
    def d(f): REG[nombre] = dict(f=f, cat=cat, desc=desc, ciclo=ciclo, tallas=tallas, **m); return f
    return d
@functools.lru_cache(None)
def haz(nombre, t): r = REG[nombre]["f"](t); return r
def quieto_c(t, F): return _quieto(t, F).copia()
def s_(t): return cuerpo(t)["S"]
def curva(F, claves, blando=1.5):
    """Curva suave que pasa por (segundo, valor); valor escalar o vector."""
    x = np.array([k[0] for k in claves], float) * FPS; y = np.array([np.asarray(k[1], float) for k in claves]); q = PchipInterpolator(x, y, axis=0)(np.clip(np.arange(F), x[0], x[-1])); return gaussian_filter1d(q, blando, axis=0, mode="nearest") if blando else q
def onda(F, n=1, fase=0.): return np.sin(2 * np.pi * (n * np.arange(F) / F + fase))
def ruido(F, semilla, arm=4, ciclo=True):
    """Ruido suave y periódico de amplitud 1: evita que las poses mantenidas queden congeladas."""
    r = np.random.default_rng(semilla); return sum(r.normal() / k * np.sin(2 * np.pi * (k * np.arange(F) / F + r.random())) for k in range(1, arm + 1)) / 1.2
def lat(s, n="spine_03"): return s.R[:, IH[n]] @ np.array([1., 0, 0])
def fre(s, n="spine_03"): return s.R[:, IH[n]] @ np.array([0, -1., 0])
def dobla(s, n, g, eje=(1., 0, 0), ref=None):
    """Gira un hueso g grados alrededor de un eje de su propio marco (o del marco de ref)."""
    g = np.broadcast_to(np.asarray(g, float), (s.F,)); s.gira(n, giro(s.R[:, IH[ref or n]] @ np.asarray(eje, float), G(g))); return s
def tronco(s, g, reparto=(.3, .35, .35)):
    """Inclina el tronco hacia delante (positivo) repartido en la columna."""
    for n, k in zip(("spine_01", "spine_02", "spine_03"), reparto): dobla(s, n, np.asarray(g) * k, ref="pelvis")
    return s
def mira(s, arriba=0., lado=0., ladeo=0.):
    """Cabeza: arriba(+)/abajo(-), a su izquierda(+)/derecha(-), ladeo hacia su izquierda (+)."""
    for n, k in (("neck_01", .45), ("head", .55)): dobla(s, n, -np.asarray(arriba, float) * k, ref="spine_03"); dobla(s, n, np.asarray(lado, float) * k, (0, 0, 1.), "spine_03"); dobla(s, n, np.asarray(ladeo, float) * k, (0, 1., 0), "spine_03")
    return s
def pecho(s, x, y, z):
    """Punto unido al pecho: x hacia su izquierda, y hacia delante, z hacia arriba, en metros de talla hombre."""
    v = np.stack(np.broadcast_arrays(np.asarray(x, float), -np.asarray(y, float), np.asarray(z, float)), -1) * s.S; return s.cab("spine_03") + ap(s.R[:, IH["spine_03"]], np.broadcast_to(v, (s.F, 3)))
def dirp(s, *v): v = u3(np.array(v, float)); return s.R[:, IH["spine_03"]] @ np.array([v[0], -v[1], v[2]])
def relaja(s, l=None, a=0.):
    for x in ([l] if l else LADOS): dedos(s, x, (15 + a, 20 + a), (24 + a, 28 + a), (8, 10))
    return s


def cabeza_neutra(s, k=1., arriba=0.):
    """Conserva el movimiento de cabeza de la captura (a escala k) alrededor de una mirada al frente y horizontal."""
    P = s.R[:, IH["pelvis"]]; f = u3((P @ np.array([0, -1., 0])).mean(0) * [1, 1, 0]); obj = base3(np.array([0, 0, 1.]), -f); rest = base3(np.array([0, 0, 1.]), np.array([0, 1., 0])); N = obj @ rest.T @ giro([1., 0, 0], G(-arriba)).reshape(3, 3)
    H = s.R[:, IH["head"]].copy(); m = Q.from_matrix(H).mean().as_matrix(); D = pot(H @ m.T, k); Hn = D @ N; Tn = s.R[:, IH["spine_03"]]; s.R[:, IH["neck_01"]] = inter(Tn, Hn, .45); s.R[:, IH["head"]] = Hn; return s


def espera(t, clave="82_08", a=0., b=5.5, dur=(3.5, 5.2), F=None, cabeza=0., kc=.7, **k):
    """Bucle de estar de pie a partir de una captura tranquila."""
    s = suelo(adapta(clave, t, a, b, sig=.05, cabeza=cabeza, **k).copia()); y = rumbo(s).mean(); s.mundo(giro([0, 0, 1.], -y)); e, i, j = busca_bucle(s, *dur, margen=.1); q = cierra(s, i, j, None); q.pel[:, :2] -= q.pel[:, :2].mean(0) - [0, q.h[1][1]]
    if F: q = ritmo(q, F, True)
    fija_pies(q); cabeza_neutra(q, kc, cabeza); relaja(q); return q


def fija_pies(q, ancho=.25, recta=.9975, centra=True, vaiven=.028):
    """Pies quietos: los dos apoyados todo el bucle, con los tobillos separados `ancho` como mucho y a plomo bajo la cadera, y las rodillas casi rectas.
    vaiven: balanceo máximo de la pelvis en metros; más que eso con los pies quietos obliga a doblar las rodillas."""
    m = q.pel[:, :2].mean(0); dv = q.pel[:, :2] - m; q.pel[:, :2] = m + dv * min(1., vaiven * q.S / max(np.percentile(np.linalg.norm(dv, axis=1), 95), 1e-6))
    X = {l: np.median(q.cab(f"foot_{l}"), 0) for l in LADOS}; c = (X["l"] + X["r"]) / 2; k = min(1., ancho * q.S / max(abs(X["l"][0] - X["r"][0]), 1e-6)); L = np.linalg.norm(q.o[IH["calf_l"]]) + np.linalg.norm(q.o[IH["foot_l"]]); T = {l: q.cab(f"thigh_{l}") for l in LADOS}
    dy = np.mean([T[l][:, 1].mean() for l in LADOS]) - TOBILLO * L - c[1] if centra else 0.
    for l in LADOS: X[l][0] = c[0] + (X[l][0] - c[0]) * k; X[l][1] += dy; X[l][2] = q.h[IH[f"foot_{l}"]][2]
    # la pelvis sube hasta que la pierna que más carga queda casi estirada, sin perder el vaivén
    lib = np.min([np.sqrt(np.maximum((L * recta) ** 2 - ((X[l] - T[l])[:, :2] ** 2).sum(1), 1e-6)) - (T[l][:, 2] - X[l][2]) for l in LADOS], 0); g = -maximum_filter1d(-lib, 9, mode="wrap"); q.pel[:, 2] += np.minimum(np.percentile(lib, 60), gaussian_filter1d(g, 3, mode="wrap"))
    for l in LADOS:
        R = q.R[:, IH[f"foot_{l}"]]; f = R @ np.array([0, -1., 0]); y = np.arctan2(f[:, 0].mean(), -f[:, 1].mean()); Rz = giro([0, 0, 1.], y); pierna(q, l, np.tile(X[l], (q.F, 1)), np.broadcast_to(Rz, (q.F, 3, 3)).copy()); q.R[:, IH[f"ball_{l}"]] = Rz
    return q


@functools.lru_cache(None)
def _quieto(t, F): return espera(t, F=F, kc=.3, cabeza=-2)
def quieto(t, F, seg=None):
    """Base neutra de pie (con respiración y balanceo reales) de F fotogramas; se repite si hace falta."""
    b = _quieto(t, 150); return b.toma(np.arange(F) % 150) if F != 150 else b.copia()
def quieto_ciclo(t, F): return _quieto(t, F).copia() if F >= 100 else ritmo(b_ := _quieto(t, 150), F, True)


SUP = [n for n in HUESOS if n not in ("Root", "pelvis", "objeto") and n.split("_")[0] not in ("thigh", "calf", "foot", "ball")]
BRA = {l: [HUESOS[j] for j in DESC[f"clavicle_{l}"]] for l in LADOS}
def capa(s, sup, w=1., huesos=SUP):
    """Pone la parte alta de `sup` sobre s, en giros locales, con peso w."""
    A, B = s.local(), sup.local(); w = np.broadcast_to(np.asarray(w, float), (s.F,)); j = [IH[n] for n in huesos]; A[:, j] = inter(A[:, j], B[:, j], w[:, None]); s.de_local(A); return s


def agarra(s, l, punto, eje, hacia, polo, radio=.016, w=1., arco=0., k=.085, cierre=(58, 62), clav=.25, pul=(16, 22)):
    """La mano l sujeta una barra que pasa por `punto`. eje: sentido de la barra hacia el lado del pulgar."""
    f0, n0 = marco_mano(s.talla, l); tr = s.h[IH[f"indice_01_{l}"]] - s.h[IH[f"dedos_01_{l}"]]; q = np.sign(np.cross(f0, n0) @ tr); e = u3(np.broadcast_to(np.asarray(eje, float), (s.F, 3))); f = np.broadcast_to(np.asarray(hacia, float), (s.F, 3)); f = u3(f - e * (f * e).sum(1, keepdims=True)); n = q * np.cross(e, f); m = np.asarray(punto) - f * k * s.S - n * (radio + .014 * s.S); mano(s, l, m, f, n, polo, w, arco, clav); dedos(s, l, cierre, cierre, pul, w); return s


def pon_objeto(s, p, e=None, R=None):
    """Hueso `objeto`: posición de agarre y eje vertical propio."""
    s.obj = np.broadcast_to(np.asarray(p, float), (s.F, 3)).copy(); s.R[:, IH["objeto"]] = R if R is not None else entre(np.array([0, 0, 1.]), np.broadcast_to(np.asarray(e, float), (s.F, 3))); return s


def unico(t, clave, a=0., b=None, sig=.025, cabeza=0., pies=True, frente=0, C=None, **k):
    """Acción única a partir de captura: arranca en el origen mirando al frente. frente: fotograma que fija el rumbo."""
    s = suelo(adapta(clave, t, a, b, sig=sig, cabeza=cabeza, **k).copia()); s.mundo(giro([0, 0, 1.], -rumbo(s)[frente])); s.pel[:, :2] -= s.pel[frente, :2] - [0, s.h[1][1]]
    if pies: apoya(s, C=C and contactos(s, *C)); bolas(s)
    relaja(s); return s


def raiz(s, sigma=.18, giro_=True):
    """Saca el desplazamiento a la raíz: trayectoria suavizada de la pelvis y rumbo."""
    p = s.pel[:, :2] - [0, 0]; o = s.h[1][:2]; y = rumbo(s); n = int(sigma * FPS * 4); ext = lambda X: np.concatenate([2 * X[:1] - X[1:n + 1][::-1], X, 2 * X[-1:] - X[-n - 1:-1][::-1]]); g = lambda X: gaussian_filter1d(ext(X), sigma * FPS, axis=0)[n:-n]
    s.yaw = g(y[:, None])[:, 0] if giro_ else np.zeros(s.F); s.yaw = s.yaw - s.yaw[0] * (1 - suave(np.arange(s.F) / 8)); Ry = giro([0, 0, 1.], s.yaw)[:, :2, :2]; r = g(p) - ap(Ry, np.broadcast_to(o, p.shape)); r = r - r[0] * (1 - suave(np.arange(s.F) / 8))[:, None]; s.root = np.c_[r, np.zeros(s.F)]; return s


# ---------- pasos planificados ----------
def pasos(s, plan, cad, alza=.07, ini=None, cab=None):
    """Mueve los pies por una lista de pasos (pie, t0, t1, (x, y, z), rumbo°) y la pelvis por `cad` (curva F×3). s: base con tronco."""
    P = {l: (ini or {}).get(l, (np.r_[s.cab(f"foot_{l}")[0, :2], 0], 0.)) for l in LADOS}; X = {}
    for l in LADOS:
        x, y0 = np.array(P[l][0], float), P[l][1]; pos = np.tile(x, (s.F, 1)); yw = np.full(s.F, float(y0)); pit = np.zeros(s.F)
        for (q, a, b, p, y) in plan:
            if q != l: continue
            i, j = int(a * FPS), int(b * FPS); u = np.clip((np.arange(s.F) - i) / max(j - i, 1), 0, 1); w = suave(u); p = np.array(p, float); sube = p[2] - x[2]; h = alza * s.S + max(sube, 0) * .35 + max(-sube, 0) * .15; arco = h * np.sin(np.pi * np.clip(u, 0, 1)) ** 1.1; wz = suave(np.clip(u * 1.5, 0, 1)) if sube > .02 else suave(np.clip((u - .33) * 1.5, 0, 1)) if sube < -.02 else w; m = np.arange(s.F) >= i; pos[m] = (x + (p - x) * np.c_[w, w, wz])[m]; pos[m, 2] += arco[m]; yw[m] = (y0 + (y - y0) * w)[m]; dy = np.linalg.norm((p - x)[:2]); pit += np.where((u > 0) & (u < 1), 22 * np.sin(np.pi * np.clip(u * 1.7, 0, 1)) * min(dy / .3, 1) - 8 * np.sin(np.pi * np.clip((u - .55) / .45, 0, 1)) * min(dy / .3, 1), 0); x, y0 = p, y
        X[l] = (pos, yw, pit)
    s.pel = np.asarray(cad, float).copy()
    for l in LADOS:
        pos, yw, pit = X[l]; R = giro([0, 0, 1.], G(yw)); R = R @ giro([1., 0, 0], G(pit)); b = puntos_pie(s, l)[1]; Rz = giro([0, 0, 1.], G(yw)); hz = np.array([0, 0, s.h[IH[f"foot_{l}"]][2]]); x = pos + hz; k = np.clip(pit / 6, 0, 1)[:, None]; x = x + k * (ap(Rz, np.broadcast_to(b, x.shape)) - ap(R, np.broadcast_to(b, x.shape))); s._pie = X; pierna(s, l, x, R, .5); s.R[:, IH[f"ball_{l}"]] = R
    return s
