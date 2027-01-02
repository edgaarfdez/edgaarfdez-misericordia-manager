# Humanidad Realista · empaqueta humanidad48/gente48.bin: cuerpos, 41 rostros, prendas por piezas, peinados y texturas.
#   python construye.py            (necesita MH_DATA y ARA; ver base48.py y LEEME.md)
# Una pieza no guarda posiciones: guarda de qué tres vértices del cuerpo cuelga cada punto. El juego la ajusta a cada talla y a cada rostro al cargar.
from base48 import *
import cv2, io, zlib, glob, re
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
import meshoptimizer as mo
import ctypes as ct; from meshoptimizer.simplifier import lib as _l; _f, _u = ct.POINTER(ct.c_float), ct.POINTER(ct.c_uint); _z = ct.c_size_t
_l.meshopt_simplifyWithAttributes.argtypes = [_u, _u, _z, _f, _z, _z, _f, _z, _f, _z, ct.POINTER(ct.c_ubyte), _z, ct.c_float, ct.c_uint, _f]; _l.meshopt_simplifyWithAttributes.restype = _z
import warnings; warnings.filterwarnings("ignore")
import ropa
MHD = os.environ.get("MHD", "/home/claude/ext/mhd/package/public/data/proxies/clothes")   # mapas de oclusión de las mismas prendas CC0
PIEL, SUP, INF, SEG, FIJO, CALZ, PELO, OJO, PEST, DIENTE = range(10)
H = cuerpo("hombre"); M = cuerpo("mujer"); B = H["base"]; NB = 13380; VT = np.array(B.vt); W = H["W"]
CF = [[i for i, _ in f] for g, f in B.faces if g == "body"]; CU = [[t for _, t in f] for g, f in B.faces if g == "body"]
TC = np.array([(f[0], f[j], f[j + 1]) for f in CF for j in range(1, len(f) - 1)]); TU = np.array([(f[0], f[j], f[j + 1]) for f in CU for j in range(1, len(f) - 1)])
uvC = np.zeros((NB, 2)); uvC[TC.ravel()] = VT[TU.ravel()]
P0 = H["P"]; nk = H["A"]["neck_01"][0]; zc = nk[2] + .030; bz = P0[TC][:, :, 2]; bx = np.abs(P0[TC][:, :, 0]); uc = VT[TU].mean(1)
CAB = (bz.min(1) > zc - .012) & (bx.max(1) < .12); BOCA = CAB & (uc[:, 0] > .70) & (uc[:, 1] < .15) | CAB & ~(((uc[:, 0] > .62) & (uc[:, 1] > .15) & (uc[:, 1] < .83)) | ((uc[:, 1] > .80) & (uc[:, 0] < .62))); CAB &= ~BOCA
w = lambda *n: sum(W[:, IH[k]] for k in n); lr = lambda *n: [f"{k}_{l}" for k in n for l in "lr"]
PIERNA = w("pelvis", *lr("thigh", "calf", "foot", "ball")) > .5
sm = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(np.clip((t - a) / (b - a), 0, 1))
todo = {}; piezas = {}; texs = {}
def normales(V, T):
    f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); n = np.zeros_like(V); [np.add.at(n, T[:, k], f) for k in range(3)]; return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def webp(a, q=82): b = io.BytesIO(); Image.fromarray(a).save(b, "WEBP", quality=q, method=6, exact=True, alpha_quality=88); return b.getvalue()
def lods(V, N, UV, T, metas, zonas, suelto=False):
    """Mismos vértices, menos triángulos: los cuatro niveles comparten memoria."""
    L = [T]; at = np.c_[N * .5, UV * 1.5, (zonas[:, None] == np.arange(10)) * 1.].astype("f4"); ix = T.astype("u4").ravel(); V4 = V.astype("f4")
    m0 = len(T) if len(T) < 2600 else max(2600, len(T) * .36)
    for n, e in zip((m0, *metas), (.0025, .012, .05, .14)):
        if n >= len(T): L.append(T); continue
        d = np.zeros(len(ix), "u4"); obj = max(3, int(n) * 3); k = mo.simplify_with_attributes(d, ix, V4, at, np.array([.4, .4, .4, .25, .25] + [1.] * 10, "f4"), target_index_count=min(obj, len(ix)), target_error=e, options=(mo.SIMPLIFY_PRUNE | (mo.SIMPLIFY_LOCK_BORDER if n > 250 else 0)) if not suelto else 0)
        r = d[:k]
        if k > obj * 1.35: d2 = np.zeros(len(r), "u4"); k2 = mo.simplify_sloppy(d2, r, V4, target_index_count=obj, target_error=.25); r = d2[:k2] if k2 >= 12 else r
        L.append(r.reshape(-1, 3).astype(int))
    return L
