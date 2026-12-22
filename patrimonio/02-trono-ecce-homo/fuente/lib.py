"""Utilidades comunes de Patrimonio 01: mallas en numpy, talla ornamental, texturas PBR y render.
Ejes: X derecha del espectador, -Y hacia el espectador, Z arriba. Metros."""
import math, os
import numpy as np
import bpy
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
TEX = os.path.join(ROOT, "texturas")
os.makedirs(TEX, exist_ok=True)
rng = np.random.default_rng(1603)
QL = 0   # nivel de teselado: 0 maestro, 1 LOD0, 2 LOD1, 3 LOD2
def nd(*v):
    """Valor según el nivel de detalle en curso."""
    return v[min(QL, len(v) - 1)]

# ------------------------------------------------------------------ ruido
def fbm(h, w, base=4, octs=6, seed=0, gain=0.5, aniso=(1, 1)):
    """Ruido fractal que repite en los bordes (para texturas en mosaico)."""
    r = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0
    for o in range(octs):
        ny, nx = base * aniso[0] * 2 ** o, base * aniso[1] * 2 ** o
        ny, nx = int(max(1, min(ny, h))), int(max(1, min(nx, w)))
        g = r.random((ny, nx)).astype(np.float32)
        y = np.arange(h) * ny / h; x = np.arange(w) * nx / w
        y0 = y.astype(int); x0 = x.astype(int)
        fy = (y - y0).astype(np.float32); fx = (x - x0).astype(np.float32)
        fy = fy * fy * (3 - 2 * fy); fx = fx * fx * (3 - 2 * fx)
        y1 = (y0 + 1) % ny; x1 = (x0 + 1) % nx; y0 %= ny; x0 %= nx
        a = g[np.ix_(y0, x0)] * (1 - fx) + g[np.ix_(y0, x1)] * fx
        b = g[np.ix_(y1, x0)] * (1 - fx) + g[np.ix_(y1, x1)] * fx
        out += amp * (a * (1 - fy)[:, None] + b * fy[:, None]); tot += amp; amp *= gain
    return out / tot

def noise3(p, scale=1.0, seed=0):
    """Ruido de valor 3D vectorizado en [0,1]."""
    q = np.asarray(p, float) * scale + seed * 17.13
    i = np.floor(q).astype(np.int64); f = q - i; f = f * f * (3 - 2 * f)
    def h(a, b, c):
        n = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791) ^ (seed * 2654435761 & 0x7fffffff)
        n = (n ^ (n >> 13)) * 1274126177
        return ((n ^ (n >> 16)) & 0xffffff) / 0xffffff
    r = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (f[..., 0] if dx else 1 - f[..., 0]) * (f[..., 1] if dy else 1 - f[..., 1]) * (f[..., 2] if dz else 1 - f[..., 2])
                r = r + w * h(i[..., 0] + dx, i[..., 1] + dy, i[..., 2] + dz)
    return r

