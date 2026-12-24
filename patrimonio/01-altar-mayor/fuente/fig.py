"""Imaginería: figura base (malla CC0 de MakeHuman) posada, policromada y vestida con paños tallados."""
import math, os
import numpy as np, bpy
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
import lib as L, mh
from lib import MB, cr, resamp, tube, hoja, esfera, smooth, noise3
A = np.array
REG = [("head", ("head", "jaw", "eye", "orbic", "ocul", "levator", "oris", "risor", "special", "temporal", "tongue")), ("neck", ("neck",)), ("hand", ("wrist", "finger", "metacarp")), ("fore", ("lowerarm",)),
       ("upper", ("upperarm", "shoulder", "clavicle")), ("foot", ("foot", "toe")), ("shin", ("lowerleg",)), ("thigh", ("upperleg", "pelvis")), ("torso", ("spine", "breast", "root"))]

class Fig:
    def __init__(s, name, h, gender=1., age=.5, muscle=.5, weight=.45, prop=.7, tg=None, sub=0, height=.5, ajuste=None):
        s.name, s.h, s.sub = name, h, min(sub, L.nd(9, 1, 1, 0)); s.b = mh.Base(); s.b.macro(gender=gender, age=age, muscle=muscle, weight=weight, height=height, proportions=prop)
        for k, w in (tg or {}).items(): s.b.target(k, w)
        if ajuste: mh.ajustar_rostro(s.b, *ajuste)
        s.o, s.arm = s.b.build(name); z = A([v.co.z for v in s.o.data.vertices]); s.H = z.max() - z.min(); s.z0 = z.min()
        s.P = lambda n: A(mh.head_of(s.arm, n)); s.T = lambda n: A(mh.tail_of(s.arm, n))
    def sh(s): return (s.P("upperarm01.L") + s.P("upperarm01.R")) / 2
    def hip(s): return (s.P("upperleg01.L") + s.P("upperleg01.R")) / 2
    def brazo(s, side, to, codo=(.6, .5, -.6), rel="sh", mano=None, giro=0):
        """Mano a `to` (unidades de altura de figura) relativo al hombro propio."""
        sx = 1 if side == "L" else -1; o = s.P(f"upperarm01.{side}"); t = o + A([sx * to[0], to[1], to[2]]) * s.H
        mh.ik2(s.arm, f"upperarm01.{side}", f"lowerarm01.{side}", t, o + A([sx * codo[0], codo[1], codo[2]]) * s.H, upper2=f"upperarm02.{side}", lower2=f"lowerarm02.{side}")
        if mano is not None: mh.aim(s.arm, f"wrist.{side}", (sx * mano[0], mano[1], mano[2]), giro)
    def pierna(s, side, to, rod=(.0, -1, .2)):
        sx = 1 if side == "L" else -1; o = s.P(f"upperleg01.{side}"); t = o + A([sx * to[0], to[1], to[2]]) * s.H
        mh.ik2(s.arm, f"upperleg01.{side}", f"lowerleg01.{side}", t, o + A([sx * rod[0], rod[1], rod[2]]) * s.H, upper2=f"upperleg02.{side}", lower2=f"lowerleg02.{side}")
    def gira(s, b, ax, d): mh.rotate(s.arm, b, ax, d)
    def dedos(s, side, c=.25, th=.15): mh.finger_curl(s.arm, side, (0, c, c, c * 1.1, c * 1.2), th)
    def orienta_cabeza(s, fr, up=(0, 0, 1)):
        """Gira el hueso de la cabeza hasta que el rostro mire a `fr` con la vertical `up`."""
        f = A(fr, float); f /= np.linalg.norm(f); x = np.cross(A(up, float), f); x = -x / np.linalg.norm(x) * -1; u = np.cross(f, x); D = Matrix(np.stack([x, -f, u], 1).tolist())
        for _ in range(3):
            pb = s.arm.pose.bones["head"]; bpy.context.view_layer.update(); c = (pb.matrix @ pb.bone.matrix_local.inverted()).to_3x3(); q = (D @ c.inverted()).to_quaternion(); ax, an = q.to_axis_angle(); mh.rotate(s.arm, "head", ax, math.degrees(an))
    def cerrar(s, asiento=None):
        """Fija la pose y pasa a numpy a la escala final (base en z=0, centro de cadera en x=y=0)."""
        J = {b.name: (A(b.head), A(b.tail)) for b in s.arm.pose.bones}; bpy.context.view_layer.update(); o = s.o; me = o.data; nv = len(me.vertices)
        names = [g.name for g in o.vertex_groups]; rg = []
        for v in me.vertices:
            w = {}
            for g in v.groups:
                n = names[g.group].lower(); r = next((r for r, ks in REG if any(n.startswith(k) or k in n for k in ks)), "torso"); w[r] = w.get(r, 0) + g.weight
            rg.append(max(w, key=w.get) if w else "head")
        pt = A([p.value for p in me.attributes["parte"].data]); 
        dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).to_mesh(); co = np.empty(nv * 3); e.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
        r0 = np.empty(nv * 3); me.vertices.foreach_get("co", r0); r0 = r0.reshape(-1, 3); F = [tuple(p.vertices) for p in me.polygons]; fp = pt
        uvl = me.uv_layers["UVMap"].data; UV = np.empty(len(uvl) * 2); uvl.foreach_get("uv", UV); s.UVl = UV.reshape(-1, 2)
        k = s.h / s.H; zf = co[:, 2].min(); c = A([0, 0, zf]) if asiento is None else asiento
        s.k = k; s.V = (co - c) * k; s.F = F; s.fp = fp; s.rg = A(rg); s.J = {n: ((a - c) * k, (b - c) * k) for n, (a, b) in J.items()}
        vp = np.zeros(nv, int)
        for f, p in zip(F, fp):
            for i in f: vp[i] = max(vp[i], p)
        # orientación exacta de la cabeza: ajuste rígido (Kabsch) entre la pose neutra y la final
        ey = np.isin(vp, (1, 2)); hm = (np.array(rg) == "head") & (r0[:, 2] > r0[ey][:, 2].mean() - .02); p, q = r0[hm] - r0[hm].mean(0), co[hm] - co[hm].mean(0); U_, _, Vt = np.linalg.svd(p.T @ q); D_ = np.diag([1, 1, np.sign(np.linalg.det(U_ @ Vt))]); s.RH = (U_ @ D_ @ Vt).T
        s.vp = vp; bpy.data.objects.remove(s.arm); bpy.data.objects.remove(o)
        s.rw = {r: (s.rg == r).astype(float) for r in dict(REG)}
        if s.sub:
            me = bpy.data.meshes.new("s"); me.from_pydata(s.V.tolist(), [], s.F); a = me.attributes.new("p", "INT", "FACE"); a.data.foreach_set("value", s.fp); u = me.uv_layers.new(name="UVMap"); u.data.foreach_set("uv", s.UVl.ravel()); ro = sorted(set(s.rg)); q = bpy.data.objects.new("s", me); bpy.context.scene.collection.objects.link(q)
            W = np.stack([(s.rg == r).astype(float) for r in ro], 1); VP = np.stack([(s.vp == i).astype(float) for i in range(6)], 1)
            for i in range(len(ro)): me.attributes.new(f"r{i}", "FLOAT", "POINT").data.foreach_set("value", W[:, i])
            m = q.modifiers.new("s", "SUBSURF"); m.levels = s.sub; m.render_levels = s.sub; bpy.context.view_layer.update(); e = q.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); n = len(e.vertices); v = np.empty(n * 3); e.vertices.foreach_get("co", v); s.V = v.reshape(-1, 3); s.F = [tuple(p.vertices) for p in e.polygons]; w = np.empty((n, len(ro)))
            for i in range(len(ro)): t = np.empty(n); e.attributes[f"r{i}"].data.foreach_get("value", t); w[:, i] = t
            s.rw = {r: w[:, i] for i, r in enumerate(ro)}; s.rg = A(ro)[w.argmax(1)]; fp = np.empty(len(s.F), int); e.attributes["p"].data.foreach_get("value", fp); s.fp = fp; uv = np.empty(len(e.loops) * 2); e.uv_layers["UVMap"].data.foreach_get("uv", uv); s.UVl = uv.reshape(-1, 2); vp = np.zeros(n, int); L4 = A([f for f in s.F]); 
            for i in range(4): np.maximum.at(vp, L4[:, i], fp)
            s.vp = vp; bpy.data.objects.remove(q)
        s.N = normales(s.V, s.F); s.cara(); return s
    def j(s, n, t=0): return s.J[n][t]
    def cara(s):
        e = [s.V[s.vp == p].mean(0) for p in (1, 2)]; s.eL, s.eR = e; s.er = np.linalg.norm(s.V[s.vp == 1] - e[0], axis=1).mean()
        # marco de la cabeza: x (izquierda de la figura), f (frente), u (arriba)
        s.x, s.f, s.u = s.RH @ A([1., 0, 0]), s.RH @ A([0, -1., 0]), s.RH @ A([0, 0, 1.])
        s.em = (e[0] + e[1]) / 2; s.ed = np.linalg.norm(e[0] - e[1]); q = s.V[np.isin(s.vp, (3, 4))]; s.bo = q.mean(0) if len(q) else s.em - s.u * s.ed
        s.hc = s.em - s.f * s.ed * 1.45 + s.u * s.ed * .35
        s.hb = BVHTree.FromPolygons(s.V.tolist(), [f for f, p in zip(s.F, s.fp) if p == 0 and all(s.rg[i] in ("head", "neck") for i in f)])
        s.bv = BVHTree.FromPolygons(s.V.tolist(), [f for f, p in zip(s.F, s.fp) if p == 0])
        # punta de la nariz y labios
        l = (s.V - s.em) @ A([s.x, s.f, s.u]).T / s.ed; s.loc = l
        m = (s.vp == 0) & (np.abs(l[:, 0]) < .3) & (l[:, 2] < -.2) & (l[:, 2] > -1.1) & (s.rg == "head"); s.nz = l[m][l[m][:, 1].argmax()] if m.any() else A([0, .5, -.6])
    def hd(s, p): return s.em + (s.x * p[0] + s.f * p[1] + s.u * p[2]) * s.ed

