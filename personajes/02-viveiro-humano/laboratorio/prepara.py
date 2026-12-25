# Junta el laboratorio y sus datos en una carpeta que se puede servir o publicar tal cual. python prepara.py [carpeta]
import json, os, shutil, subprocess, sys
A = os.path.dirname(os.path.abspath(__file__)); V2 = os.path.join(A, ".."); V1 = os.path.join(V2, "..", "01-movimiento-humano"); NG = os.path.join(V2, "..", "..", "assets", "nueva-generacion", "personas"); S = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(A, "publica")); T = ("hombre", "mujer", "robusto", "mayor", "mayora", "adolescente", "nino")
shutil.rmtree(S + "/datos", ignore_errors=True); os.makedirs(S + "/datos/modelos", exist_ok=True); c = lambda a, b: (os.makedirs(os.path.dirname(f"{S}/datos/{b}"), exist_ok=True), shutil.copyfile(a, f"{S}/datos/{b}"))
subprocess.run(["node_modules/.bin/esbuild", "laboratorio/lab.js", "--bundle", "--minify", "--alias:three/addons=./node_modules/three/examples/jsm", "--alias:three=./node_modules/three", "--format=iife", f"--outfile={S}/app.js", "--log-level=error"], cwd=V2, check=True, env={**os.environ, "NODE_PATH": os.path.abspath(V2 + "/node_modules")}); shutil.copyfile(A + "/index.html", S + "/index.html")
P = json.load(open(NG + "/personas.json")); ropa = {}; [ropa.setdefault(d["talla"], []).append(k) for k, d in P.items() if d["clase"] == "conjunto"]; Q = {"MM-PRO-01": dict(talla="hombre")}; n = {}
for k, d in P.items():
    if "-CAR-" not in k: continue
    t = d.get("talla") or d["ficha"]["talla"]; L = ropa.get(t)
    if not L: print("sin conjunto:", k, t); continue
    Q[k] = dict(talla=t, ropa=L[n.get(t, 0) % len(L)]); n[t] = n.get(t, 0) + 1
json.dump(Q, open(S + "/datos/personas.json", "w")); C = json.load(open(V2 + "/animaciones/catalogo.json")); json.dump(C, open(S + "/datos/animaciones/catalogo.json", "w") if os.path.isdir(S + "/datos/animaciones") else (os.makedirs(S + "/datos/animaciones"), open(S + "/datos/animaciones/catalogo.json", "w"))[1], ensure_ascii=False, separators=(",", ":"))
c(V1 + "/modelos/colores.json", "modelos/colores.json"); c(V2 + "/modelos/MM-PRO-01_LOD0.glb", "modelos/MM-PRO-01_LOD0.glb")
for k, d in Q.items():
    if "ropa" in d: c(f"{V2}/modelos/{k}_LOD1.glb", f"modelos/{k}_LOD1.glb"); c(f"{NG}/glb/conjuntos/{d['ropa']}_LOD1.glb", f"modelos/{d['ropa']}_LOD1.glb")
for t in T:
    for l in (1, 2): c(f"{V1}/modelos/{t}-LOD{l}.glb", f"modelos/{t}-LOD{l}.glb")
    for r in (V1, V2):
        for f in os.listdir(f"{r}/animaciones/{t}"): c(f"{r}/animaciones/{t}/{f}", f"animaciones/{t}/{f}")
# Paquetes: un archivo por cuerpo y uno por cada cinco personas, para no servir ciento cincuenta archivos sueltos
G = {}; [G.setdefault("cuerpo-" + r.split("/")[1], []).append(r) for t in T for r in [f"animaciones/{t}/{f}" for f in sorted(os.listdir(f"{S}/datos/animaciones/{t}"))]]
for t in T: G["cuerpo-" + t] += [f"modelos/{t}-LOD1.glb", f"modelos/{t}-LOD2.glb"]
G["protagonista"] = ["modelos/MM-PRO-01_LOD0.glb"]; ks = [k for k in Q if "ropa" in Q[k]]
for k, q in enumerate(ks): G.setdefault(f"personas-{k // 5 + 1}", []).append(f"modelos/{q}_LOD1.glb")
G["ropa"] = sorted({f"modelos/{Q[k]['ropa']}_LOD1.glb" for k in ks}); I = {}
for g, L in G.items():
    o = 0
    with open(f"{S}/datos/{g}.bin", "wb") as w:
        for r in L: b = open(f"{S}/datos/{r}", "rb").read(); b += b" " * (-len(b) % 4); I[r] = [g, o, os.path.getsize(f"{S}/datos/{r}")]; w.write(b); o += len(b)
for r in ("animaciones/catalogo.json", "modelos/colores.json"): shutil.move(f"{S}/datos/{r}", f"{S}/datos/{r.split('/')[1]}")
shutil.rmtree(S + "/datos/animaciones"); shutil.rmtree(S + "/datos/modelos"); json.dump(I, open(S + "/datos/indice.json", "w"))
print(len(Q), "personas", sum(len(f) for _, _, f in os.walk(S)), "archivos", sum(os.path.getsize(os.path.join(a, f)) for a, _, F in os.walk(S) for f in F) // 2**20, "MB")
