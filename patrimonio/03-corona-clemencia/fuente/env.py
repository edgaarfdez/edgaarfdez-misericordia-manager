# mapa de entorno a partir de la luz recuperada (E: log-lum por direccion de reflexion, ejes corona)
from ps import *; import cv2
E=np.load('E.npy'); H,W=256,512; v,u=np.mgrid[0:H,0:W]; th=np.pi*(v+.5)/H; ph=(u+.5)/W*2*np.pi
# equirect Blender: direccion d=(cos(phi)...) centro de la imagen = -Y? convencion: u=atan2(dy,-dx)/(2pi)+.5 ; v desde arriba
a=(( u+.5)/W-.5)*2*np.pi; dx=np.cos(a)*np.sin(th); dy=-np.sin(a)*np.sin(th); dz=np.cos(th)
d=np.stack([dx,dz,-dy],-1)   # blender (x,y,z)->corona (x,arriba=z,frente=-y)
L=np.exp(lookup(E,d.astype(np.float32)).astype(np.float32))-.004; L=np.clip(L,.002,None); L=L/np.percentile(L,50); L=.16*np.clip(L,0,6)**1.5
def caja(az,el,w,h,I,s=.03): # az 0 = frente (-Y blender), el arriba
    A,E_=np.radians(az),np.radians(el); c=np.array([np.sin(A)*np.cos(E_),np.sin(E_),np.cos(A)*np.cos(E_)]); r_=np.array([np.cos(A),0,-np.sin(A)]); u_=np.cross(c,r_); x=(d@r_)/np.maximum(d@c,1e-3); y=(d@u_)/np.maximum(d@c,1e-3); m=(d@c>0); f=lambda q,k:1/(1+np.exp((np.abs(q)-k)/s)); return I*m*f(x,w)*f(y,h)
L=.022+.055*(L/.16)*(.3+.7*(d[...,2]>-.3))+caja(4,64,.55,.22,8.)+caja(-40,30,.10,.40,4.2)+caja(36,26,.09,.38,3.4)+caja(-15,20,.05,.20,3.4)+caja(17,-10,.06,.08,1.6)+caja(-72,8,.14,.5,1.5)+caja(74,10,.14,.5,1.4)+caja(0,-50,.7,.08,.6)+caja(7,27,.07,.06,4.)
col=np.stack([L*1.0,L*.93,L*.84],-1).astype(np.float32);
cv2.imwrite('env.hdr',col[...,::-1]); print(L.max(),L.min())