def smooth(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def lerp(a, b, t):
    return a + (b - a) * t

# ------------------------------------------------------------------ constructor de mallas
TINTE = {}      # color base de los materiales que solo llevan color por vértice
class MB:
    """Acumula piezas (vértices, caras, material, color, uv) y crea un objeto de Blender."""
    def __init__(s, name):
        s.name = name; s.V = []; s.F = []; s.M = []; s.C = []; s.U = []; s.mats = []; s.n = 0; s.S = []
    def mi(s, mat):
        if mat not in s.mats: s.mats.append(mat)
        return s.mats.index(mat)
    def add(s, v, f, mat, col=(1, 1, 1), uv=None, smooth=True, xf=None):
        v = np.asarray(v, float).reshape(-1, 3)
        if xf is not None:
            m = np.array(xf); v = v @ m[:3, :3].T + m[:3, 3]
            if np.linalg.det(m[:3, :3]) < 0: f = [tuple(reversed(q)) for q in f]
        c = np.asarray(col, float)
        if c.ndim == 1: c = np.tile(c[:3], (len(v), 1))
        c = c[:, :3] * TINTE.get(mat.name, 1.); s.V.append(v); s.C.append(c)
        if uv is None: uv = np.full((len(v), 2), np.nan)
        s.U.append(np.asarray(uv, float))
        k = s.n; m = s.mi(mat)
        s.F.extend([tuple(int(i) + k for i in q) for q in f]); s.M.extend([m] * len(f)); s.S.extend([smooth] * len(f))
        s.n += len(v); return s
    def grid(s, P, mat, col=(1, 1, 1), uv=None, closed_u=False, closed_v=False, smooth=True, xf=None, flip=False):
        """P: (nv, nu, 3)"""
        P = np.asarray(P, float); nv, nu = P.shape[:2]
        F = []
        for j in range(nv if closed_v else nv - 1):
            j1 = (j + 1) % nv
            for i in range(nu if closed_u else nu - 1):
                i1 = (i + 1) % nu
                q = (j * nu + i, j * nu + i1, j1 * nu + i1, j1 * nu + i)
                F.append(q[::-1] if flip else q)
        c = col
        if isinstance(col, np.ndarray) and col.ndim == 3: c = col.reshape(-1, 3)
        return s.add(P.reshape(-1, 3), F, mat, c, None if uv is None else np.asarray(uv).reshape(-1, 2), smooth, xf)
    def obj(s, obj, mat=None, col=None, xf=None):
        """Incorpora un objeto de Blender."""
        me = obj.data; n = len(me.vertices); v = np.empty(n * 3); me.vertices.foreach_get("co", v)
        f = [tuple(p.vertices) for p in me.polygons]
        return s.add(v.reshape(-1, 3), f, mat, (1, 1, 1) if col is None else col, xf=xf)
    def build(s, coll=None, uvscale=1.0, auto=40):
        if not s.V: return None
        V = np.concatenate(s.V); C = np.concatenate(s.C); U = np.concatenate(s.U)
        me = bpy.data.meshes.new(s.name); me.from_pydata(V.tolist(), [], s.F)
        for m in s.mats: me.materials.append(m)
        me.polygons.foreach_set("material_index", s.M); me.polygons.foreach_set("use_smooth", s.S)
        nl = len(me.loops); lv = np.empty(nl, int); me.loops.foreach_get("vertex_index", lv)
        me.update()
        # UV: las dadas o proyección de caja en metros
        uv = U[lv].copy(); bad = np.isnan(uv[:, 0])
        pn = np.empty(len(me.polygons) * 3); me.polygons.foreach_get("normal", pn); pn = np.abs(pn.reshape(-1, 3))
        lt = np.empty(len(me.polygons), int); me.polygons.foreach_get("loop_total", lt)
        ax = np.repeat(pn.argmax(1), lt); p = V[lv]
        bx = np.where((ax == 0)[:, None], p[:, [1, 2]], np.where((ax == 1)[:, None], p[:, [0, 2]], p[:, [0, 1]]))
        uv[bad] = bx[bad] * uvscale; us = np.array([m.get('uvs', 1.0) for m in s.mats])[np.repeat(np.array(s.M), lt)]; uv *= us[:, None]
        l = me.uv_layers.new(name="UVMap"); l.data.foreach_set("uv", uv.ravel())
        a = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.concatenate([np.clip(C, 0, 1) ** 2.2, np.ones((len(C), 1))], 1).ravel())
        me.color_attributes.active_color = a; me.color_attributes.render_color_index = 0
        ob = bpy.data.objects.new(s.name, me); (coll or bpy.context.scene.collection).objects.link(ob)
        if auto:
            try: me.set_sharp_from_angle(angle=math.radians(auto))
            except Exception: pass
        return ob

# ------------------------------------------------------------------ primitivas
def box(mb, x0, x1, y0, y1, z0, z1, mat, col=(1, 1, 1), bev=0.0):
    if bev <= 0:
        v = [(x, y, z) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]
        f = [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]
        return mb.add(v, f, mat, col, smooth=False)
    b = min(bev, (x1 - x0) / 2.01, (y1 - y0) / 2.01, (z1 - z0) / 2.01)
    pr = []
    for z, i in ((z0, b), (z0 + b, 0), (z1 - b, 0), (z1, b)):
        pr.append([(x0 + i, y0 + b, z), (x0 + b, y0 + i, z), (x1 - b, y0 + i, z), (x1 - i, y0 + b, z), (x1 - i, y1 - b, z), (x1 - b, y1 - i, z), (x0 + b, y1 - i, z), (x0 + i, y1 - b, z)])
    P = np.array(pr); mb.grid(P, mat, col, closed_u=True, smooth=False)
    mb.add(P[0], [tuple(range(7, -1, -1))], mat, col, smooth=False); mb.add(P[-1], [tuple(range(8))], mat, col, smooth=False)

