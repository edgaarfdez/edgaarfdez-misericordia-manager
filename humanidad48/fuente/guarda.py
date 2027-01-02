# --------------------------------------------------------------- pieles, vello, ojos y paquete (se ejecuta desde construye.py)
PIELES = dict(hj="young_caucasian_male_bare", hj2="young_caucasian_male2_bare", hm="middleage_caucasian_male_bare", ha="old_caucasian_male_bare", mj="young_caucasian_female_bare", mj2="young_caucasian_female2_bare", mm="middleage_caucasian_female_bare", ma="old_caucasian_female_bare", ah="young_african_male_bare", am="young_african_female_bare", sh="middleage_asian_male_bare", sm="young_asian_female_bare")
medias = {}
for k, f in PIELES.items():
    a = np.array(Image.open(texto("skin_" + f)).convert("RGB")); cara_ = a[820:1240, 1640:1900]; medias[k] = [round(float(x), 4) for x in np.mean([cabeza.s2l("#%02x%02x%02x" % tuple(int(v) for v in np.median(cara_, (0, 1))))], 0)]
    a[1500:, 1985:] = np.median(a[700:800, 1400:1500], (0, 1)); texs["piel_" + k] = webp(np.array(Image.fromarray(a).resize((1024, 1024), Image.LANCZOS)), 84); texs["piel2_" + k] = webp(a, 80)
# relieve de la piel: poros y arrugas sacados de la propia fotografía
for k in ("hj", "hm", "ha"):
    l = np.array(Image.open(texto("skin_" + PIELES[k])).convert("L")).astype(np.float32); hp = l - gaussian_filter(l, 7); r = np.random.default_rng(5).random(l.shape).astype(np.float32); poro = gaussian_filter(r, 1.1) - gaussian_filter(r, 2.6); h = gaussian_filter(hp, .7) * .055 * dict(hj=.7, hm=1., ha=1.5)[k] + poro * 2.6; gy, gx = np.gradient(h); n = np.dstack([-gx, gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); texs["pieln_" + k] = webp(np.array(Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS)), 72)
# vello: cejas (3) y barbas (3) en el trozo de hoja que ocupa la cara: u .75–1, v .344–.656
CEL = (1536, 704, 512, 640); N = 1024; caja = lambda uv: np.c_[(uv[:, 0] * 2048 - CEL[0]) / CEL[2], ((1 - uv[:, 1]) * 2048 - CEL[1]) / CEL[3]]
cej = []
for f in ("eyebrow001", "eyebrow010", "eyebrow004"):
    q = ab(f); uq = (uvC[np.minimum(q.ref, NB - 1)] * q.w[..., None]).sum(1); uu = np.zeros((len(q.ref), 2)); uu[q.T.ravel()] = q.uv[q.U.ravel()]; I, m = raster(caja(uq), uu, q.T, N); I = I.reshape(N, N, 2); t = img("eyebrows_" + f, "RGBA")[..., 3] / 255; a = cv2.remap(t, (I[..., 0] * 512).astype(np.float32), ((1 - I[..., 1]) * 512).astype(np.float32), cv2.INTER_LINEAR) * m; cej.append(np.clip(gaussian_filter(a, .8) * 1.15, 0, 1))
n0 = normales(P0[:NB], TC); I, m = raster(caja(VT[TU[CAB]].reshape(-1, 2)), np.c_[P0[:NB], n0][TC[CAB].ravel()], np.arange(CAB.sum() * 3).reshape(-1, 3), N); x, y, z = np.abs(I[..., 0]), I[..., 1], I[..., 2]; fr = sm(.25, -.3, I[..., 4]); e = oj; li = cv2.imread(os.path.join(os.environ["MH_DATA"], "textures/mpfb_lips.jpg"), 0); li = cv2.resize(li, (2048, 2048))[CEL[1]:CEL[1] + CEL[3], CEL[0]:CEL[0] + CEL[2]]; li = cv2.resize(li, (N, N)) / 255.; lv = np.argwhere(li > .5); zb_ = z[(li > .5) & m & (z > e[2] - .12)]; lb = np.median(zb_); nz = lb + .024
men = np.clip(sm(e[2] - .038 - 1.0 * np.maximum(.056 - x, 0), e[2] - .066 - 1.0 * np.maximum(.056 - x, 0), z) * sm(e[1] + .075, e[1] + .060, y) + sm(nz - .004, nz - .012, z) * sm(.036, .028, x) * fr, 0, 1) * (1 - sm(.15, .5, li)) * sm(nk[2] + .012, nk[2] + .045, z) * m
big = sm(nz - .001, nz - .008, z) * sm(lb + .002, lb + .007, z) * sm(.036, .012, x) * fr * m; per = np.maximum(big, sm(.033, .010, np.hypot(x, (z - lb + .018) * .75)) * (z < lb + .01) * fr * m) * (1 - sm(.15, .5, li)); g = np.random.default_rng(11)
print("vello", m.mean(), men.max(), big.max(), per.max(), lb, nz, e, nk)
def trazos(d, n, l, gr):
    o = np.zeros((N, N), np.uint8); q = np.argwhere(d > .12); q = q[g.integers(0, len(q), n)]; q = q[g.random(n) < d[q[:, 0], q[:, 1]] ** .8]
    for j, i in q: L = g.uniform(*l); a = g.normal(0, .38) + (j - N / 2) / N * 1.1; cv2.line(o, (int(i * 16), int(j * 16)), (int((i + L * np.cos(a)) * 16), int((j + L * np.sin(a)) * 16)), int(g.uniform(150, 255)), gr, cv2.LINE_AA, 4)
    return gaussian_filter(o.astype(np.float32) / 255, .6)
