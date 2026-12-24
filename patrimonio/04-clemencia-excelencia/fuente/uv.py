import bpy,numpy as np
d=np.load('cage.npz');V=np.load('cage_post.npz')['V'];F=d['F'];V0=d['V']
me=bpy.data.meshes.new('c');me.from_pydata((V*.001).tolist(),[],F.tolist());ob=bpy.data.objects.new('c',me);bpy.context.scene.collection.objects.link(ob)
# costura: por detrás, x=0, de la coronilla al borde del cuello
e=[(a.vertices[0],a.vertices[1]) for a in me.edges];mid=np.abs(V0[:,0])<.3
top=V0[mid,2].max();k=0
for i,(a,b) in enumerate(e):
    if mid[a] and mid[b] and V0[[a,b],1].mean()>V0[mid&(V0[:,2]>top-1),1].mean()-5: me.edges[i].use_seam=True;k+=1
print('costura',k)
g=ob.vertex_groups.new(name='w');fx=np.clip(1-np.maximum(np.abs(V0[:,0])-60,0)/25,0,1)*np.clip((-V0[:,1]-40)/50,0,1)*np.clip((V0[:,2]-570)/40,0,1)
for i,w in enumerate(fx): g.add([i],float(w),'REPLACE')
me.uv_layers.new(name='UV');bpy.context.view_layer.objects.active=ob;ob.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.unwrap(method='MINIMUM_STRETCH',iterations=60,use_weights=True,weight_group='w',weight_factor=2.2,margin=.004)
bpy.ops.object.mode_set(mode='OBJECT')
uv=np.empty(len(me.loops)*2);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,4,2) if len(me.loops)==4*len(F) else None
uv-=uv.reshape(-1,2).min(0);uv/=uv.max()*1.012;uv+=.006
np.save('uvcage.npy',uv);print(uv.reshape(-1,2).min(0),uv.reshape(-1,2).max(0))
import cv2
im=np.full((900,900,3),255,np.uint8)
for q,f in zip(uv,F): cv2.polylines(im,[(q*[900,-900]+[0,900]).astype(int)],True,(0,0,255) if fx[f].mean()>.5 else (90,90,90),1,cv2.LINE_AA)
cv2.imwrite('uv.png',im)
