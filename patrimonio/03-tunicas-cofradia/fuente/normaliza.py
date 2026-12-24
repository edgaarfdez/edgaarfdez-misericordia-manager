# LOD0: reparte el color entre factor y textura. Así, si un visor no carga la textura, la prenda conserva su color (negro o rojo) en vez de salir blanca.
import json, os
import cv2, numpy as np
TX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "texturas")
FACT = {"tunica_col.jpg": (30, 28, 31), "capa_col.jpg": (150, 14, 24), "capuz_capirote_rojo_col.png": (172, 14, 24), "capuz_caido_rojo_col.png": (172, 14, 24), "capuz_caido_largo_rojo_col.png": (172, 14, 24), "capuz_caido_negro_col.png": (31, 28, 31)}      # RGB sRGB
L = np.arange(256) / 255.; L = np.where(L > .04045, ((L + .055) / 1.055) ** 2.4, L / 12.92)
S = lambda v: np.where(v > .0031308, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - .055, v * 12.92)
if __name__ == "__main__":
    for f, m in FACT.items():
        q = cv2.imread(f"{TX}/{f}", -1); rec = []
        for c, k in enumerate(m[::-1]):
            t = np.clip(S(L / L[k]), 0, 1) * 255; rec.append(round(float((q[..., c] > k).mean() * 100), 2)); q[..., c] = np.round(t).astype(np.uint8)[q[..., c]]
        b, e = os.path.splitext(f); cv2.imwrite(f"{TX}/{b}0{e}", q, [cv2.IMWRITE_JPEG_QUALITY, 94] if e == ".jpg" else [cv2.IMWRITE_PNG_COMPRESSION, 9]); print(f, "recortado % (B,G,R):", rec)