def normales(V, F):
    N = np.zeros_like(V)
    Q = A([f if len(f) == 4 else (*f, f[2]) for f in F]); n = np.cross(V[Q[:, 2]] - V[Q[:, 0]], V[Q[:, 3]] - V[Q[:, 1]])
    for i in range(4): np.add.at(N, Q[:, i], n)
    return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)

def pintar(s, tono=(.86, .67, .56), labio=(.62, .25, .22), iris=(.24, .15, .08), ceja=(.27, .16, .09), mej=.45, cej=.10):
    """Policromía por vértice de carnes, labios, cejas y ojos."""
    C = np.tile(A(tono), (len(s.V), 1)); l = s.loc; hd = s.rg == "head"; mz = ((s.bo - s.em) @ s.u) / s.ed
    mix = lambda C, c, w: C * (1 - w[:, None]) + A(c) * w[:, None]
    fr = smooth(-.55, -.1, l[:, 1])
    ch = np.exp(-(((np.abs(l[:, 0]) - .62) / .34) ** 2 + ((l[:, 2] + .62) / .32) ** 2)) * hd * fr; C = mix(C, (.80, .42, .34), ch * mej)
    C = mix(C, (.72, .40, .33), .28 * np.exp(-((l[:, 0] / .2) ** 2 + ((l[:, 2] - s.nz[2]) / .2) ** 2)) * hd * fr)
    li = np.exp(-(np.abs(l[:, 0]) / .37) ** 6) * np.exp(-(np.abs(l[:, 2] - mz) / .125) ** 6) * hd * smooth(-.15, .1, l[:, 1]); C = mix(C, labio, li * .85)
    bx = np.abs(l[:, 0]); by = .37 + cej * (.55 - bx) + .09 * np.sin(np.clip((bx - .2) / .75, 0, 1) * math.pi); ce_ = np.exp(-((l[:, 2] - by) / .042) ** 2) * smooth(.14, .24, bx) * (1 - smooth(.86, 1.0, bx)) * hd * fr; C = mix(C, ceja, np.clip(ce_ * 1.0, 0, .85))
    oj = np.exp(-(((bx - .5) / .34) ** 2 + ((l[:, 2]) / .17) ** 2) ** 2) * hd * fr; C = mix(C, (.62, .38, .32), oj * .35)
    ha = np.isin(s.rg, ("hand", "foot")); C = mix(C, (.80, .50, .42), .22 * ha * noise3(s.V, 60 / max(.2, s.h), 3))
    C *= (.95 + .1 * noise3(s.V, 14 / s.h, 5))[:, None]
    for p, c in ((1, s.eL), (2, s.eR)):
        m = s.vp == p; d = (s.V[m] - c) / s.er; q = np.arccos(np.clip(d @ s.f / np.linalg.norm(d, axis=1), -1, 1)); K = np.tile(A([.90, .87, .82]), (m.sum(), 1)); K[q < s.__dict__.get('ir', .55)] = iris; K[q < s.__dict__.get('ir', .55) * .42] = (.03, .02, .02); C[m] = K
    m = np.isin(s.vp, (3, 4)); C[m] = (.88, .84, .74); C[s.vp == 5] = (.55, .22, .2)
    return C

