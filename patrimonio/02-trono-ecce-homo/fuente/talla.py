"""Generador de talla barroca. Toda pieza se define en coordenadas locales (u, z, d): u a lo largo del
paño, z altura sobre el moldurón y d saliente hacia fuera. `Rel` las acumula y `emit` las asienta sobre la
superficie curva del canasto, con simetrías. Los trazados proceden de fotografías rectificadas (ver docs)."""
import math
import numpy as np
import lib as L
from lib import cr, resamp
A = np.array

class Rel:
    def __init__(s): s.p = []; s.q = []; s.o = []
    def add(s, V, F, C=None, mat="oro", uv=None):
        V = np.asarray(V, float).reshape(-1, 3); C = np.ones((len(V), 3)) if C is None else np.broadcast_to(np.asarray(C, float), (len(V), 3)); s.p.append((V, F, C, mat, uv)); return s
    def grid(s, G, C=None, mat="oro", flip=False, cu=False, cv=False, uv=None):
        nv, nu = G.shape[:2]; j = np.arange(nv if cv else nv - 1); i = np.arange(nu if cu else nu - 1); J, I = np.meshgrid(j, i, indexing="ij"); J1, I1 = (J + 1) % nv, (I + 1) % nu
        F = np.stack([J * nu + I, J * nu + I1, J1 * nu + I1, J1 * nu + I], -1).reshape(-1, 4); F = F[:, ::-1] if flip else F
        return s.add(G.reshape(-1, 3), F, None if C is None else (C.reshape(-1, 3) if np.ndim(C) == 3 else C), mat, uv)
    def mueve(s, f):
        r = Rel(); r.p = [(f(V), F, C, m, u) for V, F, C, m, u in s.p]
        g = lambda P: f(np.concatenate([P, np.zeros((len(P), 1))], 1))[:, :2]
        r.q = [g(P) for P in s.q]; r.o = [(g(A([o]))[0], k) for o, k in s.o]; return r
    def espejo(s):
        r = Rel(); r.p = [(V * A([-1, 1, 1]), np.asarray(F)[:, ::-1] if len(F) else F, C, m, u) for V, F, C, m, u in s.p]; r.q = [P * A([-1, 1]) for P in s.q]; r.o = [(o * A([-1, 1]), k) for o, k in s.o]; return r
    def __iadd__(s, o): s.p += o.p; s.q += o.q; s.o += o.o; return s
    def emit(s, mb, M, S, sx=1, sy=None, cy=2.09, ruido=0.0, seed=0):
        """S: (n,3)->(n,3). sx=-1 refleja en X; sy=-1 refleja respecto al plano y=cy."""
        e = np.eye(3) * .002; p = np.array([.31, .33, 0.]); B = S(np.stack([p, p + e[0], p + e[1], p + e[2]])); zurdo = np.linalg.det(B[1:] - B[0]) < 0      # el paño lateral invierte la orientación
        inv = (sx < 0) ^ (sy == -1) ^ zurdo
        for V, F, C, m, uv in s.p:
            W = S(V); C = C * (.42 + .58 * L.smooth(-.035, .022, V[:, 2]))[:, None] if m == 'oro' else C
            if ruido: W = W + (L.noise3(W * A([sx, 1, 1]) + (0 if sy != -1 else 7), 22, seed)[:, None] - .5) * 2 * ruido
            W = W * A([sx, 1, 1]); 
            if sy == -1: W = W * A([1, -1, 1]) + A([0, 2 * cy, 0])
            U = np.stack([V[:, 0] + V[:, 2] * .7, V[:, 1] + V[:, 2] * .7], 1) * 2 if uv is None else uv
            mb.add(W, np.asarray(F)[:, ::-1] if inv else F, M[m], C, U)

WK, HK = 1.38, 1.55      # corrección de ancho y resalte tras comparar con las fotos
ORO, SOM = A([1., 1., 1.]), A([.56, .47, .36])       # oro limpio / fondo de talla con bol
def ton(k):                                             # k=1 cresta pulida, 0 fondo
    k = np.clip(np.asarray(k, float), 0, 1)[..., None]; return SOM * (1 - k) + ORO * k

