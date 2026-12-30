# Envolvente interior: tabiques con huecos, suelos, techos, rodapiés, puertas y ventanas.
from muebles import *
H=2.72
class Casco:
    def __init__(s,o,zt=H):s.o=o;s.m=M(o);s.zt=zt
    def cara(s,a,b,huecos,mat,tinte=B,z0=0,z1=None,rod=True,junq=BL):
        """Paramento visto desde el lado izquierdo de a→b. huecos: (u0,u1,zb,zt)."""
        a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);t=(b-a)/L;n=np.array([-t[1],t[0]]);z1=s.zt if z1 is None else z1;cort=sorted({0,L,*[v for h in huecos for v in h[:2]]})
        def q(u0,u1,p0,p1):
            if u1-u0>1e-4 and p1-p0>1e-4:s.o.pon(mat,cuadro((*(a+t*u1),p0),(*(a+t*u0),p0),(*(a+t*u0),p1),(*(a+t*u1),p1)),tinte,veta=0 if abs(t[0])>.5 else 1,desvio=False)
        for u0,u1 in zip(cort,cort[1:]):
            h=[h for h in huecos if h[0]<=u0+1e-6 and h[1]>=u1-1e-6]
            if not h:q(u0,u1,z0,z1)
            else:q(u0,u1,z0,h[0][2]);q(u0,u1,h[0][3],z1)
        if rod:
            sin=sorted([(h[0]-.07,h[1]+.07) for h in huecos if h[2]<.05]);u=0
            for h0,h1 in sin+[(L,L)]:
                if h0-u>.03:c=a+t*(u+h0)/2+n*.007;s.o.pon('blanco',caja(h0-u,.014,.10,.003,1).mueve(*c,0,rz=np.degrees(np.arctan2(t[1],t[0]))),junq)
                u=max(u,h1)
    def tabique(s,a,b,g=.10,huecos=(),mats=('enlucido','enlucido'),tintes=(B,B),z1=None,rod=(True,True)):
        """Tabique de grosor g centrado en a-b. huecos: (u0,u1,zb,zt,tipo) tipo P=puerta batiente, V=paso abierto."""
        a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);t=(b-a)/L;n=np.array([-t[1],t[0]]);z1=z1 or s.zt
        s.cara(a+n*g/2,b+n*g/2,[h[:4] for h in huecos],mats[0],tintes[0],z1=z1,rod=rod[0]);s.cara(b-n*g/2,a-n*g/2,[(L-h[1],L-h[0],h[2],h[3]) for h in huecos],mats[1],tintes[1],z1=z1,rod=rod[1])
        u=0
        for h in sorted(huecos)+[(L,L,0,0,'')]:
            if h[0]-u>.01:
                p,q=a+t*u,a+t*h[0];c=(p+q)/2;w=np.abs(q-p)/2+np.abs(n)*g/2;s.o.muros.append([s.o.planta,*[round(float(v),3) for v in(c[0]-w[0],c[1]-w[1],c[0]+w[0],c[1]+w[1])],0,9])
            if h[1]<=h[0]:break
            if h[3]<s.zt-.3:p,q=a+t*h[0],a+t*h[1];c=(p+q)/2;w=np.abs(q-p)/2+np.abs(n)*g/2;s.o.muros.append([s.o.planta,*[round(float(v),3) for v in(c[0]-w[0],c[1]-w[1],c[0]+w[0],c[1]+w[1])],h[3],9])
            G=np.degrees(np.arctan2(t[1],t[0]));c=a+t*(h[0]+h[1])/2;w=h[1]-h[0]
            # cerco y tapajuntas
            for sg in(-1,1):s.o.pon('blanco',caja(.03,g+.012,h[3],.003,1).mueve(sg*(w/2-.015),0,0).mueve(*c,0,rz=G),BL)
            s.o.pon('blanco',caja(w-.06,g+.012,.03,.003,1).mueve(0,0,h[3]-.03).mueve(*c,0,rz=G),BL)
            for e in(-1,1):
                for sg in(-1,1):s.o.pon('blanco',caja(.07,.012,h[3],.003,1).mueve(sg*(w/2+.035),e*(g/2+.006),0).mueve(*c,0,rz=G),BL)
                s.o.pon('blanco',caja(w+.14,.012,.07,.003,1).mueve(0,e*(g/2+.006),h[3]).mueve(*c,0,rz=G),BL)
            if h[4]=='P':p=a+t*(h[0]+.03);s.o.puertas.append(dict(planta=s.o.planta,x=round(float(p[0]),3),y=round(float(p[1]),3),giro=round(float(G),2),w=round(float(w-.06),3)))
            u=h[1]
    def ventana(s,c,g,w,zb,zt,fondo=.28,hojas=2,cort=None,visillo=True,mar=.055):
        """Hueco exterior. c: centro sobre la cara interior; g: giro con el que el fondo del hueco queda hacia +Y local."""
        K=lambda p,m,*t,**k:s.o.pon(m,en(p,*c,0,g),*t,**k);h=zt-zb
        for q in(-1,1):K(cuadro((q*w/2,0,zb),(q*w/2,fondo,zb),(q*w/2,fondo,zt),(q*w/2,0,zt)) if q<0 else cuadro((q*w/2,fondo,zb),(q*w/2,0,zb),(q*w/2,0,zt),(q*w/2,fondo,zt)),'enlucido')
        K(cuadro((-w/2,fondo,zt),(-w/2,0,zt),(w/2,0,zt),(w/2,fondo,zt))if False else cuadro((-w/2,0,zt),(-w/2,fondo,zt),(w/2,fondo,zt),(w/2,0,zt)),'enlucido');K(caja(w+.10,fondo+.05,.03,.006,1).mueve(0,fondo/2-.02,zb-.03),'marmol')
        y=fondo-.05
        for q in(-1,1):K(caja(mar,.06,h,.005,1).mueve(q*(w/2-mar/2),y,zb),'blanco',BL)
        for z in(zb,zt-mar):K(caja(w-2*mar,.06,mar,.005,1).mueve(0,y,z),'blanco',BL)
        b=(w-2*mar)/hojas
        for i in range(hojas):
            u=-w/2+mar+b*(i+.5)
            for q in(-1,1):K(caja(.05,.05,h-2*mar,.005,1).mueve(u+q*(b/2-.026),y-.012,zb+mar),'blanco',BL)
            for z in(zb+mar,zt-mar-.05):K(caja(b-.102,.05,.05,.005,1).mueve(u,y-.012,z),'blanco',BL)
            K(caja(b-.08,.016,.018,.003,1).mueve(u,y-.012,zb+h*.62),'blanco',BL)
            if i:K(caja(.012,.03,.11,.004,1).mueve(u-b/2+.03,y-.05,zb+h*.42),'laton')
        K(cuadro((-w/2+.05,y,zb+.05),(w/2-.05,y,zb+.05),(w/2-.05,y,zt-.05),(-w/2+.05,y,zt-.05)),'vidrio',lm=False)
        if cort is not None:s.m.cortina(*c,g,w,max(.02,zb-.95) if cort[1] else zb-.12,min(s.zt-.06,zt+.18),cort[0],visillo)
        r=np.radians(g);s.o.ventanas=getattr(s.o,'ventanas',[]);s.o.ventanas.append(dict(planta=s.o.planta,x=c[0]-fondo*1.02*np.sin(r),y=c[1]+fondo*1.02*np.cos(r),z=(zb+zt)/2,g=g,w=w,h=h))
    def suelo(s,x0,y0,x1,y1,mat,veta=1,z=0,tinte=B):s.o.pon(mat,cuadro((x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)),tinte,veta=veta,desvio=False)
    def techo(s,x0,y0,x1,y1,z=None,tinte=(1.04,1.05,1.07)):z=s.zt if z is None else z;s.o.pon('enlucido',cuadro((x0,y0,z),(x0,y1,z),(x1,y1,z),(x1,y0,z)),tinte,desvio=False)
