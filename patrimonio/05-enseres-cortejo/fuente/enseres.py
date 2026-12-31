# python enseres.py salida · Cruz de Guía y farol de escolta, a partir de la foto «Cruz de Guía» de la galería de misericordiaviveiro.com (María Simón).
# La foto se usa solo para medir y mirar: no hay ninguna textura fotográfica. Escala: el portador, 1,80 m hasta lo alto del capuz (estimación, ±6 %).
import bpy,sys,math,numpy as np
from mathutils import Vector,Matrix
sal=sys.argv[-1];bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context
def mat(n,c,r,m,emi=0,a=1):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    if emi:b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=emi
    return x
def imagen(n,a,cs='sRGB'):
    h,w=a.shape[:2];i=bpy.data.images.new(n,w,h,alpha=False);i.colorspace_settings.name=cs;q=np.ones((h,w,4),np.float32);q[...,:3]=a[::-1];i.pixels.foreach_set(q.ravel());i.pack();return i
def ruido(h,w,sy,sx,s):
    from scipy.ndimage import gaussian_filter;r=gaussian_filter(np.random.default_rng(s).standard_normal((h,w)),(sy,sx),mode='wrap');return r/r.std()
# madera teñida, con veta larga y roces claros (procedural)
H,W=1024,256;v=.55*ruido(H,W,70,2.2,1)+.35*ruido(H,W,30,.9,2)+.3*ruido(H,W,90,14,3);roce=np.clip(ruido(H,W,38,1.6,5)*ruido(H,W,60,18,6)-1.5,0,2)*.10
col=np.clip(np.array([.066,.032,.017])*(1+.26*v)[...,None]+roce[...,None]*np.array([1,.82,.62]),.01,1)
gy,gx=np.gradient(v*.9);n=np.stack([-gx,gy,np.ones_like(gx)*2.2],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
mad=mat('Madera_Cruz',(.15,.08,.04),.5,0);t=mad.node_tree;b=t.nodes['Principled BSDF'];i=t.nodes.new('ShaderNodeTexImage');i.image=imagen('madera_cruz_col',col**(1/2.2));t.links.new(i.outputs[0],b.inputs['Base Color']);j=t.nodes.new('ShaderNodeTexImage');j.image=imagen('madera_cruz_nrm',n*.5+.5,'Non-Color');k=t.nodes.new('ShaderNodeNormalMap');t.links.new(j.outputs[0],k.inputs[1]);t.links.new(k.outputs[0],b.inputs['Normal'])
oro=mat('Dorado_Talla',(.83,.52,.17),.42,.75);met=mat('Metal_Dorado',(.86,.60,.28),.24,1);osc=mat('Metal_Oxidado',(.20,.115,.05),.5,.9);asta=mat('Asta_Negra',(.018,.017,.017),.42,0);vid=mat('Vidrio_Farol',(1,.80,.55),.35,0,.55)
def ob(n,me,m,padre=None):
    o=bpy.data.objects.new(n,me);C.collection.objects.link(o);me.materials.append(m);o.parent=padre;return o
def malla(n,V,F,m,padre=None,suave=True,UV=None):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(int(x) for x in f) for f in F]);me.update()
    if suave:me.shade_smooth()
    if UV is not None:
        l=me.uv_layers.new(name='UV');q=np.array([UV[x.vertex_index] for x in me.loops],np.float32);l.data.foreach_set('uv',q.ravel())
    return ob(n,me,m,padre)
def bisel(o,w,s=2):
    m=o.modifiers.new('b','BEVEL');m.width=w;m.segments=s;m.limit_method='ANGLE';aplica(o)
def aplica(o):
    d=C.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(d));o.modifiers.clear();o.data=me
def vacio(n,l=(0,0,0),p=None,g=(0,0,0)):
    o=bpy.data.objects.new(n,None);C.collection.objects.link(o);o.location=l;o.rotation_euler=g;o.parent=p;return o
