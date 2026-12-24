"""Santísimo Ecce-Homo: figura completa con cabeza medida y cuerpo reposado sobre las fotografías. Origen: eje de la columna en el suelo; mira a -Y; metros."""
from postura import *; import lib as LB, materiales; from lib import MB; from mathutils import Matrix,Vector
VERT=A([.08,-.283,.955]); VERT/=np.linalg.norm(VERT)     # vertical real en el marco de la cabeza (altura de cámara y aplomo del cordón)
EJE=A([.15,2.15]); RC=E.RC
def figura(sub=2):
    s=nueva(); s.sub=sub; x=np.load('mvs/pose.npy').copy(); x[22]=min(x[22],100); x[24]=-32; posa(s,x); a=s.arm; V,J,(B,em,ed)=lee(s); H0=s.H
    v=B.T@VERT; q=Vector(v.tolist()).rotation_difference(Vector((0,0,1))); ax,an=q.to_axis_angle(); s.gira('root',ax,math.degrees(an))
    s.dedos('R',.32,.16); s.dedos('L',.20,.10)
    V,J,(B,em,ed)=lee(s); V=adelgaza(V,J,s.rg0,s.r0[:,0]<0,x[21]/100,x[22]/100); W=em+V@B*ed; print('vertical',(B@A([0,0,1])).round(3),'rostro mira',B[1].round(3))
    # rumbo: el rostro mira al frente del juego
    h=math.atan2(B[1][0],-B[1][1]); s.gira('root',(0,0,1),-math.degrees(h)); V,J,(B,em,ed)=lee(s); V=adelgaza(V,J,s.rg0,s.r0[:,0]<0,x[21]/100,x[22]/100); W=em+V@B*ed
    ctr=em+A([EJE[0],EJE[1],-5.5])@B*ed; m=np.isin(s.rg0,('fore','hand'))&(V[:,1]<4.05)&(np.hypot(*(W[:,:2]-ctr[:2]).T)<RC*.9); print('apoyo',m.sum(),W[m][:,2].min() if m.any() else None,'ojos z',em[2]); top=W[m][:,2].min()+.006; O=A([ctr[0],ctr[1],top-.912*s.H/1.0]) ; k=1.; O=A([ctr[0],ctr[1],top-.900]); s.O=O; print('altura de los ojos sobre el suelo',(em-O)[2].round(3),'ed',ed)
    f=A([math.sin(math.radians(34)),-math.cos(math.radians(34)),0]); l=A([-f[1],f[0],0]); hp=s.hip(); R=hp+f*.10-l*.06; Lf=hp-f*.20+l*.07; zf=O[2]; print('cadera sobre el suelo',(hp-O).round(3))
    mh.ik2(a,'upperleg01.R','lowerleg01.R',(R[0],R[1],zf+.074),hp+f*1.2+A([0,0,-.3]),upper2='upperleg02.R',lower2='lowerleg02.R'); mh.ik2(a,'upperleg01.L','lowerleg01.L',(Lf[0],Lf[1],zf+.178),hp+f*1.2+A([0,0,-.4]),upper2='upperleg02.L',lower2='lowerleg02.L')
    mh.aim(a,'foot.R',f*.9+A([0,0,-.33])); mh.aim(a,'foot.L',f*.50+A([0,0,-.86]))
    s.fw,s.lt=f,l; ly=s.r0[:,0]<0; s.h=s.H; s.cerrar(asiento=O); s.x_=x; print('ed final',s.ed,'em',s.em.round(3),'suelo',s.V[:,2].min().round(3)); return s
def fino(s):
    """adelgaza los brazos sobre la malla suavizada"""
    B=np.stack([s.x,s.f,s.u]); V=(s.V-s.em)@B.T/s.ed; J={n:((a-s.em)@B.T/s.ed,(b-s.em)@B.T/s.ed) for n,(a,b) in s.J.items()}
    ejes={sd:np.stack([J['upperarm01.'+sd][0],J['lowerarm01.'+sd][0],J['wrist.'+sd][0]]) for sd in'RL'}
    def dl(P,ej):
        d=np.full(len(P),9.)
        for a,b in((ej[0],ej[1]),(ej[1],ej[2])): t=np.clip((P-a)@(b-a)/((b-a)@(b-a)),0,1); d=np.minimum(d,np.linalg.norm(P-a-t[:,None]*(b-a),axis=1))
        return d
    lado=dl(V,ejes['R'])<dl(V,ejes['L']); w=np.clip(s.rw['upper']+s.rw['fore']+s.rw['hand'],0,1); V2=adelgaza(V,J,s.rg,lado,s.x_[21]/100,s.x_[22]/100); V=V+(V2-V)*w[:,None]; s.V=s.em+V@B*s.ed; from fig import normales; s.N=normales(s.V,s.F); s.cara(); return s
if __name__=='__main__':
    s=figura(0); print('ok',s.V.min(0).round(3),s.V.max(0).round(3))
