import bpy,numpy as np
bpy.ops.wm.open_mainfile(filepath='/home/claude/clem/patrimonio/01-altar-mayor/modelos/clemencia.blend')
def g(n):
    m=bpy.data.objects[n].data;v=np.empty(len(m.vertices)*3);m.vertices.foreach_get('co',v);f=np.empty(len(m.loops),int);m.loops.foreach_get('vertex_index',f);u=np.empty(len(m.loops)*2);m.uv_layers[0].data.foreach_get('uv',u);c=np.empty(len(m.color_attributes[0].data)*4,np.float32);m.color_attributes[0].data.foreach_get('color',c);print(n,m.color_attributes[0].domain,m.color_attributes[0].data_type)
    return v.reshape(-1,3),f.reshape(-1,4),u.reshape(-1,4,2),c.reshape(-1,4)
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
V,F,U,C=g('Clemencia_Talla');n=len(V);k,l=cc(coo_matrix((np.ones(3*len(F)),(np.r_[F[:,0],F[:,1],F[:,2]],np.r_[F[:,1],F[:,2],F[:,3]])),(n,n)),False)
for i in range(k): q=l==i;print(i,q.sum(),V[q].min(0).round(3),V[q].max(0).round(3))
Ve,Fe,Ue,Ce=g('Clemencia_Ojos')
np.savez('old.npz',V=V,F=F,U=U,C=C,l=l,Ve=Ve,Fe=Fe,Ue=Ue,Ce=Ce)
