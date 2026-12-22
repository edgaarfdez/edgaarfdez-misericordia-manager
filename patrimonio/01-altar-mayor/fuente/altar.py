"""Mesa del retablo, altar exento, retablitos laterales, candeleros, cruz, lámpara, atril y peanas."""
import math
import numpy as np, bpy, cv2
from mathutils import Matrix, Vector
import lib as L
from lib import MB, box, lathe, sweep_h, ovolo, cr, resamp, place, hoja, voluta, ese, ce, flor, esfera, concha, tube, roleo, noise3, smooth
from retablo import rama, ramillete
A = np.array

def mantel(mb, M, x0, x1, y0, y1, z, caf, cal, col=(1, .99, .97), pun=.13, enc=None, seed=0, amp=.012):
    """Mantel con caída frontal y lateral, pliegues suaves y puntilla. caf/cal: caída frontal y lateral."""
    LI = M["lino"]; mb.add([(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], LI, col); r = .035; per = [(x0, y1), (x0, y0 + r)] + [(x0 + r - r * math.cos(a), y0 + r - r * math.sin(a)) for a in np.linspace(0, math.pi / 2, 7)[1:]] + [(x1 - r + r * math.sin(a), y0 + r - r * math.cos(a)) for a in np.linspace(0, math.pi / 2, 7)] + [(x1, y1)]
    NM = L.nd(420, 220, 110, 64); P = resamp(A([(a, b, 0) for a, b in per]), NM); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.stack([T[:, 1], -T[:, 0], 0 * T[:, 0]], 1); N *= np.sign((N[NM // 2] @ A([0, -1, 0]))); s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); lat = np.abs(T[:, 1]) ** 2; ci = np.exp(-((np.minimum(np.abs(s - s[-1] * 0 - (y1 - y0)), np.abs(s - (s[-1] - (y1 - y0))))) / .10) ** 2); H = L.lerp(caf, cal, smooth(0, 1, lat)); kk = NM // 14 * 2 + 1; K = np.ones(kk) / kk; H = np.convolve(np.pad(H, kk // 2, "edge"), K, "valid"); rows = []; w = noise3(np.stack([s * 3, s * 0 + seed, s * 0], 1), 1.2, seed)
    f = np.sin(s * 17 + w * 9); 
    NZ = L.nd(16, 8, 5, 3)
    for t in np.linspace(0, 1, NZ): rows.append(P + N * ((.004 + amp * f * t ** 1.3 + .05 * ci * math.sin(t * 2.2) + .012 * t)[:, None]) + np.stack([0 * s, 0 * s, z - H * t], 1))
    G = A(rows); mb.grid(G, LI, np.clip(A(col)[None, None] * (.86 + .13 * (f * .5 + .5))[None, :, None] * np.ones((NZ, 1, 1)), 0, 1), uv=np.stack([np.tile(s, (NZ, 1)), G[..., 2]], -1))
    if pun:
        on = np.abs(np.sin(s * math.pi / .115)) ** .6; E = G[-1]; Q = np.stack([E + A([0, 0, -1]) * ((pun * (.72 + .28 * on)) * t)[:, None] + N * .003 * math.sin(t * 3) for t in np.linspace(0, 1, 5)]); mb.grid(Q, enc, uv=np.stack([np.tile(s * 2.6, (5, 1)), np.tile(np.linspace(0, .33, 5)[:, None], (1, NM))], -1)); tube(mb, G[-1], .002, LI, 4, col)

def balaustre(mb, c, prof, mat, s=1.0, seg=28): lathe(mb, [(r * s, z * s) for r, z in prof], mat, c, seg)

def candelero(M, name, c, h=.36, vela=.40, rv=.011, mat=None, coll=None, arandela=True, enc=True):
    """Candelero de base triangular sobre garras, fuste abalaustrado, arandela y cirio."""
    mt = mat or M["plata"]; mb = MB(name); c = A(c, float); k = h / .36
    for i in range(3):
        a = math.pi / 2 + i * 2 * math.pi / 3 + math.pi; d = A([math.cos(a), math.sin(a), 0]); P = cr([c + d * .072 * k + [0, 0, .006 * k], c + d * .062 * k + [0, 0, .028 * k], c + d * .036 * k + [0, 0, .056 * k], c + d * .020 * k + [0, 0, .092 * k]], 6); hoja(mb, P, .040 * k, .010 * k, mt, up=d + A([0, 0, .5]), lob=4, tip=False); esfera(mb, c + d * .070 * k + [0, 0, .010 * k], .012 * k, mt, nu=10, nv=7)
    lathe(mb, [(.052 * k, .016 * k), (.050 * k, .026 * k), (.036 * k, .050 * k), (.022 * k, .085 * k), (.016 * k, .098 * k)], mt, c, 3 * 8, fn=lambda th, t: 1 + .20 * (1 - t) * np.cos(3 * (th - math.pi / 2 - math.pi)))
    balaustre(mb, c + [0, 0, .095 * k], [(.013, 0), (.021, .006), (.021, .012), (.011, .020), (.010, .030), (.019, .052), (.021, .068), (.016, .088), (.009, .110), (.0085, .150), (.012, .165), (.018, .172), (.012, .180), (.009, .190), (.0105, .215), (.017, .228), (.013, .236)], mt, k)
    if arandela: balaustre(mb, c + [0, 0, .327 * k], [(.010, 0), (.018, .008), (.036, .013), (.041, .020), (.038, .022), (.016, .016), (.014, .036), (.012, .036)], mt, k)
    z = .355 * k; lathe(mb, [(rv, z), (rv, z + vela), (rv * .55, z + vela + .004)], M["cera"], c, 18); tube(mb, [c + [0, 0, z + vela], c + [.001, 0, z + vela + .012]], .0012, M["hueco"], 5); return mb.build(coll)

def cruz_altar(M, c, coll, h=.62):
    mb = MB("Altar_Cruz_Laton"); c = A(c, float); O = M["laton"]; candela = None
    for i in range(3): a = -math.pi / 2 + i * 2 * math.pi / 3; d = A([math.cos(a), math.sin(a), 0]); hoja(mb, cr([c + d * .085 + [0, 0, .008], c + d * .070 + [0, 0, .035], c + d * .035 + [0, 0, .070], c + d * .015 + [0, 0, .12]], 6), .05, .012, O, up=d + A([0, 0, .5]), lob=4, tip=False); esfera(mb, c + d * .082 + [0, 0, .012], .014, O, nu=10, nv=7)
    balaustre(mb, c + [0, 0, .06], [(.050, -.03), (.030, .02), (.016, .05), (.024, .06), (.012, .075), (.012, .10), (.020, .115), (.010, .13), (.009, .15)], O)
    zc = c[2] + .43; tube(mb, [c + [0, 0, .20], [c[0], c[1], c[2] + h]], .0095, O, 8); tube(mb, [[c[0] - .115, c[1], zc], [c[0] + .115, c[1], zc]], .0095, O, 8)
    for p, d in (([c[0], c[1], c[2] + h], (0, 0, 1)), ([c[0] - .115, c[1], zc], (-1, 0, 0)), ([c[0] + .115, c[1], zc], (1, 0, 0))):
        d = A(d, float); e = A([-d[2], 0, d[0]]); [esfera(mb, A(p) + d * q + e * r, .0125, O, nu=10, nv=7) for q, r in ((.016, 0), (.002, .015), (.002, -.015))]
    pc = (.90, .84, .70); y = c[1] - .014; s = .17; H = zc + .012; esfera(mb, [c[0] - .004, y - .012, H + .012], .0115, M["laton"], pc, 12, 9, (.85, .9, 1.2)); tube(mb, [[c[0], y - .006, H - .004], [c[0], y - .010, H - .03], [c[0] + .003, y - .004, H - .075]], [.012, .014, .010], O, 10); tube(mb, [[c[0], y - .005, H - .07], [c[0] + .006, y - .010, H - .115], [c[0], y - .002, H - .165]], [.012, .008, .0045], O, 8); hoja(mb, cr([[c[0] - .016, y - .010, H - .072], [c[0], y - .016, H - .082], [c[0] + .017, y - .010, H - .076]], 4), .022, .006, O)
    for sg in (-1, 1): tube(mb, cr([[c[0] + sg * .009, y - .005, H - .008], [c[0] + sg * .05, y - .004, H + .002], [c[0] + sg * .098, y, H - .010 + .016]], 4), np.linspace(.0050, .0030, 9), O, 7)
    return mb.build(coll)

def escudo_altar():
    S = 768; im = np.zeros((S, S, 3), np.float32); h = S // 2; f = L.fbm(S, S, 6, 6, 301)[..., None]; im[:h, :h] = (.40, .08, .08); im[:h, h:] = (.74, .74, .72); im[h:, :h] = (.42, .14, .08); im[h:, h:] = (.44, .06, .07)
    for r in range(3):
        for c in range(2): cv2.circle(im, (h + 118 + c * 145, 78 + r * 112), 40, (.09, .11, .18), -1, cv2.LINE_AA)
    k = np.clip((L.fbm(S, S, 5, 6, 303) - .5) * 4, 0, .55)[..., None] * np.ones((S, S, 1)); k[:h, h:] *= .3; return L.save("escudo_altar_col.jpg", (im * (1 - k) + A([.17, .10, .07]) * k) * (.7 + .5 * f))

def mesa_retablo(M, coll):
    mb = MB("Mesa_Retablo_Cuerpo"); V, R, K, O = M["verde"], M["rojo"], M["crema"], M["oro"]; x, y = 1.80, -1.16
    P = lambda a, b: [(-a, 0), (-a, b), (a, b), (a, 0)]
    sweep_h(mb, P(x - .10, y + .10), [(.05, 0), (.05, .09), *ovolo(.05, .09, .01, .13, 4, True)], R, z=0); n = 14; pr = [(0.01 - .10 * math.sin(math.pi * t) * (1 - t) ** .6 + .05 * t ** 3, .13 + .72 * t) for t in np.linspace(0, 1, n)]; sweep_h(mb, P(x - .10, y + .10), pr, V); sweep_h(mb, P(x - .10, y + .10), [(.06, .85), (.075, .865), (.06, .88)], O); sweep_h(mb, P(x - .10, y + .10), [(.06, .88), *ovolo(.06, .88, .11, .925, 5), (.13, .93), (.13, .985)], R); mb.add([(-x - .03, 0, .985), (-x - .03, y - .03, .985), (x + .03, y - .03, .985), (x + .03, 0, .985)], [(0, 1, 2, 3)], K, smooth=False); mb.build(coll)
    enc = L.material("MM_Encaje", rough=.9, tex=L.os.path.join(L.TEX, "encaje_col.png"), double=True); m = MB("Mesa_Retablo_Mantel"); mantel(m, M, -x - .06, x + .06, y - .06, -.60, .998, .22, .40, enc=enc, pun=.11, seed=3); 
    for i in range(9):   # vainica bordada del faldón: ondas y florecillas
        x0 = -1.60 + i * .40; q = np.linspace(0, .36, 30); tube(m, np.stack([x0 + q, np.full(30, y - .082), .885 + .016 * np.sin(q / .36 * 2 * math.pi)], 1), .0016, M["lino"], 4, (.55, .53, .55)); flor(m, (x0 + .18, y - .083, .905), .013, M["lino"], pet=5, rows=1, col=(.62, .60, .62))
    m.build(coll)

def altar_exento(M, coll, yc=-2.35):
    mb = MB("Altar_Exento_Cuerpo"); V, R, O = M["verde"], M["rojo"], M["oro"]; ma = L.material("MM_MaderaTallada", (.27, .14, .085), .42, tex=None); n = 20; t = np.linspace(0, 1, n); hw = .64 + .20 * t ** 2.2 + .035 * np.cos(t * math.pi * 2) * (1 - t); dp = .26 + .10 * t ** 2.2; z = .10 + .80 * t
    F = lambda s: np.stack([np.stack([np.linspace(-hw[i], hw[i], 25), np.full(25, yc + s * dp[i] + (s * .015 * math.sin(math.pi * t[i]))), np.full(25, z[i])], 1) for i in range(n)])
    mb.grid(F(-1), V); mb.grid(F(1), V, flip=True)
    for sg in (-1, 1): G = np.stack([np.stack([np.full(9, sg * hw[i]), np.linspace(yc - dp[i], yc + dp[i], 9), np.full(9, z[i])], 1) for i in range(n)]); mb.grid(G, V, flip=sg < 0)
    for sg in (-1, 1):
        for sy in (-1, 1): e = np.stack([sg * (hw - .012), yc + sy * (dp + .004), z], 1); hoja(mb, e, .085, .032, ma, up=(sg * .5, sy, 0), lob=12, tip=False, groove=.5)
    box(mb, -.72, .72, yc - .31, yc + .31, 0, .055, R, bev=.01); sweep_h(mb, [(-.67, yc + .28), (-.67, yc - .28), (.67, yc - .28), (.67, yc + .28)], [(.03, .055), *ovolo(.03, .055, -.01, .10, 5, True)], ma); box(mb, -.93, .93, yc - .42, yc + .42, .90, .965, R, bev=.012); mb.build(coll)
    e = MB("Altar_Exento_Escudo"); c = A([0, yc - .325, .52]); me = L.material("MM_Escudo_Altar", tex=escudo_altar(), rough=.45); q = [(-.105, .13), (.105, .13), (.108, .0), (.095, -.07), (.055, -.12), (0, -.145), (-.055, -.12), (-.095, -.07), (-.108, .0)]; e.add([c + [a, -.028, b] for a, b in q], [tuple(range(8, -1, -1))], me, uv=[(.5 + a / .22, .5 + b / .29) for a, b in q], smooth=False); tube(e, [c + [a, -.028, b] for a, b in q], .009, ma, 7, closed=True)
    e.add([c + [a * 1.35, .0, b * 1.25] for a, b in q], [tuple(range(8, -1, -1))], ma, smooth=False)
    for sg in (-1, 1):
        P = place(ese(.55, 1.5, n=70), (c[0] + sg * .125, c[1] - .02, c[2] - .17), 0, .25, sg < 0); roleo(e, P, .042, .03, ma, 5, 0, largo=1.6); P = place(ce(1.0, n=50), c + [sg * .06, -.02, -.185], math.pi + sg * .3, .13, sg < 0); hoja(e, P, .035, .022, ma, lob=5, tip=False); hoja(e, cr([c + [sg * .02, -.02, .15], c + [sg * .07, -.035, .185], c + [sg * .13, -.02, .165]], 6), .05, .022, ma, lob=4)
    concha(e, c + [0, -.03, .145], .065, ma, ribs=7, h=.4); 
    for i in range(5): esfera(e, c + [(i - 2) * .026, -.045, .215 - .004 * (i - 2) ** 2], .010, ma, nu=9, nv=7)
    e.build(coll); enc = L.material("MM_Encaje", rough=.9, tex=L.os.path.join(L.TEX, "encaje_col.png"), double=True); m = MB("Altar_Exento_Mantel"); mantel(m, M, -.96, .96, yc - .45, yc + .45, .975, .10, .46, enc=enc, pun=.16, seed=5, amp=.016); m.build(coll); z = .978
    cruz_altar(M, (-.52, yc + .02, z), coll); 
    for i, x in enumerate((-.70, -.34)): candelero(M, f"Altar_Candelero_Laton_{i+1}", (x, yc - .10, z), .25, .11, .032, M["laton"], coll)

def retablito(M, sg, coll):
    n = "I" if sg < 0 else "D"; mb = MB(f"Retablito_{n}_Cuerpo"); g = MB(f"Retablito_{n}_Dorados"); X = sg * 2.215; O = M["oro"]; pal = A([.62, .67, .62]); y = -.12
    b = MB(f"Retablito_{n}_Mesa"); P = [(X - .33, 0), (X - .33, -.42), (X + .33, -.42), (X + .33, 0)]; sweep_h(b, P, [(.03, 0), (.03, .08), (0, .11), (-.03, .30), (-.035, .55), (0, .84)], M["verde"]); sweep_h(b, P, [(0, .84), (.03, .86), (.035, .93), (.05, .94), (.05, .985)], M["rojo"]); sweep_h(b, P, [(.05, .985), (.057, .992), (.05, 1.0)], O); b.add([(X - .38, 0, 1.0), (X - .38, -.47, 1.0), (X + .38, -.47, 1.0), (X + .38, 0, 1.0)], [(0, 1, 2, 3)], M["crema"], smooth=False); b.build(coll)
    PP = [(X - .25, 0), (X - .25, -.16), (X + .25, -.16), (X + .25, 0)]; sweep_h(mb, PP, [(.03, 0), (.03, .025), (0, .035), (0, .165), (.02, .18), (.02, .20)], M["crema"], z=1.0); mb.add([(X - .27, 0, 1.2), (X - .27, -.18, 1.2), (X + .27, -.18, 1.2), (X + .27, 0, 1.2)], [(0, 1, 2, 3)], M["crema"], smooth=False); box(mb, X - .21, X + .21, -.166, -.15, 1.05, 1.15, M["rojo"])
    h = cr([(.262, 0), (.250, .06), (.215, .12), (.205, .19), (.185, .26), (.170, .34), (.158, .44), (.175, .49), (.160, .52), (.105, .545), (.078, .60), (.066, .66), (.036, .715), (.030, .745)], 5); Q = np.vstack([h * [1, 1], h[::-1] * [-1, 1]]); Z = 1.205; F = [(X + a, y, Z + c) for a, c in Q]; Bk = [(X + a, 0, Z + c) for a, c in Q]; m = len(Q); mb.add(F, [tuple(range(m))], M["poli"], pal, smooth=False); mb.add(F + Bk, [(i, i + m, (i + 1) % m + m, (i + 1) % m) for i in range(m)], M["poli"], pal * .85, smooth=False); tube(g, F, .0075, O, 6, closed=True)
    # óvalo pintado
    cz = Z + .345; th = np.linspace(0, 2 * math.pi, 64, endpoint=False); rx, rz = .108, .148; mt = L.material(f"MM_Ovalo_{n}", tex=pintura_plana(sg), rough=.35); ov = MB(f"Retablito_{n}_Pintura"); ov.add([(X + rx * math.cos(t), y - .008, cz + rz * math.sin(t)) for t in th], [tuple(range(63, -1, -1))], mt, uv=[(.5 + .5 * math.cos(t), .5 + .5 * math.sin(t)) for t in th], smooth=False); ov.build(coll); tube(g, [(X + (rx + .007) * math.cos(t), y - .010, cz + (rz + .007) * math.sin(t)) for t in th], .010, O, 8, closed=True)
    for s2 in (-1, 1):
        for (dx, dz, ro, k, kd, w) in ((.152, .41, .10, .125, 0, .020), (.168, .235, -.2, .13, 0, .020), (.205, .065, -.45, .11, 0, .020), (.075, .505, -.30, .14, 1, .024), (.080, .105, 2.9, .11, 1, .020)):
            q = ese(.6, 1.3, n=60) if kd == 0 else ce(1.0, n=60); q = q - q.mean(0); PQ = place(q, (X + s2 * dx, y - .012, Z + dz), ro * (1 if s2 > 0 else -1), k, s2 < 0); roleo(g, PQ, w, .018, O, 3, 0, largo=1.4)
        hoja(g, cr([(X + s2 * .06, y - .01, Z + .515), (X + s2 * .115, y - .03, Z + .545), (X + s2 * .175, y - .02, Z + .500)], 7), .05, .022, O, lob=5); flor(g, (X + s2 * .155, y - .015, Z + .30), .026, O); esfera(mb, (X + s2 * .135, y - .012, Z + .06), .016, M["poli"], pal * .8, 12, 8)
    flor(g, (X, y - .02, Z + .515), .034, O, rows=3); flor(g, (X, y - .02, Z + .155), .042, O, rows=3); hoja(g, cr([(X, y - .01, Z + .60), (X, y - .03, Z + .64), (X, y - .01, Z + .69)], 6), .055, .018, O, lob=5); hoja(g, cr([(X, y - .01, Z + .12), (X, y - .025, Z + .08), (X, y - .01, Z + .03)], 6), .06, .02, O, lob=5)
    c = (X, y + .055, Z + .735); lathe(g, [(.030, 0), (.034, .008), (.014, .022), (.016, .032), (.036, .060), (.045, .088), (.040, .096), (.055, .112), (.052, .120), (.02, .110)], O, c, 26, fn=lambda a, t: 1 + .05 * np.cos(a * 9) * (.3 < t < .75)); mb.build(coll); g.build(coll)

def pintura_plana(sg):
    p = L.os.path.join(L.TEX, f"ovalo_{'jesus' if sg < 0 else 'maria'}_col.jpg")
    if L.os.path.exists(p): return p
    raise FileNotFoundError("ejecutar pinturas.py antes")

def lampara(M, c, coll):
    mb = MB("Lampara_Pie_Laton"); O = M["laton"]; c = A(c, float)
    for i in range(3): a = -math.pi / 2 + i * 2 * math.pi / 3; d = A([math.cos(a), math.sin(a), 0]); hoja(mb, cr([c + d * .19 + [0, 0, .015], c + d * .17 + [0, 0, .06], c + d * .09 + [0, 0, .15], c + d * .04 + [0, 0, .26]], 8), .13, .03, O, up=d + A([0, 0, .6]), lob=6, tip=False); esfera(mb, c + d * .185 + [0, 0, .025], .028, O)
    balaustre(mb, c, [(.10, .05), (.075, .12), (.045, .22), (.032, .27), (.055, .29), (.055, .31), (.028, .33), (.030, .36), (.060, .42), (.066, .47), (.048, .53), (.025, .57), (.024, .60), (.045, .62), (.024, .64), (.026, .68), (.052, .75), (.050, .80), (.026, .88), (.020, .95), (.034, .97), (.022, .99), (.030, 1.02), (.085, 1.045), (.095, 1.06), (.088, 1.066), (.03, 1.055)], O)
    for z0, r in ((.44, .064), (.76, .052)): [hoja(mb, cr([c + A([math.cos(a), math.sin(a), 0]) * r * .8 + [0, 0, z0 - .05], c + A([math.cos(a), math.sin(a), 0]) * r * 1.08 + [0, 0, z0], c + A([math.cos(a), math.sin(a), 0]) * r * 1.0 + [0, 0, z0 + .05]], 5), .034, .010, O, up=(math.cos(a), math.sin(a), 0), lob=4) for a in np.arange(8) * math.pi / 4]
    lathe(mb, [(.030, 1.056), (.034, 1.075), (.033, 1.165), (.031, 1.167), (.031, 1.08)], M["cerar"], c, 24); return mb.build(coll)

def atril(M, c, rz, coll):
    """Atril de águila dorada sobre balaustre y tres pies de voluta."""
    mb = MB("Atril_Aguila"); O = M["oro"]; f = A([0, -1, 0.])
    for i in range(3):
        a = math.pi / 2 + i * 2 * math.pi / 3; d = A([math.cos(a), math.sin(a), 0]); V = voluta(1.4, .075, .012, 40, -math.pi / 2, 1); P = A([d * (.20 + v[0]) + [0, 0, .078 + v[1]] for v in V]); Q = np.vstack([P[::-1], cr([P[0], d * .13 + [0, 0, .10], d * .07 + [0, 0, .22], d * .05 + [0, 0, .32]], 8)[1:]]); tube(mb, Q, .022, O, 9, flat=1.5, up=np.cross(d, [0, 0, 1.]))
    balaustre(mb, A([0, 0, .28]), [(.07, 0), (.08, .02), (.05, .05), (.036, .09), (.060, .15), (.070, .22), (.052, .30), (.032, .36), (.050, .38), (.032, .40), (.034, .46), (.055, .53), (.040, .60), (.030, .65), (.062, .67), (.066, .69), (.04, .71)], O)
    esfera(mb, (0, 0, 1.05), .085, O, nu=26, nv=16); b = A([0, 0, 1.26]); esfera(mb, b, .085, O, nu=24, nv=16, s=(.9, .95, 1.5), fn=lambda D: 1 + .035 * np.sin(D[..., 2] * 26) * np.sin(np.arctan2(D[..., 1], D[..., 0]) * 9)); tube(mb, cr([b + [0, -.01, .08], b + [0, -.045, .15], b + [0, -.075, .185]], 6), np.linspace(.052, .036, 13), O, 12); esfera(mb, b + [0, -.085, .195], .040, O, nu=16, nv=11, s=(.85, 1.15, .95)); hoja(mb, cr([b + [0, -.120, .20], b + [0, -.150, .195], b + [0, -.160, .165]], 5), .022, .018, O, up=(0, -.4, 1))
    for sg in (-1, 1):
        esfera(mb, b + [sg * .026, -.108, .207], .006, M["hueco"], nu=8, nv=6)
        for row, (n, ln, z) in enumerate(((10, .27, 0), (8, .18, -.014), (6, .11, -.026))):
            for i in range(n): t = i / (n - 1); r0 = b + A([sg * (.05 + .17 * t), .02 - .03 * t, .05 + .075 * math.sin(t * 2.2)]) + f * -z; d = A([sg * (.12 + .50 * t), .02, -1.0 + .28 * t]); d /= np.linalg.norm(d); hoja(mb, cr([r0, r0 + d * ln * .5 + f * .012, r0 + d * ln], 5), .050 - .006 * row, .008, O, up=f, m=7, groove=.5)
        for k in range(3): hoja(mb, cr([b + [sg * .03, -.02, -.10], b + [sg * .035 + (k - 1) * .012, -.06, -.135], b + [sg * .035 + (k - 1) * .024, -.075, -.165]], 4), .018, .012, O, up=f)
    for i in range(5): hoja(mb, cr([b + [(i - 2) * .02, .05, -.09], b + [(i - 2) * .035, .09, -.17], b + [(i - 2) * .05, .11, -.25]], 5), .04, .008, O, up=(0, 1, 0), m=7)
    o = mb.build(coll); o.data.transform(Matrix.Translation(c) @ Matrix.Rotation(math.radians(rz), 4, "Z")); return o

def peanas(M, coll):
    """Peana del Ecce-Homo (losa moldurada oscura sobre arca de madera) y mesa de la Clemencia. Origen: suelo."""
    a = MB("Peana_Ecce_Homo"); N = L.material("MM_PeanaOscura", (.10, .095, .09), .38); Wd = M["madera"]; box(a, -.72, .42, -.32, .84, 0, .34, Wd, bev=.012); 
    for (x0, x1) in ((-.66, .36),):
        for q in ((x0, x1, .06, .075), (x0, x1, .265, .28)): box(a, q[0], q[1], -.332, -.318, q[2], q[3], Wd, bev=.004)
        for q in ((x0, x0 + .015), (x1 - .015, x1)): box(a, q[0], q[1], -.332, -.318, .06, .28, Wd, bev=.004)
    P = [(-.70, .82), (-.70, -.12), (-.62, -.27), (-.45, -.32), (.18, -.32), (.34, -.26), (.42, -.12), (.42, .82)]; sweep_h(a, P, [(.02, 0), (.02, .02), *ovolo(.02, .02, -.02, .05, 5, True), (-.02, .06), *ovolo(-.02, .06, -.05, .085, 4), (-.05, .10)], N, z=.34); a.add([(x + (.05 if x < 0 else -.05), y + (.05 if y < 0 else 0), .44) for x, y in P], [tuple(range(8))], N, smooth=False); a.build(coll)
    b = MB("Peana_Clemencia"); V, R, O = M["verde"], M["rojo"], M["oro"]; Q = [(-.50, .47), (-.50, -.36), (.50, -.36), (.50, .47)]; sweep_h(b, Q, [(.04, 0), (.04, .07), (0, .11), (-.05, .28), (-.055, .50), (-.01, .80), (.0, .84)], V); sweep_h(b, Q, [(.0, .84), (.012, .85), (.0, .862)], O); sweep_h(b, Q, [(0, .862), *ovolo(0, .862, .045, .905, 5), (.06, .91), (.06, .95)], R); sweep_h(b, Q, [(.06, .95), (.068, .957), (.06, .965)], O); b.add([(x * 1.12, y * 1.16 if y < 0 else y, .965) for x, y in Q], [(0, 1, 2, 3)], M["crema"], smooth=False); b.build(coll)

def build(M, parent=None):
    rt = L.coll("Altar", parent); mesa_retablo(M, rt); altar_exento(M, rt); [retablito(M, s, L.coll("Retablitos_Laterales", rt)) for s in (-1, 1)]
    cn = L.coll("Candeleros_Plata", rt); [candelero(M, f"Candelero_Plata_{i+1}", (x, -.92, 1.0), .36, .40, .0115, None, cn) for i, x in enumerate((-1.42, -1.02, -.64, .64, 1.02, 1.42))]
    lampara(M, (1.95, -1.30, 0), rt); atril(M, (-1.85, -1.75, 0), 18, rt); return rt