def tang(P):
    T = np.gradient(P, axis=0); return T / (np.linalg.norm(T, axis=1)[:, None] + 1e-12)

def espiral(p, t, c, r0, vueltas=1.25, r1=.22, n=26):
    """Continúa la curva desde p con tangente t girando hacia c (+1 izquierda, -1 derecha)."""
    N = A([-t[1], t[0]]) * c; q = np.linspace(0, 1, n)[1:]; r = r0 * (1 + (r1 - 1) * q ** .85); a = q * vueltas * 2 * math.pi; o = p + N * r0; v0 = -N
    R = np.stack([v0[0] * np.cos(c * a) - v0[1] * np.sin(c * a), v0[0] * np.sin(c * a) + v0[1] * np.cos(c * a)], 1); return o + R * r[:, None], o

SEC = A([(-1, -.45), (-1.0, .55), (-.95, .90), (-.86, 1.0), (-.76, .90), (-.45, .42), (0, .24), (.45, .42), (.76, .90), (.86, 1.0), (.95, .90), (1.0, .55), (1, -.45)])
SECL = A([(-1, -.45), (-.90, .95), (0, .30), (.90, .95), (1, -.45)])
SECLL = A([(-1, -.25), (0, .95), (1, -.25)])
def cinta(R, P2, w, h, v0=None, v1=None, d=0.0, alza=.6, asim=.25, ojo=True, vueltas=1.2, tap=(.30, .30), conv=False):
    """Roleo acanalado con canto doble. v0/v1=(giro, radio) añade voluta en el inicio/final."""
    P = cr(A(P2, float), 10); ojos = []; w *= WK; h *= HK
    if v1: q, o = espiral(P[-1], tang(P)[-1], v1[0], v1[1], vueltas); P = np.vstack([P, q]); ojos.append((o, v1[1]))
    n1 = len(P)
    if v0: q, o = espiral(P[0], -tang(P)[0], v0[0], v0[1], vueltas); P = np.vstack([q[::-1], P]); ojos.append((o, v0[1]))
    Lt = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); n = max(5, int(Lt / (w * L.nd(.20, .34, .75, 1.5)))); P = resamp(P, n); T = tang(P); N = np.stack([-T[:, 1], T[:, 0]], 1); q = np.linspace(0, 1, n)
    lv = [(1.7 * v[1] * 2 * math.pi * vueltas * .62 / Lt if v else .16) for v in (v0, v1)]
    W = np.minimum(L.smooth(0, 1, q / lv[0]) * (1 - tap[0]) + tap[0], L.smooth(0, 1, (1 - q) / lv[1]) * (1 - tap[1]) + tap[1])
    E = np.zeros(n)
    if v0: E = np.maximum(E, 1 - L.smooth(0, lv[0] * 1.1, q))
    if v1: E = np.maximum(E, 1 - L.smooth(0, lv[1] * 1.1, 1 - q))
    S = L.nd(SEC, SEC[[0, 1, 3, 5, 6, 7, 9, 11, 12]], SECL, SECLL).copy()
    if conv == 'gallon': x_ = S[:, 0]; S = np.stack([x_, np.where(np.abs(x_) > .99, np.where(S[:, 1] < 0, S[:, 1], .15), np.sqrt(np.clip(1.04 - x_ ** 2, 0, 1)) * (.80 + .20 * np.abs(np.cos(x_ * math.pi * 1.5))))], 1)
    elif conv: S = np.stack([S[:, 0], np.where(np.abs(S[:, 0]) > .99, S[:, 1], np.sqrt(np.clip(1.02 - S[:, 0] ** 2, 0, 1)))], 1)
    k = 1 + asim * S[:, 0]
    G = np.empty((n, len(S), 3)); G[..., :2] = P[:, None] + N[:, None] * (S[:, 0][None, :, None] * (W * w / 2)[:, None, None]); G[..., 2] = d + E[:, None] * alza * h + h * (.35 + .65 * W)[:, None] * S[:, 1] * np.where(S[:, 1] > .3, k, 1)
    C = np.broadcast_to(ton(np.clip((S[:, 1] - .15) / .7, 0, 1) * .72 + .28 if not conv else .75 + 0 * S[:, 1])[None], G.shape); R.grid(G, C, flip=True)
    R.q.append(P); R.o += ojos
    if ojo:
        for o, r in ojos: rollo(R, o, r * .60, d - .01, d + alza * h + h * .74) if r > .012 else bola(R, (o[0], o[1], d + alza * h + h * .35), r * .62, sz=1.0)
    return P

