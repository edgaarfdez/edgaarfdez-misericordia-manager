"""Renders de validación con cámaras equivalentes a las fotografías de referencia."""
import bpy, math, sys
from mathutils import Vector
args = sys.argv[sys.argv.index("--") + 1:]
BLEND, OUTDIR, RES, SAMPLES = args[0], args[1], int(args[2]), int(args[3])
VIEWS = args[4].split(",")
bpy.ops.wm.open_mainfile(filepath=BLEND)
sc = bpy.context.scene

def light(name, kind, loc, energy, color=(1, 0.9, 0.78), size=1.0, rot=(0, 0, 0), size_y=None):
    d = bpy.data.lights.new(name, kind); d.energy = energy; d.color = color
    if kind == 'AREA':
        d.shape = 'RECTANGLE'; d.size = size; d.size_y = size_y or size
    if kind == 'SPOT': d.spot_size = math.radians(55); d.spot_blend = 0.6
    if kind == 'POINT': d.shadow_soft_size = 0.05
    o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    return o

# iluminación de interior (no se exporta al juego): luz de las ventanas + luz eléctrica cálida
light("nave_relleno", 'AREA', (0, -3, 7.0), 330, size=5, size_y=10)
light("presbiterio_relleno", 'AREA', (0, 6.6, 7.2), 230, size=4, size_y=3.5)
light("foco_retablo", 'SPOT', (0, 4.6, 6.4), 520, rot=(math.radians(-62), 0, 0))
light("foco_ecce", 'SPOT', (1.2, 6.4, 4.8), 220, rot=(math.radians(-40), math.radians(-45), 0))
light("foco_dolorosa", 'SPOT', (1.8, 6.6, 4.4), 160, rot=(math.radians(-45), math.radians(-25), 0))
light("ventana_presb", 'AREA', (-3.4, 6.9, 5.7), 300, color=(1, 0.97, 0.92), size=0.8, size_y=1.3, rot=(0, math.radians(-90), 0))
light("ventana_nave", 'AREA', (-3.4, 1.45, 4.1), 300, color=(1, 0.97, 0.92), size=0.9, size_y=1.6, rot=(0, math.radians(-90), 0))
for (x, y) in ((-3.6, -4.4), (3.6, -4.4), (-3.6, 0.0), (3.6, -0.8)):
    light("aplique", 'POINT', (x, y, 2.95), 25, color=(1, 0.75, 0.45))
w = bpy.data.worlds.new("w"); sc.world = w; w.color = (0.03, 0.03, 0.03)
sc.render.film_transparent = False

sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6; sc.cycles.device = 'CPU'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -0.3
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 88

V = {  # nombre: (posición, punto al que mira, focal mm, aspecto w/h)
    "01_entrada_altar":   ((0.2, -4.7, 1.5), (0.0, 6.0, 3.4), 19, 1.0),
    "02_altar_entrada":   ((0.0, -3.2, 1.5), (0.0, -9.3, 4.8), 13, 1.0),
    "03_presbiterio":     ((0.0, 3.9, 1.5), (0.0, 9.2, 3.0), 15, 1.0),
    "04_cupula":          ((0.0, 2.6, 1.6), (0.0, 6.4, 9.6), 20, 1.0),
    "05_ecce_dolorosa":   ((0.6, 6.0, 1.7), (3.6, 7.3, 2.3), 16, 0.75),
    "06_bajo_coro_noche": ((-0.6, -8.7, 1.6), (0.4, 6.0, 2.6), 15, 0.75),
    "07_puerta_sacristia":((-1.0, 0.6, 1.4), (3.9, 2.0, 2.0), 18, 0.56),
    "08_retablo_frontal": ((0.0, 5.6, 2.5), (0.0, 9.0, 3.9), 22, 0.75),
    "10_retablo_frontal": ((0.1, 4.6, 1.7), (0.0, 8.6, 4.1), 21, 0.76),
    "11_reja_presbiterio":((1.3, 0.4, 1.5), (0.4, 8.6, 3.9), 15, 0.75),
    "12_reja_dolorosa_ecce":((0.4, -0.6, 1.25), (2.4, 7.6, 2.3), 26, 1.33),
    "13_presbiterio_ne":  ((-1.6, 4.5, 1.3), (1.4, 8.6, 2.8), 12, 0.75),
    "14_sillon_lapida":   ((2.0, 2.75, 1.25), (3.9, 2.6, 1.55), 22, 0.75),
    "09_isometrica":      ((-14, -16, 18), (0, 0, 1.5), 30, 1.33),
}
roofs = [o for o in sc.objects if o.parent and o.parent.name == "INT_Cubiertas"]
walls_hide = [o for o in sc.objects if (o.parent and o.parent.name in ("INT_Muros_Sur", "INT_Muros_Oeste")) or o.name in ("muro_presbiterio_oeste", "arco_formero_oeste", "arco_fajon_coro", "vidrio_ventana_presbiterio", "apliques_hierro_oeste", "apliques_bombillas_oeste")]
day = [o for o in sc.objects if o.type == 'LIGHT' and o.name != "aplique" and not o.name.startswith("aplique.")]
for name in VIEWS:
    pos, tgt, lens, asp = V[name]
    for o in roofs + walls_hide: o.hide_render = False
    for o in day: o.hide_render = (name == "06_bajo_coro_noche")
    if name == "09_isometrica":
        for o in roofs + walls_hide: o.hide_render = True
        for o in sc.objects:
            if o.name.startswith("coro_"): o.hide_render = True
    for o in sc.objects:
        if o.type == 'LIGHT' and o.name.startswith("aplique"): o.data.energy = 140 if name == "06_bajo_coro_noche" else 25
    cam = bpy.data.cameras.new(name); cam.lens = lens; cam.sensor_width = 36
    co = bpy.data.objects.new(name, cam); sc.collection.objects.link(co); co.location = pos
    co.rotation_euler = (Vector(tgt) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()
    if name == "09_isometrica":
        cam.type = 'ORTHO'; cam.ortho_scale = 24
    sc.camera = co
    sc.render.resolution_x = RES if asp >= 1 else int(RES * asp)
    sc.render.resolution_y = int(RES / asp) if asp >= 1 else RES
    sc.render.filepath = f"{OUTDIR}/{name}.jpg"
    bpy.ops.render.render(write_still=True)
    print("RENDER", name)