def pieza(nombre, trozos, metas, base="hombre", pelo=False, textura=None, suelto=False):
    """trozos: dict(ref,w,off,esc,uv,T,U,zona,aux?)  → vértices de dibujo únicos."""
    R, Wt, O, UV, Z, A, T, E = [], [], [], [], [], [], [], []; n0 = 0; esc = None
    for t in trozos:
        p = np.c_[t["T"].ravel(), t["U"].ravel()]; u, i = np.unique(p, axis=0, return_inverse=True); R.append(t["ref"][u[:, 0]]); Wt.append(t["w"][u[:, 0]]); O.append(t["off"][u[:, 0]]); UV.append(t["uv"][u[:, 1]]); z = np.zeros(len(u), int)
        zt = np.broadcast_to(t["zona"], len(t["T"])); z[i.ravel()] = np.repeat(zt, 3); Z.append(z); A.append(t.get("aux", np.zeros(len(t["ref"])))[u[:, 0]]); T.append(i.reshape(-1, 3) + n0); n0 += len(u); E.append(np.array(t["ref"])); esc = t.get("esc") or esc
    R, Wt, O, UV, Z, A, T = np.vstack(R), np.vstack(Wt), np.vstack(O), np.vstack(UV), np.concatenate(Z), np.concatenate(A), np.vstack(T)
    P = cuerpo(base)["P"]; q = Pieza.__new__(Pieza); q.ref, q.w, q.off, q.esc = R, Wt, O, [list(e) for e in esc] if esc else [[5399, 11998, 1.434], [791, 881, 2.4098], [962, 5320, 2.0001]]; V = q.ajusta(P)
    g = np.unique(np.round(V / 1e-5).astype(np.int64), axis=0, return_inverse=True)[1].ravel(); N = normales(np.stack([np.bincount(g, V[:, k]) / np.bincount(g) for k in range(3)], 1), g[T])[g]
    X = (W[R] * Wt[..., None]).sum(1).clip(0)
    if pelo: zz = V[:, 2]; k = cuerpo(base)["A"]["neck_01"][0][2]; a = sm(k + .03, k - .10, zz); X = np.zeros((len(V), len(HUESOS))); X[:, IH["head"]] = 1 - a * .85; X[:, IH["neck_01"]] = a * .35; X[:, IH["spine_03"]] = a * .5
    X /= np.maximum(X.sum(1, keepdims=True), 1e-9); ix = np.argsort(-X, 1)[:, :4]; w4 = np.take_along_axis(X, ix, 1); w4 /= w4.sum(1, keepdims=True); w4 = np.round(w4 * 255); w4[:, 0] += 255 - w4.sum(1); ix = np.where(w4 > 0, ix, 0)
    L = lods(V, N, UV, T, metas, Z, suelto); us = np.zeros(len(V), bool); us[T.ravel()] = True
    piezas[nombre] = dict(R=R, W=Wt, O=O, UV=UV, Z=Z, A=A, H=ix, P=w4, L=L, soldado=g, esc=q.esc, tex=textura, pelo=pelo); print(f"{nombre:12s} vértices {len(V):6d}  triángulos", [len(x) for x in L], textura or "")