def bola(R, c, r, sz=1., mat="oro", col=1., nu=None):
    nu = nu or L.nd(16, 10, 6, 4); nv = max(3, nu // 2 + 1); a = np.linspace(0, 2 * math.pi, nu, endpoint=False); b = np.linspace(0, math.pi * .78, nv); G = np.stack([c[0] + r * np.sin(b)[:, None] * np.cos(a), c[1] + r * np.sin(b)[:, None] * np.sin(a), c[2] + r * sz * np.broadcast_to(np.cos(b)[:, None], (nv, nu))], -1); R.grid(G, None if np.isscalar(col) else col, mat, cu=True, flip=True)

def acanto(R, P3, w, h, lob=4, curl=0., w0=.45, punta=5, tono=1., mat="oro", col=None, lado=0, nm=None):
    """Hoja barroca de lóbulos redondeados y gallonados, con nervio hundido y punta vuelta. P3: (u,z,d) por puntos.
    Dibujo tomado de P1130830 y 871: bordes romos, estrías anchas que siguen la hoja y extremo enrollado."""
    P = cr(A(P3, float), 8); lob = max(2, min(lob, 4)); m = L.nd(7, 5, 2, 1); n = max(4, lob * m + 2); P = resamp(P, n); T = tang(P)
    if nm is None:
        N = np.stack([-T[:, 1], T[:, 0], 0 * T[:, 0]], 1); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; B = np.cross(T, N); B *= np.sign(B[:, 2:3] + 1e-9)
    else: B = np.tile(A(nm, float) / np.linalg.norm(nm), (n, 1)); N = np.cross(B, T); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9; B = np.cross(T, N)
    q = np.linspace(0, 1, n); t = np.linspace(-1, 1, L.nd(17, 11, 5, 3)); at = np.abs(t); f = (q * lob) % 1.0; f[-1] = 1.0
    env = (w0 + (1 - w0) * np.sin(np.pi * np.clip(q * .80 + .10, 0, 1))) * np.sqrt(np.clip(1 - np.clip((q - .74) / .26, 0, 1) ** 2, .05, 1))      # punta roma
    lo = np.sqrt(np.clip(np.sin(np.pi * f), 0, 1)); X = t * w / 2 * env[:, None] * (1 - .26 * (1 - lo[:, None]) * at ** 1.6); ade = at ** 1.7 * w * .22 * (1 - q)[:, None]
    fl = .5 + .5 * np.cos(t * math.pi * 3); Hh = h * (.30 + .62 * (1 - at ** 2.6) * (.62 + .38 * fl) + .24 * lo[:, None] * at * (1 - at ** 6) - .30 * np.exp(-(t / .10) ** 2)) * (.40 + .60 * env)[:, None]
    if lado: Hh = Hh + h * .5 * lado * t[None] * env[:, None]
    G = P[:, None] + N[:, None] * X[..., None] + T[:, None] * ade[..., None] + B[:, None] * Hh[..., None]
    vu = L.smooth(.72, 1, q)[:, None]; G = G - B[:, None] * (vu * h * .75)[..., None] - T[:, None] * (vu ** 2 * w * .12)[..., None]      # la punta vuelca hacia el fondo
    if curl: G[..., 2] += (curl * q ** 2.5 * (1 - .5 * vu[:, 0]))[:, None]
    K = np.clip(.30 + .85 * (Hh / h), 0, 1) * (1 - .35 * (1 - lo[:, None]) * at ** 2); C = ton(K) * tono if col is None else A(col) * (.55 + .45 * K[..., None])
    fl = float((np.cross(N, T) * B).sum(1).mean()) < 0; R.grid(G, C, mat, flip=fl); Gb = G[:, [0, len(t) // 2, -1]] - B[:, None] * h * A([.10, .45, .10])[None, :, None]
    if L.QL < 2: R.grid(Gb, SOM if col is None else A(col) * .5, mat, flip=not fl)

def rollo(R, o, r, d0, d1, mat="oro"):
    """Remate cilíndrico de voluta, con la cinta enrollada marcada en la testa (P1130830)."""
    a = np.linspace(0, 2 * math.pi, L.nd(30, 18, 9, 5), endpoint=False); pr = [(1.02, d0), (1.0, d1 - .004), (.93, d1), (.62, d1 - .001), (.55, d1 - .005), (.44, d1 - .005), (.38, d1 + .001), (.12, d1 + .003), (.02, d1 + .003)]; pr = [pr[i] for i in L.nd(range(9), range(9), (0, 1, 2, 4, 6, 8), (0, 2, 8))]
    G = np.stack([np.stack([o[0] + r * k * np.cos(a), o[1] + r * k * np.sin(a), 0 * a + z], 1) for k, z in pr]); C = np.stack([np.broadcast_to(ton(.45 if .4 < k < .6 else 1.), (len(a), 3)) for k, z in pr]); R.grid(G, C, mat, cu=True)

def brotes(R, P, ts, L_, w, h, lado=1, d=.008, lob=4, curl=.012, ab=.55):
    """Hojas que nacen del canto de un roleo y se abren hacia fuera."""
    n = len(P); T = tang(P); w = w * 1.12; h = h * 1.1; L_ = A(L_, float) * .98
    for i, t in enumerate(ts):
        k = int(np.clip(t, 0, 1) * (n - 1)); s = lado if np.isscalar(lado) else lado[i]; g = -1 if (w < 0) else 1; tt = T[k]; N = A([-tt[1], tt[0]]) * s; p = P[k]; l = float(L_) if np.ndim(L_) == 0 else L_[i]
        Q = [p + N * .1 * l, p + tt * .34 * l + N * .20 * l, p + tt * .68 * l + N * (.20 + ab * .45) * l, p + tt * .82 * l + N * (.2 + ab) * l]
        acanto(R, [(*Q[0], d), (*Q[1], d + .010), (*Q[2], d + .014), (*Q[3], d + .010 + curl)], abs(w), h, lob)

def venera(R, c, Rr, h, ribs=9, arc=100, pico=.28, d=0., base=True):
    """Venera abanicada con pico central."""
    na = L.nd(ribs * 8, ribs * 5, ribs * 2, ribs) + 1; nr = L.nd(12, 8, 4, 3); a = np.linspace(-1, 1, na) * math.radians(arc); r = np.linspace(.10, 1, nr); rp = np.cos(np.linspace(-1, 1, na) * math.pi * ribs / 1)   # nervios
    edge = Rr * (1 + pico * np.maximum(0, np.cos(a)) ** 7 + .045 * rp); G = np.empty((nr, na, 3)); G[..., 0] = c[0] + (r[:, None] * edge) * np.sin(a); G[..., 1] = c[1] + (r[:, None] * edge) * np.cos(a)
    G[..., 2] = d + h * (.45 + .30 * r[:, None] ** 2.2) + h * .24 * rp * (r[:, None] ** .8) * (1 - .3 * r[:, None]); C = ton(np.clip(.55 + .45 * rp, 0, 1)[None] * (.5 + .5 * r[:, None])); R.grid(G, C)
    G2 = G[[-1, -1]].copy(); G2[1, :, 2] -= h * .35; R.grid(G2, None); G3 = G.copy(); G3[..., 2] -= h * .35; R.grid(G3, SOM, flip=True) if L.QL < 2 else None
    if base:
        for s in (-1, 1): cinta(R, [(c[0], c[1] - Rr * .06), (c[0] + s * Rr * .22, c[1] - Rr * .02), (c[0] + s * Rr * .42, c[1] - Rr * .10)], Rr * .20, h * .7, v1=(-s, Rr * .14), d=d + h * .1)

def barrido(mb, M, path, prof, mat, cols=None, cerrado=False, uvk=2.0, inv=False):
    """Moldura: path (n,2) con saliente a su derecha -> prof [(o,z)...] con ingletes."""
    P = A(path, float); n = len(P); E = np.roll(P, -1, 0) - P; 
    if not cerrado: E[-1] = E[-2]
    E /= np.linalg.norm(E, axis=1)[:, None] + 1e-12; Np = np.stack([E[:, 1], -E[:, 0]], 1); Na = np.roll(Np, 1, 0)
    if not cerrado: Na[0] = Np[0]
    B = Np + Na; k = (B * Np).sum(1); B = B / np.maximum(k, .35)[:, None]; pr = A(prof, float); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))])
    if cerrado:      # columna de cierre propia, para que la UV no se comprima en el último tramo
        P = np.vstack([P, P[:1]]); B = np.vstack([B, B[:1]]); s = np.append(s, s[-1] + np.linalg.norm(P[-1] - P[-2])); s = s * max(1, round(s[-1] * uvk)) / (s[-1] * uvk); n += 1
    G = np.empty((len(pr), n, 3)); G[..., :2] = P[None] + B[None] * pr[:, 0][:, None, None]; G[..., 2] = pr[:, 1][:, None]; U = np.stack(np.broadcast_arrays(s[None] * uvk, l[:, None] * uvk), -1)
    mb.grid(G, M[mat], (1, 1, 1) if cols is None else np.broadcast_to(A(cols, float)[:, None], G.shape).copy(), U, flip=inv ^ bool(pr[-1, 1] < pr[0, 1]))