def aligera(V, F, C, ratio, peso=None):
    """Reduce una cáscara orgánica conservando el color por vértice (niveles de juego)."""
    if ratio >= 1 or len(F) < 60: return V, F, C
    me = bpy.data.meshes.new("a"); me.from_pydata(np.asarray(V).tolist(), [], F); c = me.color_attributes.new("c", "FLOAT_COLOR", "POINT"); C = np.broadcast_to(np.asarray(C, float), (len(V), 3)); c.data.foreach_set("color", np.concatenate([C, np.ones((len(C), 1))], 1).ravel()); o = bpy.data.objects.new("a", me); bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new("d", "DECIMATE"); m.ratio = ratio
    if peso is not None:
        g = o.vertex_groups.new(name="d"); [g.add([i], float(w), "REPLACE") for i, w in enumerate(peso)]; m.vertex_group = "d"; m.vertex_group_factor = 1.0
    bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); n = len(e.vertices); W = np.empty(n * 3); e.vertices.foreach_get("co", W); K = np.empty(n * 4); e.color_attributes["c"].data.foreach_get("color", K); G = [tuple(p.vertices) for p in e.polygons]; bpy.data.objects.remove(o); return W.reshape(-1, 3), G, K.reshape(-1, 4)[:, :3]

def carnes(mb, s, M, C, ver, ojo="poli"):
    """Añade la piel visible: ver(region, V)->máscara de vértices."""
    m = ver(s.rg, s.V) | (s.vp > 0); 
    for parts, mt in (((0, 5), "poli"), ((3, 4), "poli"), ((1, 2), "ojo")):
        F = [f for f, p in zip(s.F, s.fp) if p in parts and any(m[i] for i in f)]
        if not F: continue
        u = np.unique(np.concatenate([list(f) for f in F])); r = np.full(len(s.V), -1); r[u] = np.arange(len(u)); Vu, Fu, Cu = s.V[u], [tuple(r[i] for i in f) for f in F], C[u]
        if L.QL and mt == "poli": Vu, Fu, Cu = aligera(Vu, Fu, Cu, L.nd(1, .20, .07, .035), np.where(s.rg[u] == "head", .15, 1.0) if parts == (0, 5) else None)
        mb.add(Vu, Fu, M[mt], Cu)

