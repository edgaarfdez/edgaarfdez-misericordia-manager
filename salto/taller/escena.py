# Escena de Blender a partir de una obra: materiales, luz de día y de noche. Uso común de vistas.py y hornear.py
import bpy,numpy as np,os,json
TEX=os.environ.get('TEX','/tmp/tex')
#            textura       metros  color base          rug  met
MAT={'enlucido':('enlucido',1.5),'roble_suelo':('roble_suelo',1.6),'roble':('roble',1.),'nogal':('nogal',1.),'piedra':('piedra',1.7),'granito':('granito',.8),'marmol':('marmol',1.6),'porcelanico':('porcelanico',1.6),'azulejo':('azulejo',1.),'lino':('lino',.25),'algodon':('algodon',.3),'lana':('lana',.5),'terciopelo':('terciopelo',.5),'cuero':('cuero',.3),'cemento':('cemento',2.),'losa':('losa',2.4),
 'blanco':None,'metal':None,'laton':(.78,.58,.30),'ceramica':None,'papel':None,'negro':None,'hoja':None,'lamina':'lamina','pantalla':'emi','bombilla':'emi','visillo':'vis','cristal':'cri','vidrio':'cri','espejo':'esp','pantallaTV':'osc','pantallaPC':'osc','fuego':'emi','vista':'osc'}
def limpia():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.use_denoising=True;s.render.threads_mode='FIXED';s.render.threads=2;s.view_settings.view_transform='AgX';return s
def material(n):
    m=bpy.data.materials.get(n)
    if m:return m
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();L=t.links.new;out=t.nodes.new('ShaderNodeOutputMaterial');d=MAT[n];at=t.nodes.new('ShaderNodeVertexColor');at.layer_name='Col'
    if d in('cri',):b=t.nodes.new('ShaderNodeBsdfTransparent');L(b.outputs[0],out.inputs[0]);return m
    if d=='vis':
        mx=t.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.42;a=t.nodes.new('ShaderNodeBsdfTransparent');b=t.nodes.new('ShaderNodeBsdfTranslucent');b.inputs[0].default_value=(.95,.94,.92,1);L(a.outputs[0],mx.inputs[1]);L(b.outputs[0],mx.inputs[2]);L(mx.outputs[0],out.inputs[0]);return m
    if d=='emi':e=t.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(1,.78,.52,1);e.inputs[1].default_value=m.get('f',0);e.name='E';L(e.outputs[0],out.inputs[0]);return m
    if d=='osc':b=t.nodes.new('ShaderNodeBsdfDiffuse');b.inputs[0].default_value=(.02,.02,.025,1);L(b.outputs[0],out.inputs[0]);return m
    if d=='esp':b=t.nodes.new('ShaderNodeBsdfGlossy');b.inputs[1].default_value=.01;L(b.outputs[0],out.inputs[0]);return m
    b=t.nodes.new('ShaderNodeBsdfPrincipled');L(b.outputs[0],out.inputs[0]);mul=t.nodes.new('ShaderNodeMix');mul.data_type='RGBA';mul.blend_type='MULTIPLY';mul.inputs[0].default_value=1
    if isinstance(d,tuple) and isinstance(d[0],str):
        uv=t.nodes.new('ShaderNodeUVMap');uv.uv_map='UV0';mp=t.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/d[1],1/d[1],1);L(uv.outputs[0],mp.inputs[0])
        def im(k,cs):
            i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f'{TEX}/{d[0]}_{k}.png',check_existing=True);i.image.colorspace_settings.name=cs;L(mp.outputs[0],i.inputs[0]);return i
        L(im('c','sRGB').outputs[0],mul.inputs[6]);r=im('r','Non-Color');L(r.outputs[0],b.inputs['Roughness']);nm=t.nodes.new('ShaderNodeNormalMap');nm.uv_map='UV0';L(im('n','Non-Color').outputs[0],nm.inputs[1]);L(nm.outputs[0],b.inputs['Normal'])
    elif d=='lamina' and os.path.exists(TEX+'/laminas.jpg'):
        uv=t.nodes.new('ShaderNodeUVMap');uv.uv_map='UV0';i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(TEX+'/laminas.jpg',check_existing=True);L(uv.outputs[0],i.inputs[0]);L(i.outputs[0],mul.inputs[6]);b.inputs['Roughness'].default_value=.6
    else:
        mul.inputs[6].default_value=(*(d if isinstance(d,tuple) else (1,1,1)),1);b.inputs['Roughness'].default_value={'blanco':.42,'metal':.34,'laton':.28,'ceramica':.22,'papel':.8,'negro':.12,'hoja':.5}.get(n,.5);b.inputs['Metallic'].default_value=1. if n=='laton' else .0
    L(at.outputs[0],mul.inputs[7]);L(mul.outputs[2],b.inputs['Base Color']);return m
def suelda(l):                                              # triángulos sueltos → vértices únicos por posición, normal, uv y tinte
    V,N,U,C=[np.vstack([a[i] for a in l]) for i in range(4)];K=np.round(np.c_[V*2e4,N*60,U*4e3,C*250]).astype(np.int64);_,i,j=np.unique(K,axis=0,return_index=True,return_inverse=True);o=np.argsort(i);r=np.empty_like(o);r[o]=np.arange(len(o));i=i[o];f=r[j.ravel()].reshape(-1,3);f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];return V[i],N[i],U[i],C[i],f
