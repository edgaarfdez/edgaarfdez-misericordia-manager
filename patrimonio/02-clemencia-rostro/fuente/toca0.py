import bpy,numpy as np
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
bpy.ops.wm.open_mainfile(filepath='/home/claude/clem/patrimonio/01-altar-mayor/modelos/clemencia.blend')
m=bpy.data.objects['Clemencia_Toca'].data;n=len(m.vertices);v=np.empty(n*3);m.vertices.foreach_get('co',v);v=v.reshape(-1,3);F=[tuple(p.vertices) for p in m.polygons];e=np.array([(f[i],f[(i+1)%len(f)]) for f in F for i in range(len(f))]);k,l=cc(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)),False)
for i in range(k): q=v[l==i];print(i,len(q),q.min(0).round(3),q.max(0).round(3))
np.savez('toca.npz',V=v,F=np.array([f if len(f)==4 else (*f,f[-1]) for f in F]),l=l)
