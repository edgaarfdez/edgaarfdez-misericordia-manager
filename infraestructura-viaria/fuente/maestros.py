"""Modelos maestros del mobiliario viario (Blender 5.x como módulo bpy).
python3 infraestructura-viaria/fuente/maestros.py   →  maestros/mobiliario_viario.blend  y  glb/kit/*.glb
Origen: centro del pie, a cota del pavimento. Frente: -Y en Blender = +Z en glTF. Unidades: metros.
"""
import bpy,bmesh,math,json,os
from mathutils import Matrix,Vector
from pathlib import Path
AQ=Path(__file__).resolve().parents[1];KIT=AQ/'glb'/'kit';KIT.mkdir(parents=True,exist_ok=True)
for f in KIT.glob('*.glb'):f.unlink()
bpy.ops.wm.read_factory_settings(use_empty=True)
lin=lambda h:tuple(((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4))+(1,)
MAT={}
def mat(n,hex_,rough=.6,metal=0,emis=None,fuerza=0):
    if n in MAT:return MAT[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=lin(hex_);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emis:b.inputs['Emission Color'].default_value=lin(emis);b.inputs['Emission Strength'].default_value=fuerza
    MAT[n]=m;return m
galv=lambda:mat('ACERO_GALVANIZADO','a3a8a8',.42,.75)
negro=lambda:mat('POLICARBONATO_NEGRO','17191a',.55)
verdeo=lambda:mat('HIERRO_PINTADO','2c3532',.5,.35)
rojo=lambda:mat('RETRO_ROJO','b3141c',.45);blanco=lambda:mat('RETRO_BLANCO','f1f0ea',.45);azul=lambda:mat('RETRO_AZUL','12498f',.45);neg=lambda:mat('RETRO_NEGRO','101010',.5)
madera=lambda:mat('MADERA_TRATADA','8a5a36',.7);granito=lambda:mat('GRANITO','b1aca2',.85);horm=lambda:mat('HORMIGON','a9a59b',.9);fund=lambda:mat('FUNDICION','4a4c4b',.7,.6)
class Pieza:
    def __init__(s,nombre,m):s.n=nombre;s.bm=bmesh.new();s.m=[m];
    def slot(s,m):
        if m not in s.m:s.m.append(m)
        return s.m.index(m)
    def _mat(s,antes,m):
        # Comparar conjuntos: tras un bisel, bmesh reutiliza huecos y las caras nuevas no quedan al final
        k=s.slot(m) if m else 0
        for f in s.bm.faces:
            if f not in antes:f.material_index=k
    def caja(s,c,d,m=None,rx=0,rz=0,bisel=0):
        n=set(s.bm.faces);M=Matrix.Translation(c)@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')@Matrix.Diagonal((*d,1))
        r=bmesh.ops.create_cube(s.bm,size=1,matrix=M)
        if bisel:
            es=list({e for v in r['verts'] for e in v.link_edges});bmesh.ops.bevel(s.bm,geom=es,offset=bisel,segments=2,affect='EDGES')
        s._mat(n,m)
    def cil(s,a,b,r,seg=16,m=None,r2=None):
        n=set(s.bm.faces);a,b=Vector(a),Vector(b);d=b-a
        M=Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
        bmesh.ops.create_cone(s.bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=d.length,matrix=M);s._mat(n,m)
    def tubo(s,P,r,seg=10,m=None):
        for a,b in zip(P,P[1:]):s.cil(a,b,r,seg,m)
        for p in P[1:-1]:
            n=set(s.bm.faces);bmesh.ops.create_uvsphere(s.bm,u_segments=seg,v_segments=max(4,seg//2),radius=r,matrix=Matrix.Translation(p));s._mat(n,m)
    def placa(s,pts,y,e,m=None,x0=0,z0=0):
        """Polígono en el plano XZ mirando a -Y, con espesor e hacia +Y."""
        n=set(s.bm.faces)
        A=[s.bm.verts.new((x0+x,y,z0+z)) for x,z in pts];B=[s.bm.verts.new((x0+x,y+e,z0+z)) for x,z in pts]
        ar=sum(pts[i][0]*pts[(i+1)%len(pts)][1]-pts[(i+1)%len(pts)][0]*pts[i][1] for i in range(len(pts)))
        if ar<0:A.reverse();B.reverse()
        s.bm.faces.new(A);s.bm.faces.new(B[::-1])
        for i in range(len(A)):
            j=(i+1)%len(A);s.bm.faces.new((A[j],A[i],B[i],B[j]))
        s._mat(n,m)
    def ob(s,suave=True):
        me=bpy.data.meshes.new(s.n);bmesh.ops.recalc_face_normals(s.bm,faces=s.bm.faces);s.bm.to_mesh(me);s.bm.free()
        for m in s.m:me.materials.append(m)
        o=bpy.data.objects.new(s.n,me)
        if suave:
            me.shade_smooth()
            me.set_sharp_from_angle(angle=math.radians(32))
        return o
def circ(r,n,cx=0,cz=0,a0=0):return [(cx+r*math.cos(a0+2*math.pi*i/n),cz+r*math.sin(a0+2*math.pi*i/n)) for i in range(n)]
def redondo(P,r,n=4):
    o=[]
    for i,p in enumerate(P):
        a,b=Vector(P[i-1]),Vector(P[(i+1)%len(P)]);p=Vector(p);u=(a-p).normalized();v=(b-p).normalized();an=u.angle(v);t=r/math.tan(an/2);A=p+u*t;B=p+v*t;C=p+(u+v).normalized()*(r/math.sin(an/2))
        q0=math.atan2(*(A-C).yx);q1=math.atan2(*(B-C).yx);d=(q1-q0+math.pi)%(2*math.pi)-math.pi
        o+=[(C.x+r*math.cos(q0+d*k/n),C.y+r*math.sin(q0+d*k/n)) for k in range(n+1)]
    return o
def tri(l,arriba=True):
    h=l*math.sqrt(3)/2;s=1 if arriba else -1
    return [(-l/2,-s*h/3),(l/2,-s*h/3),(0,s*2*h/3)]
def texto(t,alto,y,x0,z0,m,n,ancho=None):
    c=bpy.data.curves.new(n,'FONT');c.body=t;c.size=alto/.70;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.0012;c.resolution_u=3
    o=bpy.data.objects.new(n,c);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.update()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
    w=max(v.co.x for v in me.vertices)-min(v.co.x for v in me.vertices)
    if ancho and w>ancho:me.transform(Matrix.Diagonal((ancho/w,1,1,1)))
    me.transform(Matrix.Translation((x0,y,z0))@Matrix.Rotation(math.pi/2,4,'X'));me.materials.clear();me.materials.append(m);return bpy.data.objects.new(n,me)
# Peatón esquemático propio (no copia el dibujo oficial al detalle)
def peaton(p,y,e,k,x0,z0,m,anda=True):
    f=lambda P:[(x*k,z*k) for x,z in P]
    p.placa(circ(.085*k,12,0,.40*k),y,e,m,x0,z0)
    if anda:
        for P in([(-.07,.30),(.09,.30),(.07,-.02),(-.06,-.02)],[(-.05,.0),(.05,.0),(-.13,-.45),(-.22,-.42)],[(-.01,.0),(.07,.0),(.20,-.42),(.10,-.46)],[(.07,.29),(.10,.22),(.24,.05),(.18,.01)],[(-.07,.29),(-.06,.18),(-.20,.03),(-.25,.08)]):p.placa(f(P),y,e,m,x0,z0)
    else:
        for P in([(-.10,.30),(.10,.30),(.08,-.05),(-.08,-.05)],[(-.08,-.04),(-.01,-.04),(-.015,-.46),(-.075,-.46)],[(.01,-.04),(.08,-.04),(.075,-.46),(.015,-.46)],[(-.11,.29),(-.17,.26),(-.16,-.06),(-.115,-.06)],[(.11,.29),(.17,.26),(.16,-.06),(.115,-.06)]):p.placa(f(P),y,e,m,x0,z0)
SEG={0:24,1:12,2:6}
def semaforo(d,veh=True):
    S=SEG[d];o=[];p=Pieza('POSTE',galv());H=3.3 if veh else 2.75
    p.cil((0,0,0),(0,0,.02),.15,S);p.cil((0,0,0),(0,0,.95),.07,S);p.cil((0,0,.95),(0,0,H),.05,S);p.cil((0,0,H),(0,0,H+.03),.056,S,None,.02)
    n=3 if veh else 2;R=.10;z0=2.30 if veh else 2.10;paso=.29 if veh else .27;W=.30 if veh else .27
    for z in(z0+.05,z0+n*paso-.05):p.caja((0,-.09,z),(.05,.14,.035))
    o.append(p.ob())
    c=Pieza('CABEZA',negro());yc=-.235
    for i in range(n):c.caja((0,yc,z0+paso*(i+.5)),(W,.17,paso-.012),None,bisel=.018 if d==0 else 0)
    for i in range(n):
        z=z0+paso*(i+.5);y=yc-.085
        if d<2: # visera: medio tubo abierto por abajo
            m=S//2;A=[math.radians(-20+220*k/m) for k in range(m+1)];rr=R+.012;L=.17
            nf=set(c.bm.faces);v=[[c.bm.verts.new((r*math.cos(a),yy,z+r*math.sin(a))) for a in A] for r,yy in((rr,y),(rr,y-L),(rr+.004,y-L),(rr+.004,y))]
            for q in range(3):
                for k in range(m):c.bm.faces.new((v[q][k],v[q][k+1],v[q+1][k+1],v[q+1][k]))
            c._mat(nf,None)
    o.append(c.ob())
    cols=[('ROJO','3a0b0c','ff1c14'),('AMBAR','3b2606','ffa412'),('VERDE','062e20','14ffa0')] if veh else [('ROJO','3a0b0c','ff1c14'),('VERDE','062e20','14ffa0')]
    for i,(nom,apag,enc) in enumerate(cols):
        z=z0+paso*(n-1-i+.5);y=yc-.085;l=Pieza('LUZ_'+nom,mat('LUZ_'+nom,apag,.25,0,enc,.0001))
        if veh:l.placa(circ(R,S,0,0),y-.012,.012,None,0,z)
        else:
            f=Pieza('FONDO_'+nom,mat('VIDRIO_OSCURO','0c0d0e',.3));f.placa(circ(R,S,0,0),y-.008,.008,None,0,z);o.append(f.ob(False));peaton(l,y-.014,.006,.185/.95,0,z,None,nom=='VERDE')
        o.append(l.ob(False))
    if not veh:
        b=Pieza('PULSADOR',mat('AMARILLO_SENAL','d9a514',.5));b.caja((0,-.10,1.0),(.11,.09,.20),None,bisel=.01 if d==0 else 0);b.cil((0,-.145,.97),(0,-.165,.97),.03,S,galv());o.append(b.ob())
    return o
def poste(p,H,S):p.cil((0,0,0),(0,0,H),.03,S,galv());p.cil((0,0,H),(0,0,H+.01),.033,S,galv())
def senal(cod,d):
    S=SEG[d];p=Pieza('SENAL',galv());ex=[];z=2.55;y=-.045;poste(p,z+.36,S);nr=4 if d==0 else 2
    for dz in(-.14,.14):p.caja((0,-.03,z+dz),(.09,.03,.03))
    if cod=='R1':
        T=redondo(tri(.90,False),.05,nr);t=redondo(tri(.62,False),.025,nr);p.placa(T,y,.012,galv(),0,z+.02);p.placa(T,y-.002,.002,rojo(),0,z+.02);p.placa(t,y-.004,.002,blanco(),0,z+.02)
    elif cod=='R2':
        O=circ(.325,8,0,0,math.pi/8);p.placa(O,y,.012,galv(),0,z);p.placa(O,y-.002,.002,blanco(),0,z);p.placa(circ(.300,8,0,0,math.pi/8),y-.004,.002,rojo(),0,z);ex.append(texto('STOP',.20,y-.006,0,z,blanco(),'TEXTO',.49))
    elif cod in('R101','R30','R20','R50','R307','R308','R402','R400c'):
        C=circ(.30,S*2);p.placa(C,y,.012,galv(),0,z)
        if cod=='R101':p.placa(C,y-.002,.002,rojo(),0,z);p.placa([(-.21,-.05),(.21,-.05),(.21,.05),(-.21,.05)],y-.004,.002,blanco(),0,z)
        elif cod[1:].isdigit() and len(cod)==3:p.placa(C,y-.002,.002,rojo(),0,z);p.placa(circ(.235,S*2),y-.004,.002,blanco(),0,z);ex.append(texto(cod[1:],.24,y-.006,0,z,neg(),'TEXTO'))
        elif cod in('R307','R308'):
            p.placa(C,y-.002,.002,rojo(),0,z);p.placa(circ(.24,S*2),y-.004,.002,azul(),0,z);c=math.sqrt(.5)
            for a in((1,1),(1,-1))if cod=='R307' else((1,-1),):p.placa([(c*(.24*s-t*.03*a[1]),c*(.24*s*a[1]+t*.03)) for s,t in((-1,-1),(1,-1),(1,1),(-1,1))],y-.006,.002,rojo(),0,z)
        else:
            p.placa(C,y-.002,.002,azul(),0,z)
            if cod=='R402':
                for k in range(3):
                    a0=math.radians(90+120*k);N=8;A=[a0+math.radians(75)*i/N for i in range(N+1)]
                    p.placa([(.185*math.cos(a),.185*math.sin(a)) for a in A]+[(.135*math.cos(a),.135*math.sin(a)) for a in A[::-1]],y-.004,.002,blanco(),0,z)
                    e=A[-1];p.placa([(r*math.cos(e+q),r*math.sin(e+q)) for r,q in((.215,0),(.105,0),(.16,math.radians(26)))],y-.004,.002,blanco(),0,z)
            else:p.placa([(-.03,-.2),(.03,-.2),(.03,.05),(.1,.05),(0,.21),(-.1,.05),(-.03,.05)],y-.004,.002,blanco(),0,z)
    elif cod in('S13','S17','S19'):
        Q=redondo([(-.30,-.30),(.30,-.30),(.30,.30),(-.30,.30)],.03,nr);p.placa(Q,y,.012,galv(),0,z);p.placa(Q,y-.002,.002,azul(),0,z)
        if cod=='S13':p.placa(redondo([(-.235,-.20),(.235,-.20),(0,.235)],.015,nr),y-.004,.002,blanco(),0,z);peaton(p,y-.006,.002,.30,0,z-.05,neg())
        else:ex.append(texto('P' if cod=='S17' else 'BUS',.36 if cod=='S17' else .20,y-.004,0,z,blanco(),'TEXTO',.5))
    return [p.ob()]+ex
def farola(d):
    S=SEG[d];p=Pieza('BACULO',galv());H=8;p.cil((0,0,0),(0,0,.03),.2,S);p.cil((0,0,0),(0,0,H-.8),.085,S,None,.05)
    A=[(0,-1.6*(1-math.cos(t)),H-.8+.8*math.sin(t)) for t in[math.pi/2*k/(6 if d==0 else 3) for k in range((6 if d==0 else 3)+1)]];p.tubo(A,.04,max(6,S//2))
    p.caja((0,-1.85,H+.0),(.28,.66,.10),mat('LUMINARIA','6f7575',.45,.5),bisel=.03 if d==0 else 0)
    l=Pieza('LUZ',mat('LUZ_FAROLA','d9d3c2',.3,0,'ffd9a0',.0001));l.caja((0,-1.88,H-.056),(.2,.46,.014));return [p.ob(),l.ob(False)]
def banco(d):
    p=Pieza('CUERPO',verdeo())
    for x in(-.72,.72):
        p.caja((x,.02,.21),(.05,.40,.04));p.caja((x,-.16,.21),(.05,.05,.42));p.caja((x,.2,.21),(.05,.05,.42));p.caja((x,.255,.62),(.05,.04,.46),None,rx=-.2)
    if d==2:p.caja((0,0,.44),(1.8,.44,.035),madera());p.caja((0,.27,.68),(1.8,.03,.3),madera(),rx=-.2)
    else:
        for k in range(4):p.caja((0,-.165+.11*k,.44),(1.8,.09,.035),madera(),bisel=.006 if d==0 else 0)
        for k in range(3):p.caja((0,.235+.024*k,.56+.12*k),(1.8,.03,.095),madera(),rx=-.2,bisel=.006 if d==0 else 0)
    return [p.ob()]
def papelera(d):
    S=SEG[d];p=Pieza('CUERPO',verdeo())
    for x in(-.24,.24):p.cil((x,0,0),(x,0,1.05),.022,max(6,S//2))
    p.cil((0,0,.38),(0,0,.90),.19,S,mat('CHAPA_PERFORADA','4d5a55',.55,.5),.21);p.cil((0,0,.90),(0,0,.905),.195,S,neg());p.cil((-.24,0,.82),(.24,0,.82),.014,6);return [p.ob()]
def contenedor(d,hx,nom):
    p=Pieza('CONTENEDOR',mat('PEAD_'+nom.upper(),hx,.55));b=.03 if d==0 else 0
    p.caja((0,0,.66),(1.35,.92,1.0),None,bisel=b);p.caja((0,0,.70),(1.42,.99,.07),None,bisel=.015 if d==0 else 0);p.caja((0,.02,1.24),(1.38,.98,.18),mat('TAPA_'+nom.upper(),{'verde':'1e4a2b','amarillo':'d9ab16'}[nom],.5),rx=.09,bisel=b)
    if d<2:
        for x in(-.55,.55):
            for y in(-.34,.34):p.cil((x-.03,y,.09),(x+.03,y,.09),.09,12,neg())
        for x in(-.74,.74):p.cil((x-.04,0,1.0),(x+.04,0,1.0),.03,8,galv())
        for k in(-2,-1,0,1,2):p.caja((k*.24,-.465,.60),(.04,.02,.78))
    return [p.ob()]
def bolardo(d):S=SEG[d];p=Pieza('CUERPO',fund());p.cil((0,0,0),(0,0,.86),.05,S);p.cil((0,0,.86),(0,0,.90),.05,S,None,.03);p.cil((0,0,.70),(0,0,.76),.052,S,blanco());p.cil((0,0,0),(0,0,.04),.075,S);return [p.ob()]
def jardinera(d):
    p=Pieza('CUERPO',granito());b=.02 if d==0 else 0;p.caja((0,0,.25),(1.2,.6,.5),None,bisel=b);p.caja((0,0,.501),(1.04,.44,.01),mat('TIERRA','4a3626',.95));return [p.ob()]
def registro(d):
    S=SEG[d]*2;p=Pieza('CUERPO',fund());p.cil((0,0,0),(0,0,.012),.32,S)
    if d==0:
        for i in range(-3,4):
            for j in range(-3,4):
                if math.hypot(i,j)<3.6:p.caja((i*.075,j*.075,.0135),(.045,.018,.005),None,rz=math.pi/2*((i+j)%2))
    return [p.ob()]
def fuente(d):
    S=SEG[d];p=Pieza('CUERPO',granito());b=.02 if d==0 else 0;p.caja((0,0,.5),(.30,.30,1.0),None,bisel=b);p.caja((0,-.27,.10),(.46,.42,.2),None,bisel=b);p.caja((0,-.27,.202),(.36,.32,.004),fund());p.cil((0,-.15,.82),(0,-.24,.80),.015,max(6,S//2),galv());return [p.ob()]
def marquesina(d):
    p=Pieza('CUERPO',mat('ALUMINIO_LACADO','5d6466',.4,.6));v=Pieza('VIDRIO',mat('VIDRIO','b9d0d2',.08));v.m[0].blend_method='BLEND' if hasattr(v.m[0],'blend_method') else None
    next(x for x in v.m[0].node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Alpha'].default_value=.28
    for x in(-1.8,0,1.8):p.caja((x,.6,1.2),(.07,.07,2.4))
    for x in(-1.8,1.8):p.caja((x,-.55,1.2),(.07,.07,2.4))
    p.caja((0,0,2.44),(3.9,1.5,.09));p.caja((0,.35,.45),(2.6,.32,.04),madera())
    for x in(-1,1):p.caja((x,.42,.22),(.05,.2,.44))
    for x in(-.9,.9):v.caja((x,.6,1.25),(1.68,.012,1.9))
    v.caja((-1.8,.02,1.25),(.012,1.02,1.9));return [p.ob(),v.ob(False)]
def barandilla(d):
    S=max(6,SEG[d]//2);p=Pieza('CUERPO',verdeo())
    for x in(-1,0,1):p.cil((x,0,0),(x,0,1.0),.028,S)
    for z in(1.0,.15):p.cil((-1,0,z),(1,0,z),.026,S)
    if d<2:
        for k in range(-8,9):p.cil((k*.118,0,.15),(k*.118,0,1.0),.009,6)
    return [p.ob()]
def panel(d):
    p=Pieza('PANEL',verdeo())
    for x in(-.62,.62):p.caja((x,0,1.05),(.07,.07,2.1))
    p.caja((0,0,1.45),(1.24,.06,1.0));p.caja((0,-.034,1.45),(1.12,.004,.88),blanco());return [p.ob()]
def valla(d):
    p=Pieza('CUERPO',galv());S=max(6,SEG[d]//2)
    for x in(-1.1,1.1):p.cil((x,0,.1),(x,0,1.05),.02,S);p.caja((x,0,.03),(.05,.55,.04))
    for z in(1.05,.2):p.cil((-1.1,0,z),(1.1,0,z),.02,S)
    if d<2:
        for k in range(-9,10):p.cil((k*.11,0,.2),(k*.11,0,1.05),.007,6)
    return [p.ob()]
def tactil(d):
    p=Pieza('BALDOSA_BOTONES',mat('LOSETA_TACTIL','b5493a',.85));p.caja((0,0,.02),(.40,.40,.04))
    if d<2:
        for i in range(8):
            for j in range(8):p.cil((-.175+.05*i,-.175+.05*j,.04),(-.175+.05*i,-.175+.05*j,.044),.0125,8 if d==0 else 5,None,.010)
    return [p.ob()]
def vado(d):
    """Rebaje de bordillo de 14 cm: 1,8 m de paso más dos alas de 1 m, 1,7 m de fondo (8 %)."""
    p=Pieza('VADO',granito());h=.137;v=lambda x,y,z:p.bm.verts.new((x,y,z))
    a,b,c,e=v(-.9,0,.01),v(.9,0,.01),v(.9,1.7,h),v(-.9,1.7,h);l,r=v(-1.9,0,h),v(1.9,0,h)
    for f in((a,b,c,e),(l,a,e),(b,r,c)):p.bm.faces.new(f)
    return [p.ob(False)]
CAT={'SEM_VEHICULO':lambda d:semaforo(d,True),'SEM_PEATON':lambda d:semaforo(d,False),**{('SENAL_'+c):(lambda d,c=c:senal(c,d)) for c in('R1','R2','R101','R20','R30','R50','R307','R308','R400c','R402','S13','S17','S19')},
 'FAROLA_BACULO':farola,'BANCO':banco,'PAPELERA':papelera,'CONTENEDOR_VERDE':lambda d:contenedor(d,'2b6b3c','verde'),'CONTENEDOR_AMARILLO':lambda d:contenedor(d,'2f6a40','amarillo'),'BOLARDO':bolardo,'JARDINERA':jardinera,'REGISTRO':registro,'FUENTE':fuente,'MARQUESINA':marquesina,'BARANDILLA':barandilla,'PANEL_INFORMATIVO':panel,'VALLA':valla,'BALDOSA_TACTIL':tactil,'VADO_PEATONAL':vado}
esc=bpy.context.scene;reg={}
for i,(n,f) in enumerate(CAT.items()):
    reg[n]={}
    for d in(0,1,2):
        nom=n+('' if d==0 else f'_LOD{d}');col=bpy.data.collections.new(nom);esc.collection.children.link(col);raiz=bpy.data.objects.new(nom,None);col.objects.link(raiz)
        for o in f(d):
            col.objects.link(o);o.parent=raiz;
            if d or '.' in o.name:o['nodo']=o.name.split('.')[0]
        bpy.context.view_layer.update()
        obs=list(col.objects);nombres={o:o.name for o in obs}
        for o in obs[1:]:o.name='tmp'
        for o in bpy.data.objects:
            if o not in obs and o.name in {nombres[x].split('.')[0] for x in obs[1:]}:o.name=o.name+'__'+str(id(o)%9999)
        for o in obs[1:]:o.name=nombres[o].split('.')[0]
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs:o.select_set(True)
        bpy.ops.export_scene.gltf(filepath=str(KIT/(nom+'.glb')),use_selection=True,export_format='GLB',export_yup=True,export_apply=True,export_extras=False,export_animations=False)
        t=sum(len(p.vertices)-2 for o in obs[1:] for p in o.data.polygons)
        cs=[o.matrix_world@Vector(c) for o in obs[1:] for c in o.bound_box];dim=[round(max(c[k] for c in cs)-min(c[k] for c in cs),3) for k in(0,2,1)]
        reg[n]['LOD%d'%d]=dict(archivo='glb/kit/'+nom+'.glb',triangulos=t,kb=round((KIT/(nom+'.glb')).stat().st_size/1024,1));reg[n].setdefault('dimensiones',dim);reg[n].setdefault('nodos',[o.name for o in obs[1:]])
        raiz.location=((i%7)*4.5,(i//7)*5+40*d,0)
json.dump(reg,open(AQ/'catalogo'/'modelos.json','w'),ensure_ascii=False,indent=1)
bpy.ops.wm.save_as_mainfile(filepath=str(AQ/'maestros'/'mobiliario_viario.blend'),compress=True)
for n,r in reg.items():print(n,r['dimensiones'],r['LOD0']['triangulos'],r['LOD1']['triangulos'],r['LOD2']['triangulos'],r['nodos'])
