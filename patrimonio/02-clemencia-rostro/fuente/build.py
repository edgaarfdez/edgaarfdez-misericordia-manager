import bpy,numpy as np,pickle,sys,math
from mathutils import Matrix,Vector
sys.path.insert(0,'/home/claude/w')
from geo import CAM,S,Xw,I,proj
from R import tri,raster
FN='fit4';mm=.001
d=np.load(FN+'.npz');Ey=pickle.load(open('eyes.pkl','rb'));LID=pickle.load(open('lid.pkl','rb'))
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mesh(name,V,F,UV=None,mats=(),smooth=True,mi=None):
    m=bpy.data.meshes.new(name);m.from_pydata((np.asarray(V)*mm).tolist(),[],[list(map(int,f)) for f in F]);m.update()
    if UV is not None: u=m.uv_layers.new(name='UVMap');u.data.foreach_set('uv',np.asarray(UV,np.float32).ravel())
    for a in mats: m.materials.append(a)
    m.polygons.foreach_set('use_smooth',[smooth]*len(m.polygons))
    if mi is not None: m.polygons.foreach_set('material_index',mi)
    o=bpy.data.objects.new(name,m);bpy.context.scene.collection.objects.link(o);return o
def mat(name,col=(.8,.8,.8),rough=.4,img=None,rimg=None,nimg=None,bump=0,**kw):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;p=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED');p.inputs['Base Color'].default_value=(*col,1);p.inputs['Roughness'].default_value=rough
    def tx(f,cs):
        t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f,check_existing=True);t.image.colorspace_settings.name=cs;return t
    if img: nt.links.new(tx(img,'sRGB').outputs[0],p.inputs['Base Color'])
    if rimg: nt.links.new(tx(rimg,'Non-Color').outputs[0],p.inputs['Roughness'])
    if nimg:
        n=nt.nodes.new('ShaderNodeNormalMap');nt.links.new(tx(nimg,'Non-Color').outputs[0],n.inputs['Color']);nt.links.new(n.outputs[0],p.inputs['Normal'])
    for k,v in kw.items(): p.inputs[k.replace('_',' ')].default_value=v
    return m
def eyes(tex='/home/claude/w/Ojo_BaseColor.png',seg=32,rings=24):
    out=[];M=mat('MM_OjoCristal',rough=.06,img=tex,Coat_Weight=1.,Coat_Roughness=.02,IOR=1.5)
    for s in 'lr':
        c,R,n=Ey[s];a=n/np.linalg.norm(n);x=np.cross([0,0,1.],a);x/=np.linalg.norm(x);z=np.cross(a,x);x=-x if x[0]<0 else x
        z=np.cross(a,x);z=z if z[2]>0 else -z
        V=[c+R*a];U=[(.5,.5)];k=seg
        # casquete frontal de 100° con ligera córnea
        J=2*seg
        for i in range(1,rings+1):
            t=np.radians(100)*i/rings;co=.55*max(0,1-(t/ .47)**2)**2
            for j in range(J): p=2*np.pi*j/J;V.append(c+(R+co*0+0)*(np.cos(t)*a+np.sin(t)*(np.cos(p)*x+np.sin(p)*z)));q=min(t/(np.pi/2),.995)*.5;U.append((.5+q*np.cos(p),.5+q*np.sin(p)))
        F=[];hand=np.sign(np.dot(np.cross(x,z),a))
        for j in range(J): F.append((0,1+j,1+(j+1)%J))
        for i in range(rings-1):
            for j in range(J): F.append((1+i*J+j,1+(i+1)*J+j,1+(i+1)*J+(j+1)%J,1+i*J+(j+1)%J))
        if hand<0: F=[f[::-1] for f in F]
        o=mesh('Ojo_'+('Izq' if s=='l' else 'Dch')+'_Espectador',V,F,None,[M]);u=o.data.uv_layers.new(name='UVMap');U=np.array(U);li=np.empty(len(o.data.loops),int);o.data.loops.foreach_get('vertex_index',li);u.data.foreach_set('uv',U[li].astype(np.float32).ravel());out.append(o)
    return out