def viga(n,x0,x1,y0,y1,z0,z1,padre):                      # listón con UV a lo largo
    V=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)];F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)];o=malla(n,V,F,mad,padre,False);bisel(o,.006,3);me=o.data;L=me.uv_layers.new(name='UV');eje=0 if x1-x0>z1-z0 else 2
    for p in me.polygons:
        a=max(range(3),key=lambda i:abs(p.normal[i]));e=[i for i in range(3) if i!=a];u=[i for i in e if i!=eje] or [e[0]];lg=eje if eje!=a else e[1]
        for li in p.loop_indices:c=me.vertices[me.loops[li].vertex_index].co;L.data[li].uv=(c[u[0]]/.30+.13*a,c[lg]/1.25)
    return o
def tubo(n,P,R,m,padre=None,seg=10):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=1;cu.bevel_resolution=max(1,seg//4);s=cu.splines.new('NURBS');s.points.add(len(P)-1)
    for q,(p,r) in zip(s.points,zip(P,R)):q.co=(*p,1);q.radius=r
    s.use_endpoint_u=True;s.order_u=3;s.resolution_u=4;cu.use_fill_caps=True;o=bpy.data.objects.new(n,cu);C.collection.objects.link(o);d=C.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(d));bpy.data.objects.remove(o);me.shade_smooth();me.materials.clear();return ob(n,me,m,padre)
def une(n,l,padre=None):
    bpy.ops.object.select_all(action='DESELECT')
    for o in l:o.select_set(True)
    C.view_layer.objects.active=l[0];bpy.ops.object.join();l[0].name=n;l[0].parent=padre;return l[0]
# ---------- Cruz de Guía. Origen en el pie, +Y hacia atrás, frente a −Y
cruz=vacio('CRUZ_DE_GUIA');AL,BR,SEC,ES=2.35,.655,.140,.062;ZB=AL-.44-SEC/2
viga('Cruz_Stipes',-SEC/2,SEC/2,-ES/2,ES/2,0,AL,cruz);viga('Cruz_Patibulum_I',-BR,-SEC/2+.002,-ES/2+.004,ES/2-.004,ZB-SEC/2,ZB+SEC/2,cruz);viga('Cruz_Patibulum_D',SEC/2-.002,BR,-ES/2+.004,ES/2-.004,ZB-SEC/2,ZB+SEC/2,cruz)
def remate(n,M):                                            # regleta con venera central, roleo calado a un lado y flor al otro, como en la foto
    r=vacio('tmp_'+n);L=[]
    V=[(x,y,z) for x in(-.098,.098) for y in(-.038,.038) for z in(0,.018)];o=malla('r',V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],oro);bisel(o,.006,3);L.append(o)
    for a,e in((-1.0,.8),(-.62,.95),(-.2,1.05),(.2,1.05),(.62,.95),(1.0,.8)):  # venera de gallones
        d=np.array([math.sin(a),0,math.cos(a)]);L.append(tubo('g',[(0,0,.020),*(tuple(np.array([0,-.004,.026])+d*.030*e*k) for k in(.5,1)),tuple(np.array([0,-.006,.026])+d*.048*e)],[.010,.013,.015,.006],oro))
    # roleo calado (derecha en local)
    L.append(tubo('c',[(.018,0,.020),(.045,0,.046),(.074,0,.040),(.094,0,.022),(.112,0,.004)],[.008,.012,.012,.010,.005],oro));L.append(tubo('c',[(.030,0,.018),(.062,0,.022),(.088,0,.012)],[.007,.006,.006],oro))
    # flor y hoja (izquierda)
    for a in np.linspace(0,2*np.pi,6)[:-1]:L.append(tubo('f',[(-.052,-.002,.031),(-.052+.011*math.cos(a),-.006,.033+.011*math.sin(a)),(-.052+.019*math.cos(a),-.004,.034+.018*math.sin(a))],[.006,.008,.004],oro))
    L.append(tubo('h',[(-.030,0,.020),(-.065,0,.020),(-.092,0,.026),(-.108,0,.018)],[.008,.009,.008,.004],oro))
    o=une(n,L);bpy.data.objects.remove(r);o.data.transform(M);o.data.update();o.parent=cruz