def ropa(mb, s, sel, off, mat, col, fold=.0, fr=14, seed=0, dirv=(0, 0, 1), esc=1.0, borde=None):
    """Prenda ceñida: cáscara de la malla con pliegues tallados. sel(rg,V)->máscara."""
    m = sel(s.rg, s.V) & (s.vp == 0); F = [f for f, p in zip(s.F, s.fp) if p == 0 and all(m[i] for i in f)]
    if not F: return
    u = np.unique(np.concatenate([list(f) for f in F])); r = np.full(len(s.V), -1); r[u] = np.arange(len(u)); F = [tuple(r[i] for i in f) for f in F]
    me = bpy.data.meshes.new("t"); V = s.V[u]; o_ = off(s.rg[u], V) if callable(off) else np.full(len(u), off); me.from_pydata((V + s.N[u] * o_[:, None]).tolist(), [], F); ob = bpy.data.objects.new("t", me); bpy.context.scene.collection.objects.link(ob)
    if fold: md = ob.modifiers.new("s", "SUBSURF"); md.levels = min(1 + (s.h > 1.2), L.nd(9, 1, 0)); bpy.context.view_layer.update()
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); W = np.empty(len(e.vertices) * 3); e.vertices.foreach_get("co", W); W = W.reshape(-1, 3); G = [tuple(p.vertices) for p in e.polygons]; n = normales(W, G)
    if fold:
        d = A(dirv, float); d /= np.linalg.norm(d); q = W / s.h; a = q @ d * fr + 3.2 * (noise3(q, 5, seed) - .5) + 1.4 * (noise3(q, 13, seed + 1) - .5); w = np.abs(np.sin(a * math.pi)) ** .8; W = W + n * ((w - .35) * fold * (.45 + noise3(q, 4, seed + 2)))[:, None]
    c = col(W) if callable(col) else col; bpy.data.objects.remove(ob); mb.add(*((W, G, mat, c) if not L.QL else (lambda q: (q[0], q[1], mat, q[2]))(aligera(W, G, c, L.nd(1, .16, .16, .07)))))
    if borde is not None:   # galón en el canto abierto
        from collections import Counter
        ed = Counter(); 
        for f in G:
            for i in range(len(f)): ed[tuple(sorted((f[i], f[(i + 1) % len(f)])))] += 1
        be = [k for k, v in ed.items() if v == 1]; ad = {}
        for a, b in be: ad.setdefault(a, []).append(b); ad.setdefault(b, []).append(a)
        seen = set()
        for st in ad:
            if st in seen: continue
            lp = [st]; seen.add(st)
            while True:
                nx = [x for x in ad[lp[-1]] if x not in seen]
                if not nx: break
                lp.append(nx[0]); seen.add(nx[0])
            if len(lp) > 8: P = W[lp]; P = (P + np.roll(P, 1, 0) + np.roll(P, -1, 0)) / 3; tube(mb, P, borde[0], borde[1], 6, closed=True)