def trozo(p, cual, zona, uv=None): u = np.unique(p.T[cual]); return dict(ref=p.ref, w=p.w, off=p.off, esc=p.esc, uv=p.uv if uv is None else uv, T=p.T[cual], U=p.U[cual], zona=zona[cual] if isinstance(zona, np.ndarray) else zona)
def cuerpo_visible(cual, aux=None): return dict(ref=np.repeat(np.arange(NB)[:, None], 3, 1), w=np.tile([1., 0, 0], (NB, 1)), off=np.zeros((NB, 3)), uv=VT, T=TC[cual], U=TU[cual], zona=PIEL, **({} if aux is None else dict(aux=aux)))
ab = lambda f: Pieza(next(x for g in ("outfits", "shoes", "hair", "eyelashes", "eyebrows", "teeth") for x in CAT[g] if x["id"] == f)["file"])
img = lambda f, m="RGB", n=None: np.array(Image.open(texto(f)).convert(m) if n is None else Image.open(texto(f)).convert(m).resize((n, n), Image.LANCZOS)).astype(np.float32)
# ---------------------------------------------------------------- texturas de prenda
def hoja(nombre, p, cual, zona, color, normal, ao=None, N=1024, borrar=(), q=80, fijo_color=None, gris=None, contraste=1., qn=80, punto=None):
    """Recorta la zona de la hoja que usa la pieza y la estira a N×N. Lo teñible se guarda en gris de media 0,5."""
    u = p.uv[np.unique(p.U[cual])]; a, b = np.maximum(u.min(0) - .006, 0), np.minimum(u.max(0) + .006, 1); G = 2048
    im = np.array(Image.fromarray(color.astype(np.uint8)).resize((G, G), Image.LANCZOS)).astype(np.float32); nm = None if normal is None else np.array(Image.fromarray(normal.astype(np.uint8)).resize((G, G), Image.LANCZOS))
    zt = np.broadcast_to(zona, len(p.T)) if not isinstance(zona, np.ndarray) else zona; mz = np.zeros((G, G), np.uint8)
    for t, z in zip(p.U[cual], zt[cual]): cv2.fillConvexPoly(mz, np.round(np.c_[p.uv[t][:, 0], 1 - p.uv[t][:, 1]] * G).astype(np.int32), int(z))
    for (x, y, rx, ry) in borrar:                                            # dibujos estampados y logotipos fuera
        m = np.zeros((G, G), np.uint8); cv2.ellipse(m, (int(x * G), int(y * G)), (int(rx * G), int(ry * G)), 0, 0, 360, 255, -1); x0, x1, y0, y1 = [int(k) for k in ((x - rx * 1.5) * G, (x + rx * 1.5) * G, (y - ry * 1.5) * G, (y + ry * 1.5) * G)]; x0, y0 = max(x0, 0), max(y0, 0); s = np.s_[y0:y1, x0:x1]; k = 8
        def rell(I): z = I[s]; c = cv2.resize(z, None, fx=1 / k, fy=1 / k, interpolation=cv2.INTER_AREA); mm = cv2.dilate(cv2.resize(m[s], (c.shape[1], c.shape[0])), None); c = cv2.inpaint(c, mm, 3, cv2.INPAINT_TELEA); c = cv2.resize(c, (z.shape[1], z.shape[0]), interpolation=cv2.INTER_CUBIC); f = gaussian_filter((m[s] > 0).astype(np.float32), 6)[..., None]; r = I.astype(np.float32); r[s] = z * (1 - f) + c * f; return r
        im = rell(im.astype(np.uint8)); nm = None if nm is None else rell(nm).clip(0, 255).astype(np.uint8)
    L = (im / 255) @ np.array([.2126, .7152, .0722]); S = im / 255
    if ao is not None: o = np.array(Image.open(ao).convert("L").resize((G, G), Image.LANCZOS)).astype(np.float32) / 255
    for z in np.unique(zt[cual]):
        m = mz == z
        if z == FIJO: continue
        l = L.copy(); me = np.median(l[m]); l = (np.clip(l / max(me, .02), .25, 1.9)) ** contraste
        if gris is not None: l = 1 + (l - 1) * gris
        if ao is not None: l = l * (.42 + .58 * o)
        l = l / l[m].mean() * .5; f = cv2.dilate(m.astype(np.uint8), None, iterations=5) > 0; S[f] = np.repeat(l[..., None], 3, 2)[f]
    if punto:                                                                # punto o hilo: se pinta en la hoja, a escala real
        yy, xx = np.mgrid[0:G, 0:G].astype(np.float32); pa = punto[0]; c_ = np.abs(((xx / pa) % 1) - .5) * 2; h_ = .5 + .5 * np.cos(2 * np.pi * (yy / (pa * .78) - .42 * c_)); h_ = h_ * (1 - c_ ** 4 * .8) * punto[1]; S = S * (1 - punto[1] * .30 + .34 * h_)[..., None]; gy, gx = np.gradient(gaussian_filter(h_, .8)); nn = np.dstack([-gx * 1.9, gy * 1.9, np.ones_like(gx)]); nn /= np.linalg.norm(nn, axis=2, keepdims=True); b_ = (nm.astype(np.float32) / 127.5 - 1) if nm is not None else np.dstack([gx * 0, gx * 0, gx * 0 + 1]); nn[..., :2] += b_[..., :2]; nn /= np.linalg.norm(nn, axis=2, keepdims=True); nm = ((nn * .5 + .5) * 255).clip(0, 255).astype(np.uint8)
    usa = cv2.dilate((mz > 0).astype(np.uint8), None, iterations=6) > 0; md = S[mz > 0].mean(0); S[~usa] = md
    x0, x1, y0, y1 = int(a[0] * G), int(np.ceil(b[0] * G)), int((1 - b[1]) * G), int(np.ceil((1 - a[1]) * G)); c = cv2.resize(S[y0:y1, x0:x1].astype(np.float32), (N, N), interpolation=cv2.INTER_AREA if (x1 - x0) > N else cv2.INTER_CUBIC); texs[nombre] = webp((c.clip(0, 1) * 255 + .5).astype(np.uint8), q)
    if nm is not None: d = nm.copy(); d[~usa] = [128, 128, 255]; texs[nombre + "_n"] = webp(cv2.resize(d[y0:y1, x0:x1], (N, N), interpolation=cv2.INTER_AREA), qn)
    uv = p.uv.copy(); uv[:, 0] = (uv[:, 0] * G - x0) / (x1 - x0); uv[:, 1] = 1 - ((1 - uv[:, 1]) * G - y0) / (y1 - y0); return uv