def lathe(mb, prof, mat, c=(0, 0, 0), seg=32, col=(1, 1, 1), sx=1, sy=1, fn=None, cap=True, xf=None, arc=None):
    """prof: [(r,z)...] de abajo arriba. fn(theta,k)->factor radial."""
    prof = np.asarray(prof, float); full = arc is None; a0, a1 = arc or (math.pi / 2, 2.5 * math.pi)
    closed = False; seg = min(seg, nd(999, 22, 12, 8))
    th = np.linspace(a0, a1, seg + (0 if closed else 1), endpoint=not closed)
    R = prof[:, 0][:, None] * np.ones_like(th)[None]
    if fn is not None: R = R * np.stack([fn(th, k / (len(prof) - 1)) for k in range(len(prof))])
    P = np.stack([c[0] + R * np.cos(th) * sx, c[1] + R * np.sin(th) * sy, c[2] + prof[:, 1][:, None] + 0 * R], -1)
    L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(prof[:, 0]), np.diff(prof[:, 1])))])
    rm = max(0.02, prof[:, 0].mean())
    uv = np.stack([np.tile(th * rm, (len(prof), 1)), np.tile(L[:, None], (1, len(th)))], -1) if not closed else None
    mb.grid(P, mat, col, uv=uv, closed_u=closed, xf=xf)
    if cap and full:
        for k, rev in ((0, True), (-1, False)):
            if prof[k, 0] > 1e-5:
                f = tuple(range(seg)); mb.add(P[k][:seg], [f[::-1] if rev else f], mat, col, xf=xf)