def falda(mb, s, z1, z0, mat, col, off=.012, vuelo=.10, n=13, amp=.018, seg=108, rows=26, seed=0, eje=None, onda=.0, galon=None, regs=("thigh", "shin", "torso", "foot"), abre=None, barr=(0, 0), hem=0, forro=None):
    """Falda/túnica con caída: envuelve el cuerpo por proyección radial y cuelga con pliegues que se abren hacia abajo."""
    seg = int(seg * L.nd(1, .66, .4, .3)); rows = max(5, int(rows * L.nd(1, .55, .35, .25))); fs = [f for f, p in zip(s.F, s.fp) if p == 0 and all(s.rg[i] in regs for i in f)]; bv = BVHTree.FromPolygons(s.V.tolist(), fs); h = s.h
    hp = (s.J["upperleg01.L"][0] + s.J["upperleg01.R"][0]) / 2; wp = s.J["spine04"][0]; e0 = wp if eje is None else A(eje[0]); e1 = hp * [1, 1, 0] if eje is None else A(eje[1])
    th = np.linspace(0, 2 * math.pi, seg, endpoint=False) - math.pi / 2; R = np.zeros((rows, seg)); P = np.zeros((rows, seg, 3)); prev = None; rg = np.random.default_rng(seed)
    for k in range(rows):
        t = k / (rows - 1); z = z1 + (z0 - z1) * t; q = np.clip((e0[2] - z) / max(1e-6, e0[2] - e1[2]), 0, 1); c = e0 + (e1 - e0) * q; r = np.zeros(seg)
        for i, a in enumerate(th):
            d = Vector((math.cos(a), math.sin(a), 0)); hit = bv.ray_cast(Vector((c[0], c[1], z)) + d * h, -d, h); r[i] = h - hit[3] if hit[0] is not None else 0
        # envolvente convexa suave en planta
        X = np.stack([r * np.cos(th), r * np.sin(th)], 1); D = np.stack([np.cos(th), np.sin(th)], 1); sup = (X @ D.T).max(0); r = .75 * sup + .25 * np.maximum.reduce([np.roll(r, i) for i in range(-4, 5)]); K = np.exp(-(np.arange(-6, 7) / 3.) ** 2); K /= K.sum(); r = np.convolve(np.r_[r[-6:], r, r[:6]], K, "valid") + off * h
        if prev is not None: r = np.maximum(r, prev - .06 * abs(z1 - z0) / rows * 3)
        prev = r; R[k] = r; P[k, :, :2] = c[:2]; P[k, :, 2] = z
    t = np.linspace(0, 1, rows)[:, None]; R = R + vuelo * h * t ** 1.5
    jit = np.interp(th, np.linspace(-math.pi / 2, 1.5 * math.pi, n + 1), np.r_[(j := np.cumsum(.55 + rg.random(n)) * 0 + np.arange(n) + .45 * (rg.random(n) - .5)), j[0] + n]); drift = .35 * np.sin(t * 2.2 + 3 * np.cos(th)[None]) * t
    sec = L.lerp(.6, 1.0, noise3(np.stack([np.cos(th) * 1.5, np.sin(th) * 1.5, 0 * th], 1), 1.7, seed)); f = np.abs(np.sin((jit[None] + drift) * math.pi)) ** .75; f2 = np.abs(np.sin((jit[None] * 2.3 + drift * 2 + .3) * math.pi)) ** .8
    R = R + h * amp * (smooth(0, .3, t) * .8 + .2) * (.35 + .9 * t) * ((f - .5) * 1.6 * sec[None] + .35 * (f2 - .5))
    P[..., 0] += R * np.cos(th); P[..., 1] += R * np.sin(th); P[..., 0] += barr[0] * h * t ** 2; P[..., 1] += barr[1] * h * t ** 2
    P[-1, :, 2] += hem * h * np.sin(jit * math.pi * 2); 
    if onda: P[..., 2] += onda * h * t * np.cos(th)[None]
    c = col(P.reshape(-1, 3), np.repeat(t, seg, 1).ravel()).reshape(rows, seg, 3) if callable(col) else col
    uv = np.stack([np.tile(np.linspace(0, 2 * math.pi, seg) * R.mean(), (rows, 1)), P[..., 2]], -1)
    if abre is None:
        mb.grid(P, mat, c, uv=uv, closed_u=True, flip=True); mb.grid(P - 0 * P + np.stack([-np.cos(th) * .003 * h, -np.sin(th) * .003 * h, 0 * th], -1)[None], mat, forro or c, closed_u=True)
        if galon: tube(mb, P[-1], galon[0], galon[1], 6, closed=True)
    else:
        a0, a1 = abre; ix = [i for i in range(seg) if not (a0 < math.degrees(th[i]) % 360 < a1)]; k = max(range(len(ix)), key=lambda q: (ix[(q + 1) % len(ix)] - ix[q]) % seg); ix = ix[k + 1:] + ix[:k + 1]; Q = P[:, ix]; cc = c[:, ix] if isinstance(c, np.ndarray) and c.ndim == 3 else c
        mb.grid(Q, mat, cc, uv=uv[:, ix], flip=True); I = Q.copy(); I[..., :2] -= np.stack([np.cos(th[ix]), np.sin(th[ix])], -1)[None] * .006 * h; mb.grid(I, mat, forro or c)
        if galon: tube(mb, np.vstack([Q[:, 0], Q[-1], Q[::-1, -1]]), galon[0], galon[1], 6)
    return P

