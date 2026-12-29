"""Convierte una máscara de relieve (bordado trazado sobre fotografía) en mapa normal glTF (+Y).
Uso: python mask-to-normal.py mascara.png normal.png [fuerza]"""
import sys, numpy as np
def normal(h, fuerza=4.0):
    gy, gx = np.gradient(h.astype(np.float32))
    n = np.dstack([-gx * fuerza, gy * fuerza, np.ones_like(h, np.float32)])   # +Y hacia arriba de la imagen
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return ((n * .5 + .5) * 255).round().astype(np.uint8)
if __name__ == '__main__':
    if len(sys.argv) < 3:
        y, x = np.mgrid[0:64, 0:64]; h = np.clip(1 - np.hypot(x - 32, y - 32) / 20, 0, 1); n = normal(h, 8)
        assert n[32, 18, 0] < 128 < n[32, 46, 0] and n[18, 32, 1] > 128 > n[46, 32, 1] and n[2, 2, 2] == 255
        print('OK normales orientadas hacia fuera (convención glTF)')
    else:
        from PIL import Image
        h = np.asarray(Image.open(sys.argv[1]).convert('L'), np.float32) / 255
        Image.fromarray(normal(h, float(sys.argv[3]) if len(sys.argv) > 3 else 4)).save(sys.argv[2])
