"""Láminas de las cartelas a partir de fotografías rectificadas (requiere las fotos originales; no se distribuyen)."""
import cv2, numpy as np, sys, os
from lib import TEX, normal_from, save
V = "/home/claude/ref/v/"; WEB = "/home/claude/edgaarfdez/misericordia-viveiro/img/galeria/"
def polis(h, w, P, k=1.):
    H = np.zeros((h, w), np.float32)
    for q, a in P: m = np.zeros((h, w), np.uint8); cv2.fillPoly(m, [np.array(q, np.int32)], 255, cv2.LINE_AA); d = cv2.distanceTransform((m > 127).astype(np.uint8), cv2.DIST_L2, 5); H = np.maximum(H, a * (.45 * (d > 0) + .55 * np.sqrt(np.clip(d / 26, 0, 1)))) 
    return cv2.GaussianBlur(H, (0, 0), 2.2)
def coronacion():
    im = cv2.imread(V + "c_cor.png"); h, w = 900, 672; s = cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)
    P = [([(330,560),(345,440),(390,415),(440,405),(490,420),(480,450),(470,490),(480,560),(440,600),(470,700),(460,745),(420,735),(400,690),(370,700),(340,755),(280,710),(310,640)], 1.0),
         ([(115,480),(170,440),(210,390),(290,370),(330,345),(385,360),(380,400),(340,440),(300,470),(270,500),(290,560),(290,650),(285,740),(240,730),(230,640),(190,690),(145,680),(170,620),(210,580),(190,510),(130,500)], .85),
         ([(220,380),(250,300),(310,285),(350,280),(390,270),(420,300),(410,340),(450,360),(440,390),(390,370),(330,330)], .62), ([(420,330),(440,260),(480,270),(530,290),(560,330),(590,400),(610,490),(600,545),(590,640),(560,710),(545,620),(500,600),(480,690),(450,680),(490,560),(480,500),(500,430),(480,360)], .72),
         ([(205,0),(275,0),(275,300),(205,380)], .25), ([(275,60),(560,60),(580,260),(490,260),(470,170),(430,115),(375,105),(320,130),(295,190),(290,270),(275,270)], .18)]
    H = polis(h, w, P); g = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; hp = np.clip(cv2.GaussianBlur(g, (0, 0), 1.2) - cv2.GaussianBlur(g, (0, 0), 14), -.18, .18); H = H + hp * .9
    lum = cv2.GaussianBlur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255, (0, 0), 90) + .10; c = im.astype(np.float32) / 255 / lum[..., None] * .30; c = np.clip(c, 0, 1) ** .92
    cv2.imwrite(os.path.join(TEX, "cartela_coronacion_col.jpg"), np.clip(c * 255, 0, 255).astype(np.uint8), [1, 93]); np.save(os.path.join(TEX, "cartela_coronacion_h.npy"), cv2.resize(H, (336, 450)).astype(np.float16))
    save("cartela_coronacion_nrm.jpg", normal_from(cv2.resize(H, (im.shape[1], im.shape[0])), 9.0))
def baja(nom, src, c, ax, ang=0, gan=1.6):
    """Cartela visible solo a baja resolución: color rectificado y suavizado. PROVISIONAL."""
    im = cv2.imread(src); w, h = 384, 514; X, Y = np.meshgrid(np.linspace(-1, 1, w), np.linspace(-1, 1, h)); a = np.radians(ang); x = c[0] + X * ax[0] * np.cos(a) - Y * ax[1] * np.sin(a); y = c[1] + X * ax[0] * np.sin(a) + Y * ax[1] * np.cos(a)
    r = cv2.remap(im, x.astype(np.float32), y.astype(np.float32), cv2.INTER_CUBIC); r = cv2.bilateralFilter(cv2.convertScaleAbs(r, alpha=gan), 9, 40, 9); g = cv2.cvtColor(r, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255; q = g / (cv2.GaussianBlur(g, (0, 0), 70) + .08) * .27; r = np.clip(np.stack([q * .74, q * .88, q], -1) * 255, 0, 235).astype(np.uint8)     # se descarta el tinte de la luz de escena
    cv2.imwrite(os.path.join(TEX, f"cartela_{nom}_col.jpg"), r, [1, 90]); np.save(os.path.join(TEX, f"cartela_{nom}_h.npy"), cv2.resize(np.clip(cv2.GaussianBlur(g, (0, 0), 5) - cv2.GaussianBlur(g, (0, 0), 60), -.2, .4) * 1.6, (192, 257)).astype(np.float16))
def ovalos():
    im = cv2.imread(V + "c_esc.png"); h, w = im.shape[:2]; k = h / 900; f = lambda x0, x1, y0, y1, n: cv2.imwrite(os.path.join(TEX, n), cv2.resize(cv2.bilateralFilter(im[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)], 9, 30, 9), (256, 384), interpolation=cv2.INTER_CUBIC), [1, 92]); f(130, 310, 470, 740, "escudo_ovalo_i_col.jpg"); f(345, 520, 470, 740, "escudo_ovalo_d_col.jpg")
if __name__ == "__main__":
    coronacion()
    baja("esq_del_izq", WEB + "ecce-homo-frente.jpg", (933, 1026), (24, 42), 9, 1.9); baja("lat_izq", WEB + "ecce-homo-noche.jpg", (786, 1165), (22.5, 32), 0, 1.35); baja("lat_der", WEB + "ecce-homo-paso.jpg", (946, 836), (22, 33), 2, 1.5); baja("esq_tras_der", WEB + "ecce-homo-paso.jpg", (391, 867), (19, 36), -6, 1.7)
