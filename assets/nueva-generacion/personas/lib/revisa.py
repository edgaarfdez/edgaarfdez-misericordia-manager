# Lámina desde los GLB finales: filas = clips, columnas = tallas × fases. python revisa.py salida.jpg "clip,clip" "t1,t2" "0.3,0.7" [--az --d --y --w --lod]
import sys, json, subprocess, argparse, fnmatch
p = argparse.ArgumentParser(); p.add_argument("out"); p.add_argument("clips"); p.add_argument("tallas"); p.add_argument("fases"); p.add_argument("--az", type=float, default=35); p.add_argument("--el", type=float, default=9); p.add_argument("--d", type=float, default=4.6); p.add_argument("--y", type=float, default=.85); p.add_argument("--w", type=int, default=120); p.add_argument("--h", type=float, default=1.45); p.add_argument("--lod", type=int, default=1); o = p.parse_args()
import os; R = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); C = json.load(open(f"{R}/animaciones/catalogo.json"))["clips"]; cel = []; ts = o.tallas.split(","); fs = [float(x) for x in o.fases.split(",")]; ns = [n for q in o.clips.split(",") for n in C if fnmatch.fnmatch(n, q)]
for n in ns:
    for t in ts:
        for f in fs:
            c = C[n]; d = c["tallas"].get(t)
            if not d: cel.append(dict(fig=[], c=[0, 9, 0])); continue
            tt = f * d["duracion_s"]; rf = d.get("raiz_final", {}); k = f if rf else 0; i = int(tt * 30)
            cel.append(dict(fig=[dict(talla=t, lod=o.lod, clip=n, t=min(tt, d["duracion_s"] - .02), util=c.get("util"), meta=dict(asiento=c.get("asiento"), mesa=n in ("comer_sentado", "beber_sentado", "teclear"), pared=d.get("pared_atras"), puerta=d.get("puerta_grados"), bisagra=d.get("bisagra"), sentido=d.get("sentido"), barra=d.get("barra"), i=i))], az=o.az, el=o.el, d=o.d, c=[rf.get("x", 0) * k, o.y + rf.get("y", 0) * k, rf.get("z", 0) * k]))
cols = len(ts) * len(fs) * int(os.environ.get('CLIPS_POR_FILA', 1)); json.dump(dict(clips=[[t, f"/animaciones/{t}/{f}.glb"] for t in ts for f in ("desplazamiento", "vida", "social", "religiosa")], laminas=[dict(f=os.path.abspath(o.out), cols=cols, w=o.w, h=int(o.w * o.h), celdas=cel)]), open("/tmp/r.json", "w")); print(ns); subprocess.run(["node", f"{R}/herramientas/foto.mjs", "/tmp/r.json"], cwd=f"{R}/herramientas")
