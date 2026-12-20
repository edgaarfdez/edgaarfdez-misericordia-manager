# Comparativas lado a lado versión 1.0 | versión 2.0 desde la misma cámara.
# Uso: python3 tools/comparar-versiones.py <dir_v1> <dir_v2> <salida>
#   dir_v1: renders de la versión 1.0 (dist/capturas/modelo o tools/shoot.mjs en el commit 34a9afe)
#   dir_v2: renders 2.0 (node tools/shoot.mjs tools/plan-comparativa.json <dir_v2>)
import os, sys
from PIL import Image, ImageDraw
v1, v2, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
def label(im, t):
    d = ImageDraw.Draw(im); d.rectangle([0, 0, len(t) * 7 + 16, 22], fill=(0, 0, 0)); d.text((8, 5), t, fill=(255, 255, 255)); return im
n = 0
for f in sorted(os.listdir(v2)):
    if not f.endswith(".jpg") or not os.path.exists(os.path.join(v1, f)):
        continue
    a, b = Image.open(os.path.join(v1, f)).convert("RGB"), Image.open(os.path.join(v2, f)).convert("RGB").resize(Image.open(os.path.join(v1, f)).size)
    k = min(1.0, 1100 / a.width); sz = (int(a.width * k), int(a.height * k))
    a, b = label(a.resize(sz), "Version 1.0"), label(b.resize(sz), "Version 2.0")
    s = Image.new("RGB", (sz[0] * 2 + 8, sz[1]), (0, 0, 0)); s.paste(a, (0, 0)); s.paste(b, (sz[0] + 8, 0))
    s.save(os.path.join(out, "cmp_" + f), quality=88); n += 1
print(n, "comparativas")