def panio(mb, K, mat, col, nu=60, nv=26, pl=5, amp=.012, seed=0, forro=None, galon=None, gros=.004, fdir="u", ph=0):
    """Paño volado: superficie que pasa por las polilíneas K (lista de curvas), con pliegues a lo largo."""
    nu = max(5, int(nu * L.nd(1, .55, .35, .25))); nv = max(5, int(nv * L.nd(1, .7, .5, .36))); Q = np.stack([resamp(cr(k, 8), nu) for k in K]); G = np.stack([resamp(cr(Q[:, i], 8), nv) for i in range(nu)], 1)
    n = np.cross(np.gradient(G, axis=1), np.gradient(G, axis=0)); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9
    u = np.linspace(0, 1, nu)[None]; v = np.linspace(0, 1, nv)[:, None]; a = (v if fdir == "u" else u) * pl + .35 * np.sin((u if fdir == "u" else v) * 4 + seed) + ph; w = np.abs(np.sin(a * math.pi)) ** .75 - .5
    G = G + n * (w * amp * (.55 + .45 * np.sin(np.pi * np.clip(.15 + .8 * (u if fdir == "u" else v), 0, 1))))[..., None]
    mb.grid(G, mat, col); mb.grid(G - n * gros, mat, forro if forro is not None else col, flip=True)
    if galon: tube(mb, np.vstack([G[0], G[1:, -1], G[-1, ::-1][1:], G[::-1, 0][1:-1]]), galon[0], galon[1], 6, closed=True)
    return G

def pelo(mb, s, mat, col, largo=.6, n=15, w=.17, onda=.05, off=.10, raya=True, seed=0, detras=True, vol=.0, caida=.10, orejas=False, z_f=1.02):
    """Cabellera de mechones tallados. Longitudes en unidades de distancia interocular."""
    n = max(5, int(n * L.nd(1, 1, .7, .5))); w = w * L.nd(1, 1, 1.35, 1.8); r = np.random.default_rng(seed); e = s.ed; B = A([s.x, s.f, s.u]); c = s.hc
    def surf(d, o):
        d = d / np.linalg.norm(d); D = Vector((d @ B)); hit = s.hb.ray_cast(Vector(c) + D * e * 4, -D, e * 4); q = hit[3] if hit[0] is not None else e * 2.6; return c + A(D) * (e * 4 - q + o * e)
    col = A(col)
    for lay in range(2):
        for sg in (-1, 1):
            for i in range(n):
                t = (i + .5 * lay + r.random() * .3) / n; a0 = math.radians(40 + 112 * t); st = A([sg * (.02 if raya else .3 * r.random()), math.cos(a0), math.sin(a0)])
                az = math.radians(76 + 108 * t ** .85) ; el = math.radians(-12 - 26 * min(1, t * 1.6) + (4 if orejas and t < .25 else 0)); en = A([sg * math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)])
                P = []; mm = 14; om = math.acos(np.clip(st / np.linalg.norm(st) @ en / np.linalg.norm(en), -1, 1)); ph = r.random() * 6.28
                for k in range(mm):
                    q = k / (mm - 1); ct = A([sg * .62, .74 - 1.35 * t, .60 - .10 * (1 - t) + .15 * t]); d = (1 - q) ** 2 * st + 2 * q * (1 - q) * ct * 1.05 + q * q * en; P.append(surf(d, off + .05 * lay + vol * math.sin(q * math.pi) + .03 * math.sin(q * 9 + ph)))
                P = A(P)
                if largo > 0:
                    LL = largo * (.75 + .5 * r.random()); m2 = int(5 + LL * 5); dn = A([0, 0, -1.0]); lat = np.cross(s.f, dn); p = P[-1]; ex = []
                    for k in range(1, m2):
                        q = k / m2; p = p + dn * LL * e / m2 + (s.x * sg * .02 - s.f * caida * (1 - q)) * e * .35; g = p + s.x * sg * onda * e * math.sin(q * 7 + ph) + s.f * onda * e * math.cos(q * 6 + ph)
                        nr = s.bv.find_nearest(Vector(g)); 
                        if nr[0] is not None and (g - A(nr[0])) @ A(nr[1]) < .06 * e: g = A(nr[0]) + A(nr[1]) * .08 * e
                        ex.append(g)
                    P = np.vstack([P, ex])
                P = cr(P, 3); N_ = len(P); u = np.linspace(0, 1, N_); rr = w * e * (.55 + .5 * np.sin(np.pi * np.clip(u * .85 + .1, 0, 1))) * (1 - .82 * smooth(.72, 1, u)); C = np.tile(col, (N_, 1)) * (.8 + .4 * r.random()) * (.85 + .25 * np.sin(u * 12 + ph))[:, None]
                Nn = P - c; tube(mb, P, rr, mat, 8, C, flat=.62, up=None, sec=lambda th: 1 + .12 * np.cos(3 * th))
