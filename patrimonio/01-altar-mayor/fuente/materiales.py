"""Texturas en mosaico (procedurales, propias) y materiales PBR. 1 unidad UV = 1 m salvo indicación."""
import os
import numpy as np, cv2
import lib as L
N = 2048

def _vetas(seed, base, warp, k):
    a = L.fbm(N, N, base, 6, seed); b = L.fbm(N, N, 3, 5, seed + 1); c = L.fbm(N, N, 3, 5, seed + 2)
    y, x = np.indices((N, N), np.float32); y = (y + (b - .5) * warp) % N; x = (x + (c - .5) * warp) % N
    a = cv2.remap(a, x, y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    return np.exp(-np.abs(a - .5) * k)

def ramp(t, cols):
    cols = np.asarray(cols, np.float32); t = np.clip(t, 0, 1) * (len(cols) - 1); i = np.minimum(t.astype(int), len(cols) - 2); f = (t - i)[..., None]
    return cols[i] * (1 - f) + cols[i + 1] * f

def texturas():
    P = {}
    def have(*n): return all(os.path.exists(os.path.join(L.TEX, x)) for x in n)
    p = lambda n: os.path.join(L.TEX, n)
    # madera jaspeada en rojo: rojo almagre con aguas rosadas y blanquecinas (fustes, frisos, tableros)
    if not have("jaspe_rojo_col.jpg"):
        t = L.fbm(N, N, 5, 6, 11); v = _vetas(12, 5, 420, 17); v2 = _vetas(15, 9, 300, 40)
        c = ramp((t - .25) * 1.9, [(.30, .07, .06), (.47, .13, .10), (.60, .22, .17), (.70, .36, .29)])
        c = c * (1 - (v * .42)[..., None]) + np.array([.83, .60, .52]) * (v * .42)[..., None]
        c = c * (1 - (v2 * .35)[..., None]) + np.array([.24, .05, .05]) * (v2 * .35)[..., None]
        L.save("jaspe_rojo_col.jpg", c)
    # jaspe crema-gris de molduras y pilastras
    if not have("jaspe_crema_col.jpg"):
        t = L.fbm(N, N, 4, 7, 21); v = _vetas(22, 4, 500, 26); g = L.fbm(N, N, 24, 5, 23)
        c = ramp((t - .2) * 1.7, [(.47, .42, .35), (.64, .59, .50), (.74, .69, .60), (.60, .59, .54)])
        c = c * (1 - (v * .4)[..., None]) + np.array([.50, .47, .46]) * (v * .4)[..., None]
        c *= (1 - .22 * np.clip(g - .55, 0, 1) * 2)[..., None]
        L.save("jaspe_crema_col.jpg", c)
    # jaspe verdoso-ocre de las mesas de altar
    if not have("jaspe_verde_col.jpg"):
        y, x = np.indices((N, N), np.float32); w = L.fbm(N, N, 3, 6, 31)
        s = L.fbm(N, N, 3, 6, 32, aniso=(1, 5)); sh = (x + y * 1.0) % N
        s = cv2.remap(s, sh.astype(np.float32), y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP); t = s * .65 + w * .35
        c = ramp((t - .27) * 2.1, [(.12, .15, .12), (.19, .23, .17), (.29, .31, .21), (.41, .39, .26), (.40, .30, .17)])
        L.save("jaspe_verde_col.jpg", c)
    # oro fino sobre bol: aguas de batido, desgaste que deja ver el bol rojo
    if not have("oro_col.jpg", "oro_orm.jpg", "oro_nrm.jpg"):
        t = L.fbm(N, N, 6, 7, 41); f = L.fbm(N, N, 40, 5, 42); w = np.clip((L.fbm(N, N, 14, 6, 43) - .66) * 7, 0, 1)
        c = ramp((t - .2) * 1.6, [(.60, .42, .17), (.78, .59, .28), (.90, .73, .42)])
        c = c * (1 - .75 * w[..., None]) + np.array([.42, .15, .09]) * (.75 * w[..., None])
        L.save("oro_col.jpg", c); r = .27 + .25 * f + .3 * w
        L.save("oro_orm.jpg", np.stack([np.ones_like(r), r, 1 - .7 * w], -1)); L.save("oro_nrm.jpg", L.normal_from(cv2.GaussianBlur(f * .6 + t * .4 - w * .05, (0, 0), 2), 9))
    # estofado: oro con labor rayada y floreada
    if not have("estofado_col.jpg", "estofado_orm.jpg"):
        o = cv2.imread(p("oro_col.jpg"))[..., ::-1].astype(np.float32) / 255
        m = np.zeros((N, N), np.uint8); K = 8; q = N // K
        for i in range(K):
            for j in range(K):
                cx, cy = int((i + .5 * (j % 2) + .5) * q) , int((j + .5) * q)
                for dx in (-N, 0, N):
                    for a in range(6):
                        an = a * np.pi / 3; e = (int(cx + dx + np.cos(an) * q * .17), int(cy + np.sin(an) * q * .17)); cv2.ellipse(m, e, (int(q * .15), int(q * .06)), np.degrees(an), 0, 360, 255, -1, cv2.LINE_AA)
                    cv2.circle(m, (cx + dx, cy), int(q * .07), 0, -1, cv2.LINE_AA); cv2.ellipse(m, (cx + dx, cy), (int(q * .42), int(q * .42)), 0, 20, 160, 200, 5, cv2.LINE_AA)
        m = m.astype(np.float32) / 255; ln = (np.sin(np.arange(N) * 2 * np.pi * 128 / N) > .3).astype(np.float32)[None] * np.ones((N, 1)); w = np.clip((L.fbm(N, N, 12, 6, 61) - .64) * 6, 0, 1)
        mm = np.clip(m * .8, 0, 1) * (1 - .5 * w); mm = mm[..., None]
        L.save("estofado_col.jpg", o * (1 - mm * .45) + np.array([.55, .52, .44]) * mm * .45 * (.75 + .25 * ln[..., None])); r = .32 + .3 * mm[..., 0] + .15 * w
        L.save("estofado_orm.jpg", np.stack([np.ones_like(r), r, .92 - .75 * mm[..., 0] - .2 * w], -1))
    # tejidos
    if not have("lino_col.jpg", "lino_nrm.jpg"):
        a = np.arange(N); wv = (np.sin(a * 2 * np.pi * 256 / N)[None] * .5 + np.sin(a * 2 * np.pi * 256 / N)[:, None] * .5); f = L.fbm(N, N, 8, 7, 71)
        L.save("lino_col.jpg", np.clip(.92 + .05 * (f - .5)[..., None] + .02 * wv[..., None], 0, 1) * np.array([1, .985, .95])); L.save("lino_nrm.jpg", L.normal_from(wv * .5 + f * 2, .8))
    if not have("terciopelo_col.jpg"):
        f = L.fbm(N, N, 6, 8, 81); g = L.fbm(N, N, 200, 3, 82); L.save("terciopelo_col.jpg", np.repeat(np.clip(.74 + .30 * (f - .5) + .24 * (g - .5), 0, 1)[..., None], 3, 2))
    if not have("madera_col.jpg"):
        t = L.fbm(N, N, 3, 7, 91, aniso=(12, 1)); L.save("madera_col.jpg", ramp((t - .25) * 1.8, [(.11, .055, .035), (.22, .11, .065), (.31, .17, .10)]))
    if not have("marmol_negro_col.jpg"):
        f = L.fbm(N, N, 4, 7, 101); v = _vetas(102, 4, 520, 80) ; v2 = _vetas(105, 8, 520, 150); m = np.clip((L.fbm(N, N, 4, 5, 107) - .36) * 5, 0, 1)
        c = ramp((f - .25) * 1.8, [(.035, .04, .05), (.075, .085, .10), (.13, .145, .17)]); k = np.clip(v * m * 1.15 + v2 * .55 * m, 0, 1)[..., None]
        L.save("marmol_negro_col.jpg", c * (1 - k) + np.array([.74, .77, .82]) * k)
    return p

def materiales():
    p = texturas(); m = L.material; M = {}
    M["rojo"] = m("MM_JaspeRojo", tex=p("jaspe_rojo_col.jpg"), rough=.34, coat=.15)
    M["crema"] = m("MM_JaspeCrema", tex=p("jaspe_crema_col.jpg"), rough=.42)
    M["verde"] = m("MM_JaspeVerde", tex=p("jaspe_verde_col.jpg"), rough=.4)
    M["oro"] = m("MM_OroFino", tex=p("oro_col.jpg"), orm=p("oro_orm.jpg"), nrm=p("oro_nrm.jpg"), nk=.5, metal=1, double=True)
    M["poli"] = m("MM_Policromia", rough=.40, vcol=True, double=True)
    M["estofado"] = m("MM_Estofado", tex=p("estofado_col.jpg"), orm=p("estofado_orm.jpg"), vcol=True, metal=1, double=True)
    M["plata"] = m("MM_Plata", (.86, .86, .85), .24, 1, double=True)
    M["laton"] = m("MM_Laton", (.83, .62, .28), .28, 1, double=True)
    M["lino"] = m("MM_Lino", tex=p("lino_col.jpg"), nrm=p("lino_nrm.jpg"), nk=.35, rough=.85, vcol=True, double=True)
    M["terciopelo"] = m("MM_Terciopelo", tex=p("terciopelo_col.jpg"), rough=.88, sheen=.35, vcol=True, double=True)
    M["madera"] = m("MM_Madera", tex=p("madera_col.jpg"), rough=.4)
    M["negro"] = m("MM_MarmolNegro", tex=p("marmol_negro_col.jpg"), rough=.22, coat=.3)
    M["cera"] = m("MM_Cera", (.93, .88, .74), .45)
    M["cerar"] = m("MM_VasoRojo", (.75, .03, .03), .2, emit=((.8, .02, .01), .6))
    M["ojo"] = m("MM_OjoCristal", rough=.06, vcol=True, coat=.6)
    M["vidrio"] = m("MM_Lagrima", (.95, .97, 1), .03, alpha=.35)
    M["hueco"] = m("MM_Hueco", (.03, .028, .025), .9)
    M['estofado']['uvs'] = 5.0; M['oro']['uvs'] = 1.6; M['lino']['uvs'] = 2.0; M['negro']['uvs'] = 1.5
    return M