def objeto(nom,grupos,dz=0):
    """grupos: {material:(V,N,U,C,F)} → un objeto con ranuras de material"""
    V=[];N=[];U=[];C=[];F=[];Mi=[];o=0;me=bpy.data.meshes.new(nom)
    for k,(mt,(v,n,u,c,f)) in enumerate(grupos.items()):V.append(v+[0,0,dz]);N.append(n);U.append(u);C.append(c);F.append(f+o);Mi.append(np.full(len(f),k));o+=len(v);me.materials.append(material(mt))
    V,N,U,C,F,Mi=map(np.concatenate,(V,N,U,C,F,Mi));me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,3));me.polygons.foreach_set('material_index',Mi);me.update(calc_edges=True)
    uv=me.uv_layers.new(name='UV0');uv.data.foreach_set('uv',U[F.ravel()].ravel());ca=me.color_attributes.new(name='Col',type='FLOAT_COLOR',domain='POINT');ca.data.foreach_set('color',np.c_[C,np.ones(len(C))].ravel());me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.normals_split_custom_set_from_vertices(N.tolist());ob=bpy.data.objects.new(nom,me);bpy.context.scene.collection.objects.link(ob);return ob
def cuerpo_negro(k):
    k/=100;r=1.;g=np.clip((99.47*np.log(k)-161.12)/255,0,1);b=0 if k<19 else np.clip((138.52*np.log(k-10)-305.04)/255,0,1);return tuple(np.array([r,g,b])**2.2)
def monta(o,alto):
    ob={}
    for lm in(True,False):
        for p in sorted({k[0] for k in o.G}):
            g={k[1]:suelda(l) for k,l in sorted(o.G.items(),key=lambda a:a[0][1]) if k[0]==p and k[2]==lm}
            if g:ob[p,lm]=(objeto(f'P{p}_{"fijo" if lm else "extra"}',g,p*alto),g)
    return ob
def luces(o,alto,noche=1.,dia=1.,sol=(.30,.74,-.60),fs=7.5,cielo=2.4):
    for l in list(bpy.data.objects):
        if l.type=='LIGHT':bpy.data.objects.remove(l,do_unlink=True)
    C=bpy.context.scene.collection.objects;from mathutils import Vector
    w=bpy.data.worlds.get('W') or bpy.data.worlds.new('W');bpy.context.scene.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.52,.68,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=cielo*dia+.006
    if dia:
        d=bpy.data.lights.new('Sol','SUN');d.energy=fs*dia;d.angle=.012;d.color=(1,.90,.76);a=bpy.data.objects.new('Sol',d);a.rotation_euler=Vector(sol).to_track_quat('-Z','Y').to_euler();C.link(a)
    if dia:
        for v in getattr(o,'ventanas',[]):
            d=bpy.data.lights.new('Portal','AREA');d.shape='RECTANGLE';d.size=v['w'];d.size_y=v['h'];d.cycles.is_portal=True;a=bpy.data.objects.new('Portal',d);r=np.radians(v['g']);a.location=(v['x'],v['y'],v['z']+v['planta']*alto);a.rotation_euler=Vector((np.sin(r),-np.cos(r),0)).to_track_quat('-Z','Z').to_euler();C.link(a)
    if noche:
        for q in o.luces:
            d=bpy.data.lights.new('L',{'P':'POINT','S':'SPOT','A':'AREA'}[q['tipo']]);d.energy=q['w']*noche;d.color=cuerpo_negro(q['k'])
            if q['tipo']=='A':d.shape='RECTANGLE';d.size=q['lx'];d.size_y=max(q['ly'],.02)
            else:d.shadow_soft_size=q['r']
            if q['tipo']=='S':d.spot_size=np.radians(q.get('ang',75));d.spot_blend=.6;d.energy*=2.2
            a=bpy.data.objects.new('L',d);a.location=(q['x'],q['y'],q['z']+q['planta']*alto);a.rotation_euler=(0,0,np.radians(q.get('g',0)))
            if 'mira' in q:a.rotation_euler=(Vector(q['mira'])-Vector((q['x'],q['y'],q['z']))).to_track_quat('-Z','Y').to_euler()
            C.link(a)
    for n in('pantalla','bombilla','fuego'):
        m=bpy.data.materials.get(n)
        if m:m.node_tree.nodes['E'].inputs[1].default_value={'pantalla':2.2,'bombilla':14,'fuego':5}[n]*noche
def estorba(nom,V,F,col):
    """Malla que solo da sombra y rebote en el horneado: no forma parte del modelo que se exporta."""
    me=bpy.data.meshes.new('Z_'+nom);me.from_pydata(V.tolist(),[],F.tolist());m=bpy.data.materials.new('Z_'+nom);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=.6;me.materials.append(m);ob=bpy.data.objects.new('Z_'+nom,me);bpy.context.scene.collection.objects.link(ob);return ob