def rizos(mb, s, mat, col, n=None, seed=0, w=None, bajo=-.42):
    """Pelo corto rizado infantil (angelotes): casquete y rizos en gancho."""
    n = L.nd(110, 64, 30, 16); w = L.nd(.24, .28, .40, .52); r = np.random.default_rng(seed); e = s.ed; B = A([s.x, s.f, s.u]); c = s.hc; col = A(col)
    def hit(d):
        D = Vector(d @ B); h = s.hb.ray_cast(Vector(c) + D * e * 4, -D, e * 4); return None if h[0] is None else (A(h[0]), A(D))
    ok = lambda d: not ((d[1] > .60 and d[2] < .66) or (d[1] > -.05 and d[2] < .10) or d[2] < bajo)
    m = np.zeros(len(s.V), bool); d = (s.V - c) @ B.T; d /= np.linalg.norm(d, axis=1)[:, None]; m = A([ok(q) for q in d]) & (s.rg == "head") & (s.vp == 0)
    F = [f for f, p in zip(s.F, s.fp) if p == 0 and all(m[i] for i in f)]
    if F: u = np.unique(np.concatenate([list(f) for f in F])); q = np.full(len(s.V), -1); q[u] = np.arange(len(u)); mb.add(s.V[u] + s.N[u] * e * .10, [tuple(q[i] for i in f) for f in F], mat, col * .7) if not L.QL else (lambda z: mb.add(z[0], z[1], mat, z[2]))(aligera(s.V[u] + s.N[u] * e * .10, [tuple(q[i] for i in f) for f in F], col * .7, L.nd(1, .25, .1, .05)))
    for i in range(n):
        z = 1 - (i + .5) / n * (1 - bajo); a = i * 2.39996; d = A([math.sqrt(max(0, 1 - z * z)) * math.sin(a), math.sqrt(max(0, 1 - z * z)) * math.cos(a), z])
        if not ok(d): continue
        h = hit(d)
        if h is None: continue
        p, D = h; t1 = np.cross(D, s.u); t1 /= np.linalg.norm(t1) + 1e-9; t2 = np.cross(D, t1); q = np.linspace(0, 1, 9); ph = r.random() * 6.28; sg = r.choice([-1, 1]); R = e * w * (1.15 - q)
        P = p + D * (e * (.08 + .16 * q))[:, None] + t1 * (R * np.cos(ph + sg * q * 5.5))[:, None] + t2 * (R * np.sin(ph + sg * q * 5.5))[:, None]; tube(mb, P, e * w * .50 * (1.1 - .7 * q), mat, 6, col * (.75 + .5 * r.random()))

def ala(mb, o, out, up, l, mat, cols, n=10, sg=1, nrm=None):
    """Ala tallada: tres órdenes de plumas en abanico."""
    o, out, up = (A(q, float) for q in (o, out, up)); out /= np.linalg.norm(out); up = up - out * (up @ out); up /= np.linalg.norm(up); nn = np.cross(out, up); nn = nn if nn @ A(nrm or (0, -1, 0)) > 0 else -nn
    n = L.nd(n, n, max(5, n - 3), 4); ar = lambda t: o + out * l * (.50 * math.sin(t * 1.75)) + up * l * (.42 * math.sin(t * 3.0) ** 1 * (1 - .35 * t))
    for row, (n_, ln, wd, z) in enumerate(((n, .70, .15, 0), (n - 1, .46, .13, .012), (n - 2, .26, .11, .022))):
        for i in range(n_):
            t = (i + .3) / n_; b = ar(t * .98); an = math.radians(-100 + 92 * t); d = out * math.cos(an) + up * math.sin(an); LL = l * ln * (.62 + .55 * t); P = np.stack([b + d * LL * q + nn * (l * z + .03 * l * math.sin(q * 3)) + out * .07 * l * q * q for q in np.linspace(0, 1, 9)]); hoja(mb, P, l * wd, l * .022, mat, up=nn, m=7, col=cols[row % len(cols)], groove=.55, w0=.6)
    P = np.stack([ar(t) + nn * l * .02 for t in np.linspace(0, 1, 16)]); tube(mb, P, l * np.linspace(.055, .018, 16), mat, 8, cols[0])

