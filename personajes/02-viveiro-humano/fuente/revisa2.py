# python revisa2.py salida.jpg "clip,patron*" "0,.25,.5,.75" [--talla hombre --az 35 --w 118 --filas 2]   Lámina de clips nuevos (y viejos con --viejos)
import json, argparse, fnmatch, subprocess, os
p = argparse.ArgumentParser(); p.add_argument("out"); p.add_argument("clips"); p.add_argument("fases", nargs="?", default="0,.2,.4,.6,.8"); p.add_argument("--talla", default="hombre"); p.add_argument("--az", type=float, default=35); p.add_argument("--el", type=float, default=9); p.add_argument("--d", type=float, default=4.9); p.add_argument("--y", type=float, default=.88); p.add_argument("--w", type=int, default=118); p.add_argument("--por", type=int, default=2); p.add_argument("--lod", type=int, default=1); p.add_argument("--sal", default="/tmp/vh"); o = p.parse_args()
J = json.load(open(f"{o.sal}/_crudo.json")); F = J["fichas"][o.talla]; reg = J["reg"]; fs = [float(x) for x in o.fases.split(",")]; cel = []
for q in o.clips.split(","):
    for n in F:
        if not fnmatch.fnmatch(n, q): continue
        d = F[n]; r = reg[n]
        for i, f in enumerate(fs):
            t = f * d["duracion_s"] if r["ciclo"] else min(f, .999) * d["duracion_s"]; rf = d.get("raiz_final", {}); k = f
            cel.append(dict(n=n if i == 0 else "", az=o.az, el=o.el, d=o.d, c=[rf.get("x", 0) * k, o.y + rf.get("y", 0) * k, rf.get("z", 0) * k], fig=[dict(talla=o.talla, lod=o.lod, clip=n, t=t, ficha={**{a: b for a, b in r.items() if b}, **d})]))
A = os.path.dirname(os.path.abspath(__file__)); json.dump(dict(clips=[[o.talla, f"/tmp/{os.path.relpath(o.sal, '/tmp')}/{o.talla}/{f}.glb"] for f in ("movimiento", "posturas", "gestos", "cotidiano", "transporte", "deporte", "culto") if os.path.exists(f"{o.sal}/{o.talla}/{f}.glb")], laminas=[dict(f=os.path.abspath(o.out), cols=len(fs) * o.por, w=o.w, h=int(o.w * 1.42), celdas=cel)]), open("/tmp/g.json", "w")); subprocess.run(["node", f"{A}/../herramientas/lamina.mjs", "/tmp/g.json"]); print(len(cel) // len(fs), "clips")
