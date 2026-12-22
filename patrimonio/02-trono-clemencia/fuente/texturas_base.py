"""Texturas en mosaico propias: plata lisa y madera."""
import numpy as np, cv2, os
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "texturas"); r = np.random.default_rng(5); S = 2048
def ru(sx, sy, k): 
    a = r.normal(size=(S, S)).astype(np.float32); a = cv2.GaussianBlur(np.tile(a, (1, 1)), (0, 0), sigmaX=sx, sigmaY=sy, borderType=cv2.BORDER_WRAP) if False else np.real(np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * np.pi ** 2 * ((np.fft.fftfreq(S)[None] * sx) ** 2 + (np.fft.fftfreq(S)[:, None] * sy) ** 2)))); return k * a / a.std()
m = ru(60, 60, 1) + .6 * ru(14, 14, 1); f = ru(1.2, 1.2, 1); c = np.array([.72, .71, .69]) * (1 + .035 * m + .012 * f)[..., None]; cv2.imwrite(f"{T}/plata_col.jpg", (np.clip(c, 0, 1) ** (1 / 2.2) * 255)[..., ::-1].astype(np.uint8), [1, 92])
ro = np.clip(.15 + .04 * m + .02 * f, .06, .5); cv2.imwrite(f"{T}/plata_orm.jpg", (np.stack([np.ones_like(ro), ro, np.ones_like(ro)], -1) * 255).astype(np.uint8), [1, 92])
h = ru(5, 5, .5) + .3 * ru(40, 40, 1); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .18; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .18; l = np.sqrt(gx ** 2 + gy ** 2 + 1); cv2.imwrite(f"{T}/plata_nrm.jpg", ((np.stack([1 / l, gy / l, -gx / l], -1) * .5 + .5) * 255).astype(np.uint8), [1, 94])
v = ru(220, 5, 1) + .5 * ru(400, 1.6, 1) + .4 * ru(90, 40, 1); c = np.array([.36, .215, .105]) * (1 + .16 * v)[..., None]; cv2.imwrite(f"{T}/madera_col.jpg", cv2.resize((np.clip(c, 0, 1) ** (1 / 2.2) * 255)[..., ::-1].astype(np.uint8), (1024, 1024), interpolation=cv2.INTER_AREA), [1, 90])
