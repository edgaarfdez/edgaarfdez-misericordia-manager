"""Variante para repositorio público: sustituye en texturas y GLB las láminas obtenidas de fotografías de terceros
por láminas propias (relieve trazado a mano, sin píxeles de foto). Uso: python variante_publica.py <carpeta_modelos> <carpeta_texturas> <destino>"""
import sys, os, json, struct, shutil, glob
import numpy as np, cv2
from cartelas_foto import polis
from lib import normal_from
def laminas(dst):
    P = [([(330,560),(345,440),(390,415),(440,405),(490,420),(480,450),(470,490),(480,560),(440,600),(470,700),(460,745),(420,735),(400,690),(370,700),(340,755),(280,710),(310,640)], 1.0), ([(115,480),(170,440),(210,390),(290,370),(330,345),(385,360),(380,400),(340,440),(300,470),(270,500),(290,560),(290,650),(285,740),(240,730),(230,640),(190,690),(145,680),(170,620),(210,580),(190,510),(130,500)], .85), ([(220,380),(250,300),(310,285),(350,280),(390,270),(420,300),(410,340),(450,360),(440,390),(390,370),(330,330)], .62), ([(420,330),(440,260),(480,270),(530,290),(560,330),(590,400),(610,490),(600,545),(590,640),(560,710),(545,620),(500,600),(480,690),(450,680),(490,560),(480,500),(500,430),(480,360)], .72), ([(205,0),(275,0),(275,300),(205,380)], .25), ([(275,60),(560,60),(580,260),(490,260),(470,170),(430,115),(375,105),(320,130),(295,190),(290,270),(275,270)], .18)]
    r = np.random.default_rng(3); H = polis(900, 672, P); n = cv2.GaussianBlur(r.normal(0, 1, (900, 672)).astype(np.float32), (0, 0), 9) * 6; w = lambda n_, a: cv2.imwrite(os.path.join(dst, n_), a, [1, 92])
    q = np.clip(.10 + .30 * H + .02 * n, 0, 1); w("cartela_coronacion_col.jpg", (np.stack([q * .80, q * .90, q], -1) * 255).astype(np.uint8)); N = normal_from(H, 9.0); w("cartela_coronacion_nrm.jpg", (np.clip(N, 0, 1) * 255).astype(np.uint8)[..., ::-1] if N.max() <= 1.01 else N.astype(np.uint8)[..., ::-1]); np.save(os.path.join(dst, "cartela_coronacion_h.npy"), cv2.resize(H, (336, 450)).astype(np.float16))
    for k in ("esq_del_izq", "lat_izq", "lat_der", "esq_tras_der"): q = np.clip(.17 + .03 * cv2.resize(n, (384, 514)), 0, 1); w(f"cartela_{k}_col.jpg", (np.stack([q * .74, q * .88, q], -1) * 255).astype(np.uint8)); np.save(os.path.join(dst, f"cartela_{k}_h.npy"), np.zeros((257, 192), np.float16))
def cambia(src, dst, tex):
    b = open(src, "rb").read(); n = struct.unpack("<I", b[12:16])[0]; j = json.loads(b[20:20 + n]); bin_ = b[20 + n + 8:]; rep = {}
    for im in j.get("images", []):
        nm = im.get("name", "")
        if nm.startswith("cartela_"):
            a = cv2.imread(os.path.join(tex, nm + ".jpg")); old = j["bufferViews"][im["bufferView"]]; o = cv2.imdecode(np.frombuffer(bin_[old.get("byteOffset", 0):old.get("byteOffset", 0) + old["byteLength"]], np.uint8), 1); a = cv2.resize(a, (o.shape[1], o.shape[0])); rep[im["bufferView"]] = cv2.imencode(".jpg", a, [1, 90])[1].tobytes(); im["mimeType"] = "image/jpeg"
    out = bytearray()
    for i, v in enumerate(j["bufferViews"]):
        if v.get("buffer", 0) != 0: continue
        d = rep.get(i) or bin_[v.get("byteOffset", 0):v.get("byteOffset", 0) + v["byteLength"]]; out += b"\0" * (-len(out) % 8); v["byteOffset"] = len(out); v["byteLength"] = len(d); out += d
    out += b"\0" * (-len(out) % 4); j["buffers"][0]["byteLength"] = len(out); J = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode(); J += b" " * (-len(J) % 4)
    open(dst, "wb").write(struct.pack("<III", 0x46546C67, 2, 28 + len(J) + len(out)) + struct.pack("<II", len(J), 0x4E4F534A) + J + struct.pack("<II", len(out), 0x004E4942) + bytes(out)); return len(rep)
if __name__ == "__main__":
    mod, tex, dst = sys.argv[1:]; dt = os.path.join(dst, "texturas"); shutil.rmtree(dst, ignore_errors=True); shutil.copytree(tex, dt); [os.remove(f) for f in glob.glob(dt + "/escudo_ovalo_*")]; laminas(dt)
    for f in glob.glob(mod + "/**/*", recursive=True):
        if os.path.isdir(f): continue
        g = os.path.join(dst, "modelos", os.path.relpath(f, mod)); os.makedirs(os.path.dirname(g), exist_ok=True)
        if f.endswith(".glb"): print(os.path.basename(f), "láminas sustituidas:", cambia(f, g, dt))
        elif "maestro.blend" not in f: shutil.copy(f, g)
