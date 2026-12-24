"""Renders de control: vistas obligatorias, arcilla, primeros planos, luces y comparativas."""
from monta2 import *; import time
D='/home/claude/pat01/patrimonio/02-ecce-homo'; OUT='/home/claude/eh/rend'; os.makedirs(OUT,exist_ok=True); from prueba import CAJ
def quita_luces(): [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type in('LIGHT','CAMERA')]
def orbita(T,s,az,el,w,h,dist=26,cz=-.62,alto=5.0,cx=0.,cy=-.45,plomo=False):
    """cámara alrededor de la cabeza; az>0 hacia la izquierda de la figura; alto: campo vertical en distancias interpupilares"""
    a,e=np.radians(az),np.radians(el); v=A([np.sin(a)*np.cos(e),np.cos(a)*np.cos(e),np.sin(e)]); f=A([cx,cy,cz]); L3=T.to_3x3().normalized(); p=T@Vector((*(ESP@(f+v*dist)),)); o_=T@Vector((*(ESP@f),)); c=bpy.data.cameras.new('v');o=bpy.data.objects.new('v',c);bpy.context.scene.collection.objects.link(o); d=(p-o_).normalized(); up=Vector((0,0,1)) if plomo else L3@Vector((0,0,1)); x=up.cross(d).normalized(); y=d.cross(x); o.matrix_world=Matrix((x,y,d)).transposed().to_4x4(); o.location=p; sc=bpy.context.scene; sc.render.resolution_x=w;sc.render.resolution_y=h; c.sensor_fit='VERTICAL'; c.sensor_height=24; c.lens=24*dist/alto; c.clip_start=.02;c.clip_end=60; sc.camera=o; return o
def estudio(T,s):
    e=float(s.ed); L3=T.to_3x3().normalized()
    for (l,pot,tam) in (((-.65,.75,.55),2100,14),((.95,.55,.15),700,16),((.2,-.9,.8),700,10)):
        v=(L3@Vector((l[0],-l[1],l[2]))).normalized(); a=bpy.data.lights.new('E','AREA');a.energy=pot*e*e;a.size=tam*e;o=bpy.data.objects.new('E',a);bpy.context.scene.collection.objects.link(o);o.location=(T@Vector((0,.4,-.6)))+v*20*e;o.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
def noche(T,s):
    """procesión nocturna: velas bajas y cálidas a ambos lados y un resto frío de cielo"""
    e=float(s.ed); L3=T.to_3x3().normalized()
    for (l,pot,col) in (((-.8,.75,-.55),260,(1,.62,.28)),((.85,.7,-.6),230,(1,.60,.27)),((-.2,1,-.35),90,(1,.68,.36)),((.3,-.6,1),60,(.45,.58,1))):
        v=(L3@Vector((l[0],-l[1],l[2]))).normalized(); a=bpy.data.lights.new('N','POINT');a.energy=pot*e*e*1.1;a.shadow_soft_size=1.2*e;a.color=col;o=bpy.data.objects.new('N',a);bpy.context.scene.collection.objects.link(o);o.location=(T@Vector((0,.4,-.6)))+v*12*e
VIS=dict(frontal=(0,0),perfil_izquierdo=(90,0),perfil_derecho=(-90,0),tres_cuartos_izquierdo=(42,0),tres_cuartos_derecho=(-42,0),algo_desde_arriba=(-8,24),algo_desde_abajo=(-8,-26))
DET=dict(ojos=dict(az=-6,el=-14,cz=0.02,alto=1.05,w=1800,h=1000,cy=.4),nariz=dict(az=-22,el=-10,cz=-.45,alto=1.15,cy=.5,w=1300,h=1300),boca=dict(az=-6,el=-20,cz=-1.12,alto=1.05,cy=.4,w=1600,h=1200),barba=dict(az=-14,el=-8,cz=-1.75,alto=2.1,cy=.1,w=1500,h=1500))
if __name__=='__main__':
    qs=sys.argv[1:]; LB.QL=0 if 'cuerpo' in qs else 1; s,n,T=monta(tex=D+'/texturas/8192'); t=time.time()
    if 'vistas' in qs:
        estudio(T,s)
        for k,(a,e) in VIS.items(): orbita(T,s,a,e,1080,1350); os.path.exists(f'{OUT}/final_{k}.jpg') or rinde(f'{OUT}/final_{k}.jpg',26,amb=(.62,.62,.64),fa=.30); print('R',k,round(time.time()-t),flush=True)
    if 'detalle' in qs:
        quita_luces(); estudio(T,s)
        for k,p in DET.items(): orbita(T,s,p['az'],p['el'],p['w'],p['h'],cz=p['cz'],alto=p['alto'],cy=p['cy']); rinde(f'{OUT}/detalle_{k}.jpg',30,amb=(.62,.62,.64),fa=.30); print('R',k,round(time.time()-t),flush=True)
    if 'luces' in qs:
        for nm,fn,fa,amb in (('capilla',lambda:luz_capilla(T,s),.10,(.5,.5,.55)),('noche',lambda:noche(T,s),.03,(.25,.35,.7)),('estudio',lambda:estudio(T,s),.30,(.62,.62,.64))):
            quita_luces(); fn(); orbita(T,s,-24,-12,1120,1400,alto=7.2,cz=-1.5); rinde(f'{OUT}/luz_{nm}.jpg',30,amb=amb,fa=fa); print('R',nm,round(time.time()-t),flush=True)
    if 'cuerpo' in qs:
        quita_luces(); estudio(T,s)
        for k,a in (('frente',-20),('costado',-70)):
            e=float(s.ed); orbita(T,s,a,-4,1300,1700,dist=75,cz=-11.2,alto=36,cy=-3.5 if k=='frente' else -4.5,plomo=True); rinde(f'{OUT}/figura_{k}.jpg',24,amb=(.62,.62,.64),fa=.34); print('R',k,round(time.time()-t),flush=True)