def relleno(R, u0, u1, z0, z1, paso=.056, seed=1, prof=-.040, hueco=.75, evita=(), w=.050, L_=.074):
    """Segunda capa: hojarasca menuda entre roleos. Deja abiertos los ojos de las volutas (calado)."""
    if L.QL > 2: return
    r = np.random.default_rng(seed); Q = np.concatenate(R.q); T = np.concatenate([tang(P) for P in R.q]); k = L.nd(1, 1, 1.35); paso = paso * k; w = w * k; L_ = L_ * k; hz = [(o, q) for o, q in R.o if r.random() < hueco]
    for j, z in enumerate(np.arange(z0, z1, paso)):
        for u in np.arange(u0 + (j % 2) * paso / 2, u1, paso):
            p = A([u, z]) + r.normal(0, paso * .16, 2)
            if any(((p[0] - e[0]) / e[2]) ** 2 + ((p[1] - e[1]) / e[3]) ** 2 < 1 for e in evita): continue
            d = np.linalg.norm(Q - p, axis=1); i = d.argmin()
            if any(np.linalg.norm(p - o) < q * 1.35 for o, q in hz): continue
            t = T[i] * (1 if r.random() < .7 else -1); n = (p - Q[i]) / (d[i] + 1e-9); v = t * .75 + n * .65 + r.normal(0, .25, 2); v /= np.linalg.norm(v); m = A([-v[1], v[0]]) * r.choice([-1, 1]); l = L_ * r.uniform(.8, 1.25); a = p - v * l * .45
            P = [(*a, prof), (*(a + v * l * .4 + m * l * .06), prof + .012), (*(a + v * l * .8 + m * l * .16), prof + .015), (*(a + v * l + m * l * .34), prof + .008)]
            acanto(R, P, w * r.uniform(.8, 1.2), .015, 3 + int(r.random() * 2), tono=.92)