remate('Remate_Superior',Matrix.Translation((0,0,AL)));remate('Remate_Izquierdo',Matrix.Translation((-BR,0,ZB))@Matrix.Rotation(-math.pi/2,4,'Y'));remate('Remate_Derecho',Matrix.Translation((BR,0,ZB))@Matrix.Rotation(math.pi/2,4,'Y')@Matrix.Scale(-1,4,(1,0,0)))
o=bpy.data.objects['Remate_Derecho'];o.data.flip_normals()
vacio('ANCLA_Agarre_Superior',(0,-ES/2,1.02),cruz);vacio('ANCLA_Agarre_Inferior',(0,-ES/2,.62),cruz)
# ---------- Farol: prisma de seis caras que abre hacia arriba, ventanas ojivales perladas, coronamiento calado y cruz
far=vacio('FAROL_DE_ESCOLTA');Z0=1.62;NL=6;ang=[math.pi/NL+2*math.pi*i/NL for i in range(NL)]
def anillo(r,z):return [Vector((r*math.cos(a),r*math.sin(a),z)) for a in ang]
def cuerpo(perf,n,m):
    V=[];F=[]
    for r,z in perf:V+=anillo(r,z)
    for k in range(len(perf)-1):
        for i in range(NL):F.append((k*NL+i,k*NL+(i+1)%NL,(k+1)*NL+(i+1)%NL,(k+1)*NL+i))
    return malla(n,V,F,m,None,False)
