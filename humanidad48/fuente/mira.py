# Vista rápida de componentes de las prendas (pintor). python mira.py salida.png id...
from base48 import *; import cv2; from PIL import Image
def vista(P, T, col, W=420, H=900, c=(0, .95), k=470, atras=False):
    s = -1 if atras else 1; X = np.stack([W / 2 + s * (P[:, 0] - c[0]) * k, H / 2 - (P[:, 2] - c[1]) * k], 1); d = P[:, 1] * s; n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; l = .55 + .45 * np.abs(n @ np.array([.3, -.8 * s, .5])); I = np.full((H, W, 3), 200, np.uint8)
    for t in np.argsort(-d[T].mean(1)): cv2.fillConvexPoly(I, np.round(X[T[t]] * 16).astype(np.int32), tuple(float(x) for x in col[t] * l[t]), cv2.LINE_8, 4)
    return I
if __name__ == "__main__":
    L = []
    for q in sys.argv[2:]:
        id_, _, ta = q.partition(":"); c = next(x for g in ("outfits", "shoes", "hair") for x in CAT[g] if x["id"] == id_); p = Pieza(c["file"]); P = cuerpo(ta or ("mujer" if "female" in id_ or "dress" in id_ else "hombre"))["P"]; V = p.ajusta(P); l = p.partes(); im = np.array(Image.open(texto(c["material"]["diffuse"].rsplit(".", 1)[0])).convert("RGB")); u = p.uv[p.U].mean(1) % 1; tx = im[((1 - u[:, 1]) * (im.shape[0] - 1)).astype(int), (u[:, 0] * (im.shape[1] - 1)).astype(int)]; r = np.random.default_rng(3).integers(40, 255, (l.max() + 1, 3))
        print(id_, len(V), len(p.T), [(int(i), int((l == i).sum()), V[p.T[l == i]].mean((0, 1)).round(2).tolist()) for i in np.unique(l)][:24]); I = np.hstack([vista(V, p.T, tx), vista(V, p.T, r[l].astype(float))]); cv2.putText(I, q, (5, 20), 0, .6, (255, 0, 0), 1); L.append(I)
    n = 3; W = [np.hstack(L[i:i + n] + [np.zeros_like(L[0])] * (n - len(L[i:i + n]))) for i in range(0, len(L), n)]; Image.fromarray(np.vstack(W)).resize((1680, int(1680 * sum(w.shape[0] for w in W) / W[0].shape[1]))).save(sys.argv[1])
