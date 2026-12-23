import sys; from bl import *; from mathutils.bvhtree import BVHTree; reset(); P='/home/claude/prev/patrimonio/'; D='/home/claude/pkg/patrimonio/03-san-juan-magdalena/modelos/'
def imp(p): a=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=p); return [o for o in bpy.data.objects if o not in a]
tr=imp(P+'02-trono-clemencia/modelos/trono-clemencia-LOD0.glb'); import posicion; bpy.context.view_layer.update(); posicion.coloca(tr); bpy.context.view_layer.update(); an={o.name:o for o in tr if o.name.startswith('ANCLA')}
def pon(p,a):
    n=imp(p); r=[o for o in n if o.parent not in n]; bpy.context.view_layer.update(); M=an[a].matrix_world.copy(); [setattr(o,'matrix_world',M@o.matrix_world) for o in r]; bpy.context.view_layer.update(); return [o for o in n if o.type=='MESH']
G={'clemencia':pon(P+'02-clemencia-rostro/modelos-geometria/clemencia-LOD0-geometria.glb','ANCLA_Clemencia'),'magdalena':pon(D+'magdalena-LOD0.glb','ANCLA_Magdalena'),'san-juan':pon(D+'san-juan-LOD0.glb','ANCLA_San_Juan'),'trono':[o for o in tr if o.type=='MESH']}
def B(o): return BVHTree.FromPolygons([o.matrix_world@v.co for v in o.data.vertices],[tuple(p.vertices) for p in o.data.polygons])
T={k:[(o.name,B(o),o) for o in v] for k,v in G.items()}
for a,b in(('magdalena','clemencia'),('san-juan','clemencia'),('magdalena','san-juan'),('magdalena','trono'),('san-juan','trono')):
    for n,x,oa in T[a]:
        for m,y,ob in T[b]:
            q=x.overlap(y)
            if q: ps=np.array([oa.matrix_world@oa.data.polygons[i].center for i,_ in q]); print(a,n,'x',b,m,len(q),'zona',ps.min(0).round(2),ps.max(0).round(2))
for k in('magdalena','san-juan'):
    A=np.array([o.matrix_world@v.co for o in G[k] for v in o.data.vertices]); print(k,'alto real',(A[:,2].max()-A[:,2].min()).round(3),'min z',A[:,2].min().round(3))
