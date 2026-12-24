# Comparativas lado a lado fotoesfera | render, para control de calidad PRIVADO.
# Las fotoesferas de Google Maps no se distribuyen: guárdalas fuera de git (p. ej. en referencias-privadas/)
# y escribe las comparativas también ahí (la carpeta está en .gitignore).
# Uso: python3 tools/comparativa.py <pano1.jpg> <pano2.jpg> <dir_renders> <dir_salida> [plan.json]
#   dir_renders: salida de  node tools/shoot.mjs tools/plan-capturas.json <dir_renders>
import json, os, subprocess, sys, tempfile
from PIL import Image, ImageDraw
Image.MAX_IMAGE_PIXELS = None
here = os.path.dirname(os.path.abspath(__file__))
p1, p2, renders, out = sys.argv[1:5]
plan = json.load(open(sys.argv[5] if len(sys.argv) > 5 else os.path.join(here, "plan-capturas.json")))
os.makedirs(out, exist_ok=True)

def label(im, t):
    d = ImageDraw.Draw(im); d.rectangle([0, 0, len(t) * 7 + 16, 22], fill=(0, 0, 0)); d.text((8, 5), t, fill=(255, 255, 255)); return im

for it in plan:
    n = it["name"]
    pano = p1 if n.startswith(("p1_", "noche_01")) else p2 if n.startswith("p2_") else None
    if pano is None: continue
    if it["type"] == "equirect":
        ref = Image.open(pano).convert("RGB").resize((2048, 1024))
    elif it["type"] == "view":
        tmp = os.path.join(tempfile.gettempdir(), "_cmp.jpg")
        subprocess.run([sys.executable, os.path.join(here, "persp.py"), pano, tmp, str(it["yaw"]), str(it["pitch"]), str(it["hfov"]), str(it["w"]), str(it["h"])], check=True)
        ref = Image.open(tmp)
    else: continue
    ren = Image.open(os.path.join(renders, n + ".jpg")).resize(ref.size)
    k = min(1.0, 1400 / ref.width); sz = (int(ref.width * k), int(ref.height * k))
    ref, ren = ref.resize(sz), ren.resize(sz)
    vert = it["type"] == "equirect"
    c = Image.new("RGB", (sz[0], sz[1] * 2 + 8) if vert else (sz[0] * 2 + 8, sz[1]), (30, 30, 30))
    c.paste(label(ref, "FOTOESFERA (referencia privada, no distribuir)"), (0, 0))
    c.paste(label(ren, "MODELO 3D (render real del modulo)"), (0, sz[1] + 8) if vert else (sz[0] + 8, 0))
    c.save(os.path.join(out, f"cmp_{n}.jpg"), quality=85)
    print(n)
