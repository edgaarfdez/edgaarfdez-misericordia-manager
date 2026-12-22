"""Las diez vistas de comprobación. Uso: python renders.py [nombre...]. CLEMENCIA=ruta del GLB de la imagen para las vistas de encaje."""
import sys, os, numpy as np, bpy
import construir as K, render as R
OUT = os.path.join(K.AQUI, "..", "renders"); os.makedirs(OUT, exist_ok=True); H = K.ESC; q = sys.argv[1:]
def s(n): return not q or n in q
def T(n, w, h): R.tira(os.path.join(OUT, n + ".jpg"), w, h); print(n, flush=True)
def nuevo(noche=False, spp=26): M, C, LU = K.construye(0); R.escena(noche, spp); return M, C, LU
def imagen():
    a = os.environ["CLEMENCIA"]; pre = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=a); r = [o for o in bpy.data.objects if o not in pre and not o.parent][0]; r.location = bpy.data.objects["ANCLA_Clemencia"].matrix_world.translation
z = .82
if any(s(n) for n in ("01-frontal", "02-posterior", "03-lateral-izquierda", "04-lateral-derecha", "05-superior", "06-tres-cuartos", "07a-medallon", "07b-esquina", "07c-remate-varal", "07d-candelabro-cola", "07e-candeleria", "07f-anfora", "08-dia")):
    M, C, LU = nuevo(); R.dia()
    if s("01-frontal"): R.camara((0, -9, z + .10), (0, 0, z + .10), 50, 2.75); T("01-frontal", 1600, 1200)
    if s("02-posterior"): R.camara((0, 9, z + .10), (0, 0, z + .10), 50, 2.75); T("02-posterior", 1600, 1200)
    if s("03-lateral-izquierda"): R.camara((-9, 0, z), (0, 0, z), 50, 6.2); T("03-lateral-izquierda", 2000, 800)
    if s("04-lateral-derecha"): R.camara((9, 0, z), (0, 0, z), 50, 6.2); T("04-lateral-derecha", 2000, 800)
    if s("05-superior"): R.camara((0, 0.001, 12), (0, 0, 0), 50, 6.2); T("05-superior", 900, 2000)
    if s("06-tres-cuartos"): R.camara((3.0, -5.6, 2.1), (.05, -.35, .62), 45); T("06-tres-cuartos", 1800, 1250)
    F = -K.L / 2 * H; zc = K.ZC * H
    if s("07a-medallon"): R.camara((-.10, F - 1.5, zc + .30), (0, F, zc + .235), 62); T("07a-medallon", 1600, 1200)
    if s("07b-esquina"): R.camara((1.75, F - .95, zc + .42), (.93, F + .10, zc + .29), 50); T("07b-esquina", 1200, 1500)
    if s("07c-remate-varal"): e = -K.VL / 2 * H; R.camara((-.02, e - .85, .22), (.30, e, .06), 60); T("07c-remate-varal", 1200, 1200)
    if s("07d-candelabro-cola"): R.camara((3.0, 2.6, 1.55), (.90, 1.38, 1.25), 60); T("07d-candelabro-cola", 1200, 1500)
    if s("07e-candeleria"): R.camara((-.25, F - 1.7, 1.02), (-.30, F + .5, .98), 45); T("07e-candeleria", 1500, 1300)
    if s("07f-anfora"): R.camara((2.3, -.55, 1.15), (.84, .10, .88), 60); T("07f-anfora", 1200, 1400)
if s("08-diurna"): M, C, LU = nuevo(); imagen(); R.dia(); R.suelo(); R.camara((-3.0, -4.9, 1.5), (0, -.30, .98), 44); T("08-diurna", 1600, 1500)
if s("09-nocturna"): M, C, LU = nuevo(True, 40); imagen(); R.velas(LU, 3.6); R.suelo(); c = (2.7, -4.7, .55); R.flash(c, 230); R.foco((-4.5, -4, 3.2), (0, -.5, .6), 110, 1.6, (.62, .72, 1)); R.foco((3.5, 4, 3.5), (0, .3, .9), 90, 1.2, (1, .70, .40)); R.bpy.context.scene.view_settings.exposure = .55; R.camara(c, (0, -.30, .98), 46); T("09-nocturna", 1600, 1600)
if s("10-despiece"):
    M, C, LU = nuevo(); D = {"Varales": (0, 0, -.55), "Estructura": (0, 0, 0), "Peanas": (0, 0, .62), "Candeleros": (0, -.0, 1.05), "Cirios": (0, 0, 1.55), "Llamas_Candeleria": (0, 0, 1.62), "Candelabros_de_Cola": (0, 1.1, .75), "Anforas": (0, 0, .62), "Exorno_Floral": (0, 0, 1.30), "Llamador": (0, -.45, -.10), "Imagen_de_Plata_Concepcionistas": (0, -.55, .55)}
    pad = {}; 
    def rec(c, p):
        for k in c.children: pad[k.name] = p + [k.name]; rec(k, p + [k.name])
    rec(bpy.context.scene.collection, [])
    for o in bpy.data.objects:
        if o.type != "MESH" or o.name.startswith("_"): continue
        r = pad.get(o.users_collection[0].name, []); d = next((D[x] for x in r[::-1] if x in D), (0, 0, 0)); d = list(d); n = o.name
        if n == "Friso_Frontal": d[1] -= .55
        if n.startswith("Medallon_Frontal"): d[1] -= 1.0
        for l, sg in (("Derecho", 1), ("Izquierdo", -1)):
            if n in (f"Costado_{l}",): d[0] += .60 * sg
            if n == f"Medallon_{l}": d[0] += .95 * sg
            if n.startswith(f"Candelabro_{l}"): d[0] += .35 * sg
        if n.startswith("Esquina_") and "Floral" not in n: d[0] += .75 * (1 if n.endswith("Derecha") else -1); d[1] += -.75 if "Frontal" in n else .6
        if n.startswith(("Cresteria", "Borde")): d[2] += .30; d[0] += .60 * np.sign(o.location.x)
        if n == "Trasera_Lisa": d[1] += .5
        o.location = [a + b for a, b in zip(o.location, d)]
    R.dia(); R.camara((6.2, -8.6, 4.6), (0, .1, .85), 48); T("10-despiece", 1900, 1500)
