# Patrones de las prendas como rejillas estructuradas. Cada prenda es una lista de «paños» (rejillas filas × columnas):
# así los LOD salen submuestreando la misma rejilla (paso 1 = maestro, 2, 4, 8) y las UV son las mismas en todos.
import numpy as np

N, KH, RS, RA = 160, 16, 16, 24          # columnas del cuerpo; columnas y filas de la sisa; filas del hombro
MT, NM, MM = 136, 2 * (KH + RA), 56       # filas del cuerpo; columnas y filas de la manga
FC = 104                                  # filas del capuz
FCONO = 48                                # filas del cono (hasta la frente)
PANEL = .026                              # medio ancho de la banda de botones entre vivos rojos (m)


def suave(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)


def anillo(a, b, yc, z, n=N, exp=2.2, panel=PANEL, onda=0, fase=0):
    """Superelipse con columna 0 al frente (-Y) y sentido hacia +X. Las columnas ±4 quedan a ±panel."""
    t = np.linspace(0, 2 * np.pi, 2001); c, s = np.cos(t), np.sin(t)
    x = a * np.sign(s) * abs(s) ** (2 / exp); y = -b * np.sign(c) * abs(c) ** (2 / exp)
    if onda: r = 1 + onda * np.cos(fase * t); x, y = x * r, y * r
    L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))]); S = L[-1]; h = n // 2; q = np.arange(h + 1)
    if panel: d = np.where(q <= 4, panel * q / 4, panel + (S / 2 - panel) * (q - 4) / (h - 4))
    else: d = S / 2 * q / h
    d = np.concatenate([d, S - d[1:h][::-1]])
    return np.stack([np.interp(d, L, x), np.interp(d, L, y) + yc, np.full(n, z)], 1)


def interp(claves, z):
    k = np.array(claves, float); return [np.interp(z, k[:, 0], k[:, i]) for i in range(1, k.shape[1])]


