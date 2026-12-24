import bpy,sys,numpy as np,cv2;from build import area,world,render;from dress import cam2
L=[]
for f in('cabeza-maestra','clemencia-exposicion','clemencia-primer-plano','clemencia-LOD0','clemencia-LOD1','clemencia-LOD2'):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'/tmp/{f}.glb');b=np.array([o.matrix_world@v.co for o in bpy.data.objects if o.type=='MESH' for v in o.data.vertices]);print('CAJA',f,b.min(0).round(3),b.max(0).round(3))
    world((.45,.45,.47),.55);t=(-.012,-.08,1.465);area('k',(-.6,-1.3,2.0),t,.4,24,(1,.96,.91));area('f',(1.2,-1.2,1.5),t,.9,8);render('ri.png',cam2((-.35,-1.0,1.42),t,105),470,620,28);a=cv2.imread('ri.png');cv2.putText(a,f,(8,20),0,.55,(255,255,255),1,16);L.append(a)
cv2.imwrite('ri.jpg',np.vstack([np.hstack(L[:3]),np.hstack(L[3:])]))