R0,R1,ZA,ZB2=.112,.165,Z0,Z0+.285;P=[];Vd=[]
f_r=lambda z:R0+(R1-R0)*(z-ZA)/(ZB2-ZA)
for i in range(NL):                                          # cada cara: marco con hueco ojival, vidrio detrás y perlas
    a0,a1=ang[i],ang[(i+1)%NL];am=(a0+(a1 if a1>a0 else a1+2*math.pi))/2;E=lambda u,z,d=0:Vector((math.cos(a0),math.sin(a0),0)).lerp(Vector((math.cos(a1),math.sin(a1),0)),u)*(f_r(z)+d)+Vector((0,0,z))
    w=.25;zi,zs=ZA+.030,ZB2-.050;oj=[(.5-w,zi),(.5-w,zs-.055)]+[(.5-w+w*(t/(math.pi/2))**1.5,zs-.055+.055*(t/(math.pi/2))**.85) for t in np.linspace(.2,math.pi/2,6)]+[(.5+w-w*(t/(math.pi/2))**1.5,zs-.055+.055*(t/(math.pi/2))**.85) for t in np.linspace(math.pi/2,.2,6)][1:]+[(.5+w,zs-.055),(.5+w,zi)]
    n=len(oj);ex=[]
    for (u,z) in oj:                                         # proyección del contorno al marco exterior
        du,dz=(u-.5)/.5,(z-(ZA+ZB2)/2)/((ZB2-ZA)/2);s=max(abs(du),abs(dz));ex.append((.5+.5*du/s,(ZA+ZB2)/2+(ZB2-ZA)/2*dz/s))
    V=[E(u,z) for u,z in ex]+[E(u,z) for u,z in oj]+[E(u,z,-.010) for u,z in oj];F=[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)]+[(n+k,n+(k+1)%n,2*n+(k+1)%n,2*n+k) for k in range(n)]
    # esquinas del marco
    esq=[(0,ZA),(1,ZA),(1,ZB2),(0,ZB2)]
    for c in esq:
        ks=sorted(range(n),key=lambda k:abs(ex[k][0]-c[0])*.13+abs(ex[k][1]-c[1]))[:1];k=ks[0];V.append(E(*c));q=len(V)-1
        for d in(-1,1):
            k2=(k+d)%n
            if (abs(ex[k][0]-c[0])<1e-6)!=(abs(ex[k2][0]-c[0])<1e-6) or (abs(ex[k][1]-c[1])<1e-6)!=(abs(ex[k2][1]-c[1])<1e-6):F.append((k,k2,q))
    P.append(malla('m',V,F,met,None,False));Vd.append(malla('v',[E(u,z,-.009) for u,z in oj],[tuple(range(n))],vid,None,False))
    pr=[]
    for k in range(n):
        A,B=oj[k],oj[(k+1)%n];l=math.hypot((B[0]-A[0])*.14,B[1]-A[1]);m=max(1,round(l/.0135))
        for q in range(m):pr.append(E(A[0]+(B[0]-A[0])*q/m,A[1]+(B[1]-A[1])*q/m,.0025))
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=.0042);sp=C.object;vs=[v.co.copy() for v in sp.data.vertices];fs=[tuple(p.vertices) for p in sp.data.polygons];bpy.data.objects.remove(sp);V=[];F=[]
    for p in pr:F+=[tuple(x+len(V) for x in f) for f in fs];V+=[p+v for v in vs]
    P.append(malla('p',V,F,met))
    c=[tuple(Vector((math.cos(a0),math.sin(a0),0))*(f_r(z)+.002)+Vector((0,0,z))) for z in(ZA,(ZA+ZB2)/2,ZB2)];P.append(tubo('n',c,[.006]*3,met))
    # florón, volutas y flor en el friso superior de cada cara
    z=ZB2+.028;P.append(tubo('v',[tuple(E(.18,ZB2-.040,.004)),tuple(E(.36,ZB2-.012,.012)),tuple(E(.5,ZB2-.046,.014)),tuple(E(.64,ZB2-.012,.012)),tuple(E(.82,ZB2-.040,.004))],[.003,.005,.006,.005,.003],met))
    for u in(.27,.73):
        q=E(u,ZB2,.008)+Vector((0,0,.022));N=Vector((math.cos(am),math.sin(am),0));T=Vector((-math.sin(am),math.cos(am),0))
        for b in np.linspace(0,2*np.pi,7)[:-1]:P.append(tubo('f',[tuple(q),tuple(q+T*.009*math.cos(b)+Vector((0,0,.009*math.sin(b)))+N*.004),tuple(q+T*.014*math.cos(b)+Vector((0,0,.014*math.sin(b))))],[.0035,.0048,.002],met))
    v=Vector((math.cos(a0),math.sin(a0),0));P.append(tubo('a',[tuple(v*(R1+.002)+Vector((0,0,ZB2+.030))),tuple(v*(R1+.020)+Vector((0,0,ZB2+.050))),tuple(v*(R1+.012)+Vector((0,0,ZB2+.078))),tuple(v*(R1+.004)+Vector((0,0,ZB2+.092)))],[.007,.008,.005,.002],met))