ao = lambda n: f"{MHD}/{n}/textures/{n}_ao.png"
def tapado(p, cual, V=None):
    """Vértices del cuerpo que esta parte de la prenda oculta, de entre los que la prenda declara."""
    d = np.zeros(NB, bool); b = p.borra[p.borra < NB]; P = P0; X = p.ajusta(P) if V is None else V; otros = ~np.isin(np.arange(len(p.T)), np.flatnonzero(cual)); k1 = cKDTree(X[np.unique(p.T[cual])]).query(P[b])[0]
    if otros.any(): k2 = cKDTree(X[np.unique(p.T[otros])]).query(P[b])[0]; b = b[(k1 <= k2 + .03)]
    d[b] = True; return d
zap = [ab("shoes01"), ab("shoes03"), ab("shoes06")]; PIE = np.zeros(NB, bool); [PIE.__setitem__(z.borra[z.borra < NB], True) for z in zap]; PIE |= w(*lr("foot", "ball"))[:NB] > .6
def piel_de(oculto, arriba): c = PIERNA[TC].all(1); c = ~c if arriba else c; return c & ~CAB & ~BOCA & ~oculto[TC].all(1) & ~PIE[TC].any(1)
def prenda(nombre, f, cual, zona, metas, tex, arriba=None, extra=None, base=None, **k):
    p = ab(f); v_ = np.unique(p.T[cual])
    if arriba is False: z_ = p.ajusta(cuerpo('mujer' if f.startswith('female') else 'hombre')['P'])[:, 2] / cuerpo('mujer' if f.startswith('female') else 'hombre')['S']; p.off = p.off * (1 - .72 * sm(.90, 1.0, z_))[:, None]
    uv = hoja(tex or nombre, p, cual, zona, **k) if k else extra["uv"]; oc = tapado(p, cual)
    if nombre in ('falda', 'vestido'): zz_ = p.ajusta(M['P'])[v_, 2].min(); oc |= PIERNA[:NB] & (M['P'][:NB, 2] > zz_ + .035)
    t = [trozo(p, cual, zona, uv)]
    for a in ([True, False] if arriba is None else [arriba]):
        c = piel_de(oc, a)
        if c.any():
            k_ = cuerpo_visible(c); Pb = cuerpo('mujer' if f.startswith(('female', 'toigo')) else 'hombre')['P']; dg = cKDTree(p.ajusta(Pb)[v_]).query(Pb[:NB])[0]; nb_ = normales(Pb[:NB], TC) * (-(.055 if arriba else .11) * sm(.034, .010, dg))[:, None]; k_["off"] = np.c_[nb_[:, 0], nb_[:, 2], -nb_[:, 1]]; t.append(k_)   # la piel se mete un poco bajo la tela: no asoma
    pieza(nombre, t, metas, base or ("mujer" if f.startswith(("female", "toigo_h", "toigo_d")) else "hombre"), textura=tex or nombre); return p, uv
