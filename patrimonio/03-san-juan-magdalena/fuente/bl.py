import bpy, numpy as np, ctypes, math, os
from mathutils import Matrix, Vector
from scipy.spatial.transform import Rotation as Ro
_L=ctypes.CDLL('/home/claude/sjm/libras.so'); fp=ctypes.POINTER(ctypes.c_float)
def ras(xy,at,w,h,z=False):
    xy=np.ascontiguousarray(xy,np.float32); at=np.ascontiguousarray(at,np.float32); k=at.shape[2]; out=np.zeros((h,w,k),np.float32); zb=np.full((h,w),1e9 if z else 0,np.float32)
    _L.ras(len(xy),xy.ctypes.data_as(fp),at.ctypes.data_as(fp),k,w,h,out.ctypes.data_as(fp),zb.ctypes.data_as(fp),int(z)); return out,(zb<1e8 if z else zb>0)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True); bpy.context.scene.world=bpy.data.worlds.new('W')
def mesh(name,V,F,uv=None,smooth=True,col=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in np.asarray(V,float)],[],[tuple(int(i) for i in f) for f in F]); me.update()
    if uv is not None:
        l=me.uv_layers.new(name='UVMap'); vi=np.empty(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi); u=np.asarray(uv,np.float32); u=u[vi] if len(u)==len(V) else u; l.data.foreach_set('uv',u.ravel())
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    o=bpy.data.objects.new(name,me); link(o); return o
def link(o,c=None): (c or bpy.context.scene.collection).objects.link(o)
def V(o): a=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('co',a); return a.reshape(-1,3).astype(float)
def setV(o,v): o.data.vertices.foreach_set('co',np.asarray(v,np.float32).ravel()); o.data.update()
def Nn(o): a=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('normal',a); return a.reshape(-1,3).astype(float)
def tris(o):
    me=o.data; me.calc_loop_triangles(); n=len(me.loop_triangles); a=np.empty(n*3,np.int32); me.loop_triangles.foreach_get('vertices',a); b=np.empty(n*3,np.int32); me.loop_triangles.foreach_get('loops',b); return a.reshape(-1,3),b.reshape(-1,3)
def UV(o): u=np.empty(len(o.data.loops)*2,np.float32); o.data.uv_layers[0].data.foreach_get('uv',u); return u.reshape(-1,2)
def apply(o):
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); old=o.data; o.modifiers.clear(); o.data=me; me.name=old.name if False else o.name; return o
def subsurf(o,n):
    m=o.modifiers.new('s','SUBSURF'); m.levels=m.render_levels=n; m.uv_smooth='NONE'; return apply(o)
def img(path,nc=False):
    i=bpy.data.images.load(path,check_existing=True); i.colorspace_settings.name='Non-Color' if nc else 'sRGB'; return i
def srgb(c): c=np.asarray(c,float)/255; return tuple(np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))
def mat(name,col=(200,200,200),rough=.5,metal=0,tex=None,nrm=None,orm=None,nstr=1.,coat=0,coatr=.1,sheen=0,sheenc=(255,255,255),sheenr=.4,alpha=False,vcol=None,ior=1.5,emis=None):
    m=bpy.data.materials.get(name)
    if m: return m
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; I=b.inputs; I['Base Color'].default_value=(*srgb(col),1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['IOR'].default_value=ior
    if coat: I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=coatr
    if sheen: I['Sheen Weight'].default_value=sheen; I['Sheen Roughness'].default_value=sheenr; I['Sheen Tint'].default_value=(*srgb(sheenc),1)
    def T(p,nc): n=nt.nodes.new('ShaderNodeTexImage'); n.image=img(p,nc); return n
    if tex:
        t=T(tex,False); nt.links.new(t.outputs['Color'],I['Base Color'])
        if alpha:
            g=nt.nodes.new('ShaderNodeMath'); g.operation='GREATER_THAN'; g.inputs[1].default_value=.5; nt.links.new(t.outputs['Alpha'],g.inputs[0]); nt.links.new(g.outputs[0],I['Alpha'])
    if vcol: a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name=vcol; nt.links.new(a.outputs['Color'],I['Base Color'])
    if orm:
        t=T(orm,True); s=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(t.outputs['Color'],s.inputs[0]); nt.links.new(s.outputs[1],I['Roughness']); nt.links.new(s.outputs[2],I['Metallic'])
    if nrm: t=T(nrm,True); n=nt.nodes.new('ShaderNodeNormalMap'); n.inputs[0].default_value=nstr; nt.links.new(t.outputs['Color'],n.inputs['Color']); nt.links.new(n.outputs[0],I['Normal'])
    return m
def setmat(o,m): o.data.materials.clear(); o.data.materials.append(m); return o
def light(loc,to,size,power,col=(1,1,1),name='L'):
    d=bpy.data.lights.new(name,'AREA'); d.size=size; d.energy=power; d.color=col; o=bpy.data.objects.new(name,d); link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def world(col=(1,1,1),s=.4): w=bpy.context.scene.world; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*col,1); w.node_tree.nodes['Background'].inputs[1].default_value=s
def cam_mat(M4,f_px,cx,cy,W,H,name='cam'):
    d=bpy.data.cameras.new(name); o=bpy.data.objects.new(name,d); link(o); o.matrix_world=M4; d.sensor_fit='HORIZONTAL'; d.sensor_width=36; d.lens=f_px/W*36; d.shift_x=(W/2-cx)/W; d.shift_y=(cy-H/2)/W; d.clip_start=.01; bpy.context.scene.camera=o; return o
def head_cam(c,eyes,box,scale):   # camara de fit.py -> Blender; box=(x0,y0,x1,y1) px de foto
    Rm=Ro.from_rotvec(c[:3]).as_matrix(); d=1/c[6]; pos=eyes+Rm.T@np.array([0,-d,0]); X=Rm.T@[1,0,0]; Yf=Rm.T@[0,1,0]; Z=Rm.T@[0,0,1]
    M4=Matrix.Identity(4)
    for i in range(3): M4[i][0]=X[i]; M4[i][1]=Z[i]; M4[i][2]=-Yf[i]; M4[i][3]=pos[i]
    x0,y0,x1,y1=box; W,H=int((x1-x0)*scale),int((y1-y0)*scale); return cam_mat(M4,c[3]*d*scale,(c[4]-x0)*scale,(c[5]-y0)*scale,W,H),W,H
def look(loc,to,lens,W,H):
    d=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',d); link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); d.lens=lens; d.sensor_fit='VERTICAL' if H>W else 'HORIZONTAL'; d.clip_start=.01; bpy.context.scene.camera=o; return o
def render(path,W,H,spp=48,transp=False,view='Standard',exp=0):
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.cycles.use_adaptive_sampling=True; s.cycles.adaptive_threshold=.03; s.cycles.max_bounces=5; s.cycles.transparent_max_bounces=12; s.render.resolution_x=W; s.render.resolution_y=H; s.render.resolution_percentage=100; s.render.film_transparent=transp; s.view_settings.view_transform=view; s.view_settings.exposure=exp
    s.render.image_settings.file_format='PNG' if path.endswith('png') else 'JPEG'; s.render.image_settings.quality=93; s.render.filepath=path; bpy.ops.render.render(write_still=True)