bar = [np.clip(trazos(men, 26000, (2, 5), 1) * .75 + men * .20, 0, 1), np.clip(trazos(men, 60000, (9, 20), 1) * .8 + men * .30, 0, 1), np.clip(trazos(per, 24000, (8, 18), 1) * .8 + per * .22, 0, 1)]
texs["vello"] = webp((np.hstack([np.dstack(cej), np.dstack(bar)]) * 255).clip(0, 255).astype(np.uint8), 86)
# ojos: ocho iris en una hoja de 4×2, más la pestaña
OJ = ["brown", "brownlight", "darkbrown", "green", "bluegreen", "blue", "grey", "lightblue"]; S_ = np.zeros((1024, 2048, 4), np.uint8)
for i, f in enumerate(OJ): a = np.array(Image.open(texto("eyes_" + f)).convert("RGB").resize((512, 512), Image.LANCZOS)).astype(np.float32); s = a.mean(2, keepdims=True); a = s + (a - s) * .7; S_[i // 4 * 512:i // 4 * 512 + 512, i % 4 * 512:i % 4 * 512 + 512, :3] = (255 * (a / 255) ** .72).clip(0, 255); S_[i // 4 * 512:i // 4 * 512 + 512, i % 4 * 512:i % 4 * 512 + 512, 3] = 255
texs["ojos"] = webp(cv2.resize(S_, (1024, 512), interpolation=cv2.INTER_AREA)[..., :3], 88); texs["pestana"] = webp(np.array(Image.open(texto("eyelashes_eyelashes01")).convert("RGBA"))[..., 3], 85); texs["dientes"] = webp(np.array(Image.open(texto("teeth_teeth_base")).convert("RGB").resize((512, 512), Image.LANCZOS)), 82)
# ---- vértices que hay que conocer del cuerpo y de cada rostro
CARA = lambda n: n in ("cabeza", "boca") or n.startswith("pelo_")
anc = [5399, 11998, 791, 881, 962, 5320]; Uc = np.unique(np.concatenate([piezas[n]["R"].ravel() for n in piezas if not CARA(n)] + [anc] + [[int(k) for e in piezas[n]["esc"] for k in e[:2]] for n in piezas if not CARA(n)])); Uf = np.unique(np.concatenate([piezas[n]["R"].ravel() for n in piezas if CARA(n)] + [anc] + [[int(k) for e in piezas[n]["esc"] for k in e[:2]] for n in piezas if CARA(n)])); print("vértices de cuerpo", len(Uc), "de rostro", len(Uf))
blo = []; ind = {}
def mete(k, a, dt, planos=True):
    a = np.asarray(a); a = a.reshape(len(a), -1); ints = np.round(a).astype(np.int64)
    if planos:                                                              # diferencias por componente y octetos separados: comprime mucho mejor
        q = []
        for c in range(ints.shape[1]): d = np.diff(ints[:, c], prepend=0); bits = 8 * np.dtype(dt).itemsize; d = d & ((1 << bits) - 1); s = np.where(d >= 1 << (bits - 1), d - (1 << bits), d); zz = ((s << 1) ^ (s >> 63)) & ((1 << bits) - 1); q.append(b"".join(((zz >> (8 * o)) & 255).astype(np.uint8).tobytes() for o in range(bits // 8)))
        b = b"".join(q)
    blo.append(b); ind[k] = [sum(len(x) for x in blo[:-1]), a.shape[0], a.shape[1], np.dtype(dt).str[1:]]
ES = 15000.
for t in TALLAS: mete("cuerpo/" + t, cuerpo(t)["P"][Uc] * ES, "i2")
RO = [ropa.PROTA] + [ficha(i) for i in range(40)]; caras = []
for f in RO:
    P = forma(f["talla"], f); mete("cara/" + f["id"][-6:], (P[Uf] - cuerpo(f["talla"])["P"][Uf]) * ES, "i2"); caras.append(dict(id=f["id"][-6:], talla=f["talla"], edad=f["edad"], genero=round(f["genero"], 2), piel=f["piel"], origen=f.get("origen", "caucasian"), pelo=f["pelo"], corte=f["corte"], iris=f["iris"], barba=f.get("barba", 0), pecas=f.get("pecas", 0), cejas=f.get("cejas", 1.)))
for t in TALLAS: mete("base/" + t, cuerpo(t)["P"][Uf] * ES, "i2")
from caras48 import FORMAS
for n, L in FORMAS.items():
    if L: D_ = sum(objetivo("expression/units/caucasian/" + o) * q for o, q in L)[Uf]; i = np.flatnonzero(np.abs(D_).max(1) > 4e-5); mete("gesto/" + n + "/i", i, "u2"); mete("gesto/" + n + "/d", D_[i] * 30000, "i2")
mp = {n: {} for n in piezas}
for n, q in piezas.items():
    U = Uf if CARA(n) else Uc; us = np.unique(np.concatenate([l.ravel() for l in q["L"]])); orden = []; vis = np.zeros(len(q["R"]), bool)
    for l in q["L"][::-1]:                                                   # primero los vértices del nivel más lejano: los demás leen de más allá
        for v in l.ravel():
            if not vis[v]: vis[v] = True; orden.append(v)
    o = np.array(orden); r = -np.ones(len(vis), int); r[o] = np.arange(len(o)); s = np.unique(q["soldado"][o], return_inverse=True)[1]; pr = np.zeros(s.max() + 1, int); pr[s[::-1]] = np.arange(len(o))[::-1]
    mete(f"p/{n}/r", np.searchsorted(U, q["R"][o]), "u2"); mete(f"p/{n}/w", q["W"][o].clip(-7.9, 7.9) * 4096, "i2"); mete(f"p/{n}/o", (q["O"][o] * 4000).clip(-32767, 32767), "i2"); mete(f"p/{n}/u", (np.c_[q["UV"][o, 0], 1 - q["UV"][o, 1]].clip(-.5, 1.5) * 16384), "i2"); mete(f"p/{n}/h", q["H"][o], "u1"); mete(f"p/{n}/p", q["P"][o], "u1"); mete(f"p/{n}/z", np.c_[q["Z"][o], (q["A"][o] * 255)], "u1"); mete(f"p/{n}/s", pr[s], "u2")
    for k, l in enumerate(q["L"]):
        l = r[l]
        if len(l) > 30: d = np.zeros(l.size, "u4"); mo.optimize_vertex_cache(d, l.astype("u4").ravel(), l.size, len(o)); l = d.reshape(-1, 3)
        mete(f"p/{n}/t{k}", l.reshape(-1, 1), "u2")
    mp[n] = dict(n=len(o), tri=[len(l) for l in q["L"]], esc=[[int(np.searchsorted(U, e[0])), int(np.searchsorted(U, e[1])), e[2]] for e in q["esc"]], tex=q["tex"], cara=CARA(n))
ed = {t: TALLAS[t][0] / (np.ptp((np.array(cuerpo(t)['base'].v) + np.array(cuerpo(t)['base'].delta))[:NB, 1]) * .1) for t in TALLAS}
geo = zlib.compressobj(9, zlib.DEFLATED, -15); gz = geo.compress(b"".join(blo)) + geo.flush(); ti = {}; pos = len(gz)
for k, b in texs.items(): ti[k] = [pos, len(b)]; pos += len(b)
cab_ = json.dumps(dict(v=1, es=ES, geo=len(gz), ind=ind, piezas=mp, caras=caras, medias=medias, tex=ti, escala={k: round(float(v), 5) for k, v in ed.items()}, iris=OJ, celda=[c / 2048 for c in CEL]), ensure_ascii=False, separators=(",", ":")).encode(); cab_ += b" " * (-len(cab_) % 4)
open(AQUI + "/../gente48.bin", "wb").write(struct.pack("<I", len(cab_)) + cab_ + gz + b"".join(texs.values())); print("geometría", len(gz) // 1024, "KB · texturas", sum(map(len, texs.values())) // 1024, "KB"); print({k: len(v) // 1024 for k, v in texs.items()})
for k, b in texs.items(): os.makedirs("/home/claude/out/tx", exist_ok=True); open(f"/home/claude/out/tx/{k}.webp", "wb").write(b)
