"""Renders de comprobación con Cycles sobre el .blend maestro."""
import bpy, math, sys, os, numpy as np
from mathutils import Vector
import construir as K
def escena(noche=False, spp=48, fondo=None):
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = spp; s.cycles.use_denoising = True; s.render.use_persistent_data = True; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .04; s.cycles.max_bounces = 6; s.cycles.transparent_max_bounces = 10; s.cycles.caustics_reflective = s.cycles.caustics_refractive = False; s.cycles.sample_clamp_indirect = 4; s.render.threads_mode = "AUTO"; s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"; s.render.image_settings.file_format = "JPEG"; s.render.image_settings.quality = 93
    for o in [o for o in bpy.data.objects if o.name.startswith("_")]: bpy.data.objects.remove(o)
    w = bpy.data.worlds.new("_w"); s.world = w; w.use_nodes = True; t = w.node_tree; bg = t.nodes["Background"]; bg.inputs[1].default_value = 1
    # entorno de estudio: softboxes procedurales para que la plata tenga qué reflejar
    H, W_ = 256, 512; th = np.linspace(0, 1, W_, endpoint=False)[None]; v = np.linspace(-1, 1, H)[:, None]; e = np.zeros((H, W_, 4), np.float32); e[..., 3] = 1
    if noche:
        c = np.array([.0035, .0045, .009]); e[..., :3] = c * (1 + .8 * v[..., None]); r = np.random.default_rng(2)
        for _ in range(60): x, y, a = r.integers(0, W_), r.integers(116, 165), r.uniform(.8, 5.); e[y - 3:y + 3, max(0, x - 3):x + 4, :3] = np.array([1, .62, .28]) * a
    else:
        e[..., :3] = np.array([.30, .31, .33]) * (.72 + .5 * v[..., None]); 
        for x, wd, y0, y1, a in ((.62, .05, .55, .95, 5.), (.88, .06, .50, .9, 4.2), (.75, .10, .80, .98, 3.), (.12, .05, .5, .9, 3.6), (.38, .06, .5, .9, 3.6), (.25, .12, .82, .98, 2.4)): m = (np.abs(th - x) < wd) & (v > y0 * 2 - 1) & (v < y1 * 2 - 1); e[m, :3] = a
    im = bpy.data.images.new("_env", W_, H, float_buffer=True); im.pixels.foreach_set(e.ravel()); im.pack(); n = t.nodes.new("ShaderNodeTexEnvironment"); n.image = im; t.links.new(n.outputs[0], bg.inputs[0])
    lp = t.nodes.new("ShaderNodeLightPath"); mx = t.nodes.new("ShaderNodeMixShader"); b2 = t.nodes.new("ShaderNodeBackground"); b2.inputs[0].default_value = (*(fondo or ((.0015, .002, .004) if noche else (.115, .12, .13))), 1); t.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); t.links.new(bg.outputs[0], mx.inputs[1]); t.links.new(b2.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], t.nodes["World Output"].inputs[0])
def foco(p, a, pot, tam, col=(1, 1, 1)): l = bpy.data.lights.new("_l", "AREA"); l.energy = pot; l.size = tam; l.color = col; o = bpy.data.objects.new("_luz", l); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.collection.objects.link(o); return o
def punto(p, pot, col=(1, .52, .20), r=.02): l = bpy.data.lights.new("_p", "POINT"); l.energy = pot; l.color = col; l.shadow_soft_size = r; o = bpy.data.objects.new("_punto", l); o.location = p; bpy.context.scene.collection.objects.link(o)
def dia(): foco((-3.5, -5, 5), (0, 0, .8), 420, 2.5); foco((4.5, -3.5, 3.2), (0, 0, .7), 260, 2.2, (.93, .96, 1)); foco((0, 5.5, 4.5), (0, 0, .8), 330, 3); foco((0, 0, 7), (0, 0, 0), 200, 4)
def velas(LU, k=1.): [punto((x, y, z), 1.5 * k) for x, y, z in LU[0]]; [punto((x, y, z), .9 * k) for g in LU[1:] for x, y, z in g]
def flash(cam, pot=150): p = Vector(cam); foco(p + Vector((.3, 0, .3)), (0, -1, 1.2), pot, .25, (.86, .93, 1))
def suelo(z=-1.45, col=(.05, .05, .052)): me = bpy.data.meshes.new("_s"); r = 14; me.from_pydata([(-r, -r, z), (r, -r, z), (r, r, z), (-r, r, z)], [], [(0, 1, 2, 3)]); m = bpy.data.materials.new("_suelo"); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs[0].default_value = (*col, 1); b.inputs["Roughness"].default_value = .6; me.materials.append(m); o = bpy.data.objects.new("_suelo", me); bpy.context.scene.collection.objects.link(o)
def camara(p, a, f=50, orto=None, sx=36, roll=0): c = bpy.data.cameras.new("_c"); c.lens = f; c.sensor_width = sx; c.sensor_fit = "AUTO"; c.clip_start = .02; o = bpy.data.objects.new("_cam", c); o.location = p; o.rotation_euler = (Vector(a) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); (setattr(c, "type", "ORTHO"), setattr(c, "ortho_scale", orto)) if orto else None; bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera = o; return o
def tira(path, w, h): s = bpy.context.scene; s.render.resolution_x, s.render.resolution_y = w, h; s.render.filepath = path; bpy.ops.render.render(write_still=True)