def lashes(N=250,seg=5,sides=3,L0=6.8,name='Clemencia_Pestanas',seed=2,W0=.13):
    rng=np.random.default_rng(seed);V=[];F=[];M=mat('MM_Pestanas',(.022,.011,.008),.55)
    for s,k in(('l','eLu'),('r','eRu')):
        c,R,_=Ey[s];q=LID[k];q=q[np.argsort(q[:,0])];s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))];ln=s_[-1]
        for i in range(N):
            t=(i+.5+rng.uniform(-.45,.45))/N*.96+.03;p=np.array([np.interp(t*ln,s_,q[:,a]) for a in range(3)]);lat=(t-.5)*2;out=(1 if s=='r' else -1)*lat   # +1 = ángulo externo
            n=p-c;n/=np.linalg.norm(n);L=L0*(.62+.42*math.sin(math.pi*min(1,max(0,(t if s=='r' else 1-t)*.8+.12))))*rng.uniform(.75,1.1)
            row=rng.integers(0,2);p=p+n*(.15+.25*row)+np.array([0,0,.12+.25*row]);dr=n*1.+np.array([lat*.5+rng.normal(0,.10),0,-.24+rng.normal(0,.06)]);dr/=np.linalg.norm(dr);up=np.array([lat*.15,-.05,1.])*rng.uniform(.36,.58)
            w=W0;b0=len(V);side=np.cross(dr,[0,0,1.]);side/=np.linalg.norm(side)
            for j in range(seg+1):
                u=j/seg;pt=p+L*(dr*u*(1-.15*u)+up*u*u);tg=dr*(1-.3*u)+up*2*u;tg/=np.linalg.norm(tg);a=np.cross(tg,side);a/=np.linalg.norm(a);r=w*(1-u)**.7+.008
                for m in range(sides): g=2*math.pi*m/sides;V.append(pt+r*(math.cos(g)*side+math.sin(g)*a))
            for j in range(seg):
                for m in range(sides): F.append((b0+j*sides+m,b0+j*sides+(m+1)%sides,b0+(j+1)*sides+(m+1)%sides,b0+(j+1)*sides+m))
    return mesh(name,V,F,None,[M])
def surf_point(p,V,T,NV):
    j=np.argmin(np.linalg.norm(V-p,axis=1));return V[j],NV[j]
def camera(v,w,h,name=None):
    R,s,tx,ty,k=CAM[v];Rn=R*S;D=1/k;f=s*D   # unidades BA; píxeles
    cam=bpy.data.cameras.new('Cam_'+v);o=bpy.data.objects.new('Cam_'+v,cam);bpy.context.scene.collection.objects.link(o)
    pos=Rn.T@np.array([0,0,D])*S*mm
    o.matrix_world=Matrix.Translation(pos.tolist())@Matrix(Rn.T.tolist()).to_4x4()
    cam.sensor_fit='HORIZONTAL';cam.sensor_width=36;cam.lens=f/w*36;cam.shift_x=(w/2-tx)/w;cam.shift_y=-(h/2-ty)/w;cam.clip_start=.01;return o
def area(name,loc,tgt,size,power,col=(1,1,1)):
    l=bpy.data.lights.new(name,'AREA');l.size=size;l.energy=power;l.color=col;o=bpy.data.objects.new(name,l);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.collection.objects.link(o);return o
def world(c=(.5,.5,.5),s=1.):
    w=bpy.data.worlds.new('W');bpy.context.scene.world=w;w.use_nodes=True;b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND');b.inputs[0].default_value=(*c,1);b.inputs[1].default_value=s
def render(out,cam,w,h,spp=48,vt='Standard',exp=0,look=None):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=spp;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6;sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.resolution_percentage=100;sc.camera=cam;sc.view_settings.view_transform=vt;sc.view_settings.exposure=exp;sc.render.filepath=out;sc.render.image_settings.file_format='PNG' if out.endswith('png') else 'JPEG';sc.render.image_settings.quality=93;bpy.ops.render.render(write_still=True)