def frames(P, up=None):
    P = np.asarray(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12
    n = np.array(up if up is not None else ((0, 0, 1) if abs(T[0][2]) < .9 else (1, 0, 0)), float); N = []
    for t in T:
        if up is not None: n = np.array(up, float)
        n = n - t * n.dot(t); L = np.linalg.norm(n)
        if L < 1e-6: n = np.cross(t, (1, .3, .2)); L = np.linalg.norm(n)
        n = n / L; N.append(n)
    N = np.array(N); return T, N, np.cross(T, N)

def tube(mb, P, r, mat, seg=8, col=(1, 1, 1), flat=1.0, up=None, closed=False, twist=0, sec=None, xf=None):
    P = np.asarray(P, float); n = len(P); r = np.broadcast_to(np.asarray(r, float), (n,))
    if QL:
        seg = min(seg, nd(0, 6, 4, 3)); n2 = max(6 if closed else 2, min(n, int(math.ceil(n * nd(1, .5, .28, .16))) + 1))
        if n2 < n:
            t0 = np.linspace(0, 1, n + (1 if closed else 0)); t1 = np.linspace(0, 1, n2 + (1 if closed else 0)); w = lambda a: np.stack([np.interp(t1, t0, np.append(a[:, k], a[0, k]) if closed else a[:, k]) for k in range(a.shape[1])], 1)[:n2]
            if isinstance(col, np.ndarray) and col.ndim == 2 and len(col) == n: col = w(col)
            r = w(np.array(r)[:, None])[:, 0]; P = w(P); n = n2
    T, N, B = frames(P, up); th = np.arange(seg) * 2 * math.pi / seg
    k = np.ones(seg) if sec is None else sec(th)
    a = th[None] + np.linspace(0, twist, n)[:, None]
    Q = P[:, None] + (np.cos(a) * k)[..., None] * N[:, None] * r[:, None, None] * flat + (np.sin(a) * k)[..., None] * B[:, None] * r[:, None, None]
    c = col
    if isinstance(col, np.ndarray) and col.ndim == 2 and len(col) == n: c = np.repeat(col[:, None], seg, 1)
    mb.grid(Q, mat, c, closed_u=True, closed_v=closed, xf=xf)
    if not closed:
        cc = lambda k: c if not (isinstance(c, np.ndarray) and c.ndim == 3) else c[k]
        f = tuple(range(seg)); mb.add(Q[0], [f[::-1]], mat, cc(0), xf=xf); mb.add(Q[-1], [f], mat, cc(-1), xf=xf)

def cr(P, n=8, closed=False):
    """Catmull-Rom por puntos de control."""
    P = np.asarray(P, float); m = len(P)
    Q = np.vstack([P[-1:], P, P[:2]]) if closed else np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    out = []; t = np.linspace(0, 1, n, endpoint=False)[:, None]
    for i in range(m if closed else m - 1):
        a, b, c, d = Q[i:i + 4]
        out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(P[-1:])
    return np.vstack(out)

def resamp(P, n):
    P = np.asarray(P, float); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    t = np.linspace(0, L[-1], n); return np.stack([np.interp(t, L, P[:, k]) for k in range(P.shape[1])], 1)

def sweep_h(mb, path, prof, mat, col=(1, 1, 1), z=0, mats=None):
    """Moldura horizontal: path [(x,y)...] de izquierda a derecha visto de frente (saliente hacia -Y);
    prof [(sal, z)...] de abajo arriba. Ingletes exactos."""
    path = np.asarray(path, float); n = len(path); d = np.diff(path, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]
    nr = np.stack([d[:, 1], -d[:, 0]], 1); off = []
    for i in range(n):
        if i == 0: m = nr[0]
        elif i == n - 1: m = nr[-1]
        else:
            m = nr[i - 1] + nr[i]; m = m / max(1e-6, (m @ m) / 2)
        off.append(m)
    off = np.array(off); prof = np.asarray(prof, float)
    for k in range(len(prof) - 1):
        a, b = prof[k], prof[k + 1]
        if np.allclose(a, b): continue
        for i in range(n - 1):
            q = [(*(path[i] + off[i] * a[0]), z + a[1]), (*(path[i + 1] + off[i + 1] * a[0]), z + a[1]), (*(path[i + 1] + off[i + 1] * b[0]), z + b[1]), (*(path[i] + off[i] * b[0]), z + b[1])]
            mb.add(q, [(0, 1, 2, 3)], mats[k] if mats else mat, col, smooth=False)
    for i, rev in ((0, False), (n - 1, True)):
        base = (*(path[i] + off[i] * 0 - nr[min(i, n - 2)] * .0),)
        q = [(*(path[i] + off[i] * p[0]), z + p[1]) for p in prof]
        q += [(*(path[i] - off[i] * .001), z + prof[-1][1]), (*(path[i] - off[i] * .001), z + prof[0][1])]
        f = tuple(range(len(q))); mb.add(q, [f[::-1] if not rev else f], mat, col, smooth=False)

def ovolo(x0, z0, x1, z1, n=5, concave=False):
    t = np.linspace(0, math.pi / 2, n)
    if concave: return [(x0 + (x1 - x0) * (1 - math.cos(a)), z0 + (z1 - z0) * math.sin(a)) for a in t]
    return [(x0 + (x1 - x0) * math.sin(a), z0 + (z1 - z0) * (1 - math.cos(a))) for a in t]

# ------------------------------------------------------------------ talla dorada
def place(p2, o, rot=0.0, s=1.0, mir=False, u=(1, 0, 0), v=(0, 0, 1)):
    p2 = np.asarray(p2, float) * s
    if mir: p2 = p2 * [-1, 1]
    c, k = math.cos(rot), math.sin(rot); p2 = p2 @ np.array([[c, k], [-k, c]])
    return np.asarray(o, float) + p2[:, :1] * np.asarray(u, float) + p2[:, 1:2] * np.asarray(v, float)

def voluta(turns=1.4, r0=1.0, r1=.12, n=44, a0=0.0, cw=1):
    t = np.linspace(0, 1, n); r = r0 * (r1 / r0) ** t; a = a0 + cw * turns * 2 * math.pi * t
    return np.stack([r * np.cos(a), r * np.sin(a)], 1)

def ese(w=1.0, h=2.0, turns=1.15, n=120):
    """Curva en S con volutas en los extremos (unidad: alto h)."""
    r = w * .32
    a = voluta(turns, r, r * .16, 40, math.pi, -1)[::-1] + [r * .55, h - r]
    b = voluta(turns * .9, r * .8, r * .14, 40, 0, -1) + [w - r * .8 - w * .35, r * .8]
    mid = cr([a[-1], a[-1] + [-.02 * w, -.18 * h], [w * .32, h * .5], b[0] + [.03 * w, .17 * h], b[0]], 10)
    return resamp(np.vstack([a, mid[1:-1], b]), n)

def ce(w=1.0, turns=1.1, n=90, open_=.62):
    r = w * .22
    a = voluta(turns, r, r * .16, 34, math.pi * .5, 1)[::-1]
    b = a[::-1] * [-1, 1]
    A = a + [-w / 2 + r, 0]; B = b + [w / 2 - r, 0]
    mid = cr([A[-1], [-w * .2, w * .22 + r * .4], [w * .2, w * .22 + r * .4], B[0]], 10)
    return resamp(np.vstack([A, mid[1:-1], B]), n)

def hoja(mb, P, w, h, mat, up=(0, -1, 0), lob=0, m=9, col=(1, 1, 1), depth=.35, groove=.3, tip=True, back=True, w0=.35):
    """Hoja/cinta tallada a lo largo de P (n,3): ancho w, relieve h, con lóbulos y nervio."""
    P = np.asarray(P, float); n = len(P)
    if QL:
        m = min(m, nd(0, 5, 3, 3)); n2 = max(4 if tip else 3, min(n, int(math.ceil(n * nd(1, .6, .34, .2))) + 1)); P = resamp(P, n2) if n2 < n else P; h = h if np.ndim(h) == 0 else float(np.mean(h)); n = len(P); lob = lob if n >= 2.6 * lob else 0; back = back and QL < 2
    t = np.linspace(0, 1, n); T, N, B = frames(P, up)
    prof = (w0 + (1 - w0) * np.sin(np.pi * np.clip(t * .8 + .12, 0, 1))) if tip else np.ones(n)
    if tip: prof = prof * np.sqrt(np.clip((1 - t) / .16, 0, 1)) + .02
    W = w * prof / 2; s = np.linspace(-1, 1, m); H = np.broadcast_to(np.asarray(h, float), (n,)) * (.25 + .75 * np.clip(prof, 0, 1))
    if lob:
        ph = t * lob; sc = np.abs(np.sin(np.pi * ph)) ** .6
        edge = 1 - depth * (1 - sc)
        shift = (.5 / max(lob, 1)) * (P[-1] - P[0])
    else: edge = np.ones(n)
    Q = np.empty((n, m, 3))
    for j, q in enumerate(s):
        k = abs(q); e = 1 + (edge - 1) * smooth(.3, 1, k)
        prf = math.sqrt(max(0, 1 - k ** 2.4)) * (1 - groove * math.exp(-(q / .16) ** 2))
        rib = 1 if not lob else (1 - .28 * k * (1 - np.abs(np.sin(np.pi * t * lob)) ** .5))
        Q[:, j] = P + B * (W * q * e)[:, None] + N * (H * prf * rib)[:, None]
    uv = np.stack([np.tile(s[None] * w / 2, (n, 1)), np.tile((t * n * .01)[:, None], (1, m))], -1)
    mb.grid(Q, mat, col, uv=uv)
    if back:
        mb.grid(np.stack([Q[:, 0], P - N * H[:, None] * .15, Q[:, -1]], 1), mat, col, flip=True)

def esfera(mb, c, r, mat, col=(1, 1, 1), nu=14, nv=9, s=(1, 1, 1), fn=None, xf=None):
    nu = min(nu, nd(99, 9, 6, 4)); nv = min(nv, nd(99, 6, 4, 3))
    th = np.linspace(0, 2 * math.pi, nu, endpoint=False); ph = np.linspace(.001, math.pi - .001, nv)
    D = np.stack([np.sin(ph)[:, None] * np.cos(th), np.sin(ph)[:, None] * np.sin(th), np.cos(ph)[:, None] + 0 * th], -1)
    R = r if fn is None else r * fn(D)[..., None]
    mb.grid(np.asarray(c) + D * R * np.asarray(s), mat, col, closed_u=True, flip=True, xf=xf)

def flor(mb, c, r, mat, n=(0, -1, 0), pet=5, rows=2, col=(1, 1, 1), ccol=None, rot=0):
    rows = min(rows, nd(9, 2, 1)); kt, ks = nd(6, 4, 3), nd(5, 3, 3)
    n = Vector(n).normalized(); q = Vector((0, 0, 1)).rotation_difference(n).to_matrix(); q = np.array(q)
    for k in range(rows):
        R = r * (1 - .38 * k)
        for i in range(pet):
            a = rot + (i + .5 * k) * 2 * math.pi / pet; d = np.array([math.cos(a), math.sin(a), 0]); e = np.array([-d[1], d[0], 0])
            t = np.linspace(0, 1, kt); s = np.linspace(-1, 1, ks); w = R * .62 * np.sin(np.pi * np.clip(t * .78 + .1, 0, 1))
            G = d * (R * t)[:, None, None] + e * (w[:, None] * s)[..., None] * .85
            G[..., 2] += R * (.16 + .16 * k) + R * .3 * np.sin(t * 2.4)[:, None] * (.6 + .4 * s ** 2) - R * .1 * t[:, None] ** 3
            mb.grid(G @ q.T + np.asarray(c), mat, col, flip=False)
    esfera(mb, np.asarray(c) + np.array(n) * r * .42, r * .2, mat, ccol or col, 8, 6)

def concha(mb, c, R, mat, rot=0.0, ribs=9, arc=(.05, .95), h=.3, col=(1, 1, 1), u=(1, 0, 0), v=(0, 0, 1), out=(0, -1, 0), nr=9, cup=1):
    """Venera radial: arco de semicírculo superior por defecto."""
    nr = min(nr, nd(99, 5, 4, 3)); na = ribs * nd(6, 4, 2, 2) + 1; a = np.linspace(math.pi * arc[1], math.pi * arc[0], na) + rot; r = np.linspace(.12, 1, nr)
    ph = np.linspace(0, ribs, na); rib = np.abs(np.sin(np.pi * ph)) ** .7
    G = np.empty((nr, na, 3)); u, v, o = (np.asarray(z, float) for z in (u, v, out))
    for j, q in enumerate(r):
        rr = R * q * (1 - .1 * (1 - rib) * q); hh = R * h * (math.sin(q * math.pi * .62) * cup + .45 * rib * q * .5)
        G[j] = np.asarray(c) + u * (rr * np.cos(a))[:, None] + v * (rr * np.sin(a))[:, None] + o * np.broadcast_to(hh, (na,))[:, None]
    mb.grid(G, mat, col)

# ------------------------------------------------------------------ texturas y materiales
def save(name, a):
    import cv2
    a = np.asarray(a); 
    if a.dtype != np.uint8: a = (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)
    p = os.path.join(TEX, name); os.makedirs(os.path.dirname(p), exist_ok=True)
    cv2.imwrite(p, a[..., ::-1] if a.ndim == 3 else a, [cv2.IMWRITE_JPEG_QUALITY, 93]); return p

def normal_from(h, k):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; gy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * k
    n = np.stack([-gx, -gy, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * .5 + .5

def img(path, noncolor=False):
    im = bpy.data.images.load(path, check_existing=True)
    if noncolor: im.colorspace_settings.name = "Non-Color"
    return im

def material(name, color=(1, 1, 1), rough=.5, metal=0., tex=None, nrm=None, orm=None, vcol=False, scale=1.0, sheen=0, alpha=1, emit=None, trans=0, nk=1.0, coat=0, double=False):
    m = bpy.data.materials.get(name)
    if m: return m
    double = double or name.startswith(("MM_Escudo", "MM_Ovalo", "MM_Jaspe", "MM_CordonOro", "MM_PeanaOscura", "MM_Madera"))   # láminas y planos de orientación mixta: el motor descarta las caras traseras
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
    lin = tuple(c ** 2.2 for c in color); b.inputs["Base Color"].default_value = (*lin, 1)
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    b.inputs["Sheen Weight"].default_value = sheen; b.inputs["Transmission Weight"].default_value = trans; b.inputs["Coat Weight"].default_value = coat
    if sheen: b.inputs["Sheen Tint"].default_value = (*[min(1, c + .25) for c in lin], 1); b.inputs["Sheen Roughness"].default_value = .4
    m.use_backface_culling = not double
    if alpha < 1: b.inputs["Alpha"].default_value = alpha
    if emit: b.inputs["Emission Color"].default_value = (*emit[0], 1); b.inputs["Emission Strength"].default_value = emit[1]
    def T(p, nc):
        n = nt.nodes.new("ShaderNodeTexImage"); n.image = img(p, nc); return n
    src = None
    if tex: t = T(tex, False); src = t.outputs["Color"]
    if tex and tex.endswith("png"): nt.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
    if vcol:
        a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"
        if src:
            x = nt.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1
            nt.links.new(src, x.inputs[6]); nt.links.new(a.outputs["Color"], x.inputs[7]); src = x.outputs[2]
        else: src = a.outputs["Color"]; TINTE[name] = np.array(color, float)
    if src: nt.links.new(src, b.inputs["Base Color"])
    if nrm:
        n = nt.nodes.new("ShaderNodeNormalMap"); n.inputs["Strength"].default_value = nk
        nt.links.new(T(nrm, True).outputs["Color"], n.inputs["Color"]); nt.links.new(n.outputs["Normal"], b.inputs["Normal"])
    if orm:
        s = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(T(orm, True).outputs["Color"], s.inputs[0])
        nt.links.new(s.outputs[1], b.inputs["Roughness"]); nt.links.new(s.outputs[2], b.inputs["Metallic"])
    return m

# ------------------------------------------------------------------ escena
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    import addon_utils; addon_utils.enable("cycles", default_set=True)

def coll(name, parent=None):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name); (parent or bpy.context.scene.collection).children.link(c)
    return c

def camera(loc, target, lens=50, ortho=None):
    cd = bpy.data.cameras.new("Cam"); c = bpy.data.objects.new("Cam", cd); bpy.context.scene.collection.objects.link(c)
    c.location = loc; c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); cd.lens = lens; cd.clip_start = .01
    if ortho: cd.type = "ORTHO"; cd.ortho_scale = ortho
    return c

def luz(loc, target, power, size=1.5, color=(1, .93, .82)):
    l = bpy.data.lights.new("Luz", "AREA"); l.energy = power; l.size = size; l.color = color
    o = bpy.data.objects.new("Luz", l); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o

def render(path, cam, w=900, h=1100, spp=32, world=(.32, .33, .36), ws=.55, exposure=0):
    sc = bpy.context.scene; sc.camera = cam; sc.render.engine = "CYCLES"; sc.cycles.samples = spp; sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 5; sc.cycles.device = "CPU"
    if not sc.world: sc.world = bpy.data.worlds.new("W")
    sc.world.use_nodes = True; bg = sc.world.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = (*world, 1); bg.inputs[1].default_value = ws
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = exposure
    sc.render.resolution_x = w; sc.render.resolution_y = h; sc.render.image_settings.file_format = "JPEG"; sc.render.image_settings.quality = 90
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)

