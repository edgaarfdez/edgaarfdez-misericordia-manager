import sys; from bl import *; import cv2,math
P='/home/claude/prev/patrimonio/'; reset()
def imp(p):
    a=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); return [o for o in bpy.data.objects if o not in a]
tr=imp(P+'02-trono-clemencia/modelos/trono-clemencia-LOD0.glb'); import posicion; bpy.context.view_layer.update(); posicion.coloca(tr); bpy.context.view_layer.update(); an={o.name:o for o in tr if o.name.startswith('ANCLA')}
def pon(p,a):
    n=imp(p); r=[o for o in n if o.parent is None or o.parent not in n]; bpy.context.view_layer.update(); M=an[a].matrix_world.copy(); [setattr(o,'matrix_world',M@o.matrix_world) for o in r]; return n
_a=[x for x in sys.argv[1:] if x!='flor']; CL=_a[0] if _a else '02-clemencia-rostro/modelos-geometria/clemencia-LOD0-geometria.glb'
pon(P+CL,'ANCLA_Clemencia'); pon('/tmp/exp/magdalena-LOD0.glb','ANCLA_Magdalena'); pon('/tmp/exp/san-juan-LOD0.glb','ANCLA_San_Juan')
if 'flor' in sys.argv: imp(P+'02-trono-clemencia/modelos/exorno-clemencia-LOD0.glb')
bpy.context.view_layer.update()
world((.8,.88,1),.35); light((-3,-5,5),(0,-.3,1.6),1.6,420,(1,.95,.88)); light((4,-3.5,3),(0,-.3,1.5),1.8,170,(1,.95,.9)); light((0,4,5),(0,0,1.8),1.5,260)
R=[]
for nm,loc,to,l,w,h in(('foto',(1.55,-4.3,.95),(-.02,-.35,1.32),40,1100,900),('frente',(0,-6.2,1.9),(0,-.2,1.45),55,1100,900),('bajo',(-2.3,-5.2,.7),(0,-.2,1.5),52,1100,900),('cerca',(0,-4.6,2.0),(0,-.25,1.72),75,1300,900),('dcha',(3.6,-4.3,1.6),(0,-.2,1.5),52,1100,900)):
    look(loc,to,l,w,h); render(f't/conj_{nm}.png',w,h,28); R.append(cv2.imread(f't/conj_{nm}.png')[...,:3])
cv2.imwrite('t/conjunto.jpg',np.vstack([np.hstack([R[3],R[1]]),np.hstack([np.pad(R[2],((0,0),(0,200),(0,0))),R[4]])]))