def nube(mb, c, R, mat, col, sx=1., sy=1., sg=1, rot=0., prof=.6, n=(0, -1, 0), v=2.6, seg=40, nr=15, fase=0):
    seg, nr = L.nd((40, 15), (22, 9), (14, 6), (9, 4))
    """Nube de voluta: casquete con surcos en espiral."""
    n = A(n, float); n /= np.linalg.norm(n); u = np.cross([0, 0, 1.], n); u /= np.linalg.norm(u) + 1e-9; w = np.cross(n, u); a = np.linspace(0, 2 * math.pi, seg, endpoint=False); r = np.linspace(.02, 1, nr); cr_, s_ = math.cos(rot), math.sin(rot)
    q = r[:, None] * v - sg * a[None] / (2 * math.pi) + fase; cn = smooth(.02, .20, r)[:, None]; g = np.abs(np.sin(q * math.pi)) ** .55 * cn + .75 * (1 - cn); lb = 1 + .035 * np.abs(np.sin(a * 5 + fase * 6))[None] * r[:, None] ** 3
    h = R * prof * (np.sqrt(np.maximum(0, 1 - r[:, None] ** 2)) * .75 + .32 * g * (1 - .55 * r[:, None])); x = R * r[:, None] * np.cos(a)[None] * sx * lb; y = R * r[:, None] * np.sin(a)[None] * sy * lb; X = x * cr_ - y * s_; Y = x * s_ + y * cr_
    G = A(c) + u * X[..., None] + w * Y[..., None] + n * h[..., None]; C = A(col) * (.30 + .72 * g[..., None] ** 1.3) ; mb.grid(G, mat, np.clip(C, 0, 1), closed_u=True); 

def sdf_ropa(mb, s, caps, mat, col, res=None, k=.05, pl=.012, fr=9, dirv=(1, 0, .3), seed=0, corte=None, gal=None, mat2=None, sel2=None):
    """Paño envolvente de figuras sentadas o arrodilladas: unión suave de cápsulas con pliegues tallados."""
    from skimage.measure import marching_cubes
    h = s.h; res = (res or h / 95) * L.nd(1, 1.7, 2.6, 4); k *= h; pts = np.vstack([[a, b] for a, b, *_ in caps]); mg = .13 * h; lo, hi = pts.min(0) - mg, pts.max(0) + mg; ax = [np.arange(l, u, res) for l, u in zip(lo, hi)]; G = np.stack(np.meshgrid(*ax, indexing="ij"), -1); D = np.full(G.shape[:3], 9.)
    for a, b, ra, rb in caps:
        a, b = A(a), A(b); d = b - a; t = np.clip(((G - a) @ d) / (d @ d + 1e-12), 0, 1); q = np.linalg.norm(G - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t) * h; m = np.clip(.5 + .5 * (D - q) / k, 0, 1); D = D * (1 - m) + q * m - k * m * (1 - m)
    q = G / h; dv = A(dirv, float); dv /= np.linalg.norm(dv); a = q @ dv * fr + 2.6 * (noise3(q, 4, seed) - .5) + 1.0 * (noise3(q, 11, seed + 1) - .5); D = D - (np.abs(np.sin(a * math.pi)) ** .7 - .45) * pl * h * (.5 + noise3(q, 3, seed + 3))
    for (p0, n0) in (corte or []): D = np.maximum(D, (G - A(p0)) @ A(n0))
    D = np.pad(D, 1, constant_values=1); v, f, _, _ = marching_cubes(D, 0, spacing=(res,) * 3); v = v + lo - res
    me = bpy.data.meshes.new("t"); me.from_pydata(v.tolist(), [], f.tolist()); o = bpy.data.objects.new("t", me); bpy.context.scene.collection.objects.link(o); m = o.modifiers.new("s", "SMOOTH"); m.iterations = 2; m.factor = .35; bpy.context.view_layer.update(); e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); W = np.empty(len(e.vertices) * 3); e.vertices.foreach_get("co", W); W = W.reshape(-1, 3)
    vol = np.einsum("ij,ij->i", W[f[:, 0]], np.cross(W[f[:, 1]], W[f[:, 2]])).sum(); f = f if vol > 0 else f[:, ::-1]; c = col(W) if callable(col) else col; bpy.data.objects.remove(o)
    if mat2 is None and L.QL: z = aligera(W, [tuple(t) for t in f], c, .45); mb.add(z[0], z[1], mat, z[2])
    elif mat2 is None: mb.add(W, [tuple(t) for t in f], mat, c)
    else:
        q = sel2(W[f].mean(1)); c = np.broadcast_to(A(c), W.shape)
        for mt, k in ((mat, ~q), (mat2, q)): g = f[k]; u, iv = np.unique(g, return_inverse=True); mb.add(W[u], [tuple(t) for t in iv.reshape(-1, 3)], mt, c[u] if mt is mat2 else np.ones((len(u), 3)) * A((1, .92, .74)))
    return W
