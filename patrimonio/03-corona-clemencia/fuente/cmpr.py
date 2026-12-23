import sys; sys.path.insert(0,'/home/claude/w'); from blend import *
import subprocess
def fondo(src,dst):
    pass
v=sys.argv[1]; rx=int(sys.argv[2]); spp=int(sys.argv[3]); reset(); materiales(); montar(*cargar(),medido=True); camara(v,rx); luces(W+'env.hdr',1.); ajustes(spp,True,'Filmic' if 0 else 'AgX'); bpy.context.scene.view_settings.look='AgX - High Contrast'; bpy.context.scene.view_settings.exposure=-.35
r=bpy.context.scene.render
for i,b in enumerate([None] if len(sys.argv)<5 else [tuple(map(float,a.split(','))) for a in sys.argv[4:]]):
    if b: r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=b
    render(W+f'view/r_{v}_{i}.png')