P.append(cuerpo([(R1,ZB2),(R1+.010,ZB2+.006),(R1+.006,ZB2+.044),(R1+.012,ZB2+.050),(R1+.004,ZB2+.058)],'friso',met))
P.append(cuerpo([(R1+.004,ZB2+.058),(.140,ZB2+.090),(.098,ZB2+.130)],'faldon',osc));P.append(cuerpo([(.098,ZB2+.130),(.104,ZB2+.134),(.100,ZB2+.168),(.106,ZB2+.172)],'tambor',met));P.append(cuerpo([(.100,ZB2+.172),(.088,ZB2+.196),(.052,ZB2+.226),(.020,ZB2+.244),(.012,ZB2+.250)],'cupula',osc))
for a in ang:v=Vector((math.cos(a),math.sin(a),0));P.append(tubo('t',[tuple(v*.100+Vector((0,0,ZB2+.168))),tuple(v*.114+Vector((0,0,ZB2+.190))),tuple(v*.108+Vector((0,0,ZB2+.214)))],[.006,.006,.0015],met));P.append(tubo('t',[tuple(v*(R1+.004)+Vector((0,0,ZB2+.060))),tuple(v*.142+Vector((0,0,ZB2+.093))),tuple(v*.099+Vector((0,0,ZB2+.132)))],[.004,.004,.004],met));P.append(tubo('t',[tuple(v*.101+Vector((0,0,ZB2+.174))),tuple(v*.088+Vector((0,0,ZB2+.198))),tuple(v*.052+Vector((0,0,ZB2+.229))),tuple(v*.012+Vector((0,0,ZB2+.250)))],[.003]*4,met))
zc=ZB2+.250
for p,r in(([(0,0,zc),(0,0,zc+.045),(0,0,zc+.080)],[.006,.0065,.0075]),([(-.026,0,zc+.055),(0,0,zc+.055),(.026,0,zc+.055)],[.0075,.006,.0075])):P.append(tubo('x',p,r,met))
P.append(cuerpo([(R0,ZA),(R0+.006,ZA-.006),(R0+.002,ZA-.016),(.090,ZA-.022),(.046,ZA-.050),(.028,ZA-.085),(.024,ZA-.135),(.028,ZA-.140),(.020,ZA-.150)],'pie',met))
une('Farol_Metal',[o for o in P if o.data.materials[0]==met],far);une('Farol_Cubierta',[o for o in P if o.name in bpy.data.objects and o.data.materials[0]==osc] if False else [o for o in C.collection.objects if o.type=='MESH' and o.data.materials[0]==osc],far);une('Farol_Vidrio',Vd,far)
tubo('Farol_Asta',[(0,0,.0),(0,0,.8),(0,0,Z0-.14)],[.0165]*3,asta,far,12);tubo('Farol_Regaton',[(0,0,0),(0,0,.03),(0,0,.06)],[.019]*3,met,far,12)
vacio('ANCLA_Agarre_Superior.001',(0,0,1.18),far);vacio('ANCLA_Agarre_Inferior.001',(0,0,.80),far);vacio('ANCLA_Luz',(0,0,Z0+.14),far)
far.location=(1.4,0,0)
bpy.ops.wm.save_as_mainfile(filepath=sal+'/enseres-maestro.blend');C.view_layer.update()
for o in C.scene.objects:
    if o.type=='MESH':print(o.name,len(o.data.polygons),[round(v,2) for v in o.dimensions])
for r in(cruz,far):
    r.location=(0,0,0);bpy.ops.object.select_all(action='DESELECT');r.select_set(True)
    for h in r.children:h.select_set(True)
    bpy.ops.export_scene.gltf(filepath=sal+'/'+r.name.lower().replace('_','-')+'.glb',use_selection=True,export_yup=True)
far.location=(1.0,0,0)
# control
s=C.scene;s.render.engine='CYCLES';s.cycles.samples=40;s.cycles.use_denoising=True;s.render.threads_mode='FIXED';s.render.threads=2;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.11,.13,1)
for p,e,z in(((-2,-3,4),260,1.5),((3,-2,2.5),120,1),((0,3,3),80,1)):l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=z;q=bpy.data.objects.new('l',l);C.collection.objects.link(q);q.location=p;q.rotation_euler=(Vector((.3,0,1.5))-Vector(p)).to_track_quat('-Z','Y').to_euler()
def foto(n,p,m,f,W=700,H=900):
    c=bpy.data.cameras.new('c');c.lens=f;k=bpy.data.objects.new('c',c);C.collection.objects.link(k);k.location=p;k.rotation_euler=(Vector(m)-Vector(p)).to_track_quat('-Z','Y').to_euler();s.camera=k;s.render.resolution_x,s.render.resolution_y=W,H;s.render.filepath=f'{sal}/{n}.png';bpy.ops.render.render(write_still=True)
foto('cruz',(-.1,-4.4,1.3),(.25,0,1.25),42);foto('farol',(.75,-1.5,1.75),(1.0,0,1.82),60);foto('remate',(-.35,-1.6,2.1),(-.25,0,2.08),50)