D = lambda f: dict(color=img(f"outfit_{f}"), normal=img(f"outfit_{f}_normal"))
def sol(f, src): return dict(color=img(f"outfit_{src}_solid", n=2048), normal=img(f"outfit_{src}_normal"))
LOG = [(.639, .168, .078, .078)]
if __name__ == "__main__":
    # --- arriba
    p = ab("male_casualsuit02"); l = p.partes(); prenda("jersey", "male_casualsuit02", l == 1, SUP, (900, 260, 90), None, True, **sol(0, "male_casualsuit02"), punto=(6.4, .5), ao=ao("male_casualsuit02"), borrar=[(.557, .168, .075, .075)], gris=.8)
    _, uvj = prenda("vaquero", "male_casualsuit02", l == 0, INF, (620, 190, 64), None, False, **D("male_casualsuit02"), ao=ao("male_casualsuit02"), contraste=.85)
    X = p.ajusta(P0); ro = H["A"]["calf_l"][0][2]; cu = (l == 0) & (X[p.T][:, :, 2].min(1) > ro + .035); oc = tapado(p, l == 0); oc &= P0[:NB, 2] > ro + .055; c = piel_de(oc, False); e_ = np.sort(np.vstack([p.T[cu][:, [0, 1]], p.T[cu][:, [1, 2]], p.T[cu][:, [2, 0]]]), 1); eu, ec = np.unique(e_, axis=0, return_counts=True); bo = np.unique(eu[ec == 1]); bo = bo[X[bo, 2] < ro + .14]; kz = abs(P0[p.esc[1][0], 2] - P0[p.esc[1][1], 2]) / p.esc[1][2]; p.off[bo, 1] += (ro + .045 - X[bo, 2]) / kz; kk = cuerpo_visible(c); nb_ = normales(P0[:NB], TC) * (-.14 * sm(ro - .02, ro + .05, P0[:NB, 2]))[:, None]; kk['off'] = np.c_[nb_[:, 0], nb_[:, 2], -nb_[:, 1]]; pieza("bermuda", [trozo(p, cu, INF, uvj), kk], (620, 200, 64), textura="vaquero")
    p = ab("male_casualsuit03"); l = p.partes(); prenda("camisa", "male_casualsuit03", l == 0, SUP, (1100, 300, 90), None, True, **sol(0, "male_casualsuit03"), ao=ao("male_casualsuit03"), gris=.9)
    p = ab("male_casualsuit06"); l = p.partes(); prenda("camiseta", "male_casualsuit06", l == 0, SUP, (1200, 300, 90), None, True, **sol(0, "male_casualsuit06"), ao=ao("male_casualsuit06"), borrar=[(.245, .115, .06, .03), (.535, .135, .125, .05)], gris=.8)
    p = ab("male_casualsuit05"); l = p.partes(); z = np.where(l == 2, SEG, SUP); d = D("male_casualsuit05"); so = img("outfit_male_casualsuit05_solid", n=2048)
    u = p.uv[p.U[l == 2]].mean(1); mk = np.zeros((2048, 2048), np.uint8); [cv2.fillConvexPoly(mk, np.round(np.c_[p.uv[t][:, 0], 1 - p.uv[t][:, 1]] * 2048).astype(np.int32), 1) for t in p.U[l == 2]]; mk = cv2.dilate(mk, None, iterations=8) > 0; d["color"][mk] = so[mk]
    prenda("chaqueta", "male_casualsuit05", l != 3, z, (1900, 420, 110), None, True, **d, ao=ao("male_casualsuit05"))
    p = ab("male_elegantsuit01"); l = p.partes(); d = dict(color=img("outfit_male_elegantsuit01"), normal=None); uu = p.uv[p.U].mean(1); ci = np.clip((np.c_[uu[:, 0], 1 - uu[:, 1]] * 2047).astype(int), 0, 2047); lu = d["color"].mean(2)[ci[:, 1], ci[:, 0]]; cam = (l == 1) & ((uu[:, 0] > .30) & (uu[:, 0] < .50) & (uu[:, 1] > .84)) | (l == 1) & (lu > 110)
    z = np.where(cam, FIJO, SUP); prenda("traje", "male_elegantsuit01", l == 1, z, (3000, 520, 120), None, True, **d, contraste=.8); prenda("pantalon", "male_elegantsuit01", l == 0, INF, (700, 190, 64), None, False, **d, contraste=.5)
    p = ab("male_worksuit01"); l = p.partes(); z = np.where(l == 0, SEG, SUP); z[l == 1] = SUP; prenda("peto", "male_worksuit01", l >= 0, z, (2300, 520, 150), None, None, **D("male_worksuit01"), ao=ao("male_worksuit01"))
    p = ab("male_casualsuit01"); X = p.ajusta(P0); im = img("outfit_male_casualsuit01"); uu = p.uv[p.U].mean(1); zc_ = X[p.T][:, :, 2].mean(1); br = w(*lr("upperarm", "giro_brazo", "lowerarm", "giro_antebrazo", "hand"))[p.ref[p.T[:, 0], 0]] > .3
    z = np.where((zc_ > 1.005) | br, SUP, INF); prenda("remetida", "male_casualsuit01", z >= 0, z, (3600, 640, 170), None, None, color=im, normal=img("outfit_male_casualsuit01_normal"), ao=ao("male_casualsuit01"), contraste=.8)
    p = ab("female_casualsuit01"); l = p.partes(); prenda("camiseta_f", "female_casualsuit01", l == 0, SUP, (900, 260, 90), None, True, **sol(0, "female_casualsuit01"), ao=ao("female_casualsuit01"), borrar=[(.79, .255, .085, .085)], gris=.8); prenda("pitillo", "female_casualsuit01", l == 1, INF, (620, 190, 64), None, False, **D("female_casualsuit01"), ao=ao("female_casualsuit01"), contraste=.85)
    p = ab("female_elegantsuit01"); l = p.partes(); prenda("blusa", "female_elegantsuit01", l == 1, SUP, (1200, 300, 90), None, True, **sol(0, "female_elegantsuit01"), ao=ao("female_elegantsuit01"), gris=.9); prenda("falda", "female_elegantsuit01", l == 0, INF, (400, 150, 60), None, False, **D("female_elegantsuit01"), ao=ao("female_elegantsuit01"))
    p = ab("female_sportsuit01"); l = p.partes(); prenda("mallas", "female_sportsuit01", l == 1, INF, (620, 190, 64), None, False, color=img("outfit_female_sportsuit01_solid", n=2048), normal=img("outfit_female_sportsuit01_normal"), ao=ao("female_sportsuit01"), gris=.5)
    p = ab("toigo_halter_dress_midi"); prenda("vestido", "toigo_halter_dress_midi", np.ones(len(p.T), bool), SUP, (1300, 380, 120), None, None, color=img("outfit_toigo_halter_dress_midi_solid", n=2048), normal=None, N=512)
    # --- calzado (las zapatillas, sin marca: se borra el emblema y se deja en gris)
    def zapato(n, f, im, nm, borrar=()):
        p = ab(f); l = p.partes(); X = p.ajusta(P0); cal = np.array([(X[p.T[l == i]].mean((0, 1))[2] > .09) & ((l == i).sum() < 300) & ((l == i).sum() > 200) for i in range(l.max() + 1)])[l]; z = np.where(cal, SEG, CALZ); me = np.unique(p.T[cal]); nc = normales(P0[:NB], TC); j_ = cKDTree(P0[:NB]).query(X[me])[1]; p.ref[me] = j_[:, None]; p.w[me] = [1., 0, 0]; q_ = nc[j_] * -.022; p.off[me] = np.c_[q_[:, 0], q_[:, 2], -q_[:, 1]]; uv = hoja(n, p, z >= 0, z, im, nm, N=512, borrar=borrar, contraste=.9); pieza(n, [trozo(p, z >= 0, z, uv)], (620, 160, 48), textura=n)
    zapato("zapato", "shoes01", img("outfit_shoes01"), img("outfit_shoes01_normal")); zapato("vestir", "shoes03", img("outfit_shoes03") + 12, None); s6 = img("outfit_shoes06"); s6[..., :] = np.repeat((s6.max(2) * .8 + 30)[..., None], 3, 2); zapato("deportiva", "shoes06", s6.clip(0, 255), None, [(.485, .84, .035, .022)])
    # --- cabeza: piel, ojos y pestañas
    hs = ab("short02"); hv = hs.ajusta(P0); ho = ab("short01").ajusta(P0); dd = np.minimum(cKDTree(hv).query(P0[:NB])[0], cKDTree(np.vstack([ho, ab("short04").ajusta(P0)])).query(P0[:NB])[0]); oj = P0[np.unique(np.concatenate([[i for i, _ in f] for g, f in B.faces if g == "helper-l-eye"]))].mean(0); cu = sm(.034, .015, dd) * sm(oj[2] - .075, oj[2] - .05, P0[:NB, 2]); cu *= 1 - sm(oj[1] + .050, oj[1] + .030, P0[:NB, 1]) * sm(oj[2] + .066, oj[2] + .056, P0[:NB, 2])
    oreja = cv2.imread(os.path.join(os.environ["MH_DATA"], "textures/mpfb_ears.jpg"), 0) / 255.; iu = np.clip((np.c_[1 - uvC[:, 1], uvC[:, 0]] * 2047).astype(int), 0, 2047); cu *= 1 - oreja[iu[:, 0], iu[:, 1]]; aux = np.zeros(NB); aux[:] = cu
    o = Pieza("proxies/eyes_low-poly.pack"); uo = o.uv.copy(); pe = ab("eyelashes01"); ho_ = lambda q: dict(ref=q.ref, w=q.w, off=q.off, esc=q.esc, uv=q.uv, T=q.T, U=q.U)
    def cabeza_(nombre, boca):
        t = [cuerpo_visible(CAB, aux)]; t[0]["w"] = t[0]["w"]; L = [t[0], dict(ho_(o), zona=OJO), dict(ho_(pe), zona=PEST)]; pieza(nombre, L, (1500, 360, 110), textura="ojos")
    cabeza_("cabeza", False)
    g = next(x for x in CAT["teeth"] if x["id"] == "teeth_base"); di = Pieza(g["file"]); pieza("boca", [dict(cuerpo_visible(BOCA & CAB | BOCA), zona=PIEL), dict(ho_(di), zona=DIENTE)], (1500, 400, 100), textura="dientes")
    # cada pieza de la cabeza se ajusta con su propia escala: se guarda ya convertida a la de los peinados
    # --- peinados
    PEL = dict(corto_a="short01", corto_b="short02", corto_c="short04", atras="culturalibre_hair_02", revuelto="culturalibre_hair_05", bob_a="bob01", largo="long01", liso="culturalibre_hair_01", coleta="ponytail01", trenza="braid01", recogido="rehmanpolanski_hair_bun_brown", melena="toigo_curled_under_bob", melena_f="toigo_curled_under_bob_with_bangs", flequillo_f="toigo_inverted_bob_with_bangs", rizado="afro01")
    for n, f in PEL.items():
        p = ab(f); ni = len(p.T); m = ("mujer" if n in ("bob_a", "largo", "liso", "coleta", "trenza", "recogido", "melena", "melena_f", "flequillo_f") else "hombre"); s = ("_dye" if f != "culturalibre_hair_05" else "")
        im = img(f"hair_{f}{s}", "RGBA"); G = 512 if n in ("rizado",) else 768 if n in ("corto_a", "atras") else 1024; im = cv2.resize(im, (G, G), interpolation=cv2.INTER_AREA); a = im[..., 3] / 255; l = im[..., :3].mean(2) / 255
        if n == "revuelto": a[:] = 1; r = np.random.default_rng(3).random((G, G)); l = .5 + 2.2 * (gaussian_filter(r, (14, 1.1), mode="wrap") - .5) + .9 * (gaussian_filter(r, (40, 3), mode="wrap") - .5)
        u = p.uv[np.unique(p.U)]; bm = a > .25; l = np.clip(l / l[bm].mean() * .5, .12, 1.); l = .5 + (l - .5) * .85
        for _ in range(24): k = bm.astype(np.float32); d = cv2.blur(l * k, (5, 5)) / np.maximum(cv2.blur(k, (5, 5)), 1e-3); l = np.where(bm, l, d); bm = bm | (cv2.blur(k, (5, 5)) > .01)
        texs["pelo_" + n] = webp((np.dstack([l, l, l, a]) * 255).clip(0, 255).astype(np.uint8), 78); pieza("pelo_" + n, [dict(ho_(p), zona=PELO)], (min(1400, ni * .5), 420 if ni < 6000 else 520, 110), m, pelo=True, textura="pelo_" + n, suelto=True)
    exec(open(AQUI + "/guarda.py").read())
