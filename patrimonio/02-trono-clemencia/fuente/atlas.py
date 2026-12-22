"""Compone el atlas PBR de la orfebrería (8192 px, 5 px/mm) a partir de los relieves."""
import os, json, numpy as np, cv2, relieves as R
S = 8192; TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "texturas"); CACHE = "/tmp/relieves"; os.makedirs(TEX, exist_ok=True); os.makedirs(CACHE, exist_ok=True)
SITIO = dict(friso_lado=(8, 8), esquina=(7290, 8), friso_frente=(8, 2430), medallon=(4060, 2430), medallon_lado=(8, 4860), cresteria=(8, 7390), placa_varal=(2260, 5060), encaje_varal=(3360, 5060), banda_peana=(2260, 6920))
def mapas(b, campo=None):
    """altura (mm) -> color, normal, oclusión/rugosidad/metal y alfa"""
    al = b > -900; h = np.where(al, b, 0.).astype(np.float32); hf = cv2.GaussianBlur(h, (0, 0), 1.0); gx = cv2.Sobel(hf, cv2.CV_32F, 1, 0, ksize=3) / 8 * 5; gy = cv2.Sobel(hf, cv2.CV_32F, 0, 1, ksize=3) / 8 * 5; ln = np.sqrt(gx * gx + gy * gy + 1); N = np.stack([-gx / ln, gy / ln, 1 / ln], -1)
    ao = np.ones_like(h); w = cv2.GaussianBlur(al.astype(np.float32), (0, 0), 1) + 1e-3
    for sg, k in ((6, .085), (18, .055), (50, .032)):
        f = 1 / max(1, sg / 6); q = cv2.resize(h, None, fx=f, fy=f, interpolation=cv2.INTER_AREA); d = cv2.resize(cv2.GaussianBlur(q, (0, 0), sg * f), (h.shape[1], h.shape[0])) - h; ao *= np.exp(-k * np.clip(d, 0, None))
    ao = np.clip(ao, 0, 1); cur = np.clip((h - cv2.GaussianBlur(h, (0, 0), 5)) / 2.2, -1, 1); pat = np.clip(1.75 * (1 - ao) + .30 * np.clip(-cur, 0, 1), 0, 1) ** .85
    rn = cv2.resize(np.random.default_rng(3).normal(size=(h.shape[0] // 24 + 2, h.shape[1] // 24 + 2)).astype(np.float32), (h.shape[1], h.shape[0]), interpolation=cv2.INTER_CUBIC)
    lim, osc = np.array([.80, .795, .78]), np.array([.055, .052, .050]); col = lim * (1 - pat[..., None]) + osc * pat[..., None]; col *= (1 + .018 * rn)[..., None]
    if campo is not None: k = cv2.GaussianBlur((np.abs(b - campo) < .02).astype(np.float32), (0, 0), 1.5); col *= (1 - .50 * k)[..., None]
    else: k = 0
    rough = np.clip(.10 * k + .13 + .30 * pat + .025 * rn - .05 * np.clip(cur, 0, 1), .09, .7); return al, h, col, N, ao, rough
if __name__ == "__main__":
    import sys; C = np.zeros((S, S, 4), np.uint8); C[..., :3] = 150; NN = np.zeros((S, S, 3), np.uint8); NN[:] = (255, 128, 128); O = np.zeros((S, S, 3), np.uint8); O[:] = (255, 60, 255); HH = np.zeros((S, S), np.uint16); info = {}
    for k, f in R.PIEZAS.items():
        p = f(); np.save(f"{CACHE}/{k}.npy", p.b); al, h, col, N, ao, ro = mapas(p.b, p.campo); x, y = SITIO[k]; H, W = h.shape; assert x + W <= S and y + H <= S, k; sl = np.s_[y:y + H, x:x + W]
        cc = (np.clip(col, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[..., ::-1]; bl = cv2.inpaint(cv2.resize(cc, (W // 8, H // 8), interpolation=cv2.INTER_AREA), cv2.resize((~al).astype(np.uint8), (W // 8, H // 8)), 3, cv2.INPAINT_TELEA) if (~al).any() else None
        if bl is not None: cc = np.where(al[..., None], cc, cv2.resize(bl, (W, H)))
        C[sl] = np.dstack([cc, al.astype(np.uint8) * 255]); NN[sl] = ((np.stack([N[..., 2], N[..., 1], N[..., 0]], -1) * .5 + .5) * 255).astype(np.uint8); O[sl] = np.stack([np.full_like(ao, 255), ro * 255, ao * 255], -1).astype(np.uint8); HH[sl] = (np.clip(h, 0, 65) * 1000).astype(np.uint16); info[k] = dict(px=[x, y, W, H], mm=[p.x0, p.x1, p.z0, p.z1], hueco=float(1 - al.mean()), hmax=float(h.max())); print(k, W, H, round(info[k]["hueco"], 3), h.max(), flush=True)
    cv2.imwrite(f"{TEX}/orfebreria_col.png", C, [cv2.IMWRITE_PNG_COMPRESSION, 6]); cv2.imwrite(f"{TEX}/orfebreria_nrm.jpg", NN, [1, 93]); cv2.imwrite(f"{TEX}/orfebreria_orm.jpg", O, [1, 90]); cv2.imwrite(f"{TEX}/orfebreria_altura.png", cv2.resize(HH, (4096, 4096), interpolation=cv2.INTER_AREA)); json.dump(info, open(f"{TEX}/orfebreria.json", "w"), indent=1)