def roleo(mb, P, w, h, mat, hojas=9, lado=0, up=(0, -1, 0), largo=2.2, fin=True, seed=0):
    """Tallo acanalado con hojas de acanto que se despegan del canto (talla barroca de roleos)."""
    P = np.asarray(P, float); n = len(P); T, N, B = frames(P, up); r = np.random.default_rng(seed)
    hoja(mb, P, w, h, mat, up=up, tip=False, groove=.55, m=9)
    curv = np.gradient(T, axis=0); sg0 = np.sign((curv * B).sum(1)); sg0[sg0 == 0] = 1
    L_ = np.linalg.norm(np.diff(P, axis=0), axis=1).sum()
    for k in range(hojas):
        t = (k + .6) / hojas; i = int(np.clip(t * (n - 1), 1, n - 2)); s = -sg0[i] if lado == 0 else (lado if lado != 2 else (-1) ** k)
        ln = min(w * largo * (1.0 + .35 * r.random()), L_ * .32); a = P[i] - B[i] * s * -w * .22; d = T[i] * .72 + B[i] * s * .70
        Q = cr([a - T[i] * w * .3, a + d * ln * .38 + N[i] * h * .55, a + d * ln * .72 + B[i] * s * ln * .10 + N[i] * h * .95, a + d * ln * .92 + B[i] * s * ln * .26 + N[i] * h * .55], 5)
        hoja(mb, Q, w * 1.35, h * .75, mat, up=up, lob=5, depth=.6, groove=.6, m=9, w0=.5)
        if k % 3 == 1: esfera(mb, a + N[i] * h * .9 + B[i] * s * w * .3, w * .22, mat, nu=7, nv=5)
