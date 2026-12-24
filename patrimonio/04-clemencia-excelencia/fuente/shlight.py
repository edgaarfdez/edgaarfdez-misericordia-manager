import numpy as np,bpy,cv2
def shworld(sh_,R=None,gain=1.,floor=.02,name='sh'):
    sh=.35*sh_+.65*sh_.mean(1,keepdims=True);h,w=128,256;v=(np.arange(h)+.5)/h*np.pi-np.pi/2;u=(np.arange(w)+.5)/w*2*np.pi-np.pi;V,U=np.meshgrid(v,u,indexing='ij');d=np.stack([-np.cos(V)*np.cos(U),np.cos(V)*np.sin(U),np.sin(V)],-1)
    if R is not None: d=d@R   # del modelo al mundo del ajuste
    x,y,z=d[...,0],d[...,1],d[...,2];B=np.stack([np.ones_like(x),x,y,z,x*y,x*z,y*z,x*x-y*y,3*z*z-1],-1);A=np.array([np.pi]+[2*np.pi/3]*3+[np.pi/4]*5);L=np.maximum((B/A)@sh,floor*sh[0].clip(.05))[...,::-1]*gain   # bgr→rgb
    im=bpy.data.images.new(name,w,h,float_buffer=True);im.colorspace_settings.name='Linear Rec.709' if 'Linear Rec.709' in [i.name for i in type(im.colorspace_settings).bl_rna.properties['name'].enum_items] else 'Non-Color';px=np.ones((h,w,4),np.float32);px[...,:3]=L;im.pixels.foreach_set(px.ravel());W=bpy.data.worlds.new(name);bpy.context.scene.world=W;W.use_nodes=True;t=W.node_tree.nodes.new('ShaderNodeTexEnvironment');t.image=im;W.node_tree.links.new(t.outputs[0],W.node_tree.nodes['Background'].inputs[0]);return W
