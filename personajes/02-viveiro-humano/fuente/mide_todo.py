# Calcula y mide los clips nuevos. python mide_todo.py [talla] [filtro]
import sys, time, traceback
from prueba import *; carga()
from medidas import mide
t0 = sys.argv[1] if len(sys.argv) > 1 else "hombre"; pat = sys.argv[2].split(",") if len(sys.argv) > 2 else ["*"]; k = 0
for n in REG:
    if n in VIEJOS or not any(fnmatch.fnmatch(n, p) for p in pat): continue
    ts = REG[n]["tallas"]; t = t0 if not ts or t0 in ts else ts[0]; k += 1
    try: a = haz(n, t); m = mide(a, REG[n]); av = [f"{q}={m[q]:.0f}" for q, l in (("codo_max", 150), ("rodilla_max", 130), ("muneca_max", 85), ("giro_antebrazo_max", 95), ("acel_max", 60), ("cierre_grados", 4), ("rodilla_inversa_mm", 2)) if m.get(q, 0) > l]; print(f"{n:28s}{a.F/FPS:5.2f}s v={getattr(a,'vel',0):.2f} desliza={m['desliza_mm_s']:.0f} hunde={m['hunde_mm']:.0f}", *av)
    except Exception as e: print("XX", n, repr(e)[:160]); traceback.print_exc(limit=-1)
print(k)
