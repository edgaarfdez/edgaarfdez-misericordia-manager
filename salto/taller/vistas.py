# python vistas.py casa carpeta [noche] · renders de control de composición (no son capturas del juego)
import sys,importlib,time;from escena import *
from mathutils import Vector
mod=importlib.import_module(sys.argv[1]);dir=sys.argv[2];noche='noche' in sys.argv;os.makedirs(dir,exist_ok=True);s=limpia();o=getattr(mod,sys.argv[1])();alto=mod.ALTO;monta(o,alto);[estorba(*q) for q in getattr(mod,'piezas',list)()];luces(o,alto,1. if noche else .30,0. if noche else 1.)
s.render.resolution_x,s.render.resolution_y=int(os.environ.get('W',800)),int(os.environ.get('Hh',450));s.cycles.samples=int(os.environ.get('SPP',40));s.cycles.max_bounces=6;s.view_settings.exposure=float(os.environ.get('EV',.4 if noche else .2))
c=bpy.data.cameras.new('c');c.lens_unit='FOV';c.clip_start=.02;k=bpy.data.objects.new('c',c);s.collection.objects.link(k);s.camera=k;solo=os.environ.get('SOLO','').split(',')
for n,p,(x,y,z),(a,b,d),f in mod.VISTAS:
    if solo!=[''] and n not in solo:continue
    t=time.time();k.location=(x,y,z+p*alto);c.angle=np.radians(f);k.rotation_euler=(Vector((a,b,d+p*alto))-k.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=f'{dir}/{n}.png';bpy.ops.render.render(write_still=True);print(n,round(time.time()-t),'s',flush=True)
