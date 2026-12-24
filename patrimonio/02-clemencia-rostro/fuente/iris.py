import numpy as np,cv2
# textura polar del globo: centro = eje de mirada, radio de imagen = ángulo/π. Colores medidos en C y H.
def make(TS=1024,Rg=12.,ri=5.15,out='Ojo_BaseColor.png'):
    y,x=np.mgrid[0:TS,0:TS].astype(np.float32);x=(x+.5)/TS*2-1;y=1-(y+.5)/TS*2;r=np.hypot(x,y)*np.pi*.5;th=np.arctan2(y,x)   # borde de imagen = 90°
    a=np.arcsin(ri/Rg);t=r/a;rng=np.random.default_rng(3);n=np.zeros_like(r)
    for f,am in((23,.3),(41,.35),(67,.3),(97,.2)):
        ph=rng.uniform(0,6.28);n+=am*np.cos(f*th+ph+1.3*np.sin(3*th+ph)+.6*t)
    n=np.clip(n*.8+.5,0,1);ss=lambda v,p,q:(lambda s:s*s*(3-2*s))(np.clip((v-p)/(q-p),0,1))
    amb=np.array([.43,.275,.075]);amb2=np.array([.29,.165,.05]);br=np.array([.17,.095,.05]);lim=np.array([.075,.05,.05])
    c=amb*n[...,None]+amb2*(1-n[...,None]);c=c*(1-ss(t,.62,.82)[...,None])+(br*(.7+.6*n[...,None]))*ss(t,.62,.82)[...,None];g=ss(t+.10*(n-.5),.74,.92)[...,None];c=c*(1-g)+lim*g
    p=1-ss(t,.29,.36);c=c*(1-p[...,None])+np.array([.008,.007,.007])*p[...,None]
    e=ss(t,.965,1.05)[...,None];sc=np.array([.69,.60,.525])**1.0;v=ss(np.abs(np.cos(th))*r,.75,1.3)[...,None];scl=sc*(1-.25*v*np.array([.3,1,1]));c=c*(1-e)+scl*e
    sh_=ss(y*np.pi*.5/a,.05,1.15)[...,None];c=c*(1-.52*sh_)   # sombra propia del párpado y las pestañas (constante en A, B, G y R)
    cv2.imwrite(out,(np.clip(c,0,1)[...,::-1]*255).astype(np.uint8))
if __name__=='__main__': make()
