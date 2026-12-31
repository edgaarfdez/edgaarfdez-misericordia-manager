# Texturas de interior generadas por código (sin fotografías): color, normal y rugosidad. Salida: tex/<nombre>_{c,n,r}.png
import numpy as np,os,sys
from PIL import Image
from scipy.ndimage import gaussian_filter,map_coordinates
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/tex';os.makedirs(OUT,exist_ok=True);R=np.random.default_rng(7)
def ruido(n,s,sem=0):                                          # ruido que casa por los bordes
    r=np.random.default_rng(sem).standard_normal((n,n));g=gaussian_filter(r,s,mode='wrap');return (g-g.mean())/g.std()
def fbm(n,base,sem,oct=5,k=.55):
    r=0
    for i in range(oct):r=r+ruido(n,base/2**i,sem+i*13)*k**i
    return (r-r.mean())/r.std()
def guarda(nom,c,h,rug,fuerza=1.,metros=1.):
    n=c.shape[0];im=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8));im(c).save(f'{OUT}/{nom}_c.png')
    k=fuerza*n/metros;dx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*k;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*k;N=np.stack([-dx,dy,np.ones_like(h)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True);im(N*.5+.5).save(f'{OUT}/{nom}_n.png');im(np.repeat(np.broadcast_to(rug,h.shape)[...,None],3,2)).save(f'{OUT}/{nom}_r.png')
mez=lambda a,b,t:np.asarray(a)*(1-t[...,None])+np.asarray(b)*t[...,None]
def madera(n,tablas,claro,oscuro,sem,junta=.0016,metros=1.6,largo=2,veta=1.):   # U a lo largo de la veta
    y,x=np.mgrid[0:n,0:n]/n;t=np.floor(y*tablas).astype(int);fy=y*tablas-t;C=np.zeros((n,n,3));H=np.zeros((n,n));Ru=np.zeros((n,n));bas=np.random.default_rng(sem)
    lar=ruido(n,(n*.012,n*.16),sem+1) if False else None
    g1=gaussian_filter(np.random.default_rng(sem+1).standard_normal((n,n)),(n*.0016,n*.035),mode='wrap');g1/=g1.std();g2=gaussian_filter(np.random.default_rng(sem+2).standard_normal((n,n)),(n*.012,n*.14),mode='wrap');g2/=g2.std();por=gaussian_filter(np.random.default_rng(sem+3).standard_normal((n,n)),(n*.0006,n*.007),mode='wrap');por/=por.std()
    for i in range(tablas):
        k=t==i;off=bas.integers(0,n,2);G1=np.roll(g1,off,(0,1));G2=np.roll(g2,off,(0,1));Po=np.roll(por,off,(0,1));cort=[(bas.random()+j/largo)%1 for j in range(largo)] if tablas>1 else []
        seg=sum((x>c).astype(int) for c in cort) if cort else np.zeros_like(x,int);tono=np.array([bas.normal(0,.13) for _ in range(largo+1)])[seg%max(1,largo)] if cort else 0
        ani=np.sin((fy*7+G2*1.5+bas.random()*9)*2.2)*.5+.5;v=np.clip(.42+.17*G1*veta+.22*(ani-.5)*veta+tono+.10*G2,0,1);c=mez(claro,oscuro,v);c=c*(1-.18*np.clip(Po-1.1,0,1))[...,None];C[k]=c[k];h=-.00012*np.clip(Po-1,0,2)+.00005*G1;ru=.42+.10*v+.04*G1
        if tablas>1:
            d=np.minimum(fy,1-fy)/tablas*metros
            for c0 in cort:q=np.abs((x-c0+.5)%1-.5)*metros;d=np.minimum(d,q)
            j=np.clip(1-d/junta,0,1);h=h-.0011*j;C[k]=(C*(1-.62*j)[...,None])[k]
        H[k]=h[k];Ru[k]=ru[k]
    return C,H,Ru
S=1024
c,h,r=madera(S,8,(.70,.53,.36),(.47,.32,.19),3);guarda('roble_suelo',c,h,np.clip(r,.3,.75),1,1.6)
c,h,r=madera(512,1,(.72,.55,.38),(.50,.35,.21),11,metros=1);guarda('roble',c,h,r,1,1)
c,h,r=madera(512,1,(.34,.21,.13),(.17,.095,.055),23,metros=1);guarda('nogal',c,h,r-.06,1,1)
# Enlucido: casi liso, con huella de llana
a=fbm(512,40,31);b=ruido(512,1.2,37);guarda('enlucido',np.clip(np.array([.90,.88,.84])+(.010*a+.006*b)[...,None],0,1),.00022*a+.00006*b,.88+.02*a,1,1.5)
# Granito gris de la zona, grano cristalino
def granito(n,sem,base=(.62,.60,.57)):
    q=ruido(n,1.4,sem);w=ruido(n,2.2,sem+1);m=fbm(n,60,sem+2);k=np.clip((q-1.05)*3,0,1);f=np.clip((w-.7)*2,0,1);c=np.array(base)+(.035*m)[...,None];c=mez(c,(.16,.16,.17),k*.85);c=mez(c,(.80,.76,.70),f*.6);return c,q,w,m
c,q,w,m=granito(1024,41);n=1024;y,x=np.mgrid[0:n,0:n]/n;D=np.full((n,n),9.);I=np.zeros((n,n),int);filas=[0,.17,.36,.52,.70,.85,1.];b=np.random.default_rng(5);num=0          # mampostería concertada
wx=x+.004*fbm(n,30,51);wy=y+.004*fbm(n,30,52)
for i in range(6):
    s0=b.random();cor=np.sort((s0+np.cumsum(b.uniform(.24,.42,3)/1.02))%1);fila=(wy>=filas[i])&(wy<filas[i+1]);d=np.minimum(wy-filas[i],filas[i+1]-wy)
    for c0 in cor:d=np.minimum(d,np.abs((wx-c0+.5)%1-.5))
    ids=sum((wx>c0).astype(int) for c0 in cor)%3;D[fila]=d[fila];I[fila]=(ids+num)[fila];num+=3
ton=b.normal(0,.055,num+3)[I];j=np.clip(1-D/.0045,0,1);cu=np.clip(D/.02,0,1);c=np.clip(c*(1+ton)[...,None]*np.array([1,.985,.955]),0,1);c=mez(c,(.60,.57,.52),j**.4*.95);guarda('piedra',c,.010*np.sqrt(cu)+.0016*fbm(n,22,55)*cu+.0004*q,.84,.9,1.7)
c,q,w,m=granito(512,61,(.50,.49,.48));guarda('granito',c,.00004*q,.62,1,.8)
# Mármol / porcelánico veteado
def marmol(n,sem,base,vena,ancho=.05,k=1.):
    t=fbm(n,70,sem);u=fbm(n,46,sem+5);y,x=np.mgrid[0:n,0:n]/n;f=np.abs(np.sin(2*np.pi*(x*1+y*1)+1.7*t));g=np.abs(np.sin(2*np.pi*(2*x-y)+2.3*u));v=np.exp(-(f/ancho)**1.0)*np.clip(.55+.4*u,0,1)+.45*np.exp(-(g/(ancho*.5)))*np.clip(.4+.5*t,0,1);c=np.array(base)+(.018*t)[...,None];return mez(c,vena,np.clip(v*k,0,1)),t
c,t=marmol(1024,71,(.90,.89,.87),(.52,.50,.48),k=.62);guarda('marmol',np.clip(c,0,1),0*t,.16+.02*t,1,1.6)
c,t=marmol(1024,81,(.66,.63,.58),(.50,.47,.42),.10,.35);n=1024;y,x=np.mgrid[0:n,0:n]/n;d=np.minimum(np.minimum(x%.5,.5-x%.5),np.minimum(y,1-y))*1.6;j=np.clip(1-d/.0022,0,1);c=np.clip(c*(1+.02*np.where(x<.5,1,-1))[...,None],0,1);guarda('porcelanico',mez(c,(.46,.44,.41),j*.8),-.0008*j,.34+.35*j+.02*t,1,1.6)
# Azulejo rectangular de baño, esmaltado y ligeramente irregular
n=1024;a,bb=5,10;y,x=np.mgrid[0:n,0:n]/n;fy=y*bb;i=np.floor(fy).astype(int);fx=x*a+.5*(i%2);kx=np.floor(fx).astype(int)%a;dx=np.minimum(fx%1,1-fx%1)/a;dy=np.minimum(fy%1,1-fy%1)/bb;d=np.minimum(dx,dy);j=np.clip(1-d/.0016,0,1);ti=np.random.default_rng(9).normal(0,1,(bb,a))[i,kx];tx=np.random.default_rng(10).normal(0,1,(bb,a))[i,kx]
c=np.clip(np.array([.74,.81,.79])*(1+.045*ti+.02*fbm(n,20,91))[...,None],0,1);guarda('azulejo',mez(c,(.88,.87,.84),j),-.0012*j+.0007*np.clip(d/.01,0,1)+.0010*(ti*(fy%1-.5)*.4+tx*(fx%1-.5)*.4)*(1-j)+.00018*fbm(n,14,93),.13+.6*j,1,1.)
# Tejidos
def tela(n,hilos,c1,c2,sem,rel=.0004,mez2=.35):
    y,x=np.mgrid[0:n,0:n]/n;u,v=x*hilos,y*hilos;iu,iv=np.floor(u).astype(int),np.floor(v).astype(int);p=(iu+iv)%2;a=np.sin(np.pi*(u%1))*np.where(p,1,.55);b=np.sin(np.pi*(v%1))*np.where(p,.55,1);h=np.maximum(a,b);z=np.random.default_rng(sem);t=z.normal(0,1,hilos)[iu%hilos]*p+z.normal(0,1,hilos)[iv%hilos]*(1-p);m=fbm(n,30,sem+3);c=mez(np.array(c1),np.array(c2),np.clip(.5+mez2*t*.5+.08*m,0,1));return np.clip(c*(.72+.28*h)[...,None],0,1),rel*h+.0002*m
c,h=tela(512,64,(.86,.83,.77),(.74,.70,.63),101);guarda('lino',c,h,.93,1,.25)
c,h=tela(512,96,(.93,.92,.90),(.88,.87,.85),111,.0002);guarda('algodon',c,h,.92,.8,.3)
m=fbm(512,14,121);f=ruido(512,1.6,123);guarda('lana',np.clip(np.array([.82,.79,.73])*(1+.05*m+.07*f)[...,None],0,1),.0016*f+.0012*m,.97,.8,.5)
m=fbm(512,26,131);f=ruido(512,.9,133);guarda('terciopelo',np.clip(np.array([.80,.80,.80])*(1+.07*m+.03*f)[...,None],0,1),.0001*f,.82,1,.5)
m=fbm(512,9,141);f=ruido(512,2.6,143);guarda('cuero',np.clip(np.array([.80,.78,.75])*(1+.04*m)[...,None],0,1),.00035*np.abs(f),.46+.05*m,1,.3)
m=fbm(512,30,151);guarda('cemento',np.clip(np.array([.55,.545,.53])+(.028*m+.012*ruido(512,1.1,153))[...,None],0,1),.0002*m,.55+.08*m,1,2)
# Losa grande de museo (1,2 × 0,6 m): piedra apomazada de grano fino, juntas de 2 mm. 0.47
n=1024;q=ruido(n,1.1,161);m=fbm(n,90,163);u=fbm(n,34,167);y,x=np.mgrid[0:n,0:n]/n;fila=np.floor(y*4).astype(int);fx=(x*2+.5*(fila%2))%2;ix=np.floor(fx).astype(int);d=np.minimum(np.minimum(fx%1,1-fx%1)*1.2,np.minimum(y*4%1,1-y*4%1)*.6);j=np.clip(1-d/.0024,0,1);ton=np.random.default_rng(3).normal(0,.022,(4,2))[fila,ix];c=np.array([.50,.485,.465])*(1+ton+.030*m+.018*u+.016*q)[...,None];guarda('losa',mez(np.clip(c,0,1),(.27,.265,.26),j*.8),-.0007*j+.000015*q,.33+.03*u+.02*m+.35*j,1,2.4)
print(len(os.listdir(OUT)),'archivos')
