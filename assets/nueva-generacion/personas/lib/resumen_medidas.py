# Lista los clips que se salen de los límites de control, por talla.
import json, sys
LIM = dict(desliza_mm_s=50, hunde_mm=5, rodilla_max=143, codo_max=150, acel_max=90, cierre_grados=9, giro_antebrazo_max=105, muneca_max=85, rodilla_inversa_mm=2)
M = json.load(open(sys.argv[1])); R = {}
for t, m in M.items():
    for n, d in m.items():
        for k, l in LIM.items():
            if d.get(k, 0) > l: R.setdefault((n, k), []).append((t[:4], d[k]))
for k, v in R.items(): print(k, v)
print("clips × tallas:", sum(len(m) for m in M.values()), "| fuera de límite:", sum(len(v) for v in R.values()))