def tunica(c, holgura=1.0):
    """Devuelve posiciones de partida, patrón (longitudes de reposo) y caras. Filas: cuello -> bajo."""
    S = c["alt"] / 1.76; h = c["huesos"]; sh = h["upperarm_l"][0]; ck = h["neck_01"][0]; zc = .57 * c["alt"]
    zs = sh[2] + .045 * S                                     # línea del hombro sobre la articulación
    f = np.arange(MT + 1); rw = RS + RA + 28                   # fila de la cintura
    def filas(patron):
        R = np.zeros((MT + 1, N, 3))
        blus = .06 * S if patron else .0
        for i in f:
            if i <= RS:                                        # cuello -> punta del hombro
                t = i / RS; a = .066 * S + (sh[0] + .035 * S - .066 * S) * t; b = (.075 + .030 * np.sin(t * np.pi / 2)) * S
                z = ck[2] + .010 * S + (zs - .004 * S - ck[2] - .010 * S) * t ** 1.25; R[i] = anillo(a, b, -.018 * S, z, exp=2.0 + .3 * t)
            elif i <= rw:
                t = (i - RS) / (rw - RS); a = np.interp(t, [0, .12, .45, 1], [sh[0] + .035 * S, sh[0] + .055 * S, .262 * S, .262 * S if patron else .172 * S + 0 * t])
                b = np.interp(t, [0, .3, .5, 1], [.105 * S, .150 * S, .178 * S, .182 * S if patron else .137 * S]); z = zs - .004 * S - (zs - zc + blus) * t
                R[i] = anillo(a * holgura, b * holgura, -.030 * S, z, exp=2.3, onda=0 if patron else .02 * suave((t - .6) / .4), fase=22)
            else:
                t = (i - rw) / (MT - rw); z = zc - blus - (zc - .100 * S) * t
                a0, b0 = (.262, .182) if patron else (.172, .137); q = t if patron else suave(t * 3)
                a = (a0 + (.330 - a0) * t) if patron else (a0 + (.262 + .068 * t - a0) * q); b = (b0 + (.295 - b0) * t) if patron else (b0 + (.182 + .113 * t - b0) * q)
                R[i] = anillo(a * S * holgura, b * S * holgura, -.030 * S, z, exp=2.15, onda=0 if patron else .02 * (1 - suave(t * 4)), fase=22)
        return R
    A, B = filas(False), filas(True)
    idx = np.arange((MT + 1) * N).reshape(MT + 1, N); caras = []
    huecos = [(N // 4 - KH // 2, 1), (3 * N // 4 - KH // 2, -1)]
    dentro = lambda i, j: RS <= i < RS + RA and any(k <= j < k + KH for k, _ in huecos)
    def cuadros(paso):
        out = []
        for i in range(0, MT, paso):
            for j in range(0, N, paso):
                if not dentro(i, j): out.append((idx[i, j], idx[min(i + paso, MT), j], idx[min(i + paso, MT), (j + paso) % N], idx[i, (j + paso) % N]))
        return out
    pa, pb, mangas = [A.reshape(-1, 3)], [B.reshape(-1, 3)], []; base = idx.size
    for k0, sg in huecos:
        l = "l" if sg > 0 else "r"
        borde = [idx[RS, k0 + j] for j in range(KH)] + [idx[RS + i, k0 + KH] for i in range(RA)] + [idx[RS + RA, k0 + KH - j] for j in range(KH)] + [idx[RS + RA - i, k0] for i in range(RA)]
        borde = np.array(borde); H, E, M = h[f"upperarm_{l}"][0], h[f"lowerarm_{l}"][0], h[f"hand_{l}"][0]; M = M + (M - E) / np.linalg.norm(M - E) * .012 * S
        L1, L2 = np.linalg.norm(E - H), np.linalg.norm(M - E); ids = np.arange(MM * NM).reshape(MM, NM) + base; base += MM * NM
        q0 = A.reshape(-1, 3)[borde]; cen = q0.mean(0); ini = max(.0, (cen - H) @ (E - H) / L1)
        R0 = np.zeros((MM, NM, 3)); up = np.array([0, 0, 1.])
        d1, d2 = (E - H) / L1, (M - E) / L2
        # ángulo de cada columna alrededor del brazo, tomado del borde de la sisa
        def base_(d): y = np.cross(up, d); y /= np.linalg.norm(y); return y, np.cross(d, y)
        y1, z1 = base_(d1); ang = np.unwrap(np.arctan2((q0 - cen) @ z1, (q0 - cen) @ y1)); sent = np.sign(ang[-1] - ang[0]); ang_u = ang[8] + sent * 2 * np.pi * (np.arange(NM) - 8) / NM
        tot = L1 - ini + L2
        for i in range(MM):
            t = (i + 1) / MM; s = ini + tot * t; q = suave((s - L1 + .05) / .10); d = d1 * (1 - q) + d2 * q; d /= np.linalg.norm(d); y, z = base_(d)
            p = H + d1 * s if s < L1 else E + d2 * (s - L1); r = np.interp(t, [0, .25, .55, 1], [.102, .098, .090, .063]) * S; m = suave(t / .16); an = ang * (1 - m) + ang_u * m
            circ = p + np.outer(np.cos(an), y) * r + np.outer(np.sin(an), z) * r * 1.05; R0[i] = (q0 + (p - cen)) * (1 - m) + circ * m if m < 1 else circ
        pa.append(R0.reshape(-1, 3)); pb.append(R0.reshape(-1, 3)); mangas.append((np.vstack([borde[None], ids]), sg))
    def cuadros_m(paso):
        out = []
        for g, sg in mangas:
            F = list(range(0, MM + 1, paso))
            for a_, b_ in zip(F[:-1], F[1:]):
                for j in range(0, NM, paso): out.append((g[a_, j], g[a_, (j + paso) % NM], g[b_, (j + paso) % NM], g[b_, j]))
        return out
    caras = cuadros(1) + cuadros_m(1)
    return dict(P0=np.vstack(pa), PR=np.vstack(pb), F=caras, lod=lambda p: cuadros(p) + cuadros_m(p), idx=idx, mangas=mangas, rw=rw, zc=zc)


def capuz(c, caido=False, largo_cono=.56):
    """Capuz de una pieza: cono + antifaz por delante + esclavina larga por detrás. Filas: punta -> borde."""
    S = c["alt"] / 1.76; oj = (c["ojos"][0] + c["ojos"][1]) / 2; V = c["V"]; cor = V[:, 2].max(); m = V[:, 2] > oj[2]; yc = (V[m, 1].min() + V[m, 1].max()) / 2
    ch = S ** .45                                              # la cabeza crece menos que la estatura
    est = caido and largo_cono < .8                            # capuz del portador: antifaz recto y estrecho (en las fotos, bajo = 1,7 veces la cabeza)
    Lc = largo_cono * ch; r0 = .104 * ch; n = N
    th = 2 * np.pi * np.arange(n) / n; at = np.minimum(th, 2 * np.pi - th) / np.pi   # 0 frente, 1 espalda
    largo = np.interp(at, [0, .10, .18, .28, .40, .52, .66, .82, 1], [.510, .513, .500, .385, .265, .305, .43, .55, .59] if est else [.490, .484, .455, .398, .362, .385, .52, .675, .745] if caido else [.535, .530, .505, .460, .430, .475, .61, .725, .770]) * S      # caída bajo la frente
    def cen(z): return np.array([0, yc, z])
    zf = oj[2] + .075 * ch                                     # fila de la frente, por delante
    A = np.zeros((FC + 1, n, 3)); B = np.zeros_like(A)
    inc = np.radians(11); eje = np.array([0, np.sin(inc), np.cos(inc)])
    b0 = np.array([0, yc, zf + .012 * ch]); u = np.array([1., 0, 0]); w = np.cross(eje, u)
    for i in range(FC + 1):
        if i <= FCONO:
            t = i / FCONO; s = Lc * t; r = r0 * (t ** .93) * (1 + .0 * t) + .003; rx, ry = r * .92, r * 1.10
            B[i] = b0 + eje * (Lc - s) + np.outer(np.sin(th), u) * rx + np.outer(-np.cos(th), -w if w[1] < 0 else w) * ry
            if caido:                                          # punta doblada: sube 3 cm y cae por detrás de la cabeza
                k = Lc - s; R = .118 * ch; top = .055 * ch
                if k < top: p = b0 + np.array([0, 0, 1.]) * k; d = np.array([0, 0, 1.])
                else:
                    an = min((k - top) / R, np.radians(172)); ex = max(0, k - top - R * np.radians(172)); d = np.array([0, np.sin(an), np.cos(an)])
                    p = b0 + np.array([0, R * (1 - np.cos(an)), top + R * np.sin(an)]) + d * ex
                v = np.cross(d, u); v = v if v[1] > 0 or abs(v[1]) < 1e-6 and v[2] < 0 else -v
                ap = 1 - .74 * suave((k - top + .02) / .12)
                A[i] = p + np.outer(np.sin(th), u) * rx + np.outer(-np.cos(th), np.cross(u, d) * -1) * ry * ap
            else: A[i] = B[i]
        else:
            t = (i - FCONO) / (FC - FCONO); s = largo * t
            circ = 2 * np.pi * r0 + ((1.05 if est else 1.52 if caido else 1.95) * S - 2 * np.pi * r0) * t ** .82; rm = circ / (2 * np.pi)
            zr = B[FCONO, :, 2] if not caido else None; dz = B[FCONO, :, 2] - (zf + .012 * ch); z = zf + .012 * ch - s * .92 + dz * (1 - t)
            ax, ay = rm * (.92 + .28 * suave(t * 1.6)), rm * (1.10 - .30 * suave(t * 1.6))
            B[i] = np.stack([ax * np.sin(th), yc - ay * np.cos(th), z], 1); z = z - (dz * (1 - t) if caido else 0)
            sh = c["huesos"]["upperarm_l"][0]
            # partida: por fuera de cabeza, hombros y pecho
            q = suave((zf - z) / (.17 * ch)); a2 = np.interp(zf - z, [0, .16 * ch, .27 * S, .75 * S], [ax.max() * 1.02, .125 * ch, *((sh[0] - .035 * S, sh[0] - .02 * S) if est else (sh[0] + .105 * S, sh[0] + .24 * S))]); b2 = np.interp(zf - z, [0, .16 * ch, .29 * S, .50 * S, .75 * S], [ay.max() * 1.02, .130 * ch, .190 * S, *((.20 * S, .21 * S) if est else (.27 * S, .29 * S))])
            on = 1 + (.03 if caido else .055) * suave((t - .12) / .3) * np.cos(9 * th + .6)
            A[i] = np.stack([a2 * on * np.sin(th), yc + .02 * q * S - b2 * on * np.cos(th), z], 1)
    idx = np.arange((FC + 1) * n).reshape(FC + 1, n)
    def cuadros(paso): return [(idx[i, j], idx[i + paso, j], idx[i + paso, (j + paso) % n], idx[i, (j + paso) % n]) for i in range(0, FC, paso) for j in range(0, n, paso)]
    return dict(P0=A.reshape(-1, 3), PR=B.reshape(-1, 3), F=cuadros(1), lod=cuadros, idx=idx, eje=eje, b0=b0, r0=r0, Lc=Lc, ch=ch, oj=oj, yc=yc)


NC, MC = 144, 112


def capa(c):
    """Capa larga de terciopelo de quien porta la cruz de guía: abierta por delante, del cuello al suelo."""
    S = c["alt"] / 1.76; h = c["huesos"]; ck = h["neck_01"][0]; sh = h["upperarm_l"][0]
    idx = np.arange((MC + 1) * (NC + 1)).reshape(MC + 1, NC + 1); A = np.zeros((MC + 1, NC + 1, 3)); B = np.zeros_like(A)
    v = np.linspace(-1, 1, NC + 1)
    for i in range(MC + 1):
        t = i / MC; L = (ck[2] + .02 * S + .06 * S) * t             # longitud recorrida
        hom = .235 * S; q = min(L / hom, 1); caida = max(0, L - hom)
        ang = v * np.radians(150 - 38 * suave(L / .45) + 14 * suave((L - .80) / .25))
        rx = (.085 + (sh[0] + .085 * S - .085) * q + .21 * S * suave(caida / (.42 * S)) + .03 * S * (caida / (1.3 * S))); ry = (.085 + (.17 * S - .085) * q + .09 * S * suave(caida / (.42 * S)) + .10 * S * (caida / (1.3 * S)))
        z = ck[2] + .022 * S - (ck[2] - sh[2] - .040 * S) * q ** 1.3 - caida
        on = 1 + .06 * suave(caida / .3) * np.cos(v * np.pi * 13)
        A[i] = np.stack([rx * on * np.sin(ang), -.018 * S + ry * on * np.cos(ang), np.full(NC + 1, max(z, .03))], 1)
        k = 1.0 + .0 * t; B[i] = np.stack([rx * k * np.sin(ang), -.018 * S + ry * k * np.cos(ang), np.full(NC + 1, z)], 1)
    def cuadros(p): return [(idx[i, j], idx[i, j + p], idx[i + p, j + p], idx[i + p, j]) for i in range(0, MC, p) for j in range(0, NC, p)]
    return dict(P0=A.reshape(-1, 3), PR=B.reshape(-1, 3), F=cuadros(1), lod=cuadros, idx=idx)
