"""Horneado de la talla sobre los paños desplegados (u, z): altura, normales, oclusión y color a partir de la malla maestra.
Cada paño se rasteriza con rayos perpendiculares, de modo que los mapas coinciden al milímetro con la geometría."""
import os, math
import numpy as np, cv2, open3d as o3d
import lib as L
from lib import TEX
PPM, H0, H1, W, HT = 1100, -.004, .852, 2048, 2048      # píxeles por metro, cotas del paño, atlas
PANOS = {"lat": (0., 1.861, 0), "fre": (0., .905, 0), "esq": (-.235, .235, 1010)}      # u0, u1, x de inicio en el atlas
FILA = {"lat": 0, "fre": 1, "esq": 1}
def malla(rels, base):
    V, F, C, D, k = [], [], [], [], 0
    for R in rels:
        for v, f, c, m, uv in R.p:
            V.append(v); f = np.asarray([q if len(q) == 4 else (*q, q[-1]) for q in f]); F.append(np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]) + k); C.append(c); D.append(np.full(len(v), m == "fondo")); k += len(v)
    if base is not None: v, f, c = base; V.append(v); F.append(f + k); C.append(c); D.append(np.zeros(len(v), bool))
    return np.concatenate(V), np.concatenate(F), np.concatenate(C), np.concatenate(D)
def paño(nom, rels, base):
    u0, u1, x0 = PANOS[nom]; V, F, C, D = malla(rels, base); s = o3d.t.geometry.RaycastingScene(); s.add_triangles(o3d.core.Tensor(V.astype(np.float32)), o3d.core.Tensor(F.astype(np.uint32))); w, h = int((u1 - u0) * PPM), int((H1 - H0) * PPM)
    X, Z = np.meshgrid(u0 + (np.arange(w) + .5) / PPM, H1 - (np.arange(h) + .5) / PPM); O = np.stack([X, Z, 0 * X + .6, 0 * X, 0 * X, 0 * X - 1], -1).astype(np.float32); r = s.cast_rays(o3d.core.Tensor(O)); t = r["t_hit"].numpy(); hit = np.isfinite(t); d = np.where(hit, .6 - t, -.06); pid = r["primitive_ids"].numpy(); pid = np.where(hit, pid, 0).astype(np.int64); uv = r["primitive_uvs"].numpy(); f = F[pid]; a, b = uv[..., 0:1], uv[..., 1:2]; col = C[f[..., 0]] * (1 - a - b) + C[f[..., 1]] * a + C[f[..., 2]] * b; osc = D[f[..., 0]] & hit
    n = r["primitive_normals"].numpy(); n = n * np.where(n[..., 2:] < 0, -1, 1); n = np.where(hit[..., None], n, [0, 0, 1.]); n = np.stack([cv2.GaussianBlur(n[..., i], (0, 0), .7) for i in range(3)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); n[..., 2] = np.maximum(n[..., 2], .22); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    # oclusión por rayos en semiesfera
    i = np.arange(40) + .5; ph = np.arccos(1 - i / 40 * .96); th = np.pi * (1 + 5 ** .5) * i; q = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); oc = np.zeros((h, w), np.float32); P = np.stack([X, Z, d], -1) + n * .002
    for v in q:
        dr = np.broadcast_to(v, P.shape) + n * .35; dr = dr / np.linalg.norm(dr, axis=-1, keepdims=True); tt = s.cast_rays(o3d.core.Tensor(np.concatenate([P, dr], -1).astype(np.float32)))["t_hit"].numpy(); oc += np.clip(1 - tt / .10, 0, 1)
    ao = np.clip(1 - 1.25 * oc / 40, .12, 1); return dict(d=d, n=n, c=col, ao=ao, hit=hit, osc=osc, w=w, h=h, x0=x0, y0=FILA[nom] * 1010, u0=u0)
def atlas(P):
    A = np.zeros((HT, W, 4), np.float32); A[..., :3] = (.45, .36, .2); N = np.zeros((HT, W, 3), np.float32); N[..., 2] = 1; O = np.ones((HT, W, 3), np.float32) * (1, .4, 1); D = np.zeros((HT, W), np.float32); oro = cv2.imread(os.path.join(TEX, "oro_talla_col.jpg"))[..., ::-1] / 255.; rg = cv2.imread(os.path.join(TEX, "oro_talla_orm.jpg"))[..., 1] / 255.
    for p in P.values():
        y, x, h, w = p["y0"], p["x0"], p["h"], p["w"]; s = (slice(y, y + h), slice(x, x + w)); c = oro[:h, :w] * p["c"] ** (1 / 1.0) * (.35 + .65 * p["ao"][..., None]); c = np.where(p["osc"][..., None], c * .10, c); A[s] = np.concatenate([c, p["hit"][..., None]], -1); N[s] = p["n"]; O[s] = np.stack([p["ao"], np.where(p["osc"], .9, rg[:h, :w]), np.where(p["osc"], 0, 1)], -1); D[s] = p["d"]
    a = (A[..., 3] > .5).astype(np.uint8); c = (np.clip(A[..., :3], 0, 1) * 255).astype(np.uint8)[..., ::-1]; f = cv2.inpaint(c, cv2.dilate(1 - a, None) * (1 - a), 3, cv2.INPAINT_TELEA) if False else c
    cv2.imwrite(os.path.join(TEX, "talla_horneada_col.png"), np.dstack([f, a * 255]), [cv2.IMWRITE_PNG_COMPRESSION, 9]); cv2.imwrite(os.path.join(TEX, "talla_horneada_nrm.jpg"), ((N * .5 + .5) * 255).astype(np.uint8)[..., ::-1], [1, 93]); cv2.imwrite(os.path.join(TEX, "talla_horneada_orm.jpg"), (O * 255).astype(np.uint8)[..., ::-1], [1, 90]); cv2.imwrite(os.path.join(TEX, "talla_horneada_altura_16bit.png"), np.clip((D + .06) / .30 * 65535, 0, 65535).astype(np.uint16)); return D
def base_perfil(P1, P2, u0, u1):
    """Molduras lisas del canasto como tira extruida en u (para que figuren en el horneado)."""
    pr = [(o, z) for o, z in P1] + [(-.044, .176), (-.052, .200), (-.052, .430), (-.046, .452)] + [(o, z) for o, z in P2 if z < .667]; n = len(pr); V = np.array([(u, z, o) for u in (u0 - .01, u1 + .01) for o, z in pr]); F = np.array([t for i in range(n - 1) for t in ((i, i + 1, n + i + 1), (i, n + i + 1, n + i))]); return V, F, np.ones((2 * n, 3)) * .9
